// Sons et musique fabriqués en direct. Chaque partie compose un nouveau morceau : pas deux fois le même.
let ctx, maitre, musique, filtreMusique, echo, moteur, filtreMoteur, gainMoteur, bruit, morceau, pas = 0, prochain = 0, muet = false, numero = 0;
const freq = (n) => 440 * 2 ** ((n - 69) / 12), hz = Math.random, choix = (l) => l[Math.floor(hz() * l.length)];

function note(type, f, t, d, v, sortie, f2, coupe, attaque = 0.008) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + attaque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  if (coupe) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(coupe * 1.8, t); q.frequency.exponentialRampToValueAtTime(coupe * 0.6, t + d); o.connect(q).connect(g); } else o.connect(g);
  g.connect(sortie); o.start(t); o.stop(t + d + 0.02); return g;
}
function souffle(t, d, v, f, sortie, type = 'bandpass', f2) {
  const s = ctx.createBufferSource(), g = ctx.createGain(), q = ctx.createBiquadFilter();
  s.buffer = bruit; s.loop = true; q.type = type; q.frequency.setValueAtTime(f, t); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(q).connect(g).connect(sortie); s.start(t, hz() * 0.5); s.stop(t + d + 0.02);
}

// ---- Composition
const STYLES = [ // un style par niveau
  { bpm: [102, 110], cle: [57, 60], mode: [0, 2, 3, 5, 7, 8, 10], lead: 'triangle' },
  { bpm: [112, 118], cle: [54, 57], mode: [0, 2, 3, 5, 7, 9, 10], lead: 'square' },
  { bpm: [120, 128], cle: [52, 55], mode: [0, 2, 3, 5, 7, 8, 10], lead: 'sawtooth' },
];
const SUITES = { couplet: [[0, 5, 2, 6], [0, 3, 5, 4], [0, 6, 5, 6], [0, 2, 3, 5]], refrain: [[5, 6, 0, 2], [5, 2, 6, 0], [3, 5, 0, 6], [2, 6, 3, 5]], pont: [[3, 4, 5, 6], [5, 4, 3, 4], [3, 0, 4, 5]] };
const BASSES = ['x.x.x.x.x.x.x.x.', 'x..x..x.x..x..x.', 'x...x.x...x.x.x.', 'x.xx..x.x.xx..xx', 'x.......x...x...'];
const KICKS = ['x...x...x...x...', 'x.....x.x.....x.', 'x..x..x...x.x...', 'x...x..xx...x.x.'], RYTHMES = ['x..x..x...x.x...', 'x...x.x.x.......', '..x.x..x..x.x.x.', 'x.x...x.x..x....', '....x.x.x.x...x.', 'x.....x...x.....'];
const FORME = ['intro', 'couplet', 'couplet', 'montee', 'refrain', 'refrain', 'pause', 'couplet2', 'montee', 'refrain', 'solo', 'solo', 'pont', 'montee', 'refrain', 'refrain'];
const C = { // instruments présents dans chaque partie
  intro: 'nappe arp', couplet: 'kick caisse charley basse nappe', couplet2: 'kick caisse charley basse lead arp', montee: 'kick basse nappe roule', refrain: 'kick caisse charley ouvert basse nappe lead arp', pause: 'nappe lead', solo: 'kick caisse charley basse nappe lead', pont: 'kick basse nappe arp',
};
function melodie(aigu) { // deux motifs, répétés avec variations : A A' B A''
  const motif = () => { let d = choix([0, 2, 4]); return [...choix(RYTHMES)].map((c, i) => { if (c !== 'x') return null; d += choix([-2, -1, -1, 1, 1, 2, 0]); d = Math.max(-2, Math.min(aigu ? 9 : 7, d)); return i % 8 === 0 ? 2 * Math.round(d / 2) : d; }); };
  const A = motif(), B = motif(), varie = (m) => m.map((n, i) => (n !== null && i > 9 ? n + choix([-1, 1, 2]) : n));
  return [A, varie(A), B, varie(A), A, varie(B), B, motif()];
}
function composer(niveau) {
  const s = STYLES[niveau % 3], M = { ...s, bpm: s.bpm[0] + hz() * (s.bpm[1] - s.bpm[0]), cle: s.cle[0] + Math.floor(hz() * (s.cle[1] - s.cle[0] + 1)), parties: {} };
  for (const n of Object.keys(C)) { const type = n === 'refrain' ? 'refrain' : n === 'pont' || n === 'solo' ? 'pont' : 'couplet'; M.parties[n] = { suite: choix(SUITES[type]), basse: n === 'intro' || n === 'pause' ? BASSES[4] : choix(BASSES), kick: choix(KICKS), mel: melodie(n === 'refrain' || n === 'solo'), arp: choix([[0, 1, 2, 3], [0, 2, 1, 3, 2, 1], [3, 2, 1, 0], [0, 1, 2, 1, 3]]) }; }
  M.parties.couplet2.suite = M.parties.couplet.suite; return M;
}
function sequence() {
  if (!morceau) return; const M = morceau, dp = 60 / M.bpm / 4, deg = (d) => M.cle + M.mode[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
  if (prochain < ctx.currentTime) prochain = ctx.currentTime + 0.05;
  while (prochain < ctx.currentTime + 0.25) {
    const i = pas % 16, mesure = Math.floor(pas / 16), iF = Math.floor(mesure / 4) % FORME.length, nom = FORME[iF], P = M.parties[nom], jeu = C[nom], a = (x) => jeu.includes(x);
    const r = P.suite[mesure % 4], t = prochain + (i % 2 ? dp * 0.08 : 0), accord = [r, r + 2, r + 4, r + 7], fill = mesure % 4 === 3 && i >= 12;
    // une transposition plus haute au dernier refrain
    const hausse = iF >= 14 ? 2 : 0, F = (d, o = 0) => freq(deg(d) + 12 * o + hausse);
    if (a('kick') && P.kick[i] === 'x' && !(fill && i > 13)) { note('sine', 140, t, 0.2, 0.55, musique, 40); souffle(t, 0.015, 0.12, 3000, musique); }
    if (a('caisse') && (i === 4 || i === 12 || (fill && i >= 13))) { souffle(t, 0.17, 0.26, 1700, musique); note('triangle', 210, t, 0.1, 0.16, musique, 120); }
    if (a('charley')) souffle(t, i % 4 === 2 ? 0.07 : 0.03, i % 2 ? 0.035 : 0.07, 8500, musique, 'highpass');
    if (a('ouvert') && i % 4 === 2) souffle(t, 0.16, 0.055, 7000, musique, 'highpass');
    if (fill && i % 2 === 0 && a('charley')) note('sine', 210 - (i - 12) * 30, t, 0.2, 0.3, musique, 70);
    if (a('roule')) { const q = (mesure % 4) * 16 + i, saut = q < 32 ? 4 : q < 48 ? 2 : 1; if (q % saut === 0) souffle(t, 0.07, 0.05 + q * 0.0025, 1500 + q * 40, musique); if (q === 0) souffle(t, dp * 64, 0.0035, 400, echo, 'bandpass', 7000); }
    if (mesure % 4 === 0 && i === 0 && nom === 'refrain') souffle(t, 1.6, 0.16, 5000, musique, 'highpass');
    if (a('basse') && P.basse[i] === 'x') note('sawtooth', F(r, -2) * (i === 14 && hz() < 0.4 ? 1.5 : 1), t, dp * 1.8, 0.24, musique, 0, nom === 'refrain' ? 620 : 380);
    if (a('nappe') && i === 0) for (const d of accord.slice(0, 3)) for (const e of [0.996, 1.004]) note('sawtooth', F(d) * e, t, dp * 17, 0.03, musique, 0, nom === 'intro' || nom === 'montee' ? 700 : 1100, 0.15);
    if (a('arp')) note('triangle', F(accord[P.arp[pas % P.arp.length] % 4], 1), t, dp * 1.6, i % 4 ? 0.035 : 0.06, echo);
    if (a('lead')) { const n = P.mel[mesure % 8][i]; if (n !== null) { const lg = dp * (hz() < 0.3 ? 4 : 2.4); note(M.lead, F(n + (nom === 'refrain' ? r : 0), 1), t, lg, M.lead === 'triangle' ? 0.13 : 0.055, echo, 0, 2600); if (nom === 'refrain') note(M.lead, F(n + r + 2, 1) * 1.003, t, lg, 0.025, echo, 0, 2000); } }
    pas++; prochain += dp;
  }
}

export const audio = {
  get etat() { return { ctx, morceau, pas, maitre }; },
  demarrer(niveau = 0) {
    if (!ctx) {
      ctx = new AudioContext(); maitre = ctx.createGain(); maitre.gain.value = muet ? 0 : 0.7; maitre.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
      filtreMusique = ctx.createBiquadFilter(); filtreMusique.type = 'lowpass'; filtreMusique.frequency.value = 18000; filtreMusique.connect(maitre);
      musique = ctx.createGain(); musique.gain.value = 0.85; musique.connect(filtreMusique);
      echo = ctx.createGain(); const d = ctx.createDelay(1), f = ctx.createGain(); d.delayTime.value = 0.36; f.gain.value = 0.34; echo.connect(musique); echo.connect(d); d.connect(f).connect(d); f.connect(musique);
      bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const b = bruit.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = hz() * 2 - 1;
      filtreMoteur = ctx.createBiquadFilter(); filtreMoteur.type = 'lowpass'; gainMoteur = ctx.createGain(); gainMoteur.gain.value = 0;
      moteur = [1, 1.51].map((r) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.connect(filtreMoteur); o.start(); o.userRatio = r; return o; });
      filtreMoteur.connect(gainMoteur).connect(maitre); setInterval(() => ctx.state === 'running' && sequence(), 60);
    }
    ctx.resume(); morceau = composer(niveau); pas = numero++ ? 64 : 0; prochain = 0; // on ne rejoue l'intro qu'une fois
  },
  regime(v, actif) {
    if (!ctx) return; const t = ctx.currentTime;
    for (const o of moteur) o.frequency.setTargetAtTime((38 + v * 2.3) * o.userRatio, t, 0.1);
    filtreMoteur.frequency.setTargetAtTime(160 + v * 16, t, 0.1); gainMoteur.gain.setTargetAtTime(actif ? 0.06 : 0, t, 0.1);
  },
  ralenti(on) { if (!ctx) return; const t = ctx.currentTime; filtreMusique.frequency.setTargetAtTime(on ? 420 : 18000, t, on ? 0.05 : 0.15); if (on) { note('sine', 150, t, 0.8, 0.35, maitre, 38); souffle(t, 0.7, 0.12, 3000, maitre, 'bandpass', 300); } },
  tir() { if (ctx) { note('square', 620, ctx.currentTime, 0.09, 0.12, maitre, 150); souffle(ctx.currentTime, 0.06, 0.2, 2500, maitre); } },
  vide() { if (ctx) note('square', 180, ctx.currentTime, 0.05, 0.1, maitre, 120); },
  splash(n = 1, gros) { if (!ctx) return; const t = ctx.currentTime; souffle(t, gros ? 0.6 : 0.22, gros ? 0.9 : 0.5, 700, maitre, 'bandpass', 250); note('triangle', 260, t, 0.3, 0.25, maitre, 900); note('sine', freq(76 + Math.min(n, 8) * 2), t + 0.06, 0.2, 0.2, maitre); if (gros) note('sine', 110, t, 0.5, 0.6, maitre, 35); },
  bidon() { if (ctx) [72, 79, 84].forEach((n, i) => note('triangle', freq(n), ctx.currentTime + i * 0.05, 0.16, 0.2, maitre)); },
  klaxon() { if (ctx) for (const d of [0, 0.22]) for (const f of [370, 466]) note('square', f, ctx.currentTime + d, 0.16, 0.05, maitre, 0, 1500); },
  saut() { if (ctx) note('sine', 220, ctx.currentTime, 0.5, 0.25, maitre, 880); },
  choc() { if (ctx) { const t = ctx.currentTime; souffle(t, 0.7, 1, 420, maitre, 'lowpass'); note('sawtooth', 160, t, 0.4, 0.3, maitre, 40); for (let i = 0; i < 6; i++) note('triangle', 1400 + hz() * 2600, t + 0.05 + hz() * 0.5, 0.12, 0.06, maitre); } },
  clic() { if (ctx) note('sine', 700, ctx.currentTime, 0.1, 0.2, maitre, 1100); },
  fin(ok) { if (ctx) (ok ? [60, 64, 67, 72, 76] : [60, 57, 53, 48]).forEach((n, i) => note('triangle', freq(n + 12), ctx.currentTime + i * 0.13, 0.4, 0.25, maitre)); },
  basculerMuet() { muet = !muet; if (maitre) maitre.gain.value = muet ? 0 : 0.7; return muet; },
  pause(p) { if (ctx) p ? ctx.suspend() : ctx.resume(); },
};
