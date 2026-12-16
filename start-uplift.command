#!/bin/zsh
# Double-click to start Uplift locally: API on :8000, site on :3000.
# Close this Terminal window (or press Ctrl+C) to stop both.

cd "$(dirname "$0")"
ROOT="$(pwd)"

# Load the same Python/Node setup as your normal terminal (Homebrew, conda, nvm)
[ -f "$HOME/.zprofile" ] && source "$HOME/.zprofile" >/dev/null 2>&1
[ -f "$HOME/.zshrc" ] && source "$HOME/.zshrc" >/dev/null 2>&1
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh" >/dev/null 2>&1

echo "== Uplift =="
echo "Python: $(command -v python3) $(python3 --version 2>&1)"
echo "Node:   $(command -v node) $(node --version 2>&1)"

if ! command -v node >/dev/null; then echo "Node.js not found. Install it (e.g. brew install node) and run again."; read; exit 1; fi

# --- Backend ---
cd "$ROOT/backend"
if [ ! -d .venv ]; then
  echo "Setting up Python environment (first run only)..."
  python3 -m venv .venv || { echo "Could not create a Python virtual environment."; read; exit 1; }
  ./.venv/bin/pip install -q --upgrade pip
  ./.venv/bin/pip install -q -r requirements-dev.txt || { echo "pip install failed."; read; exit 1; }
fi
echo "Starting API on http://localhost:8000 ..."
./.venv/bin/uvicorn app.main:app --port 8000 &
API_PID=$!
trap 'echo "Stopping..."; kill $API_PID 2>/dev/null; exit 0' INT TERM EXIT

for i in {1..30}; do curl -s localhost:8000/api/health >/dev/null && break; sleep 1; done

# --- Frontend ---
cd "$ROOT/frontend"
[ -f .env.local ] || cp .env.example .env.local
if [ ! -d node_modules ]; then
  echo "Installing site dependencies (first run only, takes a minute)..."
  npm install --no-audit --no-fund || { echo "npm install failed."; read; exit 1; }
fi

( for i in {1..90}; do curl -s -o /dev/null localhost:3000 && break; sleep 1; done; open "http://localhost:3000/areas/andheri-west" ) &

echo "Starting site on http://localhost:3000 ..."
NEXT_TELEMETRY_DISABLED=1 npm run dev
