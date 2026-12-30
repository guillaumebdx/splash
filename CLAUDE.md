# Notre jeu vidéo

Jeu 3D dans le navigateur, créé en famille avec des enfants. Vite + Three.js, JavaScript simple.
Le thème n'est pas encore choisi : ne pas l'inventer, attendre que l'utilisateur le donne.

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

- `src/main.js` : le jeu
- `public/` : modèles, images et sons (dossier à créer au premier asset)
- `window.jeu` : accès aux objets du jeu pour les tests, en développement seulement
- Clavier : utiliser `event.code` (`KeyW` = touche Z sur un clavier français)
