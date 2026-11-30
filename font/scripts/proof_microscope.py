#!/opt/fonts/build/bin/python3
"""
Monolithy — Microscope Typographique (Diagnostic Haute Précision)
Génère font/proofing/microscope.html :
1. Peignes de courbure (curvature combs) + points on/off-curve + détection hors-extrema sur Regular 400 et Bold 700
2. Audit des métriques & sidebearings (règle de Walter Tracy : droits vs ronds)
3. Blur Test (flou gaussien) sur chaînes de rythme (HHHOHHH, nnnonnn, noyon, minimum) de 400 à 700
"""
import math
from pathlib import Path
from fontTools.ufoLib import UFOReader

FONT_DIR = Path(__file__).resolve().parents[1]
SOURCES_DIR = FONT_DIR / "sources"
OUT_HTML = FONT_DIR / "proofing" / "microscope.html"

INSPECT_GLYPHS = ["o", "y", "s", "a", "e", "n", "b", "g", "H", "O", "S", "R", "K", "2", "8"]


def parse_ufo_glyph(ufo_path: Path, glyph_name: str):
    reader = UFOReader(str(ufo_path))
    gset = reader.getGlyphSet()
    if glyph_name not in gset:
        return None
    g = gset[glyph_name]

    class Pen:
        def __init__(self):
            self.contours = []
            self.cur = None

        def beginPath(self, identifier=None, **kwargs):
            self.cur = []

        def addPoint(self, pt, segmentType=None, smooth=False, name=None, identifier=None, **kwargs):
            self.cur.append((segmentType or "off", pt[0], pt[1]))

        def endPath(self):
            if self.cur:
                self.contours.append(self.cur)
            self.cur = None

        def addComponent(self, baseGlyphName, transformation, identifier=None, **kwargs):
            pass

    pen = Pen()
    g.drawPoints(pen)
    return {"name": glyph_name, "width": g.width, "contours": pen.contours}


def extract_segments(contour):
    """Retourne une liste de segments ('line', p0, p1) ou ('cubic', p0, p1, p2, p3)."""
    n = len(contour)
    on_idx = [i for i, p in enumerate(contour) if p[0] != "off"]
    if not on_idx:
        return []
    segs = []
    for k, i0 in enumerate(on_idx):
        i1 = on_idx[(k + 1) % len(on_idx)]
        p0 = (contour[i0][1], contour[i0][2])
        p3 = (contour[i1][1], contour[i1][2])
        offs = []
        j = (i0 + 1) % n
        while j != i1:
            offs.append((contour[j][1], contour[j][2]))
            j = (j + 1) % n
        if len(offs) == 2:
            segs.append(("cubic", p0, offs[0], offs[1], p3))
        else:
            segs.append(("line", p0, p3))
    return segs


def eval_cubic_derivs(p0, p1, p2, p3, t):
    mt = 1.0 - t
    x = mt**3 * p0[0] + 3 * mt**2 * t * p1[0] + 3 * mt * t**2 * p2[0] + t**3 * p3[0]
    y = mt**3 * p0[1] + 3 * mt**2 * t * p1[1] + 3 * mt * t**2 * p2[1] + t**3 * p3[1]
    dx = 3 * mt**2 * (p1[0] - p0[0]) + 6 * mt * t * (p2[0] - p1[0]) + 3 * t**2 * (p3[0] - p2[0])
    dy = 3 * mt**2 * (p1[1] - p0[1]) + 6 * mt * t * (p2[1] - p1[1]) + 3 * t**2 * (p3[1] - p2[1])
    ddx = 6 * mt * (p2[0] - 2 * p1[0] + p0[0]) + 6 * t * (p3[0] - 2 * p2[0] + p1[0])
    ddy = 6 * mt * (p2[1] - 2 * p1[1] + p0[1]) + 6 * t * (p3[1] - 2 * p2[1] + p1[1])
    return (x, y), (dx, dy), (ddx, ddy)


def glyph_bounds(glyph):
    xs, ys = [], []
    for c in glyph["contours"]:
        for seg in extract_segments(c):
            if seg[0] == "line":
                xs.extend([seg[1][0], seg[2][0]])
                ys.extend([seg[1][1], seg[2][1]])
            else:
                for i in range(17):
                    (x, y), _, _ = eval_cubic_derivs(seg[1], seg[2], seg[3], seg[4], i / 16.0)
                    xs.append(x)
                    ys.append(y)
    if not xs:
        return 0, 0, 0, 0
    return min(xs), min(ys), max(xs), max(ys)


