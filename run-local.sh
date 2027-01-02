#!/usr/bin/env bash
# =============================================================================
# Snakes & Ladders World — run locally (bash)
#
# One command to start the whole game on your own computer:
#   ./run-local.sh
#
# What it does:
#   1. Checks you have Python 3.11+, Node, Yarn and MongoDB (or Docker) installed.
#   2. Starts MongoDB if it isn't already running (mongod, or a Docker
#      container as a fallback).
#   3. Sets up the Python backend (virtual env + dependencies + a .env from a
#      template) and starts it on http://localhost:8001.
#   4. Waits for the backend to answer, then sets up the React frontend
#      (yarn install + .env) and starts it on http://localhost:3000.
#   5. Prints the URL to open. Press Ctrl+C to stop everything cleanly.
#
# Logs are written to the ./logs folder.
# =============================================================================

set -uo pipefail

# --- nice colours -------------------------------------------------------------
if [ -t 1 ]; then
  BOLD=$'\033[1m'; GREEN=$'\033[0;32m'; YELLOW=$'\033[1;33m'; RED=$'\033[0;31m'; CYAN=$'\033[0;36m'; RESET=$'\033[0m'
else
  BOLD=""; GREEN=""; YELLOW=""; RED=""; CYAN=""; RESET=""
fi

info()    { printf "%s%s%s\n" "$CYAN" "▶ $*" "$RESET"; }
success() { printf "%s%s%s\n" "$GREEN" "✔ $*" "$RESET"; }
warn()    { printf "%s%s%s\n" "$YELLOW" "⚠ $*" "$RESET"; }
error()   { printf "%s%s%s\n" "$RED" "✖ $*" "$RESET"; }
title()   { printf "\n%s%s%s\n" "$BOLD" "── $* ──" "$RESET"; }

# --- where we are -------------------------------------------------------------
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" && pwd)"
cd "$SCRIPT_DIR"

BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"
LOG_DIR="$SCRIPT_DIR/logs"
BACKEND_PORT=8001
FRONTEND_PORT=3000
MONGO_PORT=27017
MIN_PYTHON_MINOR=11   # the backend needs Python 3.11 or newer
DB_NAME="snakes_ladders_world"
MONGO_URL="mongodb://localhost:${MONGO_PORT}"
DOCKER_MONGO_NAME="snakes-mongo"

mkdir -p "$LOG_DIR"

# PIDs we started, so we can stop them on exit
BACKEND_PID=""
FRONTEND_PID=""
MONGOD_PID=""
STARTED_DOCKER_MONGO=""

# =============================================================================
# Cleanup: stop everything we started when the script exits (Ctrl+C included)
# =============================================================================
cleanup() {
  echo ""
  title "Stopping"
  if [ -n "$FRONTEND_PID" ] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
    kill "$FRONTEND_PID" 2>/dev/null && info "Stopped the frontend (port $FRONTEND_PORT)."
  fi
  if [ -n "$BACKEND_PID" ] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill "$BACKEND_PID" 2>/dev/null && info "Stopped the backend (port $BACKEND_PORT)."
  fi
  if [ -n "$MONGOD_PID" ] && kill -0 "$MONGOD_PID" 2>/dev/null; then
    kill "$MONGOD_PID" 2>/dev/null && info "Stopped the MongoDB we started."
  fi
  if [ -n "$STARTED_DOCKER_MONGO" ]; then
    if command -v docker >/dev/null 2>&1; then
      docker stop "$DOCKER_MONGO_NAME" >/dev/null 2>&1 && info "Stopped the Docker MongoDB container."
    fi
  fi
  success "All stopped. Bye! 👋"
}
trap cleanup EXIT INT TERM

# =============================================================================
# Helpers
# =============================================================================

# Is a TCP port already answering?
port_in_use() {
  # $1 = port
  (command -v nc >/dev/null 2>&1 && nc -z localhost "$1" >/dev/null 2>&1) && return 0
  (command -v lsof >/dev/null 2>&1 && lsof -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1) && return 0
  # bash fallback
  (exec 3<>"/dev/tcp/localhost/$1") 2>/dev/null && { exec 3>&- 3<&-; return 0; }
  return 1
}

# Wait for an HTTP endpoint to answer (up to N seconds)
wait_for_http() {
  # $1 = url, $2 = seconds
  local url="$1" tries="${2:-60}" i
  for ((i=0; i<tries; i++)); do
    if curl -sf -o /dev/null "$url" 2>/dev/null; then
      return 0
    fi
    sleep 1
  done
  return 1
}

# Is this Python new enough for the backend's packages?
python_ok() {
  # $1 = python command or path
  "$1" -c "import sys; sys.exit(sys.version_info < (3, $MIN_PYTHON_MINOR))" >/dev/null 2>&1
}

