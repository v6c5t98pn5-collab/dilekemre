/* Knete: weiche, runde 3D-Formen. Kugeln, Rohre und Kästen verschmelzen zu einer glatten Haut (Abstandsfeld, daraus ein Netz nach „Surface Nets“).
   Dazu ein Material mit Lichtkante und Glanz sowie gemalte Muster für Erde, Gras, Stein und Holz. Vorn ist -z. */
import * as T from '../vendor/three.js';

// ---- Bausteine: E = Ei, R = Rohr mit zwei Dicken, Q = runder Kasten, weg() schneidet aus ----
export const E = (x, y, z, a, b = a, c = a, rx = 0, ry = 0, rz = 0) => ({ a: 'e', p: [x, y, z], r: [a, b, c], d: rx || ry || rz ? [rx, ry, rz] : null });
export const R = (x, y, z, r, x2, y2, z2, r2 = r) => ({ a: 'r', p: [x, y, z], q: [x2, y2, z2], r: [r, r2] });
export const Q = (x, y, z, w, h, d, e = 0.05, rx = 0, ry = 0, rz = 0) => ({ a: 'q', p: [x, y, z], r: [w / 2, h / 2, d / 2], e, d: rx || ry || rz ? [rx, ry, rz] : null });
export const weg = p => ({ ...p, m: 1 });
export const paar = f => [...[f(-1)].flat(), ...[f(1)].flat()];
const lager = new Map(), M4 = new T.Matrix4(), EU = new T.Euler();
function haut(teile, k, res) {
  const key = JSON.stringify([teile, k, res]); if (lager.has(key)) return lager.get(key);
  const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9], box = teile.map(t => {
    const r = t.a === 'r' ? Math.max(...t.r) : t.d ? Math.hypot(...t.r) : 0, a = [], b = []; for (let i = 0; i < 3; i++) { const w = r || t.r[i]; a[i] = (t.a === 'r' ? Math.min(t.p[i], t.q[i]) : t.p[i]) - w; b[i] = (t.a === 'r' ? Math.max(t.p[i], t.q[i]) : t.p[i]) + w; if (!t.m) { lo[i] = Math.min(lo[i], a[i]); hi[i] = Math.max(hi[i], b[i]); } } return [a, b];
  });
  const n = lo.map((l, i) => { lo[i] = l - res * 2.5; return Math.ceil((hi[i] - lo[i]) / res) + 3; }), [nx, ny, nz] = n, f = new Float32Array(nx * ny * nz).fill(50);
  teile.forEach((t, ti) => {
    const kk = t.k ?? k, rand = kk + res * 2.2, [a, b] = box[ti], v = a.map((w, i) => Math.max(0, Math.floor((w - rand - lo[i]) / res))), z = b.map((w, i) => Math.min(n[i] - 1, Math.ceil((w + rand - lo[i]) / res))), m = t.d ? M4.makeRotationFromEuler(EU.set(...t.d)).elements : null, [r0, r1, r2] = t.r, [px, py, pz] = t.p;
    let bx, by, bz, bb; if (t.a === 'r') { bx = t.q[0] - px; by = t.q[1] - py; bz = t.q[2] - pz; bb = bx * bx + by * by + bz * bz || 1e-9; }
    for (let c = v[2]; c <= z[2]; c++) for (let j = v[1]; j <= z[1]; j++) for (let i = v[0]; i <= z[0]; i++) {
      let x = lo[0] + i * res - px, y = lo[1] + j * res - py, w = lo[2] + c * res - pz, d; if (m) { const X = m[0] * x + m[1] * y + m[2] * w, Y = m[4] * x + m[5] * y + m[6] * w; w = m[8] * x + m[9] * y + m[10] * w; x = X; y = Y; }
      if (t.a === 'e') { const u = Math.hypot(x / r0, y / r1, w / r2), g = Math.hypot(x / r0 / r0, y / r1 / r1, w / r2 / r2); d = g < 1e-6 ? -Math.min(r0, r1, r2) : u * (u - 1) / g; } else if (t.a === 'r') { const h = Math.max(0, Math.min(1, (x * bx + y * by + w * bz) / bb)); d = Math.hypot(x - bx * h, y - by * h, w - bz * h) - r0 - (r1 - r0) * h; } else { const e = t.e, A = Math.abs(x) - r0 + e, B = Math.abs(y) - r1 + e, C = Math.abs(w) - r2 + e; d = Math.hypot(Math.max(A, 0), Math.max(B, 0), Math.max(C, 0)) + Math.min(Math.max(A, B, C), 0) - e; }
      const o = (c * ny + j) * nx + i, alt = f[o], K = t.m ? Math.min(kk, 0.03) : kk; if (t.m) { const q = -d, h = Math.max(K - Math.abs(alt - q), 0) / (K || 1); f[o] = Math.max(alt, q) + h * h * K / 4; } else { const h = Math.max(K - Math.abs(alt - d), 0) / (K || 1); f[o] = Math.min(alt, d) - h * h * K / 4; }
    }
  });
  const pos = [], idx = [], nr = new Int32Array(nx * ny * nz).fill(-1), ek = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1], ka = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let c = 0; c < nz - 1; c++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = (c * ny + j) * nx + i; let s = 0; for (let e = 0; e < 8; e++) if (f[o + ek[e]] < 0) s |= 1 << e; if (!s || s === 255) continue; let x = 0, y = 0, z = 0, m = 0;
    for (const [a, b] of ka) { if ((s >> a & 1) === (s >> b & 1)) continue; const u = f[o + ek[a]], h = u / (u - f[o + ek[b]]); x += (a & 1) + ((b & 1) - (a & 1)) * h; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * h; z += (a >> 2) + ((b >> 2) - (a >> 2)) * h; m++; }
    nr[o] = pos.length / 3; pos.push(lo[0] + (i + x / m) * res, lo[1] + (j + y / m) * res, lo[2] + (c + z / m) * res);
  }
  const sx = 1, sy = nx, sz = nx * ny; for (let c = 1; c < nz - 1; c++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = (c * ny + j) * nx + i, in0 = f[o] < 0; for (const [d, u, w] of [[sx, sy, sz], [sy, sz, sx], [sz, sx, sy]]) { if (in0 === f[o + d] < 0) continue; const a = nr[o], b = nr[o - u], e = nr[o - u - w], g = nr[o - w]; if (in0) idx.push(a, b, e, a, e, g); else idx.push(a, e, b, a, g, e); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); if (lager.size > 400) lager.clear(); lager.set(key, g); return g;
}
const C1 = new T.Color(), C2 = new T.Color();
export const dkl = (f, m = 0.7) => '#' + new T.Color(f).multiplyScalar(m).getHexString(), hell = (f, m = 0.3) => '#' + new T.Color(f).lerp(C2.set('#ffffff'), m).getHexString();
/* Farbe: ein Ton (wird nach unten von allein etwas dunkler) oder Liste von oben nach unten */
function faerbe(g, f) {
  const p = g.attributes.position, a = new Float32Array(p.count * 3), l = (Array.isArray(f) ? f : [f, dkl(f, 0.74)]).map(q => new T.Color(q)); let u = 9e9, o = -9e9; for (let i = 0; i < p.count; i++) { const y = p.getY(i); u = Math.min(u, y); o = Math.max(o, y); }
  for (let i = 0; i < p.count; i++) { const t = (o - p.getY(i)) / (o - u || 1) * (l.length - 1), n = Math.min(l.length - 2, Math.floor(t)); if (l.length > 1) C1.copy(l[n]).lerp(l[n + 1], t - n); else C1.copy(l[0]); a[i * 3] = C1.r; a[i * 3 + 1] = C1.g; a[i * 3 + 2] = C1.b; } g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); return g;
}
const OB = new T.Object3D(), OBEN = new T.Vector3(0, 1, 0), VA = new T.Vector3(), VB = new T.Vector3();
export class Knete {
  static mal = 1; constructor(grob = 1) { this.t = []; this.grob = grob * Knete.mal; } // grob: größere Maschen für kleine oder viele Dinge; Knete.mal vergröbert alles, etwa am Fernseher
  geo(g, f, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { g.deleteAttribute('uv'); if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); if (rx || ry || rz) { OB.rotation.set(rx, ry, rz); OB.position.set(0, 0, 0); OB.scale.setScalar(1); OB.updateMatrix(); g.applyMatrix4(OB.matrix); } g.translate(x, y, z); this.t.push(faerbe(g, f)); return this; }
  /* verschmolzene Form */
  w(f, teile, k = 0.08, res = 0.045) { this.t.push(faerbe(haut(teile, k, res * this.grob).clone(), f)); return this; }
  r(r, f, x, y, z, sx = 1, sy = 1, sz = 1, fein = r * Math.max(sx, sy) < 0.07 ? 7 : r < 0.16 ? 10 : 14, rx, ry, rz) { fein = Math.max(6, Math.round(fein / Knete.mal)); const g = new T.SphereGeometry(r, fein, Math.round(fein * 0.7)); g.scale(sx, sy, sz); g.computeVertexNormals(); return this.geo(g, f, x, y, z, rx, ry, rz); }
  kg(r1, r2, h, f, x, y, z, rx = 0, ry = 0, rz = 0, n = 10) { return this.geo(new T.CylinderGeometry(r1, r2, h, n), f, x, y, z, rx, ry, rz); }
  q(w, h, d, f, x, y, z, e = 0.08, rx, ry, rz) { return this.geo(new T.RoundedBoxGeometry(w, h, d, Math.min(w, h) > 0.45 && Math.max(w, h) < 1.2 ? 2 : 1, Math.min(e, w / 2.1, h / 2.1, d / 2.1)), f, x, y, z, rx, ry, rz); }
  o(r, d, f, x, y, z, rx = 0, ry = 0, rz = 0, bogen = 6.2832) { return this.geo(new T.TorusGeometry(r, d, r < 0.2 ? 5 : 6, r < 0.2 ? 12 : r < 0.6 ? 18 : 24, bogen), f, x, y, z, rx, ry, rz); }
  b(w, h, d, f, x, y, z, rx, ry, rz) { return this.geo(new T.BoxGeometry(w, h, d), f, x, y, z, rx, ry, rz); }
  stab(a, b, r, f, r2 = r, n = 6) { VA.set(...a); VB.set(...b).sub(VA); const l = VB.length(), g = new T.CylinderGeometry(r2, r, l, n); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(OBEN, VB.normalize())); return this.geo(g, f, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); }
  bogen(p, r, f, r2 = r) { for (let i = 1; i < p.length; i++) { this.stab(p[i - 1], p[i], r + (r2 - r) * (i - 1) / (p.length - 1), f, r + (r2 - r) * i / (p.length - 1)); this.r(r + (r2 - r) * i / (p.length - 1), f, ...p[i], 1, 1, 1, 6); } return this.r(r, f, ...p[0], 1, 1, 1, 6); }
  netz(m) { const g = T.mergeGeometries(this.t), q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; this.t.forEach(x => x.dispose()); this.t = []; return q; }
}
/* Material: rand = Lichtkante, glanz = heller Punkt, karte = gemaltes Muster aus der Welt heraus (keine Nähte), wind = Gras bewegt sich */
export const uhr = { value: 0 };
export function stoff({ rand = 0.35, randfarbe = '#ffffff', glanz = 0.18, hart = 30, karte = null, mass = 0.25, wind = false, ...mehr } = {}) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, ...mehr }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uRand: { value: new T.Color(randfarbe).multiplyScalar(rand) }, uGlanz: { value: glanz }, uHart: { value: hart }, uUhr: uhr, ...(karte ? { karte: { value: karte }, uMass: { value: mass } } : {}) });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOrt; varying vec3 vRicht; uniform float uUhr;').replace('#include <begin_vertex>', '#include <begin_vertex>' + (wind ? '\n{ float h = fract(transformed.y + 0.001) ; transformed.x += sin(uUhr * 2.0 + transformed.x * 1.3 + transformed.z) * 0.05 * clamp(color.g, 0.0, 1.0) * h; }' : '')).replace('#include <project_vertex>', '#include <project_vertex>\nvOrt = (modelMatrix * vec4(transformed, 1.0)).xyz; vRicht = objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOrt; varying vec3 vRicht; uniform vec3 uRand; uniform float uGlanz; uniform float uHart;' + (karte ? ' uniform sampler2D karte; uniform float uMass;' : '')).replace('#include <color_fragment>', '#include <color_fragment>' + (karte ? '\n{ vec3 a = abs(vRicht); vec2 q = a.y > 0.6 ? vOrt.xz : a.z >= a.x ? vOrt.xy : vOrt.zy; diffuseColor.rgb *= texture2D(karte, q * uMass).rgb; }' : ''))
      .replace('#include <opaque_fragment>', 'vec3 sicht = normalize(vViewPosition); float kante = pow(1.0 - clamp(dot(normal, sicht), 0.0, 1.0), 2.6); outgoingLight += uRand * kante * (0.45 + 0.55 * clamp(normal.y + 0.3, 0.0, 1.0)); outgoingLight += vec3(uGlanz * pow(clamp(dot(normal, normalize(sicht + vec3(-0.45, 0.8, 0.75))), 0.0, 1.0), uHart));\n#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => `knete${karte ? 1 : 0}${wind ? 1 : 0}`; return m;
}
export const HAUT = stoff({ rand: 0.32, glanz: 0.1, hart: 14 }), LACK = stoff({ rand: 0.4, glanz: 0.55, hart: 46 }), LEUCHT = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

