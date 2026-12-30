// Les cibles : passants et animaux. Touchés, ils sont repeints et font les clowns.
import * as THREE from 'three';
import { Pate, toile, hasard } from './monde/geo.js';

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
  // Matière personnelle : la peinture part du point d'impact et recouvre tout le corps
  const matiere = () => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 }), u = { uPeint: { value: new THREE.Color() }, uRayon: { value: -1 }, uImpact: { value: new THREE.Vector3(0.03, 1.25, -0.22) } };
    const base = THREE.Material.prototype.onBeforeCompile;
    m.onBeforeCompile = function (s) {
      base.call(this, s); Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 posCorps; varying vec3 vPC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPC = posCorps;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPC; uniform vec3 uPeint, uImpact; uniform float uRayon; float masque;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float bruit = sin(vPC.x * 17. + vPC.y * 5.) * sin(vPC.y * 13. + vPC.z * 7.) * .5 + sin(vPC.x * 31. - vPC.z * 23. + vPC.y * 19.) * .22;
          float dP = length(vPC - uImpact) + bruit * .3 - max(0., uImpact.y - vPC.y) * .25 * step(.0, sin(vPC.x * 60.));
          masque = smoothstep(uRayon, uRayon - .035, dP);
          diffuseColor.rgb = mix(diffuseColor.rgb, uPeint, masque);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .1, masque);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uPeint * .2 * masque;');
    };
    m.customProgramCacheKey = () => 'peinture'; return { m, u };
  };
  const situer = (g, x = 0, y = 0, z = 0) => { const p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { a[i * 3] = p.getX(i) + x; a[i * 3 + 1] = p.getY(i) + y; a[i * 3 + 2] = p.getZ(i) + z; } g.setAttribute('posCorps', new THREE.BufferAttribute(a, 3)); return g; };
  const surprise = (genre) => { // yeux ronds et bouche ouverte
    const p = new Pate(), [ey, ez, ex, r] = genre === 'flamant' ? [2.1, -0.58, 0.085, 0.06] : genre === 'croco' ? [1.79, -0.16, 0.09, 0.085] : [1.765, -0.14, 0.062, 0.052];
    for (const s of [-1, 1]) { p.boule(s * ex, ey, ez, r, 0xffffff, 1, 1.25, 0.7, 20); p.boule(s * ex, ey, ez - r * 0.62, r * 0.36, 0x120c16, 1, 1, 0.6, 12); }
    if (genre === 'croco') p.boule(0, 1.44, -0.4, 0.1, 0x5a1020, 0.9, 1, 1.9, 16); else if (genre !== 'flamant') { p.boule(0, 1.625, -0.135, 0.045, 0x5a1020, 0.9, 1.35, 0.7, 18); for (const s of [-1, 1]) p.add(new THREE.CapsuleGeometry(0.009, 0.05, 3, 8).rotateZ(Math.PI / 2 + s * 0.35).translate(s * 0.065, 1.855, -0.135), 0x3a2018); }
    return p.geometrie();
  };
  const geos = MODELES.map((f) => { const m = f(); return { ...m, corps: situer(m.corps.geometrie()), surprise: surprise(m.genre), membres: m.membres.map(([p, ...r]) => [situer(p.geometrie(), ...r), ...r]) }; });
  const rT = hasard(9), tache = toile(256, 256, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.beginPath();
    for (let i = 0; i <= 60; i++) { const a = (i / 60) * 6.2832, R = 62 + (i % 5 === 0 ? 34 * rT() + 14 : 0); g.lineTo(128 + Math.cos(a) * R, 128 + Math.sin(a) * R); } g.fill();
    for (let i = 0; i < 34; i++) { const a = rT() * 7, R = 70 + rT() * 48; g.beginPath(); g.arc(128 + Math.cos(a) * R, 128 + Math.sin(a) * R, 3 + rT() * 9, 0, 7); g.fill(); }
  }, false);
  const liste = Array.from({ length: 18 }, (_, i) => {
    const m = geos[i % geos.length], g = new THREE.Group(), pivot = new THREE.Group();
    const { m: matP, u } = matiere();
    const mesh = (geo) => { const o = new THREE.Mesh(geo, matP); o.castShadow = true; o.frustumCulled = false; return o; };
    pivot.position.y = 0.9; const corps = mesh(m.corps); corps.position.y = -0.9; pivot.add(corps);
    const membres = m.membres.map(([geo, x, y, z, ph]) => { const o = mesh(geo); o.position.set(x, y - 0.9, z); o.userData.ph = ph; pivot.add(o); return o; });
    const yeux = new THREE.Mesh(m.surprise, mat); yeux.position.y = -0.9; yeux.visible = false; yeux.frustumCulled = false; pivot.add(yeux);
    const flaque = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ alphaMap: tache, transparent: true, roughness: 0.12, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    flaque.position.y = 0.015; flaque.visible = false; flaque.frustumCulled = false; flaque.receiveShadow = true; g.add(flaque);
    g.add(pivot); g.scale.setScalar(1.15); g.visible = false; scene.add(g);
    return { g, pivot, corps, membres, yeux, flaque, u, surpris: false, genre: m.genre, hauteur: m.hauteur * 1.15, actif: false, touche: 0, x: 0, s: 0, v: 0, p: i };
  });
  let prochain = 0, tour = 0;
  const centre = new THREE.Vector3();
  return {
    liste,
    vider(dist) { for (const q of liste) { q.actif = false; q.g.visible = false; } prochain = dist + 45; },
    centre: (q, out = centre) => out.set(q.x, 0.15 + q.hauteur, q.g.position.z),
    toucher(q, idx) {
      q.touche = 0.001; q.sens = Math.random() < 0.5 ? -1 : 1;
      q.u.uPeint.value.set(PEINTURES[idx]); q.flaque.material.color.set(PEINTURES[idx]); q.flaque.rotation.y = Math.random() * 6; q.yeux.visible = true; q.surpris = false;
    },
    maj(dt, t, dist, actif = true) {
      if (actif && dist + 170 > prochain) {
        const libres = liste.filter((q) => !q.actif);
        if (libres.length) {
          const q = libres[tour++ % libres.length], droite = Math.random() < 0.55;
          const s = Math.max(prochain, dist + 120);
          Object.assign(q, { actif: true, touche: 0, x: (droite ? 1 : -1) * (7.2 + Math.random() * 1.3), s, v: (Math.random() < 0.6 ? -1 : 1) * (q.genre === 'joggeur' ? 3 : 1.1) });
          q.u.uRayon.value = -1; q.yeux.visible = q.flaque.visible = q.surpris = false; q.pivot.scale.setScalar(1);
          q.pivot.rotation.set(0, 0, 0); q.pivot.position.y = 0.9; q.g.visible = true;
        }
        prochain = Math.max(prochain, dist + 120) + 9 + Math.random() * 13;
      }
      for (const q of liste) {
        if (!q.actif) continue;
        const z = dist - q.s;
        if (z > 10) { q.actif = false; q.g.visible = false; continue; }
        q.g.position.set(q.x, 0.15, z);
        q.g.visible = z > -125 && z < 7; const ombre = z > -42;
        if (q.ombre !== ombre) { q.ombre = ombre; q.corps.castShadow = ombre; for (const m of q.membres) m.castShadow = ombre; }
        if (q.touche) {
          q.touche += dt; const a = q.touche;
          q.u.uRayon.value = Math.min(2.6, 0.1 + a * 1.6 + a * a * 7);
          q.flaque.visible = a > 0.03; q.flaque.scale.setScalar(Math.min(1, 0.15 + (a * 4) ** 0.6)); q.yeux.visible = a < 1.25;
          q.g.rotation.y += Math.atan2(Math.sin(Math.PI - q.g.rotation.y), Math.cos(Math.PI - q.g.rotation.y)) * Math.min(1, dt * 14);
          q.s += Math.max(0, 5 * (0.5 - a)) * dt; // projeté en arrière
          if (a < 0.11) { // choc : il s'écrase comme de la gelée
            const e = Math.sin((a / 0.11) * Math.PI); q.pivot.scale.set(1 + e * 0.35, 1 - e * 0.32, 1 + e * 0.2); q.pivot.rotation.x = -e * 0.25;
            q.membres.forEach((m, i) => { m.rotation.x = -e * 0.9; m.rotation.z = (i % 2 ? 1 : -1) * e * 0.8; });
          } else if (a < 0.98) { // il s'envole en étoile et fait un salto
            const b = (a - 0.11) / 0.87, e = Math.sin(b * Math.PI); q.pivot.scale.set(1 - e * 0.08, 1 + e * 0.14, 1 - e * 0.08);
            q.pivot.position.y = 0.9 + e * 2.1; q.pivot.rotation.x = -(b < 0.5 ? 2 * b * b : 1 - (2 - 2 * b) ** 2 / 2) * Math.PI * 2; q.pivot.rotation.z = Math.sin(b * Math.PI * 2) * 0.35 * q.sens;
            q.membres.forEach((m, i) => { m.rotation.x = Math.sin(a * 26 + i * 1.7) * 0.5; m.rotation.z = (i % 2 ? 1 : -1) * (i < 2 ? 1.9 : 0.65) * Math.min(1, b * 5) + Math.sin(a * 31 + i) * 0.25; });
          } else if (a < 1.16) { // atterrissage élastique
            const e = Math.sin(((a - 0.98) / 0.18) * Math.PI); q.pivot.rotation.set(0, q.pivot.rotation.y, 0); q.pivot.position.y = 0.9 - e * 0.22; q.pivot.scale.set(1 + e * 0.28, 1 - e * 0.28, 1 + e * 0.28);
          } else if (q.genre === 'flamant') { // il s'envole
            q.pivot.scale.setScalar(1); q.pivot.rotation.x = 0; q.pivot.position.y = 0.9 + (a - 1.16) * 4; q.x += Math.sign(q.x) * -dt * 2;
            q.membres[0].rotation.z = -Math.abs(Math.sin(a * 16)) * 2; q.membres[1].rotation.z = Math.abs(Math.sin(a * 16)) * 2;
          } else { // il danse
            q.pivot.scale.setScalar(1); q.pivot.rotation.x = 0; q.pivot.rotation.y += dt * 5; q.pivot.position.y = 0.9 + Math.abs(Math.sin(a * 9)) * 0.25;
            q.membres.forEach((m, i) => { m.rotation.x = 0; m.rotation.z = (i < 2 ? (i ? 1 : -1) * (2.3 + Math.sin(a * 14) * 0.5) : Math.sin(a * 14 + i * 3) * 0.35); });
          }
          continue;
        }
        if (q.surpris) { // il voit la bille arriver
          q.yeux.visible = true; q.g.rotation.y += (Math.PI - q.g.rotation.y) * Math.min(1, dt * 25);
          q.membres.forEach((m, i) => { const k = Math.min(1, dt * 14); m.rotation.x += ((i < 2 ? -0.5 : 0) - m.rotation.x) * k; m.rotation.z += ((i < 2 ? (i ? 1 : -1) * 2.2 : 0) - m.rotation.z) * k; });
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
