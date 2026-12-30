// Tous les sons sont fabriqués en direct : aucun fichier à télécharger.
let ctx, maitre, musique, moteur, filtreMoteur, gainMoteur, bruit, minuterie, pas = 0, prochain = 0;
let muet = false;
const freq = (n) => 440 * 2 ** ((n - 69) / 12);

function note(type, f, t, d, v, sortie, f2, coupe) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  if (coupe) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = coupe; o.connect(q).connect(g); } else o.connect(g);
  g.connect(sortie); o.start(t); o.stop(t + d + 0.02);
}
function souffle(t, d, v, f, sortie, type = 'bandpass') {
  const s = ctx.createBufferSource(), g = ctx.createGain(), q = ctx.createBiquadFilter();
  s.buffer = bruit; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(q).connect(g).connect(sortie); s.start(t, Math.random() * 0.5, d + 0.02);
}
const ACCORDS = [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]];
function sequence() {
  const dp = 60 / 108 / 4;
  if (prochain < ctx.currentTime) prochain = ctx.currentTime + 0.05;
  while (prochain < ctx.currentTime + 0.25) {
    const a = ACCORDS[Math.floor(pas / 16) % 4], i = pas % 16, t = prochain;
    if (i % 4 === 0) note('sine', 130, t, 0.18, 0.5, musique, 42);
    if (i % 8 === 4) souffle(t, 0.16, 0.22, 1800, musique);
    if (i % 2 === 1) souffle(t, 0.04, 0.07, 8000, musique, 'highpass');
    if (i % 2 === 0) note('sawtooth', freq(a[0] - 12 + (i % 8 === 6 ? 12 : 0)), t, dp * 1.7, 0.2, musique, 0, 420);
    note('square', freq(a[1 + (pas % 3)] + 12), t, dp * 1.4, 0.035, musique, 0, 2200);
    if (i === 0) for (const n of a.slice(1)) for (const e of [0.997, 1.003]) note('sawtooth', freq(n) * e, t, dp * 15, 0.035, musique, 0, 900);
    pas++; prochain += dp;
  }
}

export const audio = {
  demarrer() { // doit être appelé après un appui de l'utilisateur
    if (ctx) { ctx.resume(); return; }
    ctx = new AudioContext(); maitre = ctx.createGain(); maitre.gain.value = muet ? 0 : 0.7;
    maitre.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
    musique = ctx.createGain(); musique.gain.value = 0.5; musique.connect(maitre);
    bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    filtreMoteur = ctx.createBiquadFilter(); filtreMoteur.type = 'lowpass'; gainMoteur = ctx.createGain(); gainMoteur.gain.value = 0;
    moteur = [1, 1.51].map((r) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.connect(filtreMoteur); o.start(); o.userRatio = r; return o; });
    filtreMoteur.connect(gainMoteur).connect(maitre);
    minuterie = setInterval(() => ctx.state === 'running' && sequence(), 60);
  },
  regime(v, actif) {
    if (!ctx) return; const t = ctx.currentTime;
    for (const o of moteur) o.frequency.setTargetAtTime((38 + v * 2.3) * o.userRatio, t, 0.1);
    filtreMoteur.frequency.setTargetAtTime(160 + v * 16, t, 0.1); gainMoteur.gain.setTargetAtTime(actif ? 0.07 : 0, t, 0.1);
  },
  tir() { if (ctx) { note('square', 620, ctx.currentTime, 0.09, 0.12, maitre, 150); souffle(ctx.currentTime, 0.06, 0.2, 2500, maitre); } },
  splash(n = 1) { if (!ctx) return; const t = ctx.currentTime; souffle(t, 0.22, 0.5, 700, maitre); note('triangle', 260, t, 0.3, 0.25, maitre, 900); note('sine', freq(76 + Math.min(n, 8) * 2), t + 0.06, 0.2, 0.2, maitre); },
  choc() { if (ctx) { souffle(ctx.currentTime, 0.5, 0.9, 300, maitre, 'lowpass'); note('sawtooth', 160, ctx.currentTime, 0.4, 0.3, maitre, 40); } },
  clic() { if (ctx) note('sine', 700, ctx.currentTime, 0.1, 0.2, maitre, 1100); },
  fin(ok) { if (ctx) (ok ? [60, 64, 67, 72, 76] : [60, 57, 53, 48]).forEach((n, i) => note('triangle', freq(n + 12), ctx.currentTime + i * 0.13, 0.4, 0.25, maitre)); },
  basculerMuet() { muet = !muet; if (maitre) maitre.gain.value = muet ? 0 : 0.7; return muet; },
  pause(p) { if (ctx) p ? ctx.suspend() : ctx.resume(); },
};
