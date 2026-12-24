# Carte des pôles de développement du Bénin et cibles ODD (APODD 2030)

## Organisation
- `index.html` : structure de la page
- `assets/css/style.css` : apparence
- `assets/js/config.js` : réglages (communes, couleurs, documents, adresses)
- `assets/js/geo.js` : contours des pôles
- `assets/js/outils.js` : Petites fonctions utiles partout : texte, adresses, noms de fichiers.
- `assets/js/documents.js` : Les PDF des communes : où les trouver et comment les afficher.
- `assets/js/carte.js` : La carte : couleurs, flèche nord, échelle, graduations et mise en page.
- `assets/js/pages.js` : Les pages « pôle » et « commune », et la navigation entre elles.
- `assets/js/main.js` : Démarrage : on dessine les pôles sur la carte.
- `pdf/` : les 77 documents, par pôle
- `vercel.json` : adresses comme `/pole-centre/cove`

## Mise en ligne
1. GitHub : créer un dépôt, puis « Add file > Upload files » et glisser **le contenu** de ce dossier. `index.html` doit être à la racine.
2. Vercel : « Add New > Project », importer le dépôt, Framework Preset « Other », sans commande de build, puis « Deploy ».

Sans GitHub : dans ce dossier, lancer `npx vercel --prod` (Node.js requis).

Chaque modification envoyée sur GitHub est ensuite publiée automatiquement par Vercel.

## Essai sur son ordinateur
`python -m http.server` dans ce dossier, puis ouvrir http://localhost:8000.
Les adresses directes d'une commune ne se rechargent qu'une fois sur Vercel.
