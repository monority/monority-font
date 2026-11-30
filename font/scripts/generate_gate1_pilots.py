#!/opt/fonts/build/bin/python3
"""
Monolithy — Gate 1 : Génération propre de zéro des 18 glyphes pilotes (Regular 400)
Glyphes pilotes (ROADMAP.md) : H O n o a e s R G M r t 1 2 4 7 & @
Standards UFO v3 :
- Courbes Bézier cubiques uniquement, points aux extrema (0°, 90°, 180°, 270°)
- Sens PostScript/UFO : CCW extérieur, CW contre-poinçon (fontmake convertit en TTF)
- Métriques verrouillées (Blueprint v2.0) : cap 716, xHeight 528, stem 86/76, capStem 92/80, o w/h = 0.90
"""
import math
import plistlib
from pathlib import Path
from fontTools.ufoLib.glifLib import writeGlyphToString

UFO_DIR = Path(__file__).resolve().parents[1] / "sources" / "Monolithy-Regular.ufo"
GLYPHS_DIR = UFO_DIR / "glyphs"

# Métriques verrouillées (Regular 400, 1000 UPM)
CAP = 716
XH = 528
ASC = 752
DESC = -212
OV = 16
S = 86       # stem minuscule
H = 76       # barre horizontale minuscule (0.88 * S)
CS = 92      # stem capitale
CH = 80      # barre horizontale capitale (0.87 * CS)
K = 0.64     # superellipse moderne/futuriste (n ≈ 2.38) : clean, élégant, tendu
K_IN = 0.62  # tension contre-poinçon


def eval_cubic(p0, p1, p2, p3, t):
    mt = 1.0 - t
    x = mt**3 * p0[0] + 3 * mt**2 * t * p1[0] + 3 * mt * t**2 * p2[0] + t**3 * p3[0]
    y = mt**3 * p0[1] + 3 * mt**2 * t * p1[1] + 3 * mt * t**2 * p2[1] + t**3 * p3[1]
    dx = 3 * mt**2 * (p1[0] - p0[0]) + 6 * mt * t * (p2[0] - p1[0]) + 3 * t**2 * (p3[0] - p2[0])
    dy = 3 * mt**2 * (p1[1] - p0[1]) + 6 * mt * t * (p2[1] - p1[1]) + 3 * t**2 * (p3[1] - p2[1])
    return (x, y), (dx, dy)


def fit_smooth_cubics_to_pts(pts):
    """Ajuste des courbes cubiques G1 Catmull-Rom propres sur une liste de points ordonnés."""
    n = len(pts)
    out = []
    for i in range(n - 1):
        p0 = pts[max(0, i - 1)]
        p1 = pts[i]
        p2 = pts[i + 1]
        p3 = pts[min(n - 1, i + 2)]
        c1x = p1[0] + (p2[0] - p0[0]) / 6.0
        c1y = p1[1] + (p2[1] - p0[1]) / 6.0
        c2x = p2[0] - (p3[0] - p1[0]) / 6.0
        c2y = p2[1] - (p3[1] - p1[1]) / 6.0
        if i == 0:
            out.append(("line", R(p1[0]), R(p1[1])))
        out.append(("off", R(c1x), R(c1y)))
        out.append(("off", R(c2x), R(c2y)))
        out.append(("curve", R(p2[0]), R(p2[1])))
    return out


def stroke_spine_ccw(segs, half_width_fn, steps=6, flat_ends=False):
    """Expansions de trait exacte le long d'une épine cubique -> contour fermé CCW en cubiques lisses."""
    left_pts, right_pts = [], []
    for s_idx, (p0, p1, p2, p3) in enumerate(segs):
        start_k = 0 if s_idx == 0 else 1
        for k in range(start_k, steps + 1):
            t = k / steps
            (x, y), (dx, dy) = eval_cubic(p0, p1, p2, p3, t)
            mag = math.hypot(dx, dy) or 1.0
            nx, ny = -dy / mag, dx / mag
            hw = half_width_fn(nx, ny)
            left_pts.append((x + nx * hw, y + ny * hw))
            right_pts.append((x - nx * hw, y - ny * hw))
    if flat_ends and len(left_pts) >= 2:
        # Aligner les 2 extrémités sur une coupe horizontale 90° exacte
        y0 = (left_pts[0][1] + right_pts[0][1]) * 0.5
        y1 = (left_pts[-1][1] + right_pts[-1][1]) * 0.5
        left_pts[0] = (left_pts[0][0], y0)
        right_pts[0] = (right_pts[0][0], y0)
        left_pts[-1] = (left_pts[-1][0], y1)
        right_pts[-1] = (right_pts[-1][0], y1)
    c_left = fit_smooth_cubics_to_pts(left_pts)
    c_right = fit_smooth_cubics_to_pts(list(reversed(right_pts)))
    return ensure_winding(c_left + c_right, ccw=True)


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


