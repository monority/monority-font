# Couverture des caractères

| Niveau | Périmètre | Statut |
|---|---|---|
| L0 | Latin de base, chiffres, ponctuation courante | Premier objectif |
| L1 | Latin-1 Supplement, accents et signes usuels | À planifier |
| L2 | Latin Extended-A et besoins linguistiques ciblés | À arbitrer |
| L3 | symboles, fractions, chiffres tabulaires, OpenType | Selon besoin |

Français : prévoir `à â ä é è ê ë î ï ô ö ù û ü ÿ ç œ æ`, capitales accentuées, guillemets français, apostrophes, tirets, espaces typographiques et ponctuation.

Fonctions candidates : `liga`, `tnum`, `pnum`, `frac`, `case`, `smcp`, uniquement si dessinées et testées.

Un caractère est validé s'il existe, est cohérent, correctement encodé et testé dans les applications ciblées. Une planche illustrative ne constitue pas une preuve de couverture.
