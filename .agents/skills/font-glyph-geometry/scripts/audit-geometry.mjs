import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'

const require = createRequire(resolve(process.cwd(), 'package.json'))
const opentype = require('opentype.js')

const ttfPath = process.argv[2]
if (!ttfPath) {
    console.error('Usage: node audit-geometry.mjs <path-to-font.ttf>')
    process.exit(1)
}

const buf = readFileSync(ttfPath)
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))

const ROUND_LOWER = new Set(['a', 'b', 'c', 'd', 'e', 'g', 'o', 'p', 'q', 's'])
const ROUND_UPPER = new Set(['C', 'G', 'O', 'Q', 'S', 'U'])

const warnings = []
for (let i = 0; i < font.glyphs.length; i++) {
    const g = font.glyphs.get(i)
    if (!g.name || g.name === '.notdef' || g.name === 'space') continue
    const bb = g.getBoundingBox()
    const lsb = bb.x1
    const rsb = g.advanceWidth - bb.x2
    if (lsb < 12 || rsb < 12) {
        warnings.push(`${g.name}: sidebearing très serré (lsb=${Math.round(lsb)}, rsb=${Math.round(rsb)})`)
    }
    if (ROUND_LOWER.has(g.name) && bb.y1 > -8) {
        warnings.push(`${g.name}: overshoot bas faible (y1=${Math.round(bb.y1)})`)
    }
    if (ROUND_UPPER.has(g.name) && bb.y1 > -8) {
        warnings.push(`${g.name}: overshoot bas faible (y1=${Math.round(bb.y1)})`)
    }
}

console.log(`[audit-geometry] ${font.names.fontFamily?.en || ttfPath}: ${font.glyphs.length} glyphes analysés`)
if (warnings.length) {
    console.log(`[audit-geometry] ${warnings.length} avertissement(s) :\n - ` + warnings.join('\n - '))
} else {
    console.log('[audit-geometry] 0 avertissement optique (sidebearings & overshoots OK)')
}
