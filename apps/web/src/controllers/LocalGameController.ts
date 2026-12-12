import type {
  ActionType,
  GameSettings,
  GameState,
  PlayerProjectedView,
  PublicCaseSummary,
  ScenarioDefinition,
  SpoilerAuditFinding,
} from '@veil/game-core/public';

const LOCAL_STORAGE_KEY = 'veil_local_session_v1';
const IDB_DB_NAME = 'veil_local_db';
const IDB_STORE = 'sessions';

type FullGameCoreModule = typeof import('@veil/game-core');

export interface LocalPlayerSetup {
  name: string;
  pin?: string;
}

export interface LocalStartConfig {
  selectionMode: 'MANUAL' | 'RANDOM';
  scenarioId: string | null;
  players: LocalPlayerSetup[];
  settings: Partial<GameSettings>;
}

/**
 * Strictly Offline Local Pass & Play Controller.
 * NEVER invokes online APIs or WebSockets.
 * Lazily loads the full offline game engine ONLY when Local Pass & Play or local JSON import is used —
 * keeping the Online Multiplayer browser bundle 100% free of Hidden Truth data.
 */
export class LocalGameController {
  private core: FullGameCoreModule | null = null;
  private state: GameState | null = null;
  private playedCaseIds: string[] = [];
  private listeners = new Set<() => void>();

  constructor() {
    this.hydrateSync();
  }

  private async ensureCore(): Promise<FullGameCoreModule> {
    if (!this.core) {
      this.core = await import('@veil/game-core');
    }
    return this.core;
  }

  async preloadForResume(): Promise<boolean> {
    if (!this.state) return false;
    await this.ensureCore();
    this.emit();
    return true;
  }

