import { buildNotdef, buildSpace, createGlyph, oval, poly, rectCW } from './metrics.mjs'

/**
 * Générateur paramétrique et archétypal de pistes minuscules (a–z).
 * Courbes de Bézier à tangentes G1 proportionnelles (rx*T, ry*T) pour un tracé lisse
 * sur toutes les chasses (0.64 à 1.36) et un rendu net à toutes les tailles.
 */
export function buildLowercasePilotGlyphs(cfg) {
    const {
        ascender: A = 780,
        descender: D = -220,
        capHeight: C = 720,
        xHeight: X,
        stem: S,
        hBar: H,
        overshoot: OV = 16,
        tension: T = 0.62,
        widthScale: W = 1.0,
        aStyle = 'double',
        inkTrap = 0,
        chamfer = 0,
        dotStyle = 'square',
        terminal = 'flat',
        stencil = 0,
        slab = 0,
        waistRatio = 0.48,
        octagonal = false,
    } = cfg

    const asc = Math.max(C + 30, A - 25)
    const desc = D + 15
    const sx = (v) => Math.round(v * W)
    const sb = Math.max(46, Math.round(68 * W))
    const slabH = Math.max(36, Math.round(H * 0.78))
    const ch = octagonal ? Math.max(chamfer, 52) : chamfer

    const glyphs = [buildNotdef(C), buildSpace(sx(255))]

    // Helper : fût vertical avec ou sans empattement slab intégré (CW)
    const drawStemWithSlab = (p, xL, yBot, yTop, { topLeft = false, botLeft = false, botRight = false } = {}) => {
        const xR = xL + S
        const sl = Math.round(slab * 0.72)
        p.moveTo(topLeft ? xL - sl : xL, yTop)
        p.lineTo(xR, yTop)
        p.lineTo(xR, botRight ? yBot + slabH : yBot)
        if (botRight) {
            p.lineTo(xR + sl, yBot + slabH)
            p.lineTo(xR + sl, yBot)
        }
        p.lineTo(botLeft ? xL - sl : xL, yBot)
        if (botLeft) {
            p.lineTo(xL - sl, yBot + slabH)
            p.lineTo(xL, yBot + slabH)
        }
        if (topLeft) {
            p.lineTo(xL, yTop - slabH)
            p.lineTo(xL - sl, yTop - slabH)
        }
        p.close()
    }

    // Helper : octogone optique
    const drawOctagon = (p, cx, cy, rx, ry, cut, ccw = false) => {
        const cxCut = Math.min(rx * 0.65, cut)
        const cyCut = Math.min(ry * 0.65, cut)
        const pts = [
            [cx - rx + cxCut, cy + ry],
            [cx + rx - cxCut, cy + ry],
            [cx + rx, cy + ry - cyCut],
            [cx + rx, cy - ry + cyCut],
            [cx + rx - cxCut, cy - ry],
            [cx - rx + cxCut, cy - ry],
            [cx - rx, cy - ry + cyCut],
            [cx - rx, cy + ry - cyCut],
        ]
        poly(p, ccw ? pts.slice().reverse() : pts)
    }

    // Helper : arche lisse proportionnelle (n, h)
    const drawArch = (p, xL, r, yStartTop, yBottomLeft, hasAscender = false) => {
        const xIn = xL + S
        const top = X + OV
        const sl = slab > 0 ? Math.round(slab * 0.68) : 0

        if (stencil > 0) {
            rectCW(p, xL, yBottomLeft, xIn, hasAscender ? asc : yStartTop)
            const aL = xIn + stencil
            const rx = Math.max(40, r - aL)
            const ry = Math.round(X * 0.36)
            const yTurn = X - ry
            p.moveTo(aL, top)
            p.lineTo(Math.max(aL + 20, r - rx * 0.6), top)
            p.curveTo(r - rx * (1 - T) * 0.5, top, r, yTurn + ry * T, r, yTurn)
            p.lineTo(r, 0)
            p.lineTo(r - S, 0)
            p.lineTo(r - S, yTurn)
            p.curveTo(r - S, yTurn + (ry - H) * T, r - S - (rx - S) * (1 - T) * 0.5, top - H, aL, top - H)
            p.close()
            return
        }

        const archW = r - xIn
        const archPeak = Math.round(xIn + archW * 0.52)
        const yTurn = Math.round(X * 0.62)
        const joinY = Math.round(X * 0.72) - inkTrap
        const innerJoinY = Math.round(X * 0.62) - inkTrap

        p.moveTo(sl ? xL - sl : xL, hasAscender ? asc : yStartTop)
        p.lineTo(xIn, hasAscender ? asc : yStartTop)
        p.lineTo(xIn, joinY)

        if (ch > 0) {
            p.lineTo(xIn + ch, top)
            p.lineTo(r - ch, top)
            p.lineTo(r, X - ch)
            p.lineTo(r, sl ? slabH : 0)
            if (sl) {
                p.lineTo(r + sl, slabH)
                p.lineTo(r + sl, 0)
            }
            p.lineTo(r - S, 0)
            p.lineTo(r - S, X - ch - 18)
            p.lineTo(r - S - Math.round(ch * 0.6), top - H)
            p.lineTo(xIn + Math.round(ch * 0.7), top - H)
            p.lineTo(xIn, X - ch - 28)
        } else {
            const kL = (archPeak - xIn) * T
            const kR = (r - archPeak) * T
            const kY = (top - yTurn) * T
            p.curveTo(xIn, joinY + (top - joinY) * T, archPeak - kL, top, archPeak, top)
            p.curveTo(archPeak + kR, top, r, yTurn + kY, r, yTurn)
            p.lineTo(r, sl ? slabH : 0)
            if (sl) {
                p.lineTo(r + sl, slabH)
                p.lineTo(r + sl, 0)
            }
            p.lineTo(r - S, 0)
            p.lineTo(r - S, yTurn)
            const inPeak = archPeak - Math.round(S * 0.12)
            const inTop = top - H
            const inKY = (inTop - yTurn) * T
            p.curveTo(r - S, yTurn + inKY, inPeak + (r - S - inPeak) * T, inTop, inPeak, inTop)
            p.curveTo(inPeak - (inPeak - xIn) * T, inTop, xIn, innerJoinY + (inTop - innerJoinY) * T, xIn, innerJoinY)
        }

        p.lineTo(xIn, yBottomLeft)
        p.lineTo(sl ? xL - sl : xL, yBottomLeft)
        if (sl) {
            p.lineTo(xL - sl, yBottomLeft + slabH)
            p.lineTo(xL, yBottomLeft + slabH)
            p.lineTo(xL, (hasAscender ? asc : yStartTop) - slabH)
            p.lineTo(xL - sl, (hasAscender ? asc : yStartTop) - slabH)
        }
        p.close()
    }

    // Helper : panse symétrique G1 (rx*T, ry*T) pour b, d, p, q, g, a
    const drawBowlCounter = (p, l, r, bot, top, ccw = true) => {
        const cx = (l + r) / 2
        const cy = (bot + top) / 2
        oval(p, cx, cy, (r - l) / 2, (top - bot) / 2, { tension: T * 0.96, ccw })
    }

    // a
    if (aStyle === 'single') {
        const adv = Math.max(sb * 2 + S + 150, sx(575))
        const r = adv - sb
        const xIn = r - S
        const l = sb
        const top = X + OV
        const bot = -OV
        const cy = X / 2
        const ry = cy + OV
        const ky = ry * T
        const cx = Math.round((l + xIn) / 2)
        const rx = cx - l
        const kx = rx * T
        glyphs.push(
            createGlyph('a', 97, adv, (p) => {
                if (stencil > 0) {
                    const bR = xIn - stencil
                    const bCx = (l + bR) / 2
                    oval(p, bCx, cy, (bR - l) / 2, ry, { tension: T })
                    oval(p, bCx, cy, Math.max(20, (bR - l) / 2 - S), Math.max(20, ry - H), {
                        tension: T * 0.94,
                        ccw: true,
                    })
                    rectCW(p, xIn, 0, r, X)
                    return
                }
                if (octagonal) {
                    const cCut = Math.round(ch * 0.9)
                    poly(p, [
                        [l + cCut, top],
                        [xIn - cCut, top],
                        [xIn, top - cCut],
                        [xIn, X],
                        [r, X],
                        [r, 0],
                        [xIn, 0],
                        [xIn, cCut],
                        [xIn - cCut, bot],
                        [l + cCut, bot],
                        [l, bot + cCut],
                        [l, top - cCut],
                    ])
                    drawOctagon(p, (l + S + xIn) / 2, cy, (xIn - l - S) / 2, ry - H, cCut * 0.7, true)
                    return
                }
                p.moveTo(cx, top)
                p.curveTo(cx + kx * 0.85, top, xIn - 12, cy + ky * 0.85, xIn, X - 52)
                p.lineTo(xIn, X)
                p.lineTo(r, X)
                p.lineTo(r, 0)
                p.lineTo(xIn, 0)
                p.lineTo(xIn, 52)
                p.curveTo(xIn - 12, cy - ky * 0.85, cx + kx * 0.85, bot, cx, bot)
                p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
                p.curveTo(l, cy + ky, cx - kx, top, cx, top)
                p.close()

                drawBowlCounter(p, l + S, xIn, bot + H, top - H, true)
            })
        )
    } else {
        const adv = Math.max(sb * 2 + S + 150, sx(550))
        const r = adv - sb
        const xIn = r - S
        const l = sb - 6
        const top = X + OV
        const bTop = Math.round(X * (waistRatio + 0.08))
        const midX = Math.round((l + r) * 0.52)
        const archTurn = Math.round(X * 0.65)
        const bMidY = bTop / 2
        const bRx = (xIn - l) / 2
        const bCx = (l + xIn) / 2
        const bJoinTop = Math.min(xIn - 8, bCx + 16)
        glyphs.push(
            createGlyph('a', 97, adv, (p) => {
                p.moveTo(l + 18, X - 118)
                p.curveTo(l + sx(44), top - 12, midX - (midX - l) * T * 0.6, top, midX, top)
                p.curveTo(midX + (r - midX) * T, top, r, archTurn + (top - archTurn) * T, r, archTurn)
                p.lineTo(r, 0)
                p.lineTo(xIn, 0)
                p.lineTo(xIn, 42 + inkTrap)
                p.curveTo(xIn - bRx * 0.35, -OV, bCx + bRx * T * 0.5, -OV, bCx, -OV)
                p.curveTo(bCx - bRx * T, -OV, l, bMidY - bMidY * T, l, bMidY)
                p.curveTo(l, bMidY + bMidY * T, bCx - bRx * T * 0.8, bTop + 18, bJoinTop, bTop + 18)
                p.lineTo(xIn, bTop + 18)
                p.lineTo(xIn, archTurn)
                p.curveTo(xIn, archTurn + (top - H - archTurn) * T, midX + (xIn - midX) * T, top - H, midX - 4, top - H)
                p.curveTo(midX - (midX - l) * T * 0.6, top - H, l + S, X - 125, l + S, X - 155)
                p.lineTo(l + 18, X - 155)
                p.close()

                drawBowlCounter(p, l + S, xIn, H - 14, bTop - H + 14, true)
            })
        )
    }

    // b, d, p, q helper (courbes G1 exactes)
    const makeBowlStem = (name, unicode, { isRightStem, hasAsc, hasDesc }) => {
        const adv = Math.max(sb * 2 + S + 150, sx(590))
        const top = X + OV
        const bot = -OV
        const cy = X / 2
        const ry = cy + OV
        const ky = ry * T
        const yStemTop = hasAsc ? asc : X
        const yStemBot = hasDesc ? desc : 0

        glyphs.push(
            createGlyph(name, unicode, adv, (p) => {
                const xL = isRightStem ? adv - sb - S : sb
                const xR = xL + S
                const bowlL = isRightStem ? sb : xR
                const bowlR = isRightStem ? xL : adv - sb

                if (stencil > 0) {
                    rectCW(p, xL, yStemBot, xR, yStemTop)
                    if (isRightStem) {
                        const bR = bowlR - stencil
                        const bCx = (bowlL + bR) / 2
                        oval(p, bCx, cy, (bR - bowlL) / 2, ry, { tension: T })
                        drawBowlCounter(p, bowlL + S, bR - S, bot + H, top - H, true)
                    } else {
                        const bL = bowlL + stencil
                        const bCx = (bL + bowlR) / 2
                        oval(p, bCx, cy, (bowlR - bL) / 2, ry, { tension: T })
                        drawBowlCounter(p, bL + S, bowlR - S, bot + H, top - H, true)
                    }
                    return
                }

                if (octagonal) {
                    const cCut = Math.round(ch * 0.9)
                    if (!isRightStem) {
                        poly(p, [
                            [xL, yStemTop],
                            [xR, yStemTop],
                            [xR, top - cCut],
                            [xR + cCut, top],
                            [bowlR - cCut, top],
                            [bowlR, top - cCut],
                            [bowlR, bot + cCut],
                            [bowlR - cCut, bot],
                            [xR + cCut, bot],
                            [xR, bot + cCut],
                            [xR, yStemBot],
                            [xL, yStemBot],
                        ])
                        drawOctagon(p, (xR + bowlR - S) / 2, cy, (bowlR - S - xR) / 2, ry - H, cCut * 0.7, true)
                    } else {
                        poly(p, [
                            [xL, yStemTop],
                            [xR, yStemTop],
                            [xR, yStemBot],
                            [xL, yStemBot],
                            [xL, bot + cCut],
                            [xL - cCut, bot],
                            [bowlL + cCut, bot],
                            [bowlL, bot + cCut],
                            [bowlL, top - cCut],
                            [bowlL + cCut, top],
                            [xL - cCut, top],
                            [xL, top - cCut],
                        ])
                        drawOctagon(p, (bowlL + S + xL) / 2, cy, (xL - bowlL - S) / 2, ry - H, cCut * 0.7, true)
                    }
                    return
                }

                const yJoinTop = Math.round(X * 0.82) - inkTrap
                const yJoinBot = Math.round(X * 0.18) + inkTrap
                if (!isRightStem) {
                    const cx = (xR + bowlR) / 2
                    const kx = (bowlR - cx) * T
                    p.moveTo(xL, yStemTop)
                    p.lineTo(xR, yStemTop)
                    p.lineTo(xR, yJoinTop)
                    p.curveTo(xR + 10, yJoinTop + (top - yJoinTop) * T, cx - kx * 0.85, top, cx, top)
                    p.curveTo(cx + kx, top, bowlR, cy + ky, bowlR, cy)
                    p.curveTo(bowlR, cy - ky, cx + kx, bot, cx, bot)
                    p.curveTo(cx - kx * 0.85, bot, xR + 10, yJoinBot - (yJoinBot - bot) * T, xR, yJoinBot)
                    p.lineTo(xR, yStemBot)
                    p.lineTo(xL, yStemBot)
                    p.close()

                    drawBowlCounter(p, xR, bowlR - S, bot + H, top - H, true)
                } else {
                    const cx = (bowlL + xL) / 2
                    const kx = (cx - bowlL) * T
                    p.moveTo(xL, yStemTop)
                    p.lineTo(xR, yStemTop)
                    p.lineTo(xR, yStemBot)
                    p.lineTo(xL, yStemBot)
                    p.lineTo(xL, yJoinBot)
                    p.curveTo(xL - 10, yJoinBot - (yJoinBot - bot) * T, cx + kx * 0.85, bot, cx, bot)
                    p.curveTo(cx - kx, bot, bowlL, cy - ky, bowlL, cy)
                    p.curveTo(bowlL, cy + ky, cx - kx, top, cx, top)
                    p.curveTo(cx + kx * 0.85, top, xL - 10, yJoinTop + (top - yJoinTop) * T, xL, yJoinTop)
                    p.close()

                    drawBowlCounter(p, bowlL + S, xL, bot + H, top - H, true)
                }
            })
        )
    }

    makeBowlStem('b', 98, { isRightStem: false, hasAsc: true, hasDesc: false })

    // c (quadrants G1)
    {
        const adv = Math.max(sb * 2 + S + 130, sx(515))
        const l = sb - 6
        const r = adv - sb + 6
        const cx = Math.round((l + r) / 2) + 8
        const top = X + OV
        const bot = -OV
        const cy = X / 2
        const ry = cy + OV
        const kx = (cx - l) * T
        const ky = ry * T
        const cutShift = terminal === 'angled' ? 20 : 0
        glyphs.push(
            createGlyph('c', 99, adv, (p) => {
                if (octagonal) {
                    const cCut = ch
                    poly(p, [
                        [l + cCut, top],
                        [r - cCut, top],
                        [r, top - cCut],
                        [r, X - 165],
                        [r - S, X - 165],
                        [r - S, top - H - 24],
                        [r - S - 32, top - H],
                        [l + S + 32, top - H],
                        [l + S, top - H - 24],
                        [l + S, bot + H + 24],
                        [l + S + 32, bot + H],
                        [r - S - 32, bot + H],
                        [r - S, bot + H + 24],
                        [r - S, 165],
                        [r, 165],
                        [r, bot + cCut],
                        [r - cCut, bot],
                        [l + cCut, bot],
                        [l, bot + cCut],
                        [l, top - cCut],
                    ])
                    return
                }
                const inL = l + S
                const inR = r - S
                const inKx = (cx - inL) * T
                const inKy = (ry - H) * T
                p.moveTo(cx, top)
                p.curveTo(cx + (r - cx) * T * 0.9, top, r, cy + ky * 0.85, r, X - 150)
                p.lineTo(inR, X - 150 - cutShift)
                p.curveTo(inR - 6, cy + inKy * 0.8, cx + (inR - cx) * T * 0.85, top - H, cx, top - H)
                p.curveTo(cx - inKx, top - H, inL, cy + inKy, inL, cy)
                p.curveTo(inL, cy - inKy, cx - inKx, bot + H, cx, bot + H)
                p.curveTo(cx + (inR - cx) * T * 0.85, bot + H, inR - 6, cy - inKy * 0.8, inR, 150 + cutShift)
                p.lineTo(r, 150)
                p.curveTo(r, cy - ky * 0.85, cx + (r - cx) * T * 0.9, bot, cx, bot)
                p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
                p.curveTo(l, cy + ky, cx - kx, top, cx, top)
                p.close()
            })
        )
    }

    makeBowlStem('d', 100, { isRightStem: true, hasAsc: true, hasDesc: false })

    // e (quadrants G1)
    {
        const adv = Math.max(sb * 2 + S + 145, sx(560))
        const l = sb - 6
        const r = adv - sb + 6
        const cx = (l + r) / 2
        const top = X + OV
        const bot = -OV
        const cy = X / 2
        const ry = cy + OV
        const kx = (cx - l) * T
        const ky = ry * T
        const barY = Math.round(X * waistRatio)
        glyphs.push(
            createGlyph('e', 101, adv, (p) => {
                if (octagonal) {
                    const cCut = ch
                    poly(p, [
                        [l + cCut, top],
                        [r - cCut, top],
                        [r, top - cCut],
                        [r, barY - 22],
                        [l + S, barY - 22],
                        [l + S, bot + H + 22],
                        [l + S + 32, bot + H],
                        [r - S - 28, bot + H],
                        [r - S, bot + H + 24],
                        [r - S, 130],
                        [r, 110],
                        [r, bot + cCut],
                        [r - cCut, bot],
                        [l + cCut, bot],
                        [l, bot + cCut],
                        [l, top - cCut],
                    ])
                    poly(p, [
                        [l + S + 32, top - H],
                        [l + S, top - H - 22],
                        [l + S, barY + H - 22],
                        [r - S, barY + H - 22],
                        [r - S, top - H - 22],
                        [r - S - 32, top - H],
                    ])
                    return
                }
                const inL = l + S
                const inR = r - S
                const inKx = (cx - inL) * T
                p.moveTo(cx, top)
                p.curveTo(cx + kx, top, r, cy + ky * 0.75, r, barY - 22)
                p.lineTo(inL, barY - 22)
                p.curveTo(inL + 4, cy - (cy - H) * T * 0.7, cx - inKx * 0.85, bot + H, cx + 6, bot + H)
                p.curveTo(cx + (inR - cx) * T * 0.9, bot + H, inR - sx(20), bot + H + 52, inR - sx(6), 132)
                p.lineTo(r - 4, 102)
                p.curveTo(r - sx(26), 24, cx + kx * 0.9, bot, cx + 4, bot)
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
        )
    }

    // f
    {
        const adv = Math.max(S + 180, sx(345))
        const xL = Math.round(adv * 0.3)
        const xR = xL + S
        const top = asc + 10
        const barR = adv - 22
        glyphs.push(
            createGlyph('f', 102, adv, (p) => {
                p.moveTo(Math.min(barR - 20, xR + sx(88)), top)
                p.lineTo(barR, top)
                p.lineTo(barR, top - 74)
                p.lineTo(xR + 28, top - 74)
                p.curveTo(xR + 8, top - 74, xR, top - 92, xR, top - 140)
                p.lineTo(xR, X)
                p.lineTo(barR - 8, X)
                p.lineTo(barR - 8, X - H)
                p.lineTo(xR, X - H)
                p.lineTo(xR, 0)
                p.lineTo(xL, 0)
                p.lineTo(xL, X - H)
                p.lineTo(28, X - H)
                p.lineTo(28, X)
                p.lineTo(xL, X)
                p.lineTo(xL, top - 135)
                if (ch > 0) {
                    p.lineTo(xL + ch, top)
                } else {
                    p.curveTo(xL, top - 30, xL + sx(55), top, Math.min(barR - 20, xR + sx(88)), top)
                }
                p.close()
            })
        )
    }

    // g (courbes G1)
    {
        const adv = Math.max(sb * 2 + S + 150, sx(590))
        const r = adv - sb
        const xIn = r - S
        const l = sb
        const top = X + OV
        const bot = -OV
        const cy = X / 2
        const ry = cy + OV
        const ky = ry * T
        const cx = (l + xIn) / 2
        const kx = (cx - l) * T
        glyphs.push(
            createGlyph('g', 103, adv, (p) => {
                if (octagonal) {
                    const cCut = Math.round(ch * 0.85)
                    poly(p, [
                        [l + cCut, top],
                        [xIn - cCut, top],
                        [xIn, top - cCut],
                        [xIn, X],
                        [r, X],
                        [r, desc + cCut],
                        [r - cCut, desc],
                        [l + cCut + 30, desc],
                        [l + 30, desc + cCut],
                        [l + 30, desc + 110],
                        [l + 30 + S, desc + 110],
                        [l + 30 + S, desc + H + 20],
                        [xIn - 24, desc + H],
                        [xIn, desc + H + 24],
                        [xIn, cCut],
                        [xIn - cCut, bot],
                        [l + cCut, bot],
                        [l, bot + cCut],
                        [l, top - cCut],
                    ])
                    drawOctagon(p, (l + S + xIn) / 2, cy, (xIn - l - S) / 2, ry - H, cCut * 0.7, true)
                    return
                }
                const yJoinTop = Math.round(X * 0.82) - inkTrap
                const yJoinBot = Math.round(X * 0.18) + inkTrap
                p.moveTo(cx, top)
                p.curveTo(cx + kx * 0.85, top, xIn - 10, yJoinTop + (top - yJoinTop) * T, xIn, yJoinTop)
                p.lineTo(xIn, X)
                p.lineTo(r, X)
                p.lineTo(r, desc + 115)
                p.curveTo(r, desc, cx + kx * 1.1, desc - 12, cx + 8, desc - 12)
                p.curveTo(l + sx(68), desc - 12, l + sx(28), desc + 36, l + sx(18), desc + 106)
                p.lineTo(l + sx(18) + S, desc + 106)
                p.curveTo(l + S + sx(24), desc + 64, cx - sx(38), desc + H - 14, cx + 8, desc + H - 14)
                p.curveTo(xIn - sx(28), desc + H - 14, xIn, desc + 55, xIn, desc + 118)
                p.lineTo(xIn, yJoinBot)
                p.curveTo(xIn - 10, yJoinBot - (yJoinBot - bot) * T, cx + kx * 0.85, bot, cx, bot)
                p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
                p.curveTo(l, cy + ky, cx - kx, top, cx, top)
                p.close()

                drawBowlCounter(p, l + S, xIn, bot + H, top - H, true)
            })
        )
    }

    // h
    {
        const adv = Math.max(sb * 2 + S * 2 + 110, sx(580))
        glyphs.push(createGlyph('h', 104, adv, (p) => drawArch(p, sb, adv - sb, X, 0, true)))
    }

    // i
    {
        const adv = Math.max(S + 140, sx(250))
        const xL = Math.round((adv - S) / 2)
        glyphs.push(
            createGlyph('i', 105, adv, (p) => {
                drawStemWithSlab(p, xL, 0, X, { topLeft: slab > 0, botLeft: slab > 0, botRight: slab > 0 })
                if (dotStyle === 'round') {
                    oval(p, xL + S / 2, X + 125, S * 0.56, S * 0.56, { tension: T })
                } else if (dotStyle === 'wide') {
                    rectCW(p, xL - 10, X + 85, xL + S + 10, X + 85 + Math.round(S * 0.85))
                } else {
                    rectCW(p, xL, X + 85, xL + S, X + 85 + S)
                }
            })
        )
    }

    // j
    {
        const adv = Math.max(S + 150, sx(260))
        const xL = Math.round((adv - S) * 0.56)
        const xR = xL + S
        glyphs.push(
            createGlyph('j', 106, adv, (p) => {
                p.moveTo(xL, X)
                p.lineTo(xR, X)
                p.lineTo(xR, desc + 90)
                p.curveTo(xR, desc, xL + 30, desc - 12, 18, desc - 12)
                p.lineTo(18, desc + 64)
                p.lineTo(48, desc + 64)
                p.curveTo(xL - 8, desc + 64, xL, desc + 78, xL, desc + 115)
                p.close()
                if (dotStyle === 'round') {
                    oval(p, xL + S / 2, X + 125, S * 0.56, S * 0.56, { tension: T })
                } else if (dotStyle === 'wide') {
                    rectCW(p, xL - 10, X + 85, xR + 10, X + 85 + Math.round(S * 0.85))
                } else {
                    rectCW(p, xL, X + 85, xR, X + 85 + S)
                }
            })
        )
    }

    // k
    {
        const adv = Math.max(sb * 2 + S + 140, sx(520))
        const xL = sb
        const xIn = xL + S
        const r = adv - sb + 12
        const midY = Math.round(X * waistRatio)
        glyphs.push(
            createGlyph('k', 107, adv, (p) => {
                poly(p, [
                    [xL, asc],
                    [xIn, asc],
                    [xIn, midY + 46],
                    [r - S - 10, X],
                    [r, X],
                    [Math.round((xIn + r) * 0.52), midY + 16],
                    [r + 8, 0],
                    [r - S, 0],
                    [Math.round((xIn + r) * 0.43), midY - 22],
                    [xIn, midY - 68],
                    [xIn, 0],
                    [xL, 0],
                ])
            })
        )
    }

    // l
    {
        const adv = Math.max(S + 140, sx(250))
        const xL = Math.round((adv - S) / 2)
        glyphs.push(
            createGlyph('l', 108, adv, (p) => {
                drawStemWithSlab(p, xL, 0, asc, { topLeft: slab > 0, botLeft: slab > 0, botRight: slab > 0 })
            })
        )
    }

    // m (arches G1 proportionnelles)
    {
        const adv = Math.max(sb * 2 + S * 3 + 170, sx(860))
        const xL = sb
        const xIn = xL + S
        const r = adv - sb
        const midL = Math.round((xL + r - S) / 2)
        const midR = midL + S
        const top = X + OV
        const yTurn = Math.round(X * 0.62)
        glyphs.push(
            createGlyph('m', 109, adv, (p) => {
                if (stencil > 0) {
                    rectCW(p, xL, 0, xIn, X)
                    const a1L = xIn + stencil
                    p.moveTo(a1L, top)
                    p.lineTo(Math.max(a1L + 20, midR - 60), top)
                    p.curveTo(midR - 10, top, midR, yTurn + (top - yTurn) * T, midR, yTurn)
                    p.lineTo(midR, 0)
                    p.lineTo(midL, 0)
                    p.lineTo(midL, yTurn)
                    p.curveTo(midL, yTurn + (top - H - yTurn) * T, midL - 25, top - H, a1L, top - H)
                    p.close()

                    const a2L = midR + stencil
                    p.moveTo(a2L, top)
                    p.lineTo(Math.max(a2L + 20, r - 60), top)
                    p.curveTo(r - 10, top, r, yTurn + (top - yTurn) * T, r, yTurn)
                    p.lineTo(r, 0)
                    p.lineTo(r - S, 0)
                    p.lineTo(r - S, yTurn)
                    p.curveTo(r - S, yTurn + (top - H - yTurn) * T, r - S - 25, top - H, a2L, top - H)
                    p.close()
                    return
                }
                p.moveTo(xL, X)
                p.lineTo(xIn, X)
                p.lineTo(xIn, Math.round(X * 0.72) - inkTrap)
                if (ch > 0) {
                    const c2 = Math.round(ch * 0.72)
                    p.lineTo(xIn + c2, top)
                    p.lineTo(midR - c2, top)
                    p.lineTo(midR, X - c2)
                    p.lineTo(midR + c2, top)
                    p.lineTo(r - c2, top)
                    p.lineTo(r, X - c2)
                    p.lineTo(r, 0)
                    p.lineTo(r - S, 0)
                    p.lineTo(r - S, X - c2 - 18)
                    p.lineTo(r - S - Math.round(c2 * 0.6), top - H)
                    p.lineTo(midR + Math.round(c2 * 0.6), top - H)
                    p.lineTo(midR, X - c2 - 22)
                    p.lineTo(midR, 0)
                    p.lineTo(midL, 0)
                    p.lineTo(midL, X - c2 - 22)
                    p.lineTo(midL - Math.round(c2 * 0.6), top - H)
                    p.lineTo(xIn + Math.round(c2 * 0.6), top - H)
                    p.lineTo(xIn, X - c2 - 22)
                } else {
                    const arch1 = Math.round((xIn + midL) * 0.52)
                    const arch2 = Math.round((midR + r) * 0.52)
                    const midJoin = Math.round((midL + midR) / 2)
                    const joinM = Math.round(X * 0.72) - inkTrap
                    const kY = (top - yTurn) * T
                    p.curveTo(xIn, joinM + (top - joinM) * T, arch1 - (arch1 - xIn) * T, top, arch1, top)
                    p.curveTo(arch1 + (midJoin - arch1) * T, top, midJoin, joinM + (top - joinM) * T, midJoin, joinM)
                    p.curveTo(midJoin, joinM + (top - joinM) * T, arch2 - (arch2 - midJoin) * T, top, arch2, top)
                    p.curveTo(arch2 + (r - arch2) * T, top, r, yTurn + kY, r, yTurn)
                    p.lineTo(r, 0)
                    p.lineTo(r - S, 0)
                    p.lineTo(r - S, yTurn)
                    const inKY = (top - H - yTurn) * T
                    p.curveTo(r - S, yTurn + inKY, arch2 + (r - S - arch2) * T, top - H, arch2 - 4, top - H)
                    p.curveTo(arch2 - (arch2 - midR) * T, top - H, midR, yTurn + inKY, midR, yTurn)
                    p.lineTo(midR, 0)
                    p.lineTo(midL, 0)
                    p.lineTo(midL, yTurn)
                    p.curveTo(midL, yTurn + inKY, arch1 + (midL - arch1) * T, top - H, arch1 - 4, top - H)
                    p.curveTo(arch1 - (arch1 - xIn) * T, top - H, xIn, yTurn + inKY, xIn, yTurn)
                }
                p.lineTo(xIn, 0)
                p.lineTo(xL, 0)
                p.close()
            })
        )
    }

    // n
    {
        const adv = Math.max(sb * 2 + S * 2 + 110, sx(580))
        glyphs.push(createGlyph('n', 110, adv, (p) => drawArch(p, sb, adv - sb, X, 0, false)))
    }

    // o
    {
        const adv = Math.max(sb * 2 + S * 2 + 110, sx(580))
        const rx = (adv - sb * 2 + 14) / 2
        const ry = X / 2 + OV
        const cx = adv / 2
        const cy = X / 2
        glyphs.push(
            createGlyph('o', 111, adv, (p) => {
                if (stencil > 0) {
                    const gap = stencil / 2
                    const l = cx - rx
                    const r = cx + rx
                    p.moveTo(cx - gap, cy + ry)
                    p.lineTo(cx - gap, cy + ry - H)
                    p.curveTo(l + S + (cx - l - S) * (1 - T), cy + ry - H, l + S, cy + (ry - H) * T, l + S, cy)
                    p.curveTo(l + S, cy - (ry - H) * T, l + S + (cx - l - S) * (1 - T), cy - ry + H, cx - gap, cy - ry + H)
                    p.lineTo(cx - gap, cy - ry)
                    p.curveTo(l + (cx - l) * (1 - T), cy - ry, l, cy - ry * T, l, cy)
                    p.curveTo(l, cy + ry * T, l + (cx - l) * (1 - T), cy + ry, cx - gap, cy + ry)
                    p.close()

                    p.moveTo(cx + gap, cy + ry)
                    p.curveTo(r - (r - cx) * (1 - T), cy + ry, r, cy + ry * T, r, cy)
                    p.curveTo(r, cy - ry * T, r - (r - cx) * (1 - T), cy - ry, cx + gap, cy - ry)
                    p.lineTo(cx + gap, cy - ry + H)
                    p.curveTo(r - S - (r - S - cx) * (1 - T), cy - ry + H, r - S, cy - (ry - H) * T, r - S, cy)
                    p.curveTo(r - S, cy + (ry - H) * T, r - S - (r - S - cx) * (1 - T), cy + ry - H, cx + gap, cy + ry - H)
                    p.close()
                    return
                }
                if (octagonal) {
                    drawOctagon(p, cx, cy, rx, ry, ch, false)
                    drawOctagon(p, cx, cy, Math.max(24, rx - S), Math.max(24, ry - H), ch * 0.72, true)
                    return
                }
                oval(p, cx, cy, rx, ry, { tension: T })
                oval(p, cx, cy, Math.max(24, rx - S), Math.max(24, ry - H), { tension: T * 0.94, ccw: true })
            })
        )
    }

    makeBowlStem('p', 112, { isRightStem: false, hasAsc: false, hasDesc: true })
    makeBowlStem('q', 113, { isRightStem: true, hasAsc: false, hasDesc: true })

    // r
    {
        const adv = Math.max(sb + S + 115, sx(370))
        const xL = sb
        const xIn = xL + S
        const r = adv - 22
        const top = X + OV
        glyphs.push(
            createGlyph('r', 114, adv, (p) => {
                p.moveTo(xL, X)
                p.lineTo(xIn, X)
                p.lineTo(xIn, Math.round(X * 0.72) - inkTrap)
                if (ch > 0) {
                    p.lineTo(xIn + ch, top)
                    p.lineTo(r, top)
                    p.lineTo(r, top - H)
                    p.lineTo(xIn + Math.round(ch * 0.65), top - H)
                    p.lineTo(xIn, X - ch - 28)
                } else {
                    const archW = r - xIn
                    p.curveTo(xIn, top - 16, xIn + archW * 0.45, top, r - 24, top)
                    p.curveTo(r - 12, top, r - 4, top - 4, r, top - 10)
                    p.lineTo(terminal === 'angled' ? r - 16 : r, top - H - 12)
                    p.curveTo(r - 18, top - H - 2, r - 28, top - H, r - 38, top - H)
                    p.curveTo(xIn + archW * 0.35, top - H, xIn, Math.round(X * 0.65), xIn, Math.round(X * 0.58))
                }
                p.lineTo(xIn, 0)
                p.lineTo(xL, 0)
                p.close()
            })
        )
    }

    // s (quadrants G1 proportionnels, zéro pincement sur l'épine)
    {
        const adv = Math.max(sb * 2 + S + 110, sx(495))
        const l = sb - 10
        const r = adv - sb + 10
        const cx = Math.round((l + r) / 2)
        const top = X + OV
        const bot = -OV
        const midY = Math.round(X * waistRatio)
        const rx = (r - l) / 2
        const kx = rx * T
        glyphs.push(
            createGlyph('s', 115, adv, (p) => {
                if (octagonal) {
                    const cCut = Math.round(ch * 0.8)
                    poly(p, [
                        [l + cCut, top],
                        [r - cCut, top],
                        [r, top - cCut],
                        [r, X - 145],
                        [r - S, X - 145],
                        [r - S, top - H],
                        [l + S, top - H],
                        [l + S, midY + Math.round(H * 0.5)],
                        [r - cCut, midY + Math.round(H * 0.5)],
                        [r, midY + Math.round(H * 0.5) - cCut],
                        [r, bot + cCut],
                        [r - cCut, bot],
                        [l + cCut, bot],
                        [l, bot + cCut],
                        [l, 145],
                        [l + S, 145],
                        [l + S, bot + H],
                        [r - S, bot + H],
                        [r - S, midY - Math.round(H * 0.5)],
                        [l + cCut, midY - Math.round(H * 0.5)],
                        [l, midY - Math.round(H * 0.5) + cCut],
                        [l, top - cCut],
                    ])
                    return
                }
                const topCY = (midY + top) / 2
                const botCY = (bot + midY) / 2
                const sL = l + 14
                const sInL = sL + S * 0.9
                const sInR = r - S * 0.9
                p.moveTo(cx, top)
                p.curveTo(cx + kx * 0.85, top, r - 8, top - 48, r, X - 135)
                p.lineTo(sInR, X - 142)
                p.curveTo(sInR - 6, top - H - 8, cx + kx * 0.55, top - H, cx, top - H)
                p.curveTo(cx - kx * 0.55, top - H, sInL, topCY + 16, sInL, topCY - 6)
                p.curveTo(sInL, midY + H * 0.35, cx - 12, midY + H * 0.25, cx + 18, midY + 4)
                p.curveTo(r - 18, midY - 26, r + 4, botCY + (midY - botCY) * 0.65, r + 4, botCY - 10)
                p.curveTo(r + 4, bot + (botCY - bot) * (1 - T), cx + kx, bot, cx, bot)
                p.curveTo(cx - kx * 0.85, bot, l + 8, bot + 52, l, 145)
                p.lineTo(sL + S * 0.82, 152)
                p.curveTo(sL + S * 0.88, bot + H + 8, cx - kx * 0.55, bot + H, cx, bot + H)
                p.curveTo(cx + kx * 0.55, bot + H, sInR, botCY - 16, sInR, botCY + 6)
                p.curveTo(sInR, midY - H * 0.35, cx + 12, midY - H * 0.25, cx - 18, midY - 4)
                p.curveTo(sL + 4, midY + 26, sL, topCY - (top - topCY) * 0.2, sL, topCY + 10)
                p.curveTo(sL, top - (top - topCY) * (1 - T), cx - kx, top, cx, top)
                p.close()
            })
        )
    }

    // t
    {
        const adv = Math.max(S + 185, sx(380))
        const xL = Math.round(adv * 0.34)
        const xR = xL + S
        const top = C - 52
        const barR = adv - 32
        glyphs.push(
            createGlyph('t', 116, adv, (p) => {
                p.moveTo(xL, terminal === 'angled' ? top - 28 : top)
                p.lineTo(xR, top)
                p.lineTo(xR, X)
                p.lineTo(barR, X)
                p.lineTo(barR, X - H)
                p.lineTo(xR, X - H)
                p.lineTo(xR, 128)
                p.curveTo(xR, 76, xR + 28, 66, barR - 12, 66)
                p.lineTo(barR + 8, 66)
                p.lineTo(barR + 8, -10)
                p.curveTo(barR - 38, -14, xR + 28, -14, xR + 12, -14)
                p.curveTo(xL + 22, -14, xL, 35, xL, 125)
                p.lineTo(xL, X - H)
                p.lineTo(32, X - H)
                p.lineTo(32, X)
                p.lineTo(xL, X)
                p.close()
            })
        )
    }

    // u (arche inversée G1)
    {
        const adv = Math.max(sb * 2 + S * 2 + 110, sx(580))
        const xL = sb
        const r = adv - sb
        const rIn = r - S
        const bot = -OV
        const yTurn = Math.round(X * 0.38)
        const peak = Math.round((xL + rIn) * 0.48)
        glyphs.push(
            createGlyph('u', 117, adv, (p) => {
                if (stencil > 0) {
                    const bR = rIn - stencil
                    p.moveTo(xL, X)
                    p.lineTo(xL + S, X)
                    p.lineTo(xL + S, yTurn)
                    p.curveTo(xL + S, yTurn - (yTurn - bot - H) * T, xL + S + (bR - xL - S) * (1 - T), bot + H, bR, bot + H)
                    p.lineTo(bR, bot)
                    p.curveTo(xL + (bR - xL) * (1 - T), bot, xL, yTurn - (yTurn - bot) * T, xL, yTurn)
                    p.close()
                    rectCW(p, rIn, 0, r, X)
                    return
                }
                p.moveTo(xL, X)
                p.lineTo(xL + S, X)
                p.lineTo(xL + S, yTurn)
                if (ch > 0) {
                    p.lineTo(xL + S + Math.round(ch * 0.65), bot + H)
                    p.lineTo(rIn - Math.round(ch * 0.65), bot + H)
                    p.lineTo(rIn, yTurn)
                } else {
                    const inKY = (yTurn - bot - H) * T
                    p.curveTo(xL + S, yTurn - inKY, peak - (peak - xL - S) * T, bot + H, peak, bot + H)
                    p.curveTo(peak + (rIn - peak) * T, bot + H, rIn, yTurn - inKY, rIn, yTurn)
                }
                p.lineTo(rIn, X)
                p.lineTo(r, X)
                p.lineTo(r, 0)
                p.lineTo(rIn, 0)
                p.lineTo(rIn, Math.round(X * 0.28) + inkTrap)
                if (ch > 0) {
                    p.lineTo(rIn - ch, bot)
                    p.lineTo(xL + ch, bot)
                    p.lineTo(xL, ch)
                } else {
                    const outPeak = peak - Math.round(S * 0.1)
                    const outKY = (yTurn - bot) * T
                    p.curveTo(rIn, bot + 16, outPeak + (rIn - outPeak) * T, bot, outPeak, bot)
                    p.curveTo(outPeak - (outPeak - xL) * T, bot, xL, yTurn - outKY, xL, yTurn)
                }
                p.close()
            })
        )
    }

    // v
    {
        const adv = Math.max(sb * 2 + S + 110, sx(520))
        const l = Math.max(24, sb - 26)
        const r = adv - l
        const mid = Math.round(adv / 2)
        const sw = Math.round(S * 1.05)
        glyphs.push(
            createGlyph('v', 118, adv, (p) => {
                poly(p, [
                    [l, X],
                    [l + sw, X],
                    [mid, 125],
                    [r - sw, X],
                    [r, X],
                    [mid + Math.round(S * 0.45), 0],
                    [mid - Math.round(S * 0.45), 0],
                ])
            })
        )
    }

    // w
    {
        const adv = Math.max(sb * 2 + S * 2 + 180, sx(760))
        const l = Math.max(24, sb - 26)
        const r = adv - l
        const mid = Math.round(adv / 2)
        const sw = Math.round(S * 0.96)
        const v1 = Math.round((l + mid) / 2)
        const v2 = Math.round((mid + r) / 2)
        glyphs.push(
            createGlyph('w', 119, adv, (p) => {
                poly(p, [
                    [l, X],
                    [l + sw, X],
                    [v1, 145],
                    [mid - Math.round(S * 0.45), X],
                    [mid + Math.round(S * 0.45), X],
                    [v2, 145],
                    [r - sw, X],
                    [r, X],
                    [v2 + Math.round(S * 0.42), 0],
                    [v2 - Math.round(S * 0.42), 0],
                    [mid, 345],
                    [v1 + Math.round(S * 0.42), 0],
                    [v1 - Math.round(S * 0.42), 0],
                ])
            })
        )
    }

    // x
    {
        const adv = Math.max(sb * 2 + S + 120, sx(520))
        const l = Math.max(28, sb - 20)
        const r = adv - l
        const mid = Math.round(adv / 2)
        const sw = Math.round(S * 1.12)
        const yCross = Math.round(X * waistRatio)
        glyphs.push(
            createGlyph('x', 120, adv, (p) => {
                poly(p, [
                    [l + 6, X],
                    [l + sw + 6, X],
                    [mid, yCross + 58],
                    [r - sw - 6, X],
                    [r - 6, X],
                    [mid + Math.round(S * 0.6), yCross],
                    [r, 0],
                    [r - sw - 8, 0],
                    [mid, yCross - 58],
                    [l + sw + 8, 0],
                    [l, 0],
                    [mid - Math.round(S * 0.6), yCross],
                ])
            })
        )
    }

    // y
    {
        const adv = Math.max(sb * 2 + S + 110, sx(520))
        const l = Math.max(24, sb - 26)
        const r = adv - l
        const mid = Math.round(adv / 2)
        const sw = Math.round(S * 1.05)
        glyphs.push(
            createGlyph('y', 121, adv, (p) => {
                poly(p, [
                    [l, X],
                    [l + sw, X],
                    [mid, 130],
                    [r - sw, X],
                    [r, X],
                    [mid - 10, desc],
                    [mid - 10 - sw, desc],
                    [mid - Math.round(S * 0.48), 15],
                ])
            })
        )
    }

    // z
    {
        const adv = Math.max(sb * 2 + S + 110, sx(490))
        const l = Math.max(36, sb - 16)
        const r = adv - l
        glyphs.push(
            createGlyph('z', 122, adv, (p) => {
                poly(p, [
                    [l + 4, X],
                    [r - 4, X],
                    [r - 4, X - H],
                    [l + S + 32, H],
                    [r, H],
                    [r, 0],
                    [l, 0],
                    [l, H],
                    [r - S - 32, X - H],
                    [l + 4, X - H],
                ])
            })
        )
    }

    return glyphs
}
