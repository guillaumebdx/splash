import './monde/courbure.js';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { uBend, courber, virage, cap } from './monde/courbure.js';
import { creerCiel } from './monde/ciel.js';
import { creerVille } from './monde/ville.js';
import { creerMoto } from './moto.js';
import { creerVoitures, VOIES } from './voitures.js';
import { creerObstacles, NOMS } from './obstacles.js';
import { creerPassants, PEINTURES } from './passants.js';
import { creerEffets } from './effets.js';
import { creerControles } from './controles.js';
import { audio } from './audio.js';
import { NIVEAUX } from './niveaux.js';

const $ = (id) => document.getElementById(id);
const { clamp, lerp } = THREE.MathUtils;
const MOTS = ['SPLASH !', 'SPLOTCH !', 'POUET !', 'OUPS !', 'BIM !', 'RELOOKÉ !', 'TOUT NEUF !'];

// ---------- Rendu
const renderer = new THREE.WebGLRenderer({ canvas: $('jeu'), antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.debug.checkShaderErrors = import.meta.env.DEV;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(66, 1, 0.2, 1200);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 2 }));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.34, 0.5, 1.15);
{ const s = bloom.setSize.bind(bloom); bloom.setSize = (l, h) => s(l / 2, h / 2); } // la lueur est floue : une demi-taille suffit
composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(new OutputPass());

const ciel = creerCiel(renderer, scene);
const ville = creerVille(scene, Math.min(8, renderer.capabilities.getMaxAnisotropy()));
const moto = creerMoto(scene);
const voitures = creerVoitures(scene);
const obstacles = creerObstacles(scene, voitures);
const passants = creerPassants(scene);
const effets = creerEffets(scene);

// La qualité baisse toute seule si le téléphone fatigue
const QUALITES = [{ dpr: 2 }, { dpr: 1.6 }, { dpr: 1.25 }, { dpr: 1, bloom: false }, { dpr: 0.8, bloom: false, ombres: false }];
let qualite = 0, lent = 0, tQ = 0, nQ = 0;
function taille() {
  const q = QUALITES[qualite], l = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio, q.dpr);
  renderer.setPixelRatio(dpr); renderer.setSize(l, h, false); composer.setPixelRatio(dpr); composer.setSize(l, h);
  bloom.enabled = q.bloom !== false; ciel.soleil.castShadow = q.ombres !== false;
  camera.aspect = l / h; effets.uH.value = h * dpr;
}
addEventListener('resize', taille);

// ---------- État du jeu
let choisi = 0, ouvert = 0;
try { ouvert = clamp(Number(localStorage.getItem('splash-niveau')) || 0, 0, NIVEAUX.length - 1); } catch { /* stockage bloqué */ }
const j = { ecran: 'chargement', role: 'pilote', enPause: false, dist: 0, depart: 0, x: 1.5, vx: 0, vitesse: 20, vie: 100, touches: 0, score: 0, combo: 0, invincible: 0, visX: 0.2, visY: 0.1, recharge: 0, autoTir: 1, secousse: 0, voieAuto: 1.5, peinture: 30, temps: 100, y: 0, vy: 0, cine: null, derniereCine: 0, bloque: false };
const RESERVOIR = 40, BIDON = 8;
const niveau = () => NIVEAUX[choisi];
const ecran = (e) => { j.ecran = e; document.body.dataset.ecran = e; };

function charger(i) { choisi = i; const a = niveau().ambiance; ciel.appliquer(a); ville.appliquer(a); }

let tAstuce;
function astuce(t, d = 3200) { $('astuce').textContent = t; $('astuce').classList.add('actif'); clearTimeout(tAstuce); tAstuce = setTimeout(() => $('astuce').classList.remove('actif'), d); }

// Distance avant le blocage (négative si on est dedans), ou null
const versBlocage = () => { const o = obstacles.actuel; return o && j.dist < o.s + o.longueur ? o.s - j.dist : null; };

