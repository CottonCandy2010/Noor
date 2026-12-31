#!/usr/bin/env bash
# Noor — one-command start script for macOS (and Linux).
# Installs dependencies (first run), seeds an empty database, and starts the app.
# Then open http://localhost:5173 in your browser.

set -e
cd "$(dirname "$0")"

echo ""
echo "🌙 Noor — starting..."
echo "=============================="

# --- Check prerequisites -------------------------------------------------
if ! command -v node >/dev/null 2>&1; then
  echo "❌ Node.js is not installed."
  echo "   Install it first:  https://nodejs.org  (use the LTS version)"
  echo "   Then run:  brew install node   (if you have Homebrew)"
  exit 1
fi
NODE_MAJOR=$(node -v | sed 's/v\([0-9]*\).*/\1/')
echo "✓ Node.js $(node -v)"
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "   ⚠️  Node 18+ is recommended. You may hit issues on older versions."
fi

# --- Backend --------------------------------------------------------------
echo ""
echo "[1/3] Setting up the backend..."
cd server
if [ ! -d node_modules ]; then
  echo "     Installing server dependencies (first run only)…"
  npm install
fi
if [ ! -f .env ]; then
  cp .env.example .env
  echo "     Created server/.env from the example."
fi

# Seed only when the surahs table is empty; startup checks again safely.
npm run seed

echo ""
echo "[2/3] Starting the backend on http://localhost:4000 …"
npm run dev > /tmp/noor-server.log 2>&1 &
SERVER_PID=$!
echo "     Backend PID $SERVER_PID (log: /tmp/noor-server.log)"

# Give the server a moment to boot.
sleep 2

# --- Frontend --------------------------------------------------------------
echo ""
echo "[3/3] Starting the frontend…"
cd ../client
if [ ! -d node_modules ]; then
  echo "     Installing client dependencies (first run only)…"
  npm install
fi

echo ""
echo "======================================"
echo "✅ Noor is ready! Open this in your browser:"
echo ""
echo "        →  http://localhost:5173"
echo ""
echo "   Admin creation requires ADMIN_PASSWORD in server/.env."
echo "======================================"
echo "   Press Ctrl+C to stop the app."
echo ""
npx vite --port 5173 --host > /tmp/noor-client.log 2>&1 &
CLIENT_PID=$!

# Keep both running until interrupted.
trap "kill $SERVER_PID $CLIENT_PID 2>/dev/null" EXIT
wait
