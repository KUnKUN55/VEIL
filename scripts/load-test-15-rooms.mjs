/**
 * VEIL — Multi-Room Concurrency & Stress Load Test (Part 19)
 * Tests 1, 5, 10, and 15 simultaneous Online Rooms with 8 players per room
 * (up to 120 concurrent authenticated WebSocket connections) against the live
 * Cloudflare Workers + Durable Objects runtime (`wrangler dev`).
 *
 * Measures:
 * - Concurrent WebSocket Connections
 * - Room Creation Latency (p50 / p95)
 * - Join Room Latency (p50 / p95)
 * - Realtime Broadcast Message Latency (p50 / p95)
 * - Reconnection Success Rate
 * - Private Data Isolation across all 120 sockets (zero leakage)
 * - Error Rate & Node Harness + Worker RSS Memory
 */

import { spawn } from 'node:child_process';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

const PORT = 8792;
const BASE_HTTP = `http://127.0.0.1:${PORT}`;
const BASE_WS = `ws://127.0.0.1:${PORT}`;
const PLAYERS_PER_ROOM = 8;
const TIERS = [1, 5, 10, 15];
const SCENARIOS = [
  'the-last-night',
  'the-empty-room',
  'dont-answer',
  'the-house-that-remembers',
  'seven-minutes-before-dawn',
];

function percentile(values, p) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return Number(sorted[idx].toFixed(2));
}

async function waitForHealth(timeoutMs = 25000) {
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
  throw new Error('Wrangler realtime server did not become healthy in time');
}

function connectSocket(roomCode, playerId, token) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(
      `${BASE_WS}/rooms/${roomCode}/ws?playerId=${encodeURIComponent(playerId)}&token=${encodeURIComponent(token)}`
    );
    const waiters = [];
    const client = {
      ws,
      roomCode,
      playerId,
      token,
      lastState: null,
      errorCount: 0,
      waitFor(predicate, timeoutMs = 12000) {
        if (client.lastState && predicate(client.lastState)) {
          return Promise.resolve(client.lastState);
        }
        return new Promise((res, rej) => {
          const timer = setTimeout(
            () => rej(new Error(`Timeout waiting for predicate in room ${roomCode}`)),
            timeoutMs
          );
          waiters.push({
            predicate,
            resolve: (msg) => {
              clearTimeout(timer);
              res(msg);
            },
          });
        });
      },
      send(payload) {
        ws.send(JSON.stringify(payload));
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
    ws.addEventListener('error', (err) => {
      client.errorCount++;
      reject(err);
    });
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.type === 'ROOM_STATE') client.lastState = msg;
      if (msg.type === 'ERROR') client.errorCount++;
      for (let i = waiters.length - 1; i >= 0; i--) {
        if (waiters[i].predicate(msg)) {
          const w = waiters.splice(i, 1)[0];
          w.resolve(msg);
        }
      }
    });
  });
}

