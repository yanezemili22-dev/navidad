import * as T from 'three';
const S = 6.75, PI = Math.PI, W = 9.6, H = 6.6, Q = new T.Vector3(.87, 0, 4.045), C0 = new T.Vector3(S / 2, S / 2, S / 2);
const cl = x => Math.max(0, Math.min(1, x)), sua = x => { x = cl(x); return x * x * x * (x * (6 * x - 15) + 10); }, sal = x => 1 - (1 - cl(x)) ** 3, mez = (a, b, u) => a + (b - a) * u;
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const plana = (pts, uvs) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))), g = new T.ShapeGeometry(s); if (uvs) { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, ...uvs(p.getX(i), p.getY(i))); } return g; };
const XB = 0, XL = 6.35, XF = 13.1, XR = 19.85, XT = 26.6, PW = 27.94, PH = 21.59, YF = 6.75, YT = 13.5, YK = 20.25, F = 3.4, tp = .45;
const CORTE = [[XB, YF], [.35, YF - F], [XL - tp, YF - F], [XL - .06, YF], [XL + .06, YF], [XL + tp, YF - F], [XF - tp, YF - F], [XF, YF - .25], [XF, 0], [XR, 0], [XR, YF - .25], [XR + tp, YF - F], [XT - tp, YF - F], [XT, YF], [PW, YF + .45], [PW, YT - .45], [XT, YT], [XT - tp, YT + F], [XR + tp, YT + F], [XR, YT + .25], [XR, YK], [XR - .5, PH - .1], [XF + .5, PH - .1], [XF, YK], [XF, YT + .25], [XF - tp, YT + F], [XL + tp, YT + F], [XL, YT], [XB, YT]];
const SOBRAS = [
  [[0, PH], [0, YT], [XL, YT], [XL + tp, YT + F], [XF - tp, YT + F], [XF, YT + .25], [XF, YK], [XF + .5, PH]],
  [[PW, PH], [XR - .5, PH], [XR, YK], [XR, YT + .25], [XR + tp, YT + F], [XT - tp, YT + F], [XT, YT], [PW, YT - .45]],
  [[0, 0], [XF, 0], [XF, YF - .25], [XF - tp, YF - F], [XL + tp, YF - F], [XL + .06, YF], [XL - .06, YF], [XL - tp, YF - F], [.35, YF - F], [0, YF]],
  [[PW, 0], [PW, YF + .45], [XT, YF], [XT - tp, YF - F], [XR + tp, YF - F], [XR, YF - .25], [XR, 0]]
];
const TINTE = { front: 1, right: 1, top: 1, left: .863, back: .93, bot: .9 };

