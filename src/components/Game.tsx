"use client";

import { useSocket } from "@/hooks/useSocket";
import { RainbowTitle } from "./RainbowTitle";
import { Lobby } from "./Lobby";
import { MatchmakingScreen } from "./MatchmakingScreen";
import { WaitingForCodeScreen } from "./WaitingForCodeScreen";
import { GameBoard } from "./GameBoard";
import { WaitingPopup } from "./WaitingPopup";
import { GameOverModal } from "./GameOverModal";

export function Game() {
  const {
    gameState,
    isConnected,
    findMatch,
    cancelMatchmaking,
    createPrivateMatch,
    joinPrivateMatch,
    makeMove,
    requestRematch,
    leaveGame,
    clearError,
    cancelPrivateMatch,
  } = useSocket();

  const renderContent = () => {
    switch (gameState.status) {
      case "lobby":
        return (
          <Lobby
            onFindMatch={findMatch}
            onCreatePrivateMatch={createPrivateMatch}
            onJoinPrivateMatch={joinPrivateMatch}
            error={gameState.error}
            onClearError={clearError}
          />
        );

      case "matchmaking":
        return <MatchmakingScreen onCancel={cancelMatchmaking} />;

      case "waiting-code":
        return (
          <WaitingForCodeScreen
            gameCode={gameState.gameCode || ""}
            onCancel={cancelPrivateMatch}
          />
        );

      case "playing":
      case "game-over":
        return (
          <div className="flex flex-col items-center gap-8">
            {/* Turn indicator */}
            <div
              className={`px-6 py-3 rounded-full font-bold text-xl transition-all ${
                gameState.isMyTurn
                  ? "bg-green-500 text-white animate-pulse scale-110"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              {gameState.isMyTurn ? "Your Turn!" : 
                <div className="flex items-center gap-3">
                  Opponent&apos;s Turn
                  {/* Animated dots */}
                  <div className="flex gap-2">
                    <div className="w-4 h-4 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-4 h-4 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-4 h-4 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    <div className="w-4 h-4 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: "450ms" }} />
                    <div className="w-4 h-4 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: "600ms" }} />
                  </div>
                </div>
              }
            </div>

            {/* Game Board */}
            <GameBoard
              board={gameState.board}
              onCellClick={makeMove}
              disabled={!gameState.isMyTurn || gameState.status === "game-over"}
              winningLine={gameState.winningLine}
              mySymbol={gameState.symbol}
            />

            {/* Game Over Modal */}
            {gameState.status === "game-over" && (
              <GameOverModal
                winner={gameState.winner}
                mySymbol={gameState.symbol}
                onRematch={requestRematch}
                onFindNewGame={leaveGame}
                rematchRequested={gameState.rematchRequested}
                opponentWantsRematch={gameState.opponentWantsRematch}
                error={gameState.error}
              />
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-200 via-pink-200 to-purple-300 flex flex-col items-center justify-center p-4">
      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-yellow-300/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-purple-400/30 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/4 w-48 h-48 bg-pink-300/30 rounded-full blur-3xl" />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Title */}
        <RainbowTitle />
        
        {/* Subtitle */}
        <p className="text-purple-600/80 font-bold text-lg mb-8">
          Multiplayer Tic-Tac-Toe 🎮
        </p>

        {/* Main game content */}
        {renderContent()}
      </div>
    </div>
  );
}
