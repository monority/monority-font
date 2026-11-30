import { emitSmoothCubics } from './curve-fit.mjs'
import { GEIST_MASTERS, getMonorityGeistGlyphs } from './monority-geist.mjs'
import { createGlyph, oval, poly, rectCW, sampleSpinePoints, strokeSpineCW } from './metrics.mjs'

/**
 * MONOLITHY — Nouvelle identité « Clean Industrial / Dystopian Pro »
 * - Proportions calibrées sur Geist + Lato (x-height 0.74, o w/h ≈ 0.90, H 724, O 768, chiffres 620)
 * - Reset complet des gimmicks : zéro entaille pochoir, zéro coupe oblique 24°, zéro cran brutal
 * - Personnalité sérieuse & froide : terminaisons 90° orthogonales, squircle industriel tendu,
 *   M vertical monumental, R à jambe droite autoritaire, G sans éperon, 0 à noyau optique en Display.
 * - 4 masters compatibles (Light/Bold × Base/Display) -> 10 instances (1 220 glyphes).
 */
export const MONOLITHY_POLES = {
    calm: {
        id: 'calm',
        familyName: 'Monolithy',
        slugPrefix: 'Monolithy-Calm',
        squircleT: 0.68,
        inkTrap: 0.08,
        dottedZero: false,
        barRatio: 0.87,
    },
    severe: {
        id: 'severe',
        familyName: 'Monolithy Display',
        slugPrefix: 'Monolithy-Severe',
        squircleT: 0.75,
        inkTrap: 0.12,
        dottedZero: true,
        barRatio: 0.84,
    },
}

export const MONOLITHY_MASTERS = {
    light: {
        ...GEIST_MASTERS.light,
        familyName: 'Monolithy',
        styleName: 'Light',
        weight: 300,
        capHeight: 720,
        xHeight: 530, // 0.736 × cap (entre Lato 0.707 et Geist 0.746)
        stem: 64,
        hBar: 56,
        capStem: 70,
        capBar: 62,
        overshoot: 16,
    },
    bold: {
        ...GEIST_MASTERS.bold,
        familyName: 'Monolithy',
        styleName: 'Bold',
        weight: 700,
        capHeight: 720,
        xHeight: 540, // 0.750 × cap
        stem: 136,
        hBar: 118,
        capStem: 146,
        capBar: 126,
        overshoot: 16,
    },
}

export const MONOLITHY_WEIGHT_STEPS = [
    { styleName: 'Light', weight: 300 },
    { styleName: 'Regular', weight: 400, t: 0.25 },
    { styleName: 'Medium', weight: 500, t: 0.5 },
    { styleName: 'SemiBold', weight: 600, t: 0.75 },
    { styleName: 'Bold', weight: 700 },
]

