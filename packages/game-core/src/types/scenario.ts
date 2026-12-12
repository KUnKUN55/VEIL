import type {
  ActionType,
  AmbientTrackId,
  CardType,
  CardVisibility,
  CoopMode,
  EndingType,
  HiddenConditionType,
  LocalizedText,
  MemorySubtype,
  MessageSubtype,
  PostIncidentRole,
  ScenarioCategory,
  UnconsciousKillerType,
  VoteRevealMode,
  VoteType,
} from './common.js';

export interface TimelineEvent {
  id: string;
  timestamp: string; // e.g. "21:40"
  order: number;
  title: LocalizedText;
  description: LocalizedText;
  involvedCharacterIds: string[];
  isCritical: boolean;
}

export interface MemoryReconciliation {
  cardId: string;
  perceivedDetail: LocalizedText;
  actualTruth: LocalizedText;
  causeOfDiscrepancy: LocalizedText;
}

export interface HiddenConnection {
  id: string;
  evidenceIds: [string, string];
  title: LocalizedText;
  insight: LocalizedText;
  unlocksFlag?: string;
  unlocksCardId?: string;
}

export interface CharacterRelationship {
  fromCharacterId: string;
  toCharacterId: string;
  label: LocalizedText;
  isHidden: boolean;
}

export interface TruthDefinition {
  scenarioId: string;
  mainIncident: LocalizedText;
  causeOfIncident: LocalizedText;
  hasKiller: boolean;
  culpritCharacterId: string | null;
  unconsciousKillerType: UnconsciousKillerType;
  trueTimeline: TimelineEvent[];
  reconciliationNotes: MemoryReconciliation[];
  hiddenConnections: HiddenConnection[];
  relationships: CharacterRelationship[];
  fullExplanation: LocalizedText;
  unresolvedQuestions: LocalizedText[];
  alternativeInterpretations: LocalizedText[];
}

export interface PersonalSecret {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  isGuilty: boolean;
  revealFlag: string;
  revealImpact: LocalizedText;
}

export interface HiddenCondition {
  type: HiddenConditionType;
  /**
   * Diegetic title shown to the player (never reveals "Unconscious Killer" directly).
   */
  playerVisibleTitle: LocalizedText;
  playerVisibleDescription: LocalizedText;
  /**
   * True mechanical explanation revealed in THE TRUTH FILE.
   */
  truthExplanation: LocalizedText;
  mechanicalEffect: LocalizedText;
  isUnconsciousCulprit?: boolean;
}

export interface PersonalObjective {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  /**
   * Evaluated at game end against flags, discovered cards, or ending type.
   */
  requiredFlag?: string;
  forbiddenFlag?: string;
  requiredEndingTypes?: EndingType[];
  requiredCardIds?: string[];
}

export interface CharacterDefinition {
  id: string;
  priority: number; // 1..8 ordering for 2-8 player scaling
  archetype: LocalizedText;
  name: LocalizedText;
  age: number;
  portrait: string; // path or emblem key
  background: LocalizedText;
  personality: LocalizedText;
  knownInformation: LocalizedText;
  specialAbility: {
    name: LocalizedText;
    description: LocalizedText;
    preferredAction: ActionType;
  };
  characterStory: LocalizedText;
  secret: PersonalSecret;
  hiddenCondition: HiddenCondition;
  objective: PersonalObjective;
  fallbackPostIncidentRole: PostIncidentRole;
  /**
   * Summary surfaced as an NPC Case File when playerCount < priority.
   */
  npcSummary: LocalizedText;
}

export interface CardEffect {
  unlockCardIds?: string[];
  setFlags?: string[];
  tensionDelta?: number;
  trustDelta?: number;
  crisisRule?: 'BLOCK_PRIVATE_MESSAGES' | 'SHORTEN_TIMER' | 'MANDATORY_REVEAL' | 'SIDELINE_TARGET';
  description?: LocalizedText;
}

export interface CardChoiceOption {
  id: string;
  label: LocalizedText;
  effect: CardEffect;
}

