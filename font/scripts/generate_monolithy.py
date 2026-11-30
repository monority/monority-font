#!/opt/fonts/build/bin/python3
"""
Monolithy v2 — Moteur Géométrique Analytique Multi-Master UFO v3
Calibrage métrique hybride (proportions & rythme Geist / Inter) + contours 100 % propriétaires :
- Masters strictement compatibles : Regular (400) & Bold (700)
- Contraste adaptatif (14% en Regular -> 22% en Bold) + chasse dynamique par complexité (+2.5% à +12%)
- Superellipses compensées à 45° (K=0.62/0.63 ext, K_IN=0.56/0.54 int)
- Intersections analytiques exactes pour toutes les diagonales (y, v, w, x, k, K, A, V, W, X, Y, Z, M, N)
- Amincissement optique aux jonctions fût/arche (n, m, h, u, b, d, p, q, a, r)
- Bézier strict-extrema sur s et S (zéro échantillonnage / fit_cubics)
- Chiffres tabulaires fixes 620u (400..700)
"""
import math
import plistlib
from pathlib import Path
from fontTools.ufoLib.glifLib import writeGlyphToString

SOURCES_DIR = Path(__file__).resolve().parents[1] / "sources"

MASTERS = [
    {
        "ufo_name": "Monolithy-Regular.ufo",
        "styleName": "Regular",
        "weight": 400,
        "t": 0.0,
        "CAP": 712,
        "XH": 532,
        "ASC": 752,
        "DESC": -212,
        "OV": 14,
        "S": 86,
        "H": 74,
        "CS": 92,
        "CH": 78,
        "K": 0.615,
        "K_IN": 0.565,
        "SB_CS": 86,   # Cap straight (H, E, I, M, N)
        "SB_CR": 46,   # Cap round (O, C, G, Q)
        "SB_LS": 76,   # Lowercase straight (n, m, h, u, r, b-L, d-R)
        "SB_LR": 44,   # Lowercase round (o, e, c, s, b-R, d-L)
        "THIN": 0.14,  # Optical junction thinning ratio
    },
    {
        "ufo_name": "Monolithy-Bold.ufo",
        "styleName": "Bold",
        "weight": 700,
        "t": 1.0,
        "CAP": 712,
        "XH": 540,
        "ASC": 752,
        "DESC": -212,
        "OV": 16,
        "S": 146,
        "H": 114,
        "CS": 154,
        "CH": 120,
        "K": 0.625,
        "K_IN": 0.540,
        "SB_CS": 70,
        "SB_CR": 40,
        "SB_LS": 62,
        "SB_LR": 36,
        "THIN": 0.24,
    },
]


def R(v):
    return int(round(v))


def lerp(a, b, t):
    return a + (b - a) * t


def diag_w(dx, dy, thick):
    return thick * math.hypot(dx, dy) / max(1.0, abs(dy))


def line_intersect(p1, p2, p3, p4):
    """Intersection exacte de deux droites (p1->p2) et (p3->p4)."""
    x1, y1 = p1
    x2, y2 = p2
    x3, y3 = p3
    x4, y4 = p4
    den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    if abs(den) < 1e-6:
        return ((x2 + x3) * 0.5, (y2 + y3) * 0.5)
    px = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / den
    py = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / den
    return (px, py)


def signed_area_pts(pts):
    area = 0.0
    for i in range(len(pts)):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % len(pts)]
        area += x1 * y2 - x2 * y1
    return area * 0.5


def normalize_segment_types(contour):
    n = len(contour)
    out = []
    for i, p in enumerate(contour):
        if p[0] == "off":
            out.append(("off", R(p[1]), R(p[2])))
        else:
            prev = contour[(i - 1) % n]
            out.append(("curve" if prev[0] == "off" else "line", R(p[1]), R(p[2])))
    return out


def reverse_contour(contour):
    on_indices = [i for i, p in enumerate(contour) if p[0] != "off"]
    n = len(contour)
    segs = []
    for idx, i0 in enumerate(on_indices):
        i1 = on_indices[(idx + 1) % len(on_indices)]
        offs = []
        j = (i0 + 1) % n
        while j != i1:
            offs.append(contour[j])
            j = (j + 1) % n
        segs.append((contour[i0], offs, contour[i1]))
    rev_segs = [(p1, list(reversed(offs)), p0) for p0, offs, p1 in reversed(segs)]
    out = []
    for idx, (p_start, offs, _p_end) in enumerate(rev_segs):
        prev_offs = rev_segs[idx - 1][1]
        out.append(("curve" if prev_offs else "line", p_start[1], p_start[2]))
        out.extend(offs)
    return out


def ensure_winding(contour, ccw=True):
    contour = normalize_segment_types(contour)
    pts = [(p[1], p[2]) for p in contour if p[0] != "off"]
    area = signed_area_pts(pts)
    if (ccw and area < 0) or (not ccw and area > 0):
        return normalize_segment_types(reverse_contour(contour))
    return contour


def make_poly(pts, ccw=True):
    area = signed_area_pts(pts)
    if (ccw and area < 0) or (not ccw and area > 0):
        pts = list(reversed(pts))
    return [("line", R(x), R(y)) for x, y in pts]


def make_rect(x1, y1, x2, y2, ccw=True):
    return make_poly([(x1, y1), (x2, y1), (x2, y2), (x1, y2)], ccw=ccw)


def make_oval(cx, cy, rx, ry, k, ccw=True):
    kx, ky = rx * k, ry * k
    pts = [
        ("curve", cx, cy + ry),
        ("off", cx - kx, cy + ry),
        ("off", cx - rx, cy + ky),
        ("curve", cx - rx, cy),
        ("off", cx - rx, cy - ky),
        ("off", cx - kx, cy - ry),
        ("curve", cx, cy - ry),
        ("off", cx + kx, cy - ry),
        ("off", cx + rx, cy - ky),
        ("curve", cx + rx, cy),
        ("off", cx + rx, cy + ky),
        ("off", cx + kx, cy + ry),
    ]
    return ensure_winding(pts, ccw=ccw)


def make_clean_s(adv, y_bot, y_top, sb_top, sb_bot, S, H, K, K_IN, t):
    """
    Courbe en S 100 % analytique à extrema stricts (16 on-curves, zéro fit_cubics).
    Topologie identique Regular / Bold -> peignes de courbure fluides et zéro bosse.
    """
    cx = adv * 0.5
    h_tot = y_top - y_bot
    mid_y = y_bot + h_tot * 0.515

    # Bornes horizontales (haut légèrement plus étroit que le bas pour stabilité optique)
    xL_top = sb_top + 6
    xR_top = adv - sb_top - 4
    xL_bot = sb_bot
    xR_bot = adv - sb_bot

    # Épaisseur de la colonne vertébrale (spine) calibrée pour garder les boucles ouvertes en Bold
    spine_h = H * lerp(1.02, 0.94, t)
    # Ouvertures terminales propres à 90° (ouvertes et légères)
    top_term_y = y_top - h_tot * lerp(0.225, 0.235, t)
    bot_term_y = y_bot + h_tot * lerp(0.235, 0.245, t)

    # Centres Y des boucles supérieure et inférieure (extrema gauche/droite)
    y_upper_ext = mid_y + (y_top - mid_y) * 0.49
    y_lower_ext = y_bot + (mid_y - y_bot) * 0.49

    # Épaisseurs latérales des boucles (légèrement plus fines que S pour éviter l'empâtement)
    s_side = S * lerp(0.96, 0.94, t)
    xL_top_in = xL_top + s_side
    xR_bot_in = xR_bot - s_side
    xR_top_in = xR_top - s_side * 0.92
    xL_bot_in = xL_bot + s_side * 0.92

    # Spine points (haute et basse face de la diagonale centrale)
    sp_top_y = mid_y + spine_h * 0.48
    sp_bot_y = mid_y - spine_h * 0.48

    # Contrôles d'extrema stricts
    k_ext = K * 0.96
    k_in = K_IN * 0.96

    # Parcours continu CCW depuis terminaison haute droite extérieure
    pts = [
        # 1. Terminaison haute droite (ext -> sommet haut)
        ("line", xR_top, top_term_y),
        ("off", xR_top, top_term_y + (y_top - top_term_y) * k_ext),
        ("off", cx + (xR_top - cx) * k_ext, y_top),
        ("curve", cx, y_top),

        # 2. Sommet haut -> extremum gauche supérieur
        ("off", cx - (cx - xL_top) * k_ext, y_top),
        ("off", xL_top, y_upper_ext + (y_top - y_upper_ext) * k_ext),
        ("curve", xL_top, y_upper_ext),

        # 3. Extremum gauche supérieur -> bas de la spine (transition en S)
        ("off", xL_top, y_upper_ext - (y_upper_ext - sp_bot_y) * 0.68),
        ("off", cx - (cx - xL_top) * 0.48, sp_bot_y + (y_upper_ext - sp_bot_y) * 0.22),
        ("curve", cx, sp_bot_y),

        # 4. Bas de la spine -> extremum droit inférieur intérieur
        ("off", cx + (xR_bot_in - cx) * 0.62, sp_bot_y - (sp_bot_y - y_lower_ext) * 0.22),
        ("off", xR_bot_in, y_lower_ext + (sp_bot_y - y_lower_ext) * 0.62),
        ("curve", xR_bot_in, y_lower_ext),

        # 5. Extremum droit inférieur intérieur -> creux bas intérieur
        ("off", xR_bot_in, y_lower_ext - (y_lower_ext - (y_bot + H)) * k_in),
        ("off", cx + (xR_bot_in - cx) * k_in, y_bot + H),
        ("curve", cx, y_bot + H),

        # 6. Creux bas intérieur -> terminaison basse gauche intérieure
        ("off", cx - (cx - xL_bot_in) * k_in, y_bot + H),
        ("off", xL_bot_in, bot_term_y - (bot_term_y - (y_bot + H)) * k_in),
        ("curve", xL_bot_in, bot_term_y),

        # 7. Coupure terminale basse (90° horizontale)
        ("line", xL_bot, bot_term_y),

        # 8. Terminaison basse gauche extérieure -> extremum bas extérieur
        ("off", xL_bot, bot_term_y - (bot_term_y - y_bot) * k_ext),
        ("off", cx - (cx - xL_bot) * k_ext, y_bot),
        ("curve", cx, y_bot),

        # 9. Extremum bas extérieur -> extremum droit inférieur extérieur
        ("off", cx + (xR_bot - cx) * k_ext, y_bot),
        ("off", xR_bot, y_lower_ext - (y_lower_ext - y_bot) * k_ext),
        ("curve", xR_bot, y_lower_ext),

        # 10. Extremum droit inférieur extérieur -> haut de la spine
        ("off", xR_bot, y_lower_ext + (sp_top_y - y_lower_ext) * 0.68),
        ("off", cx + (xR_bot - cx) * 0.48, sp_top_y - (sp_top_y - y_lower_ext) * 0.22),
        ("curve", cx, sp_top_y),

        # 11. Haut de la spine -> extremum gauche supérieur intérieur
        ("off", cx - (cx - xL_top_in) * 0.62, sp_top_y + (y_upper_ext - sp_top_y) * 0.22),
        ("off", xL_top_in, y_upper_ext - (y_upper_ext - sp_top_y) * 0.62),
        ("curve", xL_top_in, y_upper_ext),

        # 12. Extremum gauche supérieur intérieur -> creux haut intérieur
        ("off", xL_top_in, y_upper_ext + (y_top - H - y_upper_ext) * k_in),
        ("off", cx - (cx - xL_top_in) * k_in, y_top - H),
        ("curve", cx, y_top - H),

        # 13. Creux haut intérieur -> terminaison haute droite intérieure
        ("off", cx + (xR_top_in - cx) * k_in, y_top - H),
        ("off", xR_top_in, top_term_y + (y_top - H - top_term_y) * k_in),
        ("curve", xR_top_in, top_term_y),
    ]
    return ensure_winding(pts, ccw=True)


