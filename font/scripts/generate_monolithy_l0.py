#!/opt/fonts/build/bin/python3
"""
Monolithy — Générateur UFO v3 unifié (Latin L0 complet : A-Z, a-z, 0-9, ponctuation UI)
Invariants stricts (10/10 Clean Modern Pro, proportions Geist/Lato) :
- 1000 UPM · capHeight 716 · xHeight 528 · ascender 752 · descender -212 · overshoot 16
- Épaisseurs uniformes : stem 86, hBar 76 (0.88x) · capStem 92, capBar 80 (0.87x)
- Courbe unique partagée : superellipse K = 0.60 (moderne, tendue, chaleureuse, zéro facette)
- Terminaisons strictement orthogonales 90°
- Sens PostScript/UFO strict : CCW extérieur, CW contre-poinçon
"""
import math
import plistlib
from pathlib import Path
from fontTools.ufoLib.glifLib import writeGlyphToString

UFO_DIR = Path(__file__).resolve().parents[1] / "sources" / "Monolithy-Regular.ufo"
GLYPHS_DIR = UFO_DIR / "glyphs"

CAP = 716
XH = 528
ASC = 752
DESC = -212
OV = 16
S = 86
H = 76
CS = 92
CH = 80
K = 0.65
K_IN = 0.63


def R(v):
    return int(round(v))


def diag_w(dx, dy, thick):
    return R(thick * math.hypot(dx, dy) / max(1.0, abs(dy)))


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
            out.append(p)
        else:
            prev = contour[(i - 1) % n]
            out.append(("curve" if prev[0] == "off" else "line", p[1], p[2]))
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


def make_oval(cx, cy, rx, ry, k=K, ccw=True):
    kx, ky = rx * k, ry * k
    pts = [
        ("curve", R(cx), R(cy + ry)),
        ("off", R(cx - kx), R(cy + ry)),
        ("off", R(cx - rx), R(cy + ky)),
        ("curve", R(cx - rx), R(cy)),
        ("off", R(cx - rx), R(cy - ky)),
        ("off", R(cx - kx), R(cy - ry)),
        ("curve", R(cx), R(cy - ry)),
        ("off", R(cx + kx), R(cy - ry)),
        ("off", R(cx + rx), R(cy - ky)),
        ("curve", R(cx + rx), R(cy)),
        ("off", R(cx + rx), R(cy + ky)),
        ("off", R(cx + kx), R(cy + ry)),
    ]
    return ensure_winding(pts, ccw=ccw)


def eval_cubic(p0, p1, p2, p3, t):
    mt = 1.0 - t
    x = mt**3 * p0[0] + 3 * mt**2 * t * p1[0] + 3 * mt * t**2 * p2[0] + t**3 * p3[0]
    y = mt**3 * p0[1] + 3 * mt**2 * t * p1[1] + 3 * mt * t**2 * p2[1] + t**3 * p3[1]
    dx = 3 * mt**2 * (p1[0] - p0[0]) + 6 * mt * t * (p2[0] - p1[0]) + 3 * t**2 * (p3[0] - p2[0])
    dy = 3 * mt**2 * (p1[1] - p0[1]) + 6 * mt * t * (p2[1] - p1[1]) + 3 * t**2 * (p3[1] - p2[1])
    return (x, y), (dx, dy)


def fit_cubics(pts):
    n = len(pts)
    out = []
    for i in range(n - 1):
        p0, p1, p2, p3 = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(n - 1, i + 2)]
        c1x, c1y = p1[0] + (p2[0] - p0[0]) / 6.0, p1[1] + (p2[1] - p0[1]) / 6.0
        c2x, c2y = p2[0] - (p3[0] - p1[0]) / 6.0, p2[1] - (p3[1] - p1[1]) / 6.0
        if i == 0:
            out.append(("line", R(p1[0]), R(p1[1])))
        out.append(("off", R(c1x), R(c1y)))
        out.append(("off", R(c2x), R(c2y)))
        out.append(("curve", R(p2[0]), R(p2[1])))
    return out


def stroke_spine_ccw(segs, half_w_fn, steps=5, flat_ends=True):
    left_pts, right_pts = [], []
    for s_idx, (p0, p1, p2, p3) in enumerate(segs):
        for k_i in range(0 if s_idx == 0 else 1, steps + 1):
            t = k_i / steps
            (x, y), (dx, dy) = eval_cubic(p0, p1, p2, p3, t)
            mag = math.hypot(dx, dy) or 1.0
            nx, ny = -dy / mag, dx / mag
            hw = half_w_fn(nx, ny)
            left_pts.append((x + nx * hw, y + ny * hw))
            right_pts.append((x - nx * hw, y - ny * hw))
    if flat_ends and len(left_pts) >= 2:
        y0 = (left_pts[0][1] + right_pts[0][1]) * 0.5
        y1 = (left_pts[-1][1] + right_pts[-1][1]) * 0.5
        left_pts[0] = (left_pts[0][0], y0)
        right_pts[0] = (right_pts[0][0], y0)
        left_pts[-1] = (left_pts[-1][0], y1)
        right_pts[-1] = (right_pts[-1][0], y1)
    return ensure_winding(fit_cubics(left_pts) + fit_cubics(list(reversed(right_pts))), ccw=True)


def draw_arch(xL, r, has_asc=False):
    xIn = xL + S
    top = XH + OV
    joinY = R(XH * 0.72)
    yTurn = R(XH * 0.60)
    peak = R(xIn + (r - xIn) * 0.52)
    inPeak = peak - 5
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
        ("off", inPeak - (inPeak - xIn) * K_IN, top - H),
        ("off", xIn, yTurn + (top - H - yTurn) * K_IN),
        ("curve", xIn, yTurn),
        ("line", xIn, 0),
        ("line", xL, 0),
    ], ccw=True)


def make_bowl_stem(is_right=False, has_asc=False, has_desc=False):
    """b/d/p/q : panse construite exactement comme o (parois 100% uniformes, zéro renflement côté fût)."""
    adv, sb = 574, 56
    top, bot = XH + OV, -OV
    cy, ry = XH / 2, XH / 2 + OV
    ky = ry * K
    inRy = ry - H
    inKy = inRy * K_IN
    yTop = ASC if has_asc else XH
    yBot = DESC if has_desc else 0
    yJTop, yJBot = R(XH * 0.78), R(XH * 0.22)
    xL = adv - sb - S if is_right else sb
    xR = xL + S
    if not is_right:
        bR = adv - 40
        # Centre de la panse aligné sur la largeur utile (xL+S/2 .. bR) pour épaisseur uniforme
        cx = (xR - 14 + bR) / 2
        rxOut = bR - cx
        kxOut = rxOut * K
        outer = ensure_winding([
            ("line", xL, yTop), ("line", xR, yTop), ("line", xR, yJTop),
            ("off", xR + 6, yJTop + (top - yJTop) * K), ("off", cx - kxOut * 0.78, top), ("curve", cx, top),
            ("off", cx + kxOut, top), ("off", bR, cy + ky), ("curve", bR, cy),
            ("off", bR, cy - ky), ("off", cx + kxOut, bot), ("curve", cx, bot),
            ("off", cx - kxOut * 0.78, bot), ("off", xR + 6, yJBot - (yJBot - bot) * K), ("curve", xR, yJBot),
            ("line", xR, yBot), ("line", xL, yBot),
        ], ccw=True)
        inL, inR = xR, bR - S
        inCx = (inL + inR) / 2
        inRx = (inR - inL) / 2
        inner = make_oval(inCx, cy, inRx, inRy, k=K_IN, ccw=False)
    else:
        bL = 40
        cx = (bL + xL + 14) / 2
        rxOut = cx - bL
        kxOut = rxOut * K
        outer = ensure_winding([
            ("line", xL, yTop), ("line", xR, yTop), ("line", xR, yBot), ("line", xL, yBot), ("line", xL, yJBot),
            ("off", xL - 6, yJBot - (yJBot - bot) * K), ("off", cx + kxOut * 0.78, bot), ("curve", cx, bot),
            ("off", cx - kxOut, bot), ("off", bL, cy - ky), ("curve", bL, cy),
            ("off", bL, cy + ky), ("off", cx - kxOut, top), ("curve", cx, top),
            ("off", cx + kxOut * 0.78, top), ("off", xL - 6, yJTop + (top - yJTop) * K), ("curve", xL, yJTop),
        ], ccw=True)
        inL, inR = bL + S, xL
        inCx = (inL + inR) / 2
        inRx = (inR - inL) / 2
        inner = make_oval(inCx, cy, inRx, inRy, k=K_IN, ccw=False)
    return adv, [outer, inner]


