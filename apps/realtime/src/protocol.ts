import type {
  ActionType,
  GameSettings,
  PlayerProjectedView,
  PublicCaseSummary,
} from '@veil/game-core';

export type CaseSelectionMode = 'MANUAL' | 'RANDOM';

export interface LobbyPlayer {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
  isConnected: boolean;
  disconnectedAt: number | null;
}

export interface RoomLobbySnapshot {
  roomCode: string;
  selectionMode: CaseSelectionMode;
  /**
   * Strictly null while in LOBBY with selectionMode === 'RANDOM' so nobody (not even Host) knows the drawn case before start.
   */
  scenarioId: string | null;
  selectedCase: PublicCaseSummary | null;
  phase: 'LOBBY' | 'IN_GAME' | 'ENDED';
  players: LobbyPlayer[];
  settings: GameSettings;
  createdAt: number;
  expiresAt: number;
}

export type ClientCommand =
  | { type: 'PING'; ts?: number }
  | { type: 'SET_READY'; ready: boolean }
  | { type: 'SELECT_SCENARIO'; selectionMode?: CaseSelectionMode; scenarioId?: string | null }
  | { type: 'UPDATE_SETTINGS'; settings: Partial<GameSettings> }
  | { type: 'START_GAME' }
  | { type: 'ADVANCE_PHASE' }
  | { type: 'SEND_MESSAGE'; content: string; recipientPlayerId?: string | null; isAnonymous?: boolean }
  | { type: 'PIN_EVIDENCE'; cardId: string; slotTimestamp: string; note: string }
  | { type: 'LINK_EVIDENCE'; cardIdA: string; cardIdB: string; hypothesis: string }
  | { type: 'REVEAL_CARD'; cardId: string }
  | { type: 'REVEAL_SECRET' }
  | {
      type: 'SUBMIT_ACTION';
      actionId: string;
      actionType: ActionType;
      targetId?: string;
      secondaryTargetId?: string;
      note?: string;
    }
  | { type: 'SUBMIT_VOTE'; optionId: string }
  | { type: 'CLAIM_HOST_IF_OFFLINE' }
  | { type: 'LEAVE_ROOM' }
  | { type: 'RESET_TO_LOBBY' };

export type ServerEvent =
  | { type: 'PONG'; ts: number; serverTime: number }
  | { type: 'ROOM_STATE'; lobby: RoomLobbySnapshot; game: PlayerProjectedView | null; selfPlayerId: string }
  | { type: 'ERROR'; code: string; message: string }
  | { type: 'ROOM_EXPIRED'; message: string };
