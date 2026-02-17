"use client";

import { useState } from "react";

interface WaitingForCodeScreenProps {
  gameCode: string;
  onCancel: () => void;
}

export function WaitingForCodeScreen({
  gameCode,
  onCancel,
}: WaitingForCodeScreenProps) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(gameCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md">
      {/* Icon */}
      <div className="text-6xl animate-bounce-slow">🎮</div>

      <div className="text-center">
        <h2 className="text-3xl font-black text-purple-600 mb-2">
          Private Match Created!
        </h2>
        <p className="text-gray-600 text-lg">
          Share this code with your friend:
        </p>
      </div>

      {/* Game Code Display */}
      <div
        className="bg-white rounded-3xl p-6 shadow-xl border-4 border-purple-400 w-full cursor-pointer hover:scale-105 transition-transform"
        onClick={copyCode}
      >
        <div className="text-5xl font-mono font-black text-center tracking-[0.3em] text-purple-600">
          {gameCode}
        </div>
        <p className="text-center text-gray-500 mt-2 text-sm">
          {copied ? "✅ Copied!" : "Click to copy"}
        </p>
      </div>

      {/* Waiting indicator */}
      <div className="flex flex-col items-center gap-3 text-gray-600">
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="w-3 h-3 rounded-full animate-bounce"
              style={{
                animationDelay: `${i * 0.15}s`,
                backgroundColor: ["#ef4444", "#f97316", "#eab308", "#22c55e", "#8b5cf6"][i],
              }}
            />
          ))}
        </div>
        <p className="font-medium">Waiting for opponent to join...</p>
      </div>

      {/* Cancel button */}
      <button
        onClick={onCancel}
        className="mt-4 px-8 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-2xl font-bold text-lg transition-all hover:scale-105 active:scale-95"
      >
        Cancel Match
      </button>
    </div>
  );
}