def build_all_glyphs():
    g = {}
    g["space"] = (0x0020, 260, [])
    g["uni00A0"] = (0x00A0, 260, [])

    # =========================================================================
    # 1. CAPITALES (A–Z)
    # =========================================================================

    # A (sommet fin 84 u, barre équilibrée à 0.30)
    sw = diag_w(300, CAP, CS * 0.92)
    barY = R(CAP * 0.30)
    g["A"] = (0x0041, 680, [
        make_poly([(298, CAP), (382, CAP), (642, 0), (642 - sw, 0), (484, barY - CH // 2), (196, barY - CH // 2), (38 + sw, 0), (38, 0)], True),
        make_poly([(340, CAP - R(CH * 1.42)), (226, barY + CH // 2), (454, barY + CH // 2)], False),
    ])

    # B
    midB = R(CAP * 0.52)
    rTop, rBot = 564, 594
    xL, xIn = 70, 70 + CS
    g["B"] = (0x0042, 650, [
        ensure_winding([
            ("line", xL, CAP), ("line", 368, CAP),
            ("off", 502, CAP), ("off", rTop, CAP - 56), ("curve", rTop, R((CAP + midB) / 2)),
            ("off", rTop, midB + 46), ("off", 516, midB + 12), ("curve", 450, midB),
            ("off", 538, midB - 14), ("off", rBot, midB - 58), ("curve", rBot, R(midB / 2)),
            ("off", rBot, 56), ("off", 512, 0), ("curve", 380, 0),
            ("line", xL, 0),
        ], True),
        ensure_winding([
            ("line", xIn, CAP - CH), ("line", xIn, midB + CH // 2), ("line", 362, midB + CH // 2),
            ("off", 442, midB + CH // 2), ("off", rTop - CS, midB + 56), ("curve", rTop - CS, R((CAP + midB) / 2)),
            ("off", rTop - CS, CAP - 92), ("off", 442, CAP - CH), ("curve", 360, CAP - CH),
        ], False),
        ensure_winding([
            ("line", xIn, midB - CH // 2), ("line", xIn, CH), ("line", 374, CH),
            ("off", 464, CH), ("off", rBot - CS, 92), ("curve", rBot - CS, R(midB / 2)),
            ("off", rBot - CS, midB - 64), ("off", 464, midB - CH // 2), ("curve", 372, midB - CH // 2),
        ], False),
    ])

    # C
    cx, cy, l, r, top, bot, ry = 382, CAP / 2, 52, 654, CAP + OV, -OV, CAP / 2 + OV
    inL, inR = l + CS, r - CS
    g["C"] = (0x0043, 704, [ensure_winding([
        ("curve", cx, top), ("off", cx + (r - cx) * K, top), ("off", r, cy + ry * K * 0.86), ("curve", r, CAP - 196),
        ("line", inR, CAP - 196), ("off", inR - 6, cy + (ry - CH) * K_IN * 0.8), ("off", cx + (inR - cx) * K_IN, top - CH), ("curve", cx, top - CH),
        ("off", cx - (cx - inL) * K_IN, top - CH), ("off", inL, cy + (ry - CH) * K_IN), ("curve", inL, cy),
        ("off", inL, cy - (ry - CH) * K_IN), ("off", cx - (cx - inL) * K_IN, bot + CH), ("curve", cx, bot + CH),
        ("off", cx + (inR - cx) * K_IN, bot + CH), ("off", inR - 6, cy - (ry - CH) * K_IN * 0.8), ("curve", inR, 196),
        ("line", r, 196), ("off", r, cy - ry * K * 0.86), ("off", cx + (r - cx) * K, bot), ("curve", cx, bot),
        ("off", cx - (cx - l) * K, bot), ("off", l, cy - ry * K), ("curve", l, cy),
        ("off", l, cy + ry * K), ("off", cx - (cx - l) * K, top),
    ], True)])

    # D
    dR = 664
    g["D"] = (0x0044, 720, [
        ensure_winding([
            ("line", 70, CAP), ("line", 364, CAP),
            ("off", 364 + (dR - 364) * K, CAP), ("off", dR, CAP / 2 + (CAP / 2) * K), ("curve", dR, CAP / 2),
            ("off", dR, CAP / 2 - (CAP / 2) * K), ("off", 364 + (dR - 364) * K, 0), ("curve", 364, 0),
            ("line", 70, 0),
        ], True),
        ensure_winding([
            ("line", 70 + CS, CAP - CH), ("line", 70 + CS, CH), ("line", 360, CH),
            ("off", 360 + (dR - CS - 360) * K_IN, CH), ("off", dR - CS, CAP / 2 - (CAP / 2 - CH) * K_IN), ("curve", dR - CS, CAP / 2),
            ("off", dR - CS, CAP / 2 + (CAP / 2 - CH) * K_IN), ("off", 360 + (dR - CS - 360) * K_IN, CAP - CH), ("curve", 360, CAP - CH),
        ], False),
    ])

    # E & F (élargis pour harmoniser avec H/R/O)
    midE = R(CAP * 0.51)
    g["E"] = (0x0045, 600, [make_poly([
        (68, CAP), (552, CAP), (552, CAP - CH), (68 + CS, CAP - CH),
        (68 + CS, midE + CH // 2), (508, midE + CH // 2), (508, midE - CH // 2), (68 + CS, midE - CH // 2),
        (68 + CS, CH), (558, CH), (558, 0), (68, 0),
    ], True)])
    g["F"] = (0x0046, 558, [make_poly([
        (68, CAP), (522, CAP), (522, CAP - CH), (68 + CS, CAP - CH),
        (68 + CS, midE + CH // 2), (476, midE + CH // 2), (476, midE - CH // 2), (68 + CS, midE - CH // 2),
        (68 + CS, 0), (68, 0),
    ], True)])

    # G (harmonisé sur largeur 618 / adv 724)
    gCx, gL, gR, gBarY = 368, 48, 666, R(CAP * 0.44)
    gInL, gInR = gL + CS, gR - CS
    g["G"] = (0x0047, 724, [ensure_winding([
        ("curve", gCx, top), ("off", gCx + (gR - gCx) * K, top), ("off", gR, cy + ry * K * 0.88), ("curve", gR - 6, CAP - 190),
        ("line", gInR - 6, CAP - 190), ("off", gInR - 10, cy + (ry - CH) * K_IN * 0.82), ("off", gCx + (gInR - gCx) * K_IN, top - CH), ("curve", gCx, top - CH),
        ("off", gCx - (gCx - gInL) * K_IN, top - CH), ("off", gInL, cy + (ry - CH) * K_IN), ("curve", gInL, cy),
        ("off", gInL, cy - (ry - CH) * K_IN), ("off", gCx - (gCx - gInL) * K_IN, bot + CH), ("curve", gCx, bot + CH),
        ("off", gCx + (gInR - gCx) * K_IN, bot + CH), ("off", gInR, 128), ("curve", gInR, gBarY - CH),
        ("line", 378, gBarY - CH), ("line", 378, gBarY), ("line", gR, gBarY), ("line", gR, 0), ("line", gInR, 0), ("line", gInR, 76),
        ("off", gInR - 40, 14), ("off", gCx + (gR - gCx) * 0.42, bot), ("curve", gCx, bot),
        ("off", gCx - (gCx - gL) * K, bot), ("off", gL, cy - ry * K), ("curve", gL, cy),
        ("off", gL, cy + ry * K), ("off", gCx - (gCx - gL) * K, top),
    ], True)])

    # H & I (I resserré à 228 -> lsb/rsb = 68, harmonisé avec H)
    g["H"] = (0x0048, 716, [make_poly([
        (66, CAP), (66 + CS, CAP), (66 + CS, midE + CH // 2), (650 - CS, midE + CH // 2), (650 - CS, CAP), (650, CAP),
        (650, 0), (650 - CS, 0), (650 - CS, midE - CH // 2), (66 + CS, midE - CH // 2), (66 + CS, 0), (66, 0),
    ], True)])
    g["I"] = (0x0049, 228, [make_rect(68, 0, 68 + CS, CAP, True)])

    # J
    jR = 456
    g["J"] = (0x004A, 520, [ensure_winding([
        ("line", jR - CS, CAP), ("line", jR, CAP), ("line", jR, 198),
        ("off", jR, 56), ("off", 380, -OV), ("curve", 248, -OV),
        ("off", 122, -OV), ("off", 54, 58), ("curve", 48, 174),
        ("line", 48 + CS, 174), ("off", 56 + CS, 102), ("off", 168, CH - 10), ("curve", 248, CH - 10),
        ("off", 336, CH - 10), ("off", jR - CS, 108), ("curve", jR - CS, 200),
    ], True)])

    # K (jonction allégée, épaisseur diagonale identique à H/N/M -> zéro masse lourde)
    kR, kJoin = 594, R(CAP * 0.38)
    swK = diag_w(kR - (68 + CS), CAP - kJoin, CS * 0.88)
    kLegX = R(68 + CS + (kR - (68 + CS)) * 0.30)
    kLegY = kJoin + R((CAP - kJoin) * 0.28)
    g["K"] = (0x004B, 642, [make_poly([
        (68, CAP), (68 + CS, CAP), (68 + CS, kJoin + 44), (kR - swK, CAP), (kR, CAP),
        (kLegX + R(swK * 0.28), kLegY), (kR + 6, 0), (kR + 6 - swK, 0),
        (kLegX - R(swK * 0.36), kLegY - 52), (68 + CS, kJoin - 56), (68 + CS, 0), (68, 0),
    ], True)])

    # L
    g["L"] = (0x004C, 530, [make_poly([(70, CAP), (70 + CS, CAP), (70 + CS, CH), (490, CH), (490, 0), (70, 0)], True)])

    # M
    mL, mR, mMid = 66, 762, 414
    swM = diag_w(mMid - mL, CAP, CS * 0.92)
    apexW = R(CS * 0.54)
    g["M"] = (0x004D, 828, [make_poly([
        (mL, CAP), (mL + swM, CAP), (mMid, R(CH * 1.48)), (mR - swM, CAP), (mR, CAP),
        (mR, 0), (mR - CS, 0), (mR - CS, R(CAP * 0.77)),
        (mMid + apexW // 2, 0), (mMid - apexW // 2, 0),
        (mL + CS, R(CAP * 0.77)), (mL + CS, 0), (mL, 0),
    ], True)])

    # N
    nL, nR = 70, 650
    swN = diag_w(nR - nL - CS, CAP, CS * 0.94)
    g["N"] = (0x004E, 720, [make_poly([
        (nL, CAP), (nL + swN, CAP), (nR - CS, R(CH * 1.45)), (nR - CS, CAP), (nR, CAP),
        (nR, 0), (nR - swN, 0), (nL + CS, CAP - R(CH * 1.45)), (nL + CS, 0), (nL, 0),
    ], True)])

    # O (harmonisé sur w=640 / adv=732, identique Geist 739)
    g["O"] = (0x004F, 732, [
        make_oval(366, CAP / 2, 320, CAP / 2 + OV, k=K, ccw=True),
        make_oval(366, CAP / 2, 320 - CS, CAP / 2 + OV - CH, k=K_IN, ccw=False),
    ])

    # P & R
    bowlBot = R(CAP * 0.44)
    pR, midPR, rPR = 572, (CAP + bowlBot) / 2, (CAP - bowlBot) / 2
    inPR = rPR - CH
    g["P"] = (0x0050, 636, [
        ensure_winding([
            ("line", 70, CAP), ("line", 362, CAP),
            ("off", 362 + (pR - 362) * K, CAP), ("off", pR, midPR + rPR * K), ("curve", pR, midPR),
            ("off", pR, midPR - rPR * K), ("off", 362 + (pR - 362) * K, bowlBot), ("curve", 362, bowlBot),
            ("line", 70 + CS, bowlBot), ("line", 70 + CS, 0), ("line", 70, 0),
        ], True),
        ensure_winding([
            ("line", 70 + CS, CAP - CH), ("line", 70 + CS, bowlBot + CH), ("line", 356, bowlBot + CH),
            ("off", 356 + (pR - CS - 356) * K_IN, bowlBot + CH), ("off", pR - CS, midPR - inPR * K_IN), ("curve", pR - CS, midPR),
            ("off", pR - CS, midPR + inPR * K_IN), ("off", 356 + (pR - CS - 356) * K_IN, CAP - CH), ("curve", 356, CAP - CH),
        ], False),
    ])

    # Q
    qCx, qRx = 384, 340
    g["Q"] = (0x0051, 768, [
        ensure_winding([
            ("curve", qCx, cy + ry), ("off", qCx + qRx * K, cy + ry), ("off", qCx + qRx, cy + ry * K), ("curve", qCx + qRx, cy),
            ("off", qCx + qRx, cy - ry * K * 0.72), ("off", qCx + qRx * 0.76, cy - ry * 0.72), ("curve", qCx + 210, cy - ry + 64),
            ("line", 694, -56), ("line", 598, -56), ("line", 498, cy - ry + 14),
            ("off", qCx + 68, cy - ry), ("off", qCx + 32, cy - ry), ("curve", qCx, cy - ry),
            ("off", qCx - qRx * K, cy - ry), ("off", qCx - qRx, cy - ry * K), ("curve", qCx - qRx, cy),
            ("off", qCx - qRx, cy + ry * K), ("off", qCx - qRx * K, cy + ry),
        ], True),
        make_oval(qCx, cy, qRx - CS, ry - CH, k=K_IN, ccw=False),
    ])

    legW = diag_w(606 - 334, bowlBot, CS * 0.96)
    g["R"] = (0x0052, 664, [
        ensure_winding([
            ("line", 70, CAP), ("line", 364, CAP),
            ("off", 364 + (pR - 364) * K, CAP), ("off", pR, midPR + rPR * K), ("curve", pR, midPR),
            ("off", pR, midPR - rPR * K), ("off", 424 + (pR - 424) * K, bowlBot), ("curve", 424, bowlBot),
            ("line", 606, 0), ("line", 606 - legW, 0), ("line", 334, bowlBot),
            ("line", 70 + CS, bowlBot), ("line", 70 + CS, 0), ("line", 70, 0),
        ], True),
        ensure_winding([
            ("line", 70 + CS, CAP - CH), ("line", 70 + CS, bowlBot + CH), ("line", 358, bowlBot + CH),
            ("off", 358 + (pR - CS - 358) * K_IN, bowlBot + CH), ("off", pR - CS, midPR - inPR * K_IN), ("curve", pR - CS, midPR),
            ("off", pR - CS, midPR + inPR * K_IN), ("off", 358 + (pR - CS - 358) * K_IN, CAP - CH), ("curve", 358, CAP - CH),
        ], False),
    ])

    # S (épine cubique exacte, terminaisons 90°)
    SCx = 315
    STopC, SBotC = CAP + OV - CH * 0.5, -OV + CH * 0.5
    SMidY = R(CAP * 0.51)
    STopR, STopL = 556 - CS * 0.48, 74 + CS * 0.48
    SBotR, SBotL = 574 - CS * 0.48, 56 + CS * 0.48
    STopCY, SBotCY = R((SMidY + STopC) / 2) + 8, R((SBotC + SMidY) / 2) - 8
    SSegs = [
        ((STopR, CAP - 166), (STopR, STopC - (STopC - (CAP - 166)) * (1 - K)), (SCx + (STopR - SCx) * K, STopC), (SCx, STopC)),
        ((SCx, STopC), (SCx - (SCx - STopL) * K, STopC), (STopL, STopC - (STopC - STopCY) * (1 - K)), (STopL, STopCY)),
        ((STopL, STopCY), (STopL, SMidY + 46), (SBotR, SMidY - 46), (SBotR, SBotCY)),
        ((SBotR, SBotCY), (SBotR, SBotC + (SBotCY - SBotC) * (1 - K)), (SCx + (SBotR - SCx) * K, SBotC), (SCx, SBotC)),
        ((SCx, SBotC), (SCx - (SCx - SBotL) * K, SBotC), (SBotL, SBotC + (176 - SBotC) * (1 - K)), (SBotL, 176)),
    ]
    g["S"] = (0x0053, 630, [stroke_spine_ccw(SSegs, lambda nx, ny: (CH * 0.50) * (1 - abs(nx)) + (CS * 0.47) * abs(nx), steps=5, flat_ends=True)])

    # T
    tMid = 305
    g["T"] = (0x0054, 610, [make_poly([
        (32, CAP), (578, CAP), (578, CAP - CH), (tMid + CS // 2, CAP - CH),
        (tMid + CS // 2, 0), (tMid - CS // 2, 0), (tMid - CS // 2, CAP - CH), (32, CAP - CH),
    ], True)])

    # U
    uL, uR, uCx, uTurn = 70, 646, 358, R(CAP * 0.36)
    g["U"] = (0x0055, 716, [ensure_winding([
        ("line", uL, CAP), ("line", uL + CS, CAP), ("line", uL + CS, uTurn),
        ("off", uL + CS, uTurn - (uTurn - bot - CH) * K_IN), ("off", uCx - (uCx - uL - CS) * K_IN, bot + CH), ("curve", uCx, bot + CH),
        ("off", uCx + (uR - CS - uCx) * K_IN, bot + CH), ("off", uR - CS, uTurn - (uTurn - bot - CH) * K_IN), ("curve", uR - CS, uTurn),
        ("line", uR - CS, CAP), ("line", uR, CAP), ("line", uR, uTurn),
        ("off", uR, uTurn - (uTurn - bot) * K), ("off", uCx + (uR - uCx) * K, bot), ("curve", uCx, bot),
        ("off", uCx - (uCx - uL) * K, bot), ("off", uL, uTurn - (uTurn - bot) * K), ("curve", uL, uTurn),
    ], True)])

    # V, W, X, Y, Z
    swV = diag_w(300, CAP, CS * 0.94)
    g["V"] = (0x0056, 668, [make_poly([(34, CAP), (34 + swV, CAP), (334, R(CH * 1.55)), (634 - swV, CAP), (634, CAP), (334 + CS // 2, 0), (334 - CS // 2, 0)], True)])

    swW = diag_w(196, CAP, CS * 0.90)
    g["W"] = (0x0057, 940, [make_poly([
        (30, CAP), (30 + swW, CAP), (242, R(CH * 1.7)), (470 - CS // 2, CAP), (470 + CS // 2, CAP),
        (698, R(CH * 1.7)), (910 - swW, CAP), (910, CAP),
        (748, 0), (654, 0), (470, CAP - R(CH * 2.1)), (286, 0), (192, 0),
    ], True)])

    swX = diag_w(570, CAP, CS * 0.94)
    g["X"] = (0x0058, 650, [make_poly([
        (40, CAP), (40 + swX, CAP), (325, R(CAP * 0.56)), (610 - swX, CAP), (610, CAP),
        (325 + R(swX * 0.52), R(CAP * 0.50)), (616, 0), (616 - swX, 0),
        (325, R(CAP * 0.44)), (34 + swX, 0), (34, 0), (325 - R(swX * 0.52), R(CAP * 0.50)),
    ], True)])

    yJ = R(CAP * 0.41)
    swY = diag_w(260, CAP - yJ, CS * 0.94)
    g["Y"] = (0x0059, 640, [make_poly([
        (42, CAP), (42 + swY, CAP), (320, yJ + R(CH * 0.9)), (598 - swY, CAP), (598, CAP),
        (320 + CS // 2, yJ), (320 + CS // 2, 0), (320 - CS // 2, 0), (320 - CS // 2, yJ),
    ], True)])

    swZ = diag_w(490, CAP - 2 * CH, CS * 0.94)
    g["Z"] = (0x005A, 594, [make_poly([
        (52, CAP), (542, CAP), (542, CAP - CH), (52 + swZ, CH), (542, CH),
        (542, 0), (52, 0), (52, CH), (542 - swZ, CAP - CH), (52, CAP - CH),
    ], True)])

    # =========================================================================
    # 2. MINUSCULES (a–z)
    # =========================================================================

    # a (recalibré : contre-poinçon // aBTop, terminal 90°)
    aL, aR = 46, 500
    aIn = aR - S
    aTop, aBot = XH + OV, -OV
    aBTop, aMidX, aTurn = R(XH * 0.59), R((aL + aR) * 0.50), R(XH * 0.66)
    aBMidY, aBCx, aBRx, aBRy = (aBTop + aBot) / 2, (aL + aIn) / 2, (aIn - aL) / 2, (aBTop - aBot) / 2
    aTermY = XH - 134
    aInL, aInTop, aInBot = aL + S, aBTop - H, aBot + H
    aInCy, aInRy, aInCx, aInRx = (aInTop + aInBot) / 2, (aInTop - aInBot) / 2, (aInL + aIn) / 2, (aIn - aInL) / 2
    g["a"] = (0x0061, 556, [
        ensure_winding([
            ("line", aL + 16, aTermY), ("off", aL + 22, aTop - 22), ("off", aMidX - (aMidX - (aL + 16)) * K, aTop), ("curve", aMidX, aTop),
            ("off", aMidX + (aR - aMidX) * K, aTop), ("off", aR, aTurn + (aTop - aTurn) * K), ("curve", aR, aTurn),
            ("line", aR, 0), ("line", aIn, 0), ("line", aIn, 48),
            ("off", aIn - aBRx * 0.32, aBot), ("off", aBCx + aBRx * K * 0.55, aBot), ("curve", aBCx, aBot),
            ("off", aBCx - aBRx * K, aBot), ("off", aL, aBMidY - aBRy * K), ("curve", aL, aBMidY),
            ("off", aL, aBMidY + aBRy * K), ("off", aBCx - aBRx * K, aBTop), ("curve", aBCx, aBTop),
            ("line", aIn, aBTop), ("line", aIn, aTurn),
            ("off", aIn, aTurn + (aTop - H - aTurn) * K_IN), ("off", aMidX + (aIn - aMidX) * K_IN, aTop - H), ("curve", aMidX, aTop - H),
            ("off", aMidX - (aMidX - (aL + 16 + S)) * K_IN, aTop - H), ("off", aL + 16 + S, aTermY + 42), ("curve", aL + 16 + S, aTermY),
        ], True),
        ensure_winding([
            ("line", aIn, aInTop), ("line", aInCx, aInTop),
            ("off", aInCx - aInRx * K_IN, aInTop), ("off", aInL, aInCy + aInRy * K_IN), ("curve", aInL, aInCy),
            ("off", aInL, aInCy - aInRy * K_IN), ("off", aInCx - aInRx * K_IN, aInBot), ("curve", aInCx, aInBot),
            ("off", aInCx + aInRx * K_IN * 0.85, aInBot), ("off", aIn, aInCy - aInRy * K_IN * 0.75), ("curve", aIn, aInCy),
        ], False),
    ])

    advB, cB = make_bowl_stem(False, True, False)
    g["b"] = (0x0062, advB, cB)

    # c
    cL, cR, cCx, cCy, cRy = 44, 488, 282, XH / 2, XH / 2 + OV
    cInL, cInR = cL + S, cR - S
    g["c"] = (0x0063, 532, [ensure_winding([
        ("curve", cCx, aTop), ("off", cCx + (cR - cCx) * K, aTop), ("off", cR, cCy + cRy * K * 0.85), ("curve", cR, XH - 146),
        ("line", cInR, XH - 146), ("off", cInR - 6, cCy + (cRy - H) * K_IN * 0.8), ("off", cCx + (cInR - cCx) * K_IN, aTop - H), ("curve", cCx, aTop - H),
        ("off", cCx - (cCx - cInL) * K_IN, aTop - H), ("off", cInL, cCy + (cRy - H) * K_IN), ("curve", cInL, cCy),
        ("off", cInL, cCy - (cRy - H) * K_IN), ("off", cCx - (cCx - cInL) * K_IN, aBot + H), ("curve", cCx, aBot + H),
        ("off", cCx + (cInR - cCx) * K_IN, aBot + H), ("off", cInR - 6, cCy - (cRy - H) * K_IN * 0.8), ("curve", cInR, 146),
        ("line", cR, 146), ("off", cR, cCy - cRy * K * 0.85), ("off", cCx + (cR - cCx) * K, aBot), ("curve", cCx, aBot),
        ("off", cCx - (cCx - cL) * K, aBot), ("off", cL, cCy - cRy * K), ("curve", cL, cCy),
        ("off", cL, cCy + cRy * K), ("off", cCx - (cCx - cL) * K, aTop),
    ], True)])

    advD, cD = make_bowl_stem(True, True, False)
    g["d"] = (0x0064, advD, cD)

    # e (barre rehaussée à 248..324 pour équilibrer l'œil avec la panse de a, coupe 90°)
    eL, eR = 44, 520
    eCx, eCy, eRy = (eL + eR) / 2, XH / 2, XH / 2 + OV
    eInL, eInR = eL + S, eR - S
    eBarBot, eBarTop = 248, 248 + H
    g["e"] = (0x0065, 564, [
        ensure_winding([
            ("curve", eCx, aTop), ("off", eCx + (eR - eCx) * K, aTop), ("off", eR, eCy + eRy * K * 0.78), ("curve", eR, eBarBot),
            ("line", eInL, eBarBot),
            ("off", eInL + 4, eCy - (eCy - H) * K_IN * 0.72), ("off", eCx - (eCx - eInL) * K_IN * 0.85, aBot + H), ("curve", eCx + 6, aBot + H),
            ("off", eCx + (eInR - eCx) * K_IN * 0.9, aBot + H), ("off", eInR - 10, aBot + H + 42), ("curve", eInR - 4, 114),
            ("line", eR - 4, 114),
            ("off", eR - 20, 26), ("off", eCx + (eR - eCx) * K * 0.9, aBot), ("curve", eCx + 4, aBot),
            ("off", eCx - (eCx - eL) * K, aBot), ("off", eL, eCy - eRy * K), ("curve", eL, eCy),
            ("off", eL, eCy + eRy * K), ("off", eCx - (eCx - eL) * K, aTop),
        ], True),
        ensure_winding([
            ("curve", eCx, aTop - H), ("off", eCx + (eInR - eCx) * K_IN, aTop - H), ("off", eInR, eBarTop + (aTop - H - eBarTop) * K_IN), ("curve", eInR, eBarTop),
            ("line", eInL, eBarTop), ("off", eInL, eBarTop + (aTop - H - eBarTop) * K_IN), ("off", eCx - (eCx - eInL) * K_IN, aTop - H),
        ], False),
    ])

    # f
    fL, fR, fTop, fBarR = 104, 104 + S, ASC + 6, 316
    g["f"] = (0x0066, 340, [ensure_winding([
        ("line", 264, fTop), ("line", 316, fTop), ("line", 316, fTop - 68), ("line", fR + 26, fTop - 68),
        ("off", fR + 8, fTop - 68), ("off", fR, fTop - 88), ("curve", fR, fTop - 134),
        ("line", fR, XH), ("line", fBarR, XH), ("line", fBarR, XH - H), ("line", fR, XH - H),
        ("line", fR, 0), ("line", fL, 0), ("line", fL, XH - H), ("line", 36, XH - H), ("line", 36, XH), ("line", fL, XH),
        ("line", fL, fTop - 132), ("off", fL, fTop - 30), ("off", 168, fTop), ("curve", 264, fTop),
    ], True)])

    # g (panse alignée sur d/q + queue courbée parfaitement fluide, terminaison 90°)
    gML, gMR = 42, 518
    gMIn = gMR - S
    gMCx = (gML + gMIn + 14) / 2
    gMRx = gMCx - gML
    gMKx = gMRx * K
    tailBot = DESC + 14
    g["g"] = (0x0067, 574, [
        ensure_winding([
            ("line", gMIn, XH), ("line", gMR, XH), ("line", gMR, tailBot + 168),
            ("off", gMR, tailBot + 52), ("off", gMR - 72, tailBot), ("curve", 274, tailBot),
            ("off", 174, tailBot), ("off", 104, tailBot + 36), ("curve", 78, tailBot + 104),
            ("line", 78 + S, tailBot + 104),
            ("off", 176, tailBot + H + 12), ("off", 216, tailBot + H), ("curve", 274, tailBot + H),
            ("off", gMIn - 12, tailBot + H), ("off", gMIn, tailBot + H + 34), ("curve", gMIn, tailBot + H + 96),
            ("line", gMIn, R(XH * 0.22)),
            ("off", gMIn - 6, R(XH * 0.22) - (R(XH * 0.22) - aBot) * K), ("off", gMCx + gMKx * 0.78, aBot), ("curve", gMCx, aBot),
            ("off", gMCx - gMKx, aBot), ("off", gML, cCy - cRy * K), ("curve", gML, cCy),
            ("off", gML, cCy + cRy * K), ("off", gMCx - gMKx, aTop), ("curve", gMCx, aTop),
            ("off", gMCx + gMKx * 0.78, aTop), ("off", gMIn - 6, R(XH * 0.78) + (aTop - R(XH * 0.78)) * K), ("curve", gMIn, R(XH * 0.78)),
        ], True),
        make_oval((gML + S + gMIn) / 2, cCy, (gMIn - (gML + S)) / 2, cRy - H, k=K_IN, ccw=False),
    ])

    # h, i, j, k, l, m, n (i et l recalibrés à adv 214 -> lsb/rsb = 64, fini les trous !)
    g["h"] = (0x0068, 574, [draw_arch(58, 520, True)])
    g["i"] = (0x0069, 214, [make_rect(64, 0, 64 + S, XH, True), make_rect(64, XH + 86, 64 + S, XH + 86 + S, True)])
    g["j"] = (0x006A, 224, [
        ensure_winding([
            ("line", 72, XH), ("line", 72 + S, XH), ("line", 72 + S, DESC + 112),
            ("off", 72 + S, DESC), ("off", 114, DESC - 10), ("curve", 40, DESC - 10),
            ("line", 10, DESC - 10), ("line", 10, DESC + 62), ("line", 38, DESC + 62),
            ("off", 66, DESC + 62), ("off", 72, DESC + 78), ("curve", 72, DESC + 114),
        ], True),
        make_rect(72, XH + 86, 72 + S, XH + 86 + S, True),
    ])

    kMR, kMMid = 472, R(XH * 0.40)
    wArm = diag_w(kMR - (58 + S) - 24, XH - kMMid, S * 0.88)
    kMLegX = R(58 + S + (kMR - (58 + S)) * 0.30)
    kMLegY = kMMid + R((XH - kMMid) * 0.28)
    g["k"] = (0x006B, 510, [make_poly([
        (58, ASC), (58 + S, ASC), (58 + S, kMMid + 34), (kMR - wArm, XH), (kMR, XH),
        (kMLegX + R(wArm * 0.28), kMLegY), (kMR + 6, 0), (kMR + 6 - wArm, 0),
        (kMLegX - R(wArm * 0.34), kMLegY - 42), (58 + S, kMMid - 48), (58 + S, 0), (58, 0),
    ], True)])

    g["l"] = (0x006C, 214, [make_rect(64, 0, 64 + S, ASC, True)])

    # m
    mXL, mXR = 60, 822
    mIn = mXL + S
    mMidL = R((mXL + mXR - S) / 2)
    mMidR = mMidL + S
    mMidJ = R((mMidL + mMidR) / 2)
    mTurn, mJoin = R(XH * 0.60), R(XH * 0.72)
    a1, a2 = R((mIn + mMidL) * 0.52), R((mMidR + mXR) * 0.52)
    g["m"] = (0x006D, 876, [ensure_winding([
        ("line", mXL, XH), ("line", mIn, XH), ("line", mIn, mJoin),
        ("off", mIn, mJoin + (aTop - mJoin) * K), ("off", a1 - (a1 - mIn) * K, aTop), ("curve", a1, aTop),
        ("off", a1 + (mMidJ - a1) * K, aTop), ("off", mMidJ, mJoin + (aTop - mJoin) * K), ("curve", mMidJ, mJoin),
        ("off", mMidJ, mJoin + (aTop - mJoin) * K), ("off", a2 - (a2 - mMidJ) * K, aTop), ("curve", a2, aTop),
        ("off", a2 + (mXR - a2) * K, aTop), ("off", mXR, mTurn + (aTop - mTurn) * K), ("curve", mXR, mTurn),
        ("line", mXR, 0), ("line", mXR - S, 0), ("line", mXR - S, mTurn),
        ("off", mXR - S, mTurn + (aTop - H - mTurn) * K_IN), ("off", a2 + (mXR - S - a2) * K_IN, aTop - H), ("curve", a2 - 4, aTop - H),
        ("off", a2 - (a2 - mMidR) * K_IN, aTop - H), ("off", mMidR, mTurn + (aTop - H - mTurn) * K_IN), ("curve", mMidR, mTurn),
        ("line", mMidR, 0), ("line", mMidL, 0), ("line", mMidL, mTurn),
        ("off", mMidL, mTurn + (aTop - H - mTurn) * K_IN), ("off", a1 + (mMidL - a1) * K_IN, aTop - H), ("curve", a1 - 4, aTop - H),
        ("off", a1 - (a1 - mIn) * K_IN, aTop - H), ("off", mIn, mTurn + (aTop - H - mTurn) * K_IN), ("curve", mIn, mTurn),
        ("line", mIn, 0), ("line", mXL, 0),
    ], True)])

    g["n"] = (0x006E, 574, [draw_arch(58, 520, False)])

    # o (harmonisé à w=482 / adv=566 -> aligné sur e/a/b/d/n)
    g["o"] = (0x006F, 566, [
        make_oval(283, XH / 2, 241, XH / 2 + OV, k=K, ccw=True),
        make_oval(283, XH / 2, 241 - S, XH / 2 + OV - H, k=K_IN, ccw=False),
    ])

    advP, cP = make_bowl_stem(False, False, True)
    g["p"] = (0x0070, advP, cP)
    advQ, cQ = make_bowl_stem(True, False, True)
    g["q"] = (0x0071, advQ, cQ)

    # r (rsb porté à 34 pour éviter les collisions visuelles)
    rL, rIn, rEnd = 58, 58 + S, 340
    rAW = rEnd - rIn
    g["r"] = (0x0072, 374, [ensure_winding([
        ("line", rL, XH), ("line", rIn, XH), ("line", rIn, R(XH * 0.72)),
        ("off", rIn, aTop - 14), ("off", rIn + rAW * 0.44, aTop), ("curve", rEnd - 16, aTop),
        ("line", rEnd, aTop), ("line", rEnd, aTop - H),
        ("off", rEnd - 22, aTop - H), ("off", rEnd - 30, aTop - H), ("curve", rEnd - 40, aTop - H),
        ("off", rIn + rAW * 0.35, aTop - H), ("off", rIn, R(XH * 0.65)), ("curve", rIn, R(XH * 0.56)),
        ("line", rIn, 0), ("line", rL, 0),
    ], True)])

    # s (élargi à w=438 / adv=522 pour être parfaitement proportionné à o/e/a)
    sCx = 261
    sTopC, sBotC = XH + OV - H * 0.49, -OV + H * 0.49
    sMidY = R(XH * 0.50)
    sTopR, sTopL = 468 - S * 0.45, 54 + S * 0.45
    sBotR, sBotL = 480 - S * 0.45, 42 + S * 0.45
    sTopCY, sBotCY = R((sMidY + sTopC) / 2) + 6, R((sBotC + sMidY) / 2) - 6
    sSegs = [
        ((sTopR, XH - 120), (sTopR, sTopC - (sTopC - (XH - 120)) * (1 - K)), (sCx + (sTopR - sCx) * K, sTopC), (sCx, sTopC)),
        ((sCx, sTopC), (sCx - (sCx - sTopL) * K, sTopC), (sTopL, sTopC - (sTopC - sTopCY) * (1 - K)), (sTopL, sTopCY)),
        ((sTopL, sTopCY), (sTopL, sMidY + 34), (sBotR, sMidY - 34), (sBotR, sBotCY)),
        ((sBotR, sBotCY), (sBotR, sBotC + (sBotCY - sBotC) * (1 - K)), (sCx + (sBotR - sCx) * K, sBotC), (sCx, sBotC)),
        ((sCx, sBotC), (sCx - (sCx - sBotL) * K, sBotC), (sBotL, sBotC + (130 - sBotC) * (1 - K)), (sBotL, 130)),
    ]
    g["s"] = (0x0073, 522, [stroke_spine_ccw(sSegs, lambda nx, ny: (H * 0.48) * (1 - abs(nx)) + (S * 0.44) * abs(nx), steps=5, flat_ends=True)])

    # t (rsb porté à 34 pour rythme régulier)
    tL, tR, tTop, tBarR = 112, 112 + S, CAP - 54, 330
    g["t"] = (0x0074, 368, [ensure_winding([
        ("line", tL, tTop), ("line", tR, tTop), ("line", tR, XH), ("line", tBarR, XH), ("line", tBarR, XH - H), ("line", tR, XH - H),
        ("line", tR, 122), ("off", tR, 72), ("off", tR + 26, 62), ("curve", tBarR - 14, 62),
        ("line", tBarR + 4, 62), ("line", tBarR + 4, -10),
        ("off", tBarR - 36, -12), ("off", tR + 26, -12), ("curve", tR + 8, -12),
        ("off", tL + 22, -12), ("off", tL, 34), ("curve", tL, 122),
        ("line", tL, XH - H), ("line", 44, XH - H), ("line", 44, XH), ("line", tL, XH),
    ], True)])

    # u
    uXL, uXR = 58, 526
    uRIn, uTurn = uXR - S, R(XH * 0.40)
    uPeak = R((uXL + uRIn) * 0.48)
    uOutPeak = uPeak - 5
    g["u"] = (0x0075, 584, [ensure_winding([
        ("line", uXL, XH), ("line", uXL + S, XH), ("line", uXL + S, uTurn),
        ("off", uXL + S, uTurn - (uTurn - aBot - H) * K_IN), ("off", uPeak - (uPeak - uXL - S) * K_IN, aBot + H), ("curve", uPeak, aBot + H),
        ("off", uPeak + (uRIn - uPeak) * K_IN, aBot + H), ("off", uRIn, uTurn - (uTurn - aBot - H) * K_IN), ("curve", uRIn, uTurn),
        ("line", uRIn, XH), ("line", uXR, XH), ("line", uXR, 0), ("line", uRIn, 0), ("line", uRIn, R(XH * 0.28)),
        ("off", uRIn, aBot + 16), ("off", uOutPeak + (uRIn - uOutPeak) * K, aBot), ("curve", uOutPeak, aBot),
        ("off", uOutPeak - (uOutPeak - uXL) * K, aBot), ("off", uXL, uTurn - (uTurn - aBot) * K), ("curve", uXL, uTurn),
    ], True)])

    # v, w, x, y, z
    swv = diag_w(220, XH, S * 0.94)
    g["v"] = (0x0076, 496, [make_poly([(26, XH), (26 + swv, XH), (248, 118), (470 - swv, XH), (470, XH), (248 + R(S * 0.46), 0), (248 - R(S * 0.46), 0)], True)])

    sww = diag_w(166, XH, S * 0.90)
    g["w"] = (0x0077, 736, [make_poly([
        (24, XH), (24 + sww, XH), (196, 138), (368 - R(S * 0.46), XH), (368 + R(S * 0.46), XH),
        (540, 138), (712 - sww, XH), (712, XH),
        (540 + R(S * 0.44), 0), (540 - R(S * 0.44), 0), (368, 342),
        (196 + R(S * 0.44), 0), (196 - R(S * 0.44), 0),
    ], True)])

    swx = diag_w(436, XH, S * 0.94)
    g["x"] = (0x0078, 500, [make_poly([
        (32, XH), (32 + swx, XH), (250, R(XH * 0.58)), (468 - swx, XH), (468, XH),
        (250 + R(swx * 0.52), R(XH * 0.50)), (474, 0), (474 - swx, 0),
        (250, R(XH * 0.42)), (26 + swx, 0), (26, 0), (250 - R(swx * 0.52), R(XH * 0.50)),
    ], True)])

    # y (diagonale droite continue et nette de XH jusqu'à DESC, zéro cassure à la baseline)
    swy = diag_w(224, XH, S * 0.90)
    g["y"] = (0x0079, 496, [make_poly([
        (26, XH), (26 + swy, XH), (248, 128), (470 - swy, XH), (470, XH),
        (194, DESC), (194 - swy, DESC), (206, 0),
    ], True)])

    swz = diag_w(396, XH - 2 * H, S * 0.94)
    g["z"] = (0x007A, 488, [make_poly([
        (46, XH), (442, XH), (442, XH - H), (46 + swz, H), (442, H),
        (442, 0), (46, 0), (46, H), (442 - swz, XH - H), (46, XH - H),
    ], True)])

    # =========================================================================
    # 3. CHIFFRES TABULAIRES (0–9, largeur fixe 600, centrage optique équilibré)
    # =========================================================================

    g["zero"] = (0x0030, 600, [
        make_oval(300, CAP / 2, 226, CAP / 2 + OV, k=K, ccw=True),
        make_oval(300, CAP / 2, 226 - R(CS * 0.94), CAP / 2 + OV - R(CH * 0.94), k=K_IN, ccw=False),
    ])

    o1L = R(300 - CS * 0.35)
    g["one"] = (0x0031, 600, [make_poly([
        (106, CAP - 122), (106, CAP - 48), (o1L + 4, CAP),
        (o1L + CS, CAP), (o1L + CS, 0), (o1L, 0), (o1L, CAP - 110),
    ], True)])

    t2R = 528
    g["two"] = (0x0032, 600, [ensure_winding([
        ("curve", 300, top), ("off", 442, top), ("off", t2R, CAP - 76), ("curve", t2R, CAP - 196),
        ("off", t2R, CAP - 306), ("off", 444, 304), ("curve", 324, 204),
        ("line", 190, CH), ("line", 534, CH), ("line", 534, 0), ("line", 66, 0), ("line", 66, CH),
        ("line", 264, 246), ("off", 374, 340), ("off", t2R - CS, CAP - 294), ("curve", t2R - CS, CAP - 194),
        ("off", t2R - CS, CAP - 116), ("off", 380, top - CH), ("curve", 298, top - CH),
        ("off", 206, top - CH), ("off", 162, CAP - 114), ("curve", 156, CAP - 208),
        ("line", 68, CAP - 208), ("off", 76, CAP - 72), ("off", 168, top),
    ], True)])

    m3, r3T, r3B, hm3 = R(CAP * 0.52), 520, 536, R(CH * 0.46)
    g["three"] = (0x0033, 600, [ensure_winding([
        ("curve", 296, top), ("off", 446, top), ("off", r3T, CAP - 72), ("curve", r3T, CAP - 178),
        ("off", r3T, CAP - 256), ("off", 468, m3 + 24), ("curve", 394, m3 + 8),
        ("off", 488, m3 - 12), ("off", r3B, m3 - 72), ("curve", r3B, 184),
        ("off", r3B, 62), ("off", 440, bot), ("curve", 292, bot),
        ("off", 148, bot), ("off", 70, 68), ("curve", 62, 178),
        ("line", 62 + CS, 178), ("off", 70 + CS, 102), ("off", 214, CH - 10), ("curve", 294, CH - 10),
        ("off", 388, CH - 10), ("off", r3B - CS, 102), ("curve", r3B - CS, 184),
        ("off", r3B - CS, 274), ("off", 382, m3 - hm3), ("curve", 274, m3 - hm3),
        ("line", 230, m3 - hm3), ("line", 230, m3 + hm3), ("line", 274, m3 + hm3),
        ("off", 366, m3 + hm3), ("off", r3T - CS, CAP - 245), ("curve", r3T - CS, CAP - 176),
        ("off", r3T - CS, CAP - 104), ("off", 376, top - CH), ("curve", 294, top - CH),
        ("off", 216, top - CH), ("off", 174, CAP - 115), ("curve", 166, CAP - 185),
        ("line", 78, CAP - 185), ("off", 88, CAP - 66), ("off", 168, top),
    ], True)])

    f4L, f4BT = 376, 262
    g["four"] = (0x0034, 600, [
        make_poly([(360, CAP), (f4L + CS, CAP), (f4L + CS, f4BT), (546, f4BT), (546, f4BT - CH), (f4L + CS, f4BT - CH), (f4L + CS, 0), (f4L, 0), (f4L, f4BT - CH), (54, f4BT - CH), (54, f4BT)], True),
        make_poly([(f4L, CAP - 122), (154, f4BT), (f4L, f4BT)], False),
    ])

    b5T, r5 = 456, 536
    g["five"] = (0x0035, 600, [ensure_winding([
        ("line", 104, CAP), ("line", 506, CAP), ("line", 506, CAP - CH), ("line", 190, CAP - CH), ("line", 172, 418),
        ("off", 212, 446), ("off", 264, b5T), ("curve", 316, b5T),
        ("off", 456, b5T), ("off", r5, 376), ("curve", r5, 224),
        ("off", r5, 68), ("off", 446, bot), ("curve", 298, bot),
        ("off", 152, bot), ("off", 72, 68), ("curve", 64, 176),
        ("line", 64 + CS, 176), ("off", 74 + CS, 98), ("off", 214, CH - 8), ("curve", 298, CH - 8),
        ("off", 398, CH - 8), ("off", r5 - CS, 108), ("curve", r5 - CS, 224),
        ("off", r5 - CS, 336), ("off", 394, b5T - CH), ("curve", 298, b5T - CH),
        ("off", 232, b5T - CH), ("off", 190, 356), ("curve", 168, 330),
        ("line", 82, 330),
    ], True)])

    b6T = R(CAP * 0.58)
    g["six"] = (0x0036, 600, [
        ensure_winding([
            ("curve", 326, top), ("off", 438, top), ("off", 510, CAP - 64), ("curve", 520, CAP - 160),
            ("line", 520 - CS, CAP - 160), ("off", 508 - CS, CAP - 98), ("off", 380, top - CH), ("curve", 322, top - CH),
            ("off", 210, top - CH), ("off", 160, CAP - 168), ("curve", 154, b6T - 42),
            ("off", 194, b6T + 18), ("off", 254, b6T + 34), ("curve", 320, b6T + 34),
            ("off", 458, b6T + 34), ("off", 536, b6T - 64), ("curve", 536, 206),
            ("off", 536, 68), ("off", 446, bot), ("curve", 302, bot),
            ("off", 150, bot), ("off", 66, 114), ("curve", 66, CAP * 0.48),
            ("off", 66, CAP - 120), ("off", 164, top),
        ], True),
        make_oval(302, R((b6T + 34 - CH + bot + CH) / 2), 234 - R(CS * 0.95), R((b6T + 34 - 2 * CH - bot) / 2), k=K_IN, ccw=False),
    ])

    sw7 = diag_w(534 - 156, CAP, CS * 0.96)
    g["seven"] = (0x0037, 600, [make_poly([(68, CAP), (534, CAP), (534, CAP - CH), (156 + sw7, 0), (156, 0), (534 - sw7, CAP - CH), (68, CAP - CH)], True)])

    m8 = R(CAP * 0.52)
    g["eight"] = (0x0038, 600, [
        ensure_winding([
            ("curve", 300, top), ("off", 446, top), ("off", 516, CAP - 72), ("curve", 516, CAP - 172),
            ("off", 516, m8 + 32), ("off", 482, m8 + 10), ("curve", 432, m8),
            ("off", 498, m8 - 14), ("off", 536, m8 - 66), ("curve", 536, 182),
            ("off", 536, 62), ("off", 442, bot), ("curve", 300, bot),
            ("off", 158, bot), ("off", 64, 62), ("curve", 64, 182),
            ("off", 64, m8 - 66), ("off", 102, m8 - 14), ("curve", 168, m8),
            ("off", 118, m8 + 10), ("off", 84, m8 + 32), ("curve", 84, CAP - 172),
            ("off", 84, CAP - 72), ("off", 154, top),
        ], True),
        make_oval(300, R((top - CH + m8 + R(CH * 0.48)) / 2), 216 - R(CS * 0.95), R((top - CH - (m8 + R(CH * 0.48))) / 2), k=K_IN, ccw=False),
        make_oval(300, R((m8 - R(CH * 0.48) + bot + CH) / 2), 236 - R(CS * 0.95), R((m8 - R(CH * 0.48) - (bot + CH)) / 2), k=K_IN, ccw=False),
    ])

    b9B = R(CAP * 0.42)
    g["nine"] = (0x0039, 600, [
        ensure_winding([
            ("curve", 296, top), ("off", 448, top), ("off", 534, CAP - 114), ("curve", 534, CAP * 0.52),
            ("off", 534, 120), ("off", 436, bot), ("curve", 272, bot),
            ("off", 162, bot), ("off", 90, 64), ("curve", 80, 160),
            ("line", 80 + CS, 160), ("off", 92 + CS, 98), ("off", 218, CH), ("curve", 276, CH),
            ("off", 388, CH), ("off", 438, 168), ("curve", 444, b9B + 42),
            ("off", 404, b9B - 18), ("off", 342, b9B - 34), ("curve", 278, b9B - 34),
            ("off", 140, b9B - 34), ("off", 62, b9B + 64), ("curve", 62, CAP - 206),
            ("off", 62, CAP - 68), ("off", 152, top),
        ], True),
        make_oval(298, R((top - CH + b9B - 34 + CH) / 2), 234 - R(CS * 0.95), R((top - 2 * CH - (b9B - 34)) / 2), k=K_IN, ccw=False),
    ])

    # =========================================================================
    # 4. PONCTUATION & SYMBOLES UI
    # =========================================================================

    g["period"] = (0x002E, 240, [make_rect(77, 0, 77 + S, S, True)])
    g["comma"] = (0x002C, 240, [make_poly([(77, S), (77 + S, S), (77 + S, -10), (96, -112), (44, -112), (77, 0)], True)])
    g["colon"] = (0x003A, 240, [make_rect(77, 0, 77 + S, S, True), make_rect(77, XH - S, 77 + S, XH, True)])
    g["semicolon"] = (0x003B, 240, [make_rect(77, XH - S, 77 + S, XH, True), make_poly([(77, S), (77 + S, S), (77 + S, -10), (96, -112), (44, -112), (77, 0)], True)])
    g["exclam"] = (0x0021, 260, [make_rect(87, 152, 87 + S, CAP, True), make_rect(87, 0, 87 + S, S, True)])
    g["hyphen"] = (0x002D, 360, [make_rect(54, R(XH * 0.45), 306, R(XH * 0.45) + H, True)])
    g["endash"] = (0x2013, 520, [make_rect(48, R(XH * 0.45), 472, R(XH * 0.45) + H, True)])
    g["emdash"] = (0x2014, 820, [make_rect(48, R(XH * 0.45), 772, R(XH * 0.45) + H, True)])
    g["underscore"] = (0x005F, 520, [make_rect(28, -120, 492, -120 + H, True)])
    g["slash"] = (0x002F, 380, [make_poly([(264, CAP + 20), (344, CAP + 20), (116, -60), (36, -60)], True)])
    g["plus"] = (0x002B, 560, [make_poly([
        (280 - H // 2, 540), (280 + H // 2, 540), (280 + H // 2, 340 + H // 2), (492, 340 + H // 2),
        (492, 340 - H // 2), (280 + H // 2, 340 - H // 2), (280 + H // 2, 140), (280 - H // 2, 140),
        (280 - H // 2, 340 - H // 2), (68, 340 - H // 2), (68, 340 + H // 2), (280 - H // 2, 340 + H // 2),
    ], True)])
    g["equal"] = (0x003D, 560, [make_rect(68, 396, 492, 396 + H, True), make_rect(68, 224, 492, 224 + H, True)])
    g["periodcentered"] = (0x00B7, 260, [make_rect(87, R(XH * 0.45), 87 + S, R(XH * 0.45) + S, True)])
    g["quotesingle"] = (0x0027, 220, [make_rect(67, CAP - 210, 67 + S, CAP, True)])
    g["quotedbl"] = (0x0022, 380, [make_rect(64, CAP - 210, 64 + S, CAP, True), make_rect(230, CAP - 210, 230 + S, CAP, True)])
    g["parenleft"] = (0x0028, 320, [ensure_winding([
        ("line", 214, CAP + 30), ("line", 282, CAP + 30),
        ("off", 198, 560), ("off", 162, 420), ("curve", 162, 270),
        ("off", 162, 120), ("off", 198, -20), ("curve", 282, -160),
        ("line", 214, -160), ("off", 118, -20), ("off", 76, 120), ("curve", 76, 270),
        ("off", 76, 420), ("off", 118, 560), ("curve", 214, CAP + 30),
    ], True)])
    g["parenright"] = (0x0029, 320, [ensure_winding([
        ("line", 38, CAP + 30), ("line", 106, CAP + 30),
        ("off", 202, 560), ("off", 244, 420), ("curve", 244, 270),
        ("off", 244, 120), ("off", 202, -20), ("curve", 106, -160),
        ("line", 38, -160), ("off", 122, -20), ("off", 158, 120), ("curve", 158, 270),
        ("off", 158, 420), ("off", 122, 560), ("curve", 38, CAP + 30),
    ], True)])
    g["percent"] = (0x0025, 760, [
        make_poly([(528, CAP), (608, CAP), (232, 0), (152, 0)], True),
        make_oval(196, CAP - 150, 128, 150, k=K, ccw=True),
        make_oval(196, CAP - 150, 62, 82, k=K_IN, ccw=False),
        make_oval(564, 150, 128, 150, k=K, ccw=True),
        make_oval(564, 150, 62, 82, k=K_IN, ccw=False),
    ])

    # & et @
    ampTop = CAP + 10
    g["ampersand"] = (0x0026, 660, [
        ensure_winding([
            ("curve", 290, ampTop), ("off", 402, ampTop), ("off", 468, CAP - 52), ("curve", 468, CAP - 148),
            ("off", 468, CAP - 234), ("off", 412, CAP - 282), ("curve", 334, 366),
            ("line", 458, 222), ("line", 506, 298), ("line", 588, 298), ("line", 514, 150), ("line", 622, 0), ("line", 516, 0), ("line", 460, 78),
            ("off", 408, 16), ("off", 342, bot), ("curve", 252, bot),
            ("off", 124, bot), ("off", 54, 74), ("curve", 54, 186),
            ("off", 54, 274), ("off", 104, 330), ("curve", 182, 376),
            ("off", 138, 434), ("off", 122, 478), ("curve", 122, 536),
            ("off", 122, 646), ("off", 194, ampTop),
        ], True),
        ensure_winding([
            ("curve", 290, ampTop - CH), ("off", 346, ampTop - CH), ("off", 380, CAP - 104), ("curve", 380, CAP - 148),
            ("off", 380, CAP - 204), ("off", 346, 456), ("curve", 286, 412),
            ("off", 232, CAP - 242), ("off", 204, CAP - 204), ("curve", 204, CAP - 152),
            ("off", 204, CAP - 108), ("off", 234, ampTop - CH),
        ], False),
        ensure_winding([
            ("line", 222, 326), ("line", 410, 148), ("off", 374, 102), ("off", 324, CH), ("curve", 260, CH),
            ("off", 190, CH), ("off", 140, 114), ("curve", 140, 186), ("off", 140, 242), ("off", 164, 290),
        ], False),
    ])

    atCx, atCy, atRx, atRy = 440, 340, 380, 386
    atKx, atKy = atRx * K, atRy * K
    g["at"] = (0x0040, 880, [
        ensure_winding([
            ("curve", atCx, atCy + atRy), ("off", atCx + atKx, atCy + atRy), ("off", atCx + atRx, atCy + atKy), ("curve", atCx + atRx, atCy + 20),
            ("off", atCx + atRx, atCy - 175), ("off", atCx + 258, atCy - 210), ("curve", atCx + 158, atCy - 210),
            ("off", atCx + 98, atCy - 210), ("off", atCx + 70, atCy - 172), ("curve", atCx + 68, atCy - 135),
            ("off", atCx + 38, atCy - 188), ("off", atCx - 10, atCy - 210), ("curve", atCx - 66, atCy - 210),
            ("off", atCx - 176, atCy - 210), ("off", atCx - 234, atCy - 115), ("curve", atCx - 234, atCy),
            ("off", atCx - 234, atCy + 125), ("off", atCx - 166, atCy + 205), ("curve", atCx - 50, atCy + 205),
            ("off", atCx + 22, atCy + 205), ("off", atCx + 66, atCy + 175), ("curve", atCx + 88, atCy + 130),
            ("line", atCx + 96, atCy + 190), ("line", atCx + 172, atCy + 190), ("line", atCx + 144, atCy - 75),
            ("off", atCx + 138, atCy - 128), ("off", atCx + 160, atCy - 142), ("curve", atCx + 188, atCy - 142),
            ("off", atCx + 256, atCy - 142), ("off", atCx + atRx - 72, atCy - 82), ("curve", atCx + atRx - 72, atCy + 20),
            ("off", atCx + atRx - 72, atCy + atKy * 0.85), ("off", atCx + atKx * 0.85, atCy + atRy - 68), ("curve", atCx, atCy + atRy - 68),
            ("off", atCx - atKx * 0.85, atCy + atRy - 68), ("off", atCx - atRx + 72, atCy + atKy * 0.85), ("curve", atCx - atRx + 72, atCy),
            ("off", atCx - atRx + 72, atCy - atKy * 0.85), ("off", atCx - atKx * 0.85, atCy - atRy + 68), ("curve", atCx, atCy - atRy + 68),
            ("off", atCx + 136, atCy - atRy + 68), ("off", atCx + 224, atCy - atRy + 98), ("curve", atCx + 292, atCy - atRy + 140),
            ("line", atCx + 322, atCy - atRy + 80), ("off", atCx + 244, atCy - atRy + 24), ("off", atCx + 140, atCy - atRy), ("curve", atCx, atCy - atRy),
            ("off", atCx - atKx, atCy - atRy), ("off", atCx - atRx, atCy - atKy), ("curve", atCx - atRx, atCy),
            ("off", atCx - atRx, atCy + atKy), ("off", atCx - atKx, atCy + atRy),
        ], True),
        make_oval(atCx - 30, atCy - 2, 120, 136, k=K_IN, ccw=False),
    ])

    return g


def glif_filename(name):
    if name == ".notdef":
        return "_notdef.glif"
    if len(name) == 1 and name.isupper():
        return f"{name}_.glif"
    return f"{name}.glif"


def write_glyph(name, uni, width, contours):
    class Dummy:
        def __init__(self):
            self.name = name
            self.width = R(width)
            self.unicodes = [uni] if uni is not None else []

    def draw_pts(pen):
        for c in contours:
            pen.beginPath()
            for pt, x, y in c:
                pen.addPoint((R(x), R(y)), segmentType=None if pt == "off" else pt)
            pen.endPath()

    return writeGlyphToString(name, glyphObject=Dummy(), drawPointsFunc=draw_pts, formatVersion=2)


def main():
    contents = {".notdef": "_notdef.glif"}
    all_g = build_all_glyphs()
    for name, (uni, width, contours) in all_g.items():
        fname = glif_filename(name)
        (GLYPHS_DIR / fname).write_text(write_glyph(name, uni, width, contours), encoding="utf-8")
        contents[name] = fname
    with open(GLYPHS_DIR / "contents.plist", "wb") as f:
        plistlib.dump(contents, f)
    print(f"[gate-2] {len(all_g)} glyphes Latin L0 générés dans {GLYPHS_DIR}")


if __name__ == "__main__":
    main()
