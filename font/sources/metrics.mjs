import opentype from 'opentype.js'
import { emitSmoothCubics } from './curve-fit.mjs'

/**
 * Helpers géométriques et optiques pour les glyphes (coordonnées entières Y-up, 1000 UPM).
 * Convention de sens (winding order) :
 * - Contours extérieurs : sens horaire (CW) en Y-up.
 * - Contreformes (trous) : sens anti-horaire (CCW) en Y-up.
 */

const R = (v) => Math.round(v)

export function rectCW(path, x1, y1, x2, y2) {
    const a = R(x1), b = R(y1), c = R(x2), d = R(y2)
    path.moveTo(a, b)
    path.lineTo(a, d)
    path.lineTo(c, d)
    path.lineTo(c, b)
    path.close()
}

export function rectCCW(path, x1, y1, x2, y2) {
    const a = R(x1), b = R(y1), c = R(x2), d = R(y2)
    path.moveTo(a, b)
    path.lineTo(c, b)
    path.lineTo(c, d)
    path.lineTo(a, d)
    path.close()
}

export function poly(path, points) {
    if (!points.length) return
    path.moveTo(R(points[0][0]), R(points[0][1]))
    for (let i = 1; i < points.length; i++) {
        path.lineTo(R(points[i][0]), R(points[i][1]))
    }
    path.close()
}

/**
 * Superellipse / ovale optique (CW pour extérieur, CCW pour intérieur).
 * Coordonnées arrondies à l'entier pour un rendu CFF net sans tremblement.
 */
export function oval(path, cx, cy, rx, ry, { tension = 0.6, ccw = false } = {}) {
    const x = R(cx), y = R(cy), a = R(rx), b = R(ry)
    const kx = R(a * tension)
    const ky = R(b * tension)
    if (!ccw) {
        path.moveTo(x, y + b)
        path.curveTo(x + kx, y + b, x + a, y + ky, x + a, y)
        path.curveTo(x + a, y - ky, x + kx, y - b, x, y - b)
        path.curveTo(x - kx, y - b, x - a, y - ky, x - a, y)
        path.curveTo(x - a, y + ky, x - kx, y + b, x, y + b)
        path.close()
    } else {
        path.moveTo(x, y + b)
        path.curveTo(x - kx, y + b, x - a, y + ky, x - a, y)
        path.curveTo(x - a, y - ky, x - kx, y - b, x, y - b)
        path.curveTo(x + kx, y - b, x + a, y - ky, x + a, y)
        path.curveTo(x + a, y + ky, x + kx, y + b, x, y + b)
        path.close()
    }
}

export function createGlyph(name, unicode, advanceWidth, buildFn) {
    const path = new opentype.Path()
    buildFn(path)
    // Arrondir toutes les commandes du path à l'entier UPM pour un snapping CFF propre
    for (const cmd of path.commands) {
        if (cmd.x !== undefined) cmd.x = R(cmd.x)
        if (cmd.y !== undefined) cmd.y = R(cmd.y)
        if (cmd.x1 !== undefined) cmd.x1 = R(cmd.x1)
        if (cmd.y1 !== undefined) cmd.y1 = R(cmd.y1)
        if (cmd.x2 !== undefined) cmd.x2 = R(cmd.x2)
        if (cmd.y2 !== undefined) cmd.y2 = R(cmd.y2)
    }
    return new opentype.Glyph({
        name,
        unicode,
        advanceWidth: R(advanceWidth),
        path,
    })
}

export function buildNotdef(capHeight = 720) {
    return createGlyph('.notdef', 0, 560, (p) => {
        rectCW(p, 70, 0, 490, capHeight)
        rectCCW(p, 130, 60, 430, capHeight - 60)
    })
}

export function buildSpace(advanceWidth = 260) {
    return createGlyph('space', 32, advanceWidth, () => {})
}

/**
 * Génère un contour fermé CW à partir d'une épine centrale (liste de segments cubiques
 * [{ p0:[x,y], p1:[x,y], p2:[x,y], p3:[x,y] }, ...]) et d'une demi-épaisseur (constante ou fonction).
 * Garantit une épaisseur perpendiculaire uniforme sans pincement (idéal pour s / S).
 */
export function sampleSpinePoints(segments, halfW, stepsPerSeg = 14) {
    const evalCubic = (s, t) => {
        const u = 1 - t
        const tt = t * t, uu = u * u
        const uuu = uu * u, ttt = tt * t
        const x = uuu * s.p0[0] + 3 * uu * t * s.p1[0] + 3 * u * tt * s.p2[0] + ttt * s.p3[0]
        const y = uuu * s.p0[1] + 3 * uu * t * s.p1[1] + 3 * u * tt * s.p2[1] + ttt * s.p3[1]
        const dx = 3 * uu * (s.p1[0] - s.p0[0]) + 6 * u * t * (s.p2[0] - s.p1[0]) + 3 * tt * (s.p3[0] - s.p2[0])
        const dy = 3 * uu * (s.p1[1] - s.p0[1]) + 6 * u * t * (s.p2[1] - s.p1[1]) + 3 * tt * (s.p3[1] - s.p2[1])
        return { x, y, dx, dy }
    }

    const samples = []
    for (let si = 0; si < segments.length; si++) {
        const seg = segments[si]
        const start = si === 0 ? 0 : 1
        for (let i = start; i <= stepsPerSeg; i++) {
            const t = i / stepsPerSeg
            const globalT = (si + t) / segments.length
            samples.push({ ...evalCubic(seg, t), globalT })
        }
    }

    const leftPts = []
    const rightPts = []
    for (const pt of samples) {
        const len = Math.hypot(pt.dx, pt.dy) || 1
        const nx = -pt.dy / len
        const ny = pt.dx / len
        const w = typeof halfW === 'function' ? halfW(pt.globalT, nx, ny) : halfW
        leftPts.push([R(pt.x + nx * w), R(pt.y + ny * w)])
        rightPts.push([R(pt.x - nx * w), R(pt.y - ny * w)])
    }
    return { leftPts, rightPts }
}

export function strokeSpineCW(path, segments, halfW, stepsPerSeg = 4) {
    const { leftPts, rightPts } = sampleSpinePoints(segments, halfW, stepsPerSeg)
    emitSmoothCubics(path, leftPts, { startMove: true })
    emitSmoothCubics(path, rightPts.slice().reverse(), { startMove: false })
    path.close()
}
