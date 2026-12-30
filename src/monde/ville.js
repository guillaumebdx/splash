// La ville : 8 morceaux de rue de 60 m, tous différents, qui défilent en boucle.
import * as THREE from 'three';
import { Pate, hasard, toile, textureHalo } from './geo.js';

const L = 60, NB = 8;
const PASTELS = [0xff9db0, 0x6fd0c4, 0xffd07a, 0x8fb0f0, 0xffab7a, 0xc79cf0, 0xf6dcc0, 0x7fd6a4];
const NEONS = [0xff3d9a, 0x25e6ff, 0xffa52e, 0x9d5cff, 0x3dffb0, 0xff4d4d];
const ENSEIGNES = ['FLAMINGO', 'MIRAMAR', 'TROPICAL', 'SMARTIES', 'PARADISO', 'NEPTUNE', 'COCO BAR', 'ARCADE'];
const COUL_ENS = ['#ff5fae', '#4deaff', '#ffb347', '#ff6bd6', '#b48aff', '#5dffc0', '#ffe05a', '#ff6a6a'];

function textures() {
  const r = hasard(11);
  const grain = (g, l, h, n, a) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${r() * a})` : `rgba(255,255,255,${r() * a})`;
      g.fillRect(r() * l, r() * h, 1 + r() * 2, 1 + r() * 2);
    }
  };
  const flaques = Array.from({ length: 7 }, () => [r() * 1024, r() * 1024]).flatMap(([x, y]) => Array.from({ length: 16 }, () => [x + (r() - 0.5) * 210, y + (r() - 0.5) * 330, 25 + r() * 60, 40 + r() * 90]));
  const fissures = Array.from({ length: 9 }, () => {
    let x = r() * 1024, y = r() * 1024;
    return Array.from({ length: 16 }, () => [(x += (r() - 0.5) * 50), (y += (r() - 0.3) * 40)]);
  });
  const route = toile(1024, 1024, (g, l, h) => {
    g.fillStyle = '#44424d'; g.fillRect(0, 0, l, h);
    for (const x of [128, 384, 640, 896]) { // traces de pneus
      for (const e of [-48, 48]) {
        const d = g.createLinearGradient(x + e - 30, 0, x + e + 30, 0);
        d.addColorStop(0, 'rgba(15,12,20,0)'); d.addColorStop(0.5, 'rgba(15,12,20,.4)'); d.addColorStop(1, 'rgba(15,12,20,0)');
        g.fillStyle = d; g.fillRect(x + e - 30, 0, 60, h);
      }
    }
    grain(g, l, h, 52000, 0.13);
    g.strokeStyle = 'rgba(10,8,14,.35)'; g.lineWidth = 1.2;
    for (const f of fissures) { g.beginPath(); f.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }
    g.fillStyle = '#ffc44d'; g.fillRect(503, 0, 6, h); g.fillRect(515, 0, 6, h);
    g.fillStyle = '#efe6e0';
    for (const x of [256, 768]) for (let y = 0; y < h; y += 512) g.fillRect(x - 5, y, 10, 200);
    g.fillRect(22, 0, 8, h); g.fillRect(l - 30, 0, 8, h);
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(60,57,68,${r() * 0.8})`; g.fillRect(r() * l, r() * h, 3, 3); } // peinture usée
    g.fillStyle = '#2a2830'; g.beginPath(); g.arc(690, 700, 34, 0, 7); g.fill();
    g.strokeStyle = '#5c5964'; g.lineWidth = 4; g.stroke();
    for (let i = -2; i < 3; i++) g.fillRect(666, 698 + i * 10, 48, 3);
  });
  const rugo = toile(512, 512, (g, l, h) => {
    g.fillStyle = 'rgb(0,150,0)'; g.fillRect(0, 0, l, h);
    for (let i = 0; i < 16000; i++) { g.fillStyle = `rgba(0,${110 + r() * 110},0,.5)`; g.fillRect(r() * l, r() * h, 2, 2); }
    for (const [x, y, a, b] of flaques) for (const oy of [-512, 0, 512]) {
      g.save(); g.translate(x / 2, y / 2 + oy); g.scale(a / 2, b / 2);
      const d = g.createRadialGradient(0, 0, 0.3, 0, 0, 1);
      d.addColorStop(0, 'rgba(0,52,0,.55)'); d.addColorStop(0.5, 'rgba(0,60,0,.3)'); d.addColorStop(1, 'rgba(0,90,0,0)');
      g.fillStyle = d; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
    }
  }, false);
  const dalles = toile(512, 512, (g, l, h) => {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      const vague = Math.abs(i - 3.5 - Math.sin((j / 8) * Math.PI * 2) * 1.6) < 1;
      const v = 0.88 + r() * 0.12;
      g.fillStyle = vague ? `rgb(${232 * v},${140 * v},${130 * v})` : `rgb(${240 * v},${220 * v},${205 * v})`;
      g.fillRect(i * 64, j * 64, 64, 64);
      g.strokeStyle = 'rgba(90,60,70,.55)'; g.lineWidth = 2; g.strokeRect(i * 64, j * 64, 64, 64);
    }
    grain(g, l, h, 9000, 0.1);
  });
  const enseignes = toile(2048, 1024, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 1024);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const neon = (t, x, y, c, w) => {
      g.shadowColor = c; g.strokeStyle = c; g.lineWidth = w; g.shadowBlur = 26; g.strokeText(t, x, y);
      g.shadowBlur = 8; g.strokeText(t, x, y); g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = w * 0.35; g.strokeText(t, x, y);
    };
    ENSEIGNES.forEach((t, i) => {
      g.font = 'italic 700 92px Georgia, serif';
      neon(t, 512, i * 128 + 66, COUL_ENS[i], 7);
      g.font = '800 88px "Arial Narrow", Arial, sans-serif';
      const pas = 1000 / 8;
      [...t].forEach((ch, k) => neon(ch, 1024 + i * 128 + 64, 512 + (k - (t.length - 1) / 2) * pas, COUL_ENS[i], 7));
    });
  });
  for (const t of [route, rugo, dalles]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return { route, rugo, dalles, enseignes };
}

