#!/usr/bin/env bash
set -euo pipefail

if ! command -v fontmake >/dev/null 2>&1; then
  echo "[build] Erreur : 'fontmake' est absent. Reconstruis l'image Docker hôte avec Python + fonttools + fontmake + fontbakery + ttfautohint + fontra." >&2
  exit 1
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
OUT="$ROOT/font/build"
mkdir -p "$OUT/otf" "$OUT/ttf" "$OUT/woff2"

echo "[build] Compilation UFO -> OTF / TTF via fontmake..."
fontmake -u "$ROOT/font/sources/Monolithy-Regular.ufo" -o otf --output-dir "$OUT/otf"
fontmake -u "$ROOT/font/sources/Monolithy-Regular.ufo" -o ttf --output-dir "$OUT/ttf"

FONT_PY="/opt/fonts/build/bin/python3"
[ -x "$FONT_PY" ] || FONT_PY="python3"

if command -v ttfautohint >/dev/null 2>&1; then
  for f in "$OUT"/ttf/*.ttf; do
    ttfautohint "$f" "${f%.ttf}.hinted.ttf" && mv "${f%.ttf}.hinted.ttf" "$f"
    "$FONT_PY" -c "from fontTools.ttLib import TTFont; font = TTFont('$f'); font['head'].flags |= (1 << 3); font.save('$f')"
  done
fi

for f in "$OUT"/ttf/*.ttf; do
  base="$(basename "${f%.ttf}")"
  "$FONT_PY" -c "from fontTools.ttLib import TTFont; font = TTFont('$f'); font.flavor = 'woff2'; font.save('$OUT/woff2/$base.woff2')"
done

echo "[build] Terminé -> $OUT"
