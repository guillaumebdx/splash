---
name: ajouter-une-cible
description: Ajoute un passant ou un animal à repeindre dans Splash Drive. À utiliser quand on demande un nouveau personnage, animal ou effet comique.
---
1. Dans `src/passants.js`, écrire une fonction sur le modèle de `flamant()` ou `croco()`, ou ajouter un `genre` à `humain()`.
2. Elle rend `corps`, 4 `membres` (géométrie, x, y, z, sens du balancement : bras gauche, bras droit, jambe gauche, jambe droite), `hauteur` (point visé) et `genre`. Pieds à y = 0, regard vers -z.
3. L'ajouter à `MODELES`. La réaction se règle dans `maj()`, partie `q.touche`.
4. Toujours comique : peinture, saut, danse. Jamais de sang ni de blessure.
5. Rester léger : 5 objets par personnage au maximum. Puis skill `tester-le-jeu`.