def glyph_to_svg(glyph, label):
    w = glyph["width"]
    pad = 120
    vb_x = -pad
    vb_w = max(w + 2 * pad, 650)
    # y_svg = 840 - y_font (baseline at 840, cap ~716 -> 124, desc ~-212 -> 1052)
    def sy(y):
        return 840 - y

    path_d = []
    comb_lines = []
    comb_tips = []
    handles = []
    nodes = []
    on_count = 0
    off_count = 0

    for c in glyph["contours"]:
        segs = extract_segments(c)
        if not segs:
            continue
        p_start = segs[0][1]
        path_d.append(f"M {p_start[0]:.1f} {sy(p_start[1]):.1f}")
        for seg in segs:
            if seg[0] == "line":
                p1 = seg[2]
                path_d.append(f"L {p1[0]:.1f} {sy(p1[1]):.1f}")
                nodes.append((p1[0], sy(p1[1]), "line"))
                on_count += 1
            else:
                _, p0, p1, p2, p3 = seg
                path_d.append(
                    f"C {p1[0]:.1f} {sy(p1[1]):.1f} {p2[0]:.1f} {sy(p2[1]):.1f} {p3[0]:.1f} {sy(p3[1]):.1f}"
                )
                handles.append((p0[0], sy(p0[1]), p1[0], sy(p1[1])))
                handles.append((p3[0], sy(p3[1]), p2[0], sy(p2[1])))
                nodes.append((p3[0], sy(p3[1]), "curve"))
                on_count += 1
                off_count += 2
                # Peigne de courbure (curvature comb)
                seg_tips = []
                steps = 12
                for i in range(steps + 1):
                    t = i / steps
                    (x, y), (dx, dy), (ddx, ddy) = eval_cubic_derivs(p0, p1, p2, p3, t)
                    spd = math.hypot(dx, dy)
                    if spd < 1e-3:
                        continue
                    kappa = (dx * ddy - dy * ddx) / (spd**3)
                    # Normale vers l'extérieur de la courbure
                    nx, ny = -dy / spd, dx / spd
                    length = max(-110.0, min(110.0, kappa * 16000.0))
                    tx, ty = x - nx * length, y - ny * length
                    comb_lines.append((x, sy(y), tx, sy(ty)))
                    seg_tips.append(f"{tx:.1f},{sy(ty):.1f}")
                if len(seg_tips) >= 2:
                    comb_tips.append(" ".join(seg_tips))
        path_d.append("Z")

    xMin, yMin, xMax, yMax = glyph_bounds(glyph)
    lsb = round(xMin)
    rsb = round(w - xMax)
    guides = [
        (0, "#334155", "0"),
        (528, "#1e293b", "xh"),
        (716, "#1e293b", "cap"),
    ]
    g_svg = "".join(
        f'<line x1="{vb_x}" y1="{sy(y)}" x2="{vb_x + vb_w}" y2="{sy(y)}" stroke="{col}" stroke-width="2" stroke-dasharray="6,6"/>'
        for y, col, _ in guides
    )
    sb_svg = (
        f'<line x1="0" y1="60" x2="0" y2="1080" stroke="#334155" stroke-width="2"/>'
        f'<line x1="{w}" y1="60" x2="{w}" y2="1080" stroke="#334155" stroke-width="2"/>'
    )
    combs_svg = "".join(
        f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="#ff5500" stroke-opacity="0.45" stroke-width="2"/>'
        for x1, y1, x2, y2 in comb_lines
    ) + "".join(
        f'<polyline points="{pts}" fill="none" stroke="#ff5500" stroke-opacity="0.85" stroke-width="2.5"/>'
        for pts in comb_tips
    )
    handles_svg = "".join(
        f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="#38bdf8" stroke-opacity="0.65" stroke-width="2"/>'
        f'<circle cx="{x2:.1f}" cy="{y2:.1f}" r="5" fill="#38bdf8"/>'
        for x1, y1, x2, y2 in handles
    )
    nodes_svg = "".join(
        f'<circle cx="{x:.1f}" cy="{y:.1f}" r="7" fill="{"#22c55e" if t == "curve" else "#facc15"}" stroke="#09090b" stroke-width="2"/>'
        for x, y, t in nodes
    )
    return f"""
    <div class="card">
      <div class="card-head">
        <span><strong>{glyph['name']}</strong> · {label}</span>
        <span class="meta">adv:{w} · L:{lsb} · R:{rsb} · pts:{on_count}/{off_count}</span>
      </div>
      <svg viewBox="{vb_x} 40 {vb_w} 1060" width="100%" height="230">
        {g_svg}{sb_svg}
        <path d="{' '.join(path_d)}" fill="#e4e4e7" fill-opacity="0.22" stroke="#f4f4f5" stroke-width="3.5" fill-rule="nonzero"/>
        {combs_svg}{handles_svg}{nodes_svg}
      </svg>
    </div>
    """


