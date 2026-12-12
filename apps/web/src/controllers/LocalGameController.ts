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
const MAX_PIN_ATTEMPTS = 3;
const PIN_LOCKOUT_MS = 15_000;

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

export interface PinVerificationResult {
  ok: boolean;
  attemptsRemaining: number;
  lockedUntilMs: number | null;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function computeSaltedPinHash(pin: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`veil-pin-v1:${salt}:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

function constantTimeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Strictly Offline Local Pass & Play Controller.
 * - Lazily loads the offline engine chunk only when Local Pass & Play is used.
 * - Hashes player PINs with per-player salted SHA-256 (ZERO plaintext PINs in localStorage/IndexedDB).
 * - Enforces rate-limited PIN retries (3 failed tries -> 15s cooldown).
 */
export class LocalGameController {
  private core: FullGameCoreModule | null = null;
  private state: GameState | null = null;
  private playedCaseIds: string[] = [];
  private pinFailTracker = new Map<string, { failures: number; lockedUntil: number }>();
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

  getRawState(): GameState | null {
    return this.state;
  }

  getPinLockoutStatus(playerId: string): {
    attemptsRemaining: number;
    lockedUntilMs: number | null;
  } {
    const rec = this.pinFailTracker.get(playerId);
    if (!rec) return { attemptsRemaining: MAX_PIN_ATTEMPTS, lockedUntilMs: null };
    const now = Date.now();
    if (rec.lockedUntil > now) {
      return { attemptsRemaining: 0, lockedUntilMs: rec.lockedUntil };
    }
    if (rec.lockedUntil > 0 && rec.lockedUntil <= now) {
      this.pinFailTracker.delete(playerId);
      return { attemptsRemaining: MAX_PIN_ATTEMPTS, lockedUntilMs: null };
    }
    return {
      attemptsRemaining: Math.max(0, MAX_PIN_ATTEMPTS - rec.failures),
      lockedUntilMs: null,
    };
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

    // Validate non-empty unique names & mandatory 4-digit PINs when enabled
    const seenNames = new Set<string>();
    const requirePin = Boolean(config.settings.requireLocalPin);

    const preparedPlayers = await Promise.all(
      config.players.map(async (p, idx) => {
        const cleanName = p.name.trim();
        if (!cleanName) {
          throw new Error(`EMPTY_PLAYER_NAME:${idx + 1}`);
        }
        const key = cleanName.toLowerCase();
        if (seenNames.has(key)) {
          throw new Error(`DUPLICATE_PLAYER_NAME:${cleanName}`);
        }
        seenNames.add(key);

        let localPinHash: string | undefined;
        let localPinSalt: string | undefined;
        if (requirePin) {
          const cleanPin = (p.pin ?? '').trim();
          if (!/^\d{4}$/.test(cleanPin)) {
            throw new Error(`INVALID_PIN:${cleanName}`);
          }
          const saltBytes = new Uint8Array(12);
          crypto.getRandomValues(saltBytes);
          localPinSalt = bytesToHex(saltBytes);
          localPinHash = await computeSaltedPinHash(cleanPin, localPinSalt);
        }

        return {
          id: `local-p-${idx + 1}`,
          name: cleanName,
          isHost: idx === 0,
          localPinHash,
          localPinSalt,
        };
      })
    );

    const seedArr = new Uint32Array(2);
    crypto.getRandomValues(seedArr);

    const scenario =
      config.selectionMode === 'RANDOM' || !config.scenarioId
        ? core.pickRandomEligibleScenario(
            preparedPlayers.length,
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

    this.pinFailTracker.clear();
    this.state = core.SharedGameRules.startGame({
      sessionId: `local-${Date.now()}`,
      roomCode: null,
      mode: 'LOCAL',
      scenario,
      players: preparedPlayers,
      settings: config.settings,
      seed: seedArr[0]!,
    });

    this.persist();
    this.emit();
    return this.state;
  }

  clearSession(): void {
    this.state = null;
    this.pinFailTracker.clear();
    this.persist();
    this.emit();
  }

  async verifyPlayerPin(
    playerId: string,
    enteredPin: string
  ): Promise<PinVerificationResult> {
    if (!this.state) {
      return { ok: false, attemptsRemaining: 0, lockedUntilMs: null };
    }
    const player = this.state.players.find((p) => p.id === playerId);
    if (!player) {
      return { ok: false, attemptsRemaining: 0, lockedUntilMs: null };
    }

    // If PIN mode is off, allow immediately
    if (!this.state.settings.requireLocalPin) {
      return { ok: true, attemptsRemaining: MAX_PIN_ATTEMPTS, lockedUntilMs: null };
    }

    // If PIN mode is on, player MUST have a hashed PIN configured
    if (!player.localPinHash || !player.localPinSalt) {
      return { ok: false, attemptsRemaining: 0, lockedUntilMs: null };
    }

    const now = Date.now();
    const rec = this.pinFailTracker.get(playerId);
    if (rec && rec.lockedUntil > now) {
      return { ok: false, attemptsRemaining: 0, lockedUntilMs: rec.lockedUntil };
    }

    const candidateHash = await computeSaltedPinHash(
      enteredPin.trim(),
      player.localPinSalt
    );
    if (constantTimeHexEqual(candidateHash, player.localPinHash)) {
      this.pinFailTracker.delete(playerId);
      return { ok: true, attemptsRemaining: MAX_PIN_ATTEMPTS, lockedUntilMs: null };
    }

    const prevFailures = rec && rec.lockedUntil <= now ? 0 : (rec?.failures ?? 0);
    const nextFailures = prevFailures + 1;
    if (nextFailures >= MAX_PIN_ATTEMPTS) {
      const lockedUntil = now + PIN_LOCKOUT_MS;
      this.pinFailTracker.set(playerId, { failures: nextFailures, lockedUntil });
      return { ok: false, attemptsRemaining: 0, lockedUntilMs: lockedUntil };
    }

    this.pinFailTracker.set(playerId, { failures: nextFailures, lockedUntil: 0 });
    return {
      ok: false,
      attemptsRemaining: MAX_PIN_ATTEMPTS - nextFailures,
      lockedUntilMs: null,
    };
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
  }): { verified: boolean } {
    if (!this.state || !this.core) return { verified: false };
    const scenario = this.core.getScenarioById(this.state.scenarioId);
    if (!scenario) return { verified: false };
    const beforeCount = this.state.evidenceLinks.filter(
      (l) => l.verifiedConnectionId !== null
    ).length;
    this.state = this.core.SharedGameRules.linkEvidenceOnBoard(
      scenario,
      this.state,
      input
    );
    const afterCount = this.state.evidenceLinks.filter(
      (l) => l.verifiedConnectionId !== null
    ).length;
    this.persist();
    this.emit();
    return { verified: afterCount > beforeCount };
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
