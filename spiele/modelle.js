/* 3D-Modelle: Figuren, Wellensittiche und die 18 Waffen. Vorn ist -z, Einheiten in Metern. */
import * as T from '../vendor/three.js';
import { FIG, VOGEL, VOEGEL } from '../figuren.js';

// ---- Baukasten: viele Teile werden zu einem einzigen Netz mit Eckenfarben ----
const V = (x, y, z) => new T.Vector3(x, y, z);
export const STOFF = {
  matt: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }),
  haar: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }),
  glatt: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.12 }),
  licht: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
};
export class Bau {
  constructor() { this.t = []; }
  geo(g, farbe, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed();
    if (rx || ry || rz) { const o = new T.Object3D(); o.rotation.set(rx, ry, rz); o.updateMatrix(); g.applyMatrix4(o.matrix); }
    g.translate(x, y, z);
    const f = new T.Color(farbe), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([f.r, f.g, f.b], i * 3);
    g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); this.t.push(g);
    return this;
  }
  b(w, h, d, f, x, y, z, rx, ry, rz, r = 0.25) { return this.geo(new T.RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * r), f, x, y, z, rx, ry, rz); }
  k(r, f, x, y, z, sx = 1, sy = 1, sz = 1) { const g = new T.SphereGeometry(r, 14, 10); g.scale(sx, sy, sz); return this.geo(g, f, x, y, z); }
  z(r, l, f, x, y, z, r2 = r, n = 16) { const g = new T.CylinderGeometry(r2, r, l, n); g.rotateX(-Math.PI / 2); return this.geo(g, f, x, y, z); } // Rohr entlang z, r2 vorn
  ring(r, d, f, x, y, z, rx, ry, rz) { return this.geo(new T.TorusGeometry(r, d, 8, 22), f, x, y, z, rx, ry, rz); }
  stab(a, b, r, f, r2 = r) {
    const d = V(...b).sub(V(...a)), g = new T.CylinderGeometry(r2, r, d.length(), 12);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()));
    const m = V(...a).add(V(...b)).multiplyScalar(0.5); this.geo(g, f, m.x, m.y, m.z); return this.k(r2, f, ...b);
  }
  netz(m = STOFF.matt) { const n = new T.Mesh(T.mergeGeometries(this.t), m); n.castShadow = true; n.receiveShadow = true; this.t.forEach(g => g.dispose()); this.t = []; return n; }
}
export const dunkel = (f, m) => '#' + new T.Color(f).multiplyScalar(m).getHexString();

