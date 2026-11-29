import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import opentype from 'opentype.js'
import wawoff2 from 'wawoff2'
import { interpolateGlyphs } from '../sources/interpolate.mjs'
import { GEIST_MASTERS, GEIST_WEIGHTS, getMonorityGeistGlyphs } from '../sources/monority-geist.mjs'

const buildDir = resolve(process.cwd(), 'font/build')
const releaseDir = resolve(process.cwd(), 'font/release')
mkdirSync(buildDir, { recursive: true })
mkdirSync(releaseDir, { recursive: true })

// Génération des 2 masters (Light 300 & Bold 700), puis interpolation stricte des graisses intermédiaires
const lightGlyphs = getMonorityGeistGlyphs(GEIST_MASTERS.light)
const boldGlyphs = getMonorityGeistGlyphs(GEIST_MASTERS.bold)

async function compileWeight(cfg, glyphs) {
    const font = new opentype.Font({
        familyName: cfg.familyName,
        styleName: cfg.styleName,
        unitsPerEm: cfg.unitsPerEm,
        ascender: cfg.ascender,
        descender: cfg.descender,
        glyphs,
    })

    if (font.tables?.os2) {
        font.tables.os2.usWeightClass = cfg.weight
    }

    const arrayBuffer = font.toArrayBuffer()
    const ttfBuffer = Buffer.from(arrayBuffer)
    const woff2Bytes = await wawoff2.compress(ttfBuffer)

    writeFileSync(resolve(buildDir, `${cfg.slug}.ttf`), ttfBuffer)
    writeFileSync(resolve(buildDir, `${cfg.slug}.woff2`), woff2Bytes)
    writeFileSync(resolve(releaseDir, `${cfg.slug}.woff2`), woff2Bytes)

    const mode = cfg.t !== undefined ? `interpolée t=${cfg.t}` : 'master'
    console.log(
        `[build] ${cfg.familyName} ${cfg.styleName} (${cfg.weight}, ${mode}) -> ${glyphs.length} glyphes | TTF ${(ttfBuffer.length / 1024).toFixed(1)} Ko | WOFF2 ${(woff2Bytes.length / 1024).toFixed(1)} Ko`
    )
}

for (const cfg of GEIST_WEIGHTS) {
    const glyphs =
        cfg.weight === 300
            ? lightGlyphs
            : cfg.weight === 700
              ? boldGlyphs
              : interpolateGlyphs(lightGlyphs, boldGlyphs, cfg.t)
    await compileWeight(cfg, glyphs)
}

const css = GEIST_WEIGHTS.map(
    (w) => `@font-face {
  font-family: '${w.familyName}';
  src: url('./${w.slug}.woff2') format('woff2');
  font-weight: ${w.weight};
  font-style: normal;
  font-display: swap;
}
`
).join('\n')

writeFileSync(resolve(releaseDir, 'monority-geist.css'), css, 'utf8')
console.log('[release] Bundle CSS généré -> font/release/monority-geist.css')
