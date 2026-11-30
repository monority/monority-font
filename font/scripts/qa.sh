#!/usr/bin/env bash
set -euo pipefail

if ! command -v fontbakery >/dev/null 2>&1; then
  echo "[qa] Erreur : 'fontbakery' est absent. Reconstruis l'image Docker hôte avec Python + fontbakery." >&2
  exit 1
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
fontbakery check-universal "$ROOT"/font/build/ttf/*.ttf
