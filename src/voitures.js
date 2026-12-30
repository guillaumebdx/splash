// Circulation : 2 voies dans notre sens (à droite), 2 en face (à gauche).
import * as THREE from 'three';
import { Pate, textureHalo } from './monde/geo.js';

export const VOIES = [-4.5, -1.5, 1.5, 4.5];

const TYPES = {
  berline: { bas: [[2.2, 0.35], [2.25, 0.68], [1.2, 0.86], [-1.6, 0.92], [-2.2, 0.86], [-2.25, 0.4], [-2, 0.28], [2, 0.28]], haut: [[1.05, 0.84], [0.35, 1.38], [-1, 1.4], [-1.75, 0.88]], toit: [0.3, -0.95, 1.4] },
  sport: { bas: [[2.25, 0.3], [2.2, 0.52], [1, 0.74], [-1.5, 0.86], [-2.15, 0.84], [-2.2, 0.36], [-2, 0.24], [2, 0.24]], haut: [[0.8, 0.72], [0.05, 1.14], [-0.7, 1.16], [-1.8, 0.82]], toit: [0, -0.65, 1.16] },
  van: { bas: [[2.2, 0.4], [2.25, 0.95], [1.9, 1.08], [-2.2, 1.08], [-2.25, 0.45], [-2.1, 0.3], [2, 0.3]], haut: [[1.95, 1.02], [1.5, 1.85], [-2.1, 1.88], [-2.2, 1.02]], toit: [1.35, -2.05, 1.9] },
  cabriolet: { bas: [[2.4, 0.4], [2.45, 0.72], [1.1, 0.84], [-1.4, 0.88], [-2.5, 0.98], [-2.5, 0.45], [-2.2, 0.3], [2.1, 0.3]] },
};
const MODELES = [['berline', 0x1fb5b0], ['cabriolet', 0xff5a7a], ['van', 0xffa04a], ['sport', 0xf0344a], ['berline', 0xffc52e, true], ['sport', 0x7a4dff], ['cabriolet', 0x8fd8ff], ['van', 0xf4ece4], ['berline', 0x4a5a8a], ['sport', 0x202028]];

