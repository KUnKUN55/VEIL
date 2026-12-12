import type {
  ActionType,
  GameSettings,
  GameState,
  PlayerProjectedView,
  PlayerState,
  PublicPlayerProjection,
  ScenarioDefinition,
  SelfPlayerProjection,
} from '../types/index.js';
import { ActionEngine, type SubmitActionInput } from './ActionEngine.js';
import { CardEngine } from './CardEngine.js';
import { EndingEngine } from './EndingEngine.js';
import { RoleEngine } from './RoleEngine.js';
import { toPublicCaseSummary } from './SpoilerAuditor.js';
import { TruthEngine } from './TruthEngine.js';
import { VotingEngine } from './VotingEngine.js';

export interface CreateGameOptions {
  sessionId: string;
  roomCode: string | null;
  mode: 'LOCAL' | 'ONLINE';
  scenario: ScenarioDefinition;
  players: {
    id: string;
    name: string;
    isHost?: boolean;
    localPinHash?: string;
    localPinSalt?: string;
  }[];
  settings?: Partial<GameSettings>;
  seed?: number;
}

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  locale: 'th',
  discussionTimeMultiplier: 1,
  privacyCountdownSeconds: 3,
  requireLocalPin: false,
  darkPrivacyScreen: true,
};

export class SharedGameRules {
  /**
   * Initializes a playable GameState at Round 1 Phase 1 (INCIDENT),
   * assigning roles for 2..8 players, generating NPC Case Files for any
   * unassigned roles, and dealing Round 1 public events.
   */
  static startGame(options: CreateGameOptions): GameState {
    const now = Date.now();
    const settings: GameSettings = {
      ...DEFAULT_GAME_SETTINGS,
      ...options.settings,
    };

    const initialPlayers: PlayerState[] = options.players.map((p, idx) => ({
      id: p.id,
      name: p.name.trim() || `Player ${idx + 1}`,
      isHost: p.isHost ?? idx === 0,
      isReady: true,
      isConnected: true,
      characterId: null,
      status: 'ACTIVE',
      postIncidentRole: null,
      privateCardIds: [],
      revealedCardIds: [],
      secretRevealed: false,
      hasActedThisRound: false,
      hasVotedThisRound: false,
      protectedByPlayerId: null,
      localPinHash: p.localPinHash,
      localPinSalt: p.localPinSalt,
    }));

    const seed = options.seed ?? (now % 2147483647);
    const { updatedPlayers, npcCaseFiles, redistributedPublicCardIds } =
      RoleEngine.assignRolesAndNpcs(options.scenario, initialPlayers, seed);

    // Setup cards available at round 0
    const setupPublicCards = options.scenario.cards
      .filter((c) => c.roundAvailability === 0 && c.visibility === 'PUBLIC')
      .map((c) => c.id);

    const basePublic = Array.from(
      new Set([...setupPublicCards, ...redistributedPublicCardIds])
    );
    const baseEvidence = basePublic.filter(
      (id) => CardEngine.getCard(options.scenario, id)?.type === 'EVIDENCE'
    );

    let state: GameState = {
      sessionId: options.sessionId,
      roomCode: options.roomCode,
      mode: options.mode,
      scenarioId: options.scenario.id,
      phase: 'INCIDENT',
      currentRound: 1,
      totalRounds: options.scenario.totalRounds,
      phaseStartedAt: now,
      phaseDurationSeconds: 60,
      players: updatedPlayers,
      npcCaseFiles,
      publicCardIds: basePublic,
      discoveredEvidenceIds: baseEvidence,
      unlockedCardIds: [...basePublic],
      flags: [],
      tension: 25,
      trust: 50,
      activeCrisis: null,
      timelinePins: [],
      evidenceLinks: [],
      messages: [
        {
          id: `sys-start-${now}`,
          roundNumber: 1,
          timestamp: now,
          senderPlayerId: null,
          senderName: 'VEIL ARCHIVE',
          recipientPlayerId: null,
          isAnonymous: false,
          isSystem: true,
          content: options.scenario.rounds[0]?.narrativeIntro.th ?? '',
          localizedContent: options.scenario.rounds[0]?.narrativeIntro,
        },
      ],
      actionRecords: [],
      processedActionIds: [],
      currentVote: null,
      consequenceHistory: [],
      truthFile: null,
      settings,
      createdAt: now,
      updatedAt: now,
    };

    const dealtPublic = CardEngine.dealRoundPublicCards(
      options.scenario,
      state,
      1
    );
    state = dealtPublic.state;

    // Deal Round 0 private character cards immediately into private hands
    const roundZeroPrivate = options.scenario.cards.filter(
      (c) => c.roundAvailability === 0 && c.visibility === 'PRIVATE'
    );
    for (const card of roundZeroPrivate) {
      if (!card.ownerCharacterId) continue;
      const owner = state.players.find(
        (p) => p.characterId === card.ownerCharacterId
      );
      if (owner && !owner.privateCardIds.includes(card.id)) {
        owner.privateCardIds.push(card.id);
      }
    }

    return state;
  }

