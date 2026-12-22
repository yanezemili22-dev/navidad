import * as T from 'three';
const PI = Math.PI, sen = Math.sin, cos = Math.cos, cl = (a, b, x) => Math.max(a, Math.min(b, x)), sua = x => { x = cl(0, 1, x); return x * x * (3 - 2 * x); };
const elas = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * cos(x * 13);
const P = (g, x = 0, y = 0, z = 0) => { const p = g.userData.p0; g.position.set(p.x + x, p.y + y, p.z + z); };
const TRAZOS = [[2.3, 2.3], [1.85, 2.75], [1.42, 3.2], [.98, 3.65], [.55, 4.1]];
const corazon = a => [.62 * sen(a) ** 3, .05 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))];

export const PREPARA = {
  5(m) {
    const pts = []; for (let i = 0; i <= 80; i++) { const [x, y] = corazon(i / 80 * 2 * PI); pts.push(new T.Vector3(1.35 + x, -1.72 + y, .1)); }
    const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, .06, 6), h = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#ff5a6e', roughness: .6 })); g.setDrawRange(0, 0); m.mod.add(h); m.trazo = h;
  },
  8(m) {
    m.G.nieve.visible = false; const n = 90, h = new T.InstancedMesh(new T.SphereGeometry(.042, 6, 5), new T.MeshStandardMaterial({ color: '#fff', roughness: .5, emissive: '#fff', emissiveIntensity: .25 }), n);
    m.copos = Array.from({ length: n }, () => ({ a: Math.random() * 6.28, r: Math.sqrt(Math.random()), z: Math.random(), v: .5 + Math.random() * .6 })); m.nieve = h; m.mod.add(h); m.ztv = 0;
  }
};
const M4 = new T.Matrix4();

