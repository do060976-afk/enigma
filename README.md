# ÉNIGMA

Laboratoire local de résolution d'énigmes — PWA React / TypeScript.

## Fonctionnalités V1
- Analyse locale de textes : César, Atbash, Morse, binaire/ASCII, Base64, acrostiches et télestiches.
- Résultats présentés comme des pistes à vérifier, jamais comme des solutions garanties.
- Enquêtes enregistrées localement dans IndexedDB (repli localStorage).
- Import/export JSON des enquêtes.
- Import local d’images (JPG, PNG, WEBP, GIF), aperçu et agrandissement.
- Notes visuelles structurées saisies par l'enquêteur : objets, couleurs, positions, grille et hypothèses, sauvegardées dans IndexedDB avec le dossier.
- Aides méthodologiques progressives pour guider l'observation et la vérification des contraintes.
- Bibliothèque de méthodes et interface responsive.
- PWA avec cache des ressources pour une utilisation hors ligne après le premier chargement.

## Développement local
```bash
npm install
npm run dev
```

## Vérification de production
```bash
npm run build
npm run preview
```

## Publication GitHub Pages
Le dépôt est configuré pour publier automatiquement depuis la branche `main` via GitHub Actions.

Dans GitHub :
1. Ouvrir **Settings → Pages**.
2. Dans **Build and deployment**, choisir **GitHub Actions** comme source.
3. Vérifier l'onglet **Actions** après un push sur `main`.

Adresse attendue : https://do060976-afk.github.io/enigma/

## Confidentialité et limites
Les textes saisis dans le laboratoire sont analysés dans le navigateur et ne sont pas envoyés à un service d'IA. Le moteur actuel est algorithmique et volontairement limité à des familles de codes classiques. Une piste générée doit être vérifiée. L'import d'image fournit un aperçu et un espace d'observation manuel ; il ne réalise pas encore d'OCR ni de reconnaissance automatique des objets. L'analyse visuelle automatique, le modèle conversationnel local et les solveurs avancés restent des évolutions ultérieures.

Les ressources externes citées comme inspiration ne sont pas des dépendances de l'application. Les algorithmes intégrés sont implémentés dans ce projet.
