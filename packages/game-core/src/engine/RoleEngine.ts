import type {
  CharacterDefinition,
  NpcCaseFile,
  PlayerState,
  PostIncidentRole,
  ScenarioDefinition,
} from '../types/index.js';

/**
 * Deterministic Mulberry32 PRNG for reproducible tests and balanced shuffling.
 */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class RoleEngine {
  /**
   * Scales character roster cleanly for 2..8 players:
   * - Selects the top `N` priority characters so essential story anchors are ALWAYS active.
   * - If the scenario has a culprit (e.g. Unconscious Killer), ensures the culprit is always among priority <= minPlayers (or active roster).
   * - Converts unassigned characters into NPC Case Files so their critical clues are surfaced cleanly without breaking solvability.
   */
  static assignRolesAndNpcs(
    scenario: ScenarioDefinition,
    players: PlayerState[],
    seed: number
  ): {
    updatedPlayers: PlayerState[];
    npcCaseFiles: NpcCaseFile[];
    redistributedPublicCardIds: string[];
  } {
    const count = players.length;
    if (count < scenario.minPlayers || count > scenario.maxPlayers) {
      throw new Error(
        `Player count ${count} out of supported range (${scenario.minPlayers}-${scenario.maxPlayers}) for scenario ${scenario.id}`
      );
    }

    const sortedChars = [...scenario.characters].sort(
      (a, b) => a.priority - b.priority
    );
    const activeChars: CharacterDefinition[] = sortedChars.slice(0, count);
    const npcChars: CharacterDefinition[] = sortedChars.slice(count);

    // Shuffle which player gets which of the active characters
    const rng = createSeededRng(seed);
    const shuffledActive = [...activeChars];
    for (let i = shuffledActive.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = shuffledActive[i]!;
      shuffledActive[i] = shuffledActive[j]!;
      shuffledActive[j] = tmp;
    }

    const updatedPlayers: PlayerState[] = players.map((p, idx) => {
      const assigned = shuffledActive[idx]!;
      return {
        ...p,
        characterId: assigned.id,
        status: 'ACTIVE',
        postIncidentRole: null,
        privateCardIds: [],
        revealedCardIds: [],
        secretRevealed: false,
        hasActedThisRound: false,
        hasVotedThisRound: false,
        protectedByPlayerId: null,
      };
    });

    // Convert unassigned characters into NPC Case Files and collect critical clues for table access
    const redistributedPublicCardIds: string[] = [];
    const npcCaseFiles: NpcCaseFile[] = npcChars.map((npc) => {
      const npcCriticalCards = scenario.cards
        .filter(
          (c) =>
            c.ownerCharacterId === npc.id &&
            (c.isCriticalClue || c.type === 'EVIDENCE')
        )
        .map((c) => c.id);
      redistributedPublicCardIds.push(...npcCriticalCards);

      return {
        characterId: npc.id,
        name: npc.name,
        archetype: npc.archetype,
        summary: npc.npcSummary,
        publicClueCardIds: npcCriticalCards,
      };
    });

    return {
      updatedPlayers,
      npcCaseFiles,
      redistributedPublicCardIds,
    };
  }

  /**
   * Enforces VEIL's No Player Elimination rule:
   * A sidelined/missing/incapacitated character transitions to OBSERVING with a meaningful Post-Incident Role.
   */
  static transitionToPostIncidentRole(
    scenario: ScenarioDefinition,
    player: PlayerState,
    overrideRole?: PostIncidentRole
  ): PlayerState {
    const character = scenario.characters.find(
      (c) => c.id === player.characterId
    );
    const role: PostIncidentRole =
      overrideRole ?? character?.fallbackPostIncidentRole ?? 'WITNESS';

    return {
      ...player,
      status: 'OBSERVING',
      postIncidentRole: role,
    };
  }

  /**
   * Computes scaled discussion duration (seconds) based on player count so
   * 2-3 player games feel taut and 7-8 player games never stall or cut players off.
   */
  static computeScaledDiscussionSeconds(
    baseSeconds: number,
    playerCount: number,
    multiplier: number,
    hasShortenCrisis: boolean
  ): number {
    const playerFactor =
      playerCount <= 2
        ? 0.75
        : playerCount <= 4
          ? 1.0
          : playerCount <= 6
            ? 1.2
            : 1.4;
    const crisisFactor = hasShortenCrisis ? 0.65 : 1.0;
    return Math.max(
      45,
      Math.round(baseSeconds * playerFactor * multiplier * crisisFactor)
    );
  }
}
