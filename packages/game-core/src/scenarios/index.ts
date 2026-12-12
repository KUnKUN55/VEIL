import { ScenarioValidator, type ScenarioValidationResult } from '../engine/ScenarioValidator.js';
import type { ScenarioDefinition } from '../types/index.js';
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

export function getScenarioById(id: string): ScenarioDefinition | undefined {
  return (
    BUILTIN_SCENARIOS.find((s) => s.id === id) ??
    customScenarioRegistry.get(id)
  );
}

/**
 * Future-expansion API (Part 20): validates and registers community/custom Scenario Packs at runtime.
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
