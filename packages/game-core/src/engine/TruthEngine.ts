import type {
  EndingDefinition,
  GameState,
  HiddenConnection,
  ObjectiveEvaluation,
  ScenarioDefinition,
  TruthFileReport,
} from '../types/index.js';
import { toPublicCaseSummary } from './SpoilerAuditor.js';

export class TruthEngine {
  /**
   * Checks whether two evidence card IDs form a canonical hidden connection in the Scenario's Truth.
   */
  static findMatchingConnection(
    scenario: ScenarioDefinition,
    cardIdA: string,
    cardIdB: string
  ): HiddenConnection | null {
    if (cardIdA === cardIdB) return null;
    for (const conn of scenario.truth.hiddenConnections) {
      const [first, second] = conn.evidenceIds;
      if (
        (first === cardIdA && second === cardIdB) ||
        (first === cardIdB && second === cardIdA)
      ) {
        return conn;
      }
    }
    return null;
  }

  /**
   * Evaluates every active player's Personal Objective against final game state and ending.
   */
  static evaluateObjectives(
    scenario: ScenarioDefinition,
    state: GameState,
    ending: EndingDefinition
  ): ObjectiveEvaluation[] {
    const results: ObjectiveEvaluation[] = [];
    for (const player of state.players) {
      if (!player.characterId) continue;
      const char = scenario.characters.find((c) => c.id === player.characterId);
      if (!char) continue;

      const obj = char.objective;
      let completed = true;

      if (obj.requiredFlag && !state.flags.includes(obj.requiredFlag)) {
        completed = false;
      }
      if (obj.forbiddenFlag && state.flags.includes(obj.forbiddenFlag)) {
        completed = false;
      }
      if (
        obj.requiredEndingTypes &&
        obj.requiredEndingTypes.length > 0 &&
        !obj.requiredEndingTypes.includes(ending.type)
      ) {
        completed = false;
      }
      if (obj.requiredCardIds && obj.requiredCardIds.length > 0) {
        const knownPool = new Set([
          ...state.publicCardIds,
          ...state.discoveredEvidenceIds,
          ...player.privateCardIds,
        ]);
        for (const reqCard of obj.requiredCardIds) {
          if (!knownPool.has(reqCard)) {
            completed = false;
            break;
          }
        }
      }

      results.push({
        playerId: player.id,
        playerName: player.name,
        characterId: char.id,
        objectiveTitle: obj.title,
        completed,
      });
    }
    return results;
  }

  /**
   * Compiles the complete post-game THE TRUTH FILE dossier.
   * Only called when transitioning to Phase 'ENDED'.
   */
  static buildTruthFile(
    scenario: ScenarioDefinition,
    state: GameState,
    ending: EndingDefinition
  ): TruthFileReport {
    const allEvidenceCards = scenario.cards.filter((c) => c.type === 'EVIDENCE');
    const discoveredSet = new Set([
      ...state.discoveredEvidenceIds,
      ...state.publicCardIds.filter((id) =>
        allEvidenceCards.some((card) => card.id === id)
      ),
    ]);

    const discoveredEvidenceIds = allEvidenceCards
      .filter((c) => discoveredSet.has(c.id))
      .map((c) => c.id);
    const missedEvidenceIds = allEvidenceCards
      .filter((c) => !discoveredSet.has(c.id))
      .map((c) => c.id);

    const verifiedConnectionIds = new Set(
      state.evidenceLinks
        .map((l) => l.verifiedConnectionId)
        .filter((id): id is string => id !== null)
    );
    const verifiedConnections = scenario.truth.hiddenConnections.filter((hc) =>
      verifiedConnectionIds.has(hc.id)
    );

    const characterSummaries = scenario.characters.map((character) => {
      const assignedPlayer = state.players.find(
        (p) => p.characterId === character.id
      );
      return {
        character,
        playerName: assignedPlayer ? assignedPlayer.name : null,
        secretRevealed: assignedPlayer ? assignedPlayer.secretRevealed : false,
        wasCulprit: scenario.truth.culpritCharacterId === character.id,
      };
    });

    const objectiveEvaluations = this.evaluateObjectives(scenario, state, ending);

    return {
      scenarioId: scenario.id,
      caseInfo: toPublicCaseSummary(scenario),
      trueCategory: scenario.category,
      trueSecondaryCategories: scenario.secondaryCategories ?? [],
      trueCoopMode: scenario.coopMode,
      ending,
      truth: scenario.truth,
      allCards: scenario.cards,
      allHiddenConnections: scenario.truth.hiddenConnections,
      discoveredEvidenceIds,
      missedEvidenceIds,
      verifiedConnections,
      memoryReconciliations: scenario.truth.reconciliationNotes,
      allTimelineEvents: [...scenario.truth.trueTimeline].sort(
        (a, b) => a.order - b.order
      ),
      playerPins: state.timelinePins,
      decisionsAndVotes: state.consequenceHistory,
      characterSummaries,
      objectiveEvaluations,
      endingType: ending.type,
    };
  }
}
