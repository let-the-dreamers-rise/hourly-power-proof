#!/usr/bin/env bash
# Compile the Hourmark contract. Run inside WSL/Linux.
#   scripts/compile.sh            full compile with proving keys
#   scripts/compile.sh --skip-zk  fast type check only
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export PATH="$HOME/.compact/bin:$HOME/.local/bin:$PATH"
OUT="${OUT:-$ROOT/contract/src/managed/hourmark}"
cd "$ROOT/contract"
compact compile "$@" src/hourmark.compact "$OUT"
echo "compiled to $OUT"
