#!/opt/fonts/build/bin/python3
"""
Monolithy — Personality Lab EXTREME (X1 / X2 / X3 · 100..900)
Pousse la personnalité architecturale / futuriste / dystopienne à fond
tout en gardant 100 % de la fluidité fonderie SIL OFL 1.1 :
- Superellipse Tension Filter (pousse les poignées tangentes horizontales/verticales
  vers les coins pour un look carré-tendu Eurostile / Braun / Sci-Fi HUD)
- Proportions architecturales marquées (+10% Hyper-Wide / +6% Cyber-Square / -7% Monolith-Brutal)
- Stylistic sets gravés par défaut (ss02 a monocaméral, ss04 R droit, ss05 I tech, ss06 G géo, ss07 flèches, ss09 0/1)
- Scaling exact sur glyf + gvar + hmtx + HVAR
"""
from pathlib import Path
from fontTools.ttLib import TTFont

FONT_DIR = Path(__file__).resolve().parents[1]
UPSTREAM = FONT_DIR / "sources" / "upstream" / "Geist-Variable.ttf"
LAB_DIR = FONT_DIR / "build" / "lab"
OUT_HTML = FONT_DIR / "proofing" / "personality-lab.html"

PRESETS = [
    {
        "id": "X1",
        "name": "Monolithy X1 — HYPER-WIDE SCI-FI",
        "tag": "+10% Wide · Tension +28% · Cinématique",
        "desc": "Chasse cinématique +10%, courbes superelliptiques tendues (+28%), a monocaméral (ss02), I technique (ss05), R droit (ss04), G géo (ss06), 0 barré (ss09). Look Weyland-Yutani / Braun / Söhne Breit.",
        "features": ["ss02", "ss04", "ss05", "ss06", "ss07", "ss09"],
        "x_scale": 1.10,
        "track": -8,
        "tension": 0.28,
    },
    {
        "id": "X2",
        "name": "Monolithy X2 — CYBER-SQUARE HUD",
        "tag": "+6% Wide · Superellipse +42% · Dystopian",
        "desc": "Tension superelliptique maximale (+42%) qui équarrit subtilement les courbes (O o e c s 0 8) façon Eurostile / Microgramma moderne, +6% largeur, a monocaméral (ss02), l/I tech (ss03/ss05), 0 barré.",
        "features": ["ss02", "ss03", "ss04", "ss05", "ss06", "ss07", "ss09"],
        "x_scale": 1.06,
        "track": -6,
        "tension": 0.42,
    },
    {
        "id": "X3",
        "name": "Monolithy X3 — MONOLITH BRUTAL",
        "tag": "-7% Condensé · Tension +34% · Industriel",
        "desc": "Proportions verticales condensées -7%, courbes tendues (+34%), a sans queue (ss01), l/I tech (ss03/ss05), R droit, G géo, 0 barré. Brutaliste, dense, autoritaire façon terminal / Akira / Druk.",
        "features": ["ss01", "ss03", "ss04", "ss05", "ss06", "ss07", "ss09"],
        "x_scale": 0.93,
        "track": -10,
        "tension": 0.34,
    },
]


def collect_mapping(font: TTFont, tags: list[str]) -> dict[str, str]:
    m = {}
    gsub = font["GSUB"].table
    for tag in tags:
        for fr in gsub.FeatureList.FeatureRecord:
            if fr.FeatureTag != tag:
                continue
            for li in fr.Feature.LookupListIndex:
                lk = gsub.LookupList.Lookup[li]
                for st in lk.SubTable:
                    if hasattr(st, "mapping") and st.mapping:
                        m.update(st.mapping)
    return m


