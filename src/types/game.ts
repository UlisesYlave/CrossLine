export type PlayerSymbol = "X" | "O";
export type CellValue = PlayerSymbol | null;
export type Board = CellValue[];

export type GameStatus = "lobby" | "matchmaking" | "waiting-code" | "playing" | "game-over";

export interface GameState {
  status: GameStatus;
  gameCode: string | null;
  symbol: PlayerSymbol | null;
  board: Board;
  isMyTurn: boolean;
  winner: PlayerSymbol | "draw" | null;
  winningLine: number[] | null;
  opponentWantsRematch: boolean;
  rematchRequested: boolean;
  error: string | null;
}

export interface MatchFoundData {
  gameCode: string;
  symbol: PlayerSymbol;
  isYourTurn: boolean;
  opponentId: string;
}

export interface GameUpdateData {
  board: Board;
  isYourTurn: boolean;
  winner: PlayerSymbol | "draw" | null;
  winningLine: number[] | null;
  isDraw: boolean;
}

export interface RematchStartedData {
  symbol: PlayerSymbol;
  isYourTurn: boolean;
  board: Board;
}

export interface PrivateMatchCreatedData {
  gameCode: string;
}

export interface JoinErrorData {
  message: string;
}
