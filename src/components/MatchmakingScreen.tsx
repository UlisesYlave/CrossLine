"use client";

interface MatchmakingScreenProps {
  onCancel: () => void;
}

export function MatchmakingScreen({ onCancel }: MatchmakingScreenProps) {
  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-md">
      {/* Spinning game pieces */}
      <div className="relative w-32 h-32">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-6xl animate-spin-slow">🎯</span>
        </div>
        <div className="absolute inset-0 animate-ping opacity-20">
          <div className="w-full h-full rounded-full bg-purple-500" />
        </div>
      </div>

      <div className="text-center">
        <h2 className="text-3xl font-black text-purple-600 mb-2">
          Finding Opponent...
        </h2>
        <p className="text-gray-600 text-lg">
          Searching for a worthy challenger! 🔍
        </p>
      </div>

      {/* Animated dots */}
      <div className="flex gap-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="w-4 h-4 rounded-full animate-bounce"
            style={{
              animationDelay: `${i * 0.15}s`,
              backgroundColor: ["#ef4444", "#f97316", "#eab308", "#22c55e", "#8b5cf6"][i],
            }}
          />
        ))}
      </div>

      {/* Cancel button */}
      <button
        onClick={onCancel}
        className="mt-4 px-8 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-2xl font-bold text-lg transition-all hover:scale-105 active:scale-95"
      >
        Cancel
      </button>
    </div>
  );
}
