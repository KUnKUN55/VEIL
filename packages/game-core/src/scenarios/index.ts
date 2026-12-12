import { ScenarioValidator, type ScenarioValidationResult } from '../engine/ScenarioValidator.js';
import { toPublicCaseSummary } from '../engine/SpoilerAuditor.js';
import type { PublicCaseSummary, ScenarioDefinition } from '../types/index.js';
import { scenarioDontAnswer } from './dontAnswer.js';
import { scenarioSevenMinutesBeforeDawn } from './sevenMinutesBeforeDawn.js';
import { scenarioTheEmptyRoom } from './theEmptyRoom.js';
import { scenarioTheHouseThatRemembers } from './theHouseThatRemembers.js';
import { scenarioTheLastNight } from './theLastNight.js';

export {
  scenarioTheLastNight,
  scenarioTheEmptyRoom,
  scenarioDontAnswer,
  scenarioTheHouseThatRemembers,
  scenarioSevenMinutesBeforeDawn,
};

export const BUILTIN_SCENARIOS: ScenarioDefinition[] = [
  scenarioTheLastNight,
  scenarioTheEmptyRoom,
  scenarioDontAnswer,
  scenarioTheHouseThatRemembers,
  scenarioSevenMinutesBeforeDawn,
];

const customScenarioRegistry = new Map<string, ScenarioDefinition>();

export function getAllScenarios(): ScenarioDefinition[] {
  return [...BUILTIN_SCENARIOS, ...Array.from(customScenarioRegistry.values())];
}

export function getPublicCaseSummaries(): PublicCaseSummary[] {
  return getAllScenarios().map(toPublicCaseSummary);
}

export function getScenarioById(id: string): ScenarioDefinition | undefined {
  return (
    BUILTIN_SCENARIOS.find((s) => s.id === id) ??
    customScenarioRegistry.get(id)
  );
}

/**
 * Blind Random Case Picker (Section 7):
 * Selects an eligible scenario supporting `playerCount` without exposing its category or truth.
 */
export function pickRandomEligibleScenario(
  playerCount: number,
  randomUint32: number,
  excludeIds: string[] = []
): ScenarioDefinition {
  const all = getAllScenarios().filter(
    (s) => playerCount >= s.minPlayers && playerCount <= s.maxPlayers
  );
  if (all.length === 0) {
    throw new Error(`No scenario supports ${playerCount} players`);
  }
  const preferred = all.filter((s) => !excludeIds.includes(s.id));
  const pool = preferred.length > 0 ? preferred : all;
  return pool[Math.abs(randomUint32) % pool.length]!;
}

/**
 * Future-expansion API (Part 20 + Section 9 Spoiler Audit):
 * Rejects any custom scenario failing structural validation OR Spoiler Audit.
 */
export function registerCustomScenario(
  scenario: ScenarioDefinition
): ScenarioValidationResult {
  const result = ScenarioValidator.validate(scenario);
  if (result.valid) {
    customScenarioRegistry.set(scenario.id, scenario);
  }
  return result;
}

export function clearCustomScenarios(): void {
  customScenarioRegistry.clear();
}
