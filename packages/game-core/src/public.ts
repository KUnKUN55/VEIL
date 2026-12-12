/**
 * @veil/game-core/public
 * STRICTLY SPOILER-FREE BROWSER ENTRY POINT.
 * Contains ONLY types, localization helpers, PublicCaseSummary catalog,
 * and SpoilerAuditor. ZERO Hidden Truth, ZERO culprit IDs, ZERO scenarios.
 */
export * from './types/index.js';
export { PUBLIC_CASE_CATALOG, getPublicCaseById } from './publicCatalog.js';
export {
  SpoilerAuditor,
  toPublicCaseSummary,
  type SpoilerAuditFinding,
  type SpoilerAuditResult,
} from './engine/SpoilerAuditor.js';

import type { GameSettings } from './types/index.js';

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  locale: 'th',
  discussionTimeMultiplier: 1,
  privacyCountdownSeconds: 3,
  requireLocalPin: false,
  darkPrivacyScreen: true,
};
