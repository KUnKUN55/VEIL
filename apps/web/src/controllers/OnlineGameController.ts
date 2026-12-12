import {
  PUBLIC_CASE_CATALOG,
  type ActionType,
  type GameSettings,
  type PlayerProjectedView,
  type PublicCaseSummary,
} from '@veil/game-core/public';

const ONLINE_SESSION_KEY = 'veil_online_session_v1';

export type CaseSelectionMode = 'MANUAL' | 'RANDOM';

export interface OnlineLobbyPlayer {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
  isConnected: boolean;
  disconnectedAt: number | null;
}

export interface OnlineLobbySnapshot {
  roomCode: string;
  selectionMode: CaseSelectionMode;
  scenarioId: string | null;
  selectedCase: PublicCaseSummary | null;
  phase: 'LOBBY' | 'IN_GAME' | 'ENDED';
  players: OnlineLobbyPlayer[];
  settings: GameSettings;
  createdAt: number;
  expiresAt: number;
}

export interface StoredOnlineCredentials {
  roomCode: string;
  playerId: string;
  token: string;
  playerName: string;
}

export interface OnlineControllerSnapshot {
  connectionStatus: 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'RECONNECTING' | 'ERROR';
  roomCode: string | null;
  selfPlayerId: string | null;
  lobby: OnlineLobbySnapshot | null;
  game: PlayerProjectedView | null;
  lastError: string | null;
  latencyMs: number | null;
}

function getRealtimeHttpBase(): string {
  const configured = import.meta.env.VITE_REALTIME_URL as string | undefined;
  if (configured && configured.trim().length > 0) {
    return configured.replace(/\/+$/, '');
  }
  return '/api/realtime';
}

