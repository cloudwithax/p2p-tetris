import {
  type GameState,
  hardDrop,
  initialState,
  moveDown,
  moveLeft,
  moveRight,
  rotatePiece,
} from "@p2p-tetris/shared";
import { useCallback, useEffect, useRef, useState } from "react";

const DROP_TIME_BASE = 800;
const DROP_TIME_MIN = 100;

export function useTetris() {
  const [state, setState] = useState<GameState>(initialState());
  const timerRef = useRef<Timer | null>(null);

  const drop = useCallback(() => {
    setState((prev) => moveDown(prev));
  }, []);

  const resetTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (!state.gameOver && !state.paused) {
      const dropTime = Math.max(
        DROP_TIME_MIN,
        DROP_TIME_BASE - (state.level - 1) * 100,
      );
      timerRef.current = setInterval(drop, dropTime);
    }
  }, [state.level, state.gameOver, state.paused, drop]);

  useEffect(() => {
    resetTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [resetTimer]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (state.gameOver) return;

      switch (e.key) {
        case "ArrowLeft":
          setState((prev) => moveLeft(prev));
          break;
        case "ArrowRight":
          setState((prev) => moveRight(prev));
          break;
        case "ArrowDown":
          setState((prev) => moveDown(prev));
          break;
        case "ArrowUp":
          setState((prev) => rotatePiece(prev));
          break;
        case " ":
          setState((prev) => hardDrop(prev));
          break;
        case "p":
          setState((prev) => ({ ...prev, paused: !prev.paused }));
          break;
      }
    },
    [state.gameOver],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const reset = useCallback(() => {
    setState(initialState());
  }, []);

  return { state, reset, setState };
}

type Timer = ReturnType<typeof setInterval>;
