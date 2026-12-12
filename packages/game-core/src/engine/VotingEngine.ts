import type {
  GameState,
  LocalizedText,
  ScenarioDefinition,
  VoteOption,
  VoteSession,
} from '../types/index.js';
import { RoleEngine } from './RoleEngine.js';

export class VotingEngine {
  /**
   * Builds the Phase 5 VoteSession for the current round, dynamically injecting
   * active character options when `useActiveCharactersAsOptions` is enabled.
   */
  static createVoteSession(
    scenario: ScenarioDefinition,
    state: GameState
  ): VoteSession {
    const roundScript = scenario.rounds.find(
      (r) => r.roundNumber === state.currentRound
    );
    if (!roundScript) {
      throw new Error(`Missing round script for round ${state.currentRound}`);
    }

    const prompt = roundScript.votePrompt;
    const options: VoteOption[] = [...prompt.options];

    if (prompt.useActiveCharactersAsOptions) {
      for (const p of state.players) {
        if (!p.characterId) continue;
        const char = scenario.characters.find((c) => c.id === p.characterId);
        if (!char) continue;
        options.push({
          id: `char-${char.id}`,
          label: {
            th: `${char.name.th} (${p.name})`,
            en: `${char.name.en} (${p.name})`,
          },
          description: char.archetype,
          targetCharacterId: char.id,
        });
      }
    }

    return {
      promptId: prompt.id,
      roundNumber: state.currentRound,
      type: prompt.type,
      title: prompt.title,
      question: prompt.question,
      revealMode: prompt.revealMode,
      allowAbstain: prompt.allowAbstain,
      options,
      ballots: {},
      isResolved: false,
      winningOptionId: null,
      tally: {},
      wasTie: false,
    };
  }

  /**
   * Casts a player's vote with strict duplicate prevention and valid-option checks.
   */
  static castVote(
    state: GameState,
    playerId: string,
    optionId: string
  ): GameState {
    if (state.phase !== 'VOTING' || !state.currentVote) {
      throw new Error('Voting is not active');
    }
    if (state.currentVote.isResolved) {
      throw new Error('Vote session is already resolved');
    }

    const player = state.players.find((p) => p.id === playerId);
    if (!player) throw new Error('Player not found');
    if (state.currentVote.ballots[playerId]) {
      throw new Error('Duplicate vote rejected: player has already voted');
    }

    const isAbstain = optionId === 'ABSTAIN';
    if (isAbstain && !state.currentVote.allowAbstain) {
      throw new Error('Abstention is not allowed for this vote');
    }
    if (
      !isAbstain &&
      !state.currentVote.options.some((opt) => opt.id === optionId)
    ) {
      throw new Error(`Invalid vote option: ${optionId}`);
    }

    const updatedBallots = {
      ...state.currentVote.ballots,
      [playerId]: optionId,
    };

    const tally: Record<string, number> = {};
    for (const val of Object.values(updatedBallots)) {
      tally[val] = (tally[val] ?? 0) + 1;
    }

    return {
      ...state,
      players: state.players.map((p) =>
        p.id === playerId ? { ...p, hasVotedThisRound: true } : p
      ),
      currentVote: {
        ...state.currentVote,
        ballots: updatedBallots,
        tally,
      },
      updatedAt: Date.now(),
    };
  }

