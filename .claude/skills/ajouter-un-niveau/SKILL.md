---
name: ajouter-un-niveau
description: Ajoute ou règle un niveau de Splash Drive (ambiance, longueur, objectif, circulation). À utiliser quand on demande un nouveau niveau, une autre heure de la journée ou une autre difficulté.
---
1. Tout est dans `src/niveaux.js` : copier un niveau et changer ses valeurs. Le menu se met à jour seul.
2. Difficulté : `objectif` (cibles), `longueur` (mètres), `temps` (secondes), `vitesse` (m/s), `voitures` (densité, 1 = beaucoup).
3. Ambiance : couleurs du ciel, `hauteurSoleil`, `eclatSoleil`, `brume` et `densite`, `forceLumiere`, `fenetres` et `lampes` (plus fort la nuit). `brume` doit rester proche de `horizon`.
4. Le menu doit tenir sur un écran de 640 x 360. Au-delà de 3 niveaux, le rendre défilant.
5. Lancer le skill `tester-le-jeu`, robots compris.