function changerRole(r) {
  if (j.ecran !== 'jeu' || j.enPause || j.cine) return;
  const ds = versBlocage();
  if (!r && j.role === 'pilote' && ds !== null && ds < 38) { astuce('Passe d’abord le blocage !', 1500); return; }
  j.role = r ?? (j.role === 'pilote' ? 'tireur' : 'pilote'); document.body.dataset.role = j.role;
  $('role-texte').textContent = j.role === 'pilote' ? 'Passer au tir' : 'Reprendre le guidon';
  audio.clic(); j.voieAuto = j.x;
  const tactile = matchMedia('(pointer: coarse)').matches;
  if (j.role === 'pilote') astuce(tactile ? 'Glisse ton pouce pour tourner' : 'Flèches pour tourner, E pour passer au tir');
  else astuce(tactile ? 'Vise avec le joystick, maintiens TIR' : 'Flèches pour viser, Espace pour tirer');
}

function demarrer() {
  audio.demarrer(choisi); audio.ralenti(false); pleinEcran();
  Object.assign(j, { depart: j.dist, x: 1.5, vx: 0, vitesse: 18, vie: 100, touches: 0, score: 0, combo: 0, invincible: 0, recharge: 0, secousse: 0, enPause: false, visX: 0.2, visY: 0.1, peinture: 30, temps: niveau().temps, y: 0, vy: 0, cine: null, derniereCine: temps, bloque: false });
  obstacles.demarrer(j.dist, niveau().longueur); delete document.body.dataset.cine;
  voitures.vider(j.dist); passants.vider(j.dist); ecran('jeu'); changerRole('pilote'); hud();
}

function mettrePause() {
  if (j.ecran !== 'jeu') return;
  j.enPause = true; audio.pause(true); ecran('fin');
  $('fin-titre').textContent = 'Pause'; $('fin-texte').textContent = `${niveau().nom} : ${j.touches} sur ${niveau().objectif}`; $('etoiles').innerHTML = ''; $('suite').textContent = 'Reprendre';
}
function finir(gagne, raison) {
  finCine(); ecran('fin'); obstacles.vider(); audio.fin(gagne); j.gagne = gagne;
  const n = niveau(), dernier = choisi === NIVEAUX.length - 1;
  const et = gagne ? 1 + (j.vie >= 50) + (j.touches >= n.objectif * 1.5) : 0;
  if (gagne && !dernier && ouvert < choisi + 1) { ouvert = choisi + 1; try { localStorage.setItem('splash-niveau', ouvert); } catch { /* stockage bloqué */ } }
  $('fin-titre').textContent = gagne ? 'Ville repeinte !' : raison;
  $('fin-texte').textContent = `${j.touches} cibles sur ${n.objectif}, ${j.score} points.`;
  $('etoiles').innerHTML = [0, 1, 2].map((i) => `<svg viewBox="0 0 24 24" class="${i < et ? 'ok' : ''}"><path d="M12 1.5l3.2 6.9 7.5.9-5.5 5.2 1.4 7.4L12 18.2 5.4 21.9l1.4-7.4L1.3 9.3l7.5-.9z"/></svg>`).join('');
  $('suite').textContent = gagne && !dernier ? 'Niveau suivant' : 'Rejouer';
}
function menu() {
  finCine(); ecran('menu'); obstacles.vider(); j.enPause = false; audio.pause(false);
  $('niveaux').innerHTML = '';
  NIVEAUX.forEach((n, i) => {
    const b = document.createElement('button'); b.disabled = i > ouvert; b.className = i === choisi ? 'choisi' : '';
    b.append(`${i + 1}. ${n.nom}`); const s = document.createElement('small'); s.textContent = i > ouvert ? 'Verrouillé' : `${n.objectif} cibles`; b.append(s);
    b.onclick = () => { charger(i); audio.clic(); menu(); }; $('niveaux').append(b);
  });
}
$('jouer').onclick = demarrer; $('pause').onclick = mettrePause; $('retour').onclick = menu;
$('son').onclick = () => { $('son').textContent = audio.basculerMuet() ? 'Son : coupé' : 'Son : activé'; };
$('suite').onclick = () => {
  if (j.enPause) { j.enPause = false; audio.pause(false); ecran('jeu'); return; }
  if (j.gagne && choisi < NIVEAUX.length - 1) charger(choisi + 1);
  demarrer();
};
// Le jeu se joue en paysage
const portrait = matchMedia('(orientation: portrait) and (max-width: 700px)');
portrait.addEventListener('change', () => { if (portrait.matches) mettrePause(); });
function pleinEcran() { // Android tourne tout seul ; l'iPhone ne le permet pas, un message demande de tourner
  if (!matchMedia('(pointer: coarse)').matches || !document.documentElement.requestFullscreen) return;
  document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (document.hidden) mettrePause(); });