def apply_superellipse_tension(font: TTFont, tension: float):
    """
    Augmente la tension superelliptique des courbes quadratiques TrueType en étirant
    UNIQUEMENT les poignées off-curve alignées sur une tangente horizontale ou verticale,
    avec clamp strict pour préserver la continuité C1 et éviter tout croisement.
    """
    if tension <= 0:
        return
    glyf = font["glyf"]
    for gname in font.getGlyphOrder():
        g = glyf[gname]
        if g.isComposite() or g.numberOfContours <= 0:
            continue
        coords = g.coordinates
        flags = g.flags
        end_pts = g.endPtsOfContours
        start = 0
        for end in end_pts:
            n = end - start + 1
            if n < 4:
                start = end + 1
                continue
            orig = [coords[start + i] for i in range(n)]
            is_on = [bool(flags[start + i] & 1) for i in range(n)]
            new_pts = list(orig)

            for i in range(n):
                if is_on[i]:
                    continue
                ip = (i - 1) % n
                inext = (i + 1) % n
                qx, qy = orig[i]
                px, py = orig[ip]
                nx, ny = orig[inext]
                new_x, new_y = qx, qy

                # Tangente horizontale avec le point précédent (on-curve)
                if is_on[ip] and abs(qy - py) <= 2 and abs(qx - px) > 4:
                    target_x = px + (qx - px) * (1.0 + tension)
                    # Ne jamais dépasser le point suivant (marge de sécurité 92%)
                    if (nx - px) * (qx - px) > 0:
                        limit_x = px + (nx - px) * 0.92
                        if qx > px:
                            target_x = min(target_x, limit_x)
                        else:
                            target_x = max(target_x, limit_x)
                    new_x = int(round(target_x))
                # Tangente verticale avec le point précédent (on-curve)
                elif is_on[ip] and abs(qx - px) <= 2 and abs(qy - py) > 4:
                    target_y = py + (qy - py) * (1.0 + tension)
                    if (ny - py) * (qy - py) > 0:
                        limit_y = py + (ny - py) * 0.92
                        if qy > py:
                            target_y = min(target_y, limit_y)
                        else:
                            target_y = max(target_y, limit_y)
                    new_y = int(round(target_y))

                # Tangente horizontale avec le point suivant (on-curve)
                if is_on[inext] and abs(qy - ny) <= 2 and abs(qx - nx) > 4:
                    target_x = nx + (qx - nx) * (1.0 + tension)
                    if (px - nx) * (qx - nx) > 0:
                        limit_x = nx + (px - nx) * 0.92
                        if qx > nx:
                            target_x = min(target_x, limit_x)
                        else:
                            target_x = max(target_x, limit_x)
                    new_x = int(round(target_x))
                # Tangente verticale avec le point suivant (on-curve)
                elif is_on[inext] and abs(qx - nx) <= 2 and abs(qy - ny) > 4:
                    target_y = ny + (qy - ny) * (1.0 + tension)
                    if (py - ny) * (qy - ny) > 0:
                        limit_y = ny + (py - ny) * 0.92
                        if qy > ny:
                            target_y = min(target_y, limit_y)
                        else:
                            target_y = max(target_y, limit_y)
                    new_y = int(round(target_y))

                new_pts[i] = (new_x, new_y)

            for i in range(n):
                coords[start + i] = new_pts[i]
            start = end + 1


def scale_horizontal_vf(font: TTFont, sx: float, track: int):
    """Scaling horizontal exact sur glyf, gvar, hmtx + suppression HVAR obsolète (HarfBuzz utilise gvar phantom points)."""
    if abs(sx - 1.0) < 1e-4 and track == 0:
        return
    glyf = font["glyf"]
    hmtx = font["hmtx"].metrics
    for gname in font.getGlyphOrder():
        g = glyf[gname]
        aw, lsb = hmtx[gname]
        new_aw = max(0, int(round(aw * sx + track)))
        dx_shift = track // 2
        if g.isComposite():
            for comp in g.components:
                if hasattr(comp, "x"):
                    comp.x = int(round(comp.x * sx + dx_shift))
        elif g.numberOfContours > 0:
            coords = g.coordinates
            for i in range(len(coords)):
                x, y = coords[i]
                coords[i] = (int(round(x * sx + dx_shift)), y)
        hmtx[gname] = (new_aw, int(round(lsb * sx + dx_shift)))

    if "gvar" in font:
        gvar = font["gvar"]
        for gname, variations in gvar.variations.items():
            for var in variations:
                for i, delta in enumerate(var.coordinates):
                    if delta is not None:
                        dx, dy = delta
                        var.coordinates[i] = (int(round(dx * sx)), dy)

    if "HVAR" in font:
        del font["HVAR"]


def build_preset(p: dict):
    f = TTFont(UPSTREAM)
    mapping = collect_mapping(f, p["features"])
    for tbl in f["cmap"].tables:
        if hasattr(tbl, "cmap"):
            for cp, gname in list(tbl.cmap.items()):
                if gname in mapping:
                    tbl.cmap[cp] = mapping[gname]
    apply_superellipse_tension(f, p["tension"])
    scale_horizontal_vf(f, p["x_scale"], p["track"])
    f.flavor = "woff2"
    out = LAB_DIR / f"Monolithy-{p['id']}.woff2"
    f.save(out)
    print(f"Built {out.name} ({out.stat().st_size // 1024} Ko)")


