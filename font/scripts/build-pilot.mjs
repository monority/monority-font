import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import opentype from 'opentype.js'
import wawoff2 from 'wawoff2'
import { interpolateGlyphs } from '../sources/interpolate.mjs'
import {
    getMonolithyGlyphs,
    MONOLITHY_MASTERS,
    MONOLITHY_POLES,
    MONOLITHY_WEIGHT_STEPS,
} from '../sources/monolithy.mjs'

const buildDir = resolve(process.cwd(), 'font/build')
const releaseDir = resolve(process.cwd(), 'font/release')
mkdirSync(buildDir, { recursive: true })
mkdirSync(releaseDir, { recursive: true })

const cssBlocks = []

async function compileInstance(pole, step, glyphs) {
    const slug = `${pole.slugPrefix}-${step.styleName}`
    const font = new opentype.Font({
        familyName: pole.familyName,
        styleName: step.styleName,
        unitsPerEm: MONOLITHY_MASTERS.light.unitsPerEm,
        ascender: MONOLITHY_MASTERS.light.ascender,
        descender: MONOLITHY_MASTERS.light.descender,
        glyphs,
    })

    if (font.tables?.os2) {
        font.tables.os2.usWeightClass = step.weight
    }

    const ttfBuffer = Buffer.from(font.toArrayBuffer())
    const woff2Bytes = await wawoff2.compress(ttfBuffer)

    writeFileSync(resolve(buildDir, `${slug}.ttf`), ttfBuffer)
    writeFileSync(resolve(buildDir, `${slug}.woff2`), woff2Bytes)
    writeFileSync(resolve(releaseDir, `${slug}.woff2`), woff2Bytes)

    cssBlocks.push(`@font-face {
  font-family: '${pole.familyName}';
  src: url('./${slug}.woff2') format('woff2');
  font-weight: ${step.weight};
  font-style: normal;
  font-display: swap;
}
`)

    const mode = step.t !== undefined ? `interpolée t=${step.t}` : 'master'
    console.log(
        `[build] ${pole.familyName} ${step.styleName} (${step.weight}, ${mode}) -> ${glyphs.length} glyphes | TTF ${(ttfBuffer.length / 1024).toFixed(1)} Ko | WOFF2 ${(woff2Bytes.length / 1024).toFixed(1)} Ko`
    )
}

for (const pole of Object.values(MONOLITHY_POLES)) {
    const lightGlyphs = getMonolithyGlyphs(MONOLITHY_MASTERS.light, pole)
    const boldGlyphs = getMonolithyGlyphs(MONOLITHY_MASTERS.bold, pole)

    for (const step of MONOLITHY_WEIGHT_STEPS) {
        const glyphs =
            step.weight === 300
                ? lightGlyphs
                : step.weight === 700
                  ? boldGlyphs
                  : interpolateGlyphs(lightGlyphs, boldGlyphs, step.t)
        await compileInstance(pole, step, glyphs)
    }
}

writeFileSync(resolve(releaseDir, 'monolithy.css'), cssBlocks.join('\n'), 'utf8')
console.log('[release] Bundle CSS généré -> font/release/monolithy.css')
