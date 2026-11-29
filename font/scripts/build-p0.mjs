import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import opentype from 'opentype.js'
import wawoff2 from 'wawoff2'
import { getMonolithyP0Glyphs, P0_VARIANTS, P0_WEIGHTS } from '../sources/monolithy-p0.mjs'

const buildDir = resolve(process.cwd(), 'font/build/p0')
const proofingDir = resolve(process.cwd(), 'font/proofing')
mkdirSync(buildDir, { recursive: true })
mkdirSync(proofingDir, { recursive: true })

const fontFaces = []

for (const variant of P0_VARIANTS) {
    for (const w of P0_WEIGHTS) {
        const glyphs = getMonolithyP0Glyphs(w, variant)
        const slug = `MonolithyP0-${variant.id}-${w.styleName}`
        const font = new opentype.Font({
            familyName: `Monolithy P0 ${variant.id}`,
            styleName: w.styleName,
            unitsPerEm: w.unitsPerEm,
            ascender: w.ascender,
            descender: w.descender,
            glyphs,
        })
        if (font.tables?.os2) {
            font.tables.os2.usWeightClass = w.weight
        }
        const ttfBuffer = Buffer.from(font.toArrayBuffer())
        const woff2Bytes = await wawoff2.compress(ttfBuffer)
        writeFileSync(resolve(buildDir, `${slug}.woff2`), woff2Bytes)
        fontFaces.push(`
    @font-face {
      font-family: 'MonolithyP0_${variant.id}';
      src: url('../build/p0/${slug}.woff2') format('woff2');
      font-weight: ${w.weight};
      font-style: normal;
      font-display: swap;
    }`)
        console.log(`[p0] ${slug} (${w.weight}) -> ${glyphs.length} glyphes | WOFF2 ${(woff2Bytes.length / 1024).toFixed(1)} Ko`)
    }
}

// Ajouter aussi l'actuelle Monority Geist pour comparaison directe
fontFaces.push(`
    @font-face {
      font-family: 'MonorityCurrent';
      src: url('../build/MonorityGeist-Regular.woff2') format('woff2');
      font-weight: 400;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'MonorityCurrent';
      src: url('../build/MonorityGeist-Bold.woff2') format('woff2');
      font-weight: 700;
      font-style: normal;
      font-display: swap;
    }`)

const variantCards = P0_VARIANTS.map(
    (v) => `
    <section class="variant-card">
      <div class="variant-head">
        <div>
          <span class="badge">${v.id}</span>
          <strong>${v.label}</strong>
          <p class="desc">${v.desc}</p>
        </div>
      </div>

      <div class="sample-display f-${v.id}">
        <div class="w700">MONOLITHY</div>
        <div class="w400">MONORITY · Section 2026</div>
      </div>

      <div class="pilots f-${v.id}">
        <div class="pilot-row w700">H O n o a e s R G M 1 7 &amp; @</div>
        <div class="pilot-row w400">H O n o a e s R G M 1 7 &amp; @</div>
      </div>

      <div class="rhythm f-${v.id}">
        <span class="w700">nnonnoo HHOHHOO</span>
        <span class="w400">nnonnoo HHOHHOO · Il1 0O rn/m · 0123456789</span>
      </div>

      <div class="body-test f-${v.id}">
        <div class="sz16">Architecture silencieuse (16px) : Monolithy tranche chaque courbe sur un plan unique à ${v.cutAngle}°. Les 14 glyphes pilotes H O n o a e s R G M 1 7 &amp; @ gardent une lisibilité nette.</div>
        <div class="sz14">Interface &amp; données (14px) : latence 12 ms · 99,96 % · build #172026 · Il1 0O · @monority &amp; Cie.</div>
      </div>
    </section>`
).join('\n')

