---
name: tester-le-jeu
description: Teste Splash Drive dans le navigateur au format téléphone (captures, console, gestes tactiles, robots qui jouent des parties entières). À utiliser après chaque changement du jeu, avant chaque commit.
---
1. Vérifier que le jeu répond sur http://localhost:5173, sinon lancer `npm run dev` en arrière-plan.
2. Avec le MCP Playwright, fenêtre de 892 x 412, puis 640 x 360. En portrait (360 x 640), le message « Tourne ton téléphone » doit s'afficher. Aucune erreur ni alerte dans la console.
3. Faire des captures du menu, du pilote, du tireur, et les **regarder** : rien de caché, coupé ou illisible.
4. Si les règles, la conduite ou le tir ont changé : `browser_run_code_unsafe` avec `filename: .claude/skills/tester-le-jeu/robots.js`. Les captures vont dans `.playwright-mcp/`.

5. Si les commandes tactiles ou les boutons ont changé : même chose avec `zoom.js`. Le zoom doit toujours rester à 1.

Résultats attendus des robots :
- `equipe` (alterne guidon et tir) : gagne partout, avec quelques ralentis.
- `tireur` seul : perd toujours, bloqué au premier blocage. `rien` : perd toujours.
- `pilote` seul : perd aux niveaux 2 et 3 (peut gagner de peu le niveau 1, le robot conduit parfaitement).
- `doigts` : tourner et freiner en même temps, puis viser et tirer en même temps.

Outils en développement : `jeu.charger(0..2)`, `jeu.demarrer()`, `jeu.changerRole()`, `jeu.avancer(1/60)` (avance rapide), `jeu.qualite` (0 = meilleure).