# Print the first suitable Python: python3, then named versions, then pyenv's
find_python() {
  local minor candidate
  if python_ok python3; then command -v python3; return 0; fi
  for minor in 15 14 13 12 11; do
    [ "$minor" -ge "$MIN_PYTHON_MINOR" ] || continue
    for candidate in "python3.$minor" "${PYENV_ROOT:-$HOME/.pyenv}"/versions/3."$minor".*/bin/python3; do
      if python_ok "$candidate"; then command -v "$candidate"; return 0; fi
    done
  done
  return 1
}

# =============================================================================
# 1. Check prerequisites
# =============================================================================
title "Checking prerequisites"

MISSING=0

if PYTHON="$(find_python)"; then
  success "Python found: $("$PYTHON" --version 2>&1) ($PYTHON)"
else
  if command -v python3 >/dev/null 2>&1; then
    error "Your Python is too old: $(python3 --version 2>&1). This game needs Python 3.$MIN_PYTHON_MINOR or newer."
  else
    error "Python 3 not found. This game needs Python 3.$MIN_PYTHON_MINOR or newer."
  fi
  echo "    Install it:  https://www.python.org/downloads/   (Mac: brew install python3)"
  MISSING=1
fi

if command -v node >/dev/null 2>&1; then
  success "Node found: $(node --version 2>&1)"
else
  error "Node.js not found."
  echo "    Install it:  https://nodejs.org/   (Mac: brew install node)"
  MISSING=1
fi

if command -v yarn >/dev/null 2>&1; then
  success "Yarn found: $(yarn --version 2>&1)"
else
  error "Yarn not found (this project uses Yarn, not npm)."
  echo "    Install it:  npm install -g yarn   (or: brew install yarn)"
  MISSING=1
fi

# MongoDB: need either a local mongod, a running mongod, or Docker as a fallback
MONGO_METHOD=""
if port_in_use "$MONGO_PORT"; then
  MONGO_METHOD="already-running"
  success "MongoDB is already running on port $MONGO_PORT."
elif command -v mongod >/dev/null 2>&1; then
  MONGO_METHOD="local"
  success "mongod found: $(mongod --version 2>/dev/null | head -1)"
elif command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  MONGO_METHOD="docker"
  success "Docker found (will run MongoDB in a container): $(docker --version 2>/dev/null)"
else
  error "MongoDB not found (and no Docker fallback)."
  echo "    Install MongoDB Community Server:  https://www.mongodb.com/try/download/community"
  echo "    (Mac: brew tap mongodb/brew && brew install mongodb-community)"
  echo "    …or install Docker Desktop:  https://www.docker.com/products/docker-desktop"
  MISSING=1
fi

if [ "$MISSING" -eq 1 ]; then
  echo ""
  error "Please install the missing pieces above, then run this script again."
  exit 1
fi

# =============================================================================
# 2. Start MongoDB if needed
# =============================================================================
if [ "$MONGO_METHOD" = "local" ]; then
  title "Starting MongoDB (local mongod)"
  MONGO_DATA="$SCRIPT_DIR/.mongo-data"
  mkdir -p "$MONGO_DATA"
  mongod --dbpath "$MONGO_DATA" --port "$MONGO_PORT" --bind_ip 127.0.0.1 --fork \
      --logpath "$LOG_DIR/mongod.log" >/dev/null 2>&1
  if port_in_use "$MONGO_PORT"; then
    success "MongoDB is running (data in ./.mongo-data, log in logs/mongod.log)."
  else
    error "MongoDB didn't start. See logs/mongod.log for details."
    exit 1
  fi
elif [ "$MONGO_METHOD" = "docker" ]; then
  title "Starting MongoDB (Docker container)"
  if docker ps -a --format '{{.Names}}' | grep -qx "$DOCKER_MONGO_NAME"; then
    docker start "$DOCKER_MONGO_NAME" >/dev/null 2>&1
  else
    docker run -d --name "$DOCKER_MONGO_NAME" -p "${MONGO_PORT}:27017" mongo:7 >/dev/null 2>&1
  fi
  STARTED_DOCKER_MONGO=1
  info "Waiting for the MongoDB container to be ready…"
  for i in $(seq 1 30); do
    if port_in_use "$MONGO_PORT"; then break; fi
    sleep 1
  done
  if port_in_use "$MONGO_PORT"; then
    success "MongoDB is running in Docker container '$DOCKER_MONGO_NAME'."
  else
    error "The MongoDB container didn't become ready. Try: docker logs $DOCKER_MONGO_NAME"
    exit 1
  fi
fi

# =============================================================================
# 3. Backend
# =============================================================================
title "Setting up the backend (Python)"

# Port already in use?
if port_in_use "$BACKEND_PORT"; then
  warn "Port $BACKEND_PORT is already in use — is the backend already running?"
  echo "    If it's this app, you can just open http://localhost:$FRONTEND_PORT instead."
  echo "    Otherwise free the port (e.g. 'lsof -iTCP:$BACKEND_PORT -sTCP:LISTEN' to see what's using it) and re-run."
  exit 1
fi