const controles = creerControles({ surRole: () => changerRole(), surPause: () => (j.enPause ? $('suite').onclick() : mettrePause()) });

// ---------- Tir
const dirP = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), pointVise = new THREE.Vector3(0, 1.5, -30);
function ecranDe(q, out) { passants.centre(q, out); courber(out).project(camera); return out; }

function toucher(q, idx, p) {
  if (!q.actif || q.touche) return;
  passants.toucher(q, idx); j.touches++; j.combo++; j.tCombo = 3;
  const gain = 100 * Math.min(5, 1 + Math.floor(j.combo / 3)); j.score += gain;
  const gros = j.cine?.q === q; dirP.set(0, 0.35, -1);
  effets.emettre(p, PEINTURES[idx], gros ? 130 : 60, gros ? 5 : 6, gros ? 0.13 : 0.22, 1.1, 1.1, null); effets.emettre(p, PEINTURES[idx], gros ? 70 : 25, 7, gros ? 0.1 : 0.16, 1, 1.1, dirP);
  effets.eclat(p, PEINTURES[idx], gros ? 2.3 : 2.8); audio.splash(j.combo, gros);
  if (gros) { j.cine.impact = true; j.cine.ti = 0; j.score += 200; navigator.vibrate?.(40); }
  v2.copy(p); courber(v2).project(camera);
  const css = '#' + new THREE.Color(PEINTURES[idx]).getHexString();
  effets.mot(MOTS[Math.floor(Math.random() * MOTS.length)], (gros ? 0.24 : clamp((v2.x + 1) / 2, 0.2, 0.74)) * innerWidth, (gros ? 0.42 : clamp((1 - v2.y) / 2, 0.3, 0.7)) * innerHeight, css, gros || j.combo % 3 === 0);
  if (j.touches === niveau().objectif) { astuce('Objectif atteint ! Tiens jusqu’au bout'); }
}
function lancer(q, point) {
  const idx = Math.floor(Math.random() * PEINTURES.length);
  moto.bouche(v1); moto.tir(); audio.tir(); effets.emettre(v1, PEINTURES[idx], 4, 1.5, 0.09, 0.2);
  if (q) {
    const b = effets.tirer(v1, (o) => passants.centre(q, o), PEINTURES[idx], (p) => toucher(q, idx, p));
    // De temps en temps : ralenti, la caméra suit la bille jusqu'à la cible
    const z = q.g.position.z, ds = versBlocage();
    if (b && j.role === 'tireur' && z < -17 && z > -45 && (ds === null || ds > 70) && (j.forceCine || (j.touches > 1 && temps - j.derniereCine > 12 && Math.random() < 0.45))) {
      b.d = 0.25; q.surpris = true; j.forceCine = false; lancerCine({ type: 'balle', q, b, cote: -Math.sign(q.x) });
    }
  }
  else {
    const c = point.clone(), d0 = j.dist;
    effets.tirer(v1, (o) => { o.copy(c); o.z += j.dist - d0; return o; }, PEINTURES[idx], (p) => effets.emettre(p, PEINTURES[idx], 14, 3, 0.17, 0.6));
  }
}
function plusProche(rayon) {
  let mieux = null, dMin = rayon;
  for (const q of passants.liste) {
    if (!q.actif || q.touche) continue;
    const z = q.g.position.z; if (z > -3 || z < -55) continue;
    ecranDe(q, v2); if (Math.abs(v2.x) > 0.88) continue;
    const d = Math.hypot((v2.x - j.visX) * camera.aspect, v2.y - j.visY);
    if (d < dMin + 1.2 / -z) { dMin = d; mieux = q; }
  }
  return mieux;
}
let verrou = null; const avant = new THREE.Vector2();
function modeTireur(dt, c) {
  const vit = 1.55 * (verrou ? 0.6 : 1), courbeJ = (v) => v * Math.abs(v) ** 0.4;
  j.visX = clamp(j.visX + (courbeJ(c.viseeX) * vit * dt) / Math.max(0.6, camera.aspect), -0.9, 0.9);
  j.visY = clamp(j.visY - courbeJ(c.viseeY) * vit * dt, -0.35, 0.5);
  j.tVise = c.viseeX || c.viseeY ? 0.7 : (j.tVise || 0) - dt; // l'aide ne marche que si on vise vraiment
  if (j.tVise <= 0) { // sans appui, le viseur revient doucement vers la route
    const k = 1 - Math.exp(-dt * 1.6); j.visX = lerp(j.visX, 0, k); j.visY = lerp(j.visY, 0.02, k);
  }
  const q = plusProche(j.tVise > 0 ? 0.065 : 0.02);
  if (q) { // aide : le viseur accompagne la cible
    ecranDe(q, v2);
    if (q === verrou && j.tVise > 0) { j.visX = clamp(j.visX + (v2.x - avant.x) * 0.85 + (v2.x - j.visX) * dt * 2.5, -0.9, 0.9); j.visY = clamp(j.visY + (v2.y - avant.y) * 0.85 + (v2.y - j.visY) * dt * 2.5, -0.35, 0.5); }
    avant.set(v2.x, v2.y); passants.centre(q, pointVise);
  } else {
    v2.set(j.visX, j.visY, 0.5).unproject(camera).sub(camera.position).normalize();
    const d = v2.y < -0.02 ? Math.min(55, -camera.position.y / v2.y) : 55;
    pointVise.copy(camera.position).addScaledVector(v2, d);
    const zz = Math.max(0, -pointVise.z); pointVise.x -= uBend.value.x * zz * zz; pointVise.y += uBend.value.y * zz * zz;
  }
  verrou = q;
  $('viseur').classList.toggle('verrou', !!q);
  $('viseur').style.transform = `translate(${((j.visX + 1) / 2) * innerWidth}px,${((1 - j.visY) / 2) * innerHeight}px)`;
  if (c.tir && j.recharge <= 0) {
    j.recharge = 0.26;
    if (j.peinture > 0) { j.peinture--; lancer(q, pointVise); if (!j.peinture) astuce('Plus de peinture ! Prends le guidon et ramasse des bidons', 4000); }
    else { audio.vide(); if (temps - (j.tVide || 0) > 4) { j.tVide = temps; astuce('Réservoir vide ! Prends le guidon', 2500); } }
  }
}
function tirAuto(dt) { // quand on conduit, l'équipier tire seul, mais moins bien
  let q = null;
  for (const o of passants.liste) if (o.actif && !o.touche && o.g.position.z < -9 && o.g.position.z > -42 && (!q || o.g.position.z > q.g.position.z)) q = o;
  if (q) passants.centre(q, pointVise); else pointVise.set(j.x + 4, 1.8, -25);
  j.autoTir -= dt;
  if (q && j.autoTir <= 0) {
    j.autoTir = 0.8 + Math.random() * 0.6;
    if (Math.random() < 0.42) lancer(q); else { v2.copy(pointVise); v2.x += Math.random() * 3 - 1.5; v2.y = 0.2; lancer(null, v2); }
  }
}

