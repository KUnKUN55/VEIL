# VEIL — Deployment & Operations Guide

VEIL uses a **zero-permanent-database, split edge architecture**:
- **GitHub**: Source code, bilingual Scenario Library (`packages/game-core/src/scenarios/`), and CI checks.
- **Vercel**: Static + SPA hosting & global CDN for `apps/web`.
- **Cloudflare Workers + Durable Objects**: Ephemeral per-room real-time coordination for `apps/realtime` (auto-purged via `alarm()` TTL).
- **Browser Local Storage / IndexedDB**: 100% offline **Local Pass & Play** mode (never calls any backend).

---

## 1. Local Development (Both Web + Durable Objects Realtime)

```bash
# 1. Install dependencies across all workspaces
npm install

# 2. Build shared core engine
npm run build:core

# 3. Terminal A — Start Cloudflare Workers + Durable Objects locally on :8787
npm run dev:realtime

# 4. Terminal B — Start Vite web app on :5173 (proxies /api/realtime -> :8787)
npm run dev:web
```

Open `http://localhost:5173` in your browser.
- **Local Pass & Play** works immediately even if Terminal A (`dev:realtime`) is stopped.
- **Online Multiplayer** connects to the local Durable Objects server automatically via Vite's `/api/realtime` proxy.

---

## 2. Deploying the Real-Time Backend (Cloudflare Workers + Durable Objects)

```bash
# Authenticate Wrangler with your Cloudflare account
npx wrangler login

# Build shared game-core first
npm run build:core

# Deploy Durable Objects Worker (`VeilRoomDO` with SQLite ephemeral storage)
npm run deploy --workspace=@veil/realtime
```

Note the deployed Workers URL, e.g.:
`https://veil-realtime.<your-subdomain>.workers.dev`

Optional production CORS tightening in `apps/realtime/wrangler.jsonc`:
```jsonc
"vars": {
  "ALLOWED_ORIGIN": "https://your-veil-domain.vercel.app",
  "ROOM_TTL_MS": "7200000",
  "ENDED_ROOM_TTL_MS": "1800000"
}
```
After editing `wrangler.jsonc`, run `npm run types --workspace=@veil/realtime` to keep binding types synchronized.

---

## 3. Deploying the Web App (Vercel)

1. Push this repository to GitHub.
2. Import the repository in the Vercel Dashboard (root directory = repository root; `vercel.json` is pre-configured with `buildCommand: "npm run build"` and `outputDirectory: "apps/web/dist"`).
3. Add Environment Variable in Vercel Project Settings:
   - `VITE_REALTIME_URL` = `https://veil-realtime.<your-subdomain>.workers.dev`
4. Deploy! Vercel serves all static artwork, SVGs, and SPA bundles from its global CDN.

---

## 4. Adding New Scenarios (Content Expansion)

All scenarios conform to `ScenarioDefinition` (`schemaVersion: "1.0"`) in `packages/game-core/src/types/scenario.ts`:
1. Add a new scenario file under `packages/game-core/src/scenarios/` and register it in `BUILTIN_SCENARIOS` inside `packages/game-core/src/scenarios/index.ts`.
2. Or export/import a standalone JSON pack at runtime via **Case Archive → Import Scenario JSON** (automatically validated by `ScenarioValidator`).
3. Run `npm run test:core` to validate chronological Timeline integrity, Memory Reconciliation explanations, 2–8 player scaling simulations, and private data isolation.

---

## 5. Automated Testing & 15-Room Load Verification

```bash
# Core engine unit tests, ScenarioValidator, 2-8 player simulations & security checks
npm run test:core

# Live Cloudflare Durable Objects integration tests (auth, isolation, reconnect, host transfer)
npm run test:realtime

# Progressive multi-room load test (1, 5, 10, 15 rooms × 8 players = 120 concurrent WebSockets)
npm run test:load
```
