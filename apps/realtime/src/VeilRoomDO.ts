import { DurableObject } from 'cloudflare:workers';
import {
  DEFAULT_GAME_SETTINGS,
  SharedGameRules,
  getScenarioById,
  pickRandomEligibleScenario,
  toPublicCaseSummary,
  type GameSettings,
  type GameState,
} from '@veil/game-core';
import type {
  CaseSelectionMode,
  ClientCommand,
  LobbyPlayer,
  RoomLobbySnapshot,
  ServerEvent,
} from './protocol.js';

interface PersistedRoomRecord {
  roomCode: string;
  selectionMode: CaseSelectionMode;
  scenarioId: string | null;
  playedCaseIds: string[];
  players: LobbyPlayer[];
  tokens: Record<string, string>; // playerId -> secret session token
  settings: GameSettings;
  gameState: GameState | null;
  createdAt: number;
  updatedAt: number;
  expiresAt: number;
}

interface WsAttachment {
  playerId: string;
}

const MAX_PLAYERS = 8;
const HOST_OFFLINE_GRACE_MS = 10_000;

function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) {
    diff |= ab[i]! ^ bb[i]!;
  }
  return diff === 0;
}

function logJson(event: string, data: Record<string, unknown>): void {
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      service: 'veil-room-do',
      event,
      ...data,
    })
  );
}

