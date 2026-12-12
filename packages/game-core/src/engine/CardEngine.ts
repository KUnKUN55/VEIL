import type {
  ActiveCrisisState,
  CardDefinition,
  GameState,
  LocalizedText,
  ScenarioDefinition,
} from '../types/index.js';

export class CardEngine {
  static getCard(
    scenario: ScenarioDefinition,
    cardId: string
  ): CardDefinition | undefined {
    return scenario.cards.find((c) => c.id === cardId);
  }

  /**
   * Applies Phase 1 public cards (Events, Anomalies, Crises, Public Evidence) for the given round.
   */
  static dealRoundPublicCards(
    scenario: ScenarioDefinition,
    state: GameState,
    roundNumber: number
  ): {
    state: GameState;
    triggeredNotices: LocalizedText[];
  } {
    const roundScript = scenario.rounds.find(
      (r) => r.roundNumber === roundNumber
    );
    if (!roundScript) {
      return { state, triggeredNotices: [] };
    }

    const publicCardIds = new Set(state.publicCardIds);
    const discoveredEvidenceIds = new Set(state.discoveredEvidenceIds);
    const flags = new Set(state.flags);
    let tension = state.tension;
    let trust = state.trust;
    let activeCrisis: ActiveCrisisState | null =
      state.activeCrisis && state.activeCrisis.expiresAfterRound >= roundNumber
        ? state.activeCrisis
        : null;
    const triggeredNotices: LocalizedText[] = [];

    for (const cardId of roundScript.publicEventCardIds) {
      const card = this.getCard(scenario, cardId);
      if (!card) continue;

      publicCardIds.add(card.id);
      if (card.type === 'EVIDENCE') {
        discoveredEvidenceIds.add(card.id);
      }

      if (card.effect) {
        if (card.effect.setFlags) {
          for (const f of card.effect.setFlags) flags.add(f);
        }
        if (card.effect.tensionDelta) {
          tension = Math.max(0, Math.min(100, tension + card.effect.tensionDelta));
        }
        if (card.effect.trustDelta) {
          trust = Math.max(0, Math.min(100, trust + card.effect.trustDelta));
        }
        if (card.effect.unlockCardIds) {
          for (const uid of card.effect.unlockCardIds) {
            const unlocked = this.getCard(scenario, uid);
            if (unlocked && unlocked.visibility === 'PUBLIC') {
              publicCardIds.add(uid);
              if (unlocked.type === 'EVIDENCE') discoveredEvidenceIds.add(uid);
            }
          }
        }
        if (card.effect.crisisRule) {
          activeCrisis = {
            cardId: card.id,
            rule: card.effect.crisisRule,
            title: card.title,
            expiresAfterRound: roundNumber,
          };
          triggeredNotices.push({
            th: `วิกฤตการณ์ทำงาน: ${card.title.th}`,
            en: `Active Crisis: ${card.title.en}`,
          });
        }
      }
    }

    return {
      state: {
        ...state,
        publicCardIds: Array.from(publicCardIds),
        discoveredEvidenceIds: Array.from(discoveredEvidenceIds),
        flags: Array.from(flags),
        tension,
        trust,
        activeCrisis,
      },
      triggeredNotices,
    };
  }

  /**
   * Distributes Phase 2 private cards (Memories, Private Messages, Private Evidence).
   * If a private card belongs to an unassigned NPC character (2-7 player scaling),
   * critical clues are surfaced into the NPC Case File / Public Table so solvability is preserved.
   */
  static dealRoundPrivateCards(
    scenario: ScenarioDefinition,
    state: GameState,
    roundNumber: number
  ): GameState {
    const roundScript = scenario.rounds.find(
      (r) => r.roundNumber === roundNumber
    );
    if (!roundScript) return state;

    const publicCardIds = new Set(state.publicCardIds);
    const discoveredEvidenceIds = new Set(state.discoveredEvidenceIds);
    const players = state.players.map((p) => ({
      ...p,
      privateCardIds: [...p.privateCardIds],
    }));

    const unassignedCards: CardDefinition[] = [];

    for (const cardId of roundScript.privateCardIds) {
      const card = this.getCard(scenario, cardId);
      if (!card) continue;

      if (card.ownerCharacterId) {
        const owner = players.find(
          (p) => p.characterId === card.ownerCharacterId
        );
        if (owner) {
          if (!owner.privateCardIds.includes(card.id)) {
            owner.privateCardIds.push(card.id);
          }
          continue;
        }
        // Owner is an NPC in < 8 player games: if critical or memory clue, surface via NPC file or redistribute
        if (card.isCriticalClue || card.type === 'EVIDENCE') {
          publicCardIds.add(card.id);
          if (card.type === 'EVIDENCE') discoveredEvidenceIds.add(card.id);
        } else {
          unassignedCards.push(card);
        }
      } else {
        unassignedCards.push(card);
      }
    }

    // Distribute generic / leftover private insights evenly across active players
    if (unassignedCards.length > 0 && players.length > 0) {
      unassignedCards.forEach((card, idx) => {
        const target = players[(roundNumber + idx) % players.length]!;
        if (!target.privateCardIds.includes(card.id)) {
          target.privateCardIds.push(card.id);
        }
      });
    }

    return {
      ...state,
      players,
      publicCardIds: Array.from(publicCardIds),
      discoveredEvidenceIds: Array.from(discoveredEvidenceIds),
    };
  }

  /**
   * Voluntarily discloses a player's private card onto the shared public Investigation Board.
   */
  static revealPrivateCardToTable(
    scenario: ScenarioDefinition,
    state: GameState,
    playerId: string,
    cardId: string
  ): GameState {
    const player = state.players.find((p) => p.id === playerId);
    if (!player) throw new Error('Player not found');
    if (!player.privateCardIds.includes(cardId)) {
      throw new Error('Cannot reveal a card you do not possess');
    }

    const card = this.getCard(scenario, cardId);
    if (!card) throw new Error('Card not found');

    const publicCardIds = new Set(state.publicCardIds);
    publicCardIds.add(cardId);

    const discoveredEvidenceIds = new Set(state.discoveredEvidenceIds);
    if (card.type === 'EVIDENCE') {
      discoveredEvidenceIds.add(cardId);
    }

    const updatedPlayers = state.players.map((p) =>
      p.id === playerId
        ? {
            ...p,
            revealedCardIds: p.revealedCardIds.includes(cardId)
              ? p.revealedCardIds
              : [...p.revealedCardIds, cardId],
          }
        : p
    );

    const trust = Math.min(100, state.trust + 4);

    return {
      ...state,
      players: updatedPlayers,
      publicCardIds: Array.from(publicCardIds),
      discoveredEvidenceIds: Array.from(discoveredEvidenceIds),
      trust,
      messages: [
        ...state.messages,
        {
          id: `sys-reveal-${Date.now()}-${cardId}`,
          roundNumber: state.currentRound,
          timestamp: Date.now(),
          senderPlayerId: null,
          senderName: 'ARCHIVE',
          recipientPlayerId: null,
          isAnonymous: false,
          isSystem: true,
          content: `${player.name} disclosed "${card.title.th}" onto the Investigation Board.`,
          localizedContent: {
            th: `${player.name} เปิดเผยเอกสาร "${card.title.th}" ลงบนกระดานสืบสวน`,
            en: `${player.name} disclosed "${card.title.en}" onto the Investigation Board.`,
          },
        },
      ],
    };
  }
}
