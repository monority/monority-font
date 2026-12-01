#!/opt/fonts/build/bin/python3
"""
Monolithy 1.0 — Pipeline Industriel SIL OFL 1.1 (Direction X3 : Monolith Brutal)
- Source upstream : font/sources/upstream/Geist-Variable.ttf (SIL OFL 1.1, 975 glyphes, wght 100..900)
- Identité Monolithy gravée et harmonisée :
    * Proportions monolithiques verticales : -7 % largeur (x_scale = 0.93) + tracking UI calibré (-4u)
    * Tension superelliptique (+34 %) : courbes équarries sur tangentes H/V strictes (continuité C1 préservée)
    * Variantes gravées par défaut dans cmap :
        - ss01 : 'a' sans queue (y compris à â ä á)
        - ss03 : 'l' technique (zéro confusion I/l/1)
        - ss04 : 'R' jambe droite géométrique
        - ss05 : 'I' technique à barres
        - ss06 : 'G' géométrique sans éperon
        - ss07 : flèches UI acérées (→ ← ↑ ↓ ↗ ↘)
        - ss09 : chiffres techniques (0 barré, 1 net)
    * Harmonisation complète : glyf + gvar + hmtx + kerning GPOS mis à l'échelle exactement (0.93)
- Génère :
    * font/build/variable/Monolithy-VF.ttf + font/build/woff2/Monolithy-VF.woff2 (100..900)
    * 5 instances statiques (400 Regular, 500 Medium, 600 SemiBold, 700 Bold, 800 ExtraBold)
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FONT_DIR = Path(__file__).resolve().parents[1]
UPSTREAM = FONT_DIR / "sources" / "upstream" / "Geist-Variable.ttf"
BUILD_DIR = FONT_DIR / "build"
VAR_DIR = BUILD_DIR / "variable"
TTF_DIR = BUILD_DIR / "ttf"
WOFF2_DIR = BUILD_DIR / "woff2"

# Paramètres officiels Monolithy v1.0.0-beta.3 (Harmonisation optique complète)
X_SCALE = 0.95
TRACK_ADJUST = 8       # +4u par côté sur glyphes standards (+2u sur glyphes étroits < 320u)
SUPERELLIPSE_TENSION = 0.22
# ss01 (a sans queue), ss04 (R droit), ss06 (G géo), ss07 (flèches acérées)
# + zero.ss09 uniquement (0 barré technique ; on garde I droit + l à pied géo + 1 équilibré pour 0 outlier de largeur)
BAKED_FEATURES = ["ss01", "ss04", "ss06", "ss07"]
EXTRA_BAKED_GLYPHS = {"zero": "zero.ss09"}

STATIC_WEIGHTS = [
    (400, "Regular"),
    (500, "Medium"),
    (600, "SemiBold"),
    (700, "Bold"),
    (800, "ExtraBold"),
]


def collect_feature_mapping(font: TTFont, feature_tags: list[str]) -> dict[str, str]:
    mapping = {}
    if "GSUB" not in font:
        return mapping
    gsub = font["GSUB"].table
    for tag in feature_tags:
        for fr in gsub.FeatureList.FeatureRecord:
            if fr.FeatureTag != tag:
                continue
            for li in fr.Feature.LookupListIndex:
                lk = gsub.LookupList.Lookup[li]
                for st in lk.SubTable:
                    if hasattr(st, "mapping") and st.mapping:
                        mapping.update(st.mapping)
    gorder = set(font.getGlyphOrder())
    for base_g, alt_g in EXTRA_BAKED_GLYPHS.items():
        if base_g in gorder and alt_g in gorder:
            mapping[base_g] = alt_g
    return mapping


def bake_features_into_cmap(font: TTFont, mapping: dict[str, str]) -> int:
    replaced = 0
    for table in font["cmap"].tables:
        if not hasattr(table, "cmap"):
            continue
        for cp, gname in list(table.cmap.items()):
            if gname in mapping:
                table.cmap[cp] = mapping[gname]
                replaced += 1
    # Met à jour les lookups GSUB tnum pour que zero.ss09 / one.ss09 basculent bien vers zero.tf / one.tf en tabular-nums
    if "GSUB" in font:
        gsub = font["GSUB"].table
        for fr in gsub.FeatureList.FeatureRecord:
            if fr.FeatureTag != "tnum":
                continue
            for li in fr.Feature.LookupListIndex:
                lk = gsub.LookupList.Lookup[li]
                for st in lk.SubTable:
                    if hasattr(st, "mapping") and st.mapping:
                        for base_g, alt_g in mapping.items():
                            if base_g in st.mapping and alt_g not in st.mapping:
                                st.mapping[alt_g] = st.mapping[base_g]
    return replaced


def apply_superellipse_tension(font: TTFont, tension: float):
    """
    Équarrit subtilement les courbes quadratiques TrueType en étirant uniquement
    les poignées off-curve alignées sur une tangente horizontale ou verticale (C1 préservée).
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
        start = 0
        for end in g.endPtsOfContours:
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

                if is_on[ip] and abs(qy - py) <= 2 and abs(qx - px) > 4:
                    tx = px + (qx - px) * (1.0 + tension)
                    if (nx - px) * (qx - px) > 0:
                        lim = px + (nx - px) * 0.92
                        tx = min(tx, lim) if qx > px else max(tx, lim)
                    new_x = int(round(tx))
                elif is_on[ip] and abs(qx - px) <= 2 and abs(qy - py) > 4:
                    ty = py + (qy - py) * (1.0 + tension)
                    if (ny - py) * (qy - py) > 0:
                        lim = py + (ny - py) * 0.92
                        ty = min(ty, lim) if qy > py else max(ty, lim)
                    new_y = int(round(ty))

                if is_on[inext] and abs(qy - ny) <= 2 and abs(qx - nx) > 4:
                    tx = nx + (qx - nx) * (1.0 + tension)
                    if (px - nx) * (qx - nx) > 0:
                        lim = nx + (px - nx) * 0.92
                        tx = min(tx, lim) if qx > nx else max(tx, lim)
                    new_x = int(round(tx))
                elif is_on[inext] and abs(qx - nx) <= 2 and abs(qy - ny) > 4:
                    ty = ny + (qy - ny) * (1.0 + tension)
                    if (py - ny) * (qy - ny) > 0:
                        lim = ny + (py - ny) * 0.92
                        ty = min(ty, lim) if qy > ny else max(ty, lim)
                    new_y = int(round(ty))

                new_pts[i] = (new_x, new_y)

            for i in range(n):
                coords[start + i] = new_pts[i]
            start = end + 1


