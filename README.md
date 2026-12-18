# Portail de mes GitHub Pages

Publié sur https://j-dubreuil.github.io/

La page lit `categories.json` et la liste de mes dépôts publics (API GitHub), puis affiche ceux qui ont une GitHub Page, classés selon leurs **topics**.

## Ranger une page
Dans le dépôt : roue dentée à côté de « About » → champ **Topics** → ajouter le topic de la catégorie (ex. `sante`) → Save changes.
Un dépôt peut avoir plusieurs topics, donc être dans plusieurs catégories.

## Ajouter une catégorie
Ajouter une ligne dans `categories.json` :
`{ "topic": "mon-topic", "titre": "Nom affiché", "description": "" }`
Le topic s'écrit en minuscules, sans accent ni espace, avec des tirets.

Adresse d'une catégorie : `https://j-dubreuil.github.io/?c=mon-topic`

## Après une modification de app.js ou style.css
Changer le numéro `?v=` dans `index.html` pour forcer les navigateurs à recharger.

## Important
Ne pas ajouter de fichier `CNAME` ni de domaine personnalisé à ce dépôt : sinon les pages de tous les autres dépôts seraient déplacées sous ce domaine.
