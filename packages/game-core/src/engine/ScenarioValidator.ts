import type { ScenarioDefinition } from '../types/index.js';
import { SpoilerAuditor } from './SpoilerAuditor.js';

export interface ValidationIssue {
  severity: 'ERROR' | 'WARNING';
  code: string;
  message: string;
}

export interface ScenarioValidationResult {
  scenarioId: string;
  valid: boolean;
  issues: ValidationIssue[];
}

export class ScenarioValidator {
  /**
   * Validates internal consistency of a VEIL scenario across Truth, Timeline,
   * Memories, Evidence, Characters, Scaling (2-8), Rounds, and Endings.
   */
  static validate(scenario: ScenarioDefinition): ScenarioValidationResult {
    const issues: ValidationIssue[] = [];

    const addError = (code: string, message: string) =>
      issues.push({ severity: 'ERROR', code, message });
    const addWarning = (code: string, message: string) =>
      issues.push({ severity: 'WARNING', code, message });

    // 1. Basic player scaling requirements
    if (scenario.minPlayers < 2 || scenario.maxPlayers > 8 || scenario.minPlayers > scenario.maxPlayers) {
      addError('INVALID_PLAYER_RANGE', `Scenario must support players within 2..8 (got ${scenario.minPlayers}..${scenario.maxPlayers}).`);
    }
    if (scenario.characters.length < scenario.maxPlayers) {
      addError('INSUFFICIENT_CHARACTERS', `Scenario defines ${scenario.characters.length} characters, fewer than maxPlayers (${scenario.maxPlayers}).`);
    }

    // Check unique character IDs and priorities 1..maxPlayers
    const charIds = new Set<string>();
    const priorities = new Set<number>();
    for (const ch of scenario.characters) {
      if (charIds.has(ch.id)) {
        addError('DUPLICATE_CHARACTER_ID', `Duplicate character ID: ${ch.id}`);
      }
      charIds.add(ch.id);
      priorities.add(ch.priority);

      if (!ch.secret.title.th || !ch.secret.title.en) {
        addError('MISSING_SECRET_LOCALIZATION', `Character ${ch.id} secret missing Thai or English title.`);
      }
      if (!ch.hiddenCondition.playerVisibleTitle.th || !ch.hiddenCondition.truthExplanation.th) {
        addError('MISSING_CONDITION_TEXT', `Character ${ch.id} hidden condition incomplete.`);
      }
      // Unconscious killer must NEVER expose "Unconscious Killer" directly in playerVisibleTitle
      if (ch.hiddenCondition.isUnconsciousCulprit) {
        const titleLower = `${ch.hiddenCondition.playerVisibleTitle.en} ${ch.hiddenCondition.playerVisibleTitle.th}`.toLowerCase();
        if (titleLower.includes('killer') || titleLower.includes('ฆาตกร')) {
          addError(
            'UNCONSCIOUS_CULPRIT_SPOILER',
            `Character ${ch.id} exposes culprit status in playerVisibleTitle.`
          );
        }
      }
    }
    for (let p = 1; p <= scenario.maxPlayers; p++) {
      if (!priorities.has(p)) {
        addError('MISSING_CHARACTER_PRIORITY', `Missing character priority slot ${p} for 2-8 player scaling.`);
      }
    }

    // 2. Timeline consistency
    const timelineIds = new Set<string>();
    const orders = new Set<number>();
    for (const ev of scenario.truth.trueTimeline) {
      if (timelineIds.has(ev.id)) {
        addError('DUPLICATE_TIMELINE_ID', `Duplicate timeline event ID: ${ev.id}`);
      }
      timelineIds.add(ev.id);
      if (orders.has(ev.order)) {
        addError('DUPLICATE_TIMELINE_ORDER', `Duplicate timeline order ${ev.order} on event ${ev.id}`);
      }
      orders.add(ev.order);

      for (const cid of ev.involvedCharacterIds) {
        if (!charIds.has(cid)) {
          addError('UNKNOWN_TIMELINE_CHARACTER', `Timeline event ${ev.id} references unknown character ${cid}`);
        }
      }
    }
    if (scenario.truth.trueTimeline.length < 4) {
      addError('THIN_TIMELINE', `Scenario timeline should contain at least 4 chronological events.`);
    }

    // Culprit validation
    if (scenario.truth.hasKiller) {
      if (!scenario.truth.culpritCharacterId || !charIds.has(scenario.truth.culpritCharacterId)) {
        addError('INVALID_CULPRIT', `Scenario claims hasKiller=true but culpritCharacterId is invalid.`);
      }
    } else if (scenario.truth.culpritCharacterId !== null) {
      addError('CONTRADICTORY_CULPRIT', `Scenario claims hasKiller=false but culpritCharacterId is non-null.`);
    }

    // 3. Card validation & Truth grounding
    const cardIds = new Set<string>();
    const reconciliationByCard = new Map(
      scenario.truth.reconciliationNotes.map((r) => [r.cardId, r])
    );

    if (scenario.cards.length < 15) {
      addWarning('FEW_CARDS', `Scenario has ${scenario.cards.length} cards (target is 15-30 cards).`);
    }

    for (const card of scenario.cards) {
      if (cardIds.has(card.id)) {
        addError('DUPLICATE_CARD_ID', `Duplicate card ID: ${card.id}`);
      }
      cardIds.add(card.id);

      if (card.ownerCharacterId && !charIds.has(card.ownerCharacterId)) {
        addError('UNKNOWN_CARD_OWNER', `Card ${card.id} references unknown owner ${card.ownerCharacterId}`);
      }

      for (const tlId of card.relatedTimelineEventIds) {
        if (!timelineIds.has(tlId)) {
          addError('UNKNOWN_CARD_TIMELINE', `Card ${card.id} references unknown timeline event ${tlId}`);
        }
      }

      // Every Evidence card MUST link to at least one Timeline event in the Truth
      if (card.type === 'EVIDENCE' && card.relatedTimelineEventIds.length === 0) {
        addError('UNGROUNDED_EVIDENCE', `Evidence card ${card.id} is not linked to any True Timeline event.`);
      }

      // Every Distorted, False, or Incomplete Memory MUST have an explicit reconciliation explanation
      if (
        card.type === 'MEMORY' &&
        (card.memorySubtype === 'DISTORTED' ||
          card.memorySubtype === 'FALSE' ||
          card.memorySubtype === 'INCOMPLETE')
      ) {
        if (!reconciliationByCard.has(card.id)) {
          addError(
            'UNEXPLAINED_MEMORY_DISCREPANCY',
            `Memory card ${card.id} (${card.memorySubtype}) lacks a reconciliation note in TruthEngine.`
          );
        }
      }
    }

    // Validate card cross-references & hidden connections
    for (const card of scenario.cards) {
      for (const relEv of card.relatedEvidenceIds) {
        if (!cardIds.has(relEv)) {
          addError('UNKNOWN_RELATED_EVIDENCE', `Card ${card.id} references unknown evidence ${relEv}`);
        }
      }
    }

    for (const hc of scenario.truth.hiddenConnections) {
      for (const evId of hc.evidenceIds) {
        if (!cardIds.has(evId)) {
          addError('UNKNOWN_CONNECTION_EVIDENCE', `Hidden connection ${hc.id} references unknown card ${evId}`);
        }
      }
      if (hc.unlocksCardId && !cardIds.has(hc.unlocksCardId)) {
        addError('UNKNOWN_CONNECTION_UNLOCK', `Hidden connection ${hc.id} unlocks unknown card ${hc.unlocksCardId}`);
      }
    }

    // 4. Leads validation
    for (const lead of scenario.leads) {
      if (!cardIds.has(lead.unlocksCardId)) {
        addError('UNKNOWN_LEAD_CARD', `Lead ${lead.id} unlocks unknown card ${lead.unlocksCardId}`);
      }
    }

    // 5. Rounds validation
    if (scenario.rounds.length !== scenario.totalRounds) {
      addError('ROUND_COUNT_MISMATCH', `rounds.length (${scenario.rounds.length}) !== totalRounds (${scenario.totalRounds})`);
    }
    if (scenario.totalRounds < 3 || scenario.totalRounds > 7) {
      addError('INVALID_ROUND_COUNT', `totalRounds must be 3..7 (got ${scenario.totalRounds})`);
    }

    for (let i = 0; i < scenario.rounds.length; i++) {
      const r = scenario.rounds[i]!;
      if (r.roundNumber !== i + 1) {
        addError('NON_SEQUENTIAL_ROUND', `Round at index ${i} has roundNumber ${r.roundNumber}`);
      }
      for (const pubId of r.publicEventCardIds) {
        if (!cardIds.has(pubId)) {
          addError('UNKNOWN_ROUND_PUBLIC_CARD', `Round ${r.roundNumber} references unknown public card ${pubId}`);
        }
      }
      for (const privId of r.privateCardIds) {
        if (!cardIds.has(privId)) {
          addError('UNKNOWN_ROUND_PRIVATE_CARD', `Round ${r.roundNumber} references unknown private card ${privId}`);
        }
      }
      if (r.votePrompt.options.length === 0 && !r.votePrompt.useActiveCharactersAsOptions) {
        addError('EMPTY_VOTE_OPTIONS', `Round ${r.roundNumber} vote prompt has no options.`);
      }
    }

    // 6. Endings validation
    if (scenario.endings.length < 2) {
      addError('INSUFFICIENT_ENDINGS', `Scenario must define at least 2 possible endings.`);
    }
    const endingIds = new Set<string>();
    for (const ending of scenario.endings) {
      if (endingIds.has(ending.id)) {
        addError('DUPLICATE_ENDING_ID', `Duplicate ending ID: ${ending.id}`);
      }
      endingIds.add(ending.id);
    }

    // 7. Mandatory Spoiler Audit before publication/import (Section 9)
    const spoilerAudit = SpoilerAuditor.auditScenario(scenario);
    if (!spoilerAudit.passed) {
      for (const f of spoilerAudit.findings) {
        addError('SPOILER_AUDIT_FAILED', `[${f.field}] ${f.message}`);
      }
    }

    return {
      scenarioId: scenario.id,
      valid: issues.every((i) => i.severity !== 'ERROR'),
      issues,
    };
  }
}
