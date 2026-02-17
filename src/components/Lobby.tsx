"use client";

import { useState } from "react";

interface LobbyProps {
  onFindMatch: () => void;
  onCreatePrivateMatch: () => void;
  onJoinPrivateMatch: (code: string) => void;
  error: string | null;
  onClearError: () => void;
}

export function Lobby({
  onFindMatch,
  onCreatePrivateMatch,
  onJoinPrivateMatch,
  error,
  onClearError,
}: LobbyProps) {
  const [showJoinInput, setShowJoinInput] = useState(false);
  const [joinCode, setJoinCode] = useState("");

  const handleJoin = () => {
    if (joinCode.trim().length === 6) {
      onJoinPrivateMatch(joinCode.trim().toUpperCase());
    }
  };

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-md">

      {/* Error message */}
      {error && (
        <div className="bg-red-100 border-4 border-red-400 text-red-700 px-6 py-4 rounded-2xl animate-shake w-full">
          <div className="flex justify-between items-center">
            <span className="font-bold">{error}</span>
            <button
              onClick={onClearError}
              className="text-2xl hover:scale-110 transition-transform"
            >
              ✖️
            </button>
          </div>
        </div>
      )}

      {/* Find Random Match Button */}
      <button
        onClick={onFindMatch}
        className="w-full py-6 px-8 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 text-white rounded-3xl font-black text-2xl transition-all duration-200 transform hover:scale-105 hover:shadow-2xl active:scale-95 border-4"
        style={{
          textShadow: "2px 2px 0px rgba(0,0,0,0.2)",
          boxShadow: "0 10px 30px rgba(52, 211, 153, 0.4)",
        }}
      >
        🎲 Find Random Match
      </button>

      {/* Divider */}
      <div className="flex items-center gap-4 w-full">
        <div className="flex-1 h-1 bg-gradient-to-r from-transparent via-purple-400 to-transparent rounded-full" />
        <span className="text-purple-600 font-bold text-lg">OR</span>
        <div className="flex-1 h-1 bg-gradient-to-r from-transparent via-purple-400 to-transparent rounded-full" />
      </div>

      {/* Private Match Section */}
      <div className="w-full space-y-4">
        <button
          onClick={onCreatePrivateMatch}
          className="w-full py-6 px-8 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-3xl font-black text-2xl transition-all duration-200 transform hover:scale-105 hover:shadow-2xl active:scale-95 border-4"
          style={{
            textShadow: "2px 2px 0px rgba(0,0,0,0.2)",
            boxShadow: "0 10px 30px rgba(168, 85, 247, 0.4)",
          }}
        >
          🔐 Create Private Match
        </button>

        {!showJoinInput ? (
          <button
            onClick={() => setShowJoinInput(true)}
            className="w-full py-6 px-8 bg-gradient-to-r from-orange-400 to-yellow-500 hover:from-orange-500 hover:to-yellow-600 text-white rounded-3xl font-black text-2xl transition-all duration-200 transform hover:scale-105 hover:shadow-2xl active:scale-95 border-4"
            style={{
              textShadow: "2px 2px 0px rgba(0,0,0,0.2)",
              boxShadow: "0 10px 30px rgba(251, 146, 60, 0.4)",
            }}
          >
            🎫 Join with Code
          </button>
        ) : (
          <div className="bg-white rounded-3xl p-6 shadow-xl border-4 border-orange-400 animate-pop-in">
            <label className="block text-gray-700 font-bold text-lg mb-3">
              Enter Game Code:
            </label>
            <div className="w-full flex gap-3">
              <input
                type="text"
                value={joinCode}
                onChange={(e) =>
                  setJoinCode(e.target.value.toUpperCase().slice(0, 6))
                }
                placeholder="ABC123"
                className="w-60 flex-1 px-4 py-3 text-2xl font-mono font-bold text-center border-4 border-purple-300 rounded-2xl focus:border-purple-500 focus:outline-none uppercase tracking-widest"
                maxLength={6}
              />
              <button
                onClick={handleJoin}
                disabled={joinCode.length !== 6}
                className={`px-6 py-3 rounded-2xl font-bold text-xl transition-all ${
                  joinCode.length === 6
                    ? "bg-green-500 hover:bg-green-600 text-white hover:scale-105"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Join!
              </button>
            </div>
            <button
              onClick={() => {
                setShowJoinInput(false);
                setJoinCode("");
              }}
              className="mt-3 text-gray-500 hover:text-gray-700 font-medium"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Fun footer text */}
      <p className="text-purple-600/70 text-center text-sm mt-4">
        Challenge your friends or find a random opponent! 🎮
      </p>
    </div>
  );
}
