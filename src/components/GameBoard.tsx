"use client";

import { Board, CellValue, PlayerSymbol } from "@/types/game";

interface GameBoardProps {
  board: Board;
  onCellClick: (index: number) => void;
  disabled: boolean;
  winningLine: number[] | null;
  mySymbol: PlayerSymbol | null;
}

export function GameBoard({
  board,
  onCellClick,
  disabled,
  winningLine,
  mySymbol,
}: GameBoardProps) {
  const renderCell = (value: CellValue, index: number) => {
    const isWinningCell = winningLine?.includes(index);
    const isX = value === "X";
    const isO = value === "O";

    return (
      <button
        key={index}
        onClick={() => onCellClick(index)}
        disabled={disabled || value !== null}
        className={`
          cell aspect-square w-full
          flex items-center justify-center
          text-6xl md:text-8xl font-bold
          border-4 border-purple-800
          rounded-2xl
          transition-all duration-200
          ${!value && !disabled ? "hover:bg-yellow-200 hover:scale-105 cursor-pointer" : ""}
          ${disabled && !value ? "cursor-not-allowed opacity-70" : ""}
          ${isWinningCell ? "bg-green-300 animate-pulse" : "bg-white"}
          ${isX ? "text-red-500" : ""}
          ${isO ? "text-blue-500" : ""}
        `}
        style={{
          textShadow: value ? "3px 3px 0px rgba(0,0,0,0.2)" : "none",
        }}
      >
        {value && (
          <span className={`transform ${isWinningCell ? "scale-110" : ""} transition-transform`}>
            {value}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="relative">
      {/* Game Board */}
      <div
        className="grid grid-cols-3 gap-3 p-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl shadow-2xl"
        style={{
          boxShadow: "0 10px 40px rgba(147, 51, 234, 0.5)",
        }}
      >
        {board.map((cell, index) => renderCell(cell, index))}
      </div>

      {/* Your Symbol Indicator */}
      {mySymbol && (
        <div className="absolute left-1/2 transform -translate-x-1/2 mt-4">
          <div className="bg-white px-4 py-2 rounded-full shadow-lg border-4 border-yellow-400">
            <span className="text-gray-700 font-bold">You are </span>
            <span
              className={`font-black text-2xl ${
                mySymbol === "X" ? "text-red-500" : "text-blue-500"
              }`}
            >
              {mySymbol}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
