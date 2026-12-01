# Changelog

All notable changes to **Monolithy** are documented in this file.

## [1.0.0-beta.3] — 2026-12-01
### Changed
- **Optical Size Harmonization**: dropped oversized `I.ss05` (`463u` → `260u`) and cramped `one.ss09` (`sb 17/17` → `42/109`), keeping straight `I`, hooked `l`, and slashed `zero.ss09` for zero `Il1 O0` ambiguity with balanced widths.
- **Curve Tension & Spacing**: calibrated superellipse tension to `+22%` (eliminating optical inflation on round glyphs) and proportional tracking (`+8u` standard / `+4u` narrow `< 320u`).
- **Repository Release**: added root `LICENSE` (SIL OFL 1.1), compiled `fonts/` distribution folder, and complete documentation.

## [1.0.0-beta.2] — 2026-12-01
### Changed
- Opened up horizontal proportions (`xScale = 0.95`) and airy UI tracking (`+14u`) to pair cleanly with negative CSS heading letter-spacing on `ui.monority.dev`.

## [1.0.0-beta.1] — 2026-12-01
### Added
- **Monolithy Variable Font (`wght 100..900`, 975 glyphs, full French L1/L2)** built via reproducible SIL OFL 1.1 pipeline (`build_monolithy_ofl.py`).
- Baked signature alternates (`ss01`, `ss04`, `ss06`, `ss07`, `ss09`), sub-pixel aligned `tnum` tabular figures, and scaled `GPOS` kerning + French mark anchors.
- Web-optimized `Monolithy-VF-latin.woff2` subset (`60 KB`), 5 static weights (`400–800`), `monolithy.css`, and `OFL.txt`.
- Passed `fontbakery check-universal` with **`238 PASS · 0 FAIL · 0 ERROR · 0 FATAL`**.
