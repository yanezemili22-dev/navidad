import * as T from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';
import { REGALOS, FIRMA, CIERRE, PALABRA } from './regalos.js?v=3';
import { MUEVE, PREPARA } from './mueve.js?v=3';
import { toca, volumen, brillo, despierta, efecto } from './musica.js?v=3';
import { Entrada } from './sobre.js?v=3';

const S = 6.75, PI = Math.PI, $ = id => document.getElementById(id), FILAS = [[0], [1], [2, 3], [4, 5, 6], [7, 8, 9, 10]];
const ORG = [[-.5, 4], [-.5, 3], [-1, 2], [0, 2], [-1.5, 1], [-.5, 1], [.5, 1], [-2, 0], [-1, 0], [0, 0], [1, 0]].map(([a, b]) => new T.Vector3(a * S, 0, b * S));
const giro = i => ({ 6: 0, 3: 16, 0: 30 }[i] ?? 26) * PI / 180, CUARTO = ['room', 'wb', 'wl', 'marco'];
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, sua = x => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); };
const rebote = x => { if (x >= 1) return 1; if (x <= 0) return 0; const a = .72; return x < a ? (x / a) ** 2 : 1 - .09 * Math.sin((x - a) / (1 - a) * PI); };

function sinTres() {
  const pinta = () => {
    const i = REGALOS.findIndex(r => r.id === location.hash.slice(1).toLowerCase()), r = REGALOS[i], q = $('quien'); q.style.display = r ? 'none' : 'block'; if (!r) return;
    document.documentElement.style.setProperty('--bg', r.fondo); document.body.style.overflow = 'auto'; const c = document.querySelector('.capa'); c.style.cssText = 'position:static;height:auto;min-height:100dvh;gap:18px;justify-content:flex-start';
    $('arriba').style.padding = 0; $('titulo').textContent = r.saludo; $('nota').textContent = r.mensaje; $('lienzo').hidden = true;
    const f = $('foto') || c.insertBefore(Object.assign(document.createElement('img'), { id: 'foto' }), $('abajo')); f.src = `g${i}.jpg`; f.alt = r.cosa; f.style.cssText = 'width:100%;border-radius:14px;display:block'; $('pista').textContent = `De ${FIRMA}, para ${r.nombre}. Tu letra es la ${PALABRA[i]}.`;
  };
  REGALOS.forEach(r => { const b = document.createElement('button'); b.textContent = r.nombre; b.onclick = () => { location.hash = r.id; }; $('lista').append(b); }); addEventListener('hashchange', pinta); pinta();
}
const canvas = $('lienzo'); let R;
try { R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { sinTres(); throw e; }
const dpr = Math.min(devicePixelRatio, 2); R.setPixelRatio(dpr); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping;
const ambiente = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
const luzes = e => { e.environment = ambiente; e.environmentIntensity = .62; e.add(new T.HemisphereLight('#fff6ea', '#c9b48c', .55)); };
const esc = new T.Scene(), esc2 = new T.Scene(); luzes(esc); luzes(esc2);
const cam = new T.PerspectiveCamera(10, 1, 10, 400); cam.up.set(0, 0, 1);
const sol = new T.DirectionalLight('#fff1df', 1.75); sol.position.set(12, -9, 20); sol.target.position.set(S / 2, S / 2, 0); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 5; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 5, far: 45 }); esc.add(sol, sol.target);
const sol2 = new T.DirectionalLight('#fff1df', 1.8); sol2.position.set(30, -40, 60); esc2.add(sol2);
const calor = new T.PointLight('#ffca7a', 0, 14, 1.6); calor.position.set(S * .5, S * .72, S * .7); esc.add(calor);
const mancha = (w, h) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 14, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); };
const sombra = mancha(S * 2, S * 2); sombra.position.set(S / 2, S / 2, -.14); esc.add(sombra);
const sombra2 = mancha(S * 6.4, S * 3); sombra2.position.set(0, S / 2, -.14); esc2.add(sombra2);

