// La moto et ses deux ados, vus surtout de derrière.
import * as THREE from 'three';
import { Pate, toile, textureHalo } from './monde/geo.js';

const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });

function roue(largeur, R) {
  const noir = new Pate(), chrome = new Pate();
  const pts = [[R - 0.1, -largeur / 2], [R - 0.04, -largeur / 2], [R, -largeur / 4], [R + 0.012, 0], [R, largeur / 4], [R - 0.04, largeur / 2], [R - 0.1, largeur / 2]];
  noir.add(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 36).rotateZ(Math.PI / 2), 0x17151b);
  for (let i = 0; i < 30; i++) { // sculptures du pneu
    const a = (i / 30) * Math.PI * 2;
    for (const s of [-1, 1]) noir.add(new THREE.BoxGeometry(largeur * 0.32, 0.012, 0.018).rotateY(s * 0.6).translate(s * largeur * 0.2, R + 0.006, 0).rotateX(a), 0x35313b);
  }
  chrome.add(new THREE.TorusGeometry(R - 0.1, 0.018, 8, 36).rotateY(Math.PI / 2).translate(largeur * 0.4, 0, 0), 0xff4fa0);
  chrome.add(new THREE.TorusGeometry(R - 0.1, 0.018, 8, 36).rotateY(Math.PI / 2).translate(-largeur * 0.4, 0, 0), 0xff4fa0);
  for (let i = 0; i < 5; i++) for (const e of [-0.13, 0.13]) {
    const a = (i / 5) * Math.PI * 2 + e;
    chrome.add(new THREE.BoxGeometry(0.035, R - 0.12, 0.028).translate(0, (R - 0.1) / 2, 0).rotateX(a), 0x54505e);
  }
  chrome.add(new THREE.CylinderGeometry(0.055, 0.055, largeur + 0.05, 14).rotateZ(Math.PI / 2), 0xb8b4c4);
  for (const s of [-1, 1]) chrome.add(new THREE.RingGeometry(0.1, 0.155, 28).rotateY(s * Math.PI / 2).translate(s * (largeur / 2 + 0.012), 0, 0), 0xc8c4d2);
  return { noir, chrome };
}

