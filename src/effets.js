// Billes de peinture, éclaboussures, étincelles et mots de BD.
import * as THREE from 'three';
import { uBend, GLSL_COURBE } from './monde/courbure.js';

export function creerEffets(scene) {
  const N = 700, pos = new Float32Array(N * 3), coul = new Float32Array(N * 3), taille = new Float32Array(N);
  const vit = new Float32Array(N * 3), vie = new Float32Array(N), t0 = new Float32Array(N);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('coul', new THREE.BufferAttribute(coul, 3)); g.setAttribute('taille', new THREE.BufferAttribute(taille, 1));
  const uH = { value: 800 };
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uBend, uH },
    vertexShader: `attribute vec3 coul; attribute float taille; varying vec3 vC; uniform float uH; ${GLSL_COURBE}
      void main(){ vC = coul; vec4 m = viewMatrix * courbe(vec4(position, 1.)); gl_Position = projectionMatrix * m; gl_PointSize = taille * uH / max(-m.z, .1); }`,
    fragmentShader: `varying vec3 vC; void main(){ vec2 p = gl_PointCoord - .5; float d = length(p); if (d > .5) discard;
      float r = smoothstep(.22, .0, length(p + vec2(.13, .15))); gl_FragColor = vec4(vC * (1.15 - d * .7) + r * .6, smoothstep(.5, .42, d)); }`,
  }));
  pts.frustumCulled = false; scene.add(pts);
  let k = 0; const c = new THREE.Color();
  const emettre = (p, couleur, n, force, dim, duree = 0.8, lum = 1.1) => {
    c.set(couleur).multiplyScalar(lum);
    for (let i = 0; i < n; i++) {
      k = (k + 1) % N; const j = k * 3, a = Math.random() * 6.28, e = Math.random() * 1.6 - 0.35, f = force * (0.3 + Math.random());
      pos[j] = p.x; pos[j + 1] = p.y; pos[j + 2] = p.z;
      vit[j] = Math.cos(a) * Math.cos(e) * f; vit[j + 1] = Math.sin(e) * f + force * 0.3; vit[j + 2] = Math.sin(a) * Math.cos(e) * f;
      const v = 0.8 + Math.random() * 0.4; coul[j] = c.r * v; coul[j + 1] = c.g * v; coul[j + 2] = c.b * v;
      t0[k] = dim * (0.4 + Math.random()); vie[k] = duree * (0.6 + Math.random() * 0.6);
    }
    g.attributes.coul.needsUpdate = true;
  };

  const gB = new THREE.SphereGeometry(0.11, 10, 8);
  const billes = Array.from({ length: 14 }, () => {
    const m = new THREE.Mesh(gB, new THREE.MeshBasicMaterial()); m.visible = false; m.frustumCulled = false; scene.add(m);
    return { m, t: 1, d: 0.2, de: new THREE.Vector3(), vers: null, fin: null };
  });

  const couche = document.getElementById('mots');
  return {
    uH, emettre,
    tirer(de, vers, couleur, fin) { // vers(out) donne la position de la cible à chaque instant
      const b = billes.find((q) => !q.m.visible); if (!b) return;
      b.de.copy(de); b.vers = vers; b.fin = fin; b.t = 0; b.couleur = couleur;
      vers(b.m.position); b.d = Math.min(0.32, 0.06 + b.m.position.distanceTo(de) / 190);
      b.m.material.color.set(couleur).multiplyScalar(2); b.m.position.copy(de); b.m.visible = true;
    },
    mot(texte, x, y, couleur, gros) {
      const e = document.createElement('div'); e.className = 'mot' + (gros ? ' gros' : ''); e.textContent = texte;
      e.style.cssText = `left:${x}px;top:${y}px;color:${couleur};--r:${(Math.random() * 24 - 12).toFixed(0)}deg`;
      couche.append(e); setTimeout(() => e.remove(), 900);
    },
    maj(dt, vitesse) {
      const p = new THREE.Vector3();
      for (const b of billes) {
        if (!b.m.visible) continue;
        b.t += dt / b.d;
        if (b.t >= 1) { b.m.visible = false; b.vers(p); b.fin(p); continue; }
        b.vers(p); b.m.position.lerpVectors(b.de, p, b.t); b.m.position.y += Math.sin(b.t * Math.PI) * 0.25; b.m.scale.set(1, 1, 1.8);
        emettre(b.m.position, b.couleur, 1, 0.4, 0.1, 0.25);
      }
      for (let i = 0; i < N; i++) {
        if (vie[i] <= 0) { taille[i] = 0; continue; }
        vie[i] -= dt; const j = i * 3; vit[j + 1] -= 13 * dt;
        pos[j] += vit[j] * dt; pos[j + 1] += vit[j + 1] * dt; pos[j + 2] += (vit[j + 2] + vitesse) * dt;
        if (pos[j + 1] < 0.06) { pos[j + 1] = 0.06; vit[j] = vit[j + 1] = vit[j + 2] = 0; }
        taille[i] = t0[i] * Math.min(1, vie[i] * 4);
      }
      g.attributes.position.needsUpdate = g.attributes.taille.needsUpdate = true;
    },
  };
}
