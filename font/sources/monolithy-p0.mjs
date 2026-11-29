import { GEIST_MASTERS, getMonorityGeistGlyphs } from './monority-geist.mjs'
import { createGlyph, oval, poly, rectCW, strokeSpineCW } from './metrics.mjs'

/**
 * Monolithy — Phase 0 (Planche comparative A / B / C)
 * Concept « Section » : monolithe tranché par un plan unique (angle dérivé de la grille 60°/120° du logo).
 * - A (Calm)     : angle 10°, squircle 0.70, pli discret, sans entaille
 * - B (Standard) : angle 20°, squircle 0.75, pli franc, sans entaille
 * - C (Severe)   : angle 30° (normale à 60° du logo), squircle 0.80, pli marqué + entailles en Bold
 */
export const P0_VARIANTS = [
    {
        id: 'A',
        label: 'A · Calm (Monolithe froid)',
        desc: 'Coupe 10° · squircle 0.70 · pli discret · lisibilité texte optimale',
        cutAngle: 10,
        squircleT: 0.70,
        seamRatio: 0.22,
        slit: false,
        triadNotch: 0.16,
    },
    {
        id: 'B',
        label: 'B · Standard (Section 20°)',
        desc: 'Coupe 20° · squircle 0.75 · pli architectural net · équilibre UI / Display',
        cutAngle: 20,
        squircleT: 0.75,
        seamRatio: 0.34,
        slit: false,
        triadNotch: 0.28,
    },
    {
        id: 'C',
        label: 'C · Severe (Tranchant 30° + entailles)',
        desc: 'Coupe 30° (grille logo 60°) · squircle 0.80 · pli profond · entailles en Bold',
        cutAngle: 30,
        squircleT: 0.80,
        seamRatio: 0.44,
        slit: true,
        triadNotch: 0.40,
    },
]

export const P0_WEIGHTS = [
    {
        ...GEIST_MASTERS.light,
        styleName: 'Regular',
        weight: 400,
        xHeight: 556,
        stem: 86,
        hBar: 76,
        capStem: 92,
        capBar: 80,
        tension: 0.72,
    },
    {
        ...GEIST_MASTERS.bold,
        styleName: 'Bold',
        weight: 700,
        xHeight: 564,
        stem: 132,
        hBar: 112,
        capStem: 142,
        capBar: 118,
        tension: 0.76,
    },
]

