#!/usr/bin/env bash
# Install the Compact toolchain pinned for Midnight Preprod (ledger 9).
# Run inside WSL/Linux. Uses the GitHub CLI when available so the GitHub API
# rate limit does not block the install; falls back to `compact update`.
set -euo pipefail

COMPACT_VERSION="${COMPACT_VERSION:-0.36.1}"
TARGET="x86_64-unknown-linux-musl"
COMPACT_HOME="${COMPACT_HOME:-$HOME/.compact}"
DEST="$COMPACT_HOME/versions/$COMPACT_VERSION/$TARGET"
ZIP_NAME="compactc_v${COMPACT_VERSION}_${TARGET}.zip"
ZIP_PATH="${ZIP_PATH:-}"

if [ -x "$DEST/compactc" ]; then
  echo "compactc $COMPACT_VERSION already installed at $DEST"
else
  mkdir -p "$DEST"
  if [ -z "$ZIP_PATH" ]; then
    ZIP_PATH="$(mktemp -d)/$ZIP_NAME"
    if command -v gh >/dev/null 2>&1; then
      gh release download "compactc-v$COMPACT_VERSION" -R midnightntwrk/compact \
        -p "$ZIP_NAME" -O "$ZIP_PATH"
    else
      compact update "$COMPACT_VERSION"
      exit 0
    fi
  fi
  command -v unzip >/dev/null 2>&1 || apt-get install -y unzip >/dev/null
  unzip -o -q "$ZIP_PATH" -d "$DEST"
  chmod +x "$DEST"/*
fi

mkdir -p "$COMPACT_HOME/bin"
for tool in compactc fixup-compact format-compact; do
  if [ -e "$DEST/$tool" ]; then
    ln -sf "$DEST/$tool" "$COMPACT_HOME/bin/$tool"
  fi
done

echo "compactc on PATH: $("$COMPACT_HOME/bin/compactc" --version)"