function lluvia(n, caja) {
  const h = new T.InstancedMesh(new T.SphereGeometry(.075, 6, 5), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .5 }), n), f = Array.from({ length: n }, () => [Math.random(), Math.random(), Math.random(), .5 + Math.random(), Math.random() * 6.28]), m = new T.Matrix4(); h.frustumCulled = false; h.count = 0;
  return { h, paso(t, k) { h.count = Math.floor(n * k); for (let i = 0; i < h.count; i++) { const [a, b, c, v, p] = f[i], z = ((c - t * .045 * v) % 1 + 1) % 1; m.makeTranslation(caja[0] + a * caja[3] + Math.sin(t * v + p) * .5, caja[1] + b * caja[4], caja[2] + z * caja[5]); h.setMatrixAt(i, m); } h.instanceMatrix.needsUpdate = true; } };
}
const nieve = lluvia(120, [-10, -9, -4, 27, 27, 24]), nieve2 = lluvia(260, [-32, -18, -4, 64, 44, 60]); nieve2.h.scale.setScalar(1); esc.add(nieve.h); esc2.add(nieve2.h);
function papelitos(n) {
  const h = new T.InstancedMesh(new T.PlaneGeometry(.26, .16), new T.MeshBasicMaterial({ side: T.DoubleSide }), n), c = ['#ffc83d', '#fff4dc', '#3db35b', '#8ccbf2', '#ff9cc0', '#ff5a4a'], q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3(), m = new T.Matrix4(); let v = null, t0 = 9; h.frustumCulled = false; h.visible = false;
  for (let i = 0; i < n; i++) h.setColorAt(i, new T.Color(c[i % 6]));
  return { h, tira(o, f = 1) { v = Array.from({ length: n }, () => { const a = Math.random() * 6.28, r = Math.random() ** .5; return [Math.cos(a) * r * 6.5 * f, Math.sin(a) * r * 6.5 * f, (9 + Math.random() * 7) * f, Math.random() * 9, Math.random() * 9]; }); h.position.copy(o); h.scale.setScalar(1); t0 = 0; h.visible = !quieto; }, paso(dt) { if (!h.visible) return; t0 += dt; const k = (1 - Math.exp(-1.6 * t0)) / 1.6; for (let i = 0; i < n; i++) { const [a, b, z, r1, r2] = v[i]; p.set(a * k + Math.sin(t0 * 3 + r1) * .3, b * k, z * k - 2.6 * t0 * t0 * .6); q.setFromEuler(e.set(r1 + t0 * 7, r2 + t0 * 5, r1)); s.setScalar(Math.max(0, 1 - (t0 / 4.2) ** 4)); h.setMatrixAt(i, m.compose(p, q, s)); } h.instanceMatrix.needsUpdate = true; if (t0 > 4.2) h.visible = false; } };
}
const fiesta = papelitos(150), fiesta2 = papelitos(260); esc.add(fiesta.h); esc2.add(fiesta2.h);

