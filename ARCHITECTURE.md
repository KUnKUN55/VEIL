# VEIL — Technical Architecture & Verified Performance Report

## 1. High-Level System Architecture

```mermaid
flowchart LR
  subgraph Client["Player Browser (Vercel Global CDN)"]
    WebUI["apps/web (React 19 + TS + Tailwind)"]
    Audio["Procedural Web Audio Engine"]
    LocalCtrl["LocalGameController (Offline Pass & Play)"]
    OnlineCtrl["OnlineGameController (WebSocket Client)"]
    IDB["IndexedDB / localStorage (Local Session Only)"]
  end

  subgraph Shared["packages/game-core"]
    Rules["SharedGameRules + Truth/Role/Card/Action/Vote/Ending Engines"]
    Scenarios["5 Bilingual Scenarios + Custom JSON Validator"]
  end

  subgraph Edge["Cloudflare Workers + Durable Objects (apps/realtime)"]
    Router["Worker HTTP/WS Router"]
    DO1["VeilRoomDO (Room A) — Ephemeral SQLite + Alarm TTL"]
    DO2["VeilRoomDO (Room B) — Ephemeral SQLite + Alarm TTL"]
    DO15["VeilRoomDO (Room N) — Isolated WebSocket Hibernation"]
  end

  WebUI --> Audio
  WebUI --> LocalCtrl
  WebUI --> OnlineCtrl
  LocalCtrl --> Rules
  LocalCtrl --> IDB
  OnlineCtrl -- "Authenticated WS + HTTPS" --> Router
  Router -- "getByName(roomCode)" --> DO1
  Router -- "getByName(roomCode)" --> DO2
  Router -- "getByName(roomCode)" --> DO15
  DO1 --> Rules
  DO2 --> Rules
  DO15 --> Rules
  Rules --> Scenarios
```

## 2. Core Architectural Guarantees

### Zero Permanent Database
- No PostgreSQL, MySQL, MongoDB, Firestore, Supabase, or D1 permanent tables are used.
- All launch Scenario content lives as version-controlled TypeScript/JSON modules inside `packages/game-core/src/scenarios/` (plus runtime validated JSON import in Case Archive).
- Online room state lives exclusively inside per-room **Cloudflare Durable Objects** (`VeilRoomDO`) using ephemeral SQLite storage backed by `ctx.storage.setAlarm(expiresAt)`. Upon room expiration (2 hours idle or 30 minutes post-ending), `alarm()` closes sockets and executes `ctx.storage.deleteAll()`.

### Strict Online vs. Local Separation
- **Mode A (`OnlineGameController`)**: Authenticates over HTTPS (`POST /rooms`, `POST /rooms/:code/join`), upgrades to a WebSocket authenticated via `?playerId=...&token=...`, stores ephemeral reconnect credentials in `sessionStorage` (`veil_online_session_v1`), and NEVER reads or writes Local Pass & Play storage.
- **Mode B (`LocalGameController`)**: Runs 100% locally in the browser using `@veil/game-core`, persists progress in `IndexedDB` + `localStorage` (`veil_local_session_v1`), gates every player's private dossier behind `PrivacyCurtainModal` (dark screen + countdown + optional 4-digit PIN), and NEVER calls any online endpoint.

### Server-Side Security & Privacy Isolation
Every state update in `VeilRoomDO` passes through `SharedGameRules.projectStateForPlayer(scenario, state, viewerPlayerId)` individually for each WebSocket attachment before transmission:
1. `truthFile` is strictly `null` until `phase === 'ENDED'`.
2. Unconscious Killer `hiddenCondition.truthExplanation` and `isUnconsciousCulprit` are scrubbed before `ENDED`.
3. Other players' `privateCards`, unrevealed `personalSecret`, `hiddenCondition`, `objective`, and `privateActionNotes` never leave the server to unauthorized clients.
4. Direct messages are filtered strictly to `senderPlayerId === viewer || recipientPlayerId === viewer`.
5. Simultaneous votes hide `tally` and individual ballots until resolution.
6. Cryptographic `crypto.randomUUID()` tokens + constant-time byte comparison validate every WebSocket; `actionId` deduplication prevents duplicate actions/votes; Host-only commands (`START_GAME`, `ADVANCE_PHASE`, `SELECT_SCENARIO`) are enforced server-side.

