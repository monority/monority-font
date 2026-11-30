#!/opt/fonts/build/bin/python3
"""
Monolithy v2 — Auto-Spacer Optique & Kerning par Classes Multi-Master (UFO v3)
1. Mesure optique des marges gauche/droite par lancer de rayons horizontaux (bande x-height / cap-height)
   et harmonisation stricte selon les classes de Walter Tracy (droits / ronds / ouverts / diagonales)
   pour Regular (400) et Bold (700) — sans jamais modifier la chasse tabulaire fixe (620u) de 0-9.
2. Génère groups.plist (public.kern1.* / public.kern2.*) et kerning.plist calibrés par master
   pour une interpolation GPOS fluide entre 400 et 700 (zéro paire sur 0-9 -> FontBakery PASS).
"""
import math
import plistlib
from pathlib import Path
from fontTools.ufoLib import UFOReader
from fontTools.ufoLib.glifLib import writeGlyphToString

SOURCES_DIR = Path(__file__).resolve().parents[1] / "sources"

# Classes de kerning UFO v3 (identiques dans Regular et Bold -> interpolation VF native)
KERN_GROUPS = {
    # Left classes (public.kern1.*)
    "public.kern1.UC_A": ["A"],
    "public.kern1.UC_F": ["F"],
    "public.kern1.UC_K": ["K"],
    "public.kern1.UC_L": ["L"],
    "public.kern1.UC_O": ["O", "D", "Q"],
    "public.kern1.UC_P": ["P"],
    "public.kern1.UC_R": ["R"],
    "public.kern1.UC_T": ["T"],
    "public.kern1.UC_V": ["V", "W"],
    "public.kern1.UC_Y": ["Y"],
    "public.kern1.LC_f": ["f"],
    "public.kern1.LC_k": ["k"],
    "public.kern1.LC_o": ["o", "b", "c", "e", "p"],
    "public.kern1.LC_r": ["r"],
    "public.kern1.LC_t": ["t"],
    "public.kern1.LC_v": ["v", "w", "y"],
    # Right classes (public.kern2.*)
    "public.kern2.UC_A": ["A"],
    "public.kern2.UC_J": ["J"],
    "public.kern2.UC_O": ["O", "C", "G", "Q"],
    "public.kern2.UC_T": ["T"],
    "public.kern2.UC_V": ["V", "W"],
    "public.kern2.UC_Y": ["Y"],
    "public.kern2.LC_a": ["a"],
    "public.kern2.LC_o": ["o", "c", "d", "e", "g", "q"],
    "public.kern2.LC_n": ["n", "m", "r", "u"],
    "public.kern2.LC_v": ["v", "w", "y"],
    "public.kern2.PUNCT_LOW": ["period", "comma"],
}

