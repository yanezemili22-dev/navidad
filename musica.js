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