// Plan de sol texturé dont la texture se répète en mètres
function bande(x0, x1, y, uvL, uvP, pate) {
  const g = new THREE.PlaneGeometry(x1 - x0, L, 1, 8).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, -L / 2);
  const p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - x0) / uvL, -p.getZ(i) / uvP);
  pate.add(g, 0xffffff);
}

function palmier(b, x, z, r, h = 7 + r() * 3.5) {
  const pench = (r() - 0.5) * 1.8, pz = (r() - 0.5) * 1.4, n = 7;
  let prec = [x, 0, z];
  for (let i = 1; i <= n; i++) {
    const t = i / n, q = [x + pench * t * t, h * t, z + pz * t * t];
    b.mat.membre(prec, q, 0.2 - 0.09 * (t - 1 / n), 0.17 - 0.09 * t, i % 2 ? 0x8a6250 : 0x74503f, 7, false);
    prec = q;
  }
  const nb = 11;
  for (let i = 0; i < nb; i++) {
    const a = (i / nb) * Math.PI * 2 + r() * 0.4, lg = 2.7 + r() * 0.9, tombe = 0.5 + r() * 0.9, S = 9;
    const pos = [], c = Math.cos(a), s = Math.sin(a);
    const pt = (t, cote, pointe) => {
      const l = Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12)) * 0.5 * (pointe ? 1 : 0.42);
      const d = t * lg + (pointe ? 0.22 : 0), y = 0.75 * t - tombe * 2.3 * t * t - Math.abs(cote) * l * 0.45;
      return [prec[0] + c * d - s * cote * l, prec[1] + y, prec[2] + s * d + c * cote * l];
    };
    for (let k = 0; k < S; k++) for (const cote of [-1, 1]) {
      // folioles découpées, une par segment
      const A = pt(k / S, 0), B = pt((k + 1) / S, 0), C = pt((k + 0.75) / S, cote, true);
      pos.push(...(cote > 0 ? [...A, ...C, ...B] : [...A, ...B, ...C]));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    b.feuille.add(g, [0x3f8a4f, 0x2f7348, 0x5a9a4a][i % 3]);
  }
  for (let i = 0; i < 4; i++) b.mat.boule(prec[0] + Math.cos(i * 1.6) * 0.2, prec[1] - 0.12, prec[2] + Math.sin(i * 1.6) * 0.2, 0.13, 0x6a4a2a, 1, 1, 1, 6);
  // guirlande lumineuse enroulée autour du tronc
  for (let i = 0; i < 20; i++) {
    const t = i / 26, a = i * 1.25;
    b.fen.boite(x + pench * t * t + Math.cos(a) * 0.23, h * t + 0.3, z + pz * t * t + Math.sin(a) * 0.23, 0.05, 0.05, 0.05, 0xffd08a, 3);
  }
}