# Paires de kerning de base (Regular 400) ; en Bold 700 on applique un facteur 0.80 pour éviter les collisions
KERN_PAIRS_REG = {
    # Capitale + Capitale
    ("public.kern1.UC_A", "public.kern2.UC_V"): -48,
    ("public.kern1.UC_A", "public.kern2.UC_Y"): -52,
    ("public.kern1.UC_A", "public.kern2.UC_T"): -46,
    ("public.kern1.UC_A", "public.kern2.UC_O"): -18,
    ("public.kern1.UC_V", "public.kern2.UC_A"): -48,
    ("public.kern1.UC_Y", "public.kern2.UC_A"): -52,
    ("public.kern1.UC_T", "public.kern2.UC_A"): -46,
    ("public.kern1.UC_T", "public.kern2.UC_O"): -18,
    ("public.kern1.UC_F", "public.kern2.UC_A"): -44,
    ("public.kern1.UC_P", "public.kern2.UC_A"): -42,
    ("public.kern1.UC_L", "public.kern2.UC_T"): -44,
    ("public.kern1.UC_L", "public.kern2.UC_V"): -44,
    ("public.kern1.UC_L", "public.kern2.UC_Y"): -50,
    ("public.kern1.UC_L", "public.kern2.UC_O"): -16,
    ("public.kern1.UC_O", "public.kern2.UC_A"): -18,
    ("public.kern1.UC_O", "public.kern2.UC_T"): -18,
    ("public.kern1.UC_O", "public.kern2.UC_V"): -16,
    ("public.kern1.UC_O", "public.kern2.UC_Y"): -22,
    ("public.kern1.UC_K", "public.kern2.UC_O"): -20,
    ("public.kern1.UC_R", "public.kern2.UC_T"): -14,
    ("public.kern1.UC_R", "public.kern2.UC_V"): -16,
    ("public.kern1.UC_R", "public.kern2.UC_Y"): -20,
    # Capitale + Minuscule
    ("public.kern1.UC_T", "public.kern2.LC_o"): -46,
    ("public.kern1.UC_T", "public.kern2.LC_a"): -44,
    ("public.kern1.UC_T", "public.kern2.LC_n"): -34,
    ("public.kern1.UC_V", "public.kern2.LC_o"): -36,
    ("public.kern1.UC_V", "public.kern2.LC_a"): -36,
    ("public.kern1.UC_V", "public.kern2.LC_n"): -24,
    ("public.kern1.UC_Y", "public.kern2.LC_o"): -44,
    ("public.kern1.UC_Y", "public.kern2.LC_a"): -42,
    ("public.kern1.UC_Y", "public.kern2.LC_n"): -32,
    ("public.kern1.UC_F", "public.kern2.LC_o"): -26,
    ("public.kern1.UC_F", "public.kern2.LC_a"): -28,
    ("public.kern1.UC_P", "public.kern2.LC_o"): -16,
    ("public.kern1.UC_P", "public.kern2.LC_a"): -22,
    ("public.kern1.UC_K", "public.kern2.LC_o"): -18,
    ("public.kern1.UC_A", "public.kern2.LC_v"): -24,
    # Minuscule + Minuscule
    ("public.kern1.LC_r", "public.kern2.LC_o"): -14,
    ("public.kern1.LC_r", "public.kern2.LC_a"): -12,
    ("public.kern1.LC_v", "public.kern2.LC_o"): -16,
    ("public.kern1.LC_v", "public.kern2.LC_a"): -14,
    ("public.kern1.LC_o", "public.kern2.LC_v"): -14,
    ("public.kern1.LC_k", "public.kern2.LC_o"): -14,
    ("public.kern1.LC_f", "public.kern2.LC_o"): -14,
    ("public.kern1.LC_f", "public.kern2.LC_a"): -12,
    ("public.kern1.LC_t", "public.kern2.LC_o"): -10,
    # Ponctuation basse (.,)
    ("public.kern1.UC_F", "public.kern2.PUNCT_LOW"): -56,
    ("public.kern1.UC_P", "public.kern2.PUNCT_LOW"): -62,
    ("public.kern1.UC_T", "public.kern2.PUNCT_LOW"): -48,
    ("public.kern1.UC_V", "public.kern2.PUNCT_LOW"): -48,
    ("public.kern1.UC_Y", "public.kern2.PUNCT_LOW"): -54,
    ("public.kern1.LC_r", "public.kern2.PUNCT_LOW"): -36,
    ("public.kern1.LC_v", "public.kern2.PUNCT_LOW"): -34,
}


def eval_cubic(p0, p1, p2, p3, t):
    mt = 1.0 - t
    return (
        mt**3 * p0[0] + 3 * mt**2 * t * p1[0] + 3 * mt * t**2 * p2[0] + t**3 * p3[0],
        mt**3 * p0[1] + 3 * mt**2 * t * p1[1] + 3 * mt * t**2 * p2[1] + t**3 * p3[1],
    )


