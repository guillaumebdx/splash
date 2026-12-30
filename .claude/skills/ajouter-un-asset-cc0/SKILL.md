---
name: ajouter-un-asset-cc0
description: Ajoute un modèle 3D, une image ou un son gratuit CC0 (Kenney, Quaternius) à Splash Drive. À utiliser dès qu'un fichier venu d'internet entre dans le projet.
---
1. Sources permises : kenney.nl et quaternius.com seulement. Vérifier la licence CC0 sur la page du pack ET dans l'archive.
2. Extraire l'archive dans un dossier temporaire vide, puis copier seulement les fichiers utiles dans `public/`. Préférer le format GLB.
3. Noter nom, lien et licence dans `CREDITS.md`.
4. Charger avec `GLTFLoader`. Les matériaux standards suivent les virages tout seuls grâce à `src/monde/courbure.js` ; un `ShaderMaterial` doit appeler `courbe()` lui-même. Mettre `frustumCulled = false`.
5. Viser moins de 1 Mo par modèle, et un style proche du décor. Puis skill `tester-le-jeu`.
