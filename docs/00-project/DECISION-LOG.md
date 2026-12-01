# Decision log

| ID | Sujet | Décision | Statut |
|---|---|---|---|
| D-001 | Caractère | Géométrie contrôlée + proportions humanistes mesurées (rigueur UI Geist + chaleur Lato, retenue froide) | Révisé (2026-11-30) |
| D-002 | Géométrie | Contrôlée, avec corrections optiques | Validé |
| D-003 | Signature | Sobre et architecturale, limitée à 5 glyphes porteurs (`M`, `R`, `G`, `a`, `0` optionnel) ; zéro gimmick | Révisé (2026-11-30) |
| D-004 | Ambition | Famille complète : display, texte, UI, données (1 seule famille `Monolithy` d'abord) | Validé |
| H-001 | Graisses | Tranché par D-014 : `Regular 400` + `Bold 700` → `400 / 500 / 600 / 700` + Variable `wght` | Tranché |
| H-002 | Variable font | Axe `wght` (`400..700`) natif dès Gate 3 via `.designspace` + `fontmake` | Validé |
| H-003 | Licence | Tranché par D-011 : Propriétaire | Tranché |
| H-004 | Outils | Tranché par D-015 : UFO v3 + Designspace + Fontra + Fontmake + FontTools + FontBakery | Tranché |
| H-005 | Couverture | Latin de base L0 (Gate 2) puis Français complet L1 incluant `ÿ Ÿ æ Æ œ Œ « » ’ … °` (Gate 4) | Validé |

Toute modification d'une décision validée doit indiquer motif, preuves, impacts et date.

## Historique des décisions (2026-11-30)

| ID | Sujet | Décision | Motif / Preuve / Impact | Statut |
|---|---|---|---|---|
| D-005 | Concept « Section » | Coupes obliques + pli + squircle | Remplacé par D-013 : tests visuels (`monolithy-v2.png`) jugés trop bricolés en petit corps | Remplacé |
| D-006 | Nom | **Monolithy** (remplace « Monority Geist ») | « Geist » est la marque de Vercel ; évite toute confusion | Validé |
| D-007 | Axe Cut (Calm/Severe) | 2 pôles / 4 masters dès le début | Remplacé par D-014 : dispersion prématurée avant validation d'un seul master `Regular 400` | Remplacé |
| D-008 | Entaille en Display | Entaille sur `H R e G` | Abandonné : incompatible avec l'exigence « pro / sérieux / clean / zéro gimmick » | Abandonné |
| D-009 | Ligatures de code (`calt`) | `-> => != == <= >=` dans le cœur | Usage développeur ; implémenté proprement via `features.fea` au Gate 4 | Validé |
| D-010 | Redacted | Non retenu | Gadget contraire à `ART-DIRECTION.md` | Validé |
| D-011 | Licence | Propriétaire | Décision du propriétaire ; impose des tracés 100 % originaux (exclut le fork OFL) | Validé |
| D-012 | Python reporté | Node seul (`opentype.js`) | Remplacé par D-015 : plafond qualité prouvé sans `GPOS`, sans hinting et sans éditeur visuel | Remplacé |
| D-013 | Identité **Clean Industrial** | Superellipse calibrée (`n ≈ 2,3`), terminaisons orthogonales 90°, proportions Geist/Lato (`o w/h = 0,90`, `xh/cap = 0,737`), 5 glyphes porteurs sobres | Mesures comparatives Geist/Lato/Montserrat + audit visuel ; garantit pro/sérieux/clean | Validé |
| D-014 | Architecture 1 famille | 2 masters (`Regular 400` + `Bold 700`) → `400 / 500 / 600 / 700` + Variable `wght` (18 glyphes pilotes d'abord au Gate 1) | Respect strict de `ROADMAP.md` ; zéro extrapolation vers `300` | Validé |
| D-015 | Toolchain pro (Méthode A) | **UFO v3 + Designspace + Fontra + Fontmake + FontTools + ttfautohint + FontBakery** | Standard fonderie open-source ; débloque dessin visuel, kerning `GPOS`, hinting et QA `0 FAIL` | Validé |

| D-016 | **Monolithy 1.0 (X3 Monolith Brutal · SIL OFL 1.1)** | Dérivation industrielle reproductible depuis Geist (SIL OFL 1.1, `wght 100..900`, 975 glyphes) via `build_monolithy_ofl.py` : `-7 %` largeur (`xScale=0.93`), tension superelliptique `+34 %`, tracking UI `-4u`, `GPOS` kerning & ancres FR mis à l'échelle, 61 variantes gravées par défaut (`ss01` `a` sans queue, `ss03` `l` droit, `ss04` `R` droit, `ss05` `I` barré, `ss06` `G` géo, `ss07` flèches, `ss09` `0/1` techniques) | Garantit un rendu 10/10 en graisses `600–900`, français complet L1/L2, et une distinctivité visuelle prouvée côte à côte (`distinctiveness.html`) | **Validé (v1.0)** |