VENV_DIR="$BACKEND_DIR/venv"
if [ -d "$VENV_DIR" ] && ! python_ok "$VENV_DIR/bin/python"; then
  warn "backend/venv is broken or uses a Python older than 3.$MIN_PYTHON_MINOR — rebuilding it."
  "$PYTHON" -m venv --clear "$VENV_DIR" || { error "Couldn't rebuild the virtual environment."; exit 1; }
elif [ ! -d "$VENV_DIR" ]; then
  info "Creating a Python virtual environment (backend/venv)…"
  "$PYTHON" -m venv "$VENV_DIR" || { error "Couldn't create the virtual environment."; exit 1; }
fi
# shellcheck disable=SC1091
. "$VENV_DIR/bin/activate"

info "Installing Python dependencies (this can take a minute the first time)…"
pip install --quiet --upgrade pip >/dev/null 2>&1
if ! pip install --quiet -r "$BACKEND_DIR/requirements.txt" >"$LOG_DIR/pip-install.log" 2>&1; then
  error "pip install failed. See logs/pip-install.log for details."
  exit 1
fi
success "Backend dependencies installed."

# Create backend/.env from a template if missing (placeholder values, no real secrets)
if [ ! -f "$BACKEND_DIR/.env" ]; then
  info "Creating backend/.env from the template (safe placeholder values)…"
  cat > "$BACKEND_DIR/.env" <<EOF
# Snakes & Ladders World — local backend settings (created by run-local.sh)
# Variable names only, placeholder values — put your own real values here, never commit them.
MONGO_URL=$MONGO_URL
DB_NAME=$DB_NAME
CORS_ORIGINS=*
# Optional (leave blank unless you use these features):
# YOUTUBE_API_KEY=
EOF
  success "backend/.env created."
else
  success "backend/.env already exists — leaving it as is."
fi

info "Starting the backend on http://localhost:$BACKEND_PORT …"
( cd "$BACKEND_DIR" && uvicorn server:app --host 0.0.0.0 --port "$BACKEND_PORT" ) \
    >"$LOG_DIR/backend.log" 2>&1 &
BACKEND_PID=$!

info "Waiting for the backend to answer…"
if wait_for_http "http://localhost:$BACKEND_PORT/api/coin-league" 60; then
  success "Backend is up!  →  http://localhost:$BACKEND_PORT  (log: logs/backend.log)"
else
  error "The backend didn't start in time. See logs/backend.log for details."
  exit 1
fi

# =============================================================================
# 4. Frontend
# =============================================================================
title "Setting up the frontend (React)"

if port_in_use "$FRONTEND_PORT"; then
  warn "Port $FRONTEND_PORT is already in use — is the frontend already running?"
  echo "    Open http://localhost:$FRONTEND_PORT — or free the port and re-run this script."
  exit 1
fi

# Create frontend/.env if missing
if [ ! -f "$FRONTEND_DIR/.env" ]; then
  info "Creating frontend/.env…"
  cat > "$FRONTEND_DIR/.env" <<EOF
# Where the React app finds the backend (created by run-local.sh)
REACT_APP_BACKEND_URL=http://localhost:$BACKEND_PORT
EOF
  success "frontend/.env created."
else
  success "frontend/.env already exists — leaving it as is."
fi

if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
  info "Installing frontend dependencies with Yarn (first time can take a couple of minutes)…"
  if ! ( cd "$FRONTEND_DIR" && yarn install ) >"$LOG_DIR/yarn-install.log" 2>&1; then
    error "yarn install failed. See logs/yarn-install.log for details."
    exit 1
  fi
  success "Frontend dependencies installed."
else
  success "Frontend dependencies already installed (node_modules exists)."
fi

info "Starting the React dev server on http://localhost:$FRONTEND_PORT …"
( cd "$FRONTEND_DIR" && yarn start ) >"$LOG_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!

info "Waiting for the frontend to come up…"
if wait_for_http "http://localhost:$FRONTEND_PORT" 120; then
  success "Frontend is up!  →  http://localhost:$FRONTEND_PORT"
else
  warn "The frontend is taking a while. Check logs/frontend.log — it may still be compiling."
fi

# =============================================================================
# 5. Ready!
# =============================================================================
echo ""
printf "%s%s\n" "$BOLD" "════════════════════════════════════════════════════════"
printf "  🐍🪜  Snakes & Ladders World is running locally!%s\n" "$RESET"
printf "%s%s\n" "$BOLD" "════════════════════════════════════════════════════════"
printf "  %sOpen the game:%s   http://localhost:%s\n" "$GREEN$BOLD" "$RESET" "$FRONTEND_PORT"
printf "  %sBackend API:%s     http://localhost:%s\n" "$CYAN" "$RESET" "$BACKEND_PORT"
printf "  %sLogs:%s            %s\n" "$CYAN" "$RESET" "$LOG_DIR"
echo ""
printf "  Press %sCtrl+C%s here to stop everything.\n" "$BOLD" "$RESET"
echo ""

# Keep the script alive so Ctrl+C triggers the cleanup trap.
wait