def flatten_contours(contours, steps=16):
    polys = []
    for c in contours:
        n = len(c)
        on_idx = [i for i, p in enumerate(c) if p[0] != "off"]
        if not on_idx:
            continue
        pts = []
        for k, i0 in enumerate(on_idx):
            i1 = on_idx[(k + 1) % len(on_idx)]
            p0 = (c[i0][1], c[i0][2])
            p3 = (c[i1][1], c[i1][2])
            offs = []
            j = (i0 + 1) % n
            while j != i1:
                offs.append((c[j][1], c[j][2]))
                j = (j + 1) % n
            if len(offs) == 2:
                for s in range(steps):
                    pts.append(eval_cubic(p0, offs[0], offs[1], p3, s / steps))
            else:
                pts.append(p0)
        polys.append(pts)
    return polys


def optical_side_profile(polys, y_lo, y_hi, adv, samples=28):
    """Calcule la distance optique moyenne (pondérée) entre x=0..contour (gauche) et contour..adv (droite)."""
    if not polys:
        return None, None
    l_dists, r_dists = [], []
    for i in range(samples):
        y = y_lo + (y_hi - y_lo) * (i + 0.5) / samples
        xs = []
        for poly in polys:
            m = len(poly)
            for j in range(m):
                x1, y1 = poly[j]
                x2, y2 = poly[(j + 1) % m]
                if (y1 <= y < y2) or (y2 <= y < y1):
                    t = (y - y1) / (y2 - y1)
                    xs.append(x1 + t * (x2 - x1))
        if xs:
            l_dists.append(min(xs))
            r_dists.append(adv - max(xs))
    if not l_dists:
        return None, None
    # Moyenne optique pondérée (type HT Letterspacer, puissance -1.6) :
    # donne un poids dominant aux bords saillants tout en tenant compte des baies ouvertes.
    eps = 18.0
    l_opt = (sum((max(0.0, d) + eps) ** -1.6 for d in l_dists) / len(l_dists)) ** (-1.0 / 1.6) - eps
    r_opt = (sum((max(0.0, d) + eps) ** -1.6 for d in r_dists) / len(r_dists)) ** (-1.0 / 1.6) - eps
    return l_opt, r_opt