const bytes = (b, K) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new K(u.buffer); };
async function modelo(url, n) {
  const r = await fetch(url); if (!r.ok) throw new Error(url); const d = await r.json(), mats = {}, G = {}, raiz = new T.Group(), mod = new T.Group();
  for (const [k, m] of Object.entries(d.mats)) {
    const c = new T.Color().setRGB(...m.c, T.LinearSRGBColorSpace); mats[k] = new T.MeshStandardMaterial({ color: c, roughness: m.r, metalness: m.m, envMapIntensity: m.m > .5 ? 1.5 : 1 });
    if (m.e) { mats[k].emissive = c.clone(); mats[k].emissiveIntensity = m.e < 1 ? m.e : 0; }
    if (/ventana/.test(k)) mats[k].emissiveIntensity = .55; if (k === 'faro') mats[k].emissiveIntensity = 1;
    if (k === 'cristal') Object.assign(mats[k], { transparent: true, opacity: .2, depthWrite: false, envMapIntensity: 3, roughness: .03 });
    if (['rosaflor', 'red', 'hoja2', 'hoja'].includes(k)) mats[k].side = T.DoubleSide;
  }
  for (const [g, p] of Object.entries(d.piv)) { G[g] = new T.Group(); G[g].position.set(...p); G[g].userData.p0 = new T.Vector3(...p); (CUARTO.includes(g) ? raiz : mod).add(G[g]); }
  for (const p of d.parts) {
    const g = new T.BufferGeometry(), q = bytes(p.p, Int16Array), f = new Float32Array(q.length); for (let i = 0; i < q.length; i++) f[i] = q[i] * p.s;
    g.setAttribute('position', new T.BufferAttribute(f, 3)); g.setAttribute('normal', new T.BufferAttribute(bytes(p.n, Int8Array), 3, true)); g.setIndex(new T.BufferAttribute(bytes(p.i, p.w ? Uint32Array : Uint16Array), 1));
    const m = new T.Mesh(g, mats[p.m]), cr = p.m === 'cristal'; m.castShadow = !cr && !['room', 'wb', 'wl'].includes(p.g); m.receiveShadow = !cr; if (cr) m.renderOrder = 3; G[p.g].add(m);
  }
  raiz.add(mod); const M = { d, G, mats, raiz, mod }; if (n !== undefined) { const [x, y, k] = d.mod; M.x = x; M.y = y; M.k = k; mod.rotation.z = giro(n); M.focos = Object.keys(mats).filter(q => /^b[RYBGO]_\d/.test(q)).sort((a, b) => a.slice(3) - b.slice(3)).map(q => mats[q]); PREPARA[n]?.(M); recoge(M); }
  return M;
}
function recoge(m) { m.mod.position.set(m.x, m.y, 0); m.mod.scale.setScalar(m.k); m.mod.visible = true; dobla(m, 0); m.raiz.position.set(0, 0, 0); m.raiz.scale.setScalar(1); m.raiz.visible = true; m.focos.forEach(f => f.emissiveIntensity = 0); m.fl = undefined; m.wh = 0; }
function dobla(m, u) { m.G.wb.rotation.x = -PI / 2 * u; m.G.wl.rotation.y = -PI / 2 * u; const f = m.mats.frame, o = Math.max(0, 1 - u * 3); f.transparent = o < 1; f.opacity = o; m.G.marco.visible = o > .01; m.G.marco.position.z = u * 3; const s = 1 - .34 * Math.min(1, u); for (const k of ['wall', 'trim']) { m.mats[k].userData.c ??= m.mats[k].color.clone(); m.mats[k].color.copy(m.mats[k].userData.c).multiplyScalar(s); } }

const cola = new Map(), carga = (u, n) => { if (!cola.has(u)) { const p = modelo(u, n); cola.set(u, p); p.catch(() => cola.delete(u)); } return cola.get(u); };
let az = 0, el = 0, vaz = 0, vel = 0, foco, est = -1, X = null, turno = 0, t = 0, ts = 0, vm = 0, empuje = 0, pum = 0, vpum = 0, apr = 0, vapr = 0, caida = 0, D = 85, viaje = null, dedo = null, ocio = 0;
const C0 = new T.Vector3(S / 2, S / 2, S / 2), mira = C0.clone(); let zoom = 1, arb = null, ent = null, aprieta = false; const visto = new Set(), OJO0 = new T.Vector3(90 * Math.cos(PI / 6) * Math.sin(35 * PI / 180), -90 * Math.cos(PI / 6) * Math.cos(35 * PI / 180), 62);

