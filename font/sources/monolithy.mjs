import { GEIST_MASTERS, getMonorityGeistGlyphs } from './monority-geist.mjs'
import { createGlyph, oval, poly, rectCW, strokeSpineCW } from './metrics.mjs'

/**
 * MONOLITHY — Source paramétrique « Section » (P1)
 * - Concept : monolithe architectural tranché par un plan de coupe unique (R1–R6).
 * - Axe Cut :
 *   - Calm   (texte / UI)    : angle 10°, squircle 0.71, pli 0.20, sans entaille
 *   - Severe (display / H1)  : angle 22°, squircle 0.77, pli 0.36, entaille fine (0.16 × H) sur H R e G 0
 * - 4 masters (Light/Bold × Calm/Severe) strictement compatibles pour interpolation 300 → 700.
 */
export const MONOLITHY_POLES = {
    calm: {
        id: 'calm',
        familyName: 'Monolithy',
        slugPrefix: 'Monolithy-Calm',
        cutAngle: 10,
        squircleT: 0.71,
        seamRatio: 0.20,
        slit: false,
        triadNotch: 0.18,
    },
    severe: {
        id: 'severe',
        familyName: 'Monolithy Display',
        slugPrefix: 'Monolithy-Severe',
        cutAngle: 22,
        squircleT: 0.77,
        seamRatio: 0.36,
        slit: true,
        triadNotch: 0.34,
    },
}

