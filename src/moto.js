// La moto et ses deux ados. Formes lisses (loft), vernis, tissu et cuir dessinés en code.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Pate, toile, textureHalo, hasard } from './monde/geo.js';

const ROSE = 0xff2f7d, VIOLET = 0x3a1f78, NOIR = 0x1c1a22;

function textures() {
  const r = hasard(77);
  const taches = (g, l, h, n, cs, max) => {
    for (let i = 0; i < n; i++) {
      const x = r() * l, y = r() * h, R = 4 + r() * r() * max; g.fillStyle = cs[i % cs.length];
      g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
      for (let k = 0; k < 7; k++) { const a = r() * 7, d = R * (1 + r() * 0.9); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, R * (0.1 + r() * 0.25), 0, 7); g.fill(); }
    }
  };
  // u = tour de la carrosserie (0 = côté droit, .25 = dessus, .5 = côté gauche), v = longueur
  const livree = toile(1024, 1024, (g, l, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#ff2f7d'); d.addColorStop(0.6, '#ff3f70'); d.addColorStop(1, '#ff7a3d');
    g.fillStyle = d; g.fillRect(0, 0, l, h);
    g.fillStyle = '#3a1f78'; g.fillRect(l * 0.62, 0, l * 0.26, h);
    for (const [u, s] of [[0, 1], [0.5, -1], [1, 1]]) for (let y = -h; y < h * 2; y += 340) {
      const x = u * l; const bande = (o, w, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 90, y + o); g.lineTo(x + 90, y + o + s * 150); g.lineTo(x + 90, y + o + s * 150 + w); g.lineTo(x - 90, y + o + w); g.fill(); };
      bande(0, 60, '#ffd84d'); bande(80, 22, '#25e6ff'); bande(116, 10, '#ffffff');
    }
    g.fillStyle = '#fff7ee'; g.fillRect(l * 0.25 - 34, 0, 26, h); g.fillRect(l * 0.25 + 8, 0, 26, h);
    taches(g, l, h, 12, ['#25e6ff', '#ffd84d', '#ffffff'], 24);
  });
  const casque = (fond, c1, c2) => toile(1024, 512, (g, l, h) => {
    g.fillStyle = fond; g.fillRect(0, 0, l, h);
    g.fillStyle = c1; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 128, h); g.lineTo(i * 128 + 64, h * 0.42); g.lineTo(i * 128 + 128, h); g.fill(); }
    g.strokeStyle = c2; g.lineWidth = 14; g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(i * 64, i % 2 ? h * 0.36 : h * 0.6); g.stroke();
    taches(g, l, h * 0.5, 14, [c1, c2], 18);
  });
  const tissage = toile(256, 256, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) for (let x = 0; x < 256; x += 4) { const v = 105 + ((x + y) % 8 ? 50 : 0) + r() * 30; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 3, 3); }
  }, false);
  const tissu = toile(512, 512, (g, l, h) => { // plis et usure
    g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, l, h);
    for (let i = 0; i < 60; i++) { const y = r() * h, k = r() < 0.5 ? '0,0,0' : '255,255,255'; g.strokeStyle = `rgba(${k},${0.02 + r() * 0.05})`; g.lineWidth = 4 + r() * 16; g.beginPath(); g.moveTo(-20, y); g.bezierCurveTo(l * 0.3, y + r() * 60 - 30, l * 0.7, y + r() * 60 - 30, l + 20, y); g.stroke(); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},.07)`; g.fillRect(r() * l, r() * h, 2, 2); }
    g.setLineDash([10, 7]); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; for (const x of [l * 0.02, l * 0.5]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } // coutures
  });
  const carbone = toile(128, 128, (g) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = (x + y) % 4 < 2 ? 34 : 62; g.fillStyle = `rgb(${v},${v},${v + 6})`; g.fillRect(x * 8, y * 8, 8, 8); } });
  for (const t of [livree, tissage, tissu, carbone]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  tissage.repeat.set(7, 7); carbone.repeat.set(5, 5);
  return { livree, tissage, tissu, carbone, casqueA: casque('#fdf8f2', '#18d0c4', '#3a1f78'), casqueB: casque('#ffc42e', '#ff2f7d', '#ffffff') };
}

function roue(largeur, R) {
  const noir = new Pate(true), chrome = new Pate();
  const pts = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return new THREE.Vector2(R - 0.075 + Math.sin(a) * 0.085, -Math.cos(a) * largeur * 0.5); });
  noir.add(new THREE.LatheGeometry(pts, 56).rotateZ(Math.PI / 2), 0x17151b);
  for (let i = 0; i < 34; i++) for (const s of [-1, 1]) noir.add(new RoundedBoxGeometry(largeur * 0.34, 0.01, 0.014, 1, 0.004).rotateY(s * 0.65).rotateZ(-s * 0.22).translate(s * largeur * 0.21, R + 0.002, 0).rotateX((i / 34) * Math.PI * 2), 0x38343e);
  for (const s of [-1, 1]) {
    chrome.add(new THREE.TorusGeometry(R - 0.085, 0.014, 10, 56).rotateY(Math.PI / 2).translate(s * largeur * 0.42, 0, 0), 0xff4fa0);
    chrome.add(new THREE.RingGeometry(0.1, 0.16, 48, 1).rotateY(s * Math.PI / 2).translate(s * (largeur / 2 + 0.012), 0, 0), 0xd8d4e2);
    for (let i = 0; i < 14; i++) chrome.add(new THREE.CircleGeometry(0.008, 8).translate(0.13 + (i % 2) * 0.014, 0, 0).rotateZ((i / 14) * 6.283).rotateY(s * Math.PI / 2).translate(s * (largeur / 2 + 0.014), 0, 0), 0x18161c);
  }
  chrome.add(new THREE.CylinderGeometry(R - 0.085, R - 0.085, largeur * 0.8, 48, 1, true).rotateZ(Math.PI / 2), 0x3c3846);
  for (let i = 0; i < 5; i++) for (const e of [-0.16, 0.16]) chrome.loft([[0, 0.05, 0, 0.026, 0.024], [0, R * 0.45, 0, 0.018, 0.014], [0, R - 0.09, 0, 0.022, 0.018]], 0x6c6878, { n: 8, m: 3 }).rotateX((i / 5) * Math.PI * 2 + e);
  chrome.add(new THREE.CylinderGeometry(0.055, 0.055, largeur + 0.05, 24).rotateZ(Math.PI / 2), 0xc8c4d4);
  return { noir, chrome };
}

export function creerMoto(scene) {
  const T = textures(), std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const vernis = (o) => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.16, envMapIntensity: 1.3, ...o });
  const M = {
    livree: vernis({ map: T.livree }), peint: vernis(),
    tissu: std({ map: T.tissu, bumpMap: T.tissage, bumpScale: 0.6, roughness: 0.88 }),
    cuir: std({ bumpMap: T.tissage, bumpScale: 0.3, roughness: 0.5 }),
    mat: std({ roughness: 0.55 }), carbone: vernis({ map: T.carbone }),
    chrome: std({ roughness: 0.24, metalness: 1, envMapIntensity: 1.6 }), lum: new THREE.MeshBasicMaterial({ vertexColors: true }),
  };
  const UV = new Set(['livree', 'tissu', 'cuir', 'carbone']);
  const jeuDePates = () => Object.fromEntries(Object.keys(M).map((k) => [k, new Pate(UV.has(k))]));
  const poser = (p, groupe) => { for (const k in p) if (p[k].parts.length) groupe.add(p[k].mesh(M[k], k !== 'lum')); };
  const bloc = (l, h, p, r = 0.015) => new RoundedBoxGeometry(l, h, p, 4, r);

  const racine = new THREE.Group(), penche = new THREE.Group(), pilote = new THREE.Group(), tireur = new THREE.Group();
  racine.add(penche); penche.add(pilote, tireur);
  const p = jeuDePates();

  // Carénage avant, réservoir, sabot, coque arrière
  p.livree.loft([[0, 0.86, -0.96, 0.05, 0.05], [0, 0.88, -0.86, 0.17, 0.12], [0, 0.86, -0.66, 0.23, 0.2], [0, 0.78, -0.42, 0.24, 0.25], [0, 0.72, -0.2, 0.19, 0.2]], 0xffffff, { n: 36, m: 10, carre: 2.5 });
  p.livree.loft([[0, 1.0, -0.52, 0.1, 0.07], [0, 1.02, -0.38, 0.18, 0.12], [0, 1.0, -0.2, 0.19, 0.125], [0, 0.94, -0.02, 0.11, 0.08]], 0xffffff, { n: 32, m: 10, carre: 2.3 });
  p.peint.loft([[0, 0.46, -0.5, 0.1, 0.1], [0, 0.38, -0.3, 0.17, 0.11], [0, 0.36, 0, 0.17, 0.1], [0, 0.42, 0.22, 0.1, 0.07]], VIOLET, { n: 28, carre: 2.6 });
  p.livree.loft([[0, 0.86, 0.12, 0.12, 0.06], [0, 0.9, 0.36, 0.155, 0.085], [0, 0.97, 0.62, 0.135, 0.075], [0, 1.03, 0.84, 0.085, 0.04], [0, 1.05, 0.93, 0.05, 0.016]], 0xffffff, { n: 32, m: 9, carre: 2.5 });
  p.cuir.loft([[0, 0.93, -0.08, 0.08, 0.03], [0, 0.915, 0.08, 0.15, 0.045], [0, 0.95, 0.24, 0.15, 0.05], [0, 1.02, 0.38, 0.13, 0.045], [0, 1.045, 0.6, 0.12, 0.04], [0, 1.06, 0.74, 0.07, 0.02]], NOIR, { n: 28, m: 8, carre: 2.8, uv: 3 });
  p.lum.loft([[0, 0.958, 0.26, 0.153, 0.004], [0, 0.99, 0.31, 0.146, 0.004]], ROSE, { n: 20, m: 2 }); // surpiqûre
  for (const s of [-1, 1]) {
    p.carbone.loft([[s * 0.19, 0.88, -0.78, 0.012, 0.03], [s * 0.255, 0.8, -0.6, 0.014, 0.075], [s * 0.26, 0.68, -0.38, 0.014, 0.06], [s * 0.22, 0.6, -0.18, 0.01, 0.02]], 0xffffff, { n: 14, uv: 2 });
    p.lum.loft([[s * 0.245, 0.72, -0.66, 0.006, 0.008], [s * 0.268, 0.62, -0.42, 0.006, 0.01], [s * 0.2, 0.52, -0.1, 0.006, 0.006]], 0x2ae8ff, { n: 8 });
  }
  // Moteur, bras oscillant, fourche, chaîne
  p.chrome.add(new THREE.CylinderGeometry(0.13, 0.13, 0.4, 32).rotateZ(Math.PI / 2).translate(0, 0.5, -0.04), 0x5a5664);
  for (const s of [-1, 1]) { p.carbone.add(new THREE.SphereGeometry(0.115, 24, 12).scale(0.35, 1, 1).translate(s * 0.2, 0.5, -0.04), 0xffffff); p.chrome.add(new THREE.TorusGeometry(0.1, 0.008, 8, 32).rotateY(Math.PI / 2).translate(s * 0.232, 0.5, -0.04), 0xffc24d); }
  for (let i = 0; i < 7; i++) p.chrome.add(bloc(0.3, 0.012, 0.24, 0.005).translate(0, 0.62 + i * 0.027, -0.1), 0x8a8594);
  p.mat.add(new THREE.TorusGeometry(0.13, 0.011, 6, 36).scale(1, 0.5, 2.6).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(-0.125, 0.4, 0.34), 0x8a7a50);
  for (const s of [-1, 1]) {
    p.chrome.loft([[s * 0.12, 0.47, 0.06, 0.035, 0.05], [s * 0.145, 0.44, 0.38, 0.026, 0.045], [s * 0.14, 0.36, 0.7, 0.03, 0.036]], 0x9a96a6, { n: 16 });
    p.chrome.membre([s * 0.11, 1.0, -0.55], [s * 0.115, 0.62, -0.7], 0.034, 0.034, 0xffb93d, 20); p.chrome.membre([s * 0.115, 0.64, -0.69], [s * 0.115, 0.36, -0.82], 0.024, 0.024, 0xe4e0ec, 16);
    p.mat.membre([s * 0.08, 1.03, -0.52], [s * 0.3, 1.05, -0.48], 0.016, 0.016, NOIR, 12); p.cuir.membre([s * 0.28, 1.05, -0.48], [s * 0.42, 1.04, -0.43], 0.025, 0.025, 0x2c2a34, 16);
    p.chrome.membre([s * 0.27, 1.06, -0.52], [s * 0.42, 1.06, -0.53], 0.008, 0.006, 0xd8d4e2, 8);
    p.mat.loft([[s * 0.2, 1.02, -0.66, 0.01], [s * 0.34, 1.13, -0.62, 0.009], [s * 0.42, 1.18, -0.58, 0.01]], NOIR, { n: 8 });
    p.peint.loft([[s * 0.36, 1.19, -0.58, 0.02, 0.026], [s * 0.44, 1.2, -0.575, 0.04, 0.045], [s * 0.53, 1.185, -0.56, 0.018, 0.026]], ROSE, { n: 18 });
    p.chrome.add(new THREE.CircleGeometry(0.044, 28).scale(1.5, 0.85, 1).translate(s * 0.445, 1.198, -0.532), 0xffffff);
    p.chrome.membre([s * 0.14, 0.43, 0.14], [s * 0.3, 0.42, 0.14], 0.016, 0.016, 0x9a96a6, 12); p.chrome.membre([s * 0.14, 0.53, 0.42], [s * 0.3, 0.5, 0.42], 0.016, 0.016, 0x9a96a6, 12);
    p.mat.loft([[s * 0.1, 0.93, 0.8, 0.009], [s * 0.18, 0.93, 0.84, 0.008], [s * 0.23, 0.92, 0.85, 0.01]], NOIR, { n: 8 });
    p.lum.add(new THREE.SphereGeometry(0.024, 16, 10).scale(1.7, 0.7, 0.7).translate(s * 0.255, 0.92, 0.86), 0xff9a2a, 2);
    p.chrome.loft([[s * 0.1, 0.52, -0.16, 0.026], [s * 0.15, 0.37, 0, 0.028], [s * 0.18, 0.44, 0.26, 0.03], [s * 0.2, 0.54, 0.42, 0.036]], 0xb09080, { n: 16 });
    p.carbone.loft([[s * 0.2, 0.55, 0.42, 0.045], [s * 0.215, 0.61, 0.58, 0.062, 0.07], [s * 0.23, 0.69, 0.78, 0.062, 0.07]], 0xffffff, { n: 24, uv: 2, bout: 0.1 });
    p.chrome.loft([[s * 0.23, 0.69, 0.78, 0.063, 0.071], [s * 0.234, 0.705, 0.83, 0.052, 0.058]], 0xe8e4ee, { n: 24, bout: 0.05 });
    p.mat.add(new THREE.CircleGeometry(0.043, 24).rotateX(-0.36).translate(s * 0.235, 0.71, 0.838), 0x060505); p.lum.add(new THREE.TorusGeometry(0.044, 0.005, 8, 28).rotateX(-0.36).translate(s * 0.235, 0.709, 0.835), 0xff7a2a, 1.4);
  }
  for (let i = 0; i < 9; i++) p.chrome.add(new THREE.TorusGeometry(0.042, 0.009, 8, 20).rotateX(Math.PI / 2 - 0.5).translate(0, 0.6 + i * 0.024, 0.16 + i * 0.014), 0xffc24d); // amortisseur
  // Feu arrière, bavette et plaque arrondie
  for (const s of [-1, 1]) p.lum.loft([[s * 0.01, 0.985, 0.915, 0.006, 0.012], [s * 0.06, 1.0, 0.905, 0.008, 0.017], [s * 0.11, 1.03, 0.86, 0.004, 0.006]], 0xff1a2e, { n: 10 }).attributes.color.array.forEach((v, i, a) => { a[i] = v * 5; });
  p.carbone.loft([[0, 0.94, 0.74, 0.08, 0.025], [0, 0.84, 0.88, 0.07, 0.014], [0, 0.72, 0.94, 0.05, 0.01]], 0xffffff, { n: 14 });
  p.mat.add(bloc(0.24, 0.145, 0.012, 0.006).rotateX(-0.12).translate(0, 0.72, 0.955), 0xf8f4ee);
  // Garde-boue, phares, bulle
  p.livree.loft([[0, 0.5, -0.5, 0.05, 0.012], [0, 0.7, -0.64, 0.085, 0.022], [0, 0.755, -0.84, 0.085, 0.024], [0, 0.66, -1.06, 0.05, 0.012]], 0xffffff, { n: 20 });
  for (const s of [-1, 1]) p.lum.add(new THREE.SphereGeometry(0.05, 20, 12).scale(1.7, 0.55, 0.6).rotateZ(s * 0.25).translate(s * 0.085, 0.885, -0.93), 0xfff2d0, 5);
  p.chrome.loft([[0, 0.98, -0.86, 0.08, 0.012], [0, 1.1, -0.74, 0.14, 0.014], [0, 1.21, -0.6, 0.12, 0.01]], 0x6a48a8, { n: 24 });
  p.lum.add(bloc(0.13, 0.06, 0.01).rotateX(-0.8).translate(0, 1.08, -0.6), 0x25e6ff, 1.2);
  poser(p, penche);
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), new THREE.MeshStandardMaterial({ roughness: 0.5, map: toile(256, 128, (g) => { g.fillStyle = '#f8f4ee'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ff2f7d'; g.fillRect(0, 0, 256, 26); g.fillStyle = '#2a1240'; g.font = '900 74px "Arial Narrow",Arial'; g.textAlign = 'center'; g.fillText('SPLASH', 128, 102, 236); }) }));
  plaque.position.set(0, 0.72, 0.963); plaque.rotation.x = -0.12; penche.add(plaque);

  // ---- Les ados
  const main = (q, x, y, z, c, s) => { // gant avec doigts
    q.cuir.loft([[x, y + 0.012, z + 0.06, 0.036, 0.03], [x, y + 0.014, z + 0.01, 0.045, 0.03], [x, y + 0.01, z - 0.03, 0.042, 0.024]], c, { n: 16 });
    for (let i = 0; i < 4; i++) { const u = x + (i - 1.5) * 0.022; q.cuir.loft([[u, y + 0.012, z - 0.03, 0.0125], [u, y + 0.004, z - 0.062, 0.012], [u, y - 0.028, z - 0.058, 0.011], [u, y - 0.036, z - 0.032, 0.01]], c, { n: 8, m: 4 }); }
    q.cuir.loft([[x - s * 0.04, y + 0.005, z + 0.015, 0.014], [x - s * 0.05, y - 0.02, z - 0.02, 0.012]], c, { n: 8 });
  };
  const basket = (q, x, y, z, c, c2) => {
    q.tissu.loft([[x, y + 0.075, z + 0.1, 0.045, 0.05], [x, y + 0.06, z + 0.05, 0.05, 0.065], [x, y + 0.04, z - 0.05, 0.05, 0.048], [x, y + 0.025, z - 0.14, 0.046, 0.032]], c, { n: 18 });
    q.mat.loft([[x, y - 0.005, z + 0.13, 0.044, 0.018], [x, y - 0.007, z, 0.05, 0.018], [x, y - 0.002, z - 0.165, 0.042, 0.017]], 0xfdfaf4, { n: 16, carre: 3 });
    q.mat.loft([[x, y + 0.004, z + 0.133, 0.045, 0.004], [x, y + 0.004, z, 0.052, 0.004], [x, y + 0.006, z - 0.168, 0.043, 0.004]], c2, { n: 14, m: 4 });
    for (let i = 0; i < 4; i++) q.mat.add(new THREE.CapsuleGeometry(0.005, 0.045, 3, 6).rotateZ(Math.PI / 2 + (i % 2 ? 0.3 : -0.3)).translate(x, y + 0.098 - i * 0.011, z - 0.015 - i * 0.026), 0xffffff);
  };
  const tete = (x, y, z, map, c) => {
    const g = new THREE.Group(), v = new Pate(), a = new Pate(), geo = new THREE.SphereGeometry(0.168, 48, 32), q = geo.attributes.position;
    for (let i = 0; i < q.count; i++) { // coque d'œuf avec mentonnière
      const Y = q.getY(i), Z = q.getZ(i); q.setXYZ(i, q.getX(i) * (Y < 0 ? 0.95 - Math.max(0, -Y - 0.1) * 1.5 : 0.96), Y * (Y < 0 ? 0.98 : 1.04), Z * 1.08 - (Z < 0 && Y < 0 ? Math.min(0.03, -Y * 0.35) : 0));
    }
    geo.computeVertexNormals();
    const coque = new THREE.Mesh(geo, vernis({ map })); coque.material.vertexColors = false; coque.castShadow = true; coque.frustumCulled = false;
    v.add(new THREE.SphereGeometry(0.172, 40, 18, Math.PI * 1.13, Math.PI * 0.74, 1.13, 0.72).scale(0.98, 1.02, 1.1), 0x40206a);
    a.loft([[0, 0.15, -0.04, 0.03, 0.012], [0, 0.178, 0.05, 0.045, 0.012], [0, 0.15, 0.15, 0.06, 0.01], [0, 0.125, 0.21, 0.035, 0.005]], c, { n: 16 });
    a.add(new THREE.TorusGeometry(0.128, 0.015, 10, 40).rotateX(Math.PI / 2).scale(1, 1, 1.1).translate(0, -0.118, 0), 0x18161c);
    for (const s of [-1, 1]) { a.add(new THREE.CylinderGeometry(0.03, 0.034, 0.014, 24).rotateZ(Math.PI / 2).translate(s * 0.163, 0.0, -0.045), c); a.loft([[s * 0.05, 0.13, -0.11, 0.012, 0.006], [s * 0.06, 0.152, -0.06, 0.014, 0.006]], 0x18161c, { n: 10 }); }
    g.add(coque, v.mesh(M.chrome), a.mesh(M.peint)); g.position.set(x, y, z); return g;
  };
  // Pilote : veste bleue, jean
  const VESTE = 0x35388a, VESTE2 = 0x18d0c4, JEAN = 0x4a62a0, a = jeuDePates();
  a.tissu.loft([[0, 0.96, 0.05, 0.17, 0.13], [0, 1.08, -0.01, 0.17, 0.125], [0, 1.22, -0.09, 0.19, 0.135], [0, 1.37, -0.18, 0.215, 0.13], [0, 1.47, -0.25, 0.15, 0.09], [0, 1.52, -0.29, 0.075, 0.07]], VESTE, { n: 32, m: 9, plis: 0.009, carre: 2.2 });
  a.tissu.loft([[0, 0.93, 0.05, 0.178, 0.14], [0, 0.99, 0.035, 0.18, 0.14]], VESTE2, { n: 28, m: 3 });
  a.tissu.loft([[0, 1.5, -0.27, 0.095, 0.09], [0, 1.545, -0.3, 0.09, 0.085]], VESTE2, { n: 24, m: 3 });
  for (const s of [-1, 1]) {
    a.tissu.loft([[s * 0.15, 1.42, -0.21, 0.085], [s * 0.27, 1.36, -0.24, 0.08], [s * 0.385, 1.21, -0.24, 0.068], [s * 0.4, 1.12, -0.34, 0.058], [s * 0.37, 1.075, -0.4, 0.05]], VESTE, { n: 20, m: 9, plis: 0.045 });
    a.tissu.loft([[s * 0.38, 1.085, -0.385, 0.056], [s * 0.37, 1.072, -0.41, 0.055]], VESTE2, { n: 16, m: 2 });
    main(a, s * 0.355, 1.06, -0.45, NOIR, s);
    a.tissu.loft([[s * 0.09, 0.96, 0.05, 0.115], [s * 0.18, 0.9, -0.14, 0.1], [s * 0.255, 0.8, -0.33, 0.082], [s * 0.26, 0.69, -0.24, 0.07], [s * 0.245, 0.55, -0.02, 0.056], [s * 0.24, 0.48, 0.08, 0.056]], JEAN, { n: 20, m: 9, plis: 0.03 });
    basket(a, s * 0.24, 0.4, 0.04, 0xf8f4ee, VESTE2);
  }
  poser(a, pilote);
  const tetePilote = tete(0, 1.67, -0.36, T.casqueA, 0x18d0c4); pilote.add(tetePilote);

  // Tireur : sweat à capuche
  const SWEAT = 0xff8a3d, SW2 = 0xfff0dc, PANT = 0x4a4260, b = jeuDePates();
  b.tissu.loft([[0, 1.1, 0.45, 0.175, 0.135], [0, 1.24, 0.42, 0.18, 0.13], [0, 1.4, 0.37, 0.205, 0.138], [0, 1.54, 0.33, 0.215, 0.125], [0, 1.64, 0.3, 0.14, 0.09], [0, 1.69, 0.29, 0.075, 0.07]], SWEAT, { n: 34, m: 9, plis: 0.009, carre: 2.2 });
  b.tissu.loft([[0, 1.08, 0.45, 0.183, 0.145], [0, 1.14, 0.44, 0.186, 0.142]], SW2, { n: 28, m: 3 });
  b.tissu.loft([[-0.15, 1.65, 0.33, 0.035, 0.04], [-0.1, 1.61, 0.45, 0.05, 0.055], [0, 1.575, 0.5, 0.06, 0.075], [0.1, 1.61, 0.45, 0.05, 0.055], [0.15, 1.65, 0.33, 0.035, 0.04]], 0xe87428, { n: 20, m: 8, plis: 0.05 }); // capuche
  for (const s of [-1, 1]) {
    b.tissu.loft([[s * 0.09, 1.1, 0.44, 0.115], [s * 0.21, 1.05, 0.26, 0.1], [s * 0.315, 0.93, 0.07, 0.083], [s * 0.315, 0.81, 0.13, 0.07], [s * 0.275, 0.66, 0.31, 0.056], [s * 0.265, 0.58, 0.39, 0.056]], PANT, { n: 20, m: 9, plis: 0.032 });
    basket(b, s * 0.265, 0.49, 0.35, 0xff2f7d, 0x25e6ff);
  }
  b.tissu.loft([[-0.15, 1.59, 0.32, 0.085], [-0.29, 1.52, 0.3, 0.08], [-0.41, 1.37, 0.22, 0.067], [-0.34, 1.26, 0.07, 0.057], [-0.24, 1.21, -0.02, 0.05]], SWEAT, { n: 20, m: 9, plis: 0.045 });
  b.tissu.loft([[-0.265, 1.222, 0.0, 0.056], [-0.23, 1.207, -0.03, 0.055]], SW2, { n: 16, m: 2 });
  main(b, -0.19, 1.19, -0.07, 0xe8b48c, -1);
  poser(b, tireur);
  const teteTireur = tete(0, 1.88, 0.27, T.casqueB, ROSE); tireur.add(teteTireur);
  const logo = new THREE.Mesh(new THREE.CircleGeometry(0.105, 40), new THREE.MeshStandardMaterial({
    roughness: 0.7, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, bumpMap: T.tissage, bumpScale: 0.4,
    map: toile(512, 512, (g) => {
      g.scale(2, 2); g.fillStyle = '#2b2636'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = '#ffe05a'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
      const d = g.createLinearGradient(0, 60, 0, 170); d.addColorStop(0, '#ffe05a'); d.addColorStop(1, '#ff2f7d'); g.fillStyle = d; g.beginPath(); g.arc(128, 140, 62, Math.PI, 0); g.fill();
      g.fillStyle = '#25e6ff'; for (let i = 0; i < 4; i++) g.fillRect(58 + i * 8, 150 + i * 15, 140 - i * 16, 7);
    }),
  }));
  { const q = logo.geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, -(q.getX(i) ** 2) * 1.7 - q.getY(i) ** 2 * 0.6); logo.geometry.computeVertexNormals(); }
  logo.position.set(0, 1.4, 0.518); logo.rotation.x = -0.24; tireur.add(logo);

  // Bras droit et pistolet à peinture
  const bras = new THREE.Group(), c = jeuDePates();
  c.tissu.loft([[-0.06, 0.01, 0.02, 0.085], [0.02, -0.03, -0.1, 0.078], [0.06, -0.07, -0.25, 0.064], [0.03, -0.03, -0.38, 0.054], [0, 0, -0.45, 0.048]], SWEAT, { n: 20, m: 9, plis: 0.045 });
  c.tissu.loft([[0.01, -0.01, -0.43, 0.055], [0, 0.002, -0.47, 0.054]], SW2, { n: 16, m: 2 });
  main(c, 0, 0.0, -0.53, 0xe8b48c, 1);
  c.peint.loft([[0, 0.085, -0.44, 0.02, 0.026], [0, 0.09, -0.52, 0.036, 0.045], [0, 0.092, -0.68, 0.036, 0.045], [0, 0.1, -0.8, 0.026, 0.028]], 0x18d0c4, { n: 22, carre: 3 });
  c.cuir.loft([[0, 0.05, -0.52, 0.024, 0.032], [0, -0.05, -0.5, 0.024, 0.034]], NOIR, { n: 14, carre: 2.6 });
  c.mat.add(new THREE.TorusGeometry(0.032, 0.006, 8, 24).rotateY(Math.PI / 2).translate(0, 0.03, -0.6), NOIR);
  c.chrome.membre([0, 0.1, -0.78], [0, 0.1, -1.02], 0.019, 0.019, 0xe8e4f0, 20); for (let i = 0; i < 4; i++) c.chrome.add(new THREE.TorusGeometry(0.021, 0.004, 8, 20).translate(0, 0.1, -0.84 - i * 0.035), 0x8a8694);
  c.peint.loft([[0, 0.1, -0.99, 0.026], [0, 0.1, -1.05, 0.034]], ROSE, { n: 20, bout: 0.1 });
  c.mat.membre([0, 0.12, -0.61], [0, 0.155, -0.61], 0.022, 0.026, NOIR, 16); c.peint.boule(0, 0.205, -0.61, 0.068, ROSE, 1, 0.9, 1.2, 28); c.chrome.add(new THREE.TorusGeometry(0.066, 0.005, 8, 36).rotateX(Math.PI / 2).scale(1, 1, 1.2).translate(0, 0.205, -0.61), 0xffffff);
  c.lum.add(bloc(0.004, 0.016, 0.16, 0.002).translate(0.037, 0.095, -0.62), 0xffd84d, 1.8);
  poser(c, bras); bras.position.set(0.22, 1.59, 0.31); bras.rotation.order = 'YXZ'; tireur.add(bras);
  const canon = new THREE.Object3D(); canon.position.set(0, 0.1, -1.08); bras.add(canon);

  // Queue de cheval au vent
  const meches = []; let parent = teteTireur;
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group(), q = new Pate(true);
    for (const [dx, dy] of [[-0.016, 0], [0.016, 0.004], [0, -0.014]]) q.loft([[dx, dy, -0.01, 0.026 - i * 0.003], [dx * 1.5, dy, 0.045, 0.03 - i * 0.0035], [dx * 0.8, dy, 0.1, 0.024 - i * 0.0035]], dx ? 0x7d3a30 : 0x94503c, { n: 10, m: 4 });
    g.add(q.mesh(M.mat)); g.position.set(0, i ? 0 : -0.1, i ? 0.085 : 0.14); parent.add(g); parent = g; meches.push(g);
  }
  const roues = [[0.2, 0.68], [0.13, -0.82]].map(([l, z]) => { const r = roue(l, 0.35), g = new THREE.Group(); g.add(r.noir.mesh(M.mat), r.chrome.mesh(M.chrome)); g.position.set(0, 0.36, z); penche.add(g); return g; });

  const lueur = (l, h, coul, f) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: textureHalo(), color: new THREE.Color(coul).multiplyScalar(f), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); m.frustumCulled = false; return m; };
  const feu = lueur(0.9, 0.5, 0xff2030, 0.5); feu.position.set(0, 1.0, 0.98); penche.add(feu);
  const dessous = lueur(2.4, 4, 0xff2f9d, 0.55); dessous.rotation.x = -Math.PI / 2; dessous.position.y = 0.06; racine.add(dessous);
  const phare = lueur(5, 17, 0xffdfae, 0.42); phare.rotation.x = -Math.PI / 2; phare.position.set(0, 0.06, -9); racine.add(phare);

  racine.scale.setScalar(1.12); scene.add(racine);
  let recul = 0, tang = 0; const v = new THREE.Vector3(), S = Math.sin, PI = Math.PI;
  return {
    racine, tetePilote, teteTireur,
    bouche: (out) => canon.getWorldPosition(out), tir() { recul = 1; },
    viser(cible, dt) {
      tireur.updateWorldMatrix(true, false); v.copy(cible); tireur.worldToLocal(v).sub(bras.position);
      const k = Math.min(1, dt * 14);
      bras.rotation.y += (THREE.MathUtils.clamp(Math.atan2(-v.x, -v.z), -1.7, 1.5) - bras.rotation.y) * k;
      bras.rotation.x += (Math.atan2(v.y, Math.hypot(v.x, v.z)) + recul * 0.35 - bras.rotation.x) * k;
      teteTireur.rotation.y = bras.rotation.y * 0.7;
    },
    // choc : null, ou { p: avancement 0 à 1, sens: ±1, fatal }
    maj(dt, t, { x, y = 0, vitesse, inclinaison, frein, invincible, choc }) {
      racine.position.set(x, y, 0); racine.rotation.set(0, -inclinaison * 0.25, 0);
      tang += ((y > 0.05 ? 0.16 : frein ? -0.05 : 0.012) - tang) * Math.min(1, dt * 8);
      penche.rotation.set(tang, 0, -inclinaison); penche.position.y = S(t * 31) * 0.004 + S(t * 9) * 0.006;
      pilote.position.set(0, 0, 0); pilote.rotation.set(0, 0, 0); tireur.position.set(0, 0, 0); tireur.rotation.set(0, 0, 0);
      if (choc) { // tête-à-queue, l'arrière décolle, les ados rebondissent sur la selle
        const { p: q, sens, fatal } = choc, e = 1 - (1 - q) ** 2.2, saut = S(PI * Math.min(1, q * 1.08));
        racine.rotation.y += sens * e * PI * 2; penche.rotation.x -= saut * 0.5; penche.position.y += Math.max(0, saut) * (fatal ? 1.3 : 0.45);
        penche.rotation.z += fatal ? sens * e * PI * 2 : S(q * PI * 3) * 0.32 * (1 - q);
        const h1 = Math.max(0, S(PI * Math.min(1, q * 1.15))), h2 = Math.max(0, S(PI * Math.min(1, q * 1.03)));
        pilote.position.y = h1 * (fatal ? 1.1 : 0.3); pilote.rotation.x = h1 * 0.25;
        tireur.position.set(sens * h2 * 0.25, h2 * (fatal ? 2 : 0.85), h2 * 0.25); tireur.rotation.set(h2 * 0.35, 0, sens * h2 * 0.4);
        bras.rotation.x += (1.9 + S(t * 40) * 0.5 - bras.rotation.x) * h2; tetePilote.rotation.x = S(q * 30) * 0.3 * (1 - q);
      } else tetePilote.rotation.x = 0;
      for (const r of roues) r.rotation.x -= (vitesse / 0.4) * dt;
      recul = Math.max(0, recul - dt * 7); feu.scale.setScalar(frein ? 2 : 1); dessous.visible = phare.visible = y < 0.3 && !choc;
      tetePilote.rotation.z = inclinaison * 0.5; teteTireur.rotation.z = inclinaison * 0.4;
      const vent = Math.min(1, vitesse / 18);
      meches.forEach((m, i) => { m.rotation.x = (i ? 0.05 : 0.35) + (1 - vent) * (i ? 0.12 : 0.7) + S(t * 13 - i * 0.9) * 0.15 * (0.2 + vent); m.rotation.y = S(t * 9 - i) * 0.13 * vent; });
      racine.visible = !(invincible > 0 && !choc && S(t * 40) > 0.75);
    },
  };
}
