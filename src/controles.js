// Tactile d'abord, clavier ensuite. Chaque doigt est suivi séparément.
const $ = (id) => document.getElementById(id);
const borne = (v) => Math.max(-1, Math.min(1, v));

// Pas de zoom : ni double appui, ni pincement (l'iPhone ignore souvent les réglages de la page)
function bloquerZoom() {
  const o = { passive: false }, bouton = (ev) => ev.target.closest?.('button');
  let dernier = 0;
  const stop = (ev) => { if (ev.cancelable) ev.preventDefault(); };
  document.addEventListener('touchstart', (ev) => { if (ev.touches.length > 1 || !bouton(ev)) stop(ev); }, o);
  document.addEventListener('touchmove', stop, o);
  document.addEventListener('touchend', (ev) => {
    const b = bouton(ev), rapide = ev.timeStamp - dernier < 400; dernier = ev.timeStamp;
    if (!b) stop(ev);
    else if (rapide && ev.cancelable) { ev.preventDefault(); b.click(); } // deuxième appui rapide : on garde le clic, pas le zoom
  }, o);
  for (const n of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(n, stop, o);
}

export function creerControles({ surRole, surPause }) {
  bloquerZoom();
  const e = { tourner: 0, frein: false, tir: false, viseeX: 0, viseeY: 0 };
  const touches = new Set(); let tact = 0, freinT = false, tirT = false, jx = 0, jy = 0;

  const suivre = (el, debut, bouge, fin) => {
    let id = null;
    el.addEventListener('pointerdown', (ev) => { if (id !== null) return; ev.preventDefault(); id = ev.pointerId; el.setPointerCapture(id); debut(ev); });
    el.addEventListener('pointermove', (ev) => { if (ev.pointerId === id) bouge?.(ev); });
    const f = (ev) => { if (ev.pointerId === id) { id = null; fin(); } };
    el.addEventListener('pointerup', f); el.addEventListener('pointercancel', f); el.addEventListener('lostpointercapture', f);
  };
  // Pilote : glisser n'importe où sur l'écran
  let x0 = 0; const guide = $('guide');
  suivre($('zone'), (ev) => { x0 = ev.clientX; guide.style.left = ev.clientX + 'px'; guide.style.top = ev.clientY + 'px'; guide.classList.add('actif'); },
    (ev) => { let d = ev.clientX - x0; if (Math.abs(d) > 70) { x0 = ev.clientX - Math.sign(d) * 70; d = Math.sign(d) * 70; } tact = borne(d / 55); guide.style.setProperty('--dx', d * 0.6 + 'px'); },
    () => { tact = 0; guide.classList.remove('actif'); guide.style.setProperty('--dx', '0px'); });
  suivre($('frein'), () => { freinT = true; }, null, () => { freinT = false; });
  suivre($('tir'), () => { tirT = true; }, null, () => { tirT = false; });
  const joy = $('joystick'), manche = $('manche');
  const bougeJoy = (ev) => {
    const r = joy.getBoundingClientRect(), R = r.width / 2; let x = (ev.clientX - r.left - R) / (R * 0.75), y = (ev.clientY - r.top - R) / (R * 0.75);
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } jx = x; jy = y; manche.style.transform = `translate(${x * R * 0.6}px,${y * R * 0.6}px)`;
  };
  suivre(joy, bougeJoy, bougeJoy, () => { jx = jy = 0; manche.style.transform = ''; });
  suivre($('role'), surRole, null, () => {});

  addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(ev.code) && ev.target.tagName !== 'BUTTON') ev.preventDefault();
    if (!ev.repeat && ev.code === 'KeyE') surRole();
    if (!ev.repeat && (ev.code === 'Escape' || ev.code === 'KeyP')) surPause();
    touches.add(ev.code);
  });
  addEventListener('keyup', (ev) => touches.delete(ev.code));
  addEventListener('blur', () => touches.clear());
  addEventListener('contextmenu', (ev) => ev.preventDefault());
  const k = (...c) => (c.some((q) => touches.has(q)) ? 1 : 0);
  return {
    etat: e,
    lire() {
      const kx = k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA'), ky = k('ArrowDown', 'KeyS') - k('ArrowUp', 'KeyW');
      e.tourner = borne(tact + kx); e.frein = freinT || !!k('ArrowDown', 'KeyS', 'Space'); e.tir = tirT || !!k('Space');
      e.viseeX = borne(jx + kx); e.viseeY = borne(jy + ky); return e;
    },
  };
}
