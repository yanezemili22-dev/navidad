const N = { G3: 55, C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, C5: 72 };
const M = [['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', .5], ['E4', 4], ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', .5], ['F4', 1], ['E4', 1], ['E4', 1], ['E4', .5], ['E4', .5], ['E4', 1], ['D4', 1], ['D4', 1], ['E4', 1], ['D4', 2], ['G4', 2],
  ['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', .5], ['E4', 4], ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', .5], ['F4', 1], ['E4', 1], ['E4', 1], ['E4', .5], ['E4', .5], ['G4', 1], ['G4', 1], ['F4', 1], ['D4', 1], ['C4', 4]];
const B = ['C4', 'C4', 'C4', 'C4', 'F4', 'C4', 'D4', 'G3', 'C4', 'C4', 'C4', 'C4', 'F4', 'C4', 'G3', 'C4'];
let ctx, vol, reloj, i = 0, prox = 0, beat = 0;
const hz = m => 440 * 2 ** ((m - 69) / 12);
function campana(m, t, g, d = 1.6) {
  [[1, 1], [2, .28], [3.01, .16], [5.4, .07]].forEach(([k, a], n) => { const o = ctx.createOscillator(), e = ctx.createGain(); o.frequency.value = hz(m) * k; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g * a, t + .004); e.gain.exponentialRampToValueAtTime(.0001, t + d / (1 + n * .7)); o.connect(e).connect(vol); o.start(t); o.stop(t + d); });
}
function sigue() {
  while (prox < ctx.currentTime + .4) {
    const [n, d] = M[i], T = .3; campana(N[n] + 12, prox, .16);
    if (beat % 4 === 0) { const b = N[B[(beat / 4) % B.length]]; campana(b - 12, prox, .1, 2.4); campana(b, prox + T, .05); campana(b + 7, prox + 2 * T, .05); campana(b, prox + 3 * T, .05); }
    prox += d * T; beat += d; i = (i + 1) % M.length; if (!i) { prox += 1.2; beat = 0; }
  }
}
export function toca() { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); vol = ctx.createGain(); vol.gain.value = .8; vol.connect(ctx.destination); } ctx.resume(); if (!reloj) { prox = ctx.currentTime + .15; reloj = setInterval(sigue, 120); } }
export function volumen(si) { if (vol) vol.gain.setTargetAtTime(si ? .8 : 0, ctx.currentTime, .08); }
export function brillo() { if (ctx) [72, 76, 79, 84, 88].forEach((m, k) => campana(m + 12, ctx.currentTime + k * .07, .07, 1.2)); }
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
export function despierta() { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); vol = ctx.createGain(); vol.gain.value = .8; vol.connect(ctx.destination); } ctx.resume(); }
function roce(t, d, f, g) { const n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (let k = 0; k < n; k++) x[k] = (Math.random() * 2 - 1) * Math.sin(Math.PI * k / n) ** 1.5; const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), e = ctx.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .8; e.gain.value = g; s.connect(q).connect(e).connect(vol); s.start(t); }
export function efecto(n) {
  if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime + .01;
  if (n === 'rompe') { roce(t, .09, 2600, .5); [79, 84, 91].forEach((m, k) => campana(m, t + .08 + k * .06, .08, 1.3)); }
  if (n === 'corta') for (let k = 0; k < 6; k++) roce(t + k * .21, .15, 4200, .16);
  if (n === 'dobla') [0, .18, .55, .75, 1.2, 1.6].forEach((d, k) => roce(t + d, .2, 1500 + k * 180, .3));
  if (n === 'listo') [72, 76, 79, 84].forEach((m, k) => campana(m, t + k * .08, .1, 1.6));
}
