// Les cibles : passants et animaux. Touchés, ils sont repeints et font les clowns.
import * as THREE from 'three';
import { Pate } from './monde/geo.js';

export const PEINTURES = [0xff2f9d, 0x18e0d0, 0xffd21f, 0x8f5bff, 0x5dff6a];

function humain({ haut, bas, peau, cheveux, genre }) {
  const c = new Pate(), bg = new Pate(), bd = new Pate(), jg = new Pate(), jd = new Pate();
  c.add(new THREE.CapsuleGeometry(0.19, 0.34, 5, 12).scale(1.15, 1, 0.8).translate(0, 1.2, 0), haut);
  c.add(new THREE.SphereGeometry(0.2, 12, 8).scale(1.05, 0.7, 0.85).translate(0, 0.92, 0), bas);
  c.membre([0, 1.45, 0], [0, 1.58, 0], 0.06, 0.06, peau);
  c.boule(0, 1.72, 0, 0.16, peau, 0.92, 1.08, 1, 16);
  c.boule(0, 1.7, -0.16, 0.028, peau);
  for (const s of [-1, 1]) { c.boule(s * 0.06, 1.75, -0.135, 0.032, 0xffffff); c.boule(s * 0.06, 1.75, -0.16, 0.016, 0x18141c); }
  c.boite(0, 1.64, -0.147, 0.08, 0.014, 0.02, 0x9a3a3a);
  c.add(new THREE.SphereGeometry(0.172, 14, 8, 0, Math.PI * 2, 0, 1.55).rotateX(0.35).translate(0, 1.74, 0.01), cheveux);
  if (genre === 'touriste') {
    c.add(new THREE.CylinderGeometry(0.33, 0.35, 0.03, 18).translate(0, 1.82, 0), 0xf4dca8);
    c.add(new THREE.CylinderGeometry(0.15, 0.18, 0.15, 14).translate(0, 1.9, 0), 0xf4dca8); c.add(new THREE.CylinderGeometry(0.184, 0.184, 0.045, 14).translate(0, 1.85, 0), 0xff4d6a);
    c.boite(0, 1.18, -0.22, 0.17, 0.12, 0.09, 0x28242e); c.add(new THREE.CylinderGeometry(0.04, 0.04, 0.07, 10).rotateX(Math.PI / 2).translate(0, 1.18, -0.29), 0x5a5664);
    for (let i = 0; i < 14; i++) c.boule(Math.sin(i * 2.4) * 0.2, 1 + (i / 14) * 0.42, Math.cos(i * 2.4) * 0.15, 0.035, [0xffe05a, 0xffffff, 0x3dffb0][i % 3], 1, 1, 0.6, 6);
  } else if (genre === 'mamie') {
    c.boule(0, 1.93, 0.06, 0.1, cheveux); c.add(new THREE.CylinderGeometry(0.2, 0.36, 0.62, 14).translate(0, 0.78, 0), haut);
    for (const s of [-1, 1]) c.add(new THREE.TorusGeometry(0.045, 0.01, 6, 14).translate(s * 0.06, 1.75, -0.165), 0xffc24d);
    bd.membre([0, -0.52, -0.05], [0, -1.3, -0.12], 0.018, 0.018, 0x7a4a30, 6);
  } else if (genre === 'surfeur') {
    c.add(new THREE.SphereGeometry(0.5, 16, 10).scale(0.5, 2.1, 0.09).rotateZ(0.12).translate(0.42, 1.2, 0.05), 0x2ae0e8);
    c.add(new THREE.SphereGeometry(0.5, 12, 8).scale(0.1, 2.05, 0.11).rotateZ(0.12).translate(0.42, 1.2, 0.05), 0xffe05a);
  } else if (genre === 'joggeur') {
    c.add(new THREE.TorusGeometry(0.163, 0.022, 6, 20).rotateX(Math.PI / 2 - 0.1).translate(0, 1.8, 0), 0xff4d6a);
    for (const s of [-1, 1]) c.boule(s * 0.165, 1.72, 0, 0.05, 0x28242e, 0.5, 1, 1);
    c.add(new THREE.SphereGeometry(0.07, 8, 6).scale(1, 1, 2).translate(0, 1.8, 0.24), cheveux);
  }
  for (const [p, s] of [[bg, -1], [bd, 1]]) { p.membre([0, 0, 0], [s * 0.05, -0.27, 0], 0.07, 0.055, haut); p.membre([s * 0.05, -0.27, 0], [s * 0.02, -0.5, -0.06], 0.05, 0.04, peau); p.boule(s * 0.02, -0.53, -0.07, 0.05, peau); }
  for (const p of [jg, jd]) { p.membre([0, 0, 0], [0, -0.42, 0], 0.095, 0.07, bas); p.membre([0, -0.42, 0], [0, -0.8, 0.02], 0.062, 0.048, peau); p.add(new THREE.CapsuleGeometry(0.055, 0.14, 3, 8).rotateX(Math.PI / 2).translate(0, -0.84, -0.05), 0xfff4ea); }
  return { corps: c, membres: [[bg, -0.27, 1.38, 0, 1], [bd, 0.27, 1.38, 0, -1], [jg, -0.1, 0.9, 0, -1], [jd, 0.1, 0.9, 0, 1]], hauteur: 1.2, genre };
}

