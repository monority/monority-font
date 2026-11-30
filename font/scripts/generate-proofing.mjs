import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { MONOLITHY_POLES, MONOLITHY_WEIGHT_STEPS } from '../sources/monolithy.mjs'

const proofingDir = resolve(process.cwd(), 'font/proofing')
mkdirSync(proofingDir, { recursive: true })

const fontFacesCss = Object.values(MONOLITHY_POLES)
    .flatMap((pole) =>
        MONOLITHY_WEIGHT_STEPS.map(
            (w) => `
    @font-face {
      font-family: '${pole.familyName}';
      src: url('../build/${pole.slugPrefix}-${w.styleName}.woff2') format('woff2');
      font-weight: ${w.weight};
      font-style: normal;
      font-display: swap;
    }`
        )
    )
    .join('\n')

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('')
const DIGITS = '0123456789'.split('')
const PUNCT = ['.', ',', ':', ';', '!', '?', '-', '–', '—', '_', '/', '&', '@', "'", '"', '«', '»', '’', '…', '°', '(', ')', '+', '=', '%', '€']
const ACCENTS = 'àâäéèêëîïôöùûüçœÀÂÄÉÈÊËÎÏÔÖÙÛÜÇŒ'.split('')

const esc = (s) =>
    s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

const renderCells = (chars) =>
    chars.map((ch) => `<div class="glyph-cell" data-char="${esc(ch)}">${esc(ch)}</div>`).join('')

