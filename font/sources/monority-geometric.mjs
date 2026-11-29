import { buildNotdef, buildSpace, createGlyph, oval, poly, rectCW } from './metrics.mjs'

/**
 * Monority Geometric (Piste B) — Phase 2 Master Source (Regular)
 * Jeu complet : a-z, A-Z, 0-9, ponctuation, % €, accents français (114 glyphes).
 * Caractère : géométrique pur monolinéaire (stem 70/70, cap 76/76),
 * a simple-étage, cercles purs (tension 0.55), points ronds, sans empattements.
 * Règle stricte : contours extérieurs CW, contreformes CCW, zéro chevauchement.
 */
export const GEOMETRIC_CONFIG = {
    familyName: 'Monority Geometric',
    styleName: 'Regular',
    unitsPerEm: 1000,
    ascender: 780,
    descender: -220,
    capHeight: 720,
    xHeight: 515,
    stem: 70,
    hBar: 70,
    capStem: 76,
    capBar: 76,
    overshoot: 18,
    tension: 0.55,
}

export function getMonorityGeometricGlyphs() {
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
    } = GEOMETRIC_CONFIG

    const asc = Math.max(C + 30, A - 25) // 755
    const desc = D + 15 // -205

    const glyphs = [buildNotdef(C), buildSpace(265)]
    const builders = new Map()

    const add = (name, unicode, advanceWidth, buildFn) => {
        builders.set(name, { advanceWidth, buildFn })
        glyphs.push(createGlyph(name, unicode, advanceWidth, buildFn))
    }

    // Helper : arche géométrique pure (n, h)
    const drawArch = (p, xL, r, hasAsc = false) => {
        const xIn = xL + S
        const top = X + OV
        const cx = Math.round((xIn + r) / 2)
        p.moveTo(xL, hasAsc ? asc : X)
        p.lineTo(xIn, hasAsc ? asc : X)
        p.lineTo(xIn, X - 135)
        p.curveTo(xIn + 24, top - 12, xIn + 82, top, cx + 10, top)
        p.curveTo(r - 45, top, r, X - 72, r, X - 205)
        p.lineTo(r, 0)
        p.lineTo(r - S, 0)
        p.lineTo(r - S, X - 195)
        p.curveTo(r - S, X - 102, r - S - 42, top - H, cx, top - H)
        p.curveTo(xIn + 68, top - H, xIn, X - 135, xIn, X - 215)
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()
    }

    // Helper : panse + fût unifié (b, d, p, q, g)
    const addBowlStem = (name, unicode, { isRightStem, hasAsc, hasDesc, isG = false }) => {
        const adv = 610
        const top = X + OV
        const bot = -OV
        const yTop = hasAsc ? asc : X
        const yBot = hasDesc ? desc : 0

        add(name, unicode, adv, (p) => {
            const xL = isRightStem ? adv - 70 - S : 70
            const xR = xL + S
            const bL = isRightStem ? 62 : xR
            const bR = isRightStem ? xL : adv - 62

            if (!isRightStem) {
                const cx = Math.round((xR + bR) / 2)
                p.moveTo(xL, yTop)
                p.lineTo(xR, yTop)
                p.lineTo(xR, X - 58)
                p.curveTo(xR + 34, top - 12, cx - 50, top, cx, top)
                p.curveTo(bR - 46, top, bR, X - 96, bR, X / 2)
                p.curveTo(bR, 96, bR - 46, bot, cx, bot)
                p.curveTo(cx - 50, bot, xR + 34, 12, xR, 58)
                p.lineTo(xR, yBot)
                p.lineTo(xL, yBot)
                p.close()

                const inR = bR - S
                const inCx = Math.round((xR + inR) / 2)
                p.moveTo(inCx, top - H)
                p.curveTo(xR + 32, top - H, xR, X - 96, xR, X / 2)
                p.curveTo(xR, 96, xR + 32, bot + H, inCx, bot + H)
                p.curveTo(inR - 32, bot + H, inR, 96, inR, X / 2)
                p.curveTo(inR, X - 96, inR - 32, top - H, inCx, top - H)
                p.close()
            } else if (!isG) {
                const cx = Math.round((bL + xL) / 2)
                p.moveTo(xL, yTop)
                p.lineTo(xR, yTop)
                p.lineTo(xR, yBot)
                p.lineTo(xL, yBot)
                p.lineTo(xL, 58)
                p.curveTo(xL - 34, 12, cx + 50, bot, cx, bot)
                p.curveTo(bL + 46, bot, bL, 96, bL, X / 2)
                p.curveTo(bL, X - 96, bL + 46, top, cx, top)
                p.curveTo(cx + 50, top, xL - 34, top - 12, xL, X - 58)
                p.close()

                const inL = bL + S
                const inCx = Math.round((inL + xL) / 2)
                p.moveTo(inCx, top - H)
                p.curveTo(inL + 32, top - H, inL, X - 96, inL, X / 2)
                p.curveTo(inL, 96, inL + 32, bot + H, inCx, bot + H)
                p.curveTo(xL - 32, bot + H, xL, 96, xL, X / 2)
                p.curveTo(xL, X - 96, xL - 32, top - H, inCx, top - H)
                p.close()
            } else {
                const cx = Math.round((bL + xL) / 2)
                p.moveTo(cx, top)
                p.curveTo(cx + 50, top, xL - 34, top - 12, xL, X - 58)
                p.lineTo(xL, X)
                p.lineTo(xR, X)
                p.lineTo(xR, desc + 115)
                p.curveTo(xR, desc, cx + 75, desc - 12, cx + 10, desc - 12)
                p.curveTo(bL + 72, desc - 12, bL + 28, desc + 36, bL + 18, desc + 106)
                p.lineTo(bL + 18 + S, desc + 106)
                p.curveTo(bL + S + 24, desc + 64, cx - 38, desc + H - 12, cx + 10, desc + H - 12)
                p.curveTo(xL - 30, desc + H - 12, xL, desc + 55, xL, desc + 118)
                p.lineTo(xL, 58)
                p.curveTo(xL - 34, 12, cx + 50, bot, cx, bot)
                p.curveTo(bL + 46, bot, bL, 96, bL, X / 2)
                p.curveTo(bL, X - 96, bL + 46, top, cx, top)
                p.close()

                const inL = bL + S
                const inCx = Math.round((inL + xL) / 2)
                p.moveTo(inCx, top - H)
                p.curveTo(inL + 32, top - H, inL, X - 96, inL, X / 2)
                p.curveTo(inL, 96, inL + 32, bot + H, inCx, bot + H)
                p.curveTo(xL - 32, bot + H, xL, 96, xL, X / 2)
                p.curveTo(xL, X - 96, xL - 32, top - H, inCx, top - H)
                p.close()
            }
        })
    }

    // =========================================================================
    // 1. MINUSCULES (a–z) — Geometric Pure
    // =========================================================================

    // a (simple-étage géométrique pur)
    addBowlStem('a', 97, { isRightStem: true, hasAsc: false, hasDesc: false })

    // b
    addBowlStem('b', 98, { isRightStem: false, hasAsc: true, hasDesc: false })

    // c (cercle ouvert)
    add('c', 99, 535, (p) => {
        const cx = 294
        const top = X + OV
        const bot = -OV
        p.moveTo(cx, top)
        p.curveTo(418, top, 478, X - 68, 488, X - 155)
        p.lineTo(412, X - 155)
        p.curveTo(400, X - 95, 356, top - H, cx, top - H)
        p.curveTo(194, top - H, 134, X - 102, 134, X / 2)
        p.curveTo(134, 102, 194, bot + H, cx, bot + H)
        p.curveTo(358, bot + H, 402, 95, 414, 155)
        p.lineTo(490, 155)
        p.curveTo(480, 68, 418, bot, cx, bot)
        p.curveTo(142, bot, 58, 102, 58, X / 2)
        p.curveTo(58, X - 102, 142, top, cx, top)
        p.close()
    })

    // d
    addBowlStem('d', 100, { isRightStem: true, hasAsc: true, hasDesc: false })

    // e (cercle ouvert + barre médiane fine)
    add('e', 101, 580, (p) => {
        const cx = 296
        const top = X + OV
        const bot = -OV
        const barY = Math.round(X * 0.48)
        p.moveTo(cx, top)
        p.curveTo(446, top, 526, X - 106, 526, barY - 22)
        p.lineTo(136, barY - 22)
        p.curveTo(142, 92, 206, H - 10, 304, H - 10)
        p.curveTo(384, H - 10, 434, 78, 456, 128)
        p.lineTo(520, 96)
        p.curveTo(488, 20, 412, bot, 300, bot)
        p.curveTo(142, bot, 58, 102, 58, X / 2)
        p.curveTo(58, X - 102, 142, top, cx, top)
        p.close()

        p.moveTo(cx, top - H)
        p.curveTo(194, top - H, 142, X - 115, 136, barY + H - 22)
        p.lineTo(450, barY + H - 22)
        p.curveTo(440, X - 115, 386, top - H, cx, top - H)
        p.close()
    })

    // f (contour unifié sans trou)
    add('f', 102, 345, (p) => {
        const xL = 116
        const xR = xL + S
        const top = asc + 10
        p.moveTo(278, top)
        p.lineTo(328, top)
        p.lineTo(328, top - 66)
        p.lineTo(282, top - 66)
        p.curveTo(xR + 12, top - 66, xR, top - 86, xR, top - 135)
        p.lineTo(xR, X)
        p.lineTo(318, X)
        p.lineTo(318, X - H)
        p.lineTo(xR, X - H)
        p.lineTo(xR, 0)
        p.lineTo(xL, 0)
        p.lineTo(xL, X - H)
        p.lineTo(40, X - H)
        p.lineTo(40, X)
        p.lineTo(xL, X)
        p.lineTo(xL, top - 130)
        p.curveTo(xL, top - 28, 172, top, 278, top)
        p.close()
    })

    // g
    addBowlStem('g', 103, { isRightStem: true, hasAsc: false, hasDesc: true, isG: true })

    // h
    add('h', 104, 600, (p) => drawArch(p, 72, 528, true))

    // i (point rond optique)
    add('i', 105, 250, (p) => {
        const xL = 90
        rectCW(p, xL, 0, xL + S, X)
        oval(p, xL + S / 2, X + 124, S * 0.58, S * 0.58, { tension: T })
    })

    // j (point rond optique)
    add('j', 106, 260, (p) => {
        const xL = 102
        const xR = xL + S
        p.moveTo(xL, X)
        p.lineTo(xR, X)
        p.lineTo(xR, desc + 92)
        p.curveTo(xR, desc, 134, desc - 12, 56, desc - 12)
        p.lineTo(18, desc - 12)
        p.lineTo(18, desc + 56)
        p.lineTo(54, desc + 56)
        p.curveTo(94, desc + 56, xL, desc + 74, xL, desc + 112)
        p.close()
        oval(p, xL + S / 2, X + 124, S * 0.58, S * 0.58, { tension: T })
    })

    // k (contour unique sans empattements)
    add('k', 107, 520, (p) => {
        const xL = 72
        const xIn = xL + S
        const midY = Math.round(X * 0.45)
        poly(p, [
            [xL, asc],
            [xIn, asc],
            [xIn, midY + 42],
            [388, X],
            [474, X],
            [274, midY + 14],
            [484, 0],
            [396, 0],
            [218, midY - 22],
            [xIn, midY - 64],
            [xIn, 0],
            [xL, 0],
        ])
    })

    // l (fût droit pur)
    add('l', 108, 250, (p) => {
        rectCW(p, 90, 0, 90 + S, asc)
    })

    // m (arches géométriques pures)
    add('m', 109, 900, (p) => {
        const xL = 70
        const xIn = xL + S
        const midL = 415
        const midR = midL + S
        const r = 830
        const top = X + OV
        p.moveTo(xL, X)
        p.lineTo(xIn, X)
        p.lineTo(xIn, X - 118)
        p.curveTo(xIn + 20, top - 12, xIn + 70, top, 292, top)
        p.curveTo(384, top, 424, X - 44, 446, X - 102)
        p.curveTo(470, top - 16, 528, top, 616, top)
        p.curveTo(752, top, r, X - 70, r, X - 200)
        p.lineTo(r, 0)
        p.lineTo(r - S, 0)
        p.lineTo(r - S, X - 190)
        p.curveTo(r - S, X - 98, 704, top - H, 608, top - H)
        p.curveTo(532, top - H, midR, X - 115, midR, X - 190)
        p.lineTo(midR, 0)
        p.lineTo(midL, 0)
        p.lineTo(midL, X - 190)
        p.curveTo(midL, X - 98, 356, top - H, 280, top - H)
        p.curveTo(208, top - H, xIn, X - 115, xIn, X - 190)
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()
    })

    // n
    add('n', 110, 600, (p) => drawArch(p, 72, 528, false))

    // o (cercle pur)
    add('o', 111, 610, (p) => {
        oval(p, 305, X / 2, 248, X / 2 + OV, { tension: T })
        oval(p, 305, X / 2, 248 - S, X / 2 + OV - H, { tension: T * 0.94, ccw: true })
    })

    // p
    addBowlStem('p', 112, { isRightStem: false, hasAsc: false, hasDesc: true })

    // q
    addBowlStem('q', 113, { isRightStem: true, hasAsc: false, hasDesc: true })

    // r
    add('r', 114, 375, (p) => {
        const xL = 72
        const xIn = xL + S
        const top = X + OV
        p.moveTo(xL, X)
        p.lineTo(xIn, X)
        p.lineTo(xIn, X - 135)
        p.curveTo(xIn + 24, top - 14, xIn + 86, top, 282, top)
        p.curveTo(318, top, 342, top - 6, 356, top - 14)
        p.lineTo(356, top - H - 14)
        p.curveTo(334, top - H - 4, 310, top - H, 280, top - H)
        p.curveTo(204, top - H, xIn, X - 138, xIn, X - 215)
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()
    })

    // s (courbe fluide monolinéaire)
    add('s', 115, 505, (p) => {
        const top = X + OV
        const bot = -OV
        p.moveTo(254, top)
        p.curveTo(366, top, 428, X - 68, 438, X - 135)
        p.lineTo(368, X - 142)
        p.curveTo(358, top - H - 10, 312, top - H, 254, top - H)
        p.curveTo(186, top - H, 150, X - 88, 150, X - 122)
        p.curveTo(150, X - 172, 200, X - 192, 284, X - 210)
        p.curveTo(392, X - 234, 448, 222, 448, 140)
        p.curveTo(448, 44, 372, bot, 252, bot)
        p.curveTo(132, bot, 64, 62, 56, 145)
        p.lineTo(128, 152)
        p.curveTo(138, 86, 186, H - 8, 252, H - 8)
        p.curveTo(324, H - 8, 370, 84, 370, 138)
        p.curveTo(370, 186, 320, 210, 232, 228)
        p.curveTo(124, 252, 74, 304, 74, 384)
        p.curveTo(74, 474, 146, top, 254, top)
        p.close()
    })

    // t (contour unique sans trou)
    add('t', 116, 370, (p) => {
        const xL = 134
        const xR = xL + S
        const top = C - 50
        p.moveTo(xL, top)
        p.lineTo(xR, top)
        p.lineTo(xR, X)
        p.lineTo(334, X)
        p.lineTo(334, X - H)
        p.lineTo(xR, X - H)
        p.lineTo(xR, 128)
        p.curveTo(xR, 76, xR + 28, 66, 312, 66)
        p.lineTo(336, 66)
        p.lineTo(336, -6)
        p.curveTo(288, -10, 238, -10, 216, -10)
        p.curveTo(154, -10, xL, 38, xL, 125)
        p.lineTo(xL, X - H)
        p.lineTo(38, X - H)
        p.lineTo(38, X)
        p.lineTo(xL, X)
        p.close()
    })

    // u
    add('u', 117, 600, (p) => {
        const xL = 72
        const r = 528
        const rIn = r - S
        const bot = -OV
        p.moveTo(xL, X)
        p.lineTo(xL + S, X)
        p.lineTo(xL + S, 195)
        p.curveTo(xL + S, 102, 190, bot + H, 286, bot + H)
        p.curveTo(xL + S + 166, bot + H, rIn, 135, rIn, 215)
        p.lineTo(rIn, X)
        p.lineTo(r, X)
        p.lineTo(r, 0)
        p.lineTo(rIn, 0)
        p.lineTo(rIn, 135)
        p.curveTo(rIn - 24, bot + 12, rIn - 82, bot, 276, bot)
        p.curveTo(144, bot, xL, 72, xL, 205)
        p.close()
    })

    // v
    add('v', 118, 530, (p) => {
        poly(p, [
            [42, X],
            [122, X],
            [265, 110],
            [408, X],
            [488, X],
            [302, 0],
            [228, 0],
        ])
    })

    // w
    add('w', 119, 780, (p) => {
        poly(p, [
            [38, X],
            [116, X],
            [226, 128],
            [352, X],
            [428, X],
            [554, 128],
            [664, X],
            [742, X],
            [594, 0],
            [518, 0],
            [390, 355],
            [262, 0],
            [186, 0],
        ])
    })

    // x (contour unique à 12 sommets)
    add('x', 120, 520, (p) => {
        const yC = Math.round(X * 0.5)
        poly(p, [
            [48, X],
            [134, X],
            [260, yC + 54],
            [386, X],
            [472, X],
            [306, yC],
            [480, 0],
            [392, 0],
            [260, yC - 54],
            [128, 0],
            [40, 0],
            [214, yC],
        ])
    })

    // y
    add('y', 121, 530, (p) => {
        poly(p, [
            [42, X],
            [122, X],
            [265, 114],
            [408, X],
            [488, X],
            [244, desc],
            [164, desc],
            [228, 18],
        ])
    })

    // z
    add('z', 122, 495, (p) => {
        poly(p, [
            [54, X],
            [440, X],
            [440, X - H],
            [162, H],
            [446, H],
            [446, 0],
            [48, 0],
            [48, H],
            [326, X - H],
            [54, X - H],
        ])
    })

    // =========================================================================
    // 2. MAJUSCULES (A–Z) — Geometric Pure
    // =========================================================================

    // A (pointe nette + contreforme triangle CCW)
    add('A', 65, 690, (p) => {
        const mid = 345
        const barY = Math.round(C * 0.34)
        poly(p, [
            [mid - 42, C],
            [mid + 42, C],
            [638, 0],
            [552, 0],
            [488, barY - CH / 2],
            [202, barY - CH / 2],
            [138, 0],
            [52, 0],
        ])
        poly(p, [
            [mid, C - 115],
            [228, barY + CH / 2],
            [462, barY + CH / 2],
        ])
    })

    // B
    add('B', 66, 650, (p) => {
        const xL = 76
        const xIn = xL + CS
        const midY = Math.round(C * 0.52)
        const rTop = 568
        const rBot = 594
        p.moveTo(xL, C)
        p.lineTo(372, C)
        p.curveTo(512, C, rTop, C - 60, rTop, Math.round((C + midY) / 2))
        p.curveTo(rTop, midY + 45, 520, midY + 12, 456, midY)
        p.curveTo(542, midY - 14, rBot, midY - 58, rBot, Math.round(midY / 2))
        p.curveTo(rBot, 62, 516, 0, 382, 0)
        p.lineTo(xL, 0)
        p.close()

        p.moveTo(362, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, midY + CH / 2)
        p.lineTo(364, midY + CH / 2)
        p.curveTo(448, midY + CH / 2, rTop - CS, midY + 60, rTop - CS, Math.round((C + midY) / 2))
        p.curveTo(rTop - CS, C - 96, 448, C - CH, 362, C - CH)
        p.close()

        p.moveTo(374, midY - CH / 2)
        p.lineTo(xIn, midY - CH / 2)
        p.lineTo(xIn, CH)
        p.lineTo(376, CH)
        p.curveTo(466, CH, rBot - CS, 96, rBot - CS, Math.round(midY / 2))
        p.curveTo(rBot - CS, midY - 68, 466, midY - CH / 2, 374, midY - CH / 2)
        p.close()
    })

    // C (cercle ouvert)
    add('C', 67, 700, (p) => {
        const cx = 388
        const top = C + OV
        const bot = -OV
        p.moveTo(cx, top)
        p.curveTo(548, top, 634, C - 84, 646, C - 205)
        p.lineTo(562, C - 205)
        p.curveTo(548, C - 122, 488, top - CH, cx, top - CH)
        p.curveTo(234, top - CH, 148, C - 152, 148, C / 2)
        p.curveTo(148, 152, 234, bot + CH, cx, bot + CH)
        p.curveTo(492, bot + CH, 550, 122, 564, 205)
        p.lineTo(648, 205)
        p.curveTo(636, 84, 548, bot, cx, bot)
        p.curveTo(176, bot, 66, 148, 66, C / 2)
        p.curveTo(66, C - 148, 176, top, cx, top)
        p.close()
    })

    // D
    add('D', 68, 720, (p) => {
        const xL = 76
        const xIn = xL + CS
        const r = 654
        p.moveTo(xL, C)
        p.lineTo(364, C)
        p.curveTo(558, C, r, C - 135, r, C / 2)
        p.curveTo(r, 135, 558, 0, 364, 0)
        p.lineTo(xL, 0)
        p.close()

        p.moveTo(358, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, CH)
        p.lineTo(358, CH)
        p.curveTo(496, CH, r - CS, 165, r - CS, C / 2)
        p.curveTo(r - CS, C - 165, 496, C - CH, 358, C - CH)
        p.close()
    })

    // E
    add('E', 69, 570, (p) => {
        const xL = 76
        const xIn = xL + CS
        const r = 516
        const midY = Math.round(C * 0.52)
        poly(p, [
            [xL, C],
            [r, C],
            [r, C - CH],
            [xIn, C - CH],
            [xIn, midY + CH / 2],
            [r - 46, midY + CH / 2],
            [r - 46, midY - CH / 2],
            [xIn, midY - CH / 2],
            [xIn, CH],
            [r + 4, CH],
            [r + 4, 0],
            [xL, 0],
        ])
    })

    // F
    add('F', 70, 540, (p) => {
        const xL = 76
        const xIn = xL + CS
        const r = 496
        const midY = Math.round(C * 0.52)
        poly(p, [
            [xL, C],
            [r, C],
            [r, C - CH],
            [xIn, C - CH],
            [xIn, midY + CH / 2],
            [r - 56, midY + CH / 2],
            [r - 56, midY - CH / 2],
            [xIn, midY - CH / 2],
            [xIn, 0],
            [xL, 0],
        ])
    })

    // G (cercle pur + barre nette)
    add('G', 71, 750, (p) => {
        const cx = 392
        const top = C + OV
        const bot = -OV
        const barY = Math.round(C * 0.44)
        p.moveTo(cx, top)
        p.curveTo(556, top, 656, C - 108, 678, C - 216)
        p.lineTo(596, C - 216)
        p.curveTo(572, C - 138, 498, top - CH, cx, top - CH)
        p.curveTo(234, top - CH, 148, C - 165, 148, C / 2)
        p.curveTo(148, 165, 234, bot + CH, cx, bot + CH)
        p.curveTo(520, bot + CH, 602, 135, 608, barY - CH)
        p.lineTo(405, barY - CH)
        p.lineTo(405, barY)
        p.lineTo(688, barY)
        p.lineTo(688, 0)
        p.lineTo(622, 0)
        p.lineTo(612, 92)
        p.curveTo(564, 22, 486, bot, cx, bot)
        p.curveTo(176, bot, 66, 155, 66, C / 2)
        p.curveTo(66, C - 155, 176, top, cx, top)
        p.close()
    })

    // H (contour unique)
    add('H', 72, 710, (p) => {
        const lL = 76
        const lR = lL + CS
        const rR = 634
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

    // I (fût droit pur)
    add('I', 73, 270, (p) => {
        rectCW(p, 97, 0, 97 + CS, C)
    })

    // J
    add('J', 74, 460, (p) => {
        const r = 392
        const xL = r - CS
        p.moveTo(xL, C)
        p.lineTo(r, C)
        p.lineTo(r, 175)
        p.curveTo(r, 55, 322, -OV, 206, -OV)
        p.curveTo(104, -OV, 48, 52, 42, 138)
        p.lineTo(122, 138)
        p.curveTo(128, 84, 160, CH - 10, 212, CH - 10)
        p.curveTo(286, CH - 10, xL, 96, xL, 175)
        p.close()
    })

    // K (contour unique)
    add('K', 75, 650, (p) => {
        const xL = 76
        const xIn = xL + CS
        const r = 600
        const midY = Math.round(C * 0.48)
        poly(p, [
            [xL, C],
            [xIn, C],
            [xIn, midY + 46],
            [r - CS - 14, C],
            [r, C],
            [316, midY + 14],
            [r + 12, 0],
            [r - CS, 0],
            [244, midY - 26],
            [xIn, midY - 82],
            [xIn, 0],
            [xL, 0],
        ])
    })

    // L
    add('L', 76, 530, (p) => {
        const xL = 76
        const xIn = xL + CS
        poly(p, [
            [xL, C],
            [xIn, C],
            [xIn, CH],
            [486, CH],
            [486, 0],
            [xL, 0],
        ])
    })

    // M (pointe nette)
    add('M', 77, 830, (p) => {
        poly(p, [
            [74, C],
            [184, C],
            [415, 155],
            [646, C],
            [756, C],
            [756, 0],
            [680, 0],
            [680, C - 155],
            [450, 0],
            [380, 0],
            [150, C - 155],
            [150, 0],
            [74, 0],
        ])
    })

    // N
    add('N', 78, 710, (p) => {
        poly(p, [
            [76, C],
            [176, C],
            [558, 160],
            [558, C],
            [634, C],
            [634, 0],
            [534, 0],
            [152, C - 160],
            [152, 0],
            [76, 0],
        ])
    })

    // O (cercle pur)
    add('O', 79, 780, (p) => {
        oval(p, 390, C / 2, 332, C / 2 + OV, { tension: T })
        oval(p, 390, C / 2, 332 - CS, C / 2 + OV - CH, { tension: T * 0.95, ccw: true })
    })

    // P
    add('P', 80, 620, (p) => {
        const xL = 76
        const xIn = xL + CS
        const bowlBot = Math.round(C * 0.44)
        const r = 564
        p.moveTo(xL, C)
        p.lineTo(362, C)
        p.curveTo(506, C, r, C - 76, r, Math.round((C + bowlBot) / 2))
        p.curveTo(r, bowlBot + 68, 504, bowlBot, 362, bowlBot)
        p.lineTo(xIn, bowlBot)
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()

        p.moveTo(352, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, bowlBot + CH)
        p.lineTo(352, bowlBot + CH)
        p.curveTo(448, bowlBot + CH, r - CS, bowlBot + 110, r - CS, Math.round((C + bowlBot) / 2))
        p.curveTo(r - CS, C - 110, 448, C - CH, 352, C - CH)
        p.close()
    })

    // Q (cercle pur + queue fusionnée sans chevauchement)
    add('Q', 81, 780, (p) => {
        const cx = 390
        const cy = C / 2
        const rx = 332
        const ry = C / 2 + OV
        const kx = rx * T
        const ky = ry * T
        p.moveTo(cx, cy + ry)
        p.curveTo(cx + kx, cy + ry, cx + rx, cy + ky, cx + rx, cy)
        p.curveTo(cx + rx, cy - ky * 0.72, cx + rx * 0.76, cy - ry * 0.72, cx + 204, cy - ry + 64)
        p.lineTo(686, -68)
        p.lineTo(594, -68)
        p.lineTo(494, cy - ry + 14)
        p.curveTo(cx + 68, cy - ry, cx + 32, cy - ry, cx, cy - ry)
        p.curveTo(cx - kx, cy - ry, cx - rx, cy - ky, cx - rx, cy)
        p.curveTo(cx - rx, cy + ky, cx - kx, cy + ry, cx, cy + ry)
        p.close()

        oval(p, cx, cy, rx - CS, ry - CH, { tension: T * 0.95, ccw: true })
    })

    // R (contour unique)
    add('R', 82, 660, (p) => {
        const xL = 76
        const xIn = xL + CS
        const bowlBot = Math.round(C * 0.44)
        const r = 564
        p.moveTo(xL, C)
        p.lineTo(362, C)
        p.curveTo(506, C, r, C - 76, r, Math.round((C + bowlBot) / 2))
        p.curveTo(r, bowlBot + 62, 510, bowlBot + 10, 430, bowlBot + 2)
        p.lineTo(604, 0)
        p.lineTo(508, 0)
        p.lineTo(340, bowlBot)
        p.lineTo(xIn, bowlBot)
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()

        p.moveTo(352, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, bowlBot + CH)
        p.lineTo(352, bowlBot + CH)
        p.curveTo(448, bowlBot + CH, r - CS, bowlBot + 110, r - CS, Math.round((C + bowlBot) / 2))
        p.curveTo(r - CS, C - 110, 448, C - CH, 352, C - CH)
        p.close()
    })

    // S
    add('S', 83, 610, (p) => {
        const top = C + OV
        const bot = -OV
        p.moveTo(306, top)
        p.curveTo(460, top, 540, C - 85, 550, C - 185)
        p.lineTo(470, C - 192)
        p.curveTo(458, top - CH - 12, 396, top - CH, 306, top - CH)
        p.curveTo(208, top - CH, 160, C - 118, 160, C - 165)
        p.curveTo(160, C - 230, 228, C - 258, 338, C - 284)
        p.curveTo(484, C - 318, 560, 305, 560, 190)
        p.curveTo(560, 58, 464, bot, 306, bot)
        p.curveTo(144, bot, 60, 82, 50, 198)
        p.lineTo(132, 206)
        p.curveTo(146, 114, 212, CH - 10, 308, CH - 10)
        p.curveTo(410, CH - 10, 474, 114, 474, 188)
        p.curveTo(474, 254, 404, 286, 286, 314)
        p.curveTo(142, 348, 74, 420, 74, 528)
        p.curveTo(74, 650, 168, top, 306, top)
        p.close()
    })

    // T (contour unique)
    add('T', 84, 580, (p) => {
        const mid = 290
        const xL = mid - CS / 2
        const xR = mid + CS / 2
        poly(p, [
            [36, C],
            [544, C],
            [544, C - CH],
            [xR, C - CH],
            [xR, 0],
            [xL, 0],
            [xL, C - CH],
            [36, C - CH],
        ])
    })

    // U
    add('U', 85, 710, (p) => {
        const xL = 76
        const r = 634
        const rIn = r - CS
        const bot = -OV
        p.moveTo(xL, C)
        p.lineTo(xL + CS, C)
        p.lineTo(xL + CS, 230)
        p.curveTo(xL + CS, 108, 228, bot + CH, 355, bot + CH)
        p.curveTo(482, bot + CH, rIn, 108, rIn, 230)
        p.lineTo(rIn, C)
        p.lineTo(r, C)
        p.lineTo(r, 235)
        p.curveTo(r, 68, 530, bot, 355, bot)
        p.curveTo(180, bot, xL, 68, xL, 235)
        p.close()
    })

    // V
    add('V', 86, 680, (p) => {
        poly(p, [
            [46, C],
            [132, C],
            [340, 118],
            [548, C],
            [634, C],
            [382, 0],
            [298, 0],
        ])
    })

    // W
    add('W', 87, 940, (p) => {
        poly(p, [
            [42, C],
            [126, C],
            [268, 148],
            [430, C],
            [510, C],
            [672, 148],
            [814, C],
            [898, C],
            [718, 0],
            [636, 0],
            [470, 455],
            [304, 0],
            [222, 0],
        ])
    })

    // X (contour unique à 12 sommets)
    add('X', 88, 660, (p) => {
        const yC = Math.round(C * 0.52)
        poly(p, [
            [54, C],
            [148, C],
            [330, yC + 64],
            [512, C],
            [606, C],
            [382, yC],
            [616, 0],
            [520, 0],
            [330, yC - 64],
            [140, 0],
            [44, 0],
            [278, yC],
        ])
    })

    // Y
    add('Y', 89, 640, (p) => {
        const mid = 320
        const xL = mid - CS / 2
        const xR = mid + CS / 2
        poly(p, [
            [44, C],
            [134, C],
            [mid, 340],
            [506, C],
            [596, C],
            [xR, 276],
            [xR, 0],
            [xL, 0],
            [xL, 276],
        ])
    })

    // Z
    add('Z', 90, 610, (p) => {
        poly(p, [
            [52, C],
            [556, C],
            [556, C - CH],
            [168, CH],
            [562, CH],
            [562, 0],
            [46, 0],
            [46, CH],
            [434, C - CH],
            [52, C - CH],
        ])
    })

    // =========================================================================
    // 3. CHIFFRES (0–9) — Tabulaires (580), géométriques
    // =========================================================================

    add('zero', 48, 580, (p) => {
        oval(p, 290, C / 2, 232, C / 2 + OV, { tension: T })
        oval(p, 290, C / 2, 232 - CS, C / 2 + OV - CH, { tension: T * 0.94, ccw: true })
    })

    add('one', 49, 580, (p) => {
        const xL = 266
        const xR = xL + CS
        poly(p, [
            [132, C - 135],
            [132, C - 56],
            [272, C],
            [xR, C],
            [xR, 0],
            [xL, 0],
            [xL, C - 108],
        ])
    })

    add('two', 50, 580, (p) => {
        const top = C + OV
        p.moveTo(286, top)
        p.curveTo(432, top, 510, C - 78, 510, C - 190)
        p.curveTo(510, C - 285, 442, C - 350, 294, 225)
        p.lineTo(172, CH)
        p.lineTo(514, CH)
        p.lineTo(514, 0)
        p.lineTo(66, 0)
        p.lineTo(66, 74)
        p.lineTo(256, 248)
        p.curveTo(376, 355, 430, C - 255, 430, C - 190)
        p.curveTo(430, C - 110, 370, top - CH, 286, top - CH)
        p.curveTo(200, top - CH, 152, C - 125, 146, C - 208)
        p.lineTo(70, C - 208)
        p.curveTo(78, C - 72, 158, top, 286, top)
        p.close()
    })

    add('three', 51, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const mid = Math.round(C * 0.52)
        p.moveTo(286, top)
        p.curveTo(432, top, 504, C - 72, 504, C - 178)
        p.curveTo(504, C - 256, 454, mid + 24, 382, mid + 8)
        p.curveTo(472, mid - 12, 518, mid - 72, 518, 185)
        p.curveTo(518, 62, 424, bot, 282, bot)
        p.curveTo(142, bot, 68, 68, 60, 178)
        p.lineTo(138, 178)
        p.curveTo(146, 102, 202, CH - 10, 284, CH - 10)
        p.curveTo(380, CH - 10, 438, 102, 438, 184)
        p.curveTo(438, 274, 374, mid - 34, 266, mid - 34)
        p.lineTo(222, mid - 34)
        p.lineTo(222, mid + 36)
        p.lineTo(266, mid + 36)
        p.curveTo(360, mid + 36, 424, C - 245, 424, C - 176)
        p.curveTo(424, C - 102, 368, top - CH, 284, top - CH)
        p.curveTo(204, top - CH, 160, C - 115, 152, C - 185)
        p.lineTo(74, C - 185)
        p.curveTo(84, C - 66, 160, top, 286, top)
        p.close()
    })

    // 4 (contour unifié sans trou)
    add('four', 52, 580, (p) => {
        const xL = 370
        const xR = xL + CS
        const barTop = 248
        const barBot = barTop - CH
        poly(p, [
            [342, C],
            [xR, C],
            [xR, barTop],
            [534, barTop],
            [534, barBot],
            [xR, barBot],
            [xR, 0],
            [xL, 0],
            [xL, barBot],
            [44, barBot],
            [44, barTop],
        ])
        poly(p, [
            [xL, C - 135],
            [132, barTop],
            [xL, barTop],
        ])
    })

    add('five', 53, 580, (p) => {
        const bot = -OV
        const mid = Math.round(C * 0.56)
        p.moveTo(112, C)
        p.lineTo(490, C)
        p.lineTo(490, C - CH)
        p.lineTo(180, C - CH)
        p.lineTo(164, mid + 18)
        p.curveTo(202, mid + 38, 250, mid + 48, 304, mid + 48)
        p.curveTo(444, mid + 48, 522, mid - 55, 522, 212)
        p.curveTo(522, 68, 426, bot, 284, bot)
        p.curveTo(148, bot, 70, 68, 60, 174)
        p.lineTo(138, 174)
        p.curveTo(148, 102, 204, CH - 10, 286, CH - 10)
        p.curveTo(382, CH - 10, 442, 108, 442, 210)
        p.curveTo(442, 310, 378, mid - 24, 284, mid - 24)
        p.curveTo(220, mid - 24, 174, mid - 2, 146, mid + 24)
        p.lineTo(78, mid + 24)
        p.close()
    })

    add('six', 54, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const bTop = Math.round(C * 0.58)
        p.moveTo(318, top)
        p.curveTo(426, top, 494, C - 64, 504, C - 160)
        p.lineTo(426, C - 160)
        p.curveTo(414, C - 98, 374, top - CH, 314, top - CH)
        p.curveTo(198, top - CH, 148, C - 168, 142, bTop - 42)
        p.curveTo(184, bTop + 18, 246, bTop + 34, 312, bTop + 34)
        p.curveTo(446, bTop + 34, 520, bTop - 64, 520, 206)
        p.curveTo(520, 68, 434, bot, 294, bot)
        p.curveTo(144, bot, 64, 114, 64, C * 0.48)
        p.curveTo(64, C - 120, 158, top, 318, top)
        p.close()

        oval(p, 294, 214, 146, 142, { tension: T * 0.94, ccw: true })
    })

    add('seven', 55, 580, (p) => {
        poly(p, [
            [68, C],
            [518, C],
            [518, C - 72],
            [244, 0],
            [156, 0],
            [424, C - CH],
            [68, C - CH],
        ])
    })

    add('eight', 56, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const mid = Math.round(C * 0.52)
        p.moveTo(290, top)
        p.curveTo(432, top, 498, C - 72, 498, C - 172)
        p.curveTo(498, mid + 38, 454, mid + 14, 396, mid)
        p.curveTo(474, mid - 20, 518, mid - 72, 518, 182)
        p.curveTo(518, 62, 428, bot, 290, bot)
        p.curveTo(152, bot, 62, 62, 62, 182)
        p.curveTo(62, mid - 72, 106, mid - 20, 184, mid)
        p.curveTo(126, mid + 14, 82, mid + 38, 82, C - 172)
        p.curveTo(82, C - 72, 148, top, 290, top)
        p.close()

        oval(p, 290, Math.round((C + mid) / 2) - 8, 132, 108, { tension: T, ccw: true })
        oval(p, 290, Math.round(mid / 2) + 4, 148, 124, { tension: T, ccw: true })
    })

    add('nine', 57, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const bBot = Math.round(C * 0.42)
        p.moveTo(286, top)
        p.curveTo(436, top, 516, C - 114, 516, C * 0.52)
        p.curveTo(516, 120, 422, bot, 262, bot)
        p.curveTo(154, bot, 86, 64, 76, 160)
        p.lineTo(154, 160)
        p.curveTo(166, 98, 206, CH, 266, CH)
        p.curveTo(382, CH, 432, 168, 438, bBot + 42)
        p.curveTo(396, bBot - 18, 334, bBot - 34, 268, bBot - 34)
        p.curveTo(134, bBot - 34, 60, bBot + 64, 60, C - 206)
        p.curveTo(60, C - 68, 146, top, 286, top)
        p.close()

        oval(p, 286, C - 214, 146, 142, { tension: T * 0.94, ccw: true })
    })

    // =========================================================================
    // 4. PONCTUATION & SYMBOLES UI (points ronds géométriques)
    // =========================================================================

    add('period', 46, 250, (p) => oval(p, 125, S * 0.56, S * 0.56, S * 0.56, { tension: T }))
    add('comma', 44, 250, (p) => {
        poly(p, [
            [92, S],
            [92 + S, S],
            [92 + S, -10],
            [110, -108],
            [56, -108],
            [92, 0],
        ])
    })
    add('colon', 58, 250, (p) => {
        oval(p, 125, S * 0.56, S * 0.56, S * 0.56, { tension: T })
        oval(p, 125, X - S * 0.56, S * 0.56, S * 0.56, { tension: T })
    })
    add('semicolon', 59, 250, (p) => {
        oval(p, 125, X - S * 0.56, S * 0.56, S * 0.56, { tension: T })
        poly(p, [
            [92, S],
            [92 + S, S],
            [92 + S, -10],
            [110, -108],
            [56, -108],
            [92, 0],
        ])
    })
    add('exclam', 33, 270, (p) => {
        rectCW(p, 97, 162, 97 + CS, C)
        oval(p, 97 + CS / 2, S * 0.56, S * 0.56, S * 0.56, { tension: T })
    })
    add('question', 63, 510, (p) => {
        const top = C + OV
        p.moveTo(256, top)
        p.curveTo(394, top, 462, C - 72, 462, C - 178)
        p.curveTo(462, C - 275, 392, C - 335, 294, 290)
        p.lineTo(294, 175)
        p.lineTo(218, 175)
        p.lineTo(218, 330)
        p.curveTo(218, 390, 266, 420, 324, 456)
        p.curveTo(364, 480, 384, C - 210, 384, C - 176)
        p.curveTo(384, C - 106, 334, top - CH, 256, top - CH)
        p.curveTo(178, top - CH, 138, C - 115, 132, C - 188)
        p.lineTo(56, C - 188)
        p.curveTo(64, C - 66, 140, top, 256, top)
        p.close()
        oval(p, 256, S * 0.56, S * 0.56, S * 0.56, { tension: T })
    })
    add('hyphen', 45, 370, (p) => rectCW(p, 54, Math.round(X * 0.45), 316, Math.round(X * 0.45) + H))
    add('endash', 8211, 510, (p) => rectCW(p, 52, Math.round(X * 0.45), 458, Math.round(X * 0.45) + H))
    add('underscore', 95, 500, (p) => rectCW(p, 20, -140, 480, -140 + H))
    add('slash', 47, 410, (p) => {
        poly(p, [
            [290, C + 20],
            [368, C + 20],
            [120, -110],
            [42, -110],
        ])
    })
    add('plus', 43, 560, (p) => {
        const cx = 280
        const cy = Math.round(C * 0.44)
        const arm = 195
        const t = Math.round(H / 2)
        poly(p, [
            [cx - t, cy + arm],
            [cx + t, cy + arm],
            [cx + t, cy + t],
            [cx + arm, cy + t],
            [cx + arm, cy - t],
            [cx + t, cy - t],
            [cx + t, cy - arm],
            [cx - t, cy - arm],
            [cx - t, cy - t],
            [cx - arm, cy - t],
            [cx - arm, cy + t],
            [cx - t, cy + t],
        ])
    })
    add('equal', 61, 560, (p) => {
        const cy = Math.round(C * 0.44)
        rectCW(p, 85, cy + 54, 475, cy + 54 + H)
        rectCW(p, 85, cy - 54 - H, 475, cy - 54)
    })
    add('percent', 37, 760, (p) => {
        poly(p, [
            [536, C],
            [614, C],
            [224, 0],
            [146, 0],
        ])
        oval(p, 184, C - 148, 122, 142, { tension: T })
        oval(p, 184, C - 148, 60, 80, { tension: T, ccw: true })
        oval(p, 576, 148, 122, 142, { tension: T })
        oval(p, 576, 148, 60, 80, { tension: T, ccw: true })
    })
    add('Euro', 8364, 660, (p) => {
        const cx = 376
        const top = C + OV
        const bot = -OV
        p.moveTo(cx, top)
        p.curveTo(526, top, 602, C - 82, 614, C - 198)
        p.lineTo(532, C - 198)
        p.curveTo(518, C - 118, 462, top - CH, cx, top - CH)
        p.curveTo(258, top - CH, 192, C - 138, 174, 428)
        p.lineTo(486, 428)
        p.lineTo(466, 368)
        p.lineTo(168, 368)
        p.lineTo(168, 324)
        p.lineTo(448, 324)
        p.lineTo(428, 264)
        p.lineTo(174, 264)
        p.curveTo(192, 138, 258, bot + CH, cx, bot + CH)
        p.curveTo(464, bot + CH, 520, 118, 534, 198)
        p.lineTo(616, 198)
        p.curveTo(604, 82, 526, bot, cx, bot)
        p.curveTo(206, bot, 110, 108, 92, 264)
        p.lineTo(28, 264)
        p.lineTo(28, 324)
        p.lineTo(88, 324)
        p.lineTo(88, 368)
        p.lineTo(28, 368)
        p.lineTo(28, 428)
        p.lineTo(92, 428)
        p.curveTo(110, C - 108, 206, top, cx, top)
        p.close()
    })
    add('quotesingle', 39, 220, (p) => rectCW(p, 72, C - 210, 72 + S, C))
    add('quotedbl', 34, 380, (p) => {
        rectCW(p, 72, C - 210, 72 + S, C)
        rectCW(p, 226, C - 210, 226 + S, C)
    })
    add('parenleft', 40, 330, (p) => {
        p.moveTo(216, C + 20)
        p.lineTo(282, C + 20)
        p.curveTo(182, C - 140, 156, C / 2 - 40, 156, C / 2 - 40)
        p.curveTo(156, C / 2 - 40, 182, 60, 282, -140)
        p.lineTo(216, -140)
        p.curveTo(106, 45, 76, C / 2 - 40, 76, C / 2 - 40)
        p.curveTo(76, C / 2 - 40, 106, C - 125, 216, C + 20)
        p.close()
    })
    add('parenright', 41, 330, (p) => {
        p.moveTo(48, C + 20)
        p.lineTo(114, C + 20)
        p.curveTo(224, C - 125, 254, C / 2 - 40, 254, C / 2 - 40)
        p.curveTo(254, C / 2 - 40, 224, 45, 114, -140)
        p.lineTo(48, -140)
        p.curveTo(148, 60, 174, C / 2 - 40, 174, C / 2 - 40)
        p.curveTo(174, C / 2 - 40, 148, C - 140, 48, C + 20)
        p.close()
    })

    // &
    add('ampersand', 38, 650, (p) => {
        const top = C + 10
        const bot = -OV
        p.moveTo(286, top)
        p.curveTo(396, top, 464, C - 55, 464, C - 150)
        p.curveTo(464, C - 235, 412, C - 282, 332, 368)
        p.lineTo(454, 222)
        p.lineTo(502, 298)
        p.lineTo(582, 298)
        p.lineTo(508, 152)
        p.lineTo(618, 0)
        p.lineTo(514, 0)
        p.lineTo(458, 78)
        p.curveTo(406, 16, 340, bot, 250, bot)
        p.curveTo(124, bot, 52, 74, 52, 185)
        p.curveTo(52, 272, 102, 330, 178, 376)
        p.curveTo(136, 434, 120, 478, 120, 535)
        p.curveTo(120, 646, 190, top, 286, top)
        p.close()

        p.moveTo(286, top - 68)
        p.curveTo(230, top - 68, 200, C - 110, 200, C - 154)
        p.curveTo(200, C - 205, 228, C - 242, 282, 412)
        p.curveTo(344, 456, 378, C - 205, 378, C - 150)
        p.curveTo(378, C - 105, 342, top - 68, 286, top - 68)
        p.close()

        p.moveTo(220, 326)
        p.curveTo(162, 290, 136, 242, 136, 186)
        p.curveTo(136, 114, 188, CH, 258, CH)
        p.curveTo(322, CH, 370, 102, 406, 148)
        p.close()
    })

    // @
    add('at', 64, 880, (p) => {
        const cx = 440
        const cy = 340
        const rx = 382
        const ry = 385
        p.moveTo(cx, cy + ry)
        p.curveTo(cx + rx * 0.65, cy + ry, cx + rx, cy + ry * 0.62, cx + rx, cy + 20)
        p.curveTo(cx + rx, cy - 175, cx + 260, cy - 210, cx + 160, cy - 210)
        p.curveTo(cx + 100, cy - 210, cx + 70, cy - 172, cx + 68, cy - 135)
        p.curveTo(cx + 38, cy - 188, cx - 10, cy - 210, cx - 64, cy - 210)
        p.curveTo(cx - 175, cy - 210, cx - 235, cy - 115, cx - 235, cy)
        p.curveTo(cx - 235, cy + 125, cx - 165, cy + 205, cx - 50, cy + 205)
        p.curveTo(cx + 22, cy + 205, cx + 65, cy + 175, cx + 88, cy + 130)
        p.lineTo(cx + 96, cy + 190)
        p.lineTo(cx + 172, cy + 190)
        p.lineTo(cx + 144, cy - 75)
        p.curveTo(cx + 138, cy - 128, cx + 160, cy - 142, cx + 188, cy - 142)
        p.curveTo(cx + 258, cy - 142, cx + rx - 62, cy - 82, cx + rx - 62, cy + 20)
        p.curveTo(cx + rx - 62, cy + ry * 0.56, cx + rx * 0.58, cy + ry - 60, cx, cy + ry - 60)
        p.curveTo(cx - rx * 0.58, cy + ry - 60, cx - rx + 64, cy + ry * 0.56, cx - rx + 64, cy)
        p.curveTo(cx - rx + 64, cy - ry * 0.58, cx - rx * 0.58, cy - ry + 60, cx, cy - ry + 60)
        p.curveTo(cx + 135, cy - ry + 60, cx + 225, cy - ry + 95, cx + 295, cy - ry + 138)
        p.lineTo(cx + 324, cy - ry + 82)
        p.curveTo(cx + 245, cy - ry + 24, cx + 142, cy - ry, cx, cy - ry)
        p.curveTo(cx - rx * 0.65, cy - ry, cx - rx, cy - ry * 0.62, cx - rx, cy)
        p.curveTo(cx - rx, cy + ry * 0.62, cx - rx * 0.65, cy + ry, cx, cy + ry)
        p.close()

        oval(p, cx - 32, cy - 2, 122, 138, { tension: T, ccw: true })
    })

    // =========================================================================
    // 5. ACCENTS FRANÇAIS (minuscules + majuscules)
    // =========================================================================

    const drawAcute = (p, cx, yBase) => {
        poly(p, [
            [cx + 14, yBase + 130],
            [cx + 98, yBase + 130],
            [cx - 12, yBase + 18],
            [cx - 76, yBase + 18],
        ])
    }
    const drawGrave = (p, cx, yBase) => {
        poly(p, [
            [cx - 98, yBase + 130],
            [cx - 14, yBase + 130],
            [cx + 76, yBase + 18],
            [cx + 12, yBase + 18],
        ])
    }
    const drawCircumflex = (p, cx, yBase) => {
        poly(p, [
            [cx - 30, yBase + 130],
            [cx + 30, yBase + 130],
            [cx + 128, yBase + 18],
            [cx + 58, yBase + 18],
            [cx, yBase + 80],
            [cx - 58, yBase + 18],
            [cx - 128, yBase + 18],
        ])
    }
    const drawDiaeresis = (p, cx, yBase) => {
        oval(p, cx - 64, yBase + 62, 36, 36, { tension: T })
        oval(p, cx + 64, yBase + 62, 36, 36, { tension: T })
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

    const yMin = X + 68
    addAccented('agrave', 224, 'a', drawGrave, yMin)
    addAccented('acircumflex', 226, 'a', drawCircumflex, yMin)
    addAccented('adieresis', 228, 'a', drawDiaeresis, yMin)
    addAccented('eacute', 233, 'e', drawAcute, yMin)
    addAccented('egrave', 232, 'e', drawGrave, yMin)
    addAccented('ecircumflex', 234, 'e', drawCircumflex, yMin)
    addAccented('edieresis', 235, 'e', drawDiaeresis, yMin)
    add('icircumflex', 238, 250, (p) => {
        rectCW(p, 90, 0, 90 + S, X)
        drawCircumflex(p, 125, yMin)
    })
    add('idieresis', 239, 250, (p) => {
        rectCW(p, 90, 0, 90 + S, X)
        drawDiaeresis(p, 125, yMin)
    })
    addAccented('ocircumflex', 244, 'o', drawCircumflex, yMin)
    addAccented('odieresis', 246, 'o', drawDiaeresis, yMin)
    addAccented('ugrave', 249, 'u', drawGrave, yMin)
    addAccented('ucircumflex', 251, 'u', drawCircumflex, yMin)
    addAccented('udieresis', 252, 'u', drawDiaeresis, yMin)
    addAccented('ccedilla', 231, 'c', (p, cx) => drawCedilla(p, cx), 0)

    const yCap = C + 50
    addAccented('Agrave', 192, 'A', drawGrave, yCap)
    addAccented('Acircumflex', 194, 'A', drawCircumflex, yCap)
    addAccented('Adieresis', 196, 'A', drawDiaeresis, yCap)
    addAccented('Eacute', 201, 'E', drawAcute, yCap)
    addAccented('Egrave', 200, 'E', drawGrave, yCap)
    addAccented('Ecircumflex', 202, 'E', drawCircumflex, yCap)
    addAccented('Edieresis', 203, 'E', drawDiaeresis, yCap)
    addAccented('Icircumflex', 206, 'I', drawCircumflex, yCap)
    addAccented('Idieresis', 207, 'I', drawDiaeresis, yCap)
    addAccented('Ocircumflex', 212, 'O', drawCircumflex, yCap)
    addAccented('Odieresis', 214, 'O', drawDiaeresis, yCap)
    addAccented('Ugrave', 217, 'U', drawGrave, yCap)
    addAccented('Ucircumflex', 219, 'U', drawCircumflex, yCap)
    addAccented('Udieresis', 220, 'U', drawDiaeresis, yCap)
    addAccented('Ccedilla', 199, 'C', (p, cx) => drawCedilla(p, cx), 0)

    return glyphs
}
