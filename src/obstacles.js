// Les blocages : le pilote auto s'arrête devant, seul un vrai pilote peut passer.
// Chaque blocage est décrit en mètres : x = travers de la route, s = distance depuis son début.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Pate, toile, textureHalo } from './monde/geo.js';

export const NOMS = { bouchon: 'Bouchon ! Faufile-toi', travaux: 'Travaux ! Prends le tremplin', camion: 'Camion renversé ! Zigzague' };

export function creerObstacles(scene, voitures) {
  const raye = toile(256, 64, (g) => { g.fillStyle = '#fff4ea'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#ff3b30'; for (let i = -1; i < 5; i++) { g.beginPath(); g.moveTo(i * 64, 64); g.lineTo(i * 64 + 32, 64); g.lineTo(i * 64 + 64, 0); g.lineTo(i * 64 + 32, 0); g.fill(); } });
  const fleche = toile(256, 256, (g) => { g.fillStyle = '#15101c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffc12e'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(40, 110 + i * 60); g.lineTo(128, 40 + i * 60); g.lineTo(216, 110 + i * 60); g.lineTo(216, 140 + i * 60); g.lineTo(128, 70 + i * 60); g.lineTo(40, 140 + i * 60); g.fill(); } });
  const V = voitures.M, M = {
    mat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 }), raye: new THREE.MeshStandardMaterial({ map: raye, roughness: 0.5, vertexColors: true, emissive: 0xffffff, emissiveMap: raye, emissiveIntensity: 0.25 }),
    fleche: new THREE.MeshBasicMaterial({ map: fleche, vertexColors: true }), lum: new THREE.MeshBasicMaterial({ vertexColors: true }),
  };
  const gyro = [0x2a6aff, 0xff2030, 0xffa020].map((c) => new THREE.MeshBasicMaterial({ color: c, map: textureHalo(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
  const types = {};
  const fabriquer = (nom, longueur, dessin) => {
    const g = new THREE.Group(), p = { mat: new Pate(), raye: new Pate(true), fleche: new Pate(true), lum: new Pate() }, autos = {}, solides = [], bidons = [], feux = [];
    const solide = (x, s, hw, hl, h = 1.6) => solides.push({ x, s, hw, hl, h });
    const auto = (i, x, s, ry = 0, rz = 0, y = 0) => {
      for (const m of voitures.liste[i].g.children) {
        const k = Object.keys(V).find((q) => V[q] === m.material); if (k === 'halo' && rz) continue;
        (autos[k] ??= []).push(m.geometry.clone().rotateZ(rz).rotateY(ry).translate(x, y, -s));
      }
    };
    const cone = (x, s) => { p.mat.add(new THREE.CylinderGeometry(0.03, 0.17, 0.62, 16).translate(x, 0.35, -s), 0xff5a1f); p.mat.add(new THREE.CylinderGeometry(0.082, 0.115, 0.14, 16).translate(x, 0.38, -s), 0xffffff); p.mat.add(new RoundedBoxGeometry(0.42, 0.05, 0.42, 2, 0.02).translate(x, 0.03, -s), 0xff5a1f); };
    const barriere = (x0, x1, s) => {
      const l = x1 - x0, x = (x0 + x1) / 2; for (const y of [0.55, 0.98]) p.raye.add(new THREE.BoxGeometry(l, 0.28, 0.07).translate(x, y, -s), 0xffffff);
      for (const q of [x0 + 0.2, x1 - 0.2]) { p.mat.boite(q, 0.55, -s, 0.08, 1.15, 0.08, 0xd8d4dc); p.mat.boite(q, 0.04, -s, 0.1, 0.08, 0.7, 0xd8d4dc); p.lum.add(new THREE.SphereGeometry(0.09, 14, 10).translate(q, 1.2, -s), 0xff9a20, 3); feux.push([q, 1.2, s, 2]); }
      solide(x, s, l / 2, 0.15, 1.2);
    };
    dessin({ p, solide, auto, cone, barriere, bidon: (x, s) => bidons.push([x, s]), feu: (...a) => feux.push(a) });
    for (const k in autos) { const m = new THREE.Mesh(mergeGeometries(autos[k]), V[k]); m.castShadow = k !== 'halo' && k !== 'lum'; m.receiveShadow = m.castShadow; m.frustumCulled = false; g.add(m); }
    for (const k in p) if (p[k].parts.length) g.add(p[k].mesh(M[k], k !== 'lum'));
    for (const [x, y, s, c] of feux) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), gyro[c]); m.position.set(x, y, -s + 0.15); m.frustumCulled = false; g.add(m); }
    g.visible = false; scene.add(g); types[nom] = { nom, g, longueur, solides, bidons };
  };

  // 1. Bouchon : une allée à droite, puis une allée au milieu
  fabriquer('bouchon', 78, ({ auto, solide, bidon }) => {
    let n = 0; const rang = (s, xs) => xs.forEach((x) => { const face = x < 0; auto([0, 1, 3, 4, 5, 6, 8, 9, 2, 7][(n * 3) % 10], x, s, face ? Math.PI : (n % 3 - 1) * 0.05); solide(x, s, 0.98, 2.4); n++; });
    for (const s of [3, 10, 17]) rang(s, [-4.9, -1.9, 1.1, 5.1]);
    for (const s of [48, 55, 62, 69]) rang(s, [-5, -1.95, 1.95, 5]);
    for (const s of [8, 18]) bidon(3.1, s); bidon(1.6, 33); for (const s of [50, 60, 70]) bidon(0, s);
  });
  // 2. Travaux : tremplin au-dessus du trou, ou étroit passage à gauche
  fabriquer('travaux', 48, ({ p, solide, cone, barriere, bidon }) => {
    barriere(-3.3, -0.9, 0); barriere(-0.9, 1.5, 0); barriere(4.9, 6, 0);
    const r = new THREE.Shape([[0, 0], [5.4, 0], [5.4, 1.35], [3, 0.6]].map((q) => new THREE.Vector2(...q)));
    p.mat.add(new THREE.ExtrudeGeometry(r, { depth: 2.9, bevelEnabled: false }).rotateY(Math.PI / 2).translate(1.75, 0.02, 0.4), 0xb07a48);
    p.fleche.add(new THREE.PlaneGeometry(1.9, 2.5).rotateX(-Math.PI / 2 + 0.197).translate(3.2, 0.42, -1.35), 0xffffff, 1.6);
    for (let i = 0; i < 13; i++) { const q = 0.2 + i * 0.41, y = q < 3 ? q * 0.2 : 0.6 + (q - 3) * 0.3125; p.mat.add(new RoundedBoxGeometry(3, 0.05, 0.38, 2, 0.015).rotateX(q < 3 ? 0.197 : 0.303).translate(3.2, y + 0.02, 0.4 - q), i % 2 ? 0xc08a54 : 0xa87444); }
    for (const x of [1.72, 4.68]) for (const [s0, s1, y0, y1] of [[-0.4, 2.6, 0, 0.6], [2.6, 5, 0.6, 1.35]]) p.raye.add(new THREE.BoxGeometry(0.08, 0.2, Math.hypot(s1 - s0, y1 - y0)).rotateX(Math.atan2(y1 - y0, s1 - s0)).translate(x, (y0 + y1) / 2 + 0.08, -(s0 + s1) / 2), 0xffffff);
    p.mat.sol(9, 14, 1.4, 0.03, -13.5, 0x2a1a14); p.mat.sol(8.3, 13.2, 1.4, 0.035, -13.5, 0x120a08);
    for (let i = 0; i < 26; i++) p.mat.boule(-3 + Math.random() * 9, 0.1, -7 - Math.random() * 13, 0.12 + Math.random() * 0.22, 0x6a4a38, 1.4, 0.7, 1, 7);
    solide(3.2, 13.5, 2.8, 6.4, 0.5);
    // pelleteuse
    const X = -1.2, Z = -14, J = 0xffb81f;
    for (const s of [-0.8, 0.8]) { p.mat.add(new RoundedBoxGeometry(0.5, 0.7, 3, 4, 0.3).translate(X + s, 0.4, Z), 0x28242c); }
    p.mat.add(new RoundedBoxGeometry(2.1, 1, 2.2, 4, 0.18).translate(X, 1.35, Z - 0.2), J); p.mat.add(new RoundedBoxGeometry(1, 1.3, 1.1, 4, 0.12).translate(X - 0.45, 2.3, Z + 0.3), J); p.mat.add(new RoundedBoxGeometry(0.85, 0.8, 1.14, 2, 0.06).translate(X - 0.45, 2.45, Z + 0.31), 0x2a3a50);
    p.mat.loft([[X + 0.5, 1.6, Z + 0.6, 0.18, 0.26], [X + 0.5, 3.6, Z + 1.7, 0.16, 0.24], [X + 0.5, 3.5, Z + 2.5, 0.14, 0.2]], J, { n: 12, carre: 4 }); p.mat.loft([[X + 0.5, 3.6, Z + 2.3, 0.13, 0.16], [X + 0.5, 1.6, Z + 3.3, 0.1, 0.12]], J, { n: 12, carre: 4 }); p.mat.add(new RoundedBoxGeometry(0.8, 0.65, 0.6, 3, 0.15).translate(X + 0.5, 1.2, Z + 3.3), 0x4a4652);
    solide(X, 13, 1.3, 3.2, 3);
    for (let s = 2; s < 25; s += 2.6) cone(-3.25, s); solide(-3.25, 12, 0.12, 12, 0.7);
    for (const s of [27, 31, 35]) bidon(3.2, s); for (const s of [6, 14, 22]) bidon(-4.7, s);
  });
  // 3. Camion de peinture renversé, puis police : droite, puis gauche
  fabriquer('camion', 56, ({ p, solide, auto, cone, bidon, feu }) => {
    p.mat.add(new RoundedBoxGeometry(5.6, 2.3, 2.5, 4, 0.1).rotateY(0.06).translate(-1.3, 1.15, -8), 0xf8f0e6); p.mat.add(new RoundedBoxGeometry(1.8, 2.1, 2.3, 5, 0.3).translate(-4.9, 1.05, -8.1), 0x8f5bff); p.mat.add(new RoundedBoxGeometry(0.7, 1.7, 1.7, 3, 0.1).translate(-5.55, 1.1, -8.1), 0x28324a);
    for (const x of [-4.9, -0.6, 0.6]) for (const y of [0.45, 1.85]) p.mat.add(new THREE.CylinderGeometry(0.45, 0.45, 0.35, 24).rotateX(Math.PI / 2).translate(x, y, -6.62), 0x1c1a20);
    for (const [i, c] of [0xff2f9d, 0x18e0d0, 0xffd21f, 0x8f5bff].entries()) { p.mat.boite(-3 + i * 1.1, 1.15, -6.72, 1.1, 1.3, 0.04, c); p.mat.add(new THREE.CircleGeometry(1, 28).scale(1.9 - i * 0.2, 1.4, 1).rotateX(-Math.PI / 2).translate(-3.5 + i * 1.6, 0.03 + i * 0.004, -4.2 - (i % 2) * 0.8), c); }
    solide(-2, 8, 3.7, 1.25, 3);
    for (const [x, s] of [[1.9, 5.5], [2, 8], [1.9, 10.5]]) cone(x, s);
    auto(7, 3.4, 36, 1.35); solide(3.6, 36, 2.3, 1.0); auto(8, 0.6, 43, 0.5); solide(0.6, 43, 1.3, 2);
    for (const x of [0.7, 2.1, 3.5, 4.9]) cone(x, 30);
    auto(8, 5.4, 22, 0.15); solide(5.4, 22, 0.98, 2.4); p.lum.boite(5.1, 1.55, -22.3, 0.35, 0.14, 0.2, 0x2a6aff, 5); p.lum.boite(5.6, 1.55, -22.3, 0.35, 0.14, 0.2, 0xff2030, 5); feu(5.1, 1.6, 21.8, 0); feu(5.6, 1.6, 21.8, 1);
    for (const s of [4, 10]) bidon(3.7, s); bidon(1.4, 21); for (const s of [32, 38, 44]) bidon(-3, s);
  });

  // Bidons de peinture à ramasser
  const pb = new Pate(), ph = new Pate(true);
  pb.add(new THREE.CylinderGeometry(0.3, 0.3, 0.58, 28).translate(0, 0.5, 0), 0xf8f4ee); pb.add(new THREE.CylinderGeometry(0.304, 0.304, 0.26, 28).translate(0, 0.5, 0), 0xffffff, 1);
  for (const [i, c] of [0xff2f9d, 0x18e0d0, 0xffd21f].entries()) pb.add(new THREE.CylinderGeometry(0.308, 0.308, 0.3, 14, 1, true, i * 2.094, 2.094).translate(0, 0.5, 0), c, 1.5);
  for (const y of [0.22, 0.79]) pb.add(new THREE.TorusGeometry(0.3, 0.022, 10, 32).rotateX(Math.PI / 2).translate(0, y, 0), 0xb8b4c4);
  pb.add(new THREE.SphereGeometry(0.27, 20, 8, 0, 6.3, 0, 1.57).scale(1, 0.3, 1).translate(0, 0.78, 0), 0xff2f9d, 1.6); pb.add(new THREE.TorusGeometry(0.27, 0.013, 8, 28, Math.PI).translate(0, 0.82, 0), 0xd8d4e2);
  ph.sol(2.4, 2.4, 0, 0.05, 0, 0xff5fc0, 0.6);
  const gb = pb.geometrie(), gh = ph.geometrie(), matH = new THREE.MeshBasicMaterial({ map: textureHalo(), vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false });
  const bidons = Array.from({ length: 16 }, () => { const g = new THREE.Group(), a = new THREE.Mesh(gb, V.peint), h = new THREE.Mesh(gh, matH); a.castShadow = a.receiveShadow = true; a.frustumCulled = h.frustumCulled = false; g.add(a, h); g.visible = false; scene.add(g); return { g, a, actif: false, x: 0, s: 0 }; });
  const poser = (x, s) => { const b = bidons.find((q) => !q.actif); if (b) { Object.assign(b, { actif: true, x, s }); b.g.visible = true; } };

  let actuel = null, prochain = Infinity, fin = 0, tour = 0, prochainBidon = 0; const ordre = ['camion', 'travaux', 'bouchon'];
  const retirer = () => { if (actuel) { types[actuel.nom].g.visible = false; actuel = null; } };
  return {
    bidons, get actuel() { return actuel; },
    vider() { retirer(); prochain = Infinity; for (const b of bidons) { b.actif = false; b.g.visible = false; } },
    demarrer(dist, longueur) { this.vider(); prochain = dist + 330; fin = dist + longueur - 130; prochainBidon = dist + 150; tour = Math.floor(Math.random() * 3); },
    placer(nom, s) { retirer(); const t = types[nom]; actuel = { ...t, s, annonce: false }; t.g.visible = true; for (const [x, ds] of t.bidons) poser(x, s + ds); prochain = s + 430 + Math.random() * 70; }, // utilisé aussi par les tests
    maj(t, dist) {
      if (!actuel && prochain < fin && dist + 270 > prochain) this.placer(ordre[tour++ % 3], Math.max(prochain, dist + 250));
      if (dist + 200 > prochainBidon && dist + 200 < fin) { // petites rangées de bidons entre les blocages
        const s = prochainBidon; prochainBidon += 170 + Math.random() * 60;
        if (!actuel || s + 25 < actuel.s || s > actuel.s + actuel.longueur + 20) { const x = [0, 3, -3, 5.1][Math.floor(Math.random() * 4)]; for (let i = 0; i < 2; i++) poser(x, s + i * 8); }
      }
      if (actuel) { actuel.g.position.z = dist - actuel.s; if (dist > actuel.s + actuel.longueur + 14) retirer(); }
      for (const b of bidons) if (b.actif) { b.g.position.set(b.x, 0, dist - b.s); b.a.rotation.y = t * 2.2; b.a.position.y = 0.08 + Math.sin(t * 4 + b.s) * 0.08; if (b.s < dist - 10) { b.actif = false; b.g.visible = false; } }
      const c = Math.sin(t * 11); gyro[0].opacity = c > 0 ? 1 : 0.08; gyro[1].opacity = c > 0 ? 0.08 : 1; gyro[2].opacity = Math.sin(t * 6) > 0 ? 0.8 : 0.15;
    },
    ramasser(x, y, dist) { for (const b of bidons) if (b.actif && Math.abs(b.x - x) < 1.15 && Math.abs(b.s - dist) < 1.6 && y < 1.4) { b.actif = false; b.g.visible = false; return b; } return null; },
    heurte(x, y, dist) { return actuel?.solides.find((o) => Math.abs(o.x - x) < o.hw + 0.4 && Math.abs(actuel.s + o.s - dist) < o.hl + 0.8 && y < o.h) ?? null; },
    tremplin(x, dist) { return actuel?.nom === 'travaux' && Math.abs(x - 3.2) < 1.75 && dist > actuel.s + 0.2 && dist < actuel.s + 5; },
  };
}
