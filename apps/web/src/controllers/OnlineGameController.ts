import {
  PUBLIC_CASE_CATALOG,
  type ActionType,
  type GameSettings,
  type Locale,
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
  lastErrorCode: string | null;
  latencyMs: number | null;
}

export class OnlineRequestError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = 'OnlineRequestError';
    this.code = code;
  }
}

export function localizeOnlineError(
  code: string | null | undefined,
  rawMessage: string | null | undefined,
  locale: Locale
): string {
  const c = (code ?? '').toUpperCase();
  const msg = rawMessage ?? '';

  const map: Record<string, { th: string; en: string }> = {
    ROOM_NOT_FOUND: {
      th: 'ไม่พบห้องนี้ หรือห้องหมดอายุไปแล้ว — กรุณาตรวจสอบรหัสห้อง 6 ตัวอักษรอีกครั้ง',
      en: 'Room does not exist or has expired — please double-check the 6-character code.',
    },
    NOT_FOUND: {
      th: 'ไม่พบห้องนี้ หรือรูปแบบรหัสห้องไม่ถูกต้อง (รหัสห้องมี 6 ตัวอักษรและตัวเลข)',
      en: 'Room not found or invalid room code format (6 alphanumeric characters).',
    },
    DUPLICATE_NAME: {
      th: 'ชื่อผู้เล่นนี้มีคนใช้อยู่แล้วในห้อง กรุณาเลือกชื่ออื่นเพื่อไม่ให้สับสนตอนโหวต',
      en: 'This display name is already taken in this room. Please pick a unique name.',
    },
    INVALID_NAME: {
      th: 'กรุณากรอกชื่อผู้เล่น (ห้ามเว้นว่างหรือมีเฉพาะช่องว่าง)',
      en: 'Please enter a display name (cannot be empty or spaces only).',
    },
    INVALID_CODE: {
      th: 'กรุณากรอกรหัสห้องให้ครบ (4–8 ตัวอักษร/ตัวเลข)',
      en: 'Please enter a valid room code (4–8 alphanumeric characters).',
    },
    GAME_ALREADY_STARTED: {
      th: 'ห้องนี้เริ่มสืบสวนไปแล้ว ไม่สามารถเข้าเป็นผู้เล่นใหม่กลางเกมได้',
      en: 'This investigation has already started and cannot accept new players.',
    },
    ROOM_FULL: {
      th: 'ห้องนี้มีผู้เล่นครบ 8 คนแล้ว',
      en: 'This room is already full (8/8 players).',
    },
    ROOM_EXPIRED: {
      th: 'ห้องหมดอายุและล้างข้อมูลชั่วคราวแล้ว',
      en: 'Room session expired and temporary state was purged.',
    },
    CODE_COLLISION: {
      th: 'ไม่สามารถออกรหัสห้องได้ชั่วคราว กรุณาลองอีกครั้ง',
      en: 'Unable to allocate a room code right now. Please try again.',
    },
    WS_INTERRUPTED: {
      th: 'การเชื่อมต่อแบบ Real-time สะดุดชั่วคราว — กำลังเชื่อมต่อใหม่อัตโนมัติ...',
      en: 'Realtime connection interrupted — reconnecting automatically...',
    },
    WS_DISCONNECTED: {
      th: 'ยังไม่ได้เชื่อมต่อกับห้อง — กำลังพยายามเชื่อมต่อใหม่...',
      en: 'Not connected to room — reconnecting...',
    },
    NETWORK_ERROR: {
      th: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ออนไลน์ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่',
      en: 'Cannot reach the online server. Please check your connection and try again.',
    },
  };

  if (c && map[c]) {
    return locale === 'th' ? map[c]!.th : map[c]!.en;
  }

  // Fallback pattern matching for server string errors (e.g. WebSocket command rejections)
  const lower = msg.toLowerCase();
  if (lower.includes('room does not exist') || lower.includes('room not found')) {
    return locale === 'th' ? map.ROOM_NOT_FOUND!.th : map.ROOM_NOT_FOUND!.en;
  }
  if (lower.includes('already taken')) {
    return locale === 'th' ? map.DUPLICATE_NAME!.th : map.DUPLICATE_NAME!.en;
  }
  if (lower.includes('cannot be empty')) {
    return locale === 'th' ? map.INVALID_NAME!.th : map.INVALID_NAME!.en;
  }
  if (lower.includes('already started')) {
    return locale === 'th' ? map.GAME_ALREADY_STARTED!.th : map.GAME_ALREADY_STARTED!.en;
  }
  if (lower.includes('already has 8 players')) {
    return locale === 'th' ? map.ROOM_FULL!.th : map.ROOM_FULL!.en;
  }
  if (lower.includes('only host')) {
    return locale === 'th'
      ? 'เฉพาะ Host เท่านั้นที่ดำเนินการคำสั่งนี้ได้'
      : msg;
  }
  if (lower.includes('must be ready')) {
    return locale === 'th'
      ? 'ผู้เล่นทุกคนในห้องต้องกด "พร้อมแล้ว" ก่อนเริ่มเกม'
      : msg;
  }
  if (lower.includes('private messages are blocked')) {
    return locale === 'th'
      ? 'วิกฤตการณ์ในรอบนี้ระงับการส่งข้อความส่วนตัวชั่วคราว'
      : msg;
  }
  if (lower.includes('already voted')) {
    return locale === 'th' ? 'คุณลงคะแนนในรอบนี้ไปแล้ว' : msg;
  }
  if (lower.includes('already acted') || lower.includes('already submitted')) {
    return locale === 'th' ? 'คุณส่งการกระทำในรอบนี้ไปแล้ว' : msg;
  }
  if (lower.includes('cannot link a card to itself')) {
    return locale === 'th'
      ? 'ไม่สามารถเชื่อมโยงหลักฐานชิ้นเดียวกันกับตัวเองได้'
      : msg;
  }
  if (lower.includes('requires') && lower.includes('players')) {
    return locale === 'th'
      ? `จำนวนผู้เล่นยังไม่ตรงตามเงื่อนไขของแฟ้มคดี (${msg})`
      : msg;
  }
  if (lower.includes('host is still connected') || lower.includes('grace period')) {
    return locale === 'th'
      ? 'Host เดิมยังเชื่อมต่ออยู่หรือยังไม่พ้นช่วงเวลารอ 10 วินาที'
      : msg;
  }

  return msg || (locale === 'th' ? 'เกิดข้อผิดพลาดในการเชื่อมต่อห้องออนไลน์' : 'Online room error.');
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
    lastErrorCode: null,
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
    const trimmedName = input.hostName.trim();
    if (!trimmedName) {
      const err = new OnlineRequestError('INVALID_NAME', 'Player name cannot be empty');
      this.snapshot = {
        ...this.snapshot,
        connectionStatus: 'ERROR',
        lastError: err.message,
        lastErrorCode: err.code,
      };
      this.emit();
      throw err;
    }

    this.snapshot = {
      ...this.snapshot,
      lastError: null,
      lastErrorCode: null,
      connectionStatus: 'CONNECTING',
    };
    this.emit();

    const base = getRealtimeHttpBase();
    let res: Response;
    try {
      res = await fetch(`${base}/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, hostName: trimmedName }),
      });
    } catch {
      const err = new OnlineRequestError('NETWORK_ERROR', 'Unable to reach server');
      this.snapshot = {
        ...this.snapshot,
        connectionStatus: 'ERROR',
        lastError: err.message,
        lastErrorCode: err.code,
      };
      this.emit();
      throw err;
    }

    const data = (await res.json().catch(() => ({}))) as {
      roomCode?: string;
      playerId?: string;
      token?: string;
      lobby?: OnlineLobbySnapshot;
      error?: string;
      message?: string;
    };

    if (!res.ok || !data.roomCode || !data.playerId || !data.token) {
      const errCode = data.error || 'CREATE_FAILED';
      const errMsg = data.message || 'Unable to create online room.';
      this.snapshot = {
        ...this.snapshot,
        connectionStatus: 'ERROR',
        lastError: errMsg,
        lastErrorCode: errCode,
      };
      this.emit();
      throw new OnlineRequestError(errCode, errMsg);
    }

    const creds: StoredOnlineCredentials = {
      roomCode: data.roomCode,
      playerId: data.playerId,
      token: data.token,
      playerName: trimmedName,
    };
    this.saveCredentials(creds);
    this.snapshot = {
      ...this.snapshot,
      roomCode: creds.roomCode,
      selfPlayerId: creds.playerId,
      lobby: data.lobby ?? null,
      lastError: null,
      lastErrorCode: null,
    };
    this.connectSocket(creds);
    return creds;
  }

  async joinRoom(input: {
    roomCode: string;
    playerName: string;
    reconnectCreds?: StoredOnlineCredentials;
  }): Promise<StoredOnlineCredentials> {
    const cleanCode = input.roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const trimmedName = input.playerName.trim();
    if (cleanCode.length < 4 || cleanCode.length > 8) {
      const err = new OnlineRequestError('INVALID_CODE', 'Invalid room code');
      this.snapshot = {
        ...this.snapshot,
        connectionStatus: 'ERROR',
        lastError: err.message,
        lastErrorCode: err.code,
      };
      this.emit();
      throw err;
    }
    if (!input.reconnectCreds && !trimmedName) {
      const err = new OnlineRequestError('INVALID_NAME', 'Player name cannot be empty');
      this.snapshot = {
        ...this.snapshot,
        connectionStatus: 'ERROR',
        lastError: err.message,
        lastErrorCode: err.code,
      };
      this.emit();
      throw err;
    }

    this.snapshot = {
      ...this.snapshot,
      lastError: null,
      lastErrorCode: null,
      connectionStatus: 'CONNECTING',
    };
    this.emit();

    const base = getRealtimeHttpBase();
    let res: Response;
    try {
      res = await fetch(`${base}/rooms/${cleanCode}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: trimmedName,
          reconnectPlayerId: input.reconnectCreds?.playerId,
          reconnectToken: input.reconnectCreds?.token,
        }),
      });
    } catch {
      const err = new OnlineRequestError('NETWORK_ERROR', 'Unable to reach server');
      this.snapshot = {
        ...this.snapshot,
        connectionStatus: 'ERROR',
        lastError: err.message,
        lastErrorCode: err.code,
      };
      this.emit();
      throw err;
    }

    const data = (await res.json().catch(() => ({}))) as {
      roomCode?: string;
      playerId?: string;
      token?: string;
      lobby?: OnlineLobbySnapshot;
      error?: string;
      message?: string;
    };

    if (!res.ok || !data.roomCode || !data.playerId || !data.token) {
      const errCode = data.error || (res.status === 404 ? 'ROOM_NOT_FOUND' : 'JOIN_FAILED');
      const errMsg = data.message || 'Unable to join room';
      this.snapshot = {
        ...this.snapshot,
        connectionStatus: 'ERROR',
        lastError: errMsg,
        lastErrorCode: errCode,
      };
      this.emit();
      throw new OnlineRequestError(errCode, errMsg);
    }

    const creds: StoredOnlineCredentials = {
      roomCode: data.roomCode,
      playerId: data.playerId,
      token: data.token,
      playerName: trimmedName || input.reconnectCreds?.playerName || 'Player',
    };
    this.saveCredentials(creds);
    this.snapshot = {
      ...this.snapshot,
      roomCode: creds.roomCode,
      selfPlayerId: creds.playerId,
      lobby: data.lobby ?? null,
      lastError: null,
      lastErrorCode: null,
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
        lastErrorCode: null,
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
          | { type: 'ERROR'; code?: string; message: string }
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
            lastErrorCode: null,
          };
          this.emit();
          return;
        }
        if (msg.type === 'ERROR') {
          this.snapshot = {
            ...this.snapshot,
            lastError: msg.message,
            lastErrorCode: msg.code ?? null,
          };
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
            lastErrorCode: 'ROOM_EXPIRED',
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
        lastErrorCode: 'WS_INTERRUPTED',
      };
      this.emit();
    };
  }

  clearError(): void {
    if (this.snapshot.lastError || this.snapshot.lastErrorCode) {
      this.snapshot = { ...this.snapshot, lastError: null, lastErrorCode: null };
      this.emit();
    }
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
        lastErrorCode: 'WS_DISCONNECTED',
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
      lastErrorCode: null,
      latencyMs: null,
    };
    this.emit();
  }
}

export const onlineGameController = new OnlineGameController();