// ---- Gemalte Muster, nahtlos und hell, damit die Farbe des Modells bestimmt ----
export function zufall(s) { return () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; }
const muster = {}, N = 256;
function mal(k, f) { return muster[k] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), rund = (a, b, r, g) => { for (const i of [-N, 0, N]) for (const j of [-N, 0, N]) { if (a + i < -r || a + i > N + r || b + j < -r || b + j > N + r) continue; x.save(); x.translate(a + i, b + j); g(x); x.restore(); } }; f(x, rund, zufall(77)); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; })(); }
const wolken = (x, rund, z, n, r, a = 0.05) => { for (let i = 0; i < n; i++) { const q = r * (0.5 + z()), d = z() < 0.5; rund(z() * N, z() * N, q, c => { const v = c.createRadialGradient(0, 0, 0, 0, 0, q); v.addColorStop(0, d ? `rgba(70,45,60,${a * 1.6})` : `rgba(255,255,255,${a * 3})`); v.addColorStop(1, d ? 'rgba(70,45,60,0)' : 'rgba(255,255,255,0)'); c.fillStyle = v; c.beginPath(); c.arc(0, 0, q, 0, 7); c.fill(); }); } };
const stein = (c, r, f, z) => { const p = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, q = r * (0.78 + z() * 0.3); return [Math.cos(a) * q * 1.25, Math.sin(a) * q]; }); const zug = (dx, dy, m) => { c.beginPath(); p.forEach((q, i) => { const n = p[(i + 1) % 9], a = (q[0] + n[0]) / 2 * m + dx, b = (q[1] + n[1]) / 2 * m + dy; if (i) c.quadraticCurveTo(q[0] * m + dx, q[1] * m + dy, a, b); else c.moveTo(a, b); }); c.quadraticCurveTo(p[0][0] * m + dx, p[0][1] * m + dy, (p[0][0] + p[1][0]) / 2 * m + dx, (p[0][1] + p[1][1]) / 2 * m + dy); c.fill(); }; c.fillStyle = 'rgba(60,35,45,.35)'; zug(0, r * 0.18, 1.06); c.fillStyle = f; zug(0, 0, 1); c.fillStyle = 'rgba(255,255,255,.45)'; zug(-r * 0.12, -r * 0.18, 0.62); };
export const ERDE = () => mal('erde', (x, rund, z) => { x.fillStyle = '#ece4e0'; x.fillRect(0, 0, N, N); wolken(x, rund, z, 90, 34); for (let i = 0; i < 26; i++) { const r = 4 + z() * z() * 20, s = Math.floor(z() * 1e6) + 5, f = ['#fffdf8', '#dcd0cc', '#f4ebe4', '#cdbfba'][i % 4]; rund(z() * N, z() * N, r * 1.6, c => stein(c, r, f, zufall(s))); } });
export const GRAS = () => mal('gras', (x, rund, z) => { x.fillStyle = '#f0f0ea'; x.fillRect(0, 0, N, N); wolken(x, rund, z, 60, 40, 0.06); for (let i = 0; i < 900; i++) { const l = 5 + z() * 9, h = z() < 0.5, w = (z() - 0.5) * 5; rund(z() * N, z() * N, 14, c => { c.strokeStyle = h ? 'rgba(255,255,255,.5)' : 'rgba(60,90,50,.16)'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -l * 0.6, w, -l); c.stroke(); }); } });
export const QUADER = () => mal('quader', (x, rund, z) => { x.fillStyle = '#a49a9e'; x.fillRect(0, 0, N, N); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const a = c * 128 + (r % 2) * 64, b = r * 64, t = 226 + z() * 29, s = z(); rund(a, b, 140, q => { q.fillStyle = 'rgba(50,35,55,.35)'; q.beginPath(); q.roundRect(3, 5, 122, 57, 12); q.fill(); const v = q.createLinearGradient(0, 3, 0, 60); v.addColorStop(0, '#ffffff'); v.addColorStop(0.18, `rgb(${t},${t - 3},${t - 4})`); v.addColorStop(1, `rgb(${t - 26},${t - 31},${t - 30})`); q.fillStyle = v; q.beginPath(); q.roundRect(3, 2, 122, 57, 12); q.fill(); if (s < 0.5) { q.strokeStyle = 'rgba(70,50,70,.3)'; q.lineWidth = 2; q.beginPath(); q.moveTo(20 + s * 120, 3); q.lineTo(28 + s * 120, 16); q.lineTo(22 + s * 120, 26); q.stroke(); } }); } wolken(x, rund, z, 40, 26, 0.04); });
export const FELS = () => mal('fels', (x, rund, z) => { x.fillStyle = '#cfcad2'; x.fillRect(0, 0, N, N); for (let i = 0; i < 46; i++) { const r = 16 + z() * 20, s = i * 31 + 7, t = 214 + Math.floor(z() * 38); rund(z() * N, z() * N, r * 1.6, c => stein(c, r, `rgb(${t},${t},${t})`, zufall(s))); } });
export const HOLZ = () => mal('holz', (x, rund, z) => { x.fillStyle = '#efe6dc'; x.fillRect(0, 0, N, N); for (let r = 0; r < 4; r++) { const t = 0.02 + z() * 0.09; x.fillStyle = `rgba(80,45,20,${t})`; x.fillRect(0, r * 64, N, 64); for (let i = 0; i < 7; i++) { const y = r * 64 + 8 + i * 8, w = z() * 6; x.strokeStyle = `rgba(90,50,20,${0.1 + z() * 0.14})`; x.lineWidth = 1.5; x.beginPath(); for (let a = 0; a <= N; a += 8) x.lineTo(a, y + Math.sin(a / N * 6.283 * (1 + i % 2) + w) * 3); x.stroke(); } x.fillStyle = 'rgba(60,30,15,.45)'; x.fillRect(0, r * 64 + 61, N, 3); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0, r * 64, N, 3); } });
