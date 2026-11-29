import { buildNotdef, buildSpace, createGlyph, oval, poly, rectCW } from './metrics.mjs'

/**
 * Piste B — Technical Humanist (Minuscules a–z)
 * Caractère : ouvertures plus généreuses, tension plus souple (0.57),
 * hauteur d'x légèrement plus basse (515), terminaisons biaisées/humanistes,
 * contours strictement non-chevauchants (aucun trou aux intersections).
 */
export const PIST_B_CONFIG = {
    familyName: 'Monority Pilot B',
    styleName: 'Regular',
    unitsPerEm: 1000,
    ascender: 780,
    descender: -220,
    capHeight: 710,
    xHeight: 515,
    stem: 84,
    hBar: 72,
    overshoot: 18,
    tension: 0.57,
}

export function getPilotBGlyphs() {
    const { descender: D, capHeight: C, xHeight: X, stem: S, hBar: H, overshoot: OV, tension: T } = PIST_B_CONFIG

    const asc = C + 40 // 750
    const desc = D + 15 // -205

    return [
        buildNotdef(C),
        buildSpace(260),

        // a (double étage humaniste, ouverture plus large + léger éperon bas)
        createGlyph('a', 97, 560, (p) => {
            const r = 472
            const top = X + OV
            const bTop = Math.round(X * 0.58)
            p.moveTo(86, X - 125)
            p.curveTo(126, top - 12, 198, top, 286, top)
            p.curveTo(418, top, r, X - 68, r, X - 188)
            p.lineTo(r, 42)
            p.curveTo(r, 12, r + 14, 0, r + 26, 0)
            p.lineTo(r - S + 6, 0)
            p.lineTo(r - S, 44)
            p.curveTo(r - S - 36, -OV, 282, -OV, 206, -OV)
            p.curveTo(102, -OV, 62, 54, 62, Math.round(bTop * 0.5))
            p.curveTo(62, bTop, 128, bTop + 22, 232, bTop + 22)
            p.lineTo(r - S, bTop + 22)
            p.lineTo(r - S, X - 178)
            p.curveTo(r - S, X - 96, 382, top - H, 282, top - H)
            p.curveTo(202, top - H, 166, X - 128, 158, X - 165)
            p.lineTo(82, X - 152)
            p.close()

            p.moveTo(r - S, bTop - H + 14)
            p.lineTo(238, bTop - H + 14)
            p.curveTo(172, bTop - H + 14, 144, Math.round(bTop * 0.5) + 28, 144, Math.round(bTop * 0.5))
            p.curveTo(144, 54, 182, H - 14, 244, H - 14)
            p.curveTo(332, H - 14, r - S, 54, r - S, 108)
            p.close()
        }),

        // b (contour unifié)
        createGlyph('b', 98, 595, (p) => {
            const xL = 74
            const xIn = xL + S
            const r = 528
            const top = X + OV
            const bot = -OV
            p.moveTo(xL, asc)
            p.lineTo(xIn, asc)
            p.lineTo(xIn, X - 56)
            p.curveTo(xIn + 38, top - 12, 230, top, 315, top)
            p.curveTo(450, top, r, X - 98, r, X / 2)
            p.curveTo(r, 98, 450, bot, 315, bot)
            p.curveTo(230, bot, xIn + 38, 12, xIn, 56)
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()

            p.moveTo(310, top - H)
            p.curveTo(215, top - H, xIn, X - 96, xIn, X / 2)
            p.curveTo(xIn, 96, 215, bot + H, 310, bot + H)
            p.curveTo(404, bot + H, r - S, 96, r - S, X / 2)
            p.curveTo(r - S, X - 96, 404, top - H, 310, top - H)
            p.close()
        }),

        // c (terminaisons coupées en biais humaniste)
        createGlyph('c', 99, 510, (p) => {
            const cx = 282
            const top = X + OV
            const bot = -OV
            p.moveTo(cx, top)
            p.curveTo(395, top, 456, X - 68, 468, X - 148)
            p.lineTo(386, X - 168)
            p.curveTo(374, X - 102, 338, top - H, cx, top - H)
            p.curveTo(192, top - H, 146, X - 105, 146, X / 2)
            p.curveTo(146, 105, 192, bot + H, cx, bot + H)
            p.curveTo(340, bot + H, 376, 102, 388, 168)
            p.lineTo(470, 148)
            p.curveTo(458, 68, 395, bot, cx, bot)
            p.curveTo(138, bot, 58, 105, 58, X / 2)
            p.curveTo(58, X - 105, 138, top, cx, top)
            p.close()
        }),

        // d (contour unifié)
        createGlyph('d', 100, 595, (p) => {
            const r = 521
            const xIn = r - S
            const l = 66
            const top = X + OV
            const bot = -OV
            p.moveTo(xIn, asc)
            p.lineTo(r, asc)
            p.lineTo(r, 0)
            p.lineTo(xIn, 0)
            p.lineTo(xIn, 56)
            p.curveTo(xIn - 38, 12, 365, bot, 280, bot)
            p.curveTo(145, bot, l, 98, l, X / 2)
            p.curveTo(l, X - 98, 145, top, 280, top)
            p.curveTo(365, top, xIn - 38, top - 12, xIn, X - 56)
            p.close()

            p.moveTo(285, top - H)
            p.curveTo(190, top - H, l + S, X - 96, l + S, X / 2)
            p.curveTo(l + S, 96, 190, bot + H, 285, bot + H)
            p.curveTo(380, bot + H, xIn, 96, xIn, X / 2)
            p.curveTo(xIn, X - 96, 380, top - H, 285, top - H)
            p.close()
        }),

        // e (ouverture plus large, terminaison oblique)
        createGlyph('e', 101, 565, (p) => {
            const cx = 290
            const top = X + OV
            const bot = -OV
            const barY = Math.round(X * 0.47)
            p.moveTo(cx, top)
            p.curveTo(435, top, 512, X - 105, 512, barY - 18)
            p.lineTo(142, barY - 18)
            p.curveTo(148, 92, 206, H - 10, 298, H - 10)
            p.curveTo(378, H - 10, 424, 82, 444, 138)
            p.lineTo(510, 102)
            p.curveTo(480, 22, 405, bot, 295, bot)
            p.curveTo(142, bot, 58, 105, 58, X / 2)
            p.curveTo(58, X - 95, 142, top, cx, top)
            p.close()

            p.moveTo(cx, top - H)
            p.curveTo(194, top - H, 150, X - 115, 144, barY + H - 18)
            p.lineTo(428, barY + H - 18)
            p.curveTo(420, X - 115, 375, top - H, cx, top - H)
            p.close()
        }),

        // f (arche humaniste, contour unique sans trou)
        createGlyph('f', 102, 350, (p) => {
            const xL = 112
            const xR = xL + S
            const top = asc + 14
            p.moveTo(286, top)
            p.curveTo(318, top, 340, top - 6, 352, top - 14)
            p.lineTo(334, top - 82)
            p.curveTo(318, top - 74, 302, top - 72, 282, top - 72)
            p.curveTo(xR + 16, top - 72, xR, top - 95, xR, top - 148)
            p.lineTo(xR, X)
            p.lineTo(324, X)
            p.lineTo(324, X - H)
            p.lineTo(xR, X - H)
            p.lineTo(xR, 0)
            p.lineTo(xL, 0)
            p.lineTo(xL, X - H)
            p.lineTo(36, X - H)
            p.lineTo(36, X)
            p.lineTo(xL, X)
            p.lineTo(xL, top - 135)
            p.curveTo(xL, top - 28, 174, top, 286, top)
            p.close()
        }),

        // g (simple étage avec queue humaniste ouverte)
        createGlyph('g', 103, 595, (p) => {
            const r = 521
            const xIn = r - S
            const l = 66
            const top = X + OV
            const bot = -OV
            p.moveTo(280, top)
            p.curveTo(365, top, xIn - 38, top - 12, xIn, X - 56)
            p.lineTo(xIn, X)
            p.lineTo(r, X)
            p.lineTo(r, desc + 115)
            p.curveTo(r, desc, 412, desc - 14, 282, desc - 14)
            p.curveTo(175, desc - 14, 118, desc + 24, 98, desc + 78)
            p.lineTo(174, desc + 104)
            p.curveTo(192, desc + 64, 230, desc + H - 14, 284, desc + H - 14)
            p.curveTo(378, desc + H - 14, xIn, desc + 55, xIn, desc + 118)
            p.lineTo(xIn, 56)
            p.curveTo(xIn - 38, 12, 365, bot, 280, bot)
            p.curveTo(145, bot, l, 98, l, X / 2)
            p.curveTo(l, X - 98, 145, top, 280, top)
            p.close()

            p.moveTo(285, top - H)
            p.curveTo(190, top - H, l + S, X - 96, l + S, X / 2)
            p.curveTo(l + S, 96, 190, bot + H, 285, bot + H)
            p.curveTo(380, bot + H, xIn, 96, xIn, X / 2)
            p.curveTo(xIn, X - 96, 380, top - H, 285, top - H)
            p.close()
        }),

        // h (arche souple)
        createGlyph('h', 104, 590, (p) => {
            const xL = 74
            const xIn = xL + S
            const r = 516
            const top = X + OV
            p.moveTo(xL, asc)
            p.lineTo(xIn, asc)
            p.lineTo(xIn, X - 135)
            p.curveTo(xIn + 28, top - 16, xIn + 92, top, 322, top)
            p.curveTo(452, top, r, X - 72, r, X - 205)
            p.lineTo(r, 0)
            p.lineTo(r - S, 0)
            p.lineTo(r - S, X - 195)
            p.curveTo(r - S, X - 100, 405, top - H, 312, top - H)
            p.curveTo(xIn + 78, top - H, xIn, X - 130, xIn, X - 215)
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()
        }),

        // i (point optique rond)
        createGlyph('i', 105, 255, (p) => {
            rectCW(p, 85, 0, 85 + S, X)
            oval(p, 85 + S / 2, X + 128, 48, 48, { tension: T })
        }),

        // j (point optique rond + queue ouverte)
        createGlyph('j', 106, 265, (p) => {
            const xL = 96
            const xR = xL + S
            p.moveTo(xL, X)
            p.lineTo(xR, X)
            p.lineTo(xR, desc + 95)
            p.curveTo(xR, desc, 130, desc - 14, 54, desc - 14)
            p.lineTo(20, desc - 8)
            p.lineTo(28, desc + 64)
            p.lineTo(54, desc + 62)
            p.curveTo(84, desc + 62, xL, desc + 78, xL, desc + 115)
            p.close()
            oval(p, xL + S / 2, X + 128, 48, 48, { tension: T })
        }),

        // k (contour unique)
        createGlyph('k', 107, 525, (p) => {
            const xL = 74
            const xIn = xL + S
            const midY = Math.round(X * 0.44)
            poly(p, [
                [xL, asc],
                [xIn, asc],
                [xIn, midY + 46],
                [388, X],
                [490, X],
                [294, midY + 14],
                [500, 0],
                [394, 0],
                [228, midY - 24],
                [xIn, midY - 66],
                [xIn, 0],
                [xL, 0],
            ])
        }),

        // l (léger pied humaniste)
        createGlyph('l', 108, 275, (p) => {
            const xL = 82
            const xR = xL + S
            p.moveTo(xL, asc)
            p.lineTo(xR, asc)
            p.lineTo(xR, 82)
            p.curveTo(xR, 56, xR + 16, 48, xR + 48, 48)
            p.lineTo(240, 48)
            p.lineTo(232, -10)
            p.curveTo(192, -14, 154, -14, 140, -14)
            p.curveTo(100, -14, xL, 18, xL, 78)
            p.close()
        }),

        // m (contour unique)
        createGlyph('m', 109, 875, (p) => {
            const xL = 70
            const xIn = xL + S
            const midL = 408
            const midR = midL + S
            const r = 805
            const top = X + OV
            p.moveTo(xL, X)
            p.lineTo(xIn, X)
            p.lineTo(xIn, X - 122)
            p.curveTo(xIn + 22, top - 14, xIn + 74, top, 290, top)
            p.curveTo(378, top, 418, X - 44, 442, X - 102)
            p.curveTo(466, top - 16, 522, top, 608, top)
            p.curveTo(736, top, r, X - 72, r, X - 202)
            p.lineTo(r, 0)
            p.lineTo(r - S, 0)
            p.lineTo(r - S, X - 192)
            p.curveTo(r - S, X - 98, 686, top - H, 598, top - H)
            p.curveTo(526, top - H, midR, X - 118, midR, X - 192)
            p.lineTo(midR, 0)
            p.lineTo(midL, 0)
            p.lineTo(midL, X - 192)
            p.curveTo(midL, X - 98, 348, top - H, 276, top - H)
            p.curveTo(208, top - H, xIn, X - 118, xIn, X - 192)
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()
        }),

        // n (arche humaniste souple)
        createGlyph('n', 110, 590, (p) => {
            const xL = 74
            const xIn = xL + S
            const r = 516
            const top = X + OV
            p.moveTo(xL, X)
            p.lineTo(xIn, X)
            p.lineTo(xIn, X - 135)
            p.curveTo(xIn + 28, top - 16, xIn + 92, top, 322, top)
            p.curveTo(452, top, r, X - 72, r, X - 205)
            p.lineTo(r, 0)
            p.lineTo(r - S, 0)
            p.lineTo(r - S, X - 195)
            p.curveTo(r - S, X - 100, 405, top - H, 312, top - H)
            p.curveTo(xIn + 78, top - H, xIn, X - 130, xIn, X - 215)
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()
        }),

        // o
        createGlyph('o', 111, 590, (p) => {
            oval(p, 295, X / 2, 236, X / 2 + OV, { tension: T })
            oval(p, 295, X / 2, 236 - S, X / 2 + OV - H, { tension: T * 0.94, ccw: true })
        }),

        // p (contour unifié)
        createGlyph('p', 112, 595, (p) => {
            const xL = 74
            const xIn = xL + S
            const r = 528
            const top = X + OV
            const bot = -OV
            p.moveTo(xL, X)
            p.lineTo(xIn, X)
            p.lineTo(xIn, X - 56)
            p.curveTo(xIn + 38, top - 12, 230, top, 315, top)
            p.curveTo(450, top, r, X - 98, r, X / 2)
            p.curveTo(r, 98, 450, bot, 315, bot)
            p.curveTo(230, bot, xIn + 38, 12, xIn, 56)
            p.lineTo(xIn, desc)
            p.lineTo(xL, desc)
            p.close()

            p.moveTo(310, top - H)
            p.curveTo(215, top - H, xIn, X - 96, xIn, X / 2)
            p.curveTo(xIn, 96, 215, bot + H, 310, bot + H)
            p.curveTo(404, bot + H, r - S, 96, r - S, X / 2)
            p.curveTo(r - S, X - 96, 404, top - H, 310, top - H)
            p.close()
        }),

        // q (contour unifié)
        createGlyph('q', 113, 595, (p) => {
            const r = 521
            const xIn = r - S
            const l = 66
            const top = X + OV
            const bot = -OV
            p.moveTo(280, top)
            p.curveTo(365, top, xIn - 38, top - 12, xIn, X - 56)
            p.lineTo(xIn, X)
            p.lineTo(r, X)
            p.lineTo(r, desc)
            p.lineTo(xIn, desc)
            p.lineTo(xIn, 56)
            p.curveTo(xIn - 38, 12, 365, bot, 280, bot)
            p.curveTo(145, bot, l, 98, l, X / 2)
            p.curveTo(l, X - 98, 145, top, 280, top)
            p.close()

            p.moveTo(285, top - H)
            p.curveTo(190, top - H, l + S, X - 96, l + S, X / 2)
            p.curveTo(l + S, 96, 190, bot + H, 285, bot + H)
            p.curveTo(380, bot + H, xIn, 96, xIn, X / 2)
            p.curveTo(xIn, X - 96, 380, top - H, 285, top - H)
            p.close()
        }),

        // r (terminaison oblique ouverte)
        createGlyph('r', 114, 380, (p) => {
            const xL = 74
            const xIn = xL + S
            const top = X + OV
            p.moveTo(xL, X)
            p.lineTo(xIn, X)
            p.lineTo(xIn, X - 135)
            p.curveTo(xIn + 28, top - 14, xIn + 92, top, 285, top)
            p.curveTo(322, top, 344, top - 8, 358, top - 18)
            p.lineTo(340, top - H - 22)
            p.curveTo(322, top - H - 6, 302, top - H, 276, top - H)
            p.curveTo(206, top - H, xIn, X - 138, xIn, X - 215)
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()
        }),

        // s (terminaisons obliques, courbe fluide)
        createGlyph('s', 115, 505, (p) => {
            const top = X + OV
            const bot = -OV
            p.moveTo(254, top)
            p.curveTo(366, top, 424, X - 70, 438, X - 132)
            p.lineTo(362, X - 154)
            p.curveTo(348, top - H - 10, 306, top - H, 250, top - H)
            p.curveTo(186, top - H, 156, X - 88, 156, X - 122)
            p.curveTo(156, X - 170, 204, X - 190, 284, X - 208)
            p.curveTo(388, X - 232, 446, 218, 446, 138)
            p.curveTo(446, 44, 372, bot, 252, bot)
            p.curveTo(132, bot, 66, 62, 54, 142)
            p.lineTo(132, 164)
            p.curveTo(148, 92, 192, H - 8, 254, H - 8)
            p.curveTo(322, H - 8, 362, 84, 362, 136)
            p.curveTo(362, 184, 316, 206, 232, 226)
            p.curveTo(126, 250, 74, 302, 74, 382)
            p.curveTo(74, 472, 146, top, 254, top)
            p.close()
        }),

        // t (sommet biseauté humaniste, contour unique sans trou)
        createGlyph('t', 116, 390, (p) => {
            const xL = 136
            const xR = xL + S
            const top = C - 48
            p.moveTo(xL, top - 28)
            p.lineTo(xR, top)
            p.lineTo(xR, X)
            p.lineTo(344, X)
            p.lineTo(344, X - H)
            p.lineTo(xR, X - H)
            p.lineTo(xR, 128)
            p.curveTo(xR, 76, xR + 30, 64, 318, 64)
            p.lineTo(348, 66)
            p.lineTo(344, -10)
            p.curveTo(294, -14, 242, -14, 222, -14)
            p.curveTo(158, -14, xL, 34, xL, 124)
            p.lineTo(xL, X - H)
            p.lineTo(40, X - H)
            p.lineTo(40, X)
            p.lineTo(xL, X)
            p.close()
        }),

        // u (contour unique)
        createGlyph('u', 117, 590, (p) => {
            const xL = 74
            const r = 516
            const rIn = r - S
            const bot = -OV
            p.moveTo(xL, X)
            p.lineTo(xL + S, X)
            p.lineTo(xL + S, 195)
            p.curveTo(xL + S, 100, 185, bot + H, 278, bot + H)
            p.curveTo(xL + S + 162, bot + H, rIn, 130, rIn, 215)
            p.lineTo(rIn, X)
            p.lineTo(r, X)
            p.lineTo(r, 0)
            p.lineTo(rIn, 0)
            p.lineTo(rIn, 135)
            p.curveTo(rIn - 28, bot + 16, rIn - 92, bot, 268, bot)
            p.curveTo(138, bot, xL, 72, xL, 205)
            p.close()
        }),

        // v
        createGlyph('v', 118, 525, (p) => {
            poly(p, [
                [42, X],
                [134, X],
                [262, 122],
                [390, X],
                [482, X],
                [302, 0],
                [222, 0],
            ])
        }),

        // w (contour unique)
        createGlyph('w', 119, 770, (p) => {
            poly(p, [
                [38, X],
                [128, X],
                [224, 140],
                [340, X],
                [430, X],
                [546, 140],
                [642, X],
                [732, X],
                [586, 0],
                [502, 0],
                [385, 340],
                [268, 0],
                [184, 0],
            ])
        }),

        // x (contour unique à 12 sommets, zéro trou)
        createGlyph('x', 120, 525, (p) => {
            poly(p, [
                [52, X],
                [154, X],
                [262, Math.round(X * 0.61)],
                [370, X],
                [472, X],
                [314, Math.round(X * 0.5)],
                [484, 0],
                [380, 0],
                [262, Math.round(X * 0.39)],
                [144, 0],
                [40, 0],
                [210, Math.round(X * 0.5)],
            ])
        }),

        // y (queue légèrement courbée humaniste)
        createGlyph('y', 121, 525, (p) => {
            const mid = 262
            p.moveTo(42, X)
            p.lineTo(134, X)
            p.lineTo(mid, 122)
            p.lineTo(390, X)
            p.lineTo(482, X)
            p.lineTo(286, desc + 85)
            p.curveTo(246, desc, 200, desc - 12, 142, desc - 12)
            p.lineTo(116, desc - 12)
            p.lineTo(126, desc + 58)
            p.lineTo(148, desc + 58)
            p.curveTo(176, desc + 58, 198, desc + 75, 218, 12)
            p.close()
        }),

        // z (contour unique)
        createGlyph('z', 122, 495, (p) => {
            poly(p, [
                [54, X],
                [440, X],
                [440, X - H],
                [170, H],
                [446, H],
                [446, 0],
                [48, 0],
                [48, H],
                [318, X - H],
                [54, X - H],
            ])
        }),
    ]
}
