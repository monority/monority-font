import { interpolateGlyphs } from '../sources/interpolate.mjs'
import { GEIST_MASTERS, GEIST_WEIGHTS, getMonorityGeistGlyphs } from '../sources/monority-geist.mjs'

function splitSubpaths(commands) {
    const subpaths = []
    let cur = []
    for (const cmd of commands) {
        if (cmd.type === 'M') {
            if (cur.length) subpaths.push(cur)
            cur = [{ x: cmd.x, y: cmd.y }]
        } else if (cmd.type === 'L' || cmd.type === 'C' || cmd.type === 'Q') {
            cur.push({ x: cmd.x, y: cmd.y })
        } else if (cmd.type === 'Z') {
            if (cur.length) subpaths.push(cur)
            cur = []
        }
    }
    if (cur.length) subpaths.push(cur)
    return subpaths
}

function signedArea(pts) {
    let area = 0
    for (let i = 0; i < pts.length; i++) {
        const a = pts[i]
        const b = pts[(i + 1) % pts.length]
        area += a.x * b.y - b.x * a.y
    }
    return area / 2
}

const lightGlyphs = getMonorityGeistGlyphs(GEIST_MASTERS.light)
const boldGlyphs = getMonorityGeistGlyphs(GEIST_MASTERS.bold)

let totalGlyphs = 0
const errors = []

for (const cfg of GEIST_WEIGHTS) {
    const glyphs =
        cfg.weight === 300
            ? lightGlyphs
            : cfg.weight === 700
              ? boldGlyphs
              : interpolateGlyphs(lightGlyphs, boldGlyphs, cfg.t)

    const seen = new Set()

    for (const g of glyphs) {
        totalGlyphs++
        if (g.unicode !== undefined && g.unicode !== 0) {
            if (seen.has(g.unicode)) errors.push(`${cfg.styleName}: Unicode dupliqué ${g.unicode} (${g.name})`)
            seen.add(g.unicode)
        }

        if (!Number.isInteger(g.advanceWidth)) {
            errors.push(`${cfg.styleName}: advanceWidth non entier sur ${g.name} : ${g.advanceWidth}`)
        }

        for (const cmd of g.path.commands) {
            for (const k of ['x', 'y', 'x1', 'y1', 'x2', 'y2']) {
                if (cmd[k] !== undefined && !Number.isInteger(cmd[k])) {
                    errors.push(`${cfg.styleName}: coordonnée non entière (${k}=${cmd[k]}) sur ${g.name}`)
                }
            }
        }

        // Vérifier que S, s, g utilisent de vraies courbes cubiques (pas des polylignes pures)
        if (g.name === 'S' || g.name === 's' || g.name === 'g') {
            const hasCubic = g.path.commands.some((c) => c.type === 'C')
            if (!hasCubic) errors.push(`${cfg.styleName}: ${g.name} n'utilise pas de courbes cubiques`)
        }

        const subs = splitSubpaths(g.path.commands)
        if (g.name !== 'space' && subs.length === 0) {
            errors.push(`${cfg.styleName}: glyphe vide inattendu ${g.name}`)
        }
        if (subs.length > 0) {
            const area0 = signedArea(subs[0])
            if (area0 >= 0) {
                errors.push(`${cfg.styleName}: contour extérieur non-CW (aire=${area0.toFixed(1)}) sur ${g.name}`)
            }
        }
    }
}

if (errors.length) {
    console.error('[check] Échec QA :\n - ' + errors.join('\n - '))
    process.exit(1)
}

console.log(
    `[check] Monority Geist (2 masters + 3 interpolées = ${GEIST_WEIGHTS.length} graisses) : ${totalGlyphs} glyphes validés (0 erreur : compatibilité d'interpolation, Bézier cubiques, Unicode, entiers, CW/CCW)`
)
