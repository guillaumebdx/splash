async (page) => {
  const err = []; page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) err.push(m.text().slice(0, 300)); }); page.on('pageerror', (e) => err.push(String(e)));
  await page.setViewportSize({ width: 412, height: 892 });
  await page.goto('http://localhost:5173');
  await page.waitForFunction(() => window.jeu?.j?.ecran === 'menu', null, { timeout: 20000 });
  const robots = await page.evaluate(async () => {
    const { j, avancer, charger, demarrer, changerRole, passants, voitures, camera } = jeu, res = {};
    const etat = {}; const touche = (c, on) => { if (!!etat[c] === on) return; etat[c] = on; dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })); };
    const relache = () => Object.keys(etat).forEach((c) => touche(c, false));
    const jouer = (niv, mode) => {
      relache(); charger(niv); demarrer(); if (mode.startsWith('tireur')) changerRole('tireur');
      let n = 0;
      while (j.ecran === 'jeu' && n++ < 60 * 200) {
        if (mode.startsWith('tireur')) {
          touche('Space', true);
          if (mode === 'tireur-vise' && n % 8 === 0) {
            const q = passants.liste.filter((o) => o.actif && !o.touche && o.g.position.z < -6 && o.g.position.z > -48).sort((a, b) => b.g.position.z - a.g.position.z)[0];
            const p = q && passants.centre(q).clone().project(camera); const dx = p ? p.x - j.visX : 0, dy = p ? p.y - j.visY : 0;
            touche('ArrowRight', dx > 0.06); touche('ArrowLeft', dx < -0.06); touche('ArrowUp', dy > 0.06); touche('ArrowDown', dy < -0.06);
          }
        } else if (mode === 'pilote-evite') {
          const danger = (x) => voitures.liste.some((o) => o.actif && Math.abs(o.x - x) < 1.8 && o.s > j.dist - 3 && o.s - j.dist < (o.v < 0 ? 70 : 32));
          const but = !danger(1.5) ? 1.5 : !danger(4.5) ? 4.5 : -1.5; touche('ArrowRight', but - j.x > 0.4); touche('ArrowLeft', but - j.x < -0.4);
        }
        avancer(1 / 60);
      }
      relache(); return `${j.touches} touches, vie ${j.vie}, ${(n / 60).toFixed(0)}s, ${document.getElementById('fin-titre').textContent}`;
    };
    for (let i = 0; i < 3; i++) for (const m of ['pilote-rien', 'pilote-evite', 'tireur-sans-viser', 'tireur-vise']) { res[`${i + 1} ${m}`] = [jouer(i, m), jouer(i, m)]; await new Promise((r) => setTimeout(r)); }
    return res;
  });
  // Vrais doigts : joystick + tir en même temps, puis conduite
  await page.evaluate(() => { jeu.charger(0); jeu.demarrer(); });
  const cdp = await page.context().newCDPSession(page);
  const t = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  const lire = () => page.evaluate(() => ({ role: jeu.j.role, x: +jeu.j.x.toFixed(2), visX: +jeu.j.visX.toFixed(2), tir: jeu.controles.etat.tir, frein: jeu.controles.etat.frein }));
  const doigts = {}; doigts.debut = await lire();
  await t('touchStart', [[120, 500, 1]]); await t('touchMove', [[180, 500, 1]]); await page.waitForTimeout(400); doigts.tourneDroite = await lire();
  await t('touchStart', [[180, 500, 1], [338, 806, 2]]); await page.waitForTimeout(150); doigts.freinEnPlus = await lire(); await t('touchEnd', []);
  await page.touchscreen?.tap(74, 807).catch(() => {}); await page.waitForTimeout(200); doigts.role1 = await lire();
  if (doigts.role1.role === 'pilote') { await t('touchStart', [[74, 807, 1]]); await t('touchEnd', []); await page.waitForTimeout(150); doigts.role2 = await lire(); }
  await t('touchStart', [[326, 796, 1]]); await t('touchMove', [[375, 796, 1]]); await t('touchStart', [[375, 796, 1], [74, 806, 2]]); await page.waitForTimeout(350);
  doigts.viseEtTire = await lire(); await page.screenshot({ path: '.playwright-mcp/doigts.png' }); await t('touchEnd', []);
  await page.evaluate(() => { const o = jeu.voitures.liste[0]; Object.assign(o, { actif: true, x: jeu.j.x, s: jeu.j.dist + 3, v: 10 }); o.g.visible = true; }); await page.waitForTimeout(250);
  await page.screenshot({ path: '.playwright-mcp/choc.png' }); doigts.vieApresChoc = await page.evaluate(() => jeu.j.vie);
  await page.setViewportSize({ width: 360, height: 640 }); await page.waitForTimeout(400); await page.screenshot({ path: '.playwright-mcp/petit.png' });
  await page.click('#pause'); await page.waitForTimeout(300); await page.screenshot({ path: '.playwright-mcp/pause.png' }); await page.click('#suite');
  await page.evaluate(() => jeu.finir(true)); await page.waitForTimeout(300); await page.screenshot({ path: '.playwright-mcp/fin.png' });
  await page.evaluate(() => localStorage.clear());
  return { robots, doigts, nb: err.length, err: [...new Set(err)].slice(0, 5) };
}
