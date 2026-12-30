---
name: tester-le-jeu
description: Teste Splash Drive dans le navigateur au format téléphone (captures, console, gestes tactiles, robots qui jouent des parties entières). À utiliser après chaque changement du jeu, avant chaque commit.
---
1. Vérifier que le jeu répond sur http://localhost:5173, sinon lancer `npm run dev` en arrière-plan.
2. Avec le MCP Playwright, fenêtre de 412 x 892, puis 360 x 640. Aucune erreur ni alerte dans la console.
3. Faire des captures du menu, du pilote, du tireur, et les **regarder** : rien de caché, coupé ou illisible.
4. Si les règles, la conduite ou le tir ont changé : `browser_run_code_unsafe` avec `filename: .claude/skills/tester-le-jeu/robots.js`. Les captures vont dans `.playwright-mcp/`.

Résultats attendus des robots :
- `pilote-rien` et `pilote-evite` : perdent (choc, ou pas assez de cibles). `pilote-evite` finit le plus souvent en vie.
- `tireur-vise` : gagne partout. `tireur-sans-viser` : perd partout (moins de 20 touches).
- `doigts` : tourner et freiner en même temps, puis viser et tirer en même temps.

Outils en développement : `jeu.charger(0..2)`, `jeu.demarrer()`, `jeu.changerRole()`, `jeu.avancer(1/60)` (avance rapide), `jeu.qualite` (0 = meilleure).
