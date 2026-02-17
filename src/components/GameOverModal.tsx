"use client";

import { PlayerSymbol } from "@/types/game";

interface GameOverModalProps {
  winner: PlayerSymbol | "draw" | null;
  mySymbol: PlayerSymbol | null;
  onRematch: () => void;
  onFindNewGame: () => void;
  rematchRequested: boolean;
  opponentWantsRematch: boolean;
  error?: string | null;
}

export function GameOverModal({
  winner,
  mySymbol,
  onRematch,
  onFindNewGame,
  rematchRequested,
  opponentWantsRematch,
  error,
}: GameOverModalProps) {
  const isWinner = winner === mySymbol;
  const isDraw = winner === "draw";
  const isLoser = winner && winner !== "draw" && winner !== mySymbol;

  const getTitle = () => {
    if (error) return "Game Over! 😢";
    if (isDraw) return "It's a Draw! 🤝";
    if (isWinner) return "You Won! 🎉";
    return "You Lost! 😅";
  };

  const getEmoji = () => {
    if (error) return "💔";
    if (isDraw) return "🤝";
    if (isWinner) return "🏆";
    return "😢";
  };

  const getBgGradient = () => {
    if (error) return "from-gray-400 to-gray-600";
    if (isDraw) return "from-yellow-400 to-orange-500";
    if (isWinner) return "from-green-400 to-emerald-600";
    return "from-red-400 to-pink-600";
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div
        className={`bg-gradient-to-br ${getBgGradient()} p-8 rounded-3xl shadow-2xl max-w-md w-full transform animate-pop-in`}
        style={{
          boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
        }}
      >
        {/* Big Emoji */}
        <div className="text-8xl text-center mb-4 animate-bounce">
          {getEmoji()}
        </div>

        {/* Title */}
        <h2 className="text-4xl font-black text-white text-center mb-2 drop-shadow-lg">
          {getTitle()}
        </h2>

        {/* Error message */}
        {error && (
          <p className="text-white/90 text-center text-lg mb-6">{error}</p>
        )}

        {/* Rematch notification */}
        {opponentWantsRematch && !rematchRequested && (
          <div className="bg-white/20 rounded-2xl p-3 mb-4 animate-pulse">
            <p className="text-white text-center font-bold">
              🔔 Opponent wants a rematch!
            </p>
          </div>
        )}

        {rematchRequested && !opponentWantsRematch && (
          <div className="bg-white/20 rounded-2xl p-3 mb-4">
            <p className="text-white text-center font-bold">
              ⏳ Waiting for opponent to accept rematch...
            </p>
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-col gap-3 mt-6">
          {!error && (
            <button
              onClick={onRematch}
              disabled={rematchRequested}
              className={`
                w-full py-4 px-6 rounded-2xl font-black text-xl
                transition-all duration-200 transform
                ${
                  rematchRequested
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-white text-purple-600 hover:scale-105 hover:shadow-lg active:scale-95"
                }
              `}
              style={{
                textShadow: rematchRequested ? "none" : "1px 1px 0px rgba(0,0,0,0.1)",
              }}
            >
              {rematchRequested ? "Rematch Requested! ⏳" : "Rematch! 🔄"}
            </button>
          )}

          <button
            onClick={onFindNewGame}
            className="w-full py-4 px-6 bg-yellow-400 hover:bg-yellow-300 text-gray-800 rounded-2xl font-black text-xl transition-all duration-200 transform hover:scale-105 hover:shadow-lg active:scale-95"
            style={{
              textShadow: "1px 1px 0px rgba(0,0,0,0.1)",
            }}
          >
            Find New Game 🎮
          </button>
        </div>
      </div>
    </div>
  );
}
