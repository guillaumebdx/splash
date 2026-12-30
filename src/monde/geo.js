// Petits outils pour fabriquer des formes colorées et les fusionner (moins de travail pour le téléphone).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function hasard(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const col = new THREE.Color();
const HAUT = new THREE.Vector3(0, 1, 0);

export class Pate {
  constructor(garderUV = false) { this.parts = []; this.uv = garderUV; }

  // force > 1 : couleur lumineuse, qui « bave » grâce au bloom
  add(geo, couleur = 0xffffff, force = 1) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    for (const nom of Object.keys(g.attributes)) {
      if (nom !== 'position' && nom !== 'normal' && !(this.uv && nom === 'uv')) g.deleteAttribute(nom);
    }
    col.set(couleur).multiplyScalar(force);
    const n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    g.morphAttributes = {};
    this.parts.push(g);
    return g;
  }
  boite(x, y, z, l, h, p, couleur, force) {
    return this.add(new THREE.BoxGeometry(l, h, p).translate(x, y, z), couleur, force);
  }
  boule(x, y, z, r, couleur, sx = 1, sy = 1, sz = 1, seg = 12) {
    return this.add(new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)).scale(sx, sy, sz).translate(x, y, z), couleur);
  }
  // Cylindre entre deux points, avec bouts arrondis
  membre(a, b, ra, rb, couleur, seg = 9, bouts = true) {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va), L = dir.length();
    const g = new THREE.CylinderGeometry(rb, ra, L, seg, 1, !bouts ? false : true);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(HAUT, dir.normalize()));
    const m = va.clone().add(vb).multiplyScalar(0.5);
    this.add(g.translate(m.x, m.y, m.z), couleur);
    if (bouts) { this.boule(...a, ra, couleur, 1, 1, 1, seg); this.boule(...b, rb, couleur, 1, 1, 1, seg); }
  }
  // Silhouette vue de côté [avant, hauteur], épaissie sur la largeur
  profil(points, largeur, couleur, { lisse = true, biseau = 0.04, x = 0 } = {}) {
    let pts = points.map(([a, b]) => new THREE.Vector3(a, b, 0));
    if (lisse) pts = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.4).getPoints(points.length * 5).slice(0, -1);
    const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p.x, p.y)));
    const e = Math.max(0.01, largeur - biseau * 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: biseau > 0, bevelSize: biseau, bevelThickness: biseau, bevelSegments: 3, steps: 1 });
    return this.add(g.translate(0, 0, -e / 2).rotateY(Math.PI / 2).translate(x, 0, 0), couleur);
  }
  // Forme lisse et organique : une suite de sections [x, y, z, demi-largeur, demi-hauteur]
  loft(secs, couleur = 0xffffff, { n = 20, m = 7, carre = 2, plis = 0, bout = 0.6, uv = 1 } = {}) {
    const V = THREE.Vector3, axe = new THREE.CatmullRomCurve3(secs.map((s) => new V(s[0], s[1], s[2])), false, 'centripetal');
    const ray = new THREE.CatmullRomCurve3(secs.map((s, i) => new V(s[3], s[4] ?? s[3], i * 1e-3)), false, 'catmullrom', 0.5);
    const N = (secs.length - 1) * m, anneaux = [];
    let droite = null;
    for (let i = 0; i <= N; i++) {
      const t = i / N, c = axe.getPoint(t), T = axe.getTangent(t).normalize(), r = ray.getPoint(t);
      droite ??= Math.abs(T.x) > 0.85 ? new V(0, 0, 1) : new V(1, 0, 0);
      droite = droite.clone().addScaledVector(T, -droite.dot(T)).normalize();
      anneaux.push({ c, T, d: droite, h: new V().crossVectors(T, droite), a: Math.max(0.002, r.x), b: Math.max(0.002, r.y), t });
    }
    const arrondi = (o, sens) => [0.35, 0.7, 0.92, 1].map((q) => ({ ...o, c: o.c.clone().addScaledVector(o.T, sens * q * Math.min(o.a, o.b) * bout), a: o.a * Math.sqrt(1.0001 - q * q), b: o.b * Math.sqrt(1.0001 - q * q) }));
    const tout = [...arrondi(anneaux[0], -1).reverse(), ...anneaux, ...arrondi(anneaux[N], 1)];
    const pos = [], uvs = [], ind = [], P = new V();
    tout.forEach((o, i) => {
      for (let k = 0; k <= n; k++) {
        const w = (k / n) * Math.PI * 2, C = Math.cos(w), S = Math.sin(w), e = 2 / carre;
        const f = 1 + plis * (Math.sin(o.t * 34 + Math.sin(w * 2) * 1.8) * 0.6 + Math.sin(o.t * 19 + w * 3) * 0.4);
        P.copy(o.c).addScaledVector(o.d, Math.sign(C) * Math.abs(C) ** e * o.a * f).addScaledVector(o.h, Math.sign(S) * Math.abs(S) ** e * o.b * f);
        pos.push(P.x, P.y, P.z); uvs.push((k / n) * uv, o.t * uv);
        if (i && k < n) { const a = (i - 1) * (n + 1) + k, b = i * (n + 1) + k; ind.push(a, a + 1, b, b, a + 1, b + 1); }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(ind); g.computeVertexNormals();
    const nn = g.attributes.normal; // efface la couture
    for (let i = 0; i < tout.length; i++) { const a = i * (n + 1), b = a + n; P.set(nn.getX(a) + nn.getX(b), nn.getY(a) + nn.getY(b), nn.getZ(a) + nn.getZ(b)).normalize(); nn.setXYZ(a, P.x, P.y, P.z); nn.setXYZ(b, P.x, P.y, P.z); }
    return this.add(g, couleur);
  }
  quad(l, h, x, y, z, ry, couleur, force) {
    return this.add(new THREE.PlaneGeometry(l, h).rotateY(ry).translate(x, y, z), couleur, force);
  }
  sol(l, p, x, y, z, couleur, force, seg = 1) {
    return this.add(new THREE.PlaneGeometry(l, p, 1, seg).rotateX(-Math.PI / 2).translate(x, y, z), couleur, force);
  }
  geometrie() { return mergeGeometries(this.parts); }
  mesh(mat, ombre = true) {
    const m = new THREE.Mesh(this.geometrie(), mat);
    m.castShadow = ombre; m.receiveShadow = ombre; m.frustumCulled = false;
    return m;
  }
}

export function toile(l, h, dessin, couleur = true) {
  const c = document.createElement('canvas');
  c.width = l; c.height = h;
  dessin(c.getContext('2d'), l, h);
  const t = new THREE.CanvasTexture(c);
  if (couleur) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

let _halo;
export const textureHalo = () => (_halo ??= toile(128, 128, (g) => {
  const d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.25, 'rgba(255,255,255,.45)');
  d.addColorStop(0.6, 'rgba(255,255,255,.1)'); d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); g.fillStyle = d; g.fillRect(0, 0, 128, 128);
}));
