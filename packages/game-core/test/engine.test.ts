import { describe, expect, it } from 'vitest';
import {
  BUILTIN_SCENARIOS,
  PUBLIC_CASE_CATALOG,
  ScenarioValidator,
  SharedGameRules,
  SpoilerAuditor,
  pickRandomEligibleScenario,
  scenarioTheEmptyRoom,
  scenarioTheLastNight,
  scenarioSevenMinutesBeforeDawn,
} from '../src/index.js';

describe('VEIL Scenario Validation & Truth Consistency', () => {
  it('contains at least 5 distinct scenarios', () => {
    expect(BUILTIN_SCENARIOS.length).toBeGreaterThanOrEqual(5);
    const categories = new Set(BUILTIN_SCENARIOS.map((s) => s.category));
    expect(categories.size).toBeGreaterThanOrEqual(5);
    // Must include scenarios with NO killer and scenarios WITH a killer / unconscious killer
    expect(BUILTIN_SCENARIOS.some((s) => !s.truth.hasKiller)).toBe(true);
    expect(BUILTIN_SCENARIOS.some((s) => s.truth.unconsciousKillerType === 'TYPE_A_UNCONSCIOUS')).toBe(true);
    expect(BUILTIN_SCENARIOS.some((s) => s.truth.hasKiller && s.category === 'MURDER_MYSTERY')).toBe(true);
  });

  for (const scenario of BUILTIN_SCENARIOS) {
    it(`validates scenario "${scenario.id}" with zero errors and >= 15 cards`, () => {
      const result = ScenarioValidator.validate(scenario);
      const errors = result.issues.filter((i) => i.severity === 'ERROR');
      expect(errors, JSON.stringify(errors, null, 2)).toHaveLength(0);
      expect(result.valid).toBe(true);
      expect(scenario.cards.length).toBeGreaterThanOrEqual(15);
    });
  }
});

describe('2–8 Player Scaling & Full Game Simulation across ALL 5 Scenarios', () => {
  for (const scenario of BUILTIN_SCENARIOS) {
    for (const playerCount of [2, 3, 4, 5, 6, 7, 8]) {
      it(`simulates full game of "${scenario.id}" with ${playerCount} players from Round 1 to TRUTH FILE`, () => {
        const players = Array.from({ length: playerCount }, (_, idx) => ({
          id: `p-${idx + 1}`,
          name: `Player ${idx + 1}`,
          isHost: idx === 0,
        }));

        let state = SharedGameRules.startGame({
          sessionId: `sim-${scenario.id}-${playerCount}`,
          roomCode: null,
          mode: 'LOCAL',
          scenario,
          players,
          seed: 1337 + playerCount,
        });

        expect(state.phase).toBe('INCIDENT');
        expect(state.players).toHaveLength(playerCount);
        expect(state.npcCaseFiles).toHaveLength(scenario.characters.length - playerCount);

        // Play all rounds through all 6 phases
        for (let r = 1; r <= scenario.totalRounds; r++) {
          expect(state.currentRound).toBe(r);
          expect(state.phase).toBe('INCIDENT');

          // Phase 1 -> 2 REVELATION
          state = SharedGameRules.advancePhase(scenario, state);
          expect(state.phase).toBe('REVELATION');

          // Phase 2 -> 3 INVESTIGATION
          state = SharedGameRules.advancePhase(scenario, state);
          expect(state.phase).toBe('INVESTIGATION');

          // Pin an evidence card and test public discussion
          const firstPublic = state.publicCardIds[0];
          if (firstPublic) {
            state = SharedGameRules.pinEvidenceToTimeline(scenario, state, {
              playerId: players[0]!.id,
              cardId: firstPublic,
              slotTimestamp: '22:00',
              note: 'Simulated check',
            });
          }

          // Phase 3 -> 4 ACTION
          state = SharedGameRules.advancePhase(scenario, state);
          expect(state.phase).toBe('ACTION');

          for (const p of state.players) {
            const allowed = SharedGameRules.getAllowedActionsForPlayer(
              scenario,
              state,
              p.id
            );
            const actionType = allowed.includes('INVESTIGATE')
              ? 'INVESTIGATE'
              : allowed[0]!;
            state = SharedGameRules.submitAction(scenario, state, {
              actionId: `act-${r}-${p.id}`,
              playerId: p.id,
              actionType,
            });
          }

          // Phase 4 -> 5 VOTING
          state = SharedGameRules.advancePhase(scenario, state);
          expect(state.phase).toBe('VOTING');
          expect(state.currentVote).not.toBeNull();

          const chosenOpt = state.currentVote!.options[0]!.id;
          for (const p of state.players) {
            state = SharedGameRules.submitVote(state, p.id, chosenOpt);
          }

          // Duplicate vote MUST fail
          expect(() =>
            SharedGameRules.submitVote(state, players[0]!.id, chosenOpt)
          ).toThrow(/Duplicate vote/i);

          // Phase 5 -> 6 CONSEQUENCE
          state = SharedGameRules.advancePhase(scenario, state);
          expect(state.phase).toBe('CONSEQUENCE');

          // Phase 6 -> next INCIDENT or ENDED
          state = SharedGameRules.advancePhase(scenario, state);
        }

        expect(state.phase).toBe('ENDED');
        expect(state.truthFile).not.toBeNull();
        expect(state.truthFile!.allTimelineEvents.length).toBeGreaterThanOrEqual(4);
        expect(state.truthFile!.characterSummaries).toHaveLength(8);
      });
    }
  }
});