export class VeilRoomDO extends DurableObject<Env> {
  private room: PersistedRoomRecord | null = null;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS room_kv (
          k TEXT PRIMARY KEY,
          v TEXT NOT NULL
        )
      `);
      this.loadFromStorage();
    });
  }

  private getRoomTtlMs(isEnded: boolean): number {
    const raw = isEnded ? this.env.ENDED_ROOM_TTL_MS : this.env.ROOM_TTL_MS;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0
      ? parsed
      : isEnded
        ? 1_800_000
        : 7_200_000;
  }

  private loadFromStorage(): void {
    const rows = this.ctx.storage.sql
      .exec<{ v: string }>("SELECT v FROM room_kv WHERE k = 'state'")
      .toArray();
    if (rows.length > 0 && rows[0]) {
      this.room = JSON.parse(rows[0].v) as PersistedRoomRecord;
    }
  }

  private persist(): void {
    if (!this.room) return;
    const now = Date.now();
    const isEnded = this.room.gameState?.phase === 'ENDED';
    this.room.updatedAt = now;
    this.room.expiresAt = now + this.getRoomTtlMs(isEnded);

    this.ctx.storage.sql.exec(
      "INSERT OR REPLACE INTO room_kv (k, v) VALUES ('state', ?)",
      JSON.stringify(this.room)
    );
    void this.ctx.storage.setAlarm(this.room.expiresAt);
  }

  private toLobbySnapshot(): RoomLobbySnapshot {
    const r = this.room!;
    const activePhase = !r.gameState
      ? 'LOBBY'
      : r.gameState.phase === 'ENDED'
        ? 'ENDED'
        : 'IN_GAME';

    // In LOBBY with RANDOM mode, keep scenarioId & selectedCase strictly null!
    const exposeScenarioId =
      activePhase === 'LOBBY' && r.selectionMode === 'RANDOM'
        ? null
        : r.scenarioId;

    const sc = exposeScenarioId ? getScenarioById(exposeScenarioId) : undefined;

    return {
      roomCode: r.roomCode,
      selectionMode: r.selectionMode,
      scenarioId: exposeScenarioId,
      selectedCase: sc ? toPublicCaseSummary(sc) : null,
      phase: activePhase,
      players: r.players.map((p) => ({ ...p })),
      settings: r.settings,
      createdAt: r.createdAt,
      expiresAt: r.expiresAt,
    };
  }

  private sendToSocket(ws: WebSocket, payload: ServerEvent): void {
    try {
      ws.send(JSON.stringify(payload));
    } catch {
      // Closed socket cleaned up on close/error
    }
  }

  /**
   * SECURITY-CRITICAL: Projects room & game state INDIVIDUALLY for each connected player
   * (Host gets the EXACT SAME visibility restrictions as every other player — zero truth privilege).
   */
  private broadcastProjectedState(): void {
    if (!this.room) return;
    const lobby = this.toLobbySnapshot();
    const scenario = this.room.scenarioId
      ? getScenarioById(this.room.scenarioId)
      : undefined;
    const sockets = this.ctx.getWebSockets();

    for (const ws of sockets) {
      const attachment = ws.deserializeAttachment() as WsAttachment | null;
      if (!attachment?.playerId) continue;

      const playerExists = this.room.players.some(
        (p) => p.id === attachment.playerId
      );
      if (!playerExists) continue;

      const projectedGame =
        this.room.gameState && scenario
          ? SharedGameRules.projectStateForPlayer(
              scenario,
              this.room.gameState,
              attachment.playerId
            )
          : null;

      this.sendToSocket(ws, {
        type: 'ROOM_STATE',
        lobby,
        game: projectedGame,
        selfPlayerId: attachment.playerId,
      });
    }
  }

  private ensureHostAssigned(forceTransferIfOffline = false): void {
    if (!this.room || this.room.players.length === 0) return;
    const currentHost = this.room.players.find((p) => p.isHost);
    const now = Date.now();

    const needsTransfer =
      !currentHost ||
      (forceTransferIfOffline &&
        !currentHost.isConnected &&
        currentHost.disconnectedAt !== null &&
        now - currentHost.disconnectedAt >= HOST_OFFLINE_GRACE_MS);

    if (!needsTransfer) return;

    const nextHost =
      this.room.players.find((p) => p.isConnected && !p.isHost) ??
      this.room.players.find((p) => p.isConnected) ??
      this.room.players[0]!;

    for (const p of this.room.players) {
      p.isHost = p.id === nextHost.id;
    }
    if (this.room.gameState) {
      this.room.gameState = {
        ...this.room.gameState,
        players: this.room.gameState.players.map((gp) => ({
          ...gp,
          isHost: gp.id === nextHost.id,
        })),
      };
    }

    logJson('host_transferred', {
      roomCode: this.room.roomCode,
      newHostId: nextHost.id,
    });
  }

  async alarm(): Promise<void> {
    if (!this.room) {
      await this.ctx.storage.deleteAll();
      return;
    }
    if (Date.now() >= this.room.expiresAt) {
      logJson('room_expired_purged', { roomCode: this.room.roomCode });
      for (const ws of this.ctx.getWebSockets()) {
        this.sendToSocket(ws, {
          type: 'ROOM_EXPIRED',
          message: 'Room session expired and temporary state was purged.',
        });
        try {
          ws.close(1001, 'Room expired');
        } catch {
          // ignore
        }
      }
      this.room = null;
      await this.ctx.storage.deleteAll();
    } else {
      await this.ctx.storage.setAlarm(this.room.expiresAt);
    }
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // 1. Create room
    if (request.method === 'POST' && url.pathname === '/internal/create') {
      const body = (await request.json()) as {
        roomCode: string;
        hostName: string;
        selectionMode?: CaseSelectionMode;
        scenarioId?: string | null;
        locale?: 'th' | 'en';
      };

      if (this.room) {
        return Response.json(
          { error: 'ROOM_ALREADY_EXISTS', message: 'Room code already active' },
          { status: 409 }
        );
      }

      const hostId = crypto.randomUUID();
      const token = crypto.randomUUID();
      const now = Date.now();
      const isRandom =
        body.selectionMode === 'RANDOM' || body.scenarioId === 'RANDOM';
      const selectionMode: CaseSelectionMode = isRandom ? 'RANDOM' : 'MANUAL';
      const resolvedManual =
        !isRandom && body.scenarioId && getScenarioById(body.scenarioId)
          ? body.scenarioId
          : isRandom
            ? null
            : 'case-001';

      const safeName = (body.hostName || '').trim().slice(0, 28);
      if (!safeName) {
        return Response.json(
          { error: 'INVALID_NAME', message: 'Player name cannot be empty' },
          { status: 400 }
        );
      }

      this.room = {
        roomCode: body.roomCode,
        selectionMode,
        scenarioId: resolvedManual,
        playedCaseIds: [],
        players: [
          {
            id: hostId,
            name: safeName,
            isHost: true,
            isReady: true,
            isConnected: false,
            disconnectedAt: null,
          },
        ],
        tokens: { [hostId]: token },
        settings: {
          ...DEFAULT_GAME_SETTINGS,
          locale: body.locale === 'en' ? 'en' : 'th',
        },
        gameState: null,
        createdAt: now,
        updatedAt: now,
        expiresAt: now + this.getRoomTtlMs(false),
      };

      this.persist();
      logJson('room_created', { roomCode: body.roomCode, selectionMode });

      return Response.json({
        roomCode: body.roomCode,
        playerId: hostId,
        token,
        lobby: this.toLobbySnapshot(),
      });
    }

    // 2. Join room
    if (request.method === 'POST' && url.pathname === '/internal/join') {
      if (!this.room) {
        return Response.json(
          { error: 'ROOM_NOT_FOUND', message: 'Room does not exist or expired' },
          { status: 404 }
        );
      }

      const body = (await request.json()) as {
        playerName: string;
        reconnectPlayerId?: string;
        reconnectToken?: string;
      };

      if (body.reconnectPlayerId && body.reconnectToken) {
        const expected = this.room.tokens[body.reconnectPlayerId];
        if (expected && timingSafeEqual(expected, body.reconnectToken)) {
          const existing = this.room.players.find(
            (p) => p.id === body.reconnectPlayerId
          );
          if (existing) {
            return Response.json({
              roomCode: this.room.roomCode,
              playerId: existing.id,
              token: expected,
              reconnected: true,
              lobby: this.toLobbySnapshot(),
            });
          }
        }
      }

      if (this.room.gameState && this.room.gameState.phase !== 'ENDED') {
        return Response.json(
          {
            error: 'GAME_ALREADY_STARTED',
            message: 'Cannot join as a new player after the game has started',
          },
          { status: 403 }
        );
      }

      if (this.room.players.length >= MAX_PLAYERS) {
        return Response.json(
          { error: 'ROOM_FULL', message: 'Room already has 8 players' },
          { status: 403 }
        );
      }

      const safeName = (body.playerName || '').trim().slice(0, 28);
      if (!safeName) {
        return Response.json(
          { error: 'INVALID_NAME', message: 'Player name cannot be empty' },
          { status: 400 }
        );
      }
      const duplicate = this.room.players.some(
        (p) => p.name.trim().toLowerCase() === safeName.toLowerCase()
      );
      if (duplicate) {
        return Response.json(
          { error: 'DUPLICATE_NAME', message: 'This player name is already taken in this room' },
          { status: 409 }
        );
      }

      const playerId = crypto.randomUUID();
      const token = crypto.randomUUID();

      this.room.players.push({
        id: playerId,
        name: safeName,
        isHost: false,
        isReady: false,
        isConnected: false,
        disconnectedAt: null,
      });
      this.room.tokens[playerId] = token;
      this.persist();
      this.broadcastProjectedState();

      return Response.json({
        roomCode: this.room.roomCode,
        playerId,
        token,
        reconnected: false,
        lobby: this.toLobbySnapshot(),
      });
    }

    // 3. Room summary info (strictly spoiler-free)
    if (request.method === 'GET' && url.pathname === '/internal/info') {
      if (!this.room) {
        return Response.json(
          { error: 'ROOM_NOT_FOUND', message: 'Room not found' },
          { status: 404 }
        );
      }
      return Response.json({ lobby: this.toLobbySnapshot() });
    }

    // 4. WebSocket upgrade (authenticated per player)
    if (url.pathname === '/internal/ws') {
      if (request.headers.get('Upgrade') !== 'websocket') {
        return new Response('Expected WebSocket upgrade', { status: 426 });
      }
      if (!this.room) {
        return new Response('Room not found or expired', { status: 404 });
      }

      const playerId = url.searchParams.get('playerId') ?? '';
      const token = url.searchParams.get('token') ?? '';
      const expectedToken = this.room.tokens[playerId];

      if (!expectedToken || !timingSafeEqual(expectedToken, token)) {
        return new Response('Unauthorized session token', { status: 401 });
      }

      const player = this.room.players.find((p) => p.id === playerId);
      if (!player) {
        return new Response('Player not in room', { status: 403 });
      }

      for (const existingWs of this.ctx.getWebSockets(playerId)) {
        try {
          existingWs.close(1000, 'Replaced by reconnected session');
        } catch {
          // ignore
        }
      }

      const pair = new WebSocketPair();
      const client = pair[0];
      const server = pair[1];

      this.ctx.acceptWebSocket(server, [playerId]);
      server.serializeAttachment({ playerId } satisfies WsAttachment);

      player.isConnected = true;
      player.disconnectedAt = null;
      if (this.room.gameState) {
        this.room.gameState = {
          ...this.room.gameState,
          players: this.room.gameState.players.map((gp) =>
            gp.id === playerId ? { ...gp, isConnected: true } : gp
          ),
        };
      }

      this.persist();
      this.broadcastProjectedState();

      return new Response(null, { status: 101, webSocket: client });
    }

    return new Response('Not found', { status: 404 });
  }

  async webSocketMessage(
    ws: WebSocket,
    rawMessage: string | ArrayBuffer
  ): Promise<void> {
    if (!this.room) {
      this.sendToSocket(ws, {
        type: 'ROOM_EXPIRED',
        message: 'Room no longer exists',
      });
      return;
    }

    const attachment = ws.deserializeAttachment() as WsAttachment | null;
    if (!attachment?.playerId) {
      this.sendToSocket(ws, {
        type: 'ERROR',
        code: 'UNAUTHORIZED',
        message: 'Missing session attachment',
      });
      return;
    }

    const playerId = attachment.playerId;
    const player = this.room.players.find((p) => p.id === playerId);
    if (!player) {
      this.sendToSocket(ws, {
        type: 'ERROR',
        code: 'NOT_IN_ROOM',
        message: 'Player not found in room',
      });
      return;
    }

    let cmd: ClientCommand;
    try {
      const text =
        typeof rawMessage === 'string'
          ? rawMessage
          : new TextDecoder().decode(rawMessage);
      cmd = JSON.parse(text) as ClientCommand;
    } catch {
      this.sendToSocket(ws, {
        type: 'ERROR',
        code: 'INVALID_JSON',
        message: 'Malformed JSON payload',
      });
      return;
    }

    try {
      switch (cmd.type) {
        case 'PING': {
          this.sendToSocket(ws, {
            type: 'PONG',
            ts: cmd.ts ?? Date.now(),
            serverTime: Date.now(),
          });
          return;
        }

        case 'SET_READY': {
          if (this.room.gameState && this.room.gameState.phase !== 'ENDED') {
            throw new Error('Cannot toggle ready after game start');
          }
          player.isReady = Boolean(cmd.ready);
          this.persist();
          this.broadcastProjectedState();
          return;
        }

        case 'SELECT_SCENARIO': {
          if (!player.isHost) throw new Error('Only host can change case selection');
          if (this.room.gameState && this.room.gameState.phase !== 'ENDED') {
            throw new Error('Cannot change case mid-game');
          }
          const isRandom =
            cmd.selectionMode === 'RANDOM' || cmd.scenarioId === 'RANDOM';
          if (isRandom) {
            this.room.selectionMode = 'RANDOM';
            this.room.scenarioId = null;
          } else {
            const sc = cmd.scenarioId ? getScenarioById(cmd.scenarioId) : undefined;
            if (!sc) throw new Error('Unknown case code');
            this.room.selectionMode = 'MANUAL';
            this.room.scenarioId = sc.id;
          }
          this.persist();
          this.broadcastProjectedState();
          return;
        }

        case 'UPDATE_SETTINGS': {
          if (!player.isHost) throw new Error('Only host can update settings');
          this.room.settings = {
            ...this.room.settings,
            ...cmd.settings,
          };
          if (this.room.gameState) {
            this.room.gameState = {
              ...this.room.gameState,
              settings: this.room.settings,
            };
          }
          this.persist();
          this.broadcastProjectedState();
          return;
        }

        case 'START_GAME': {
          if (!player.isHost) throw new Error('Only host can start the game');
          if (this.room.players.length < 2 || this.room.players.length > MAX_PLAYERS) {
            throw new Error(`Requires 2-${MAX_PLAYERS} players to start`);
          }
          const unready = this.room.players.filter(
            (p) => !p.isHost && !p.isReady
          );
          if (unready.length > 0) {
            throw new Error('All players must be Ready before starting');
          }

          const seedArr = new Uint32Array(2);
          crypto.getRandomValues(seedArr);

          // Resolve Blind Random Case ONLY at start time, validating player count eligibility!
          const scenario =
            this.room.selectionMode === 'RANDOM' || !this.room.scenarioId
              ? pickRandomEligibleScenario(
                  this.room.players.length,
                  seedArr[1]!,
                  this.room.playedCaseIds
                )
              : getScenarioById(this.room.scenarioId);

          if (!scenario) throw new Error('Selected case not found');
          if (
            this.room.players.length < scenario.minPlayers ||
            this.room.players.length > scenario.maxPlayers
          ) {
            throw new Error(
              `Case ${scenario.code} requires ${scenario.minPlayers}-${scenario.maxPlayers} players`
            );
          }

          this.room.scenarioId = scenario.id;
          if (!this.room.playedCaseIds.includes(scenario.id)) {
            this.room.playedCaseIds.push(scenario.id);
          }

          this.room.gameState = SharedGameRules.startGame({
            sessionId: `${this.room.roomCode}-${Date.now()}`,
            roomCode: this.room.roomCode,
            mode: 'ONLINE',
            scenario,
            players: this.room.players.map((p) => ({
              id: p.id,
              name: p.name,
              isHost: p.isHost,
            })),
            settings: this.room.settings,
            seed: seedArr[0]!,
          });

          this.room.gameState.players = this.room.gameState.players.map((gp) => {
            const lp = this.room!.players.find((p) => p.id === gp.id);
            return { ...gp, isConnected: lp?.isConnected ?? false };
          });

          this.persist();
          this.broadcastProjectedState();
          logJson('game_started', {
            roomCode: this.room.roomCode,
            caseCode: scenario.code,
            selectionMode: this.room.selectionMode,
            playerCount: this.room.players.length,
          });
          return;
        }

        case 'ADVANCE_PHASE': {
          if (!player.isHost) throw new Error('Only host can advance phases');
          if (!this.room.gameState || !this.room.scenarioId) {
            throw new Error('Game has not started');
          }
          const scenario = getScenarioById(this.room.scenarioId)!;
          this.room.gameState = SharedGameRules.advancePhase(
            scenario,
            this.room.gameState
          );
          this.persist();
          this.broadcastProjectedState();
          return;
        }

        case 'SEND_MESSAGE': {
          if (!this.room.gameState) throw new Error('Game has not started');
          this.room.gameState = SharedGameRules.submitMessage(
            this.room.gameState,
            {
              playerId,
              content: cmd.content,
              recipientPlayerId: cmd.recipientPlayerId ?? null,
              isAnonymous: Boolean(cmd.isAnonymous),
            }
          );
          this.persist();
          this.broadcastProjectedState();
          return;
        }

        case 'PIN_EVIDENCE': {
          if (!this.room.gameState || !this.room.scenarioId) {
            throw new Error('Game has not started');
          }
          const scenario = getScenarioById(this.room.scenarioId)!;
          this.room.gameState = SharedGameRules.pinEvidenceToTimeline(
            scenario,
            this.room.gameState,
            {
              playerId,
              cardId: cmd.cardId,
              slotTimestamp: cmd.slotTimestamp,
              note: cmd.note,
            }
          );
          this.persist();
          this.broadcastProjectedState();
          return;
        }

        case 'LINK_EVIDENCE': {
          if (!this.room.gameState || !this.room.scenarioId) {
            throw new Error('Game has not started');
          }
          const scenario = getScenarioById(this.room.scenarioId)!;
          this.room.gameState = SharedGameRules.linkEvidenceOnBoard(
            scenario,
            this.room.gameState,
            {
              playerId,
              cardIdA: cmd.cardIdA,
              cardIdB: cmd.cardIdB,
              hypothesis: cmd.hypothesis,
            }
          );
          this.persist();
          this.broadcastProjectedState();
          return;
        }

        case 'REVEAL_CARD': {
          if (!this.room.gameState || !this.room.scenarioId) {
            throw new Error('Game has not started');
          }
          const scenario = getScenarioById(this.room.scenarioId)!;
          this.room.gameState = SharedGameRules.revealCard(
            scenario,
            this.room.gameState,
            playerId,
            cmd.cardId
          );
          this.persist();
          this.broadcastProjectedState();
          return;
        }

        case 'REVEAL_SECRET': {
          if (!this.room.gameState || !this.room.scenarioId) {
            throw new Error('Game has not started');
          }
          const scenario = getScenarioById(this.room.scenarioId)!;
          this.room.gameState = SharedGameRules.revealPersonalSecret(
            scenario,
            this.room.gameState,
            playerId
          );
          this.persist();
          this.broadcastProjectedState();
          return;
        }

        case 'SUBMIT_ACTION': {
          if (!this.room.gameState || !this.room.scenarioId) {
            throw new Error('Game has not started');
          }
          const scenario = getScenarioById(this.room.scenarioId)!;
          this.room.gameState = SharedGameRules.submitAction(
            scenario,
            this.room.gameState,
            {
              actionId: cmd.actionId,
              playerId,
              actionType: cmd.actionType,
              targetId: cmd.targetId,
              secondaryTargetId: cmd.secondaryTargetId,
              note: cmd.note,
            }
          );
          this.persist();
          this.broadcastProjectedState();
          return;
        }

        case 'SUBMIT_VOTE': {
          if (!this.room.gameState) throw new Error('Game has not started');
          this.room.gameState = SharedGameRules.submitVote(
            this.room.gameState,
            playerId,
            cmd.optionId
          );
          this.persist();
          this.broadcastProjectedState();
          return;
        }

        case 'CLAIM_HOST_IF_OFFLINE': {
          this.ensureHostAssigned(true);
          this.persist();
          this.broadcastProjectedState();
          return;
        }

        case 'LEAVE_ROOM': {
          const wasHost = player.isHost;
          if (!this.room.gameState || this.room.gameState.phase === 'ENDED') {
            this.room.players = this.room.players.filter(
              (p) => p.id !== playerId
            );
            delete this.room.tokens[playerId];
          } else {
            player.isConnected = false;
            player.disconnectedAt = Date.now() - HOST_OFFLINE_GRACE_MS;
            if (this.room.gameState) {
              this.room.gameState = {
                ...this.room.gameState,
                players: this.room.gameState.players.map((gp) =>
                  gp.id === playerId ? { ...gp, isConnected: false } : gp
                ),
              };
            }
          }
          if (wasHost) {
            this.ensureHostAssigned(true);
          }
          this.persist();
          this.broadcastProjectedState();
          try {
            ws.close(1000, 'Left room');
          } catch {
            // ignore
          }
          return;
        }

        case 'RESET_TO_LOBBY': {
          if (!player.isHost) throw new Error('Only host can return to lobby');
          this.room.gameState = null;
          if (this.room.selectionMode === 'RANDOM') {
            this.room.scenarioId = null;
          }
          this.room.players = this.room.players.map((p) => ({
            ...p,
            isReady: p.isHost,
          }));
          this.persist();
          this.broadcastProjectedState();
          return;
        }
      }
    } catch (err) {
      this.sendToSocket(ws, {
        type: 'ERROR',
        code: 'COMMAND_REJECTED',
        message: err instanceof Error ? err.message : 'Command failed',
      });
    }
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    this.handleDisconnect(ws);
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    this.handleDisconnect(ws);
  }

  private handleDisconnect(ws: WebSocket): void {
    if (!this.room) return;
    const attachment = ws.deserializeAttachment() as WsAttachment | null;
    if (!attachment?.playerId) return;

    const activeForPlayer = this.ctx
      .getWebSockets(attachment.playerId)
      .filter((s) => s !== ws);
    if (activeForPlayer.length > 0) return;

    const player = this.room.players.find((p) => p.id === attachment.playerId);
    if (!player) return;

    player.isConnected = false;
    player.disconnectedAt = Date.now();
    if (this.room.gameState) {
      this.room.gameState = {
        ...this.room.gameState,
        players: this.room.gameState.players.map((gp) =>
          gp.id === attachment.playerId ? { ...gp, isConnected: false } : gp
        ),
      };
    }

    this.persist();
    this.broadcastProjectedState();
  }
}
