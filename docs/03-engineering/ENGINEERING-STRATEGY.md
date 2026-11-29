# Stratégie d'ingénierie

## Objectif
Pipeline reproductible, maintenable et vérifiable, sans choix prématuré d'outils.

## Formats cibles
| Format | Usage | Priorité |
|---|---|---|
| OTF | desktop / éditorial | Haute |
| TTF | compatibilité applicative | Haute |
| WOFF2 | web | Haute |
| Variable | axes continus | Après stabilisation |

Choisir les outils après un prototype couvrant contours, masters, interpolation, métriques, OpenType, exports, CLI/CI, coût et pérennité.

## Organisation proposée
```text
font/
  sources/
  scripts/
  proofing/
  build/
  release/
docs/
  decisions/
  design/
  engineering/
```

Automatiser présence des glyphes, unicité Unicode, noms, métadonnées, validation des contours, composants, fonctionnalités, reproductibilité et comparaison des builds.

Une release inclut fichiers, version, date, licence, couverture déclarée, notes, limites et résultats QA.