export function getMonolithyP0Glyphs(weightCfg, variant) {
    const baseGlyphs = getMonorityGeistGlyphs(weightCfg)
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
    const isBold = weightCfg.weight >= 650
    const useSlit = variant.slit && isBold
    const T = variant.squircleT
    const tanA = Math.tan((variant.cutAngle * Math.PI) / 180)
    const cut = (thick) => Math.round(thick * tanA)
    const diagW = (dx, dy, thick) => Math.round((thick * Math.hypot(dx, dy)) / Math.max(1, Math.abs(dy)))
    const slitGap = Math.max(18, Math.round(H * 0.24))

    const overrides = new Map()
    const setGlyph = (name, unicode, advanceWidth, buildFn) => {
        overrides.set(name, createGlyph(name, unicode, advanceWidth, buildFn))
    }

    // Helper : pli de coffrage (Seam) sur arche n/m/h/u
    const drawSectionArch = (p, xL, r, hasAsc = false) => {
        const xIn = xL + S
        const top = X + OV
        const seamY = Math.round(X * 0.72) - Math.round(S * variant.seamRatio)
        const seamInX = xIn - Math.round(S * Math.min(0.28, variant.seamRatio * 0.55))
        const yTurn = Math.round(X * 0.58)
        const peak = Math.round(xIn + (r - xIn) * 0.50)
        const inPeak = peak - Math.round(S * 0.08)
        const kY = (top - yTurn) * T
        const inKY = (top - H - yTurn) * T

        p.moveTo(xL, hasAsc ? asc : X)
        p.lineTo(xIn, hasAsc ? asc : X)
        p.lineTo(xIn, seamY + Math.round(S * 0.22))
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

    // -------------------------------------------------------------------------
    // CAPITALES PILOTES (H, O, M, N, R, G, C, S, T, L, I, Y)
    // -------------------------------------------------------------------------

    // H : monolithe pur avec encoche de coffrage subtile en Severe
    setGlyph('H', 72, 690, (p) => {
        const lL = 68, lR = lL + CS
        const rR = 622, rL = rR - CS
        const midY = Math.round(C * 0.52)
        const h2 = Math.round(CH / 2)
        if (useSlit) {
            rectCW(p, lL, 0, lR, C)
            rectCW(p, rL, 0, rR, C)
            poly(p, [
                [lR + slitGap, midY + h2],
                [rL - slitGap, midY + h2],
                [rL - slitGap, midY - h2],
                [lR + slitGap, midY - h2],
            ])
        } else {
            poly(p, [
                [lL, C], [lR, C], [lR, midY + h2], [rL, midY + h2], [rL, C], [rR, C],
                [rR, 0], [rL, 0], [rL, midY - h2], [lR, midY - h2], [lR, 0], [lL, 0],
            ])
        }
    })

    // O : monolithe squircle tendu (fenêtre architecturale)
    setGlyph('O', 79, 730, (p) => {
        const cx = 365, cy = C / 2
        const rx = 298, ry = C / 2 + OV
        oval(p, cx, cy, rx, ry, { tension: T })
        oval(p, cx, cy, rx - CS, ry - CH, { tension: Math.min(0.84, T + 0.02), ccw: true })
    })

    // M : jambes verticales + V central inspiré de la Triade 60°/120° du logo
    setGlyph('M', 77, 810, (p) => {
        const lL = 64, lR = lL + CS
        const rR = 746, rL = rR - CS
        const mid = 405
        const apexBot = Math.round(C * (0.14 + variant.triadNotch * 0.18))
        const apexW = Math.round(CS * 0.55)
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
            [rL, notchY - Math.round(CS * variant.triadNotch)],
            [mid + Math.round(apexW / 2), apexBot],
            [mid - Math.round(apexW / 2), apexBot],
            [lR, notchY - Math.round(CS * variant.triadNotch)],
            [lR, 0],
            [lL, 0],
        ])
    })

    // N : diagonale tranchante + coupes nettes
    setGlyph('N', 78, 700, (p) => {
        const lL = 68, lR = lL + CS
        const rR = 632, rL = rR - CS
        const sw = diagW(rR - lL - CS, C, CS * 0.94)
        poly(p, [
            [lL, C], [lL + sw, C], [rL, Math.round(CH * 1.35)],
            [rL, C], [rR, C], [rR, 0], [rR - sw, 0],
            [lR, C - Math.round(CH * 1.35)], [lR, 0], [lL, 0],
        ])
    })

    // R : bol squircle + jambe droite oblique TRANCHÉE (zéro courbe molle) + entaille en Severe
    setGlyph('R', 82, 650, (p) => {
        const xL = 68, xIn = xL + CS
        const bowlBot = Math.round(C * 0.44)
        const r = 556
        const legW = diagW(590 - 332, bowlBot, CS * 0.96)
        const midB = Math.round((C + bowlBot) / 2)
        const kB = ((C - bowlBot) / 2) * T
        const cB = cut(CS)

        if (useSlit) {
            // Fût gauche séparé par une entaille horizontale en bas du bol
            rectCW(p, xL, 0, xIn, C)
            p.moveTo(xIn + slitGap, C)
            p.lineTo(352, C)
            p.curveTo(352 + (r - 352) * T, C, r, midB + kB, r, midB)
            p.curveTo(r, midB - kB, 352 + (r - 352) * T, bowlBot, 412, bowlBot)
            p.lineTo(596, 0)
            p.lineTo(596 - legW, 0)
            p.lineTo(324, bowlBot)
            p.lineTo(xIn + slitGap, bowlBot)
            p.lineTo(xIn + slitGap, bowlBot + CH)
            p.lineTo(346, bowlBot + CH)
            p.curveTo(346 + (r - CS - 346) * T, bowlBot + CH, r - CS, midB - (kB - CH * 0.6), r - CS, midB)
            p.curveTo(r - CS, midB + (kB - CH * 0.6), 346 + (r - CS - 346) * T, C - CH, 346, C - CH)
            p.lineTo(xIn + slitGap, C - CH)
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
            p.curveTo(346 + (r - CS - 346) * T, bowlBot + CH, r - CS, midB - (kB - CH * 0.6), r - CS, midB)
            p.curveTo(r - CS, midB + (kB - CH * 0.6), 346 + (r - CS - 346) * T, C - CH, 346, C - CH)
            p.close()
        }
    })

    // G : squircle + coupe-plan à l'angle exact + barre horizontale d'État (sans éperon)
    setGlyph('G', 71, 725, (p) => {
        const cx = 374, cy = C / 2
        const l = 62, r = 666
        const top = C + OV, bot = -OV
        const ry = C / 2 + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + CS, inR = r - CS
        const inKx = (cx - inL) * T, inKy = (ry - CH) * T
        const barY = Math.round(C * 0.44)
        const cTop = cut(CS)
        const cBar = cut(CH)

        p.moveTo(cx, top)
        p.curveTo(cx + (r - cx) * T * 0.92, top, r, cy + ky * 0.85, r - 8, C - 196)
        p.lineTo(inR - 8, C - 196 - cTop)
        p.curveTo(inR - 12, cy + inKy * 0.82, cx + (inR - cx) * T * 0.88, top - CH, cx, top - CH)
        p.curveTo(cx - inKx, top - CH, inL, cy + inKy, inL, cy)
        p.curveTo(inL, cy - inKy, cx - inKx, bot + CH, cx, bot + CH)
        p.curveTo(cx + (inR - cx) * T * 0.9, bot + CH, inR, 128, inR, barY - CH)
        p.lineTo(382, barY - CH)
        p.lineTo(382 + cBar, barY)
        p.lineTo(r, barY)
        p.lineTo(r, 0)
        p.lineTo(inR, 0)
        p.lineTo(inR, 76)
        p.curveTo(inR - 36, 16, cx + (r - cx) * 0.42, bot, cx, bot)
        p.curveTo(cx - kx, bot, l, cy - ky, l, cy)
        p.curveTo(l, cy + ky, cx - kx, top, cx, top)
        p.close()
    })

    // C : squircle + coupes-plan symétriques à cutAngle
    setGlyph('C', 67, 670, (p) => {
        const cx = 368, cy = C / 2
        const l = 62, r = 618
        const top = C + OV, bot = -OV
        const ry = C / 2 + OV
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

    // T : barre d'État aux extrémités coupées au plan
    setGlyph('T', 84, 600, (p) => {
        const mid = 300
        const xL = Math.round(mid - CS / 2), xR = xL + CS
        const cBar = cut(CH)
        poly(p, [
            [36 + cBar, C], [564, C], [564 - cBar, C - CH],
            [xR, C - CH], [xR, 0], [xL, 0], [xL, C - CH], [36, C - CH],
        ])
    })

    // L : coupe-plan sur le pied
    setGlyph('L', 76, 520, (p) => {
        const xL = 70, xR = xL + CS
        const cBar = cut(CH)
        poly(p, [
            [xL, C], [xR, C], [xR, CH], [478, CH], [478 - cBar, 0], [xL, 0],
        ])
    })

    // Y : coupe-plan sur les bras
    setGlyph('Y', 89, 630, (p) => {
        const mid = 315, xL = Math.round(mid - CS / 2), xR = xL + CS
        const joinY = Math.round(C * 0.42)
        const sw = diagW(250, C - joinY, CS * 0.94)
        poly(p, [
            [44, C], [44 + sw, C], [mid, joinY + Math.round(CH * 0.85)],
            [586 - sw, C], [586, C], [xR, joinY], [xR, 0], [xL, 0], [xL, joinY],
        ])
    })

    // -------------------------------------------------------------------------
    // MINUSCULES PILOTES (n, o, a, e, s, c, r, t, f, g, h, m, u)
    // -------------------------------------------------------------------------

    setGlyph('n', 110, 560, (p) => drawSectionArch(p, 62, 498, false))
    setGlyph('h', 104, 560, (p) => drawSectionArch(p, 62, 498, true))

    // o : monolithe squircle
    setGlyph('o', 111, 560, (p) => {
        const cx = 280, cy = X / 2
        const rx = 228, ry = X / 2 + OV
        oval(p, cx, cy, rx, ry, { tension: T })
        oval(p, cx, cy, rx - S, ry - H, { tension: Math.min(0.84, T + 0.02), ccw: true })
    })

    // a : double étage architectural (A/B) ou simple étage anguleux + entaille (C Bold)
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
        const hookTop = X - Math.round(H * 0.95)
        const hookBot = hookTop - Math.round(H * 0.48)

        if (useSlit) {
            // Version Severe Bold : simple étage monolithe avec fût coupé net + entaille basse
            const cy = X / 2, ry = cy + OV
            const cx = (l + xIn) / 2
            const kx = (cx - l) * T, ky = ry * T
            rectCW(p, xIn, 0, r, X)
            p.moveTo(xIn - slitGap, X)
            p.lineTo(cx, top)
            p.curveTo(cx - kx, top, l, cy + ky, l, cy)
            p.curveTo(l, cy - ky, cx - kx, bot, cx, bot)
            p.lineTo(xIn - slitGap, bot)
            p.lineTo(xIn - slitGap, bot + H)
            p.lineTo(cx, bot + H)
            p.curveTo(cx - (cx - (l + S)) * T, bot + H, l + S, cy - (ry - H) * T, l + S, cy)
            p.curveTo(l + S, cy + (ry - H) * T, cx - (cx - (l + S)) * T, top - H, cx, top - H)
            p.lineTo(xIn - slitGap, top - H)
            p.close()
        } else {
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
        }
    })

    // e : squircle + coupe-plan sur le terminal bas + entaille horizontale en Severe Bold
    setGlyph('e', 101, 550, (p) => {
        const l = 54, r = 496
        const cx = (l + r) / 2
        const top = X + OV, bot = -OV
        const cy = X / 2, ry = cy + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + S, inR = r - S
        const inKx = (cx - inL) * T
        const barY = Math.round(X * 0.48)
        const cTerm = cut(S)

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

    // c : squircle + coupe-plan à cutAngle
    setGlyph('c', 99, 505, (p) => {
        const l = 54, r = 458, cx = 276
        const top = X + OV, bot = -OV
        const cy = X / 2, ry = cy + OV
        const kx = (cx - l) * T, ky = ry * T
        const inL = l + S, inR = r - S
        const inKx = (cx - inL) * T, inKy = (ry - H) * T
        const ap = 148
        const cTerm = cut(S)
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

    // s : épine tendue + terminaisons coupées au plan
    setGlyph('s', 115, 490, (p) => {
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
            { p0: [rX, X - 126], p1: [rX, top - (top - (X - 126)) * (1 - T)], p2: [cx + kx * 0.9, top], p3: [cx, top] },
            { p0: [cx, top], p1: [cx - kx * 0.95, top], p2: [lX, top - (top - topCY) * (1 - T)], p3: [lX, topCY] },
            { p0: [lX, topCY], p1: [lX, midY + 42], p2: [rX + 6, midY - 42], p3: [rX + 6, botCY] },
            { p0: [rX + 6, botCY], p1: [rX + 6, bot + (botCY - bot) * (1 - T)], p2: [cx + kx * 0.95, bot], p3: [cx, bot] },
            { p0: [cx, bot], p1: [cx - kx * 0.9, bot], p2: [lX - 4, bot + (136 - bot) * (1 - T)], p3: [lX - 4, 136] },
        ]
        strokeSpineCW(p, segs, (_t, nx) => (H * 0.49) * (1 - Math.abs(nx)) + (S * 0.46) * Math.abs(nx))
    })

    // t : sommet, barre et pied coupés au même angle cutAngle
    setGlyph('t', 116, 365, (p) => {
        const xL = 122, xR = xL + S
        const top = C - 48, barR = 338
        const cTop = cut(S)
        const cBar = cut(H)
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

    // r : pli + terminal coupé au plan
    setGlyph('r', 114, 365, (p) => {
        const xL = 62, xIn = xL + S, r = 344
        const top = X + OV, archW = r - xIn
        const seamY = Math.round(X * 0.72) - Math.round(S * variant.seamRatio * 0.7)
        const seamX = xIn - Math.round(S * Math.min(0.24, variant.seamRatio * 0.45))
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

    // g : simple étage monolithe, queue coupée à la lame (sans boucle)
    setGlyph('g', 103, 560, (p) => {
        const l = 54, r = 502, xIn = r - S
        const top = X + OV, bot = -OV
        const cy = X / 2, ry = cy + OV
        const cx = (l + xIn) / 2
        const kx = (cx - l) * T, ky = ry * T
        const cTail = cut(H)
        const tailY = desc + 16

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

        oval(p, cx, cy, Math.max(38, (xIn - (l + S)) / 2), ry - H, { tension: Math.min(0.84, T + 0.02), ccw: true })
    })

    // -------------------------------------------------------------------------
    // CHIFFRES PILOTES (0, 1, 7) + & @
    // -------------------------------------------------------------------------

    setGlyph('zero', 48, 580, (p) => {
        const rx = Math.round(202 - (CS - 64) * 0.08)
        const strokeX = Math.round(CS * 0.92)
        const strokeY = Math.round(CH * 0.92)
        oval(p, 290, C / 2, rx, C / 2 + OV, { tension: T })
        oval(p, 290, C / 2, rx - strokeX, C / 2 + OV - strokeY, { tension: Math.min(0.84, T + 0.02), ccw: true })
        if (useSlit) {
            // Diagonale-lame signature en Severe Bold
            const sw = Math.round(CS * 0.42)
            poly(p, [
                [290 + rx - strokeX - 6, C / 2 + 120],
                [290 + rx - strokeX - 6, C / 2 + 120 - sw],
                [290 - rx + strokeX + 6, C / 2 - 120],
                [290 - rx + strokeX + 6, C / 2 - 120 + sw],
            ])
        }
    })

    // 1 : drapeau en entaille tranchée au plan
    setGlyph('one', 49, 580, (p) => {
        const xL = Math.round(290 - CS * 0.25), xR = xL + CS
        const cFlag = cut(CH)
        poly(p, [
            [114, C - 128 - cFlag],
            [114, C - 48 - cFlag],
            [xL + 4, C],
            [xR, C],
            [xR, 0],
            [xL, 0],
            [xL, C - 112],
        ])
    })

    // 7 : barre d'État épaisse coupée au plan + diagonale nette
    setGlyph('seven', 55, 580, (p) => {
        const barEnd = 524
        const cBar = cut(CH)
        const sw = diagW(barEnd - 150, C, CS * 0.96)
        poly(p, [
            [64 + cBar, C],
            [barEnd, C],
            [barEnd, C - CH],
            [150 + sw, 0],
            [150, 0],
            [barEnd - sw, C - CH],
            [64, C - CH],
        ])
    })

    // & : hybride architectural (plans droits + squircle + coupe-plan)
    setGlyph('ampersand', 38, 640, (p) => {
        const top = C + 10, bot = -OV
        const cArm = cut(CH)
        p.moveTo(280, top)
        p.curveTo(394, top, 458, C - 50, 458, C - 148)
        p.curveTo(458, C - 235, 404, C - 282, 326, 368)
        p.lineTo(448, 224)
        p.lineTo(494, 304)
        p.lineTo(582, 304)
        p.lineTo(582 - cArm, 240)
        p.lineTo(506, 152)
        p.lineTo(612, 0)
        p.lineTo(504, 0)
        p.lineTo(450, 78)
        p.curveTo(398, 16, 334, bot, 244, bot)
        p.curveTo(118, bot, 52, 72, 52, 186)
        p.curveTo(52, 274, 102, 330, 178, 376)
        p.curveTo(134, 434, 118, 478, 118, 536)
        p.curveTo(118, 646, 188, top, 280, top)
        p.close()

        // Contre-poinçon haut anguleux (Triade)
        p.moveTo(280, top - CH)
        p.curveTo(224, top - CH, 198, C - 108, 198, C - 152)
        p.curveTo(198, C - 204, 226, C - 242, 278, 412)
        p.curveTo(338, 456, 372, C - 204, 372, C - 150)
        p.curveTo(372, C - 104, 336, top - CH, 280, top - CH)
        p.close()

        // Contre-poinçon bas
        p.moveTo(216, 326)
        p.curveTo(158, 290, 136, 242, 136, 186)
        p.curveTo(136, 114, 186, CH, 254, CH)
        p.curveTo(318, CH, 366, 102, 402, 148)
        p.close()
    })

    // @ : monolithe squircle + coupe-plan terminale
    setGlyph('at', 64, 860, (p) => {
        const cx = 430, cy = 340, rx = 372, ry = 385
        const kX = rx * T, kY = ry * T
        const cEnd = cut(CH)
        p.moveTo(cx, cy + ry)
        p.curveTo(cx + kX, cy + ry, cx + rx, cy + kY, cx + rx, cy + 20)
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
        p.curveTo(cx + 252, cy - 142, cx + rx - 64, cy - 82, cx + rx - 64, cy + 20)
        p.curveTo(cx + rx - 64, cy + kY * 0.85, cx + kX * 0.85, cy + ry - 60, cx, cy + ry - 60)
        p.curveTo(cx - kX * 0.85, cy + ry - 60, cx - rx + 64, cy + kY * 0.85, cx - rx + 64, cy)
        p.curveTo(cx - rx + 64, cy - kY * 0.85, cx - kX * 0.85, cy - ry + 60, cx, cy - ry + 60)
        p.curveTo(cx + 132, cy - ry + 60, cx + 220, cy - ry + 95, cx + 288, cy - ry + 138)
        p.lineTo(cx + 318 - cEnd, cy - ry + 82)
        p.curveTo(cx + 240, cy - ry + 24, cx + 138, cy - ry, cx, cy - ry)
        p.curveTo(cx - kX, cy - ry, cx - rx, cy - kY, cx - rx, cy)
        p.curveTo(cx - rx, cy + kY, cx - kX, cy + ry, cx, cy + ry)
        p.close()
        oval(p, cx - 30, cy - 2, 118, 136, { tension: T, ccw: true })
    })

    return baseGlyphs.map((g) => overrides.get(g.name) || g)
}