  /**
   * Advances the 6-phase state machine cleanly:
   * INCIDENT -> REVELATION -> INVESTIGATION -> ACTION -> VOTING -> CONSEQUENCE -> (next INCIDENT or ENDED)
   */
  static advancePhase(
    scenario: ScenarioDefinition,
    state: GameState
  ): GameState {
    const now = Date.now();
    const roundScript = scenario.rounds.find(
      (r) => r.roundNumber === state.currentRound
    );

    switch (state.phase) {
      case 'INCIDENT': {
        const withPrivate = CardEngine.dealRoundPrivateCards(
          scenario,
          state,
          state.currentRound
        );
        return {
          ...withPrivate,
          phase: 'REVELATION',
          phaseStartedAt: now,
          phaseDurationSeconds: 90,
          updatedAt: now,
        };
      }

      case 'REVELATION': {
        const hasShorten = state.activeCrisis?.rule === 'SHORTEN_TIMER';
        const discussionSeconds = RoleEngine.computeScaledDiscussionSeconds(
          roundScript?.baseDiscussionSeconds ?? 180,
          state.players.length,
          state.settings.discussionTimeMultiplier,
          hasShorten
        );
        return {
          ...state,
          phase: 'INVESTIGATION',
          phaseStartedAt: now,
          phaseDurationSeconds: discussionSeconds,
          updatedAt: now,
        };
      }

      case 'INVESTIGATION': {
        return {
          ...state,
          phase: 'ACTION',
          phaseStartedAt: now,
          phaseDurationSeconds: 90,
          players: state.players.map((p) => ({
            ...p,
            hasActedThisRound: false,
            protectedByPlayerId: null,
          })),
          updatedAt: now,
        };
      }

      case 'ACTION': {
        const voteSession = VotingEngine.createVoteSession(scenario, state);
        return {
          ...state,
          phase: 'VOTING',
          phaseStartedAt: now,
          phaseDurationSeconds: 75,
          currentVote: voteSession,
          players: state.players.map((p) => ({
            ...p,
            hasVotedThisRound: false,
          })),
          updatedAt: now,
        };
      }

      case 'VOTING': {
        const { state: votedState, voteSummary, triggeredEffects } =
          VotingEngine.resolveVote(scenario, state);

        const roundActionOutcomes = votedState.actionRecords
          .filter((a) => a.roundNumber === state.currentRound)
          .map((a) => a.publicOutcome);

        const log = {
          roundNumber: state.currentRound,
          voteWinningOptionId: votedState.currentVote?.winningOptionId ?? null,
          voteSummary,
          actionOutcomes: roundActionOutcomes,
          triggeredEffects,
        };

        return {
          ...votedState,
          phase: 'CONSEQUENCE',
          phaseStartedAt: now,
          phaseDurationSeconds: 60,
          consequenceHistory: [...votedState.consequenceHistory, log],
          messages: [
            ...votedState.messages,
            {
              id: `sys-conseq-${state.currentRound}-${now}`,
              roundNumber: state.currentRound,
              timestamp: now,
              senderPlayerId: null,
              senderName: 'ARCHIVE',
              recipientPlayerId: null,
              isAnonymous: false,
              isSystem: true,
              content: voteSummary.th,
              localizedContent: voteSummary,
            },
          ],
          updatedAt: now,
        };
      }

      case 'CONSEQUENCE': {
        // Check if final round reached or an immediate ending trigger flag is active
        const nextRound = state.currentRound + 1;
        if (
          nextRound > scenario.totalRounds ||
          state.flags.includes('FORCE_IMMEDIATE_ENDING')
        ) {
          const { truthFile } = EndingEngine.evaluateEnding(scenario, state);
          return {
            ...state,
            phase: 'ENDED',
            phaseStartedAt: now,
            phaseDurationSeconds: 0,
            truthFile,
            updatedAt: now,
          };
        }

        const nextScript = scenario.rounds.find(
          (r) => r.roundNumber === nextRound
        );

        let nextState: GameState = {
          ...state,
          phase: 'INCIDENT',
          currentRound: nextRound,
          phaseStartedAt: now,
          phaseDurationSeconds: 60,
          currentVote: null,
          players: state.players.map((p) => ({
            ...p,
            hasActedThisRound: false,
            hasVotedThisRound: false,
            protectedByPlayerId: null,
          })),
          messages: nextScript
            ? [
                ...state.messages,
                {
                  id: `sys-round-${nextRound}-${now}`,
                  roundNumber: nextRound,
                  timestamp: now,
                  senderPlayerId: null,
                  senderName: 'VEIL ARCHIVE',
                  recipientPlayerId: null,
                  isAnonymous: false,
                  isSystem: true,
                  content: nextScript.narrativeIntro.th,
                  localizedContent: nextScript.narrativeIntro,
                },
              ]
            : state.messages,
          updatedAt: now,
        };

        const dealtPublic = CardEngine.dealRoundPublicCards(
          scenario,
          nextState,
          nextRound
        );
        nextState = dealtPublic.state;
        return nextState;
      }

      default:
        return state;
    }
  }

