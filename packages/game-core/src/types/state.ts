import type {
  ActionType,
  CoopMode,
  EndingType,
  GamePhase,
  LocalizedText,
  PlayerStatus,
  PostIncidentRole,
  ScenarioCategory,
  VoteRevealMode,
  VoteType,
} from './common.js';
import type {
  CardDefinition,
  CharacterDefinition,
  EndingDefinition,
  HiddenConnection,
  InvestigationLead,
  MemoryReconciliation,
  PublicCaseSummary,
  TimelineEvent,
  TruthDefinition,
  VoteOption,
} from './scenario.js';

export interface PlayerState {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
  isConnected: boolean;
  characterId: string | null;
  status: PlayerStatus;
  postIncidentRole: PostIncidentRole | null;
  privateCardIds: string[];
  revealedCardIds: string[];
  secretRevealed: boolean;
  hasActedThisRound: boolean;
  hasVotedThisRound: boolean;
  protectedByPlayerId: string | null;
  /**
   * Salted SHA-256 hash of optional 4-digit PIN used strictly in Local Pass & Play mode.
   * Plaintext PINs are NEVER persisted in state, localStorage, or IndexedDB.
   */
  localPinHash?: string;
  localPinSalt?: string;
}

export interface NpcCaseFile {
  characterId: string;
  name: LocalizedText;
  archetype: LocalizedText;
  summary: LocalizedText;
  publicClueCardIds: string[];
}

export interface TimelinePin {
  id: string;
  cardId: string;
  slotTimestamp: string;
  note: string;
  pinnedByPlayerId: string;
  pinnedByName: string;
  roundNumber: number;
}

export interface EvidenceLink {
  id: string;
  cardIdA: string;
  cardIdB: string;
  hypothesis: string;
  createdByPlayerId: string;
  createdByName: string;
  verifiedConnectionId: string | null;
  verifiedInsight: LocalizedText | null;
}

export interface DiscussionMessage {
  id: string;
  roundNumber: number;
  timestamp: number;
  senderPlayerId: string | null; // null if SYSTEM or ANONYMOUS
  senderName: string;
  recipientPlayerId: string | null; // null if public
  isAnonymous: boolean;
  isSystem: boolean;
  content: string;
  localizedContent?: LocalizedText;
}

export interface ActionRecord {
  actionId: string;
  roundNumber: number;
  playerId: string;
  playerName: string;
  actionType: ActionType;
  targetId?: string;
  note?: string;
  publicOutcome: LocalizedText;
  privateOutcome?: LocalizedText;
  unlockedCardId?: string;
}

export interface VoteSession {
  promptId: string;
  roundNumber: number;
  type: VoteType;
  title: LocalizedText;
  question: LocalizedText;
  revealMode: VoteRevealMode;
  allowAbstain: boolean;
  options: VoteOption[];
  /**
   * Map of playerId -> chosen optionId or 'ABSTAIN'. Kept secret until revealed when revealMode === 'SIMULTANEOUS'.
   */
  ballots: Record<string, string>;
  isResolved: boolean;
  winningOptionId: string | null;
  tally: Record<string, number>;
  wasTie: boolean;
}

export interface RoundConsequenceLog {
  roundNumber: number;
  voteWinningOptionId: string | null;
  voteSummary: LocalizedText;
  actionOutcomes: LocalizedText[];
  triggeredEffects: LocalizedText[];
}

export interface ObjectiveEvaluation {
  playerId: string;
  playerName: string;
  characterId: string;
  objectiveTitle: LocalizedText;
  completed: boolean;
}

export interface TruthFileReport {
  scenarioId: string;
  caseInfo: PublicCaseSummary;
  trueCategory: ScenarioCategory;
  trueSecondaryCategories: ScenarioCategory[];
  trueCoopMode: CoopMode;
  ending: EndingDefinition;
  truth: TruthDefinition;
  allCards: CardDefinition[];
  allHiddenConnections: HiddenConnection[];
  discoveredEvidenceIds: string[];
  missedEvidenceIds: string[];
  verifiedConnections: HiddenConnection[];
  memoryReconciliations: MemoryReconciliation[];
  allTimelineEvents: TimelineEvent[];
  playerPins: TimelinePin[];
  decisionsAndVotes: RoundConsequenceLog[];
  characterSummaries: {
    character: CharacterDefinition;
    playerName: string | null;
    secretRevealed: boolean;
    wasCulprit: boolean;
  }[];
  objectiveEvaluations: ObjectiveEvaluation[];
  endingType: EndingType;
}

