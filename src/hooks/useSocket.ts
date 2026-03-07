"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { io, Socket } from "socket.io-client";
import {
  GameState,
  MatchFoundData,
  GameUpdateData,
  RematchStartedData,
  PrivateMatchCreatedData,
  JoinErrorData,
} from "@/types/game";

const initialGameState: GameState = {
  status: "lobby",
  gameCode: null,
  symbol: null,
  board: Array(9).fill(null),
  isMyTurn: false,
  winner: null,
  winningLine: null,
  opponentWantsRematch: false,
  rematchRequested: false,
  error: null,
};

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001");
    socketRef.current = socket;

    socket.on("connect", () => {
      setIsConnected(true);
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    socket.on("waiting-for-opponent", () => {
      setGameState((prev) => ({
        ...prev,
        status: "matchmaking",
      }));
    });

    socket.on("matchmaking-cancelled", () => {
      setGameState(initialGameState);
    });

    socket.on("private-match-created", (data: PrivateMatchCreatedData) => {
      setGameState((prev) => ({
        ...prev,
        status: "waiting-code",
        gameCode: data.gameCode,
      }));
    });

    socket.on("match-found", (data: MatchFoundData) => {
      setGameState((prev) => ({
        ...prev,
        status: "playing",
        gameCode: data.gameCode,
        symbol: data.symbol,
        isMyTurn: data.isYourTurn,
        board: Array(9).fill(null),
        winner: null,
        winningLine: null,
        error: null,
      }));
    });

    socket.on("game-update", (data: GameUpdateData) => {
      setGameState((prev) => ({
        ...prev,
        board: data.board,
        isMyTurn: data.isYourTurn,
        winner: data.winner,
        winningLine: data.winningLine,
        status: data.winner ? "game-over" : "playing",
      }));
    });

    socket.on("opponent-wants-rematch", () => {
      setGameState((prev) => ({
        ...prev,
        opponentWantsRematch: true,
      }));
    });

    socket.on("rematch-started", (data: RematchStartedData) => {
      setGameState((prev) => ({
        ...prev,
        status: "playing",
        symbol: data.symbol,
        isMyTurn: data.isYourTurn,
        board: data.board,
        winner: null,
        winningLine: null,
        opponentWantsRematch: false,
        rematchRequested: false,
      }));
    });

    socket.on("join-error", (data: JoinErrorData) => {
      setGameState((prev) => ({
        ...prev,
        error: data.message,
      }));
    });

    socket.on("opponent-left", () => {
      setGameState((prev) => ({
        ...prev,
        status: "game-over",
        error: "Opponent left the game!",
      }));
    });

    socket.on("opponent-disconnected", () => {
      setGameState((prev) => ({
        ...prev,
        status: "game-over",
        error: "Opponent disconnected!",
      }));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const findMatch = useCallback(() => {
    socketRef.current?.emit("find-match");
  }, []);

  const cancelMatchmaking = useCallback(() => {
    socketRef.current?.emit("cancel-matchmaking");
  }, []);

  const createPrivateMatch = useCallback(() => {
    socketRef.current?.emit("create-private-match");
  }, []);

  const joinPrivateMatch = useCallback((code: string) => {
    socketRef.current?.emit("join-private-match", code);
  }, []);

  const makeMove = useCallback((index: number) => {
    if (gameState.gameCode) {
      socketRef.current?.emit("make-move", {
        gameCode: gameState.gameCode,
        index,
      });
    }
  }, [gameState.gameCode]);

  const requestRematch = useCallback(() => {
    if (gameState.gameCode) {
      socketRef.current?.emit("request-rematch", gameState.gameCode);
      setGameState((prev) => ({
        ...prev,
        rematchRequested: true,
      }));
    }
  }, [gameState.gameCode]);

  const leaveGame = useCallback(() => {
    socketRef.current?.emit("leave-game");
    setGameState(initialGameState);
  }, []);

  const clearError = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      error: null,
    }));
  }, []);

  const cancelPrivateMatch = useCallback(() => {
    socketRef.current?.emit("leave-game");
    setGameState(initialGameState);
  }, []);

  return {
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
  };
}
