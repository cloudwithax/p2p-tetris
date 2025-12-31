import {
  Board as BoardType,
  type GameState,
  getGhostPosition,
  TETROMINOS,
  Tetromino,
} from "@p2p-tetris/shared";
import { clsx } from "clsx";
import type React from "react";

interface BoardProps {
  state: GameState;
  isOpponent?: boolean;
}

export const Board: React.FC<BoardProps> = ({ state, isOpponent }) => {
  const { board, currentPiece } = state;
  const ghostPos = !isOpponent ? getGhostPosition(state) : null;

  const renderCell = (y: number, x: number) => {
    let cellValue = board[y][x];
    let isGhost = false;

    if (currentPiece) {
      const shape = TETROMINOS[currentPiece.type].shape[currentPiece.rotation];
      const py = y - currentPiece.position.y;
      const px = x - currentPiece.position.x;
      if (
        py >= 0 &&
        py < shape.length &&
        px >= 0 &&
        px < shape[py].length &&
        shape[py][px]
      ) {
        cellValue = currentPiece.type;
      }
    }

    if (!cellValue && ghostPos && currentPiece) {
      const shape = TETROMINOS[currentPiece.type].shape[currentPiece.rotation];
      const py = y - ghostPos.y;
      const px = x - ghostPos.x;
      if (
        py >= 0 &&
        py < shape.length &&
        px >= 0 &&
        px < shape[py].length &&
        shape[py][px]
      ) {
        cellValue = currentPiece.type;
        isGhost = true;
      }
    }

    return (
      <div
        key={`${y}-${x}`}
        className={clsx(
          "w-full pt-[100%] relative border-[0.5px] border-white/5 rounded-sm transition-all duration-100",
          cellValue ? "" : "bg-gray-900/50",
        )}
        style={{
          backgroundColor: cellValue
            ? isGhost
              ? `${TETROMINOS[cellValue].color}33`
              : TETROMINOS[cellValue].color
            : undefined,
          boxShadow:
            cellValue && !isGhost
              ? `inset 0 0 8px rgba(255,255,255,0.3), 0 0 10px ${TETROMINOS[cellValue].color}66`
              : undefined,
        }}
      />
    );
  };

  return (
    <div
      className={clsx(
        "grid grid-cols-10 gap-0.5 bg-gray-800 p-1 rounded-lg border-2 border-gray-700 shadow-2xl",
        isOpponent ? "scale-75 origin-top opacity-80" : "scale-100",
      )}
    >
      {board.map((row, y) => row.map((_, x) => renderCell(y, x)))}
    </div>
  );
};
