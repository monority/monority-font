import { buildNotdef, buildSpace, createGlyph, oval, poly, rectCW } from './metrics.mjs'

/**
 * Monority Dev Fonts — Phase 2 (Geist-like & Inter-like)
 * Deux directions modernes orientées UI / Dev :
 * 1. Monority Geist : précision suisse, superellipses tendues (0.65), points carrés, l droit, terminaisons horizontales.
 * 2. Monority Inter : grande hauteur d'x (560), ouvertures généreuses (0.59), points ronds, l à pied courbe.
 */

export const DEV_TRACKS = [
    {
        slug: 'MonorityGeist-Regular',
        fontFamily: 'MonorityGeist',
        label: 'Track Geist',
        title: 'Monority Geist',
        summary: 'x545 · stem 86/78 · tension 0.65 · points carrés · l droit · terminaisons nettes',
        config: {
            familyName: 'Monority Geist',
            styleName: 'Regular',
            unitsPerEm: 1000,
            ascender: 780,
            descender: -220,
            capHeight: 720,
            xHeight: 545,
            stem: 86,
            hBar: 78,
            capStem: 92,
            capBar: 82,
            overshoot: 16,
            tension: 0.65,
            widthScale: 0.98,
            dotStyle: 'square',
            lTail: false,
            openAperture: 0,
        },
    },
    {
        slug: 'MonorityInter-Regular',
        fontFamily: 'MonorityInter',
        label: 'Track Inter',
        title: 'Monority Inter',
        summary: 'x560 · stem 84/76 · tension 0.59 · points ronds · l à pied · ouvertures larges',
        config: {
            familyName: 'Monority Inter',
            styleName: 'Regular',
            unitsPerEm: 1000,
            ascender: 780,
            descender: -220,
            capHeight: 720,
            xHeight: 560,
            stem: 84,
            hBar: 76,
            capStem: 90,
            capBar: 80,
            overshoot: 16,
            tension: 0.59,
            widthScale: 1.03,
            dotStyle: 'round',
            lTail: true,
            openAperture: 22,
        },
    },
]

