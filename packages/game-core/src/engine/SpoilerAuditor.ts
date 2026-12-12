import type {
  PublicCaseSummary,
  ScenarioDefinition,
} from '../types/index.js';

export interface SpoilerAuditFinding {
  field: string;
  matchedTerm: string;
  message: string;
}

export interface SpoilerAuditResult {
  passed: boolean;
  findings: SpoilerAuditFinding[];
}

/**
 * Forbidden spoiler terms in public-facing pre-game metadata (Thai & English).
 * None of these may appear in Case Titles, Teasers, Public Briefings, Subtitles,
 * Artwork Filenames, URLs, or pre-game API payloads.
 */
const FORBIDDEN_PREGAME_TERMS: RegExp[] = [
  /\bmurder\b/i,
  /\bkiller\b/i,
  /\bno killer\b/i,
  /\bunconscious killer\b/i,
  /\bunconscious culprit\b/i,
  /\bculprit\b/i,
  /\baccident mystery\b/i,
  /\baccidental death\b/i,
  /\bsupernatural\b/i,
  /\bconspiracy\b/i,
  /\bpsychological horror\b/i,
  /\btragic mystery\b/i,
  /\bpoison(?:ed|ing)?\b/i,
  /\barson\b/i,
  /\bsmuggling\b/i,
  /\bembezzl/i,
  /\bfugue\b/i,
  /\bsleepwalk/i,
  /ฆาตกร/,
  /ฆาตกรรม/,
  /ไม่มีฆาตกร/,
  /ไม่รู้ตัว/,
  /อุบัติเหตุ/,
  /เหนือธรรมชาติ/,
  /สมคบคิด/,
  /วางยา/,
  /ยาพิษ/,
  /ลักลอบ/,
  /ละเมอ/,
  /ไม่มีอาชญากรรม/,
];

const FORBIDDEN_PREGAME_KEYS = new Set([
  'truth',
  'culpritCharacterId',
  'hasKiller',
  'unconsciousKillerType',
  'reconciliationNotes',
  'hiddenConnections',
  'fullExplanation',
  'isUnconsciousCulprit',
  'truthExplanation',
  'category',
  'secondaryCategories',
]);

export function toPublicCaseSummary(
  scenario: ScenarioDefinition
): PublicCaseSummary {
  return {
    id: scenario.id,
    code: scenario.code,
    title: scenario.title,
    subtitle: scenario.subtitle,
    atmosphericTeaser: scenario.shortDescription,
    publicBriefing: scenario.fullBackground,
    coverArtwork: scenario.coverArtwork,
    minPlayers: scenario.minPlayers,
    maxPlayers: scenario.maxPlayers,
    estimatedMinutes: scenario.estimatedMinutes,
    totalRounds: scenario.totalRounds,
    difficulty: scenario.difficulty,
    contentWarnings: scenario.contentWarnings,
    classification: 'CLASSIFIED',
    unlocked: true,
    ambientTrack: scenario.ambientTrack,
  };
}

export class SpoilerAuditor {
  private static scanText(
    field: string,
    text: string,
    findings: SpoilerAuditFinding[]
  ): void {
    for (const pattern of FORBIDDEN_PREGAME_TERMS) {
      const m = text.match(pattern);
      if (m) {
        findings.push({
          field,
          matchedTerm: m[0],
          message: `Spoiler term "${m[0]}" detected in public field "${field}"`,
        });
      }
    }
  }