const caras = new Map(), textura = i => f => { const u = `c${i}_${f}.jpg`; if (!caras.has(u)) { const q = new T.TextureLoader().load(u); q.colorSpace = T.SRGBColorSpace; q.anisotropy = 8; caras.set(u, q); } return caras.get(u); };
function papel(i) {
  const tx = textura(i), g = new T.Group(), e = .012;
  const V = { front: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], right: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], top: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], left: [[0, 1, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1]], back: [[1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 1, 1]], bot: [[0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0]] };
  for (const [n, v] of Object.entries(V)) { const b = new T.BufferGeometry(), TINTA = { left: '#dcdcdc', back: '#ededed', bot: '#e6e6e6' }; b.setAttribute('position', new T.Float32BufferAttribute(v.flatMap(p => p.map(k => k ? S + e : -e)), 3)); b.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); b.setIndex([0, 1, 2, 0, 2, 3]); const h = new T.Mesh(b, new T.MeshBasicMaterial({ map: tx(n), color: TINTA[n] || '#fff', transparent: true })); h.renderOrder = 2; g.add(h); }
  return g;
}
const esfera = v => { const d = v.clone().sub(C0); return { D: d.length(), az: Math.atan2(d.x, -d.y), el: Math.asin(d.z / d.length()) }; };
function pon(a, b, c, d) { $('titulo').textContent = a; $('titulo').classList.toggle('msj', a.length > 24); $('nota').textContent = b; $('pista').textContent = c; $('accion').textContent = d || ''; $('accion').hidden = !d; $('mesa').hidden = true; }
function ir(a, e, s = 1.6, m = null, z = null) { viaje = { a0: az, e0: el, a, e, t: 0, s: quieto ? .01 : s, m0: mira.clone(), m: m || mira.clone(), z0: zoom, z: z ?? zoom }; vaz = vel = 0; }
const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), AR = IOS ? 'ios' : /Android/i.test(UA) ? 'android' : '';
const ARSEGURO = !IOS || /CriOS\/|EdgiOS\/|FxiOS\/|GSA\/|DuckDuckGo\//.test(UA) || !!document.createElement('a').relList?.supports?.('ar');
$('mesa').onclick = () => {
  if (!X) return; const r = X.r, a = document.createElement('a'), u = new URL(`ar/${r.id}`, location.href.split(/[?#]/)[0]).href;
  if (AR === 'ios') { a.rel = 'ar'; a.append(document.createElement('img')); a.href = `${u}.usdz#allowsContentScaling=1`; if (!ARSEGURO) $('pista').textContent = 'Si no se abre, abre esta página en Safari'; } else a.href = `intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(u + '.glb')}&mode=ar_preferred&title=${encodeURIComponent('Para ' + r.nombre)}#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(location.href)};end;`;
  a.style.display = 'none'; document.body.append(a); a.click(); setTimeout(() => a.remove(), 1500);
};
const luego = (f, ms) => { const y = turno, e = est; setTimeout(() => { if (y === turno && e === est) f(); }, quieto ? Math.min(80, ms) : ms); };

function paso(n) {
  est = n; ts = 0; ocio = 0; const r = X.r;
  if (n === 0) pon(r.saludo, 'Este es tu cubo. Parece hueco, pero es papel plano.', 'Gíralo y descubre el truco', 'Enciéndelo');
  if (n === 1) { toca(); escucha(); $('son').hidden = false; pon(r.cosa, r.frase, '', ''); ir(foco.az, foco.el, .9); luego(() => { X.m.raiz.visible = true; X.vivo = 0; }, 950); luego(brillo, 1500); luego(() => ir(foco.az - .34, foco.el - .1, 2.6), 2300); luego(() => { $('pista').textContent = siente ? 'Inclina tu celular: hay algo ahí adentro' : r.toque; $('accion').textContent = 'Ábrelo'; $('accion').hidden = false; }, 4000); luego(() => { $('pista').textContent = r.toque; }, 10500); }
  if (n === 2) { pon(r.cosa, 'Ahora sí, por todos lados.', r.toque, ''); brillo(); const g = giro(X.i); ir(g + .02, .33, 2.8, new T.Vector3(X.m.x, X.m.y - .3, 2.35), .72); luego(() => fiesta.tira(new T.Vector3(X.m.x, X.m.y, 2)), 500); luego(() => { $('accion').textContent = 'Ya abrí mi regalo'; $('accion').hidden = false; $('mesa').hidden = !AR; }, 3400); }
  if (n === 3) {
    pon(r.mensaje, `De ${FIRMA}, para ${r.nombre}`, '', ''); const g = giro(X.i); ir(g + .06, .3, 1.5, new T.Vector3(S * .47, S * .5, 2.75), .7);
    const y = turno; carga('queso.json').then(q => { if (y !== turno) return; for (const k in q.G) q.G[k].visible = k === 'queso' || k === r.accesorio; q.raiz.rotation.z = g; q.raiz.position.set(S * .68, S * .5, 0); q.raiz.visible = false; esc.add(q.raiz); X.q = q; X.toco = false; caida = -.75; apr = vapr = 0; });
    luego(() => { $('pista').textContent = 'Apriétalo'; $('accion').textContent = 'Ver mi letra'; $('accion').hidden = false; }, 2300);
  }
  if (n === 4) letras(true);
}

const fondo = c => document.documentElement.style.setProperty('--bg', c);
async function abre(i) {
  const yo = ++turno, r = REGALOS[i]; if (ent) { ent.quita(); ent = null; } if (X) { X.m && esc.remove(X.m.raiz); X.p && esc.remove(X.p); if (X.q) esc.remove(X.q.raiz); } if (arb) { arb.ms.forEach(m => m && esc2.remove(m.raiz)); arb = null; R.setPixelRatio(dpr); talla(); }
  X = null; est = -1; letras(false); $('quien').style.display = 'none'; pon('', '', '', ''); foco = esfera(OJO0.clone().sub(ORG[i])); D = foco.D; calor.intensity = 0; nieve.h.count = 0; sombra.visible = false;
  const pide = () => carga(`m${i}.json`, i); let m = pide(); m.catch(() => {}); carga('queso.json').catch(() => {});
  if (!visto.has(i) && !quieto) {
    fondo(`#${new T.Color(r.fondo).lerp(new T.Color('#04070b'), .72).getHexString()}`); try { await Promise.race([Promise.all(['600', '800'].map(w => document.fonts.load(`${w} 40px BG`, 'Áñ'))), new Promise(f => setTimeout(f, 1500))]); } catch (e) {} if (yo !== turno) return;
    ent = new Entrada({ esc, r, i, foco, textura: textura(i), texto: (a, b) => pon(a, b, '', ''), suena: efecto, chispas: o => { fondo(r.fondo); $('titulo').textContent = $('nota').textContent = $('pista').textContent = ''; fiesta.tira(o, .5); } });
    est = -2; ult = performance.now(); pon('Te llegó algo', `De ${FIRMA}`, 'Mantén el dedo sobre el sello', ''); await new Promise(f => { ent.alFin = f; }); if (yo !== turno) return; visto.add(i);
  } else fondo(r.fondo);
  X = { r, i, m: null, p: papel(i), vivo: -1, des: 0 }; esc.add(X.p); sombra.visible = true; if (ent) { ent.quita(); ent = null; } az = foco.az; el = foco.el; mira.copy(C0); zoom = 1; t = vm = empuje = pum = vpum = 0; viaje = null; est = -1; lente();
  let listo = false; m.then(() => { listo = true; }, () => {}); await null; await null; if (!listo) pon(r.saludo, 'Preparando tu caja…', '', '');
  try { m = await m; } catch (e) { if (yo === turno) { visto.add(i); pon(r.saludo, 'No se pudo cargar. Revisa tu internet y toca el botón.', '', 'Reintentar'); $('accion').onclick = () => { $('accion').onclick = avanza; abre(i); }; } return; }
  if (yo !== turno) return; recoge(m); m.raiz.visible = false; MUEVE[i](m.G, 0, m, 0, 0); X.m = m; esc.add(m.raiz); paso(0);
}
const avanza = () => X && X.m && paso(est + 1); $('accion').onclick = avanza;

function camara(target, dist, a = 0, b = 0) { const x = est === 1 ? Math.max(.04, Math.min(1.5, az + a)) : az + a, y = Math.max(ent ? 0 : .05, Math.min(1.4, el + b)); cam.position.set(Math.cos(y) * Math.sin(x), -Math.cos(y) * Math.cos(x), Math.sin(y)).multiplyScalar(dist).add(target); cam.lookAt(target); }
let ult = performance.now(), hora = 0;
let ix = 0, iy = 0, giroQ = null, baseQ = null, siente = false; const qa = new T.Quaternion(), qb = new T.Quaternion(), qc = new T.Quaternion(), EX = new T.Vector3(1, 0, 0), EY = new T.Vector3(0, 1, 0), EZ = new T.Vector3(0, 0, 1);
function mueveCel(e) { if (e.beta === null || e.gamma === null) return; const g = PI / 180; giroQ = (giroQ || new T.Quaternion()).copy(qa.setFromAxisAngle(EZ, (e.alpha || 0) * g)).multiply(qb.setFromAxisAngle(EX, e.beta * g)).multiply(qc.setFromAxisAngle(EY, e.gamma * g)); siente = true; }
function escucha() { const D_ = window.DeviceOrientationEvent; if (!D_ || quieto || escucha.ya) return; const pon_ = () => { escucha.ya = true; addEventListener('deviceorientation', mueveCel); }; if (typeof D_.requestPermission === 'function') D_.requestPermission().then(x => { if (x === 'granted') pon_(); }).catch(() => {}); else pon_(); }
if (typeof window.DeviceOrientationEvent?.requestPermission !== 'function') escucha();
function inclina(dt) {
  let x = 0, y = 0; if (giroQ) { if (!baseQ) baseQ = giroQ.clone(); qa.copy(baseQ).invert().multiply(giroQ); if (qa.w < 0) qa.set(-qa.x, -qa.y, -qa.z, -qa.w); const f = 2 * (est === 1 ? 1.5 : 1.1); x = Math.max(-.6, Math.min(.6, -qa.y * f)); y = Math.max(-.4, Math.min(.4, qa.x * f)); baseQ.slerp(giroQ, Math.min(1, dt * .22)); if (dedo) baseQ.slerp(giroQ, Math.min(1, dt * 2)); }
  const k = Math.min(1, dt * 9); ix += (x - ix) * k; iy += (y - iy) * k;
}
function cuadro(ahora) {
  requestAnimationFrame(cuadro); const dt = Math.min(.05, (ahora - ult) / 1000); ult = ahora; hora += dt; ts += dt;
  if (arb) return bosque(dt);
  if (ent) { ent.paso(dt, aprieta); fiesta.paso(dt); nieve.paso(hora, 1); az = ent.az; el = ent.el; zoom = ent.zoom; mira.copy(ent.mira); camara(mira, D); lente(); R.render(esc, cam); if (ent.fin && est !== -3) { est = -3; ent.alFin(); } return; }
  if (!X || est === 4) return; const m = X.m; if (!m) { nieve.h.count = 0; fiesta.paso(dt); camara(mira, D); R.render(esc, cam); return; } inclina(dt);
  if (viaje) { viaje.t += dt / viaje.s; const u = sua(viaje.t); az = viaje.a0 + (viaje.a - viaje.a0) * u; el = viaje.e0 + (viaje.e - viaje.e0) * u; mira.lerpVectors(viaje.m0, viaje.m, u); zoom = viaje.z0 + (viaje.z - viaje.z0) * u; if (viaje.t >= 1) viaje = null; }
  else if (!dedo) { az += vaz * dt; el += vel * dt; const f = Math.exp(-3.5 * dt); vaz *= f; vel *= f; ocio += dt; if (est === 2 && !quieto && ocio > .6) az += .28 * dt * Math.min(1, ocio - .6); }
  el = Math.max(est > 1 ? .12 : .06, Math.min(1.35, el)); if (est === 1) az = Math.max(-.22, Math.min(1.75, az)); if (est === 0) az = Math.max(-1.35, Math.min(2.5, az));
  if (X.vivo >= 0) {
    X.vivo += dt; const mez = Math.min(1, X.vivo / .9); X.p.children.forEach(c => c.material.opacity = 1 - mez); X.p.visible = mez < 1; vm += (Math.max(0, Math.min(1, (X.vivo - .7) / 1.4)) - vm) * Math.min(1, dt * 4); empuje *= Math.exp(-.9 * dt); const k = (quieto ? .35 : 1) * vm; t += dt * k * (1 + empuje); MUEVE[X.i](m.G, t, m, empuje, dt); if (m.pop) { m.pop = false; if (est === 2) fiesta.tira(new T.Vector3(m.x, m.y, 2.4), .7); }
    m.focos.forEach((f, i) => f.emissiveIntensity = X.vivo > .9 + i * .13 ? quieto ? 1 : .75 + .45 * Math.sin(X.vivo * 3 - i * 1.3) : 0); calor.intensity = 26 * Math.min(1, Math.max(0, (X.vivo - .9) / 1.2)) * (1 - X.des);
    nieve.paso(hora, est >= 2 ? Math.min(1, X.des * 1.2) : 0);
  } else nieve.h.count = 0;
  if (est >= 2 && X.des < 1) { X.du = Math.min(1, (X.du || 0) + dt / (quieto ? .05 : 1.5)); X.des = X.du >= 1 ? 1 : rebote(X.du); dobla(m, X.des); }
  vpum += (-pum * 190 - vpum * 9) * dt; pum += vpum * dt; const b = est >= 3 ? sua(ts / .9) : 0, kk = m.k * (1 + .12 * X.des) * (1 - .52 * b); m.mod.scale.set(kk * (1 + pum * .5), kk * (1 + pum * .5), kk * (1 - pum)); m.mod.position.set(m.x + (S * .17 - m.x) * b, m.y + (S * .66 - m.y) * b, 0);
  fiesta.paso(dt);
  if (X.q) { const q = X.q.raiz; caida += dt; if (caida > 0) { q.visible = true; const u = Math.min(1, caida / .42); if (u >= 1 && !X.toco) { X.toco = true; vapr = 7; if (navigator.vibrate) navigator.vibrate(25); } if (dedo && dedo.queso) { vapr += (.42 - apr) * 160 * dt; vapr *= Math.exp(-14 * dt); } else { vapr += -apr * 210 * dt; vapr *= Math.exp(-7 * dt); } apr = Math.max(-.35, Math.min(.5, apr + vapr * dt)); q.position.z = (1 - u * u) * 12; const z = 1 - apr, w = 1 / Math.sqrt(z); q.scale.set(w, w, z); } }
  camara(mira, D, ix, iy); if (Math.abs(cam.userData.z - zoom) > 1e-4) lente(); R.render(esc, cam);
}
function lente() { const a = cam.aspect; cam.userData.z = zoom; const h = arb ? Math.max(14.2 / a, 23) / 90 : Math.max(5.75 / a, 10.2) / 85 * zoom; cam.fov = 2 * Math.atan(h) * 180 / PI; cam.updateProjectionMatrix(); }
function talla() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.setViewOffset(w, h, 0, h * -.035, w, h); lente(); }
addEventListener('resize', talla); talla();

async function armaArbol() {
  const yo = ++turno; letras(false); document.activeElement?.blur(); esc.remove(X.m.raiz, X.p); if (X.q) esc.remove(X.q.raiz); const i0 = X.i; X = null; est = 5; document.documentElement.style.setProperty('--bg', '#14402b'); pon('Armando el árbol', '0 de 11', '', '');
  const ms = []; let n = 0; try { await Promise.all(REGALOS.map((r, i) => carga(`m${i}.json`, i).then(m => { ms[i] = m; if (yo === turno) $('nota').textContent = `${++n} de 11`; }))); } catch (e) { if (yo === turno) { pon('Se fue el internet', 'Toca para volver a intentarlo.', '', 'Reintentar'); $('accion').onclick = () => { $('accion').onclick = avanza; X = { i: i0, m: { raiz: new T.Group() }, p: new T.Group() }; armaArbol(); }; } return; }
  if (yo !== turno) return; ms.forEach((m, i) => { recoge(m); m.t = Math.random() * 2; m.vis = false; m.raiz.visible = false; m.raiz.position.copy(ORG[i]); m.raiz.traverse(o => { if (o.isMesh) o.castShadow = false; }); esc2.add(m.raiz); });
  R.setPixelRatio(Math.min(dpr, 1.75)); arb = { ms, t: 0, i0, fin: false }; visto.add(i0); az = 35 * PI / 180; el = 30 * PI / 180; vaz = vel = 0; talla(); pon('', '', '', '');
}
const ORDEN = [7, 8, 9, 10, 4, 5, 6, 2, 3, 1, 0], OJO = new T.Vector3(0, 0, 17);
function bosque(dt) {
  arb.t += dt; const a = arb.t;
  ORDEN.forEach((i, k) => { const m = arb.ms[i], u = (a - .3 - k * .42) / .5; if (u < 0) return; m.raiz.visible = true; const q = Math.min(1, u); m.raiz.position.z = ORG[i].z + (1 - q * q) * 26; if (q >= 1 && !m.vis) { m.vis = true; m.v0 = a; if (navigator.vibrate) navigator.vibrate(12); } m.t += dt * (quieto ? .3 : 1); MUEVE[i](m.G, m.t, m, 0, dt); const e = a - (m.v0 ?? 99); m.focos.forEach((f, j) => f.emissiveIntensity = e > .2 + j * .06 ? .8 + .4 * Math.sin(a * 3 - j * 1.3) : 0); });
  if (a > 5.4 && !arb.fin) { arb.fin = true; pon('Felicidades', CIERRE, '', 'Volver a mi regalo'); $('accion').onclick = () => { $('accion').onclick = avanza; abre(arb ? arb.i0 : 0); }; brillo(); fiesta2.tira(new T.Vector3(0, S / 2, 26), 1.5); }
  if (!dedo) { vaz *= Math.exp(-3 * dt); az += vaz * dt; if (arb.fin && !quieto) az += (35 * PI / 180 + Math.sin((a - 5.4) * .35) * .75 - az) * Math.min(1, dt * .8); } az = Math.max(-1.2, Math.min(2.2, az)); el = Math.max(.05, Math.min(1.1, el));
  nieve2.paso(hora, Math.min(1, a / 5)); fiesta2.paso(dt); inclina(dt); camara(OJO.set(3, 2.4, 16.4), 90, ix * .7, iy * .7); cam.position.y += 0; if (cam.userData.z !== zoom) lente(); R.render(esc2, cam);
}

const rayo = new T.Raycaster(); let dedo0 = 0;
canvas.addEventListener('pointerdown', e => { if (ent) { aprieta = true; dedo0 = e.timeStamp; } try { canvas.setPointerCapture(e.pointerId); } catch (_) {} dedo = { x: e.clientX, y: e.clientY, l: 0, t: e.timeStamp, queso: false }; ocio = 0; if (X && X.q && X.toco) { rayo.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); dedo.queso = rayo.intersectObjects(X.q.G.queso.children).length > 0; if (dedo.queso && navigator.vibrate) navigator.vibrate(12); } });
canvas.addEventListener('pointermove', e => { if (!dedo || dedo.queso) return; const dx = e.clientX - dedo.x, dy = e.clientY - dedo.y, k = .0075, dt = Math.max(8, e.timeStamp - dedo.t) / 1000; dedo.l += Math.abs(dx) + Math.abs(dy); if (viaje || dedo.l < 5) return; az -= dx * k; el += dy * k; vaz = -dx * k / dt * .6; vel = dy * k / dt * .6; dedo.x = e.clientX; dedo.y = e.clientY; dedo.t = e.timeStamp; });
const golpe = () => { empuje = Math.min(5, empuje + 3); vpum = 3.2; if (navigator.vibrate) navigator.vibrate(15); };
const suelta = e => { if (ent) { aprieta = false; despierta(); if (e.type === 'pointerup') ent.toque(e.timeStamp - dedo0); dedo = null; return; } aprieta = false; if (dedo && dedo.l < 7 && X && (est === 1 || est === 2) && X.vivo > 1) golpe(); if (dedo && e.timeStamp - dedo.t > 80) vaz = vel = 0; dedo = null; };
canvas.addEventListener('pointerup', suelta); canvas.addEventListener('pointercancel', suelta);
canvas.addEventListener('keydown', e => { if (ent) { if (e.key === ' ' || e.key === 'Enter') { despierta(); ent.toque(0); e.preventDefault(); } return; } const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (k) { viaje = null; az += k[0]; el += k[1]; e.preventDefault(); } if (e.key === ' ') { est === 3 ? vapr = 8 : (est === 1 || est === 2) && golpe(); e.preventDefault(); } });
$('son').onclick = () => { const s = $('son').getAttribute('aria-pressed') !== 'true'; $('son').setAttribute('aria-pressed', s); volumen(s); };

const casillas = [];
FILAS.forEach(f => { const d = document.createElement('div'); f.forEach(i => { const c = document.createElement('input'); c.maxLength = 1; c.id = 'l' + i; c.autocomplete = 'off'; c.autocapitalize = 'characters'; c.setAttribute('aria-label', `Letra de ${REGALOS[i].nombre}`); if (!i) c.classList.add('top'); c.oninput = () => { c.value = c.value.toUpperCase(); if (revisa()) return; if (c.value) { let k = i + 1; while (k < 11 && (casillas[k].readOnly || casillas[k].value)) k++; casillas[k]?.focus(); } }; casillas[i] = c; d.append(c); }); $('pir').append(d); });
function revisa() { let n = 0; casillas.forEach((c, i) => { const ok = c.value === PALABRA[i]; c.classList.toggle('si', ok); n += ok; }); if (n === 11) { setTimeout(armaArbol, 350); return true; } return false; }
function letras(si) { $('letras').style.display = si ? 'block' : 'none'; if (!si) return; $('letra').textContent = PALABRA[X.i]; casillas.forEach((c, k) => { c.readOnly = k === X.i; if (k === X.i) c.value = PALABRA[k]; }); $('letras').scrollTop = 0; casillas.forEach((c, i) => c.classList.toggle('si', c.value === PALABRA[i])); }
$('volver').onclick = () => { letras(false); est = 3; };
REGALOS.forEach(r => { const b = document.createElement('button'); b.textContent = r.nombre; b.onclick = () => { location.hash = r.id; }; $('lista').append(b); });
function entra() { const i = REGALOS.findIndex(r => r.id === location.hash.slice(1).toLowerCase()); if (i >= 0) { casillas.forEach(c => c.value = ''); abre(i); } else { turno++; $('quien').style.display = 'block'; } }
addEventListener('hashchange', entra); entra(); requestAnimationFrame(cuadro);
