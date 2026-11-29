import { emitSmoothCubics } from './curve-fit.mjs'
import { buildNotdef, buildSpace, createGlyph, oval, poly, rectCW, sampleSpinePoints, strokeSpineCW } from './metrics.mjs'

/**
 * Monority Geist — Master Source (Phase 2 Polished)
 * - Précision suisse : superellipses tendues (tension 0.65), terminaisons horizontales, points carrés.
 * - Diagonales calibrées par épaisseur perpendiculaire exacte.
 * - g & s / S lissés avec tangentes G1 et épaisseur d'épine constante.
 * - Jeu complet : A–Z, a–z, 0–9 tabulaires, ponctuation/UI/dev, 30 accents français (115 glyphes).
 */
export const GEIST_CONFIG = {
    familyName: 'Monority Geist',
    styleName: 'Regular',
    weight: 400,
    slug: 'MonorityGeist-Regular',
    unitsPerEm: 1000,
    ascender: 870,
    descender: -220,
    capHeight: 720,
    xHeight: 545,
    stem: 86,
    hBar: 78,
    capStem: 92,
    capBar: 82,
    overshoot: 16,
    tension: 0.65,
}

export const GEIST_MASTERS = {
    light: {
        ...GEIST_CONFIG,
        styleName: 'Light',
        weight: 300,
        slug: 'MonorityGeist-Light',
        xHeight: 540,
        stem: 58,
        hBar: 54,
        capStem: 64,
        capBar: 58,
        tension: 0.65,
    },
    bold: {
        ...GEIST_CONFIG,
        styleName: 'Bold',
        weight: 700,
        slug: 'MonorityGeist-Bold',
        xHeight: 556,
        stem: 132,
        hBar: 114,
        capStem: 142,
        capBar: 120,
        tension: 0.69,
    },
}

export const GEIST_WEIGHTS = [
    GEIST_MASTERS.light,
    { ...GEIST_CONFIG, styleName: 'Regular', weight: 400, slug: 'MonorityGeist-Regular', t: 0.25 },
    { ...GEIST_CONFIG, styleName: 'Medium', weight: 500, slug: 'MonorityGeist-Medium', t: 0.5, xHeight: 548, stem: 100, hBar: 90, capStem: 108, capBar: 96, tension: 0.67 },
    { ...GEIST_CONFIG, styleName: 'SemiBold', weight: 600, slug: 'MonorityGeist-SemiBold', t: 0.75, xHeight: 552, stem: 116, hBar: 102, capStem: 124, capBar: 108, tension: 0.68 },
    GEIST_MASTERS.bold,
]