describe('Security & Private Data Isolation (projectStateForPlayer)', () => {
  it('strictly isolates private cards, secrets, private DMs, simultaneous ballots, and unrevealed Truth', () => {
    let state = SharedGameRules.startGame({
      sessionId: 'sec-test',
      roomCode: 'AB12CD',
      mode: 'ONLINE',
      scenario: scenarioTheEmptyRoom,
      players: [
        { id: 'p1', name: 'Alice', isHost: true },
        { id: 'p2', name: 'Bob' },
        { id: 'p3', name: 'Chai' },
        { id: 'p4', name: 'Dao' },
      ],
      seed: 42,
    });

    // Move to REVELATION so private memories are dealt
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state);
    // Move to INVESTIGATION and send a private DM from p1 to p2
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state);
    state = SharedGameRules.submitMessage(state, {
      playerId: 'p1',
      recipientPlayerId: 'p2',
      content: 'TOP SECRET DM FOR BOB ONLY',
    });

    const p1View = SharedGameRules.projectStateForPlayer(scenarioTheEmptyRoom, state, 'p1');
    const p2View = SharedGameRules.projectStateForPlayer(scenarioTheEmptyRoom, state, 'p2');
    const p3View = SharedGameRules.projectStateForPlayer(scenarioTheEmptyRoom, state, 'p3');

    // 1. Truth file is strictly null before ENDED
    expect(p1View.truthFile).toBeNull();
    expect(p3View.truthFile).toBeNull();

    // 2. Unconscious culprit never sees spoiler truthExplanation or isUnconsciousCulprit
    const culpritPlayer = state.players.find(
      (p) => p.characterId === scenarioTheEmptyRoom.truth.culpritCharacterId
    );
    expect(culpritPlayer).toBeDefined();
    const culpritView = SharedGameRules.projectStateForPlayer(
      scenarioTheEmptyRoom,
      state,
      culpritPlayer!.id
    );
    expect(culpritView.self.character?.hiddenCondition.isUnconsciousCulprit).toBeUndefined();
    expect(JSON.stringify(culpritView)).not.toContain('Unconscious Perpetrator');

    // 3. p3 cannot see p1<->p2 private DM
    expect(p1View.messages.some((m) => m.content.includes('TOP SECRET DM'))).toBe(true);
    expect(p2View.messages.some((m) => m.content.includes('TOP SECRET DM'))).toBe(true);
    expect(p3View.messages.some((m) => m.content.includes('TOP SECRET DM'))).toBe(false);

    // 4. p3 cannot see p1's unrevealed personal secret or private cards
    const p1PublicInP3 = p3View.players.find((p) => p.id === 'p1')!;
    expect(p1PublicInP3.revealedSecret).toBeNull();
    for (const privId of p1View.self.privateCards.map((c) => c.id)) {
      expect(p3View.self.privateCards.map((c) => c.id)).not.toContain(privId);
    }

    // 5. Simultaneous vote hides tally until resolution
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state); // ACTION
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state); // VOTING
    state = SharedGameRules.submitVote(state, 'p1', state.currentVote!.options[0]!.id);
    const voteViewForP3 = SharedGameRules.projectStateForPlayer(scenarioTheEmptyRoom, state, 'p3');
    expect(voteViewForP3.currentVote!.totalVotesCast).toBe(1);
    expect(voteViewForP3.currentVote!.tally).toBeNull();
  });

  it('enforces No Player Elimination via Post-Incident Role when sidelined', () => {
    let state = SharedGameRules.startGame({
      sessionId: 'no-elim',
      roomCode: null,
      mode: 'LOCAL',
      scenario: scenarioTheEmptyRoom,
      players: [
        { id: 'p1', name: 'A', isHost: true },
        { id: 'p2', name: 'B' },
        { id: 'p3', name: 'C' },
      ],
      seed: 10,
    });

    // Advance Round 1 to VOTING and pick opt-isolate-archivist (sidelines er-archivist)
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state); // REVELATION
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state); // INVESTIGATION
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state); // ACTION
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state); // VOTING

    for (const p of state.players) {
      state = SharedGameRules.submitVote(state, p.id, 'opt-isolate-archivist');
    }
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state); // CONSEQUENCE

    const sidelined = state.players.find((p) => p.characterId === 'er-archivist')!;
    expect(sidelined.status).toBe('OBSERVING');
    expect(sidelined.postIncidentRole).toBe('MEMORY_CONTRIBUTOR');

    // In Round 2 ACTION, sidelined player can STILL take post-incident actions!
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state); // R2 INCIDENT
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state); // R2 REVELATION
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state); // R2 INVESTIGATION
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state); // R2 ACTION

    const allowed = SharedGameRules.getAllowedActionsForPlayer(
      scenarioTheEmptyRoom,
      state,
      sidelined.id
    );
    expect(allowed).toContain('OBSERVE');
    state = SharedGameRules.submitAction(scenarioTheEmptyRoom, state, {
      actionId: 'obs-act-1',
      playerId: sidelined.id,
      actionType: 'OBSERVE',
    });
    expect(state.players.find((p) => p.id === sidelined.id)!.hasActedThisRound).toBe(true);
  });

  it('reaches distinct endings based on final decisions (Collective Truth vs False Accusation)', () => {
    const runWithFinalVerdict = (verdictId: string) => {
      let state = SharedGameRules.startGame({
        sessionId: `end-${verdictId}`,
        roomCode: null,
        mode: 'LOCAL',
        scenario: scenarioTheLastNight,
        players: [
          { id: 'p1', name: 'A', isHost: true },
          { id: 'p2', name: 'B' },
          { id: 'p3', name: 'C' },
        ],
        seed: 7,
      });

      for (let r = 1; r <= 4; r++) {
        state = SharedGameRules.advancePhase(scenarioTheLastNight, state); // REV
        state = SharedGameRules.advancePhase(scenarioTheLastNight, state); // INV
        state = SharedGameRules.advancePhase(scenarioTheLastNight, state); // ACT
        // Investigate to gather evidence
        state = SharedGameRules.submitAction(scenarioTheLastNight, state, {
          actionId: `inv-${r}`,
          playerId: 'p1',
          actionType: 'INVESTIGATE',
        });
        state = SharedGameRules.advancePhase(scenarioTheLastNight, state); // VOTE
        const opt = r === 4 ? verdictId : state.currentVote!.options[0]!.id;
        for (const p of state.players) {
          state = SharedGameRules.submitVote(state, p.id, opt);
        }
        state = SharedGameRules.advancePhase(scenarioTheLastNight, state); // CONSEQ
        state = SharedGameRules.advancePhase(scenarioTheLastNight, state); // NEXT/END
      }
      return state.truthFile!.ending.type;
    };

    expect(runWithFinalVerdict('verdict-accident-truth')).toBe('COLLECTIVE_TRUTH');
    expect(runWithFinalVerdict('verdict-accuse-nephew')).toBe('FALSE_ACCUSATION');
    expect(runWithFinalVerdict('verdict-bury-secrets')).toBe('BITTERSWEET_ENDING');
  });

  it('accurately detects culprit vs innocent on final accusation in Seven Minutes Before Dawn', () => {
    let state = SharedGameRules.startGame({
      sessionId: 'sm-accuse',
      roomCode: null,
      mode: 'LOCAL',
      scenario: scenarioSevenMinutesBeforeDawn,
      players: [
        { id: 'p1', name: 'A', isHost: true },
        { id: 'p2', name: 'B' },
      ],
      seed: 99,
    });
    for (let r = 1; r <= 5; r++) {
      state = SharedGameRules.advancePhase(scenarioSevenMinutesBeforeDawn, state); // REV
      state = SharedGameRules.advancePhase(scenarioSevenMinutesBeforeDawn, state); // INV
      state = SharedGameRules.advancePhase(scenarioSevenMinutesBeforeDawn, state); // ACT
      state = SharedGameRules.advancePhase(scenarioSevenMinutesBeforeDawn, state); // VOTE
      const opt =
        r === 5
          ? `char-${scenarioSevenMinutesBeforeDawn.truth.culpritCharacterId}`
          : state.currentVote!.options[0]!.id;
      for (const p of state.players) {
        state = SharedGameRules.submitVote(state, p.id, opt);
      }
      state = SharedGameRules.advancePhase(scenarioSevenMinutesBeforeDawn, state); // CONSEQ
      state = SharedGameRules.advancePhase(scenarioSevenMinutesBeforeDawn, state); // NEXT/END
    }
    expect(state.truthFile!.ending.type).toBe('TRUE_REVELATION');
  });

  it('supports lossless Local Session Recovery via JSON serialization round-trip', () => {
    let state = SharedGameRules.startGame({
      sessionId: 'local-recovery-1',
      roomCode: null,
      mode: 'LOCAL',
      scenario: scenarioTheLastNight,
      players: [
        { id: 'lp1', name: 'นลินี', isHost: true, localPinHash: 'sha256-hash-1', localPinSalt: 'salt-1' },
        { id: 'lp2', name: 'ภาคิน', localPinHash: 'sha256-hash-2', localPinSalt: 'salt-2' },
        { id: 'lp3', name: 'หมอปราโมทย์' },
      ],
      seed: 2026,
    });
    state = SharedGameRules.advancePhase(scenarioTheLastNight, state); // REVELATION
    state = SharedGameRules.advancePhase(scenarioTheLastNight, state); // INVESTIGATION
    state = SharedGameRules.pinEvidenceToTimeline(scenarioTheLastNight, state, {
      playerId: 'lp1',
      cardId: 'ln-ev-watch',
      slotTimestamp: '22:08',
      note: 'Stopped pocket watch',
    });

    // Simulate IndexedDB / localStorage reload round-trip
    const restored = JSON.parse(JSON.stringify(state)) as typeof state;
    expect(restored.mode).toBe('LOCAL');
    expect(restored.timelinePins).toHaveLength(1);
    expect(restored.players[0]!.localPinHash).toBe('sha256-hash-1');
    expect(JSON.stringify(restored)).not.toContain('"localPin":');

    const next = SharedGameRules.advancePhase(scenarioTheLastNight, restored);
    expect(next.phase).toBe('ACTION');
    const projected = SharedGameRules.projectStateForPlayer(
      scenarioTheLastNight,
      next,
      'lp2'
    );
    expect(projected.self.id).toBe('lp2');
    expect(projected.truthFile).toBeNull();
  });

  it('passes Spoiler Audit for all 5 launch cases, public catalog, Host & Guest projections, and blocks spoiler leaks', () => {
    // 1. All 5 built-in scenarios & public catalog pass Spoiler Audit
    for (const sc of BUILTIN_SCENARIOS) {
      const audit = SpoilerAuditor.auditScenario(sc);
      expect(audit.findings, JSON.stringify(audit.findings, null, 2)).toHaveLength(0);
      expect(audit.passed).toBe(true);
    }
    expect(PUBLIC_CASE_CATALOG).toHaveLength(BUILTIN_SCENARIOS.length);
    for (const pub of PUBLIC_CASE_CATALOG) {
      const audit = SpoilerAuditor.auditPublicCase(pub);
      expect(audit.findings, JSON.stringify(audit.findings, null, 2)).toHaveLength(0);
      expect(audit.passed).toBe(true);
    }

    // 2. Host & Guest projected views pass zero-spoiler pre-game/in-game payload audit
    let state = SharedGameRules.startGame({
      sessionId: 'host-blind-test',
      roomCode: 'BLIND1',
      mode: 'ONLINE',
      scenario: scenarioTheEmptyRoom,
      players: [
        { id: 'host', name: 'HostPlayer', isHost: true },
        { id: 'guest', name: 'GuestPlayer' },
      ],
      seed: 101,
    });
    state = SharedGameRules.advancePhase(scenarioTheEmptyRoom, state); // REVELATION
    const hostView = SharedGameRules.projectStateForPlayer(scenarioTheEmptyRoom, state, 'host');
    const guestView = SharedGameRules.projectStateForPlayer(scenarioTheEmptyRoom, state, 'guest');

    expect(SpoilerAuditor.auditPreGamePayload(hostView).findings).toHaveLength(0);
    expect(SpoilerAuditor.auditPreGamePayload(guestView).findings).toHaveLength(0);

    // 3. Rejects spoiler-leaking scenario automatically
    const leakyScenario = {
      ...scenarioTheLastNight,
      id: 'murder-without-killer',
      shortDescription: {
        th: 'คดีนี้ไม่มีฆาตกร แต่เกิดจากอุบัติเหตุ',
        en: 'An accident mystery with no killer.',
      },
    };
    const badValidation = ScenarioValidator.validate(leakyScenario);
    expect(badValidation.valid).toBe(false);
    expect(badValidation.issues.some((i) => i.code === 'SPOILER_AUDIT_FAILED')).toBe(true);

    // 4. Random eligible case selection works cleanly for every player count 2..8
    for (let n = 2; n <= 8; n++) {
      const picked = pickRandomEligibleScenario(n, n * 17);
      expect(n).toBeGreaterThanOrEqual(picked.minPlayers);
      expect(n).toBeLessThanOrEqual(picked.maxPlayers);
    }
  });

  it('attributes public NPC memory cards in third-person and paces CASE-001 nephew vial reveal to Round 2', () => {
    let state = SharedGameRules.startGame({
      sessionId: 'npc-attr-test',
      roomCode: null,
      mode: 'LOCAL',
      scenario: scenarioTheLastNight,
      players: [
        { id: 'p1', name: 'P1', isHost: true },
        { id: 'p2', name: 'P2' },
        { id: 'p3', name: 'P3' },
      ],
      seed: 12,
    });
    state = SharedGameRules.advancePhase(scenarioTheLastNight, state); // R1 REVELATION
    const p1View = SharedGameRules.projectStateForPlayer(
      scenarioTheLastNight,
      state,
      'p1'
    );

    // NPC public memory cards (MEM-04 lawyer / MEM-05 caretaker) must show third-person npcDescription & sourceAttribution!
    const npcPublicMemories = p1View.publicCards.filter(
      (c) => c.type === 'MEMORY' && c.sourceAttribution?.isNpc
    );
    expect(npcPublicMemories.length).toBeGreaterThan(0);
    for (const card of npcPublicMemories) {
      expect(card.description.th.startsWith('คุณ')).toBe(false);
      expect(card.sourceAttribution?.name.th.length).toBeGreaterThan(0);
    }

    // Nephew's Round 2 memory (ln-mem-nephew) is NOT dealt in Round 1
    const allR1Cards = [
      ...p1View.publicCards,
      ...state.players.flatMap((p) => p.privateCardIds.map((id) => ({ id }))),
    ];
    expect(allR1Cards.some((c) => c.id === 'ln-mem-nephew')).toBe(false);
  });
});
