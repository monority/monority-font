# Brief de dessin des glyphes

## Objectif
Transformer la direction en système de formes cohérent, testable et extensible.

## Questions de conception
- Proportions : hauteur d'x, capitales, ascendantes, descendantes, largeur moyenne.
- Contraste : monoline ou contraste discret ; traitement des diagonales et jonctions.
- Contreformes : ouverture de `a`, `e`, `s`, `c` ; cohérence de `b`, `d`, `p`, `q`.
- Signature : terminaisons, proportions ou jonctions ; nombre limité de glyphes porteurs.
- Espacement : rythme des paires et comportement en texte continu.

## Glyphes pilotes
`H O n o a e s R G M r t 1 2 4 7 & @`

## Règles
1. Définir les formes maîtresses avant l'alphabet complet.
2. Réutiliser les principes, pas nécessairement les coordonnées.
3. Documenter les corrections optiques.
4. Tester en mots, paragraphes et UI.
5. Historiser les changements structurants.

## Revue
Identité, cohérence, lisibilité à petite taille, espacement, robustesse des contours.

## Livrables
Planche de proportions, deux pistes comparées, alphabet pilote, corrections annotées et premières règles d'espacement.
