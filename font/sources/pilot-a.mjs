import { buildNotdef, buildSpace, createGlyph, oval, poly, rectCW } from './metrics.mjs'

/**
 * Piste A — Neo-Grotesque Tension (Minuscules a–z)
 * Caractère : géométrie contrôlée, courbes tendues (tension 0.64),
 * hauteur d'x haute (530), terminaisons horizontales nettes,
 * contours strictement non-chevauchants (aucun trou aux intersections).
 */
export const PIST_A_CONFIG = {
    familyName: 'Monority Pilot A',
    styleName: 'Regular',
    unitsPerEm: 1000,
    ascender: 780,
    descender: -220,
    capHeight: 720,
    xHeight: 530,
    stem: 88,
    hBar: 78,
    overshoot: 16,
    tension: 0.64,
}

export function getPilotAGlyphs() {
    const { ascender: A, descender: D, capHeight: C, xHeight: X, stem: S, hBar: H, overshoot: OV, tension: T } =
        PIST_A_CONFIG

    const asc = C + 30 // 750
    const desc = D + 15 // -205

    return [
        buildNotdef(C),
        buildSpace(250),

        // a (double étage, contour unifié sans chevauchement)
        createGlyph('a', 97, 550, (p) => {
            const r = 478
            const top = X + OV
            const bTop = Math.round(X * 0.56)
            p.moveTo(86, X - 115)
            p.curveTo(120, top - 10, 195, top, 290, top)
            p.curveTo(420, top, r, X - 65, r, X - 185)
            p.lineTo(r, 0)
            p.lineTo(r - S, 0)
            p.lineTo(r - S, 42)
            p.curveTo(r - S - 35, -OV, 285, -OV, 210, -OV)
            p.curveTo(105, -OV, 64, 55, 64, Math.round(bTop * 0.5))
            p.curveTo(64, bTop, 130, bTop + 20, 235, bTop + 20)
            p.lineTo(r - S, bTop + 20)
            p.lineTo(r - S, X - 175)
            p.curveTo(r - S, X - 95, 385, top - H, 285, top - H)
            p.curveTo(205, top - H, 165, X - 125, 160, X - 155)
            p.lineTo(86, X - 155)
            p.close()

            // Contreforme inférieure (CCW)
            p.moveTo(r - S, bTop - H + 14)
            p.lineTo(240, bTop - H + 14)
            p.curveTo(175, bTop - H + 14, 148, Math.round(bTop * 0.5) + 30, 148, Math.round(bTop * 0.5))
            p.curveTo(148, 55, 185, H - 14, 248, H - 14)
            p.curveTo(335, H - 14, r - S, 55, r - S, 110)
            p.close()
        }),

        // b (fût + panse unifiés, zéro chevauchement)
        createGlyph('b', 98, 590, (p) => {
            const xL = 72
            const xIn = xL + S
            const r = 524
            const top = X + OV
            const bot = -OV
            p.moveTo(xL, asc)
            p.lineTo(xIn, asc)
            p.lineTo(xIn, X - 48)
            p.curveTo(xIn + 35, top - 10, 225, top, 310, top)
            p.curveTo(445, top, r, X - 95, r, X / 2)
            p.curveTo(r, 95, 445, bot, 310, bot)
            p.curveTo(225, bot, xIn + 35, 10, xIn, 48)
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()

            // Contreforme (CCW)
            p.moveTo(305, top - H)
            p.curveTo(215, top - H, xIn, X - 95, xIn, X / 2)
            p.curveTo(xIn, 95, 215, bot + H, 305, bot + H)
            p.curveTo(395, bot + H, r - S, 95, r - S, X / 2)
            p.curveTo(r - S, X - 95, 395, top - H, 305, top - H)
            p.close()
        }),

        // c
        createGlyph('c', 99, 520, (p) => {
            const cx = 285
            const top = X + OV
            const bot = -OV
            p.moveTo(cx, top)
            p.curveTo(408, top, 468, X - 68, 476, X - 155)
            p.lineTo(392, X - 155)
            p.curveTo(382, X - 95, 344, top - H, cx, top - H)
            p.curveTo(195, top - H, 148, X - 105, 148, X / 2)
            p.curveTo(148, 105, 195, bot + H, cx, bot + H)
            p.curveTo(346, bot + H, 384, 95, 394, 155)
            p.lineTo(478, 155)
            p.curveTo(470, 68, 408, bot, cx, bot)
            p.curveTo(140, bot, 58, 105, 58, X / 2)
            p.curveTo(58, X - 105, 140, top, cx, top)
            p.close()
        }),

        // d (panse + fût unifiés)
        createGlyph('d', 100, 590, (p) => {
            const r = 518
            const xIn = r - S
            const l = 66
            const top = X + OV
            const bot = -OV
            p.moveTo(xIn, asc)
            p.lineTo(r, asc)
            p.lineTo(r, 0)
            p.lineTo(xIn, 0)
            p.lineTo(xIn, 48)
            p.curveTo(xIn - 35, 10, 365, bot, 280, bot)
            p.curveTo(145, bot, l, 95, l, X / 2)
            p.curveTo(l, X - 95, 145, top, 280, top)
            p.curveTo(365, top, xIn - 35, top - 10, xIn, X - 48)
            p.close()

            // Contreforme (CCW)
            p.moveTo(285, top - H)
            p.curveTo(195, top - H, l + S, X - 95, l + S, X / 2)
            p.curveTo(l + S, 95, 195, bot + H, 285, bot + H)
            p.curveTo(375, bot + H, xIn, 95, xIn, X / 2)
            p.curveTo(xIn, X - 95, 375, top - H, 285, top - H)
            p.close()
        }),

        // e
        createGlyph('e', 101, 560, (p) => {
            const cx = 285
            const top = X + OV
            const bot = -OV
            const barY = Math.round(X * 0.48)
            p.moveTo(cx, top)
            p.curveTo(430, top, 505, X - 110, 505, barY - 24)
            p.lineTo(145, barY - 24)
            p.curveTo(150, 95, 205, H - 12, 295, H - 12)
            p.curveTo(370, H - 12, 415, 78, 435, 128)
            p.lineTo(504, 96)
            p.curveTo(475, 22, 400, bot, 290, bot)
            p.curveTo(140, bot, 58, 105, 58, X / 2)
            p.curveTo(58, X - 95, 140, top, cx, top)
            p.close()

            p.moveTo(cx, top - H)
            p.curveTo(195, top - H, 152, X - 115, 146, barY + H - 24)
            p.lineTo(422, barY + H - 24)
            p.curveTo(415, X - 115, 370, top - H, cx, top - H)
            p.close()
        }),

        // f (contour unique sans trou à l'intersection)
        createGlyph('f', 102, 340, (p) => {
            const xL = 108
            const xR = xL + S
            const top = asc + 10
            p.moveTo(275, top)
            p.lineTo(328, top)
            p.lineTo(328, top - 74)
            p.lineTo(286, top - 74)
            p.curveTo(xR + 12, top - 74, xR, top - 92, xR, top - 140)
            p.lineTo(xR, X)
            p.lineTo(318, X)
            p.lineTo(318, X - H)
            p.lineTo(xR, X - H)
            p.lineTo(xR, 0)
            p.lineTo(xL, 0)
            p.lineTo(xL, X - H)
            p.lineTo(36, X - H)
            p.lineTo(36, X)
            p.lineTo(xL, X)
            p.lineTo(xL, top - 135)
            p.curveTo(xL, top - 30, 170, top, 275, top)
            p.close()
        }),

        // g (simple étage tendu)
        createGlyph('g', 103, 590, (p) => {
            const r = 518
            const xIn = r - S
            const l = 66
            const top = X + OV
            const bot = -OV
            p.moveTo(280, top)
            p.curveTo(365, top, xIn - 35, top - 10, xIn, X - 48)
            p.lineTo(xIn, X)
            p.lineTo(r, X)
            p.lineTo(r, desc + 115)
            p.curveTo(r, desc, 418, desc - 12, 290, desc - 12)
            p.curveTo(175, desc - 12, 108, desc + 42, 92, desc + 112)
            p.lineTo(178, desc + 112)
            p.curveTo(192, desc + 68, 232, desc + H - 14, 290, desc + H - 14)
            p.curveTo(382, desc + H - 14, xIn, desc + 55, xIn, desc + 120)
            p.lineTo(xIn, 48)
            p.curveTo(xIn - 35, 10, 365, bot, 280, bot)
            p.curveTo(145, bot, l, 95, l, X / 2)
            p.curveTo(l, X - 95, 145, top, 280, top)
            p.close()

            // Contreforme (CCW)
            p.moveTo(285, top - H)
            p.curveTo(195, top - H, l + S, X - 95, l + S, X / 2)
            p.curveTo(l + S, 95, 195, bot + H, 285, bot + H)
            p.curveTo(375, bot + H, xIn, 95, xIn, X / 2)
            p.curveTo(xIn, X - 95, 375, top - H, 285, top - H)
            p.close()
        }),

        // h (contour unique)
        createGlyph('h', 104, 580, (p) => {
            const xL = 72
            const xIn = xL + S
            const r = 508
            const top = X + OV
            p.moveTo(xL, asc)
            p.lineTo(xIn, asc)
            p.lineTo(xIn, X - 120)
            p.curveTo(xIn + 25, top - 10, xIn + 90, top, 315, top)
            p.curveTo(445, top, r, X - 65, r, X - 195)
            p.lineTo(r, 0)
            p.lineTo(r - S, 0)
            p.lineTo(r - S, X - 185)
            p.curveTo(r - S, X - 95, 400, top - H, 305, top - H)
            p.curveTo(xIn + 80, top - H, xIn, X - 120, xIn, X - 200)
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()
        }),

        // i
        createGlyph('i', 105, 250, (p) => {
            rectCW(p, 81, 0, 81 + S, X)
            rectCW(p, 81, X + 85, 81 + S, X + 85 + S)
        }),

        // j
        createGlyph('j', 106, 260, (p) => {
            const xL = 94
            const xR = xL + S
            p.moveTo(xL, X)
            p.lineTo(xR, X)
            p.lineTo(xR, desc + 90)
            p.curveTo(xR, desc, 130, desc - 12, 58, desc - 12)
            p.lineTo(18, desc - 12)
            p.lineTo(18, desc + 64)
            p.lineTo(54, desc + 64)
            p.curveTo(84, desc + 64, xL, desc + 78, xL, desc + 115)
            p.close()
            rectCW(p, xL, X + 85, xR, X + 85 + S)
        }),

        // k (contour unique, aucune intersection chevauchante)
        createGlyph('k', 107, 520, (p) => {
            const xL = 72
            const xIn = xL + S
            const midY = Math.round(X * 0.45)
            poly(p, [
                [xL, asc],
                [xIn, asc],
                [xIn, midY + 48],
                [382, X],
                [486, X],
                [295, midY + 18],
                [496, 0],
                [390, 0],
                [230, midY - 22],
                [xIn, midY - 68],
                [xIn, 0],
                [xL, 0],
            ])
        }),

        // l
        createGlyph('l', 108, 250, (p) => {
            rectCW(p, 81, 0, 81 + S, asc)
        }),

        // m (contour unique)
        createGlyph('m', 109, 860, (p) => {
            const xL = 68
            const xIn = xL + S
            const midL = 400
            const midR = midL + S
            const r = 792
            const top = X + OV
            p.moveTo(xL, X)
            p.lineTo(xIn, X)
            p.lineTo(xIn, X - 110)
            p.curveTo(xIn + 20, top - 10, xIn + 70, top, 285, top)
            p.curveTo(372, top, 412, X - 42, 434, X - 98)
            p.curveTo(458, top - 14, 512, top, 598, top)
            p.curveTo(725, top, r, X - 65, r, X - 195)
            p.lineTo(r, 0)
            p.lineTo(r - S, 0)
            p.lineTo(r - S, X - 185)
            p.curveTo(r - S, X - 95, 678, top - H, 588, top - H)
            p.curveTo(518, top - H, midR, X - 110, midR, X - 185)
            p.lineTo(midR, 0)
            p.lineTo(midL, 0)
            p.lineTo(midL, X - 185)
            p.curveTo(midL, X - 95, 344, top - H, 272, top - H)
            p.curveTo(205, top - H, xIn, X - 110, xIn, X - 185)
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()
        }),

        // n (contour unique)
        createGlyph('n', 110, 580, (p) => {
            const xL = 72
            const xIn = xL + S
            const r = 508
            const top = X + OV
            p.moveTo(xL, X)
            p.lineTo(xIn, X)
            p.lineTo(xIn, X - 120)
            p.curveTo(xIn + 25, top - 10, xIn + 90, top, 315, top)
            p.curveTo(445, top, r, X - 65, r, X - 195)
            p.lineTo(r, 0)
            p.lineTo(r - S, 0)
            p.lineTo(r - S, X - 185)
            p.curveTo(r - S, X - 95, 400, top - H, 305, top - H)
            p.curveTo(xIn + 80, top - H, xIn, X - 120, xIn, X - 200)
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()
        }),

        // o
        createGlyph('o', 111, 580, (p) => {
            oval(p, 290, X / 2, 232, X / 2 + OV, { tension: T })
            oval(p, 290, X / 2, 232 - S, X / 2 + OV - H, { tension: T * 0.94, ccw: true })
        }),

        // p (fût + panse unifiés)
        createGlyph('p', 112, 590, (p) => {
            const xL = 72
            const xIn = xL + S
            const r = 524
            const top = X + OV
            const bot = -OV
            p.moveTo(xL, X)
            p.lineTo(xIn, X)
            p.lineTo(xIn, X - 48)
            p.curveTo(xIn + 35, top - 10, 225, top, 310, top)
            p.curveTo(445, top, r, X - 95, r, X / 2)
            p.curveTo(r, 95, 445, bot, 310, bot)
            p.curveTo(225, bot, xIn + 35, 10, xIn, 48)
            p.lineTo(xIn, desc)
            p.lineTo(xL, desc)
            p.close()

            p.moveTo(305, top - H)
            p.curveTo(215, top - H, xIn, X - 95, xIn, X / 2)
            p.curveTo(xIn, 95, 215, bot + H, 305, bot + H)
            p.curveTo(395, bot + H, r - S, 95, r - S, X / 2)
            p.curveTo(r - S, X - 95, 395, top - H, 305, top - H)
            p.close()
        }),

        // q (panse + fût unifiés)
        createGlyph('q', 113, 590, (p) => {
            const r = 518
            const xIn = r - S
            const l = 66
            const top = X + OV
            const bot = -OV
            p.moveTo(280, top)
            p.curveTo(365, top, xIn - 35, top - 10, xIn, X - 48)
            p.lineTo(xIn, X)
            p.lineTo(r, X)
            p.lineTo(r, desc)
            p.lineTo(xIn, desc)
            p.lineTo(xIn, 48)
            p.curveTo(xIn - 35, 10, 365, bot, 280, bot)
            p.curveTo(145, bot, l, 95, l, X / 2)
            p.curveTo(l, X - 95, 145, top, 280, top)
            p.close()

            p.moveTo(285, top - H)
            p.curveTo(195, top - H, l + S, X - 95, l + S, X / 2)
            p.curveTo(l + S, 95, 195, bot + H, 285, bot + H)
            p.curveTo(375, bot + H, xIn, 95, xIn, X / 2)
            p.curveTo(xIn, X - 95, 375, top - H, 285, top - H)
            p.close()
        }),

        // r (contour unique)
        createGlyph('r', 114, 370, (p) => {
            const xL = 72
            const xIn = xL + S
            const top = X + OV
            p.moveTo(xL, X)
            p.lineTo(xIn, X)
            p.lineTo(xIn, X - 120)
            p.curveTo(xIn + 25, top - 12, xIn + 85, top, 275, top)
            p.curveTo(312, top, 336, top - 6, 348, top - 14)
            p.lineTo(348, top - H - 14)
            p.curveTo(328, top - H - 4, 305, top - H, 275, top - H)
            p.curveTo(205, top - H, xIn, X - 130, xIn, X - 205)
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()
        }),

        // s
        createGlyph('s', 115, 500, (p) => {
            const top = X + OV
            const bot = -OV
            p.moveTo(252, top)
            p.curveTo(368, top, 430, X - 68, 438, X - 135)
            p.lineTo(356, X - 145)
            p.curveTo(348, top - H - 10, 305, top - H, 250, top - H)
            p.curveTo(188, top - H, 158, X - 90, 158, X - 125)
            p.curveTo(158, X - 175, 205, X - 195, 285, X - 214)
            p.curveTo(390, X - 238, 448, 225, 448, 142)
            p.curveTo(448, 45, 372, bot, 252, bot)
            p.curveTo(130, bot, 62, 62, 54, 145)
            p.lineTo(138, 155)
            p.curveTo(148, 86, 192, H - 10, 254, H - 10)
            p.curveTo(322, H - 10, 362, 85, 362, 138)
            p.curveTo(362, 188, 318, 212, 232, 232)
            p.curveTo(125, 256, 74, 308, 74, 388)
            p.curveTo(74, 478, 146, top, 252, top)
            p.close()
        }),

        // t (contour unique, aucun trou à l'intersection)
        createGlyph('t', 116, 380, (p) => {
            const xL = 132
            const xR = xL + S
            const top = C - 55
            p.moveTo(xL, top)
            p.lineTo(xR, top)
            p.lineTo(xR, X)
            p.lineTo(335, X)
            p.lineTo(335, X - H)
            p.lineTo(xR, X - H)
            p.lineTo(xR, 130)
            p.curveTo(xR, 78, xR + 32, 68, 315, 68)
            p.lineTo(340, 68)
            p.lineTo(340, -10)
            p.curveTo(290, -14, 240, -14, 220, -14)
            p.curveTo(155, -14, xL, 35, xL, 125)
            p.lineTo(xL, X - H)
            p.lineTo(40, X - H)
            p.lineTo(40, X)
            p.lineTo(xL, X)
            p.close()
        }),

        // u (contour unique)
        createGlyph('u', 117, 580, (p) => {
            const xL = 72
            const r = 508
            const rIn = r - S
            const bot = -OV
            p.moveTo(xL, X)
            p.lineTo(xL + S, X)
            p.lineTo(xL + S, 185)
            p.curveTo(xL + S, 95, 180, bot + H, 275, bot + H)
            p.curveTo(xL + S + 160, bot + H, rIn, 120, rIn, 200)
            p.lineTo(rIn, X)
            p.lineTo(r, X)
            p.lineTo(r, 0)
            p.lineTo(rIn, 0)
            p.lineTo(rIn, 120)
            p.curveTo(rIn - 25, bot + 10, rIn - 90, bot, 265, bot)
            p.curveTo(135, bot, xL, 65, xL, 195)
            p.close()
        }),

        // v
        createGlyph('v', 118, 520, (p) => {
            poly(p, [
                [38, X],
                [132, X],
                [260, 125],
                [388, X],
                [482, X],
                [302, 0],
                [218, 0],
            ])
        }),

        // w (contour unique sans chevauchement)
        createGlyph('w', 119, 760, (p) => {
            poly(p, [
                [36, X],
                [128, X],
                [222, 145],
                [336, X],
                [424, X],
                [538, 145],
                [632, X],
                [724, X],
                [580, 0],
                [494, 0],
                [380, 345],
                [266, 0],
                [180, 0],
            ])
        }),

        // x (contour unique à 12 sommets, zéro trou au croisement)
        createGlyph('x', 120, 520, (p) => {
            poly(p, [
                [48, X],
                [152, X],
                [260, Math.round(X * 0.62)],
                [368, X],
                [472, X],
                [314, Math.round(X * 0.5)],
                [482, 0],
                [376, 0],
                [260, Math.round(X * 0.38)],
                [144, 0],
                [38, 0],
                [206, Math.round(X * 0.5)],
            ])
        }),

        // y (contour unique)
        createGlyph('y', 121, 520, (p) => {
            poly(p, [
                [38, X],
                [132, X],
                [262, 130],
                [388, X],
                [482, X],
                [252, desc],
                [154, desc],
                [218, 15],
            ])
        }),

        // z (contour unique)
        createGlyph('z', 122, 490, (p) => {
            poly(p, [
                [52, X],
                [438, X],
                [438, X - H],
                [172, H],
                [444, H],
                [444, 0],
                [48, 0],
                [48, H],
                [314, X - H],
                [52, X - H],
            ])
        }),
    ]
}
