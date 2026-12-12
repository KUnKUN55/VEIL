import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SpoilerAuditor } from '@veil/game-core';
import { spawn, type ChildProcess } from 'node:child_process';
import path from 'node:path';

const PORT = 8791;
const BASE_HTTP = `http://127.0.0.1:${PORT}`;
const BASE_WS = `ws://127.0.0.1:${PORT}`;

let wranglerProc: ChildProcess | null = null;

async function waitForHealth(timeoutMs = 25000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_HTTP}/health`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('Wrangler dev server failed to start within timeout');
}

interface WsClient {
  ws: WebSocket;
  playerId: string;
  token: string;
  lastState: any;
  errors: any[];
  waitFor: (predicate: (msg: any) => boolean, timeoutMs?: number) => Promise<any>;
  send: (cmd: Record<string, unknown>) => void;
  close: () => void;
}

async function connectClient(
  roomCode: string,
  playerId: string,
  token: string
): Promise<WsClient> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(
      `${BASE_WS}/rooms/${roomCode}/ws?playerId=${encodeURIComponent(playerId)}&token=${encodeURIComponent(token)}`
    );
    const waiters: { predicate: (m: any) => boolean; resolve: (m: any) => void }[] = [];
    const client: WsClient = {
      ws,
      playerId,
      token,
      lastState: null,
      errors: [],
      waitFor(predicate, timeoutMs = 8000) {
        if (client.lastState && predicate(client.lastState)) {
          return Promise.resolve(client.lastState);
        }
        return new Promise((res, rej) => {
          const timer = setTimeout(
            () => rej(new Error('Timed out waiting for WebSocket event')),
            timeoutMs
          );
          waiters.push({
            predicate,
            resolve: (m) => {
              clearTimeout(timer);
              res(m);
            },
          });
        });
      },
      send(cmd) {
        ws.send(JSON.stringify(cmd));
      },
      close() {
        try {
          ws.close();
        } catch {
          // ignore
        }
      },
    };

    ws.addEventListener('open', () => resolve(client));
    ws.addEventListener('error', (err) => reject(err));
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.type === 'ROOM_STATE') client.lastState = msg;
      if (msg.type === 'ERROR') client.errors.push(msg);
      for (let i = waiters.length - 1; i >= 0; i--) {
        if (waiters[i]!.predicate(msg)) {
          const w = waiters.splice(i, 1)[0]!;
          w.resolve(msg);
        }
      }
    });
  });
}

describe('Cloudflare Durable Objects Real-Time Room Integration', () => {
  beforeAll(async () => {
    const realtimeDir = path.resolve(process.cwd());
    const wranglerBin = path.resolve(
      realtimeDir,
      '../../node_modules/wrangler/bin/wrangler.js'
    );
    wranglerProc = spawn(
      process.execPath,
      [
        wranglerBin,
        'dev',
        '--port',
        String(PORT),
        '--ip',
        '127.0.0.1',
        '--persist-to',
        path.join(realtimeDir, '.wrangler/test-state'),
      ],
      {
        cwd: realtimeDir,
        env: {
          ...process.env,
          XDG_CONFIG_HOME: path.join(realtimeDir, '.wrangler/xdg'),
          WRANGLER_LOG_PATH: path.join(realtimeDir, '.wrangler/logs'),
          WRANGLER_SEND_METRICS: 'false',
          NO_D1_WARNING: 'true',
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      }
    );
    await waitForHealth();
  }, 30000);

  afterAll(async () => {
    if (wranglerProc) {
      wranglerProc.kill('SIGTERM');
      wranglerProc = null;
    }
  });

  it('enforces room auth, Blind Random selection, zero-spoiler APIs, host controls, secret isolation, reconnection, and host transfer', async () => {
    // 0. Audit GET /cases spoiler-free catalog endpoint
    const casesRes = await fetch(`${BASE_HTTP}/cases`);
    expect(casesRes.status).toBe(200);
    const casesBody = (await casesRes.json()) as any;
    expect(casesBody.cases).toHaveLength(5);
    expect(SpoilerAuditor.auditPreGamePayload(casesBody).findings).toHaveLength(0);

    // 1. Create room in BLIND RANDOM mode (nobody — not even Host — knows the case in lobby!)
    const createRes = await fetch(`${BASE_HTTP}/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hostName: 'HostAlice',
        selectionMode: 'RANDOM',
        locale: 'th',
      }),
    });
    expect(createRes.status).toBe(200);
    const created = (await createRes.json()) as any;
    expect(created.roomCode).toHaveLength(6);
    expect(created.lobby.selectionMode).toBe('RANDOM');
    expect(created.lobby.scenarioId).toBeNull();
    expect(created.lobby.selectedCase).toBeNull();
    expect(SpoilerAuditor.auditPreGamePayload(created).findings).toHaveLength(0);

    // 1b. Reject blank hostName (400 INVALID_NAME)
    const blankCreateRes = await fetch(`${BASE_HTTP}/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hostName: '   ', selectionMode: 'RANDOM' }),
    });
    expect(blankCreateRes.status).toBe(400);
    expect(((await blankCreateRes.json()) as any).error).toBe('INVALID_NAME');

    // 2. Join guest Bob and guest Chai (and verify duplicate/blank name rejection)
    const blankJoinRes = await fetch(`${BASE_HTTP}/rooms/${created.roomCode}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerName: '   ' }),
    });
    expect(blankJoinRes.status).toBe(400);
    expect(((await blankJoinRes.json()) as any).error).toBe('INVALID_NAME');

    const dupHostJoinRes = await fetch(`${BASE_HTTP}/rooms/${created.roomCode}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerName: 'hostalice' }),
    });
    expect(dupHostJoinRes.status).toBe(409);
    expect(((await dupHostJoinRes.json()) as any).error).toBe('DUPLICATE_NAME');

    const joinBob = (await (
      await fetch(`${BASE_HTTP}/rooms/${created.roomCode}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: 'GuestBob' }),
      })
    ).json()) as any;

    const joinChai = (await (
      await fetch(`${BASE_HTTP}/rooms/${created.roomCode}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: 'GuestChai' }),
      })
    ).json()) as any;

    // 3. Reject unauthorized WebSocket token (server rejects upgrade with 401)
    await expect(
      connectClient(created.roomCode, created.playerId, 'fake-token')
    ).rejects.toBeDefined();

    // 4. Connect all 3 authenticated sockets
    const alice = await connectClient(created.roomCode, created.playerId, created.token);
    const bob = await connectClient(created.roomCode, joinBob.playerId, joinBob.token);
    const chai = await connectClient(created.roomCode, joinChai.playerId, joinChai.token);

    await alice.waitFor((m) => m.type === 'ROOM_STATE' && m.lobby.players.length === 3);

    // Non-host cannot start game
    bob.send({ type: 'START_GAME' });
    const nonHostErr = await bob.waitFor((m) => m.type === 'ERROR');
    expect(nonHostErr.code).toBe('COMMAND_REJECTED');

    // Guests ready up, Host starts game
    bob.send({ type: 'SET_READY', ready: true });
    chai.send({ type: 'SET_READY', ready: true });
    await alice.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.lobby.players.every((p: any) => p.isHost || p.isReady)
    );

    alice.send({ type: 'START_GAME' });
    await Promise.all([
      alice.waitFor((m) => m.type === 'ROOM_STATE' && m.game?.phase === 'INCIDENT'),
      bob.waitFor((m) => m.type === 'ROOM_STATE' && m.game?.phase === 'INCIDENT'),
      chai.waitFor((m) => m.type === 'ROOM_STATE' && m.game?.phase === 'INCIDENT'),
    ]);

    // Advance to REVELATION & INVESTIGATION
    alice.send({ type: 'ADVANCE_PHASE' });
    await Promise.all([
      alice.waitFor((m) => m.type === 'ROOM_STATE' && m.game?.phase === 'REVELATION'),
      bob.waitFor((m) => m.type === 'ROOM_STATE' && m.game?.phase === 'REVELATION'),
      chai.waitFor((m) => m.type === 'ROOM_STATE' && m.game?.phase === 'REVELATION'),
    ]);

    alice.send({ type: 'ADVANCE_PHASE' });
    await chai.waitFor((m) => m.type === 'ROOM_STATE' && m.game?.phase === 'INVESTIGATION');

    // Send private DM from Alice -> Bob and verify Chai NEVER receives it!
    alice.send({
      type: 'SEND_MESSAGE',
      recipientPlayerId: bob.playerId,
      content: 'CONFIDENTIAL_SIGNAL_991',
    });
    await bob.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.game?.messages.some((x: any) => x.content === 'CONFIDENTIAL_SIGNAL_991')
    );

    // Verify strict secret & spoiler isolation on BOTH Host and Guest wire payloads
    expect(SpoilerAuditor.auditPreGamePayload(alice.lastState).findings).toHaveLength(0);
    expect(SpoilerAuditor.auditPreGamePayload(chai.lastState).findings).toHaveLength(0);
    const chaiRaw = JSON.stringify(chai.lastState);
    expect(chaiRaw).not.toContain('CONFIDENTIAL_SIGNAL_991');
    expect(chai.lastState.game.truthFile).toBeNull();
    expect(chaiRaw).not.toContain('Unconscious Perpetrator');

    // 5. Reconnection test: Bob drops & reconnects mid-game using stored credentials
    bob.close();
    await alice.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.lobby.players.find((p: any) => p.id === bob.playerId)?.isConnected === false
    );

    const bobRejoin = (await (
      await fetch(`${BASE_HTTP}/rooms/${created.roomCode}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: 'GuestBob',
          reconnectPlayerId: bob.playerId,
          reconnectToken: bob.token,
        }),
      })
    ).json()) as any;
    expect(bobRejoin.reconnected).toBe(true);

    const bob2 = await connectClient(created.roomCode, bob.playerId, bob.token);
    const restored = await bob2.waitFor(
      (m) => m.type === 'ROOM_STATE' && m.game?.phase === 'INVESTIGATION'
    );
    expect(restored.game.self.id).toBe(bob.playerId);
    expect(
      restored.game.messages.some((x: any) => x.content === 'CONFIDENTIAL_SIGNAL_991')
    ).toBe(true);

    // 6. Host leave & automatic Host Transfer
    alice.send({ type: 'LEAVE_ROOM' });
    const afterTransfer = await bob2.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.lobby.players.some((p: any) => p.isHost && p.id !== alice.playerId)
    );
    const newHost = afterTransfer.lobby.players.find((p: any) => p.isHost);
    expect(newHost).toBeDefined();
    expect(newHost.id).not.toBe(alice.playerId);

    bob2.close();
    chai.close();
  }, 25000);
});