export function creerVoitures(scene) {
  const M = {
    peint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0.4, envMapIntensity: 1.5 }),
    verre: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.05, metalness: 0.9, envMapIntensity: 1.5 }),
    mat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }),
    lum: new THREE.MeshBasicMaterial({ vertexColors: true }),
    halo: new THREE.MeshBasicMaterial({ vertexColors: true, map: textureHalo(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true }),
  };
  const liste = MODELES.map(([type, c, taxi]) => {
    const T = TYPES[type], p = {}, g = new THREE.Group();
    for (const k in M) p[k] = new Pate(k === 'halo');
    p.peint.profil(T.bas, 1.86, c, { biseau: 0.1 });
    if (T.haut) {
      p.verre.profil(T.haut, 1.5, 0x2a3450, { lisse: false, biseau: 0.05 });
      const [a, b, y] = T.toit;
      p.peint.add(new THREE.BoxGeometry(1.42, 0.07, a - b).translate(0, y, -(a + b) / 2), c);
      for (const s of [-1, 1]) p.peint.boite(s * 0.77, (y + 0.86) / 2, -(a + b) / 2, 0.05, y - 0.8, 0.09, c);
    } else { // cabriolet : pare-brise, sièges, deux passagers
      p.verre.add(new THREE.BoxGeometry(1.5, 0.5, 0.04).rotateX(0.5).translate(0, 1.05, -0.75), 0x6a80a0);
      p.mat.boite(0, 0.9, 0.35, 1.45, 0.08, 1.9, 0x3a2030);
      for (const s of [-0.38, 0.38]) {
        p.mat.boite(s, 1.02, 0.5, 0.5, 0.5, 0.16, 0xfff0dc); p.mat.boite(s, 1, 1.15, 0.5, 0.42, 0.16, 0xfff0dc);
        p.mat.boule(s, 1.42, 0.25, 0.14, 0xe0a880); p.mat.boule(s, 1.47, 0.28, 0.15, s > 0 ? 0x5a2f20 : 0xffd25a);
        p.mat.membre([s, 1, 0.3], [s, 1.25, 0.27], 0.17, 0.14, s > 0 ? 0x3dffb0 : 0xff7ac0);
      }
    }
    if (taxi) { p.lum.boite(0, 1.53, 0.35, 0.6, 0.18, 0.22, 0xfff0b0, 2); for (let i = 0; i < 14; i++) for (const s of [-1, 1]) p.mat.boite(s * 0.935, 0.62 + (i % 2) * 0.09, -1.2 + i * 0.18, 0.01, 0.09, 0.18, 0x18161c); }
    for (const [z, s] of [[-1.38, 1], [1.38, 1], [-1.38, -1], [1.38, -1]]) {
      p.mat.add(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 40).rotateZ(Math.PI / 2).translate(s * 0.9, 0.36, z), 0x0e0c12);
      p.mat.add(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 40).rotateZ(Math.PI / 2).translate(s * 0.86, 0.34, z), 0x1c1a20);
      p.verre.add(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 28).rotateZ(Math.PI / 2).translate(s * 0.865, 0.34, z), 0xe0dce8);
    }
    const zb = type === 'cabriolet' ? 2.52 : 2.25;
    p.verre.boite(0, 0.42, zb, 1.7, 0.1, 0.1, 0xe8e4ee); p.verre.boite(0, 0.42, -zb, 1.7, 0.1, 0.1, 0xe8e4ee);
    p.mat.boite(0, 0.56, zb + 0.02, 0.46, 0.12, 0.03, 0xf8f4ee);
    p.lum.boite(0, 0.74, zb - 0.02, 1.0, 0.025, 0.06, 0xff1a2e, 2);
    for (const s of [-1, 1]) {
      p.lum.boite(s * 0.66, 0.72, zb - 0.02, 0.38, 0.11, 0.08, 0xff1a2e, 3.6);
      p.lum.boite(s * 0.64, 0.6, -zb + 0.02, 0.36, 0.12, 0.1, 0xfff0cc, 5);
      p.halo.quad(1.3, 0.9, s * 0.66, 0.72, zb + 0.08, 0, 0xff2030, 0.35);
      p.halo.quad(2, 2, s * 0.64, 0.6, -zb - 0.1, Math.PI, 0xffe0b0, 0.55);
      p.peint.boite(s * 1.02, 0.95, -0.75, 0.18, 0.12, 0.1, c);
    }
    p.halo.sol(3, 3, 0, 0.05, zb + 1.2, 0xff2030, 0.3); p.halo.sol(3.4, 9, 0, 0.05, -zb - 4.5, 0xffe0b0, 0.3);
    for (const k in M) g.add(p[k].mesh(M[k], k !== 'lum' && k !== 'halo'));
    g.visible = false; scene.add(g);
    return { g, actif: false, x: 0, s: 0, v: 0, choc: 0, long: zb, frole: false };
  });

  let prochain = 0;
  return {
    M, liste,
    vider(dist) { for (const v of liste) { v.actif = false; v.g.visible = false; } prochain = dist + 70; },
    maj(dt, dist, densite, bloc = null) {
      if (dist + 260 > prochain) {
        const libres = liste.filter((v) => !v.actif);
        prochain = Math.max(prochain, dist + 220) + (24 + Math.random() * 34) / densite;
        if (libres.length) {
          const v = libres[Math.floor(Math.random() * libres.length)];
          const voie = Math.floor(Math.random() * 4), face = voie < 2;
          const s = dist + 240 + Math.random() * 20;
          // personne n'arrive en face à travers un blocage
          const libre = !bloc || (face ? s < bloc.s - 5 || dist > bloc.s + bloc.longueur : s < bloc.s - 60 || s > bloc.s + bloc.longueur + 25);
          if (libre && !liste.some((o) => o.actif && Math.abs(o.x - VOIES[voie]) < 1 && Math.abs(o.s - s) < 16)) {
            Object.assign(v, { actif: true, x: VOIES[voie], s, v: face ? -13 : 12 + voie * 0.8, choc: 0, lacet: 0, frole: false });
            v.g.rotation.set(0, face ? Math.PI : 0, 0); v.g.visible = true;
          }
        }
      }
      for (const v of liste) {
        if (!v.actif) continue;
        // ne pas rentrer dans la voiture de devant
        const dir = Math.sign(v.v) || 1;
        const devant = liste.some((o) => o !== v && o.actif && Math.abs(o.x - v.x) < 1 && (o.s - v.s) * dir > 0 && (o.s - v.s) * dir < 8);
        // devant un blocage, les autres se garent sur le côté
        const gare = bloc && v.v > 0 && v.s > bloc.s - 75 && v.s < bloc.s;
        if (gare) { v.x += (7.1 - v.x) * Math.min(1, dt * 1.6); v.v = Math.max(0.01, v.v - dt * 7); }
        v.s += v.v * dt * (devant && !gare ? 0.6 : 1);
        if (v.choc > 0) { v.choc -= dt; v.g.rotation.z = Math.sin(v.choc * 22) * 0.1 * v.choc; v.lacet += (v.cote || 1) * dt * 1.5 * v.choc; v.x += (v.cote || 1) * dt * 2.2 * v.choc; v.g.rotation.y = (v.v < 0 ? Math.PI : 0) - v.lacet; }
        v.g.position.set(v.x, 0, dist - v.s);
        const ombre = v.s - dist < 45; if (v.ombre !== ombre) { v.ombre = ombre; for (const m of v.g.children) if (m.receiveShadow) m.castShadow = ombre; }
        if (v.s < dist - 14 || v.s > dist + 330) { v.actif = false; v.g.visible = false; }
      }
    },
  };
}
