async (page) => {
  const err = []; page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) err.push(m.text().slice(0, 300)); }); page.on('pageerror', (e) => err.push(String(e)));
  await page.setViewportSize({ width: 892, height: 412 });
  await page.goto('http://localhost:5173');
  await page.waitForFunction(() => window.jeu?.j?.ecran === 'menu', null, { timeout: 20000 });
  const robots = await page.evaluate(async () => {
    const { j, avancer, charger, demarrer, changerRole, passants, voitures, obstacles, camera, versBlocage } = jeu, res = {}, etat = {};
    const touche = (c, on) => { if (!!etat[c] === on) return; etat[c] = on; dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })); };
    const relache = () => Object.keys(etat).forEach((c) => touche(c, false));
    const viser = () => {
      const q = passants.liste.filter((o) => o.actif && !o.touche && o.g.position.z < -6 && o.g.position.z > -48).sort((a, b) => b.g.position.z - a.g.position.z)[0];
      const p = q && passants.centre(q).clone().project(camera), dx = p ? p.x - j.visX : 0, dy = p ? p.y - j.visY : 0;
      touche('ArrowRight', dx > 0.05); touche('ArrowLeft', dx < -0.05); touche('ArrowUp', dy > 0.06); touche('ArrowDown', dy < -0.06); touche('Space', !!p && Math.hypot(dx, dy) < 0.2);
    };
    const conduire = () => {
      const danger = (x) => voitures.liste.some((o) => o.actif && Math.abs(o.x - x) < 1.8 && o.s > j.dist - 3 && o.s - j.dist < (o.v < 0 ? 70 : 32));
      let but = !danger(1.5) ? 1.5 : !danger(4.5) ? 4.5 : -1.5; const o = obstacles.actuel, ds = versBlocage();
      if (ds !== null && ds < 60) { const d = -ds; but = o.nom === 'travaux' ? 3.2 : o.nom === 'camion' ? (d < 13 ? 3.3 : -3) : d < 21 ? 3.1 : 0; }
      else { const b = obstacles.bidons.find((q) => q.actif && q.s > j.dist && q.s < j.dist + 45 && !danger(q.x)); if (b) but = b.x; }
      const e = but - j.x - j.vx * 0.13; touche('Space', false); touche('ArrowRight', e > 0.15); touche('ArrowLeft', e < -0.15);
    };
    const jouer = (niv, mode) => {
      relache(); charger(niv); demarrer(); if (mode.startsWith('tireur')) changerRole('tireur');
      let n = 0, cines = { balle: 0, choc: 0 }, avant = null, change = 0;
      while (j.ecran === 'jeu' && n++ < 60 * 260) {
        if (j.cine && j.cine !== avant) cines[j.cine.type]++; avant = j.cine;
        if (mode === 'equipe') { // comme un vrai joueur : guidon si blocage ou réservoir bas, sinon tir
          const ds = versBlocage(), veut = (ds !== null && ds < 60) || j.peinture < 3 || (j.role === 'pilote' && j.peinture < 18) ? 'pilote' : 'tireur';
          if (veut !== j.role && !j.cine) { relache(); changerRole(); change++; }
        }
        if (j.role === 'tireur') { if (mode === 'tireur-sans-viser') touche('Space', true); else if (n % 8 === 0) viser(); } else if (mode !== 'rien') conduire();
        avancer(1 / 60);
      }
      relache(); return `${document.getElementById('fin-titre').textContent} | ${j.touches} touches, vie ${j.vie}, reste ${j.temps.toFixed(0)}s, peinture ${j.peinture}, chocs ${cines.choc}, ralentis ${cines.balle}, roles ${change}, reel ${(n / 60).toFixed(0)}s`;
    };
    for (let i = 0; i < 3; i++) for (const m of ['rien', 'pilote', 'tireur', 'tireur-sans-viser', 'equipe', 'equipe']) { (res[`${i + 1} ${m}`] ??= []).push(jouer(i, m)); await new Promise((r) => setTimeout(r)); }
    return res;
  });
  // Vrais doigts
  await page.evaluate(() => { jeu.charger(0); jeu.demarrer(); });
  const cdp = await page.context().newCDPSession(page), t = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  const c = async (s) => { const b = await page.locator(s).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const lire = () => page.evaluate(() => ({ role: jeu.j.role, x: +jeu.j.x.toFixed(2), visX: +jeu.j.visX.toFixed(2), tir: jeu.controles.etat.tir, frein: jeu.controles.etat.frein })), doigts = {};
  const frein = await c('#frein'), role = await c('#role');
  await t('touchStart', [[160, 300, 1]]); await t('touchMove', [[220, 300, 1]]); await page.waitForTimeout(350); doigts.tourne = await lire();
  await t('touchStart', [[220, 300, 1], [...frein, 2]]); await page.waitForTimeout(150); doigts.freine = await lire(); await t('touchEnd', []);
  await t('touchStart', [[...role, 1]]); await t('touchEnd', []); await page.waitForTimeout(150); doigts.role = await lire();
  const joy = await c('#joystick'), tir = await c('#tir');
  await t('touchStart', [[...joy, 1]]); await t('touchMove', [[joy[0] - 45, joy[1], 1]]); await t('touchStart', [[joy[0] - 45, joy[1], 1], [...tir, 2]]); await page.waitForTimeout(350);
  doigts.viseEtTire = await lire(); await page.screenshot({ path: '.playwright-mcp/doigts.png' }); await t('touchEnd', []);
  await page.waitForFunction(() => !jeu.j.cine);
  await page.setViewportSize({ width: 640, height: 360 }); await page.waitForTimeout(400); await page.screenshot({ path: '.playwright-mcp/petit.png' });
  await page.click('#pause'); await page.click('#retour'); await page.waitForTimeout(500); await page.screenshot({ path: '.playwright-mcp/petit-menu.png' });
  await page.click('#jouer'); await page.evaluate(() => { jeu.j.touches = 30; jeu.finir(true); }); await page.waitForTimeout(300); await page.screenshot({ path: '.playwright-mcp/petit-fin.png' });
  await page.setViewportSize({ width: 360, height: 640 }); await page.waitForTimeout(300); await page.screenshot({ path: '.playwright-mcp/portrait.png' });
  await page.setViewportSize({ width: 892, height: 412 }); await page.evaluate(() => localStorage.clear());
  return { robots, doigts, nb: err.length, err: [...new Set(err)].slice(0, 5) };
}
