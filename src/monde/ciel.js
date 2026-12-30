// Ciel, soleil, lumières, skyline et mer.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { Pate, hasard } from './geo.js';
import { uBend, GLSL_COURBE } from './courbure.js';

const ECHANTILLON = `
uniform sampler2D uCiel; uniform float uCap;
vec3 ciel(vec3 d) {
  float c = cos(uCap), s = sin(uCap);
  d.xz = vec2(c * d.x - s * d.z, s * d.x + c * d.z);
  return texture2D(uCiel, vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5)).rgb;
}`;

export function creerCiel(renderer, scene) {
  const cible = new THREE.WebGLRenderTarget(4096, 2048, { type: THREE.HalfFloatType, depthBuffer: false });
  cible.texture.mapping = THREE.EquirectangularReflectionMapping;
  cible.texture.wrapS = THREE.RepeatWrapping;
  const c = () => ({ value: new THREE.Color() });
  // Le ciel est calculé une seule fois par niveau : gratuit ensuite pour le téléphone
  const peinture = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: {
      zenith: c(), milieu: c(), horizon: c(), soleil: c(), nuage: c(), ombreNuage: c(), brume: c(),
      hauteurSoleil: { value: 0 }, tailleSoleil: { value: 0 }, eclatSoleil: { value: 0 }, etoiles: { value: 0 },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
    varying vec2 vUv;
    uniform vec3 zenith, milieu, horizon, soleil, nuage, ombreNuage, brume;
    uniform float hauteurSoleil, tailleSoleil, eclatSoleil, etoiles;
    float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<6;i++){ s += a*n(p); p = mat2(1.6,1.2,-1.2,1.6)*p; a *= .5; } return s; }
    void main(){
      float phi = (vUv.x - .5) * 6.2831853, th = (vUv.y - .5) * 3.14159265;
      vec3 d = vec3(cos(phi)*cos(th), sin(th), sin(phi)*cos(th));
      vec3 S = normalize(vec3(-0.07, hauteurSoleil, -1.));
      float y = max(d.y, 0.), mu = max(dot(d, S), 0.);
      vec3 col = mix(horizon, milieu, smoothstep(0., .26, y));
      col = mix(col, zenith, smoothstep(.16, .75, y));
      col += soleil * (pow(mu, 6.) * .16 + pow(mu, 40.) * .35 + pow(mu, 350.) * .8) * min(eclatSoleil / 6., 1.);
      vec2 g = floor(vUv * vec2(1400., 700.)); float e = h(g + 7.);
      float pt = smoothstep(.45, .0, length(fract(vUv * vec2(1400., 700.)) - .5));
      col += step(.9965, e) * pt * etoiles * smoothstep(.08, .4, y) * (1. + 3. * h(g));
      float disque = smoothstep(tailleSoleil, tailleSoleil * .88, acos(clamp(dot(d, S), -1., 1.)));
      col = mix(col, soleil * eclatSoleil, disque);
      // Nuages étirés, éclairés par le soleil
      vec2 p = d.xz / (y + .16);
      float f = fbm(p * vec2(.75, 1.7) + 4.), f2 = fbm(p * vec2(.75, 1.7) + 4. + vec2(.02, .12));
      float dens = smoothstep(.47, .78, f) * smoothstep(.015, .12, y);
      float bord = clamp((f - f2) * 7. + .45, 0., 1.);
      vec3 cn = mix(ombreNuage, nuage, bord) + soleil * pow(mu, 10.) * bord * .9;
      col = mix(col, cn, dens * .82);
      float bas = fbm(vec2(phi * 5., d.y * 60.));
      col = mix(col, ombreNuage * .7 + horizon * .35, smoothstep(.52, .7, bas) * smoothstep(.0, .03, y) * smoothstep(.17, .07, y) * .5);
      col = mix(brume, col, smoothstep(-.005, .045, d.y));
      gl_FragColor = vec4(col, 1.);
    }`,
  });
  const quad = new FullScreenQuad(peinture);
  const pmrem = new THREE.PMREMGenerator(renderer);
  let env;

  const uCiel = { value: cible.texture }, uCap = { value: 0 }, uTemps = { value: 0 }, uDist = { value: 0 };
  const uBrume = { value: new THREE.Color() }, uDens = { value: 0.004 };

  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { uCiel, uCap },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vD; ${ECHANTILLON} void main(){ gl_FragColor = vec4(ciel(normalize(vD)), 1.); }`,
  }));
  dome.renderOrder = 1; // après le reste : on ne peint que le ciel visible
  dome.frustumCulled = false;
  scene.add(dome);

  // Mer : vrai reflet du ciel, déformé par les vagues
  const mer = new THREE.Mesh(
    new THREE.PlaneGeometry(800, 700, 24, 90).rotateX(-Math.PI / 2).translate(-431, -0.35, -320),
    new THREE.ShaderMaterial({
      uniforms: { uCiel, uCap, uTemps, uDist, uBrume, uDens, uBend },
      vertexShader: `varying vec3 vP, vB; ${GLSL_COURBE}
        void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; w = courbe(w); vB = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vP, vB; uniform float uTemps, uDist, uDens; uniform vec3 uBrume; ${ECHANTILLON}
        void main(){
          vec2 p = vec2(vP.x, vP.z - uDist); float t = uTemps;
          vec3 v = vB - cameraPosition; float L = length(v); v /= L;
          vec2 g = vec2(0.);
          g += vec2(.35,.94) * cos(dot(p, vec2(.35,.94)) * .55 + t * 1.1) * .5;
          g += vec2(-.6,.8) * cos(dot(p, vec2(-.6,.8)) * 1.1 + t * 1.7) * .45;
          g += vec2(.9,.43) * cos(dot(p, vec2(.9,.43)) * 2.3 - t * 2.1 + sin(p.y * .4)) * .4;
          g += vec2(.1,-1.) * cos(p.y * 4.7 + sin(p.x * 1.3 + t) * 1.5 + t * 2.6) * .35;
          vec3 N = normalize(vec3(g.x * .1, 1., g.y * .16));
          vec3 r = reflect(v, N); r.y = abs(r.y) + .01;
          float fr = .06 + .94 * pow(1. - max(dot(-v, N), 0.), 4.);
          vec3 fond = mix(vec3(.02,.2,.26), vec3(.01,.06,.14), smoothstep(-34., -90., vP.x)) * (.5 + uBrume);
          vec3 col = mix(fond, min(ciel(r), vec3(5.)), fr);
          float rive = -31. - vP.x + sin(p.y * .12 + t * .5) * 1.4 + sin(p.y * .5) * .4;
          float ecume = smoothstep(.9, .0, abs(rive - 1.6 - sin(t * .7) * 1.2)) + .6 * smoothstep(.5, .0, abs(rive - 6. + sin(t * .6) * 1.5));
          col = mix(col, vec3(1.,.93,.92) * (.35 + uBrume), clamp(ecume, 0., 1.) * .75);
          float f = 1. - exp(-uDens * uDens * L * L * .35);
          gl_FragColor = vec4(mix(col, uBrume, f), 1.);
        }`,
    }),
  );
  mer.frustumCulled = false; mer.renderOrder = 0.5;
  scene.add(mer);

  // Skyline lointaine et voiliers
  const lointain = new THREE.Group();
  const r = hasard(5), tours = new Pate(), lum = new Pate();
  for (let i = 0; i < 70; i++) {
    const a = 0.1 + r() * 1.7, R = 480 + r() * 90, l = 12 + r() * 16, h = 22 + r() * r() * 95;
    const x = Math.sin(a) * R, z = -Math.cos(a) * R;
    const ton = 0.75 + r() * 0.5;
    tours.boite(x, h / 2 - 12, z, l, h, l, 0xffffff, ton);
    if (r() < 0.4) tours.boite(x, h - 6, z, l * 0.5, 14, l * 0.5, 0xffffff, ton);
    if (r() < 0.3) tours.boite(x, h + 4, z, 0.8, 24, 0.8, 0xffffff, ton);
    for (let k = 0; k < 12; k++) {
      lum.quad(1.3, 1.6, x * 0.965 + (r() - 0.5) * l * 0.8, r() * (h - 14), z * 0.965, -a, r() < 0.8 ? 0xffc98a : 0x8ae0ff, 1.6);
    }
  }
  const matTours = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const matLum = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  matTours.userData.droit = matLum.userData.droit = true;
  const bateaux = new Pate();
  for (const [a, R, t] of [[-0.2, 330, 1], [-0.33, 260, 0.9], [-0.55, 300, 1.1], [-0.09, 420, 1.3], [-0.8, 220, 1]]) {
    const x = Math.sin(a) * R, z = -Math.cos(a) * R;
    bateaux.boite(x, 0.4, z, 9 * t, 1.5, 2, 0x3a2038);
    const v = new THREE.Shape([[0, 0], [0, 13 * t], [5 * t, 0]].map((p) => new THREE.Vector2(...p)));
    bateaux.add(new THREE.ShapeGeometry(v).translate(x, 1.8, z), 0xffc9a8);
    const f = new THREE.Shape([[-0.5, 1], [-0.5, 11 * t], [-4 * t, 1]].map((p) => new THREE.Vector2(...p)));
    bateaux.add(new THREE.ShapeGeometry(f).translate(x, 1.8, z), 0xff8f8a);
  }
  const matB = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide });
  matB.userData.droit = true;
  lointain.add(tours.mesh(matTours, false), lum.mesh(matLum, false), bateaux.mesh(matB, false));
  scene.add(lointain);

  // Mouettes
  const mouettes = [];
  const gAile = new THREE.BufferGeometry();
  gAile.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.3, 0, 0, 0.3, 1.3, 0.12, 0.1, 1.3, 0.12, 0.1, 0, 0, 0.3, 0, 0, -0.3], 3));
  const matM = new THREE.MeshBasicMaterial({ color: 0x5a3550, side: THREE.DoubleSide, fog: false });
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Group(), a = new THREE.Mesh(gAile, matM), b = new THREE.Mesh(gAile, matM);
    b.rotation.y = Math.PI; m.add(a, b); m.userData = { a, b, p: i * 1.7 };
    a.frustumCulled = b.frustumCulled = false;
    scene.add(m); mouettes.push(m);
  }

  const hemi = new THREE.HemisphereLight();
  const soleil = new THREE.DirectionalLight();
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048);
  Object.assign(soleil.shadow.camera, { left: -26, right: 26, top: 34, bottom: -16, near: 1, far: 170 });
  soleil.shadow.bias = -0.0006; soleil.shadow.normalBias = 0.05;
  soleil.target.position.set(0, 0, -16);
  const appoint = new THREE.DirectionalLight(0xffc4d8, 1);
  appoint.position.set(3, 6, 10);
  scene.add(hemi, soleil, soleil.target, appoint);
  scene.fog = new THREE.FogExp2(0xffffff, 0.004);

  return {
    soleil,
    appliquer(a) {
      for (const [k, u] of Object.entries(peinture.uniforms)) {
        if (u.value.isColor) u.value.set(a[k]); else u.value = a[k];
      }
      renderer.setRenderTarget(cible); quad.render(renderer); renderer.setRenderTarget(null);
      env?.dispose();
      env = pmrem.fromEquirectangular(cible.texture);
      scene.environment = env.texture; scene.environmentIntensity = a.env;
      scene.fog.color.set(a.brume); scene.fog.density = a.densite;
      uBrume.value.set(a.brume); uDens.value = a.densite;
      hemi.color.set(a.ciel); hemi.groundColor.set(a.solRefl); hemi.intensity = a.forceCiel;
      soleil.color.set(a.lumiere); soleil.intensity = a.forceLumiere; appoint.intensity = a.appoint;
      matTours.color.set(a.tours); matLum.color.setScalar(a.fenetres); matB.color.set(a.brume);
      renderer.toneMappingExposure = a.exposition;
    },
    maj(t, dist, capRoute, camera) {
      uTemps.value = t; uDist.value = dist; uCap.value = capRoute;
      dome.position.copy(camera.position);
      lointain.rotation.y = capRoute;
      const az = -0.45 - capRoute;
      soleil.position.set(Math.sin(az) * 60, 30, -16 - Math.cos(az) * 60);
      mouettes.forEach((m, i) => {
        const p = m.userData.p;
        m.position.set(-16 - i * 4 + Math.sin(t * 0.3 + p) * 9, 13 + (i % 4) * 3 + Math.sin(t * 0.7 + p), -55 - i * 8 + Math.cos(t * 0.23 + p) * 15);
        m.rotation.y = Math.sin(t * 0.3 + p);
        const w = Math.sin(t * 7 + p) * 0.5;
        m.userData.a.rotation.z = w; m.userData.b.rotation.z = -w;
      });
    },
  };
}