function flamant() {
  const c = new Pate(), R = 0xff7fa8;
  c.boule(0, 1.15, 0, 0.28, R, 0.85, 0.85, 1.35, 16);
  c.add(new THREE.ConeGeometry(0.16, 0.4, 8).rotateX(Math.PI / 2 + 0.3).translate(0, 1.18, 0.42), 0xff5a8a);
  const cou = [[0, 1.25, -0.3], [0, 1.42, -0.5], [0, 1.65, -0.46], [0, 1.85, -0.34], [0, 2.02, -0.4], [0, 2.05, -0.52]];
  for (let i = 0; i < cou.length - 1; i++) c.membre(cou[i], cou[i + 1], 0.07, 0.06, R);
  c.boule(0, 2.05, -0.54, 0.095, R); c.membre([0, 2.03, -0.6], [0, 1.95, -0.74], 0.045, 0.03, 0xfff0dc); c.membre([0, 1.95, -0.74], [0, 1.88, -0.76], 0.03, 0.012, 0x201820);
  for (const s of [-1, 1]) c.boule(s * 0.08, 2.08, -0.56, 0.022, 0x201820);
  const pattes = [-1, 1].map(() => { const p = new Pate(); p.membre([0, 0, 0], [0, -0.5, 0.06], 0.026, 0.022, 0xff5a7a, 6); p.membre([0, -0.5, 0.06], [0, -0.97, 0], 0.022, 0.02, 0xff5a7a, 6); p.boite(0, -0.98, -0.07, 0.12, 0.025, 0.2, 0xff5a7a); return p; });
  const ailes = [-1, 1].map((s) => { const p = new Pate(); p.add(new THREE.SphereGeometry(0.3, 10, 8).scale(0.2, 0.65, 1.25).translate(s * 0.03, -0.12, 0.08), 0xff5a8a); return p; });
  return { corps: c, membres: [[ailes[0], -0.23, 1.28, 0, 0], [ailes[1], 0.23, 1.28, 0, 0], [pattes[0], -0.09, 1, 0, 1], [pattes[1], 0.09, 1, 0, -1]], hauteur: 1.3, genre: 'flamant' };
}

