import type {
  ActionRecord,
  ActionType,
  GameState,
  LocalizedText,
  ScenarioDefinition,
} from '../types/index.js';
import { CardEngine } from './CardEngine.js';
import { TruthEngine } from './TruthEngine.js';

export interface SubmitActionInput {
  actionId: string;
  playerId: string;
  actionType: ActionType;
  targetId?: string; // leadId, cardId, or targetPlayerId
  secondaryTargetId?: string; // cardIdB for CONNECT_EVIDENCE
  note?: string;
}

export class ActionEngine {
  /**
   * Executes a Phase 4 player action with idempotency, real state mutation,
   * and No-Player-Elimination post-incident role support.
   */
  static submitAction(
    scenario: ScenarioDefinition,
    state: GameState,
    input: SubmitActionInput
  ): GameState {
    if (state.phase !== 'ACTION') {
      throw new Error(`Actions are only permitted during ACTION phase (current: ${state.phase})`);
    }
    if (state.processedActionIds.includes(input.actionId)) {
      return state; // Idempotent guard against duplicate commands
    }

    const player = state.players.find((p) => p.id === input.playerId);
    if (!player) throw new Error('Player not found');
    if (player.hasActedThisRound) {
      throw new Error('Player has already taken an action this round');
    }

    const roundScript = scenario.rounds.find(
      (r) => r.roundNumber === state.currentRound
    );
    if (!roundScript) throw new Error('Round script missing');

    // Observing players (No Player Elimination) use post-incident support actions
    if (player.status === 'OBSERVING') {
      const allowedForObserving: ActionType[] = [
        'OBSERVE',
        'REVEAL',
        'CONNECT_EVIDENCE',
        'SEND_ANONYMOUS_NOTE',
      ];
      if (!allowedForObserving.includes(input.actionType)) {
        throw new Error(
          `Post-incident role ${player.postIncidentRole} may only perform OBSERVE, REVEAL, CONNECT_EVIDENCE, or SEND_ANONYMOUS_NOTE`
        );
      }
    } else if (!roundScript.allowedActions.includes(input.actionType)) {
      throw new Error(`Action ${input.actionType} is not allowed in round ${state.currentRound}`);
    }

    let nextState = {
      ...state,
      processedActionIds: [...state.processedActionIds, input.actionId],
      flags: [...state.flags],
      publicCardIds: [...state.publicCardIds],
      discoveredEvidenceIds: [...state.discoveredEvidenceIds],
      unlockedCardIds: [...state.unlockedCardIds],
      evidenceLinks: [...state.evidenceLinks],
      messages: [...state.messages],
      players: state.players.map((p) => ({
        ...p,
        privateCardIds: [...p.privateCardIds],
        revealedCardIds: [...p.revealedCardIds],
      })),
    };

    let publicOutcome: LocalizedText;
    let privateOutcome: LocalizedText | undefined;
    let unlockedCardId: string | undefined;

    const addFlag = (f: string) => {
      if (!nextState.flags.includes(f)) nextState.flags.push(f);
    };

    switch (input.actionType) {
      case 'INVESTIGATE':
      case 'FOLLOW_LEAD': {
        const availableLeads = scenario.leads.filter(
          (l) =>
            l.availableFromRound <= state.currentRound &&
            !nextState.unlockedCardIds.includes(l.unlocksCardId)
        );
        const chosenLead =
          availableLeads.find((l) => l.id === input.targetId) ??
          availableLeads[0];

        if (chosenLead) {
          const unlockedCard = CardEngine.getCard(
            scenario,
            chosenLead.unlocksCardId
          );
          if (unlockedCard) {
            unlockedCardId = unlockedCard.id;
            nextState.unlockedCardIds.push(unlockedCard.id);
            if (unlockedCard.visibility === 'PRIVATE') {
              const targetPlayer = nextState.players.find(
                (p) => p.id === player.id
              )!;
              if (!targetPlayer.privateCardIds.includes(unlockedCard.id)) {
                targetPlayer.privateCardIds.push(unlockedCard.id);
              }
              if (unlockedCard.type === 'EVIDENCE') {
                if (!nextState.discoveredEvidenceIds.includes(unlockedCard.id)) {
                  nextState.discoveredEvidenceIds.push(unlockedCard.id);
                }
              }
              publicOutcome = {
                th: `${player.name} ตรวจสอบเบาะแส "${chosenLead.title.th}" และเก็บหลักฐานส่วนตัวไว้หนึ่งชิ้น`,
                en: `${player.name} investigated "${chosenLead.title.en}" and recovered a private lead.`,
              };
              privateOutcome = {
                th: `คุณค้นพบ "${unlockedCard.title.th}" — สามารถเปิดดูได้ในแฟ้มส่วนตัว`,
                en: `You uncovered "${unlockedCard.title.en}" — inspect it in your Private Dossier.`,
              };
            } else {
              if (!nextState.publicCardIds.includes(unlockedCard.id)) {
                nextState.publicCardIds.push(unlockedCard.id);
              }
              if (unlockedCard.type === 'EVIDENCE') {
                if (!nextState.discoveredEvidenceIds.includes(unlockedCard.id)) {
                  nextState.discoveredEvidenceIds.push(unlockedCard.id);
                }
              }
              publicOutcome = {
                th: `${player.name} ตรวจสอบ "${chosenLead.title.th}" และเปิดเผยหลักฐานใหม่: ${unlockedCard.title.th}`,
                en: `${player.name} investigated "${chosenLead.title.en}" and uncovered public evidence: ${unlockedCard.title.en}`,
              };
            }
            if (chosenLead.setsFlag) addFlag(chosenLead.setsFlag);
            if (unlockedCard.effect?.setFlags) {
              for (const f of unlockedCard.effect.setFlags) addFlag(f);
            }
          } else {
            publicOutcome = {
              th: `${player.name} ตรวจสอบพื้นที่อย่างละเอียด แต่ไม่พบเอกสารเพิ่มเติม`,
              en: `${player.name} thoroughly searched the area but found no further documents.`,
            };
          }
        } else {
          nextState.trust = Math.min(100, nextState.trust + 2);
          publicOutcome = {
            th: `${player.name} ตรวจทานบันทึกทั้งหมดบนกระดานเพื่อยืนยันความถูกต้องของเวลา`,
            en: `${player.name} audited the evidence board to cross-check timestamps.`,
          };
        }
        break;
      }

      case 'REVEAL': {
        const actingPlayer = nextState.players.find((p) => p.id === player.id)!;
        if (input.targetId === 'PERSONAL_SECRET') {
          const ch = scenario.characters.find(
            (c) => c.id === actingPlayer.characterId
          );
          actingPlayer.secretRevealed = true;
          if (ch) {
            addFlag(ch.secret.revealFlag);
          }
          nextState.trust = Math.min(100, nextState.trust + 8);
          nextState.tension = Math.max(0, nextState.tension - 5);
          publicOutcome = {
            th: `${player.name} ตัดสินใจเปิดเผยความลับส่วนตัวต่อหน้าทุกคน (${ch ? ch.secret.title.th : 'ความลับ'})`,
            en: `${player.name} chose to reveal their personal secret (${ch ? ch.secret.title.en : 'Secret'}) to the group.`,
          };
        } else {
          const cardToReveal =
            actingPlayer.privateCardIds.find((id) => id === input.targetId) ??
            actingPlayer.privateCardIds.find(
              (id) => !actingPlayer.revealedCardIds.includes(id)
            );
          if (cardToReveal) {
            nextState = CardEngine.revealPrivateCardToTable(
              scenario,
              nextState,
              player.id,
              cardToReveal
            );
            const cardObj = CardEngine.getCard(scenario, cardToReveal);
            publicOutcome = {
              th: `${player.name} นำเอกสาร "${cardObj?.title.th ?? cardToReveal}" วางบนกระดานหลักฐานส่วนกลาง`,
              en: `${player.name} placed "${cardObj?.title.en ?? cardToReveal}" onto the public Evidence Board.`,
            };
          } else {
            publicOutcome = {
              th: `${player.name} ยืนยันความโปร่งใส — ไม่มีเอกสารลับที่ยังปิดบังไว้`,
              en: `${player.name} opened their hands — no further undisclosed documents remain.`,
            };
          }
        }
        break;
      }

      case 'CONNECT_EVIDENCE': {
        const cardA = input.targetId;
        const cardB = input.secondaryTargetId;
        if (cardA && cardB && cardA !== cardB) {
          const match = TruthEngine.findMatchingConnection(
            scenario,
            cardA,
            cardB
          );
          const alreadyLinked = nextState.evidenceLinks.some(
            (l) =>
              (l.cardIdA === cardA && l.cardIdB === cardB) ||
              (l.cardIdA === cardB && l.cardIdB === cardA)
          );
          if (!alreadyLinked) {
            nextState.evidenceLinks.push({
              id: `link-${Date.now()}-${nextState.evidenceLinks.length}`,
              cardIdA: cardA,
              cardIdB: cardB,
              hypothesis: input.note?.trim() || 'Linked during Action phase',
              createdByPlayerId: player.id,
              createdByName: player.name,
              verifiedConnectionId: match ? match.id : null,
              verifiedInsight: match ? match.insight : null,
            });
          }

          if (match) {
            if (match.unlocksFlag) addFlag(match.unlocksFlag);
            if (
              match.unlocksCardId &&
              !nextState.publicCardIds.includes(match.unlocksCardId)
            ) {
              nextState.publicCardIds.push(match.unlocksCardId);
              nextState.unlockedCardIds.push(match.unlocksCardId);
              unlockedCardId = match.unlocksCardId;
              const unlocked = CardEngine.getCard(
                scenario,
                match.unlocksCardId
              );
              if (unlocked?.type === 'EVIDENCE') {
                nextState.discoveredEvidenceIds.push(unlocked.id);
              }
            }
            nextState.trust = Math.min(100, nextState.trust + 6);
            publicOutcome = {
              th: `${player.name} เชื่อมโยงหลักฐานสำเร็จ! ค้นพบความเชื่อมโยง: "${match.title.th}" — ${match.insight.th}`,
              en: `${player.name} verified an evidence connection: "${match.title.en}" — ${match.insight.en}`,
            };
          } else {
            publicOutcome = {
              th: `${player.name} ตั้งสมมติฐานเชื่อมโยงหลักฐานสองชิ้นบนกระดาน (ยังไม่พบข้อพิสูจน์ชัดเจน)`,
              en: `${player.name} pinned a hypothesis linking two pieces of evidence (unconfirmed).`,
            };
          }
        } else {
          publicOutcome = {
            th: `${player.name} จัดเรียงความเชื่อมโยงบนกระดานสืบสวน`,
            en: `${player.name} reviewed connections across the Investigation Board.`,
          };
        }
        break;
      }

      case 'QUESTION': {
        const targetPlayer = nextState.players.find(
          (p) => p.id === input.targetId && p.id !== player.id
        );
        if (targetPlayer && targetPlayer.characterId) {
          const targetChar = scenario.characters.find(
            (c) => c.id === targetPlayer.characterId
          );
          publicOutcome = {
            th: `${player.name} ซักถาม ${targetPlayer.name} อย่างเจาะจงเกี่ยวกับลำดับเวลาในคืนเกิดเหตุ`,
            en: `${player.name} formally questioned ${targetPlayer.name} about their timeline during the incident.`,
          };
          privateOutcome = targetChar
            ? {
                th: `จากการสังเกตท่าทีของ ${targetPlayer.name}: คุณรับรู้เบาะแสพื้นฐานว่า "${targetChar.knownInformation.th}" และสังเกตเห็นร่องรอยของเงื่อนไขทางจิตใจบางอย่าง (${targetChar.hiddenCondition.playerVisibleTitle.th})`,
                en: `From observing ${targetPlayer.name}: You note their known angle ("${targetChar.knownInformation.en}") and sense signs of a perceptual strain (${targetChar.hiddenCondition.playerVisibleTitle.en}).`,
              }
            : undefined;
          nextState.tension = Math.min(100, nextState.tension + 3);
        } else {
          publicOutcome = {
            th: `${player.name} ตั้งคำถามต่อที่ประชุมเพื่อกดดันหาข้อเท็จจริง`,
            en: `${player.name} pressed the table for consistent alibis.`,
          };
        }
        break;
      }

      case 'OBSERVE': {
        const unverifiedConnections = scenario.truth.hiddenConnections.filter(
          (hc) =>
            !nextState.evidenceLinks.some(
              (l) => l.verifiedConnectionId === hc.id
            )
        );
        const hintConn = unverifiedConnections[0];
        publicOutcome = {
          th: `${player.name} เฝ้าสังเกตความผิดปกติและรายละเอียดปลีกย่อยในห้องเงียบ ๆ`,
          en: `${player.name} quietly observed micro-details and anomalies around the room.`,
        };
        if (hintConn) {
          const cardA = CardEngine.getCard(scenario, hintConn.evidenceIds[0]);
          const cardB = CardEngine.getCard(scenario, hintConn.evidenceIds[1]);
          privateOutcome = {
            th: `สัญชาตญาณของคุณสะดุดใจว่าเอกสารรหัส [${cardA?.archiveCode ?? '?'}] และ [${cardB?.archiveCode ?? '?'}] อาจเชื่อมโยงกันได้`,
            en: `Your observation notices that archive records [${cardA?.archiveCode ?? '?'}] and [${cardB?.archiveCode ?? '?'}] may connect.`,
          };
        } else {
          privateOutcome = {
            th: `ความเชื่อมโยงหลักทั้งหมดถูกเปิดเผยบนกระดานแล้ว — จับตาดูคำให้การที่ขัดกับเวลาจริง`,
            en: `All major evidence connections are already on the board — watch for testimonies contradicting canonical timestamps.`,
          };
        }
        break;
      }

      case 'PROTECT': {
        const protectedTarget = nextState.players.find(
          (p) => p.id === input.targetId
        );
        if (protectedTarget) {
          protectedTarget.protectedByPlayerId = player.id;
          nextState.trust = Math.min(100, nextState.trust + 4);
          publicOutcome = {
            th: `${player.name} ยืนหยัดปกป้อง ${protectedTarget.name} จากการถูกกล่าวหาหรือผลกระทบในรอบนี้`,
            en: `${player.name} stepped forward to protect ${protectedTarget.name} from isolation or backlash this round.`,
          };
        } else {
          nextState.trust = Math.min(100, nextState.trust + 2);
          publicOutcome = {
            th: `${player.name} เฝ้าระวังพื้นที่และรักษาความปลอดภัยของหลักฐานบนโต๊ะ`,
            en: `${player.name} guarded the evidence table against tampering.`,
          };
        }
        break;
      }

      case 'SEND_ANONYMOUS_NOTE': {
        const noteText =
          input.note?.trim() || 'Check the timestamps again before you vote.';
        if (nextState.activeCrisis?.rule === 'BLOCK_PRIVATE_MESSAGES') {
          publicOutcome = {
            th: `มีความพยายามส่งข้อความนิรนาม แต่ถูกระงับไว้เพราะวิกฤตการณ์ในรอบนี้`,
            en: `An anonymous note could not be delivered due to the active crisis.`,
          };
        } else {
          nextState.messages.push({
            id: `anon-${Date.now()}-${nextState.messages.length}`,
            roundNumber: state.currentRound,
            timestamp: Date.now(),
            senderPlayerId: null,
            senderName: 'ANONYMOUS',
            recipientPlayerId: null,
            isAnonymous: true,
            isSystem: false,
            content: noteText,
          });
          publicOutcome = {
            th: `มีบันทึกนิรนามถูกสอดไว้ใต้แฟ้มหลักฐานให้ทุกคนได้อ่าน`,
            en: `An anonymous handwritten note was slipped onto the investigation table.`,
          };
        }
        break;
      }
    }

    const actingPlayerRef = nextState.players.find((p) => p.id === player.id)!;
    actingPlayerRef.hasActedThisRound = true;

    const record: ActionRecord = {
      actionId: input.actionId,
      roundNumber: state.currentRound,
      playerId: player.id,
      playerName: player.name,
      actionType: input.actionType,
      targetId: input.targetId,
      note: input.note,
      publicOutcome,
      privateOutcome,
      unlockedCardId,
    };

    nextState.actionRecords = [...nextState.actionRecords, record];
    nextState.updatedAt = Date.now();
    return nextState;
  }
}