def process_master(ufo_path: Path, is_bold: bool):
    reader = UFOReader(str(ufo_path))
    gset = reader.getGlyphSet()
    with open(ufo_path / "fontinfo.plist", "rb") as f:
        fi = plistlib.load(f)
    cap_h = fi["capHeight"]
    x_h = fi["xHeight"]

    # 1. Mesure de référence sur H (capitales) et n (minuscules)
    def load_glyph(name):
        g = gset[name]
        class Pen:
            def __init__(self):
                self.contours = []
                self.cur = None
            def beginPath(self, **kw): self.cur = []
            def addPoint(self, pt, segmentType=None, **kw): self.cur.append((segmentType or "off", pt[0], pt[1]))
            def endPath(self):
                if self.cur: self.contours.append(self.cur)
                self.cur = None
            def addComponent(self, *a, **kw): pass
        pen = Pen()
        g.drawPoints(pen)
        return g.width, g.unicodes, pen.contours

    wH, _, cH = load_glyph("H")
    ref_cap_l, ref_cap_r = optical_side_profile(flatten_contours(cH), 40, cap_h - 40, wH)
    ref_cap = (ref_cap_l + ref_cap_r) * 0.5

    wn, _, cn = load_glyph("n")
    ref_lc_l, ref_lc_r = optical_side_profile(flatten_contours(cn), 30, x_h - 30, wn)
    ref_lc = (ref_lc_l + ref_lc_r) * 0.5

    # Cibles optiques relatives à H (capitales) et n (minuscules) :
    # On ne touche pas aux chiffres 0-9 (tabulaires 620u) ni aux espaces/symboles fixes
    lc_letters = list("abcdefghijklmnopqrstuvwxyz")
    uc_letters = list("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
    # Légère compensation pour les lettres très ouvertes (v, w, y, r, f, t, A, V, W, Y, T, L, F)
    open_factor_l = {"A": 0.90, "V": 0.90, "W": 0.90, "Y": 0.90, "T": 0.92, "J": 0.92,
                     "v": 0.92, "w": 0.92, "y": 0.92, "f": 0.90, "t": 0.92, "j": 0.90}
    open_factor_r = {"A": 0.90, "V": 0.90, "W": 0.90, "Y": 0.90, "T": 0.92, "F": 0.90, "L": 0.90, "P": 0.94,
                     "v": 0.92, "w": 0.92, "y": 0.92, "r": 0.88, "f": 0.88, "t": 0.90, "c": 0.94}

    glyphs_dir = ufo_path / "glyphs"
    with open(glyphs_dir / "contents.plist", "rb") as f:
        contents = plistlib.load(f)

    adjusted = 0
    for name in uc_letters + lc_letters:
        if name not in gset:
            continue
        is_uc = name in uc_letters
        adv, unicodes, contours = load_glyph(name)
        y_lo, y_hi = (40, cap_h - 40) if is_uc else (30, x_h - 30)
        ref = ref_cap if is_uc else ref_lc
        l_opt, r_opt = optical_side_profile(flatten_contours(contours), y_lo, y_hi, adv)
        if l_opt is None:
            continue

        target_l = ref * open_factor_l.get(name, 1.0)
        target_r = ref * open_factor_r.get(name, 1.0)

        # Amortissement 55% vers la cible optique + garde anti-collision stricte sur le bbox réel
        dl = int(round((target_l - l_opt) * 0.55))
        dr = int(round((target_r - r_opt) * 0.55))

        # Clamp anti-collision : aucun glyphe ne peut descendre sous son plancher de sidebearing physique
        all_xs = [pt[0] for poly in flatten_contours(contours) for pt in poly]
        cur_lsb = min(all_xs) if all_xs else 0
        cur_rsb = adv - max(all_xs) if all_xs else 0
        diag_set = set("AVWYvwxyT")
        if name in diag_set:
            min_sb = 16 if is_bold else 20
        else:
            min_sb = 30 if is_bold else 38
        dl = max(int(round(min_sb - cur_lsb)), max(-18, min(18, dl)))
        dr = max(int(round(min_sb - cur_rsb)), max(-18, min(18, dr)))

        if dl == 0 and dr == 0:
            continue

        new_adv = adv + dl + dr
        new_contours = [
            [(seg, x + dl, y) for (seg, x, y) in c]
            for c in contours
        ]

        class _Glyph:
            pass
        gl = _Glyph()
        gl.name = name
        gl.width = new_adv
        gl.unicodes = unicodes

        def draw_points(pen, _c=new_contours):
            for c in _c:
                pen.beginPath()
                for seg_type, x, y in c:
                    if seg_type == "off":
                        pen.addPoint((x, y), segmentType=None)
                    else:
                        pen.addPoint((x, y), segmentType=seg_type, smooth=(seg_type == "curve"))
                pen.endPath()

        xml = writeGlyphToString(name, glyphObject=gl, drawPointsFunc=draw_points, formatVersion=2)
        (glyphs_dir / contents[name]).write_text(xml, encoding="utf-8")
        adjusted += 1

    # 2. Écriture de groups.plist et kerning.plist (format UFO v3)
    with open(ufo_path / "groups.plist", "wb") as f:
        plistlib.dump(KERN_GROUPS, f)

    scale = 0.80 if is_bold else 1.0
    kern_dict = {}
    for (left, right), val in KERN_PAIRS_REG.items():
        v = int(round(val * scale))
        kern_dict.setdefault(left, {})[right] = v
    with open(ufo_path / "kerning.plist", "wb") as f:
        plistlib.dump(kern_dict, f)

    print(f"Auto-spaced {ufo_path.name}: {adjusted} glyphs harmonized (ref_cap={ref_cap:.1f}, ref_lc={ref_lc:.1f}), {len(KERN_PAIRS_REG)} class kern pairs")


def main():
    process_master(SOURCES_DIR / "Monolithy-Regular.ufo", is_bold=False)
    process_master(SOURCES_DIR / "Monolithy-Bold.ufo", is_bold=True)


if __name__ == "__main__":
    main()
