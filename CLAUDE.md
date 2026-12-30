# Notre jeu vidéo

Jeu 3D dans le navigateur, créé en famille avec des enfants. Vite + Three.js, JavaScript simple.
Le jeu : **Splash Drive** (titre provisoire), deux ados à moto au bord de la mer, un qui conduit, un qui tire de la peinture. Pensé pour le téléphone tenu en paysage. Tout est décrit dans `docs/PRD.md` : le lire avant d'ajouter une fonction, et le tenir à jour.
Public : collégiens et lycéens. Humour oui, sang et blessures non.

## Règles

- **Réponses en français, simples et courtes.** Pas de jargon, ou alors expliqué en une phrase.
- **L'utilisateur ne fait rien à la main.** Claude lance les commandes, modifie les fichiers, installe et teste. Ne demander que ce que Claude ne peut vraiment pas faire (par exemple redémarrer Claude Code).
- **Tester dans le navigateur après chaque changement**, avec le MCP Playwright : ouvrir le jeu, appuyer sur les touches, regarder une capture d'écran et vérifier qu'il n'y a pas d'erreur dans la console.
- **Un commit à chaque version qui marche**, avec un message court en français. Ne jamais commiter une version cassée.
- **Assets gratuits CC0 uniquement** : Kenney (kenney.nl) et Quaternius (quaternius.com). Vérifier la licence de chaque pack, puis noter son nom, son lien et sa licence dans `CREDITS.md`.

## Commandes

- `npm run dev` : lance le jeu sur http://localhost:5173 (à lancer en arrière-plan)
- `npm run build` : vérifie que la version finale se construit

Dans PowerShell, utiliser `npm.cmd` et `npx.cmd` si `npm` est bloqué.

## Repères

- `src/main.js` : boucle du jeu, règles, tir, caméra, qualité automatique
- `src/niveaux.js` : ambiances et difficulté ; `src/monde/` : ciel, mer, ville, virages
- `src/obstacles.js` : blocages et bidons (tester avec `jeu.obstacles.placer('bouchon' | 'travaux' | 'camion', jeu.j.dist + 45)`)
- Cinématiques : `lancerCine` et `majCine` dans `src/main.js` (elles changent la vitesse du temps)
- `src/moto.js`, `src/voitures.js`, `src/passants.js`, `src/effets.js`, `src/audio.js`, `src/controles.js`
- Le joueur reste en z = 0, c'est le monde qui avance. La route est droite dans le code et pliée à l'affichage par `src/monde/courbure.js`
- Fusionner les formes avec `Pate` (`src/monde/geo.js`) pour rester fluide sur téléphone. Un matériau transparent `DoubleSide` doit avoir `forceSinglePass: true`
- `public/` : fichiers ajoutés plus tard (rien pour l'instant, tout est dessiné en code)
- `window.jeu` : accès pour les tests, en développement seulement
- Clavier : utiliser `event.code` (`KeyW` = touche Z sur un clavier français)
- `.claude/skills/` : recettes pour tester, ajouter un niveau, une cible, une tête ou un asset