---

## 3. Verified Load & Concurrency Benchmark (Part 19)

Executed via `npm run test:load` (`scripts/load-test-15-rooms.mjs`) against the live local Cloudflare Workers + Durable Objects runtime (`wrangler dev`, `workerd`), exercising full room creation, 8-player joins, authenticated WebSocket handshakes, game start, phase progression, private DM isolation verification, actions, simultaneous voting, and mid-game WebSocket drop + reconnection:

| Load Tier | Concurrent WebSockets | Room Create (p50 / p95) | Join Room (p50 / p95) | Broadcast Sync (p50 / p95) | Mid-Game Reconnect | Privacy Violations | Errors | Harness RSS |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **1 Room × 8 Players** | 8 WS | 29.84ms / 29.84ms | 7.14ms / 7.98ms | 6.03ms / 9.05ms | 1/1 (100%) | **0** | **0** | 69.5 MB |
| **5 Rooms × 8 Players** | 40 WS | 94.38ms / 94.60ms | 20.23ms / 21.19ms | 24.62ms / 33.04ms | 5/5 (100%) | **0** | **0** | 96.2 MB |
| **10 Rooms × 8 Players** | 80 WS | 215.09ms / 215.58ms | 32.69ms / 38.13ms | 43.33ms / 58.79ms | 10/10 (100%) | **0** | **0** | 147.9 MB |
| **15 Rooms × 8 Players** | **120 WS** | **372.64ms / 372.76ms** | **47.58ms / 57.69ms** | **60.22ms / 83.95ms** | **15/15 (100%)** | **0** | **0** | **182.8 MB** |

> **Note**: Metrics above were measured locally on a single Windows workstation running local `workerd` (`wrangler dev`). In Cloudflare's production global network, each `VeilRoomDO` executes in its own isolated edge Durable Object instance, further eliminating single-machine contention.

---

## 4. Module Directory Map

```text
├── packages/game-core/         # Pure TypeScript rules, engines, validator & 5 scenarios
│   ├── src/types/              # ScenarioDefinition, GameState, PlayerProjectedView
│   ├── src/engine/             # TruthEngine, ScenarioValidator, Role/Card/Action/Voting/EndingEngine, SharedGameRules
│   ├── src/scenarios/          # 5 full bilingual Thai/English scenarios + custom JSON registry
│   └── test/engine.test.ts     # 46 unit, validator, 2-8 player simulation, security & recovery tests
├── apps/realtime/              # Cloudflare Workers + Durable Objects real-time server
│   ├── src/index.ts            # Room code generator, CORS, HTTP/WS routing to DO
│   ├── src/VeilRoomDO.ts       # Ephemeral SQLite DO + WS Hibernation + TTL alarm + Host Transfer
│   ├── wrangler.jsonc          # DO bindings, SQLite migrations, observability logs & traces
│   └── test/realtime.test.ts   # Live Durable Object auth, isolation, reconnect & host-transfer test
├── apps/web/                   # React 19 + Vite + Tailwind web application (Vercel target)
│   ├── public/artwork/         # 10 cohesive 35mm analog mystery photographs (hero, 5 covers, 4 card plates)
│   ├── public/brand/           # VEIL vector logo kit (dark, light, mono, symbol, favicon)
│   ├── src/audio/              # Procedural Web Audio scenario soundscapes & archival SFX
│   ├── src/controllers/        # Strictly separated LocalGameController & OnlineGameController
│   ├── src/components/         # VeilLogo, TopNav, ArchivalCard, PrivacyCurtainModal
│   └── src/views/              # Landing, MainMenu, ScenarioLibrary, OnlineLobby, LocalSetup, GameRoom, TruthFile, HowToPlay, Settings, Credits
├── scripts/load-test-15-rooms.mjs
├── vercel.json
├── GAME_DESIGN.md
├── ARCHITECTURE.md
└── DEPLOYMENT.md
```