const html = `<!doctype html>
<html lang="fr" data-surface="ink">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MONOLITHY — Clean Industrial (Base 0.68 / Display 0.75 · 300 → 700)</title>
  <style>
${fontFacesCss}
    :root {
      --ink: #090909;
      --paper: #F2F0EA;
      --signal: #FF5A1F;
      --graphite: #242424;
      --grey: #92918D;
      --bg: var(--ink);
      --fg: var(--paper);
      --panel: #121212;
      --panel-alt: #181818;
      --border: #242424;
    }
    html[data-surface='paper'] {
      --bg: var(--paper);
      --fg: var(--ink);
      --panel: #E8E5DD;
      --panel-alt: #DFDBD0;
      --border: #D2CEC4;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--fg);
      font-family: 'Monolithy', system-ui, sans-serif;
      line-height: 1.5;
      padding: 2rem;
      -webkit-font-smoothing: antialiased;
    }
    .calm { font-family: 'Monolithy', sans-serif; text-rendering: geometricPrecision; }
    .severe { font-family: 'Monolithy Display', sans-serif; text-rendering: geometricPrecision; }
    header {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 1rem; padding-bottom: 1.5rem; border-bottom: 1px solid var(--border); margin-bottom: 2rem;
    }
    .kicker { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.12em; color: var(--signal); font-weight: 600; }
    h1 { margin: 0.2rem 0 0; font-size: 2rem; letter-spacing: -0.02em; }
    .sub { color: var(--grey); font-size: 0.86rem; margin: 0.25rem 0 0; }
    .controls { display: flex; gap: 0.65rem; align-items: center; flex-wrap: wrap; }
    input[type="text"] {
      background: var(--panel); color: var(--fg); border: 1px solid var(--border);
      padding: 0.5rem 0.75rem; border-radius: 6px; font-size: 0.875rem; min-width: 260px; font-family: inherit;
    }
    button, a.btn {
      background: var(--panel); color: var(--fg); border: 1px solid var(--border);
      padding: 0.5rem 0.875rem; border-radius: 6px; cursor: pointer; font-size: 0.8125rem;
      text-decoration: none; font-family: inherit;
    }
    button:hover, a.btn:hover { border-color: var(--signal); color: var(--signal); }
    .card {
      background: var(--panel); border: 1px solid var(--border); border-radius: 12px;
      padding: 1.35rem 1.5rem; margin-bottom: 1.5rem;
    }
    .card h2 {
      margin: 0 0 1rem; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--signal);
      display: flex; justify-content: space-between; align-items: center;
    }
    .card h2 span { color: var(--grey); text-transform: none; letter-spacing: 0; font-weight: 400; }
    .hero-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    @media (max-width: 960px) { .hero-pair { grid-template-columns: 1fr; } }
    .pole-box {
      background: var(--panel-alt); border: 1px solid var(--border); border-radius: 10px; padding: 1.25rem;
    }
    .pole-tag { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--grey); margin-bottom: 0.5rem; }
    .big-word { font-size: 4.5rem; font-weight: 700; line-height: 1; letter-spacing: -0.02em; margin: 0.25rem 0; }
    .med-word { font-size: 1.85rem; font-weight: 400; color: var(--grey); margin: 0.25rem 0 0.75rem; }
    .pilot-strip { font-size: 2.35rem; font-weight: 700; letter-spacing: 0.04em; border-top: 1px solid var(--border); padding-top: 0.75rem; }
    .scale-row {
      display: grid; grid-template-columns: 160px 1fr 1fr; gap: 1rem; align-items: baseline;
      padding: 0.65rem 0; border-bottom: 1px solid var(--border);
    }
    .scale-row:last-child { border-bottom: 0; }
    .scale-meta { font-size: 0.76rem; color: var(--grey); }
    .scale-meta strong { color: var(--signal); display: block; }
    .scale-sample { font-size: 1.9rem; line-height: 1.15; }
    .editorial-grid { display: grid; gap: 1rem; }
    .ed-box { background: var(--panel-alt); border: 1px solid var(--border); border-radius: 10px; padding: 1.1rem 1.25rem; }
    .ed-label { font-size: 0.7rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--signal); margin-bottom: 0.45rem; }
    .glyph-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(54px, 1fr)); gap: 0.4rem; }
    .glyph-cell {
      background: var(--panel-alt); border: 1px solid var(--border); border-radius: 6px;
      height: 54px; display: flex; align-items: center; justify-content: center;
      font-size: 1.55rem; position: relative;
    }
    .glyph-cell::after {
      content: attr(data-char); position: absolute; bottom: 2px; right: 4px;
      font-family: system-ui, sans-serif; font-size: 0.56rem; color: var(--grey);
    }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="kicker">MONOLITHY · RESET PERSONNALITÉ · CLEAN INDUSTRIAL / DYSTOPIAN PRO</div>
      <h1 class="severe">MONOLITHY (Proportions Geist/Lato · 300 → 700)</h1>
      <p class="sub">Zéro gimmick · terminaisons 90° orthogonales · o w/h 0.90 · x-height 0.74 · 122 glyphes unifiés</p>
    </div>
    <div class="controls">
      <input id="liveText" type="text" value="MONOLITHY — Architecture &amp; Systèmes 2026" />
      <a class="btn" href="./p0.html">Voir planche P0</a>
      <button onclick="document.documentElement.dataset.surface = document.documentElement.dataset.surface === 'ink' ? 'paper' : 'ink'">Basculer Ink / Paper</button>
    </div>
  </header>

  <section class="card">
    <h2>Duo : Monolithy Base (Texte / UI) vs Display (Titres / Bureau Dystopien) <span>Terminaisons 90° · squircle 0.68 / 0.75 · 0 à noyau optique en Display</span></h2>
    <div class="hero-pair">
      <div class="pole-box calm">
        <div class="pole-tag">Monolithy · Base (squircle 0.68 · proportions Geist/Lato · 100% clean)</div>
        <div class="big-word">MONOLITHY</div>
        <div class="med-word">MONORITY · Systèmes 2026</div>
        <div class="pilot-strip">H O n m u a e é g k R G M 0 1 7</div>
      </div>
      <div class="pole-box severe">
        <div class="pole-tag">Monolithy Display · Industriel (squircle 0.75 · contraste 0.84 · 0 noyau)</div>
        <div class="big-word">MONOLITHY</div>
        <div class="med-word">MONORITY · Systèmes 2026</div>
        <div class="pilot-strip">H O n m u a e é g k R G M 0 1 7</div>
      </div>
    </div>
  </section>

  <section class="card">
    <h2>Échelle 300 → 700 (Calm à gauche · Severe à droite) <span>Interpolation linéaire 4 masters</span></h2>
    ${MONOLITHY_WEIGHT_STEPS.map(
        (w) => `
    <div class="scale-row">
      <div class="scale-meta"><strong>${w.styleName} (${w.weight})</strong>${w.t !== undefined ? `interpolée t=${w.t}` : 'master'}</div>
      <div class="scale-sample calm live-bind" style="font-weight:${w.weight}">MONOLITHY — Architecture &amp; Systèmes 2026</div>
      <div class="scale-sample severe live-bind" style="font-weight:${w.weight}">MONOLITHY — Architecture &amp; Systèmes 2026</div>
    </div>`
    ).join('')}
  </section>

  <section class="card">
    <h2>Textes longs en situation (Calm 14/16px · Severe Display 22px) <span>Accents FR complets + « » œ + chiffres 0–9</span></h2>
    <div class="editorial-grid">
      <div class="ed-box calm" style="font-size:16px;font-weight:400;">
        <div class="ed-label">01 · Texte courant · Monolithy Calm (Regular 400 · 16px)</div>
        À l’ère où chaque interface exige précision et caractère, Monolithy réunit la rigueur architecturale et le confort de lecture. Les 1 220 glyphes — répartis sur 2 pôles (Calm 10° et Severe 22°) et 5 graisses (300 à 700) — assurent une cohérence totale sur écran : é, è, ê, ë, à, â, ä, î, ï, ô, ö, ù, û, ü, ç, œ et À, Â, Ä, É, È, Ê, Ë, Î, Ï, Ô, Ö, Ù, Û, Ü, Ç, Œ. À 49 € ou 98,75 %, chaque courbe reste nette après 1420 itérations.
      </div>
      <div class="ed-box calm" style="font-size:14px;font-weight:400;">
        <div class="ed-label">02 · Interface &amp; données · Monolithy Calm (14px)</div>
        <strong>Résumé d’audit (01–30/11/2026)</strong> : latence 12 ms — débit 3456 req/s — disponibilité 99,96 % (+4,7 % vs 2025). Paires critiques : Il1| · 0O · rn/m · cl/d · nnonnoo HHOHHOO · @monority &amp; Cie (18°).
      </div>
      <div class="ed-box severe" style="font-size:22px;font-weight:700;">
        <div class="ed-label">03 · Manifeste Display · Monolithy Display Severe (Bold 700 · 22px)</div>
        Édition 2026 — Architecture &amp; Systèmes Numériques : « À cœur vaillant, chaque détail compte — 0123456789, Ça &amp; là, Noël, Mais, Où, Âge, Être, Sûr ! »
      </div>
    </div>
  </section>

  <section class="card">
    <h2>Inventaire complet — Monolithy Display Bold (700 · 122 glyphes) <span>A–Z · a–z · 0–9 · ponctuation · accents FR</span></h2>
    <div class="glyph-grid severe" style="font-weight:700;">
      ${renderCells([...UPPER, ...LOWER, ...DIGITS, ...PUNCT, ...ACCENTS])}
    </div>
  </section>

  <script>
    const input = document.getElementById('liveText');
    const targets = document.querySelectorAll('.live-bind');
    input.addEventListener('input', () => {
      const val = input.value || 'MONOLITHY — Architecture & Systèmes 2026';
      targets.forEach((el) => { el.textContent = val; });
    });
  </script>
</body>
</html>`

writeFileSync(resolve(proofingDir, 'index.html'), html, 'utf8')
console.log('[proof] Specimen Monolithy généré -> font/proofing/index.html')
