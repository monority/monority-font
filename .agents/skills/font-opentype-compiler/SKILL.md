---
name: font-opentype-compiler
description: Compile parametric or SVG-sourced glyphs into .ttf and .woff2 binaries using Node ESM, opentype.js, and wawoff2, and verify cmap/SFNT round-trip integrity.
---

# Font OpenType Compiler Skill

Use this skill to compile glyph definitions into production `.ttf` and `.woff2` webfonts in Node.js without requiring Python/`fonttools`/`ttf2woff2` native builds.

## Workflow

1. **Validate `cmap` uniqueness**: Ensure no two glyphs share a non-zero Unicode codepoint.
2. **Compile SFNT binary**: Construct `new opentype.Font({ familyName, styleName, unitsPerEm, ascender, descender, glyphs })` and call `font.toArrayBuffer()`.
3. **Compress to WOFF2**: Use pure-WASM `wawoff2.compress(ttfBuffer)` (avoids `ERR_PNPM_IGNORED_BUILDS` on `ttf2woff2`).
4. **Round-trip verification**: Re-parse the `.ttf` buffer with `opentype.parse(arrayBuffer)` and assert expected `numGlyphs`, `unitsPerEm`, `ascender`, `descender`, and required Unicode coverage (`A-Z`, `a-z`, `0-9`, French accents, UI symbols).

## Known Limits

- `opentype.js@2.0.0` does not serialize `kern` or `GPOS` kerning tables into the exported binary; rely on calibrated optical sidebearings (`advanceWidth` and `leftSideBearing`) until `fonttools` is available.