export interface CardDefinition {
  id: string;
  scenarioId: string;
  type: CardType;
  memorySubtype?: MemorySubtype;
  messageSubtype?: MessageSubtype;
  title: LocalizedText;
  description: LocalizedText;
  /**
   * Optional third-person archival framing shown when this character-owned card is surfaced
   * publicly as an NPC Case File (avoiding confusing "You..." phrasing for unassigned NPCs).
   */
  npcDescription?: LocalizedText;
  artwork: string;
  visibility: CardVisibility;
  /**
   * Character ID this private/targeted card belongs to, if any.
   */
  ownerCharacterId?: string;
  /**
   * Populated dynamically when projected onto the public board so readers know whose testimony it is.
   */
  sourceAttribution?: {
    name: LocalizedText;
    archetype: LocalizedText;
    isNpc: boolean;
  };
  /**
   * Which round this card enters play (0 = setup, 1..N = round number).
   */
  roundAvailability: number;
  /**
   * Evidence ID tag shown in archive monospace (e.g., "EV-01").
   */
  archiveCode: string;
  triggerCondition?: string;
  effect?: CardEffect;
  optionalChoices?: CardChoiceOption[];
  resolution?: LocalizedText;
  relatedEvidenceIds: string[];
  relatedTimelineEventIds: string[];
  isCriticalClue?: boolean;
}

export interface InvestigationLead {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  availableFromRound: number;
  unlocksCardId: string;
  setsFlag?: string;
  requiredAction: ActionType;
}

export interface VoteOption {
  id: string;
  label: LocalizedText;
  description?: LocalizedText;
  /**
   * If set, ties this option to a characterId (e.g. for Accusation or Cooperation votes).
   */
  targetCharacterId?: string;
  setsFlag?: string;
  tensionDelta?: number;
  trustDelta?: number;
  sidelinesCharacterId?: string;
}

export interface VotePrompt {
  id: string;
  type: VoteType;
  title: LocalizedText;
  question: LocalizedText;
  revealMode: VoteRevealMode;
  allowAbstain: boolean;
  /**
   * If true, options are dynamically built from active characters in addition to static options.
   */
  useActiveCharactersAsOptions?: boolean;
  options: VoteOption[];
  tieBreakerRule: 'ABSTAIN_STATUS_QUO' | 'HIGHEST_TENSION' | 'FIRST_LEADING_OPTION';
  consequenceSummary: LocalizedText;
}

export interface RoundScript {
  roundNumber: number;
  title: LocalizedText;
  narrativeIntro: LocalizedText;
  publicEventCardIds: string[];
  privateCardIds: string[];
  allowedActions: ActionType[];
  baseDiscussionSeconds: number;
  votePrompt: VotePrompt;
}

export interface EndingCondition {
  requiredFlags?: string[];
  forbiddenFlags?: string[];
  minDiscoveredEvidence?: number;
  minVerifiedConnections?: number;
  requiredVoteOptionIds?: { roundNumber: number; optionId: string }[];
  maxTension?: number;
  minTrust?: number;
  /**
   * Evaluated when accusing a specific character on the final accusation vote.
   */
  accusedCulpritCorrectly?: boolean;
  accusedInnocent?: boolean;
}

export interface EndingDefinition {
  id: string;
  type: EndingType;
  priority: number; // lower number = checked first
  title: LocalizedText;
  subtitle: LocalizedText;
  summary: LocalizedText;
  epilogue: LocalizedText;
  isGroupVictory: boolean;
  condition: EndingCondition;
}

export interface PublicCaseSummary {
  id: string;
  code: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  atmosphericTeaser: LocalizedText;
  publicBriefing: LocalizedText;
  coverArtwork: string;
  minPlayers: number;
  maxPlayers: number;
  estimatedMinutes: number;
  totalRounds: number;
  difficulty: 'STANDARD' | 'INTRICATE' | 'PSYCHOLOGICAL';
  contentWarnings: LocalizedText[];
  classification: 'CLASSIFIED';
  unlocked: boolean;
  ambientTrack: AmbientTrackId;
}

export interface ScenarioDefinition {
  schemaVersion: '1.0';
  id: string;
  code: string; // e.g. "CASE-001"
  title: LocalizedText;
  subtitle: LocalizedText;
  tagline: LocalizedText;
  shortDescription: LocalizedText;
  fullBackground: LocalizedText;
  category: ScenarioCategory;
  secondaryCategories?: ScenarioCategory[];
  coopMode: CoopMode;
  difficulty: 'STANDARD' | 'INTRICATE' | 'PSYCHOLOGICAL';
  minPlayers: number;
  maxPlayers: number;
  estimatedMinutes: number;
  totalRounds: number;
  coverArtwork: string;
  ambientTrack: AmbientTrackId;
  contentWarnings: LocalizedText[];
  truth: TruthDefinition;
  characters: CharacterDefinition[];
  cards: CardDefinition[];
  leads: InvestigationLead[];
  rounds: RoundScript[];
  endings: EndingDefinition[];
}
