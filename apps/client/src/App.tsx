import type { GameState } from "@p2p-tetris/shared";
import { Pause, Play, RotateCcw, Trophy, Users } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { Board } from "./components/Board";
import { Stats } from "./components/Stats";
import { useTetris } from "./hooks/useTetris";
import { getGameRoom } from "./lib/gun";

const playerId = Math.random().toString(36).substring(7);

function App() {
  const { state, setState, reset } = useTetris();
  const [roomId, setRoomId] = useState<string | null>(null);
  const [opponents, setOpponents] = useState<
    Record<string, { state: GameState; lastUpdate: number; name: string }>
  >({});
  const [name, setName] = useState(`Player ${playerId.substring(0, 4)}`);
  const [isJoined, setIsJoined] = useState(false);

  // Get Room ID from URL if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const r = params.get("room");
    if (r) setRoomId(r);
  }, []);

  // Sync state to Gun.js
  useEffect(() => {
    if (!roomId || !isJoined) return;

    const room = getGameRoom(roomId);
    room
      .get("players")
      .get(playerId)
      .put({
        name,
        state: JSON.stringify(state),
        lastUpdate: Date.now(),
      });
  }, [state, roomId, name, isJoined]);

  // Listen for other players
  useEffect(() => {
    if (!roomId || !isJoined) return;

    const room = getGameRoom(roomId);
    room
      .get("players")
      .map()
      .on((data: any, id: string) => {
        if (id === playerId) return;
        if (!data) {
          setOpponents((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
          return;
        }

        try {
          const opponentState = JSON.parse(data.state);
          setOpponents((prev) => ({
            ...prev,
            [id]: {
              state: opponentState,
              lastUpdate: data.lastUpdate,
              name: data.name,
            },
          }));
        } catch (e) {
          console.error("Failed to parse opponent state", e);
        }
      });

    // Cleanup stale players
    const interval = setInterval(() => {
      const now = Date.now();
      setOpponents((prev) => {
        const next = { ...prev };
        let changed = false;
        for (const [id, data] of Object.entries(next)) {
          if (now - data.lastUpdate > 10000) {
            // 10 seconds timeout
            delete next[id];
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 5000);

    return () => {
      room.get("players").off();
      clearInterval(interval);
    };
  }, [roomId, isJoined]);

  const joinRoom = (id: string) => {
    setRoomId(id);
    window.history.pushState({}, "", `?room=${id}`);
    setIsJoined(true);
  };

  const createRoom = () => {
    const newRoomId = Math.random().toString(36).substring(7);
    joinRoom(newRoomId);
  };

  if (!isJoined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 p-4">
        <div className="max-w-md w-full bg-gray-900 rounded-2xl p-8 border border-gray-800 shadow-2xl">
          <div className="flex items-center justify-center mb-8">
            <div className="bg-blue-600 p-3 rounded-xl shadow-lg shadow-blue-500/20">
              <Trophy className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold ml-4 tracking-tight">
              P2P Tetris
            </h1>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Your Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={createRoom}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-all active:scale-95"
              >
                <Play size={20} /> Create Room
              </button>
              <button
                onClick={() => {
                  const r = prompt("Enter Room ID:");
                  if (r) joinRoom(r);
                }}
                className="flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-xl border border-gray-700 transition-all active:scale-95"
              >
                <Users size={20} /> Join Room
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 p-4 md:p-8 flex flex-col items-center">
      <header className="w-full max-w-6xl flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold">P2P Tetris</h1>
            <p className="text-xs text-gray-500">
              Room: <span className="text-blue-400 font-mono">{roomId}</span>
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() =>
              setState((prev) => ({ ...prev, paused: !prev.paused }))
            }
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg border border-gray-700 transition-all"
          >
            {state.paused ? <Play size={20} /> : <Pause size={20} />}
          </button>
          <button
            onClick={reset}
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg border border-gray-700 transition-all"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </header>

      <main className="flex flex-col lg:flex-row gap-12 items-start justify-center w-full max-w-6xl">
        {/* Opponents Side */}
        <div className="flex flex-wrap gap-8 justify-center lg:justify-end flex-1 order-2 lg:order-1">
          {Object.entries(opponents).length === 0 ? (
            <div className="text-gray-600 text-center py-20 border-2 border-dashed border-gray-800 rounded-3xl px-12">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>Waiting for opponents...</p>
              <p className="text-xs mt-2">
                Share the room ID to play together!
              </p>
            </div>
          ) : (
            Object.entries(opponents).map(([id, opponent]) => (
              <div key={id} className="relative group">
                <div className="absolute -top-6 left-0 right-0 text-center">
                  <span className="text-xs font-bold text-gray-500 group-hover:text-blue-400 transition-colors">
                    {opponent.name}
                  </span>
                </div>
                <div className="w-40">
                  <Board state={opponent.state} isOpponent />
                </div>
                <div className="mt-2 text-center">
                  <p className="text-xs text-blue-400 font-mono">
                    Score: {opponent.state.score}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* My Game Side */}
        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start order-1 lg:order-2">
          <div className="relative">
            <Board state={state} />
            {state.gameOver && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg border-2 border-red-500/50">
                <h2 className="text-4xl font-black text-red-500 mb-2 tracking-tighter italic">
                  GAME OVER
                </h2>
                <p className="text-gray-400 mb-6">Final Score: {state.score}</p>
                <button
                  onClick={reset}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-red-600/20 transition-all active:scale-95"
                >
                  Try Again
                </button>
              </div>
            )}
            {state.paused && !state.gameOver && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center rounded-lg">
                <h2 className="text-3xl font-bold text-white tracking-widest">
                  PAUSED
                </h2>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-6">
            <Stats state={state} />

            <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-800">
              <h3 className="text-xs font-bold text-gray-500 uppercase mb-3">
                Controls
              </h3>
              <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-400 font-medium">
                <div className="bg-black/20 p-2 rounded">← → Move</div>
                <div className="bg-black/20 p-2 rounded">↑ Rotate</div>
                <div className="bg-black/20 p-2 rounded">↓ Soft Drop</div>
                <div className="bg-black/20 p-2 rounded">Space Hard Drop</div>
                <div className="bg-black/20 p-2 rounded col-span-2 text-center">
                  P Pause
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
