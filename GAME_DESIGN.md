# VEIL — THE TRUTH BEHIND THE SILENCE
## Master Game Design Document (Phase 1 Specification)

> *"Everyone remembers something. Nobody remembers everything."*  
> *"Not every secret is a lie. Not every memory is true. And not every mystery has a killer."*

---

## 1. Core Design Philosophy & Pillars

VEIL is a narrative-driven Psychological Horror, Mystery, and Social Deduction web board game for **2–8 players**. Unlike traditional hidden-role elimination games (Werewolf, Mafia), VEIL centers on **asymmetric perception**: players share a single objective reality (**THE TRUTH**), yet every participant receives an incomplete, filtered, or distorted slice of it.

### The Seven Pillars
1. **Truth is not always obvious** — Apparent culprits often conceal unrelated personal shame rather than guilt.
2. **Memory is not always reliable** — Every discrepancy between two players' memories has a concrete diegetic cause recorded in the Truth Engine (e.g., fast clock, dark lighting, sedative blackout, trauma rewrite).
3. **A secret does not always mean guilt** — Characters hold private secrets (`isGuilty: false`) that create tension without forcing artificial lies.
4. **Cooperation is as important as suspicion** — Many scenarios are Cooperative or Semi-Cooperative; withholding evidence can doom the table.
5. **Not every story needs a villain** — Launch scenarios span Accident Mystery (no killer), Unconscious Killer, Supernatural Disappearance, Memory Fragmentation (no crime), and Conspiracy Murder.
6. **Every decision has mechanical consequences** — Actions unlock leads, connect evidence onto the shared Timeline, protect witnesses, or shift scenario flags that alter endings.
7. **The ending recontextualizes everything** — **THE TRUTH FILE** reveals the canonical timeline side-by-side with every distorted memory and decision made during play.

---

## 2. Design Conflict Resolution & System Decisions

Before implementation, potential tensions across the specification were resolved explicitly:

| Design Question | Chosen Solution | Rationale & Trade-offs |
|---|---|---|
| **2–8 Player Scaling without losing critical clues** | Every scenario ships with 8 prioritized characters (`priority: 1..8`). When playing with $N < 8$ players, unassigned characters become **NPC Case Files** whose key evidence/memory cards are automatically folded into discoverable leads or redistributed to active players (`redistributionRules`). | Guarantees every scenario is 100% solvable at 2, 3, 4, 5, 6, 7, and 8 players without adding artificial killers. |
| **Unconscious Killer Privacy** | A player assigned `UNCONSCIOUS_PERPETRATOR` sees a diegetic `HiddenCondition` (e.g., *Missing Time 22:10–22:25*) rather than a spoiler label. The Truth Engine tracks `culpritCharacterId` privately until THE TRUTH FILE reveal. | Preserves authentic natural deduction; the perpetrator investigates sincerely alongside everyone else. |
| **No Player Elimination** | If an anomaly, crisis, or accusation sidelines a character, they transition to `status: 'OBSERVING'` with a post-incident role (`MEMORY_CONTRIBUTOR`, `WITNESS`, `OBSERVER`, `MESSAGE_SENDER`, `EVIDENCE_HOLDER`) retaining active Phase 3–5 participation. | Eliminates dead downtime while preserving stakes and narrative tension. |
| **No Permanent Database vs. 15+ Online Rooms** | **Cloudflare Durable Objects** (1 DO per room via `getByName(roomCode)`) hold temporary state in ephemeral per-object SQLite storage and auto-purge via `alarm()` upon TTL expiration (`ctx.storage.deleteAll()`). | Zero permanent SQL/NoSQL database, zero user accounts, true room isolation, WebSocket Hibernation support, and refresh-safe reconnection. |
| **Online vs. Local Separation** | Strict architectural split: `LocalGameController` (100% offline browser engine + IndexedDB/localStorage) vs. `OnlineGameController` (WebSocket client talking to authoritative `VeilRoomDO`). Both share pure deterministic rules in `@veil/game-core`. | Offline Pass & Play never touches network APIs; Online mode enforces strict server-side secret isolation (`projectStateForPlayer`). |

---

## 3. Four-Layer Character Architecture