function buildWsUrl(roomCode: string, playerId: string, token: string): string {
  const httpBase = getRealtimeHttpBase();
  const params = new URLSearchParams({ playerId, token });
  if (httpBase.startsWith('http://') || httpBase.startsWith('https://')) {
    const wsBase = httpBase.replace(/^http/, 'ws');
    return `${wsBase}/rooms/${roomCode}/ws?${params.toString()}`;
  }
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}${httpBase}/rooms/${roomCode}/ws?${params.toString()}`;
}

/**
 * Strictly Online Multiplayer Controller communicating with Cloudflare Durable Objects (`apps/realtime`).
 * Imports ONLY `@veil/game-core/public` — ZERO Hidden Truth ever touches the Online browser bundle.
 */
export class OnlineGameController {
  private ws: WebSocket | null = null;
  private credentials: StoredOnlineCredentials | null = null;
  private reconnectTimer: number | null = null;
  private pingTimer: number | null = null;
  private reconnectAttempt = 0;
  private intentionalDisconnect = false;
  private listeners = new Set<() => void>();

  private snapshot: OnlineControllerSnapshot = {
    connectionStatus: 'DISCONNECTED',
    roomCode: null,
    selfPlayerId: null,
    lobby: null,
    game: null,
    lastError: null,
    latencyMs: null,
  };

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const cb of this.listeners) cb();
  }

  getSnapshot(): OnlineControllerSnapshot {
    return this.snapshot;
  }

  getStoredCredentials(): StoredOnlineCredentials | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.sessionStorage.getItem(ONLINE_SESSION_KEY);
      return raw ? (JSON.parse(raw) as StoredOnlineCredentials) : null;
    } catch {
      return null;
    }
  }

  private saveCredentials(creds: StoredOnlineCredentials | null): void {
    this.credentials = creds;
    if (typeof window === 'undefined') return;
    if (creds) {
      window.sessionStorage.setItem(ONLINE_SESSION_KEY, JSON.stringify(creds));
    } else {
      window.sessionStorage.removeItem(ONLINE_SESSION_KEY);
    }
  }

  async fetchPublicCases(): Promise<PublicCaseSummary[]> {
    try {
      const base = getRealtimeHttpBase();
      const res = await fetch(`${base}/cases`);
      if (!res.ok) return PUBLIC_CASE_CATALOG;
      const data = (await res.json()) as { cases?: PublicCaseSummary[] };
      return Array.isArray(data.cases) && data.cases.length > 0
        ? data.cases
        : PUBLIC_CASE_CATALOG;
    } catch {
      return PUBLIC_CASE_CATALOG;
    }
  }

  async createRoom(input: {
    hostName: string;
    selectionMode: CaseSelectionMode;
    scenarioId: string | null;
    locale: 'th' | 'en';
  }): Promise<StoredOnlineCredentials> {
    this.snapshot = { ...this.snapshot, lastError: null, connectionStatus: 'CONNECTING' };
    this.emit();

    const base = getRealtimeHttpBase();
    const res = await fetch(`${base}/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    const data = (await res.json()) as {
      roomCode?: string;
      playerId?: string;
      token?: string;
      lobby?: OnlineLobbySnapshot;
      message?: string;
    };

    if (!res.ok || !data.roomCode || !data.playerId || !data.token) {
      const errMsg = data.message || 'Unable to create online room.';
      this.snapshot = { ...this.snapshot, connectionStatus: 'ERROR', lastError: errMsg };
      this.emit();
      throw new Error(errMsg);
    }

    const creds: StoredOnlineCredentials = {
      roomCode: data.roomCode,
      playerId: data.playerId,
      token: data.token,
      playerName: input.hostName,
    };
    this.saveCredentials(creds);
    this.snapshot = {
      ...this.snapshot,
      roomCode: creds.roomCode,
      selfPlayerId: creds.playerId,
      lobby: data.lobby ?? null,
    };
    this.connectSocket(creds);
    return creds;
  }

  async joinRoom(input: {
    roomCode: string;
    playerName: string;
    reconnectCreds?: StoredOnlineCredentials;
  }): Promise<StoredOnlineCredentials> {
    const cleanCode = input.roomCode.trim().toUpperCase();
    this.snapshot = { ...this.snapshot, lastError: null, connectionStatus: 'CONNECTING' };
    this.emit();

    const base = getRealtimeHttpBase();
    const res = await fetch(`${base}/rooms/${cleanCode}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerName: input.playerName,
        reconnectPlayerId: input.reconnectCreds?.playerId,
        reconnectToken: input.reconnectCreds?.token,
      }),
    });

    const data = (await res.json()) as {
      roomCode?: string;
      playerId?: string;
      token?: string;
      lobby?: OnlineLobbySnapshot;
      message?: string;
    };

    if (!res.ok || !data.roomCode || !data.playerId || !data.token) {
      const errMsg = data.message || 'Unable to join room';
      this.snapshot = { ...this.snapshot, connectionStatus: 'ERROR', lastError: errMsg };
      this.emit();
      throw new Error(errMsg);
    }

    const creds: StoredOnlineCredentials = {
      roomCode: data.roomCode,
      playerId: data.playerId,
      token: data.token,
      playerName: input.playerName,
    };
    this.saveCredentials(creds);
    this.snapshot = {
      ...this.snapshot,
      roomCode: creds.roomCode,
      selfPlayerId: creds.playerId,
      lobby: data.lobby ?? null,
    };
    this.connectSocket(creds);
    return creds;
  }

  async tryResumeSession(): Promise<boolean> {
    const stored = this.getStoredCredentials();
    if (!stored) return false;
    try {
      await this.joinRoom({
        roomCode: stored.roomCode,
        playerName: stored.playerName,
        reconnectCreds: stored,
      });
      return true;
    } catch {
      this.saveCredentials(null);
      return false;
    }
  }

  private connectSocket(creds: StoredOnlineCredentials): void {
    this.cleanupTimers();
    this.intentionalDisconnect = false;
    if (this.ws) {
      try {
        this.ws.close(1000, 'Reconnecting');
      } catch {
        // ignore
      }
    }

    const url = buildWsUrl(creds.roomCode, creds.playerId, creds.token);
    const socket = new WebSocket(url);
    this.ws = socket;

    socket.onopen = () => {
      this.reconnectAttempt = 0;
      this.snapshot = {
        ...this.snapshot,
        connectionStatus: 'CONNECTED',
        lastError: null,
      };
      this.emit();
      this.pingTimer = window.setInterval(() => {
        this.send({ type: 'PING', ts: Date.now() });
      }, 15_000);
      this.send({ type: 'PING', ts: Date.now() });
    };

    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(String(event.data)) as
          | { type: 'PONG'; ts: number }
          | {
              type: 'ROOM_STATE';
              lobby: OnlineLobbySnapshot;
              game: PlayerProjectedView | null;
              selfPlayerId: string;
            }
          | { type: 'ERROR'; message: string }
          | { type: 'ROOM_EXPIRED'; message: string };

        if (msg.type === 'PONG') {
          this.snapshot = {
            ...this.snapshot,
            latencyMs: Math.max(1, Date.now() - msg.ts),
          };
          this.emit();
          return;
        }
        if (msg.type === 'ROOM_STATE') {
          this.snapshot = {
            ...this.snapshot,
            roomCode: msg.lobby.roomCode,
            selfPlayerId: msg.selfPlayerId,
            lobby: msg.lobby,
            game: msg.game,
            lastError: null,
          };
          this.emit();
          return;
        }
        if (msg.type === 'ERROR') {
          this.snapshot = { ...this.snapshot, lastError: msg.message };
          this.emit();
          return;
        }
        if (msg.type === 'ROOM_EXPIRED') {
          this.intentionalDisconnect = true;
          this.saveCredentials(null);
          this.snapshot = {
            connectionStatus: 'DISCONNECTED',
            roomCode: null,
            selfPlayerId: null,
            lobby: null,
            game: null,
            lastError: msg.message,
            latencyMs: null,
          };
          this.emit();
        }
      } catch {
        // ignore malformed frames
      }
    };

    socket.onclose = () => {
      this.cleanupTimers();
      if (this.intentionalDisconnect || !this.credentials) {
        this.snapshot = { ...this.snapshot, connectionStatus: 'DISCONNECTED' };
        this.emit();
        return;
      }
      this.reconnectAttempt++;
      const delay = Math.min(8000, 600 * Math.pow(1.6, this.reconnectAttempt));
      this.snapshot = { ...this.snapshot, connectionStatus: 'RECONNECTING' };
      this.emit();
      this.reconnectTimer = window.setTimeout(() => {
        if (this.credentials && !this.intentionalDisconnect) {
          this.connectSocket(this.credentials);
        }
      }, delay);
    };

    socket.onerror = () => {
      this.snapshot = {
        ...this.snapshot,
        lastError: 'Realtime connection interrupted — retrying...',
      };
      this.emit();
    };
  }

  private cleanupTimers(): void {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pingTimer !== null) {
      window.clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private send(payload: Record<string, unknown>): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      this.snapshot = {
        ...this.snapshot,
        lastError: 'Not connected to room — reconnecting...',
      };
      this.emit();
      return;
    }
    this.ws.send(JSON.stringify(payload));
  }

  setReady(ready: boolean): void {
    this.send({ type: 'SET_READY', ready });
  }

  selectScenario(selectionMode: CaseSelectionMode, scenarioId: string | null): void {
    this.send({ type: 'SELECT_SCENARIO', selectionMode, scenarioId });
  }

  updateSettings(settings: Partial<GameSettings>): void {
    this.send({ type: 'UPDATE_SETTINGS', settings });
  }

  startGame(): void {
    this.send({ type: 'START_GAME' });
  }

  advancePhase(): void {
    this.send({ type: 'ADVANCE_PHASE' });
  }

  sendMessage(input: {
    content: string;
    recipientPlayerId?: string | null;
    isAnonymous?: boolean;
  }): void {
    this.send({ type: 'SEND_MESSAGE', ...input });
  }

  pinEvidence(input: {
    cardId: string;
    slotTimestamp: string;
    note: string;
  }): void {
    this.send({ type: 'PIN_EVIDENCE', ...input });
  }

  linkEvidence(input: {
    cardIdA: string;
    cardIdB: string;
    hypothesis: string;
  }): void {
    this.send({ type: 'LINK_EVIDENCE', ...input });
  }

  revealCard(cardId: string): void {
    this.send({ type: 'REVEAL_CARD', cardId });
  }

  revealSecret(): void {
    this.send({ type: 'REVEAL_SECRET' });
  }

  submitAction(input: {
    actionType: ActionType;
    targetId?: string;
    secondaryTargetId?: string;
    note?: string;
  }): void {
    this.send({
      type: 'SUBMIT_ACTION',
      actionId: `onl-act-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      ...input,
    });
  }

  submitVote(optionId: string): void {
    this.send({ type: 'SUBMIT_VOTE', optionId });
  }

  claimHostIfOffline(): void {
    this.send({ type: 'CLAIM_HOST_IF_OFFLINE' });
  }

  resetToLobby(): void {
    this.send({ type: 'RESET_TO_LOBBY' });
  }

  leaveRoom(): void {
    this.intentionalDisconnect = true;
    this.cleanupTimers();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'LEAVE_ROOM' }));
      this.ws.close(1000, 'User left');
    }
    this.ws = null;
    this.saveCredentials(null);
    this.snapshot = {
      connectionStatus: 'DISCONNECTED',
      roomCode: null,
      selfPlayerId: null,
      lobby: null,
      game: null,
      lastError: null,
      latencyMs: null,
    };
    this.emit();
  }
}

export const onlineGameController = new OnlineGameController();
