// Billes de peinture, éclaboussures, étincelles et mots de BD.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { uBend, GLSL_COURBE } from './monde/courbure.js';
import { toile, hasard } from './monde/geo.js';

export function creerEffets(scene) {
  const N = 700, pos = new Float32Array(N * 3), coul = new Float32Array(N * 3), taille = new Float32Array(N);
  const vit = new Float32Array(N * 3), vie = new Float32Array(N), t0 = new Float32Array(N);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('coul', new THREE.BufferAttribute(coul, 3)); g.setAttribute('taille', new THREE.BufferAttribute(taille, 1));
  const uH = { value: 800 };
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uBend, uH },
    vertexShader: `attribute vec3 coul; attribute float taille; varying vec3 vC; uniform float uH; ${GLSL_COURBE}
      void main(){ vC = coul; vec4 m = viewMatrix * courbe(vec4(position, 1.)); gl_Position = projectionMatrix * m; gl_PointSize = min(taille * uH / max(-m.z, .1), uH * .05); }`,
    fragmentShader: `varying vec3 vC; void main(){ vec2 p = gl_PointCoord - .5; float d = length(p); if (d > .5) discard;
      float r = smoothstep(.09, .03, length(p + vec2(.17, .19))); float o = clamp(dot(p, vec2(-.6, -.8)) + .5, 0., 1.); gl_FragColor = vec4(vC * (.55 + o * .55) + r * .35, smoothstep(.5, .46, d)); }`,
  }));
  pts.frustumCulled = false; scene.add(pts);
  let k = 0; const c = new THREE.Color();
  const emettre = (p, couleur, n, force, dim, duree = 0.8, lum = 1.1, dir = null) => {
    c.set(couleur).multiplyScalar(lum);
    for (let i = 0; i < n; i++) {
      k = (k + 1) % N; const j = k * 3, a = Math.random() * 6.28, e = Math.random() * 1.6 - 0.35, f = force * (0.3 + Math.random());
      pos[j] = p.x; pos[j + 1] = p.y; pos[j + 2] = p.z;
      vit[j] = Math.cos(a) * Math.cos(e) * f; vit[j + 1] = Math.sin(e) * f + force * 0.3; vit[j + 2] = Math.sin(a) * Math.cos(e) * f;
      if (dir) { const q = force * Math.random() * 1.5; vit[j] = vit[j] * 0.45 + dir.x * q; vit[j + 1] = vit[j + 1] * 0.7 + dir.y * q; vit[j + 2] = vit[j + 2] * 0.45 + dir.z * q; }
      const v = 0.8 + Math.random() * 0.4; coul[j] = c.r * v; coul[j + 1] = c.g * v; coul[j + 2] = c.b * v;
      t0[k] = dim * (0.4 + Math.random()); vie[k] = duree * (0.6 + Math.random() * 0.6);
    }
    g.attributes.coul.needsUpdate = true;
  };

  const gB = new THREE.SphereGeometry(0.11, 28, 20);
  const billes = Array.from({ length: 14 }, () => {
    const m = new THREE.Mesh(gB, new THREE.MeshPhysicalMaterial({ roughness: 0.15, clearcoat: 1, emissiveIntensity: 0.55 })); m.visible = false; m.frustumCulled = false; scene.add(m);
    return { m, t: 1, d: 0.2, de: new THREE.Vector3(), vers: null, fin: null };
  });

  // Grande tache de BD qui explose face à la caméra
  const texE = toile(512, 512, (g) => {
    g.fillStyle = '#fff'; g.beginPath(); const R = hasard(21);
    for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.2832, d = i % 2 ? 112 + R() * 26 : 150 + R() * 100; g.quadraticCurveTo(256 + Math.cos(a - 0.05) * 120, 256 + Math.sin(a - 0.05) * 120, 256 + Math.cos(a) * d, 256 + Math.sin(a) * d); } g.fill();
    for (let i = 0; i < 40; i++) { const a = R() * 7, d = 170 + R() * 78; g.beginPath(); g.arc(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 2 + R() * 10, 0, 7); g.fill(); }
  });
  const eclats = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texE, transparent: true, depthWrite: false })); m.visible = false; m.frustumCulled = false; scene.add(m); return { m, t: 9 }; });
  // Morceaux de carrosserie
  const gD = [new RoundedBoxGeometry(0.34, 0.05, 0.2, 2, 0.02), new RoundedBoxGeometry(0.12, 0.09, 0.05, 2, 0.02), new THREE.TorusGeometry(0.09, 0.02, 8, 16)];
  const debris = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(gD[i % 3], new THREE.MeshStandardMaterial({ color: [0xff2f7d, 0xd8d4e2, 0x3a1f78, 0x1c1a22][i % 4], roughness: 0.3, metalness: i % 4 === 1 ? 1 : 0.3 })); m.visible = false; m.castShadow = true; m.frustumCulled = false; scene.add(m); return { m, v: new THREE.Vector3(), t: 0 }; });

  const couche = document.getElementById('mots');
  return {
    uH, emettre,
    eclat(p, couleur, taille) { const e = eclats.reduce((a, b) => (a.t > b.t ? a : b)); e.t = 0; e.k = taille; e.m.material.color.set(couleur); e.m.position.copy(p); e.m.rotation.z = Math.random() * 6; e.r = Math.random() * 6; e.m.visible = true; },
    casser(p, n) { for (const d of debris.slice(0, n)) { d.t = 2.2; d.m.visible = true; d.m.position.copy(p); d.v.set((Math.random() - 0.5) * 9, 3 + Math.random() * 5, (Math.random() - 0.7) * 9); } },
    tirer(de, vers, couleur, fin) { // vers(out) donne la position de la cible à chaque instant
      const b = billes.find((q) => !q.m.visible); if (!b) return null;
      b.de.copy(de); b.vers = vers; b.fin = fin; b.t = 0; b.couleur = couleur;
      vers(b.m.position); b.d = Math.min(0.32, 0.06 + b.m.position.distanceTo(de) / 190);
      b.m.material.color.set(couleur); b.m.material.emissive.set(couleur); b.m.position.copy(de); b.m.visible = true; return b;
    },
    mot(texte, x, y, couleur, gros) {
      const e = document.createElement('div'); e.className = 'mot' + (gros ? ' gros' : ''); e.textContent = texte;
      e.style.cssText = `left:${x}px;top:${y}px;color:${couleur};--r:${(Math.random() * 24 - 12).toFixed(0)}deg`;
      couche.append(e); setTimeout(() => e.remove(), 900);
    },
    maj(dt, vitesse, camera) {
      for (const e of eclats) if (e.m.visible) { e.t += dt; const q = e.t / 0.3; if (q >= 1) { e.m.visible = false; continue; } e.m.position.z += vitesse * dt; e.m.quaternion.copy(camera.quaternion); e.m.rotateZ(e.r); e.m.scale.setScalar(e.k * (0.3 + 0.7 * (1 - (1 - q) ** 4))); e.m.material.opacity = Math.min(1, (1 - q) * 1.8); }
      for (const d of debris) if (d.m.visible) { d.t -= dt; if (d.t <= 0) { d.m.visible = false; continue; } d.v.y -= 14 * dt; d.m.position.addScaledVector(d.v, dt); d.m.position.z += vitesse * dt; d.m.rotation.x += dt * 11; d.m.rotation.y += dt * 8; if (d.m.position.y < 0.06) { d.m.position.y = 0.06; d.v.multiplyScalar(0.45); d.v.y = Math.abs(d.v.y); } }
      const p = new THREE.Vector3();
      for (const b of billes) {
        if (!b.m.visible) continue;
        b.t += dt / b.d;
        if (b.t >= 1) { b.m.visible = false; b.vers(p); b.fin(p); continue; }
        b.vers(p); b.m.position.lerpVectors(b.de, p, b.t); b.m.position.y += Math.sin(b.t * Math.PI) * 0.25; { const w = Math.sin(b.t * 40) * 0.09; b.m.scale.set(1 + w, 1 - w, 1.35 - w); }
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