export class Entrada {
  constructor({ esc, r, i, foco, textura, texto, suena, chispas }) {
    Object.assign(this, { esc, r, foco, texto, suena, chispas }); this.p = 0; this.t = -1; this.h = 0; this.fin = false; this.apura = 1; this.az = 0; this.el = 0; this.zoom = 1.06; this.mira = Q.clone(); this.dicho = 0;
    this.g = new T.Group(); esc.add(this.g); this.haceSobre(r); this.haceHoja(i, textura);
  }
  haceSobre(r) {
    const s = this.sobre = new T.Group(); s.position.copy(Q); s.rotation.x = PI / 2; this.g.add(s); const uv = (x, y) => [(x + W / 2) / W, (y + H / 2) / H], papel = '#f6e6c4', oro = '#ffc83d';
    const forro = lienzo(512, 352, (x, w, h) => { const c = new T.Color(r.fondo).lerp(new T.Color('#ffffff'), .12); x.fillStyle = `#${c.getHexString()}`; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,241,214,.55)'; x.lineWidth = 3; x.lineCap = 'round'; for (let a = 0; a < 9; a++) for (let b = 0; b < 7; b++) { const px = a * 64 + (b % 2) * 32, py = b * 58 + 6; for (let k = 0; k < 3; k++) { const q = k * PI / 3 + .3; x.beginPath(); x.moveTo(px - 11 * Math.cos(q), py - 11 * Math.sin(q)); x.lineTo(px + 11 * Math.cos(q), py + 11 * Math.sin(q)); x.stroke(); } } });
    const M = o => new T.MeshStandardMaterial({ roughness: .85, emissive: o.map ? '#ffffff' : o.color, emissiveMap: o.map || null, emissiveIntensity: .34, ...o }), pon = (g, m, z, y = 0) => { const q = new T.Mesh(g, m); q.position.set(0, y, z); q.receiveShadow = q.castShadow = true; return q; };
    const rect = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]]; s.add(pon(plana(rect, uv), M({ map: forro }), -.1));
    const cara = lienzo(1536, 1056, (x, w, h) => {
      x.fillStyle = papel; x.fillRect(0, 0, w, h); const c = [w / 2, h * .545], lado = (a, b, k) => { x.fillStyle = k; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.lineTo(...c); x.fill(); }; lado([0, 0], [0, h], '#efdcb4'); lado([w, 0], [w, h], '#ecd8ae'); lado([0, h], [w, h], '#f8eacb'); x.strokeStyle = 'rgba(120,80,30,.28)'; x.lineWidth = 4; for (const a of [[0, h], [w, h]]) { x.beginPath(); x.moveTo(...a); x.lineTo(...c); x.stroke(); }
      x.fillStyle = '#14402b'; x.textAlign = 'center'; let f = 190; do { x.font = `800 ${f}px BG, sans-serif`; f -= 4; } while (x.measureText(r.nombre).width > w * .62); x.fillText(r.nombre, w / 2, h * .92);
    });
    s.add(pon(plana([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [0, -.3], [-W / 2, H / 2]], uv), M({ map: cara }), .1));
    const pt = [[-W / 2, 0], [0, -H / 2 - .45], [W / 2, 0]], b = this.solapa = new T.Group(); b.position.set(0, H / 2, .18); s.add(b);
    b.add(pon(plana(pt), M({ color: '#fbeecf', side: T.FrontSide }), 0)); b.add(pon(plana(pt, (x, y) => [(x + W / 2) / W, y / H + 1]), M({ map: forro, side: T.BackSide }), 0));
    const R = 1.02, zig = [[0, R * 1.02], [.13, .62], [-.12, .3], [.1, -.05], [-.13, -.4], [.09, -.7], [0, -R * 1.02]], ra = a => R * (1 + .045 * Math.sin(a * 5 + 1) + .03 * Math.sin(a * 9));
    const bulto = lienzo(256, 256, (x, w) => { x.fillStyle = '#777'; x.fillRect(0, 0, w, w); x.strokeStyle = '#ddd'; x.lineWidth = 9; x.beginPath(); x.arc(w / 2, w / 2, 88, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 128px BG, sans-serif'; x.fillText(r.nombre[0], w / 2, w / 2 + 8); }); bulto.colorSpace = T.NoColorSpace;
    const marca = lienzo(256, 256, (x, w) => { x.fillStyle = '#b5162c'; x.fillRect(0, 0, w, w); x.strokeStyle = '#d43a4c'; x.lineWidth = 9; x.beginPath(); x.arc(w / 2, w / 2, 88, 0, 7); x.stroke(); x.fillStyle = '#ffd9a8'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 128px BG, sans-serif'; x.fillText(r.nombre[0], w / 2, w / 2 + 8); });
    const cera = new T.MeshPhysicalMaterial({ map: marca, bumpMap: bulto, bumpScale: 3, roughness: .38, clearcoat: .7, clearcoatRoughness: .25 }); this.sello = new T.Group(); this.sello.position.set(0, -.42, .24); s.add(this.sello);
    this.mitad = [1, -1].map(l => { const p = []; for (let k = 0; k <= 26; k++) { const a = PI / 2 - l * PI * k / 26; p.push(new T.Vector2(ra(a) * Math.cos(a), ra(a) * Math.sin(a))); } zig.slice(1, -1).reverse().forEach(z => p.push(new T.Vector2(...z))); const g = new T.ExtrudeGeometry(new T.Shape(p), { depth: .12, bevelThickness: .09, bevelSize: .06, bevelSegments: 3, curveSegments: 1 }), q = g.attributes.position, u = g.attributes.uv; for (let k = 0; k < q.count; k++) u.setXY(k, q.getX(k) / 2.3 + .5, q.getY(k) / 2.3 + .5); const m = new T.Mesh(g, cera); m.castShadow = true; m.userData.l = l; this.sello.add(m); return m; });
    const anillo = (a, b, o) => new T.Mesh(new T.RingGeometry(a, b, 72), new T.MeshBasicMaterial({ color: oro, side: T.DoubleSide, transparent: true, opacity: o, depthWrite: false })); this.aro = anillo(1.36, 1.54, 1); this.aro.rotation.z = PI / 2; this.aro.scale.y = -1; this.aro.position.z = .3; this.aro.geometry.setDrawRange(0, 0); this.eco = anillo(1.2, 1.27, .6); this.eco.position.z = .28; this.sello.add(this.aro, this.eco);
    const halo = lienzo(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,226,150,1)'); g.addColorStop(.4, 'rgba(255,200,90,.45)'); g.addColorStop(1, 'rgba(255,190,70,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }); this.halo = new T.Mesh(new T.PlaneGeometry(26, 26), new T.MeshBasicMaterial({ map: halo, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); this.halo.rotation.x = PI / 2; this.halo.position.set(Q.x, 1.4, Q.z + 1.5); this.g.add(this.halo);
  }
  haceHoja(i, textura) {
    const P = this.hoja = new T.Group(), N = new T.Group(); P.position.copy(Q); N.position.set(-Q.x, 0, -Q.z); P.add(N); this.g.add(P); this.pz = []; const rev = new T.MeshBasicMaterial({ color: '#e7dfcf', side: T.BackSide });
    const malla = (pts, tex, uv, tinte = 1) => { const g = plana(pts, uv), G = new T.Group(), m = new T.MeshBasicMaterial({ map: tex || null, color: '#fff', side: T.FrontSide }); m.userData.k = tinte; G.add(new T.Mesh(g, m), new T.Mesh(g, rev)); G.rotation.x = PI / 2; G.userData.m = m; return G; };
    const cua = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], cara = (n, x0, y0) => malla(cua(x0, y0, x0 + S, y0 + S), textura(n), (x, y) => [(x - x0) / S, (y - y0) / S], TINTE[n]);
    const bis = (padre, x, z, eje, sg, a, b, extra = 0) => { const G = new T.Group(); G.position.set(x, 0, z); padre.add(G); this.pz.push({ G, eje, sg, a, b, extra }); return G; }, pega = (G, ...m) => m.forEach(q => { G.add(q); this.pz[this.pz.length - 1].m = q.userData.m; });
    N.add(cara('front', 0, 0)); const L = bis(N, 0, 0, 'z', -1, 4.9, 5.7); pega(L, cara('left', -S, 0));
    const B = bis(L, -S, 0, 'z', -1, 5.5, 6.25); pega(B, malla(cua(-6.35, 0, 0, S), textura('back'), (x, y) => [1 + x / S, y / S], TINTE.back)); pega(bis(B, 0, 0, 'x', 1, 5.3, 5.9, .06), malla([[-6, -F], [-tp, -F], [-.06, 0], [-6.35, 0]]));
    const Rr = bis(N, S, 0, 'z', 1, 5, 5.8); pega(Rr, cara('right', 0, 0)); pega(bis(Rr, S, 0, 'z', 1, 5.4, 6, .07), malla([[0, 0], [1.34, .45], [1.34, S - .45], [0, S]]));
    for (const [Z, x0] of [[L, -S], [Rr, 0]]) { pega(bis(Z, 0, .03, 'x', 1, 5.2, 5.9, .05), malla([[x0 + tp, -F], [x0 + S - tp, -F], [x0 + S - .03, 0], [x0 + .03, 0]])); pega(bis(Z, 0, S - .03, 'x', -1, 5.3, 6, .09), malla([[x0 + .03, 0], [x0 + S - .03, 0], [x0 + S - tp, F], [x0 + tp, F]])); }
    pega(bis(N, 0, 0, 'x', 1, 6.1, 6.8), cara('bot', 0, -S)); const A = bis(N, 0, S, 'x', -1, 6.45, 7.2); pega(A, cara('top', 0, 0)); pega(bis(A, 0, S, 'x', -1, 6.2, 6.9, .05), malla([[0, 0], [S, 0], [S - .5, 1.24], [.5, 1.24]]));
    this.sob = SOBRAS.map((p, k) => { const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]), m = new T.Mesh(plana(p.map(q => [q[0] - c[0], q[1] - c[1]])), new T.MeshBasicMaterial({ color: '#fffdf8', side: T.DoubleSide, transparent: true })); m.rotation.x = PI / 2; const G = new T.Group(); G.add(m); G.position.set(c[0] - XF, 0, c[1] - YF); G.userData = { p: G.position.clone(), d: [[-1, 1], [1, 1], [-1, -1], [1, -1]][k], m: m.material }; N.add(G); return G; });
    const via = new T.CurvePath(), v = CORTE.map(([x, y]) => new T.Vector3(x - XF, -.05, y - YF)); v.forEach((a, k) => via.add(new T.LineCurve3(a, v[(k + 1) % v.length]))); this.via = via; const mk = (c, r, o) => new T.Mesh(new T.TubeGeometry(via, 520, r, 5, true), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o })); this.linea = mk('#ffb21e', .085, 1); this.guia = mk('#7d857f', .025, .8); this.linea.geometry.setDrawRange(0, 0); N.add(this.linea, this.guia);
    this.chispa = new T.Mesh(new T.PlaneGeometry(3.2, 3.2), this.halo.material.clone()); this.chispa.rotation.x = PI / 2; this.chispa.visible = false; N.add(this.chispa); P.visible = false;
  }
  toque(d) { if (this.t < 0) { if (d < 280) this.p = Math.min(1, this.p + .3); } else this.apura = 2.4; }
  rompe() { this.t = 0; this.suena('rompe'); this.chispas(new T.Vector3(Q.x, -1, Q.z - .4)); if (navigator.vibrate) navigator.vibrate([20, 40, 60]); }
  di(n, a, b) { if (this.dicho < n) { this.dicho = n; this.texto(a, b || ''); return true; } }
  paso(dt, aprieta, rapido) {
    this.h += dt; const h = this.h;
    if (this.t < 0) {
      this.p = aprieta ? this.p + dt / 1.05 : Math.max(0, this.p - dt * .45); const p = cl(this.p), n = sal(h / .9); this.sobre.position.z = Q.z - (1 - n) * 9 + Math.sin(h * 1.6) * .12; this.sobre.rotation.z = Math.sin(h * 1.1) * .018 + (1 - n) * .25; this.aro.geometry.setDrawRange(0, Math.floor(72 * p) * 6);
      const e = (h * .7) % 1; this.eco.scale.setScalar(1 + e * .4); this.eco.material.opacity = p > .02 ? 0 : .7 * (1 - e); this.sello.position.x = Math.sin(h * 62) * .05 * p; this.sello.rotation.z = Math.sin(h * 47) * .05 * p; this.sello.scale.setScalar(1 - .06 * p); this.halo.material.opacity = .35 * p; if (this.p >= 1) this.rompe(); return;
    }
    this.t += dt * this.apura * (rapido ? 6 : 1); const t = this.t, k = (a, b) => sua((t - a) / (b - a)), s = this.sobre;
    this.aro.visible = this.eco.visible = false; this.sello.rotation.z = this.sello.position.x = 0; for (const m of this.mitad) { const l = m.userData.l, u = Math.min(t, 1.4); m.position.set(l * 3.2 * u, 1.2 * u - 9 * u * u, 1.6 * u); m.rotation.set(u * 2, l * u * 2.5, -l * u * 3); m.visible = t < 1.4; }
    this.solapa.rotation.x = -PI * k(.22, .85); this.solapa.position.z = mez(.18, -.14, k(.45, .8)); this.halo.material.opacity = Math.min(1, .35 + k(.2, .8) * .65) * (1 - k(1.9, 2.8));
    const cae = k(1.45, 2.5); s.position.z = Q.z - 26 * cae * cae; s.rotation.y = .3 * cae; s.visible = t < 2.5;
    const P = this.hoja, su = sua((t - .62) / .85), ex = k(1.45, 2.6), ro = k(1.5, 2.6) - k(4.15, 5.3); P.visible = t > .6; const e = mez(.27, 1, ex) * (1 + .035 * Math.sin(PI * cl((t - 7.15) / .55))); P.scale.setScalar(e); P.rotation.y = PI / 2 * ro; P.rotation.x = .18 * Math.sin(PI * ex); P.position.set(Q.x, -3 * k(1.28, 1.62) * (1 - ex), Q.z + mez(-.2, 5.6, su) * (1 - ex));
    const co = k(2.65, 3.95) * .999; this.linea.geometry.setDrawRange(0, Math.floor(520 * co) * 30); this.linea.material.opacity = 1 - k(4, 4.7); this.guia.material.opacity = .8 * (1 - k(4, 4.6)); this.linea.visible = this.guia.visible = t < 4.7; this.chispa.visible = co > .01 && t < 3.97; if (this.chispa.visible) { this.via.getPointAt(co, this.chispa.position); this.chispa.position.y = -.4; }
    for (const G of this.sob) { const u = Math.max(0, t - 3.95), d = G.userData; G.visible = u < 1.3; if (u) { G.position.set(d.p.x + d.d[0] * (3 * u + 5 * u * u), -5 * u, d.p.z + d.d[1] * 4 * u); G.rotation.set(u * 1.6 * d.d[1], u * 1.1 * d.d[0], u * d.d[0]); d.m.opacity = 1 - cl((u - .5) / .8); } }
    for (const p of this.pz) { const f = k(p.a, p.b), g = f - .045 * Math.sin(PI * cl((t - p.b) / .28)) * (p.extra ? 0 : 1); p.G.rotation[p.eje] = p.sg * (PI / 2 * g + p.extra * f); if (p.m) p.m.color.setScalar(mez(1, p.m.userData.k, f) * (1 - .26 * Math.sin(PI * f))); }
    const c = k(5.1, 7.5); this.az = this.foco.az * c; this.el = this.foco.el * c; this.mira.lerpVectors(Q, C0, c); this.zoom = mez(mez(1.06, 2.12, k(1.4, 2.7)), 1, k(5, 7.4));
    if (t > .9) this.di(1, 'Una hoja normal'); if (t > 2.65 && this.di(2, 'Unos cortes')) this.suena('corta'); if (t > 4.9 && this.di(3, 'Y unos dobleces')) this.suena('dobla'); if (t > 7.15 && this.dicho < 4) { this.dicho = 4; this.suena('listo'); } if (t > 7.85) this.fin = true;
  }
  quita() { this.esc.remove(this.g); this.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { for (const q of ['map', 'bumpMap']) if (o.material[q]?.isCanvasTexture) o.material[q].dispose(); o.material.dispose(); } }); }
}