function lampadaire(b, x, z, sens) {
  b.mat.membre([x, 0, z], [x, 0.7, z], 0.15, 0.1, 0x2f5f66, 8, false);
  b.mat.membre([x, 0.7, z], [x, 5.2, z], 0.065, 0.05, 0x2f5f66, 7, false);
  b.mat.membre([x, 5.1, z], [x + sens * 1.3, 5.55, z], 0.045, 0.035, 0x2f5f66, 6);
  b.mat.add(new THREE.CylinderGeometry(0.06, 0.3, 0.2, 10).translate(x + sens * 1.3, 5.45, z), 0x2f5f66);
  b.lampe.add(new THREE.SphereGeometry(0.2, 10, 8).translate(x + sens * 1.3, 5.27, z), 0xffdca8, 4);
  b.halo.sol(8, 9, x + sens * 1.3, 0.05, z, 0xffb066, 0.32);
  b.halo.quad(2.4, 2.4, x + sens * 1.3, 5.27, z + 0.1, 0, 0xffb066, 0.55);
}

function empreinte(l, p, rayon) {
  // rectangle dont les deux coins côté rue sont arrondis (très art déco)
  const s = new THREE.Shape();
  s.moveTo(l, -p / 2); s.lineTo(rayon, -p / 2); s.absarc(rayon, -p / 2 + rayon, rayon, -Math.PI / 2, -Math.PI, true);
  s.lineTo(0, p / 2 - rayon); s.absarc(rayon, p / 2 - rayon, rayon, Math.PI, Math.PI / 2, true); s.lineTo(l, p / 2);
  return s;
}
function socle(l, p, rayon, h) {
  return new THREE.ExtrudeGeometry(empreinte(l, p, rayon), { depth: h, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2);
}

function hotel(b, z, p, etages, r, idx) {
  const X = 11, prof = 12, H = 3.1, h0 = 4, h = h0 + etages * H, ray = 1.6;
  const mur = PASTELS[idx % PASTELS.length], accent = PASTELS[(idx * 3 + 4) % PASTELS.length], neon = NEONS[idx % NEONS.length];
  b.mat.add(socle(prof, p, ray, h).translate(X, 0, z), mur);
  b.mat.add(socle(prof + 0.3, p + 0.3, ray, 0.5).translate(X - 0.15, h, z), 0xfff4ea);
  b.mat.add(socle(prof + 0.1, p + 0.1, ray, 0.7).translate(X - 0.05, 0, z), 0x8a6a78);
  for (let e = 0; e <= etages; e++) {
    const y = h0 + e * H - 0.35;
    b.mat.add(socle(prof + 0.7, p + 0.7, ray + 0.2, 0.16).translate(X - 0.5, y + (e ? 0 : -0.1), z), e % 2 ? 0xfff4ea : accent);
    if (e === 0 || e === etages) b.neon.add(socle(prof + 0.76, p + 0.76, ray + 0.2, 0.07).translate(X - 0.54, y - (e ? 0.08 : 0.18), z), neon, 2.6);
  }
  const fenetre = (x, y, zz, ry, l, ht) => {
    const nx = Math.sin(ry), nz = Math.cos(ry);
    b.mat.add(new THREE.BoxGeometry(l + 0.24, ht + 0.24, 0.1).rotateY(ry).translate(x, y, zz), 0xfff4ea);
    const a = 0.065;
    if (r() < 0.52) {
      b.fen.quad(l, ht, x + nx * a, y, zz + nz * a, ry, [0xffb45e, 0xffcf8a, 0xff9a5a, 0xffe0b0, 0x9fdcff][Math.floor(r() * 5)], 0.7 + r() * 0.9);
      if (r() < 0.6) b.mat.quad(l * 0.28, ht, x + nx * 0.08 + nz * l * 0.34, y, zz + nz * 0.08, ry, 0xc9796a); // rideau
    } else b.verre.quad(l, ht, x + nx * a, y, zz + nz * a, ry, 0x35506a);
    b.mat.add(new THREE.BoxGeometry(0.05, ht, 0.04).rotateY(ry).translate(x + nx * 0.09, y, zz + nz * 0.09), 0xfff4ea);
    b.mat.add(new THREE.BoxGeometry(l, 0.05, 0.04).rotateY(ry).translate(x + nx * 0.09, y + ht * 0.15, zz + nz * 0.09), 0xfff4ea);
  };
  const nf = Math.floor((p - 3.4) / 2.3), nc = 4;
  for (let e = 0; e < etages; e++) {
    const y = h0 + e * H + 1.25;
    for (let i = 0; i < nf; i++) {
      const zz = z + (i - (nf - 1) / 2) * 2.3;
      if (Math.abs(zz - z) < 1) continue;
      fenetre(X, y, zz, -Math.PI / 2, 1.35, 1.6);
      if (idx % 3 === 1) { // balcons
        b.mat.boite(X - 0.45, y - 1.05, zz, 0.9, 0.1, 1.9, 0xfff4ea);
        b.mat.boite(X - 0.88, y - 0.3, zz, 0.05, 0.06, 1.9, accent);
        for (let k = -3; k <= 3; k++) b.mat.boite(X - 0.88, y - 0.65, zz + k * 0.3, 0.03, 0.7, 0.03, accent);
      }
    }
    for (let i = 0; i < nc; i++) fenetre(X + 2.8 + i * 2.4, y, z + p / 2, 0, 1.3, 1.6);
  }
  // Colonne centrale et enseigne verticale
  const hc = h + 2.6;
  b.mat.boite(X - 0.35, h0 + (hc - h0) / 2, z, 1.3, hc - h0, 1.5, 0xfff4ea);
  for (const s of [-1, 1]) b.neon.boite(X - 1.02, h0 + (hc - h0) / 2, z + s * 0.62, 0.06, hc - h0 - 0.4, 0.06, neon, 2.8);
  for (let i = 0; i < 3; i++) b.mat.boite(X - 0.35, hc + 0.2 + i * 0.35, z, 1.1 - i * 0.3, 0.35, 1.3 - i * 0.35, accent);
  const id = idx % 8, hs = Math.min(9, hc - h0 - 0.5), ys = h0 + 0.6 + hs / 2;
  b.mat.boite(X - 1.75, ys, z, 1.35, hs + 0.2, 0.22, 0x2a1c34);
  const enseigne = (l, ht, x, y, zz, ry, u0, v0, u1, v1) => {
    const g = new THREE.PlaneGeometry(l, ht), u = g.attributes.uv;
    for (let i = 0; i < 4; i++) u.setXY(i, u0 + u.getX(i) * (u1 - u0), v0 + u.getY(i) * (v1 - v0));
    b.ens.add(g.rotateY(ry).translate(x, y, zz), 0xffffff, 1.35);
  };
  enseigne(1.2, hs, X - 1.75, ys, z + 0.13, 0, 0.5 + id / 16, 0, 0.5 + (id + 1) / 16, 1);
  // Rez-de-chaussée : vitrines et stores rayés
  for (const s of [-1, 1]) {
    const lz = p / 2 - 2.4, cz = z + s * (lz / 2 + 0.9);
    b.mat.boite(X - 0.02, 1.85, cz, 0.14, 2.7, lz + 0.2, 0xfff4ea);
    b.fen.quad(lz, 2.4, X - 0.1, 1.85, cz, -Math.PI / 2, 0xffb870, 1.05);
    for (let k = 0; k <= 3; k++) b.mat.boite(X - 0.12, 1.85, cz + (k / 3 - 0.5) * lz, 0.05, 2.4, 0.07, 0x6a4050);
    for (let k = 0; k < 4; k++) b.mat.boule(X - 0.14, 0.95, cz + (k / 3 - 0.5) * lz * 0.75, 0.2, [0x7a3550, 0x3a5a6a, 0x5a4a30][k % 3], 0.3, 1.5, 1, 7); // clients en ombre
    const nb = Math.round(lz / 0.45);
    for (let k = 0; k < nb; k++) {
      const g = new THREE.BoxGeometry(1.7, 0.06, lz / nb).rotateZ(0.42).translate(X - 0.85, 3.15, cz + ((k + 0.5) / nb - 0.5) * lz);
      b.mat.add(g, k % 2 ? 0xfff4ea : neon);
    }
    b.halo.sol(5, lz * 1.6, X - 2.6, 0.18, cz, 0xff9a50, 0.3);
  }
  b.fen.quad(1.3, 2.6, X - 1.02, 1.5, z, -Math.PI / 2, 0xffd9a0, 1.3);
  b.mat.boite(X - 1.3, 3.1, z, 2, 0.18, 2.3, 0xfff4ea);
  b.neon.boite(X - 2.32, 3.1, z, 0.06, 0.1, 2.3, neon, 3);
  // Toit
  b.mat.boite(X + 6, h + 1, z - p * 0.2, 2.4, 1.6, 2, 0xc9b8c0);
  b.mat.boite(X + 3.5, h + 0.9, z + p * 0.25, 1.2, 0.9, 1.2, 0x9a96a8);
  if (idx % 2 === 0) {
    enseigne(7.5, 1.6, X + 5, h + 2, z + p / 2 - 0.3, 0, 0, 1 - (id + 1) / 8, 0.5, 1 - id / 8);
    for (const dx of [-3, 0, 3]) b.mat.boite(X + 5 + dx, h + 1.2, z + p / 2 - 0.4, 0.08, 2, 0.08, 0x3a2c40);
  }
  // Reflet du néon sur la chaussée mouillée
  b.halo.sol(5, 15, 5, 0.045, z + 3, neon, 0.2);
  b.halo.quad(5.5, hs * 1.5, X - 1.7, ys, z + 0.3, 0, neon, 0.1);
}

function parasol(b, x, z, y, c1, r) {
  b.mat.membre([x, y, z], [x, y + 2.2, z], 0.03, 0.03, 0xf4ece4, 5, false);
  for (let i = 0; i < 8; i++) {
    b.mat.add(new THREE.ConeGeometry(1.25, 0.5, 1, 1, true, (i / 8) * Math.PI * 2, Math.PI / 4).translate(x, y + 2.2, z), i % 2 ? 0xfff4ea : c1);
  }
}

function plage(b, r, i) {
  // Haies, bancs, fleurs
  for (let z = -3; z > -L; z -= 10) {
    b.mat.add(new THREE.CapsuleGeometry(0.42, 5.4, 4, 8).rotateX(Math.PI / 2).translate(-10.4, 0.35, z - 2), 0x3f7a4c);
    for (let k = 0; k < 16; k++) b.mat.boule(-10.4 + (r() - 0.5) * 0.7, 0.55 + r() * 0.25, z - 2 + (r() - 0.5) * 5.8, 0.08, [0xff5f9a, 0xffd25a, 0xffffff][k % 3], 1, 1, 1, 5);
  }
  for (const z of [-14, -44]) {
    b.mat.boite(-9.3, 0.6, z, 0.55, 0.07, 1.9, 0xc98a5a); b.mat.boite(-9.58, 0.95, z, 0.06, 0.5, 1.9, 0xc98a5a);
    for (const s of [-0.75, 0.75]) b.mat.boite(-9.3, 0.35, z + s, 0.5, 0.45, 0.08, 0x2f5f66);
  }
  for (let k = 0; k < 5; k++) {
    const x = -18 - r() * 10, z = -5 - r() * 50;
    parasol(b, x, z, 0, NEONS[Math.floor(r() * 6)], r);
    b.mat.boite(x + 1.4, 0.06, z, 0.85, 0.05, 1.9, PASTELS[Math.floor(r() * 8)]);
    b.mat.boite(x + 1.4, 0.1, z - 0.7, 0.6, 0.12, 0.3, 0xffffff);
  }
  if (i % 2 === 0) { // cabane de sauveteur
    const x = -21, z = -30, c = PASTELS[(i + 1) % 8], c2 = NEONS[i % 6];
    for (const a of [-1.2, 1.2]) for (const c3 of [-1.2, 1.2]) b.mat.membre([x + a * 1.2, 0, z + c3 * 1.2], [x + a, 1.6, z + c3], 0.09, 0.09, 0xf4ece4, 6, false);
    b.mat.boite(x, 1.65, z, 3.9, 0.15, 3.9, 0xf4ece4); b.mat.boite(x, 2.8, z, 2.5, 2.2, 2.5, c);
    for (let k = 0; k < 5; k++) b.mat.boite(x, 2 + k * 0.42, z, 2.56, 0.1, 2.56, c2);
    b.mat.add(new THREE.ConeGeometry(2.6, 1.1, 4).rotateY(Math.PI / 4).translate(x, 4.45, z), c2);
    b.fen.quad(1.2, 0.9, x, 2.95, z + 1.3, 0, 0xffc98a, 1.2); b.fen.quad(1.2, 0.9, x + 1.3, 2.95, z, Math.PI / 2, 0xffc98a, 1.2);
    b.mat.membre([x, 5, z], [x, 6.6, z], 0.03, 0.03, 0xffffff, 5, false); b.mat.boite(x + 0.45, 6.3, z, 0.9, 0.5, 0.03, 0xff4d4d);
    b.mat.add(new THREE.BoxGeometry(3.4, 0.1, 1).rotateZ(0.5).translate(x + 3.2, 0.85, z), 0xf4ece4);
  }
}

export function creerVille(scene, anisotropie) {
  const T = textures();
  for (const t of Object.values(T)) t.anisotropy = anisotropie;
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const lum = (o = {}) => new THREE.MeshBasicMaterial({ vertexColors: true, ...o });
  const add = { forceSinglePass: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false };
  const M = {
    route: std({ map: T.route, roughnessMap: T.rugo, roughness: 1, envMapIntensity: 0.9 }),
    dalles: std({ map: T.dalles, roughness: 0.75 }),
    mat: std({ roughness: 0.72 }),
    feuille: std({ roughness: 0.6, side: THREE.DoubleSide }),
    verre: std({ roughness: 0.06, metalness: 0.85, envMapIntensity: 1.6 }),
    fen: lum(), neon: lum(), lampe: lum(),
    ens: lum({ ...add, map: T.enseignes, side: THREE.DoubleSide }),
    halo: lum({ ...add, map: textureHalo(), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
  };
  const uvs = new Set(['route', 'dalles', 'ens', 'halo']);
  const morceaux = [];
  let idx = 0;
  for (let i = 0; i < NB; i++) {
    const r = hasard(100 + i * 17), b = {};
    for (const k of Object.keys(M)) b[k] = new Pate(uvs.has(k));
    bande(-6, 6, 0, 12, 20, b.route);
    bande(-9.9, -6, 0.15, 4, 4, b.dalles); bande(6, 11.2, 0.15, 4, 4, b.dalles);
    for (const s of [-1, 1]) b.mat.add(new THREE.BoxGeometry(0.3, 0.2, L, 1, 1, 8).translate(s * 6.05, 0.08, -L / 2), 0xe8d8cf);
    b.mat.sol(6, L, -12.9, 0.1, -L / 2, 0x6f9a55, 1, 8);
    b.mat.sol(18, L, -24.5, 0.02, -L / 2, 0xf0c090, 1, 8);
    { // bord de plage en pente, sable mouillé
      const g = new THREE.PlaneGeometry(5, L, 1, 8).rotateX(-Math.PI / 2).rotateZ(0.12).translate(-35.5, -0.3, -L / 2);
      b.mat.add(g, 0xb98560);
    }
    b.mat.sol(45, L, 33, 0.02, -L / 2, 0x8a7480, 1, 8);
    for (let k = 0; k < 70; k++) b.mat.boule(-16 - r() * 16, 0.02, -r() * L, 0.12 + r() * 0.3, 0xe0ae80, 1.6, 0.25, 1, 5);
    if (i % 3 === 1) for (let k = 0; k < 10; k++) b.mat.sol(0.65, 3.4, -5.3 + k * 1.18, 0.025, -56, 0xf4ece6);

    let z = -1.2;
    for (let k = 0; k < 3; k++) {
      const p = 13 + r() * 1.6; hotel(b, z - p / 2, p, 2 + ((idx * 5 + 1) % 6), r, idx++); z -= p;
      b.mat.sol(12, 5, 17, 0.12, z - 2.5, 0x5f8f4e); palmier(b, 13, z - 2.4, r, 8 + r() * 4); palmier(b, 17, z - 3, r, 7 + r() * 4);
      for (let q = 0; q < 9; q++) b.mat.boule(11.8 + r() * 2.4, 0.35, z - 1 - r() * 3.4, 0.35 + r() * 0.25, [0x3f7a4c, 0x2f6a48, 0xd8508a][q % 3], 1.2, 0.9, 1, 7);
      z -= 5;
    }
    for (let k = 0; k < 6; k++) palmier(b, -12.4 + r() * 0.8, -5 - k * 10, r);
    for (const zz of [-20, -50]) {
      palmier(b, 9.2, zz, r, 7 + r() * 2);
      b.mat.add(new THREE.CylinderGeometry(0.75, 0.6, 0.55, 10).translate(9.2, 0.4, zz), 0xf4ece4);
    }
    for (const zz of [-12, -42]) { lampadaire(b, -6.7, zz, 1); lampadaire(b, 6.7, zz - 15, -1); }
    plage(b, r, i);
    // Mobilier du trottoir
    b.mat.membre([6.9, 0.15, -8], [6.9, 0.75, -8], 0.14, 0.12, 0xff5a4a, 8); b.mat.boite(6.9, 0.6, -8, 0.42, 0.13, 0.13, 0xffc44d);
    b.mat.add(new THREE.CylinderGeometry(0.28, 0.22, 0.85, 10).translate(-6.8, 0.6, -33), 0x2f8a8a);
    for (const zz of [-33, -36]) { // terrasse
      b.mat.membre([9.4, 0.15, zz], [9.4, 0.9, zz], 0.04, 0.04, 0xf4ece4, 6, false);
      b.mat.add(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 12).translate(9.4, 0.92, zz), 0xfff4ea);
      parasol(b, 9.4, zz, 0.15, NEONS[(i + 2) % 6], r);
      for (const s of [-0.75, 0.75]) { b.mat.boite(9.4, 0.55, zz + s, 0.4, 0.06, 0.4, 0xff8a7a); b.mat.boite(9.4, 0.85, zz + s * 1.25, 0.4, 0.5, 0.05, 0xff8a7a); }
    }
    const g = new THREE.Group();
    for (const k of Object.keys(M)) {
      const eclaire = ['mat', 'feuille', 'route', 'dalles', 'verre'].includes(k);
      const m = b[k].mesh(M[k], eclaire);
      if (k === 'route' || k === 'dalles' || k === 'verre') m.castShadow = false;
      m.userData.projette = m.castShadow;
      if (k === 'halo') m.renderOrder = 2;
      if (k === 'mat') { // ombre douce au pied des choses
        const p = m.geometry.attributes.position, c = m.geometry.attributes.color;
        for (let j = 0; j < p.count; j++) {
          if (p.getX(j) < 10.5) continue;
          const f = 0.72 + 0.28 * Math.min(1, p.getY(j) / 5);
          c.setXYZ(j, c.getX(j) * f, c.getY(j) * f, c.getZ(j) * f);
        }
      }
      g.add(m);
    }
    scene.add(g); morceaux.push(g);
  }
  return {
    appliquer(a) { M.fen.color.setScalar(a.fenetres); M.lampe.color.setScalar(a.lampes); M.halo.color.setScalar(a.lampes); },
    maj(dist, toutVoir = false) {
      const base = Math.floor(dist / L) - 1;
      for (let k = 0; k < NB; k++) {
        const n = base + k;
        const m = morceaux[((n % NB) + NB) % NB], z = dist - n * L; m.position.z = z;
        // on ne dessine ni ce qui est derrière nous, ni ce qui se perd dans la brume, ni les ombres lointaines
        m.visible = (toutVoir || z - L < 7) && z > -330;
        const ombre = z > -50 && z - L < 12;
        if (m.userData.ombre !== ombre) { m.userData.ombre = ombre; for (const o of m.children) if (o.userData.projette) o.castShadow = ombre; }
      }
    },
  };
}