// ---- Kopf ----
function gesicht(f) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d'), E = (a, b, r, s, w = 0) => { x.beginPath(); x.ellipse(a, b, r, s, w, 0, 7); x.fill(); };
  x.fillStyle = f.haut; x.fillRect(0, 0, 512, 512);
  let g = x.createLinearGradient(0, 300, 0, 512); g.addColorStop(0, '#0000'); g.addColorStop(1, '#7a2d1040'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  for (const a of [112, 400]) { g = x.createRadialGradient(a, 345, 4, a, 345, 62); g.addColorStop(0, '#ff5a4d70'); g.addColorStop(1, '#ff5a4d00'); x.fillStyle = g; x.fillRect(a - 70, 270, 140, 150); }
  if (f.bart) {
    x.fillStyle = f.haar; x.beginPath(); x.moveTo(20, 290); x.quadraticCurveTo(80, 372, 150, 372); x.quadraticCurveTo(256, 330, 362, 372); x.quadraticCurveTo(432, 372, 492, 290); x.lineTo(512, 512); x.lineTo(0, 512); x.fill();
  }
  for (const s of [-1, 1]) {
    const a = 256 + s * 92, b = 262;
    x.save(); x.translate(a, b); x.scale(1.2, 1.2); x.translate(-a, -b);
    x.fillStyle = '#00000022'; E(a, b + 4, 53, 61);
    x.save(); x.beginPath(); x.ellipse(a, b, 49, 57, 0, 0, 7); x.clip();
    x.fillStyle = '#fff'; x.fillRect(a - 60, b - 70, 120, 140);
    g = x.createRadialGradient(a - s * 6, b + 14, 6, a - s * 6, b + 4, 41); g.addColorStop(0, f.auge2); g.addColorStop(0.55, f.auge); g.addColorStop(1, dunkel(f.auge, 0.3)); x.fillStyle = g; E(a - s * 6, b + 4, 39, 45);
    x.strokeStyle = '#ffffff38'; x.lineWidth = 3; for (let i = 0; i < 18; i++) { const w = i * 0.349; x.beginPath(); x.moveTo(a - s * 6 + Math.cos(w) * 20, b + 4 + Math.sin(w) * 23); x.lineTo(a - s * 6 + Math.cos(w) * 32, b + 4 + Math.sin(w) * 37); x.stroke(); }
    x.fillStyle = '#0b0d14'; E(a - s * 6, b + 4, 17, 21); x.fillStyle = '#fff'; E(a - s * 6 + 14, b - 15, 11, 13); E(a - s * 6 - 13, b + 23, 6, 7);
    g = x.createLinearGradient(0, b - 57, 0, b - 15); g.addColorStop(0, '#00000050'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(a - 60, b - 60, 120, 50); x.restore();
    x.strokeStyle = '#1d110c'; x.lineCap = 'round'; x.lineWidth = f.frau ? 13 : 8; x.beginPath(); x.ellipse(a, b, 50, 58, 0, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
    if (f.frau) { x.lineWidth = 8; for (const [p, q, u, v] of [[44, -30, 64, -46], [34, -46, 49, -65], [49, -12, 70, -21]]) { x.beginPath(); x.moveTo(a + s * p, b + q); x.lineTo(a + s * u, b + v); x.stroke(); } }
    x.restore(); x.translate(0, -8); x.strokeStyle = f.brau; x.lineWidth = f.frau ? 13 : 20; x.beginPath(); x.moveTo(a - s * 44, b - 86); x.quadraticCurveTo(a + s * 8, b - 110, a + s * 52, b - 82); x.stroke(); x.translate(0, 8);
  }
  x.strokeStyle = '#8a3d2055'; x.lineWidth = 8; x.beginPath(); x.moveTo(243, 328); x.quadraticCurveTo(256, 340, 269, 328); x.stroke();
  if (f.bart || !f.frau) { x.fillStyle = '#7c2a26'; x.beginPath(); x.moveTo(206, 384); x.quadraticCurveTo(256, 402, 306, 384); x.quadraticCurveTo(256, 446, 206, 384); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(214, 387); x.quadraticCurveTo(256, 402, 298, 387); x.quadraticCurveTo(256, 418, 214, 387); x.fill(); }
  else { x.fillStyle = '#d5485a'; x.beginPath(); x.moveTo(208, 388); x.quadraticCurveTo(240, 372, 256, 382); x.quadraticCurveTo(272, 372, 304, 388); x.quadraticCurveTo(256, 436, 208, 388); x.fill(); x.strokeStyle = '#8f2338'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(196, 380); x.quadraticCurveTo(256, 414, 316, 380); x.stroke(); x.fillStyle = '#ffffff66'; E(262, 408, 15, 4); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function kopf(id) {
  const f = FIG[id], g = new T.Group(), H = 0.58, geo = new T.RoundedBoxGeometry(0.6, H, 0.56, 6, 0.21), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 - p.getX(i) / 0.6, 0.5 + p.getY(i) / H);
  const k = new T.Mesh(geo, new T.MeshStandardMaterial({ map: gesicht(f), roughness: 0.72 })); k.castShadow = k.receiveShadow = true; g.add(k);
  const h = new Bau(), A = f.haar, B = f.haar2, C = dunkel(A, 0.72), haut = new Bau();
  for (const s of [-1, 1]) haut.k(0.075, f.haut, s * 0.305, -0.02, 0.02, 0.6, 1, 0.8);
  haut.k(0.028, dunkel(f.haut, 0.97), 0, -0.065, -0.28, 1, 0.8, 0.8);
  const strang = (pkt, r, f1, r2 = r * 0.5) => { for (let i = 1; i < pkt.length; i++) { const q = i / (pkt.length - 1); h.stab(pkt[i - 1], pkt[i], r + (r2 - r) * (i - 1) / (pkt.length - 1), f1, r + (r2 - r) * q); } };
  const kappe = (f1, u = 0) => h.geo((() => { const q = new T.SphereGeometry(0.352, 30, 18, 0, 7, 0, 1.72); q.rotateX(0.6); q.scale(1.02, 1.01, 0.96); return q; })(), f1, 0, 0.03 + u, 0.02);
  if (f.stil === 'lang') {
    kappe(A); h.k(0.33, A, 0, 0, 0.1, 1, 1, 0.82);
    for (let i = 0; i < 15; i++) { const w = -0.25 + i / 14 * 3.64, c = Math.cos(w), s = Math.sin(w), L = 0.62 + (i % 3) * 0.035; strang([[c * 0.29, 0.14, 0.03 + s * 0.25], [c * 0.335, -0.14, 0.05 + s * 0.27], [c * 0.32, -0.42, 0.08 + s * 0.24], [c * 0.29 + (i % 2) * 0.02, -L, 0.06 + s * 0.23]], 0.075, [A, B, C, A][i % 4], 0.03); }
    for (const s of [-1, 1]) { strang([[0.05, 0.33, -0.2], [s * 0.17 + 0.03, 0.26, -0.285], [s * 0.285, 0.08, -0.25], [s * 0.325, -0.16, -0.16], [s * 0.31, -0.44, -0.12]], 0.062, B, 0.026); strang([[0.05, 0.36, -0.12], [s * 0.22, 0.27, -0.22], [s * 0.32, 0.06, -0.16], [s * 0.345, -0.25, -0.05]], 0.07, A, 0.04); }
  } else if (f.stil === 'locken') {
    kappe(C); h.k(0.32, C, 0, 0.04, 0.08);
    for (let i = 0; i < 92; i++) {
      const y = 1 - i / 91 * 1.25, r = Math.sqrt(Math.max(0, 1 - y * y)), w = i * 2.39996, X = Math.cos(w) * r, Z = Math.sin(w) * r;
      if (Z < -0.45 && y < 0.62 || Math.abs(X) > 0.8 && Z < -0.1 && y < 0.1) continue;
      const q = 0.36 + (i % 3) * 0.014, u = 0.056 + (i % 4) * 0.007; h.ring(u, 0.03, [A, B, A, C][i % 4], X * q, y * q + 0.045, Z * q * 0.96 + 0.035, i * 1.3, i * 2.1, 0); h.k(u * 0.72, A, X * q, y * q + 0.045, Z * q * 0.96 + 0.035);
    }
  } else if (f.stil === 'bob') {
    kappe(A); h.k(0.335, A, 0, -0.02, 0.09, 1, 1, 0.82);
    for (let i = 0; i < 17; i++) { const w = -0.3 + i / 16 * 3.74, c = Math.cos(w), s = Math.sin(w); strang([[c * 0.3, 0.12, 0.03 + s * 0.26], [c * 0.35, -0.12, 0.03 + s * 0.29], [c * 0.325, -0.32, 0.02 + s * 0.26]], 0.074, [A, B, A, C][i % 4], 0.05); }
    for (let i = 0; i < 8; i++) { const a = -0.23 + i * 0.066; strang([[a * 0.7, 0.33, -0.16], [a, 0.24, -0.27], [a * 1.08, 0.135, -0.3]], 0.05, i % 2 ? A : B, 0.032); }
  } else if (f.stil === 'dutt') {
    kappe(A); h.k(0.33, A, 0, 0.02, 0.08, 1, 1, 0.84); h.k(0.15, A, 0, 0.44, 0.08); h.ring(0.105, 0.045, B, 0, 0.42, 0.08, Math.PI / 2, 0, 0); h.ring(0.1, 0.04, C, 0, 0.47, 0.08, 1.2, 0.5, 0); h.ring(0.095, 0.022, '#ffd33d', 0, 0.355, 0.08, Math.PI / 2, 0, 0);
    for (const s of [-1, 1]) { strang([[-0.04, 0.35, -0.14], [s * 0.15 - 0.02, 0.27, -0.265], [s * 0.27, 0.13, -0.25], [s * 0.325, -0.02, -0.12]], 0.06, B, 0.035); strang([[s * 0.31, 0.03, -0.17], [s * 0.325, -0.14, -0.19], [s * 0.3, -0.26, -0.18]], 0.025, A, 0.012); }
  } else {
    kappe(A); h.k(0.325, A, 0, 0.03, 0.085, 1, 0.95, 0.84);
    for (const s of [-1, 1]) h.b(0.05, 0.18, 0.15, A, s * 0.305, 0.06, -0.06);
    if (f.stil === 'kurz') for (let i = 0; i < 26; i++) { const a = (i % 7 - 3) * 0.088, z = -0.24 + Math.floor(i / 7) * 0.13; strang([[a, 0.27 - Math.abs(a) * 0.25, z + 0.06], [a * 1.05 + 0.03, 0.385 - Math.abs(a) * 0.4, z], [a * 1.1 + 0.08, 0.4 - Math.abs(a) * 0.5, z - 0.07]], 0.066, [A, B, A][i % 3], 0.022); }
    else { h.geo(new T.SphereGeometry(0.372, 28, 12, 0, 7, 0, 1.45), f.kappe, 0, 0.1, 0.03, 0.12); h.geo(new T.CylinderGeometry(0.3, 0.31, 0.035, 26, 1, false, Math.PI / 2, Math.PI), dunkel(f.kappe, 0.75), 0, 0.18, -0.24, 0.16, 0, 0); h.k(0.03, '#fff', 0, 0.475, 0.03, 1, 0.6, 1); h.ring(0.374, 0.013, dunkel(f.kappe, 0.7), 0, 0.14, 0.03, Math.PI / 2 + 0.12, 0, 0); h.b(0.13, 0.1, 0.02, '#ffd33d', 0, 0.3, -0.285, 0.55, 0, 0); }
  }
  if (f.bart) for (let i = 0; i < 9; i++) { const a = -0.24 + i * 0.06; h.k(0.07, i % 2 ? A : B, a, -0.24 - 0.05 * (1 - Math.abs(a) / 0.24), -0.2 + a * a * 1.6, 1, 1.1, 0.8); }
  g.add(h.netz(STOFF.haar));
  if (f.brille) { for (const s of [-1, 1]) { haut.ring(0.093, 0.013, '#2b2b38', s * 0.107, -0.01, -0.297, 0, s * -0.12, 0); haut.stab([s * 0.2, 0, -0.28], [s * 0.31, 0.01, 0.02], 0.01, '#2b2b38'); } haut.stab([-0.02, 0, -0.305], [0.02, 0, -0.305], 0.012, '#2b2b38'); }
  if (id === 'dilek') for (const s of [-1, 1]) haut.k(0.022, '#ffd33d', s * 0.325, -0.1, -0.01);
  g.add(haut.netz()); g.position.y = 1.53;
  return g;
}

// ---- Körper ----
function rumpf(id) {
  const f = FIG[id], b = new Bau(), t = f.top, d = dunkel(t, 0.72), l = '#' + new T.Color(t).lerp(new T.Color('#fff'), 0.35).getHexString();
  const g = new T.CylinderGeometry(0.19, 0.225, 0.42, 22); g.scale(1.12, 1, 0.78); b.geo(g, t, 0, 0.98, 0);
  b.k(0.19, t, 0, 1.17, 0, 1.22, 0.5, 0.8); b.stab([0, 1.18, 0], [0, 1.3, 0], 0.075, f.haut);
  b.geo((() => { const q = new T.CylinderGeometry(0.228, 0.215, 0.13, 22); q.scale(1.1, 1, 0.8); return q; })(), f.hose, 0, 0.75, 0);
  const guertel = (c, s) => { const r = new T.TorusGeometry(0.222, 0.02, 8, 28); r.rotateX(Math.PI / 2); r.scale(1.12, 1, 0.8); b.geo(r, c, 0, 0.79, 0); if (s) b.b(0.07, 0.055, 0.03, s, 0, 0.79, -0.185); };
  const kragen = (c, r = 0.105) => b.ring(r, 0.025, c, 0, 1.235, -0.01, Math.PI / 2 - 0.15, 0, 0);
  if (id === 'dilek') { guertel(dunkel(t, 0.6), '#ffd33d'); kragen(l); b.k(0.05, '#ffd33d', 0.075, 1.07, -0.155, 1, 0.8, 0.5); b.k(0.032, '#ffe56b', 0.11, 1.105, -0.15, 1, 1, 0.6); b.geo(new T.ConeGeometry(0.011, 0.03, 6), '#e8963a', 0.145, 1.1, -0.15, 0, 0, -1.57); b.k(0.016, '#7fe0e6', 0, 1.15, -0.165); }
  if (id === 'emre') { guertel('#23314a'); b.ring(0.135, 0.055, d, 0, 1.225, 0.035, Math.PI / 2 - 0.35, 0, 0); for (const s of [-1, 1]) { b.stab([s * 0.055, 1.18, -0.14], [s * 0.06, 1.03, -0.172], 0.009, '#fff'); } b.b(0.25, 0.11, 0.05, d, 0, 0.89, -0.155, 0, 0, 0, 0.4); }
  if (id === 'mira') { guertel('#1d1a26', '#d9dee6'); for (const s of [-1, 1]) b.b(0.085, 0.13, 0.03, d, s * 0.075, 1.17, -0.15, 0.2, 0, s * 0.45); b.b(0.1, 0.4, 0.03, '#23202e', 0, 0.99, -0.155, -0.05); b.stab([0.055, 1.13, -0.168], [0.055, 0.83, -0.182], 0.007, '#d9dee6'); }
  if (id === 'leon') { guertel('#3b2a1e', '#c9ced8'); kragen('#fff', 0.1); for (const y of [0.93, 1.02]) { const r = new T.TorusGeometry(0.207, 0.016, 8, 28); r.rotateX(Math.PI / 2); r.scale(1.12, 1.2, 0.79); b.geo(r, '#fff', 0, y, 0); } }
  if (id === 'aylin') { kragen(l, 0.095); b.ring(0.09, 0.02, l, 0, 1.265, 0, Math.PI / 2, 0, 0); for (let i = 0; i < 5; i++) b.b(0.035, 0.035, 0.02, '#ffd33d', (i - 2) * 0.075, 0.97, -0.17 + Math.abs(i - 2) * 0.012, 0, 0, 0.785); const q = new T.CylinderGeometry(0.225, 0.3, 0.2, 22); q.scale(1.08, 1, 0.85); b.geo(q, f.hose, 0, 0.7, 0); }
  if (id === 'kaan') { guertel('#111', '#ffd33d'); for (const s of [-1, 1]) b.b(0.14, 0.38, 0.05, '#12a594', s * 0.13, 1.0, -0.14, 0, s * 0.25); for (let i = 0; i < 13; i++) { const w = Math.PI * i / 12; b.k(0.015, '#ffd33d', Math.cos(w) * 0.1, 1.19 - Math.sin(w) * 0.13, -0.14 - Math.sin(w) * 0.035); } b.k(0.032, '#ffd33d', 0, 1.04, -0.185, 1, 1, 0.4); }
  return b.netz();
}
function bein(id, s) {
  const f = FIG[id], b = new Bau(), rock = id === 'aylin', h = rock ? '#f0d9c8' : f.hose, S = f.schuh;
  b.k(0.105, h, 0, 0, 0).stab([0, 0, 0], [0, -0.3, -0.005], 0.102, h, 0.085).stab([0, -0.3, -0.005], [0, -0.55, 0.01], 0.085, h, 0.075);
  if (!rock) b.ring(0.074, 0.018, dunkel(h, 0.8), 0, -0.55, 0.01, Math.PI / 2, 0, 0);
  b.b(0.17, 0.12, 0.29, S, 0, -0.625, -0.045, 0, 0, 0, 0.45); b.b(0.18, 0.04, 0.31, S === '#ffffff' || S === '#f1f1f1' ? '#cfd8e2' : '#f4f4f4', 0, -0.69, -0.045, 0, 0, 0, 0.45); b.b(0.1, 0.025, 0.1, dunkel(S, 0.8), 0, -0.565, -0.08, 0.35);
  const g = new T.Group(); g.add(b.netz()); g.position.set(s * 0.115, 0.71, 0); return g;
}
/* Arm von der Schulter zur Hand mit Ellbogen */
function arm(b, id, schulter, ell, hand) {
  const f = FIG[id], lang = id === 'emre' || id === 'aylin' || id === 'mira', m = ell.map((v, i) => (schulter[i] + v) / 2);
  b.k(0.092, f.top, ...schulter).stab(schulter, lang ? ell : m, 0.088, f.top, 0.075); if (!lang) b.stab(m, ell, 0.058, f.haut, 0.055);
  const v = ell.map((q, i) => q + (hand[i] - q) * 0.72); b.stab(ell, lang ? v : hand, lang ? 0.074 : 0.055, lang ? f.top : f.haut, lang ? 0.062 : 0.045); if (lang) b.stab(v, hand, 0.045, f.haut);
  b.k(0.066, f.haut, ...hand, 1, 0.9, 1.1);
}
export function mensch(id, waffen = true) {
  const g = new T.Group(), k = kopf(id), oben = new T.Group(), b = new Bau(), beine = [bein(id, -1), bein(id, 1)];
  let hand = null;
  if (waffen) { // Arme und Waffe drehen sich gemeinsam um die Schultern
    arm(b, id, [0.265, -0.05, 0], [0.3, -0.25, -0.13], [0.15, -0.2, -0.3]); arm(b, id, [-0.265, -0.05, 0], [-0.24, -0.25, -0.2], [0.09, -0.17, -0.52]);
    hand = new T.Group(); hand.position.set(0.14, -0.13, -0.32); [0, 1, 2].forEach(i => hand.add(waffe(id, i))); oben.add(hand);
  } else { arm(b, id, [0.265, -0.05, 0], [0.335, -0.28, 0.02], [0.33, -0.48, -0.05]); arm(b, id, [-0.265, -0.05, 0], [-0.335, -0.28, 0.02], [-0.33, -0.48, -0.05]); }
  oben.add(b.netz()); oben.position.y = 1.2; g.add(rumpf(id), k, oben, ...beine);
  const v = id === 'dilek' ? VOEGEL.map(vogel) : []; if (v.length) g.add(...v);
  return { g, k, oben, hand, b: beine, v };
}
/* Arme für die eigene Sicht */
export function haende(id) { const b = new Bau(); arm(b, id, [0.2, -0.32, 0.62], [0.13, -0.22, 0.34], [0.012, -0.07, 0.03]); arm(b, id, [-0.42, -0.4, 0.45], [-0.26, -0.26, 0.12], [-0.045, -0.055, -0.2]); return b.netz(); }

export function vogel(art) {
  const v = VOGEL[art], g = new T.Group(), b = new Bau();
  b.k(0.1, v.bauch, 0, 0, 0, 0.92, 0.95, 1.5).k(0.085, v.kopf, 0, 0.085, -0.125).k(0.075, v.kopf, 0, 0.045, -0.08, 1, 1, 1.1);
  b.geo(new T.ConeGeometry(0.024, 0.055, 8), '#e8963a', 0, 0.066, -0.215, -2.3).k(0.022, v.streif, 0, 0.092, -0.205, 1.2, 0.7, 0.6);
  for (const s of [-1, 1]) { b.k(0.017, '#10151d', s * 0.066, 0.103, -0.168).k(0.006, '#fff', s * 0.076, 0.11, -0.178).k(0.02, v.backe, s * 0.06, 0.052, -0.17, 0.7, 1, 1); b.stab([s * 0.03, -0.08, 0.02], [s * 0.03, -0.115, 0.045], 0.009, '#d98c7a'); }
  for (let i = 0; i < 4; i++) b.b(0.03, 0.01, 0.25 - i * 0.03, i % 2 ? v.streif : v.schwanz, (i - 1.5) * 0.022, -0.01, 0.24, -0.12, (i - 1.5) * -0.1);
  for (let i = 0; i < 4; i++) b.b(0.07 - i * 0.008, 0.008, 0.012, v.streif, 0, 0.165 - i * 0.012, -0.09 + i * 0.022, 0.4);
  g.add(b.netz());
  g.fl = [-1, 1].map(s => {
    const w = new T.Group(), q = new Bau(); w.position.set(s * 0.075, 0.04, -0.02);
    for (let i = 0; i < 5; i++) { q.b(0.2 - i * 0.012, 0.012, 0.055, i % 2 ? v.streif : v.fluegel, s * (0.1 + i * 0.004), -i * 0.002, i * 0.037 - 0.04, 0, s * -0.12 * i); }
    q.k(0.045, v.fluegel, s * 0.02, 0, 0, 1.3, 0.4, 1.7); w.add(q.netz()); w.s = s; g.add(w); return w;
  });
  return g;
}
export function flattern(voegel, t, um) {
  voegel.forEach((g, i) => { const [x, y, z] = um[i]; g.position.set(x + Math.sin(t * 1.3 + i * 2) * 0.07, y + Math.sin(t * 2.6 + i * 1.7) * 0.07, z); g.rotation.z = Math.sin(t * 1.3 + i) * 0.12; g.fl.forEach(w => { w.rotation.z = w.s * (Math.sin(t * 24 + i) * 0.75 + 0.15); }); });
}

// ---- Waffen: b = Körper, l = leuchtende Teile. Griff am Nullpunkt, Mündung vorn. ----
const N = '#1b2636', M = '#8b98a8', W = '#f4f7fa', G = '#ffd33d', HZ = '#9a5a2c';
const griff = (b, f = N, z = 0.05) => b.b(0.05, 0.15, 0.075, f, 0, -0.085, z, 0.28, 0, 0, 0.35).ring(0.034, 0.008, N, 0, -0.04, z - 0.075, 0, Math.PI / 2, 0);
const BAU = {
  dilek: [
    (b, l) => { griff(b, '#7a5bd0'); b.b(0.085, 0.115, 0.36, G, 0, 0.03, -0.08, 0, 0, 0, 0.4).b(0.088, 0.035, 0.3, W, 0, 0.0, -0.08).z(0.028, 0.2, N, 0, 0.035, -0.34, 0.024).ring(0.034, 0.01, G, 0, 0.035, -0.43).b(0.045, 0.16, 0.06, '#7a5bd0', 0, -0.09, -0.16, -0.12); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.b(0.012, 0.035, 0.16 - i * 0.03, i % 2 ? '#a9defa' : '#3d92ea', s * 0.05, 0.07 - i * 0.03, 0.02 + i * 0.015, -0.25, s * 0.22); b.k(0.035, '#ffe56b', 0, 0.105, -0.17).geo(new T.ConeGeometry(0.012, 0.035, 8), '#e8963a', 0, 0.1, -0.215, -1.57); l.k(0.012, '#8ff', 0, 0.035, -0.445); },
    (b, l) => { griff(b, HZ); for (const s of [-1, 1]) b.z(0.032, 0.4, '#3d92ea', s * 0.034, 0.045, -0.27, 0.038); b.b(0.13, 0.1, 0.2, W, 0, 0.03, -0.04, 0, 0, 0, 0.35).b(0.1, 0.06, 0.2, HZ, 0, -0.01, -0.26, 0, 0, 0, 0.4).b(0.06, 0.1, 0.2, HZ, 0, -0.01, 0.17, -0.12, 0, 0, 0.4).k(0.062, '#e9c46a', 0, 0.12, -0.03, 1, 0.9, 1.2).ring(0.055, 0.012, G, 0, 0.09, -0.03, 1.57); for (let i = 0; i < 6; i++) b.k(0.012, '#8a5a12', Math.cos(i) * 0.035, 0.165, -0.03 + Math.sin(i) * 0.04); for (const s of [-1, 1]) l.z(0.02, 0.01, '#ffe56b', s * 0.034, 0.045, -0.475); },
    (b, l) => { griff(b, '#7a5bd0'); b.b(0.06, 0.07, 0.5, '#a9defa', 0, 0.02, -0.13, 0, 0, 0, 0.4).b(0.055, 0.1, 0.18, W, 0, -0.01, 0.2, 0, 0, 0, 0.4); for (const s of [-1, 1]) { b.stab([0, 0.03, -0.36], [s * 0.16, 0.04, -0.33], 0.018, '#3d92ea', 0.014).stab([s * 0.16, 0.04, -0.33], [s * 0.25, 0.04, -0.22], 0.014, G, 0.008); l.stab([s * 0.25, 0.04, -0.22], [0, 0.045, -0.06], 0.004, '#d8fbff'); } b.z(0.032, 0.17, N, 0, 0.115, -0.07, 0.036).b(0.02, 0.05, 0.05, N, 0, 0.075, -0.07); l.z(0.028, 0.006, '#7fe8ff', 0, 0.115, -0.157); b.z(0.008, 0.4, W, 0, 0.06, -0.26); l.geo(new T.ConeGeometry(0.02, 0.06, 6), '#7fe8ff', 0, 0.06, -0.48, -1.57); }
  ],
  emre: [
    (b, l) => { griff(b, HZ); b.b(0.075, 0.11, 0.38, '#2c9a63', 0, 0.02, -0.1, 0, 0, 0, 0.3).b(0.08, 0.03, 0.34, '#1c6b43', 0, 0.075, -0.1).z(0.022, 0.28, N, 0, 0.03, -0.42).z(0.034, 0.08, M, 0, 0.03, -0.53).b(0.045, 0.17, 0.07, N, 0, -0.1, -0.15, -0.25).b(0.055, 0.09, 0.18, HZ, 0, 0, 0.19, -0.08); for (let i = 0; i < 5; i++) b.b(0.084, 0.012, 0.018, '#7fe0a4', 0, 0.02, -0.02 - i * 0.045); for (const s of [-1, 1]) b.k(0.035, '#58d08a', s * 0.045, 0.075, 0.04, 0.3, 0.6, 1.5); l.b(0.082, 0.02, 0.05, '#7dff9b', 0, 0.045, -0.24); },
    (b, l) => { griff(b, HZ); b.z(0.048, 0.42, M, 0, 0.045, -0.25, 0.058).z(0.075, 0.06, G, 0, 0.045, -0.47, 0.09).b(0.1, 0.12, 0.2, '#1c6b43', 0, 0.03, 0, 0, 0, 0, 0.35).b(0.075, 0.07, 0.17, HZ, 0, -0.03, -0.27, 0, 0, 0, 0.45).b(0.06, 0.12, 0.22, HZ, 0, -0.02, 0.2, -0.15, 0, 0, 0.45); for (const z of [-0.1, -0.2, -0.36]) b.ring(0.056, 0.012, G, 0, 0.045, z); for (const s of [-1, 1]) b.k(0.024, G, s * 0.055, 0.04, 0.02); l.z(0.05, 0.01, '#ff9d2e', 0, 0.045, -0.5); },
    (b, l) => { griff(b, '#33415c'); b.b(0.06, 0.09, 0.42, '#33415c', 0, 0.01, -0.05, 0, 0, 0, 0.3).z(0.018, 0.55, N, 0, 0.03, -0.5).z(0.03, 0.1, '#2c9a63', 0, 0.03, -0.76).b(0.055, 0.1, 0.22, '#2c9a63', 0, -0.005, 0.24, 0, 0, 0, 0.35).z(0.036, 0.24, N, 0, 0.12, -0.08, 0.042).b(0.02, 0.05, 0.1, M, 0, 0.075, -0.08); l.z(0.034, 0.006, '#5dff8f', 0, 0.12, -0.202); for (const s of [-1, 1]) b.stab([0, -0.01, -0.36], [s * 0.07, -0.15, -0.42], 0.009, M); b.b(0.04, 0.1, 0.07, N, 0, -0.07, -0.11).stab([0.03, 0.03, 0.04], [0.085, 0.01, 0.05], 0.009, M).k(0.016, M, 0.09, 0.01, 0.05); }
  ],
  mira: [
    (b, l) => { griff(b, N); b.b(0.07, 0.1, 0.26, '#e5484d', 0, 0.03, -0.06, 0, 0, 0, 0.4).b(0.05, 0.05, 0.2, N, 0, 0.03, -0.27); for (const y of [0.075, -0.015]) b.b(0.02, 0.018, 0.22, '#e5484d', 0, y, -0.29); l.z(0.016, 0.26, '#ff5a7a', 0, 0.03, -0.31); for (let i = 0; i < 4; i++) b.ring(0.032, 0.007, M, 0, 0.03, -0.22 - i * 0.055); l.b(0.074, 0.02, 0.12, '#ff8fa6', 0, 0.05, -0.05); b.b(0.04, 0.03, 0.13, N, 0, 0.02, 0.13); },
    (b, l) => { griff(b, N); b.z(0.075, 0.13, '#23202e', 0, 0.02, -0.11).z(0.058, 0.24, '#e5484d', 0, 0.03, -0.29, 0.07).ring(0.07, 0.012, W, 0, 0.03, -0.41); for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3; b.k(0.026, '#ff5a6a', Math.cos(w) * 0.066, 0.02 + Math.sin(w) * 0.066, -0.11, 1, 1, 1.7); } b.b(0.07, 0.09, 0.14, '#b52f3a', 0, 0.02, 0.02, 0, 0, 0, 0.35).stab([0, 0.05, 0.09], [0, 0.12, 0.13], 0.01, '#2fa65a').k(0.03, '#2fa65a', 0.02, 0.125, 0.13, 1.3, 0.4, 0.8); l.z(0.05, 0.008, '#ffb0ba', 0, 0.03, -0.413); },
    (b, l) => { griff(b, '#b52f3a'); b.b(0.055, 0.075, 0.4, '#23202e', 0, 0.01, -0.06, 0, 0, 0, 0.35).b(0.05, 0.09, 0.2, '#e5484d', 0, 0, 0.22, 0.1, 0, 0, 0.4); for (const s of [-1, 1]) { b.b(0.014, 0.05, 0.5, '#e5484d', s * 0.026, 0.02, -0.48).b(0.01, 0.06, 0.1, W, s * 0.036, 0.02, -0.66, 0, s * 0.2); } for (let i = 0; i < 6; i++) l.b(0.036, 0.022, 0.03, i % 2 ? '#ff3d5e' : '#ff9fb0', 0, 0.02, -0.3 - i * 0.075); b.z(0.03, 0.2, '#e5484d', 0, 0.1, -0.05, 0.034).b(0.02, 0.04, 0.06, N, 0, 0.06, -0.05); l.z(0.027, 0.006, '#ff5a7a', 0, 0.1, -0.152); }
  ],
  leon: [
    (b, l) => { griff(b, '#f07f2e'); b.b(0.09, 0.12, 0.3, W, 0, 0.03, -0.07, 0, 0, 0, 0.45).z(0.036, 0.22, '#6aa7ea', 0, 0.04, -0.31, 0.03).b(0.06, 0.09, 0.15, '#f07f2e', 0, 0, 0.15, 0, 0, 0, 0.4); l.z(0.034, 0.17, '#8fe3ff', 0, 0.115, -0.07); for (const z of [-0.16, 0.02]) b.z(0.042, 0.025, '#3a7fd0', 0, 0.115, z); for (let i = 0; i < 3; i++) { const w = i * 2.094 + 0.5; b.geo(new T.ConeGeometry(0.016, 0.09, 5), '#c8f1ff', Math.cos(w) * 0.035, 0.04 + Math.sin(w) * 0.035, -0.42, -1.57); } l.k(0.014, '#dff8ff', 0, 0.04, -0.43); },
    (b, l) => { griff(b, '#3a7fd0'); b.z(0.07, 0.3, '#3a7fd0', 0, 0.035, -0.24, 0.085).z(0.092, 0.045, W, 0, 0.035, -0.39).b(0.12, 0.13, 0.17, '#f07f2e', 0, 0.03, -0.02, 0, 0, 0, 0.4).k(0.075, W, 0, 0.145, -0.03).k(0.05, W, 0.035, 0.125, 0.03).k(0.05, W, -0.035, 0.125, -0.075).b(0.06, 0.1, 0.16, '#f07f2e', 0, 0, 0.14, 0, 0, 0, 0.4); for (const z of [-0.14, -0.24]) b.ring(0.078, 0.01, W, 0, 0.035, z); l.z(0.07, 0.008, '#c8f1ff', 0, 0.035, -0.413); },
    (b, l) => { griff(b, '#f07f2e'); b.b(0.065, 0.09, 0.38, '#3a7fd0', 0, 0.01, -0.04, 0, 0, 0, 0.35).b(0.055, 0.11, 0.2, W, 0, -0.005, 0.23, 0, 0, 0, 0.4).b(0.05, 0.03, 0.3, '#f07f2e', 0, -0.035, -0.27); l.geo((() => { const g = new T.ConeGeometry(0.04, 0.62, 6); g.rotateX(-1.5708); return g; })(), '#a8ecff', 0, 0.03, -0.52); for (let i = 0; i < 4; i++) b.geo(new T.ConeGeometry(0.018, 0.08, 5), '#e2f8ff', (i % 2 ? 1 : -1) * 0.035, 0.05, -0.26 - i * 0.05, -1, 0, (i % 2 ? -1 : 1) * 0.8); b.z(0.034, 0.21, W, 0, 0.115, -0.06, 0.04).b(0.02, 0.05, 0.07, '#3a7fd0', 0, 0.075, -0.06); l.z(0.032, 0.006, '#ffb25e', 0, 0.115, -0.167); }
  ],
  aylin: [
    (b, l) => { b.z(0.018, 0.5, '#6a3f6b', 0, -0.03, -0.12, 0.022); for (const z of [0.1, -0.05, -0.2]) b.ring(0.024, 0.008, G, 0, -0.03, z); b.ring(0.07, 0.014, G, 0, 0.0, -0.42).ring(0.055, 0.009, '#1f8fb0', 0, 0.0, -0.42, 0, 1.57, 0); l.geo(new T.IcosahedronGeometry(0.045), '#c79bff', 0, 0.0, -0.42); for (let i = 0; i < 3; i++) { const w = i * 2.094; l.k(0.011, '#fff2a8', Math.cos(w) * 0.095, Math.sin(w) * 0.095, -0.42); } b.k(0.028, G, 0, -0.03, 0.15); },
    (b, l) => { griff(b, '#6a3f6b'); b.b(0.17, 0.035, 0.2, '#6a3f6b', 0, 0.05, -0.12, 0.12, 0, 0, 0.3).b(0.155, 0.03, 0.18, '#fff6da', 0, 0.075, -0.125, 0.12).b(0.02, 0.04, 0.2, G, 0, 0.055, -0.11, 0.12); for (let i = 0; i < 5; i++) { const w = i * 1.2566; l.geo(new T.IcosahedronGeometry(0.022), ['#ffd33d', '#c79bff', '#7fe8ff', '#ff9fd0', '#ffd33d'][i], Math.cos(w) * 0.06, 0.13 + Math.sin(w) * 0.05, -0.24 - (i % 2) * 0.03); } l.geo(new T.IcosahedronGeometry(0.03), '#fff2a8', 0, 0.13, -0.27); b.b(0.05, 0.05, 0.12, '#1f8fb0', 0, 0.01, -0.01); },
    (b, l) => { griff(b, '#1f8fb0'); b.z(0.02, 0.62, '#4a5f8a', 0, 0.02, -0.24).b(0.05, 0.09, 0.2, '#6a3f6b', 0, -0.005, 0.17, 0, 0, 0, 0.4).b(0.06, 0.07, 0.2, '#1f8fb0', 0, 0.015, -0.04, 0, 0, 0, 0.4); b.geo(new T.TorusGeometry(0.1, 0.018, 8, 20, 4.2), G, 0, 0.02, -0.52, 0, 0, -0.53); l.k(0.036, '#cfe4ff', 0, 0.02, -0.52); b.z(0.032, 0.18, G, 0, 0.1, -0.06, 0.037).b(0.018, 0.04, 0.05, N, 0, 0.065, -0.06); l.z(0.03, 0.006, '#b48cff', 0, 0.1, -0.152); for (let i = 0; i < 4; i++) l.k(0.01, '#fff2a8', 0.028, 0.03, -0.14 - i * 0.07); }
  ],
  kaan: [
    (b, l) => { griff(b, '#e5484d'); b.b(0.085, 0.12, 0.32, '#12a594', 0, 0.025, -0.07, 0, 0, 0, 0.22).b(0.09, 0.03, 0.2, N, 0, 0.07, -0.08); for (const [x, y] of [[-0.022, 0.05], [0.022, 0.05], [0, 0.012]]) b.z(0.016, 0.24, M, x, y, -0.33); b.z(0.05, 0.03, N, 0, 0.037, -0.25).z(0.048, 0.025, N, 0, 0.037, -0.42).z(0.07, 0.07, '#ffd33d', 0, -0.075, -0.12).z(0.045, 0.074, N, 0, -0.075, -0.12); l.b(0.091, 0.012, 0.25, '#5dffe6', 0, 0.0, -0.08); },
    (b, l) => { griff(b, '#ffd33d'); b.b(0.21, 0.17, 0.2, '#22304a', 0, 0.04, -0.2, 0, 0, 0, 0.14).b(0.07, 0.08, 0.2, '#12a594', 0, 0.01, 0.02, 0, 0, 0, 0.35); for (const s of [-1, 1]) { b.ring(0.046, 0.01, G, s * 0.052, 0.035, -0.305).z(0.042, 0.02, '#0c1018', s * 0.052, 0.035, -0.3); l.k(0.018, '#5dffe6', s * 0.052, 0.035, -0.31, 1, 1, 0.5); b.k(0.012, '#e5484d', s * 0.08, 0.105, -0.3); } b.stab([-0.07, 0.125, -0.2], [-0.05, 0.17, -0.2], 0.011, M).stab([-0.05, 0.17, -0.2], [0.05, 0.17, -0.2], 0.011, M).stab([0.05, 0.17, -0.2], [0.07, 0.125, -0.2], 0.011, M); for (let i = 0; i < 5; i++) l.b(0.012, 0.01 + (i % 3) * 0.008, 0.005, '#ffd33d', (i - 2) * 0.02, 0.1, -0.302); },
    (b, l) => { griff(b, '#22304a'); b.z(0.045, 0.42, '#5f7f9f', 0, 0.02, -0.08, 0.05).b(0.05, 0.1, 0.18, '#22304a', 0, 0, 0.2, 0, 0, 0, 0.4).geo(new T.ConeGeometry(0.05, 0.12, 4), '#5f7f9f', 0, 0.09, 0.0, 0.4).k(0.052, '#dfe9f2', 0, 0.0, -0.23, 0.9, 0.7, 1.4); for (const s of [-1, 1]) { b.k(0.012, '#0c1018', s * 0.047, 0.045, -0.23); for (let i = 0; i < 3; i++) b.geo(new T.ConeGeometry(0.009, 0.026, 4), '#fff', s * 0.03, 0.0, -0.27 - i * 0.012, 3.14); } b.z(0.012, 0.42, M, 0, 0.02, -0.47); b.geo(new T.ConeGeometry(0.032, 0.1, 4), '#e8eef4', 0, 0.02, -0.71, -1.57); for (const s of [-1, 1]) b.stab([0, 0.02, -0.68], [s * 0.04, 0.02, -0.62], 0.008, '#e8eef4', 0.003); b.ring(0.045, 0.013, HZ, 0, -0.06, -0.12, 0, 1.57, 0).z(0.03, 0.16, N, 0, 0.115, -0.13, 0.035).b(0.02, 0.04, 0.04, N, 0, 0.08, -0.13); l.z(0.028, 0.006, '#5dffe6', 0, 0.115, -0.213); }
  ]
};
export const MUENDUNG = { dilek: [-0.46, -0.49, -0.5], emre: [-0.58, -0.51, -0.82], mira: [-0.45, -0.42, -0.72], leon: [-0.46, -0.42, -0.84], aylin: [-0.47, -0.3, -0.57], kaan: [-0.45, -0.32, -0.76] };
export function waffe(id, i) { const b = new Bau(), l = new Bau(), g = new T.Group(); BAU[id][i](b, l); g.add(b.netz(STOFF.glatt)); const n = l.netz(STOFF.licht); n.castShadow = false; g.add(n); return g; }
