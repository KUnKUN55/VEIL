export type Locale = 'th' | 'en';

export interface LocalizedText {
  th: string;
  en: string;
}

export function t(text: LocalizedText, locale: Locale): string {
  return text[locale] || text.th || text.en;
}

export type ScenarioCategory =
  | 'MURDER_MYSTERY'
  | 'UNCONSCIOUS_KILLER'
  | 'ACCIDENT_MYSTERY'
  | 'PSYCHOLOGICAL_MYSTERY'
  | 'SUPERNATURAL_MYSTERY'
  | 'DISAPPEARANCE'
  | 'CONSPIRACY'
  | 'SURVIVAL_HORROR'
  | 'MEMORY_FRAGMENTATION'
  | 'TRAGIC_MYSTERY'
  | 'UNKNOWN_UNCLASSIFIED'
  | 'EXPERIMENTAL';

export type CoopMode =
  | 'COOPERATIVE'
  | 'SEMI_COOPERATIVE'
  | 'COMPETITIVE'
  | 'INDIVIDUAL_OBJECTIVES'
  | 'PURE_MYSTERY';

export type UnconsciousKillerType =
  | 'NONE'
  | 'TYPE_A_UNCONSCIOUS'
  | 'TYPE_B_INDIRECT'
  | 'TYPE_C_NO_KILLER'
  | 'TYPE_D_SUPERNATURAL'
  | 'TYPE_E_MULTIPLE_CONNECTIONS';

export type GamePhase =
  | 'LOBBY'
  | 'INCIDENT'
  | 'REVELATION'
  | 'INVESTIGATION'
  | 'ACTION'
  | 'VOTING'
  | 'CONSEQUENCE'
  | 'ENDED';

export type PostIncidentRole =
  | 'MEMORY_CONTRIBUTOR'
  | 'WITNESS'
  | 'OBSERVER'
  | 'MESSAGE_SENDER'
  | 'EVIDENCE_HOLDER';

export type PlayerStatus = 'ACTIVE' | 'OBSERVING';

export type CardType =
  | 'EVIDENCE'
  | 'MEMORY'
  | 'EVENT'
  | 'MESSAGE'
  | 'ANOMALY'
  | 'DECISION'
  | 'CRISIS'
  | 'SPECIAL';

export type MemorySubtype =
  | 'TRUE'
  | 'INCOMPLETE'
  | 'DISTORTED'
  | 'FALSE'
  | 'FORGOTTEN';

export type MessageSubtype =
  | 'PUBLIC'
  | 'PRIVATE'
  | 'ANONYMOUS'
  | 'LAST_MESSAGE'
  | 'UNVERIFIED';

export type CardVisibility = 'PUBLIC' | 'PRIVATE' | 'TARGETED' | 'LOCKED';

export type HiddenConditionType =
  | 'FRAGMENTED_MEMORY'
  | 'FALSE_MEMORY'
  | 'HIDDEN_MESSAGE'
  | 'UNRELIABLE_WITNESS'
  | 'MISSING_TIME'
  | 'UNKNOWN_INFLUENCE'
  | 'SECRET_OBLIGATION'
  | 'EMOTIONAL_CONFLICT'
  | 'UNCONSCIOUS_PERPETRATOR';

export type ActionType =
  | 'INVESTIGATE'
  | 'REVEAL'
  | 'QUESTION'
  | 'OBSERVE'
  | 'PROTECT'
  | 'CONNECT_EVIDENCE'
  | 'FOLLOW_LEAD'
  | 'SEND_ANONYMOUS_NOTE';

export type VoteType =
  | 'ACCUSATION'
  | 'TRUTH'
  | 'DECISION'
  | 'CONFIDENCE'
  | 'COOPERATION'
  | 'SCENARIO_SPECIFIC';

export type VoteRevealMode = 'SIMULTANEOUS' | 'IMMEDIATE';

export type EndingType =
  | 'TRUE_REVELATION'
  | 'FALSE_ACCUSATION'
  | 'SURVIVAL'
  | 'UNKNOWN_ENDING'
  | 'BITTERSWEET_ENDING'
  | 'SECRET_REVEALED'
  | 'COLLECTIVE_TRUTH'
  | 'UNRESOLVED'
  | 'ALTERNATE_ENDING'
  | 'SCENARIO_SPECIFIC';

export type AmbientTrackId =
  | 'rain-manor'
  | 'empty-sanatorium'
  | 'signal-station'
  | 'glass-conservatory'
  | 'coastal-lighthouse';