Each assigned player receives four decoupled layers:
1. **Character Identity**: Name, Archetype, Age, Portrait, Background, Personality, Known Public Info, Special Ability, Relationships.
2. **Personal Secret**: Private truth (`isGuilty` flag separated from narrative shame) that the player may choose to disclose or conceal.
3. **Hidden Condition**: Active epistemic modifier (`FRAGMENTED_MEMORY`, `FALSE_MEMORY`, `HIDDEN_MESSAGE`, `UNRELIABLE_WITNESS`, `MISSING_TIME`, `UNKNOWN_INFLUENCE`, `SECRET_OBLIGATION`, `EMOTIONAL_CONFLICT`, `UNCONSCIOUS_PERPETRATOR`).
4. **Personal Objective**: Individual goal evaluated at game end alongside or independently from the group ending.

---

## 4. Card System Taxonomy (8 Extensible Types)

Every card conforms to `CardDefinition` with unique ID, bilingual text (`th`/`en`), artwork key, visibility rule, round availability, mechanical effect, and Truth/Timeline cross-references:
- `EVIDENCE` — Physical/archival proof (photos, receipts, logs, keys, audio transcripts) tied directly to canonical Truth events.
- `MEMORY` — Private recollections typed as `TRUE`, `INCOMPLETE`, `DISTORTED`, `FALSE`, or `FORGOTTEN`, each with an explicit `truthReconciliation` note.
- `EVENT` — Public narrative beats revealed in Phase 1.
- `MESSAGE` — `PUBLIC`, `PRIVATE`, `ANONYMOUS`, `LAST_MESSAGE`, or `UNVERIFIED` communications.
- `ANOMALY` — Supernatural or perceptual disturbances governed by consistent scenario laws.
- `DECISION` — Interactive table/personal choice cards with branching flag mutations.
- `CRISIS` — Temporary rule modifiers (e.g., blackout silencing private messages, shortened discussion timer, mandatory revelation).
- `SPECIAL` — Scenario-unique mechanics and future expansion cards.

---

## 5. Six-Phase Round Structure (3–7 Rounds per Scenario)

1. **Phase 1 — THE INCIDENT (`INCIDENT`)**: Public Event / Crisis / Anomaly card enters the table; scenario rules update.
2. **Phase 2 — PERSONAL REVELATION (`REVELATION`)**: Private Memory, Message, and Secret Leads are delivered exclusively to their owners (via authenticated per-player projection online, or gated Pass & Play Privacy Screen locally).
3. **Phase 3 — INVESTIGATION (`INVESTIGATION`)**: Free-form discussion, interactive **Investigation Board** (pinning evidence to timeline slots, forming hypothesis links, disclosing private cards voluntarily), and Private/Anonymous messaging (unless blocked by active Crisis).
4. **Phase 4 — ACTION (`ACTION`)**: Each player commits one concrete action (`INVESTIGATE`, `REVEAL`, `QUESTION`, `OBSERVE`, `PROTECT`, `CONNECT_EVIDENCE`, `FOLLOW_LEAD`, `SEND_ANONYMOUS_NOTE`), processed with real state effects.
5. **Phase 5 — VOTING (`VOTING`)**: Scenario-defined vote (`ACCUSATION`, `TRUTH`, `DECISION`, `CONFIDENCE`, `COOPERATION`, or `SCENARIO_SPECIFIC`) supporting Abstain, Tie-breaking, Simultaneous/Immediate reveal, and timeout resolution.
6. **Phase 6 — CONSEQUENCE (`CONSEQUENCE`)**: Engine resolves actions, votes, and active crises, records narrative consequences, and advances to the next round or invokes the **Ending Engine** and **THE TRUTH FILE**.

---

## 6. Launch Scenario Library (5 Complete Bilingual Scenarios)

| # | ID | Title (TH / EN) | Category | Killer Mechanic | Co-op Mode | Rounds |
|---|---|---|---|---|---|---|
| 1 | `the-last-night` | คืนสุดท้ายที่เรือนริมคลอง / *The Last Night* | Accident Mystery | Type C (No Killer) | Semi-Cooperative | 4 |
| 2 | `the-empty-room` | ห้องหมายเลข 404 ที่ว่างเปล่า / *The Empty Room* | Unconscious Killer | Type A (Unconscious) | Semi-Cooperative | 4 |
| 3 | `dont-answer` | อย่ารับสายหลังเที่ยงคืน / *Don't Answer* | Supernatural & Disappearance | Type D (Supernatural) | Cooperative | 4 |
| 4 | `the-house-that-remembers` | บ้านที่ยังคงจดจำ / *The House That Remembers* | Memory Fragmentation | Type E (No Crime) | Cooperative | 4 |
| 5 | `seven-minutes-before-dawn` | เจ็ดนาทีก่อนรุ่งสาง / *Seven Minutes Before Dawn* | Murder & Conspiracy | Type B + Culprit | Competitive / Individual | 5 |