def build_master_glyphs(m):
    CAP, XH, ASC, DESC, OV = m["CAP"], m["XH"], m["ASC"], m["DESC"], m["OV"]
    S, H, CS, CH = m["S"], m["H"], m["CS"], m["CH"]
    K, K_IN, T = m["K"], m["K_IN"], m["t"]
    SB_CS, SB_CR = m["SB_CS"], m["SB_CR"]
    SB_LS, SB_LR = m["SB_LS"], m["SB_LR"]
    THIN = m["THIN"]

    def AW(w_reg, w_bold):
        return R(lerp(w_reg, w_bold, T))

    # =========================================================================
    # Helpers géométriques analytiques
    # =========================================================================
    def draw_arch(xL, r, has_asc=False):
        """Arche n/h avec amincissement optique à la jonction fût/arche."""
        xIn = xL + S
        top = XH + OV
        thin_h = H * (1.0 - THIN)
        joinY = R(XH * lerp(0.71, 0.68, T))
        yTurn = R(XH * lerp(0.58, 0.54, T))
        # Légère incision optique dans le fût (ink-trap doux) à la jonction
        notch = R(S * THIN * 0.45)
        xJ = xIn - notch
        peak = R(xJ + (r - xJ) * 0.53)
        inPeak = peak - 4
        return ensure_winding([
            ("line", xL, ASC if has_asc else XH),
            ("line", xIn, ASC if has_asc else XH),
            ("line", xIn, joinY),
            ("off", xIn, joinY + (top - joinY) * K),
            ("off", peak - (peak - xIn) * K, top),
            ("curve", peak, top),
            ("off", peak + (r - peak) * K, top),
            ("off", r, yTurn + (top - yTurn) * K),
            ("curve", r, yTurn),
            ("line", r, 0),
            ("line", r - S, 0),
            ("line", r - S, yTurn),
            ("off", r - S, yTurn + (top - H - yTurn) * K_IN),
            ("off", inPeak + (r - S - inPeak) * K_IN, top - H),
            ("curve", inPeak, top - H),
            ("off", inPeak - (inPeak - xJ) * K_IN, top - thin_h),
            ("off", xIn, yTurn + (top - thin_h - yTurn) * K_IN),
            ("curve", xIn, yTurn - 8),
            ("line", xIn, 0),
            ("line", xL, 0),
        ], ccw=True)

    def make_bowl_stem(is_right=False, has_asc=False, has_desc=False):
        """b / d / p / q avec métriques Tracy (SB_LS côté fût, SB_LR côté panse) + amincissement jonction."""
        adv = AW(594, 636)
        top, bot = XH + OV, -OV
        cy, ry = XH / 2.0, XH / 2.0 + OV
        ky = ry * K
        inRy = ry - H
        thin_h = H * (1.0 - THIN)
        yTop = ASC if has_asc else XH
        yBot = DESC if has_desc else 0
        yJTop = R(XH * lerp(0.76, 0.72, T))
        yJBot = R(XH * lerp(0.24, 0.28, T))
        xL = adv - SB_LS - S if is_right else SB_LS
        xR = xL + S
        notch = R(S * THIN * 0.40)

        if not is_right:
            bR = adv - SB_LR
            cx = (xR - notch + bR) * 0.5
            rxOut = bR - cx
            kxOut = rxOut * K
            outer = ensure_winding([
                ("line", xL, yTop), ("line", xR, yTop), ("line", xR, yJTop),
                ("off", xR + 4, yJTop + (top - yJTop) * K), ("off", cx - kxOut * 0.80, top), ("curve", cx, top),
                ("off", cx + kxOut, top), ("off", bR, cy + ky), ("curve", bR, cy),
                ("off", bR, cy - ky), ("off", cx + kxOut, bot), ("curve", cx, bot),
                ("off", cx - kxOut * 0.80, bot), ("off", xR + 4, yJBot - (yJBot - bot) * K), ("curve", xR, yJBot),
                ("line", xR, yBot), ("line", xL, yBot),
            ], ccw=True)
            inL = xR - notch
            inR = bR - S
            inCx = (inL + inR) * 0.5
            inRx = (inR - inL) * 0.5
            inner = ensure_winding([
                ("curve", inCx, cy + inRy),
                ("off", inCx + inRx * K_IN, cy + inRy), ("off", inR, cy + inRy * K_IN), ("curve", inR, cy),
                ("off", inR, cy - inRy * K_IN), ("off", inCx + inRx * K_IN, cy - inRy), ("curve", inCx, cy - inRy),
                ("off", inCx - inRx * K_IN, cy - (ry - thin_h)), ("off", inL, cy - inRy * K_IN), ("curve", inL, cy),
                ("off", inL, cy + inRy * K_IN), ("off", inCx - inRx * K_IN, cy + (ry - thin_h)),
            ], ccw=False)
        else:
            bL = SB_LR
            cx = (bL + xL + notch) * 0.5
            rxOut = cx - bL
            kxOut = rxOut * K
            outer = ensure_winding([
                ("line", xL, yTop), ("line", xR, yTop), ("line", xR, yBot), ("line", xL, yBot), ("line", xL, yJBot),
                ("off", xL - 4, yJBot - (yJBot - bot) * K), ("off", cx + kxOut * 0.80, bot), ("curve", cx, bot),
                ("off", cx - kxOut, bot), ("off", bL, cy - ky), ("curve", bL, cy),
                ("off", bL, cy + ky), ("off", cx - kxOut, top), ("curve", cx, top),
                ("off", cx + kxOut * 0.80, top), ("off", xL - 4, yJTop + (top - yJTop) * K), ("curve", xL, yJTop),
            ], ccw=True)
            inL = bL + S
            inR = xL + notch
            inCx = (inL + inR) * 0.5
            inRx = (inR - inL) * 0.5
            inner = ensure_winding([
                ("curve", inCx, cy + inRy),
                ("off", inCx + inRx * K_IN, cy + (ry - thin_h)), ("off", inR, cy + inRy * K_IN), ("curve", inR, cy),
                ("off", inR, cy - inRy * K_IN), ("off", inCx + inRx * K_IN, cy - (ry - thin_h)), ("curve", inCx, cy - inRy),
                ("off", inCx - inRx * K_IN, cy - inRy), ("off", inL, cy - inRy * K_IN), ("curve", inL, cy),
                ("off", inL, cy + inRy * K_IN), ("off", inCx - inRx * K_IN, cy + inRy),
            ], ccw=False)
        return adv, [outer, inner]

    g = {}
    g["space"] = (0x0020, AW(264, 272), [])
    g["uni00A0"] = (0x00A0, AW(264, 272), [])

    cy, ry = CAP / 2.0, CAP / 2.0 + OV
    top, bot = CAP + OV, -OV

    # =========================================================================
    # 1. CAPITALES A-Z (calibrées Geist/Inter + intersections analytiques)
    # =========================================================================
    advA = AW(672, 734)
    aL, aR = 22, advA - 22
    aMid = advA * 0.5
    apx = lerp(CS * 0.56, CS * 0.52, T)
    swA = diag_w(aMid - apx - aL, CAP, CS * 0.94)
    # Intersections exactes des bords intérieurs du A
    a_in_top = line_intersect((aL + swA, 0), (aMid - apx + swA * 0.42, CAP),
                              (aR - swA, 0), (aMid + apx - swA * 0.42, CAP))
    barTopA = R(CAP * 0.34)
    barBotA = barTopA - CH
    a_bl_top = line_intersect((aL + swA, 0), a_in_top, (0, barTopA), (advA, barTopA))
    a_br_top = line_intersect((aR - swA, 0), a_in_top, (0, barTopA), (advA, barTopA))
    a_bl_bot = line_intersect((aL + swA, 0), a_in_top, (0, barBotA), (advA, barBotA))
    a_br_bot = line_intersect((aR - swA, 0), a_in_top, (0, barBotA), (advA, barBotA))
    g["A"] = (0x0041, advA, [
        make_poly([
            (aL, 0), (aMid - apx, CAP), (aMid + apx, CAP), (aR, 0), (aR - swA, 0),
            a_br_bot, a_bl_bot, (aL + swA, 0),
        ], True),
        make_poly([a_in_top, a_br_top, a_bl_top], False),
    ])

    advB = AW(648, 692)
    bL = SB_CS
    bMid = R(CAP * 0.52)
    bR1, bR2 = advB - SB_CR - 26, advB - SB_CR
    bJ = lerp(346, 370, T)
    bBotTop = bMid + CH * 0.46
    bTopBot = bMid - CH * 0.46
    r1, r2 = (CAP - bTopBot) * 0.5, bBotTop * 0.5
    ir1, ir2 = r1 - CH, r2 - CH
    g["B"] = (0x0042, advB, [
        ensure_winding([
            ("line", bL, CAP), ("line", bJ, CAP),
            ("off", bJ + (bR1 - bJ) * K, CAP), ("off", bR1, bTopBot + r1 + r1 * K), ("curve", bR1, bTopBot + r1),
            ("off", bR1, bTopBot + r1 - r1 * K), ("off", bJ + (bR1 - bJ) * K, bTopBot), ("curve", bJ + 24, bTopBot + 6),
            ("off", bJ + (bR2 - bJ) * K, bBotTop - 4), ("off", bR2, r2 + r2 * K), ("curve", bR2, r2),
            ("off", bR2, r2 - r2 * K), ("off", bJ + (bR2 - bJ) * K, 0), ("curve", bJ + 16, 0),
            ("line", bL, 0),
        ], True),
        ensure_winding([
            ("line", bL + CS, CAP - CH), ("line", bL + CS, bTopBot + CH), ("line", bJ - 6, bTopBot + CH),
            ("off", bJ - 6 + (bR1 - CS - (bJ - 6)) * K_IN, bTopBot + CH), ("off", bR1 - CS, bTopBot + r1 - ir1 * K_IN), ("curve", bR1 - CS, bTopBot + r1),
            ("off", bR1 - CS, bTopBot + r1 + ir1 * K_IN), ("off", bJ - 6 + (bR1 - CS - (bJ - 6)) * K_IN, CAP - CH), ("curve", bJ - 6, CAP - CH),
        ], False),
        ensure_winding([
            ("line", bL + CS, bBotTop - CH), ("line", bL + CS, CH), ("line", bJ + 4, CH),
            ("off", bJ + 4 + (bR2 - CS - (bJ + 4)) * K_IN, CH), ("off", bR2 - CS, r2 - ir2 * K_IN), ("curve", bR2 - CS, r2),
            ("off", bR2 - CS, r2 + ir2 * K_IN), ("off", bJ + 4 + (bR2 - CS - (bJ + 4)) * K_IN, bBotTop - CH), ("curve", bJ + 4, bBotTop - CH),
        ], False),
    ])

    advC = AW(688, 728)
    cCx, cL, cR = advC * 0.525, SB_CR, advC - 42
    cInL, cInR = cL + CS, cR - CS * 0.92
    cOpenTop, cOpenBot = CAP - R(lerp(192, 206, T)), R(lerp(192, 206, T))
    g["C"] = (0x0043, advC, [ensure_winding([
        ("curve", cCx, top), ("off", cCx + (cR - cCx) * K, top), ("off", cR, cy + ry * K * 0.90), ("curve", cR, cOpenTop),
        ("line", cInR, cOpenTop), ("off", cInR, cy + (ry - CH) * K_IN * 0.85), ("off", cCx + (cInR - cCx) * K_IN, top - CH), ("curve", cCx, top - CH),
        ("off", cCx - (cCx - cInL) * K_IN, top - CH), ("off", cInL, cy + (ry - CH) * K_IN), ("curve", cInL, cy),
        ("off", cInL, cy - (ry - CH) * K_IN), ("off", cCx - (cCx - cInL) * K_IN, bot + CH), ("curve", cCx, bot + CH),
        ("off", cCx + (cInR - cCx) * K_IN, bot + CH), ("off", cInR, cy - (ry - CH) * K_IN * 0.85), ("curve", cInR, cOpenBot),
        ("line", cR, cOpenBot), ("off", cR, cy - ry * K * 0.90), ("off", cCx + (cR - cCx) * K, bot), ("curve", cCx, bot),
        ("off", cCx - (cCx - cL) * K, bot), ("off", cL, cy - ry * K), ("curve", cL, cy),
        ("off", cL, cy + ry * K), ("off", cCx - (cCx - cL) * K, top),
    ], True)])

    advD = AW(694, 732)
    dL, dR, dJ = SB_CS, advD - SB_CR, lerp(318, 336, T)
    g["D"] = (0x0044, advD, [
        ensure_winding([
            ("line", dL, CAP), ("line", dJ, CAP),
            ("off", dJ + (dR - dJ) * K, CAP), ("off", dR, cy + (CAP * 0.5) * K), ("curve", dR, cy),
            ("off", dR, cy - (CAP * 0.5) * K), ("off", dJ + (dR - dJ) * K, 0), ("curve", dJ, 0),
            ("line", dL, 0),
        ], True),
        ensure_winding([
            ("line", dL + CS, CAP - CH), ("line", dL + CS, CH), ("line", dJ - 4, CH),
            ("off", dJ - 4 + (dR - CS - (dJ - 4)) * K_IN, CH), ("off", dR - CS, cy - (CAP * 0.5 - CH) * K_IN), ("curve", dR - CS, cy),
            ("off", dR - CS, cy + (CAP * 0.5 - CH) * K_IN), ("off", dJ - 4 + (dR - CS - (dJ - 4)) * K_IN, CAP - CH), ("curve", dJ - 4, CAP - CH),
        ], False),
    ])

    advE, advF = AW(602, 622), AW(562, 582)
    midE = R(CAP * 0.52)
    eR = advE - 54
    fR = advF - 46
    g["E"] = (0x0045, advE, [make_poly([
        (SB_CS, CAP), (eR, CAP), (eR, CAP - CH), (SB_CS + CS, CAP - CH),
        (SB_CS + CS, midE + CH // 2), (eR - 36, midE + CH // 2), (eR - 36, midE - CH // 2), (SB_CS + CS, midE - CH // 2),
        (SB_CS + CS, CH), (eR + 4, CH), (eR + 4, 0), (SB_CS, 0),
    ], True)])
    g["F"] = (0x0046, advF, [make_poly([
        (SB_CS, CAP), (fR, CAP), (fR, CAP - CH), (SB_CS + CS, CAP - CH),
        (SB_CS + CS, midE + CH // 2), (fR - 42, midE + CH // 2), (fR - 42, midE - CH // 2), (SB_CS + CS, midE - CH // 2),
        (SB_CS + CS, 0), (SB_CS, 0),
    ], True)])

    advG = AW(734, 772)
    gL, gR = SB_CR, advG - 66
    gCx, gBarY = (gL + gR) * 0.51, R(CAP * 0.44)
    gInL, gInR = gL + CS, gR - CS
    gOpenTop = CAP - R(lerp(186, 200, T))
    g["G"] = (0x0047, advG, [ensure_winding([
        ("curve", gCx, top), ("off", gCx + (gR - gCx) * K, top), ("off", gR, cy + ry * K * 0.88), ("curve", gR - 4, gOpenTop),
        ("line", gInR - 4, gOpenTop), ("off", gInR - 6, cy + (ry - CH) * K_IN * 0.82), ("off", gCx + (gInR - gCx) * K_IN, top - CH), ("curve", gCx, top - CH),
        ("off", gCx - (gCx - gInL) * K_IN, top - CH), ("off", gInL, cy + (ry - CH) * K_IN), ("curve", gInL, cy),
        ("off", gInL, cy - (ry - CH) * K_IN), ("off", gCx - (gCx - gInL) * K_IN, bot + CH), ("curve", gCx, bot + CH),
        ("off", gCx + (gInR - gCx) * K_IN, bot + CH), ("off", gInR, 130), ("curve", gInR, gBarY - CH),
        ("line", gCx + 12, gBarY - CH), ("line", gCx + 12, gBarY), ("line", gR, gBarY), ("line", gR, 0), ("line", gInR, 0), ("line", gInR, 74),
        ("off", gInR - 36, 16), ("off", gCx + (gR - gCx) * 0.42, bot), ("curve", gCx, bot),
        ("off", gCx - (gCx - gL) * K, bot), ("off", gL, cy - ry * K), ("curve", gL, cy),
        ("off", gL, cy + ry * K), ("off", gCx - (gCx - gL) * K, top),
    ], True)])

    advH = AW(714, 728)
    g["H"] = (0x0048, advH, [make_poly([
        (SB_CS, CAP), (SB_CS + CS, CAP), (SB_CS + CS, midE + CH // 2), (advH - SB_CS - CS, midE + CH // 2),
        (advH - SB_CS - CS, CAP), (advH - SB_CS, CAP),
        (advH - SB_CS, 0), (advH - SB_CS - CS, 0), (advH - SB_CS - CS, midE - CH // 2),
        (SB_CS + CS, midE - CH // 2), (SB_CS + CS, 0), (SB_CS, 0),
    ], True)])

    advI = CS + 2 * SB_CS
    g["I"] = (0x0049, advI, [make_rect(SB_CS, 0, SB_CS + CS, CAP, True)])

    advJ = AW(516, 548)
    jR = advJ - SB_CS
    jL = 42
    jMid = (jL + jR) * 0.50
    g["J"] = (0x004A, advJ, [ensure_winding([
        ("line", jR - CS, CAP), ("line", jR, CAP), ("line", jR, 198),
        ("off", jR, 58), ("off", jMid + (jR - jMid) * K, bot), ("curve", jMid, bot),
        ("off", jMid - (jMid - jL) * K, bot), ("off", jL, 58), ("curve", jL, 174),
        ("line", jL + CS, 174), ("off", jL + CS, 102), ("off", jMid - (jMid - (jL + CS)) * K_IN, CH - 8), ("curve", jMid, CH - 8),
        ("off", jMid + (jR - CS - jMid) * K_IN, CH - 8), ("off", jR - CS, 108), ("curve", jR - CS, 200),
    ], True)])

    # K analytique : bras et jambe à épaisseur diagonale constante
    advK = AW(648, 696)
    kL, kR = SB_CS, advK - 44
    kJoinY = R(CAP * 0.36)
    swK = diag_w(kR - (kL + CS), CAP - kJoinY, CS * 0.90)
    # Bras supérieur : (kL+CS, kJoinY) -> (kR - swK, CAP) et parallèle (kL+CS, kJoinY - swK*0.9) -> (kR, CAP)
    kArmTop1, kArmTop2 = (kL + CS, kJoinY + CH * 0.55), (kR - swK, CAP)
    kArmBot1, kArmBot2 = (kL + CS, kJoinY - CH * 0.55), (kR, CAP)
    # Jambe inférieure : part du bras à 35% de la largeur vers (kR+6, 0)
    kLegStart = (kL + CS + (kR - (kL + CS)) * 0.34, kJoinY + (CAP - kJoinY) * 0.28)
    swKL = diag_w(kR + 6 - kLegStart[0], kLegStart[1], CS * 0.94)
    kLegOut = line_intersect(kArmBot1, kArmBot2, (kR + 6, 0), (kLegStart[0] + swKL * 0.42, kLegStart[1]))
    kLegIn = line_intersect(kArmBot1, kArmBot2, (kR + 6 - swKL, 0), (kLegStart[0] - swKL * 0.58, kLegStart[1]))
    g["K"] = (0x004B, advK, [make_poly([
        (kL, CAP), (kL + CS, CAP), kArmTop1, kArmTop2, (kR, CAP),
        kLegOut, (kR + 6, 0), (kR + 6 - swKL, 0), kLegIn,
        (kL + CS, kJoinY - CH * 0.55), (kL + CS, 0), (kL, 0),
    ], True)])

    advL = AW(536, 558)
    g["L"] = (0x004C, advL, [make_poly([
        (SB_CS, CAP), (SB_CS + CS, CAP), (SB_CS + CS, CH), (advL - 40, CH), (advL - 40, 0), (SB_CS, 0),
    ], True)])

    # M analytique
    advM = AW(872, 916)
    mL, mR, mMid = SB_CS, advM - SB_CS, advM * 0.5
    swM = diag_w(mMid - mL - CS * 0.3, CAP, CS * 0.88)
    apexW = CS * lerp(0.54, 0.50, T)
    mInTop = line_intersect((mL + swM, CAP), (mMid + apexW * 0.5, 0), (mR - swM, CAP), (mMid - apexW * 0.5, 0))
    mInL = line_intersect((mL + CS, 0), (mL + CS, CAP), (mL, CAP), (mMid - apexW * 0.5, 0))
    mInR = line_intersect((mR - CS, 0), (mR - CS, CAP), (mR, CAP), (mMid + apexW * 0.5, 0))
    g["M"] = (0x004D, advM, [make_poly([
        (mL, CAP), (mL + swM, CAP), (mMid, mInTop[1]), (mR - swM, CAP), (mR, CAP),
        (mR, 0), (mR - CS, 0), (mR - CS, mInR[1]),
        (mMid + apexW * 0.5, 0), (mMid - apexW * 0.5, 0),
        (mL + CS, mInL[1]), (mL + CS, 0), (mL, 0),
    ], True)])

    # N analytique
    advN = AW(722, 744)
    nL, nR = SB_CS, advN - SB_CS
    swN = diag_w(nR - nL - CS, CAP, CS * 0.90)
    nInB = line_intersect((nR - CS, 0), (nR - CS, CAP), (nL + swN, CAP), (nR, 0))
    nInT = line_intersect((nL + CS, 0), (nL + CS, CAP), (nL, CAP), (nR - swN, 0))
    g["N"] = (0x004E, advN, [make_poly([
        (nL, CAP), (nL + swN, CAP), (nR - CS, nInB[1]), (nR - CS, CAP), (nR, CAP),
        (nR, 0), (nR - swN, 0), (nL + CS, nInT[1]), (nL + CS, 0), (nL, 0),
    ], True)])

    advO = AW(738, 778)
    oRx = (advO - 2 * SB_CR) * 0.5
    g["O"] = (0x004F, advO, [
        make_oval(advO * 0.5, cy, oRx, ry, k=K, ccw=True),
        make_oval(advO * 0.5, cy, oRx - CS, ry - CH, k=K_IN, ccw=False),
    ])

    advP, advR = AW(638, 672), AW(668, 704)
    bowlBot = R(CAP * 0.43)
    pR, midPR, rPR = advP - SB_CR - 10, (CAP + bowlBot) * 0.5, (CAP - bowlBot) * 0.5
    inPR = rPR - CH
    pJ = lerp(366, 390, T)
    g["P"] = (0x0050, advP, [
        ensure_winding([
            ("line", SB_CS, CAP), ("line", pJ, CAP),
            ("off", pJ + (pR - pJ) * K, CAP), ("off", pR, midPR + rPR * K), ("curve", pR, midPR),
            ("off", pR, midPR - rPR * K), ("off", pJ + (pR - pJ) * K, bowlBot), ("curve", pJ, bowlBot),
            ("line", SB_CS + CS, bowlBot), ("line", SB_CS + CS, 0), ("line", SB_CS, 0),
        ], True),
        ensure_winding([
            ("line", SB_CS + CS, CAP - CH), ("line", SB_CS + CS, bowlBot + CH), ("line", pJ - 6, bowlBot + CH),
            ("off", pJ - 6 + (pR - CS - (pJ - 6)) * K_IN, bowlBot + CH), ("off", pR - CS, midPR - inPR * K_IN), ("curve", pR - CS, midPR),
            ("off", pR - CS, midPR + inPR * K_IN), ("off", pJ - 6 + (pR - CS - (pJ - 6)) * K_IN, CAP - CH), ("curve", pJ - 6, CAP - CH),
        ], False),
    ])

    qCx, qRx = advO * 0.5, oRx
    g["Q"] = (0x0051, advO, [
        ensure_winding([
            ("curve", qCx, cy + ry), ("off", qCx + qRx * K, cy + ry), ("off", qCx + qRx, cy + ry * K), ("curve", qCx + qRx, cy),
            ("off", qCx + qRx, cy - ry * K * 0.72), ("off", qCx + qRx * 0.76, cy - ry * 0.72), ("curve", qCx + qRx * 0.62, cy - ry + 66),
            ("line", advO - 40, -56), ("line", advO - 40 - CS * 1.05, -56), ("line", qCx + qRx * 0.34, cy - ry + 14),
            ("off", qCx + 64, cy - ry), ("off", qCx + 30, cy - ry), ("curve", qCx, cy - ry),
            ("off", qCx - qRx * K, cy - ry), ("off", qCx - qRx, cy - ry * K), ("curve", qCx - qRx, cy),
            ("off", qCx - qRx, cy + ry * K), ("off", qCx - qRx * K, cy + ry),
        ], True),
        make_oval(qCx, cy, qRx - CS, ry - CH, k=K_IN, ccw=False),
    ])

    rRight = advR - SB_CR - 28
    rJ = lerp(374, 396, T)
    rLegStart = rJ - 18
    legW = diag_w(advR - 54 - rLegStart, bowlBot, CS * 0.94)
    g["R"] = (0x0052, advR, [
        ensure_winding([
            ("line", SB_CS, CAP), ("line", rJ, CAP),
            ("off", rJ + (rRight - rJ) * K, CAP), ("off", rRight, midPR + rPR * K), ("curve", rRight, midPR),
            ("off", rRight, midPR - rPR * K), ("off", rLegStart + legW + (rRight - (rLegStart + legW)) * K, bowlBot), ("curve", rLegStart + legW, bowlBot),
            ("line", advR - 54, 0), ("line", advR - 54 - legW, 0), ("line", rLegStart, bowlBot),
            ("line", SB_CS + CS, bowlBot), ("line", SB_CS + CS, 0), ("line", SB_CS, 0),
        ], True),
        ensure_winding([
            ("line", SB_CS + CS, CAP - CH), ("line", SB_CS + CS, bowlBot + CH), ("line", rJ - 6, bowlBot + CH),
            ("off", rJ - 6 + (rRight - CS - (rJ - 6)) * K_IN, bowlBot + CH), ("off", rRight - CS, midPR - inPR * K_IN), ("curve", rRight - CS, midPR),
            ("off", rRight - CS, midPR + inPR * K_IN), ("off", rJ - 6 + (rRight - CS - (rJ - 6)) * K_IN, CAP - CH), ("curve", rJ - 6, CAP - CH),
        ], False),
    ])

    advS = AW(638, 682)
    g["S"] = (0x0053, advS, [make_clean_s(advS, bot, top, SB_CR + 12, SB_CR + 4, CS, CH, K, K_IN, T)])

    advT = AW(584, 616)
    tStemL = (advT - CS) * 0.5
    g["T"] = (0x0054, advT, [make_poly([
        (20, CAP), (advT - 20, CAP), (advT - 20, CAP - CH), (tStemL + CS, CAP - CH),
        (tStemL + CS, 0), (tStemL, 0), (tStemL, CAP - CH), (20, CAP - CH),
    ], True)])

    advU = AW(714, 738)
    uL, uR, uTurn = SB_CS, advU - SB_CS, 236
    uCx = advU * 0.5
    g["U"] = (0x0055, advU, [ensure_winding([
        ("line", uL, CAP), ("line", uL + CS, CAP), ("line", uL + CS, uTurn),
        ("off", uL + CS, uTurn - (uTurn - CH) * K_IN), ("off", uCx - (uCx - (uL + CS)) * K_IN, bot + CH), ("curve", uCx, bot + CH),
        ("off", uCx + (uR - CS - uCx) * K_IN, bot + CH), ("off", uR - CS, uTurn - (uTurn - CH) * K_IN), ("curve", uR - CS, uTurn),
        ("line", uR - CS, CAP), ("line", uR, CAP), ("line", uR, uTurn),
        ("off", uR, uTurn - (uTurn - bot) * K), ("off", uCx + (uR - uCx) * K, bot), ("curve", uCx, bot),
        ("off", uCx - (uCx - uL) * K, bot), ("off", uL, uTurn - (uTurn - bot) * K), ("curve", uL, uTurn),
    ], True)])

    # V analytique
    advV = AW(660, 712)
    vL, vR, vMid = 20, advV - 20, advV * 0.5
    vApx = CS * lerp(0.54, 0.50, T)
    swV = diag_w(vMid - vApx - vL, CAP, CS * 0.94)
    vIn = line_intersect((vL + swV, CAP), (vMid - vApx + swV * 0.52, 0),
                         (vR - swV, CAP), (vMid + vApx - swV * 0.52, 0))
    g["V"] = (0x0056, advV, [make_poly([
        (vL, CAP), (vL + swV, CAP), vIn, (vR - swV, CAP), (vR, CAP),
        (vMid + vApx, 0), (vMid - vApx, 0),
    ], True)])

    # W analytique
    advW = AW(946, 1004)
    wL, wR, wMid = 20, advW - 20, advW * 0.5
    wBot1, wBot2 = advW * 0.275, advW * 0.725
    wApx = CS * lerp(0.48, 0.46, T)
    swW = diag_w(wBot1 - wL, CAP, CS * 0.88)
    wIn1 = line_intersect((wL + swW, CAP), (wBot1 + wApx, 0), (wBot1 - wApx, 0), (wMid - wApx, CAP))
    wIn2 = line_intersect((wR - swW, CAP), (wBot2 - wApx, 0), (wBot2 + wApx, 0), (wMid + wApx, CAP))
    wMidBot = line_intersect((wBot1 + wApx, 0), (wMid + wApx, CAP), (wBot2 - wApx, 0), (wMid - wApx, CAP))
    g["W"] = (0x0057, advW, [make_poly([
        (wL, CAP), (wL + swW, CAP), wIn1, (wMid - wApx, CAP), (wMid + wApx, CAP),
        wIn2, (wR - swW, CAP), (wR, CAP),
        (wBot2 + wApx, 0), (wBot2 - wApx, 0), wMidBot,
        (wBot1 + wApx, 0), (wBot1 - wApx, 0),
    ], True)])

    # X analytique (4 intersections exactes des 2 bandes parallèles)
    advX = AW(644, 696)
    xL, xR = 32, advX - 32
    swX = diag_w(xR - xL - CS, CAP, CS * 0.92)
    xTopI = line_intersect((xL + swX, CAP), (xR, 0), (xR - swX, CAP), (xL, 0))
    xBotI = line_intersect((xL, CAP), (xR - swX, 0), (xR, CAP), (xL + swX, 0))
    xRightI = line_intersect((xL + swX, CAP), (xR, 0), (xR, CAP), (xL + swX, 0))
    xLeftI = line_intersect((xL, CAP), (xR - swX, 0), (xR - swX, CAP), (xL, 0))
    g["X"] = (0x0058, advX, [make_poly([
        (xL, CAP), (xL + swX, CAP), xTopI, (xR - swX, CAP), (xR, CAP),
        xRightI, (xR, 0), (xR - swX, 0), xBotI, (xL + swX, 0), (xL, 0), xLeftI,
    ], True)])

    # Y analytique
    advY = AW(638, 688)
    yL, yR, yMid = 20, advY - 20, advY * 0.5
    yJoin = R(CAP * 0.44)
    swY = diag_w(yMid - CS * 0.5 - yL, CAP - yJoin, CS * 0.92)
    yIn = line_intersect((yL + swY, CAP), (yMid, yJoin), (yR - swY, CAP), (yMid, yJoin))
    yOutL = line_intersect((yL, CAP), (yMid - CS * 0.5, yJoin), (yMid - CS * 0.5, 0), (yMid - CS * 0.5, CAP))
    yOutR = line_intersect((yR, CAP), (yMid + CS * 0.5, yJoin), (yMid + CS * 0.5, 0), (yMid + CS * 0.5, CAP))
    g["Y"] = (0x0059, advY, [make_poly([
        (yL, CAP), (yL + swY, CAP), yIn, (yR - swY, CAP), (yR, CAP),
        yOutR, (yMid + CS * 0.5, 0), (yMid - CS * 0.5, 0), yOutL,
    ], True)])

    advZ = AW(608, 646)
    zL, zR = 46, advZ - 46
    swZ = diag_w(zR - zL, CAP - 2 * CH, CS * 0.94)
    g["Z"] = (0x005A, advZ, [make_poly([
        (zL, CAP), (zR, CAP), (zR, CAP - CH), (zL + swZ, CH), (zR, CH), (zR, 0),
        (zL, 0), (zL, CH), (zR - swZ, CAP - CH), (zL, CAP - CH),
    ], True)])

    # =========================================================================
    # 2. MINUSCULES a-z (calibrées Geist/Inter + géométrie analytique)
    # =========================================================================
    aTop, aBot = XH + OV, -OV
    cRy = XH * 0.5 + OV

    # a : double-storey ouvert, contreforme aérée en Bold + amincissement jonction
    adva = AW(554, 598)
    aXL, aXR = SB_LR, adva - SB_LS + 10
    aStemL = aXR - S
    aBowlTop = R(XH * lerp(0.555, 0.570, T))
    aMidY = (aBowlTop + aBot) * 0.5
    aThin = H * (1.0 - THIN)
    aPeak = aXL + (aXR - aXL) * 0.49
    aInTopY = aBowlTop - H * 0.88
    aInBotY = aBot + H * 0.92
    aInMidY = (aInTopY + aInBotY) * 0.5
    aInL = aXL + S * 0.92
    aInR = aStemL + R(S * THIN * 0.35)
    aInCx = (aInL + aInR) * 0.5
    aInRx = (aInR - aInL) * 0.5
    aInRy = (aInTopY - aInBotY) * 0.5
    g["a"] = (0x0061, adva, [
        ensure_winding([
            ("line", aXL + 24, XH - 134),
            ("off", aXL + 34, XH - 42), ("off", aPeak - 110, aTop), ("curve", aPeak, aTop),
            ("off", aPeak + (aXR - aPeak) * K, aTop), ("off", aXR, XH - 54), ("curve", aXR, XH - 156),
            ("line", aXR, 0), ("line", aStemL, 0), ("line", aStemL, 52),
            ("off", aStemL - 36, 4), ("off", aXL + (aStemL - aXL) * 0.58, aBot), ("curve", aXL + (aStemL - aXL) * 0.38, aBot),
            ("off", aXL + 38, aBot), ("off", aXL, aMidY - (aMidY - aBot) * K), ("curve", aXL, aMidY),
            ("off", aXL, aMidY + (aBowlTop - aMidY) * K), ("off", aXL + 42, aBowlTop), ("curve", aXL + (aStemL - aXL) * 0.42, aBowlTop),
            ("line", aStemL, aBowlTop + 14), ("line", aStemL, XH - 152),
            ("off", aStemL, XH - 86), ("off", aPeak + (aStemL - aPeak) * K_IN, aTop - H), ("curve", aPeak, aTop - H),
            ("off", aPeak - 74, aTop - H), ("off", aXL + 24 + S * 0.92, XH - 72), ("curve", aXL + 24 + S * 0.92, XH - 134),
        ], True),
        ensure_winding([
            ("curve", aInCx, aInTopY),
            ("off", aInCx + aInRx * K_IN, aInTopY + 4), ("off", aInR, aInMidY + aInRy * K_IN), ("curve", aInR, aInMidY),
            ("off", aInR, aInMidY - aInRy * K_IN), ("off", aInCx + aInRx * K_IN, aInBotY), ("curve", aInCx, aInBotY),
            ("off", aInCx - aInRx * K_IN, aInBotY), ("off", aInL, aInMidY - aInRy * K_IN), ("curve", aInL, aInMidY),
            ("off", aInL, aInMidY + aInRy * K_IN), ("off", aInCx - aInRx * K_IN, aInTopY),
        ], False),
    ])

    g["b"] = (0x0062, *make_bowl_stem(False, True, False))

    advc = AW(538, 578)
    cML, cMR = SB_LR, advc - 40
    cMCx = (cML + cMR) * 0.525
    cMInL, cMInR = cML + S, cMR - S * 0.90
    cMOpenT, cMOpenB = XH - R(lerp(156, 166, T)), R(lerp(156, 166, T))
    g["c"] = (0x0063, advc, [ensure_winding([
        ("curve", cMCx, aTop), ("off", cMCx + (cMR - cMCx) * K, aTop), ("off", cMR, XH * 0.5 + cRy * K * 0.88), ("curve", cMR, cMOpenT),
        ("line", cMInR, cMOpenT), ("off", cMInR, XH * 0.5 + (cRy - H) * K_IN * 0.84), ("off", cMCx + (cMInR - cMCx) * K_IN, aTop - H), ("curve", cMCx, aTop - H),
        ("off", cMCx - (cMCx - cMInL) * K_IN, aTop - H), ("off", cMInL, XH * 0.5 + (cRy - H) * K_IN), ("curve", cMInL, XH * 0.5),
        ("off", cMInL, XH * 0.5 - (cRy - H) * K_IN), ("off", cMCx - (cMCx - cMInL) * K_IN, aBot + H), ("curve", cMCx, aBot + H),
        ("off", cMCx + (cMInR - cMCx) * K_IN, aBot + H), ("off", cMInR, XH * 0.5 - (cRy - H) * K_IN * 0.84), ("curve", cMInR, cMOpenB),
        ("line", cMR, cMOpenB), ("off", cMR, XH * 0.5 - cRy * K * 0.88), ("off", cMCx + (cMR - cMCx) * K, aBot), ("curve", cMCx, aBot),
        ("off", cMCx - (cMCx - cML) * K, aBot), ("off", cML, XH * 0.5 - cRy * K), ("curve", cML, XH * 0.5),
        ("off", cML, XH * 0.5 + cRy * K), ("off", cMCx - (cMCx - cML) * K, aTop),
    ], True)])

    g["d"] = (0x0064, *make_bowl_stem(True, True, False))

    # e : chasse calibrée Geist (562 -> 606) + barre fine en Bold pour garder l'œil bien ouvert
    adve = AW(562, 606)
    eL, eR = SB_LR, advE_R = SB_LR, adve - SB_LR
    eCx = adve * 0.5
    eRx = (eR - eL) * 0.5
    eBarH = R(H * lerp(0.90, 0.80, T))
    eBarY = R(XH * lerp(0.520, 0.525, T))
    eInL, eInR = eL + S, eR - S
    eInRx = (eInR - eInL) * 0.5
    eEyeTop = aTop - H * lerp(0.96, 0.92, T)
    eOpenY = R(lerp(150, 158, T))
    g["e"] = (0x0065, adve, [
        ensure_winding([
            ("curve", eCx, aTop),
            ("off", eCx + eRx * K, aTop), ("off", eR, XH * 0.5 + cRy * K), ("curve", eR, eBarY),
            ("line", eR, eBarY - eBarH), ("line", eInL, eBarY - eBarH),
            ("off", eInL, XH * 0.5 - (cRy - H) * K_IN * 0.92), ("off", eCx - eInRx * K_IN, aBot + H), ("curve", eCx, aBot + H),
            ("off", eCx + eInRx * K_IN, aBot + H), ("off", eInR, eOpenY - 22), ("curve", eInR, eOpenY),
            ("line", eR - 4, eOpenY),
            ("off", eR - 4, eOpenY - 60), ("off", eCx + eRx * K, aBot), ("curve", eCx, aBot),
            ("off", eCx - eRx * K, aBot), ("off", eL, XH * 0.5 - cRy * K), ("curve", eL, XH * 0.5),
            ("off", eL, XH * 0.5 + cRy * K), ("off", eCx - eRx * K, aTop),
        ], True),
        ensure_winding([
            ("line", eInL, eBarY),
            ("off", eInL, eBarY + (eEyeTop - eBarY) * K_IN), ("off", eCx - eInRx * K_IN, eEyeTop), ("curve", eCx, eEyeTop),
            ("off", eCx + eInRx * K_IN, eEyeTop), ("off", eInR, eBarY + (eEyeTop - eBarY) * K_IN), ("curve", eInR, eBarY),
        ], False),
    ])

    advf = AW(348, 386)
    fL = lerp(104, 108, T)
    fR = fL + S
    fEnd = advf - 22
    g["f"] = (0x0066, advf, [ensure_winding([
        ("line", fL, 0), ("line", fR, 0), ("line", fR, XH - H), ("line", fEnd - 12, XH - H), ("line", fEnd - 12, XH), ("line", fR, XH),
        ("line", fR, ASC - 134), ("off", fR, ASC - 76), ("off", fR + 28, ASC - H), ("curve", fEnd - 8, ASC - H),
        ("line", fEnd, ASC - H), ("line", fEnd, ASC + 4),
        ("off", fEnd - 44, ASC + 8), ("off", fL + 42, ASC + 8), ("curve", fL + 16, ASC - 22),
        ("off", fL, ASC - 54), ("off", fL, ASC - 96), ("curve", fL, ASC - 138),
        ("line", fL, XH), ("line", 30, XH), ("line", 30, XH - H), ("line", fL, XH - H),
    ], True)])

    advg = AW(594, 636)
    gL_m = SB_LR
    gR_m = advg - SB_LS
    gStemL = gR_m - S
    gCx_m = (gL_m + gStemL + R(S * THIN * 0.40)) * 0.5
    gRx_m = gCx_m - gL_m
    gInL_m = gL_m + S
    gInR_m = gStemL + R(S * THIN * 0.40)
    gInCx_m = (gInL_m + gInR_m) * 0.5
    gInRx_m = (gInR_m - gInL_m) * 0.5
    gInRy_m = cRy - H
    gHookL = gL_m + 22
    g["g"] = (0x0067, advg, [
        ensure_winding([
            ("line", gStemL, XH), ("line", gR_m, XH), ("line", gR_m, -68),
            ("off", gR_m, DESC + 46), ("off", gCx_m + gRx_m * K, DESC), ("curve", gCx_m, DESC),
            ("off", gCx_m - gRx_m * K * 0.85, DESC), ("off", gHookL, DESC + 38), ("curve", gHookL, DESC + 114),
            ("line", gHookL + S, DESC + 114),
            ("off", gHookL + S + 4, DESC + 78), ("off", gCx_m - gInRx_m * K_IN, DESC + H), ("curve", gCx_m, DESC + H),
            ("off", gCx_m + gInRx_m * K_IN, DESC + H), ("off", gStemL, DESC + 78), ("curve", gStemL, -62),
            ("line", gStemL, R(XH * 0.24)),
            ("off", gStemL - 4, R(XH * 0.24) - (R(XH * 0.24) - aBot) * K), ("off", gCx_m + gRx_m * 0.80, aBot), ("curve", gCx_m, aBot),
            ("off", gCx_m - gRx_m * K, aBot), ("off", gL_m, XH * 0.5 - cRy * K), ("curve", gL_m, XH * 0.5),
            ("off", gL_m, XH * 0.5 + cRy * K), ("off", gCx_m - gRx_m * K, aTop), ("curve", gCx_m, aTop),
            ("off", gCx_m + gRx_m * 0.80, aTop), ("off", gStemL - 4, R(XH * 0.76) + (aTop - R(XH * 0.76)) * K), ("curve", gStemL, R(XH * 0.76)),
        ], True),
        ensure_winding([
            ("curve", gInCx_m, XH * 0.5 + gInRy_m),
            ("off", gInCx_m + gInRx_m * K_IN, XH * 0.5 + gInRy_m), ("off", gInR_m, XH * 0.5 + gInRy_m * K_IN), ("curve", gInR_m, XH * 0.5),
            ("off", gInR_m, XH * 0.5 - gInRy_m * K_IN), ("off", gInCx_m + gInRx_m * K_IN, XH * 0.5 - gInRy_m), ("curve", gInCx_m, XH * 0.5 - gInRy_m),
            ("off", gInCx_m - gInRx_m * K_IN, XH * 0.5 - gInRy_m), ("off", gInL_m, XH * 0.5 - gInRy_m * K_IN), ("curve", gInL_m, XH * 0.5),
            ("off", gInL_m, XH * 0.5 + gInRy_m * K_IN), ("off", gInCx_m - gInRx_m * K_IN, XH * 0.5 + gInRy_m),
        ], False),
    ])

    advn = AW(582, 614)
    g["h"] = (0x0068, advn, [draw_arch(SB_LS, advn - SB_LS, True)])

    advi = S + 2 * SB_LS
    dotW = R(S * lerp(1.06, 1.02, T))
    dotX = (advi - dotW) * 0.5
    dotBot = XH + R(lerp(110, 96, T))
    g["i"] = (0x0069, advi, [
        make_rect(SB_LS, 0, SB_LS + S, XH, True),
        make_rect(dotX, dotBot, dotX + dotW, dotBot + dotW, True),
    ])

    advj = AW(256, 290)
    jM_R = advj - SB_LS
    jM_L = jM_R - S
    g["j"] = (0x006A, advj, [
        ensure_winding([
            ("line", jM_L, XH), ("line", jM_R, XH), ("line", jM_R, -104),
            ("off", jM_R, DESC + 16), ("off", jM_R - 46, DESC), ("curve", 20, DESC),
            ("line", 20, DESC + H),
            ("off", jM_L - 8, DESC + H), ("off", jM_L, DESC + H + 32), ("curve", jM_L, -96),
        ], True),
        make_rect(jM_L - (dotW - S) * 0.5, dotBot, jM_L + S + (dotW - S) * 0.5, dotBot + dotW, True),
    ])

    # k analytique (même rigueur que K)
    advk = AW(524, 574)
    kML, kMR = SB_LS, advk - 34
    kMMid = R(XH * 0.38)
    swk = diag_w(kMR - (kML + S), XH - kMMid, S * 0.88)
    kArmT1, kArmT2 = (kML + S, kMMid + H * 0.52), (kMR - swk, XH)
    kArmB1, kArmB2 = (kML + S, kMMid - H * 0.52), (kMR, XH)
    kLegSt = (kML + S + (kMR - (kML + S)) * 0.34, kMMid + (XH - kMMid) * 0.28)
    swkL = diag_w(kMR + 6 - kLegSt[0], kLegSt[1], S * 0.92)
    kLOut = line_intersect(kArmB1, kArmB2, (kMR + 6, 0), (kLegSt[0] + swkL * 0.42, kLegSt[1]))
    kLIn = line_intersect(kArmB1, kArmB2, (kMR + 6 - swkL, 0), (kLegSt[0] - swkL * 0.58, kLegSt[1]))
    g["k"] = (0x006B, advk, [make_poly([
        (kML, ASC), (kML + S, ASC), kArmT1, kArmT2, (kMR, XH),
        kLOut, (kMR + 6, 0), (kMR + 6 - swkL, 0), kLIn,
        (kML + S, kMMid - H * 0.52), (kML + S, 0), (kML, 0),
    ], True)])

    g["l"] = (0x006C, advi, [make_rect(SB_LS, 0, SB_LS + S, ASC, True)])

    # m avec amincissement optique sur les deux arches
    advm = AW(882, 916)
    mXL, mXR = SB_LS, advm - SB_LS
    mIn = mXL + S
    mMidL = (mXL + mXR - S) * 0.5
    mMidR = mMidL + S
    mMidJ = (mMidL + mMidR) * 0.5
    mTurn = R(XH * lerp(0.58, 0.54, T))
    mJoin = R(XH * lerp(0.71, 0.68, T))
    mNotch = R(S * THIN * 0.38)
    mThin = H * (1.0 - THIN)
    a1 = (mIn + mMidL) * 0.52
    a2 = (mMidR + mXR) * 0.52
    g["m"] = (0x006D, advm, [ensure_winding([
        ("line", mXL, XH), ("line", mIn, XH), ("line", mIn, mJoin),
        ("off", mIn, mJoin + (aTop - mJoin) * K), ("off", a1 - (a1 - mIn) * K, aTop), ("curve", a1, aTop),
        ("off", a1 + (mMidJ - a1) * K, aTop), ("off", mMidJ, mJoin + (aTop - mJoin) * K), ("curve", mMidJ, mJoin),
        ("off", mMidJ, mJoin + (aTop - mJoin) * K), ("off", a2 - (a2 - mMidJ) * K, aTop), ("curve", a2, aTop),
        ("off", a2 + (mXR - a2) * K, aTop), ("off", mXR, mTurn + (aTop - mTurn) * K), ("curve", mXR, mTurn),
        ("line", mXR, 0), ("line", mXR - S, 0), ("line", mXR - S, mTurn),
        ("off", mXR - S, mTurn + (aTop - H - mTurn) * K_IN), ("off", a2 + (mXR - S - a2) * K_IN, aTop - H), ("curve", a2 - 3, aTop - H),
        ("off", a2 - (a2 - (mMidR - mNotch)) * K_IN, aTop - mThin), ("off", mMidR, mTurn + (aTop - mThin - mTurn) * K_IN), ("curve", mMidR, mTurn - 6),
        ("line", mMidR, 0), ("line", mMidL, 0), ("line", mMidL, mTurn),
        ("off", mMidL, mTurn + (aTop - H - mTurn) * K_IN), ("off", a1 + (mMidL - a1) * K_IN, aTop - H), ("curve", a1 - 3, aTop - H),
        ("off", a1 - (a1 - (mIn - mNotch)) * K_IN, aTop - mThin), ("off", mIn, mTurn + (aTop - mThin - mTurn) * K_IN), ("curve", mIn, mTurn - 6),
        ("line", mIn, 0), ("line", mXL, 0),
    ], True)])

    g["n"] = (0x006E, advn, [draw_arch(SB_LS, advn - SB_LS, False)])

    # o : calibré Geist (574 -> 620), K=0.615/0.625, K_IN=0.565/0.540
    advo = AW(574, 620)
    oRxM = (advo - 2 * SB_LR) * 0.5
    g["o"] = (0x006F, advo, [
        make_oval(advo * 0.5, XH * 0.5, oRxM, cRy, k=K, ccw=True),
        make_oval(advo * 0.5, XH * 0.5, oRxM - S, cRy - H, k=K_IN, ccw=False),
    ])

    g["p"] = (0x0070, *make_bowl_stem(False, False, True))
    g["q"] = (0x0071, *make_bowl_stem(True, False, True))

    advr = AW(378, 422)
    rL, rIn, rEnd = SB_LS, SB_LS + S, advr - 30
    rAW = rEnd - rIn
    g["r"] = (0x0072, advr, [ensure_winding([
        ("line", rL, XH), ("line", rIn, XH), ("line", rIn, R(XH * 0.70)),
        ("off", rIn, aTop - 16), ("off", rIn + rAW * 0.44, aTop), ("curve", rEnd - 16, aTop),
        ("line", rEnd, aTop), ("line", rEnd, aTop - H),
        ("off", rEnd - 20, aTop - H), ("off", rEnd - 28, aTop - H), ("curve", rEnd - 36, aTop - H),
        ("off", rIn + rAW * 0.34, aTop - H * (1.0 - THIN * 0.7)), ("off", rIn, R(XH * 0.63)), ("curve", rIn, R(XH * 0.53)),
        ("line", rIn, 0), ("line", rL, 0),
    ], True)])

    advs = AW(522, 572)
    g["s"] = (0x0073, advs, [make_clean_s(advs, aBot, aTop, SB_LR + 8, SB_LR, S, H, K, K_IN, T)])

    advt = AW(382, 418)
    tL = lerp(110, 114, T)
    tR = tL + S
    tTop = CAP - 54
    tBarR = advt - 32
    g["t"] = (0x0074, advt, [ensure_winding([
        ("line", tL, tTop), ("line", tR, tTop), ("line", tR, XH), ("line", tBarR, XH), ("line", tBarR, XH - H), ("line", tR, XH - H),
        ("line", tR, 122), ("off", tR, 72), ("off", tR + 24, H - 12), ("curve", tBarR - 14, H - 12),
        ("line", tBarR + 4, H - 12), ("line", tBarR + 4, -10),
        ("off", tBarR - 36, -12), ("off", tR + 24, -12), ("curve", tR + 6, -12),
        ("off", tL + 20, -12), ("off", tL, 34), ("curve", tL, 122),
        ("line", tL, XH - H), ("line", 36, XH - H), ("line", 36, XH), ("line", tL, XH),
    ], True)])

    advu = AW(582, 614)
    uXL, uXR = SB_LS, advu - SB_LS
    uRIn = uXR - S
    uTurn = R(XH * lerp(0.42, 0.46, T))
    uNotch = R(S * THIN * 0.45)
    uThin = H * (1.0 - THIN)
    uPeak = (uXL + uRIn + uNotch) * 0.48
    uOutPeak = uPeak - 4
    g["u"] = (0x0075, advu, [ensure_winding([
        ("line", uXL, XH), ("line", uXL + S, XH), ("line", uXL + S, uTurn),
        ("off", uXL + S, uTurn - (uTurn - (aBot + H)) * K_IN), ("off", uPeak - (uPeak - (uXL + S)) * K_IN, aBot + H), ("curve", uPeak, aBot + H),
        ("off", uPeak + (uRIn + uNotch - uPeak) * K_IN, aBot + uThin), ("off", uRIn, uTurn - (uTurn - (aBot + uThin)) * K_IN), ("curve", uRIn, uTurn + 8),
        ("line", uRIn, XH), ("line", uXR, XH), ("line", uXR, 0), ("line", uRIn, 0), ("line", uRIn, R(XH * lerp(0.29, 0.32, T))),
        ("off", uRIn, aBot + 16), ("off", uOutPeak + (uRIn - uOutPeak) * K, aBot), ("curve", uOutPeak, aBot),
        ("off", uOutPeak - (uOutPeak - uXL) * K, aBot), ("off", uXL, uTurn - (uTurn - aBot) * K), ("curve", uXL, uTurn),
    ], True)])

    # v analytique
    advv = AW(524, 574)
    vML, vMR, vMMid = 24, advv - 24, advv * 0.5
    vMApx = S * lerp(0.52, 0.48, T)
    swv = diag_w(vMMid - vMApx - vML, XH, S * 0.92)
    vMIn = line_intersect((vML + swv, XH), (vMMid - vMApx + swv * 0.50, 0),
                          (vMR - swv, XH), (vMMid + vMApx - swv * 0.50, 0))
    g["v"] = (0x0076, advv, [make_poly([
        (vML, XH), (vML + swv, XH), vMIn, (vMR - swv, XH), (vMR, XH),
        (vMMid + vMApx, 0), (vMMid - vMApx, 0),
    ], True)])

    # w analytique
    advw = AW(764, 822)
    wML, wMR, wMMid = 22, advw - 22, advw * 0.5
    wMB1, wMB2 = advw * 0.275, advw * 0.725
    wMApx = S * lerp(0.46, 0.44, T)
    sww = diag_w(wMB1 - wML, XH, S * 0.86)
    wMIn1 = line_intersect((wML + sww, XH), (wMB1 + wMApx, 0), (wMB1 - wMApx, 0), (wMMid - wMApx, XH))
    wMIn2 = line_intersect((wMR - sww, XH), (wMB2 - wMApx, 0), (wMB2 + wMApx, 0), (wMMid + wMApx, XH))
    wMMidB = line_intersect((wMB1 + wMApx, 0), (wMMid + wMApx, XH), (wMB2 - wMApx, 0), (wMMid - wMApx, XH))
    g["w"] = (0x0077, advw, [make_poly([
        (wML, XH), (wML + sww, XH), wMIn1, (wMMid - wMApx, XH), (wMMid + wMApx, XH),
        wMIn2, (wMR - sww, XH), (wMR, XH),
        (wMB2 + wMApx, 0), (wMB2 - wMApx, 0), wMMidB,
        (wMB1 + wMApx, 0), (wMB1 - wMApx, 0),
    ], True)])

    # x analytique
    advx = AW(520, 572)
    xML, xMR = 28, advx - 28
    swx = diag_w(xMR - xML - S, XH, S * 0.90)
    xMT = line_intersect((xML + swx, XH), (xMR, 0), (xMR - swx, XH), (xML, 0))
    xMB = line_intersect((xML, XH), (xMR - swx, 0), (xMR, XH), (xML + swx, 0))
    xMRi = line_intersect((xML + swx, XH), (xMR, 0), (xMR, XH), (xML + swx, 0))
    xMLi = line_intersect((xML, XH), (xMR - swx, 0), (xMR - swx, XH), (xML, 0))
    g["x"] = (0x0078, advx, [make_poly([
        (xML, XH), (xML + swx, XH), xMT, (xMR - swx, XH), (xMR, XH),
        xMRi, (xMR, 0), (xMR - swx, 0), xMB, (xML + swx, 0), (xML, 0), xMLi,
    ], True)])

    # y 100 % ANALYTIQUE : 2 bords strictement parallèles sur toute la diagonale droite (zéro genou !)
    advy = AW(536, 586)
    yML, yMR = 22, advy - 22
    # La jambe droite descend en droite parfaite de (yMR, XH) jusqu'à (yTailR, DESC)
    yTailR = lerp(196, 212, T)
    swyR = diag_w(yMR - yTailR, XH - DESC, S * 0.92)
    # Bord gauche de la jambe droite strictement parallèle : (yMR - swyR, XH) -> (yTailR - swyR, DESC)
    # Jambe gauche : descend de (yML, XH) vers la jonction sur le bord gauche de la jambe droite à y=0
    yJoinOut = line_intersect((yMR - swyR, XH), (yTailR - swyR, DESC), (0, 0), (advy, 0))
    swyL = diag_w(yJoinOut[0] - yML, XH, S * 0.90)
    yJoinIn = line_intersect((yML + swyL, XH), (yJoinOut[0] + swyL, 0),
                             (yMR - swyR, XH), (yTailR - swyR, DESC))
    g["y"] = (0x0079, advy, [make_poly([
        (yML, XH), (yML + swyL, XH), yJoinIn, (yMR - swyR, XH), (yMR, XH),
        (yTailR, DESC), (yTailR - swyR, DESC), yJoinOut,
    ], True)])

    advz = AW(502, 540)
    zML, zMR = 42, advz - 42
    swz = diag_w(zMR - zML, XH - 2 * H, S * 0.92)
    g["z"] = (0x007A, advz, [make_poly([
        (zML, XH), (zMR, XH), (zMR, XH - H), (zML + swz, H), (zMR, H),
        (zMR, 0), (zML, 0), (zML, H), (zMR - swz, XH - H), (zML, XH - H),
    ], True)])

    # =========================================================================
    # 3. CHIFFRES TABULAIRES STRICTEMENT FIXES (620u en Regular ET Bold)
    # =========================================================================
    TAB = 620
    tCx = TAB * 0.5
    g["zero"] = (0x0030, TAB, [
        make_oval(tCx, cy, 236, ry, k=K, ccw=True),
        make_oval(tCx, cy, max(66, 236 - CS * 0.92), ry - CH * 0.94, k=K_IN, ccw=False),
    ])

    o1L = tCx - CS * 0.32
    g["one"] = (0x0031, TAB, [make_poly([
        (114, CAP - 122), (114, CAP - 48), (o1L + 6, CAP),
        (o1L + CS, CAP), (o1L + CS, 0), (o1L, 0), (o1L, CAP - 110),
    ], True)])

    t2R = TAB - 78
    g["two"] = (0x0032, TAB, [ensure_winding([
        ("curve", tCx, top), ("off", 456, top), ("off", t2R, CAP - 76), ("curve", t2R, CAP - 196),
        ("off", t2R, CAP - 306), ("off", 458, 304), ("curve", 336, 204),
        ("line", 198, CH), ("line", TAB - 72, CH), ("line", TAB - 72, 0), ("line", 72, 0), ("line", 72, CH),
        ("line", 268, 250), ("off", 380, 342), ("off", t2R - CS, CAP - 280), ("curve", t2R - CS, CAP - 198),
        ("off", t2R - CS, CAP - 124), ("off", 398, top - CH), ("curve", tCx, top - CH),
        ("off", 218, top - CH), ("off", 174, CAP - 128), ("curve", 168, CAP - 196),
        ("line", 78, CAP - 196), ("off", 86, CAP - 64), ("off", 184, top),
    ], True)])

    t3R = TAB - 74
    t3M = R(CAP * 0.51)
    g["three"] = (0x0033, TAB, [ensure_winding([
        ("line", 92, CAP - 172), ("off", 104, CAP - 52), ("off", 196, top), ("curve", tCx, top),
        ("off", 454, top), ("off", t3R - 14, CAP - 68), ("curve", t3R - 14, CAP - 180),
        ("off", t3R - 14, t3M + 64), ("off", 458, t3M + 26), ("curve", 394, t3M + 10),
        ("off", 470, t3M - 10), ("off", t3R, t3M - 62), ("curve", t3R, 184),
        ("off", t3R, 56), ("off", 456, bot), ("curve", tCx, bot),
        ("off", 184, bot), ("off", 90, 56), ("curve", 80, 184),
        ("line", 80 + CS, 184), ("off", 86 + CS, 108), ("off", 218, bot + CH), ("curve", tCx, bot + CH),
        ("off", 400, bot + CH), ("off", t3R - CS, 104), ("curve", t3R - CS, 184),
        ("off", t3R - CS, t3M - 68), ("off", 398, t3M - CH * 0.45), ("curve", 296, t3M - CH * 0.45),
        ("line", 242, t3M - CH * 0.45), ("line", 242, t3M + CH * 0.45), ("line", 296, t3M + CH * 0.45),
        ("off", 394, t3M + CH * 0.45), ("off", t3R - 14 - CS, t3M + 68), ("curve", t3R - 14 - CS, CAP - 180),
        ("off", t3R - 14 - CS, CAP - 110), ("off", 398, top - CH), ("curve", tCx, top - CH),
        ("off", 224, top - CH), ("off", 180, CAP - 114), ("curve", 174, CAP - 172),
    ], True)])

    f4R, f4B = 472, 184
    g["four"] = (0x0034, TAB, [
        make_poly([
            (f4R - CS, CAP), (f4R, CAP), (f4R, f4B + CH), (TAB - 52, f4B + CH), (TAB - 52, f4B),
            (f4R, f4B), (f4R, 0), (f4R - CS, 0), (f4R - CS, f4B), (62, f4B), (62, f4B + CH),
        ], True),
        make_poly([(f4R - CS, CAP - 156), (f4R - CS, f4B + CH), (168, f4B + CH)], False),
    ])

    f5R, f5Top = TAB - 74, R(CAP * 0.62)
    g["five"] = (0x0035, TAB, [ensure_winding([
        ("line", 110, CAP), ("line", f5R - 20, CAP), ("line", f5R - 20, CAP - CH), ("line", 110 + CS, CAP - CH),
        ("line", 110 + CS - 10, f5Top - 22),
        ("off", 224, f5Top + 14), ("off", 274, f5Top + 20), ("curve", 318, f5Top + 20),
        ("off", 458, f5Top + 20), ("off", f5R, f5Top - 74), ("curve", f5R, 218),
        ("off", f5R, 64), ("off", 452, bot), ("curve", tCx, bot),
        ("off", 184, bot), ("off", 90, 56), ("curve", 82, 178),
        ("line", 82 + CS, 178), ("off", 88 + CS, 108), ("off", 220, bot + CH), ("curve", tCx, bot + CH),
        ("off", 398, bot + CH), ("off", f5R - CS, 114), ("curve", f5R - CS, 218),
        ("off", f5R - CS, f5Top - 94), ("off", 398, f5Top + 20 - CH), ("curve", 308, f5Top + 20 - CH),
        ("off", 242, f5Top + 20 - CH), ("off", 196, f5Top - 32), ("curve", 174, f5Top - 78),
        ("line", 92, f5Top - 78),
    ], True)])

    s6R, s6B = TAB - 76, R(CAP * 0.61)
    s6L = 78
    s6Mid = s6B * 0.5
    s6Rx = (s6R - s6L) * 0.5
    s6InRx = max(54, s6Rx - CS * 0.94)
    g["six"] = (0x0036, TAB, [
        ensure_winding([
            ("curve", tCx + 18, top), ("off", 452, top), ("off", s6R - 14, CAP - 54), ("curve", s6R - 18, CAP - 154),
            ("line", s6R - 18 - CS, CAP - 154), ("off", s6R - 22 - CS, CAP - 102), ("off", 396, top - CH), ("curve", tCx + 14, top - CH),
            ("off", 224, top - CH), ("off", s6L + CS, CAP - 162), ("curve", s6L + CS, s6B - 58),
            ("off", 216, s6B + 6), ("off", 268, s6B + 14), ("curve", tCx + 12, s6B + 14),
            ("off", 460, s6B + 14), ("off", s6R, s6Mid + (s6Mid + 20) * K), ("curve", s6R, s6Mid),
            ("off", s6R, s6Mid - (s6Mid + OV) * K), ("off", 460, bot), ("curve", tCx + 6, bot),
            ("off", 184, bot), ("off", s6L, s6Mid - (s6Mid + OV) * K), ("curve", s6L, s6Mid + 14),
            ("line", s6L, CAP - 280), ("off", s6L, CAP - 82), ("off", 184, top),
        ], True),
        make_oval(tCx + 6, s6Mid, s6InRx, max(54, s6Mid - CH * 0.92), k=K_IN, ccw=False),
    ])

    g["seven"] = (0x0037, TAB, [make_poly([
        (78, CAP), (TAB - 74, CAP), (TAB - 74, CAP - CH), (266 + CS, 0),
        (266, 0), (TAB - 74 - CS * 1.06, CAP - CH), (78, CAP - CH),
    ], True)])

    e8Mid = R(CAP * 0.52)
    e8R1, e8R2 = 204, 224
    e8Y1, e8Y2 = (CAP + e8Mid) * 0.5, e8Mid * 0.5
    e8Ry1, e8Ry2 = (top - e8Mid) * 0.5 + 14, (e8Mid - bot) * 0.5 + 14
    g["eight"] = (0x0038, TAB, [
        make_oval(tCx, e8Y1, e8R1, e8Ry1, k=K, ccw=True),
        make_oval(tCx, e8Y2, e8R2, e8Ry2, k=K, ccw=True),
        make_oval(tCx, e8Y1, max(48, e8R1 - CS * 0.90), max(46, e8Ry1 - CH * 0.94), k=K_IN, ccw=False),
        make_oval(tCx, e8Y2, max(54, e8R2 - CS * 0.92), max(52, e8Ry2 - CH * 0.94), k=K_IN, ccw=False),
    ])

    n9R, n9L = TAB - 78, 76
    n9B = R(CAP * 0.39)
    n9Mid = (CAP + n9B) * 0.5
    n9Rx = (n9R - n9L) * 0.5
    n9InRx = max(54, n9Rx - CS * 0.94)
    g["nine"] = (0x0039, TAB, [
        ensure_winding([
            ("curve", tCx - 18, bot), ("off", 168, bot), ("off", n9L + 14, 54), ("curve", n9L + 18, 154),
            ("line", n9L + 18 + CS, 154), ("off", n9L + 22 + CS, 102), ("off", 224, bot + CH), ("curve", tCx - 14, bot + CH),
            ("off", 396, bot + CH), ("off", n9R - CS, 162), ("curve", n9R - CS, n9B + 58),
            ("off", 404, n9B - 6), ("off", 352, n9B - 14), ("curve", tCx - 12, n9B - 14),
            ("off", 160, n9B - 14), ("off", n9L, n9Mid - (CAP - n9Mid + 20) * K), ("curve", n9L, n9Mid),
            ("off", n9L, n9Mid + (top - n9Mid) * K), ("off", 160, top), ("curve", tCx - 6, top),
            ("off", 436, top), ("off", n9R, n9Mid + (top - n9Mid) * K), ("curve", n9R, n9Mid - 14),
            ("line", n9R, 280), ("off", n9R, 82), ("off", 436, bot),
        ], True),
        make_oval(tCx - 6, n9Mid, n9InRx, max(54, (CAP - n9B) * 0.5 - CH * 0.92), k=K_IN, ccw=False),
    ])

    # =========================================================================
    # 4. PONCTUATION & SYMBOLES UI
    # =========================================================================
    pW = R(S * lerp(1.22, 1.06, T))
    advP = pW + 2 * SB_LS
    pX = SB_LS
    g["period"] = (0x002E, advP, [make_rect(pX, 0, pX + pW, pW, True)])
    g["periodcentered"] = (0x00B7, advP, [make_rect(pX, R(XH * 0.5 - pW * 0.5), pX + pW, R(XH * 0.5 + pW * 0.5), True)])
    g["comma"] = (0x002C, advP, [make_poly([
        (pX, pW), (pX + pW, pW), (pX + pW, 0), (pX + pW * 0.25, -138), (pX - 18, -138), (pX + 18, 0), (pX, 0),
    ], True)])
    g["colon"] = (0x003A, advP, [
        make_rect(pX, 0, pX + pW, pW, True),
        make_rect(pX, XH - pW, pX + pW, XH, True),
    ])
    g["semicolon"] = (0x003B, advP, [
        make_rect(pX, XH - pW, pX + pW, XH, True),
        make_poly([(pX, pW), (pX + pW, pW), (pX + pW, 0), (pX + pW * 0.25, -138), (pX - 18, -138), (pX + 18, 0), (pX, 0)], True),
    ])
    g["exclam"] = (0x0021, advP, [
        make_rect(pX, 0, pX + pW, pW, True),
        make_rect(pX + (pW - S) * 0.5, pW + 78, pX + (pW + S) * 0.5, CAP, True),
    ])

    advQ = AW(524, 560)
    qDotX = advQ * 0.5 - pW * 0.5
    g["question"] = (0x003F, advQ, [
        ensure_winding([
            ("line", 78, CAP - 178), ("off", 88, CAP - 54), ("off", 174, top), ("curve", advQ * 0.5, top),
            ("off", advQ - 110, top), ("off", advQ - 58, CAP - 64), ("curve", advQ - 58, CAP - 178),
            ("off", advQ - 58, CAP - 282), ("off", advQ * 0.5 + 100, 326), ("curve", advQ * 0.5 + S * 0.5, 250),
            ("line", advQ * 0.5 + S * 0.5, pW + 74), ("line", advQ * 0.5 - S * 0.5, pW + 74),
            ("line", advQ * 0.5 - S * 0.5, 260),
            ("off", advQ * 0.5 - S * 0.5, 366), ("off", advQ - 58 - CS, CAP - 266), ("curve", advQ - 58 - CS, CAP - 178),
            ("off", advQ - 58 - CS, CAP - 114), ("off", advQ * 0.5 + 72, top - CH), ("curve", advQ * 0.5, top - CH),
            ("off", 204, top - CH), ("off", 168, CAP - 116), ("curve", 164, CAP - 178),
        ], True),
        make_rect(qDotX, 0, qDotX + pW, pW, True),
    ])

    advHy = AW(410, 424)
    g["hyphen"] = (0x002D, advHy, [make_rect(54, R(XH * 0.5 - H * 0.5), advHy - 54, R(XH * 0.5 + H * 0.5), True)])
    g["endash"] = (0x2013, 550, [make_rect(44, R(XH * 0.5 - H * 0.5), 506, R(XH * 0.5 + H * 0.5), True)])
    g["emdash"] = (0x2014, 920, [make_rect(44, R(XH * 0.5 - H * 0.5), 876, R(XH * 0.5 + H * 0.5), True)])
    g["underscore"] = (0x005F, 520, [make_rect(20, -148, 500, -148 + H, True)])

    advSl = AW(406, 444)
    swSl = diag_w(advSl - 112, CAP + 112, S * 0.92)
    g["slash"] = (0x002F, advSl, [make_poly([(advSl - 56 - swSl, CAP + 32), (advSl - 56, CAP + 32), (56 + swSl, -80), (56, -80)], True)])

    advPar = AW(332, 368)
    g["parenleft"] = (0x0028, advPar, [ensure_winding([
        ("line", advPar - 58, CAP + 32), ("line", advPar - 58 - S, CAP + 32),
        ("off", 68, CAP - 134), ("off", 68, 128), ("curve", advPar - 58 - S, -112),
        ("line", advPar - 58, -112),
        ("off", 68 + S, 128), ("off", 68 + S, CAP - 134),
    ], True)])
    g["parenright"] = (0x0029, advPar, [ensure_winding([
        ("line", 58, CAP + 32), ("line", 58 + S, CAP + 32),
        ("off", advPar - 68, CAP - 134), ("off", advPar - 68, 128), ("curve", 58 + S, -112),
        ("line", 58, -112),
        ("off", advPar - 68 - S, 128), ("off", advPar - 68 - S, CAP - 134),
    ], True)])

    advBr = AW(336, 368)
    g["bracketleft"] = (0x005B, advBr, [make_poly([
        (82, CAP + 32), (advBr - 54, CAP + 32), (advBr - 54, CAP + 32 - H), (82 + S, CAP + 32 - H),
        (82 + S, -112 + H), (advBr - 54, -112 + H), (advBr - 54, -112), (82, -112),
    ], True)])
    g["bracketright"] = (0x005D, advBr, [make_poly([
        (54, CAP + 32), (advBr - 82, CAP + 32), (advBr - 82, -112), (54, -112), (54, -112 + H),
        (advBr - 82 - S, -112 + H), (advBr - 82 - S, CAP + 32 - H), (54, CAP + 32 - H),
    ], True)])

    advQt = S + 148
    g["quotesingle"] = (0x0027, advQt, [make_rect(74, CAP - 224, 74 + S, CAP, True)])
    advDQt = 2 * S + 210
    g["quotedbl"] = (0x0022, advDQt, [
        make_rect(68, CAP - 224, 68 + S, CAP, True),
        make_rect(68 + S + 74, CAP - 224, 68 + 2 * S + 74, CAP, True),
    ])

    advOp = 580
    opMid = R(CAP * 0.44)
    g["plus"] = (0x002B, advOp, [make_poly([
        (290 - S * 0.5, opMid + 210), (290 + S * 0.5, opMid + 210), (290 + S * 0.5, opMid + H * 0.5),
        (504, opMid + H * 0.5), (504, opMid - H * 0.5), (290 + S * 0.5, opMid - H * 0.5),
        (290 + S * 0.5, opMid - 210), (290 - S * 0.5, opMid - 210), (290 - S * 0.5, opMid - H * 0.5),
        (76, opMid - H * 0.5), (76, opMid + H * 0.5), (290 - S * 0.5, opMid + H * 0.5),
    ], True)])
    g["equal"] = (0x003D, advOp, [
        make_rect(76, opMid + 58, 504, opMid + 58 + H, True),
        make_rect(76, opMid - 58 - H, 504, opMid - 58, True),
    ])

    advPct = AW(832, 876)
    pR = 132
    pIn = max(34, pR - CS * 0.68)
    g["percent"] = (0x0025, advPct, [
        make_oval(206, CAP - pR, pR, pR, k=K, ccw=True),
        make_oval(206, CAP - pR, pIn, pIn, k=K_IN, ccw=False),
        make_oval(advPct - 206, pR, pR, pR, k=K, ccw=True),
        make_oval(advPct - 206, pR, pIn, pIn, k=K_IN, ccw=False),
        make_poly([(advPct - 186 - CS * 0.85, CAP), (advPct - 186, CAP), (186 + CS * 0.85, 0), (186, 0)], True),
    ])

    advAmp = AW(694, 738)
    amCx, amL, amR = advAmp * 0.45, SB_CR, advAmp - 40
    amMid = R(CAP * 0.50)
    g["ampersand"] = (0x0026, advAmp, [
        ensure_winding([
            ("line", amR, 0), ("line", amR - CS * 1.05, 0), ("line", amCx + 86, 128),
            ("off", amCx + 28, 34), ("off", amCx - 24, bot), ("curve", amCx - 54, bot),
            ("off", 142, bot), ("off", amL, 62), ("curve", amL, 198),
            ("off", amL, 296), ("off", 136, amMid - 12), ("curve", amCx - 74, amMid + 46),
            ("off", amCx - 124, amMid + 106), ("off", amCx - 134, CAP - 178), ("curve", amCx - 134, CAP - 126),
            ("off", amCx - 134, CAP - 32), ("off", amCx - 70, top), ("curve", amCx - 4, top),
            ("off", amCx + 96, top), ("off", amCx + 150, CAP - 42), ("curve", amCx + 150, CAP - 136),
            ("off", amCx + 150, amMid + 84), ("off", amCx + 88, amMid + 22), ("curve", amCx - 10, amMid - 34),
            ("line", amCx + 108, 198), ("line", amR - 86, 336), ("line", amR - 2, 336), ("line", amCx + 144, 134),
        ], True),
        ensure_winding([
            ("curve", amCx - 2, top - CH),
            ("off", amCx - 48, top - CH), ("off", amCx - 66, CAP - 88), ("curve", amCx - 66, CAP - 132),
            ("off", amCx - 66, amMid + 98), ("off", amCx - 38, amMid + 58), ("curve", amCx - 8, amMid + 26),
            ("off", amCx + 42, amMid + 62), ("off", amCx + 70, CAP - 180), ("curve", amCx + 70, CAP - 136),
            ("off", amCx + 70, CAP - 88), ("off", amCx + 42, top - CH),
        ], False),
        ensure_winding([
            ("curve", amCx - 48, bot + CH),
            ("off", amCx + 4, bot + CH), ("off", amCx + 38, 108), ("curve", amCx + 58, 160),
            ("line", amCx - 54, amMid - 12),
            ("off", amL + CS, amMid - 72), ("off", amL + CS, 270), ("curve", amL + CS, 198),
            ("off", amL + CS, 114), ("off", amCx - 98, bot + CH),
        ], False),
    ])

    advAt = AW(924, 964)
    atCx, atCy = advAt * 0.5, CAP * 0.455
    atRx, atRy = advAt * 0.5 - 48, CAP * 0.465
    atS, atH = R(S * 0.78), R(H * 0.78)
    atInRx, atInRy = atRx - atS, atRy - atH
    aIRx, aIRy = R(atRx * 0.42), R(atRy * 0.44)
    g["at"] = (0x0040, advAt, [
        ensure_winding([
            ("curve", atCx, atCy + atRy),
            ("off", atCx + atRx * K, atCy + atRy), ("off", atCx + atRx, atCy + atRy * K), ("curve", atCx + atRx, atCy),
            ("off", atCx + atRx, atCy - atRy * 0.44), ("off", atCx + atRx * 0.80, atCy - atRy * 0.56), ("curve", atCx + aIRx + atS, atCy - atRy * 0.56),
            ("line", atCx + aIRx + atS, atCy + aIRy), ("line", atCx + aIRx, atCy + aIRy), ("line", atCx + aIRx, atCy + aIRy - 54),
            ("off", atCx + aIRx - 36, atCy + aIRy + 8), ("off", atCx + 18, atCy + aIRy + 12), ("curve", atCx - 16, atCy + aIRy + 12),
            ("off", atCx - aIRx - 24, atCy + aIRy + 12), ("off", atCx - aIRx - 24, atCy - aIRy - 12), ("curve", atCx - 16, atCy - aIRy - 12),
            ("off", atCx + 38, atCy - aIRy - 12), ("off", atCx + aIRx - 24, atCy - aIRy + 24), ("curve", atCx + aIRx, atCy - aIRy + 62),
            ("line", atCx + aIRx, atCy - aIRy - 12),
            ("line", atCx + aIRx + atS, atCy - aIRy - 12),
            ("off", atCx + atRx - atS, atCy - atRy * 0.46), ("off", atCx + atInRx, atCy - atInRy * 0.24), ("curve", atCx + atInRx, atCy),
            ("off", atCx + atInRx, atCy + atInRy * K_IN), ("off", atCx + atInRx * K_IN, atCy + atInRy), ("curve", atCx, atCy + atInRy),
            ("off", atCx - atInRx * K_IN, atCy + atInRy), ("off", atCx - atInRx, atCy + atInRy * K_IN), ("curve", atCx - atInRx, atCy),
            ("off", atCx - atInRx, atCy - atInRy * K_IN), ("off", atCx - atInRx * K_IN, atCy - atInRy), ("curve", atCx, atCy - atInRy),
            ("off", atCx + atInRx * 0.45, atCy - atInRy), ("off", atCx + atInRx * 0.65, atCy - atInRy + 26), ("curve", atCx + atInRx * 0.72, atCy - atInRy + 52),
            ("line", atCx + atRx * 0.78, atCy - atRy + 24),
            ("off", atCx + atRx * 0.56, atCy - atRy), ("off", atCx + atRx * 0.28, atCy - atRy), ("curve", atCx, atCy - atRy),
            ("off", atCx - atRx * K, atCy - atRy), ("off", atCx - atRx, atCy - atRy * K), ("curve", atCx - atRx, atCy),
            ("off", atCx - atRx, atCy + atRy * K), ("off", atCx - atRx * K, atCy + atRy),
        ], True),
        make_oval(atCx - 12, atCy, max(44, aIRx - atS * 0.86), max(46, aIRy - atH * 0.86), k=K_IN, ccw=False),
    ])

    return g


def glif_filename(name):
    return "".join(f"{c}_" if c.isupper() else c for c in name) + ".glif"


def write_ufo_master(m, glyphs):
    ufo_dir = SOURCES_DIR / m["ufo_name"]
    glyphs_dir = ufo_dir / "glyphs"
    glyphs_dir.mkdir(parents=True, exist_ok=True)

    for old in glyphs_dir.glob("*.glif"):
        old.unlink()

    with open(ufo_dir / "metainfo.plist", "wb") as f:
        plistlib.dump({"creator": "monolithy.v2", "formatVersion": 3}, f)
    with open(ufo_dir / "layercontents.plist", "wb") as f:
        plistlib.dump([["public.default", "glyphs"]], f)

    fontinfo = {
        "familyName": "Monolithy",
        "styleName": m["styleName"],
        "styleMapFamilyName": "Monolithy",
        "styleMapStyleName": "bold" if m["weight"] >= 700 else "regular",
        "versionMajor": 0,
        "versionMinor": 4,
        "unitsPerEm": 1000,
        "ascender": 752,
        "descender": -212,
        "capHeight": m["CAP"],
        "xHeight": m["XH"],
        "italicAngle": 0,
        "openTypeOS2WeightClass": m["weight"],
        "openTypeOS2WidthClass": 5,
        "openTypeOS2TypoAscender": 752,
        "openTypeOS2TypoDescender": -212,
        "openTypeOS2TypoLineGap": 236,
        "openTypeOS2WinAscent": 960,
        "openTypeOS2WinDescent": 240,
        "openTypeHheaAscender": 960,
        "openTypeHheaDescender": -240,
        "openTypeHheaLineGap": 0,
        "openTypeOS2VendorID": "MNRT",
        "copyright": "Copyright (c) 2026 Monority Studio. All rights reserved.",
    }
    with open(ufo_dir / "fontinfo.plist", "wb") as f:
        plistlib.dump(fontinfo, f)

    contents = {}
    for name, (cp, adv, contours) in glyphs.items():
        fname = glif_filename(name)
        contents[name] = fname

        class _Glyph:
            pass

        gl = _Glyph()
        gl.name = name
        gl.width = R(adv)
        gl.unicodes = [cp] if cp is not None else []

        def draw_points(pen, _contours=contours):
            for c in _contours:
                pen.beginPath()
                for seg_type, x, y in c:
                    if seg_type == "off":
                        pen.addPoint((x, y), segmentType=None)
                    else:
                        pen.addPoint((x, y), segmentType=seg_type, smooth=(seg_type == "curve"))
                pen.endPath()

        xml = writeGlyphToString(name, glyphObject=gl, drawPointsFunc=draw_points, formatVersion=2)
        (glyphs_dir / fname).write_text(xml, encoding="utf-8")

    with open(glyphs_dir / "contents.plist", "wb") as f:
        plistlib.dump(contents, f)

    # Features.fea référence les classes & kerning (générés par auto_space.py dans groups/kerning.plist)
    (ufo_dir / "features.fea").write_text("languagesystem DFLT dflt;\nlanguagesystem latn dflt;\n", encoding="utf-8")
    print(f"Generated {m['ufo_name']} ({m['weight']}): {len(glyphs)} glyphs")


def verify_interpolation_compatibility(all_masters):
    base_name, base = all_masters[0]
    for other_name, other in all_masters[1:]:
        assert set(base.keys()) == set(other.keys()), "Glyph set mismatch!"
        for gname in sorted(base.keys()):
            c0 = base[gname][2]
            c1 = other[gname][2]
            assert len(c0) == len(c1), f"Contour count mismatch on {gname}: {len(c0)} vs {len(c1)}"
            for idx, (p0, p1) in enumerate(zip(c0, c1)):
                t0 = [p[0] for p in p0]
                t1 = [p[0] for p in p1]
                assert t0 == t1, f"Point/segment mismatch on {gname}[{idx}]: {len(t0)} vs {len(t1)}"
    print("OK: 100% strict interpolation compatibility verified across all masters!")


def main():
    built = []
    for m in MASTERS:
        glyphs = build_master_glyphs(m)
        built.append((m["ufo_name"], glyphs))
        write_ufo_master(m, glyphs)
    verify_interpolation_compatibility(built)


if __name__ == "__main__":
    main()