  static submitMessage(
    state: GameState,
    input: {
      playerId: string;
      content: string;
      recipientPlayerId?: string | null;
      isAnonymous?: boolean;
    }
  ): GameState {
    const trimmed = input.content.trim();
    if (!trimmed) return state;
    if (trimmed.length > 600) {
      throw new Error('Message exceeds maximum length of 600 characters');
    }

    const sender = state.players.find((p) => p.id === input.playerId);
    if (!sender) throw new Error('Sender not found');

    const isPrivate = Boolean(input.recipientPlayerId);
    if (
      (isPrivate || input.isAnonymous) &&
      state.activeCrisis?.rule === 'BLOCK_PRIVATE_MESSAGES'
    ) {
      throw new Error('Private and anonymous messages are blocked by the active crisis');
    }

    if (
      isPrivate &&
      !state.players.some((p) => p.id === input.recipientPlayerId)
    ) {
      throw new Error('Recipient not found');
    }

    const now = Date.now();
    return {
      ...state,
      messages: [
        ...state.messages,
        {
          id: `msg-${now}-${state.messages.length}`,
          roundNumber: state.currentRound,
          timestamp: now,
          senderPlayerId: input.isAnonymous ? null : sender.id,
          senderName: input.isAnonymous ? 'ANONYMOUS' : sender.name,
          recipientPlayerId: input.recipientPlayerId ?? null,
          isAnonymous: Boolean(input.isAnonymous),
          isSystem: false,
          content: trimmed,
        },
      ],
      updatedAt: now,
    };
  }

  static pinEvidenceToTimeline(
    scenario: ScenarioDefinition,
    state: GameState,
    input: {
      playerId: string;
      cardId: string;
      slotTimestamp: string;
      note: string;
    }
  ): GameState {
    const player = state.players.find((p) => p.id === input.playerId);
    if (!player) throw new Error('Player not found');
    if (!state.publicCardIds.includes(input.cardId)) {
      throw new Error('Only public cards on the board may be pinned to the shared timeline');
    }
    if (!CardEngine.getCard(scenario, input.cardId)) {
      throw new Error('Card does not exist');
    }

    const now = Date.now();
    return {
      ...state,
      timelinePins: [
        ...state.timelinePins,
        {
          id: `pin-${now}-${state.timelinePins.length}`,
          cardId: input.cardId,
          slotTimestamp: input.slotTimestamp.trim() || '??:??',
          note: input.note.trim().slice(0, 200),
          pinnedByPlayerId: player.id,
          pinnedByName: player.name,
          roundNumber: state.currentRound,
        },
      ],
      updatedAt: now,
    };
  }