const html = `<!doctype html>
<html lang="fr" data-surface="ink">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MONOLITHY — Phase 0 : Planche comparative A / B / C</title>
  <style>
${fontFaces.join('\n')}
    :root {
      --ink: #090909;
      --paper: #F2F0EA;
      --signal: #FF5A1F;
      --grey: #92918D;
      --bg: var(--ink);
      --fg: var(--paper);
      --panel: #121212;
      --border: #242424;
    }
    html[data-surface='paper'] {
      --bg: var(--paper);
      --fg: var(--ink);
      --panel: #E8E5DD;
      --border: #D2CEC4;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 2rem;
      background: var(--bg);
      color: var(--fg);
      font-family: system-ui, -apple-system, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1rem;
      padding-bottom: 1.25rem;
      border-bottom: 1px solid var(--border);
      margin-bottom: 1.5rem;
    }
    .kicker { color: var(--signal); font-size: 0.72rem; letter-spacing: 0.12em; text-transform: uppercase; font-weight: 700; }
    h1 { margin: 0.25rem 0 0; font-size: 1.5rem; }
    .sub { margin: 0.25rem 0 0; color: var(--grey); font-size: 0.85rem; }
    button {
      background: var(--panel); color: var(--fg); border: 1px solid var(--border);
      padding: 0.5rem 0.9rem; border-radius: 6px; cursor: pointer; font-size: 0.82rem;
    }
    button:hover { border-color: var(--signal); color: var(--signal); }
    .f-A { font-family: 'MonolithyP0_A', sans-serif; }
    .f-B { font-family: 'MonolithyP0_B', sans-serif; }
    .f-C { font-family: 'MonolithyP0_C', sans-serif; }
    .f-base { font-family: 'MonorityCurrent', sans-serif; }
    .w700 { font-weight: 700; }
    .w400 { font-weight: 400; }

    .baseline {
      background: var(--panel);
      border: 1px dashed var(--border);
      border-radius: 10px;
      padding: 1rem 1.25rem;
      margin-bottom: 1.25rem;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 1rem;
    }
    .baseline-label { color: var(--grey); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.08em; }
    .baseline-sample { font-size: 2.2rem; letter-spacing: -0.02em; }

    .grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.25rem;
    }
    .variant-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.25rem 1.5rem;
    }
    .variant-head { margin-bottom: 0.9rem; }
    .badge {
      display: inline-block;
      background: var(--signal);
      color: #090909;
      font-weight: 800;
      font-size: 0.75rem;
      padding: 0.12rem 0.5rem;
      border-radius: 4px;
      margin-right: 0.5rem;
    }
    .desc { margin: 0.3rem 0 0; color: var(--grey); font-size: 0.82rem; }
    .sample-display {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 1.5rem;
      padding: 0.75rem 0;
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
    }
    .sample-display .w700 { font-size: 4.5rem; line-height: 1; letter-spacing: -0.02em; }
    .sample-display .w400 { font-size: 2.2rem; line-height: 1.1; color: var(--grey); }
    .pilots {
      padding: 0.9rem 0;
      border-bottom: 1px solid var(--border);
    }
    .pilot-row { font-size: 3.2rem; line-height: 1.18; letter-spacing: 0.04em; }
    .rhythm {
      display: flex;
      flex-wrap: wrap;
      gap: 1.25rem;
      padding: 0.65rem 0;
      font-size: 1.15rem;
      color: var(--grey);
      border-bottom: 1px solid var(--border);
    }
    .body-test { padding-top: 0.7rem; display: grid; gap: 0.35rem; }
    .sz16 { font-size: 16px; line-height: 1.5; }
    .sz14 { font-size: 14px; line-height: 1.5; color: var(--grey); }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="kicker">MONOLITHY · PHASE 0 · PLANCHE COMPARATIVE</div>
      <h1>Section : A (Calm 10°) · B (Standard 20°) · C (Severe 30°)</h1>
      <p class="sub">Angle dérivé de la grille 60°/120° du logo SVG · 14 glyphes pilotes : H O n o a e s R G M 1 7 &amp; @</p>
    </div>
    <button onclick="document.documentElement.dataset.surface = document.documentElement.dataset.surface === 'ink' ? 'paper' : 'ink'">Basculer Ink / Paper</button>
  </header>

  <div class="baseline">
    <span class="baseline-label">Référence actuelle (avant refonte)</span>
    <span class="baseline-sample f-base w700">MONOLITHY · H O n o a e s R G M 1 7 &amp; @</span>
  </div>

  <main class="grid">
${variantCards}
  </main>
</body>
</html>`

writeFileSync(resolve(proofingDir, 'p0.html'), html, 'utf8')
console.log('[p0] Planche comparative générée -> font/proofing/p0.html')