  private emit(): void {
    for (const cb of this.listeners) cb();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private hydrateSync(): void {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as GameState;
        if (parsed && parsed.mode === 'LOCAL' && parsed.scenarioId) {
          this.state = parsed;
        }
      }
    } catch {
      // Ignore corrupt snapshot
    }
  }

  private persist(): void {
    if (typeof window === 'undefined') return;
    if (!this.state) {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
      void this.clearIndexedDb();
      return;
    }
    try {
      // Strip any TruthFile prior to ENDED (already null by engine invariant)
      const safeSnapshot: GameState = {
        ...this.state,
        truthFile: this.state.phase === 'ENDED' ? this.state.truthFile : null,
      };
      const serialized = JSON.stringify(safeSnapshot);
      window.localStorage.setItem(LOCAL_STORAGE_KEY, serialized);
      void this.writeIndexedDb(safeSnapshot);
    } catch {
      // Ignore storage quota errors
    }
  }

  private async writeIndexedDb(snapshot: GameState): Promise<void> {
    if (typeof indexedDB === 'undefined') return;
    return new Promise((resolve) => {
      const req = indexedDB.open(IDB_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => {
        try {
          const tx = req.result.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(snapshot, LOCAL_STORAGE_KEY);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      };
      req.onerror = () => resolve();
    });
  }

  private async clearIndexedDb(): Promise<void> {
    if (typeof indexedDB === 'undefined') return;
    return new Promise((resolve) => {
      const req = indexedDB.open(IDB_DB_NAME, 1);
      req.onsuccess = () => {
        try {
          if (req.result.objectStoreNames.contains(IDB_STORE)) {
            const tx = req.result.transaction(IDB_STORE, 'readwrite');
            tx.objectStore(IDB_STORE).delete(LOCAL_STORAGE_KEY);
          }
        } catch {
          // ignore
        }
        resolve();
      };
      req.onerror = () => resolve();
    });
  }

  hasSavedSession(): boolean {
    return this.state !== null;
  }

  isEngineLoaded(): boolean {
    return this.core !== null;
  }

  getRawState(): GameState | null {
    return this.state;
  }

  async importCustomScenarioJson(
    rawJson: string
  ): Promise<{
    ok: boolean;
    summary?: PublicCaseSummary;
    errorMessage?: string;
    spoilerFindings?: SpoilerAuditFinding[];
  }> {
    const core = await this.ensureCore();
    const parsed = JSON.parse(rawJson) as ScenarioDefinition;
    const validation = core.registerCustomScenario(parsed);
    if (!validation.valid) {
      return {
        ok: false,
        errorMessage: validation.issues
          .map((i) => `${i.code}: ${i.message}`)
          .join(' | '),
      };
    }
    return {
      ok: true,
      summary: core.toPublicCaseSummary(parsed),
    };
  }

  async startNewLocalGame(config: LocalStartConfig): Promise<GameState> {
    const core = await this.ensureCore();
    const seedArr = new Uint32Array(2);
    crypto.getRandomValues(seedArr);

    const scenario =
      config.selectionMode === 'RANDOM' || !config.scenarioId
        ? core.pickRandomEligibleScenario(
            config.players.length,
            seedArr[1]!,
            this.playedCaseIds
          )
        : core.getScenarioById(config.scenarioId);

    if (!scenario) {
      throw new Error(`Case not found: ${config.scenarioId ?? 'RANDOM'}`);
    }
    if (!this.playedCaseIds.includes(scenario.id)) {
      this.playedCaseIds.push(scenario.id);
    }

    this.state = core.SharedGameRules.startGame({
      sessionId: `local-${Date.now()}`,
      roomCode: null,
      mode: 'LOCAL',
      scenario,
      players: config.players.map((p, idx) => ({
        id: `local-p-${idx + 1}`,
        name: p.name.trim() || `ผู้เล่น ${idx + 1}`,
        isHost: idx === 0,
        localPin: p.pin?.trim() || undefined,
      })),
      settings: config.settings,
      seed: seedArr[0]!,
    });

    this.persist();
    this.emit();
    return this.state;
  }

  clearSession(): void {
    this.state = null;
    this.persist();
    this.emit();
  }

  verifyPlayerPin(playerId: string, enteredPin: string): boolean {
    if (!this.state) return false;
    const player = this.state.players.find((p) => p.id === playerId);
    if (!player) return false;
    if (!player.localPin) return true;
    return player.localPin === enteredPin.trim();
  }

  getProjectedViewForPlayer(playerId: string): PlayerProjectedView | null {
    if (!this.state || !this.core) return null;
    const scenario = this.core.getScenarioById(this.state.scenarioId);
    if (!scenario) return null;
    return this.core.SharedGameRules.projectStateForPlayer(
      scenario,
      this.state,
      playerId
    );
  }

  advancePhase(): void {
    if (!this.state || !this.core) return;
    const scenario = this.core.getScenarioById(this.state.scenarioId);
    if (!scenario) return;
    this.state = this.core.SharedGameRules.advancePhase(scenario, this.state);
    this.persist();
    this.emit();
  }

  sendMessage(input: {
    playerId: string;
    content: string;
    recipientPlayerId?: string | null;
    isAnonymous?: boolean;
  }): void {
    if (!this.state || !this.core) return;
    this.state = this.core.SharedGameRules.submitMessage(this.state, input);
    this.persist();
    this.emit();
  }

  pinEvidence(input: {
    playerId: string;
    cardId: string;
    slotTimestamp: string;
    note: string;
  }): void {
    if (!this.state || !this.core) return;
    const scenario = this.core.getScenarioById(this.state.scenarioId);
    if (!scenario) return;
    this.state = this.core.SharedGameRules.pinEvidenceToTimeline(
      scenario,
      this.state,
      input
    );
    this.persist();
    this.emit();
  }

  linkEvidence(input: {
    playerId: string;
    cardIdA: string;
    cardIdB: string;
    hypothesis: string;
  }): void {
    if (!this.state || !this.core) return;
    const scenario = this.core.getScenarioById(this.state.scenarioId);
    if (!scenario) return;
    this.state = this.core.SharedGameRules.linkEvidenceOnBoard(
      scenario,
      this.state,
      input
    );
    this.persist();
    this.emit();
  }

  revealCard(playerId: string, cardId: string): void {
    if (!this.state || !this.core) return;
    const scenario = this.core.getScenarioById(this.state.scenarioId);
    if (!scenario) return;
    this.state = this.core.SharedGameRules.revealCard(
      scenario,
      this.state,
      playerId,
      cardId
    );
    this.persist();
    this.emit();
  }

  revealSecret(playerId: string): void {
    if (!this.state || !this.core) return;
    const scenario = this.core.getScenarioById(this.state.scenarioId);
    if (!scenario) return;
    this.state = this.core.SharedGameRules.revealPersonalSecret(
      scenario,
      this.state,
      playerId
    );
    this.persist();
    this.emit();
  }

  submitAction(input: {
    playerId: string;
    actionType: ActionType;
    targetId?: string;
    secondaryTargetId?: string;
    note?: string;
  }): void {
    if (!this.state || !this.core) return;
    const scenario = this.core.getScenarioById(this.state.scenarioId);
    if (!scenario) return;
    this.state = this.core.SharedGameRules.submitAction(scenario, this.state, {
      actionId: `loc-act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...input,
    });
    this.persist();
    this.emit();
  }

  submitVote(playerId: string, optionId: string): void {
    if (!this.state || !this.core) return;
    this.state = this.core.SharedGameRules.submitVote(
      this.state,
      playerId,
      optionId
    );
    this.persist();
    this.emit();
  }
}

export const localGameController = new LocalGameController();
