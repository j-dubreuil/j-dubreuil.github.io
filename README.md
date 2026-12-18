# Portail de mes GitHub Pages

Publié sur https://j-dubreuil.github.io/

Les pages remontent automatiquement : la page lit la liste de mes dépôts publics via l'API GitHub et affiche ceux qui ont une GitHub Page, classés par topic.

## Ajouter une page à une catégorie
Dans le dépôt concerné : roue dentée à côté de « About » → champ **Topics** → ajouter `sante` ou `applis-by-claude`.

## Ajouter une catégorie
1. Ajouter une entrée dans `config.js` (slug, topic, titre, description).
2. Copier le dossier `sante/` sous le nouveau slug et changer `data-categorie` dans son `index.html`.

## Important
Ne pas ajouter de fichier `CNAME` ni de domaine personnalisé à ce dépôt : sinon les pages de tous les autres dépôts seraient déplacées sous ce domaine.