async function runTier(roomCount) {
  const createLatencies = [];
  const joinLatencies = [];
  const broadcastLatencies = [];
  let totalErrors = 0;
  let privacyViolations = 0;
  let reconnectAttempts = 0;
  let reconnectSuccesses = 0;

  const rooms = [];
  const tierStart = performance.now();

  // 1. Create `roomCount` isolated Durable Object rooms concurrently
  await Promise.all(
    Array.from({ length: roomCount }, async (_, idx) => {
      const scenarioId = SCENARIOS[idx % SCENARIOS.length];
      const t0 = performance.now();
      const res = await fetch(`${BASE_HTTP}/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostName: `Host-${idx + 1}`,
          scenarioId,
          locale: 'th',
        }),
      });
      createLatencies.push(performance.now() - t0);
      if (!res.ok) {
        totalErrors++;
        throw new Error(`Room create failed: ${res.status}`);
      }
      const host = await res.json();
      const players = [{ ...host, isHost: true }];

      // Join 7 guests so each room reaches full 8-player capacity
      for (let g = 2; g <= PLAYERS_PER_ROOM; g++) {
        const jt0 = performance.now();
        const jRes = await fetch(`${BASE_HTTP}/rooms/${host.roomCode}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerName: `R${idx + 1}-P${g}` }),
        });
        joinLatencies.push(performance.now() - jt0);
        if (!jRes.ok) {
          totalErrors++;
          throw new Error(`Join failed: ${jRes.status}`);
        }
        const guest = await jRes.json();
        players.push({ ...guest, isHost: false });
      }

      // Open all 8 authenticated WebSockets simultaneously
      const sockets = await Promise.all(
        players.map((p) => connectSocket(host.roomCode, p.playerId, p.token))
      );

      // Mark guests ready
      for (let i = 1; i < sockets.length; i++) {
        sockets[i].send({ type: 'SET_READY', ready: true });
      }
      await sockets[0].waitFor(
        (m) =>
          m.type === 'ROOM_STATE' &&
          m.lobby.players.length === PLAYERS_PER_ROOM &&
          m.lobby.players.every((pl) => pl.isHost || pl.isReady)
      );

      rooms.push({ roomCode: host.roomCode, scenarioId, sockets });
    })
  );

  const concurrentConnections = rooms.reduce((acc, r) => acc + r.sockets.length, 0);

  // 2. Simultaneously start games, advance phases, send secret DMs, act & vote across ALL rooms
  await Promise.all(
    rooms.map(async (room, idx) => {
      const [hostWs, ...guestSockets] = room.sockets;

      // Start Game
      const startT0 = performance.now();
      hostWs.send({ type: 'START_GAME' });
      await Promise.all(
        room.sockets.map((s) =>
          s.waitFor((m) => m.type === 'ROOM_STATE' && m.game?.phase === 'INCIDENT')
        )
      );
      broadcastLatencies.push(performance.now() - startT0);

      // Advance to REVELATION (dealing private memories) -> INVESTIGATION
      hostWs.send({ type: 'ADVANCE_PHASE' });
      await hostWs.waitFor((m) => m.type === 'ROOM_STATE' && m.game?.phase === 'REVELATION');
      hostWs.send({ type: 'ADVANCE_PHASE' });
      await Promise.all(
        room.sockets.map((s) =>
          s.waitFor((m) => m.type === 'ROOM_STATE' && m.game?.phase === 'INVESTIGATION')
        )
      );

      // Send a Private DM from Player 1 -> Player 2 and verify Players 3..8 NEVER see it
      const secretMarker = `PRIVATE_DM_ROOM_${room.roomCode}`;
      const dmT0 = performance.now();
      hostWs.send({
        type: 'SEND_MESSAGE',
        recipientPlayerId: guestSockets[0].playerId,
        content: secretMarker,
      });
      await guestSockets[0].waitFor(
        (m) =>
          m.type === 'ROOM_STATE' &&
          m.game?.messages.some((msg) => msg.content === secretMarker)
      );
      broadcastLatencies.push(performance.now() - dmT0);

      // Send a public sync message so all 8 players receive an update, then verify isolation
      const pubMarker = `PUBLIC_SYNC_${room.roomCode}`;
      const pubT0 = performance.now();
      hostWs.send({ type: 'SEND_MESSAGE', content: pubMarker });
      await Promise.all(
        room.sockets.map((s) =>
          s.waitFor(
            (m) =>
              m.type === 'ROOM_STATE' &&
              m.game?.messages.some((msg) => msg.content === pubMarker)
          )
        )
      );
      broadcastLatencies.push(performance.now() - pubT0);

      for (let i = 1; i < guestSockets.length; i++) {
        const raw = JSON.stringify(guestSockets[i].lastState);
        if (raw.includes(secretMarker) || guestSockets[i].lastState.game.truthFile !== null) {
          privacyViolations++;
        }
      }

      // Advance to ACTION -> all 8 players act
      hostWs.send({ type: 'ADVANCE_PHASE' });
      await Promise.all(
        room.sockets.map((s) =>
          s.waitFor((m) => m.type === 'ROOM_STATE' && m.game?.phase === 'ACTION')
        )
      );
      room.sockets.forEach((s, pi) => {
        s.send({
          type: 'SUBMIT_ACTION',
          actionId: `lt-${room.roomCode}-${pi}`,
          actionType: 'OBSERVE',
        });
      });
      await hostWs.waitFor(
        (m) =>
          m.type === 'ROOM_STATE' &&
          m.game?.players.every((pl) => pl.hasActedThisRound)
      );

      // Advance to VOTING -> all 8 cast ballots
      hostWs.send({ type: 'ADVANCE_PHASE' });
      await Promise.all(
        room.sockets.map((s) =>
          s.waitFor((m) => m.type === 'ROOM_STATE' && m.game?.phase === 'VOTING')
        )
      );
      const firstOpt = hostWs.lastState.game.currentVote.options[0].id;
      room.sockets.forEach((s) => {
        s.send({ type: 'SUBMIT_VOTE', optionId: firstOpt });
      });
      await hostWs.waitFor(
        (m) => m.type === 'ROOM_STATE' && m.game?.currentVote?.totalVotesCast === PLAYERS_PER_ROOM
      );

      // Test mid-game reconnection on 1 guest per room
      reconnectAttempts++;
      const dropped = guestSockets[idx % guestSockets.length];
      dropped.close();
      const reconnected = await connectSocket(room.roomCode, dropped.playerId, dropped.token);
      const restored = await reconnected.waitFor(
        (m) => m.type === 'ROOM_STATE' && m.game?.phase === 'VOTING'
      );
      if (restored.game.self.id === dropped.playerId) {
        reconnectSuccesses++;
      }
      reconnected.close();

      for (const s of room.sockets) {
        totalErrors += s.errorCount;
        s.close();
      }
    })
  );

  const elapsedMs = Number((performance.now() - tierStart).toFixed(1));
  const memMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(1));

  return {
    rooms: roomCount,
    concurrentConnections,
    elapsedMs,
    roomCreateP50Ms: percentile(createLatencies, 50),
    roomCreateP95Ms: percentile(createLatencies, 95),
    joinRoomP50Ms: percentile(joinLatencies, 50),
    joinRoomP95Ms: percentile(joinLatencies, 95),
    broadcastP50Ms: percentile(broadcastLatencies, 50),
    broadcastP95Ms: percentile(broadcastLatencies, 95),
    reconnectRate: `${reconnectSuccesses}/${reconnectAttempts} (${Math.round((reconnectSuccesses / reconnectAttempts) * 100)}%)`,
    privacyViolations,
    totalErrors,
    harnessRssMb: memMb,
  };
}

