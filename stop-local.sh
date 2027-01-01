#!/usr/bin/env bash
# =============================================================================
# Snakes & Ladders World — stop the locally-running game
#
# Stops the backend (port 8001), the frontend (port 3000), and the Docker
# MongoDB container if the run-local script started one.
# =============================================================================

GREEN=$'\033[0;32m'; CYAN=$'\033[0;36m'; YELLOW=$'\033[1;33m'; RESET=$'\033[0m'
info()    { printf "%s▶ %s%s\n" "$CYAN" "$*" "$RESET"; }
success() { printf "%s✔ %s%s\n" "$GREEN" "$*" "$RESET"; }
warn()    { printf "%s⚠ %s%s\n" "$YELLOW" "$*" "$RESET"; }

DOCKER_MONGO_NAME="snakes-mongo"
STOPPED=0

stop_port() {
  local port="$1" name="$2"
  if command -v lsof >/dev/null 2>&1; then
    local pids
    pids=$(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)
    if [ -n "$pids" ]; then
      kill $pids 2>/dev/null && { info "Stopped $name (port $port)."; STOPPED=1; return; }
    fi
  elif command -v fuser >/dev/null 2>&1; then
    if fuser -k "${port}/tcp" >/dev/null 2>&1; then
      info "Stopped $name (port $port)."; STOPPED=1; return
    fi
  fi
  warn "Nothing was listening on port $port ($name)."
}

info "Stopping the locally-running game…"
stop_port 3000 "the React frontend"
stop_port 8001 "the Python backend"

if command -v docker >/dev/null 2>&1 && docker ps --format '{{.Names}}' 2>/dev/null | grep -qx "$DOCKER_MONGO_NAME"; then
  docker stop "$DOCKER_MONGO_NAME" >/dev/null 2>&1 && { info "Stopped the Docker MongoDB container."; STOPPED=1; }
fi

if [ "$STOPPED" -eq 1 ]; then
  success "Done. Run ./run-local.sh (or ./run-local.zsh) to start again."
else
  success "Nothing to stop — the game wasn't running."
fi