def make_poly(pts, ccw=True):
    """Retourne un contour de segments droits dans le sens souhaité (CCW=True pour extérieur UFO)."""
    area = signed_area_pts(pts)
    if (ccw and area < 0) or (not ccw and area > 0):
        pts = list(reversed(pts))
    return [("line", R(x), R(y)) for x, y in pts]


def make_oval(cx, cy, rx, ry, k=K, ccw=True):
    """Superellipse cubique à 4 extrema exacts (N, W, S, E en CCW ; N, E, S, W en CW)."""
    kx = rx * k
    ky = ry * k
    if ccw:
        # Start Top -> Left -> Bottom -> Right -> Top (CCW en Y-up)
        return [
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
    else:
        # CW : Top -> Right -> Bottom -> Left -> Top
        return [
            ("curve", R(cx), R(cy + ry)),
            ("off", R(cx + kx), R(cy + ry)),
            ("off", R(cx + rx), R(cy + ky)),
            ("curve", R(cx + rx), R(cy)),
            ("off", R(cx + rx), R(cy - ky)),
            ("off", R(cx + kx), R(cy - ry)),
            ("curve", R(cx), R(cy - ry)),
            ("off", R(cx - kx), R(cy - ry)),
            ("off", R(cx - rx), R(cy - ky)),
            ("curve", R(cx - rx), R(cy)),
            ("off", R(cx - rx), R(cy + ky)),
            ("off", R(cx - kx), R(cy + ry)),
        ]


def reverse_contour(contour):
    """Inverse proprement un contour fermé en respectant la convention UFO (segmentType = segment entrant)."""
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
    # Dans le sens inverse, le segment entrant sur p0 est (p1 -> rev(offs) -> p0)
    rev_segs = [(p1, list(reversed(offs)), p0) for p0, offs, p1 in reversed(segs)]
    out = []
    for idx, (p_start, offs, p_end) in enumerate(rev_segs):
        prev_offs = rev_segs[idx - 1][1]
        in_type = "curve" if prev_offs else "line"
        out.append((in_type, p_start[1], p_start[2]))
        out.extend(offs)
    return out


def contour_area(contour):
    pts = [(p[1], p[2]) for p in contour if p[0] != "off"]
    return signed_area_pts(pts)


def normalize_segment_types(contour):
    """Garantit la règle UFO : chaque point on-curve est 'curve' ssi précédé d'off-curves, sinon 'line'."""
    n = len(contour)
    out = []
    for i, p in enumerate(contour):
        if p[0] == "off":
            out.append(p)
        else:
            prev = contour[(i - 1) % n]
            ptype = "curve" if prev[0] == "off" else "line"
            out.append((ptype, p[1], p[2]))
    return out


def ensure_winding(contour, ccw=True):
    contour = normalize_segment_types(contour)
    area = contour_area(contour)
    if (ccw and area < 0) or (not ccw and area > 0):
        return normalize_segment_types(reverse_contour(contour))
    return contour


def draw_contours_to_glif(name, unicode_val, width, contours):
    class DummyGlyph:
        def __init__(self):
            self.name = name
            self.width = R(width)
            self.unicodes = [unicode_val] if unicode_val is not None else []

    def draw_points(pen):
        for c in contours:
            pen.beginPath()
            for ptype, x, y in c:
                if ptype == "off":
                    pen.addPoint((R(x), R(y)), segmentType=None)
                else:
                    pen.addPoint((R(x), R(y)), segmentType=ptype)
            pen.endPath()

    return writeGlyphToString(name, glyphObject=DummyGlyph(), drawPointsFunc=draw_points, formatVersion=2)


def glif_filename(name):
    if name == ".notdef":
        return "_notdef.glif"
    if len(name) == 1 and name.isupper():
        return f"{name}_.glif"
    return f"{name}.glif"


# =============================================================================
# 18 GLYPHES PILOTES (H O n o a e s R G M r t 1 2 4 7 & @)
# =============================================================================

def build_pilots():
    glyphs = {}

    # 1. H (adv 724, SB 70/70)
    lL, lR = 70, 70 + CS
    rR, rL = 654, 654 - CS
    midY = R(CAP * 0.51)
    h2 = R(CH / 2)
    glyphs["H"] = (0x0048, 724, [make_poly([
        (lL, CAP), (lL, 0), (lR, 0), (lR, midY - h2), (rL, midY - h2), (rL, 0),
        (rR, 0), (rR, CAP), (rL, CAP), (rL, midY + h2), (lR, midY + h2), (lR, CAP),
    ], ccw=True)])

    # 2. O (adv 768, SB 44/44, rx=340, ry=374 -> w/h = 0.909)
    glyphs["O"] = (0x004F, 768, [
        make_oval(384, CAP / 2, 340, CAP / 2 + OV, k=K, ccw=True),
        make_oval(384, CAP / 2, 340 - CS, CAP / 2 + OV - CH, k=K_IN, ccw=False),
    ])

    # 3. M (adv 828, fûts verticaux monumentaux, V central net)
    mL, mR = 66, 762
    mMid = 414
    apexW = R(CS * 0.54)
    swM = diag_w(mMid - mL, CAP, CS * 0.92)
    glyphs["M"] = (0x004D, 828, [make_poly([
        (mL, CAP), (mL, 0), (mL + CS, 0), (mL + CS, R(CAP * 0.77)),
        (mMid - R(apexW / 2), 0), (mMid + R(apexW / 2), 0),
        (mR - CS, R(CAP * 0.77)), (mR - CS, 0), (mR, 0), (mR, CAP),
        (mR - swM, CAP), (mMid, R(CH * 1.48)), (mL + swM, CAP),
    ], ccw=True)])

    # 4. R (adv 664, bol squircle + jambe droite tendue, sérieux & élégant)
    rXL, rXIn = 70, 70 + CS
    bowlBot = R(CAP * 0.44)
    rRight = 576
    midB = (CAP + bowlBot) / 2
    rB = (CAP - bowlBot) / 2
    legW = diag_w(606 - 336, bowlBot, CS * 0.96)
    r_outer = ensure_winding([
        ("line", rXL, CAP),
        ("line", 364, CAP),
        ("off", 364 + (rRight - 364) * K, CAP),
        ("off", rRight, midB + rB * K),
        ("curve", rRight, midB),
        ("off", rRight, midB - rB * K),
        ("off", 424 + (rRight - 424) * K, bowlBot),
        ("curve", 424, bowlBot),
        ("line", 606, 0),
        ("line", 606 - legW, 0),
        ("line", 334, bowlBot),
        ("line", rXIn, bowlBot),
        ("line", rXIn, 0),
        ("line", rXL, 0),
    ], ccw=True)
    inRB = rB - CH
    inRight = rRight - CS
    r_inner = ensure_winding([
        ("line", rXIn, CAP - CH),
        ("line", rXIn, bowlBot + CH),
        ("line", 358, bowlBot + CH),
        ("off", 358 + (inRight - 358) * K_IN, bowlBot + CH),
        ("off", inRight, midB - inRB * K_IN),
        ("curve", inRight, midB),
        ("off", inRight, midB + inRB * K_IN),
        ("off", 358 + (inRight - 358) * K_IN, CAP - CH),
        ("curve", 358, CAP - CH),
    ], ccw=False)
    glyphs["R"] = (0x0052, 664, [r_outer, r_inner])

    # 5. G (adv 754, sans éperon, barre horizontale 90° propre)
    gCx, gCy = 388, CAP / 2
    gL, gR = 54, 694
    gTop, gBot = CAP + OV, -OV
    gRy = CAP / 2 + OV
    gInL, gInR = gL + CS, gR - CS
    gBarY = R(CAP * 0.44)
    g_outer = ensure_winding([
        ("curve", gCx, gTop),
        ("off", gCx + (gR - gCx) * K, gTop),
        ("off", gR, gCy + gRy * K * 0.88),
        ("curve", gR - 6, CAP - 190),
        ("line", gInR - 6, CAP - 190),
        ("off", gInR - 10, gCy + (gRy - CH) * K_IN * 0.82),
        ("off", gCx + (gInR - gCx) * K_IN, gTop - CH),
        ("curve", gCx, gTop - CH),
        ("off", gCx - (gCx - gInL) * K_IN, gTop - CH),
        ("off", gInL, gCy + (gRy - CH) * K_IN),
        ("curve", gInL, gCy),
        ("off", gInL, gCy - (gRy - CH) * K_IN),
        ("off", gCx - (gCx - gInL) * K_IN, gBot + CH),
        ("curve", gCx, gBot + CH),
        ("off", gCx + (gInR - gCx) * K_IN, gBot + CH),
        ("off", gInR, 128),
        ("curve", gInR, gBarY - CH),
        ("line", 398, gBarY - CH),
        ("line", 398, gBarY),
        ("line", gR, gBarY),
        ("line", gR, 0),
        ("line", gInR, 0),
        ("line", gInR, 76),
        ("off", gInR - 40, 14),
        ("off", gCx + (gR - gCx) * 0.42, gBot),
        ("curve", gCx, gBot),
        ("off", gCx - (gCx - gL) * K, gBot),
        ("off", gL, gCy - gRy * K),
        ("curve", gL, gCy),
        ("off", gL, gCy + gRy * K),
        ("off", gCx - (gCx - gL) * K, gTop),
    ], ccw=True)
    glyphs["G"] = (0x0047, 754, [g_outer])

    # 6. o (adv 588, SB 40/40, rx=254, ry=280 -> w/h = 0.907)
    glyphs["o"] = (0x006F, 588, [
        make_oval(294, XH / 2, 254, XH / 2 + OV, k=K, ccw=True),
        make_oval(294, XH / 2, 254 - S, XH / 2 + OV - H, k=K_IN, ccw=False),
    ])

    # 7. n (adv 584, SB 62/54, arche fluide G1/G2)
    nL, nR = 62, 530
    nIn = nL + S
    nTop = XH + OV
    nJoin = R(XH * 0.72)
    nTurn = R(XH * 0.60)
    nPeak = R(nIn + (nR - nIn) * 0.52)
    nInPeak = nPeak - 6
    n_outer = ensure_winding([
        ("line", nL, XH),
        ("line", nIn, XH),
        ("line", nIn, nJoin),
        ("off", nIn, nJoin + (nTop - nJoin) * K),
        ("off", nPeak - (nPeak - nIn) * K, nTop),
        ("curve", nPeak, nTop),
        ("off", nPeak + (nR - nPeak) * K, nTop),
        ("off", nR, nTurn + (nTop - nTurn) * K),
        ("curve", nR, nTurn),
        ("line", nR, 0),
        ("line", nR - S, 0),
        ("line", nR - S, nTurn),
        ("off", nR - S, nTurn + (nTop - H - nTurn) * K_IN),
        ("off", nInPeak + (nR - S - nInPeak) * K_IN, nTop - H),
        ("curve", nInPeak, nTop - H),
        ("off", nInPeak - (nInPeak - nIn) * K_IN, nTop - H),
        ("off", nIn, nTurn + (nTop - H - nTurn) * K_IN),
        ("curve", nIn, nTurn),
        ("line", nIn, 0),
        ("line", nL, 0),
    ], ccw=True)
    glyphs["n"] = (0x006E, 584, [n_outer])

    # 8. a (adv 556, double étage futuriste-propre : terminal 90° horizontal, panse superellipse ample)
    aL, aR = 46, 500
    aIn = aR - S
    aTop, aBot = XH + OV, -OV
    aBTop = R(XH * 0.60)          # panse plus haute et équilibrée (317)
    aMidX = R((aL + aR) * 0.50)   # sommet centré
    aArchTurn = R(XH * 0.66)
    aBMidY = (aBTop + aBot) / 2
    aBCx = (aL + aIn) / 2
    aBRx = (aIn - aL) / 2
    aBRy = (aBTop - aBot) / 2
    aTermY = XH - 134             # ouverture haute nette, terminaison horizontale 90°
    a_outer = ensure_winding([
        ("line", aL + 16, aTermY),
        ("off", aL + 22, aTop - 22),
        ("off", aMidX - (aMidX - (aL + 16)) * K, aTop),
        ("curve", aMidX, aTop),
        ("off", aMidX + (aR - aMidX) * K, aTop),
        ("off", aR, aArchTurn + (aTop - aArchTurn) * K),
        ("curve", aR, aArchTurn),
        ("line", aR, 0),
        ("line", aIn, 0),
        ("line", aIn, 48),
        ("off", aIn - aBRx * 0.32, aBot),
        ("off", aBCx + aBRx * K * 0.55, aBot),
        ("curve", aBCx, aBot),
        ("off", aBCx - aBRx * K, aBot),
        ("off", aL, aBMidY - aBRy * K),
        ("curve", aL, aBMidY),
        ("off", aL, aBMidY + aBRy * K),
        ("off", aBCx - aBRx * K, aBTop),
        ("curve", aBCx, aBTop),
        ("line", aIn, aBTop),
        ("line", aIn, aArchTurn),
        ("off", aIn, aArchTurn + (aTop - H - aArchTurn) * K_IN),
        ("off", aMidX + (aIn - aMidX) * K_IN, aTop - H),
        ("curve", aMidX, aTop - H),
        ("off", aMidX - (aMidX - (aL + 16 + S)) * K_IN, aTop - H),
        ("off", aL + 16 + S, aTermY + 42),
        ("curve", aL + 16 + S, aTermY),
    ], ccw=True)
    # Contre-poinçon de a : plafond plat aligné sur aBTop - H + raccord net sur aIn
    aInL = aL + S
    aInTop = aBTop - H
    aInBot = aBot + H
    aInCy = (aInTop + aInBot) / 2
    aInRy = (aInTop - aInBot) / 2
    aInCx = (aInL + aIn) / 2
    aInRx = (aIn - aInL) / 2
    a_inner = ensure_winding([
        ("line", aIn, aInTop),
        ("line", aInCx, aInTop),
        ("off", aInCx - aInRx * K_IN, aInTop),
        ("off", aInL, aInCy + aInRy * K_IN),
        ("curve", aInL, aInCy),
        ("off", aInL, aInCy - aInRy * K_IN),
        ("off", aInCx - aInRx * K_IN, aInBot),
        ("curve", aInCx, aInBot),
        ("off", aInCx + aInRx * K_IN * 0.85, aInBot),
        ("off", aIn, aInCy - aInRy * K_IN * 0.75),
        ("curve", aIn, aInCy),
    ], ccw=False)
    glyphs["a"] = (0x0061, 556, [a_outer, a_inner])

    # 9. e (adv 564, ouverture franche, barre 90° nette)
    eL, eR = 46, 518
    eCx, eCy = (eL + eR) / 2, XH / 2
    eTop, eBot = XH + OV, -OV
    eRy = XH / 2 + OV
    eInL, eInR = eL + S, eR - S
    eBarY = R(XH * 0.49)
    e_outer = ensure_winding([
        ("curve", eCx, eTop),
        ("off", eCx + (eR - eCx) * K, eTop),
        ("off", eR, eCy + eRy * K * 0.78),
        ("curve", eR, eBarY - 20),
        ("line", eInL, eBarY - 20),
        ("off", eInL + 4, eCy - (eCy - H) * K_IN * 0.72),
        ("off", eCx - (eCx - eInL) * K_IN * 0.85, eBot + H),
        ("curve", eCx + 6, eBot + H),
        ("off", eCx + (eInR - eCx) * K_IN * 0.9, eBot + H),
        ("off", eInR - 10, eBot + H + 42),
        ("curve", eInR - 4, 114),
        ("line", eR - 4, 114),
        ("off", eR - 20, 26),
        ("off", eCx + (eR - eCx) * K * 0.9, eBot),
        ("curve", eCx + 4, eBot),
        ("off", eCx - (eCx - eL) * K, eBot),
        ("off", eL, eCy - eRy * K),
        ("curve", eL, eCy),
        ("off", eL, eCy + eRy * K),
        ("off", eCx - (eCx - eL) * K, eTop),
    ], ccw=True)
    upBot = eBarY + H - 20
    upKy = (eTop - H - upBot) * K_IN
    e_inner = ensure_winding([
        ("curve", eCx, eTop - H),
        ("off", eCx + (eInR - eCx) * K_IN, eTop - H),
        ("off", eInR, upBot + upKy),
        ("curve", eInR, upBot),
        ("line", eInL, upBot),
        ("off", eInL, upBot + upKy),
        ("off", eCx - (eCx - eInL) * K_IN, eTop - H),
    ], ccw=False)
    glyphs["e"] = (0x0065, 564, [e_outer, e_inner])

    # 10. s (adv 506, épine cubique mathématique + expansion normale exacte -> zéro pincement, épaules futuristes)
    sCx = 253
    sTopC = XH + OV - H * 0.5
    sBotC = -OV + H * 0.5
    sMidY = R(XH * 0.50)
    sTopR = 442 - S * 0.48
    sTopL = 64 + S * 0.48
    sBotR = 456 - S * 0.48
    sBotL = 50 + S * 0.48
    sTopCY = R((sMidY + sTopC) / 2) + 6
    sBotCY = R((sBotC + sMidY) / 2) - 6
    sSegs = [
        ((sTopR, XH - 122), (sTopR, sTopC - (sTopC - (XH - 122)) * (1 - K)), (sCx + (sTopR - sCx) * K, sTopC), (sCx, sTopC)),
        ((sCx, sTopC), (sCx - (sCx - sTopL) * K, sTopC), (sTopL, sTopC - (sTopC - sTopCY) * (1 - K)), (sTopL, sTopCY)),
        ((sTopL, sTopCY), (sTopL, sMidY + 34), (sBotR, sMidY - 34), (sBotR, sBotCY)),
        ((sBotR, sBotCY), (sBotR, sBotC + (sBotCY - sBotC) * (1 - K)), (sCx + (sBotR - sCx) * K, sBotC), (sCx, sBotC)),
        ((sCx, sBotC), (sCx - (sCx - sBotL) * K, sBotC), (sBotL, sBotC + (132 - sBotC) * (1 - K)), (sBotL, 132)),
    ]
    s_outer = stroke_spine_ccw(sSegs, lambda nx, ny: (H * 0.50) * (1 - abs(nx)) + (S * 0.48) * abs(nx), steps=5, flat_ends=True)
    # Aligner proprement les 2 terminaisons sur une coupe horizontale 90°
    glyphs["s"] = (0x0073, 506, [s_outer])

    # 11. r (adv 368, épaule fluide, terminal 90° propre)
    rL, rIn = 62, 62 + S
    rEnd = 348
    rTop = XH + OV
    rArchW = rEnd - rIn
    r_outer = ensure_winding([
        ("line", rL, XH),
        ("line", rIn, XH),
        ("line", rIn, R(XH * 0.72)),
        ("off", rIn, rTop - 14),
        ("off", rIn + rArchW * 0.44, rTop),
        ("curve", rEnd - 16, rTop),
        ("line", rEnd, rTop),
        ("line", rEnd, rTop - H),
        ("off", rEnd - 22, rTop - H),
        ("off", rEnd - 30, rTop - H),
        ("curve", rEnd - 40, rTop - H),
        ("off", rIn + rArchW * 0.35, rTop - H),
        ("off", rIn, R(XH * 0.65)),
        ("curve", rIn, R(XH * 0.56)),
        ("line", rIn, 0),
        ("line", rL, 0),
    ], ccw=True)
    glyphs["r"] = (0x0072, 368, [r_outer])

    # 12. t (adv 368, sommet 90° net, barre équilibrée, pied tendu)
    tL, tR = 120, 120 + S
    tTop = CAP - 46
    tBarR = 342
    t_outer = ensure_winding([
        ("line", tL, tTop),
        ("line", tR, tTop),
        ("line", tR, XH),
        ("line", tBarR, XH),
        ("line", tBarR, XH - H),
        ("line", tR, XH - H),
        ("line", tR, 122),
        ("off", tR, 72),
        ("off", tR + 28, 62),
        ("curve", tBarR - 14, 62),
        ("line", tBarR + 6, 62),
        ("line", tBarR + 6, -12),
        ("off", tBarR - 36, -14),
        ("off", tR + 28, -14),
        ("curve", tR + 10, -14),
        ("off", tL + 22, -14),
        ("off", tL, 34),
        ("curve", tL, 122),
        ("line", tL, XH - H),
        ("line", 26, XH - H),
        ("line", 26, XH),
        ("line", tL, XH),
    ], ccw=True)
    glyphs["t"] = (0x0074, 368, [t_outer])

    # 13. one (1 — tabulaire 620, drapeau propre)
    o1L = R(310 - CS * 0.25)
    o1R = o1L + CS
    glyphs["one"] = (0x0031, 620, [make_poly([
        (134, CAP - 124), (134, CAP - 48), (o1L + 4, CAP),
        (o1R, CAP), (o1R, 0), (o1L, 0), (o1L, CAP - 112),
    ], ccw=True)])

    # 14. two (2 — tabulaire 620, courbe fluide sans cassure)
    t2Top = CAP + OV
    t2R = 548
    t2InR = t2R - CS
    t2_outer = ensure_winding([
        ("curve", 310, t2Top),
        ("off", 456, t2Top),
        ("off", t2R, CAP - 76),
        ("curve", t2R, CAP - 196),
        ("off", t2R, CAP - 306),
        ("off", 458, 304),
        ("curve", 336, 204),
        ("line", 198, CH),
        ("line", 554, CH),
        ("line", 554, 0),
        ("line", 68, 0),
        ("line", 68, CH),
        ("line", 274, 246),
        ("off", 386, 340),
        ("off", t2InR, CAP - 294),
        ("curve", t2InR, CAP - 194),
        ("off", t2InR, CAP - 116),
        ("off", 392, t2Top - CH),
        ("curve", 308, t2Top - CH),
        ("off", 214, t2Top - CH),
        ("off", 168, CAP - 114),
        ("curve", 162, CAP - 208),
        ("line", 72, CAP - 208),
        ("off", 80, CAP - 72),
        ("off", 174, t2Top),
    ], ccw=True)
    glyphs["two"] = (0x0032, 620, [t2_outer])

    # 15. four (4 — tabulaire 620, barre rehaussée + diagonale fine et nette)
    f4L = 390
    f4R = f4L + CS
    f4BarTop = 264
    f4BarBot = f4BarTop - CH
    glyphs["four"] = (0x0034, 620, [
        make_poly([
            (374, CAP), (f4R, CAP), (f4R, f4BarTop), (566, f4BarTop), (566, f4BarBot),
            (f4R, f4BarBot), (f4R, 0), (f4L, 0), (f4L, f4BarBot), (54, f4BarBot), (54, f4BarTop),
        ], ccw=True),
        make_poly([
            (f4L, CAP - 124), (154, f4BarTop), (f4L, f4BarTop),
        ], ccw=False),
    ])

    # nbspace (U+00A0 — requis par FontBakery whitespace_glyphs)
    glyphs["uni00A0"] = (0x00A0, 260, [])

    # 16. seven (7 — tabulaire 620, barre d'État + diagonale tendue)
    s7End = 556
    s7Sw = diag_w(s7End - 162, CAP, CS * 0.96)
    glyphs["seven"] = (0x0037, 620, [make_poly([
        (70, CAP), (s7End, CAP), (s7End, CAP - CH),
        (162 + s7Sw, 0), (162, 0), (s7End - s7Sw, CAP - CH), (70, CAP - CH),
    ], ccw=True)])

    # 17. ampersand (& — adv 660, moderne, contre-poinçons équilibrés)
    ampTop, ampBot = CAP + 10, -OV
    amp_outer = ensure_winding([
        ("curve", 290, ampTop),
        ("off", 402, ampTop),
        ("off", 468, CAP - 52),
        ("curve", 468, CAP - 148),
        ("off", 468, CAP - 234),
        ("off", 412, CAP - 282),
        ("curve", 334, 366),
        ("line", 458, 222),
        ("line", 506, 298),
        ("line", 588, 298),
        ("line", 514, 150),
        ("line", 622, 0),
        ("line", 516, 0),
        ("line", 460, 78),
        ("off", 408, 16),
        ("off", 342, ampBot),
        ("curve", 252, ampBot),
        ("off", 124, ampBot),
        ("off", 54, 74),
        ("curve", 54, 186),
        ("off", 54, 274),
        ("off", 104, 330),
        ("curve", 182, 376),
        ("off", 138, 434),
        ("off", 122, 478),
        ("curve", 122, 536),
        ("off", 122, 646),
        ("off", 194, ampTop),
    ], ccw=True)
    amp_up = ensure_winding([
        ("curve", 290, ampTop - CH),
        ("off", 346, ampTop - CH),
        ("off", 380, CAP - 104),
        ("curve", 380, CAP - 148),
        ("off", 380, CAP - 204),
        ("off", 346, 456),
        ("curve", 286, 412),
        ("off", 232, CAP - 242),
        ("off", 204, CAP - 204),
        ("curve", 204, CAP - 152),
        ("off", 204, CAP - 108),
        ("off", 234, ampTop - CH),
    ], ccw=False)
    amp_lo = ensure_winding([
        ("line", 222, 326),
        ("line", 410, 148),
        ("off", 374, 102),
        ("off", 324, CH),
        ("curve", 260, CH),
        ("off", 190, CH),
        ("off", 140, 114),
        ("curve", 140, 186),
        ("off", 140, 242),
        ("off", 164, 290),
    ], ccw=False)
    glyphs["ampersand"] = (0x0026, 660, [amp_outer, amp_up, amp_lo])

    # 18. at (@ — adv 880, moderne, superellipse)
    atCx, atCy, atRx, atRy = 440, 340, 380, 386
    atKx, atKy = atRx * K, atRy * K
    at_outer = ensure_winding([
        ("curve", atCx, atCy + atRy),
        ("off", atCx + atKx, atCy + atRy),
        ("off", atCx + atRx, atCy + atKy),
        ("curve", atCx + atRx, atCy + 20),
        ("off", atCx + atRx, atCy - 175),
        ("off", atCx + 258, atCy - 210),
        ("curve", atCx + 158, atCy - 210),
        ("off", atCx + 98, atCy - 210),
        ("off", atCx + 70, atCy - 172),
        ("curve", atCx + 68, atCy - 135),
        ("off", atCx + 38, atCy - 188),
        ("off", atCx - 10, atCy - 210),
        ("curve", atCx - 66, atCy - 210),
        ("off", atCx - 176, atCy - 210),
        ("off", atCx - 234, atCy - 115),
        ("curve", atCx - 234, atCy),
        ("off", atCx - 234, atCy + 125),
        ("off", atCx - 166, atCy + 205),
        ("curve", atCx - 50, atCy + 205),
        ("off", atCx + 22, atCy + 205),
        ("off", atCx + 66, atCy + 175),
        ("curve", atCx + 88, atCy + 130),
        ("line", atCx + 96, atCy + 190),
        ("line", atCx + 172, atCy + 190),
        ("line", atCx + 144, atCy - 75),
        ("off", atCx + 138, atCy - 128),
        ("off", atCx + 160, atCy - 142),
        ("curve", atCx + 188, atCy - 142),
        ("off", atCx + 256, atCy - 142),
        ("off", atCx + atRx - 72, atCy - 82),
        ("curve", atCx + atRx - 72, atCy + 20),
        ("off", atCx + atRx - 72, atCy + atKy * 0.85),
        ("off", atCx + atKx * 0.85, atCy + atRy - 68),
        ("curve", atCx, atCy + atRy - 68),
        ("off", atCx - atKx * 0.85, atCy + atRy - 68),
        ("off", atCx - atRx + 72, atCy + atKy * 0.85),
        ("curve", atCx - atRx + 72, atCy),
        ("off", atCx - atRx + 72, atCy - atKy * 0.85),
        ("off", atCx - atKx * 0.85, atCy - atRy + 68),
        ("curve", atCx, atCy - atRy + 68),
        ("off", atCx + 136, atCy - atRy + 68),
        ("off", atCx + 224, atCy - atRy + 98),
        ("curve", atCx + 292, atCy - atRy + 140),
        ("line", atCx + 322, atCy - atRy + 80),
        ("off", atCx + 244, atCy - atRy + 24),
        ("off", atCx + 140, atCy - atRy),
        ("curve", atCx, atCy - atRy),
        ("off", atCx - atKx, atCy - atRy),
        ("off", atCx - atRx, atCy - atKy),
        ("curve", atCx - atRx, atCy),
        ("off", atCx - atRx, atCy + atKy),
        ("off", atCx - atKx, atCy + atRy),
    ], ccw=True)
    at_inner = make_oval(atCx - 30, atCy - 2, 120, 136, k=K_IN, ccw=False)
    glyphs["at"] = (0x0040, 880, [at_outer, at_inner])

    return glyphs


def main():
    contents_path = GLYPHS_DIR / "contents.plist"
    with open(contents_path, "rb") as f:
        contents = plistlib.load(f)

    pilots = build_pilots()
    for name, (uni, width, contours) in pilots.items():
        fname = glif_filename(name)
        xml_str = draw_contours_to_glif(name, uni, width, contours)
        (GLYPHS_DIR / fname).write_text(xml_str, encoding="utf-8")
        contents[name] = fname

    with open(contents_path, "wb") as f:
        plistlib.dump(contents, f)

    print(f"[gate-1] {len(pilots)} glyphes pilotes écrits dans {GLYPHS_DIR}")


if __name__ == "__main__":
    main()