  static linkEvidenceOnBoard(
    scenario: ScenarioDefinition,
    state: GameState,
    input: {
      playerId: string;
      cardIdA: string;
      cardIdB: string;
      hypothesis: string;
    }
  ): GameState {
    const player = state.players.find((p) => p.id === input.playerId);
    if (!player) throw new Error('Player not found');
    if (
      !state.publicCardIds.includes(input.cardIdA) ||
      !state.publicCardIds.includes(input.cardIdB)
    ) {
      throw new Error('Both cards must be public on the Investigation Board to link');
    }
    if (input.cardIdA === input.cardIdB) {
      throw new Error('Cannot link a card to itself');
    }

    const match = TruthEngine.findMatchingConnection(
      scenario,
      input.cardIdA,
      input.cardIdB
    );
    const flags = [...state.flags];
    const publicCardIds = [...state.publicCardIds];
    const discoveredEvidenceIds = [...state.discoveredEvidenceIds];
    const unlockedCardIds = [...state.unlockedCardIds];

    if (match) {
      if (match.unlocksFlag && !flags.includes(match.unlocksFlag)) {
        flags.push(match.unlocksFlag);
      }
      if (match.unlocksCardId && !publicCardIds.includes(match.unlocksCardId)) {
        publicCardIds.push(match.unlocksCardId);
        unlockedCardIds.push(match.unlocksCardId);
        const unlocked = CardEngine.getCard(scenario, match.unlocksCardId);
        if (
          unlocked?.type === 'EVIDENCE' &&
          !discoveredEvidenceIds.includes(unlocked.id)
        ) {
          discoveredEvidenceIds.push(unlocked.id);
        }
      }
    }

    const now = Date.now();
    return {
      ...state,
      flags,
      publicCardIds,
      discoveredEvidenceIds,
      unlockedCardIds,
      trust: match ? Math.min(100, state.trust + 4) : state.trust,
      evidenceLinks: [
        ...state.evidenceLinks,
        {
          id: `link-${now}-${state.evidenceLinks.length}`,
          cardIdA: input.cardIdA,
          cardIdB: input.cardIdB,
          hypothesis: input.hypothesis.trim().slice(0, 240),
          createdByPlayerId: player.id,
          createdByName: player.name,
          verifiedConnectionId: match ? match.id : null,
          verifiedInsight: match ? match.insight : null,
        },
      ],
      updatedAt: now,
    };
  }

  static revealCard(
    scenario: ScenarioDefinition,
    state: GameState,
    playerId: string,
    cardId: string
  ): GameState {
    return CardEngine.revealPrivateCardToTable(scenario, state, playerId, cardId);
  }

  static revealPersonalSecret(
    scenario: ScenarioDefinition,
    state: GameState,
    playerId: string
  ): GameState {
    const player = state.players.find((p) => p.id === playerId);
    if (!player || !player.characterId) throw new Error('Player or character missing');
    if (player.secretRevealed) return state;

    const char = scenario.characters.find((c) => c.id === player.characterId);
    if (!char) throw new Error('Character not found');

    const flags = state.flags.includes(char.secret.revealFlag)
      ? state.flags
      : [...state.flags, char.secret.revealFlag];

    const now = Date.now();
    return {
      ...state,
      flags,
      trust: Math.min(100, state.trust + 8),
      tension: Math.max(0, state.tension - 4),
      players: state.players.map((p) =>
        p.id === playerId ? { ...p, secretRevealed: true } : p
      ),
      messages: [
        ...state.messages,
        {
          id: `sys-secret-${now}-${playerId}`,
          roundNumber: state.currentRound,
          timestamp: now,
          senderPlayerId: null,
          senderName: 'CONFESSION',
          recipientPlayerId: null,
          isAnonymous: false,
          isSystem: true,
          content: `${player.name} confessed their secret: ${char.secret.title.th}`,
          localizedContent: {
            th: `${player.name} เปิดเผยความลับส่วนตัว: "${char.secret.title.th}" — ${char.secret.revealImpact.th}`,
            en: `${player.name} confessed their personal secret: "${char.secret.title.en}" — ${char.secret.revealImpact.en}`,
          },
        },
      ],
      updatedAt: now,
    };
  }

