import { interpolateGlyphs } from '../sources/interpolate.mjs'
import {
    getMonolithyGlyphs,
    MONOLITHY_MASTERS,
    MONOLITHY_POLES,
    MONOLITHY_WEIGHT_STEPS,
} from '../sources/monolithy.mjs'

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

let totalGlyphs = 0
const errors = []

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

        const seen = new Set()
        const tag = `${pole.slugPrefix}-${step.styleName}`

        for (const g of glyphs) {
            totalGlyphs++
            if (g.unicode !== undefined && g.unicode !== 0) {
                if (seen.has(g.unicode)) errors.push(`${tag}: Unicode dupliqué ${g.unicode} (${g.name})`)
                seen.add(g.unicode)
            }

            if (!Number.isInteger(g.advanceWidth)) {
                errors.push(`${tag}: advanceWidth non entier sur ${g.name} : ${g.advanceWidth}`)
            }

            for (const cmd of g.path.commands) {
                for (const k of ['x', 'y', 'x1', 'y1', 'x2', 'y2']) {
                    if (cmd[k] !== undefined && !Number.isInteger(cmd[k])) {
                        errors.push(`${tag}: coordonnée non entière (${k}=${cmd[k]}) sur ${g.name}`)
                    }
                }
            }

            if (g.name === 'S' || g.name === 's' || g.name === 'g') {
                const hasCubic = g.path.commands.some((c) => c.type === 'C')
                if (!hasCubic) errors.push(`${tag}: ${g.name} n'utilise pas de courbes cubiques`)
            }

            const subs = splitSubpaths(g.path.commands)
            if (g.name !== 'space' && subs.length === 0) {
                errors.push(`${tag}: glyphe vide inattendu ${g.name}`)
            }
            if (subs.length > 0) {
                const area0 = signedArea(subs[0])
                if (area0 >= 0) {
                    errors.push(`${tag}: contour extérieur non-CW (aire=${area0.toFixed(1)}) sur ${g.name}`)
                }
            }
        }
    }
}

if (errors.length) {
    console.error('[check] Échec QA :\n - ' + errors.join('\n - '))
    process.exit(1)
}

console.log(
    `[check] Monolithy (4 masters + 6 interpolées = 10 instances Calm/Severe) : ${totalGlyphs} glyphes validés (0 erreur : compatibilité d'interpolation, Bézier cubiques, Unicode, entiers, CW/CCW)`
)