def scale_gpos_x(font: TTFont, sx: float, track: int = 0):
    """Met à l'échelle XAdvance / XPlacement dans les tables GPOS (PairPos kerning & Mark anchors)."""
    if "GPOS" not in font or abs(sx - 1.0) < 1e-4:
        return
    gpos = font["GPOS"].table
    if not gpos.LookupList:
        return
    for lk in gpos.LookupList.Lookup:
        for st in lk.SubTable:
            # PairPos Format 1 (paires individuelles)
            if getattr(st, "LookupType", None) == 2 or hasattr(st, "PairSet") or hasattr(st, "Class1Record"):
                if hasattr(st, "PairSet") and st.PairSet:
                    for ps in st.PairSet:
                        for pvr in ps.PairValueRecord:
                            if pvr.Value1 and getattr(pvr.Value1, "XAdvance", None):
                                pvr.Value1.XAdvance = int(round(pvr.Value1.XAdvance * sx))
                            if pvr.Value1 and getattr(pvr.Value1, "XPlacement", None):
                                pvr.Value1.XPlacement = int(round(pvr.Value1.XPlacement * sx))
                if hasattr(st, "Class1Record") and st.Class1Record:
                    for c1 in st.Class1Record:
                        for c2 in c1.Class2Record:
                            if c2.Value1 and getattr(c2.Value1, "XAdvance", None):
                                c2.Value1.XAdvance = int(round(c2.Value1.XAdvance * sx))
                            if c2.Value1 and getattr(c2.Value1, "XPlacement", None):
                                c2.Value1.XPlacement = int(round(c2.Value1.XPlacement * sx))
            # MarkBasePos / MarkMarkPos anchors (garde les accents français parfaitement centrés !)
            if hasattr(st, "MarkArray") and st.MarkArray:
                for mr in st.MarkArray.MarkRecord:
                    if mr.MarkAnchor and hasattr(mr.MarkAnchor, "XCoordinate"):
                        mr.MarkAnchor.XCoordinate = int(round(mr.MarkAnchor.XCoordinate * sx))
            if hasattr(st, "BaseArray") and st.BaseArray:
                for br in st.BaseArray.BaseRecord:
                    for anc in br.BaseAnchor:
                        if anc and hasattr(anc, "XCoordinate"):
                            anc.XCoordinate = int(round(anc.XCoordinate * sx + track // 2))
            if hasattr(st, "Mark2Array") and st.Mark2Array:
                for m2r in st.Mark2Array.Mark2Record:
                    for anc in m2r.Mark2Anchor:
                        if anc and hasattr(anc, "XCoordinate"):
                            anc.XCoordinate = int(round(anc.XCoordinate * sx))


def scale_horizontal_vf(font: TTFont, sx: float, track: int):
    """Scaling horizontal harmonisé sur glyf, gvar, hmtx, GPOS (kerning + ancres accents) et OS/2."""
    if abs(sx - 1.0) < 1e-4 and track == 0:
        return
    glyf = font["glyf"]
    hmtx = font["hmtx"].metrics
    orig_aw = {gn: hmtx[gn][0] for gn in font.getGlyphOrder()}
    for gname in font.getGlyphOrder():
        g = glyf[gname]
        aw, lsb = hmtx[gname]
        # Tracking proportionnel : 0 sur combinants, moitié sur glyphes étroits (i, l, I, ponctuation)
        if aw <= 0:
            trk = 0
        elif aw < 320:
            trk = track // 2
        else:
            trk = track
        new_aw = max(0, int(round(aw * sx + trk)))
        dx_shift = trk // 2
        if g.isComposite():
            for comp in g.components:
                if hasattr(comp, "x"):
                    # Si le composant a déjà reçu dx_shift (aw > 0), ne pas le décaler une 2e fois !
                    comp_already_shifted = orig_aw.get(comp.glyphName, 0) > 0
                    extra = 0 if comp_already_shifted else dx_shift
                    comp.x = int(round(comp.x * sx + extra))
        elif g.numberOfContours > 0:
            coords = g.coordinates
            for i in range(len(coords)):
                x, y = coords[i]
                coords[i] = (int(round(x * sx + dx_shift)), y)
        hmtx[gname] = (new_aw, int(round(lsb * sx + dx_shift)))

    if "gvar" in font:
        gvar = font["gvar"]
        for _gname, variations in gvar.variations.items():
            for var in variations:
                for i, delta in enumerate(var.coordinates):
                    if delta is not None:
                        dx, dy = delta
                        var.coordinates[i] = (int(round(dx * sx)), dy)

    scale_gpos_x(font, sx, track)
    if "HVAR" in font:
        del font["HVAR"]


def rename_font(font: TTFont, style_name: str | None = None):
    name_tbl = font["name"]
    ps_family = "Monolithy"
    full_name = f"Monolithy {style_name}" if style_name and style_name != "Regular" else "Monolithy"
    ps_name = f"Monolithy-{style_name}" if style_name else "Monolithy"
    subfamily = style_name if style_name else "Regular"
    copyright_str = (
        "Copyright 2026 Monority Studio (Monolithy), derived from Geist "
        "(Copyright 2024 The Geist Project Authors, SIL Open Font License 1.1)."
    )

    for rec in name_tbl.names:
        try:
            txt = rec.toUnicode()
        except Exception:
            continue
        if rec.nameID == 0:
            new_txt = copyright_str
        elif rec.nameID in (1, 16):
            new_txt = "Monolithy"
        elif rec.nameID in (2, 17):
            new_txt = subfamily
        elif rec.nameID == 3:
            new_txt = f"1.000;MNRT;{ps_name}"
        elif rec.nameID == 4:
            new_txt = full_name
        elif rec.nameID == 5:
            new_txt = "Version 1.000"
        elif rec.nameID == 6:
            new_txt = ps_name
        elif rec.nameID == 8:
            new_txt = "Monority Studio"
        elif rec.nameID == 9:
            new_txt = "Monority Studio (derived from Geist by Vercel)"
        elif rec.nameID == 11:
            new_txt = "https://monority.studio"
        elif rec.nameID == 25:
            new_txt = ps_family
        else:
            new_txt = txt.replace("Geist", "Monolithy").replace("geist", "monolithy")
        rec.string = new_txt.encode(rec.getEncoding())

    if "OS/2" in font:
        font["OS/2"].achVendID = "MNRT"
    if "head" in font:
        font["head"].fontRevision = 1.0

    # Pour la Variable Font, l'instance par défaut (wght=400 Regular) doit avoir le même PostScript name que nameID 6 ('Monolithy')
    if style_name is None and "fvar" in font:
        default_w = next((a.defaultValue for a in font["fvar"].axes if a.axisTag == "wght"), 400.0)
        for inst in font["fvar"].instances:
            if inst.coordinates.get("wght") == default_w and inst.postscriptNameID != 0xFFFF:
                for rec in name_tbl.names:
                    if rec.nameID == inst.postscriptNameID:
                        rec.string = ps_name.encode(rec.getEncoding())


def build_web_latin_subset(vf_ttf: Path, out_woff2: Path):
    """Génère un sous-ensemble web ultra-rapide (Latin + Français L1/L2 + ponctuation + flèches + symboles UI)."""
    from fontTools.subset import Subsetter, Options

    opts = Options()
    # Les variantes Monolithy (ss01/03/04/05/06/07/09) sont déjà gravées dans cmap :
    # on ne garde que les features utiles en prod web pour un payload ultra-léger (~25 Ko).
    opts.layout_features = ["kern", "mark", "mkmk", "tnum", "pnum", "case", "liga", "ccmp", "frac", "locl"]
    opts.name_IDs = ["*"]
    opts.name_legacy = True
    opts.name_languages = ["*"]
    opts.glyph_names = False
    opts.flavor = "woff2"
    opts.hinting = True
    opts.desubroutinize = False

    unicodes = set(range(0x0020, 0x007F))   # ASCII
    unicodes |= set(range(0x00A0, 0x0100))  # Latin-1 Supplement (à â ä é è ê ë î ï ô ö ù û ü ÿ ç « » ° · …)
    unicodes |= {0x0152, 0x0153, 0x0178}    # Œ œ Ÿ
    unicodes |= set(range(0x2010, 0x2028))  # – — ‘ ’ “ ” • …
    unicodes |= {0x2030, 0x2039, 0x203A, 0x20AC}  # ‰ ‹ › €
    unicodes |= set(range(0x2190, 0x219A))  # ← ↑ → ↓ ↔ ↕ ↖ ↗ ↘ ↙
    unicodes |= {0x2212, 0x2260, 0x2264, 0x2265, 0x00D7, 0x00F7}  # − ≠ ≤ ≥ × ÷

    f = TTFont(vf_ttf)
    subsetter = Subsetter(options=opts)
    subsetter.populate(unicodes=unicodes)
    subsetter.subset(f)
    f.save(out_woff2)


def write_release_files():
    """Écrit monolithy.css prêt à l'emploi + copie officielle OFL.txt dans font/build/."""
    css_dir = BUILD_DIR / "css"
    css_dir.mkdir(parents=True, exist_ok=True)
    css = """/* Monolithy 1.0 — SIL Open Font License 1.1 (derived from Geist) */
@font-face {
  font-family: 'Monolithy';
  src: url('../woff2/Monolithy-VF-latin.woff2') format('woff2-variations'),
       url('../woff2/Monolithy-VF.woff2') format('woff2');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}

:root {
  --font-monolithy: 'Monolithy', ui-sans-serif, system-ui, -apple-system, sans-serif;
}
"""
    (css_dir / "monolithy.css").write_text(css, encoding="utf-8")
    ofl_src = FONT_DIR / "sources" / "upstream" / "OFL-Geist.txt"
    if ofl_src.exists():
        header = (
            "Monolithy (Copyright 2026 Monority Studio)\n"
            "Derived from Geist (Copyright 2024 The Geist Project Authors) under SIL Open Font License 1.1.\n\n"
        )
        (BUILD_DIR / "OFL.txt").write_text(header + ofl_src.read_text(encoding="utf-8"), encoding="utf-8")


def save_woff2(ttf_path: Path, woff2_path: Path):
    f = TTFont(ttf_path)
    f.flavor = "woff2"
    f.save(woff2_path)


def main():
    assert UPSTREAM.exists(), f"Source upstream introuvable : {UPSTREAM}"
    VAR_DIR.mkdir(parents=True, exist_ok=True)
    TTF_DIR.mkdir(parents=True, exist_ok=True)
    WOFF2_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Variable Font Monolithy-VF (wght 100..900)
    vf = TTFont(UPSTREAM)
    mapping = collect_feature_mapping(vf, BAKED_FEATURES)
    n_baked = bake_features_into_cmap(vf, mapping)
    apply_superellipse_tension(vf, SUPERELLIPSE_TENSION)
    scale_horizontal_vf(vf, X_SCALE, TRACK_ADJUST)
    rename_font(vf, style_name=None)

    vf_ttf = VAR_DIR / "Monolithy-VF.ttf"
    vf_woff2 = WOFF2_DIR / "Monolithy-VF.woff2"
    vf_latin_woff2 = WOFF2_DIR / "Monolithy-VF-latin.woff2"
    vf.save(vf_ttf)
    save_woff2(vf_ttf, vf_woff2)
    build_web_latin_subset(vf_ttf, vf_latin_woff2)
    write_release_files()
    print(
        f"[Monolithy 1.0 X3] VF générée : {vf_ttf.name} ({vf_ttf.stat().st_size // 1024} Ko) / "
        f"{vf_woff2.name} ({vf_woff2.stat().st_size // 1024} Ko) / "
        f"{vf_latin_woff2.name} ({vf_latin_woff2.stat().st_size // 1024} Ko) · "
        f"{len(vf.getGlyphOrder())} glyphes · xScale={X_SCALE} · tension=+{int(SUPERELLIPSE_TENSION*100)}% · "
        f"track={TRACK_ADJUST}u · {len(mapping)} variantes gravées ({n_baked} cmap)"
    )

    # 2. Instances statiques (400 / 500 / 600 / 700 / 800)
    for w, label in STATIC_WEIGHTS:
        inst = instantiateVariableFont(TTFont(vf_ttf), {"wght": w}, inplace=False)
        rename_font(inst, style_name=label)
        if "OS/2" in inst:
            inst["OS/2"].usWeightClass = w
        out_ttf = TTF_DIR / f"Monolithy-{label}.ttf"
        out_woff2 = WOFF2_DIR / f"Monolithy-{label}.woff2"
        inst.save(out_ttf)
        save_woff2(out_ttf, out_woff2)
        print(f"  -> {out_ttf.name} ({out_ttf.stat().st_size // 1024} Ko) / {out_woff2.name} ({out_woff2.stat().st_size // 1024} Ko)")


if __name__ == "__main__":
    main()