// ---------- Conduite
function piloteAuto(dt) {
  let mieux = j.voieAuto, cout = Infinity;
  for (const x of [1.5, 4.5, -1.5]) {
    let c = Math.abs(x - j.x) * 4 + (x < 0 ? 45 : 0);
    for (const o of voitures.liste) {
      if (!o.actif) continue;
      const ds = o.s - j.dist, portee = o.v < 0 ? 95 : 42;
      if (ds > -5 && ds < portee && Math.abs(o.x - x) < 1.9) c += (portee - ds) * (o.v < 0 ? 2 : 2.5);
    }
    if (c < cout) { cout = c; mieux = x; }
  }
  j.voieAuto = mieux;
  const devant = voitures.liste.some((o) => o.actif && Math.abs(o.x - j.x) < 1.7 && o.s - j.dist > 0 && o.s - j.dist < 13);
  const ds = versBlocage(), max = ds === null ? 99 : Math.sqrt(Math.max(0, 2 * 9 * (ds - 11)));
  if (ds !== null && ds < 12 && !j.bloque) { j.bloque = true; audio.klaxon(); astuce('Le pilote auto est bloqué ! Prends le guidon', 6000); }
  return { tourner: clamp((mieux - j.x) * 0.55, -1, 1), frein: devant, max };
}
// ---------- Cinématiques : on renvoie la vitesse du temps (1 = normal)
function lancerCine(c) { j.cine = { t: 0, ti: 0, impact: false, coupe: true, ...c }; document.body.dataset.cine = c.type; audio.ralenti(true); }
function finCine() {
  const c = j.cine; if (!c) return; j.cine = null; delete document.body.dataset.cine; audio.ralenti(false); j.coupe = true; j.derniereCine = temps;
  if (c.q) c.q.surpris = false; if (c.type === 'choc') j.invincible = 1.6;
  if (c.fatal && j.ecran === 'jeu') finir(false, 'Moto en miettes');
}
function majCine(dt) {
  const c = j.cine; if (!c) return 1; c.t += dt;
  if (c.type === 'choc') { if (c.t >= c.d) { finCine(); return 1; } return c.t < 0.09 ? 0.05 : 0.34; }
  if (!c.impact) { if (c.t > 2) { finCine(); return 1; } return 0.3; }
  c.ti += dt; if (c.ti > 1.25) { finCine(); return 1; } return c.ti < 0.1 ? 0.1 : 0.42;
}
function accident(ox, degats, auto) {
  j.vie = Math.max(0, j.vie - degats); j.vitesse *= 0.45; j.secousse = 1; j.combo = 0; const sens = Math.sign(j.x - ox) || 1; j.vx = sens * 3;
  if (auto) { auto.choc = 1; auto.cote = -sens; auto.frole = true; } if (obstacles.actuel) obstacles.actuel.touche = true;
  audio.choc(); navigator.vibrate?.(120); v1.set(clamp((j.x + ox) / 2, j.x - 0.7, j.x + 0.7), 0.8, -0.8);
  effets.emettre(v1, 0xffb040, 90, 9, 0.06, 0.6, 3); effets.emettre(v1, 0xfff0c0, 30, 5, 0.12, 0.35, 3); effets.casser(v1, j.vie <= 0 ? 14 : 8); if (j.vie <= 0) for (const c of PEINTURES) effets.emettre(v1.set(j.x, 1.2, 0), c, 35, 7, 0.16, 1.2);
  $('degats').classList.remove('actif'); void $('degats').offsetWidth; $('degats').classList.add('actif');
  effets.mot(j.vie <= 0 ? 'CRAAASH !' : ['CRAC !', 'BONK !', 'AÏE !'][Math.floor(Math.random() * 3)], innerWidth * 0.22, innerHeight * 0.42, '#ffd84d', true);
  lancerCine({ type: 'choc', d: j.vie <= 0 ? 1.9 : 1.35, sens, cote: sens, fatal: j.vie <= 0 });
}
function chocs() {
  if (j.cine) return;
  const solide = j.invincible <= 0 && obstacles.heurte(j.x, j.y, j.dist);
  if (solide) { accident(solide.x, 20); return; }
  for (const o of voitures.liste) {
    if (!o.actif) continue;
    const dx = Math.abs(o.x - j.x), ds = Math.abs(o.s - j.dist);
    if (dx < 1.25 && ds < o.long + 0.75 && j.invincible <= 0 && j.y < 1.2) {
      accident(o.x, j.role === 'tireur' ? 12 : o.v < 0 ? 30 : 20, o); return;
    } else if (!o.frole && dx < 2.1 && ds < 1.5 && j.role === 'pilote' && j.vitesse > 18) {
      o.frole = true; j.score += 50; effets.mot('FRÔLÉ +50', innerWidth / 2, innerHeight * 0.55, '#25e6ff');
    }
  }
}