export interface ActiveCrisisState {
  cardId: string;
  rule: 'BLOCK_PRIVATE_MESSAGES' | 'SHORTEN_TIMER' | 'MANDATORY_REVEAL' | 'SIDELINE_TARGET';
  title: LocalizedText;
  expiresAfterRound: number;
}

export interface GameSettings {
  locale: 'th' | 'en';
  discussionTimeMultiplier: number; // 0.75, 1, 1.5
  privacyCountdownSeconds: number; // local mode
  requireLocalPin: boolean;
  darkPrivacyScreen: boolean;
}

/**
 * Full authoritative server / local-engine GameState.
 * NEVER send this raw object directly to online clients! Always project via `projectStateForPlayer`.
 */
export interface GameState {
  sessionId: string;
  roomCode: string | null;
  mode: 'LOCAL' | 'ONLINE';
  scenarioId: string;
  phase: GamePhase;
  currentRound: number;
  totalRounds: number;
  phaseStartedAt: number;
  phaseDurationSeconds: number;
  players: PlayerState[];
  npcCaseFiles: NpcCaseFile[];
  publicCardIds: string[];
  discoveredEvidenceIds: string[];
  unlockedCardIds: string[];
  flags: string[];
  tension: number; // 0..100
  trust: number; // 0..100
  activeCrisis: ActiveCrisisState | null;
  timelinePins: TimelinePin[];
  evidenceLinks: EvidenceLink[];
  messages: DiscussionMessage[];
  actionRecords: ActionRecord[];
  processedActionIds: string[];
  currentVote: VoteSession | null;
  consequenceHistory: RoundConsequenceLog[];
  truthFile: TruthFileReport | null;
  settings: GameSettings;
  createdAt: number;
  updatedAt: number;
}

/**
 * Strictly sanitized per-player projection safe for network transmission.
 * Contains ZERO secrets of other players and ZERO unrevealed Truth data.
 */
export interface PublicPlayerProjection {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
  isConnected: boolean;
  characterId: string | null;
  characterName: LocalizedText | null;
  characterArchetype: LocalizedText | null;
  characterPortrait: string | null;
  knownInformation: LocalizedText | null;
  status: PlayerStatus;
  postIncidentRole: PostIncidentRole | null;
  revealedCardIds: string[];
  secretRevealed: boolean;
  revealedSecret: {
    title: LocalizedText;
    description: LocalizedText;
  } | null;
  hasActedThisRound: boolean;
  hasVotedThisRound: boolean;
}

export interface SelfPlayerProjection {
  id: string;
  name: string;
  isHost: boolean;
  status: PlayerStatus;
  postIncidentRole: PostIncidentRole | null;
  character: CharacterDefinition | null;
  privateCards: CardDefinition[];
  revealedCardIds: string[];
  secretRevealed: boolean;
  hasActedThisRound: boolean;
  hasVotedThisRound: boolean;
  myVoteOptionId: string | null;
  privateActionNotes: LocalizedText[];
}

export interface PlayerProjectedView {
  sessionId: string;
  roomCode: string | null;
  mode: 'LOCAL' | 'ONLINE';
  scenarioId: string;
  caseInfo: PublicCaseSummary;
  phase: GamePhase;
  currentRound: number;
  totalRounds: number;
  currentRoundTitle: LocalizedText;
  currentRoundIntro: LocalizedText;
  allowedActions: ActionType[];
  phaseStartedAt: number;
  phaseDurationSeconds: number;
  tension: number;
  trust: number;
  activeCrisis: ActiveCrisisState | null;
  self: SelfPlayerProjection;
  players: PublicPlayerProjection[];
  npcCaseFiles: NpcCaseFile[];
  publicCards: CardDefinition[];
  availableLeads: InvestigationLead[];
  timelinePins: TimelinePin[];
  evidenceLinks: EvidenceLink[];
  /**
   * Messages filtered to only public messages, anonymous public notes, and private messages to/from `self.id`.
   */
  messages: DiscussionMessage[];
  publicActionOutcomes: {
    roundNumber: number;
    playerName: string;
    actionType: ActionType;
    outcome: LocalizedText;
  }[];
  currentVote: {
    promptId: string;
    roundNumber: number;
    type: VoteType;
    title: LocalizedText;
    question: LocalizedText;
    revealMode: VoteRevealMode;
    allowAbstain: boolean;
    options: VoteOption[];
    totalVotesCast: number;
    eligibleVoters: number;
    isResolved: boolean;
    winningOptionId: string | null;
    tally: Record<string, number> | null; // null while hidden in SIMULTANEOUS mode
    wasTie: boolean;
  } | null;
  consequenceHistory: RoundConsequenceLog[];
  /**
   * Strictly null until phase === 'ENDED'.
   */
  truthFile: TruthFileReport | null;
  settings: GameSettings;
}
