# CrossLine — Multiplayer Tic-Tac-Toe 🎮

CrossLine is a real-time online multiplayer Tic-Tac-Toe game built with **Next.js**, **React**, **Socket.IO**, and **Tailwind CSS**. Play against random opponents or invite a friend with a private game code.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- npm (comes with Node.js)

### Installation

```bash
npm install
```

### Environment Setup

Create a `.env.local` file at the project root:

```bash
# For local development (optional, uses server URL if not set)
# NEXT_PUBLIC_SOCKET_URL=http://localhost:3001

# For production, set to your deployed server URL
NEXT_PUBLIC_SOCKET_URL=https://your-production-url.app
```

If `NEXT_PUBLIC_SOCKET_URL` is not provided, the client will connect to the server running on the same origin.

### Running in Development

```bash
npm run dev
```

Opens the app at [http://localhost:3001](http://localhost:3001).

The development server runs both the Next.js app and Socket.IO server on the same port.

### Running in Production

```bash
npm run build
npm start
```

Set `NODE_ENV=production` for production mode. The server defaults to port `3001` or uses the `PORT` environment variable if set.

---

## Tech Stack

- **Next.js 16.1.6** — React framework (App Router)
- **React 19.2.3** — UI library
- **Socket.IO 4.8.3** — Real-time bidirectional communication (client + server)
- **Tailwind CSS 4** — Utility-first CSS
- **TypeScript 5** — Type safety

---

## Available Scripts

- `npm run dev` — Start development server (Next.js + Socket.IO on port 3001)
- `npm run build` — Build Next.js app for production
- `npm start` — Run production server
- `npm run lint` — Run ESLint on the project

---

## Deployment

### Railway Deployment

The project is designed for easy deployment on [Railway](https://railway.app/):

1. **Connect your GitHub repository** to Railway
2. **Set environment variables:**
   - `NODE_ENV=production`
   - `NEXT_PUBLIC_SOCKET_URL=https://your-railway-app.up.railway.app` (your app's URL)
3. **Set the start command:** `npm start`
4. **Deploy** — Railway will automatically build and run the app

The server uses `PORT` environment variable (Railway sets this automatically) or defaults to `3001`.

---

```
crossline/
├── server.js                         # Custom HTTP + Socket.IO server
├── src/
│   ├── app/
│   │   ├── layout.tsx                # Root layout (fonts, metadata)
│   │   ├── page.tsx                  # Entry point — renders <Game />
│   │   └── globals.css               # Global styles & custom animations
│   ├── components/
│   │   ├── Game.tsx                  # Main game orchestrator (state machine)
│   │   ├── Lobby.tsx                 # Home screen with match options
│   │   ├── MatchmakingScreen.tsx     # "Finding Opponent..." waiting screen
│   │   ├── WaitingForCodeScreen.tsx  # Shows game code for private matches
│   │   ├── GameBoard.tsx             # 3×3 grid board UI
│   │   ├── GameOverModal.tsx         # Win/lose/draw modal with rematch
│   │   └── RainbowTitle.tsx          # Animated colorful title
│   ├── hooks/
│   │   └── useSocket.ts             # Socket.IO hook — all client networking
│   └── types/
│       └── game.ts                   # TypeScript types & interfaces
├── package.json
└── tsconfig.json
```

---

## How Each Part Works

### 1. Server (`server.js`)

A custom Node.js HTTP server that serves both the Next.js app and the Socket.IO WebSocket server on the same port (`3001` by default).

Responsibilities:
- **Game state storage** — Keeps all active games in an in-memory `Map`, keyed by a 6-character alphanumeric game code.
- **Player tracking** — Maps each connected socket ID to its current game via `playerToGame`.
- **Matchmaking queue** — Maintains a `waitingPlayers` array for random matchmaking.
- **Win detection** — Checks all 8 possible winning lines (3 rows, 3 columns, 2 diagonals) after every move.

### 2. Game Orchestrator (`Game.tsx`)

The root client component that acts as a **state machine**. It reads the current `gameState.status` and renders the corresponding screen:

| Status           | Screen Rendered           |
|------------------|---------------------------|
| `lobby`          | `Lobby`                   |
| `matchmaking`    | `MatchmakingScreen`       |
| `waiting-code`   | `WaitingForCodeScreen`    |
| `playing`        | `GameBoard` + turn indicator |
| `game-over`      | `GameBoard` + `GameOverModal` |

It also renders decorative gradient blobs in the background and the animated `RainbowTitle`.

### 3. Lobby (`Lobby.tsx`)

The home screen with three options:
- **Find Random Match** — Joins the matchmaking queue.
- **Create Private Match** — Creates a game and shows a shareable code.
- **Join with Code** — Expands an input field to type a 6-character game code.

Also displays error messages (e.g. "Game not found!").

### 4. Matchmaking Screen (`MatchmakingScreen.tsx`)

A waiting screen shown while the server searches for an opponent. Displays a spinning animation and a cancel button. Once a second player joins the queue, the server pairs them and emits `match-found` to both.

### 5. Waiting for Code Screen (`WaitingForCodeScreen.tsx`)

Shown after creating a private match. Displays the 6-character game code prominently with a click-to-copy feature. Waits until a second player joins using that code.

### 6. Game Board (`GameBoard.tsx`)

The 3×3 interactive grid. Each cell:
- Shows **X** (red) or **O** (blue) when occupied.
- Is clickable only when it's your turn and the cell is empty.
- Highlights in green with a pulse animation when part of the winning line.
- Shows a "You are X/O" indicator below the board.

### 7. Game Over Modal (`GameOverModal.tsx`)

A full-screen overlay that appears when the game ends. It shows:
- Win / Lose / Draw status with distinct colors and emojis.
- **Rematch** button — sends a rematch request. If both players request it, a new round starts with swapped symbols.
- **Find New Game** button — leaves the current game and returns to the lobby.
- Notifications when the opponent wants a rematch or has disconnected.

### 8. Rainbow Title (`RainbowTitle.tsx`)

The animated "CrossLine" header where each letter has a different color and a wave animation with staggered delay.

### 9. Socket Hook (`useSocket.ts`)

A custom React hook that manages all Socket.IO communication. It:
- Connects to the server on mount and disconnects on unmount.
- Listens for all server events and updates `gameState` accordingly.
- Exposes action functions: `findMatch`, `cancelMatchmaking`, `createPrivateMatch`, `joinPrivateMatch`, `makeMove`, `requestRematch`, `leaveGame`, `clearError`, `cancelPrivateMatch`.

### 10. Types (`game.ts`)

TypeScript definitions:
- `PlayerSymbol` — `"X"` or `"O"`
- `Board` — Array of 9 cells
- `GameStatus` — The 5 possible states of the game
- `GameState` — The full client-side game state
- Data interfaces for each Socket.IO event payload

### 11. Styles (`globals.css`)

Global CSS with Tailwind + custom keyframe animations:
- `wave` — Letter bobbing for the title
- `float` — Gentle up-and-down motion
- `pop-in` — Scale-in entrance for modals
- `shake` — Error feedback
- Custom scrollbar styling with a purple-pink gradient

---

## How Multiplayer Works

Multiplayer is powered by **Socket.IO**, which provides real-time, bidirectional, event-based communication between the browser and the server over WebSockets (with automatic fallback to HTTP long-polling).

### Architecture Overview

```
 Player A (Browser)          Server (Node.js)          Player B (Browser)
 ┌──────────────────┐   ┌──────────────────────┐   ┌──────────────────┐
 │  React App       │   │  HTTP + Socket.IO    │   │  React App       │
 │  useSocket hook  │◄─►│  server.js           │◄─►│  useSocket hook  │
 │                  │ WS │                      │ WS │                  │
 └──────────────────┘   │  In-memory state:    │   └──────────────────┘
                        │  - games (Map)       │
                        │  - waitingPlayers [] │
                        │  - playerToGame (Map)│
                        └──────────────────────┘
```

Each player's browser opens a persistent WebSocket connection to the server. The server is the **single source of truth** for all game state — clients send actions, and the server validates them and broadcasts updates.

### Connection Flow

1. **Connect** — When the page loads, `useSocket` creates a Socket.IO client that connects to the server. The server assigns a unique `socket.id` to each player.

2. **Matchmaking (Random):**
   - Player A emits `find-match`. No one else is waiting, so the server adds Player A to `waitingPlayers` and emits `waiting-for-opponent`.
   - Player B emits `find-match`. The server pops Player A from the queue, generates a 6-character game code, creates a game object, randomly assigns X/O, and emits `match-found` to **both** players with their symbol and turn info.

3. **Private Match:**
   - Player A emits `create-private-match`. The server creates a game with only one player and emits `private-match-created` with the code.
   - Player A shares the code. Player B emits `join-private-match` with that code. The server finds the game, adds Player B, assigns symbols, and emits `match-found` to both.

4. **Gameplay:**
   - The active player clicks a cell. The client emits `make-move` with the game code and cell index.
   - The server validates: correct player's turn, cell is empty, game isn't over.
   - The server updates the board, checks for a winner/draw, toggles the turn, and emits `game-update` to **both** players with the new board state, turn info, and result.

5. **Game Over & Rematch:**
   - When a winner or draw is detected, the `game-update` event includes the result. Both clients transition to `game-over`.
   - Either player can emit `request-rematch`. The opponent is notified via `opponent-wants-rematch`. When **both** have requested, the server resets the board, swaps symbols, and emits `rematch-started`.

6. **Disconnection:**
   - If a player disconnects (closes tab, loses connection), the server cleans up: removes them from the waiting queue and any active game, and notifies the opponent via `opponent-disconnected`.
   - If a player voluntarily leaves (`leave-game`), the opponent gets `opponent-left`.

### Socket Events Reference

**Client → Server:**
- `find-match` — Join random matchmaking
- `cancel-matchmaking` — Leave the queue
- `create-private-match` — Create a game with a code
- `join-private-match` (code) — Join an existing private game
- `make-move` ({ gameCode, index }) — Place X or O on a cell
- `request-rematch` (gameCode) — Ask for another round
- `leave-game` — Exit the current game

**Server → Client:**
- `waiting-for-opponent` — You're in the queue
- `matchmaking-cancelled` — You left the queue
- `private-match-created` ({ gameCode }) — Private game ready
- `match-found` ({ gameCode, symbol, isYourTurn }) — Game starting
- `game-update` ({ board, isYourTurn, winner, winningLine, isDraw }) — Board changed
- `opponent-wants-rematch` — Other player wants rematch
- `rematch-started` ({ symbol, isYourTurn, board }) — New round
- `join-error` ({ message }) — Invalid code or full game
- `opponent-left` / `opponent-disconnected` — Other player gone

### Why Socket.IO?

Socket.IO was chosen because:
- **Real-time** — Moves are reflected instantly on both screens via WebSocket push (no polling).
- **Automatic reconnection** — Built-in retry logic handles brief network drops.
- **Event-based API** — Clean `emit`/`on` pattern maps directly to game actions.
- **Fallback** — Degrades gracefully to HTTP long-polling if WebSockets are blocked.

### Server-Side Authority

The server is authoritative — **all game logic runs on the server**:
- Clients cannot forge moves (the server checks whose turn it is).
- Clients cannot play on occupied cells (the server validates the board).
- Win detection happens server-side so results can't be spoofed.

Clients are purely for rendering and sending user actions.

---

## Troubleshooting

### Port Already in Use

If port 3001 is already in use, specify a different port:

```bash
PORT=3002 npm run dev
```

### Socket Connection Issues

1. **Check browser console** for connection errors
2. **Verify `NEXT_PUBLIC_SOCKET_URL`** matches your server URL in `.env.local`
3. **Clear browser cache** and refresh the page
4. **Check firewall** — ensure WebSocket connections are allowed

### Build Errors

If you encounter build errors:

```bash
npm run lint
```

This will show ESLint errors. Fix them before building.

---

## License

MIT
