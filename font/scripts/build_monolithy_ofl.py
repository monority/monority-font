#!/opt/fonts/build/bin/python3
"""
Monolithy — Pipeline Industriel SIL OFL 1.1 (dérivation Geist -> Monolithy, wght 100..900)
- Source upstream : font/sources/upstream/Geist-Variable.ttf (SIL OFL 1.1, 975 glyphes, wght 100..900)
- Signature Monolithy gravée par défaut dans la table cmap (tout en préservant 100 % des courbes,
  deltas gvar 100..900, kerning GPOS, accents français mark/mkmk et hinting de calibre fonderie) :
    * ss01 : 'a' sans queue (plus architectural / futuriste, y compris à â ä á)
    * ss04 : 'R' jambe droite géométrique
    * ss06 : 'G' géométrique sans éperon
    * ss07 : flèches UI acérées
    * ss09 : chiffres techniques (0 / 1)
- Renommage propre SIL OFL 1.1 (name, fvar, OS/2.achVendID = 'MNRT')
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

# Stylistic sets gravés par défaut dans Monolithy
BAKED_FEATURES = ["ss01", "ss04", "ss06", "ss07", "ss09"]

STATIC_WEIGHTS = [
    (400, "Regular"),
    (500, "Medium"),
    (600, "SemiBold"),
    (700, "Bold"),
    (800, "ExtraBold"),
]


def collect_feature_mapping(font: TTFont, feature_tags: list[str]) -> dict[str, str]:
    """Extrait le mapping glyph -> alt_glyph des SingleSubst lookups pour les features choisies."""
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
    return mapping


def bake_features_into_cmap(font: TTFont, mapping: dict[str, str]) -> int:
    """Remplace les glyphes par défaut dans toutes les subtables cmap par leurs variantes Monolithy."""
    replaced = 0
    for table in font["cmap"].tables:
        if not hasattr(table, "cmap"):
            continue
        for cp, gname in list(table.cmap.items()):
            if gname in mapping:
                table.cmap[cp] = mapping[gname]
                replaced += 1
    return replaced


def rename_font(font: TTFont, style_name: str | None = None):
    """Met à jour proprement la table name, fvar et OS/2 en Monolithy (conforme SIL OFL 1.1)."""
    name_tbl = font["name"]
    ps_family = "Monolithy"
    full_name = f"Monolithy {style_name}" if style_name and style_name != "Regular" else "Monolithy"
    ps_name = f"Monolithy-{style_name}" if style_name else "Monolithy"
    subfamily = style_name if style_name else "Regular"
    copyright_str = (
        "Copyright 2026 Monority Studio (Monolithy), derived from Geist "
        "(Copyright 2024 The Geist Project Authors, SIL Open Font License 1.1)."
    )

    # Remplace 'Geist' par 'Monolithy' dans tous les name records existants (y compris fvar instance names)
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
    rename_font(vf, style_name=None)

    vf_ttf = VAR_DIR / "Monolithy-VF.ttf"
    vf_woff2 = WOFF2_DIR / "Monolithy-VF.woff2"
    vf.save(vf_ttf)
    save_woff2(vf_ttf, vf_woff2)
    print(
        f"[Monolithy OFL] VF générée : {vf_ttf.name} ({vf_ttf.stat().st_size // 1024} Ko) / "
        f"{vf_woff2.name} ({vf_woff2.stat().st_size // 1024} Ko) · "
        f"{len(vf.getGlyphOrder())} glyphes · {len(mapping)} variantes gravées ({', '.join(BAKED_FEATURES)}, {n_baked} entrées cmap)"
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