function croco() { // croco debout, en chemise hawaïenne et lunettes de soleil
  const c = new Pate(), V = 0x4fae5a, V2 = 0xd8eaa0;
  c.add(new THREE.CapsuleGeometry(0.27, 0.45, 6, 14).translate(0, 0.95, 0), 0xff6a5a);
  for (let i = 0; i < 16; i++) c.boule(Math.sin(i * 2.4) * 0.26, 0.75 + (i / 16) * 0.5, Math.cos(i * 2.4) * 0.26, 0.05, i % 2 ? 0xffe05a : 0xffffff, 1, 1, 1, 6);
  c.boule(0, 1.55, 0, 0.21, V, 1, 0.95, 1.05); c.add(new THREE.BoxGeometry(0.24, 0.1, 0.5).translate(0, 1.54, -0.36), V); c.add(new THREE.BoxGeometry(0.22, 0.06, 0.46).translate(0, 1.46, -0.35), V2);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) c.add(new THREE.ConeGeometry(0.018, 0.05, 4).rotateX(Math.PI).translate(s * 0.105, 1.48, -0.2 - i * 0.09), 0xffffff);
  for (const s of [-1, 1]) { c.boule(s * 0.09, 1.72, -0.06, 0.07, V); c.boite(s * 0.095, 1.68, -0.17, 0.15, 0.09, 0.03, 0x18141c); }
  c.membre([0, 0.72, 0.2], [0, 0.35, 0.6], 0.2, 0.12, V); c.membre([0, 0.35, 0.6], [0, 0.28, 1.05], 0.12, 0.03, V);
  for (let i = 0; i < 6; i++) c.add(new THREE.ConeGeometry(0.06, 0.12, 4).translate(0, 0.72 - i * 0.07, 0.4 + i * 0.09), 0x2f7a40);
  const m = (l, r) => { const p = new Pate(); p.membre([0, 0, 0], [0, -l, -0.03], r, r * 0.75, V); p.add(new THREE.BoxGeometry(0.15, 0.06, 0.22).translate(0, -l - 0.03, -0.08), V); return p; };
  return { corps: c, membres: [[m(0.36, 0.075), -0.3, 1.2, 0, 1], [m(0.36, 0.075), 0.3, 1.2, 0, -1], [m(0.45, 0.11), -0.14, 0.53, 0, -1], [m(0.45, 0.11), 0.14, 0.53, 0, 1]], hauteur: 1.1, genre: 'croco' };
}

const MODELES = [
  () => humain({ haut: 0xff7a5a, bas: 0xf4e0c0, peau: 0xf0b890, cheveux: 0x8a5a3a, genre: 'touriste' }), flamant,
  () => humain({ haut: 0x3ad0ff, bas: 0x28243a, peau: 0x8a5a40, cheveux: 0x201820, genre: 'joggeur' }), croco,
  () => humain({ haut: 0xb48aff, bas: 0x7a5ab8, peau: 0xf4c8a8, cheveux: 0xe8e4f0, genre: 'mamie' }),
  () => humain({ haut: 0xe0a070, bas: 0xff4d8a, peau: 0xe0a070, cheveux: 0xffd86a, genre: 'surfeur' }),
];