  static submitAction(
    scenario: ScenarioDefinition,
    state: GameState,
    input: SubmitActionInput
  ): GameState {
    return ActionEngine.submitAction(scenario, state, input);
  }

  static submitVote(
    state: GameState,
    playerId: string,
    optionId: string
  ): GameState {
    return VotingEngine.castVote(state, playerId, optionId);
  }

  /**
   * SECURITY-CRITICAL PROJECTION:
   * Computes a strictly sanitized state snapshot for a single player.
   * Guarantees:
   * 1. `truthFile` is strictly null until `state.phase === 'ENDED'`.
   * 2. Other players' `privateCardIds`, `secret` (unless revealed), `hiddenCondition`, `objective`, and `privateOutcome` NEVER appear.
   * 3. Private messages between other players NEVER appear.
   * 4. In SIMULTANEOUS vote mode, vote tallies and individual ballots stay hidden until resolution.
   * 5. Unconscious Killer `hiddenCondition.truthExplanation` is scrubbed from `self.character` until ENDED!
   */
  static projectStateForPlayer(
    scenario: ScenarioDefinition,
    state: GameState,
    viewerPlayerId: string
  ): PlayerProjectedView {
    const viewer = state.players.find((p) => p.id === viewerPlayerId);
    if (!viewer) {
      throw new Error(`Viewer player ${viewerPlayerId} is not in this session`);
    }

    const isEnded = state.phase === 'ENDED';
    const rawSelfChar = viewer.characterId
      ? scenario.characters.find((c) => c.id === viewer.characterId) ?? null
      : null;

    // Scrub hidden truthExplanation & isUnconsciousCulprit from viewer's character prior to ENDED!
    const sanitizedSelfChar = rawSelfChar
      ? isEnded
        ? rawSelfChar
        : {
            ...rawSelfChar,
            hiddenCondition: {
              ...rawSelfChar.hiddenCondition,
              truthExplanation: { th: '[ปิดผนึกจนกว่าจะจบเรื่อง]', en: '[Sealed until Case Resolution]' },
              isUnconsciousCulprit: undefined,
            },
          }
      : null;

    const privateCards = viewer.privateCardIds
      .map((id) => CardEngine.getCard(scenario, id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));

    const npcCharIds = new Set(state.npcCaseFiles.map((n) => n.characterId));
    const publicCards = state.publicCardIds
      .map((id) => CardEngine.getCard(scenario, id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
      .map((card) => {
        if (!card.ownerCharacterId) return card;
        const ownerChar = scenario.characters.find(
          (ch) => ch.id === card.ownerCharacterId
        );
        if (!ownerChar) return card;
        const isNpc = npcCharIds.has(ownerChar.id);
        return {
          ...card,
          description:
            isNpc && card.npcDescription ? card.npcDescription : card.description,
          sourceAttribution: {
            name: ownerChar.name,
            archetype: ownerChar.archetype,
            isNpc,
          },
        };
      });

    const publicPlayers: PublicPlayerProjection[] = state.players.map((p) => {
      const ch = p.characterId
        ? scenario.characters.find((c) => c.id === p.characterId) ?? null
        : null;
      return {
        id: p.id,
        name: p.name,
        isHost: p.isHost,
        isReady: p.isReady,
        isConnected: p.isConnected,
        characterId: p.characterId,
        characterName: ch ? ch.name : null,
        characterArchetype: ch ? ch.archetype : null,
        characterPortrait: ch ? ch.portrait : null,
        knownInformation: ch ? ch.knownInformation : null,
        status: p.status,
        postIncidentRole: p.postIncidentRole,
        revealedCardIds: [...p.revealedCardIds],
        secretRevealed: p.secretRevealed,
        revealedSecret:
          p.secretRevealed && ch
            ? {
                title: ch.secret.title,
                description: ch.secret.description,
              }
            : null,
        hasActedThisRound: p.hasActedThisRound,
        hasVotedThisRound: p.hasVotedThisRound,
      };
    });

    const filteredMessages = state.messages.filter((m) => {
      if (!m.recipientPlayerId) return true; // public / system / anonymous public
      return (
        m.recipientPlayerId === viewerPlayerId ||
        m.senderPlayerId === viewerPlayerId
      );
    });

    const privateActionNotes = state.actionRecords
      .filter((a) => a.playerId === viewerPlayerId && a.privateOutcome)
      .map((a) => a.privateOutcome!);

    const publicActionOutcomes = state.actionRecords.map((a) => ({
      roundNumber: a.roundNumber,
      playerName: a.playerName,
      actionType: a.actionType,
      outcome: a.publicOutcome,
    }));

    const availableLeads = scenario.leads.filter(
      (l) =>
        l.availableFromRound <= state.currentRound &&
        !state.unlockedCardIds.includes(l.unlocksCardId)
    );

    const projectedVote = state.currentVote
      ? {
          promptId: state.currentVote.promptId,
          roundNumber: state.currentVote.roundNumber,
          type: state.currentVote.type,
          title: state.currentVote.title,
          question: state.currentVote.question,
          revealMode: state.currentVote.revealMode,
          allowAbstain: state.currentVote.allowAbstain,
          options: state.currentVote.options,
          totalVotesCast: Object.keys(state.currentVote.ballots).length,
          eligibleVoters: state.players.length,
          isResolved: state.currentVote.isResolved,
          winningOptionId: state.currentVote.isResolved
            ? state.currentVote.winningOptionId
            : null,
          tally:
            state.currentVote.isResolved ||
            state.currentVote.revealMode === 'IMMEDIATE'
              ? state.currentVote.tally
              : null,
          wasTie: state.currentVote.wasTie,
        }
      : null;

    const self: SelfPlayerProjection = {
      id: viewer.id,
      name: viewer.name,
      isHost: viewer.isHost,
      status: viewer.status,
      postIncidentRole: viewer.postIncidentRole,
      character: sanitizedSelfChar,
      privateCards,
      revealedCardIds: [...viewer.revealedCardIds],
      secretRevealed: viewer.secretRevealed,
      hasActedThisRound: viewer.hasActedThisRound,
      hasVotedThisRound: viewer.hasVotedThisRound,
      myVoteOptionId: state.currentVote?.ballots[viewerPlayerId] ?? null,
      privateActionNotes,
    };

    const roundScript = scenario.rounds.find(
      (r) => r.roundNumber === state.currentRound
    );
    const allowedActions = this.getAllowedActionsForPlayer(
      scenario,
      state,
      viewerPlayerId
    );

    return {
      sessionId: state.sessionId,
      roomCode: state.roomCode,
      mode: state.mode,
      scenarioId: state.scenarioId,
      caseInfo: toPublicCaseSummary(scenario),
      phase: state.phase,
      currentRound: state.currentRound,
      totalRounds: state.totalRounds,
      currentRoundTitle: roundScript?.title ?? {
        th: `รอบที่ ${state.currentRound}`,
        en: `Round ${state.currentRound}`,
      },
      currentRoundIntro: roundScript?.narrativeIntro ?? { th: '', en: '' },
      allowedActions,
      phaseStartedAt: state.phaseStartedAt,
      phaseDurationSeconds: state.phaseDurationSeconds,
      tension: state.tension,
      trust: state.trust,
      activeCrisis: state.activeCrisis,
      self,
      players: publicPlayers,
      npcCaseFiles: state.npcCaseFiles,
      publicCards,
      availableLeads,
      timelinePins: state.timelinePins,
      evidenceLinks: state.evidenceLinks,
      messages: filteredMessages,
      publicActionOutcomes,
      currentVote: projectedVote,
      consequenceHistory: state.consequenceHistory,
      truthFile: isEnded ? state.truthFile : null,
      settings: state.settings,
    };
  }

  /**
   * Returns allowed actions for a specific player in the current round.
   */
  static getAllowedActionsForPlayer(
    scenario: ScenarioDefinition,
    state: GameState,
    playerId: string
  ): ActionType[] {
    const player = state.players.find((p) => p.id === playerId);
    if (!player) return [];
    if (player.status === 'OBSERVING') {
      return ['OBSERVE', 'REVEAL', 'CONNECT_EVIDENCE', 'SEND_ANONYMOUS_NOTE'];
    }
    const roundScript = scenario.rounds.find(
      (r) => r.roundNumber === state.currentRound
    );
    return roundScript?.allowedActions ?? [];
  }
}