async function main() {
  const realtimeDir = path.resolve(process.cwd(), 'apps/realtime');
  const wranglerBin = path.resolve(
    process.cwd(),
    'node_modules/wrangler/bin/wrangler.js'
  );

  console.log('Starting local Cloudflare Workers + Durable Objects runtime for load test...');
  const proc = spawn(
    process.execPath,
    [
      wranglerBin,
      'dev',
      '--port',
      String(PORT),
      '--ip',
      '127.0.0.1',
      '--persist-to',
      path.join(realtimeDir, '.wrangler/loadtest-state'),
    ],
    {
      cwd: realtimeDir,
      env: {
        ...process.env,
        XDG_CONFIG_HOME: path.join(realtimeDir, '.wrangler/xdg'),
        WRANGLER_LOG_PATH: path.join(realtimeDir, '.wrangler/logs'),
        WRANGLER_SEND_METRICS: 'false',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );

  try {
    await waitForHealth();
    console.log('Runtime ready. Executing progressive multi-room load tests (8 players/room)...\n');

    const results = [];
    for (const roomCount of TIERS) {
      const summary = await runTier(roomCount);
      results.push(summary);
      console.log(
        `[Tier ${String(roomCount).padStart(2, ' ')} rooms | ${String(summary.concurrentConnections).padStart(3, ' ')} WS] ` +
          `create p50=${summary.roomCreateP50Ms}ms p95=${summary.roomCreateP95Ms}ms | ` +
          `join p50=${summary.joinRoomP50Ms}ms p95=${summary.joinRoomP95Ms}ms | ` +
          `broadcast p50=${summary.broadcastP50Ms}ms p95=${summary.broadcastP95Ms}ms | ` +
          `reconnect=${summary.reconnectRate} | privacyLeaks=${summary.privacyViolations} | errors=${summary.totalErrors}`
      );
    }

    console.log('\n=== SUMMARY TABLE ===');
    console.table(results);

    const anyFailed = results.some(
      (r) => r.totalErrors > 0 || r.privacyViolations > 0
    );
    if (anyFailed) {
      console.error('Load test detected errors or privacy violations!');
      process.exitCode = 1;
    } else {
      console.log('\nALL LOAD TEST TIERS (1, 5, 10, 15 ROOMS × 8 PLAYERS = 120 WS) PASSED WITH ZERO ERRORS AND ZERO PRIVACY LEAKS.');
    }
  } finally {
    proc.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
