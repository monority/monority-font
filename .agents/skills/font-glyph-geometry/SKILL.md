---
name: font-glyph-geometry
description: Design, audit, and fix parametric glyph outlines for OpenType/CFF fonts (1000 UPM Y-up), enforcing CW/CCW winding, zero overlapping contours, G1 curve continuity, spine-offset S/s construction, and perpendicular diagonal thickness.
---

# Font Glyph Geometry Skill

Use this skill whenever creating, debugging, or polishing programmatic glyph outlines in JavaScript (`opentype.js`).

## Mandatory Rules

1. **Integer 1000 UPM Y-up Coordinates**: Every `moveTo`, `lineTo`, `curveTo` coordinate and `advanceWidth` must be an integer (`Math.round`).
2. **Strict Winding Order**:
   - Outer contours: Clockwise (CW, negative shoelace signed area in Y-up).
   - Inner counters (holes): Counter-Clockwise (CCW, positive shoelace signed area in Y-up).
3. **Zero Overlapping Contours**: Never overlap two same-direction contours (e.g. `t` stem + crossbar, `4` stem + crossbar, `Q` tail + oval). Trace a single unified outer contour or separate non-touching shapes so renderers never produce holes at intersections.
4. **Spine-Offset Construction for `S` / `s`**: Define a single smooth cubic Bézier centerline and offset both sides along the unit normal (`strokeSpineCW`) so the middle spine never pinches.
5. **Perpendicular Diagonal Thickness**: Compute horizontal diagonal width via `diagW(dx, dy, targetThickness) = round(targetThickness * hypot(dx, dy) / abs(dy))` on `A, K, M, N, V, W, X, Y, k, v, w, x, y`.
6. **Optical Overshoot**: Round tops/bottoms (`a, b, c, d, e, g, o, p, q, s, C, G, O, Q, S, U, 0, 2, 3, 5, 6, 8, 9`) must overshoot `baseline` (`0`) and `xHeight` / `capHeight` by `+14` to `+18` units.

## Verification

Run `scripts/audit-geometry.mjs` against the glyph array or `pnpm check` to verify 0 errors on Unicode uniqueness, integer coordinates, bounding-box overshoot, and CW/CCW winding.