export const MONOLITHY_MASTERS = {
    light: {
        ...GEIST_MASTERS.light,
        familyName: 'Monolithy',
        styleName: 'Light',
        weight: 300,
        xHeight: 550,
        stem: 58,
        hBar: 52,
        capStem: 64,
        capBar: 56,
        overshoot: 16,
    },
    bold: {
        ...GEIST_MASTERS.bold,
        familyName: 'Monolithy',
        styleName: 'Bold',
        weight: 700,
        xHeight: 564,
        stem: 132,
        hBar: 112,
        capStem: 142,
        capBar: 118,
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
    const cfgWithTension = { ...weightCfg, tension: pole.squircleT }
    const baseGlyphs = getMonorityGeistGlyphs(cfgWithTension)
    const {
        capHeight: C,
        xHeight: X,
        stem: S,
        hBar: H,
        capStem: CS,
        capBar: CH,
        overshoot: OV,
        descender: D,
    } = weightCfg

    const asc = C + 35
    const desc = D + 15
    const T = pole.squircleT
    const tanA = Math.tan((pole.cutAngle * Math.PI) / 180)
    const cut = (thick) => Math.round(thick * tanA)
    const diagW = (dx, dy, thick) => Math.round((thick * Math.hypot(dx, dy)) / Math.max(1, Math.abs(dy)))
    const useSlit = Boolean(pole.slit)
    // Entaille fine et élégante (0.16 × H), scalée linéairement entre Light et Bold pour interpolation 100% propre
    const slitGap = Math.max(10, Math.round(H * 0.16))
    const capSlitGap = Math.max(12, Math.round(CH * 0.16))

    const overrides = new Map()
    const setGlyph = (name, unicode, advanceWidth, buildFn) => {
        overrides.set(name, createGlyph(name, unicode, advanceWidth, buildFn))
    }

    // Helper : pli de coffrage (Seam) sur arche n / m / h / u
    const drawSectionArch = (p, xL, r, hasAsc = false) => {
        const xIn = xL + S
        const top = X + OV
        const seamY = Math.round(X * 0.72) - Math.round(S * pole.seamRatio)
        const seamInX = xIn - Math.round(S * Math.min(0.24, pole.seamRatio * 0.52))
        const yTurn = Math.round(X * 0.58)
        const peak = Math.round(xIn + (r - xIn) * 0.50)
        const inPeak = peak - Math.round(S * 0.08)
        const kY = (top - yTurn) * T
        const inKY = (top - H - yTurn) * T

        p.moveTo(xL, hasAsc ? asc : X)
        p.lineTo(xIn, hasAsc ? asc : X)
        p.lineTo(xIn, seamY + Math.round(S * 0.20))
        p.lineTo(seamInX, seamY)
        p.curveTo(seamInX, seamY + (top - seamY) * T, peak - (peak - xIn) * T, top, peak, top)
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

    // Helper : b / d / p / q avec panse squircle monolithe + pli de coffrage
    const setBowlStem = (name, unicode, { isRight, hasAsc, hasDesc }) => {
        const adv = 580, sb = 62
        const top = X + OV, bot = -OV
        const cy = X / 2, ry = cy + OV
        const ky = ry * T
        const yTop = hasAsc ? asc : X
        const yBot = hasDesc ? desc : 0
        const yJTop = Math.round(X * 0.80)
        const yJBot = Math.round(X * 0.20)
        const notch = Math.round(S * Math.min(0.18, pole.seamRatio * 0.42))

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
                p.lineTo(xR, yJTop + 14)
                p.lineTo(xR - notch, yJTop)
                p.curveTo(xR + 8, yJTop + (top - yJTop) * T, cx - kx * 0.85, top, cx, top)
                p.curveTo(cx + kx, top, bR, cy + ky, bR, cy)
                p.curveTo(bR, cy - ky, cx + kx, bot, cx, bot)
                p.curveTo(cx - kx * 0.85, bot, xR + 8, yJBot - (yJBot - bot) * T, xR - notch, yJBot)
                p.lineTo(xR, yJBot - 14)
                p.lineTo(xR, yBot)
                p.lineTo(xL, yBot)
                p.close()
                oval(p, cx, cy, Math.max(38, (bR - S - xR) / 2), ry - H, { tension: Math.min(0.82, T + 0.01), ccw: true })
            } else {
                const cx = (bL + xL) / 2
                const kx = (cx - bL) * T
                p.moveTo(xL, yTop)
                p.lineTo(xR, yTop)
                p.lineTo(xR, yBot)
                p.lineTo(xL, yBot)
                p.lineTo(xL, yJBot - 14)
                p.lineTo(xL + notch, yJBot)
                p.curveTo(xL - 8, yJBot - (yJBot - bot) * T, cx + kx * 0.85, bot, cx, bot)
                p.curveTo(cx - kx, bot, bL, cy - ky, bL, cy)
                p.curveTo(bL, cy + ky, cx - kx, top, cx, top)
                p.curveTo(cx + kx * 0.85, top, xL - 8, yJTop + (top - yJTop) * T, xL + notch, yJTop)
                p.lineTo(xL, yJTop + 14)
                p.close()
                oval(p, cx, cy, Math.max(38, (xL - (bL + S)) / 2), ry - H, { tension: Math.min(0.82, T + 0.01), ccw: true })
            }
        })
    }

    // =========================================================================
    // 1. CAPITALES (ADN Section : squircle, coupe-plan, triade, entailles fines)
    // =========================================================================

    // C : squircle + coupe-plan symétrique
    setGlyph('C', 67, 670, (p) => {
        const cx = 368, cy = C / 2
        const l = 62, r = 618
        const top = C + OV, bot = -OV, ry = C / 2 + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + CS, inR = r - CS
        const inKx = (cx - inL) * T, inKy = (ry - CH) * T
        const cTop = cut(CS)

        p.moveTo(cx, top)
        p.curveTo(cx + (r - cx) * T * 0.92, top, r, cy + ky * 0.85, r, C - 190)
        p.lineTo(inR, C - 190 - cTop)
        p.curveTo(inR - 6, cy + inKy * 0.8, cx + (inR - cx) * T * 0.88, top - CH, cx, top - CH)
        p.curveTo(cx - inKx, top - CH, inL, cy + inKy, inL, cy)
        p.curveTo(inL, cy - inKy, cx - inKx, bot + CH, cx, bot + CH)
        p.curveTo(cx + (inR - cx) * T * 0.88, bot + CH, inR - 6, cy - inKy * 0.8, inR, 190 + cTop)
        p.lineTo(r, 190)
        p.curveTo(r, cy - ky * 0.85, cx + (r - cx) * T * 0.92, bot, cx, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.close()
    })

    // D : monolithe squircle
    setGlyph('D', 68, 690, (p) => {
        const xL = 70, xIn = xL + CS, r = 626
        const cy = C / 2, kY = cy * T
        p.moveTo(xL, C)
        p.lineTo(346, C)
        p.curveTo(346 + (r - 346) * T, C, r, cy + kY, r, cy)
        p.curveTo(r, cy - kY, 346 + (r - 346) * T, 0, 346, 0)
        p.lineTo(xL, 0)
        p.close()

        const inR = r - CS, inKY = (cy - CH) * T
        p.moveTo(342, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, CH)
        p.lineTo(342, CH)
        p.curveTo(342 + (inR - 342) * T, CH, inR, cy - inKY, inR, cy)
        p.curveTo(inR, cy + inKY, 342 + (inR - 342) * T, C - CH, 342, C - CH)
        p.close()
    })

    // E & F : horizontales d'État coupées au plan
    setGlyph('E', 69, 560, (p) => {
        const xL = 70, xIn = xL + CS, r = 500
        const midY = Math.round(C * 0.52), h2 = Math.round(CH / 2)
        const cBar = cut(CH)
        poly(p, [
            [xL, C], [r, C], [r - cBar, C - CH], [xIn, C - CH],
            [xIn, midY + h2], [r - 44, midY + h2], [r - 44 - cBar, midY - h2], [xIn, midY - h2],
            [xIn, CH], [r + 4, CH], [r + 4 - cBar, 0], [xL, 0],
        ])
    })

    setGlyph('F', 70, 525, (p) => {
        const xL = 70, xIn = xL + CS, r = 486
        const midY = Math.round(C * 0.52), h2 = Math.round(CH / 2)
        const cBar = cut(CH)
        poly(p, [
            [xL, C], [r, C], [r - cBar, C - CH], [xIn, C - CH],
            [xIn, midY + h2], [r - 52, midY + h2], [r - 52 - cBar, midY - h2], [xIn, midY - h2],
            [xIn, 0], [xL, 0],
        ])
    })

    // G : squircle + coupe-plan + barre d'État (+ entaille fine en Severe)
    setGlyph('G', 71, 725, (p) => {
        const cx = 374, cy = C / 2
        const l = 62, r = 666
        const top = C + OV, bot = -OV, ry = C / 2 + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + CS, inR = r - CS
        const inKx = (cx - inL) * T, inKy = (ry - CH) * T
        const barY = Math.round(C * 0.44)
        const cTop = cut(CS), cBar = cut(CH)

        p.moveTo(cx, top)
        p.curveTo(cx + (r - cx) * T * 0.92, top, r, cy + ky * 0.85, r - 8, C - 196)
        p.lineTo(inR - 8, C - 196 - cTop)
        p.curveTo(inR - 12, cy + inKy * 0.82, cx + (inR - cx) * T * 0.88, top - CH, cx, top - CH)
        p.curveTo(cx - inKx, top - CH, inL, cy + inKy, inL, cy)
        p.curveTo(inL, cy - inKy, cx - inKx, bot + CH, cx, bot + CH)
        p.curveTo(cx + (inR - cx) * T * 0.9, bot + CH, inR, 128, inR, barY - CH)
        if (useSlit) {
            p.lineTo(inR, barY)
            p.lineTo(r, barY)
            p.lineTo(r, 0)
        } else {
            p.lineTo(382, barY - CH)
            p.lineTo(382 + cBar, barY)
            p.lineTo(r, barY)
            p.lineTo(r, 0)
        }
        p.lineTo(inR, 0)
        p.lineTo(inR, 76)
        p.curveTo(inR - 36, 16, cx + (r - cx) * 0.42, bot, cx, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.close()

        if (useSlit) {
            poly(p, [
                [382 + cBar, barY],
                [inR - capSlitGap, barY],
                [inR - capSlitGap, barY - CH],
                [382, barY - CH],
            ])
        }
    })

    // H : monolithe (+ entaille fine en Severe)
    setGlyph('H', 72, 690, (p) => {
        const lL = 68, lR = lL + CS
        const rR = 622, rL = rR - CS
        const midY = Math.round(C * 0.52), h2 = Math.round(CH / 2)
        if (useSlit) {
            rectCW(p, lL, 0, lR, C)
            rectCW(p, rL, 0, rR, C)
            poly(p, [
                [lR + capSlitGap, midY + h2],
                [rL - capSlitGap, midY + h2],
                [rL - capSlitGap, midY - h2],
                [lR + capSlitGap, midY - h2],
            ])
        } else {
            poly(p, [
                [lL, C], [lR, C], [lR, midY + h2], [rL, midY + h2], [rL, C], [rR, C],
                [rR, 0], [rL, 0], [rL, midY - h2], [lR, midY - h2], [lR, 0], [lL, 0],
            ])
        }
    })

    // L : coupe-plan sur le pied
    setGlyph('L', 76, 520, (p) => {
        const xL = 70, xR = xL + CS
        const cBar = cut(CH)
        poly(p, [[xL, C], [xR, C], [xR, CH], [478, CH], [478 - cBar, 0], [xL, 0]])
    })

    // M : jambes verticales + V central Triade (écho grille 60°/120° du logo)
    setGlyph('M', 77, 810, (p) => {
        const lL = 64, lR = lL + CS
        const rR = 746, rL = rR - CS
        const mid = 405
        const apexBot = Math.round(C * (0.14 + pole.triadNotch * 0.16))
        const apexW = Math.round(CS * 0.54)
        const notchY = Math.round(C * 0.82)
        const sw = diagW(mid - lL, C - apexBot, CS * 0.92)
        poly(p, [
            [lL, C],
            [lL + sw, C],
            [mid, apexBot + Math.round(CH * 1.15)],
            [rR - sw, C],
            [rR, C],
            [rR, 0],
            [rL, 0],
            [rL, notchY - Math.round(CS * pole.triadNotch)],
            [mid + Math.round(apexW / 2), apexBot],
            [mid - Math.round(apexW / 2), apexBot],
            [lR, notchY - Math.round(CS * pole.triadNotch)],
            [lR, 0],
            [lL, 0],
        ])
    })

    // O : monolithe squircle (fenêtre architecturale)
    setGlyph('O', 79, 730, (p) => {
        const cx = 365, cy = C / 2
        const rx = 298, ry = C / 2 + OV
        oval(p, cx, cy, rx, ry, { tension: T })
        oval(p, cx, cy, rx - CS, ry - CH, { tension: Math.min(0.82, T + 0.02), ccw: true })
    })

    // Q : monolithe squircle + queue tranchée au plan
    setGlyph('Q', 81, 750, (p) => {
        const cx = 375, cy = C / 2, rx = 304, ry = C / 2 + OV
        const kx = rx * T, ky = ry * T
        const cTail = cut(CH)
        p.moveTo(cx, cy + ry)
        p.curveTo(cx + kx, cy + ry, cx + rx, cy + ky, cx + rx, cy)
        p.curveTo(cx + rx, cy - ky * 0.72, cx + rx * 0.76, cy - ry * 0.72, cx + 194, cy - ry + 64)
        p.lineTo(664, -56)
        p.lineTo(570, -56 - cTail)
        p.lineTo(476, cy - ry + 14)
        p.curveTo(cx + 68, cy - ry, cx + 32, cy - ry, cx, cy - ry)
        p.curveTo(cx - kx, cy - ry, cx - rx, cy - ky, cx - rx, cy)
        p.curveTo(cx - rx, cy + ky, cx - kx, cy + ry, cx, cy + ry)
        p.close()
        oval(p, cx, cy, rx - CS, ry - CH, { tension: Math.min(0.82, T + 0.02), ccw: true })
    })

    // R : bol squircle + jambe droite oblique TRANCHÉE (+ entaille fine en Severe)
    setGlyph('R', 82, 650, (p) => {
        const xL = 68, xIn = xL + CS
        const bowlBot = Math.round(C * 0.44), r = 556
        const legW = diagW(596 - 324, bowlBot, CS * 0.96)
        const midB = Math.round((C + bowlBot) / 2)
        const kB = ((C - bowlBot) / 2) * T
        const inKB = Math.max(20, ((C - CH - (bowlBot + CH)) / 2) * T)

        if (useSlit) {
            rectCW(p, xL, 0, xIn, C)
            p.moveTo(xIn + capSlitGap, C)
            p.lineTo(352, C)
            p.curveTo(352 + (r - 352) * T, C, r, midB + kB, r, midB)
            p.curveTo(r, midB - kB, 352 + (r - 352) * T, bowlBot, 412, bowlBot)
            p.lineTo(596, 0)
            p.lineTo(596 - legW, 0)
            p.lineTo(324, bowlBot)
            p.lineTo(xIn + capSlitGap, bowlBot)
            p.lineTo(xIn + capSlitGap, bowlBot + CH)
            p.lineTo(346, bowlBot + CH)
            p.curveTo(346 + (r - CS - 346) * T, bowlBot + CH, r - CS, midB - inKB, r - CS, midB)
            p.curveTo(r - CS, midB + inKB, 346 + (r - CS - 346) * T, C - CH, 346, C - CH)
            p.lineTo(xIn + capSlitGap, C - CH)
            p.close()
        } else {
            p.moveTo(xL, C)
            p.lineTo(352, C)
            p.curveTo(352 + (r - 352) * T, C, r, midB + kB, r, midB)
            p.curveTo(r, midB - kB, 352 + (r - 352) * T, bowlBot, 412, bowlBot)
            p.lineTo(596, 0)
            p.lineTo(596 - legW, 0)
            p.lineTo(324, bowlBot)
            p.lineTo(xIn, bowlBot)
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()

            p.moveTo(346, C - CH)
            p.lineTo(xIn, C - CH)
            p.lineTo(xIn, bowlBot + CH)
            p.lineTo(346, bowlBot + CH)
            p.curveTo(346 + (r - CS - 346) * T, bowlBot + CH, r - CS, midB - inKB, r - CS, midB)
            p.curveTo(r - CS, midB + inKB, 346 + (r - CS - 346) * T, C - CH, 346, C - CH)
            p.close()
        }
    })

    // T : barre d'État aux extrémités coupées au plan
    setGlyph('T', 84, 600, (p) => {
        const mid = 300, xL = Math.round(mid - CS / 2), xR = xL + CS
        const cBar = cut(CH)
        poly(p, [
            [36 + cBar, C], [564, C], [564 - cBar, C - CH],
            [xR, C - CH], [xR, 0], [xL, 0], [xL, C - CH], [36, C - CH],
        ])
    })

    // =========================================================================
    // 2. MINUSCULES (Section : double-étage a tendu, g tranché, pli n/m/h/u/b/d/p/q)
    // =========================================================================

    // a : double étage tendu (élégant, zéro confusion avec d) + coupe-plan
    setGlyph('a', 97, 545, (p) => {
        const l = 54, r = 486, xIn = r - S
        const top = X + OV, bot = -OV
        const bTop = Math.round(X * 0.56)
        const midX = Math.round((l + r) * 0.52)
        const archTurn = Math.round(X * 0.64)
        const bMidY = bTop / 2
        const bRx = (xIn - l) / 2
        const bCx = (l + xIn) / 2
        const cTerm = cut(S)
        const hookTop = X - Math.round(H * 0.96)
        const hookBot = hookTop - Math.round(H * 0.44)

        p.moveTo(l + 18, hookTop)
        p.curveTo(l + 44, top - 10, midX - (midX - l) * T * 0.6, top, midX, top)
        p.curveTo(midX + (r - midX) * T, top, r, archTurn + (top - archTurn) * T, r, archTurn)
        p.lineTo(r, 0)
        p.lineTo(xIn, 0)
        p.lineTo(xIn, 42)
        p.curveTo(xIn - bRx * 0.35, bot, bCx + bRx * T * 0.5, bot, bCx, bot)
        p.curveTo(bCx - bRx * T, bot, l, bMidY - bMidY * T, l, bMidY)
        p.curveTo(l, bMidY + bMidY * T, bCx - bRx * T * 0.8, bTop + 18, Math.min(xIn - 8, bCx + 22), bTop + 18)
        p.lineTo(xIn, bTop + 18)
        p.lineTo(xIn, archTurn)
        p.curveTo(xIn, archTurn + (top - H - archTurn) * T, midX + (xIn - midX) * T, top - H, midX - 4, top - H)
        p.curveTo(midX - (midX - l) * T * 0.6, top - H, l + 18 + S, hookTop - 6, l + 18 + S, hookBot - cTerm)
        p.lineTo(l + 18, hookBot)
        p.close()

        oval(p, bCx, bMidY, Math.max(36, (xIn - (l + S)) / 2), Math.max(34, (bTop - 2 * H + 28) / 2), { tension: Math.min(0.82, T), ccw: true })
    })

    setBowlStem('b', 98, { isRight: false, hasAsc: true, hasDesc: false })
    setBowlStem('d', 100, { isRight: true, hasAsc: true, hasDesc: false })
    setBowlStem('p', 112, { isRight: false, hasAsc: false, hasDesc: true })
    setBowlStem('q', 113, { isRight: true, hasAsc: false, hasDesc: true })

    // c : squircle + coupe-plan
    setGlyph('c', 99, 505, (p) => {
        const l = 54, r = 458, cx = 276
        const top = X + OV, bot = -OV
        const cy = X / 2, ry = cy + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + S, inR = r - S
        const inKx = (cx - inL) * T, inKy = (ry - H) * T
        const ap = 148, cTerm = cut(S)
        p.moveTo(cx, top)
        p.curveTo(cx + (r - cx) * T * 0.9, top, r, cy + ky * 0.85, r, X - ap)
        p.lineTo(inR, X - ap - cTerm)
        p.curveTo(inR - 6, cy + inKy * 0.8, cx + (inR - cx) * T * 0.85, top - H, cx, top - H)
        p.curveTo(cx - inKx, top - H, inL, cy + inKy, inL, cy)
        p.curveTo(inL, cy - inKy, cx - inKx, bot + H, cx, bot + H)
        p.curveTo(cx + (inR - cx) * T * 0.85, bot + H, inR - 6, cy - inKy * 0.8, inR, ap + cTerm)
        p.lineTo(r, ap)
        p.curveTo(r, cy - ky * 0.85, cx + (r - cx) * T * 0.9, bot, cx, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.close()
    })

    // e : squircle + coupe-plan (+ entaille fine en Severe)
    setGlyph('e', 101, 550, (p) => {
        const l = 54, r = 496, cx = (l + r) / 2
        const top = X + OV, bot = -OV
        const cy = X / 2, ry = cy + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + S, inR = r - S
        const inKx = (cx - inL) * T
        const barY = Math.round(X * 0.48), cTerm = cut(S)

        p.moveTo(cx, top)
        p.curveTo(cx + kx, top, r, cy + ky * 0.78, r, barY - 22)
        p.lineTo(useSlit ? inL + slitGap : inL, barY - 22)
        if (useSlit) {
            p.lineTo(inL + slitGap, barY + H - 22)
            p.lineTo(inR, barY + H - 22)
            p.curveTo(inR, barY + H - 22 + (top - H - (barY + H - 22)) * T, cx + inKx, top - H, cx, top - H)
            p.curveTo(cx - inKx, top - H, inL, cy + (ry - H) * T, inL, cy)
            p.curveTo(inL, cy - (ry - H) * T, cx - inKx, bot + H, cx + 6, bot + H)
        } else {
            p.curveTo(inL + 4, cy - (cy - H) * T * 0.7, cx - inKx * 0.85, bot + H, cx + 6, bot + H)
        }
        p.curveTo(cx + (inR - cx) * T * 0.9, bot + H, inR - 14, bot + H + 52, inR - 4, 124 + cTerm)
        p.lineTo(r - 4, 102)
        p.curveTo(r - 22, 24, cx + kx * 0.9, bot, cx + 4, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.close()

        if (!useSlit) {
            const upBot = barY + H - 22
            const upKy = (top - H - upBot) * T
            p.moveTo(cx, top - H)
            p.curveTo(cx - inKx, top - H, inL, upBot + upKy, inL, upBot)
            p.lineTo(inR, upBot)
            p.curveTo(inR, upBot + upKy, cx + inKx, top - H, cx, top - H)
            p.close()
        }
    })

    // f : sommet + barre coupés au plan
    setGlyph('f', 102, 335, (p) => {
        const xL = 104, xR = xL + S, top = asc + 10, barR = 314
        const cTop = cut(70), cBar = cut(H)
        p.moveTo(266, top)
        p.lineTo(316, top)
        p.lineTo(316 - cTop, top - 70)
        p.lineTo(xR + 28, top - 70)
        p.curveTo(xR + 8, top - 70, xR, top - 90, xR, top - 138)
        p.lineTo(xR, X)
        p.lineTo(barR, X)
        p.lineTo(barR - cBar, X - H)
        p.lineTo(xR, X - H)
        p.lineTo(xR, 0)
        p.lineTo(xL, 0)
        p.lineTo(xL, X - H)
        p.lineTo(28, X - H)
        p.lineTo(28 + cBar, X)
        p.lineTo(xL, X)
        p.lineTo(xL, top - 134)
        p.curveTo(xL, top - 30, 168, top, 266, top)
        p.close()
    })

    // g : simple étage monolithe, queue tranchée au plan
    setGlyph('g', 103, 560, (p) => {
        const l = 54, r = 502, xIn = r - S
        const top = X + OV, bot = -OV
        const cy = X / 2, ry = cy + OV
        const cx = (l + xIn) / 2
        const kx = (cx - l) * T, ky = ry * T
        const cTail = cut(H), tailY = desc + 16

        p.moveTo(xIn, X)
        p.lineTo(r, X)
        p.lineTo(r, tailY + Math.round(H * 1.4))
        p.curveTo(r, tailY + 26, r - 80, tailY, 270, tailY)
        p.lineTo(96, tailY)
        p.lineTo(96 + cTail, tailY + H)
        p.lineTo(270, tailY + H)
        p.curveTo(xIn - 16, tailY + H, xIn, tailY + H + 34, xIn, tailY + H + 84)
        p.lineTo(xIn, 78)
        p.curveTo(xIn - 24, 14, cx + kx * 0.7, bot, cx, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.curveTo(cx + kx * 0.7, top, xIn - 24, X - 18, xIn, X - 72)
        p.close()

        oval(p, cx, cy, Math.max(38, (xIn - (l + S)) / 2), ry - H, { tension: Math.min(0.82, T + 0.02), ccw: true })
    })

    setGlyph('h', 104, 560, (p) => drawSectionArch(p, 62, 498, true))
    setGlyph('n', 110, 560, (p) => drawSectionArch(p, 62, 498, false))

    // o : monolithe squircle
    setGlyph('o', 111, 560, (p) => {
        const cx = 280, cy = X / 2, rx = 228, ry = X / 2 + OV
        oval(p, cx, cy, rx, ry, { tension: T })
        oval(p, cx, cy, rx - S, ry - H, { tension: Math.min(0.82, T + 0.02), ccw: true })
    })

    // r : pli + coupe-plan
    setGlyph('r', 114, 365, (p) => {
        const xL = 62, xIn = xL + S, r = 344
        const top = X + OV, archW = r - xIn
        const seamY = Math.round(X * 0.72) - Math.round(S * pole.seamRatio * 0.7)
        const seamX = xIn - Math.round(S * Math.min(0.22, pole.seamRatio * 0.45))
        const cBar = cut(H)
        p.moveTo(xL, X)
        p.lineTo(xIn, X)
        p.lineTo(xIn, seamY + 14)
        p.lineTo(seamX, seamY)
        p.curveTo(seamX, top - 14, xIn + archW * 0.42, top, r - 18, top)
        p.lineTo(r, top)
        p.lineTo(r - cBar, top - H - 4)
        p.curveTo(r - 24, top - H, r - 32, top - H, r - 42, top - H)
        p.curveTo(xIn + archW * 0.35, top - H, xIn, Math.round(X * 0.65), xIn, Math.round(X * 0.56))
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()
    })

    // s : épine cubique tendue
    setGlyph('s', 115, 490, (p) => {
        const cx = 245
        const top = X + OV - H * 0.5, bot = -OV + H * 0.5
        const midY = Math.round(X * 0.49)
        const rX = 432 - S * 0.46, lX = 58 + S * 0.46
        const topCY = Math.round((midY + top) / 2) + 8
        const botCY = Math.round((bot + midY) / 2) - 8
        const kx = (rX - cx) * T
        const segs = [
            { p0: [rX, X - 126], p1: [rX, top - (top - (X - 126)) * (1 - T)], p2: [cx + kx * 0.9, top], p3: [cx, top] },
            { p0: [cx, top], p1: [cx - kx * 0.95, top], p2: [lX, top - (top - topCY) * (1 - T)], p3: [lX, topCY] },
            { p0: [lX, topCY], p1: [lX, midY + 42], p2: [rX + 6, midY - 42], p3: [rX + 6, botCY] },
            { p0: [rX + 6, botCY], p1: [rX + 6, bot + (botCY - bot) * (1 - T)], p2: [cx + kx * 0.95, bot], p3: [cx, bot] },
            { p0: [cx, bot], p1: [cx - kx * 0.9, bot], p2: [lX - 4, bot + (136 - bot) * (1 - T)], p3: [lX - 4, 136] },
        ]
        strokeSpineCW(p, segs, (_t, nx) => (H * 0.49) * (1 - Math.abs(nx)) + (S * 0.46) * Math.abs(nx))
    })

    // t : sommet, barre et pied coupés au plan
    setGlyph('t', 116, 365, (p) => {
        const xL = 122, xR = xL + S, top = C - 48, barR = 338
        const cTop = cut(S), cBar = cut(H)
        p.moveTo(xL, top - cTop)
        p.lineTo(xR, top)
        p.lineTo(xR, X)
        p.lineTo(barR, X)
        p.lineTo(barR - cBar, X - H)
        p.lineTo(xR, X - H)
        p.lineTo(xR, 126)
        p.curveTo(xR, 76, xR + 28, 66, barR - 16, 66)
        p.lineTo(barR + 8, 66)
        p.lineTo(barR + 8 - cBar, -10)
        p.curveTo(barR - 38, -14, xR + 28, -14, xR + 12, -14)
        p.curveTo(xL + 22, -14, xL, 35, xL, 125)
        p.lineTo(xL, X - H)
        p.lineTo(28, X - H)
        p.lineTo(28 + cBar, X)
        p.lineTo(xL, X)
        p.close()
    })

    // =========================================================================
    // 3. CHIFFRES TABULAIRES PILOTES (0, 1, 7)
    // =========================================================================

    setGlyph('zero', 48, 580, (p) => {
        const rx = Math.round(202 - (CS - 64) * 0.08)
        const strokeX = Math.round(CS * 0.92)
        const strokeY = Math.round(CH * 0.92)
        oval(p, 290, C / 2, rx, C / 2 + OV, { tension: T })
        oval(p, 290, C / 2, rx - strokeX, C / 2 + OV - strokeY, { tension: Math.min(0.82, T + 0.02), ccw: true })
        if (useSlit) {
            // Diagonale-lame fine signature en Severe
            const sw = Math.max(24, Math.round(CS * 0.34))
            poly(p, [
                [290 + rx - strokeX - 4, C / 2 + 115],
                [290 + rx - strokeX - 4, C / 2 + 115 - sw],
                [290 - rx + strokeX + 4, C / 2 - 115],
                [290 - rx + strokeX + 4, C / 2 - 115 + sw],
            ])
        }
    })

    setGlyph('one', 49, 580, (p) => {
        const xL = Math.round(290 - CS * 0.25), xR = xL + CS
        const cFlag = cut(CH)
        poly(p, [
            [116, C - 124 - cFlag],
            [116, C - 48 - cFlag],
            [xL + 4, C],
            [xR, C],
            [xR, 0],
            [xL, 0],
            [xL, C - 112],
        ])
    })

    setGlyph('seven', 55, 580, (p) => {
        const barEnd = 524, cBar = cut(CH)
        const sw = diagW(barEnd - 150, C, CS * 0.96)
        poly(p, [
            [64 + cBar, C], [barEnd, C], [barEnd, C - CH],
            [150 + sw, 0], [150, 0], [barEnd - sw, C - CH], [64, C - CH],
        ])
    })

    return baseGlyphs.map((g) => overrides.get(g.name) || g)
}
