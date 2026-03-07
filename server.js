const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.NODE_ENV === "production" ? "0.0.0.0" : "localhost";
const port = process.env.PORT || 3001;

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

// Game state storage
const games = new Map();
const waitingPlayers = [];
const playerToGame = new Map();

function generateGameCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function createGame(player1, player2, gameCode) {
  return {
    code: gameCode,
    players: [player1, player2],
    board: Array(9).fill(null),
    currentTurn: 0, // Index of player whose turn it is
    winner: null,
    isDraw: false,
    rematchRequests: new Set(),
  };
}

function checkWinner(board) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }

  if (board.every((cell) => cell !== null)) {
    return { winner: "draw", line: null };
  }

  return null;
}

app.prepare().then(() => {
  const httpServer = createServer(handler);
  
  // Configure allowed origins for CORS
  const allowedOrigins = process.env.NODE_ENV === "production" 
    ? [
        "https://crossline-production.up.railway.app",
        "https://cross-line.vercel.app",
        process.env.FRONTEND_URL || ""
      ].filter(Boolean)
    : "*";

  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  io.on("connection", (socket) => {
    console.log(`Player connected: ${socket.id}`);

    // Find random match
    socket.on("find-match", () => {
      if (waitingPlayers.length > 0) {
        const opponent = waitingPlayers.shift();
        const gameCode = generateGameCode();
        const game = createGame(opponent, socket.id, gameCode);
        games.set(gameCode, game);
        playerToGame.set(opponent, gameCode);
        playerToGame.set(socket.id, gameCode);

        // Randomly assign X and O
        const xPlayer = Math.random() < 0.5 ? 0 : 1;
        
        io.to(opponent).emit("match-found", {
          gameCode,
          symbol: xPlayer === 0 ? "X" : "O",
          isYourTurn: xPlayer === 0,
          opponentId: socket.id,
        });
        
        socket.emit("match-found", {
          gameCode,
          symbol: xPlayer === 1 ? "X" : "O",
          isYourTurn: xPlayer === 1,
          opponentId: opponent,
        });
      } else {
        waitingPlayers.push(socket.id);
        socket.emit("waiting-for-opponent");
      }
    });

    // Cancel matchmaking
    socket.on("cancel-matchmaking", () => {
      const index = waitingPlayers.indexOf(socket.id);
      if (index > -1) {
        waitingPlayers.splice(index, 1);
        socket.emit("matchmaking-cancelled");
      }
    });

    // Create private match
    socket.on("create-private-match", () => {
      const gameCode = generateGameCode();
      const game = {
        code: gameCode,
        players: [socket.id],
        board: Array(9).fill(null),
        currentTurn: 0,
        winner: null,
        isDraw: false,
        rematchRequests: new Set(),
        isPrivate: true,
        waitingForOpponent: true,
      };
      games.set(gameCode, game);
      playerToGame.set(socket.id, gameCode);
      socket.emit("private-match-created", { gameCode });
    });

    // Join private match
    socket.on("join-private-match", (gameCode) => {
      const game = games.get(gameCode.toUpperCase());
      
      if (!game) {
        socket.emit("join-error", { message: "Game not found!" });
        return;
      }

      if (!game.waitingForOpponent) {
        socket.emit("join-error", { message: "Game is already full!" });
        return;
      }

      game.players.push(socket.id);
      game.waitingForOpponent = false;
      playerToGame.set(socket.id, gameCode.toUpperCase());

      // Randomly assign X and O
      const xPlayer = Math.random() < 0.5 ? 0 : 1;
      
      io.to(game.players[0]).emit("match-found", {
        gameCode: game.code,
        symbol: xPlayer === 0 ? "X" : "O",
        isYourTurn: xPlayer === 0,
        opponentId: socket.id,
      });
      
      socket.emit("match-found", {
        gameCode: game.code,
        symbol: xPlayer === 1 ? "X" : "O",
        isYourTurn: xPlayer === 1,
        opponentId: game.players[0],
      });
    });

    // Make a move
    socket.on("make-move", ({ gameCode, index }) => {
      const game = games.get(gameCode);
      if (!game) return;

      const playerIndex = game.players.indexOf(socket.id);
      if (playerIndex === -1) return;
      if (playerIndex !== game.currentTurn) return;
      if (game.board[index] !== null) return;
      if (game.winner) return;

      // Determine player's symbol based on who goes first
      const symbol = playerIndex === game.currentTurn % 2 === 0 ? "X" : "O";
      game.board[index] = playerIndex === 0 ? "X" : "O";
      
      // Actually, let's track symbols properly
      if (!game.symbols) {
        game.symbols = {};
      }
      
      const result = checkWinner(game.board);

      if (result) {
        if (result.winner === "draw") {
          game.isDraw = true;
          game.winner = "draw";
        } else {
          game.winner = result.winner;
          game.winningLine = result.line;
        }
      }

      game.currentTurn = 1 - game.currentTurn;

      // Broadcast updated game state to both players
      game.players.forEach((playerId, idx) => {
        io.to(playerId).emit("game-update", {
          board: game.board,
          isYourTurn: idx === game.currentTurn && !game.winner,
          winner: game.winner,
          winningLine: game.winningLine,
          isDraw: game.isDraw,
        });
      });
    });

    // Request rematch
    socket.on("request-rematch", (gameCode) => {
      const game = games.get(gameCode);
      if (!game) return;

      game.rematchRequests.add(socket.id);

      if (game.rematchRequests.size === 2) {
        // Both players want rematch - reset game
        game.board = Array(9).fill(null);
        game.winner = null;
        game.winningLine = null;
        game.isDraw = false;
        game.rematchRequests.clear();
        
        // Swap who goes first
        game.currentTurn = 1 - game.currentTurn;

        // Swap symbols
        const xPlayer = game.currentTurn;
        
        game.players.forEach((playerId, idx) => {
          io.to(playerId).emit("rematch-started", {
            symbol: idx === xPlayer ? "X" : "O",
            isYourTurn: idx === game.currentTurn,
            board: game.board,
          });
        });
      } else {
        // Notify opponent about rematch request
        const opponentId = game.players.find((id) => id !== socket.id);
        if (opponentId) {
          io.to(opponentId).emit("opponent-wants-rematch");
        }
      }
    });

    // Leave game / find new match
    socket.on("leave-game", () => {
      const gameCode = playerToGame.get(socket.id);
      if (gameCode) {
        const game = games.get(gameCode);
        if (game) {
          const opponentId = game.players.find((id) => id !== socket.id);
          if (opponentId) {
            io.to(opponentId).emit("opponent-left");
            playerToGame.delete(opponentId);
          }
          games.delete(gameCode);
        }
        playerToGame.delete(socket.id);
      }
    });

    // Handle disconnect
    socket.on("disconnect", () => {
      console.log(`Player disconnected: ${socket.id}`);
      
      // Remove from waiting list
      const waitingIndex = waitingPlayers.indexOf(socket.id);
      if (waitingIndex > -1) {
        waitingPlayers.splice(waitingIndex, 1);
      }

      // Handle game cleanup
      const gameCode = playerToGame.get(socket.id);
      if (gameCode) {
        const game = games.get(gameCode);
        if (game) {
          const opponentId = game.players.find((id) => id !== socket.id);
          if (opponentId) {
            io.to(opponentId).emit("opponent-disconnected");
            playerToGame.delete(opponentId);
          }
          games.delete(gameCode);
        }
        playerToGame.delete(socket.id);
      }
    });
  });

  httpServer
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, hostname, () => {
      const displayUrl = process.env.NODE_ENV === "production" 
        ? `https://crossline-production.up.railway.app`
        : `http://${hostname}:${port}`;
      console.log(`> CrossLine ready on ${displayUrl}`);
    });
});