export function getDevTrackGlyphs(track) {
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
        widthScale: W,
        dotStyle,
        lTail,
        openAperture: OA,
    } = track.config

    const asc = Math.max(C + 30, A - 25) // 755
    const desc = D + 15 // -205
    const sx = (v) => Math.round(v * W)
    const sb = Math.round(64 * W)

    const glyphs = [buildNotdef(C), buildSpace(sx(260))]
    const add = (name, unicode, advanceWidth, buildFn) => {
        glyphs.push(createGlyph(name, unicode, advanceWidth, buildFn))
    }

    const drawCounter = (p, l, r, bot, top) => {
        oval(p, (l + r) / 2, (bot + top) / 2, (r - l) / 2, (top - bot) / 2, {
            tension: T * 0.95,
            ccw: true,
        })
    }

    const drawDot = (p, cx, cy, r) => {
        if (dotStyle === 'round') {
            oval(p, cx, cy, r * 0.56, r * 0.56, { tension: 0.56 })
        } else {
            rectCW(p, cx - r * 0.5, cy - r * 0.5, cx + r * 0.5, cy + r * 0.5)
        }
    }

    const drawArch = (p, xL, r, hasAsc = false) => {
        const xIn = xL + S
        const top = X + OV
        const yTurn = Math.round(X * 0.62)
        const joinY = Math.round(X * 0.72)
        const peak = Math.round(xIn + (r - xIn) * 0.52)
        const inPeak = peak - Math.round(S * 0.1)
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

    const addBowlStem = (name, unicode, { isRight, hasAsc, hasDesc, isG = false }) => {
        const adv = sx(590)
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
            } else if (!isG) {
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
            } else {
                const cx = (bL + xL) / 2
                const kx = (cx - bL) * T
                p.moveTo(cx, top)
                p.curveTo(cx + kx * 0.85, top, xL - 10, yJTop + (top - yJTop) * T, xL, yJTop)
                p.lineTo(xL, X)
                p.lineTo(xR, X)
                p.lineTo(xR, desc + 115)
                p.curveTo(xR, desc, cx + kx * 1.1, desc - 12, cx + 8, desc - 12)
                p.curveTo(bL + sx(64), desc - 12, bL + sx(26), desc + 36, bL + sx(16), desc + 106)
                p.lineTo(bL + sx(16) + S, desc + 106)
                p.curveTo(bL + S + sx(22), desc + 64, cx - sx(38), desc + H - 14, cx + 8, desc + H - 14)
                p.curveTo(xL - sx(28), desc + H - 14, xL, desc + 55, xL, desc + 118)
                p.lineTo(xL, yJBot)
                p.curveTo(xL - 10, yJBot - (yJBot - bot) * T, cx + kx * 0.85, bot, cx, bot)
                p.curveTo(cx - kx, bot, bL, cy - ky, bL, cy)
                p.curveTo(bL, cy + ky, cx - kx, top, cx, top)
                p.close()
                drawCounter(p, bL + S, xL, bot + H, top - H)
            }
        })
    }

    // =========================================================================
    // MINUSCULES (a–z)
    // =========================================================================

    // a (double étage net)
    {
        const adv = sx(555)
        const r = adv - sb
        const xIn = r - S
        const l = sb - 6
        const top = X + OV
        const bTop = Math.round(X * 0.56)
        const midX = Math.round((l + r) * 0.52)
        const archTurn = Math.round(X * 0.65)
        const bMidY = bTop / 2
        const bRx = (xIn - l) / 2
        const bCx = (l + xIn) / 2
        const bJoinTop = Math.min(xIn - 8, bCx + 16)
        add('a', 97, adv, (p) => {
            p.moveTo(l + 18, X - 118)
            p.curveTo(l + sx(44), top - 12, midX - (midX - l) * T * 0.6, top, midX, top)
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
            p.curveTo(midX - (midX - l) * T * 0.6, top - H, l + S, X - 125, l + S, X - 155)
            p.lineTo(l + 18, X - 155)
            p.close()
            drawCounter(p, l + S, xIn, H - 14, bTop - H + 14)
        })
    }

    addBowlStem('b', 98, { isRight: false, hasAsc: true, hasDesc: false })

    // c
    {
        const adv = sx(515)
        const l = sb - 6
        const r = adv - sb + 6
        const cx = Math.round((l + r) / 2) + 8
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
        const ap = 148 + OA
        add('c', 99, adv, (p) => {
            p.moveTo(cx, top)
            p.curveTo(cx + (r - cx) * T * 0.9, top, r, cy + ky * 0.85, r, X - ap)
            p.lineTo(inR, X - ap - (OA > 0 ? 14 : 0))
            p.curveTo(inR - 6, cy + inKy * 0.8, cx + (inR - cx) * T * 0.85, top - H, cx, top - H)
            p.curveTo(cx - inKx, top - H, inL, cy + inKy, inL, cy)
            p.curveTo(inL, cy - inKy, cx - inKx, bot + H, cx, bot + H)
            p.curveTo(cx + (inR - cx) * T * 0.85, bot + H, inR - 6, cy - inKy * 0.8, inR, ap + (OA > 0 ? 14 : 0))
            p.lineTo(r, ap)
            p.curveTo(r, cy - ky * 0.85, cx + (r - cx) * T * 0.9, bot, cx, bot)
            p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
            p.curveTo(l, cy + ky, cx - kx, top, cx, top)
            p.close()
        })
    }

    addBowlStem('d', 100, { isRight: true, hasAsc: true, hasDesc: false })

    // e
    {
        const adv = sx(560)
        const l = sb - 6
        const r = adv - sb + 6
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
        add('e', 101, adv, (p) => {
            p.moveTo(cx, top)
            p.curveTo(cx + kx, top, r, cy + ky * 0.75, r, barY - 22)
            p.lineTo(inL, barY - 22)
            p.curveTo(inL + 4, cy - (cy - H) * T * 0.7, cx - inKx * 0.85, bot + H, cx + 6, bot + H)
            p.curveTo(cx + (inR - cx) * T * 0.9, bot + H, inR - sx(18), bot + H + 52, inR - sx(4), 132 + OA * 0.5)
            p.lineTo(r - 4, 102 + OA * 0.5)
            p.curveTo(r - sx(24), 24, cx + kx * 0.9, bot, cx + 4, bot)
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
    }

    // f
    {
        const adv = sx(345)
        const xL = Math.round(adv * 0.3)
        const xR = xL + S
        const top = asc + 10
        const barR = adv - 22
        add('f', 102, adv, (p) => {
            p.moveTo(Math.min(barR - 18, xR + sx(88)), top)
            p.lineTo(barR, top)
            p.lineTo(barR, top - 72)
            p.lineTo(xR + 28, top - 72)
            p.curveTo(xR + 8, top - 72, xR, top - 92, xR, top - 140)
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
            p.curveTo(xL, top - 30, xL + sx(55), top, Math.min(barR - 18, xR + sx(88)), top)
            p.close()
        })
    }

    addBowlStem('g', 103, { isRight: true, hasAsc: false, hasDesc: true, isG: true })
    add('h', 104, sx(585), (p) => drawArch(p, sb, sx(585) - sb, true))

    // i
    {
        const adv = sx(250)
        const xL = Math.round((adv - S) / 2)
        add('i', 105, adv, (p) => {
            rectCW(p, xL, 0, xL + S, X)
            drawDot(p, adv / 2, X + 124, S * 1.05)
        })
    }

    // j
    {
        const adv = sx(260)
        const xL = Math.round((adv - S) * 0.56)
        const xR = xL + S
        add('j', 106, adv, (p) => {
            p.moveTo(xL, X)
            p.lineTo(xR, X)
            p.lineTo(xR, desc + 90)
            p.curveTo(xR, desc, xL + 30, desc - 12, 18, desc - 12)
            p.lineTo(18, desc + 60)
            p.lineTo(48, desc + 60)
            p.curveTo(xL - 8, desc + 60, xL, desc + 76, xL, desc + 115)
            p.close()
            drawDot(p, xL + S / 2, X + 124, S * 1.05)
        })
    }

    // k
    {
        const adv = sx(520)
        const xL = sb
        const xIn = xL + S
        const r = adv - sb + 10
        const midY = Math.round(X * 0.45)
        add('k', 107, adv, (p) => {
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
    }

    // l (droit pour Geist, pied courbe pour Inter)
    if (lTail) {
        const adv = sx(285)
        const xL = sb + 12
        const xR = xL + S
        add('l', 108, adv, (p) => {
            p.moveTo(xL, asc)
            p.lineTo(xR, asc)
            p.lineTo(xR, 82)
            p.curveTo(xR, 56, xR + 14, 50, xR + 46, 50)
            p.lineTo(adv - 28, 50)
            p.lineTo(adv - 32, -8)
            p.curveTo(adv - 72, -12, xR + 24, -12, xR + 10, -12)
            p.curveTo(xL + 20, -12, xL, 18, xL, 78)
            p.close()
        })
    } else {
        const adv = sx(250)
        const xL = Math.round((adv - S) / 2)
        add('l', 108, adv, (p) => rectCW(p, xL, 0, xL + S, asc))
    }

    // m
    {
        const adv = sx(870)
        const xL = sb
        const xIn = xL + S
        const r = adv - sb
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
        add('m', 109, adv, (p) => {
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
    }

    add('n', 110, sx(585), (p) => drawArch(p, sb, sx(585) - sb, false))

    // o
    {
        const adv = sx(585)
        const rx = (adv - sb * 2 + 12) / 2
        const ry = X / 2 + OV
        add('o', 111, adv, (p) => {
            oval(p, adv / 2, X / 2, rx, ry, { tension: T })
            oval(p, adv / 2, X / 2, rx - S, ry - H, { tension: T * 0.94, ccw: true })
        })
    }

    addBowlStem('p', 112, { isRight: false, hasAsc: false, hasDesc: true })
    addBowlStem('q', 113, { isRight: true, hasAsc: false, hasDesc: true })

    // r
    {
        const adv = sx(375)
        const xL = sb
        const xIn = xL + S
        const r = adv - 22
        const top = X + OV
        const archW = r - xIn
        add('r', 114, adv, (p) => {
            p.moveTo(xL, X)
            p.lineTo(xIn, X)
            p.lineTo(xIn, Math.round(X * 0.72))
            p.curveTo(xIn, top - 16, xIn + archW * 0.45, top, r - 22, top)
            p.curveTo(r - 12, top, r - 4, top - 4, r, top - 10)
            p.lineTo(OA > 0 ? r - 14 : r, top - H - 12)
            p.curveTo(r - 18, top - H - 2, r - 28, top - H, r - 38, top - H)
            p.curveTo(xIn + archW * 0.35, top - H, xIn, Math.round(X * 0.65), xIn, Math.round(X * 0.58))
            p.lineTo(xIn, 0)
            p.lineTo(xL, 0)
            p.close()
        })
    }

    // s
    {
        const adv = sx(500)
        const l = sb - 10
        const r = adv - sb + 10
        const cx = Math.round((l + r) / 2)
        const top = X + OV
        const bot = -OV
        const midY = Math.round(X * 0.48)
        const rx = (r - l) / 2
        const kx = rx * T
        const topCY = (midY + top) / 2
        const botCY = (bot + midY) / 2
        const sL = l + 14
        const sInL = sL + S * 0.9
        const sInR = r - S * 0.9
        add('s', 115, adv, (p) => {
            p.moveTo(cx, top)
            p.curveTo(cx + kx * 0.85, top, r - 8, top - 48, r, X - 135)
            p.lineTo(sInR, X - 142 - OA * 0.4)
            p.curveTo(sInR - 6, top - H - 8, cx + kx * 0.55, top - H, cx, top - H)
            p.curveTo(cx - kx * 0.55, top - H, sInL, topCY + 16, sInL, topCY - 6)
            p.curveTo(sInL, midY + H * 0.35, cx - 12, midY + H * 0.25, cx + 18, midY + 4)
            p.curveTo(r - 18, midY - 26, r + 4, botCY + (midY - botCY) * 0.65, r + 4, botCY - 10)
            p.curveTo(r + 4, bot + (botCY - bot) * (1 - T), cx + kx, bot, cx, bot)
            p.curveTo(cx - kx * 0.85, bot, l + 8, bot + 52, l, 145)
            p.lineTo(sL + S * 0.82, 152 + OA * 0.4)
            p.curveTo(sL + S * 0.88, bot + H + 8, cx - kx * 0.55, bot + H, cx, bot + H)
            p.curveTo(cx + kx * 0.55, bot + H, sInR, botCY - 16, sInR, botCY + 6)
            p.curveTo(sInR, midY - H * 0.35, cx + 12, midY - H * 0.25, cx - 18, midY - 4)
            p.curveTo(sL + 4, midY + 26, sL, topCY - (top - topCY) * 0.2, sL, topCY + 10)
            p.curveTo(sL, top - (top - topCY) * (1 - T), cx - kx, top, cx, top)
            p.close()
        })
    }

    // t
    {
        const adv = sx(380)
        const xL = Math.round(adv * 0.34)
        const xR = xL + S
        const top = C - 52
        const barR = adv - 32
        add('t', 116, adv, (p) => {
            p.moveTo(xL, OA > 0 ? top - 24 : top)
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
    }

    // u
    {
        const adv = sx(585)
        const xL = sb
        const r = adv - sb
        const rIn = r - S
        const bot = -OV
        const yTurn = Math.round(X * 0.38)
        const peak = Math.round((xL + rIn) * 0.48)
        const outPeak = peak - Math.round(S * 0.1)
        const inKY = (yTurn - bot - H) * T
        const outKY = (yTurn - bot) * T
        add('u', 117, adv, (p) => {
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
    }

    // v, w, x, y, z
    {
        const adv = sx(520)
        const l = sb - 24
        const r = adv - l
        const mid = Math.round(adv / 2)
        const sw = Math.round(S * 1.05)
        add('v', 118, adv, (p) => {
            poly(p, [
                [l, X],
                [l + sw, X],
                [mid, 122],
                [r - sw, X],
                [r, X],
                [mid + Math.round(S * 0.44), 0],
                [mid - Math.round(S * 0.44), 0],
            ])
        })
    }

    {
        const adv = sx(760)
        const l = sb - 24
        const r = adv - l
        const mid = Math.round(adv / 2)
        const sw = Math.round(S * 0.96)
        const v1 = Math.round((l + mid) / 2)
        const v2 = Math.round((mid + r) / 2)
        add('w', 119, adv, (p) => {
            poly(p, [
                [l, X],
                [l + sw, X],
                [v1, 140],
                [mid - Math.round(S * 0.44), X],
                [mid + Math.round(S * 0.44), X],
                [v2, 140],
                [r - sw, X],
                [r, X],
                [v2 + Math.round(S * 0.42), 0],
                [v2 - Math.round(S * 0.42), 0],
                [mid, 345],
                [v1 + Math.round(S * 0.42), 0],
                [v1 - Math.round(S * 0.42), 0],
            ])
        })
    }

    {
        const adv = sx(520)
        const l = sb - 20
        const r = adv - l
        const mid = Math.round(adv / 2)
        const sw = Math.round(S * 1.12)
        const yC = Math.round(X * 0.5)
        add('x', 120, adv, (p) => {
            poly(p, [
                [l + 6, X],
                [l + sw + 6, X],
                [mid, yC + 56],
                [r - sw - 6, X],
                [r - 6, X],
                [mid + Math.round(S * 0.58), yC],
                [r, 0],
                [r - sw - 8, 0],
                [mid, yC - 56],
                [l + sw + 8, 0],
                [l, 0],
                [mid - Math.round(S * 0.58), yC],
            ])
        })
    }

    {
        const adv = sx(520)
        const l = sb - 24
        const r = adv - l
        const mid = Math.round(adv / 2)
        const sw = Math.round(S * 1.05)
        add('y', 121, adv, (p) => {
            poly(p, [
                [l, X],
                [l + sw, X],
                [mid, 126],
                [r - sw, X],
                [r, X],
                [mid - 10, desc],
                [mid - 10 - sw, desc],
                [mid - Math.round(S * 0.48), 16],
            ])
        })
    }

    {
        const adv = sx(490)
        const l = sb - 16
        const r = adv - l
        add('z', 122, adv, (p) => {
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
    }

    // =========================================================================
    // MAJUSCULES (A–Z)
    // =========================================================================

    add('A', 65, sx(680), (p) => {
        const mid = sx(340)
        const barY = Math.round(C * 0.34)
        poly(p, [
            [mid - 46, C],
            [mid + 46, C],
            [sx(628), 0],
            [sx(536), 0],
            [sx(476), barY - CH / 2],
            [sx(204), barY - CH / 2],
            [sx(144), 0],
            [sx(52), 0],
        ])
        poly(p, [
            [mid, C - 122],
            [sx(232), barY + CH / 2],
            [sx(448), barY + CH / 2],
        ])
    })

    add('B', 66, sx(650), (p) => {
        const xL = sb + 10
        const xIn = xL + CS
        const midY = Math.round(C * 0.52)
        const rTop = sx(568)
        const rBot = sx(594)
        p.moveTo(xL, C)
        p.lineTo(sx(372), C)
        p.curveTo(sx(512), C, rTop, C - 60, rTop, Math.round((C + midY) / 2))
        p.curveTo(rTop, midY + 45, sx(520), midY + 12, sx(456), midY)
        p.curveTo(sx(542), midY - 14, rBot, midY - 58, rBot, Math.round(midY / 2))
        p.curveTo(rBot, 62, sx(516), 0, sx(382), 0)
        p.lineTo(xL, 0)
        p.close()

        p.moveTo(sx(362), C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, midY + CH / 2)
        p.lineTo(sx(364), midY + CH / 2)
        p.curveTo(sx(448), midY + CH / 2, rTop - CS, midY + 60, rTop - CS, Math.round((C + midY) / 2))
        p.curveTo(rTop - CS, C - 96, sx(448), C - CH, sx(362), C - CH)
        p.close()

        p.moveTo(sx(374), midY - CH / 2)
        p.lineTo(xIn, midY - CH / 2)
        p.lineTo(xIn, CH)
        p.lineTo(sx(376), CH)
        p.curveTo(sx(466), CH, rBot - CS, 96, rBot - CS, Math.round(midY / 2))
        p.curveTo(rBot - CS, midY - 68, sx(466), midY - CH / 2, sx(374), midY - CH / 2)
        p.close()
    })

    add('C', 67, sx(680), (p) => {
        const cx = sx(376)
        const top = C + OV
        const bot = -OV
        p.moveTo(cx, top)
        p.curveTo(sx(532), top, sx(616), C - 82, sx(628), C - 200 - OA)
        p.lineTo(sx(536), C - 200 - OA)
        p.curveTo(sx(522), C - 122, sx(468), top - CH, cx, top - CH)
        p.curveTo(sx(232), top - CH, sx(156), C - 155, sx(156), C / 2)
        p.curveTo(sx(156), 155, sx(232), bot + CH, cx, bot + CH)
        p.curveTo(sx(470), bot + CH, sx(524), 122, sx(538), 200 + OA)
        p.lineTo(sx(630), 200 + OA)
        p.curveTo(sx(618), 82, sx(532), bot, cx, bot)
        p.curveTo(sx(174), bot, sx(64), 148, sx(64), C / 2)
        p.curveTo(sx(64), C - 148, sx(174), top, cx, top)
        p.close()
    })

    add('D', 68, sx(700), (p) => {
        const xL = sb + 10
        const xIn = xL + CS
        const r = sx(636)
        p.moveTo(xL, C)
        p.lineTo(sx(356), C)
        p.curveTo(sx(544), C, r, C - 135, r, C / 2)
        p.curveTo(r, 135, sx(544), 0, sx(356), 0)
        p.lineTo(xL, 0)
        p.close()

        p.moveTo(sx(350), C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, CH)
        p.lineTo(sx(350), CH)
        p.curveTo(sx(486), CH, r - CS, 165, r - CS, C / 2)
        p.curveTo(r - CS, C - 165, sx(486), C - CH, sx(350), C - CH)
        p.close()
    })

    add('E', 69, sx(570), (p) => {
        const xL = sb + 10
        const xIn = xL + CS
        const r = sx(516)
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

    add('F', 70, sx(540), (p) => {
        const xL = sb + 10
        const xIn = xL + CS
        const r = sx(494)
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

    add('G', 71, sx(740), (p) => {
        const cx = sx(384)
        const top = C + OV
        const bot = -OV
        const barY = Math.round(C * 0.44)
        p.moveTo(cx, top)
        p.curveTo(sx(546), top, sx(646), C - 108, sx(668), C - 216)
        p.lineTo(sx(578), C - 216)
        p.curveTo(sx(554), C - 138, sx(484), top - CH, cx, top - CH)
        p.curveTo(sx(230), top - CH, sx(154), C - 165, sx(154), C / 2)
        p.curveTo(sx(154), 165, sx(230), bot + CH, cx, bot + CH)
        p.curveTo(sx(508), bot + CH, sx(586), 135, sx(592), barY - CH)
        p.lineTo(sx(398), barY - CH)
        p.lineTo(sx(398), barY)
        p.lineTo(sx(680), barY)
        p.lineTo(sx(680), 0)
        p.lineTo(sx(608), 0)
        p.lineTo(sx(598), 92)
        p.curveTo(sx(550), 22, sx(476), bot, cx, bot)
        p.curveTo(sx(174), bot, sx(64), 155, sx(64), C / 2)
        p.curveTo(sx(64), C - 155, sx(174), top, cx, top)
        p.close()
    })

    add('H', 72, sx(700), (p) => {
        const lL = sb + 10
        const lR = lL + CS
        const rR = sx(700) - sb - 10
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

    add('I', 73, sx(260), (p) => {
        const xL = Math.round((sx(260) - CS) / 2)
        rectCW(p, xL, 0, xL + CS, C)
    })

    add('J', 74, sx(460), (p) => {
        const r = sx(392)
        const xL = r - CS
        p.moveTo(xL, C)
        p.lineTo(r, C)
        p.lineTo(r, 175)
        p.curveTo(r, 55, sx(322), -OV, sx(206), -OV)
        p.curveTo(sx(104), -OV, sx(48), 52, sx(42), 138)
        p.lineTo(sx(130), 138)
        p.curveTo(sx(136), 84, sx(166), CH - 10, sx(216), CH - 10)
        p.curveTo(sx(288), CH - 10, xL, 96, xL, 175)
        p.close()
    })

    add('K', 75, sx(650), (p) => {
        const xL = sb + 10
        const xIn = xL + CS
        const r = sx(600)
        const midY = Math.round(C * 0.48)
        poly(p, [
            [xL, C],
            [xIn, C],
            [xIn, midY + 46],
            [r - CS - 14, C],
            [r, C],
            [sx(320), midY + 14],
            [r + 10, 0],
            [r - CS, 0],
            [sx(246), midY - 26],
            [xIn, midY - 82],
            [xIn, 0],
            [xL, 0],
        ])
    })

    add('L', 76, sx(520), (p) => {
        const xL = sb + 10
        const xIn = xL + CS
        poly(p, [
            [xL, C],
            [xIn, C],
            [xIn, CH],
            [sx(476), CH],
            [sx(476), 0],
            [xL, 0],
        ])
    })

    add('M', 77, sx(830), (p) => {
        const mid = sx(415)
        poly(p, [
            [sb + 8, C],
            [sb + 120, C],
            [mid, 165],
            [sx(830) - sb - 120, C],
            [sx(830) - sb - 8, C],
            [sx(830) - sb - 8, 0],
            [sx(830) - sb - 8 - CS, 0],
            [sx(830) - sb - 8 - CS, C - 160],
            [mid + 38, 0],
            [mid - 38, 0],
            [sb + 8 + CS, C - 160],
            [sb + 8 + CS, 0],
            [sb + 8, 0],
        ])
    })

    add('N', 78, sx(700), (p) => {
        const l = sb + 10
        const r = sx(700) - sb - 10
        poly(p, [
            [l, C],
            [l + 108, C],
            [r - CS, 160],
            [r - CS, C],
            [r, C],
            [r, 0],
            [r - 108, 0],
            [l + CS, C - 160],
            [l + CS, 0],
            [l, 0],
        ])
    })

    add('O', 79, sx(760), (p) => {
        oval(p, sx(380), C / 2, sx(316), C / 2 + OV, { tension: T })
        oval(p, sx(380), C / 2, sx(316) - CS, C / 2 + OV - CH, { tension: T * 0.95, ccw: true })
    })

    add('P', 80, sx(620), (p) => {
        const xL = sb + 10
        const xIn = xL + CS
        const bowlBot = Math.round(C * 0.44)
        const r = sx(560)
        p.moveTo(xL, C)
        p.lineTo(sx(356), C)
        p.curveTo(sx(502), C, r, C - 76, r, Math.round((C + bowlBot) / 2))
        p.curveTo(r, bowlBot + 68, sx(500), bowlBot, sx(356), bowlBot)
        p.lineTo(xIn, bowlBot)
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()

        p.moveTo(sx(348), C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, bowlBot + CH)
        p.lineTo(sx(348), bowlBot + CH)
        p.curveTo(sx(444), bowlBot + CH, r - CS, bowlBot + 110, r - CS, Math.round((C + bowlBot) / 2))
        p.curveTo(r - CS, C - 110, sx(444), C - CH, sx(348), C - CH)
        p.close()
    })

    add('Q', 81, sx(760), (p) => {
        const cx = sx(380)
        const cy = C / 2
        const rx = sx(316)
        const ry = C / 2 + OV
        const kx = rx * T
        const ky = ry * T
        p.moveTo(cx, cy + ry)
        p.curveTo(cx + kx, cy + ry, cx + rx, cy + ky, cx + rx, cy)
        p.curveTo(cx + rx, cy - ky * 0.72, cx + rx * 0.76, cy - ry * 0.72, cx + sx(196), cy - ry + 64)
        p.lineTo(sx(676), -68)
        p.lineTo(sx(580), -68)
        p.lineTo(sx(484), cy - ry + 14)
        p.curveTo(cx + 68, cy - ry, cx + 32, cy - ry, cx, cy - ry)
        p.curveTo(cx - kx, cy - ry, cx - rx, cy - ky, cx - rx, cy)
        p.curveTo(cx - rx, cy + ky, cx - kx, cy + ry, cx, cy + ry)
        p.close()
        oval(p, cx, cy, rx - CS, ry - CH, { tension: T * 0.95, ccw: true })
    })

    add('R', 82, sx(660), (p) => {
        const xL = sb + 10
        const xIn = xL + CS
        const bowlBot = Math.round(C * 0.44)
        const r = sx(560)
        p.moveTo(xL, C)
        p.lineTo(sx(356), C)
        p.curveTo(sx(502), C, r, C - 76, r, Math.round((C + bowlBot) / 2))
        p.curveTo(r, bowlBot + 62, sx(506), bowlBot + 10, sx(426), bowlBot + 2)
        p.lineTo(sx(600), 0)
        p.lineTo(sx(498), 0)
        p.lineTo(sx(336), bowlBot)
        p.lineTo(xIn, bowlBot)
        p.lineTo(xIn, 0)
        p.lineTo(xL, 0)
        p.close()

        p.moveTo(sx(348), C - CH)
        p.lineTo(xIn, C - CH)
        p.lineTo(xIn, bowlBot + CH)
        p.lineTo(sx(348), bowlBot + CH)
        p.curveTo(sx(444), bowlBot + CH, r - CS, bowlBot + 110, r - CS, Math.round((C + bowlBot) / 2))
        p.curveTo(r - CS, C - 110, sx(444), C - CH, sx(348), C - CH)
        p.close()
    })

    add('S', 83, sx(610), (p) => {
        const top = C + OV
        const bot = -OV
        p.moveTo(sx(306), top)
        p.curveTo(sx(460), top, sx(540), C - 85, sx(550), C - 185)
        p.lineTo(sx(460), C - 192)
        p.curveTo(sx(448), top - CH - 12, sx(392), top - CH, sx(306), top - CH)
        p.curveTo(sx(208), top - CH, sx(162), C - 118, sx(162), C - 165)
        p.curveTo(sx(162), C - 230, sx(228), C - 258, sx(338), C - 284)
        p.curveTo(sx(484), C - 318, sx(560), 305, sx(560), 190)
        p.curveTo(sx(560), 58, sx(464), bot, sx(306), bot)
        p.curveTo(sx(144), bot, sx(60), 82, sx(50), 198)
        p.lineTo(sx(142), 206)
        p.curveTo(sx(156), 114, sx(216), CH - 10, sx(308), CH - 10)
        p.curveTo(sx(410), CH - 10, sx(470), 114, sx(470), 188)
        p.curveTo(sx(470), 254, sx(404), 286, sx(286), 314)
        p.curveTo(sx(142), 348, sx(74), 420, sx(74), 528)
        p.curveTo(sx(74), 650, sx(168), top, sx(306), top)
        p.close()
    })

    add('T', 84, sx(580), (p) => {
        const mid = sx(290)
        const xL = mid - CS / 2
        const xR = mid + CS / 2
        poly(p, [
            [36, C],
            [sx(544), C],
            [sx(544), C - CH],
            [xR, C - CH],
            [xR, 0],
            [xL, 0],
            [xL, C - CH],
            [36, C - CH],
        ])
    })

    add('U', 85, sx(700), (p) => {
        const xL = sb + 10
        const r = sx(700) - sb - 10
        const rIn = r - CS
        const bot = -OV
        p.moveTo(xL, C)
        p.lineTo(xL + CS, C)
        p.lineTo(xL + CS, 230)
        p.curveTo(xL + CS, 108, sx(224), bot + CH, sx(350), bot + CH)
        p.curveTo(sx(476), bot + CH, rIn, 108, rIn, 230)
        p.lineTo(rIn, C)
        p.lineTo(r, C)
        p.lineTo(r, 235)
        p.curveTo(r, 68, sx(524), bot, sx(350), bot)
        p.curveTo(sx(176), bot, xL, 68, xL, 235)
        p.close()
    })

    add('V', 86, sx(660), (p) => {
        const mid = sx(330)
        poly(p, [
            [42, C],
            [42 + CS + 8, C],
            [mid, 118],
            [sx(660) - 42 - CS - 8, C],
            [sx(660) - 42, C],
            [mid + 44, 0],
            [mid - 44, 0],
        ])
    })

    add('W', 87, sx(920), (p) => {
        const mid = sx(460)
        poly(p, [
            [40, C],
            [40 + CS + 4, C],
            [sx(264), 148],
            [mid - 42, C],
            [mid + 42, C],
            [sx(656), 148],
            [sx(920) - 40 - CS - 4, C],
            [sx(920) - 40, C],
            [sx(706), 0],
            [sx(620), 0],
            [mid, 450],
            [sx(300), 0],
            [sx(214), 0],
        ])
    })

    add('X', 88, sx(660), (p) => {
        const mid = sx(330)
        const yC = Math.round(C * 0.52)
        poly(p, [
            [48, C],
            [48 + CS + 14, C],
            [mid, yC + 64],
            [sx(660) - 48 - CS - 14, C],
            [sx(660) - 48, C],
            [mid + 54, yC],
            [sx(660) - 38, 0],
            [sx(660) - 38 - CS - 16, 0],
            [mid, yC - 64],
            [38 + CS + 16, 0],
            [38, 0],
            [mid - 54, yC],
        ])
    })

    add('Y', 89, sx(630), (p) => {
        const mid = sx(315)
        const xL = mid - CS / 2
        const xR = mid + CS / 2
        poly(p, [
            [42, C],
            [42 + CS + 10, C],
            [mid, 340],
            [sx(630) - 42 - CS - 10, C],
            [sx(630) - 42, C],
            [xR, 276],
            [xR, 0],
            [xL, 0],
            [xL, 276],
        ])
    })

    add('Z', 90, sx(600), (p) => {
        poly(p, [
            [50, C],
            [sx(550), C],
            [sx(550), C - CH],
            [sx(166), CH],
            [sx(556), CH],
            [sx(556), 0],
            [44, 0],
            [44, CH],
            [sx(428), C - CH],
            [50, C - CH],
        ])
    })

    // =========================================================================
    // CHIFFRES (0–9) — Tabulaires (580)
    // =========================================================================

    add('zero', 48, 580, (p) => {
        oval(p, 290, C / 2, 224, C / 2 + OV, { tension: T })
        oval(p, 290, C / 2, 224 - CS, C / 2 + OV - CH, { tension: T * 0.94, ccw: true })
    })
    add('one', 49, 580, (p) => {
        const xL = 264
        const xR = xL + CS
        poly(p, [
            [126, C - 135],
            [126, C - 56],
            [270, C],
            [xR, C],
            [xR, 0],
            [xL, 0],
            [xL, C - 108],
        ])
    })
    add('two', 50, 580, (p) => {
        const top = C + OV
        p.moveTo(286, top)
        p.curveTo(432, top, 512, C - 78, 512, C - 190)
        p.curveTo(512, C - 285, 442, C - 350, 296, 225)
        p.lineTo(182, CH)
        p.lineTo(518, CH)
        p.lineTo(518, 0)
        p.lineTo(64, 0)
        p.lineTo(64, 76)
        p.lineTo(256, 250)
        p.curveTo(374, 355, 422, C - 255, 422, C - 190)
        p.curveTo(422, C - 112, 366, top - CH, 286, top - CH)
        p.curveTo(202, top - CH, 156, C - 125, 150, C - 208)
        p.lineTo(66, C - 208)
        p.curveTo(74, C - 72, 156, top, 286, top)
        p.close()
    })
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
        p.lineTo(146, 178)
        p.curveTo(154, 102, 206, CH - 10, 284, CH - 10)
        p.curveTo(376, CH - 10, 430, 102, 430, 184)
        p.curveTo(430, 274, 370, mid - 36, 266, mid - 36)
        p.lineTo(222, mid - 36)
        p.lineTo(222, mid + 38)
        p.lineTo(266, mid + 38)
        p.curveTo(356, mid + 38, 414, C - 245, 414, C - 176)
        p.curveTo(414, C - 104, 364, top - CH, 284, top - CH)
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
        p.lineTo(146, 174)
        p.curveTo(156, 102, 208, CH - 10, 286, CH - 10)
        p.curveTo(378, CH - 10, 434, 108, 434, 210)
        p.curveTo(434, 310, 374, mid - 26, 282, mid - 26)
        p.curveTo(222, mid - 26, 178, mid - 4, 152, mid + 24)
        p.lineTo(74, mid + 24)
        p.close()
    })
    add('six', 54, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const bTop = Math.round(C * 0.58)
        p.moveTo(318, top)
        p.curveTo(426, top, 496, C - 64, 506, C - 160)
        p.lineTo(420, C - 160)
        p.curveTo(408, C - 98, 370, top - CH, 314, top - CH)
        p.curveTo(204, top - CH, 154, C - 168, 148, bTop - 42)
        p.curveTo(188, bTop + 18, 248, bTop + 34, 312, bTop + 34)
        p.curveTo(446, bTop + 34, 522, bTop - 64, 522, 206)
        p.curveTo(522, 68, 434, bot, 294, bot)
        p.curveTo(144, bot, 62, 114, 62, C * 0.48)
        p.curveTo(62, C - 120, 158, top, 318, top)
        p.close()
        oval(p, 294, 214, 138, 136, { tension: T * 0.94, ccw: true })
    })
    add('seven', 55, 580, (p) => {
        poly(p, [
            [66, C],
            [522, C],
            [522, C - 76],
            [250, 0],
            [154, 0],
            [422, C - CH],
            [66, C - CH],
        ])
    })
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
        oval(p, 290, Math.round((C + mid) / 2) - 8, 124, 104, { tension: T, ccw: true })
        oval(p, 290, Math.round(mid / 2) + 4, 140, 120, { tension: T, ccw: true })
    })
    add('nine', 57, 580, (p) => {
        const top = C + OV
        const bot = -OV
        const bBot = Math.round(C * 0.42)
        p.moveTo(286, top)
        p.curveTo(436, top, 518, C - 114, 518, C * 0.52)
        p.curveTo(518, 120, 422, bot, 262, bot)
        p.curveTo(154, bot, 84, 64, 74, 160)
        p.lineTo(160, 160)
        p.curveTo(172, 98, 210, CH, 266, CH)
        p.curveTo(376, CH, 426, 168, 432, bBot + 42)
        p.curveTo(392, bBot - 18, 332, bBot - 34, 268, bBot - 34)
        p.curveTo(134, bBot - 34, 58, bBot + 64, 58, C - 206)
        p.curveTo(58, C - 68, 146, top, 286, top)
        p.close()
        oval(p, 286, C - 214, 138, 136, { tension: T * 0.94, ccw: true })
    })

    // =========================================================================
    // PONCTUATION & SYMBOLES DEV/UI
    // =========================================================================

    add('period', 46, 250, (p) => drawDot(p, 125, S * 0.52, S * 1.04))
    add('comma', 44, 250, (p) => poly(p, [[92, S], [92 + S, S], [92 + S, -10], [110, -108], [56, -108], [92, 0]]))
    add('colon', 58, 250, (p) => {
        drawDot(p, 125, S * 0.52, S * 1.04)
        drawDot(p, 125, X - S * 0.52, S * 1.04)
    })
    add('semicolon', 59, 250, (p) => {
        drawDot(p, 125, X - S * 0.52, S * 1.04)
        poly(p, [[92, S], [92 + S, S], [92 + S, -10], [110, -108], [56, -108], [92, 0]])
    })
    add('exclam', 33, 270, (p) => {
        rectCW(p, 97, 162, 97 + CS, C)
        drawDot(p, 97 + CS / 2, S * 0.52, S * 1.04)
    })
    add('question', 63, 510, (p) => {
        const top = C + OV
        p.moveTo(256, top)
        p.curveTo(394, top, 464, C - 72, 464, C - 178)
        p.curveTo(464, C - 275, 394, C - 335, 300, 290)
        p.lineTo(300, 175)
        p.lineTo(216, 175)
        p.lineTo(216, 330)
        p.curveTo(216, 390, 266, 420, 326, 456)
        p.curveTo(364, 480, 380, C - 210, 380, C - 176)
        p.curveTo(380, C - 106, 330, top - CH, 256, top - CH)
        p.curveTo(180, top - CH, 140, C - 115, 134, C - 188)
        p.lineTo(54, C - 188)
        p.curveTo(62, C - 66, 140, top, 256, top)
        p.close()
        drawDot(p, 258, S * 0.52, S * 1.04)
    })
    add('hyphen', 45, 370, (p) => rectCW(p, 54, Math.round(X * 0.45), 316, Math.round(X * 0.45) + H))
    add('underscore', 95, 500, (p) => rectCW(p, 20, -140, 480, -140 + H))
    add('slash', 47, 410, (p) => poly(p, [[290, C + 20], [374, C + 20], [122, -110], [38, -110]]))
    add('plus', 43, 560, (p) => {
        const cx = 280, cy = Math.round(C * 0.44), arm = 195, t = Math.round(H / 2)
        poly(p, [[cx - t, cy + arm], [cx + t, cy + arm], [cx + t, cy + t], [cx + arm, cy + t], [cx + arm, cy - t], [cx + t, cy - t], [cx + t, cy - arm], [cx - t, cy - arm], [cx - t, cy - t], [cx - arm, cy - t], [cx - arm, cy + t], [cx - t, cy + t]])
    })
    add('equal', 61, 560, (p) => {
        const cy = Math.round(C * 0.44)
        rectCW(p, 85, cy + 54, 475, cy + 54 + H)
        rectCW(p, 85, cy - 54 - H, 475, cy - 54)
    })
    add('percent', 37, 760, (p) => {
        poly(p, [[536, C], [618, C], [224, 0], [142, 0]])
        oval(p, 184, C - 148, 122, 142, { tension: T })
        oval(p, 184, C - 148, 58, 78, { tension: T, ccw: true })
        oval(p, 576, 148, 122, 142, { tension: T })
        oval(p, 576, 148, 58, 78, { tension: T, ccw: true })
    })
    add('parenleft', 40, 330, (p) => {
        p.moveTo(216, C + 20)
        p.lineTo(286, C + 20)
        p.curveTo(184, C - 140, 158, C / 2 - 40, 158, C / 2 - 40)
        p.curveTo(158, C / 2 - 40, 184, 60, 286, -140)
        p.lineTo(216, -140)
        p.curveTo(106, 45, 76, C / 2 - 40, 76, C / 2 - 40)
        p.curveTo(76, C / 2 - 40, 106, C - 125, 216, C + 20)
        p.close()
    })
    add('parenright', 41, 330, (p) => {
        p.moveTo(46, C + 20)
        p.lineTo(116, C + 20)
        p.curveTo(226, C - 125, 256, C / 2 - 40, 256, C / 2 - 40)
        p.curveTo(256, C / 2 - 40, 226, 45, 116, -140)
        p.lineTo(46, -140)
        p.curveTo(148, 60, 174, C / 2 - 40, 174, C / 2 - 40)
        p.curveTo(174, C / 2 - 40, 148, C - 140, 46, C + 20)
        p.close()
    })
    add('ampersand', 38, 650, (p) => {
        const top = C + 10, bot = -OV
        p.moveTo(286, top)
        p.curveTo(396, top, 464, C - 55, 464, C - 150)
        p.curveTo(464, C - 235, 412, C - 282, 332, 368)
        p.lineTo(454, 222)
        p.lineTo(502, 298)
        p.lineTo(584, 298)
        p.lineTo(510, 152)
        p.lineTo(620, 0)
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
    add('at', 64, 880, (p) => {
        const cx = 440, cy = 340, rx = 382, ry = 385
        p.moveTo(cx, cy + ry)
        p.curveTo(cx + rx * 0.65, cy + ry, cx + rx, cy + ry * 0.62, cx + rx, cy + 20)
        p.curveTo(cx + rx, cy - 175, cx + 260, cy - 210, cx + 160, cy - 210)
        p.curveTo(cx + 100, cy - 210, cx + 70, cy - 172, cx + 68, cy - 135)
        p.curveTo(cx + 38, cy - 188, cx - 10, cy - 210, cx - 64, cy - 210)
        p.curveTo(cx - 175, cy - 210, cx - 235, cy - 115, cx - 235, cy)
        p.curveTo(cx - 235, cy + 125, cx - 165, cy + 205, cx - 50, cy + 205)
        p.curveTo(cx + 22, cy + 205, cx + 65, cy + 175, cx + 88, cy + 130)
        p.lineTo(cx + 96, cy + 190)
        p.lineTo(cx + 174, cy + 190)
        p.lineTo(cx + 146, cy - 75)
        p.curveTo(cx + 140, cy - 128, cx + 160, cy - 142, cx + 188, cy - 142)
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
        oval(p, cx - 32, cy - 2, 120, 136, { tension: T, ccw: true })
    })

    return glyphs
}
