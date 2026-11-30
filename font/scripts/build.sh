#!/usr/bin/env bash
set -euo pipefail

if ! command -v fontmake >/dev/null 2>&1; then
  echo "[build] Erreur : 'fontmake' est absent." >&2
  exit 1
fi

FONT_PY="/opt/fonts/build/bin/python3"
[ -x "$FONT_PY" ] || FONT_PY="python3"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DS="$ROOT/font/sources/Monolithy.designspace"
OUT="$ROOT/font/build"
mkdir -p "$OUT/variable" "$OUT/ttf" "$OUT/woff2"

echo "[build] 1/3 Compilation Variable Font (wght 400..700)..."
fontmake -m "$DS" -o variable --output-path "$OUT/variable/Monolithy-VF.ttf"

echo "[build] 2/3 Compilation 4 graisses statiques (400 / 500 / 600 / 700)..."
fontmake -m "$DS" -i -o ttf --output-dir "$OUT/ttf"

if command -v ttfautohint >/dev/null 2>&1; then
  for f in "$OUT"/ttf/*.ttf; do
    ttfautohint "$f" "${f%.ttf}.hinted.ttf" && mv "${f%.ttf}.hinted.ttf" "$f"
    "$FONT_PY" -c "from fontTools.ttLib import TTFont; font = TTFont('$f'); font['head'].flags |= (1 << 3); font.save('$f')"
  done
fi

echo "[build] 3/3 Compression WOFF2 (Variable + Statiques)..."
"$FONT_PY" -c "from fontTools.ttLib import TTFont; font = TTFont('$OUT/variable/Monolithy-VF.ttf'); font.flavor = 'woff2'; font.save('$OUT/woff2/Monolithy-VF.woff2')"
for f in "$OUT"/ttf/*.ttf; do
  base="$(basename "${f%.ttf}")"
  "$FONT_PY" -c "from fontTools.ttLib import TTFont; font = TTFont('$f'); font.flavor = 'woff2'; font.save('$OUT/woff2/$base.woff2')"
done

echo "[build] Terminé -> $OUT"