export function creerMoto(scene) {
  const M = {
    peint: std({ roughness: 0.22, metalness: 0.35, envMapIntensity: 1.5 }),
    mat: std({ roughness: 0.62 }),
    chrome: std({ roughness: 0.2, metalness: 1, envMapIntensity: 1.6 }),
    lum: new THREE.MeshBasicMaterial({ vertexColors: true }),
  };
  const racine = new THREE.Group(), penche = new THREE.Group();
  racine.add(penche);
  const p = { peint: new Pate(), mat: new Pate(), chrome: new Pate(), lum: new Pate() };
  const ROSE = 0xff2f7d, VIOLET = 0x3a1f78, NOIR = 0x1c1a22;

  // Carénage, réservoir, selle et coque arrière
  p.peint.profil([[0.86, 0.72], [0.8, 0.95], [0.5, 1.06], [0.3, 0.92], [0.25, 0.55], [0.42, 0.36], [0.66, 0.42]], 0.4, ROSE, { biseau: 0.09 });
  p.peint.profil([[0.5, 0.86], [0.42, 1.07], [0.2, 1.1], [0, 0.96], [0, 0.84], [0.25, 0.8]], 0.32, ROSE, { biseau: 0.1 });
  p.peint.profil([[0.3, 0.42], [0.2, 0.3], [-0.2, 0.3], [-0.26, 0.42], [0, 0.52]], 0.36, VIOLET, { biseau: 0.06 });
  p.peint.profil([[-0.3, 0.86], [-0.8, 1.06], [-0.92, 1.04], [-0.72, 0.9], [-0.3, 0.74]], 0.26, ROSE, { biseau: 0.07 });
  for (const s of [-1, 1]) {
    p.peint.profil([[-0.35, 0.84], [-0.88, 1.01], [-0.86, 0.95], [-0.4, 0.74]], 0.05, VIOLET, { biseau: 0.015, x: s * 0.145 });
    p.peint.profil([[0.72, 0.76], [0.45, 0.88], [0.36, 0.8], [0.6, 0.66]], 0.03, 0xffd84d, { biseau: 0.01, x: s * 0.215 });
    p.lum.profil([[0.6, 0.6], [0.32, 0.72], [0.32, 0.69], [0.6, 0.57]], 0.02, 0x2ae8ff, { lisse: false, biseau: 0, x: s * 0.212 });
  }
  p.mat.profil([[0.08, 0.9], [-0.28, 0.87], [-0.34, 0.96], [-0.72, 1.06], [-0.74, 1], [-0.3, 0.8], [0.05, 0.82]], 0.26, NOIR, { biseau: 0.045 });
  // Moteur, bras oscillant, fourche
  p.chrome.add(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 16).rotateZ(Math.PI / 2).translate(0, 0.48, -0.08), 0x4a4654);
  for (let i = 0; i < 6; i++) p.chrome.boite(0, 0.58 + i * 0.035, -0.12, 0.34, 0.014, 0.26, 0x77727f);
  for (const s of [-1, 1]) {
    p.chrome.membre([s * 0.13, 0.46, 0.1], [s * 0.13, 0.35, 0.68], 0.04, 0.03, 0x8a8694);
    p.chrome.membre([s * 0.11, 0.98, -0.56], [s * 0.11, 0.35, -0.8], 0.026, 0.034, 0xffc24d);
    p.mat.membre([s * 0.1, 1.0, -0.52], [s * 0.4, 1.03, -0.44], 0.02, 0.026, NOIR);
    p.chrome.membre([s * 0.34, 1.04, -0.5], [s * 0.42, 1.24, -0.55], 0.01, 0.01, 0x8a8694, 5);
    p.peint.boule(s * 0.44, 1.27, -0.55, 0.075, ROSE, 1.2, 0.7, 0.4);
    p.chrome.boule(s * 0.44, 1.27, -0.535, 0.066, 0xffffff, 1.2, 0.7, 0.4);
    // repose-pieds et clignotants
    p.chrome.membre([s * 0.14, 0.42, 0.14], [s * 0.3, 0.42, 0.14], 0.016, 0.016, 0x8a8694, 6);
    p.chrome.membre([s * 0.14, 0.52, 0.42], [s * 0.3, 0.5, 0.42], 0.016, 0.016, 0x8a8694, 6);
    p.mat.membre([s * 0.1, 0.92, 0.8], [s * 0.23, 0.92, 0.84], 0.01, 0.01, NOIR, 5);
    p.lum.add(new THREE.SphereGeometry(0.026, 8, 6).scale(1.4, 0.8, 0.8).translate(s * 0.25, 0.92, 0.85), 0xff9a2a, 2);
    // doubles pots d'échappement
    p.chrome.membre([s * 0.14, 0.4, 0], [s * 0.19, 0.5, 0.35], 0.03, 0.035, 0x9a8f8a);
    p.chrome.membre([s * 0.19, 0.5, 0.35], [s * 0.23, 0.7, 0.86], 0.05, 0.062, 0xb8b0ba, 14, false);
    p.mat.add(new THREE.CircleGeometry(0.045, 14).rotateX(-0.36).translate(s * 0.231, 0.704, 0.872), 0x0a0808);
    p.lum.add(new THREE.TorusGeometry(0.05, 0.008, 6, 18).rotateX(-0.36).translate(s * 0.231, 0.703, 0.868), 0xff7a2a, 1.6);
  }
  p.mat.membre([0.02, 0.6, 0.12], [0, 0.72, 0.42], 0.035, 0.035, 0xffc24d, 10); // amortisseur
  // Feu arrière en V et plaque
  for (const s of [-1, 1]) p.lum.add(new THREE.BoxGeometry(0.15, 0.032, 0.03).rotateZ(s * 0.35).translate(s * 0.07, 0.99, 0.905), 0xff1a2e, 5);
  p.mat.membre([0, 0.9, 0.78], [0, 0.72, 0.93], 0.03, 0.02, NOIR, 6);
  p.mat.boite(0, 0.7, 0.935, 0.25, 0.15, 0.015, 0xf8f4ee);
  // Garde-boue, phare et bulle
  p.peint.add(new THREE.TorusGeometry(0.37, 0.05, 6, 14, 1.7).rotateZ(0.7).rotateY(Math.PI / 2).translate(0, 0.35, -0.82), VIOLET);
  p.lum.add(new THREE.SphereGeometry(0.08, 12, 8).scale(1.7, 0.7, 0.5).translate(0, 0.86, -0.92), 0xfff2d0, 5);
  p.chrome.profil([[0.78, 0.98], [0.52, 1.24], [0.47, 1.22], [0.62, 1.0]], 0.24, 0x54308a, { biseau: 0.03 });

  // ---- Pilote
  const VESTE = 0x2a2c6a, VESTE2 = 0x18d0c4, JEAN = 0x3a4a78, PEAU = 0xd99a72;
  p.mat.add(new THREE.SphereGeometry(0.19, 14, 10).scale(1, 0.75, 0.95).translate(0, 0.98, 0.0), JEAN);
  p.mat.add(new THREE.CapsuleGeometry(0.17, 0.3, 6, 14).scale(1.2, 1, 0.85).rotateX(-0.5).translate(0, 1.24, -0.12), VESTE);
  for (const s of [-1, 1]) {
    p.mat.membre([s * 0.22, 1.42, -0.24], [s * 0.4, 1.2, -0.28], 0.075, 0.06, VESTE);
    p.mat.membre([s * 0.4, 1.2, -0.28], [s * 0.37, 1.06, -0.46], 0.056, 0.045, VESTE2);
    p.mat.boule(s * 0.37, 1.05, -0.47, 0.052, NOIR);
    p.mat.membre([s * 0.12, 0.96, 0], [s * 0.25, 0.8, -0.34], 0.1, 0.078, JEAN);
    p.mat.membre([s * 0.25, 0.8, -0.34], [s * 0.23, 0.5, 0.06], 0.07, 0.052, JEAN);
    p.mat.membre([s * 0.24, 0.45, 0.12], [s * 0.24, 0.43, -0.08], 0.05, 0.045, 0xf8f4ee);
    p.mat.boite(s * 0.24, 0.395, 0.02, 0.1, 0.03, 0.28, VESTE2);
  }
  const tete = (x, y, z, c, c2) => {
    const g = new THREE.Group(), a = new Pate(), v = new Pate();
    a.boule(0, 0, 0, 0.165, c, 0.94, 1.05, 1.08, 24);
    a.add(new THREE.BoxGeometry(0.05, 0.02, 0.3, 1, 1, 6).translate(0, 0.17, 0.02), c2);
    a.add(new THREE.TorusGeometry(0.155, 0.014, 6, 28).rotateX(Math.PI / 2).translate(0, -0.05, 0), c2);
    a.add(new THREE.ConeGeometry(0.06, 0.12, 4).rotateX(Math.PI / 2).translate(0, 0.1, 0.15), c2);
    v.boule(0, 0.01, -0.035, 0.152, 0x201030, 0.95, 0.62, 1.03, 20);
    g.add(a.mesh(M.peint), v.mesh(M.chrome));
    g.position.set(x, y, z); return g;
  };
  // Têtes séparées du reste : on pourra y mettre plus tard celles des neveux
  const tetePilote = tete(0, 1.65, -0.34, 0xf8f4ee, 0x18d0c4);
  const teteTireur = tete(0, 1.87, 0.27, 0xffc42e, 0xff2f7d);
  p.mat.membre([0, 1.48, -0.26], [0, 1.6, -0.32], 0.06, 0.06, PEAU);

  // ---- Tireur
  const SWEAT = 0xff8a3d, SW2 = 0xfff0dc, PANT = 0x2b2636;
  p.mat.add(new THREE.SphereGeometry(0.19, 14, 10).scale(1.05, 0.75, 0.95).translate(0, 1.13, 0.42), PANT);
  p.mat.add(new THREE.CapsuleGeometry(0.17, 0.28, 6, 16).scale(1.2, 1, 0.85).rotateX(-0.2).translate(0, 1.42, 0.36), SWEAT);
  p.mat.add(new THREE.TorusGeometry(0.18, 0.02, 6, 24).scale(1.12, 0.85, 1).rotateX(Math.PI / 2 - 0.2).translate(0, 1.21, 0.4), SW2);
  p.mat.add(new THREE.SphereGeometry(0.14, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.05, 0.7, 0.8).rotateX(2.2).translate(0, 1.63, 0.44), 0xd96a28); // capuche
  p.mat.membre([0, 1.65, 0.31], [0, 1.78, 0.28], 0.06, 0.06, 0xe8b48c);
  for (const s of [-1, 1]) {
    p.mat.membre([s * 0.12, 1.1, 0.4], [s * 0.31, 0.92, 0.08], 0.1, 0.078, PANT);
    p.mat.membre([s * 0.31, 0.92, 0.08], [s * 0.26, 0.58, 0.36], 0.068, 0.05, PANT);
    p.mat.membre([s * 0.27, 0.54, 0.44], [s * 0.27, 0.51, 0.24], 0.052, 0.046, 0xff2f7d);
    p.mat.boite(s * 0.27, 0.472, 0.34, 0.105, 0.03, 0.29, 0xffffff);
  }
  p.mat.membre([-0.23, 1.58, 0.33], [-0.4, 1.36, 0.22], 0.075, 0.06, SWEAT);
  p.mat.membre([-0.4, 1.36, 0.22], [-0.2, 1.2, -0.04], 0.056, 0.045, SW2);
  p.mat.boule(-0.18, 1.19, -0.06, 0.05, 0xe8b48c);

  for (const k of Object.keys(p)) { const m = p[k].mesh(M[k], k !== 'lum'); penche.add(m); }
  penche.add(tetePilote, teteTireur);

  // Logo dans le dos du tireur
  const logo = new THREE.Mesh(new THREE.CircleGeometry(0.115, 28), new THREE.MeshStandardMaterial({
    roughness: 0.6, transparent: true, polygonOffset: true, polygonOffsetFactor: -2,
    map: toile(256, 256, (g) => {
      g.fillStyle = '#2b2636'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
      g.strokeStyle = '#ffe05a'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
      const d = g.createLinearGradient(0, 60, 0, 170); d.addColorStop(0, '#ffe05a'); d.addColorStop(1, '#ff2f7d');
      g.fillStyle = d; g.beginPath(); g.arc(128, 140, 62, Math.PI, 0); g.fill();
      g.fillStyle = '#25e6ff'; for (let i = 0; i < 4; i++) g.fillRect(58 + i * 8, 150 + i * 15, 140 - i * 16, 7);
    }),
  }));
  logo.position.set(0, 1.44, 0.522); logo.rotation.x = -0.2; penche.add(logo);

  // Bras droit et pistolet à peinture : ils suivent la visée
  const bras = new THREE.Group(), b1 = new Pate(), b2 = new Pate();
  b1.membre([0, 0, 0], [0.06, -0.07, -0.24], 0.075, 0.06, SWEAT);
  b1.membre([0.06, -0.07, -0.24], [0, 0.02, -0.5], 0.056, 0.045, SW2);
  b1.boule(0, 0.03, -0.52, 0.052, 0xe8b48c);
  b2.boite(0, 0.09, -0.62, 0.065, 0.085, 0.34, 0x18d0c4); b2.boite(0, 0, -0.53, 0.05, 0.14, 0.07, NOIR);
  b2.membre([0, 0.1, -0.78], [0, 0.1, -1.02], 0.024, 0.024, 0xe8e4f0, 10, false);
  b2.membre([0, 0.1, -0.98], [0, 0.1, -1.05], 0.036, 0.036, 0xff2f7d, 10, false);
  b2.boule(0, 0.19, -0.62, 0.075, 0xff2f7d, 1, 0.85, 1.2, 16);
  bras.add(b1.mesh(M.mat), b2.mesh(M.peint));
  bras.position.set(0.24, 1.58, 0.32); penche.add(bras);
  const canon = new THREE.Object3D(); canon.position.set(0, 0.1, -1.08); bras.add(canon);

  // Queue de cheval qui vole au vent
  const meches = [];
  let parent = teteTireur;
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group(), q = new Pate();
    q.membre([0, 0, 0], [0, 0, 0.1], 0.042 - i * 0.004, 0.038 - i * 0.006, i % 2 ? 0x6a2f2a : 0x7d3a30, 8);
    g.add(q.mesh(M.mat)); g.position.set(0, i ? 0 : -0.1, i ? 0.1 : 0.13);
    parent.add(g); parent = g; meches.push(g);
  }

  const roues = [[0.2, 0.68], [0.13, -0.82]].map(([l, z]) => {
    const r = roue(l, 0.35), g = new THREE.Group();
    g.add(r.noir.mesh(M.mat), r.chrome.mesh(M.chrome)); g.position.set(0, 0.36, z); penche.add(g); return g;
  });

  // Lueurs : feu arrière et néon sous la moto
  const lueur = (l, h, c, f) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: textureHalo(), color: new THREE.Color(c).multiplyScalar(f), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
    m.frustumCulled = false; return m;
  };
  const feu = lueur(0.9, 0.5, 0xff2030, 0.6); feu.position.set(0, 0.99, 0.95); penche.add(feu);
  const dessous = lueur(2.4, 4, 0xff2f9d, 0.55); dessous.rotation.x = -Math.PI / 2; dessous.position.y = 0.06; racine.add(dessous);
  const phare = lueur(5, 17, 0xffdfae, 0.42); phare.rotation.x = -Math.PI / 2; phare.position.set(0, 0.06, -9); racine.add(phare);

  racine.scale.setScalar(1.12);
  scene.add(racine);
  let recul = 0;
  const v = new THREE.Vector3();
  return {
    racine, tetePilote, teteTireur,
    bouche: (out) => canon.getWorldPosition(out),
    tir() { recul = 1; },
    viser(cible, dt) { // cible en coordonnées du monde
      penche.updateWorldMatrix(true, false);
      v.copy(cible); penche.worldToLocal(v).sub(bras.position);
      const lacet = Math.atan2(-v.x, -v.z), tang = Math.atan2(v.y, Math.hypot(v.x, v.z)), k = Math.min(1, dt * 14);
      bras.rotation.order = 'YXZ';
      bras.rotation.y += (THREE.MathUtils.clamp(lacet, -1.7, 1.5) - bras.rotation.y) * k;
      bras.rotation.x += (tang + recul * 0.35 - bras.rotation.x) * k;
      teteTireur.rotation.y = bras.rotation.y * 0.7;
    },
    maj(dt, t, { x, vitesse, inclinaison, frein, invincible }) {
      racine.position.x = x;
      racine.rotation.y = -inclinaison * 0.25;
      penche.rotation.z = -inclinaison;
      penche.rotation.x += ((frein ? -0.05 : 0.012) - penche.rotation.x) * Math.min(1, dt * 8);
      penche.position.y = Math.sin(t * 31) * 0.004 + Math.sin(t * 9) * 0.006;
      for (const r of roues) r.rotation.x -= (vitesse / 0.4) * dt;
      recul = Math.max(0, recul - dt * 7);
      feu.scale.setScalar(frein ? 2 : 1);
      tetePilote.rotation.z = inclinaison * 0.5; teteTireur.rotation.z = inclinaison * 0.4;
      meches.forEach((m, i) => { m.rotation.x = (i ? 0.05 : 0.35) + Math.sin(t * 13 - i * 0.9) * 0.16; m.rotation.y = Math.sin(t * 9 - i) * 0.14; });
      racine.visible = !(invincible > 0 && Math.sin(t * 40) > 0.55);
    },
  };
}