function hud() {
  const n = niveau();
  $('vie').style.transform = `scaleX(${j.vie / 100})`; $('vie').closest('.jauge').classList.toggle('bas', j.vie <= 30);
  $('touches').textContent = j.touches; $('objectif').textContent = `/ ${n.objectif}`; $('score').textContent = j.score;
  $('combo').textContent = j.combo >= 3 ? `x${Math.min(5, 1 + Math.floor(j.combo / 3))}` : '';
  $('peinture').style.transform = `scaleX(${j.peinture / RESERVOIR})`; $('peinture').closest('.jauge').classList.toggle('bas', j.peinture <= 5);
  const s = Math.max(0, Math.ceil(j.temps)); $('chrono').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('chrono').classList.toggle('urgent', s <= 15);
  document.body.toggleAttribute('data-appel', j.role === 'tireur' && (j.bloque || !j.peinture));
  $('trajet').style.transform = `scaleX(${clamp((j.dist - j.depart) / n.longueur, 0, 1)})`;
}

// ---------- Caméra
const camPos = new THREE.Vector3(1.5, 2.6, 6), camVise = new THREE.Vector3(1.5, 1.4, -8), pA = new THREE.Vector3(), pB = new THREE.Vector3(), cp = new THREE.Vector3(), cv = new THREE.Vector3();
function placerCamera(dt, t, sec) {
  const large = camera.aspect > 0.8; let fov = large ? 52 : 66;
  const c = j.cine;
  if (c?.type === 'balle') {
    passants.centre(c.q, pA); pA.y += c.impact ? (c.q.pivot.position.y - 0.9) * 0.95 : 0; courber(pA);
    if (!c.impact) { // derrière la bille
      pB.copy(c.b.m.position); courber(pB); cv.copy(pA).sub(pB).normalize(); cp.copy(pB).addScaledVector(cv, -1.15); cp.x += c.cote * 0.3; cp.y += 0.26; cv.lerpVectors(pB, pA, 0.55); fov = lerp(42, 24, Math.min(1, c.t / 0.8));
    } else { const a = c.cote * (0.35 + c.ti * 0.55), r = 2.9 + c.ti * 1.5; cp.set(pA.x + Math.sin(a) * r, Math.max(0.6, pA.y * 0.8), pA.z + Math.cos(a) * r); cv.copy(pA); fov = 46; }
  } else if (c?.type === 'choc') {
    const q = c.t / c.d, a = c.cote * (0.7 + q * 1.15), r = (c.fatal ? 7 : 5.5) - Math.sin(q * Math.PI) * 0.7;
    cp.set(clamp(j.x + Math.sin(a) * r, -8.2, 8.2), 0.8 + q * 0.7, Math.cos(a) * r); cv.set(j.x, 1.35 + Math.sin(q * Math.PI) * (c.fatal ? 1.1 : 0.3), -0.1); fov = 50;
  } else if (j.ecran === 'menu' || j.ecran === 'chargement') {
    const a = 0.32 + Math.sin(t * 0.22) * 0.34;
    cp.set(j.x + Math.sin(a) * 4.7, 1.55, Math.cos(a) * 4.7); cv.set(j.x + (large ? -0.6 : 0), 1.65, -2.5); fov = large ? 46 : 60;
  } else if (j.role === 'tireur') {
    const l = -j.visX * 0.3;
    cp.set(j.x * 0.95 + 0.42, 2.8, 4.1); cv.set(cp.x - Math.sin(l) * 20, 1.7 + j.visY * 1.5, cp.z - Math.cos(l) * 20);
  } else { cp.set(j.x * 0.88, 2.65, 5.1); cv.set(j.x * 0.92 + virage(j.dist) * 900, 1.45, -10); fov += clamp((j.vitesse - 18) * 0.45, 0, 9); }
  const k = c?.coupe || j.coupe || c?.type === 'balle' ? 1 : 1 - Math.exp(-dt * 7); if (c) c.coupe = false; j.coupe = false;
  camPos.lerp(cp, k); camVise.lerp(cv, k); camera.position.copy(camPos);
  if (sec > 0) { camera.position.x += Math.sin(t * 71) * 0.16 * sec; camera.position.y += Math.sin(t * 93) * 0.13 * sec; }
  camera.lookAt(camVise); if (!c) camera.rotateZ(-j.vx * 0.004); else if (c.type === 'choc') camera.rotateZ(c.cote * 0.07);
  camera.fov = lerp(camera.fov, fov, k); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}

