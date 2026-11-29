#!/usr/bin/env bash
# Start or stop the local Midnight network (run inside WSL/Linux with Docker).
#   scripts/local-network.sh up | down | status | logs
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DOCKER="${DOCKER:-/usr/bin/docker}"
COMPOSE=("$DOCKER" compose -f "$ROOT/infra/compose.yml")

# Refuse to start if another container already holds one of our ports.
check_ports() {
  local busy=0
  for port in 16300 18088 19944; do
    for id in $("$DOCKER" ps -q --filter "publish=$port"); do
      name=$("$DOCKER" inspect -f '{{.Name}}' "$id")
      case "$name" in
        /hourmark-*) ;;
        *) echo "port $port is held by container ${name#/}; stop it first" >&2; busy=1 ;;
      esac
    done
  done
  return "$busy"
}

case "${1:-status}" in
  up)
    check_ports
    "${COMPOSE[@]}" up -d --wait
    "${COMPOSE[@]}" ps
    ;;
  down) "${COMPOSE[@]}" down -v ;;
  logs) "${COMPOSE[@]}" logs --tail 40 ;;
  status) "${COMPOSE[@]}" ps ;;
  *) echo "usage: $0 up|down|status|logs" >&2; exit 2 ;;
esac
