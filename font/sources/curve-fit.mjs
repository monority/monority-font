/**
 * Ajustement de courbes de Bézier cubiques (Catmull-Rom -> Bézier cubique G1)
 * pour convertir des points échantillonnés (ex. décalage normal d'épine) en
 * vraies courbes cubiques lisses avec coordonnées entières UPM.
 */

const R = (v) => Math.round(v)

/**
 * Émet une séquence de points [x, y] sous forme de segments cubiques G1 continus
 * sur un `opentype.Path` (à partir du point courant ou via moveTo si startMove=true).
 */
export function emitSmoothCubics(path, points, { startMove = false, tension = 0.5 } = {}) {
    if (!points.length) return
    if (startMove) {
        path.moveTo(R(points[0][0]), R(points[0][1]))
    } else {
        path.lineTo(R(points[0][0]), R(points[0][1]))
    }
    if (points.length === 1) return
    if (points.length === 2) {
        path.lineTo(R(points[1][0]), R(points[1][1]))
        return
    }

    // Calcul des tangentes Catmull-Rom lissées aux points d'ancrage
    const tangents = points.map((pt, i) => {
        if (i === 0) {
            return [points[1][0] - pt[0], points[1][1] - pt[1]]
        }
        if (i === points.length - 1) {
            return [pt[0] - points[i - 1][0], pt[1] - points[i - 1][1]]
        }
        return [
            (points[i + 1][0] - points[i - 1][0]) * tension,
            (points[i + 1][1] - points[i - 1][1]) * tension,
        ]
    })

    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i]
        const p1 = points[i + 1]
        const t0 = tangents[i]
        const t1 = tangents[i + 1]
        const cp1x = R(p0[0] + t0[0] / 3)
        const cp1y = R(p0[1] + t0[1] / 3)
        const cp2x = R(p1[0] - t1[0] / 3)
        const cp2y = R(p1[1] - t1[1] / 3)
        path.curveTo(cp1x, cp1y, cp2x, cp2y, R(p1[0]), R(p1[1]))
    }
}