// ---------- Boucle
let temps = 0;
function avancer(reel) {
  const dt = reel * majCine(reel); temps += dt;
  const joue = j.ecran === 'jeu', n = niveau(), c = controles.lire();
  const auto = !joue || j.role === 'tireur' ? piloteAuto(dt) : null;
  const tourner = auto ? auto.tourner : c.tourner, frein = auto ? auto.frein : c.frein;
  const but = frein ? (auto ? 12 : 9) : joue ? n.vitesse * (j.role === 'tireur' ? 0.82 : 1) : 17;
  // Blocage : on ralentit en passant, et on annonce ce qui arrive
  const ds = joue ? versBlocage() : null, o = obstacles.actuel; let vmax = auto?.max ?? 99;
  if (ds !== null && !auto && ds < 22) vmax = o.nom === 'travaux' ? 22 : 18;
  if (ds !== null && ds < 125 && !o.annonce) { o.annonce = true; astuce(j.role === 'tireur' ? `${NOMS[o.nom].split('!')[0]}! Prends le guidon` : NOMS[o.nom], 3500); }
  if (joue && o && !o.fait && j.dist > o.s + o.longueur) { o.fait = true; const net = !o.touche; j.score += net ? 500 : 200; effets.mot(net ? 'PASSAGE PARFAIT +500' : 'PASSÉ +200', innerWidth / 2, innerHeight * 0.42, '#25e6ff', net); audio.bidon(); }
  if (j.role === 'pilote') j.bloque = false;
  j.vitesse = Math.max(0, j.vitesse + clamp(Math.min(but, vmax) - j.vitesse, -26 * dt, 10 * dt));
  // Tremplin et saut
  if (joue && obstacles.tremplin(j.x, j.dist)) { const q = clamp((j.dist - o.s - 0.4) / 5, 0, 1); j.y = q * q * 0.75 + q * 0.6; j.vy = 5.6; j.vitesse = Math.max(j.vitesse, 20); if (!o.saut) { o.saut = true; audio.saut(); } }
  else if (j.y > 0 || j.vy > 0) { if (j.vy === 5.6 && j.role === 'pilote') { j.score += 300; effets.mot('SAUT ! +300', innerWidth * 0.27, innerHeight * 0.55, '#ffd84d', true); } j.vy -= 14 * dt; j.y += j.vy * dt; if (j.y <= 0) { j.y = 0; j.vy = 0; j.secousse = 0.45; } }
  j.dist += j.vitesse * dt;
  const derive = auto ? 0 : -virage(j.dist) * j.vitesse * 28;
  j.vx = lerp(j.vx, tourner * 8.5 + derive, 1 - Math.exp(-dt * 7));
  j.x += j.vx * dt; if (Math.abs(j.x) > 5.4) { j.x = Math.sign(j.x) * 5.4; j.vx = 0; }
  j.invincible -= dt; j.recharge -= dt; j.secousse = Math.max(0, j.secousse - dt * 2.4);
  if (j.combo && (j.tCombo -= dt) < 0) j.combo = 0;

  uBend.value.x = virage(j.dist);
  ville.maj(j.dist, !!j.cine || j.ecran !== 'jeu'); obstacles.maj(temps, j.dist); voitures.maj(dt, j.dist, joue ? n.voitures : 0.5, obstacles.actuel); passants.maj(dt, temps, j.dist);
  moto.maj(dt, temps, { x: j.x, y: j.y, choc: j.cine?.type === 'choc' ? { p: j.cine.t / j.cine.d, sens: j.cine.sens, fatal: j.cine.fatal } : null, vitesse: j.vitesse, inclinaison: clamp(j.vx * 0.05 + virage(j.dist) * 110, -0.55, 0.55), frein, invincible: joue ? j.invincible : 0 });
  placerCamera(reel, temps, j.secousse);
  if (joue) {
    if (j.cine) { if (j.cine.q) passants.centre(j.cine.q, pointVise); } else if (j.role === 'tireur') modeTireur(dt, c); else tirAuto(dt);
    chocs();
    const b = obstacles.ramasser(j.x, j.y, j.dist); if (b) { j.peinture = Math.min(RESERVOIR, j.peinture + BIDON); audio.bidon(); effets.emettre(v1.set(j.x, 0.8, -0.6), PEINTURES[Math.floor(Math.random() * 5)], 22, 4, 0.14, 0.6); effets.mot('+ PEINTURE', innerWidth * 0.3, innerHeight * 0.7, '#ff7ac8'); }
    j.temps -= dt; if (j.temps <= 0 && !j.cine && j.ecran === 'jeu') finir(false, 'Trop tard !');
    if (j.ecran === 'jeu' && j.dist - j.depart >= n.longueur) finir(j.touches >= n.objectif, 'Pas assez de peinture');
    hud();
  } else pointVise.set(j.x + 5, 2, -22);
  moto.viser(pointVise, dt); effets.maj(dt, j.vitesse, camera);
  ciel.maj(temps, j.dist, cap(j.dist), camera);
  audio.regime(j.vitesse, joue);
}

let precedent = 0;
function image(ms) {
  const brut = (ms - precedent) / 1000; precedent = ms;
  const dt = clamp(brut, 0, 0.05);
  if (!j.enPause && !portrait.matches) avancer(dt);
  composer.render(dt);
  if (brut < 0.25) { tQ += brut; nQ++; }
  if (tQ > 2.5) { lent = tQ / nQ > 1 / 42 ? lent + 1 : 0; if (lent >= 2 && qualite < QUALITES.length - 1) { qualite++; lent = 0; taille(); } tQ = 0; nQ = 0; }
}

taille(); charger(ouvert); menu(); avancer(0.016);
renderer.setAnimationLoop(image);

// Accès pour les tests automatiques, uniquement en développement
if (import.meta.env.DEV) window.jeu = { j, avancer, obstacles, audio, accident, versBlocage, controles, voitures, passants, renderer, camera, charger, demarrer, changerRole, finir, VOIES, get qualite() { return qualite; } };
