---
name: font-visual-proofing
description: Generate a high-contrast Ink/Paper proofing board and visually inspect rendered font specimens in headless Chromium across 104px zoom, 48px-12px waterfalls, critical pairs, UI/code blocks, and full glyph inventories.
---

# Font Visual Proofing Skill

Use this skill after compiling a font to catch visual flaws that geometric checks alone cannot see (pinched spines, lumpy curves, clipped uppercase accents, tight/loose sidebearings).

## Workflow

1. **Serve Proofing Board**: Serve `font/` over HTTP with `Cache-Control: no-store` so browser reloads always pick up the latest `.woff2`.
2. **Include Required Inspection Views**:
   - **Zoom Strip (`104px`)** on high-risk glyphs (`a g s r t k x & @ S R Q 2 3 4 5 8`).
   - **Critical Pairs Matrix** (`av aw ay fa fo ga ge go sa se so ta te to va vo wa ya AV AT TA TO VA Il1 O0`).
   - **Real Contexts**: UI navbar/buttons/chips, code snippet, French accented paragraph, and optical waterfall (`48px` → `12px`).
   - **Full Glyph Inventory**: Every compiled glyph in an annotated grid.
3. **Headless Chromium Capture**:
   - Capture screenshot to `~/scratch/tmp/proofing-inspect.png` using Playwright's Chromium binary (`--headless=new --no-sandbox --window-size=1440,2200`).
   - Inspect the PNG directly and log every visual defect (clipping, pinching, spacing, kinks) before fixing the source.