export function getMonolithyGlyphs(weightCfg, pole = MONOLITHY_POLES.calm) {
    const H = Math.round(weightCfg.stem * pole.barRatio)
    const CH = Math.round(weightCfg.capStem * pole.barRatio)
    const tunedCfg = { ...weightCfg, hBar: H, capBar: CH, tension: pole.squircleT }
    const baseGlyphs = getMonorityGeistGlyphs(tunedCfg)

    const {
        capHeight: C,
        xHeight: X,
        stem: S,
        capStem: CS,
        overshoot: OV,
        descender: D,
    } = tunedCfg

    const asc = C + 36 // 756
    const desc = D + 15 // -205
    const T = pole.squircleT
    const diagW = (dx, dy, thick) => Math.round((thick * Math.hypot(dx, dy)) / Math.max(1, Math.abs(dy)))

    const overrides = new Map()
    const builders = new Map()
    const setGlyph = (name, unicode, advanceWidth, buildFn) => {
        builders.set(name, { advanceWidth, buildFn })
        overrides.set(name, createGlyph(name, unicode, advanceWidth, buildFn))
    }

    // Helper : arche fluide G1/G2 (micro-ink-trap optique uniquement, aucun cran visible)
    const drawCleanArch = (p, xL, r, hasAsc = false) => {
        const xIn = xL + S
        const top = X + OV
        const joinY = Math.round(X * 0.72) - Math.round(S * pole.inkTrap)
        const yTurn = Math.round(X * 0.60)
        const peak = Math.round(xIn + (r - xIn) * 0.52)
        const inPeak = peak - Math.round(S * 0.06)
        const kY = (top - yTurn) * T
        const inKY = (top - H - yTurn) * T

        p.moveTo(xL, hasAsc ? asc : X)
        p.lineTo(xIn, hasAsc ? asc : X)
        p.lineTo(xIn, joinY)
        p.curveTo(xIn, joinY + (top - joinY) * T, peak - (peak - xIn) * T, top, peak, top)
        p.curveTo(peak + (r - peak) * T, top, r, yTurn + kY, r, yTurn)
        p.lineTo(r, 0)
        p.lineTo(r - S, 0)
        p.lineTo(r - S, yTurn)
        p.curveTo(r - S, yTurn + inKY, inPeak + (r - S - inPeak) * T, top - H, inPeak, top - H)
        p.curveTo(inPeak - (inPeak - xIn) * T, top - H, xIn, yTurn + inKY, xIn, yTurn)
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()
    }

    // Helper : b / d / p / q avec panses généreuses (o w/h ≈ 0.90) et jonctions fluides
    const setBowlStem = (name, unicode, { isRight, hasAsc, hasDesc }) => {
        const adv = 602, sb = 58
        const top = X + OV, bot = -OV
        const cy = X / 2, ry = cy + OV
        const ky = ry * T
        const yTop = hasAsc ? asc : X
        const yBot = hasDesc ? desc : 0
        const yJTop = Math.round(X * 0.80)
        const yJBot = Math.round(X * 0.20)

        setGlyph(name, unicode, adv, (p) => {
            const xL = isRight ? adv - sb - S : sb
            const xR = xL + S
            const bL = isRight ? sb - 4 : xR
            const bR = isRight ? xL : adv - sb + 4

            if (!isRight) {
                const cx = (xR + bR) / 2
                const kx = (bR - cx) * T
                p.moveTo(xL, yTop)
                p.lineTo(xR, yTop)
                p.lineTo(xR, yJTop)
                p.curveTo(xR + 10, yJTop + (top - yJTop) * T, cx - kx * 0.86, top, cx, top)
                p.curveTo(cx + kx, top, bR, cy + ky, bR, cy)
                p.curveTo(bR, cy - ky, cx + kx, bot, cx, bot)
                p.curveTo(cx - kx * 0.86, bot, xR + 10, yJBot - (yJBot - bot) * T, xR, yJBot)
                p.lineTo(xR, yBot)
                p.lineTo(xL, yBot)
                p.close()
                oval(p, cx, cy, Math.max(44, (bR - S - xR) / 2), ry - H, { tension: Math.min(0.76, T + 0.01), ccw: true })
            } else {
                const cx = (bL + xL) / 2
                const kx = (cx - bL) * T
                p.moveTo(xL, yTop)
                p.lineTo(xR, yTop)
                p.lineTo(xR, yBot)
                p.lineTo(xL, yBot)
                p.lineTo(xL, yJBot)
                p.curveTo(xL - 10, yJBot - (yJBot - bot) * T, cx + kx * 0.86, bot, cx, bot)
                p.curveTo(cx - kx, bot, bL, cy - ky, bL, cy)
                p.curveTo(bL, cy + ky, cx - kx, top, cx, top)
                p.curveTo(cx + kx * 0.86, top, xL - 10, yJTop + (top - yJTop) * T, xL, yJTop)
                p.close()
                oval(p, cx, cy, Math.max(44, (xL - (bL + S)) / 2), ry - H, { tension: Math.min(0.76, T + 0.01), ccw: true })
            }
        })
    }

    // =========================================================================
    // 1. CAPITALES (Ampleur Geist/Lato, terminaisons 90° propres, zéro gimmick)
    // =========================================================================

    setGlyph('A', 65, 690, (p) => {
        const mid = 345, l = 40, r = 650
        const barY = Math.round(C * 0.28), h2 = Math.round(CH / 2)
        const sw = diagW(mid - l, C, CS * 0.94)
        const topHalf = Math.round(CS * 0.56)
        poly(p, [
            [mid - topHalf, C], [mid + topHalf, C], [r, 0], [r - sw, 0],
            [496, barY - h2], [194, barY - h2], [l + sw, 0], [l, 0],
        ])
        poly(p, [[mid, C - Math.round(CH * 1.45)], [226, barY + h2], [464, barY + h2]])
    })

    setGlyph('C', 67, 710, (p) => {
        const cx = 382, cy = C / 2
        const l = 58, r = 658
        const top = C + OV, bot = -OV, ry = C / 2 + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + CS, inR = r - CS
        const inKx = (cx - inL) * T, inKy = (ry - CH) * T

        p.moveTo(cx, top)
        p.curveTo(cx + (r - cx) * T * 0.92, top, r, cy + ky * 0.85, r, C - 196)
        p.lineTo(inR, C - 196)
        p.curveTo(inR - 6, cy + inKy * 0.8, cx + (inR - cx) * T * 0.88, top - CH, cx, top - CH)
        p.curveTo(cx - inKx, top - CH, inL, cy + inKy, inL, cy)
        p.curveTo(inL, cy - inKy, cx - inKx, bot + CH, cx, bot + CH)
        p.curveTo(cx + (inR - cx) * T * 0.88, bot + CH, inR - 6, cy - inKy * 0.8, inR, 196)
        p.lineTo(r, 196)
        p.curveTo(r, cy - ky * 0.85, cx + (r - cx) * T * 0.92, bot, cx, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.close()
    })

    setGlyph('D', 68, 725, (p) => {
        const xL = 68, xIn = xL + CS, r = 664
        const cy = C / 2, kY = cy * T
        p.moveTo(xL, C)
        p.lineTo(366, C)
        p.curveTo(366 + (r - 366) * T, C, r, cy + kY, r, cy)
        p.curveTo(r, cy - kY, 366 + (r - 366) * T, 0, 366, 0)
        p.lineTo(xL, 0)
        p.close()

        const inR = r - CS, inKY = (cy - CH) * T
        p.moveTo(362, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, CH)
        p.lineTo(362, CH)
        p.curveTo(362 + (inR - 362) * T, CH, inR, cy - inKY, inR, cy)
        p.curveTo(inR, cy + inKY, 362 + (inR - 362) * T, C - CH, 362, C - CH)
        p.close()
    })

    setGlyph('E', 69, 585, (p) => {
        const xL = 68, xIn = xL + CS, r = 528
        const midY = Math.round(C * 0.52), h2 = Math.round(CH / 2)
        poly(p, [
            [xL, C], [r, C], [r, C - CH], [xIn, C - CH],
            [xIn, midY + h2], [r - 44, midY + h2], [r - 44, midY - h2], [xIn, midY - h2],
            [xIn, CH], [r + 4, CH], [r + 4, 0], [xL, 0],
        ])
    })

    setGlyph('F', 70, 545, (p) => {
        const xL = 68, xIn = xL + CS, r = 504
        const midY = Math.round(C * 0.52), h2 = Math.round(CH / 2)
        poly(p, [
            [xL, C], [r, C], [r, C - CH], [xIn, C - CH],
            [xIn, midY + h2], [r - 52, midY + h2], [r - 52, midY - h2], [xIn, midY - h2],
            [xIn, 0], [xL, 0],
        ])
    })

    // G : propre, sans éperon, barre horizontale nette 90°
    setGlyph('G', 71, 755, (p) => {
        const cx = 388, cy = C / 2
        const l = 58, r = 696
        const top = C + OV, bot = -OV, ry = C / 2 + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + CS, inR = r - CS
        const inKx = (cx - inL) * T, inKy = (ry - CH) * T
        const barY = Math.round(C * 0.44)

        p.moveTo(cx, top)
        p.curveTo(cx + (r - cx) * T * 0.92, top, r, cy + ky * 0.85, r - 8, C - 196)
        p.lineTo(inR - 8, C - 196)
        p.curveTo(inR - 12, cy + inKy * 0.82, cx + (inR - cx) * T * 0.88, top - CH, cx, top - CH)
        p.curveTo(cx - inKx, top - CH, inL, cy + inKy, inL, cy)
        p.curveTo(inL, cy - inKy, cx - inKx, bot + CH, cx, bot + CH)
        p.curveTo(cx + (inR - cx) * T * 0.9, bot + CH, inR, 128, inR, barY - CH)
        p.lineTo(394, barY - CH)
        p.lineTo(394, barY)
        p.lineTo(r, barY)
        p.lineTo(r, 0)
        p.lineTo(inR, 0)
        p.lineTo(inR, 76)
        p.curveTo(inR - 36, 16, cx + (r - cx) * 0.42, bot, cx, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.close()
    })

    // H : ample (724, entre Geist 713 et Lato 756), 100 % solide et autoritaire
    setGlyph('H', 72, 724, (p) => {
        const lL = 68, lR = lL + CS
        const rR = 656, rL = rR - CS
        const midY = Math.round(C * 0.52), h2 = Math.round(CH / 2)
        poly(p, [
            [lL, C], [lR, C], [lR, midY + h2], [rL, midY + h2], [rL, C], [rR, C],
            [rR, 0], [rL, 0], [rL, midY - h2], [lR, midY - h2], [lR, 0], [lL, 0],
        ])
    })

    // K : étrier suisse précis
    setGlyph('K', 75, 650, (p) => {
        const xL = 68, xIn = xL + CS, r = 598
        const joinY = Math.round(C * 0.42)
        const sw = diagW(r - xIn, C - joinY, CS * 0.94)
        const legX = Math.round(xIn + (r - xIn) * 0.34)
        const legY = joinY + Math.round((C - joinY) * 0.24)
        poly(p, [
            [xL, C], [xIn, C], [xIn, joinY + 62],
            [r - sw, C], [r, C],
            [legX + Math.round(sw * 0.55), legY],
            [r + 8, 0], [r + 8 - sw, 0],
            [legX - Math.round(sw * 0.22), legY - 56],
            [xIn, joinY - 62], [xIn, 0], [xL, 0],
        ])
    })

    setGlyph('L', 76, 535, (p) => {
        const xL = 68, xR = xL + CS
        poly(p, [[xL, C], [xR, C], [xR, CH], [492, CH], [492, 0], [xL, 0]])
    })

    // M : vertical et monumental (V central propre jusqu'à la base)
    setGlyph('M', 77, 830, (p) => {
        const lL = 64, lR = lL + CS, rR = 766, rL = rR - CS, mid = 415
        const apexW = Math.round(CS * 0.56)
        const sw = diagW(mid - lL, C, CS * 0.92)
        poly(p, [
            [lL, C], [lL + sw, C], [mid, Math.round(CH * 1.45)], [rR - sw, C], [rR, C],
            [rR, 0], [rL, 0], [rL, Math.round(C * 0.78)],
            [mid + Math.round(apexW / 2), 0], [mid - Math.round(apexW / 2), 0],
            [lR, Math.round(C * 0.78)], [lR, 0], [lL, 0],
        ])
    })

    // O : ample (768, entre Geist 739 et Lato 798), squircle industriel propre
    setGlyph('O', 79, 768, (p) => {
        const cx = 384, cy = C / 2, rx = 326, ry = C / 2 + OV
        oval(p, cx, cy, rx, ry, { tension: T })
        oval(p, cx, cy, rx - CS, ry - CH, { tension: Math.min(0.76, T + 0.01), ccw: true })
    })

    setGlyph('Q', 81, 774, (p) => {
        const cx = 384, cy = C / 2, rx = 326, ry = C / 2 + OV
        const kx = rx * T, ky = ry * T
        p.moveTo(cx, cy + ry)
        p.curveTo(cx + kx, cy + ry, cx + rx, cy + ky, cx + rx, cy)
        p.curveTo(cx + rx, cy - ky * 0.72, cx + rx * 0.76, cy - ry * 0.72, cx + 210, cy - ry + 64)
        p.lineTo(690, -56)
        p.lineTo(594, -56)
        p.lineTo(494, cy - ry + 14)
        p.curveTo(cx + 68, cy - ry, cx + 32, cy - ry, cx, cy - ry)
        p.curveTo(cx - kx, cy - ry, cx - rx, cy - ky, cx - rx, cy)
        p.curveTo(cx - rx, cy + ky, cx - kx, cy + ry, cx, cy + ry)
        p.close()
        oval(p, cx, cy, rx - CS, ry - CH, { tension: Math.min(0.76, T + 0.01), ccw: true })
    })

    // R : solide, autoritaire, jambe droite tendue (zéro entaille pochoir)
    setGlyph('R', 82, 665, (p) => {
        const xL = 68, xIn = xL + CS
        const bowlBot = Math.round(C * 0.44), r = 574
        const legW = diagW(610 - 332, bowlBot, CS * 0.96)
        const midB = Math.round((C + bowlBot) / 2)
        const kB = ((C - bowlBot) / 2) * T
        const inKB = Math.max(20, ((C - CH - (bowlBot + CH)) / 2) * T)

        p.moveTo(xL, C)
        p.lineTo(362, C)
        p.curveTo(362 + (r - 362) * T, C, r, midB + kB, r, midB)
        p.curveTo(r, midB - kB, 362 + (r - 362) * T, bowlBot, 424, bowlBot)
        p.lineTo(610, 0)
        p.lineTo(610 - legW, 0)
        p.lineTo(332, bowlBot)
        p.lineTo(xIn, bowlBot)
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()

        p.moveTo(356, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, bowlBot + CH)
        p.lineTo(356, bowlBot + CH)
        p.curveTo(356 + (r - CS - 356) * T, bowlBot + CH, r - CS, midB - inKB, r - CS, midB)
        p.curveTo(r - CS, midB + inKB, 356 + (r - CS - 356) * T, C - CH, 356, C - CH)
        p.close()
    })

    setGlyph('T', 84, 610, (p) => {
        const mid = 305, xL = Math.round(mid - CS / 2), xR = xL + CS
        poly(p, [[32, C], [578, C], [578, C - CH], [xR, C - CH], [xR, 0], [xL, 0], [xL, C - CH], [32, C - CH]])
    })

    setGlyph('U', 85, 710, (p) => {
        const l = 68, r = 642, cx = 355, bot = -OV, yTurn = Math.round(C * 0.36)
        const kY = (yTurn - bot) * T, inKY = (yTurn - bot - CH) * T
        const kx = (cx - l) * T, inKx = (cx - (l + CS)) * T
        p.moveTo(l, C)
        p.lineTo(l + CS, C)
        p.lineTo(l + CS, yTurn)
        p.curveTo(l + CS, yTurn - inKY, cx - inKx, bot + CH, cx, bot + CH)
        p.curveTo(cx + inKx, bot + CH, r - CS, yTurn - inKY, r - CS, yTurn)
        p.lineTo(r - CS, C)
        p.lineTo(r, C)
        p.lineTo(r, yTurn)
        p.curveTo(r, yTurn - kY, cx + kx, bot, cx, bot)
        p.curveTo(cx - kx, bot, l, yTurn - kY, l, yTurn)
        p.close()
    })

    setGlyph('Z', 90, 595, (p) => {
        const l = 52, r = 543
        const sw = diagW(r - l, C - 2 * CH, CS * 0.96)
        poly(p, [
            [l, C], [r, C], [r, C - CH], [l + sw, CH], [r, CH],
            [r, 0], [l, 0], [l, CH], [r - sw, C - CH], [l, C - CH],
        ])
    })

    // =========================================================================
    // 2. MINUSCULES (Proportions Geist + Lato : o w/h ≈ 0.90, n 588, ouvertures nettes)
    // =========================================================================

    // a : double étage équilibré et ouvert (chasse 556, proche Geist 551)
    setGlyph('a', 97, 556, (p) => {
        const l = 50, r = 498, xIn = r - S
        const top = X + OV, bot = -OV
        const bTop = Math.round(X * 0.57)
        const midX = Math.round((l + r) * 0.51)
        const archTurn = Math.round(X * 0.64)
        const bMidY = bTop / 2
        const bRx = (xIn - l) / 2
        const bCx = (l + xIn) / 2
        const hookTop = X - Math.round(H * 0.92)
        const hookBot = hookTop - Math.round(H * 0.42)

        p.moveTo(l + 16, hookTop)
        p.curveTo(l + 44, top - 10, midX - (midX - l) * T * 0.6, top, midX, top)
        p.curveTo(midX + (r - midX) * T, top, r, archTurn + (top - archTurn) * T, r, archTurn)
        p.lineTo(r, 0)
        p.lineTo(xIn, 0)
        p.lineTo(xIn, 40)
        p.curveTo(xIn - bRx * 0.35, bot, bCx + bRx * T * 0.5, bot, bCx, bot)
        p.curveTo(bCx - bRx * T, bot, l, bMidY - bMidY * T, l, bMidY)
        p.curveTo(l, bMidY + bMidY * T, bCx - bRx * T * 0.8, bTop + 18, Math.min(xIn - 8, bCx + 24), bTop + 18)
        p.lineTo(xIn, bTop + 18)
        p.lineTo(xIn, archTurn)
        p.curveTo(xIn, archTurn + (top - H - archTurn) * T, midX + (xIn - midX) * T, top - H, midX - 4, top - H)
        p.curveTo(midX - (midX - l) * T * 0.6, top - H, l + 16 + S, hookTop - 6, l + 16 + S, hookBot)
        p.lineTo(l + 16, hookBot)
        p.close()

        oval(p, bCx, bMidY, Math.max(40, (xIn - (l + S)) / 2), Math.max(36, (bTop - 2 * H + 28) / 2), { tension: Math.min(0.76, T), ccw: true })
    })

    setBowlStem('b', 98, { isRight: false, hasAsc: true, hasDesc: false })
    setBowlStem('d', 100, { isRight: true, hasAsc: true, hasDesc: false })
    setBowlStem('p', 112, { isRight: false, hasAsc: false, hasDesc: true })
    setBowlStem('q', 113, { isRight: true, hasAsc: false, hasDesc: true })

    // c : ouverture généreuse, terminaisons horizontales 90° propres
    setGlyph('c', 99, 535, (p) => {
        const l = 50, r = 490, cx = 286
        const top = X + OV, bot = -OV
        const cy = X / 2, ry = cy + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + S, inR = r - S
        const inKx = (cx - inL) * T, inKy = (ry - H) * T
        const ap = 148
        p.moveTo(cx, top)
        p.curveTo(cx + (r - cx) * T * 0.9, top, r, cy + ky * 0.85, r, X - ap)
        p.lineTo(inR, X - ap)
        p.curveTo(inR - 6, cy + inKy * 0.8, cx + (inR - cx) * T * 0.85, top - H, cx, top - H)
        p.curveTo(cx - inKx, top - H, inL, cy + inKy, inL, cy)
        p.curveTo(inL, cy - inKy, cx - inKx, bot + H, cx, bot + H)
        p.curveTo(cx + (inR - cx) * T * 0.85, bot + H, inR - 6, cy - inKy * 0.8, inR, ap)
        p.lineTo(r, ap)
        p.curveTo(r, cy - ky * 0.85, cx + (r - cx) * T * 0.9, bot, cx, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.close()
    })

    // e : chasse 568 (proche Geist 561), ouverture claire, barre nette 90°
    setGlyph('e', 101, 568, (p) => {
        const l = 50, r = 518, cx = (l + r) / 2
        const top = X + OV, bot = -OV
        const cy = X / 2, ry = cy + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + S, inR = r - S
        const inKx = (cx - inL) * T
        const barY = Math.round(X * 0.49)

        p.moveTo(cx, top)
        p.curveTo(cx + kx, top, r, cy + ky * 0.78, r, barY - 22)
        p.lineTo(inL, barY - 22)
        p.curveTo(inL + 4, cy - (cy - H) * T * 0.7, cx - inKx * 0.85, bot + H, cx + 6, bot + H)
        p.curveTo(cx + (inR - cx) * T * 0.9, bot + H, inR - 14, bot + H + 50, inR - 4, 126)
        p.lineTo(r - 4, 108)
        p.curveTo(r - 22, 24, cx + kx * 0.9, bot, cx + 4, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.close()

        const upBot = barY + H - 22
        const upKy = (top - H - upBot) * T
        p.moveTo(cx, top - H)
        p.curveTo(cx - inKx, top - H, inL, upBot + upKy, inL, upBot)
        p.lineTo(inR, upBot)
        p.curveTo(inR, upBot + upKy, cx + inKx, top - H, cx, top - H)
        p.close()
    })

    // f : sobre et orthogonal 90°
    setGlyph('f', 102, 340, (p) => {
        const xL = 104, xR = xL + S, top = asc + 8, barR = 316
        p.moveTo(266, top)
        p.lineTo(316, top)
        p.lineTo(316, top - 68)
        p.lineTo(xR + 26, top - 68)
        p.curveTo(xR + 8, top - 68, xR, top - 88, xR, top - 136)
        p.lineTo(xR, X)
        p.lineTo(barR, X)
        p.lineTo(barR, X - H)
        p.lineTo(xR, X - H)
        p.lineTo(xR, 0)
        p.lineTo(xL, 0)
        p.lineTo(xL, X - H)
        p.lineTo(26, X - H)
        p.lineTo(26, X)
        p.lineTo(xL, X)
        p.lineTo(xL, top - 132)
        p.curveTo(xL, top - 30, 168, top, 266, top)
        p.close()
    })

    // g : simple étage généreux + queue fluide arrondie terminée proprement à l'horizontale
    setGlyph('g', 103, 594, (p) => {
        const l = 50, r = 536, xIn = r - S
        const top = X + OV, bot = -OV
        const cy = X / 2, ry = cy + OV
        const cx = (l + xIn) / 2
        const kx = (cx - l) * T, ky = ry * T
        const tailBot = desc + 10

        p.moveTo(xIn, X)
        p.lineTo(r, X)
        p.lineTo(r, tailBot + Math.round(H * 1.55))
        p.curveTo(r, tailBot + 24, r - 88, tailBot, 278, tailBot)
        p.curveTo(176, tailBot, 114, tailBot + 24, 84, tailBot + 72)
        p.lineTo(84 + Math.round(S * 0.78), tailBot + 72 + Math.round(H * 0.72))
        p.curveTo(156, tailBot + H + 8, 210, tailBot + H, 278, tailBot + H)
        p.curveTo(xIn - 20, tailBot + H, xIn, tailBot + H + 34, xIn, tailBot + H + 88)
        p.lineTo(xIn, 78)
        p.curveTo(xIn - 24, 14, cx + kx * 0.7, bot, cx, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.curveTo(cx + kx * 0.7, top, xIn - 24, X - 18, xIn, X - 72)
        p.close()

        oval(p, cx, cy, Math.max(42, (xIn - (l + S)) / 2), ry - H, { tension: Math.min(0.76, T + 0.01), ccw: true })
    })

    setGlyph('h', 104, 588, (p) => drawCleanArch(p, 58, 530, true))

    setGlyph('k', 107, 520, (p) => {
        const xL = 58, xIn = xL + S, r = 482
        const midY = Math.round(X * 0.44)
        const wArm = diagW(r - xIn - 32, X - midY, S * 0.94)
        const legX = Math.round(xIn + (r - xIn) * 0.34)
        const legY = midY + Math.round((X - midY) * 0.24)
        poly(p, [
            [xL, asc], [xIn, asc], [xIn, midY + 48],
            [r - wArm, X], [r, X],
            [legX + Math.round(wArm * 0.55), legY],
            [r + 8, 0], [r + 8 - wArm, 0],
            [legX - Math.round(wArm * 0.22), legY - 46],
            [xIn, midY - 56], [xIn, 0], [xL, 0],
        ])
    })

    // m : arches fluides coordonnées à n / h
    setGlyph('m', 109, 880, (p) => {
        const xL = 58, xIn = xL + S, r = 822
        const midL = Math.round((xL + r - S) / 2), midR = midL + S
        const midJoin = Math.round((midL + midR) / 2)
        const top = X + OV
        const yTurn = Math.round(X * 0.60)
        const joinM = Math.round(X * 0.72) - Math.round(S * pole.inkTrap)
        const arch1 = Math.round((xIn + midL) * 0.52)
        const arch2 = Math.round((midR + r) * 0.52)
        const kY = (top - yTurn) * T, inKY = (top - H - yTurn) * T

        p.moveTo(xL, X)
        p.lineTo(xIn, X)
        p.lineTo(xIn, joinM)
        p.curveTo(xIn, joinM + (top - joinM) * T, arch1 - (arch1 - xIn) * T, top, arch1, top)
        p.curveTo(arch1 + (midJoin - arch1) * T, top, midJoin, joinM + (top - joinM) * T, midJoin, joinM)
        p.curveTo(midJoin, joinM + (top - joinM) * T, arch2 - (arch2 - midJoin) * T, top, arch2, top)
        p.curveTo(arch2 + (r - arch2) * T, top, r, yTurn + kY, r, yTurn)
        p.lineTo(r, 0)
        p.lineTo(r - S, 0)
        p.lineTo(r - S, yTurn)
        p.curveTo(r - S, yTurn + inKY, arch2 + (r - S - arch2) * T, top - H, arch2 - 4, top - H)
        p.curveTo(arch2 - (arch2 - midR) * T, top - H, midR, yTurn + inKY, midR, yTurn)
        p.lineTo(midR, 0)
        p.lineTo(midL, 0)
        p.lineTo(midL, yTurn)
        p.curveTo(midL, yTurn + inKY, arch1 + (midL - arch1) * T, top - H, arch1 - 4, top - H)
        p.curveTo(arch1 - (arch1 - xIn) * T, top - H, xIn, yTurn + inKY, xIn, yTurn)
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()
    })

    // n : chasse 588 (pile sur Geist 581)
    setGlyph('n', 110, 588, (p) => drawCleanArch(p, 58, 530, false))

    // o : chasse 590, w/h ≈ 0.90 (pile entre Geist 0.875 et Lato 0.926 !)
    setGlyph('o', 111, 590, (p) => {
        const cx = 295, cy = X / 2, rx = 252, ry = X / 2 + OV
        oval(p, cx, cy, rx, ry, { tension: T })
        oval(p, cx, cy, rx - S, ry - H, { tension: Math.min(0.76, T + 0.01), ccw: true })
    })

    // r : terminal horizontal net 90°
    setGlyph('r', 114, 370, (p) => {
        const xL = 58, xIn = xL + S, r = 348
        const top = X + OV, archW = r - xIn
        p.moveTo(xL, X)
        p.lineTo(xIn, X)
        p.lineTo(xIn, Math.round(X * 0.72))
        p.curveTo(xIn, top - 14, xIn + archW * 0.44, top, r - 18, top)
        p.lineTo(r, top)
        p.lineTo(r, top - H)
        p.curveTo(r - 24, top - H, r - 32, top - H, r - 42, top - H)
        p.curveTo(xIn + archW * 0.35, top - H, xIn, Math.round(X * 0.65), xIn, Math.round(X * 0.56))
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()
    })

    // s : épine cubique tendue et équilibrée
    setGlyph('s', 115, 505, (p) => {
        const cx = 252, top = X + OV - H * 0.5, bot = -OV + H * 0.5
        const midY = Math.round(X * 0.49)
        const rX = 448 - S * 0.46, lX = 56 + S * 0.46
        const topCY = Math.round((midY + top) / 2) + 8
        const botCY = Math.round((bot + midY) / 2) - 8
        const kx = (rX - cx) * T
        const segs = [
            { p0: [rX, X - 122], p1: [rX, top - (top - (X - 122)) * (1 - T)], p2: [cx + kx * 0.9, top], p3: [cx, top] },
            { p0: [cx, top], p1: [cx - kx * 0.95, top], p2: [lX, top - (top - topCY) * (1 - T)], p3: [lX, topCY] },
            { p0: [lX, topCY], p1: [lX, midY + 42], p2: [rX + 6, midY - 42], p3: [rX + 6, botCY] },
            { p0: [rX + 6, botCY], p1: [rX + 6, bot + (botCY - bot) * (1 - T)], p2: [cx + kx * 0.95, bot], p3: [cx, bot] },
            { p0: [cx, bot], p1: [cx - kx * 0.9, bot], p2: [lX - 4, bot + (132 - bot) * (1 - T)], p3: [lX - 4, 132] },
        ]
        strokeSpineCW(p, segs, (_t, nx) => (H * 0.49) * (1 - Math.abs(nx)) + (S * 0.46) * Math.abs(nx))
    })

    // t : sommet plat orthogonal 90°, proportions propres
    setGlyph('t', 116, 370, (p) => {
        const xL = 122, xR = xL + S, top = C - 48, barR = 342
        p.moveTo(xL, top)
        p.lineTo(xR, top)
        p.lineTo(xR, X)
        p.lineTo(barR, X)
        p.lineTo(barR, X - H)
        p.lineTo(xR, X - H)
        p.lineTo(xR, 124)
        p.curveTo(xR, 74, xR + 28, 64, barR - 14, 64)
        p.lineTo(barR + 8, 64)
        p.lineTo(barR + 8, -10)
        p.curveTo(barR - 38, -14, xR + 28, -14, xR + 12, -14)
        p.curveTo(xL + 22, -14, xL, 34, xL, 124)
        p.lineTo(xL, X - H)
        p.lineTo(26, X - H)
        p.lineTo(26, X)
        p.lineTo(xL, X)
        p.close()
    })

    // u : miroir fluide de n (chasse 588)
    setGlyph('u', 117, 588, (p) => {
        const xL = 58, r = 530, rIn = r - S, bot = -OV
        const yTurn = Math.round(X * 0.40)
        const joinY = Math.round(X * 0.28) + Math.round(S * pole.inkTrap)
        const peak = Math.round((xL + rIn) * 0.48)
        const outPeak = peak - Math.round(S * 0.06)
        const inKY = (yTurn - bot - H) * T, outKY = (yTurn - bot) * T
        p.moveTo(xL, X)
        p.lineTo(xL + S, X)
        p.lineTo(xL + S, yTurn)
        p.curveTo(xL + S, yTurn - inKY, peak - (peak - xL - S) * T, bot + H, peak, bot + H)
        p.curveTo(peak + (rIn - peak) * T, bot + H, rIn, yTurn - inKY, rIn, yTurn)
        p.lineTo(rIn, X)
        p.lineTo(r, X)
        p.lineTo(r, 0)
        p.lineTo(rIn, 0)
        p.lineTo(rIn, joinY)
        p.curveTo(rIn, joinY - (joinY - bot) * T, outPeak + (rIn - outPeak) * T, bot, outPeak, bot)
        p.curveTo(outPeak - (outPeak - xL) * T, bot, xL, yTurn - outKY, xL, yTurn)
        p.close()
    })

    setGlyph('z', 122, 490, (p) => {
        const l = 48, r = 442
        const sw = diagW(r - l, X - 2 * H, S * 0.94)
        poly(p, [
            [l, X], [r, X], [r, X - H], [l + sw, H], [r, H],
            [r, 0], [l, 0], [l, H], [r - sw, X - H], [l, X - H],
        ])
    })

    // =========================================================================
    // 3. CHIFFRES TABULAIRES AMPLES (chasse 620 — entre Lato 580 et Geist 663)
    // =========================================================================

    setGlyph('zero', 48, 620, (p) => {
        const rx = Math.round(224 - (CS - 70) * 0.08)
        const strokeX = Math.round(CS * 0.93), strokeY = Math.round(CH * 0.93)
        oval(p, 310, C / 2, rx, C / 2 + OV, { tension: T })
        oval(p, 310, C / 2, rx - strokeX, C / 2 + OV - strokeY, { tension: Math.min(0.76, T + 0.01), ccw: true })
        if (pole.dottedZero) {
            // Noyau optique discret (signature terminal / bureau dystopien, ultra-clean)
            const rDot = Math.max(22, Math.round(CS * 0.28))
            rectCW(p, 310 - rDot, C / 2 - rDot, 310 + rDot, C / 2 + rDot)
        }
    })

    setGlyph('one', 49, 620, (p) => {
        const xL = Math.round(310 - CS * 0.25), xR = xL + CS
        poly(p, [[132, C - 126], [132, C - 48], [xL + 4, C], [xR, C], [xR, 0], [xL, 0], [xL, C - 112]])
    })

    setGlyph('two', 50, 620, (p) => {
        const topCenter = C + OV - Math.round(CH * 0.5)
        const rCenter = 548 - Math.round(CS * 0.5)
        const leftWall = 72, botEndX = leftWall + Math.round(CS * 0.78)
        const segs = [
            { p0: [120, C - 208], p1: [126, topCenter - 32], p2: [210, topCenter], p3: [306, topCenter] },
            { p0: [306, topCenter], p1: [306 + (rCenter - 306) * T, topCenter], p2: [rCenter, C - 185 + 95], p3: [rCenter, C - 185] },
            { p0: [rCenter, C - 185], p1: [rCenter, C - 315], p2: [262, 224], p3: [botEndX, CH] },
        ]
        const { leftPts, rightPts } = sampleSpinePoints(segs, (_t, nx) => (CH * 0.49) * (1 - Math.abs(nx)) + (CS * 0.48) * Math.abs(nx), 5)
        leftPts[leftPts.length - 1] = [Math.min(360, leftPts[leftPts.length - 1][0]), CH]
        rightPts[rightPts.length - 1] = [leftWall, CH]
        emitSmoothCubics(p, leftPts, { startMove: true })
        p.lineTo(552, CH)
        p.lineTo(552, 0)
        p.lineTo(leftWall, 0)
        emitSmoothCubics(p, rightPts.slice().reverse(), { startMove: false })
        p.close()
    })

    setGlyph('five', 53, 620, (p) => {
        const bTopCenter = 456 - Math.round(CH * 0.5)
        const bBotCenter = -OV + Math.round(CH * 0.5)
        const cy = Math.round((bTopCenter + bBotCenter) / 2)
        const rCenter = 556 - Math.round(CS * 0.5)
        const lCenter = 70 + Math.round(CS * 0.5)
        const stemTopL = 108, stemBotL = 82, stemW = Math.round(CS * 0.94)
        const segs = [
            { p0: [stemBotL + Math.round(stemW * 0.55), 394], p1: [192, bTopCenter], p2: [256, bTopCenter], p3: [316, bTopCenter] },
            { p0: [316, bTopCenter], p1: [316 + (rCenter - 316) * T, bTopCenter], p2: [rCenter, cy + 108], p3: [rCenter, cy] },
            { p0: [rCenter, cy], p1: [rCenter, cy - 108], p2: [316 + (rCenter - 316) * T, bBotCenter], p3: [316, bBotCenter] },
            { p0: [316, bBotCenter], p1: [200, bBotCenter], p2: [lCenter, 58], p3: [lCenter, 168] },
        ]
        const { leftPts, rightPts } = sampleSpinePoints(segs, (_t, nx) => (CH * 0.49) * (1 - Math.abs(nx)) + (CS * 0.49) * Math.abs(nx), 4)
        const innerRev = rightPts.slice(1).reverse()
        const innerEndY = innerRev[innerRev.length - 1][1]
        p.moveTo(stemTopL, C)
        p.lineTo(524, C)
        p.lineTo(524, C - CH)
        p.lineTo(stemTopL + stemW, C - CH)
        p.lineTo(stemBotL + stemW, 430)
        emitSmoothCubics(p, leftPts.slice(1), { startMove: false })
        emitSmoothCubics(p, innerRev, { startMove: false })
        p.lineTo(stemBotL, innerEndY)
        p.close()
    })

    setGlyph('six', 54, 620, (p) => {
        const top = C + OV, bot = -OV, bTop = Math.round(C * 0.58), bowlTop = bTop + 34
        const inTop = bowlTop - CH, inBot = bot + CH
        p.moveTo(336, top)
        p.curveTo(452, top, 526, C - 64, 536, C - 160)
        p.lineTo(536 - CS, C - 160)
        p.curveTo(524 - CS, C - 98, 392, top - CH, 332, top - CH)
        p.curveTo(216, top - CH, 164, C - 168, 158, bTop - 42)
        p.curveTo(198, bTop + 18, 262, bowlTop, 330, bowlTop)
        p.curveTo(472, bowlTop, 554, bTop - 64, 554, 206)
        p.curveTo(554, 68, 460, bot, 312, bot)
        p.curveTo(154, bot, 68, 114, 68, C * 0.48)
        p.curveTo(68, C - 120, 170, top, 336, top)
        p.close()
        oval(p, 312, Math.round((inTop + inBot) / 2), Math.max(52, 242 - Math.round(CS * 0.95)), Math.max(40, Math.round((inTop - inBot) / 2)), { tension: Math.min(0.76, T + 0.01), ccw: true })
    })

    setGlyph('seven', 55, 620, (p) => {
        const barEnd = 556
        const sw = diagW(barEnd - 162, C, CS * 0.96)
        poly(p, [[70, C], [barEnd, C], [barEnd, C - CH], [162 + sw, 0], [162, 0], [barEnd - sw, C - CH], [70, C - CH]])
    })

    setGlyph('eight', 56, 620, (p) => {
        const top = C + OV, bot = -OV, mid = Math.round(C * 0.52)
        const upInTop = top - CH, upInBot = mid + Math.round(CH * 0.48)
        const loInTop = mid - Math.round(CH * 0.48), loInBot = bot + CH
        p.moveTo(310, top)
        p.curveTo(460, top, 532, C - 72, 532, C - 172)
        p.curveTo(532, mid + 32, 496, mid + 10, 444, mid)
        p.curveTo(512, mid - 14, 552, mid - 66, 552, 182)
        p.curveTo(552, 62, 456, bot, 310, bot)
        p.curveTo(164, bot, 68, 62, 68, 182)
        p.curveTo(68, mid - 66, 108, mid - 14, 176, mid)
        p.curveTo(124, mid + 10, 88, mid + 32, 88, C - 172)
        p.curveTo(88, C - 72, 160, top, 310, top)
        p.close()
        oval(p, 310, Math.round((upInTop + upInBot) / 2), Math.max(48, 224 - Math.round(CS * 0.95)), Math.max(36, Math.round((upInTop - upInBot) / 2)), { tension: Math.min(0.76, T), ccw: true })
        oval(p, 310, Math.round((loInTop + loInBot) / 2), Math.max(52, 244 - Math.round(CS * 0.95)), Math.max(40, Math.round((loInTop - loInBot) / 2)), { tension: Math.min(0.76, T), ccw: true })
    })

    setGlyph('nine', 57, 620, (p) => {
        const top = C + OV, bot = -OV, bBot = Math.round(C * 0.42), bowlBot = bBot - 34
        const inTop = top - CH, inBot = bowlBot + CH
        p.moveTo(304, top)
        p.curveTo(462, top, 550, C - 114, 550, C * 0.52)
        p.curveTo(550, 120, 448, bot, 280, bot)
        p.curveTo(166, bot, 92, 64, 82, 160)
        p.lineTo(82 + CS, 160)
        p.curveTo(94 + CS, 98, 224, CH, 284, CH)
        p.curveTo(400, CH, 452, 168, 458, bBot + 42)
        p.curveTo(416, bBot - 18, 352, bowlBot, 286, bowlBot)
        p.curveTo(144, bowlBot, 64, bBot + 64, 64, C - 206)
        p.curveTo(64, C - 68, 158, top, 304, top)
        p.close()
        oval(p, 306, Math.round((inTop + inBot) / 2), Math.max(52, 242 - Math.round(CS * 0.95)), Math.max(40, Math.round((inTop - inBot) / 2)), { tension: Math.min(0.76, T + 0.01), ccw: true })
    })

    // Alignement 3 & 4 sur 620
    setGlyph('three', 51, 620, (p) => {
        const top = C + OV, bot = -OV, mid = Math.round(C * 0.52)
        const rTop = 538, rBot = 554, inTopR = rTop - CS, inBotR = rBot - CS, halfMid = Math.round(CH * 0.45)
        p.moveTo(306, top)
        p.curveTo(460, top, rTop, C - 72, rTop, C - 178)
        p.curveTo(rTop, C - 256, 484, mid + 24, 408, mid + 8)
        p.curveTo(504, mid - 12, rBot, mid - 72, rBot, 185)
        p.curveTo(rBot, 62, 454, bot, 302, bot)
        p.curveTo(152, bot, 72, 68, 64, 178)
        p.lineTo(64 + CS, 178)
        p.curveTo(72 + CS, 102, 220, CH - 10, 304, CH - 10)
        p.curveTo(400, CH - 10, inBotR, 102, inBotR, 184)
        p.curveTo(inBotR, 274, 394, mid - halfMid, 284, mid - halfMid)
        p.lineTo(238, mid - halfMid)
        p.lineTo(238, mid + halfMid)
        p.lineTo(284, mid + halfMid)
        p.curveTo(378, mid + halfMid, inTopR, C - 245, inTopR, C - 176)
        p.curveTo(inTopR, C - 104, 388, top - CH, 304, top - CH)
        p.curveTo(222, top - CH, 178, C - 115, 170, C - 185)
        p.lineTo(80, C - 185)
        p.curveTo(90, C - 66, 172, top, 306, top)
        p.close()
    })

    setGlyph('four', 52, 620, (p) => {
        const xL = 392, xR = xL + CS, barTop = 248, barBot = barTop - CH
        poly(p, [
            [362, C], [xR, C], [xR, barTop], [570, barTop], [570, barBot],
            [xR, barBot], [xR, 0], [xL, 0], [xL, barBot], [48, barBot], [48, barTop],
        ])
        poly(p, [[xL, C - 140], [150, barTop], [xL, barTop]])
    })

    // =========================================================================
    // 4. ACCENTS FRANÇAIS RAFFINÉS & SYNCHRONISÉS (30 glyphes)
    // =========================================================================

    const drawAcute = (p, cx, yBase) => poly(p, [[cx + 18, yBase + 114], [cx + 84, yBase + 114], [cx - 8, yBase + 16], [cx - 60, yBase + 16]])
    const drawGrave = (p, cx, yBase) => poly(p, [[cx - 84, yBase + 114], [cx - 18, yBase + 114], [cx + 60, yBase + 16], [cx + 8, yBase + 16]])
    const drawCircumflex = (p, cx, yBase) => poly(p, [[cx - 24, yBase + 114], [cx + 24, yBase + 114], [cx + 112, yBase + 16], [cx + 50, yBase + 16], [cx, yBase + 70], [cx - 50, yBase + 16], [cx - 112, yBase + 16]])
    const drawDiaeresis = (p, cx, yBase) => {
        rectCW(p, cx - 90, yBase + 24, cx - 30, yBase + 84)
        rectCW(p, cx + 30, yBase + 24, cx + 90, yBase + 84)
    }
    const drawCedilla = (p, cx) => {
        p.moveTo(cx - 16, 0)
        p.lineTo(cx + 34, 0)
        p.lineTo(cx + 22, -44)
        p.curveTo(cx + 74, -50, cx + 98, -84, cx + 98, -124)
        p.curveTo(cx + 98, -174, cx + 58, -202, cx - 2, -202)
        p.curveTo(cx - 44, -202, cx - 72, -188, cx - 88, -170)
        p.lineTo(cx - 60, -124)
        p.curveTo(cx - 42, -142, cx - 24, -150, cx - 2, -150)
        p.curveTo(cx + 26, -150, cx + 40, -138, cx + 40, -118)
        p.curveTo(cx + 40, -96, cx + 22, -82, cx - 12, -82)
        p.lineTo(cx - 30, -82)
        p.close()
    }

    const rebuildAccented = (name, unicode, baseName, accentFn, yBase) => {
        const base = builders.get(baseName)
        if (!base) return
        setGlyph(name, unicode, base.advanceWidth, (p) => {
            base.buildFn(p)
            accentFn(p, Math.round(base.advanceWidth / 2), yBase)
        })
    }

    const yMin = X + 84
    rebuildAccented('agrave', 224, 'a', drawGrave, yMin)
    rebuildAccented('acircumflex', 226, 'a', drawCircumflex, yMin)
    rebuildAccented('adieresis', 228, 'a', drawDiaeresis, yMin)
    rebuildAccented('eacute', 233, 'e', drawAcute, yMin)
    rebuildAccented('egrave', 232, 'e', drawGrave, yMin)
    rebuildAccented('ecircumflex', 234, 'e', drawCircumflex, yMin)
    rebuildAccented('edieresis', 235, 'e', drawDiaeresis, yMin)
    rebuildAccented('ocircumflex', 244, 'o', drawCircumflex, yMin)
    rebuildAccented('odieresis', 246, 'o', drawDiaeresis, yMin)
    rebuildAccented('ugrave', 249, 'u', drawGrave, yMin)
    rebuildAccented('ucircumflex', 251, 'u', drawCircumflex, yMin)
    rebuildAccented('udieresis', 252, 'u', drawDiaeresis, yMin)
    rebuildAccented('ccedilla', 231, 'c', (p, cx) => drawCedilla(p, cx), 0)

    const yCap = C + 44
    const drawCapAcute = (p, cx, yBase) => poly(p, [[cx + 12, yBase + 88], [cx + 80, yBase + 88], [cx - 8, yBase + 16], [cx - 60, yBase + 16]])
    const drawCapGrave = (p, cx, yBase) => poly(p, [[cx - 80, yBase + 88], [cx - 12, yBase + 88], [cx + 60, yBase + 16], [cx + 8, yBase + 16]])
    const drawCapCircumflex = (p, cx, yBase) => poly(p, [[cx - 24, yBase + 88], [cx + 24, yBase + 88], [cx + 106, yBase + 16], [cx + 48, yBase + 16], [cx, yBase + 56], [cx - 48, yBase + 16], [cx - 106, yBase + 16]])
    const drawCapDiaeresis = (p, cx, yBase) => {
        rectCW(p, cx - 88, yBase + 20, cx - 28, yBase + 78)
        rectCW(p, cx + 28, yBase + 20, cx + 88, yBase + 78)
    }

    rebuildAccented('Agrave', 192, 'A', drawCapGrave, yCap)
    rebuildAccented('Acircumflex', 194, 'A', drawCapCircumflex, yCap)
    rebuildAccented('Adieresis', 196, 'A', drawCapDiaeresis, yCap)
    rebuildAccented('Eacute', 201, 'E', drawCapAcute, yCap)
    rebuildAccented('Egrave', 200, 'E', drawCapGrave, yCap)
    rebuildAccented('Ecircumflex', 202, 'E', drawCapCircumflex, yCap)
    rebuildAccented('Edieresis', 203, 'E', drawCapDiaeresis, yCap)
    rebuildAccented('Ocircumflex', 212, 'O', drawCapCircumflex, yCap)
    rebuildAccented('Odieresis', 214, 'O', drawCapDiaeresis, yCap)
    rebuildAccented('Ugrave', 217, 'U', drawCapGrave, yCap)
    rebuildAccented('Ucircumflex', 219, 'U', drawCapCircumflex, yCap)
    rebuildAccented('Udieresis', 220, 'U', drawCapDiaeresis, yCap)
    rebuildAccented('Ccedilla', 199, 'C', (p, cx) => drawCedilla(p, cx), 0)

    return baseGlyphs.map((g) => overrides.get(g.name) || g)
}