export function getMonorityGeistGlyphs(cfg = GEIST_CONFIG) {
    const {
        ascender: A,
        descender: D,
        capHeight: C,
        xHeight: X,
        stem: S,
        hBar: H,
        capStem: CS,
        capBar: CH,
        overshoot: OV,
        tension: T,
    } = cfg

    const asc = C + 35 // 755
    const desc = D + 15 // -205

    // Largeur horizontale nécessaire pour obtenir une épaisseur perpendiculaire `thick` sur une diagonale (dx, dy)
    const diagW = (dx, dy, thick) => Math.round((thick * Math.hypot(dx, dy)) / Math.max(1, Math.abs(dy)))

    const glyphs = [buildNotdef(C), buildSpace(255)]
    const builders = new Map()

    const add = (name, unicode, advanceWidth, buildFn) => {
        builders.set(name, { advanceWidth, buildFn })
        glyphs.push(createGlyph(name, unicode, advanceWidth, buildFn))
    }

    const drawCounter = (p, l, r, bot, top) => {
        oval(p, (l + r) / 2, (bot + top) / 2, (r - l) / 2, (top - bot) / 2, {
            tension: T * 0.95,
            ccw: true,
        })
    }

    const drawSquareDot = (p, cx, cy, size = S) => {
        rectCW(p, cx - size / 2, cy - size / 2, cx + size / 2, cy + size / 2)
    }

    const drawArch = (p, xL, r, hasAsc = false) => {
        const xIn = xL + S
        const top = X + OV
        const inkTrap = Math.round(S * 0.28)
        const trapX = xIn - Math.round(S * 0.12)
        const yTurn = Math.round(X * 0.62)
        const joinY = Math.round(X * 0.72) - inkTrap
        const peak = Math.round(xIn + (r - xIn) * 0.52)
        const inPeak = peak - Math.round(S * 0.1)
        const kY = (top - yTurn) * T
        const inKY = (top - H - yTurn) * T

        p.moveTo(xL, hasAsc ? asc : X)
        p.lineTo(xIn, hasAsc ? asc : X)
        p.lineTo(xIn, joinY + 18)
        p.lineTo(trapX, joinY)
        p.curveTo(trapX, joinY + (top - joinY) * T, peak - (peak - xIn) * T, top, peak, top)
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

    const addBowlStem = (name, unicode, { isRight, hasAsc, hasDesc }) => {
        const adv = 580
        const sb = 62
        const top = X + OV
        const bot = -OV
        const cy = X / 2
        const ry = cy + OV
        const ky = ry * T
        const yTop = hasAsc ? asc : X
        const yBot = hasDesc ? desc : 0
        const yJTop = Math.round(X * 0.82)
        const yJBot = Math.round(X * 0.18)

        add(name, unicode, adv, (p) => {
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
                p.curveTo(xR + 10, yJTop + (top - yJTop) * T, cx - kx * 0.85, top, cx, top)
                p.curveTo(cx + kx, top, bR, cy + ky, bR, cy)
                p.curveTo(bR, cy - ky, cx + kx, bot, cx, bot)
                p.curveTo(cx - kx * 0.85, bot, xR + 10, yJBot - (yJBot - bot) * T, xR, yJBot)
                p.lineTo(xR, yBot)
                p.lineTo(xL, yBot)
                p.close()
                drawCounter(p, xR, bR - S, bot + H, top - H)
            } else {
                const cx = (bL + xL) / 2
                const kx = (cx - bL) * T
                p.moveTo(xL, yTop)
                p.lineTo(xR, yTop)
                p.lineTo(xR, yBot)
                p.lineTo(xL, yBot)
                p.lineTo(xL, yJBot)
                p.curveTo(xL - 10, yJBot - (yJBot - bot) * T, cx + kx * 0.85, bot, cx, bot)
                p.curveTo(cx - kx, bot, bL, cy - ky, bL, cy)
                p.curveTo(bL, cy + ky, cx - kx, top, cx, top)
                p.curveTo(cx + kx * 0.85, top, xL - 10, yJTop + (top - yJTop) * T, xL, yJTop)
                p.close()
                drawCounter(p, bL + S, xL, bot + H, top - H)
            }
        })
    }

    // =========================================================================
    // 1. MINUSCULES (a–z)
    // =========================================================================

    // a (double étage lissé)
    add('a', 97, 545, (p) => {
        const sb = 58
        const r = 485
        const xIn = r - S
        const l = 54
        const top = X + OV
        const bTop = Math.round(X * 0.56)
        const midX = Math.round((l + r) * 0.52)
        const archTurn = Math.round(X * 0.65)
        const bMidY = bTop / 2
        const bRx = (xIn - l) / 2
        const bCx = (l + xIn) / 2
        const bJoinTop = Math.min(xIn - 8, bCx + 22)

        const hookTop = X - Math.round(H * 1.05)
        const hookBot = hookTop - Math.round(H * 0.34)
        p.moveTo(sb + 16, hookTop)
        p.curveTo(sb + 44, top - 12, midX - (midX - l) * T * 0.6, top, midX, top)
        p.curveTo(midX + (r - midX) * T, top, r, archTurn + (top - archTurn) * T, r, archTurn)
        p.lineTo(r, 0)
        p.lineTo(xIn, 0)
        p.lineTo(xIn, 42)
        p.curveTo(xIn - bRx * 0.35, -OV, bCx + bRx * T * 0.5, -OV, bCx, -OV)
        p.curveTo(bCx - bRx * T, -OV, l, bMidY - bMidY * T, l, bMidY)
        p.curveTo(l, bMidY + bMidY * T, bCx - bRx * T * 0.8, bTop + 18, bJoinTop, bTop + 18)
        p.lineTo(xIn, bTop + 18)
        p.lineTo(xIn, archTurn)
        p.curveTo(xIn, archTurn + (top - H - archTurn) * T, midX + (xIn - midX) * T, top - H, midX - 4, top - H)
        p.curveTo(midX - (midX - l) * T * 0.6, top - H, sb + 16 + S, hookTop - 6, sb + 16 + S, hookBot)
        p.lineTo(sb + 16, hookBot)
        p.close()

        drawCounter(p, l + S, xIn, H - 14, bTop - H + 14)
    })

    addBowlStem('b', 98, { isRight: false, hasAsc: true, hasDesc: false })

    // c (terminaisons horizontales nettes)
    add('c', 99, 505, (p) => {
        const l = 54
        const r = 458
        const cx = 276
        const top = X + OV
        const bot = -OV
        const cy = X / 2
        const ry = cy + OV
        const kx = (cx - l) * T
        const ky = ry * T
        const inL = l + S
        const inR = r - S
        const inKx = (cx - inL) * T
        const inKy = (ry - H) * T
        const ap = 148
        const cut = 14 // Signature Coupe Monority (~10°)
        p.moveTo(cx, top)
        p.curveTo(cx + (r - cx) * T * 0.9, top, r, cy + ky * 0.85, r, X - ap)
        p.lineTo(inR, X - ap - cut)
        p.curveTo(inR - 6, cy + inKy * 0.8, cx + (inR - cx) * T * 0.85, top - H, cx, top - H)
        p.curveTo(cx - inKx, top - H, inL, cy + inKy, inL, cy)
        p.curveTo(inL, cy - inKy, cx - inKx, bot + H, cx, bot + H)
        p.curveTo(cx + (inR - cx) * T * 0.85, bot + H, inR - 6, cy - inKy * 0.8, inR, ap + cut)
        p.lineTo(r, ap)
        p.curveTo(r, cy - ky * 0.85, cx + (r - cx) * T * 0.9, bot, cx, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.close()
    })

    addBowlStem('d', 100, { isRight: true, hasAsc: true, hasDesc: false })

    // e (barre nette, ouverture propre)
    add('e', 101, 550, (p) => {
        const l = 54
        const r = 496
        const cx = (l + r) / 2
        const top = X + OV
        const bot = -OV
        const cy = X / 2
        const ry = cy + OV
        const kx = (cx - l) * T
        const ky = ry * T
        const inL = l + S
        const inR = r - S
        const inKx = (cx - inL) * T
        const barY = Math.round(X * 0.48)
        p.moveTo(cx, top)
        p.curveTo(cx + kx, top, r, cy + ky * 0.75, r, barY - 22)
        p.lineTo(inL, barY - 22)
        p.curveTo(inL + 4, cy - (cy - H) * T * 0.7, cx - inKx * 0.85, bot + H, cx + 6, bot + H)
        p.curveTo(cx + (inR - cx) * T * 0.9, bot + H, inR - 16, bot + H + 52, inR - 4, 132)
        p.lineTo(r - 4, 102)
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

    // f (contour unique sans trou)
    add('f', 102, 335, (p) => {
        const xL = 104
        const xR = xL + S
        const top = asc + 10
        const barR = 312
        p.moveTo(266, top)
        p.lineTo(316, top)
        p.lineTo(302, top - 70)
        p.lineTo(xR + 28, top - 70)
        p.curveTo(xR + 8, top - 70, xR, top - 90, xR, top - 138)
        p.lineTo(xR, X)
        p.lineTo(barR - 4, X)
        p.lineTo(barR - 16, X - H)
        p.lineTo(xR, X - H)
        p.lineTo(xR, 0)
        p.lineTo(xL, 0)
        p.lineTo(xL, X - H)
        p.lineTo(28, X - H)
        p.lineTo(28, X)
        p.lineTo(xL, X)
        p.lineTo(xL, top - 134)
        p.curveTo(xL, top - 30, 168, top, 266, top)
        p.close()
    })

    // g (queue par épine centrale + décalage normal continu -> courbe 100% lisse)
    add('g', 103, 580, (p) => {
        const adv = 580
        const sb = 62
        const xL = adv - sb - S // 432
        const xR = xL + S // 518
        const bL = sb - 4 // 58
        const top = X + OV
        const bot = -OV
        const cy = X / 2
        const ry = cy + OV
        const ky = ry * T
        const cx = (bL + xL) / 2 // 245
        const kx = (cx - bL) * T
        const yJTop = Math.round(X * 0.82)
        const yJBot = Math.round(X * 0.18)

        const stemMidX = (xL + xR) / 2 // 475
        const hookCenterY = -168
        const hookMidX = 278
        const yStart = -36
        const { leftPts, rightPts } = sampleSpinePoints(
            [
                {
                    p0: [stemMidX, yStart],
                    p1: [stemMidX, yStart - (yStart - hookCenterY) * T],
                    p2: [hookMidX + (stemMidX - hookMidX) * T, hookCenterY],
                    p3: [hookMidX, hookCenterY],
                },
                {
                    p0: [hookMidX, hookCenterY],
                    p1: [hookMidX - 102, hookCenterY],
                    p2: [132, hookCenterY + 18],
                    p3: [108, hookCenterY + 54],
                },
            ],
            (_t, nx) => (H * 0.48) * (1 - Math.abs(nx)) + (S * 0.5) * Math.abs(nx),
            5
        )

        p.moveTo(cx, top)
        p.curveTo(cx + kx * 0.85, top, xL - 10, yJTop + (top - yJTop) * T, xL, yJTop)
        p.lineTo(xL, X)
        p.lineTo(xR, X)
        // Courbes cubiques G1 sur la droite (leftPts) puis retour par l'intérieur (rightPts inversé)
        emitSmoothCubics(p, leftPts, { startMove: false })
        emitSmoothCubics(p, rightPts.slice().reverse(), { startMove: false })
        p.lineTo(xL, yJBot)
        p.curveTo(xL - 10, yJBot - (yJBot - bot) * T, cx + kx * 0.85, bot, cx, bot)
        p.curveTo(cx - kx, bot, bL, cy - ky, bL, cy)
        p.curveTo(bL, cy + ky, cx - kx, top, cx, top)
        p.close()

        drawCounter(p, bL + S, xL, bot + H, top - H)
    })

    add('h', 104, 575, (p) => drawArch(p, 62, 513, true))

    // i
    add('i', 105, 245, (p) => {
        const xL = 80
        rectCW(p, xL, 0, xL + S, X)
        drawSquareDot(p, 123, X + 122, S)
    })

    // j
    add('j', 106, 255, (p) => {
        const xL = 104
        const xR = xL + S
        p.moveTo(xL, X)
        p.lineTo(xR, X)
        p.lineTo(xR, desc + 92)
        p.curveTo(xR, desc, 134, desc - 12, 56, desc - 12)
        p.lineTo(22, desc - 12)
        p.lineTo(22, desc + 60)
        p.lineTo(54, desc + 60)
        p.curveTo(xL - 6, desc + 60, xL, desc + 76, xL, desc + 115)
        p.close()
        drawSquareDot(p, xL + S / 2, X + 122, S)
    })

    // k (épaisseur perpendiculaire calibrée)
    add('k', 107, 505, (p) => {
        const xL = 62
        const xIn = xL + S
        const r = 468
        const midY = Math.round(X * 0.45)
        const wArm = diagW(r - xIn - 40, X - midY, S * 0.94)
        poly(p, [
            [xL, asc],
            [xIn, asc],
            [xIn, midY + 46],
            [r - wArm, X],
            [r, X],
            [Math.round((xIn + r) * 0.52), midY + 14],
            [r + 8, 0],
            [r + 8 - wArm, 0],
            [Math.round((xIn + r) * 0.46), midY - 22],
            [xIn, midY - 64],
            [xIn, 0],
            [xL, 0],
        ])
    })

    // l (droit Geist)
    add('l', 108, 245, (p) => {
        rectCW(p, 80, 0, 80 + S, asc)
    })

    // m
    add('m', 109, 850, (p) => {
        const xL = 60
        const xIn = xL + S
        const r = 790
        const midL = Math.round((xL + r - S) / 2)
        const midR = midL + S
        const midJoin = Math.round((midL + midR) / 2)
        const top = X + OV
        const yTurn = Math.round(X * 0.62)
        const joinM = Math.round(X * 0.72)
        const arch1 = Math.round((xIn + midL) * 0.52)
        const arch2 = Math.round((midR + r) * 0.52)
        const kY = (top - yTurn) * T
        const inKY = (top - H - yTurn) * T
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

    add('n', 110, 575, (p) => drawArch(p, 62, 513, false))

    // o
    add('o', 111, 575, (p) => {
        oval(p, 288, X / 2, 232, X / 2 + OV, { tension: T })
        oval(p, 288, X / 2, 232 - S, X / 2 + OV - H, { tension: T * 0.94, ccw: true })
    })

    addBowlStem('p', 112, { isRight: false, hasAsc: false, hasDesc: true })
    addBowlStem('q', 113, { isRight: true, hasAsc: false, hasDesc: true })

    // r (épaule lissée)
    add('r', 114, 365, (p) => {
        const xL = 62
        const xIn = xL + S
        const r = 342
        const top = X + OV
        const archW = r - xIn
        const cut = 16
        p.moveTo(xL, X)
        p.lineTo(xIn, X)
        p.lineTo(xIn, Math.round(X * 0.72))
        p.curveTo(xIn, top - 16, xIn + archW * 0.45, top, r - 22, top)
        p.curveTo(r - 12, top, r - 4, top - 4, r, top - 10)
        p.lineTo(r - cut, top - H - 14)
        p.curveTo(r - 18, top - H - 2, r - 28, top - H, r - 38, top - H)
        p.curveTo(xIn + archW * 0.35, top - H, xIn, Math.round(X * 0.65), xIn, Math.round(X * 0.58))
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()
    })

    // s (épine centrale cubique + décalage normal uniforme -> zéro pincement)
    add('s', 115, 490, (p) => {
        const cx = 245
        const top = X + OV - H * 0.5
        const bot = -OV + H * 0.5
        const midY = Math.round(X * 0.49)
        const rX = 432 - S * 0.46
        const lX = 58 + S * 0.46
        const topCY = Math.round((midY + top) / 2) + 8
        const botCY = Math.round((bot + midY) / 2) - 8
        const kx = (rX - cx) * T

        const segs = [
            // Terminal haut-droite -> sommet haut
            { p0: [rX, X - 132], p1: [rX, top - (top - (X - 132)) * (1 - T)], p2: [cx + kx * 0.9, top], p3: [cx, top] },
            // Sommet haut -> flanc haut-gauche
            { p0: [cx, top], p1: [cx - kx * 0.95, top], p2: [lX, top - (top - topCY) * (1 - T)], p3: [lX, topCY] },
            // Flanc haut-gauche -> inflexion centrale -> flanc bas-droite
            { p0: [lX, topCY], p1: [lX, midY + 46], p2: [rX + 6, midY - 46], p3: [rX + 6, botCY] },
            // Flanc bas-droite -> base
            { p0: [rX + 6, botCY], p1: [rX + 6, bot + (botCY - bot) * (1 - T)], p2: [cx + kx * 0.95, bot], p3: [cx, bot] },
            // Base -> terminal bas-gauche
            { p0: [cx, bot], p1: [cx - kx * 0.9, bot], p2: [lX - 4, bot + (142 - bot) * (1 - T)], p3: [lX - 4, 142] },
        ]
        // Épaisseur optique : S*0.46 sur les flancs verticaux, H*0.49 sur les courbes horizontales
        strokeSpineCW(p, segs, (_t, nx, _ny) => (H * 0.49) * (1 - Math.abs(nx)) + (S * 0.46) * Math.abs(nx))
    })

    // t (contour unique sans trou)
    add('t', 116, 365, (p) => {
        const xL = 122
        const xR = xL + S
        const top = C - 52
        const barR = 334
        const topCut = Math.round(S * 0.28)
        p.moveTo(xL, top - topCut)
        p.lineTo(xR, top)
        p.lineTo(xR, X)
        p.lineTo(barR, X)
        p.lineTo(barR - 12, X - H)
        p.lineTo(xR, X - H)
        p.lineTo(xR, 128)
        p.curveTo(xR, 76, xR + 28, 66, barR - 14, 66)
        p.lineTo(barR + 8, 66)
        p.lineTo(barR - 6, -10)
        p.curveTo(barR - 38, -14, xR + 28, -14, xR + 12, -14)
        p.curveTo(xL + 22, -14, xL, 35, xL, 125)
        p.lineTo(xL, X - H)
        p.lineTo(30, X - H)
        p.lineTo(30, X)
        p.lineTo(xL, X)
        p.close()
    })

    // u
    add('u', 117, 575, (p) => {
        const xL = 62
        const r = 513
        const rIn = r - S
        const bot = -OV
        const yTurn = Math.round(X * 0.38)
        const peak = Math.round((xL + rIn) * 0.48)
        const outPeak = peak - Math.round(S * 0.1)
        const inKY = (yTurn - bot - H) * T
        const outKY = (yTurn - bot) * T
        p.moveTo(xL, X)
        p.lineTo(xL + S, X)
        p.lineTo(xL + S, yTurn)
        p.curveTo(xL + S, yTurn - inKY, peak - (peak - xL - S) * T, bot + H, peak, bot + H)
        p.curveTo(peak + (rIn - peak) * T, bot + H, rIn, yTurn - inKY, rIn, yTurn)
        p.lineTo(rIn, X)
        p.lineTo(r, X)
        p.lineTo(r, 0)
        p.lineTo(rIn, 0)
        p.lineTo(rIn, Math.round(X * 0.28))
        p.curveTo(rIn, bot + 16, outPeak + (rIn - outPeak) * T, bot, outPeak, bot)
        p.curveTo(outPeak - (outPeak - xL) * T, bot, xL, yTurn - outKY, xL, yTurn)
        p.close()
    })

    // v, w, x, y, z (approches resserrées + diagonales calibrées via diagW)
    add('v', 118, 480, (p) => {
        const l = 22
        const r = 458
        const mid = 240
        const sw = diagW(mid - l, X, S * 0.96)
        poly(p, [
            [l, X],
            [l + sw, X],
            [mid, 122],
            [r - sw, X],
            [r, X],
            [mid + Math.round(S * 0.46), 0],
            [mid - Math.round(S * 0.46), 0],
        ])
    })

    add('w', 119, 720, (p) => {
        const l = 20
        const r = 700
        const mid = 360
        const v1 = 190
        const v2 = 530
        const sw = diagW(v1 - l, X, S * 0.92)
        poly(p, [
            [l, X],
            [l + sw, X],
            [v1, 140],
            [mid - Math.round(S * 0.46), X],
            [mid + Math.round(S * 0.46), X],
            [v2, 140],
            [r - sw, X],
            [r, X],
            [v2 + Math.round(S * 0.44), 0],
            [v2 - Math.round(S * 0.44), 0],
            [mid, 345],
            [v1 + Math.round(S * 0.44), 0],
            [v1 - Math.round(S * 0.44), 0],
        ])
    })

    add('x', 120, 485, (p) => {
        const l = 28
        const r = 457
        const mid = 243
        const yC = Math.round(X * 0.5)
        const sw = diagW(r - l, X, S * 0.94)
        poly(p, [
            [l + 6, X],
            [l + 6 + sw, X],
            [mid, yC + 56],
            [r - 6 - sw, X],
            [r - 6, X],
            [mid + Math.round(sw * 0.56), yC],
            [r, 0],
            [r - sw, 0],
            [mid, yC - 56],
            [l + sw, 0],
            [l, 0],
            [mid - Math.round(sw * 0.56), yC],
        ])
    })

    add('y', 121, 480, (p) => {
        const l = 22
        const r = 458
        const mid = 240
        const sw = diagW(mid - l, X, S * 0.96)
        poly(p, [
            [l, X],
            [l + sw, X],
            [mid, 126],
            [r - sw, X],
            [r, X],
            [mid - 12, desc],
            [mid - 12 - sw, desc],
            [mid - Math.round(S * 0.48), 16],
        ])
    })

    add('z', 122, 480, (p) => {
        poly(p, [
            [46, X],
            [434, X],
            [434, X - H],
            [162, H],
            [440, H],
            [440, 0],
            [40, 0],
            [40, H],
            [312, X - H],
            [46, X - H],
        ])
    })

    // =========================================================================
    // 2. MAJUSCULES (A–Z)
    // =========================================================================

    add('A', 65, 670, (p) => {
        const mid = 335
        const barY = Math.round(C * 0.34)
        const sw = diagW(mid - 48, C, CS * 0.96)
        poly(p, [
            [mid - Math.round(sw * 0.5), C],
            [mid + Math.round(sw * 0.5), C],
            [622, 0],
            [622 - sw, 0],
            [474, barY - CH / 2],
            [196, barY - CH / 2],
            [48 + sw, 0],
            [48, 0],
        ])
        poly(p, [
            [mid, C - 122],
            [224, barY + CH / 2],
            [446, barY + CH / 2],
        ])
    })

    add('B', 66, 640, (p) => {
        const xL = 72
        const xIn = xL + CS
        const midY = Math.round(C * 0.52)
        const rTop = 558
        const rBot = 584
        p.moveTo(xL, C)
        p.lineTo(366, C)
        p.curveTo(504, C, rTop, C - 60, rTop, Math.round((C + midY) / 2))
        p.curveTo(rTop, midY + 45, 512, midY + 12, 448, midY)
        p.curveTo(532, midY - 14, rBot, midY - 58, rBot, Math.round(midY / 2))
        p.curveTo(rBot, 62, 508, 0, 376, 0)
        p.lineTo(xL, 0)
        p.close()

        p.moveTo(356, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, midY + CH / 2)
        p.lineTo(358, midY + CH / 2)
        p.curveTo(440, midY + CH / 2, rTop - CS, midY + 60, rTop - CS, Math.round((C + midY) / 2))
        p.curveTo(rTop - CS, C - 96, 440, C - CH, 356, C - CH)
        p.close()

        p.moveTo(368, midY - CH / 2)
        p.lineTo(xIn, midY - CH / 2)
        p.lineTo(xIn, CH)
        p.lineTo(370, CH)
        p.curveTo(458, CH, rBot - CS, 96, rBot - CS, Math.round(midY / 2))
        p.curveTo(rBot - CS, midY - 68, 458, midY - CH / 2, 368, midY - CH / 2)
        p.close()
    })

    add('C', 67, 670, (p) => {
        const cx = 370
        const top = C + OV
        const bot = -OV
        const cut = 20
        p.moveTo(cx, top)
        p.curveTo(524, top, 606, C - 82, 618, C - 200)
        p.lineTo(526, C - 200 - cut)
        p.curveTo(512, C - 122, 460, top - CH, cx, top - CH)
        p.curveTo(228, top - CH, 154, C - 155, 154, C / 2)
        p.curveTo(154, 155, 228, bot + CH, cx, bot + CH)
        p.curveTo(462, bot + CH, 514, 122, 528, 200 + cut)
        p.lineTo(620, 200)
        p.curveTo(608, 82, 524, bot, cx, bot)
        p.curveTo(170, bot, 62, 148, 62, C / 2)
        p.curveTo(62, C - 148, 170, top, cx, top)
        p.close()
    })

    add('D', 68, 690, (p) => {
        const xL = 72
        const xIn = xL + CS
        const r = 626
        p.moveTo(xL, C)
        p.lineTo(350, C)
        p.curveTo(536, C, r, C - 135, r, C / 2)
        p.curveTo(r, 135, 536, 0, 350, 0)
        p.lineTo(xL, 0)
        p.close()

        p.moveTo(344, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, CH)
        p.lineTo(344, CH)
        p.curveTo(478, CH, r - CS, 165, r - CS, C / 2)
        p.curveTo(r - CS, C - 165, 478, C - CH, 344, C - CH)
        p.close()
    })

    add('E', 69, 560, (p) => {
        const xL = 72
        const xIn = xL + CS
        const r = 508
        const midY = Math.round(C * 0.52)
        poly(p, [
            [xL, C],
            [r, C],
            [r, C - CH],
            [xIn, C - CH],
            [xIn, midY + CH / 2],
            [r - 44, midY + CH / 2],
            [r - 44, midY - CH / 2],
            [xIn, midY - CH / 2],
            [xIn, CH],
            [r + 4, CH],
            [r + 4, 0],
            [xL, 0],
        ])
    })

    add('F', 70, 530, (p) => {
        const xL = 72
        const xIn = xL + CS
        const r = 486
        const midY = Math.round(C * 0.52)
        poly(p, [
            [xL, C],
            [r, C],
            [r, C - CH],
            [xIn, C - CH],
            [xIn, midY + CH / 2],
            [r - 54, midY + CH / 2],
            [r - 54, midY - CH / 2],
            [xIn, midY - CH / 2],
            [xIn, 0],
            [xL, 0],
        ])
    })

    add('G', 71, 725, (p) => {
        const cx = 378
        const top = C + OV
        const bot = -OV
        const barY = Math.round(C * 0.44)
        p.moveTo(cx, top)
        p.curveTo(538, top, 636, C - 108, 658, C - 216)
        p.lineTo(568, C - 234)
        p.curveTo(544, C - 138, 476, top - CH, cx, top - CH)
        p.curveTo(226, top - CH, 152, C - 165, 152, C / 2)
        p.curveTo(152, 165, 226, bot + CH, cx, bot + CH)
        p.curveTo(500, bot + CH, 576, 135, 582, barY - CH)
        p.lineTo(382, barY - CH)
        p.lineTo(398, barY)
        p.lineTo(668, barY)
        p.lineTo(668, 0)
        p.lineTo(598, 0)
        p.lineTo(588, 92)
        p.curveTo(542, 22, 468, bot, cx, bot)
        p.curveTo(170, bot, 62, 155, 62, C / 2)
        p.curveTo(62, C - 155, 170, top, cx, top)
        p.close()
    })

    add('H', 72, 690, (p) => {
        const lL = 72
        const lR = lL + CS
        const rR = 618
        const rL = rR - CS
        const midY = Math.round(C * 0.52)
        poly(p, [
            [lL, C],
            [lR, C],
            [lR, midY + CH / 2],
            [rL, midY + CH / 2],
            [rL, C],
            [rR, C],
            [rR, 0],
            [rL, 0],
            [rL, midY - CH / 2],
            [lR, midY - CH / 2],
            [lR, 0],
            [lL, 0],
        ])
    })

    add('I', 73, 255, (p) => {
        const xL = 82
        rectCW(p, xL, 0, xL + CS, C)
    })

    add('J', 74, 450, (p) => {
        const r = 384
        const xL = r - CS
        p.moveTo(xL, C)
        p.lineTo(r, C)
        p.lineTo(r, 175)
        p.curveTo(r, 55, 316, -OV, 202, -OV)
        p.curveTo(102, -OV, 46, 52, 40, 138)
        p.lineTo(128, 138)
        p.curveTo(134, 84, 164, CH - 10, 212, CH - 10)
        p.curveTo(282, CH - 10, xL, 96, xL, 175)
        p.close()
    })

    add('K', 75, 640, (p) => {
        const xL = 72
        const xIn = xL + CS
        const r = 590
        const midY = Math.round(C * 0.48)
        const wArm = diagW(r - xIn, C - midY, CS * 0.94)
        poly(p, [
            [xL, C],
            [xIn, C],
            [xIn, midY + 46],
            [r - wArm, C],
            [r, C],
            [316, midY + 14],
            [r + 10, 0],
            [r + 10 - wArm, 0],
            [244, midY - 26],
            [xIn, midY - 82],
            [xIn, 0],
            [xL, 0],
        ])
    })

    add('L', 76, 510, (p) => {
        const xL = 72
        const xIn = xL + CS
        poly(p, [
            [xL, C],
            [xIn, C],
            [xIn, CH],
            [468, CH],
            [468, 0],
            [xL, 0],
        ])
    })

    add('M', 77, 815, (p) => {
        const mid = 408
        poly(p, [
            [70, C],
            [180, C],
            [mid, 165],
            [635, C],
            [745, C],
            [745, 0],
            [745 - CS, 0],
            [745 - CS, C - 160],
            [mid + 38, 0],
            [mid - 38, 0],
            [70 + CS, C - 160],
            [70 + CS, 0],
            [70, 0],
        ])
    })

    add('N', 78, 690, (p) => {
        const l = 72
        const r = 618
        poly(p, [
            [l, C],
            [l + 106, C],
            [r - CS, 160],
            [r - CS, C],
            [r, C],
            [r, 0],
            [r - 106, 0],
            [l + CS, C - 160],
            [l + CS, 0],
            [l, 0],
        ])
    })

    add('O', 79, 750, (p) => {
        oval(p, 375, C / 2, 312, C / 2 + OV, { tension: T })
        oval(p, 375, C / 2, 312 - CS, C / 2 + OV - CH, { tension: T * 0.95, ccw: true })
    })

    add('P', 80, 610, (p) => {
        const xL = 72
        const xIn = xL + CS
        const bowlBot = Math.round(C * 0.44)
        const r = 550
        p.moveTo(xL, C)
        p.lineTo(350, C)
        p.curveTo(494, C, r, C - 76, r, Math.round((C + bowlBot) / 2))
        p.curveTo(r, bowlBot + 68, 492, bowlBot, 350, bowlBot)
        p.lineTo(xIn, bowlBot)
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()

        p.moveTo(342, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, bowlBot + CH)
        p.lineTo(342, bowlBot + CH)
        p.curveTo(436, bowlBot + CH, r - CS, bowlBot + 110, r - CS, Math.round((C + bowlBot) / 2))
        p.curveTo(r - CS, C - 110, 436, C - CH, 342, C - CH)
        p.close()
    })

    add('Q', 81, 750, (p) => {
        const cx = 375
        const cy = C / 2
        const rx = 312
        const ry = C / 2 + OV
        const kx = rx * T
        const ky = ry * T
        p.moveTo(cx, cy + ry)
        p.curveTo(cx + kx, cy + ry, cx + rx, cy + ky, cx + rx, cy)
        p.curveTo(cx + rx, cy - ky * 0.72, cx + rx * 0.76, cy - ry * 0.72, cx + 194, cy - ry + 64)
        p.lineTo(666, -68)
        p.lineTo(570, -68)
        p.lineTo(476, cy - ry + 14)
        p.curveTo(cx + 68, cy - ry, cx + 32, cy - ry, cx, cy - ry)
        p.curveTo(cx - kx, cy - ry, cx - rx, cy - ky, cx - rx, cy)
        p.curveTo(cx - rx, cy + ky, cx - kx, cy + ry, cx, cy + ry)
        p.close()
        oval(p, cx, cy, rx - CS, ry - CH, { tension: T * 0.95, ccw: true })
    })

    add('R', 82, 650, (p) => {
        const xL = 72
        const xIn = xL + CS
        const bowlBot = Math.round(C * 0.44)
        const r = 550
        const sw = diagW(580 - 336, bowlBot, CS * 0.96)
        p.moveTo(xL, C)
        p.lineTo(350, C)
        p.curveTo(494, C, r, C - 76, r, Math.round((C + bowlBot) / 2))
        p.curveTo(r, bowlBot + 62, 498, bowlBot + 10, 422, bowlBot + 4)
        p.curveTo(486, bowlBot - 16, 542, bowlBot * 0.56, 586, 0)
        p.lineTo(586 - sw, 0)
        p.curveTo(448, bowlBot * 0.52, 396, bowlBot - 12, 336, bowlBot)
        p.lineTo(xIn, bowlBot)
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()

        p.moveTo(342, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, bowlBot + CH)
        p.lineTo(342, bowlBot + CH)
        p.curveTo(436, bowlBot + CH, r - CS, bowlBot + 110, r - CS, Math.round((C + bowlBot) / 2))
        p.curveTo(r - CS, C - 110, 436, C - CH, 342, C - CH)
        p.close()
    })

    // S (épine centrale cubique + décalage normal uniforme -> zéro pincement)
    add('S', 83, 595, (p) => {
        const cx = 298
        const top = C + OV - CH * 0.5
        const bot = -OV + CH * 0.5
        const midY = Math.round(C * 0.51)
        const rX = 538 - CS * 0.46
        const lX = 58 + CS * 0.46
        const topCY = Math.round((midY + top) / 2) + 12
        const botCY = Math.round((bot + midY) / 2) - 12
        const kx = (rX - cx) * T

        const segs = [
            { p0: [rX, C - 180], p1: [rX, top - (top - (C - 180)) * (1 - T)], p2: [cx + kx * 0.9, top], p3: [cx, top] },
            { p0: [cx, top], p1: [cx - kx * 0.95, top], p2: [lX, top - (top - topCY) * (1 - T)], p3: [lX, topCY] },
            { p0: [lX, topCY], p1: [lX, midY + 62], p2: [rX + 8, midY - 62], p3: [rX + 8, botCY] },
            { p0: [rX + 8, botCY], p1: [rX + 8, bot + (botCY - bot) * (1 - T)], p2: [cx + kx * 0.95, bot], p3: [cx, bot] },
            { p0: [cx, bot], p1: [cx - kx * 0.9, bot], p2: [lX - 6, bot + (190 - bot) * (1 - T)], p3: [lX - 6, 190] },
        ]
        strokeSpineCW(p, segs, (_t, nx) => (CH * 0.49) * (1 - Math.abs(nx)) + (CS * 0.46) * Math.abs(nx))
    })

    add('T', 84, 570, (p) => {
        const mid = 285
        const xL = mid - CS / 2
        const xR = mid + CS / 2
        poly(p, [
            [34, C],
            [536, C],
            [536, C - CH],
            [xR, C - CH],
            [xR, 0],
            [xL, 0],
            [xL, C - CH],
            [34, C - CH],
        ])
    })

    add('U', 85, 690, (p) => {
        const xL = 72
        const r = 618
        const rIn = r - CS
        const bot = -OV
        p.moveTo(xL, C)
        p.lineTo(xL + CS, C)
        p.lineTo(xL + CS, 230)
        p.curveTo(xL + CS, 108, 220, bot + CH, 345, bot + CH)
        p.curveTo(470, bot + CH, rIn, 108, rIn, 230)
        p.lineTo(rIn, C)
        p.lineTo(r, C)
        p.lineTo(r, 235)
        p.curveTo(r, 68, 518, bot, 345, bot)
        p.curveTo(172, bot, xL, 68, xL, 235)
        p.close()
    })

    add('V', 86, 650, (p) => {
        const mid = 325
        const sw = diagW(mid - 40, C, CS * 0.96)
        poly(p, [
            [40, C],
            [40 + sw, C],
            [mid, 118],
            [610 - sw, C],
            [610, C],
            [mid + Math.round(CS * 0.48), 0],
            [mid - Math.round(CS * 0.48), 0],
        ])
    })

    add('W', 87, 905, (p) => {
        const mid = 452
        const sw = diagW(220, C, CS * 0.92)
        poly(p, [
            [38, C],
            [38 + sw, C],
            [260, 148],
            [mid - Math.round(CS * 0.46), C],
            [mid + Math.round(CS * 0.46), C],
            [644, 148],
            [867 - sw, C],
            [867, C],
            [694, 0],
            [608, 0],
            [mid, 450],
            [296, 0],
            [210, 0],
        ])
    })

    add('X', 88, 650, (p) => {
        const mid = 325
        const yC = Math.round(C * 0.52)
        const sw = diagW(560, C, CS * 0.94)
        poly(p, [
            [46, C],
            [46 + sw, C],
            [mid, yC + 64],
            [604 - sw, C],
            [604, C],
            [mid + Math.round(sw * 0.56), yC],
            [614, 0],
            [614 - sw, 0],
            [mid, yC - 64],
            [36 + sw, 0],
            [36, 0],
            [mid - Math.round(sw * 0.56), yC],
        ])
    })

    add('Y', 89, 620, (p) => {
        const mid = 310
        const xL = mid - CS / 2
        const xR = mid + CS / 2
        const sw = diagW(mid - 40, C - 340, CS * 0.94)
        poly(p, [
            [40, C],
            [40 + sw, C],
            [mid, 340],
            [580 - sw, C],
            [580, C],
            [xR, 276],
            [xR, 0],
            [xL, 0],
            [xL, 276],
        ])
    })

    add('Z', 90, 590, (p) => {
        poly(p, [
            [48, C],
            [542, C],
            [542, C - CH],
            [162, CH],
            [548, CH],
            [548, 0],
            [42, 0],
            [42, CH],
            [422, C - CH],
            [48, C - CH],
        ])
    })

    // =========================================================================
    // 3. CHIFFRES TABULAIRES (0–9, largeur fixe 580, épaisseur liée à CS/CH)
    // =========================================================================

    add('zero', 48, 580, (p) => {
        const rx = Math.round(204 - (CS - 64) * 0.1)
        const strokeX = Math.round(CS * 0.92)
        const strokeY = Math.round(CH * 0.92)
        const outerT = Number((0.64 + (T - 0.65) * 0.35).toFixed(3))
        oval(p, 290, C / 2, rx, C / 2 + OV, { tension: outerT })
        oval(p, 290, C / 2, rx - strokeX, C / 2 + OV - strokeY, { tension: Math.min(0.7, outerT + 0.03), ccw: true })
    })
    add('one', 49, 580, (p) => {
        const xL = Math.round(290 - CS * 0.25)
        const xR = xL + CS
        poly(p, [
            [126, C - 135],
            [126, C - 56],
            [xL + 6, C],
            [xR, C],
            [xR, 0],
            [xL, 0],
            [xL, C - 108],
        ])
    })
    add('two', 50, 580, (p) => {
        const topCenter = C + OV - Math.round(CH * 0.5)
        const rCenter = 514 - Math.round(CS * 0.5)
        const leftWall = 64
        const botEndX = leftWall + Math.round(CS * 0.78)
        const segs = [
            { p0: [112, C - 208], p1: [118, topCenter - 32], p2: [198, topCenter], p3: [286, topCenter] },
            { p0: [286, topCenter], p1: [286 + (rCenter - 286) * T, topCenter], p2: [rCenter, C - 185 + 95], p3: [rCenter, C - 185] },
            { p0: [rCenter, C - 185], p1: [rCenter, C - 315], p2: [248, 224], p3: [botEndX, CH] },
        ]
        const { leftPts, rightPts } = sampleSpinePoints(
            segs,
            (_t, nx) => (CH * 0.49) * (1 - Math.abs(nx)) + (CS * 0.48) * Math.abs(nx),
            5
        )
        // Aligner la sortie externe sur y=CH et l'entrée interne sur (leftWall, CH)
        leftPts[leftPts.length - 1] = [Math.min(340, leftPts[leftPts.length - 1][0]), CH]
        rightPts[rightPts.length - 1] = [leftWall, CH]

        emitSmoothCubics(p, leftPts, { startMove: true })
        p.lineTo(518, CH)
        p.lineTo(518, 0)
        p.lineTo(leftWall, 0)
        emitSmoothCubics(p, rightPts.slice().reverse(), { startMove: false })
        p.close()
    })
    add('three', 51, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const mid = Math.round(C * 0.52)
        const rTop = 506
        const rBot = 522
        const inTopR = rTop - CS
        const inBotR = rBot - CS
        const halfMid = Math.round(CH * 0.45)
        p.moveTo(286, top)
        p.curveTo(432, top, rTop, C - 72, rTop, C - 178)
        p.curveTo(rTop, C - 256, 456, mid + 24, 384, mid + 8)
        p.curveTo(474, mid - 12, rBot, mid - 72, rBot, 185)
        p.curveTo(rBot, 62, 426, bot, 282, bot)
        p.curveTo(140, bot, 66, 68, 58, 178)
        p.lineTo(58 + CS, 178)
        p.curveTo(66 + CS, 102, 206, CH - 10, 284, CH - 10)
        p.curveTo(376, CH - 10, inBotR, 102, inBotR, 184)
        p.curveTo(inBotR, 274, 370, mid - halfMid, 266, mid - halfMid)
        p.lineTo(222, mid - halfMid)
        p.lineTo(222, mid + halfMid)
        p.lineTo(266, mid + halfMid)
        p.curveTo(356, mid + halfMid, inTopR, C - 245, inTopR, C - 176)
        p.curveTo(inTopR, C - 104, 364, top - CH, 284, top - CH)
        p.curveTo(208, top - CH, 166, C - 115, 158, C - 185)
        p.lineTo(72, C - 185)
        p.curveTo(82, C - 66, 160, top, 286, top)
        p.close()
    })
    add('four', 52, 580, (p) => {
        const xL = 366
        const xR = xL + CS
        const barTop = 248
        const barBot = barTop - CH
        poly(p, [
            [338, C],
            [xR, C],
            [xR, barTop],
            [536, barTop],
            [536, barBot],
            [xR, barBot],
            [xR, 0],
            [xL, 0],
            [xL, barBot],
            [42, barBot],
            [42, barTop],
        ])
        poly(p, [
            [xL, C - 140],
            [138, barTop],
            [xL, barTop],
        ])
    })
    add('five', 53, 580, (p) => {
        const bTopCenter = 456 - Math.round(CH * 0.5)
        const bBotCenter = -OV + Math.round(CH * 0.5)
        const cy = Math.round((bTopCenter + bBotCenter) / 2)
        const rCenter = 524 - Math.round(CS * 0.5)
        const lCenter = 64 + Math.round(CS * 0.5)
        const stemTopL = 100
        const stemBotL = 74
        const stemW = Math.round(CS * 0.94)

        const segs = [
            { p0: [stemBotL + Math.round(stemW * 0.55), 394], p1: [180, bTopCenter], p2: [242, bTopCenter], p3: [296, bTopCenter] },
            { p0: [296, bTopCenter], p1: [296 + (rCenter - 296) * T, bTopCenter], p2: [rCenter, cy + 108], p3: [rCenter, cy] },
            { p0: [rCenter, cy], p1: [rCenter, cy - 108], p2: [296 + (rCenter - 296) * T, bBotCenter], p3: [296, bBotCenter] },
            { p0: [296, bBotCenter], p1: [188, bBotCenter], p2: [lCenter, 58], p3: [lCenter, 168] },
        ]
        const { leftPts, rightPts } = sampleSpinePoints(
            segs,
            (_t, nx) => (CH * 0.49) * (1 - Math.abs(nx)) + (CS * 0.49) * Math.abs(nx),
            4
        )
        const innerRev = rightPts.slice(1).reverse()
        const innerEndY = innerRev[innerRev.length - 1][1]

        p.moveTo(stemTopL, C)
        p.lineTo(492, C)
        p.lineTo(492, C - CH)
        p.lineTo(stemTopL + stemW, C - CH)
        p.lineTo(stemBotL + stemW, 430)
        emitSmoothCubics(p, leftPts.slice(1), { startMove: false })
        emitSmoothCubics(p, innerRev, { startMove: false })
        p.lineTo(stemBotL, innerEndY)
        p.close()
    })
    add('six', 54, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const bTop = Math.round(C * 0.58)
        const bowlTop = bTop + 34
        const inTop = bowlTop - CH
        const inBot = bot + CH
        p.moveTo(318, top)
        p.curveTo(426, top, 496, C - 64, 506, C - 160)
        p.lineTo(506 - CS, C - 160)
        p.curveTo(494 - CS, C - 98, 370, top - CH, 314, top - CH)
        p.curveTo(204, top - CH, 154, C - 168, 148, bTop - 42)
        p.curveTo(188, bTop + 18, 248, bowlTop, 312, bowlTop)
        p.curveTo(446, bowlTop, 522, bTop - 64, 522, 206)
        p.curveTo(522, 68, 434, bot, 294, bot)
        p.curveTo(144, bot, 62, 114, 62, C * 0.48)
        p.curveTo(62, C - 120, 158, top, 318, top)
        p.close()
        oval(p, 292, Math.round((inTop + inBot) / 2), Math.max(48, 228 - Math.round(CS * 0.96)), Math.max(40, Math.round((inTop - inBot) / 2)), { tension: Math.min(0.71, T * 1.01), ccw: true })
    })
    add('seven', 55, 580, (p) => {
        const barEnd = 522
        const sw = diagW(barEnd - 154, C, CS * 0.96)
        poly(p, [
            [78, C],
            [barEnd, C],
            [barEnd, C - CH],
            [154 + sw, 0],
            [154, 0],
            [barEnd - sw, C - CH],
            [62, C - CH],
        ])
    })
    add('eight', 56, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const mid = Math.round(C * 0.52)
        const upInTop = top - CH
        const upInBot = mid + Math.round(CH * 0.48)
        const loInTop = mid - Math.round(CH * 0.48)
        const loInBot = bot + CH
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
        oval(p, 290, Math.round((upInTop + upInBot) / 2), Math.max(44, 210 - Math.round(CS * 0.96)), Math.max(36, Math.round((upInTop - upInBot) / 2)), { tension: Math.min(0.7, T), ccw: true })
        oval(p, 290, Math.round((loInTop + loInBot) / 2), Math.max(48, 230 - Math.round(CS * 0.96)), Math.max(40, Math.round((loInTop - loInBot) / 2)), { tension: Math.min(0.7, T), ccw: true })
    })
    add('nine', 57, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const bBot = Math.round(C * 0.42)
        const bowlBot = bBot - 34
        const inTop = top - CH
        const inBot = bowlBot + CH
        p.moveTo(286, top)
        p.curveTo(436, top, 518, C - 114, 518, C * 0.52)
        p.curveTo(518, 120, 422, bot, 262, bot)
        p.curveTo(154, bot, 84, 64, 74, 160)
        p.lineTo(74 + CS, 160)
        p.curveTo(86 + CS, 98, 210, CH, 266, CH)
        p.curveTo(376, CH, 426, 168, 432, bBot + 42)
        p.curveTo(392, bBot - 18, 332, bowlBot, 268, bowlBot)
        p.curveTo(134, bowlBot, 58, bBot + 64, 58, C - 206)
        p.curveTo(58, C - 68, 146, top, 286, top)
        p.close()
        oval(p, 288, Math.round((inTop + inBot) / 2), Math.max(48, 228 - Math.round(CS * 0.96)), Math.max(40, Math.round((inTop - inBot) / 2)), { tension: Math.min(0.71, T * 1.01), ccw: true })
    })

    // =========================================================================
    // 4. PONCTUATION & SYMBOLES UI / DEV
    // =========================================================================

    add('period', 46, 245, (p) => drawSquareDot(p, 123, S / 2, S))
    add('comma', 44, 245, (p) => poly(p, [[90, S], [90 + S, S], [90 + S, -10], [108, -108], [54, -108], [90, 0]]))
    add('colon', 58, 245, (p) => {
        drawSquareDot(p, 123, S / 2, S)
        drawSquareDot(p, 123, X - S / 2, S)
    })
    add('semicolon', 59, 245, (p) => {
        drawSquareDot(p, 123, X - S / 2, S)
        poly(p, [[90, S], [90 + S, S], [90 + S, -10], [108, -108], [54, -108], [90, 0]])
    })
    add('exclam', 33, 265, (p) => {
        rectCW(p, 87, 162, 87 + CS, C)
        drawSquareDot(p, 87 + CS / 2, S / 2, S)
    })
    add('question', 63, 505, (p) => {
        const top = C + OV
        p.moveTo(254, top)
        p.curveTo(392, top, 462, C - 72, 462, C - 178)
        p.curveTo(462, C - 275, 392, C - 335, 298, 290)
        p.lineTo(298, 175)
        p.lineTo(214, 175)
        p.lineTo(214, 330)
        p.curveTo(214, 390, 264, 420, 324, 456)
        p.curveTo(362, 480, 378, C - 210, 378, C - 176)
        p.curveTo(378, C - 106, 328, top - CH, 254, top - CH)
        p.curveTo(178, top - CH, 138, C - 115, 132, C - 188)
        p.lineTo(52, C - 188)
        p.curveTo(60, C - 66, 138, top, 254, top)
        p.close()
        drawSquareDot(p, 256, S / 2, S)
    })
    add('hyphen', 45, 365, (p) => rectCW(p, 52, Math.round(X * 0.45), 313, Math.round(X * 0.45) + H))
    add('endash', 8211, 500, (p) => rectCW(p, 50, Math.round(X * 0.45), 450, Math.round(X * 0.45) + H))
    add('emdash', 8212, 720, (p) => rectCW(p, 48, Math.round(X * 0.45), 672, Math.round(X * 0.45) + H))
    add('underscore', 95, 490, (p) => rectCW(p, 20, -140, 470, -140 + H))
    add('slash', 47, 405, (p) => poly(p, [[288, C + 20], [372, C + 20], [118, -110], [34, -110]]))
    add('plus', 43, 550, (p) => {
        const cx = 275, cy = Math.round(C * 0.44), arm = 195, t = Math.round(H / 2)
        poly(p, [[cx - t, cy + arm], [cx + t, cy + arm], [cx + t, cy + t], [cx + arm, cy + t], [cx + arm, cy - t], [cx + t, cy - t], [cx + t, cy - arm], [cx - t, cy - arm], [cx - t, cy - t], [cx - arm, cy - t], [cx - arm, cy + t], [cx - t, cy + t]])
    })
    add('equal', 61, 550, (p) => {
        const cy = Math.round(C * 0.44)
        rectCW(p, 80, cy + 54, 470, cy + 54 + H)
        rectCW(p, 80, cy - 54 - H, 470, cy - 54)
    })
    add('percent', 37, 750, (p) => {
        poly(p, [[530, C], [612, C], [220, 0], [138, 0]])
        oval(p, 180, C - 148, 120, 142, { tension: T })
        oval(p, 180, C - 148, 56, 78, { tension: T, ccw: true })
        oval(p, 570, 148, 120, 142, { tension: T })
        oval(p, 570, 148, 56, 78, { tension: T, ccw: true })
    })
    add('Euro', 8364, 650, (p) => {
        const cx = 370, top = C + OV, bot = -OV
        p.moveTo(cx, top)
        p.curveTo(520, top, 596, C - 82, 608, C - 198)
        p.lineTo(516, C - 198)
        p.curveTo(502, C - 118, 452, top - CH, cx, top - CH)
        p.curveTo(256, top - CH, 194, C - 138, 178, 428)
        p.lineTo(480, 428)
        p.lineTo(460, 368)
        p.lineTo(172, 368)
        p.lineTo(172, 324)
        p.lineTo(442, 324)
        p.lineTo(422, 264)
        p.lineTo(178, 264)
        p.curveTo(194, 138, 256, bot + CH, cx, bot + CH)
        p.curveTo(454, bot + CH, 504, 118, 518, 198)
        p.lineTo(610, 198)
        p.curveTo(598, 82, 520, bot, cx, bot)
        p.curveTo(202, bot, 108, 108, 90, 264)
        p.lineTo(28, 264)
        p.lineTo(28, 324)
        p.lineTo(86, 324)
        p.lineTo(86, 368)
        p.lineTo(28, 368)
        p.lineTo(28, 428)
        p.lineTo(90, 428)
        p.curveTo(108, C - 108, 202, top, cx, top)
        p.close()
    })
    add('quotesingle', 39, 220, (p) => rectCW(p, 67, C - 210, 67 + S, C))
    add('quotedbl', 34, 380, (p) => {
        rectCW(p, 67, C - 210, 67 + S, C)
        rectCW(p, 227, C - 210, 227 + S, C)
    })
    add('parenleft', 40, 325, (p) => {
        p.moveTo(214, C + 20)
        p.lineTo(284, C + 20)
        p.curveTo(182, C - 140, 156, C / 2 - 40, 156, C / 2 - 40)
        p.curveTo(156, C / 2 - 40, 182, 60, 284, -140)
        p.lineTo(214, -140)
        p.curveTo(104, 45, 74, C / 2 - 40, 74, C / 2 - 40)
        p.curveTo(74, C / 2 - 40, 104, C - 125, 214, C + 20)
        p.close()
    })
    add('parenright', 41, 325, (p) => {
        p.moveTo(42, C + 20)
        p.lineTo(112, C + 20)
        p.curveTo(222, C - 125, 252, C / 2 - 40, 252, C / 2 - 40)
        p.curveTo(252, C / 2 - 40, 222, 45, 112, -140)
        p.lineTo(42, -140)
        p.curveTo(144, 60, 170, C / 2 - 40, 170, C / 2 - 40)
        p.curveTo(170, C / 2 - 40, 144, C - 140, 42, C + 20)
        p.close()
    })
    add('ampersand', 38, 640, (p) => {
        const top = C + 10, bot = -OV
        p.moveTo(282, top)
        p.curveTo(392, top, 460, C - 55, 460, C - 150)
        p.curveTo(460, C - 235, 408, C - 282, 328, 368)
        p.lineTo(450, 222)
        p.lineTo(498, 298)
        p.lineTo(578, 298)
        p.lineTo(504, 152)
        p.lineTo(612, 0)
        p.lineTo(508, 0)
        p.lineTo(452, 78)
        p.curveTo(400, 16, 336, bot, 246, bot)
        p.curveTo(120, bot, 50, 74, 50, 185)
        p.curveTo(50, 272, 100, 330, 176, 376)
        p.curveTo(134, 434, 118, 478, 118, 535)
        p.curveTo(118, 646, 188, top, 282, top)
        p.close()

        p.moveTo(282, top - 68)
        p.curveTo(226, top - 68, 196, C - 110, 196, C - 154)
        p.curveTo(196, C - 205, 224, C - 242, 278, 412)
        p.curveTo(340, 456, 374, C - 205, 374, C - 150)
        p.curveTo(374, C - 105, 338, top - 68, 282, top - 68)
        p.close()

        p.moveTo(216, 326)
        p.curveTo(158, 290, 134, 242, 134, 186)
        p.curveTo(134, 114, 184, CH, 254, CH)
        p.curveTo(318, CH, 366, 102, 402, 148)
        p.close()
    })
    add('at', 64, 860, (p) => {
        const cx = 430, cy = 340, rx = 372, ry = 385
        p.moveTo(cx, cy + ry)
        p.curveTo(cx + rx * 0.65, cy + ry, cx + rx, cy + ry * 0.62, cx + rx, cy + 20)
        p.curveTo(cx + rx, cy - 175, cx + 252, cy - 210, cx + 154, cy - 210)
        p.curveTo(cx + 96, cy - 210, cx + 68, cy - 172, cx + 66, cy - 135)
        p.curveTo(cx + 36, cy - 188, cx - 10, cy - 210, cx - 64, cy - 210)
        p.curveTo(cx - 172, cy - 210, cx - 230, cy - 115, cx - 230, cy)
        p.curveTo(cx - 230, cy + 125, cx - 162, cy + 205, cx - 48, cy + 205)
        p.curveTo(cx + 22, cy + 205, cx + 64, cy + 175, cx + 86, cy + 130)
        p.lineTo(cx + 94, cy + 190)
        p.lineTo(cx + 170, cy + 190)
        p.lineTo(cx + 142, cy - 75)
        p.curveTo(cx + 136, cy - 128, cx + 158, cy - 142, cx + 186, cy - 142)
        p.curveTo(cx + 252, cy - 142, cx + rx - 62, cy - 82, cx + rx - 62, cy + 20)
        p.curveTo(cx + rx - 62, cy + ry * 0.56, cx + rx * 0.58, cy + ry - 60, cx, cy + ry - 60)
        p.curveTo(cx - rx * 0.58, cy + ry - 60, cx - rx + 64, cy + ry * 0.56, cx - rx + 64, cy)
        p.curveTo(cx - rx + 64, cy - ry * 0.58, cx - rx * 0.58, cy - ry + 60, cx, cy - ry + 60)
        p.curveTo(cx + 132, cy - ry + 60, cx + 220, cy - ry + 95, cx + 288, cy - ry + 138)
        p.lineTo(cx + 318, cy - ry + 82)
        p.curveTo(cx + 240, cy - ry + 24, cx + 138, cy - ry, cx, cy - ry)
        p.curveTo(cx - rx * 0.65, cy - ry, cx - rx, cy - ry * 0.62, cx - rx, cy)
        p.curveTo(cx - rx, cy + ry * 0.62, cx - rx * 0.65, cy + ry, cx, cy + ry)
        p.close()
        oval(p, cx - 30, cy - 2, 118, 136, { tension: T, ccw: true })
    })

    // =========================================================================
    // 5. ACCENTS FRANÇAIS (30 glyphes)
    // =========================================================================

    const drawAcute = (p, cx, yBase) => poly(p, [[cx + 14, yBase + 130], [cx + 98, yBase + 130], [cx - 12, yBase + 18], [cx - 76, yBase + 18]])
    const drawGrave = (p, cx, yBase) => poly(p, [[cx - 98, yBase + 130], [cx - 14, yBase + 130], [cx + 76, yBase + 18], [cx + 12, yBase + 18]])
    const drawCircumflex = (p, cx, yBase) => poly(p, [[cx - 30, yBase + 130], [cx + 30, yBase + 130], [cx + 128, yBase + 18], [cx + 58, yBase + 18], [cx, yBase + 80], [cx - 58, yBase + 18], [cx - 128, yBase + 18]])
    const drawDiaeresis = (p, cx, yBase) => {
        rectCW(p, cx - 102, yBase + 26, cx - 32, yBase + 96)
        rectCW(p, cx + 32, yBase + 26, cx + 102, yBase + 96)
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

    const addAccented = (name, unicode, baseName, accentFn, yBase) => {
        const base = builders.get(baseName)
        add(name, unicode, base.advanceWidth, (p) => {
            base.buildFn(p)
            accentFn(p, Math.round(base.advanceWidth / 2), yBase)
        })
    }

    const yMin = X + 86
    addAccented('agrave', 224, 'a', drawGrave, yMin)
    addAccented('acircumflex', 226, 'a', drawCircumflex, yMin)
    addAccented('adieresis', 228, 'a', drawDiaeresis, yMin)
    addAccented('eacute', 233, 'e', drawAcute, yMin)
    addAccented('egrave', 232, 'e', drawGrave, yMin)
    addAccented('ecircumflex', 234, 'e', drawCircumflex, yMin)
    addAccented('edieresis', 235, 'e', drawDiaeresis, yMin)
    add('icircumflex', 238, 280, (p) => {
        rectCW(p, 97, 0, 97 + S, X)
        poly(p, [[140 - 24, yMin + 122], [140 + 24, yMin + 122], [140 + 108, yMin + 18], [140 + 48, yMin + 18], [140, yMin + 74], [140 - 48, yMin + 18], [140 - 108, yMin + 18]])
    })
    add('idieresis', 239, 280, (p) => {
        rectCW(p, 97, 0, 97 + S, X)
        drawDiaeresis(p, 140, yMin)
    })
    addAccented('ocircumflex', 244, 'o', drawCircumflex, yMin)
    addAccented('odieresis', 246, 'o', drawDiaeresis, yMin)
    addAccented('ugrave', 249, 'u', drawGrave, yMin)
    addAccented('ucircumflex', 251, 'u', drawCircumflex, yMin)
    addAccented('udieresis', 252, 'u', drawDiaeresis, yMin)
    addAccented('ccedilla', 231, 'c', (p, cx) => drawCedilla(p, cx), 0)

    const yCap = C + 44
    const drawCapAcute = (p, cx, yBase) => poly(p, [[cx + 12, yBase + 92], [cx + 88, yBase + 92], [cx - 10, yBase + 16], [cx - 68, yBase + 16]])
    const drawCapGrave = (p, cx, yBase) => poly(p, [[cx - 88, yBase + 92], [cx - 12, yBase + 92], [cx + 68, yBase + 16], [cx + 10, yBase + 16]])
    const drawCapCircumflex = (p, cx, yBase) => poly(p, [[cx - 26, yBase + 92], [cx + 26, yBase + 92], [cx + 114, yBase + 16], [cx + 52, yBase + 16], [cx, yBase + 60], [cx - 52, yBase + 16], [cx - 114, yBase + 16]])
    const drawCapDiaeresis = (p, cx, yBase) => {
        rectCW(p, cx - 96, yBase + 20, cx - 30, yBase + 82)
        rectCW(p, cx + 30, yBase + 20, cx + 96, yBase + 82)
    }

    addAccented('Agrave', 192, 'A', drawCapGrave, yCap)
    addAccented('Acircumflex', 194, 'A', drawCapCircumflex, yCap)
    addAccented('Adieresis', 196, 'A', drawCapDiaeresis, yCap)
    addAccented('Eacute', 201, 'E', drawCapAcute, yCap)
    addAccented('Egrave', 200, 'E', drawCapGrave, yCap)
    addAccented('Ecircumflex', 202, 'E', drawCapCircumflex, yCap)
    addAccented('Edieresis', 203, 'E', drawCapDiaeresis, yCap)
    add('Icircumflex', 206, 280, (p) => {
        rectCW(p, 94, 0, 94 + CS, C)
        drawCapCircumflex(p, 140, yCap)
    })
    add('Idieresis', 207, 280, (p) => {
        rectCW(p, 94, 0, 94 + CS, C)
        drawCapDiaeresis(p, 140, yCap)
    })
    addAccented('Ocircumflex', 212, 'O', drawCapCircumflex, yCap)
    addAccented('Odieresis', 214, 'O', drawCapDiaeresis, yCap)
    addAccented('Ugrave', 217, 'U', drawCapGrave, yCap)
    addAccented('Ucircumflex', 219, 'U', drawCapCircumflex, yCap)
    addAccented('Udieresis', 220, 'U', drawCapDiaeresis, yCap)
    addAccented('Ccedilla', 199, 'C', (p, cx) => drawCedilla(p, cx), 0)

    // =========================================================================
    // 6. TYPOGRAPHIE FRANÇAISE & ÉDITORIALE (« » ’ … ° œ Œ)
    // =========================================================================

    const drawChevronLeft = (p, tipX, cy, w, halfH, stroke) => {
        const sw = diagW(w, halfH, stroke)
        poly(p, [
            [tipX + w, cy + halfH],
            [tipX + w + sw, cy + halfH],
            [tipX + sw, cy],
            [tipX + w + sw, cy - halfH],
            [tipX + w, cy - halfH],
            [tipX, cy],
        ])
    }
    const drawChevronRight = (p, tipX, cy, w, halfH, stroke) => {
        const sw = diagW(w, halfH, stroke)
        poly(p, [
            [tipX - w - sw, cy + halfH],
            [tipX - w, cy + halfH],
            [tipX, cy],
            [tipX - w, cy - halfH],
            [tipX - w - sw, cy - halfH],
            [tipX - sw, cy],
        ])
    }

    add('guillemotleft', 171, 520, (p) => {
        const cy = Math.round(X * 0.5)
        const stroke = Math.round(S * 0.72)
        drawChevronLeft(p, 56, cy, 150, 165, stroke)
        drawChevronLeft(p, 246, cy, 150, 165, stroke)
    })
    add('guillemotright', 187, 520, (p) => {
        const cy = Math.round(X * 0.5)
        const stroke = Math.round(S * 0.72)
        drawChevronRight(p, 274, cy, 150, 165, stroke)
        drawChevronRight(p, 464, cy, 150, 165, stroke)
    })
    add('degree', 176, 420, (p) => {
        const cy = C - 108
        const rOut = 104
        const stroke = Math.round(S * 0.7)
        oval(p, 210, cy, rOut, rOut, { tension: T })
        oval(p, 210, cy, rOut - stroke, rOut - stroke, { tension: Math.min(0.7, T), ccw: true })
    })
    add('quoteright', 8217, 245, (p) => {
        const xL = Math.round(123 - S * 0.5)
        const xR = xL + S
        poly(p, [
            [xL, C],
            [xR, C],
            [xR, C - S - 10],
            [xL + 18, C - S - 108],
            [xL - 36, C - S - 108],
            [xL, C - S],
        ])
    })
    add('ellipsis', 8230, 700, (p) => {
        drawSquareDot(p, 135, S / 2, S)
        drawSquareDot(p, 350, S / 2, S)
        drawSquareDot(p, 565, S / 2, S)
    })
    add('oe', 339, 870, (p) => {
        const l = 52
        const r = 818
        const spineL = 408
        const spineR = spineL + S
        const oCx = Math.round((l + spineR) / 2)
        const eCx = Math.round((spineL + r) / 2)
        const top = X + OV
        const bot = -OV
        const cy = X / 2
        const ry = cy + OV
        const oKx = (oCx - l) * T
        const eKx = (r - eCx) * T
        const ky = ry * T
        const inL = l + S
        const eInR = r - S
        const eInKx = (eCx - spineR) * T
        const barY = Math.round(X * 0.48)

        p.moveTo(oCx, top)
        p.curveTo(oCx + oKx * 0.8, top, spineR, cy + ky * 0.85, spineR, X - 84)
        p.curveTo(spineR + 36, top - 16, eCx - eKx * 0.5, top, eCx, top)
        p.curveTo(eCx + eKx, top, r, cy + ky * 0.75, r, barY - 22)
        p.lineTo(spineR, barY - 22)
        p.curveTo(spineR + 4, cy - (cy - H) * T * 0.7, eCx - eInKx * 0.85, bot + H, eCx + 6, bot + H)
        p.curveTo(eCx + (eInR - eCx) * T * 0.9, bot + H, eInR - 16, bot + H + 52, eInR - 4, 132)
        p.lineTo(r - 4, 102)
        p.curveTo(r - 22, 24, eCx + eKx * 0.9, bot, eCx + 4, bot)
        p.curveTo(eCx - eKx * 0.65, bot, spineR, 38, spineR, 84)
        p.curveTo(spineR, cy - ky * 0.85, oCx + oKx * 0.8, bot, oCx, bot)
        p.curveTo(oCx - oKx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, oCx - oKx, top, oCx, top)
        p.close()

        // Contre-poinçon du o
        oval(p, oCx, cy, Math.max(40, (spineL - inL) / 2), ry - H, { tension: Math.min(0.7, T), ccw: true })

        // Contre-poinçon supérieur du e
        const upBot = barY + H - 22
        const upKy = (top - H - upBot) * T
        p.moveTo(eCx, top - H)
        p.curveTo(eCx - eInKx, top - H, spineR, upBot + upKy, spineR, upBot)
        p.lineTo(eInR, upBot)
        p.curveTo(eInR, upBot + upKy, eCx + eInKx, top - H, eCx, top - H)
        p.close()
    })
    add('OE', 338, 950, (p) => {
        const l = 56
        const spineL = 474
        const spineR = spineL + CS
        const r = 890
        const oCx = Math.round((l + spineR) / 2)
        const top = C + OV
        const bot = -OV
        const cy = C / 2
        const ry = cy + OV
        const kx = (oCx - l) * T
        const ky = ry * T
        const midY = Math.round(C * 0.52)

        p.moveTo(oCx, top)
        p.curveTo(oCx + kx * 0.78, top, spineR, cy + ky * 0.88, spineR, C - 48)
        p.lineTo(spineR, C)
        p.lineTo(r, C)
        p.lineTo(r, C - CH)
        p.lineTo(spineR, C - CH)
        p.lineTo(spineR, midY + Math.round(CH / 2))
        p.lineTo(r - 44, midY + Math.round(CH / 2))
        p.lineTo(r - 44, midY - Math.round(CH / 2))
        p.lineTo(spineR, midY - Math.round(CH / 2))
        p.lineTo(spineR, CH)
        p.lineTo(r + 4, CH)
        p.lineTo(r + 4, 0)
        p.lineTo(spineR, 0)
        p.lineTo(spineR, 48)
        p.curveTo(spineR, cy - ky * 0.88, oCx + kx * 0.78, bot, oCx, bot)
        p.curveTo(oCx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, oCx - kx, top, oCx, top)
        p.close()

        oval(p, oCx, cy, Math.max(48, (spineL - (l + CS)) / 2), ry - CH, { tension: Math.min(0.7, T), ccw: true })
    })

    return glyphs
}
