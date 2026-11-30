import { emitSmoothCubics } from './curve-fit.mjs'
import { GEIST_MASTERS, getMonorityGeistGlyphs } from './monority-geist.mjs'
import { createGlyph, oval, poly, rectCW, sampleSpinePoints, strokeSpineCW } from './metrics.mjs'

/**
 * MONOLITHY — Moteur unifié « Section » (v2 : Zéro incohérence · Base unique & élégante)
 * - Contraste optique affiné : H = 0.82 × S (éditorial / haute précision)
 * - Pôle Calm (Base)     : coupe 16°, squircle 0.75, pli 0.26 × S, sans entaille (déjà unique dès 14–16 px)
 * - Pôle Severe (Display): coupe 24°, squircle 0.80, pli 0.38 × S, entailles asymétriques fines (0.13 × H) non-pochoir
 * - 100 % des 122 glyphes unifiés (m/u, k/K, g, 0–9, et les 30 accents FR reconstruits sur les nouvelles bases)
 */
export const MONOLITHY_POLES = {
    calm: {
        id: 'calm',
        familyName: 'Monolithy',
        slugPrefix: 'Monolithy-Calm',
        cutAngle: 16,
        squircleT: 0.75,
        seamRatio: 0.26,
        slit: false,
        triadNotch: 0.22,
    },
    severe: {
        id: 'severe',
        familyName: 'Monolithy Display',
        slugPrefix: 'Monolithy-Severe',
        cutAngle: 24,
        squircleT: 0.80,
        seamRatio: 0.38,
        slit: true,
        triadNotch: 0.36,
    },
}

