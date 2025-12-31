import { type GameState, TETROMINOS } from "@p2p-tetris/shared";
import type React from "react";

interface StatsProps {
  state: GameState;
}

export const Stats: React.FC<StatsProps> = ({ state }) => {
  return (
    <div className="flex flex-col gap-4 p-4 bg-gray-900/80 rounded-xl border border-gray-700 w-48 shadow-xl">
      <div>
        <p className="text-gray-400 text-xs uppercase font-bold tracking-wider">
          Next
        </p>
        <div className="h-20 flex items-center justify-center mt-2 bg-black/30 rounded-lg">
          <PreviewPiece type={state.nextPiece} />
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <p className="text-gray-400 text-xs uppercase font-bold tracking-wider">
            Score
          </p>
          <p className="text-2xl font-mono text-blue-400">
            {state.score.toLocaleString()}
          </p>
        </div>

        <div>
          <p className="text-gray-400 text-xs uppercase font-bold tracking-wider">
            Level
          </p>
          <p className="text-2xl font-mono text-purple-400">{state.level}</p>
        </div>

        <div>
          <p className="text-gray-400 text-xs uppercase font-bold tracking-wider">
            Lines
          </p>
          <p className="text-2xl font-mono text-green-400">{state.lines}</p>
        </div>
      </div>
    </div>
  );
};

const PreviewPiece: React.FC<{ type: string }> = ({ type }) => {
  const piece = TETROMINOS[type as keyof typeof TETROMINOS];
  if (!piece) return null;
  const shape = piece.shape[0];

  return (
    <div className="grid grid-cols-4 gap-1">
      {shape.map((row, y) =>
        row.map((cell, x) => (
          <div
            key={`${y}-${x}`}
            className="w-4 h-4 rounded-sm"
            style={{ backgroundColor: cell ? piece.color : "transparent" }}
          />
        )),
      )}
    </div>
  );
};
