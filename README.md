# VEIL — THE TRUTH BEHIND THE SILENCE

> *"Everyone remembers something. Nobody remembers everything."*  
> *"Not every secret is a lie. Not every memory is true. And not every mystery has a killer."*

A Psychological Horror, Mystery, Narrative Investigation, and Social Deduction web board game for **2–8 players** — built in Thai (primary) and English (secondary) with both **Real-Time Online Multiplayer** (Cloudflare Durable Objects, zero permanent database) and **100% Offline Local Pass & Play** (with Privacy Curtain & optional player PINs).

## Launch Scenario Library (5 Complete Cases, 100+ Cards)
1. **CASE-01 — คืนสุดท้ายที่เรือนริมคลอง (*The Last Night*)**: Accident Mystery (No Killer · Semi-Cooperative · 4 Rounds)
2. **CASE-02 — ห้องหมายเลข 404 ที่ว่างเปล่า (*The Empty Room*)**: Unconscious Killer (`TYPE_A` · Semi-Cooperative · 4 Rounds)
3. **CASE-03 — อย่ารับสายหลังเที่ยงคืน (*Don't Answer*)**: Supernatural & Disappearance (`TYPE_D` · Cooperative · 4 Rounds)
4. **CASE-04 — บ้านที่ยังคงจดจำ (*The House That Remembers*)**: Memory Fragmentation (No Crime · Cooperative · 4 Rounds)
5. **CASE-05 — เจ็ดนาทีก่อนรุ่งสาง (*Seven Minutes Before Dawn*)**: Murder & Overlapping Conspiracy (Competitive · 5 Rounds)

## Quick Start
```bash
npm install
npm run build

# Run all automated tests (core engine + 2-8 player simulations + Durable Objects integration)
npm test

# Run the progressive 1 / 5 / 10 / 15-room (120 concurrent WS) load test
npm run test:load

# Start local development (run in two terminals)
npm run dev:realtime   # Cloudflare Workers + Durable Objects on :8787
npm run dev:web        # Vite Web App on :5173
```

## Documentation
- [GAME_DESIGN.md](./GAME_DESIGN.md) — Core rules, 6-phase loop, 4-layer roles, Truth Engine & scaling design
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture, security isolation & measured 15-room load test results
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Vercel + Cloudflare Workers deployment guide & adding custom scenarios