export function creerPassants(scene) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 });
  const peints = PEINTURES.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.12, metalness: 0.05, emissive: c, emissiveIntensity: 0.28, envMapIntensity: 1.6 }));
  const geos = MODELES.map((f) => { const m = f(); return { ...m, corps: m.corps.geometrie(), membres: m.membres.map(([p, ...r]) => [p.geometrie(), ...r]) }; });
  const liste = Array.from({ length: 18 }, (_, i) => {
    const m = geos[i % geos.length], g = new THREE.Group(), pivot = new THREE.Group();
    const mesh = (geo) => { const o = new THREE.Mesh(geo, mat); o.castShadow = true; o.frustumCulled = false; return o; };
    pivot.position.y = 0.9; const corps = mesh(m.corps); corps.position.y = -0.9; pivot.add(corps);
    const membres = m.membres.map(([geo, x, y, z, ph]) => { const o = mesh(geo); o.position.set(x, y - 0.9, z); o.userData.ph = ph; pivot.add(o); return o; });
    g.add(pivot); g.scale.setScalar(1.15); g.visible = false; scene.add(g);
    return { g, pivot, corps, membres, genre: m.genre, hauteur: m.hauteur * 1.15, actif: false, touche: 0, x: 0, s: 0, v: 0, p: i };
  });
  let prochain = 0, tour = 0;
  const centre = new THREE.Vector3();
  return {
    liste,
    vider(dist) { for (const q of liste) { q.actif = false; q.g.visible = false; } prochain = dist + 45; },
    centre: (q, out = centre) => out.set(q.x, 0.15 + q.hauteur, q.g.position.z),
    toucher(q, idx) {
      q.touche = 0.001; q.sens = Math.random() < 0.5 ? -1 : 1;
      for (const o of [q.corps, ...q.membres]) o.material = peints[idx];
    },
    maj(dt, t, dist, actif = true) {
      if (actif && dist + 170 > prochain) {
        const libres = liste.filter((q) => !q.actif);
        if (libres.length) {
          const q = libres[tour++ % libres.length], droite = Math.random() < 0.55;
          const s = Math.max(prochain, dist + 120);
          Object.assign(q, { actif: true, touche: 0, x: (droite ? 1 : -1) * (7.2 + Math.random() * 1.3), s, v: (Math.random() < 0.6 ? -1 : 1) * (q.genre === 'joggeur' ? 3 : 1.1) });
          for (const o of [q.corps, ...q.membres]) o.material = mat;
          q.pivot.rotation.set(0, 0, 0); q.pivot.position.y = 0.9; q.g.visible = true;
        }
        prochain = Math.max(prochain, dist + 120) + 9 + Math.random() * 13;
      }
      for (const q of liste) {
        if (!q.actif) continue;
        const z = dist - q.s;
        if (z > 10) { q.actif = false; q.g.visible = false; continue; }
        q.g.position.set(q.x, 0.15, z);
        if (q.touche) {
          q.touche += dt; const a = q.touche;
          if (a < 0.9) { // grand saut en vrille
            q.pivot.position.y = 0.9 + Math.sin((a / 0.9) * Math.PI) * 2.4;
            q.pivot.rotation.x = (a / 0.9) * Math.PI * 2 * q.sens; q.pivot.rotation.y += dt * 9;
            q.membres.forEach((m, i) => { m.rotation.z = Math.sin(a * 30 + i) * 1.1; });
          } else if (q.genre === 'flamant') { // il s'envole
            q.pivot.rotation.x = 0; q.pivot.position.y = 0.9 + (a - 0.9) * 4; q.x += Math.sign(q.x) * -dt * 2;
            q.membres[0].rotation.z = -Math.abs(Math.sin(a * 16)) * 2; q.membres[1].rotation.z = Math.abs(Math.sin(a * 16)) * 2;
          } else { // il danse
            q.pivot.rotation.x = 0; q.pivot.rotation.y += dt * 5; q.pivot.position.y = 0.9 + Math.abs(Math.sin(a * 9)) * 0.25;
            q.membres.forEach((m, i) => { m.rotation.x = 0; m.rotation.z = (i < 2 ? (i ? 1 : -1) * (2.3 + Math.sin(a * 14) * 0.5) : Math.sin(a * 14 + i * 3) * 0.35); });
          }
          continue;
        }
        q.s += q.v * dt; q.g.rotation.y = q.v > 0 ? 0 : Math.PI;
        const f = q.genre === 'joggeur' ? 10 : 5.5, amp = q.genre === 'joggeur' ? 0.9 : 0.5;
        for (const m of q.membres) { m.rotation.x = Math.sin(t * f + q.p) * amp * m.userData.ph; m.rotation.z = 0; }
        q.pivot.position.y = 0.9 + Math.abs(Math.cos(t * f + q.p)) * 0.045;
      }
    },
  };
}
