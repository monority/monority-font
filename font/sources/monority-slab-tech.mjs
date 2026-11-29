import { buildNotdef, buildSpace, createGlyph, oval, poly, rectCCW, rectCW } from './metrics.mjs'

/**
 * Monority Slab Tech — Phase 2 Master Source (Regular)
 * Jeu complet : a-z, A-Z, 0-9, ponctuation & symboles UI, accents français (112 glyphes).
 * Règle stricte : contours extérieurs CW, contreformes CCW, zéro chevauchement.
 */
export const SLAB_TECH_CONFIG = {
    familyName: 'Monority Slab Tech',
    styleName: 'Regular',
    unitsPerEm: 1000,
    ascender: 780,
    descender: -220,
    capHeight: 720,
    xHeight: 520,
    stem: 84,
    hBar: 72,
    capStem: 92,
    capBar: 76,
    slabW: 32,
    slabH: 52,
    capSlabW: 36,
    capSlabH: 56,
    overshoot: 16,
    tension: 0.6,
}

export function getMonoritySlabTechGlyphs() {
    const {
        ascender: A,
        descender: D,
        capHeight: C,
        xHeight: X,
        stem: S,
        hBar: H,
        capStem: CS,
        capBar: CH,
        slabW: SW,
        slabH: SH,
        capSlabW: CSW,
        capSlabH: CSH,
        overshoot: OV,
        tension: T,
    } = SLAB_TECH_CONFIG

    const asc = Math.max(C + 30, A - 25) // 755
    const desc = D + 15 // -205

    const glyphs = [buildNotdef(C), buildSpace(260)]
    const builders = new Map()

    const add = (name, unicode, advanceWidth, buildFn) => {
        builders.set(name, { advanceWidth, buildFn })
        glyphs.push(createGlyph(name, unicode, advanceWidth, buildFn))
    }

    // Helper : fût vertical avec empattements slab intégrés (CW, zéro chevauchement)
    const stemSlabs = (p, xL, xR, yBot, yTop, { tl = 0, tr = 0, bl = 0, br = 0, sh = SH } = {}) => {
        p.moveTo(xL - tl, yTop)
        p.lineTo(xR + tr, yTop)
        if (tr > 0) {
            p.lineTo(xR + tr, yTop - sh)
            p.lineTo(xR, yTop - sh)
        }
        p.lineTo(xR, br > 0 ? yBot + sh : yBot)
        if (br > 0) {
            p.lineTo(xR + br, yBot + sh)
            p.lineTo(xR + br, yBot)
        }
        p.lineTo(xL - bl, yBot)
        if (bl > 0) {
            p.lineTo(xL - bl, yBot + sh)
            p.lineTo(xL, yBot + sh)
        }
        if (tl > 0) {
            p.lineTo(xL, yTop - sh)
            p.lineTo(xL - tl, yTop - sh)
        }
        p.close()
    }

    // =========================================================================
    // 1. MINUSCULES (a–z)
    // =========================================================================

    // a (double étage + léger éperon slab bas-droite)
    add('a', 97, 560, (p) => {
        const r = 472
        const xIn = r - S
        const l = 64
        const top = X + OV
        const bTop = Math.round(X * 0.56)
        p.moveTo(86, X - 118)
        p.curveTo(122, top - 10, 198, top, 286, top)
        p.curveTo(416, top, r, X - 68, r, X - 185)
        p.lineTo(r, SH)
        p.lineTo(r + 22, SH)
        p.lineTo(r + 22, 0)
        p.lineTo(xIn, 0)
        p.lineTo(xIn, 42)
        p.curveTo(xIn - 34, -OV, 280, -OV, 206, -OV)
        p.curveTo(104, -OV, l, 54, l, Math.round(bTop * 0.5))
        p.curveTo(l, bTop, 130, bTop + 20, 232, bTop + 20)
        p.lineTo(xIn, bTop + 20)
        p.lineTo(xIn, X - 175)
        p.curveTo(xIn, X - 95, 380, top - H, 282, top - H)
        p.curveTo(202, top - H, 164, X - 125, 160, X - 155)
        p.lineTo(86, X - 155)
        p.close()

        p.moveTo(xIn, bTop - H + 14)
        p.lineTo(238, bTop - H + 14)
        p.curveTo(172, bTop - H + 14, 146, Math.round(bTop * 0.5) + 28, 146, Math.round(bTop * 0.5))
        p.curveTo(146, 54, 184, H - 14, 246, H - 14)
        p.curveTo(332, H - 14, xIn, 54, xIn, 108)
        p.close()
    })

    // b (slab haut-gauche)
    add('b', 98, 600, (p) => {
        const xL = 78
        const xIn = xL + S
        const r = 532
        const top = X + OV
        const bot = -OV
        p.moveTo(xL - SW, asc)
        p.lineTo(xIn, asc)
        p.lineTo(xIn, X - 52)
        p.curveTo(xIn + 35, top - 10, 230, top, 316, top)
        p.curveTo(450, top, r, X - 95, r, X / 2)
        p.curveTo(r, 95, 450, bot, 316, bot)
        p.curveTo(230, bot, xIn + 35, 10, xIn, 52)
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.lineTo(xL, asc - SH)
        p.lineTo(xL - SW, asc - SH)
        p.close()

        p.moveTo(312, top - H)
        p.curveTo(216, top - H, xIn, X - 95, xIn, X / 2)
        p.curveTo(xIn, 95, 216, bot + H, 312, bot + H)
        p.curveTo(406, bot + H, r - S, 95, r - S, X / 2)
        p.curveTo(r - S, X - 95, 406, top - H, 312, top - H)
        p.close()
    })

    // c
    add('c', 99, 520, (p) => {
        const cx = 286
        const top = X + OV
        const bot = -OV
        p.moveTo(cx, top)
        p.curveTo(408, top, 468, X - 68, 476, X - 155)
        p.lineTo(394, X - 155)
        p.curveTo(384, X - 95, 344, top - H, cx, top - H)
        p.curveTo(194, top - H, 148, X - 105, 148, X / 2)
        p.curveTo(148, 105, 194, bot + H, cx, bot + H)
        p.curveTo(346, bot + H, 384, 95, 394, 155)
        p.lineTo(476, 155)
        p.curveTo(468, 68, 408, bot, cx, bot)
        p.curveTo(140, bot, 58, 105, 58, X / 2)
        p.curveTo(58, X - 105, 140, top, cx, top)
        p.close()
    })

    // d (slab haut-gauche sur ascendant + éperon bas-droite)
    add('d', 100, 600, (p) => {
        const r = 522
        const xIn = r - S
        const l = 68
        const top = X + OV
        const bot = -OV
        p.moveTo(xIn - SW, asc)
        p.lineTo(r, asc)
        p.lineTo(r, SH)
        p.lineTo(r + 22, SH)
        p.lineTo(r + 22, 0)
        p.lineTo(xIn, 0)
        p.lineTo(xIn, 52)
        p.curveTo(xIn - 35, 10, 368, bot, 284, bot)
        p.curveTo(150, bot, l, 95, l, X / 2)
        p.curveTo(l, X - 95, 150, top, 284, top)
        p.curveTo(368, top, xIn - 35, top - 10, xIn, X - 52)
        p.lineTo(xIn, asc - SH)
        p.lineTo(xIn - SW, asc - SH)
        p.close()

        p.moveTo(288, top - H)
        p.curveTo(194, top - H, l + S, X - 95, l + S, X / 2)
        p.curveTo(l + S, 95, 194, bot + H, 288, bot + H)
        p.curveTo(384, bot + H, xIn, 95, xIn, X / 2)
        p.curveTo(xIn, X - 95, 384, top - H, 288, top - H)
        p.close()
    })

    // e
    add('e', 101, 565, (p) => {
        const cx = 288
        const top = X + OV
        const bot = -OV
        const barY = Math.round(X * 0.48)
        p.moveTo(cx, top)
        p.curveTo(432, top, 508, X - 108, 508, barY - 22)
        p.lineTo(146, barY - 22)
        p.curveTo(152, 95, 208, H - 12, 298, H - 12)
        p.curveTo(374, H - 12, 418, 78, 438, 128)
        p.lineTo(506, 96)
        p.curveTo(476, 22, 402, bot, 294, bot)
        p.curveTo(142, bot, 60, 105, 60, X / 2)
        p.curveTo(60, X - 95, 142, top, cx, top)
        p.close()

        p.moveTo(cx, top - H)
        p.curveTo(196, top - H, 152, X - 115, 146, barY + H - 22)
        p.lineTo(424, barY + H - 22)
        p.curveTo(416, X - 115, 372, top - H, cx, top - H)
        p.close()
    })

    // f (slab pied complet + contour unifié sans trou)
    add('f', 102, 370, (p) => {
        const xL = 118
        const xR = xL + S
        const top = asc + 10
        p.moveTo(282, top)
        p.lineTo(340, top)
        p.lineTo(340, top - 72)
        p.lineTo(290, top - 72)
        p.curveTo(xR + 14, top - 72, xR, top - 92, xR, top - 140)
        p.lineTo(xR, X)
        p.lineTo(328, X)
        p.lineTo(328, X - H)
        p.lineTo(xR, X - H)
        p.lineTo(xR, SH)
        p.lineTo(xR + SW, SH)
        p.lineTo(xR + SW, 0)
        p.lineTo(xL - SW, 0)
        p.lineTo(xL - SW, SH)
        p.lineTo(xL, SH)
        p.lineTo(xL, X - H)
        p.lineTo(42, X - H)
        p.lineTo(42, X)
        p.lineTo(xL, X)
        p.lineTo(xL, top - 135)
        p.curveTo(xL, top - 30, 176, top, 282, top)
        p.close()
    })

    // g (panse + queue + léger slab haut-droite)
    add('g', 103, 600, (p) => {
        const r = 522
        const xIn = r - S
        const l = 68
        const top = X + OV
        const bot = -OV
        p.moveTo(284, top)
        p.curveTo(368, top, xIn - 35, top - 10, xIn, X - 52)
        p.lineTo(xIn, X)
        p.lineTo(r + 22, X)
        p.lineTo(r + 22, X - SH)
        p.lineTo(r, X - SH)
        p.lineTo(r, desc + 115)
        p.curveTo(r, desc, 414, desc - 12, 286, desc - 12)
        p.curveTo(176, desc - 12, 114, desc + 36, 98, desc + 106)
        p.lineTo(182, desc + 106)
        p.curveTo(196, desc + 64, 232, desc + H - 14, 286, desc + H - 14)
        p.curveTo(380, desc + H - 14, xIn, desc + 55, xIn, desc + 118)
        p.lineTo(xIn, 52)
        p.curveTo(xIn - 35, 10, 368, bot, 284, bot)
        p.curveTo(150, bot, l, 95, l, X / 2)
        p.curveTo(l, X - 95, 150, top, 284, top)
        p.close()

        p.moveTo(288, top - H)
        p.curveTo(194, top - H, l + S, X - 95, l + S, X / 2)
        p.curveTo(l + S, 95, 194, bot + H, 288, bot + H)
        p.curveTo(384, bot + H, xIn, 95, xIn, X / 2)
        p.curveTo(xIn, X - 95, 384, top - H, 288, top - H)
        p.close()
    })

    // h (slabs haut-gauche & pieds)
    add('h', 104, 600, (p) => {
        const xL = 78
        const xIn = xL + S
        const r = 522
        const top = X + OV
        p.moveTo(xL - SW, asc)
        p.lineTo(xIn, asc)
        p.lineTo(xIn, X - 125)
        p.curveTo(xIn + 26, top - 10, xIn + 88, top, 322, top)
        p.curveTo(454, top, r, X - 68, r, X - 195)
        p.lineTo(r, SH)
        p.lineTo(r + SW, SH)
        p.lineTo(r + SW, 0)
        p.lineTo(r - S - SW * 0.5, 0)
        p.lineTo(r - S - SW * 0.5, SH)
        p.lineTo(r - S, SH)
        p.lineTo(r - S, X - 185)
        p.curveTo(r - S, X - 95, 408, top - H, 312, top - H)
        p.curveTo(xIn + 78, top - H, xIn, X - 125, xIn, X - 200)
        p.lineTo(xIn, SH)
        p.lineTo(xIn + SW * 0.5, SH)
        p.lineTo(xIn + SW * 0.5, 0)
        p.lineTo(xL - SW, 0)
        p.lineTo(xL - SW, SH)
        p.lineTo(xL, SH)
        p.lineTo(xL, asc - SH)
        p.lineTo(xL - SW, asc - SH)
        p.close()
    })

    // i (slabs haut-gauche + pied double)
    add('i', 105, 290, (p) => {
        const xL = 103
        const xR = xL + S
        stemSlabs(p, xL, xR, 0, X, { tl: SW, bl: SW, br: SW })
        rectCW(p, xL, X + 85, xR, X + 85 + S)
    })

    // j (slab haut-gauche)
    add('j', 106, 295, (p) => {
        const xL = 122
        const xR = xL + S
        p.moveTo(xL - SW, X)
        p.lineTo(xR, X)
        p.lineTo(xR, desc + 90)
        p.curveTo(xR, desc, 154, desc - 12, 70, desc - 12)
        p.lineTo(24, desc - 12)
        p.lineTo(24, desc + 64)
        p.lineTo(66, desc + 64)
        p.curveTo(114, desc + 64, xL, desc + 78, xL, desc + 115)
        p.lineTo(xL, X - SH)
        p.lineTo(xL - SW, X - SH)
        p.close()
        rectCW(p, xL, X + 85, xR, X + 85 + S)
    })

    // k (slabs sur fût + bras + jambe, contour unifié)
    add('k', 107, 560, (p) => {
        const xL = 78
        const xIn = xL + S
        const r = 492
        const midY = Math.round(X * 0.45)
        poly(p, [
            [xL - SW, asc],
            [xIn, asc],
            [xIn, midY + 46],
            [r - S - 18, X - SH],
            [r - S - 36, X - SH],
            [r - S - 36, X],
            [r + 16, X],
            [r + 16, X - SH],
            [r - 12, X - SH],
            [302, midY + 18],
            [r - 8, SH],
            [r + 24, SH],
            [r + 24, 0],
            [r - S - 18, 0],
            [r - S - 18, SH],
            [r - S - 2, SH],
            [236, midY - 22],
            [xIn, midY - 68],
            [xIn, SH],
            [xIn + SW * 0.5, SH],
            [xIn + SW * 0.5, 0],
            [xL - SW, 0],
            [xL - SW, SH],
            [xL, SH],
            [xL, asc - SH],
            [xL - SW, asc - SH],
        ])
    })

    // l (slabs haut-gauche + pied complet)
    add('l', 108, 290, (p) => {
        const xL = 103
        const xR = xL + S
        stemSlabs(p, xL, xR, 0, asc, { tl: SW, bl: SW, br: SW })
    })

    // m (slabs haut-gauche + 3 pieds)
    add('m', 109, 890, (p) => {
        const xL = 74
        const xIn = xL + S
        const midL = 408
        const midR = midL + S
        const r = 816
        const top = X + OV
        p.moveTo(xL - SW, X)
        p.lineTo(xIn, X)
        p.lineTo(xIn, X - 110)
        p.curveTo(xIn + 20, top - 10, xIn + 70, top, 290, top)
        p.curveTo(378, top, 418, X - 42, 440, X - 98)
        p.curveTo(466, top - 14, 520, top, 608, top)
        p.curveTo(738, top, r, X - 65, r, X - 195)
        p.lineTo(r, SH)
        p.lineTo(r + SW, SH)
        p.lineTo(r + SW, 0)
        p.lineTo(r - S - SW * 0.5, 0)
        p.lineTo(r - S - SW * 0.5, SH)
        p.lineTo(r - S, SH)
        p.lineTo(r - S, X - 185)
        p.curveTo(r - S, X - 95, 688, top - H, 598, top - H)
        p.curveTo(526, top - H, midR, X - 110, midR, X - 185)
        p.lineTo(midR, SH)
        p.lineTo(midR + SW * 0.5, SH)
        p.lineTo(midR + SW * 0.5, 0)
        p.lineTo(midL - SW * 0.5, 0)
        p.lineTo(midL - SW * 0.5, SH)
        p.lineTo(midL, SH)
        p.lineTo(midL, X - 185)
        p.curveTo(midL, X - 95, 348, top - H, 276, top - H)
        p.curveTo(208, top - H, xIn, X - 110, xIn, X - 185)
        p.lineTo(xIn, SH)
        p.lineTo(xIn + SW * 0.5, SH)
        p.lineTo(xIn + SW * 0.5, 0)
        p.lineTo(xL - SW, 0)
        p.lineTo(xL - SW, SH)
        p.lineTo(xL, SH)
        p.lineTo(xL, X - SH)
        p.lineTo(xL - SW, X - SH)
        p.close()
    })

    // n (slabs haut-gauche + 2 pieds)
    add('n', 110, 600, (p) => {
        const xL = 78
        const xIn = xL + S
        const r = 522
        const top = X + OV
        p.moveTo(xL - SW, X)
        p.lineTo(xIn, X)
        p.lineTo(xIn, X - 125)
        p.curveTo(xIn + 26, top - 10, xIn + 88, top, 322, top)
        p.curveTo(454, top, r, X - 68, r, X - 195)
        p.lineTo(r, SH)
        p.lineTo(r + SW, SH)
        p.lineTo(r + SW, 0)
        p.lineTo(r - S - SW * 0.5, 0)
        p.lineTo(r - S - SW * 0.5, SH)
        p.lineTo(r - S, SH)
        p.lineTo(r - S, X - 185)
        p.curveTo(r - S, X - 95, 408, top - H, 312, top - H)
        p.curveTo(xIn + 78, top - H, xIn, X - 125, xIn, X - 200)
        p.lineTo(xIn, SH)
        p.lineTo(xIn + SW * 0.5, SH)
        p.lineTo(xIn + SW * 0.5, 0)
        p.lineTo(xL - SW, 0)
        p.lineTo(xL - SW, SH)
        p.lineTo(xL, SH)
        p.lineTo(xL, X - SH)
        p.lineTo(xL - SW, X - SH)
        p.close()
    })

    // o
    add('o', 111, 590, (p) => {
        oval(p, 295, X / 2, 236, X / 2 + OV, { tension: T })
        oval(p, 295, X / 2, 236 - S, X / 2 + OV - H, { tension: T * 0.94, ccw: true })
    })

    // p (slab haut-gauche + pied descendant)
    add('p', 112, 600, (p) => {
        const xL = 78
        const xIn = xL + S
        const r = 532
        const top = X + OV
        const bot = -OV
        p.moveTo(xL - SW, X)
        p.lineTo(xIn, X)
        p.lineTo(xIn, X - 52)
        p.curveTo(xIn + 35, top - 10, 230, top, 316, top)
        p.curveTo(450, top, r, X - 95, r, X / 2)
        p.curveTo(r, 95, 450, bot, 316, bot)
        p.curveTo(230, bot, xIn + 35, 10, xIn, 52)
        p.lineTo(xIn, desc + SH)
        p.lineTo(xIn + SW, desc + SH)
        p.lineTo(xIn + SW, desc)
        p.lineTo(xL - SW, desc)
        p.lineTo(xL - SW, desc + SH)
        p.lineTo(xL, desc + SH)
        p.lineTo(xL, X - SH)
        p.lineTo(xL - SW, X - SH)
        p.close()

        p.moveTo(312, top - H)
        p.curveTo(216, top - H, xIn, X - 95, xIn, X / 2)
        p.curveTo(xIn, 95, 216, bot + H, 312, bot + H)
        p.curveTo(406, bot + H, r - S, 95, r - S, X / 2)
        p.curveTo(r - S, X - 95, 406, top - H, 312, top - H)
        p.close()
    })

    // q (slab pied descendant)
    add('q', 113, 600, (p) => {
        const r = 522
        const xIn = r - S
        const l = 68
        const top = X + OV
        const bot = -OV
        p.moveTo(284, top)
        p.curveTo(368, top, xIn - 35, top - 10, xIn, X - 52)
        p.lineTo(xIn, X)
        p.lineTo(r, X)
        p.lineTo(r, desc + SH)
        p.lineTo(r + SW, desc + SH)
        p.lineTo(r + SW, desc)
        p.lineTo(xIn - SW, desc)
        p.lineTo(xIn - SW, desc + SH)
        p.lineTo(xIn, desc + SH)
        p.lineTo(xIn, 52)
        p.curveTo(xIn - 35, 10, 368, bot, 284, bot)
        p.curveTo(150, bot, l, 95, l, X / 2)
        p.curveTo(l, X - 95, 150, top, 284, top)
        p.close()

        p.moveTo(288, top - H)
        p.curveTo(194, top - H, l + S, X - 95, l + S, X / 2)
        p.curveTo(l + S, 95, 194, bot + H, 288, bot + H)
        p.curveTo(384, bot + H, xIn, 95, xIn, X / 2)
        p.curveTo(xIn, X - 95, 384, top - H, 288, top - H)
        p.close()
    })

    // r (slab haut-gauche + pied complet)
    add('r', 114, 410, (p) => {
        const xL = 78
        const xIn = xL + S
        const top = X + OV
        p.moveTo(xL - SW, X)
        p.lineTo(xIn, X)
        p.lineTo(xIn, X - 122)
        p.curveTo(xIn + 26, top - 12, xIn + 88, top, 285, top)
        p.curveTo(324, top, 348, top - 6, 362, top - 14)
        p.lineTo(362, top - H - 14)
        p.curveTo(342, top - H - 4, 318, top - H, 285, top - H)
        p.curveTo(212, top - H, xIn, X - 130, xIn, X - 205)
        p.lineTo(xIn, SH)
        p.lineTo(xIn + SW, SH)
        p.lineTo(xIn + SW, 0)
        p.lineTo(xL - SW, 0)
        p.lineTo(xL - SW, SH)
        p.lineTo(xL, SH)
        p.lineTo(xL, X - SH)
        p.lineTo(xL - SW, X - SH)
        p.close()
    })

    // s (épine renforcée optiquement)
    add('s', 115, 510, (p) => {
        const top = X + OV
        const bot = -OV
        p.moveTo(254, top)
        p.curveTo(368, top, 430, X - 68, 438, X - 135)
        p.lineTo(356, X - 145)
        p.curveTo(348, top - H - 10, 306, top - H, 252, top - H)
        p.curveTo(188, top - H, 158, X - 90, 158, X - 125)
        p.curveTo(158, X - 175, 208, X - 196, 290, X - 214)
        p.curveTo(396, X - 238, 450, 224, 450, 140)
        p.curveTo(450, 44, 372, bot, 254, bot)
        p.curveTo(132, bot, 64, 62, 56, 145)
        p.lineTo(138, 155)
        p.curveTo(148, 86, 194, H - 10, 256, H - 10)
        p.curveTo(324, H - 10, 364, 85, 364, 138)
        p.curveTo(364, 188, 314, 212, 228, 232)
        p.curveTo(122, 256, 74, 308, 74, 386)
        p.curveTo(74, 476, 148, top, 254, top)
        p.close()
    })

    // t (contour unique sans trou)
    add('t', 116, 390, (p) => {
        const xL = 136
        const xR = xL + S
        const top = C - 52
        p.moveTo(xL, top)
        p.lineTo(xR, top)
        p.lineTo(xR, X)
        p.lineTo(344, X)
        p.lineTo(344, X - H)
        p.lineTo(xR, X - H)
        p.lineTo(xR, 128)
        p.curveTo(xR, 76, xR + 30, 66, 318, 66)
        p.lineTo(348, 66)
        p.lineTo(348, -10)
        p.curveTo(298, -14, 246, -14, 224, -14)
        p.curveTo(158, -14, xL, 35, xL, 125)
        p.lineTo(xL, X - H)
        p.lineTo(40, X - H)
        p.lineTo(40, X)
        p.lineTo(xL, X)
        p.close()
    })

    // u (slabs haut-gauche, haut-droite & pied bas-droite)
    add('u', 117, 600, (p) => {
        const xL = 78
        const r = 522
        const rIn = r - S
        const bot = -OV
        p.moveTo(xL - SW, X)
        p.lineTo(xL + S, X)
        p.lineTo(xL + S, 185)
        p.curveTo(xL + S, 95, 192, bot + H, 286, bot + H)
        p.curveTo(xL + S + 162, bot + H, rIn, 120, rIn, 200)
        p.lineTo(rIn, X - SH)
        p.lineTo(rIn - SW, X - SH)
        p.lineTo(rIn - SW, X)
        p.lineTo(r, X)
        p.lineTo(r, SH)
        p.lineTo(r + SW, SH)
        p.lineTo(r + SW, 0)
        p.lineTo(rIn, 0)
        p.lineTo(rIn, 120)
        p.curveTo(rIn - 26, bot + 10, rIn - 90, bot, 276, bot)
        p.curveTo(146, bot, xL, 65, xL, 195)
        p.lineTo(xL, X - SH)
        p.lineTo(xL - SW, X - SH)
        p.close()
    })

    // v (slabs hauts)
    add('v', 118, 550, (p) => {
        poly(p, [
            [24, X],
            [184, X],
            [184, X - SH],
            [154, X - SH],
            [275, 124],
            [396, X - SH],
            [366, X - SH],
            [366, X],
            [526, X],
            [526, X - SH],
            [494, X - SH],
            [316, 0],
            [234, 0],
            [56, X - SH],
            [24, X - SH],
        ])
    })

    // w (slabs hauts, contour unifié)
    add('w', 119, 790, (p) => {
        poly(p, [
            [22, X],
            [176, X],
            [176, X - SH],
            [146, X - SH],
            [236, 145],
            [350, X],
            [440, X],
            [554, 145],
            [644, X - SH],
            [614, X - SH],
            [614, X],
            [768, X],
            [768, X - SH],
            [738, X - SH],
            [594, 0],
            [510, 0],
            [395, 340],
            [280, 0],
            [196, 0],
            [52, X - SH],
            [22, X - SH],
        ])
    })

    // x (slabs aux 4 extrémités, contour unifié sans trou)
    add('x', 120, 550, (p) => {
        const yC = Math.round(X * 0.5)
        poly(p, [
            [32, X],
            [196, X],
            [196, X - SH],
            [168, X - SH],
            [275, yC + 62],
            [382, X - SH],
            [354, X - SH],
            [354, X],
            [518, X],
            [518, X - SH],
            [482, X - SH],
            [328, yC],
            [490, SH],
            [522, SH],
            [522, 0],
            [356, 0],
            [356, SH],
            [386, SH],
            [275, yC - 62],
            [164, SH],
            [194, SH],
            [194, 0],
            [28, 0],
            [28, SH],
            [60, SH],
            [222, yC],
            [68, X - SH],
            [32, X - SH],
        ])
    })

    // y (slabs hauts)
    add('y', 121, 550, (p) => {
        poly(p, [
            [24, X],
            [184, X],
            [184, X - SH],
            [154, X - SH],
            [276, 128],
            [396, X - SH],
            [366, X - SH],
            [366, X],
            [526, X],
            [526, X - SH],
            [494, X - SH],
            [262, desc],
            [168, desc],
            [232, 16],
            [56, X - SH],
            [24, X - SH],
        ])
    })

    // z
    add('z', 122, 500, (p) => {
        poly(p, [
            [54, X],
            [444, X],
            [444, X - H],
            [174, H],
            [450, H],
            [450, 0],
            [48, 0],
            [48, H],
            [318, X - H],
            [54, X - H],
        ])
    })

    // =========================================================================
    // 2. MAJUSCULES (A–Z) — Slab Tech
    // =========================================================================

    // A (contour unifié + contreforme triangle CCW + slabs pieds)
    add('A', 65, 690, (p) => {
        const mid = 345
        const barY = Math.round(C * 0.34)
        poly(p, [
            [mid - 58, C],
            [mid + 58, C],
            [632, CSH],
            [666, CSH],
            [666, 0],
            [492, 0],
            [492, CSH],
            [534, CSH],
            [480, barY - CH / 2],
            [210, barY - CH / 2],
            [156, CSH],
            [198, CSH],
            [198, 0],
            [24, 0],
            [24, CSH],
            [58, CSH],
        ])
        // Contreforme triangle (CCW)
        poly(p, [
            [mid, C - 125],
            [238, barY + CH / 2],
            [452, barY + CH / 2],
        ])
    })

    // B (contour unifié + 2 contreformes CCW + slabs gauches)
    add('B', 66, 670, (p) => {
        const xL = 78
        const xIn = xL + CS
        const midY = Math.round(C * 0.52)
        const rTop = 588
        const rBot = 612
        p.moveTo(xL - CSW, C)
        p.lineTo(380, C)
        p.curveTo(525, C, rTop, C - 62, rTop, Math.round((C + midY) / 2))
        p.curveTo(rTop, midY + 45, 540, midY + 12, 472, midY)
        p.curveTo(558, midY - 14, rBot, midY - 58, rBot, Math.round(midY / 2))
        p.curveTo(rBot, 65, 530, 0, 390, 0)
        p.lineTo(xL - CSW, 0)
        p.lineTo(xL - CSW, CSH)
        p.lineTo(xL, CSH)
        p.lineTo(xL, C - CSH)
        p.lineTo(xL - CSW, C - CSH)
        p.close()

        // Contreforme haute (CCW)
        p.moveTo(366, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, midY + CH / 2)
        p.lineTo(368, midY + CH / 2)
        p.curveTo(458, midY + CH / 2, rTop - CS, midY + 62, rTop - CS, Math.round((C + midY) / 2))
        p.curveTo(rTop - CS, C - 98, 458, C - CH, 366, C - CH)
        p.close()

        // Contreforme basse (CCW)
        p.moveTo(378, midY - CH / 2)
        p.lineTo(xIn, midY - CH / 2)
        p.lineTo(xIn, CH)
        p.lineTo(382, CH)
        p.curveTo(476, CH, rBot - CS, 98, rBot - CS, Math.round(midY / 2))
        p.curveTo(rBot - CS, midY - 68, 476, midY - CH / 2, 378, midY - CH / 2)
        p.close()
    })

    // C
    add('C', 67, 680, (p) => {
        const cx = 376
        const top = C + OV
        const bot = -OV
        p.moveTo(cx, top)
        p.curveTo(532, top, 616, C - 82, 628, C - 205)
        p.lineTo(532, C - 205)
        p.curveTo(518, C - 122, 464, top - CH, cx, top - CH)
        p.curveTo(234, top - CH, 164, C - 155, 164, C / 2)
        p.curveTo(164, 155, 234, bot + CH, cx, bot + CH)
        p.curveTo(468, bot + CH, 520, 122, 534, 205)
        p.lineTo(630, 205)
        p.curveTo(618, 82, 532, bot, cx, bot)
        p.curveTo(176, bot, 66, 148, 66, C / 2)
        p.curveTo(66, C - 148, 176, top, cx, top)
        p.close()
    })

    // D (contour unifié + slabs gauches)
    add('D', 68, 710, (p) => {
        const xL = 78
        const xIn = xL + CS
        const r = 642
        p.moveTo(xL - CSW, C)
        p.lineTo(356, C)
        p.curveTo(548, C, r, C - 135, r, C / 2)
        p.curveTo(r, 135, 548, 0, 356, 0)
        p.lineTo(xL - CSW, 0)
        p.lineTo(xL - CSW, CSH)
        p.lineTo(xL, CSH)
        p.lineTo(xL, C - CSH)
        p.lineTo(xL - CSW, C - CSH)
        p.close()

        p.moveTo(350, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, CH)
        p.lineTo(350, CH)
        p.curveTo(486, CH, r - CS, 165, r - CS, C / 2)
        p.curveTo(r - CS, C - 165, 486, C - CH, 350, C - CH)
        p.close()
    })

    // E (contour unifié + slabs gauches & bouts de barres)
    add('E', 69, 600, (p) => {
        const xL = 78
        const xIn = xL + CS
        const r = 542
        const midY = Math.round(C * 0.52)
        poly(p, [
            [xL - CSW, C],
            [r, C],
            [r, C - CH - 24],
            [r - 48, C - CH - 24],
            [r - 48, C - CH],
            [xIn, C - CH],
            [xIn, midY + CH / 2],
            [r - 58, midY + CH / 2],
            [r - 58, midY - CH / 2],
            [xIn, midY - CH / 2],
            [xIn, CH],
            [r - 42, CH],
            [r - 42, CH + 24],
            [r + 8, CH + 24],
            [r + 8, 0],
            [xL - CSW, 0],
            [xL - CSW, CSH],
            [xL, CSH],
            [xL, C - CSH],
            [xL - CSW, C - CSH],
        ])
    })

    // F
    add('F', 70, 560, (p) => {
        const xL = 78
        const xIn = xL + CS
        const r = 516
        const midY = Math.round(C * 0.52)
        poly(p, [
            [xL - CSW, C],
            [r, C],
            [r, C - CH - 24],
            [r - 48, C - CH - 24],
            [r - 48, C - CH],
            [xIn, C - CH],
            [xIn, midY + CH / 2],
            [r - 68, midY + CH / 2],
            [r - 68, midY - CH / 2],
            [xIn, midY - CH / 2],
            [xIn, CSH],
            [xIn + CSW, CSH],
            [xIn + CSW, 0],
            [xL - CSW, 0],
            [xL - CSW, CSH],
            [xL, CSH],
            [xL, C - CSH],
            [xL - CSW, C - CSH],
        ])
    })

    // G
    add('G', 71, 740, (p) => {
        const cx = 382
        const top = C + OV
        const bot = -OV
        const barY = Math.round(C * 0.44)
        p.moveTo(cx, top)
        p.curveTo(546, top, 646, C - 108, 668, C - 216)
        p.lineTo(574, C - 216)
        p.curveTo(550, C - 138, 482, top - CH, cx, top - CH)
        p.curveTo(232, top - CH, 160, C - 165, 160, C / 2)
        p.curveTo(160, 165, 232, bot + CH, cx, bot + CH)
        p.curveTo(506, bot + CH, 582, 135, 588, barY - CH)
        p.lineTo(395, barY - CH)
        p.lineTo(395, barY)
        p.lineTo(680, barY)
        p.lineTo(680, 0)
        p.lineTo(604, 0)
        p.lineTo(594, 92)
        p.curveTo(548, 22, 474, bot, cx, bot)
        p.curveTo(176, bot, 66, 155, 66, C / 2)
        p.curveTo(66, C - 155, 176, top, cx, top)
        p.close()
    })

    // H (contour unifié avec slabs aux 4 coins !)
    add('H', 72, 720, (p) => {
        const lL = 78
        const lR = lL + CS
        const rR = 642
        const rL = rR - CS
        const midY = Math.round(C * 0.5)
        poly(p, [
            [lL - CSW, C],
            [lR + CSW, C],
            [lR + CSW, C - CSH],
            [lR, C - CSH],
            [lR, midY + CH / 2],
            [rL, midY + CH / 2],
            [rL, C - CSH],
            [rL - CSW, C - CSH],
            [rL - CSW, C],
            [rR + CSW, C],
            [rR + CSW, C - CSH],
            [rR, C - CSH],
            [rR, CSH],
            [rR + CSW, CSH],
            [rR + CSW, 0],
            [rL - CSW, 0],
            [rL - CSW, CSH],
            [rL, CSH],
            [rL, midY - CH / 2],
            [lR, midY - CH / 2],
            [lR, CSH],
            [lR + CSW, CSH],
            [lR + CSW, 0],
            [lL - CSW, 0],
            [lL - CSW, CSH],
            [lL, CSH],
            [lL, C - CSH],
            [lL - CSW, C - CSH],
        ])
    })

    // I (slabs pleins haut & bas)
    add('I', 73, 340, (p) => {
        const xL = 124
        const xR = xL + CS
        stemSlabs(p, xL, xR, 0, C, { tl: CSW + 24, tr: CSW + 24, bl: CSW + 24, br: CSW + 24, sh: CSH })
    })

    // J (slab haut)
    add('J', 74, 480, (p) => {
        const r = 406
        const xL = r - CS
        p.moveTo(xL - CSW, C)
        p.lineTo(r + CSW, C)
        p.lineTo(r + CSW, C - CSH)
        p.lineTo(r, C - CSH)
        p.lineTo(r, 175)
        p.curveTo(r, 55, 330, -OV, 212, -OV)
        p.curveTo(106, -OV, 48, 52, 42, 138)
        p.lineTo(136, 138)
        p.curveTo(142, 84, 172, CH - 10, 224, CH - 10)
        p.curveTo(294, CH - 10, xL, 96, xL, 175)
        p.lineTo(xL, C - CSH)
        p.lineTo(xL - CSW, C - CSH)
        p.close()
    })

    // K (contour unifié + slabs)
    add('K', 75, 670, (p) => {
        const xL = 78
        const xIn = xL + CS
        const r = 610
        const midY = Math.round(C * 0.48)
        poly(p, [
            [xL - CSW, C],
            [xIn + CSW, C],
            [xIn + CSW, C - CSH],
            [xIn, C - CSH],
            [xIn, midY + 46],
            [r - CS - 32, C - CSH],
            [r - CS - 58, C - CSH],
            [r - CS - 58, C],
            [r + 12, C],
            [r + 12, C - CSH],
            [r - 24, C - CSH],
            [334, midY + 14],
            [r - 20, CSH],
            [r + 22, CSH],
            [r + 22, 0],
            [r - CS - 24, 0],
            [r - CS - 24, CSH],
            [r - CS, CSH],
            [260, midY - 26],
            [xIn, midY - 82],
            [xIn, CSH],
            [xIn + CSW, CSH],
            [xIn + CSW, 0],
            [xL - CSW, 0],
            [xL - CSW, CSH],
            [xL, CSH],
            [xL, C - CSH],
            [xL - CSW, C - CSH],
        ])
    })

    // L (contour unifié + slabs)
    add('L', 76, 560, (p) => {
        const xL = 78
        const xIn = xL + CS
        const r = 516
        poly(p, [
            [xL - CSW, C],
            [xIn + CSW, C],
            [xIn + CSW, C - CSH],
            [xIn, C - CSH],
            [xIn, CH],
            [r - 42, CH],
            [r - 42, CH + 26],
            [r, CH + 26],
            [r, 0],
            [xL - CSW, 0],
            [xL - CSW, CSH],
            [xL, CSH],
            [xL, C - CSH],
            [xL - CSW, C - CSH],
        ])
    })

    // M (contour unifié + slabs hauts/bas)
    add('M', 77, 840, (p) => {
        poly(p, [
            [44, C],
            [208, C],
            [420, 178],
            [632, C],
            [796, C],
            [796, C - CSH],
            [764, C - CSH],
            [764, CSH],
            [796, CSH],
            [796, 0],
            [636, 0],
            [636, CSH],
            [668, CSH],
            [668, C - 165],
            [458, 0],
            [382, 0],
            [172, C - 165],
            [172, CSH],
            [204, CSH],
            [204, 0],
            [44, 0],
            [44, CSH],
            [76, CSH],
            [76, C - CSH],
            [44, C - CSH],
        ])
    })

    // N (contour unifié + slabs)
    add('N', 78, 710, (p) => {
        poly(p, [
            [44, C],
            [196, C],
            [536, 178],
            [536, C - CSH],
            [498, C - CSH],
            [498, C],
            [666, C],
            [666, C - CSH],
            [632, C - CSH],
            [632, 0],
            [514, 0],
            [174, C - 178],
            [174, CSH],
            [210, CSH],
            [210, 0],
            [44, 0],
            [44, CSH],
            [78, CSH],
            [78, C - CSH],
            [44, C - CSH],
        ])
    })

    // O
    add('O', 79, 770, (p) => {
        oval(p, 385, C / 2, 316, C / 2 + OV, { tension: T })
        oval(p, 385, C / 2, 316 - CS, C / 2 + OV - CH, { tension: T * 0.95, ccw: true })
    })

    // P (contour unifié + slabs)
    add('P', 80, 640, (p) => {
        const xL = 78
        const xIn = xL + CS
        const bowlBot = Math.round(C * 0.44)
        const r = 576
        p.moveTo(xL - CSW, C)
        p.lineTo(368, C)
        p.curveTo(516, C, r, C - 76, r, Math.round((C + bowlBot) / 2))
        p.curveTo(r, bowlBot + 68, 514, bowlBot, 368, bowlBot)
        p.lineTo(xIn, bowlBot)
        p.lineTo(xIn, CSH)
        p.lineTo(xIn + CSW, CSH)
        p.lineTo(xIn + CSW, 0)
        p.lineTo(xL - CSW, 0)
        p.lineTo(xL - CSW, CSH)
        p.lineTo(xL, CSH)
        p.lineTo(xL, C - CSH)
        p.lineTo(xL - CSW, C - CSH)
        p.close()

        p.moveTo(356, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, bowlBot + CH)
        p.lineTo(356, bowlBot + CH)
        p.curveTo(454, bowlBot + CH, r - CS, bowlBot + 110, r - CS, Math.round((C + bowlBot) / 2))
        p.curveTo(r - CS, C - 110, 454, C - CH, 356, C - CH)
        p.close()
    })

    // Q (contour extérieur fusionné avec queue — zéro chevauchement)
    add('Q', 81, 770, (p) => {
        const cx = 385
        const cy = C / 2
        const rx = 316
        const ry = C / 2 + OV
        const kx = rx * T
        const ky = ry * T
        p.moveTo(cx, cy + ry)
        p.curveTo(cx + kx, cy + ry, cx + rx, cy + ky, cx + rx, cy)
        p.curveTo(cx + rx, cy - ky * 0.72, cx + rx * 0.76, cy - ry * 0.72, cx + 195, cy - ry + 64)
        p.lineTo(682, -72)
        p.lineTo(582, -72)
        p.lineTo(486, cy - ry + 14)
        p.curveTo(cx + 68, cy - ry, cx + 32, cy - ry, cx, cy - ry)
        p.curveTo(cx - kx, cy - ry, cx - rx, cy - ky, cx - rx, cy)
        p.curveTo(cx - rx, cy + ky, cx - kx, cy + ry, cx, cy + ry)
        p.close()

        oval(p, cx, cy, rx - CS, ry - CH, { tension: T * 0.95, ccw: true })
    })

    // R (contour unifié + slabs, zéro trou)
    add('R', 82, 680, (p) => {
        const xL = 78
        const xIn = xL + CS
        const bowlBot = Math.round(C * 0.44)
        const r = 576
        p.moveTo(xL - CSW, C)
        p.lineTo(368, C)
        p.curveTo(514, C, r, C - 76, r, Math.round((C + bowlBot) / 2))
        p.curveTo(r, bowlBot + 62, 520, bowlBot + 10, 442, bowlBot + 2)
        p.lineTo(598, CSH)
        p.lineTo(632, CSH)
        p.lineTo(632, 0)
        p.lineTo(486, 0)
        p.lineTo(342, bowlBot)
        p.lineTo(xIn, bowlBot)
        p.lineTo(xIn, CSH)
        p.lineTo(xIn + CSW, CSH)
        p.lineTo(xIn + CSW, 0)
        p.lineTo(xL - CSW, 0)
        p.lineTo(xL - CSW, CSH)
        p.lineTo(xL, CSH)
        p.lineTo(xL, C - CSH)
        p.lineTo(xL - CSW, C - CSH)
        p.close()

        p.moveTo(356, C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, bowlBot + CH)
        p.lineTo(356, bowlBot + CH)
        p.curveTo(454, bowlBot + CH, r - CS, bowlBot + 110, r - CS, Math.round((C + bowlBot) / 2))
        p.curveTo(r - CS, C - 110, 454, C - CH, 356, C - CH)
        p.close()
    })

    // S
    add('S', 83, 620, (p) => {
        const top = C + OV
        const bot = -OV
        p.moveTo(312, top)
        p.curveTo(468, top, 548, C - 85, 558, C - 185)
        p.lineTo(462, C - 195)
        p.curveTo(450, top - CH - 12, 392, top - CH, 310, top - CH)
        p.curveTo(214, top - CH, 172, C - 118, 172, C - 165)
        p.curveTo(172, C - 230, 236, C - 258, 344, C - 284)
        p.curveTo(488, C - 318, 568, 305, 568, 190)
        p.curveTo(568, 58, 472, bot, 312, bot)
        p.curveTo(148, bot, 62, 82, 52, 198)
        p.lineTo(150, 208)
        p.curveTo(164, 114, 224, CH - 10, 314, CH - 10)
        p.curveTo(412, CH - 10, 468, 114, 468, 188)
        p.curveTo(468, 254, 404, 286, 288, 314)
        p.curveTo(146, 348, 76, 420, 76, 528)
        p.curveTo(76, 650, 172, top, 312, top)
        p.close()
    })

    // T (contour unifié + slabs aux 3 extrémités !)
    add('T', 84, 620, (p) => {
        const mid = 310
        const xL = mid - CS / 2
        const xR = mid + CS / 2
        poly(p, [
            [32, C],
            [588, C],
            [588, C - CH - 28],
            [534, C - CH - 28],
            [534, C - CH],
            [xR, C - CH],
            [xR, CSH],
            [xR + CSW, CSH],
            [xR + CSW, 0],
            [xL - CSW, 0],
            [xL - CSW, CSH],
            [xL, CSH],
            [xL, C - CH],
            [86, C - CH],
            [86, C - CH - 28],
            [32, C - CH - 28],
        ])
    })

    // U (slabs hauts)
    add('U', 85, 720, (p) => {
        const xL = 78
        const r = 642
        const rIn = r - CS
        const bot = -OV
        p.moveTo(xL - CSW, C)
        p.lineTo(xL + CS + CSW, C)
        p.lineTo(xL + CS + CSW, C - CSH)
        p.lineTo(xL + CS, C - CSH)
        p.lineTo(xL + CS, 230)
        p.curveTo(xL + CS, 110, 232, bot + CH, 360, bot + CH)
        p.curveTo(488, bot + CH, rIn, 110, rIn, 230)
        p.lineTo(rIn, C - CSH)
        p.lineTo(rIn - CSW, C - CSH)
        p.lineTo(rIn - CSW, C)
        p.lineTo(r + CSW, C)
        p.lineTo(r + CSW, C - CSH)
        p.lineTo(r, C - CSH)
        p.lineTo(r, 235)
        p.curveTo(r, 70, 535, bot, 360, bot)
        p.curveTo(185, bot, xL, 70, xL, 235)
        p.lineTo(xL, C - CSH)
        p.lineTo(xL - CSW, C - CSH)
        p.close()
    })

    // V (slabs hauts)
    add('V', 86, 680, (p) => {
        poly(p, [
            [24, C],
            [202, C],
            [202, C - CSH],
            [168, C - CSH],
            [340, 145],
            [512, C - CSH],
            [478, C - CSH],
            [478, C],
            [656, C],
            [656, C - CSH],
            [618, C - CSH],
            [390, 0],
            [290, 0],
            [62, C - CSH],
            [24, C - CSH],
        ])
    })

    // W (slabs hauts)
    add('W', 87, 940, (p) => {
        poly(p, [
            [22, C],
            [194, C],
            [194, C - CSH],
            [162, C - CSH],
            [274, 175],
            [420, C],
            [520, C],
            [666, 175],
            [778, C - CSH],
            [746, C - CSH],
            [746, C],
            [918, C],
            [918, C - CSH],
            [882, C - CSH],
            [718, 0],
            [618, 0],
            [470, 445],
            [322, 0],
            [222, 0],
            [58, C - CSH],
            [22, C - CSH],
        ])
    })

    // X (slabs aux 4 coins, contour unifié sans trou)
    add('X', 88, 680, (p) => {
        const yC = Math.round(C * 0.52)
        poly(p, [
            [34, C],
            [224, C],
            [224, C - CSH],
            [192, C - CSH],
            [340, yC + 78],
            [488, C - CSH],
            [456, C - CSH],
            [456, C],
            [646, C],
            [646, C - CSH],
            [604, C - CSH],
            [402, yC],
            [612, CSH],
            [650, CSH],
            [650, 0],
            [458, 0],
            [458, CSH],
            [492, CSH],
            [340, yC - 78],
            [188, CSH],
            [222, CSH],
            [222, 0],
            [30, 0],
            [30, CSH],
            [68, CSH],
            [278, yC],
            [76, C - CSH],
            [34, C - CSH],
        ])
    })

    // Y (slabs hauts & pied)
    add('Y', 89, 650, (p) => {
        const mid = 325
        const xL = mid - CS / 2
        const xR = mid + CS / 2
        poly(p, [
            [24, C],
            [204, C],
            [204, C - CSH],
            [168, C - CSH],
            [mid, 355],
            [482, C - CSH],
            [446, C - CSH],
            [446, C],
            [626, C],
            [626, C - CSH],
            [588, C - CSH],
            [xR, 280],
            [xR, CSH],
            [xR + CSW, CSH],
            [xR + CSW, 0],
            [xL - CSW, 0],
            [xL - CSW, CSH],
            [xL, CSH],
            [xL, 280],
            [62, C - CSH],
            [24, C - CSH],
        ])
    })

    // Z
    add('Z', 90, 620, (p) => {
        poly(p, [
            [52, C],
            [566, C],
            [566, C - CH],
            [184, CH],
            [572, CH],
            [572, 0],
            [46, 0],
            [46, CH],
            [428, C - CH],
            [52, C - CH],
        ])
    })

    // =========================================================================
    // 3. CHIFFRES (0–9) — Tabulaires (580)
    // =========================================================================

    // 0
    add('zero', 48, 580, (p) => {
        oval(p, 290, C / 2, 224, C / 2 + OV, { tension: T })
        oval(p, 290, C / 2, 224 - CS, C / 2 + OV - CH, { tension: T * 0.94, ccw: true })
    })

    // 1 (drapeau + pied slab)
    add('one', 49, 580, (p) => {
        const xL = 258
        const xR = xL + CS
        poly(p, [
            [118, C - 140],
            [118, C - 56],
            [264, C],
            [xR, C],
            [xR, CSH],
            [xR + 86, CSH],
            [xR + 86, 0],
            [134, 0],
            [134, CSH],
            [xL, CSH],
            [xL, C - 112],
        ])
    })

    // 2
    add('two', 50, 580, (p) => {
        const top = C + OV
        p.moveTo(286, top)
        p.curveTo(432, top, 514, C - 78, 514, C - 190)
        p.curveTo(514, C - 285, 444, C - 350, 298, 225)
        p.lineTo(186, CH)
        p.lineTo(520, CH)
        p.lineTo(520, 0)
        p.lineTo(62, 0)
        p.lineTo(62, 76)
        p.lineTo(256, 250)
        p.curveTo(372, 355, 420, C - 255, 420, C - 190)
        p.curveTo(420, C - 112, 366, top - CH, 286, top - CH)
        p.curveTo(202, top - CH, 158, C - 125, 152, C - 208)
        p.lineTo(64, C - 208)
        p.curveTo(72, C - 72, 156, top, 286, top)
        p.close()
    })

    // 3
    add('three', 51, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const mid = Math.round(C * 0.52)
        p.moveTo(286, top)
        p.curveTo(432, top, 506, C - 72, 506, C - 178)
        p.curveTo(506, C - 256, 456, mid + 24, 384, mid + 8)
        p.curveTo(474, mid - 12, 522, mid - 72, 522, 185)
        p.curveTo(522, 62, 426, bot, 282, bot)
        p.curveTo(140, bot, 66, 68, 58, 178)
        p.lineTo(150, 178)
        p.curveTo(158, 102, 208, CH - 10, 284, CH - 10)
        p.curveTo(376, CH - 10, 428, 102, 428, 184)
        p.curveTo(428, 274, 368, mid - 36, 266, mid - 36)
        p.lineTo(222, mid - 36)
        p.lineTo(222, mid + 38)
        p.lineTo(266, mid + 38)
        p.curveTo(356, mid + 38, 412, C - 245, 412, C - 176)
        p.curveTo(412, C - 104, 362, top - CH, 284, top - CH)
        p.curveTo(208, top - CH, 168, C - 115, 160, C - 185)
        p.lineTo(72, C - 185)
        p.curveTo(82, C - 66, 160, top, 286, top)
        p.close()
    })

    // 4 (contour unifié avec contreforme triangle CCW — zéro trou à l'intersection !)
    add('four', 52, 580, (p) => {
        const xL = 362
        const xR = xL + CS
        const barTop = 248
        const barBot = barTop - CH
        poly(p, [
            [334, C],
            [xR, C],
            [xR, barTop],
            [536, barTop],
            [536, barBot],
            [xR, barBot],
            [xR, CSH],
            [xR + CSW, CSH],
            [xR + CSW, 0],
            [xL - CSW, 0],
            [xL - CSW, CSH],
            [xL, CSH],
            [xL, barBot],
            [42, barBot],
            [42, barTop],
        ])
        // Contreforme triangle (CCW)
        poly(p, [
            [xL, C - 145],
            [140, barTop],
            [xL, barTop],
        ])
    })

    // 5
    add('five', 53, 580, (p) => {
        const bot = -OV
        const mid = Math.round(C * 0.56)
        p.moveTo(108, C)
        p.lineTo(494, C)
        p.lineTo(494, C - CH)
        p.lineTo(186, C - CH)
        p.lineTo(170, mid + 18)
        p.curveTo(206, mid + 38, 252, mid + 48, 304, mid + 48)
        p.curveTo(444, mid + 48, 524, mid - 55, 524, 212)
        p.curveTo(524, 68, 428, bot, 284, bot)
        p.curveTo(148, bot, 68, 68, 58, 174)
        p.lineTo(150, 174)
        p.curveTo(160, 102, 210, CH - 10, 286, CH - 10)
        p.curveTo(376, CH - 10, 430, 108, 430, 210)
        p.curveTo(430, 310, 372, mid - 26, 282, mid - 26)
        p.curveTo(222, mid - 26, 178, mid - 4, 152, mid + 24)
        p.lineTo(74, mid + 24)
        p.close()
    })

    // 6
    add('six', 54, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const bTop = Math.round(C * 0.58)
        p.moveTo(318, top)
        p.curveTo(426, top, 496, C - 64, 506, C - 160)
        p.lineTo(416, C - 160)
        p.curveTo(404, C - 98, 368, top - CH, 314, top - CH)
        p.curveTo(206, top - CH, 158, C - 168, 152, bTop - 42)
        p.curveTo(192, bTop + 18, 248, bTop + 34, 312, bTop + 34)
        p.curveTo(446, bTop + 34, 522, bTop - 64, 522, 206)
        p.curveTo(522, 68, 434, bot, 294, bot)
        p.curveTo(144, bot, 62, 114, 62, C * 0.48)
        p.curveTo(62, C - 120, 158, top, 318, top)
        p.close()

        // Contreforme (CCW)
        oval(p, 294, 214, 134, 134, { tension: T * 0.94, ccw: true })
    })

    // 7
    add('seven', 55, 580, (p) => {
        poly(p, [
            [66, C],
            [522, C],
            [522, C - 78],
            [252, 0],
            [154, 0],
            [420, C - CH],
            [66, C - CH],
        ])
    })

    // 8 (contour extérieur 8 CW + 2 contreformes ovales CCW)
    add('eight', 56, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const mid = Math.round(C * 0.52)
        p.moveTo(290, top)
        p.curveTo(432, top, 500, C - 72, 500, C - 172)
        p.curveTo(500, mid + 38, 456, mid + 14, 398, mid)
        p.curveTo(476, mid - 20, 520, mid - 72, 520, 182)
        p.curveTo(520, 62, 428, bot, 290, bot)
        p.curveTo(152, bot, 60, 62, 60, 182)
        p.curveTo(60, mid - 72, 104, mid - 20, 182, mid)
        p.curveTo(124, mid + 14, 80, mid + 38, 80, C - 172)
        p.curveTo(80, C - 72, 148, top, 290, top)
        p.close()

        oval(p, 290, Math.round((C + mid) / 2) - 8, 122, 102, { tension: T, ccw: true })
        oval(p, 290, Math.round(mid / 2) + 4, 138, 118, { tension: T, ccw: true })
    })

    // 9
    add('nine', 57, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const bBot = Math.round(C * 0.42)
        p.moveTo(286, top)
        p.curveTo(436, top, 518, C - 114, 518, C * 0.52)
        p.curveTo(518, 120, 422, bot, 262, bot)
        p.curveTo(154, bot, 84, 64, 74, 160)
        p.lineTo(164, 160)
        p.curveTo(176, 98, 212, CH, 266, CH)
        p.curveTo(374, CH, 422, 168, 428, bBot + 42)
        p.curveTo(388, bBot - 18, 332, bBot - 34, 268, bBot - 34)
        p.curveTo(134, bBot - 34, 58, bBot + 64, 58, C - 206)
        p.curveTo(58, C - 68, 146, top, 286, top)
        p.close()

        oval(p, 286, C - 214, 134, 134, { tension: T * 0.94, ccw: true })
    })

    // =========================================================================
    // 4. PONCTUATION & SYMBOLES UI
    // =========================================================================

    add('period', 46, 260, (p) => rectCW(p, 84, 0, 84 + S, S))
    add('comma', 44, 260, (p) => {
        poly(p, [
            [92, S],
            [92 + S, S],
            [92 + S, -10],
            [110, -110],
            [52, -110],
            [92, 0],
        ])
    })
    add('colon', 58, 260, (p) => {
        rectCW(p, 84, 0, 84 + S, S)
        rectCW(p, 84, X - S, 84 + S, X)
    })
    add('semicolon', 59, 260, (p) => {
        rectCW(p, 84, X - S, 84 + S, X)
        poly(p, [
            [92, S],
            [92 + S, S],
            [92 + S, -10],
            [110, -110],
            [52, -110],
            [92, 0],
        ])
    })
    add('exclam', 33, 280, (p) => {
        rectCW(p, 98, 165, 98 + S, C)
        rectCW(p, 98, 0, 98 + S, S)
    })
    add('question', 63, 520, (p) => {
        const top = C + OV
        p.moveTo(256, top)
        p.curveTo(396, top, 466, C - 72, 466, C - 178)
        p.curveTo(466, C - 275, 396, C - 335, 304, 290)
        p.lineTo(304, 175)
        p.lineTo(216, 175)
        p.lineTo(216, 330)
        p.curveTo(216, 390, 266, 420, 326, 456)
        p.curveTo(364, 480, 376, C - 210, 376, C - 176)
        p.curveTo(376, C - 108, 328, top - CH, 256, top - CH)
        p.curveTo(182, top - CH, 144, C - 115, 138, C - 188)
        p.lineTo(54, C - 188)
        p.curveTo(62, C - 66, 140, top, 256, top)
        p.close()
        rectCW(p, 216, 0, 216 + S, S)
    })
    add('hyphen', 45, 380, (p) => rectCW(p, 58, Math.round(X * 0.45), 322, Math.round(X * 0.45) + H))
    add('endash', 8211, 520, (p) => rectCW(p, 54, Math.round(X * 0.45), 466, Math.round(X * 0.45) + H))
    add('underscore', 95, 500, (p) => rectCW(p, 20, -140, 480, -140 + H))
    add('slash', 47, 420, (p) => {
        poly(p, [
            [290, C + 20],
            [378, C + 20],
            [130, -110],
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
            [622, C],
            [224, 0],
            [138, 0],
        ])
        oval(p, 184, C - 148, 122, 142, { tension: T })
        oval(p, 184, C - 148, 56, 78, { tension: T, ccw: true })
        oval(p, 576, 148, 122, 142, { tension: T })
        oval(p, 576, 148, 56, 78, { tension: T, ccw: true })
    })
    add('Euro', 8364, 660, (p) => {
        const cx = 376
        const top = C + OV
        const bot = -OV
        p.moveTo(cx, top)
        p.curveTo(526, top, 602, C - 82, 614, C - 198)
        p.lineTo(520, C - 198)
        p.curveTo(506, C - 118, 456, top - CH, cx, top - CH)
        p.curveTo(260, top - CH, 198, C - 138, 182, 428)
        p.lineTo(486, 428)
        p.lineTo(466, 368)
        p.lineTo(176, 368)
        p.lineTo(176, 324)
        p.lineTo(448, 324)
        p.lineTo(428, 264)
        p.lineTo(182, 264)
        p.curveTo(198, 138, 260, bot + CH, cx, bot + CH)
        p.curveTo(458, bot + CH, 508, 118, 522, 198)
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
    add('quotesingle', 39, 230, (p) => rectCW(p, 74, C - 210, 74 + S, C))
    add('quotedbl', 34, 400, (p) => {
        rectCW(p, 74, C - 210, 74 + S, C)
        rectCW(p, 236, C - 210, 236 + S, C)
    })
    add('parenleft', 40, 340, (p) => {
        p.moveTo(222, C + 20)
        p.lineTo(294, C + 20)
        p.curveTo(192, C - 140, 166, C / 2 - 40, 166, C / 2 - 40)
        p.curveTo(166, C / 2 - 40, 192, 60, 294, -140)
        p.lineTo(222, -140)
        p.curveTo(110, 45, 78, C / 2 - 40, 78, C / 2 - 40)
        p.curveTo(78, C / 2 - 40, 110, C - 125, 222, C + 20)
        p.close()
    })
    add('parenright', 41, 340, (p) => {
        p.moveTo(46, C + 20)
        p.lineTo(118, C + 20)
        p.curveTo(230, C - 125, 262, C / 2 - 40, 262, C / 2 - 40)
        p.curveTo(262, C / 2 - 40, 230, 45, 118, -140)
        p.lineTo(46, -140)
        p.curveTo(148, 60, 174, C / 2 - 40, 174, C / 2 - 40)
        p.curveTo(174, C / 2 - 40, 148, C - 140, 46, C + 20)
        p.close()
    })

    // & (esperluette unifiée)
    add('ampersand', 38, 660, (p) => {
        const top = C + 10
        const bot = -OV
        p.moveTo(290, top)
        p.curveTo(400, top, 468, C - 55, 468, C - 150)
        p.curveTo(468, C - 235, 416, C - 282, 336, 368)
        p.lineTo(458, 222)
        p.lineTo(506, 298)
        p.lineTo(592, 298)
        p.lineTo(516, 152)
        p.lineTo(626, 0)
        p.lineTo(516, 0)
        p.lineTo(460, 78)
        p.curveTo(408, 16, 342, bot, 252, bot)
        p.curveTo(126, bot, 52, 74, 52, 185)
        p.curveTo(52, 272, 102, 330, 178, 376)
        p.curveTo(136, 434, 120, 478, 120, 535)
        p.curveTo(120, 646, 192, top, 290, top)
        p.close()

        // Boucle haute (CCW)
        p.moveTo(290, top - 72)
        p.curveTo(234, top - 72, 204, C - 110, 204, C - 154)
        p.curveTo(204, C - 205, 232, C - 242, 286, 412)
        p.curveTo(348, 456, 380, C - 205, 380, C - 150)
        p.curveTo(380, C - 105, 344, top - 72, 290, top - 72)
        p.close()

        // Boucle basse (CCW)
        p.moveTo(222, 326)
        p.curveTo(164, 290, 140, 242, 140, 186)
        p.curveTo(140, 114, 190, CH, 260, CH)
        p.curveTo(324, CH, 372, 102, 408, 148)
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
        p.lineTo(cx + 178, cy + 190)
        p.lineTo(cx + 150, cy - 75)
        p.curveTo(cx + 144, cy - 128, cx + 162, cy - 142, cx + 188, cy - 142)
        p.curveTo(cx + 258, cy - 142, cx + rx - 66, cy - 82, cx + rx - 66, cy + 20)
        p.curveTo(cx + rx - 66, cy + ry * 0.56, cx + rx * 0.58, cy + ry - 64, cx, cy + ry - 64)
        p.curveTo(cx - rx * 0.58, cy + ry - 64, cx - rx + 68, cy + ry * 0.56, cx - rx + 68, cy)
        p.curveTo(cx - rx + 68, cy - ry * 0.58, cx - rx * 0.58, cy - ry + 64, cx, cy - ry + 64)
        p.curveTo(cx + 135, cy - ry + 64, cx + 225, cy - ry + 95, cx + 295, cy - ry + 138)
        p.lineTo(cx + 328, cy - ry + 78)
        p.curveTo(cx + 245, cy - ry + 24, cx + 142, cy - ry, cx, cy - ry)
        p.curveTo(cx - rx * 0.65, cy - ry, cx - rx, cy - ry * 0.62, cx - rx, cy)
        p.curveTo(cx - rx, cy + ry * 0.62, cx - rx * 0.65, cy + ry, cx, cy + ry)
        p.close()

        oval(p, cx - 32, cy - 2, 118, 136, { tension: T, ccw: true })
    })

    // =========================================================================
    // 5. ACCENTS FRANÇAIS (minuscules + majuscules)
    // =========================================================================

    const drawAcute = (p, cx, yBase) => {
        poly(p, [
            [cx + 14, yBase + 135],
            [cx + 106, yBase + 135],
            [cx - 12, yBase + 18],
            [cx - 82, yBase + 18],
        ])
    }
    const drawGrave = (p, cx, yBase) => {
        poly(p, [
            [cx - 106, yBase + 135],
            [cx - 14, yBase + 135],
            [cx + 82, yBase + 18],
            [cx + 12, yBase + 18],
        ])
    }
    const drawCircumflex = (p, cx, yBase) => {
        poly(p, [
            [cx - 34, yBase + 135],
            [cx + 34, yBase + 135],
            [cx + 134, yBase + 18],
            [cx + 60, yBase + 18],
            [cx, yBase + 82],
            [cx - 60, yBase + 18],
            [cx - 134, yBase + 18],
        ])
    }
    const drawDiaeresis = (p, cx, yBase) => {
        rectCW(p, cx - 108, yBase + 28, cx - 36, yBase + 100)
        rectCW(p, cx + 36, yBase + 28, cx + 108, yBase + 100)
    }
    const drawCedilla = (p, cx) => {
        p.moveTo(cx - 18, 0)
        p.lineTo(cx + 38, 0)
        p.lineTo(cx + 24, -44)
        p.curveTo(cx + 78, -50, cx + 104, -84, cx + 104, -124)
        p.curveTo(cx + 104, -175, cx + 62, -205, cx - 2, -205)
        p.curveTo(cx - 46, -205, cx - 76, -190, cx - 92, -172)
        p.lineTo(cx - 62, -124)
        p.curveTo(cx - 44, -142, cx - 26, -152, cx - 2, -152)
        p.curveTo(cx + 28, -152, cx + 42, -138, cx + 42, -118)
        p.curveTo(cx + 42, -96, cx + 24, -82, cx - 12, -82)
        p.lineTo(cx - 32, -82)
        p.close()
    }

    const addAccented = (name, unicode, baseName, accentFn, yBase) => {
        const base = builders.get(baseName)
        add(name, unicode, base.advanceWidth, (p) => {
            base.buildFn(p)
            accentFn(p, Math.round(base.advanceWidth / 2), yBase)
        })
    }

    // Minuscules accentuées
    const yMin = X + 68
    addAccented('agrave', 224, 'a', drawGrave, yMin)
    addAccented('acircumflex', 226, 'a', drawCircumflex, yMin)
    addAccented('adieresis', 228, 'a', drawDiaeresis, yMin)
    addAccented('eacute', 233, 'e', drawAcute, yMin)
    addAccented('egrave', 232, 'e', drawGrave, yMin)
    addAccented('ecircumflex', 234, 'e', drawCircumflex, yMin)
    addAccented('edieresis', 235, 'e', drawDiaeresis, yMin)
    addAccented('icircumflex', 238, 'i', (p, cx, y) => {
        // i sans point + accent
        const xL = 103
        const xR = xL + S
        stemSlabs(p, xL, xR, 0, X, { tl: SW, bl: SW, br: SW })
        drawCircumflex(p, cx, y)
    }, yMin)
    // Remplacer icircumflex pour ne pas garder le point de i
    glyphs.pop()
    builders.delete('icircumflex')
    add('icircumflex', 238, 290, (p) => {
        const xL = 103
        stemSlabs(p, xL, xL + S, 0, X, { tl: SW, bl: SW, br: SW })
        drawCircumflex(p, 145, yMin)
    })
    add('idieresis', 239, 290, (p) => {
        const xL = 103
        stemSlabs(p, xL, xL + S, 0, X, { tl: SW, bl: SW, br: SW })
        drawDiaeresis(p, 145, yMin)
    })
    addAccented('ocircumflex', 244, 'o', drawCircumflex, yMin)
    addAccented('odieresis', 246, 'o', drawDiaeresis, yMin)
    addAccented('ugrave', 249, 'u', drawGrave, yMin)
    addAccented('ucircumflex', 251, 'u', drawCircumflex, yMin)
    addAccented('udieresis', 252, 'u', drawDiaeresis, yMin)
    addAccented('ccedilla', 231, 'c', (p, cx) => drawCedilla(p, cx), 0)

    // Majuscules accentuées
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
