export type TetrominoType = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

export type Position = {
  x: number;
  y: number;
};

export type Tetromino = {
  type: TetrominoType;
  rotation: number;
  position: Position;
};

export type BoardCell = TetrominoType | null;
export type Board = BoardCell[][];

export interface GameState {
  board: Board;
  currentPiece: Tetromino | null;
  nextPiece: TetrominoType;
  score: number;
  level: number;
  lines: number;
  gameOver: boolean;
  paused: boolean;
}

export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

export interface Player {
  id: string;
  name: string;
  state: GameState;
  lastUpdate: number;
}

export interface Room {
  id: string;
  players: Record<string, Player>;
}
