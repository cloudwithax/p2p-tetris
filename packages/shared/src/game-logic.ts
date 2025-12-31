import { TETROMINOS } from "./constants";
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  type Board,
  BoardCell,
  type GameState,
  type Position,
  type Tetromino,
  type TetrominoType,
} from "./types";

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_HEIGHT }, () =>
    Array(BOARD_WIDTH).fill(null),
  );
}

export function getRandomTetrominoType(): TetrominoType {
  const types: TetrominoType[] = ["I", "O", "T", "S", "Z", "J", "L"];
  return types[Math.floor(Math.random() * types.length)];
}

export function isValidMove(
  board: Board,
  piece: Tetromino,
  newPosition: Position,
  newRotation: number,
): boolean {
  const shape = TETROMINOS[piece.type].shape[newRotation];

  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (shape[y][x]) {
        const boardX = newPosition.x + x;
        const boardY = newPosition.y + y;

        if (
          boardX < 0 ||
          boardX >= BOARD_WIDTH ||
          boardY >= BOARD_HEIGHT ||
          (boardY >= 0 && board[boardY][boardX] !== null)
        ) {
          return false;
        }
      }
    }
  }
  return true;
}

export function rotate(piece: Tetromino): number {
  return (piece.rotation + 1) % 4;
}

export function moveDown(state: GameState): GameState {
  if (!state.currentPiece || state.paused || state.gameOver) return state;

  const newPosition = {
    ...state.currentPiece.position,
    y: state.currentPiece.position.y + 1,
  };

  if (
    isValidMove(
      state.board,
      state.currentPiece,
      newPosition,
      state.currentPiece.rotation,
    )
  ) {
    return {
      ...state,
      currentPiece: { ...state.currentPiece, position: newPosition },
    };
  } else {
    return lockPiece(state);
  }
}

export function moveLeft(state: GameState): GameState {
  if (!state.currentPiece || state.paused || state.gameOver) return state;
  const newPosition = {
    ...state.currentPiece.position,
    x: state.currentPiece.position.x - 1,
  };
  if (
    isValidMove(
      state.board,
      state.currentPiece,
      newPosition,
      state.currentPiece.rotation,
    )
  ) {
    return {
      ...state,
      currentPiece: { ...state.currentPiece, position: newPosition },
    };
  }
  return state;
}

export function moveRight(state: GameState): GameState {
  if (!state.currentPiece || state.paused || state.gameOver) return state;
  const newPosition = {
    ...state.currentPiece.position,
    x: state.currentPiece.position.x + 1,
  };
  if (
    isValidMove(
      state.board,
      state.currentPiece,
      newPosition,
      state.currentPiece.rotation,
    )
  ) {
    return {
      ...state,
      currentPiece: { ...state.currentPiece, position: newPosition },
    };
  }
  return state;
}

export function rotatePiece(state: GameState): GameState {
  if (!state.currentPiece || state.paused || state.gameOver) return state;
  const newRotation = rotate(state.currentPiece);
  const pos = state.currentPiece.position;

  // Try original position, then left, then right, then double left, then double right
  const attempts = [
    { x: 0, y: 0 },
    { x: -1, y: 0 },
    { x: 1, y: 0 },
    { x: -2, y: 0 },
    { x: 2, y: 0 },
    { x: 0, y: -1 }, // Also try pushing up
  ];

  for (const offset of attempts) {
    const newPos = { x: pos.x + offset.x, y: pos.y + offset.y };
    if (isValidMove(state.board, state.currentPiece, newPos, newRotation)) {
      return {
        ...state,
        currentPiece: {
          ...state.currentPiece,
          position: newPos,
          rotation: newRotation,
        },
      };
    }
  }

  return state;
}

export function hardDrop(state: GameState): GameState {
  if (!state.currentPiece || state.paused || state.gameOver) return state;
  const newPosition = { ...state.currentPiece.position };
  while (
    isValidMove(
      state.board,
      state.currentPiece,
      { ...newPosition, y: newPosition.y + 1 },
      state.currentPiece.rotation,
    )
  ) {
    newPosition.y++;
  }
  return lockPiece({
    ...state,
    currentPiece: { ...state.currentPiece, position: newPosition },
  });
}

export function lockPiece(state: GameState): GameState {
  if (!state.currentPiece) return state;

  const newBoard = state.board.map((row) => [...row]);
  const shape =
    TETROMINOS[state.currentPiece.type].shape[state.currentPiece.rotation];

  shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) {
        const boardY = state.currentPiece!.position.y + y;
        const boardX = state.currentPiece!.position.x + x;
        if (
          boardY >= 0 &&
          boardY < BOARD_HEIGHT &&
          boardX >= 0 &&
          boardX < BOARD_WIDTH
        ) {
          newBoard[boardY][boardX] = state.currentPiece!.type;
        }
      }
    });
  });

  const { board: clearedBoard, linesCleared } = clearLines(newBoard);
  const newScore = state.score + calculateScore(linesCleared, state.level);
  const newLines = state.lines + linesCleared;
  const newLevel = Math.floor(newLines / 10) + 1;

  const nextPieceType = state.nextPiece;
  const newCurrentPiece: Tetromino = {
    type: nextPieceType,
    rotation: 0,
    position: { x: Math.floor(BOARD_WIDTH / 2) - 2, y: 0 },
  };

  const gameOver = !isValidMove(
    clearedBoard,
    newCurrentPiece,
    newCurrentPiece.position,
    newCurrentPiece.rotation,
  );

  return {
    ...state,
    board: clearedBoard,
    currentPiece: gameOver ? null : newCurrentPiece,
    nextPiece: getRandomTetrominoType(),
    score: newScore,
    lines: newLines,
    level: newLevel,
    gameOver,
  };
}

function clearLines(board: Board): { board: Board; linesCleared: number } {
  const newBoard = board.filter((row) => row.some((cell) => cell === null));
  const linesCleared = BOARD_HEIGHT - newBoard.length;
  const padding = Array.from({ length: linesCleared }, () =>
    Array(BOARD_WIDTH).fill(null),
  );
  return {
    board: [...padding, ...newBoard],
    linesCleared,
  };
}

function calculateScore(lines: number, level: number): number {
  const baseScores = [0, 40, 100, 300, 1200];
  return (baseScores[lines] || 0) * level;
}

export function getGhostPosition(state: GameState): Position | null {
  if (!state.currentPiece) return null;
  const ghostPosition = { ...state.currentPiece.position };
  while (
    isValidMove(
      state.board,
      state.currentPiece,
      { ...ghostPosition, y: ghostPosition.y + 1 },
      state.currentPiece.rotation,
    )
  ) {
    ghostPosition.y++;
  }
  return ghostPosition;
}

export function initialState(): GameState {
  const firstPiece = getRandomTetrominoType();
  return {
    board: createEmptyBoard(),
    currentPiece: {
      type: firstPiece,
      rotation: 0,
      position: { x: Math.floor(BOARD_WIDTH / 2) - 2, y: 0 },
    },
    nextPiece: getRandomTetrominoType(),
    score: 0,
    level: 1,
    lines: 0,
    gameOver: false,
    paused: false,
  };
}