  /**
   * Audits a PublicCaseSummary (title, subtitle, teaser, briefing, neutral ID,
   * neutral artwork filename, and forbidden metadata keys).
   */
  static auditPublicCase(summary: PublicCaseSummary): SpoilerAuditResult {
    const findings: SpoilerAuditFinding[] = [];

    // 1. Neutral ID & Code check (no spoiler slug like "murder-without-killer")
    if (!/^case-\d{3}$/.test(summary.id)) {
      findings.push({
        field: 'id',
        matchedTerm: summary.id,
        message: `Case ID "${summary.id}" must follow neutral format "case-001" to avoid route/URL spoilers`,
      });
    }
    if (!/^CASE-\d{3}$/.test(summary.code)) {
      findings.push({
        field: 'code',
        matchedTerm: summary.code,
        message: `Case code "${summary.code}" must follow neutral format "CASE-001"`,
      });
    }

    // 2. Artwork filename neutrality check
    const lowerArt = summary.coverArtwork.toLowerCase();
    for (const pattern of FORBIDDEN_PREGAME_TERMS) {
      const m = lowerArt.match(pattern);
      if (m) {
        findings.push({
          field: 'coverArtwork',
          matchedTerm: m[0],
          message: `Cover artwork path "${summary.coverArtwork}" leaks spoiler term "${m[0]}"`,
        });
      }
    }
    if (/scenario-|last-night|empty-room|dont-answer|house-remembers|seven-minutes/i.test(lowerArt)) {
      findings.push({
        field: 'coverArtwork',
        matchedTerm: summary.coverArtwork,
        message: `Cover artwork path "${summary.coverArtwork}" should use neutral case code filename (e.g. /artwork/case-001.jpg)`,
      });
    }

    // 3. Public copy scan (TH & EN)
    this.scanText('title.th', summary.title.th, findings);
    this.scanText('title.en', summary.title.en, findings);
    this.scanText('subtitle.th', summary.subtitle.th, findings);
    this.scanText('subtitle.en', summary.subtitle.en, findings);
    this.scanText('atmosphericTeaser.th', summary.atmosphericTeaser.th, findings);
    this.scanText('atmosphericTeaser.en', summary.atmosphericTeaser.en, findings);
    this.scanText('publicBriefing.th', summary.publicBriefing.th, findings);
    this.scanText('publicBriefing.en', summary.publicBriefing.en, findings);

    // 4. Forbidden metadata keys check
    for (const key of Object.keys(summary)) {
      if (FORBIDDEN_PREGAME_KEYS.has(key)) {
        findings.push({
          field: key,
          matchedTerm: key,
          message: `PublicCaseSummary exposes forbidden hidden key "${key}"`,
        });
      }
    }

    return {
      passed: findings.length === 0,
      findings,
    };
  }

  /**
   * Audits a full ScenarioDefinition before publication or import.
   */
  static auditScenario(scenario: ScenarioDefinition): SpoilerAuditResult {
    const pub = toPublicCaseSummary(scenario);
    const res = this.auditPublicCase(pub);

    // Also audit tagline & contentWarnings for unintended plot reveals
    const extraFindings = [...res.findings];
    this.scanText('tagline.th', scenario.tagline.th, extraFindings);
    this.scanText('tagline.en', scenario.tagline.en, extraFindings);
    scenario.contentWarnings.forEach((w, idx) => {
      this.scanText(`contentWarnings[${idx}].th`, w.th, extraFindings);
      this.scanText(`contentWarnings[${idx}].en`, w.en, extraFindings);
    });

    return {
      passed: extraFindings.length === 0,
      findings: extraFindings,
    };
  }

  /**
   * Audits any serialized API / WebSocket / pre-game JSON payload to confirm
   * ZERO Hidden Truth keys or spoiler explanations leaked to the client before ENDED.
   */
  static auditPreGamePayload(payload: unknown): SpoilerAuditResult {
    const findings: SpoilerAuditFinding[] = [];
    const visit = (node: unknown, path: string) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) {
        node.forEach((item, i) => visit(item, `${path}[${i}]`));
        return;
      }
      for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
        const nextPath = path ? `${path}.${k}` : k;
        if (FORBIDDEN_PREGAME_KEYS.has(k) && v !== null && v !== undefined) {
          // Allow masked placeholder on self.character.hiddenCondition.truthExplanation
          if (
            k === 'truthExplanation' &&
            typeof v === 'object' &&
            v !== null &&
            String((v as Record<string, unknown>).en ?? '').includes('Sealed')
          ) {
            continue;
          }
          findings.push({
            field: nextPath,
            matchedTerm: k,
            message: `Pre-game/in-game payload leaked forbidden Hidden Truth key "${nextPath}"`,
          });
        }
        visit(v, nextPath);
      }
    };
    visit(payload, '');
    return {
      passed: findings.length === 0,
      findings,
    };
  }
}
