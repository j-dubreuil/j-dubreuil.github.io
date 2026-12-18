# Portail de mes GitHub Pages

Publié sur https://j-dubreuil.github.io/

La page lit la liste de mes dépôts publics (API GitHub) et affiche ceux qui ont une GitHub Page ou une adresse dans le champ « Website ».

**Chaque topic présent sur ces dépôts devient automatiquement une catégorie.** Une catégorie disparaît quand plus aucun dépôt n'a son topic.

## Ranger une page
Dans le dépôt : roue dentée à côté de « About » → champ **Topics** → ajouter un topic (ex. `sante`) → Save changes.
Un dépôt peut avoir plusieurs topics, donc être dans plusieurs catégories.

## categories.json (facultatif)
- `categories` : donne un nom affiché, une description et un ordre à un topic, par exemple pour les accents (`sante` → « Santé »). Un topic absent de cette liste s'affiche avec un nom déduit (`outils-dev-it` → « Outils dev it »), après les catégories listées, par ordre alphabétique.
- `ignorer` : topics à ne pas transformer en catégorie (ex. `["pwa", "javascript"]`).

Adresse d'une catégorie : `https://j-dubreuil.github.io/?c=mon-topic`

## Après une modification de app.js ou style.css
Changer le numéro `?v=` dans `index.html` pour forcer les navigateurs à recharger.

## Important
Ne pas ajouter de fichier `CNAME` ni de domaine personnalisé à ce dépôt : sinon les pages de tous les autres dépôts seraient déplacées sous ce domaine.
