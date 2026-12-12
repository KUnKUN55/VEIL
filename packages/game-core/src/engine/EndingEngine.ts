import type {
  EndingDefinition,
  GameState,
  ScenarioDefinition,
  TruthFileReport,
} from '../types/index.js';
import { TruthEngine } from './TruthEngine.js';

export class EndingEngine {
  /**
   * Evaluates scenario endings in priority order (lowest priority integer first)
   * and returns the matched ending alongside the compiled THE TRUTH FILE.
   */
  static evaluateEnding(
    scenario: ScenarioDefinition,
    state: GameState
  ): {
    ending: EndingDefinition;
    truthFile: TruthFileReport;
  } {
    const sortedEndings = [...scenario.endings].sort(
      (a, b) => a.priority - b.priority
    );

    const verifiedConnectionCount = new Set(
      state.evidenceLinks
        .map((l) => l.verifiedConnectionId)
        .filter((id): id is string => id !== null)
    ).size;

    const evidenceCardIds = new Set(
      scenario.cards.filter((c) => c.type === 'EVIDENCE').map((c) => c.id)
    );
    const discoveredEvidenceCount = new Set([
      ...state.discoveredEvidenceIds,
      ...state.publicCardIds.filter((id) => evidenceCardIds.has(id)),
    ]).size;

    let matched: EndingDefinition | undefined;

    for (const candidate of sortedEndings) {
      const cond = candidate.condition;
      let ok = true;

      if (cond.requiredFlags) {
        for (const f of cond.requiredFlags) {
          if (!state.flags.includes(f)) {
            ok = false;
            break;
          }
        }
      }
      if (!ok) continue;

      if (cond.forbiddenFlags) {
        for (const f of cond.forbiddenFlags) {
          if (state.flags.includes(f)) {
            ok = false;
            break;
          }
        }
      }
      if (!ok) continue;

      if (
        cond.minDiscoveredEvidence !== undefined &&
        discoveredEvidenceCount < cond.minDiscoveredEvidence
      ) {
        continue;
      }

      if (
        cond.minVerifiedConnections !== undefined &&
        verifiedConnectionCount < cond.minVerifiedConnections
      ) {
        continue;
      }

      if (cond.maxTension !== undefined && state.tension > cond.maxTension) {
        continue;
      }

      if (cond.minTrust !== undefined && state.trust < cond.minTrust) {
        continue;
      }

      if (cond.accusedCulpritCorrectly !== undefined) {
        const hasCorrect = state.flags.includes('ACCUSED_CULPRIT_CORRECTLY');
        if (cond.accusedCulpritCorrectly !== hasCorrect) continue;
      }

      if (cond.accusedInnocent !== undefined) {
        const hasFalse = state.flags.includes('ACCUSED_INNOCENT');
        if (cond.accusedInnocent !== hasFalse) continue;
      }

      if (cond.requiredVoteOptionIds) {
        for (const req of cond.requiredVoteOptionIds) {
          const log = state.consequenceHistory.find(
            (c) => c.roundNumber === req.roundNumber
          );
          if (!log || log.voteWinningOptionId !== req.optionId) {
            ok = false;
            break;
          }
        }
      }
      if (!ok) continue;

      matched = candidate;
      break;
    }

    const finalEnding = matched ?? sortedEndings[sortedEndings.length - 1]!;
    const truthFile = TruthEngine.buildTruthFile(scenario, state, finalEnding);

    return {
      ending: finalEnding,
      truthFile,
    };
  }
}