export const MUEVE = [
  (g, t, m, e, dt) => { g.tren.rotation.z = t * .75; g.cabeza.rotation.set(sen(t * 1.3) * .05, sen(t * 2.2) * .09, sen(t * .9) * .16); g.oso.scale.z = 1 + sen(t * 4.4) * .012; const s = 1 + .07 * sen(t * 4.4); g.est.scale.set(s, s, s); g.est.rotation.y = sen(t * 2.2) * .12; },
  (g, t) => {
    const u = (t + 10.2) % 13, bor = u < .5 ? 1 - sua(u / .5) : 0; let i = -1, f = 0;
    for (let k = 0; k < 5; k++) { const q = cl(0, 1, (u - .7 - k * 1.25) / 1.05), s = Math.max(bor, u < .5 ? bor : q); g['tr' + k].scale.x = Math.max(.001, s); g['tr' + k].position.x = u < .5 ? 0 : -TRAZOS[k][0] / 2 * (1 - q); g['tr' + k].visible = s > .01; if (q > 0 && q < 1) { i = k; f = q; } }
    const w = i < 0 ? 0 : 1; if (w) { const [an, z] = TRAZOS[i], x = -an / 2 + an * f; g.pincel.position.lerp(new T.Vector3(x, .4, z + sen(f * 18) * .05), .35); } else g.pincel.position.lerp(new T.Vector3(...(u > 7 ? [.95, .1 + sen(t * 2) * .05, 3.1] : [-1.1, .3, 2.3])), .1);
    const s = u < .5 ? bor : elas((u - 7.1) / 1.1); g.est.scale.setScalar(Math.max(.001, s)); g.paleta.rotation.z = sen(t * 1.4) * .05; g.paleta.position.z = g.paleta.userData.p0.z + sen(t * 1.9) * .05;
  },
  (g, t, m, e) => { for (let i = 0; i < 9; i++) g['p0' + i].rotation.z = i * .105 * sen(t * .7) * (1 + e * .5); g.est.rotation.z = t * 1.4; P(g.est, 0, 0, -.16 * (1 - cos(t * 1.1)) / 2); g.brazo.rotation.z = g.brazo.rotation.z; },
  (g, t, m, e, dt) => {
    m.wh = (m.wh || 0) + ((e > .6 ? Math.min(.62, e * .2) : 0) - (m.wh || 0)) * Math.min(1, dt * 4); const w = m.wh + sen(t * 9) * .004, r = t * 4.2, p = g.moto.userData.p0; g.moto.rotation.y = -w;
    for (const k of ['rd', 'rt']) { const q = g[k].userData.p0, x = q.x - p.x, z = q.z - p.z; g[k].position.set(p.x + x * cos(w) - z * sen(w), q.y, p.z + x * sen(w) + z * cos(w)); g[k].rotation.y = r; }
  },
  (g, t, m) => {
    const w = t * 3.1, R = .5, L = 1.75, zc = 1.35; g.crank.rotation.x = w; g.fan.rotation.x = -w * .8; g.gorro.rotation.z = sen(t * 5) * .05; g.gorro.position.z = g.gorro.userData.p0.z + Math.abs(sen(w * 1.5)) * .06;
    [25, 145, 265].forEach((a0, i) => { const a = a0 * PI / 180, b = a - w, y0 = R * sen(a), y = R * sen(b), z = zc + R * cos(b), r = g['rod' + i]; r.position.y = y; r.position.z = z; r.rotation.x = Math.asin(y / L) - Math.asin(y0 / L); g['pis' + i].position.z = z + Math.sqrt(L * L - y * y); const f = Math.max(0, cos(b)) ** 8; m.mats['buj' + i].emissiveIntensity = .25 + 2.4 * f; g['chispa' + i].scale.setScalar(1 + .35 * f); });
  },
  (g, t, m) => {
    for (let i = 0; i < 7; i++) P(g['cr' + i], 0, 0, .55 * Math.max(0, sen(t * 3 - i * .62)) ** 2); for (let i = 0; i < 6; i++) P(g['cq' + i], 0, 0, .55 * Math.max(0, sen(t * 3 - i * .62 - 1.2)) ** 2);
    P(g.est, 0, 0, .55 * Math.max(0, sen(t * 3 - 3 * .62)) ** 2); g.est.rotation.z = sen(t * 1.5) * .5;
    const u = (t % 7) / 4.6, f = cl(0, 1, u), [x, y] = corazon(f * 2 * PI); P(g.lapiz, x, -.1 + y, .04 + (u > 1 ? .3 * sua((u - 1) * 4) : 0)); g.lapiz.rotation.y = sen(t * 11) * .05 * (u < 1); if (m.trazo) m.trazo.geometry.setDrawRange(0, Math.floor(f * 160) * 36);
  },
  (g, t) => {
    for (let k = 0; k < 3; k++) { const u = cl(0, 1, ((t * .5 + k * .33) % 1) * 1.6); g['pag' + k].rotation.y = -PI * sua(u); g['pag' + k].visible = u > 0 && u < 1; }
    for (let k = 0; k < 3; k++) P(g['lib' + k], 0, -.6 * sua(sen(t * .9 + k * 2.1) * 1.6 - .5)); g.pop.scale.z = 1 + .05 * sen(t * 3); g.pop.rotation.z = sen(t * .8) * .35;
  },
  (g, t, m) => {
    const u = (t + 2.4) % 10, ab = u < 6.6 ? elas((u - .15) / 1.2) : 1 - sua((u - 6.6) / .9), te = u < 6.9 ? 1 - Math.exp(-9 * Math.max(0, u)) : 1 - sua((u - 7.4) / .5), sac = u > 8.1 ? sen(u * 40) * .018 : 0;
    const s = Math.max(.02, ab); g.arbolito.scale.setScalar(s); g.arbolito.rotation.z = t * .9; g.est.position.z = g.arbolito.userData.p0.z + 3.3 * s; g.est.scale.setScalar(s); g.est.rotation.z = -t * 1.6; g.tapa.rotation.x = (68 * PI / 180) * (1 - te) + sac; if (m.u > u) m.pop = true; m.u = u;
  },
  (g, t, m, e, dt) => {
    g.mono.rotation.z = sen(t * 2.4) * .12; g.mono.position.z = g.mono.userData.p0.z + Math.abs(sen(t * 2.4)) * .1; if (!m.copos) return; const f = Math.min(1, e / 3);
    m.copos.forEach((c, i) => { c.z += (f * .9 - .1 * c.v) * dt; c.a += dt * (.25 + f * 5); if (c.z < 0) c.z = 1; if (c.z > 1) c.z = f > .05 ? .98 : 0; const z = -1.35 + 3.4 * c.z, R = Math.sqrt(Math.max(0, 2.12 ** 2 - z * z)) * c.r; M4.makeTranslation(R * cos(c.a), R * sen(c.a), 3.15 + z); m.nieve.setMatrixAt(i, M4); }); m.nieve.instanceMatrix.needsUpdate = true;
  },
  (g, t, m, e, dt) => {
    m.fl = m.fl === undefined ? 9 : m.fl + dt; if (e > 2.6 && !m.ya) { m.fl = 0; m.ya = true; } if (e < .5) m.ya = false;
    for (let i = 0; i < 6; i++) { const q = elas((m.fl - i * .16) / 1.4); g['flor' + i].scale.setScalar(Math.max(.02, q * (1 + .035 * sen(t * 2.3 + i)))); g['flor' + i].rotation.z = sen(t * 1.1 + i * 1.3) * .1; }
    for (let i = 0; i < 2; i++) { const a = t * (i ? -.55 : .7) + (i ? .3 : 3.7), r = 2.25 + .2 * sen(t * 1.3 + i), x = r * cos(a), y = r * sen(a), z = 3.7 + i * .7 + .45 * sen(t * 1.7 + i * 2), al = sen(t * 13 + i) * .85, rz = a + (i ? PI : 0); for (const s of ['', 'I', 'D']) { const q = g[`mar${i}${s}`]; q.position.set(x, y, z); q.rotation.order = 'ZYX'; q.rotation.set(.35, s === 'I' ? al : s === 'D' ? -al : 0, rz); q.scale.setScalar(1.25); } }
  },
  (g, t, m) => { g.car.rotation.z = t * .65; for (let k = 0; k < 6; k++) { const q = g['ren' + k]; q.rotation.z = t * .65; q.position.z = .3 * (sen(k * 2.1 + t * 2.4) - sen(k * 2.1)); } g.est.rotation.z = t * 1.5; m.mats.focoC.emissiveIntensity = .7 + .5 * sen(t * 6); }
];
