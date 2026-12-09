# ÉNIGMA V2
Assistant local d'investigation d'énigmes, sans IA ni API payante.

## Installation
- Installer Node.js 20 ou plus récent.
- Dans ce dossier : `npm install`
- Lancer : `npm run dev`
- Vérifier la production : `npm run build`

## Publication GitHub Pages
Le dépôt utilise Vite avec `base: '/enigma/'` et GitHub Actions. Déposer les fichiers du dossier `enigma-v2` à la racine du dépôt, en conservant les chemins. Ne pas déposer le dossier parent du ZIP lui-même.

## Fonctionnement
L'application propose cinq étapes : observer, décomposer, chercher la règle, tester et conclure. L'import d'image est local : il n'y a pas de reconnaissance automatique d'image ni d'OCR. Les enquêtes sont sauvegardées dans IndexedDB du navigateur.