export const MONOLITHY_MASTERS = {
    light: {
        ...GEIST_MASTERS.light,
        familyName: 'Monolithy',
        styleName: 'Light',
        weight: 300,
        xHeight: 548,
        stem: 58,
        hBar: 48, // 0.82 × S
        capStem: 64,
        capBar: 52, // 0.81 × CS
        overshoot: 16,
    },
    bold: {
        ...GEIST_MASTERS.bold,
        familyName: 'Monolithy',
        styleName: 'Bold',
        weight: 700,
        xHeight: 558,
        stem: 132,
        hBar: 108, // 0.82 × S
        capStem: 142,
        capBar: 116, // 0.82 × CS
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
    // Entaille asymétrique fine (0.13 × H) : élégante, non-pochoir, 100 % interpolable
    const slitGap = Math.max(8, Math.round(H * 0.13))
    const capSlitGap = Math.max(10, Math.round(CH * 0.13))

    const overrides = new Map()
    const builders = new Map()
    const setGlyph = (name, unicode, advanceWidth, buildFn) => {
        builders.set(name, { advanceWidth, buildFn })
        overrides.set(name, createGlyph(name, unicode, advanceWidth, buildFn))
    }

    // Helper : pli de coffrage sculptural (Seam) sur arche n / h
    const drawSectionArch = (p, xL, r, hasAsc = false) => {
        const xIn = xL + S
        const top = X + OV
        const seamY = Math.round(X * 0.72) - Math.round(S * pole.seamRatio)
        const seamInX = xIn - Math.round(S * Math.min(0.24, pole.seamRatio * 0.50))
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
        const adv = 568, sb = 58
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
                oval(p, cx, cy, Math.max(38, (bR - S - xR) / 2), ry - H, { tension: Math.min(0.84, T + 0.01), ccw: true })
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
                oval(p, cx, cy, Math.max(38, (xL - (bL + S)) / 2), ry - H, { tension: Math.min(0.84, T + 0.01), ccw: true })
            }
        })
    }

    // =========================================================================
    // 1. CAPITALES UNIFIÉES (A–Z)
    // =========================================================================

    // A : sommet plat calibré + barre d'État
    setGlyph('A', 65, 650, (p) => {
        const mid = 325, l = 44, r = 606
        const barY = Math.round(C * 0.28), h2 = Math.round(CH / 2)
        const sw = diagW(mid - l, C, CS * 0.94)
        const topHalf = Math.round(CS * 0.56)
        poly(p, [
            [mid - topHalf, C], [mid + topHalf, C], [r, 0], [r - sw, 0],
            [468, barY - h2], [182, barY - h2], [l + sw, 0], [l, 0],
        ])
        poly(p, [[mid, C - Math.round(CH * 1.45)], [212, barY + h2], [438, barY + h2]])
    })

    // C : squircle + coupe-plan symétrique
    setGlyph('C', 67, 655, (p) => {
        const cx = 360, cy = C / 2
        const l = 58, r = 606
        const top = C + OV, bot = -OV, ry = C / 2 + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + CS, inR = r - CS
        const inKx = (cx - inL) * T, inKy = (ry - CH) * T
        const cTop = cut(CS)

        p.moveTo(cx, top)
        p.curveTo(cx + (r - cx) * T * 0.92, top, r, cy + ky * 0.85, r, C - 188)
        p.lineTo(inR, C - 188 - cTop)
        p.curveTo(inR - 6, cy + inKy * 0.8, cx + (inR - cx) * T * 0.88, top - CH, cx, top - CH)
        p.curveTo(cx - inKx, top - CH, inL, cy + inKy, inL, cy)
        p.curveTo(inL, cy - inKy, cx - inKx, bot + CH, cx, bot + CH)
        p.curveTo(cx + (inR - cx) * T * 0.88, bot + CH, inR - 6, cy - inKy * 0.8, inR, 188 + cTop)
        p.lineTo(r, 188)
        p.curveTo(r, cy - ky * 0.85, cx + (r - cx) * T * 0.92, bot, cx, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.close()
    })

    // D : monolithe squircle
    setGlyph('D', 68, 675, (p) => {
        const xL = 66, xIn = xL + CS, r = 612
        const cy = C / 2, kY = cy * T
        p.moveTo(xL, C)
        p.lineTo(340, C)
        p.curveTo(340 + (r - 340) * T, C, r, cy + kY, r, cy)
        p.curveTo(r, cy - kY, 340 + (r - 340) * T, 0, 340, 0)
        p.lineTo(xL, 0)
        p.close()

        const inR = r - CS, inKY = (cy - CH) * T
        p.moveTo(336, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, CH)
        p.lineTo(336, CH)
        p.curveTo(336 + (inR - 336) * T, CH, inR, cy - inKY, inR, cy)
        p.curveTo(inR, cy + inKY, 336 + (inR - 336) * T, C - CH, 336, C - CH)
        p.close()
    })

    // E & F : horizontales d'État coupées au plan
    setGlyph('E', 69, 545, (p) => {
        const xL = 66, xIn = xL + CS, r = 490
        const midY = Math.round(C * 0.52), h2 = Math.round(CH / 2)
        const cBar = cut(CH)
        poly(p, [
            [xL, C], [r, C], [r - cBar, C - CH], [xIn, C - CH],
            [xIn, midY + h2], [r - 44, midY + h2], [r - 44 - cBar, midY - h2], [xIn, midY - h2],
            [xIn, CH], [r + 4, CH], [r + 4 - cBar, 0], [xL, 0],
        ])
    })

    setGlyph('F', 70, 510, (p) => {
        const xL = 66, xIn = xL + CS, r = 472
        const midY = Math.round(C * 0.52), h2 = Math.round(CH / 2)
        const cBar = cut(CH)
        poly(p, [
            [xL, C], [r, C], [r - cBar, C - CH], [xIn, C - CH],
            [xIn, midY + h2], [r - 52, midY + h2], [r - 52 - cBar, midY - h2], [xIn, midY - h2],
            [xIn, 0], [xL, 0],
        ])
    })

    // G : squircle + coupe-plan + entaille asymétrique fine en Display (un seul côté, pas pochoir)
    setGlyph('G', 71, 710, (p) => {
        const cx = 366, cy = C / 2
        const l = 58, r = 652
        const top = C + OV, bot = -OV, ry = C / 2 + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + CS, inR = r - CS
        const inKx = (cx - inL) * T, inKy = (ry - CH) * T
        const barY = Math.round(C * 0.44)
        const cTop = cut(CS), cBar = cut(CH)

        p.moveTo(cx, top)
        p.curveTo(cx + (r - cx) * T * 0.92, top, r, cy + ky * 0.85, r - 8, C - 192)
        p.lineTo(inR - 8, C - 192 - cTop)
        p.curveTo(inR - 12, cy + inKy * 0.82, cx + (inR - cx) * T * 0.88, top - CH, cx, top - CH)
        p.curveTo(cx - inKx, top - CH, inL, cy + inKy, inL, cy)
        p.curveTo(inL, cy - inKy, cx - inKx, bot + CH, cx, bot + CH)
        p.curveTo(cx + (inR - cx) * T * 0.9, bot + CH, inR, 128, inR, barY - CH)
        if (useSlit) {
            p.lineTo(inR, barY)
            p.lineTo(r, barY)
            p.lineTo(r, 0)
        } else {
            p.lineTo(374, barY - CH)
            p.lineTo(374 + cBar, barY)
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
                [374 + cBar, barY],
                [inR - capSlitGap, barY],
                [inR - capSlitGap, barY - CH],
                [374, barY - CH],
            ])
        }
    })

    // H : monolithe ; en Display, entaille asymétrique à droite SEULEMENT (d'un seul tenant, zéro pochoir !)
    setGlyph('H', 72, 675, (p) => {
        const lL = 64, lR = lL + CS
        const rR = 611, rL = rR - CS
        const midY = Math.round(C * 0.52), h2 = Math.round(CH / 2)
        const cBar = cut(CH)
        if (useSlit) {
            // Fût gauche + barre attachée (coupée au plan à droite avec gap fin capSlitGap) + fût droit
            poly(p, [
                [lL, C], [lR, C], [lR, midY + h2],
                [rL - capSlitGap, midY + h2],
                [rL - capSlitGap - cBar, midY - h2],
                [lR, midY - h2], [lR, 0], [lL, 0],
            ])
            rectCW(p, rL, 0, rR, C)
        } else {
            poly(p, [
                [lL, C], [lR, C], [lR, midY + h2], [rL, midY + h2], [rL, C], [rR, C],
                [rR, 0], [rL, 0], [rL, midY - h2], [lR, midY - h2], [lR, 0], [lL, 0],
            ])
        }
    })

    // K : étrier architectural (la jambe part du bras diagonal, style haute typographie suisse)
    setGlyph('K', 75, 625, (p) => {
        const xL = 66, xIn = xL + CS, r = 576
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

    // L : coupe-plan sur le pied
    setGlyph('L', 76, 505, (p) => {
        const xL = 66, xR = xL + CS, cBar = cut(CH)
        poly(p, [[xL, C], [xR, C], [xR, CH], [468, CH], [468 - cBar, 0], [xL, 0]])
    })

    // M : jambes verticales + V central Triade (écho grille 60°/120° du logo)
    setGlyph('M', 77, 790, (p) => {
        const lL = 60, lR = lL + CS, rR = 730, rL = rR - CS, mid = 395
        const apexBot = Math.round(C * (0.14 + pole.triadNotch * 0.16))
        const apexW = Math.round(CS * 0.54)
        const notchY = Math.round(C * 0.82)
        const sw = diagW(mid - lL, C - apexBot, CS * 0.92)
        poly(p, [
            [lL, C], [lL + sw, C], [mid, apexBot + Math.round(CH * 1.15)], [rR - sw, C], [rR, C],
            [rR, 0], [rL, 0], [rL, notchY - Math.round(CS * pole.triadNotch)],
            [mid + Math.round(apexW / 2), apexBot], [mid - Math.round(apexW / 2), apexBot],
            [lR, notchY - Math.round(CS * pole.triadNotch)], [lR, 0], [lL, 0],
        ])
    })

    // O : monolithe squircle (fenêtre architecturale)
    setGlyph('O', 79, 710, (p) => {
        const cx = 355, cy = C / 2, rx = 290, ry = C / 2 + OV
        oval(p, cx, cy, rx, ry, { tension: T })
        oval(p, cx, cy, rx - CS, ry - CH, { tension: Math.min(0.84, T + 0.01), ccw: true })
    })

    // Q : monolithe squircle + queue tranchée au plan
    setGlyph('Q', 81, 730, (p) => {
        const cx = 365, cy = C / 2, rx = 294, ry = C / 2 + OV
        const kx = rx * T, ky = ry * T, cTail = cut(CH)
        p.moveTo(cx, cy + ry)
        p.curveTo(cx + kx, cy + ry, cx + rx, cy + ky, cx + rx, cy)
        p.curveTo(cx + rx, cy - ky * 0.72, cx + rx * 0.76, cy - ry * 0.72, cx + 190, cy - ry + 64)
        p.lineTo(648, -56)
        p.lineTo(554, -56 - cTail)
        p.lineTo(466, cy - ry + 14)
        p.curveTo(cx + 68, cy - ry, cx + 32, cy - ry, cx, cy - ry)
        p.curveTo(cx - kx, cy - ry, cx - rx, cy - ky, cx - rx, cy)
        p.curveTo(cx - rx, cy + ky, cx - kx, cy + ry, cx, cy + ry)
        p.close()
        oval(p, cx, cy, rx - CS, ry - CH, { tension: Math.min(0.84, T + 0.01), ccw: true })
    })

    // R : bol squircle + jambe droite oblique TRANCHÉE ; en Display, entaille basse SEULEMENT (bol attaché en haut -> zéro pochoir !)
    setGlyph('R', 82, 635, (p) => {
        const xL = 64, xIn = xL + CS
        const bowlBot = Math.round(C * 0.44), r = 544
        const legW = diagW(582 - 318, bowlBot, CS * 0.96)
        const midB = Math.round((C + bowlBot) / 2)
        const kB = ((C - bowlBot) / 2) * T
        const inKB = Math.max(20, ((C - CH - (bowlBot + CH)) / 2) * T)
        const cBar = cut(CH)

        if (useSlit) {
            // Contour unique d'un seul tenant : bol attaché en haut au fût, ouvert par une fine entaille en bas du bol !
            p.moveTo(xL, C)
            p.lineTo(344, C)
            p.curveTo(344 + (r - 344) * T, C, r, midB + kB, r, midB)
            p.curveTo(r, midB - kB, 344 + (r - 344) * T, bowlBot, 404, bowlBot)
            p.lineTo(582, 0)
            p.lineTo(582 - legW, 0)
            p.lineTo(318, bowlBot)
            p.lineTo(xIn + capSlitGap, bowlBot)
            p.lineTo(xIn + capSlitGap + cBar, bowlBot + CH)
            p.lineTo(338, bowlBot + CH)
            p.curveTo(338 + (r - CS - 338) * T, bowlBot + CH, r - CS, midB - inKB, r - CS, midB)
            p.curveTo(r - CS, midB + inKB, 338 + (r - CS - 338) * T, C - CH, 338, C - CH)
            p.lineTo(xIn, C - CH)
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()
        } else {
            p.moveTo(xL, C)
            p.lineTo(344, C)
            p.curveTo(344 + (r - 344) * T, C, r, midB + kB, r, midB)
            p.curveTo(r, midB - kB, 344 + (r - 344) * T, bowlBot, 404, bowlBot)
            p.lineTo(582, 0)
            p.lineTo(582 - legW, 0)
            p.lineTo(318, bowlBot)
            p.lineTo(xIn, bowlBot)
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()

            p.moveTo(338, C - CH)
            p.lineTo(xIn, C - CH)
            p.lineTo(xIn, bowlBot + CH)
            p.lineTo(338, bowlBot + CH)
            p.curveTo(338 + (r - CS - 338) * T, bowlBot + CH, r - CS, midB - inKB, r - CS, midB)
            p.curveTo(r - CS, midB + inKB, 338 + (r - CS - 338) * T, C - CH, 338, C - CH)
            p.close()
        }
    })

    // T : barre d'État aux extrémités coupées au plan
    setGlyph('T', 84, 585, (p) => {
        const mid = 292, xL = Math.round(mid - CS / 2), xR = xL + CS
        const cBar = cut(CH)
        poly(p, [
            [32 + cBar, C], [553, C], [553 - cBar, C - CH],
            [xR, C - CH], [xR, 0], [xL, 0], [xL, C - CH], [32, C - CH],
        ])
    })

    // U : fond squircle tendu
    setGlyph('U', 85, 670, (p) => {
        const l = 64, r = 606, cx = 335, bot = -OV, yTurn = Math.round(C * 0.36)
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

    // Z : barres d'État coupées au plan
    setGlyph('Z', 90, 570, (p) => {
        const l = 52, r = 518, cBar = cut(CH)
        const sw = diagW(r - l, C - 2 * CH, CS * 0.96)
        poly(p, [
            [l + cBar, C], [r, C], [r, C - CH], [l + sw, CH], [r, CH],
            [r - cBar, 0], [l, 0], [l, CH], [r - sw, C - CH], [l, C - CH],
        ])
    })

    // =========================================================================
    // 2. MINUSCULES UNIFIÉES (a–z : zéro héritage incohérent)
    // =========================================================================

    // a : double étage tendu + coupe-plan
    setGlyph('a', 97, 535, (p) => {
        const l = 50, r = 476, xIn = r - S
        const top = X + OV, bot = -OV
        const bTop = Math.round(X * 0.56)
        const midX = Math.round((l + r) * 0.52)
        const archTurn = Math.round(X * 0.64)
        const bMidY = bTop / 2
        const bRx = (xIn - l) / 2
        const bCx = (l + xIn) / 2
        const cTerm = cut(S)
        const hookTop = X - Math.round(H * 0.98)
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

        oval(p, bCx, bMidY, Math.max(36, (xIn - (l + S)) / 2), Math.max(34, (bTop - 2 * H + 28) / 2), { tension: Math.min(0.84, T), ccw: true })
    })

    setBowlStem('b', 98, { isRight: false, hasAsc: true, hasDesc: false })
    setBowlStem('d', 100, { isRight: true, hasAsc: true, hasDesc: false })
    setBowlStem('p', 112, { isRight: false, hasAsc: false, hasDesc: true })
    setBowlStem('q', 113, { isRight: true, hasAsc: false, hasDesc: true })

    // c : squircle + coupe-plan
    setGlyph('c', 99, 495, (p) => {
        const l = 50, r = 448, cx = 270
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

    // e : squircle + coupe-plan (+ entaille asymétrique fine à gauche de la barre en Display)
    setGlyph('e', 101, 538, (p) => {
        const l = 50, r = 488, cx = (l + r) / 2
        const top = X + OV, bot = -OV
        const cy = X / 2, ry = cy + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + S, inR = r - S
        const inKx = (cx - inL) * T
        const barY = Math.round(X * 0.48), cTerm = cut(S), cBar = cut(H)

        p.moveTo(cx, top)
        p.curveTo(cx + kx, top, r, cy + ky * 0.78, r, barY - 22)
        if (useSlit) {
            p.lineTo(inL + slitGap, barY - 22)
            p.lineTo(inL + slitGap + cBar, barY + H - 22)
            p.lineTo(inR, barY + H - 22)
            p.curveTo(inR, barY + H - 22 + (top - H - (barY + H - 22)) * T, cx + inKx, top - H, cx, top - H)
            p.curveTo(cx - inKx, top - H, inL, cy + (ry - H) * T, inL, cy)
            p.curveTo(inL, cy - (ry - H) * T, cx - inKx, bot + H, cx + 6, bot + H)
        } else {
            p.lineTo(inL, barY - 22)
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
    setGlyph('f', 102, 330, (p) => {
        const xL = 100, xR = xL + S, top = asc + 10, barR = 308
        const cTop = cut(68), cBar = cut(H)
        p.moveTo(262, top)
        p.lineTo(312, top)
        p.lineTo(312 - cTop, top - 68)
        p.lineTo(xR + 26, top - 68)
        p.curveTo(xR + 8, top - 68, xR, top - 88, xR, top - 136)
        p.lineTo(xR, X)
        p.lineTo(barR, X)
        p.lineTo(barR - cBar, X - H)
        p.lineTo(xR, X - H)
        p.lineTo(xR, 0)
        p.lineTo(xL, 0)
        p.lineTo(xL, X - H)
        p.lineTo(26, X - H)
        p.lineTo(26 + cBar, X)
        p.lineTo(xL, X)
        p.lineTo(xL, top - 132)
        p.curveTo(xL, top - 30, 166, top, 262, top)
        p.close()
    })

    // g : queue sculptée et fluide (courbe tendue qui remonte légèrement et coupe net au plan)
    setGlyph('g', 103, 558, (p) => {
        const l = 50, r = 498, xIn = r - S
        const top = X + OV, bot = -OV
        const cy = X / 2, ry = cy + OV
        const cx = (l + xIn) / 2
        const kx = (cx - l) * T, ky = ry * T
        const cTail = cut(H), tailBot = desc + 10

        p.moveTo(xIn, X)
        p.lineTo(r, X)
        p.lineTo(r, tailBot + Math.round(H * 1.55))
        p.curveTo(r, tailBot + 24, r - 84, tailBot, 262, tailBot)
        p.curveTo(164, tailBot, 108, tailBot + 24, 78, tailBot + 72)
        p.lineTo(78 + Math.round(S * 0.72), tailBot + 72 + Math.round(H * 0.78) - cTail)
        p.curveTo(148, tailBot + H + 8, 198, tailBot + H, 262, tailBot + H)
        p.curveTo(xIn - 20, tailBot + H, xIn, tailBot + H + 34, xIn, tailBot + H + 88)
        p.lineTo(xIn, 78)
        p.curveTo(xIn - 24, 14, cx + kx * 0.7, bot, cx, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.curveTo(cx + kx * 0.7, top, xIn - 24, X - 18, xIn, X - 72)
        p.close()

        oval(p, cx, cy, Math.max(38, (xIn - (l + S)) / 2), ry - H, { tension: Math.min(0.84, T + 0.01), ccw: true })
    })

    setGlyph('h', 104, 548, (p) => drawSectionArch(p, 58, 490, true))

    // k : étrier architectural (cohérent avec K)
    setGlyph('k', 107, 495, (p) => {
        const xL = 58, xIn = xL + S, r = 460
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

    // m : MÊME pli de coffrage (Seam) et squircle que n et h !
    setGlyph('m', 109, 825, (p) => {
        const xL = 56, xIn = xL + S, r = 769
        const midL = Math.round((xL + r - S) / 2), midR = midL + S
        const top = X + OV
        const yTurn = Math.round(X * 0.58)
        const seamY = Math.round(X * 0.72) - Math.round(S * pole.seamRatio)
        const seamOff = Math.round(S * Math.min(0.22, pole.seamRatio * 0.46))
        const arch1 = Math.round((xIn + midL) * 0.50)
        const arch2 = Math.round((midR + r) * 0.50)
        const kY = (top - yTurn) * T, inKY = (top - H - yTurn) * T

        p.moveTo(xL, X)
        p.lineTo(xIn, X)
        p.lineTo(xIn, seamY + Math.round(S * 0.18))
        p.lineTo(xIn - seamOff, seamY)
        p.curveTo(xIn - seamOff, seamY + (top - seamY) * T, arch1 - (arch1 - xIn) * T, top, arch1, top)
        p.curveTo(arch1 + (midL - arch1) * T, top, midL + Math.round(S * 0.45), seamY + (top - seamY) * T, midL + Math.round(S * 0.45), seamY)
        p.lineTo(midR - seamOff, seamY)
        p.curveTo(midR - seamOff, seamY + (top - seamY) * T, arch2 - (arch2 - midR) * T, top, arch2, top)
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

    setGlyph('n', 110, 548, (p) => drawSectionArch(p, 58, 490, false))

    // o : monolithe squircle
    setGlyph('o', 111, 548, (p) => {
        const cx = 274, cy = X / 2, rx = 224, ry = X / 2 + OV
        oval(p, cx, cy, rx, ry, { tension: T })
        oval(p, cx, cy, rx - S, ry - H, { tension: Math.min(0.84, T + 0.01), ccw: true })
    })

    // r : pli + coupe-plan
    setGlyph('r', 114, 355, (p) => {
        const xL = 58, xIn = xL + S, r = 336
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
    setGlyph('s', 115, 480, (p) => {
        const cx = 240, top = X + OV - H * 0.5, bot = -OV + H * 0.5
        const midY = Math.round(X * 0.49)
        const rX = 424 - S * 0.46, lX = 56 + S * 0.46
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
    setGlyph('t', 116, 355, (p) => {
        const xL = 118, xR = xL + S, top = C - 48, barR = 330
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
        p.lineTo(26, X - H)
        p.lineTo(26 + cBar, X)
        p.lineTo(xL, X)
        p.close()
    })

    // u : MÊME pli de coffrage (Seam) que n / m / h (symétrie 180°) !
    setGlyph('u', 117, 548, (p) => {
        const xL = 58, r = 490, rIn = r - S, bot = -OV
        const yTurn = Math.round(X * 0.42)
        const seamY = Math.round(X * 0.28) + Math.round(S * pole.seamRatio)
        const seamInX = rIn + Math.round(S * Math.min(0.24, pole.seamRatio * 0.50))
        const peak = Math.round((xL + rIn) * 0.50)
        const outPeak = peak - Math.round(S * 0.08)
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
        p.lineTo(rIn, seamY - Math.round(S * 0.20))
        p.lineTo(seamInX, seamY)
        p.curveTo(seamInX, seamY - (seamY - bot) * T, outPeak + (rIn - outPeak) * T, bot, outPeak, bot)
        p.curveTo(outPeak - (outPeak - xL) * T, bot, xL, yTurn - outKY, xL, yTurn)
        p.close()
    })

    // z : barres coupées au plan
    setGlyph('z', 122, 470, (p) => {
        const l = 48, r = 422, cBar = cut(H)
        const sw = diagW(r - l, X - 2 * H, S * 0.94)
        poly(p, [
            [l + cBar, X], [r, X], [r, X - H], [l + sw, H], [r, H],
            [r - cBar, 0], [l, 0], [l, H], [r - sw, X - H], [l, X - H],
        ])
    })

    // =========================================================================
    // 3. CHIFFRES TABULAIRES HOMOGÈNES (0–9 : même squircle, même plan, ±3 %)
    // =========================================================================

    setGlyph('zero', 48, 580, (p) => {
        const rx = Math.round(202 - (CS - 64) * 0.08)
        const strokeX = Math.round(CS * 0.92), strokeY = Math.round(CH * 0.92)
        oval(p, 290, C / 2, rx, C / 2 + OV, { tension: T })
        oval(p, 290, C / 2, rx - strokeX, C / 2 + OV - strokeY, { tension: Math.min(0.84, T + 0.01), ccw: true })
        if (useSlit) {
            const sw = Math.max(22, Math.round(CS * 0.30))
            poly(p, [
                [290 + rx - strokeX - 4, C / 2 + 112],
                [290 + rx - strokeX - 4, C / 2 + 112 - sw],
                [290 - rx + strokeX + 4, C / 2 - 112],
                [290 - rx + strokeX + 4, C / 2 - 112 + sw],
            ])
        }
    })

    setGlyph('one', 49, 580, (p) => {
        const xL = Math.round(290 - CS * 0.25), xR = xL + CS
        const cFlag = cut(CH)
        poly(p, [[116, C - 124 - cFlag], [116, C - 48 - cFlag], [xL + 4, C], [xR, C], [xR, 0], [xL, 0], [xL, C - 112]])
    })

    setGlyph('two', 50, 580, (p) => {
        const topCenter = C + OV - Math.round(CH * 0.5)
        const rCenter = 514 - Math.round(CS * 0.5)
        const leftWall = 64, botEndX = leftWall + Math.round(CS * 0.78)
        const cBar = cut(CH)
        const segs = [
            { p0: [112, C - 208], p1: [118, topCenter - 32], p2: [198, topCenter], p3: [286, topCenter] },
            { p0: [286, topCenter], p1: [286 + (rCenter - 286) * T, topCenter], p2: [rCenter, C - 185 + 95], p3: [rCenter, C - 185] },
            { p0: [rCenter, C - 185], p1: [rCenter, C - 315], p2: [248, 224], p3: [botEndX, CH] },
        ]
        const { leftPts, rightPts } = sampleSpinePoints(segs, (_t, nx) => (CH * 0.49) * (1 - Math.abs(nx)) + (CS * 0.48) * Math.abs(nx), 5)
        leftPts[leftPts.length - 1] = [Math.min(340, leftPts[leftPts.length - 1][0]), CH]
        rightPts[rightPts.length - 1] = [leftWall, CH]
        emitSmoothCubics(p, leftPts, { startMove: true })
        p.lineTo(518, CH)
        p.lineTo(518 - cBar, 0)
        p.lineTo(leftWall, 0)
        emitSmoothCubics(p, rightPts.slice().reverse(), { startMove: false })
        p.close()
    })

    setGlyph('five', 53, 580, (p) => {
        const bTopCenter = 456 - Math.round(CH * 0.5)
        const bBotCenter = -OV + Math.round(CH * 0.5)
        const cy = Math.round((bTopCenter + bBotCenter) / 2)
        const rCenter = 524 - Math.round(CS * 0.5)
        const lCenter = 64 + Math.round(CS * 0.5)
        const stemTopL = 100, stemBotL = 74, stemW = Math.round(CS * 0.94)
        const cBar = cut(CH)
        const segs = [
            { p0: [stemBotL + Math.round(stemW * 0.55), 394], p1: [180, bTopCenter], p2: [242, bTopCenter], p3: [296, bTopCenter] },
            { p0: [296, bTopCenter], p1: [296 + (rCenter - 296) * T, bTopCenter], p2: [rCenter, cy + 108], p3: [rCenter, cy] },
            { p0: [rCenter, cy], p1: [rCenter, cy - 108], p2: [296 + (rCenter - 296) * T, bBotCenter], p3: [296, bBotCenter] },
            { p0: [296, bBotCenter], p1: [188, bBotCenter], p2: [lCenter, 58], p3: [lCenter, 168] },
        ]
        const { leftPts, rightPts } = sampleSpinePoints(segs, (_t, nx) => (CH * 0.49) * (1 - Math.abs(nx)) + (CS * 0.49) * Math.abs(nx), 4)
        const innerRev = rightPts.slice(1).reverse()
        const innerEndY = innerRev[innerRev.length - 1][1]
        p.moveTo(stemTopL, C)
        p.lineTo(494, C)
        p.lineTo(494 - cBar, C - CH)
        p.lineTo(stemTopL + stemW, C - CH)
        p.lineTo(stemBotL + stemW, 430)
        emitSmoothCubics(p, leftPts.slice(1), { startMove: false })
        emitSmoothCubics(p, innerRev, { startMove: false })
        p.lineTo(stemBotL, innerEndY)
        p.close()
    })

    setGlyph('six', 54, 580, (p) => {
        const top = C + OV, bot = -OV, bTop = Math.round(C * 0.58), bowlTop = bTop + 34
        const inTop = bowlTop - CH, inBot = bot + CH, cTop = cut(CS)
        p.moveTo(318, top)
        p.curveTo(426, top, 496, C - 64, 506, C - 160)
        p.lineTo(506 - CS, C - 160 - cTop)
        p.curveTo(494 - CS, C - 98, 370, top - CH, 314, top - CH)
        p.curveTo(204, top - CH, 154, C - 168, 148, bTop - 42)
        p.curveTo(188, bTop + 18, 248, bowlTop, 312, bowlTop)
        p.curveTo(446, bowlTop, 522, bTop - 64, 522, 206)
        p.curveTo(522, 68, 434, bot, 294, bot)
        p.curveTo(144, bot, 62, 114, 62, C * 0.48)
        p.curveTo(62, C - 120, 158, top, 318, top)
        p.close()
        oval(p, 292, Math.round((inTop + inBot) / 2), Math.max(48, 228 - Math.round(CS * 0.96)), Math.max(40, Math.round((inTop - inBot) / 2)), { tension: Math.min(0.84, T + 0.01), ccw: true })
    })

    setGlyph('seven', 55, 580, (p) => {
        const barEnd = 524, cBar = cut(CH)
        const sw = diagW(barEnd - 150, C, CS * 0.96)
        poly(p, [[64 + cBar, C], [barEnd, C], [barEnd, C - CH], [150 + sw, 0], [150, 0], [barEnd - sw, C - CH], [64, C - CH]])
    })

    setGlyph('eight', 56, 580, (p) => {
        const top = C + OV, bot = -OV, mid = Math.round(C * 0.52)
        const upInTop = top - CH, upInBot = mid + Math.round(CH * 0.48)
        const loInTop = mid - Math.round(CH * 0.48), loInBot = bot + CH
        p.moveTo(290, top)
        p.curveTo(432, top, 500, C - 72, 500, C - 172)
        p.curveTo(500, mid + 32, 466, mid + 10, 418, mid)
        p.curveTo(482, mid - 14, 520, mid - 66, 520, 182)
        p.curveTo(520, 62, 428, bot, 290, bot)
        p.curveTo(152, bot, 60, 62, 60, 182)
        p.curveTo(60, mid - 66, 98, mid - 14, 162, mid)
        p.curveTo(114, mid + 10, 80, mid + 32, 80, C - 172)
        p.curveTo(80, C - 72, 148, top, 290, top)
        p.close()
        oval(p, 290, Math.round((upInTop + upInBot) / 2), Math.max(44, 210 - Math.round(CS * 0.96)), Math.max(36, Math.round((upInTop - upInBot) / 2)), { tension: Math.min(0.84, T), ccw: true })
        oval(p, 290, Math.round((loInTop + loInBot) / 2), Math.max(48, 230 - Math.round(CS * 0.96)), Math.max(40, Math.round((loInTop - loInBot) / 2)), { tension: Math.min(0.84, T), ccw: true })
    })

    setGlyph('nine', 57, 580, (p) => {
        const top = C + OV, bot = -OV, bBot = Math.round(C * 0.42), bowlBot = bBot - 34
        const inTop = top - CH, inBot = bowlBot + CH, cBot = cut(CS)
        p.moveTo(286, top)
        p.curveTo(436, top, 518, C - 114, 518, C * 0.52)
        p.curveTo(518, 120, 422, bot, 262, bot)
        p.curveTo(154, bot, 84, 64, 74, 160)
        p.lineTo(74 + CS, 160 + cBot)
        p.curveTo(86 + CS, 98, 210, CH, 266, CH)
        p.curveTo(376, CH, 426, 168, 432, bBot + 42)
        p.curveTo(392, bBot - 18, 332, bowlBot, 268, bowlBot)
        p.curveTo(134, bowlBot, 58, bBot + 64, 58, C - 206)
        p.curveTo(58, C - 68, 146, top, 286, top)
        p.close()
        oval(p, 288, Math.round((inTop + inBot) / 2), Math.max(48, 228 - Math.round(CS * 0.96)), Math.max(40, Math.round((inTop - inBot) / 2)), { tension: Math.min(0.84, T + 0.01), ccw: true })
    })

    // =========================================================================
    // 4. ACCENTS FRANÇAIS SYNCHRONISÉS SUR LES NOUVELLES BASES MONOLITHY (30 glyphes)
    // =========================================================================

    const drawAcute = (p, cx, yBase) => poly(p, [[cx + 16, yBase + 126], [cx + 98, yBase + 126], [cx - 10, yBase + 18], [cx - 72, yBase + 18]])
    const drawGrave = (p, cx, yBase) => poly(p, [[cx - 98, yBase + 126], [cx - 16, yBase + 126], [cx + 72, yBase + 18], [cx + 10, yBase + 18]])
    const drawCircumflex = (p, cx, yBase) => poly(p, [[cx - 28, yBase + 126], [cx + 28, yBase + 126], [cx + 124, yBase + 18], [cx + 56, yBase + 18], [cx, yBase + 78], [cx - 56, yBase + 18], [cx - 124, yBase + 18]])
    const drawDiaeresis = (p, cx, yBase) => {
        rectCW(p, cx - 98, yBase + 26, cx - 32, yBase + 92)
        rectCW(p, cx + 32, yBase + 26, cx + 98, yBase + 92)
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

    const yMin = X + 82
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
    const drawCapAcute = (p, cx, yBase) => poly(p, [[cx + 12, yBase + 92], [cx + 88, yBase + 92], [cx - 10, yBase + 16], [cx - 68, yBase + 16]])
    const drawCapGrave = (p, cx, yBase) => poly(p, [[cx - 88, yBase + 92], [cx - 12, yBase + 92], [cx + 68, yBase + 16], [cx + 10, yBase + 16]])
    const drawCapCircumflex = (p, cx, yBase) => poly(p, [[cx - 26, yBase + 92], [cx + 26, yBase + 92], [cx + 114, yBase + 16], [cx + 52, yBase + 16], [cx, yBase + 60], [cx - 52, yBase + 16], [cx - 114, yBase + 16]])
    const drawCapDiaeresis = (p, cx, yBase) => {
        rectCW(p, cx - 96, yBase + 20, cx - 30, yBase + 82)
        rectCW(p, cx + 30, yBase + 20, cx + 96, yBase + 82)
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
