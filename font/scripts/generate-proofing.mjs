import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { GEIST_WEIGHTS } from '../sources/monority-geist.mjs'

const proofingDir = resolve(process.cwd(), 'font/proofing')
mkdirSync(proofingDir, { recursive: true })

const fontFacesCss = GEIST_WEIGHTS.map(
    (w) => `
    @font-face {
      font-family: 'MonorityGeistFamily';
      src: url('../build/${w.slug}.woff2') format('woff2');
      font-weight: ${w.weight};
      font-style: normal;
      font-display: swap;
    }`
).join('\n')

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('')
const DIGITS = '0123456789'.split('')
const PUNCT = ['.', ',', ':', ';', '!', '?', '-', '–', '—', '_', '/', '&', '@', "'", '"', '(', ')', '+', '=', '%', '€']
const ACCENTS = 'àâäéèêëîïôöùûüçÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ'.split('')

const esc = (s) =>
    s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

const renderCells = (chars) =>
    chars.map((ch) => `<div class="glyph-cell" data-char="${esc(ch)}">${esc(ch)}</div>`).join('')

const html = `<!doctype html>
<html lang="fr" data-surface="ink">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MONORITY GEIST — Famille Multi-Graisses (300 → 700)</title>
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
      font-family: system-ui, -apple-system, sans-serif;
      line-height: 1.5;
      padding: 2rem;
    }
    .geist {
      font-family: 'MonorityGeistFamily', sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      text-rendering: geometricPrecision;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--border);
      margin-bottom: 2rem;
    }
    .kicker {
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--signal);
      font-weight: 600;
    }
    h1 { margin: 0.2rem 0 0; font-size: 1.65rem; }
    .sub { color: var(--grey); font-size: 0.86rem; margin: 0.25rem 0 0; }
    .controls { display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap; }
    input[type="text"] {
      background: var(--panel);
      color: var(--fg);
      border: 1px solid var(--border);
      padding: 0.5rem 0.75rem;
      border-radius: 6px;
      font-size: 0.875rem;
      min-width: 280px;
    }
    button {
      background: var(--panel);
      color: var(--fg);
      border: 1px solid var(--border);
      padding: 0.5rem 0.875rem;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.8125rem;
    }
    button:hover { border-color: var(--signal); color: var(--signal); }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.35rem;
      margin-bottom: 1.5rem;
    }
    .card h2 {
      margin: 0 0 0.85rem;
      font-size: 0.95rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: var(--signal);
    }
    .tag { font-size: 0.75rem; color: var(--grey); font-weight: 400; }

    .weight-row {
      display: grid;
      grid-template-columns: 200px 1fr;
      align-items: baseline;
      gap: 1rem;
      border-bottom: 1px dashed var(--border);
      padding: 0.75rem 0;
    }
    .weight-row:last-child { border-bottom: none; }
    .weight-meta strong { display: block; font-size: 0.85rem; color: var(--signal); }
    .weight-meta span { font-family: monospace; font-size: 0.72rem; color: var(--grey); }
    .weight-sample { font-size: 2.15rem; line-height: 1.15; word-break: break-word; }

    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 1.5rem; }
    .ui-nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid var(--border);
      margin-bottom: 0.9rem;
    }
    .ui-links { display: flex; gap: 1rem; color: var(--grey); font-size: 0.9rem; }
    .ui-row { display: flex; flex-wrap: wrap; gap: 0.65rem; align-items: center; margin-top: 0.85rem; }
    .ui-btn { background: var(--signal); color: #fff; padding: 0.45rem 0.95rem; border-radius: 6px; font-size: 0.92rem; }
    .ui-chip { border: 1px solid var(--border); padding: 0.28rem 0.7rem; border-radius: 999px; font-size: 0.84rem; }

    .glyph-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(56px, 1fr));
      gap: 0.45rem;
      margin-top: 0.75rem;
    }
    .glyph-cell {
      position: relative;
      border: 1px solid var(--border);
      border-radius: 6px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.9rem;
    }
    .glyph-cell::after {
      content: attr(data-char);
      position: absolute;
      bottom: 2px;
      right: 4px;
      font-family: monospace;
      font-size: 0.6rem;
      color: var(--grey);
    }
    @media (max-width: 720px) {
      .weight-row { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="kicker">MONORITY TYPE — PHASE 3 FAMILLE MULTI-GRAISSES</div>
      <h1 class="geist" style="font-weight:700">Monority Geist (300 → 700)</h1>
      <p class="sub">5 graisses compilées (Light, Regular, Medium, SemiBold, Bold) · 115 glyphes chacune · bundle CSS prêt</p>
    </div>
    <div class="controls">
      <input id="liveText" type="text" value="sagesse gestion — Systèmes 2026" aria-label="Texte comparatif" />
      <button type="button" onclick="const h=document.documentElement;h.dataset.surface=h.dataset.surface==='ink'?'paper':'ink'">
        Basculer Ink / Paper
      </button>
    </div>
  </header>

  <section class="card">
    <h2>Échelle des 5 graisses <span class="tag">Light 300 · Regular 400 · Medium 500 · SemiBold 600 · Bold 700</span></h2>
    ${GEIST_WEIGHTS.map(
        (w) => `
    <div class="weight-row">
      <div class="weight-meta">
        <strong>${w.styleName} (${w.weight})</strong>
        <span>stem ${w.stem}/${w.hBar} · cap ${w.capStem}/${w.capBar}</span>
      </div>
      <div class="geist weight-sample live-target" style="font-weight:${w.weight}">sagesse gestion — Systèmes 2026</div>
    </div>`
    ).join('')}
  </section>

  <section class="grid-2">
    <div class="card geist">
      <h2>Hiérarchie UI réelle <span class="tag">700 / 600 / 500 / 400 / 300</span></h2>
      <div class="ui-nav">
        <span style="font-weight:700;font-size:1.05rem">monority.dev</span>
        <span class="ui-links" style="font-weight:500"><span>Docs</span><span>SDK</span><span>API</span></span>
      </div>
      <div style="font-size:2rem;line-height:1.12;font-weight:700">Architecture Typographique</div>
      <p style="font-size:0.98rem;line-height:1.55;margin:0.6rem 0 0;font-weight:400">
        La combinaison de graisses 300 à 700 structure instantanément les titres, boutons d'action,
        labels techniques et paragraphes en français.
      </p>
      <div class="ui-row">
        <span class="ui-btn" style="font-weight:600">Déployer v3.0</span>
        <span class="ui-chip" style="font-weight:500">5 graisses</span>
        <span class="ui-chip" style="font-weight:300">99.8% uptime</span>
      </div>
    </div>

    <div class="card geist">
      <h2>Zoom 88px — Bold (700) vs Light (300)</h2>
      <div style="font-size:4.2rem;line-height:1.15;font-weight:700;letter-spacing:0.04em">a c g n s 0 2 5 8</div>
      <div style="font-size:4.2rem;line-height:1.15;font-weight:300;letter-spacing:0.04em;margin-top:0.5rem">a c g n s 0 2 5 8</div>
      <div style="font-size:1.35rem;line-height:1.4;font-weight:400;margin-top:0.85rem;color:var(--grey)">
        nnonnoo HHOHHOO 0123456789
      </div>
    </div>
  </section>

  <section class="card">
    <h2>Textes longs en situation (accents français complets + chiffres 0–9) <span class="tag">14px · 16px · 20px · graisses 300 → 700</span></h2>
    <div style="display:grid;gap:1.25rem;margin-top:0.5rem;">
      <article class="geist" style="border:1px solid var(--border);border-radius:8px;padding:1.1rem;background:var(--panel-alt);">
        <div style="font-family:monospace;font-size:0.72rem;color:var(--signal);margin-bottom:0.45rem;">01 · ÉDITORIAL &amp; DESIGN (REGULAR 400 · 16PX)</div>
        <p style="margin:0;font-size:1rem;line-height:1.65;font-weight:400;">
          À l'ère où chaque interface exige précision et caractère, Monority Geist réunit la rigueur géométrique et le confort de lecture.
          Dès l'aube de la phase 3 (2026), les 575 glyphes répartis sur 5 graisses — Light 300 à Bold 700 — assurent une cohérence totale
          sur écran : é, è, ê, ë, à, â, ä, î, ï, ô, ö, ù, û, ü, ç, ainsi que les capitales accentuées À, Â, Ä, É, È, Ê, Ë, Î, Ï, Ô, Ö, Ù, Û, Ü et Ç.
          À 49 € l'édition studio ou à 98,75 % de couverture latine française, chaque courbe reste nette même après 1420 itérations.
        </p>
      </article>

      <article class="geist" style="border:1px solid var(--border);border-radius:8px;padding:1.1rem;background:var(--panel-alt);">
        <div style="font-family:monospace;font-size:0.72rem;color:var(--signal);margin-bottom:0.45rem;">02 · RAPPORT TECHNIQUE &amp; CHIFFRES (LIGHT 300 / MEDIUM 500 · 14PX)</div>
        <p style="margin:0;font-size:0.875rem;line-height:1.65;font-weight:400;">
          <strong style="font-weight:500;">Résumé d'audit (01–28/11/2026) :</strong>
          sur 1000 unités UPM (ascendant 870, descendant -220, x-height 545), les tests automatisés valident 100 % des 115 glyphes par graisse.
          <span style="font-weight:300;">Latence moyenne : 12 ms — débit : 3456 req/s — disponibilité : 99,85 % (+4,7 % vs 2025).</span>
          Les paires critiques (fa, fo, va, vo, ta, te, to, AV, TA, VA) et les symboles techniques (Il1, O0, 12+34=46, @monority &amp; Cie)
          gardent un gris typographique régulier à 14px, sur fond sombre (#090909) comme sur papier (#F2F0EA).
        </p>
      </article>

      <article class="geist" style="border:1px solid var(--border);border-radius:8px;padding:1.1rem;background:var(--panel-alt);">
        <div style="font-family:monospace;font-size:0.72rem;color:var(--signal);margin-bottom:0.45rem;">03 · MANIFESTE DISPLAY (SEMIBOLD 600 / BOLD 700 · 20PX)</div>
        <p style="margin:0;font-size:1.25rem;line-height:1.5;font-weight:600;">
          Édition 2026 — Architecture &amp; Systèmes Numériques :
          <span style="font-weight:700;">« À cœur vaillant, chaque détail compte — 0123456789, Çà &amp; là, Noël, Maïs, Où, Âge, Être, Sûr ! »</span>
          Déployée en WOFF2 (5,5 Ko par graisse) pour des interfaces rapides, sobres et lisibles à 100 %.
        </p>
      </article>
    </div>
  </section>

  <section class="card">
    <h2>Inventaire complet (Regular 400 · 115 glyphes)</h2>
    <div class="glyph-grid geist" style="font-weight:400">${renderCells([...UPPER, ...LOWER, ...DIGITS, ...PUNCT, ...ACCENTS])}</div>
  </section>

  <script>
    const input = document.getElementById('liveText');
    const targets = document.querySelectorAll('.live-target');
    input.addEventListener('input', () => {
      const val = input.value || 'sagesse gestion — Systèmes 2026';
      for (const el of targets) el.textContent = val;
    });
  </script>
</body>
</html>
`

writeFileSync(resolve(proofingDir, 'index.html'), html, 'utf8')
console.log('[proof] Specimen multi-graisses généré -> font/proofing/index.html')
