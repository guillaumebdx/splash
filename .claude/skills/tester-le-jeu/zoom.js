async (page) => { // double appui et pincement ne doivent jamais zoomer, et les boutons doivent toujours répondre
  const err = []; page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) err.push(m.text().slice(0, 300)); }); page.on('pageerror', (e) => err.push(String(e)));
  await page.setViewportSize({ width: 892, height: 412 }); const c = await page.context().newCDPSession(page);
  await c.send('Emulation.setDeviceMetricsOverride', { width: 892, height: 412, deviceScaleFactor: 2, mobile: true }); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page.goto('http://localhost:5173'); await page.waitForFunction(() => window.jeu?.j?.ecran === 'menu', null, { timeout: 20000 });
  await page.evaluate(() => { document.documentElement.requestFullscreen = () => Promise.reject(new Error('test')); window.fins = []; addEventListener('touchend', (e) => fins.push(e.defaultPrevented)); });
  const t = (type, p) => c.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y, id]) => ({ x, y, id })) });
  const tap = async ([x, y]) => { await t('touchStart', [[x, y, 1]]); await t('touchEnd', []); }, deux = async (p) => { await tap(p); await page.waitForTimeout(90); await tap(p); await page.waitForTimeout(500); };
  const centre = async (s) => { const b = await page.locator(s).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const etat = () => page.evaluate(() => `${jeu.j.ecran} ${jeu.j.role} zoom ${visualViewport.scale} bloqués ${fins.splice(0)}`), r = {};
  await deux([200, 100]); r.doubleTitre = await etat();
  await deux(await centre('#son')); r.doubleSon = [await page.locator('#son').textContent(), await etat()]; // deux clics : revient à « activé »
  await tap(await centre('#jouer')); await page.waitForTimeout(900); r.jouer = await etat();
  await deux([300, 250]); r.doubleRoute = await etat();
  await tap(await centre('#role')); await page.waitForTimeout(500); r.role = await etat();
  const tir = await centre('#tir'); for (let i = 0; i < 6; i++) { await tap(tir); await page.waitForTimeout(80); } r.tirRapide = await etat();
  await page.waitForFunction(() => !jeu.j.cine);
  await t('touchStart', [[300, 200, 1], [500, 200, 2]]); await t('touchMove', [[200, 200, 1], [650, 200, 2]]); await t('touchEnd', []); await page.waitForTimeout(300); r.pincement = await etat();
  await page.waitForTimeout(500); await tap(await centre('#pause')); await page.waitForTimeout(500); r.pause = await etat(); await tap(await centre('#suite')); await page.waitForTimeout(300); r.reprise = await etat();
  await page.screenshot({ path: '.playwright-mcp/zoom.png' });
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: false }); await c.send('Emulation.clearDeviceMetricsOverride');
  return { r, err };
}
