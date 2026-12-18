# Portail de mes GitHub Pages

Publié sur https://j-dubreuil.github.io/

## Fonctionnement
- Une GitHub Action (`.github/workflows/maj-listes.yml`) lit toutes les heures mes **listes d'étoiles** GitHub et écrit `listes.json`, plus un dossier par liste (`/sante/`, `/applis-by-claude/`…).
- La page lit `listes.json` et la liste de mes dépôts publics (API GitHub), puis affiche ceux qui ont une GitHub Page, rangés par liste.

## Ranger une page
Mettre une étoile au dépôt et le ranger dans une liste. Une nouvelle liste devient automatiquement une nouvelle catégorie.
Mise à jour en moins d'une heure, ou tout de suite via Actions → « Mise à jour des listes d'étoiles » → Run workflow.

Un topic égal au slug d'une liste (ex. `sante`) classe aussi le dépôt dans cette catégorie.

## Si l'Action échoue
Le jeton par défaut peut ne pas suffire pour lire les listes. Créer alors un jeton fine-grained (accès en lecture seule aux dépôts publics) et l'ajouter comme secret `LISTES_TOKEN` dans Settings → Secrets and variables → Actions.

## Important
Ne pas ajouter de fichier `CNAME` ni de domaine personnalisé à ce dépôt : sinon les pages de tous les autres dépôts seraient déplacées sous ce domaine.