  /**
   * Resolves the current vote (supporting non-voters, abstentions, ties, and side effects).
   */
  static resolveVote(
    scenario: ScenarioDefinition,
    state: GameState
  ): {
    state: GameState;
    voteSummary: LocalizedText;
    triggeredEffects: LocalizedText[];
  } {
    if (!state.currentVote) {
      throw new Error('No active vote to resolve');
    }

    const roundScript = scenario.rounds.find(
      (r) => r.roundNumber === state.currentRound
    )!;
    const vote = state.currentVote;

    // Count non-abstain votes
    const optionTally: Record<string, number> = {};
    const fullTally: Record<string, number> = {};

    for (const opt of vote.options) {
      optionTally[opt.id] = 0;
      fullTally[opt.id] = 0;
    }
    let abstainCount = 0;
    let nonVoterCount = 0;

    for (const p of state.players) {
      const ballot = vote.ballots[p.id];
      if (!ballot) {
        nonVoterCount++;
      } else if (ballot === 'ABSTAIN') {
        abstainCount++;
      } else {
        optionTally[ballot] = (optionTally[ballot] ?? 0) + 1;
        fullTally[ballot] = (fullTally[ballot] ?? 0) + 1;
      }
    }
    if (abstainCount > 0) fullTally['ABSTAIN'] = abstainCount;

    const sortedOptions = Object.entries(optionTally).sort((a, b) => b[1] - a[1]);
    const topEntry = sortedOptions[0];
    const secondEntry = sortedOptions[1];

    let winningOptionId: string | null = null;
    let wasTie = false;

    if (!topEntry || topEntry[1] === 0) {
      // Everyone abstained or timed out
      wasTie = true;
      winningOptionId = null;
    } else if (secondEntry && secondEntry[1] === topEntry[1]) {
      wasTie = true;
      if (roundScript.votePrompt.tieBreakerRule === 'ABSTAIN_STATUS_QUO') {
        winningOptionId = null;
      } else {
        winningOptionId = topEntry[0];
      }
    } else {
      winningOptionId = topEntry[0];
    }

    const flags = [...state.flags];
    const addFlag = (f: string) => {
      if (!flags.includes(f)) flags.push(f);
    };

    let tension = state.tension;
    let trust = state.trust;
    let players = state.players.map((p) => ({ ...p }));
    const triggeredEffects: LocalizedText[] = [];

    const winningOption = vote.options.find((o) => o.id === winningOptionId);

    if (winningOption) {
      addFlag(`vote-r${state.currentRound}-${winningOption.id}`);
      if (winningOption.setsFlag) {
        addFlag(winningOption.setsFlag);
      }
      if (winningOption.tensionDelta) {
        tension = Math.max(0, Math.min(100, tension + winningOption.tensionDelta));
      }
      if (winningOption.trustDelta) {
        trust = Math.max(0, Math.min(100, trust + winningOption.trustDelta));
      }

      // Accusation evaluation if this is an ACCUSATION vote targeting a character
      if (vote.type === 'ACCUSATION' && winningOption.targetCharacterId) {
        if (scenario.truth.culpritCharacterId === winningOption.targetCharacterId) {
          addFlag('ACCUSED_CULPRIT_CORRECTLY');
        } else {
          addFlag('ACCUSED_INNOCENT');
          tension = Math.min(100, tension + 12);
          trust = Math.max(0, trust - 10);
        }
      }

      // Sideline character cleanly using No Player Elimination rule (unless protected!)
      if (winningOption.sidelinesCharacterId) {
        const targetPlayer = players.find(
          (p) => p.characterId === winningOption.sidelinesCharacterId
        );
        if (targetPlayer) {
          if (targetPlayer.protectedByPlayerId) {
            triggeredEffects.push({
              th: `${targetPlayer.name} ได้รับการปกป้องในรอบนี้ จึงรอดพ้นจากการถูกตัดขาดจากเหตุการณ์`,
              en: `${targetPlayer.name} was protected this round and remained active in the scene.`,
            });
          } else {
            players = players.map((p) =>
              p.id === targetPlayer.id
                ? RoleEngine.transitionToPostIncidentRole(scenario, p)
                : p
            );
            const updatedTarget = players.find((p) => p.id === targetPlayer.id)!;
            triggeredEffects.push({
              th: `${targetPlayer.name} ถูกแยกออกจากเหตุการณ์หลัก และเข้าสู่บทบาทหลังเหตุการณ์ (${updatedTarget.postIncidentRole}) โดยยังคงร่วมสืบสวนและส่งสัญญาณได้จนจบเกม`,
              en: `${targetPlayer.name} was separated from the main scene and entered Post-Incident Role (${updatedTarget.postIncidentRole}) — still actively contributing until the end.`,
            });
          }
        }
      }
    } else {
      addFlag(`vote-r${state.currentRound}-DEADLOCK`);
      tension = Math.min(100, tension + 6);
      triggeredEffects.push({
        th: `ผลการลงคะแนนเสมอกันหรือไม่มีข้อสรุป ความตึงเครียดภายในห้องเพิ่มสูงขึ้น (งดออกเสียง ${abstainCount}, ไม่ลงคะแนน ${nonVoterCount})`,
        en: `The vote ended in deadlock or abstention, raising tension in the room (${abstainCount} abstained, ${nonVoterCount} timed out).`,
      });
    }

    const voteSummary: LocalizedText = winningOption
      ? {
          th: `มติรอบที่ ${state.currentRound}: "${winningOption.label.th}" (${fullTally[winningOption.id] ?? 0} คะแนน${wasTie ? ' — ตัดสินจากกรณีเสมอ' : ''})`,
          en: `Round ${state.currentRound} Resolution: "${winningOption.label.en}" (${fullTally[winningOption.id] ?? 0} votes${wasTie ? ' — tie-breaker applied' : ''})`,
        }
      : {
          th: `มติรอบที่ ${state.currentRound}: ไม่สามารถหาข้อสรุปร่วมกันได้`,
          en: `Round ${state.currentRound} Resolution: No consensus reached.`,
        };

    const resolvedVote: VoteSession = {
      ...vote,
      tally: fullTally,
      winningOptionId,
      wasTie,
      isResolved: true,
    };

    return {
      state: {
        ...state,
        players,
        flags,
        tension,
        trust,
        currentVote: resolvedVote,
        updatedAt: Date.now(),
      },
      voteSummary,
      triggeredEffects,
    };
  }
}
