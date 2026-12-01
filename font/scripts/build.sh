#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FONT_PY="/opt/fonts/build/bin/python3"

echo "[build] Compilation Monolithy (SIL OFL 1.1 · wght 100..900 · VF + 5 statiques)..."
"$FONT_PY" "$ROOT_DIR/scripts/build_monolithy_ofl.py"
echo "[build] Terminé -> $ROOT_DIR/build"