def main():
    LAB_DIR.mkdir(parents=True, exist_ok=True)
    for p in PRESETS:
        build_preset(p)

    font_faces = "\n".join(
        f"""@font-face {{
          font-family: 'Mono{p['id']}';
          src: url('../build/lab/Monolithy-{p['id']}.woff2?v=lab2') format('woff2');
          font-weight: 100 900;
          font-style: normal;
        }}"""
        for p in PRESETS
    )

    cards = "\n".join(
        f"""
        <section class="card" style="font-family:'Mono{p['id']}', sans-serif;">
          <div class="head">
            <div>
              <div class="kicker">{p['name']}</div>
              <div class="sub">{p['desc']}</div>
            </div>
            <span class="badge">{p['tag']}</span>
          </div>
          <div class="hero-line w-target" style="font-weight:700;">Build quiet systems. Keep every detail sharp.</div>
          <div class="meta-line w-target" style="font-weight:600;">MONOLITHY — Architecture, Rigueur &amp; Signal → 0123456789</div>
          <div class="body-line">O o e c s a à â ä · g · l · I · R · G · S · 014789 · « Précision industrielle et contrôle visuel à 100 % »</div>
          <div class="weights">
            <div><span>400</span><div style="font-weight:400;">Réseau autonome · 1472 ms · alignement strict</div></div>
            <div><span>600</span><div style="font-weight:600;">Réseau autonome · 1472 ms · alignement strict</div></div>
            <div><span>700</span><div style="font-weight:700;">Réseau autonome · 1472 ms · alignement strict</div></div>
            <div><span>800</span><div style="font-weight:800;">Réseau autonome · 1472 ms · alignement strict</div></div>
          </div>
        </section>
        """
        for p in PRESETS
    )

    html = f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8"/>
<title>Monolithy — Personality Lab EXTREME (X1 / X2 / X3)</title>
<style>
  {font_faces}
  * {{ box-sizing: border-box; }}
  body {{ margin: 0; padding: 28px; background: #09090b; color: #f4f4f5; font-family: system-ui, sans-serif; }}
  .top {{ display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid #27272a; padding-bottom: 14px; }}
  .title {{ font-size: 13px; letter-spacing: 0.14em; color: #ff5500; text-transform: uppercase; font-weight: 700; }}
  .ctrl {{ display: flex; align-items: center; gap: 12px; font-size: 13px; color: #a1a1aa; }}
  input[type=range] {{ accent-color: #ff5500; width: 200px; }}
  .stack {{ display: flex; flex-direction: column; gap: 18px; }}
  .card {{ background: #111114; border: 1px solid #27272a; border-radius: 14px; padding: 22px 26px; }}
  .head {{ display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 14px; font-family: system-ui, sans-serif; }}
  .kicker {{ font-size: 13px; font-weight: 700; color: #ff5500; letter-spacing: 0.08em; text-transform: uppercase; }}
  .sub {{ font-size: 12px; color: #a1a1aa; margin-top: 3px; }}
  .badge {{ font-size: 11px; padding: 4px 10px; border-radius: 999px; border: 1px solid #3f3f46; color: #e4e4e7; white-space: nowrap; }}
  .hero-line {{ font-size: 46px; line-height: 1.06; letter-spacing: -0.02em; margin-bottom: 10px; }}
  .meta-line {{ font-size: 26px; line-height: 1.15; color: #e4e4e7; margin-bottom: 10px; }}
  .body-line {{ font-size: 16px; color: #a1a1aa; margin-bottom: 14px; font-weight: 400; }}
  .weights {{ display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 24px; border-top: 1px solid #27272a; padding-top: 12px; font-size: 18px; }}
  .weights > div {{ display: flex; gap: 12px; align-items: baseline; }}
  .weights span {{ font-family: ui-monospace, monospace; font-size: 11px; color: #71717a; width: 28px; }}
</style>
</head>
<body>
  <div class="top">
    <div class="title">MONOLITHY — PERSONALITY LAB EXTREME (X1 / X2 / X3 · 100→900)</div>
    <div class="ctrl">
      <span>Poids titres : <strong id="wv" style="color:#f4f4f5;">700</strong></span>
      <input id="sl" type="range" min="100" max="900" value="700" step="1"/>
    </div>
  </div>
  <div class="stack">{cards}</div>
  <script>
    const sl = document.getElementById('sl'), wv = document.getElementById('wv');
    sl.addEventListener('input', () => {{
      wv.textContent = sl.value;
      document.querySelectorAll('.hero-line').forEach(el => el.style.fontWeight = sl.value);
    }});
  </script>
</body>
</html>
"""
    OUT_HTML.write_text(html, encoding="utf-8")
    print(f"Wrote {OUT_HTML}")


if __name__ == "__main__":
    main()