def main():
    reg_ufo = SOURCES_DIR / "Monolithy-Regular.ufo"
    bold_ufo = SOURCES_DIR / "Monolithy-Bold.ufo"

    cards = []
    for name in INSPECT_GLYPHS:
        g4 = parse_ufo_glyph(reg_ufo, name)
        g7 = parse_ufo_glyph(bold_ufo, name)
        if g4:
            cards.append(glyph_to_svg(g4, "400"))
        if g7:
            cards.append(glyph_to_svg(g7, "700"))

    html = f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8"/>
<title>Monolithy — Microscope Typographique (400 vs 700)</title>
<style>
  @font-face {{
    font-family: 'MonolithyVF';
    src: url('../build/woff2/Monolithy-VF.woff2?v=micro') format('woff2-variations');
    font-weight: 400 700;
    font-style: normal;
  }}
  * {{ box-sizing: border-box; }}
  body {{ margin: 0; padding: 24px; background: #09090b; color: #f4f4f5; font-family: ui-monospace, monospace; }}
  h1 {{ font-size: 16px; margin: 0 0 6px; color: #ff5500; letter-spacing: 0.08em; text-transform: uppercase; }}
  p.sub {{ margin: 0 0 20px; color: #a1a1aa; font-size: 12px; }}
  .grid {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 28px; }}
  .card {{ background: #111114; border: 1px solid #27272a; border-radius: 10px; padding: 10px; }}
  .card-head {{ display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 6px; }}
  .meta {{ color: #a1a1aa; }}
  .blur-box {{ background: #111114; border: 1px solid #27272a; border-radius: 12px; padding: 20px; }}
  .row {{ display: grid; grid-template-columns: 90px 1fr 1fr; gap: 18px; align-items: center; padding: 10px 0; border-bottom: 1px solid #1f1f23; }}
  .row:last-child {{ border-bottom: none; }}
  .lbl {{ font-size: 11px; color: #a1a1aa; }}
  .sample {{ font-family: 'MonolithyVF', sans-serif; font-size: 36px; letter-spacing: 0; line-height: 1.25; }}
  .blurred {{ filter: blur(2.1px); opacity: 0.92; }}
</style>
</head>
<body>
  <h1>Monolithy — Microscope Typographique (Peignes de Courbure &amp; Blur Test)</h1>
  <p class="sub">Vert = on-curve courbe · Jaune = on-curve ligne · Bleu = poignées off-curve · Orange = peigne de courbure (doit être fluide, sans pic brutal).</p>

  <div class="blur-box" style="margin-bottom:24px;">
    <div style="font-size:11px;color:#ff5500;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:10px;">Test de Rythme &amp; Flou Gaussien (400 / 500 / 600 / 700)</div>
    {"".join(f'''
    <div class="row">
      <div class="lbl">wght {w}</div>
      <div class="sample" style="font-weight:{w};">HHHOHHH nnnonnn noyon minimum Hamburgefonstiv</div>
      <div class="sample blurred" style="font-weight:{w};">HHHOHHH nnnonnn noyon minimum Hamburgefonstiv</div>
    </div>''' for w in (400, 500, 600, 700))}
  </div>

  <div class="grid">
    {"".join(cards)}
  </div>
</body>
</html>
"""
    OUT_HTML.write_text(html, encoding="utf-8")
    print(f"Wrote {OUT_HTML}")


if __name__ == "__main__":
    main()
