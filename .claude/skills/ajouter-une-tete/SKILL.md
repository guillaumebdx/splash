---
name: ajouter-une-tete
description: Met la tête d'un proche (photo) sur le pilote ou le tireur de Splash Drive. À utiliser quand on veut les têtes des neveux sur la moto.
---
**Vie privée d'abord.** Les neveux peuvent être mineurs. Demander que leurs parents et eux soient d'accord. Garder les photos dans `public/tetes/`, ajouté à `.gitignore` avant toute chose. Ne jamais envoyer les photos à un service extérieur ni mettre en ligne une version qui les contient sans accord clair.

1. Demander une photo de face, bien éclairée. La réduire à 512 px, sans la déformer ni la rendre moqueuse.
2. `src/moto.js` : `tetePilote` et `teteTireur` sont des groupes séparés, faits pour ça. Le casque cache le visage : l'ouvrir, et poser la photo sur une surface courbe côté -z.
3. En jeu on voit les personnages de dos : montrer les visages au menu (caméra de face) et sur l'écran de fin.
4. Sans photo dans le dossier, le jeu doit garder les casques actuels.
5. Skill `tester-le-jeu`.
