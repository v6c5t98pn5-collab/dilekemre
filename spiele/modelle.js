/* 3D-Modelle im Pixel-Look: Figuren, Endboss, Wellensittiche und Waffen. Vorn ist -z, Einheiten in Metern. */
import * as T from '../vendor/three.js';
import { FIG, LAIDA, VOGEL, VOEGEL } from '../figuren.js';
import { BART, BRILLE, FRISUR, HALS, HOSE, HUT, JACKE, OBER, OHR, RUECKEN, SCHUH, an, form, haarfarbe } from './kleider.js';

const V = (x, y, z) => new T.Vector3(x, y, z), D = id => FIG[id] || LAIDA;
export function zufall(a) { return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
/* Leinwand mit harten Pixeln */
export function pixelbild(w, h, mal, wdh = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; mal(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.anisotropy = 4; if (wdh) t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
const korn = pixelbild(32, 32, (x, n) => { const z = zufall(99); for (let i = 0; i < n * n; i++) { const g = 214 + Math.floor(z() * 5) * 10; x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect(i % n, Math.floor(i / n), 1, 1); } }, true);
export const STOFF = { matt: new T.MeshLambertMaterial({ vertexColors: true, map: korn }), licht: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) };

// ---- Baukasten: viele Klötze werden zu einem einzigen Netz mit Eckenfarben und Pixelkorn ----
export const wuerfel = r => new T.BoxGeometry(r * 1.6, r * 1.6, r * 1.6);
export const kegel = (r, h) => T.mergeGeometries([[1.6, -0.33], [1.1, 0], [0.55, 0.33]].map(([b, y]) => { const g = new T.BoxGeometry(r * b, h / 3, r * b); g.translate(0, y * h, 0); return g; }));
export class Bau {
  constructor(px = 0.0125) { this.t = []; this.px = px; }
  geo(g, farbe, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed();
    if (rx || ry || rz) { const o = new T.Object3D(); o.rotation.set(rx, ry, rz); o.updateMatrix(); g.applyMatrix4(o.matrix); }
    g.translate(x, y, z);
    const f = new T.Color(farbe), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([f.r, f.g, f.b], i * 3);
    g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); this.t.push(g);
    return this;
  }
  b(w, h, d, f, x, y, z, rx, ry, rz) { return this.geo(new T.BoxGeometry(w, h, d), f, x, y, z, rx, ry, rz); }
  k(r, f, x, y, z, sx = 1, sy = 1, sz = 1) { return this.b(r * 1.75 * sx, r * 1.75 * sy, r * 1.75 * sz, f, x, y, z); }
  z(r, l, f, x, y, z, r2 = r) { // Rohr entlang z, r2 vorn
    if (Math.abs(r - r2) < 0.004) return this.b(r * 1.85, r * 1.85, l, f, x, y, z);
    return this.b(r * 1.85, r * 1.85, l / 2, f, x, y, z + l / 4).b(r2 * 1.85, r2 * 1.85, l / 2, f, x, y, z - l / 4);
  }
  ring(r, d, f, x, y, z, rx, ry, rz) {
    const s = r * 0.9, g = T.mergeGeometries([[0, s, 1], [0, -s, 1], [s, 0, 0], [-s, 0, 0]].map(([a, b, q]) => { const k = new T.BoxGeometry(q ? 2 * (s + d) : 2 * d, q ? 2 * d : 2 * (s - d), 2 * d); k.translate(a, b, 0); return k; }));
    return this.geo(g, f, x, y, z, rx, ry, rz);
  }
  stab(a, b, r, f, r2 = r) {
    const d = V(...b).sub(V(...a)), k = r + r2, g = new T.BoxGeometry(k, d.length() + k * 0.5, k);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); const m = V(...a).add(V(...b)).multiplyScalar(0.5); return this.geo(g, f, m.x, m.y, m.z);
  }
  netz(m = STOFF.matt) {
    const g = T.mergeGeometries(this.t), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, s = 1 / (32 * this.px);
    for (let i = 0; i < p.count; i++) { const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)); if (b >= a && b >= c) uv.setXY(i, p.getX(i) * s, p.getZ(i) * s); else if (a > c) uv.setXY(i, p.getZ(i) * s, p.getY(i) * s); else uv.setXY(i, p.getX(i) * s, p.getY(i) * s); }
    const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; this.t.forEach(x => x.dispose()); this.t = []; return q;
  }
}
export const dunkel = (f, m) => '#' + new T.Color(f).multiplyScalar(m).getHexString();
export const hell = (f, m = 0.35) => '#' + new T.Color(f).lerp(new T.Color('#fff'), m).getHexString();

// ---- Haut: jeder Klotz bekommt echte Pixel, alle Klötze teilen sich ein Bild ----
export const PX = 0.036; const SEITEN = ['r', 'l', 'o', 'u', 'h', 'v']; // rechts, links, oben, unten, hinten, vorn
export class Haut {
  constructor(saat, n = 256) { this.n = n; this.licht = []; this.c = document.createElement('canvas'); this.c.width = this.c.height = n; this.x = this.c.getContext('2d'); this.a = this.b = this.h = 0; this.rand = n > 256 ? 1 : 0; this.g = []; this.z = zufall(saat); }
  /* w, h, d in Pixeln; mal(Seite, u, v) liefert die Farbe eines Pixels oder null (Loch) */
  q(w, h, d, mal, x = 0, y = 0, z = 0, { px = PX, dreh = null, quat = null, licht = false } = {}) {
    if (this.grenze !== undefined) { // unter einem Hut: Haare enden an seiner Kante
      const zu = y / px + h / 2 - this.grenze; if (zu > 0) { const n = Math.ceil(zu), alt = mal; if (quat || dreh || n >= h) return this; h -= n; y -= n * px / 2; if (typeof alt === 'function') mal = (s, u, v) => alt(s, u, v + (s === 'o' || s === 'u' ? 0 : n)); }
    }
    const g = new T.BoxGeometry(w * px, h * px, d * px), uv = g.attributes.uv, farbe = typeof mal === 'function' ? mal : () => mal, leer = [];
    SEITEN.forEach((s, i) => {
      const W = Math.ceil(s === 'r' || s === 'l' ? d : w), H = Math.ceil(s === 'o' || s === 'u' ? d : h);
      if (this.a + W > this.n) { this.a = 0; this.b += this.h; this.h = 0; }
      const X = this.a, Y = this.b; this.a += W + this.rand; this.h = Math.max(this.h, H + this.rand); // Rand: sonst schimmern an schrägen Kanten Nachbarpixel durch
      let voll = false;
      for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) {
        const f = farbe(s, u, v); if (!f) continue; voll = true;
        this.x.fillStyle = f; this.x.fillRect(X + u, Y + v, 1, 1);
        const k = this.z(); this.x.fillStyle = k < 0.5 ? `rgba(0,0,0,${k * 0.2})` : `rgba(255,255,255,${(k - 0.5) * 0.2})`; this.x.fillRect(X + u, Y + v, 1, 1);
      }
      for (let k = 0; k < 4; k++) uv.setXY(i * 4 + k, (X + (k % 2 ? W - 0.02 : 0.02)) / this.n, 1 - (Y + (k < 2 ? 0.02 : H - 0.02)) / this.n);
      if (!voll) leer.push(i);
    });
    if (leer.length && this.n > 256) g.setIndex([...g.index.array].filter((_, i) => !leer.includes(Math.floor(i / 6)))); // ganz durchsichtige Seiten weglassen
    if (dreh) g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...dreh).normalize()));
    if (quat) { const o = new T.Object3D(); o.rotation.set(...quat); o.updateMatrix(); g.applyMatrix4(o.matrix); }
    g.translate(x, y, z); (licht ? this.licht : this.g).push(g); return this;
  }
  stoff() { return this.m ||= (() => { const t = new T.CanvasTexture(this.c); t.colorSpace = T.SRGBColorSpace; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; return new T.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: T.DoubleSide }); })(); }
  leuchten() { this.ml ||= new T.MeshBasicMaterial({ map: this.stoff().map, alphaTest: 0.5, side: T.DoubleSide, toneMapped: false }); const n = new T.Mesh(T.mergeGeometries(this.licht), this.ml); this.licht = []; return n; } // was von selbst leuchtet
  netz() {
    const n = new T.Mesh(T.mergeGeometries(this.g), this.stoff()); this.g = []; n.castShadow = n.receiveShadow = true;
    if (this.licht.length) n.add(this.leuchten());
    return n;
  }
}

// ---- Kopf: 16 × 16 Pixel Gesicht, Haare und Bart als Schale darüber ----
function gesicht(f, id) {
  const H = f.haut, S = dunkel(H, 0.82), W = '#ffffff', P = '#10131c', R = '#ee9a86';
  if (id === 'fratze') return (s, u, v) => { // Schreckgesicht: schwarze Augenhöhlen, aufgerissener Mund
    if (s !== 'v') return v === 15 || s === 'u' ? S : H;
    const m = u < 8 ? u : 15 - u, B = '#0a0306';
    if (v === 3 && m > 0 && m < 4 || v === 4 && m > 2 && m < 7) return '#4a3f4c';
    if (v > 4 && v < 9 && m > 1 && m < 7 && !(v === 8 && (m === 2 || m === 6))) return v > 5 && v < 8 && (m === 4 || m === 5) ? (v === 6 && m === 4 ? '#fff0b0' : '#ff1a10') : B;
    if (v === 9 && (m === 3 || m === 5) || v === 10 && m === 3) return '#6d0f1c';
    if (v > 9 && m > (v < 11 || v > 14 ? 4 : 3)) return v === 10 && m < 7 ? '#8c1022' : v === 11 && m % 2 || v === 15 && m % 2 === 0 ? '#efe2c0' : v === 14 && m > 5 ? '#5a0d18' : B;
    if (v < 3 && (u * 5 + v) % 6 === 0 || (u * 3 + v * 7) % 13 === 0) return '#d3c4c8';
    return H;
  };
  return (s, u, v) => {
    if (s !== 'v') return (s === 'r' || s === 'l') && v > 6 && v < 11 && u > 6 && u < 10 ? S : v === 15 || s === 'u' ? S : H;
    const m = u < 8 ? u : 15 - u; // beide Hälften gespiegelt
    if (id === 'laida') { if (v === 5 && m > 1 && m < 7 || v === 4 && m > 1 && m < 4) return f.brau; if (v === 2 && m > 2 || v === 10 && (m === 2 || m === 3) || v === 11 && m === 4 || v === 12 && m === 3) return '#d9cbca'; }
    else if (v === (f.frau ? 4 : 5) && m > 1 && m < 6 || !f.frau && v === 4 && m > 2 && m < 6) return f.brau;
    if (v === 6 && (m > 1 && m < 6 || f.frau && m === 1)) return P;
    if (v > 6 && v < 10 && m > 1 && m < 6) return m === 2 ? W : m === 5 ? (v === 7 ? W : H === '' ? W : '#e9eef5') : m === 4 && v === 8 ? P : v === 9 ? f.auge2 : v === 7 && m === 3 ? hell(f.auge, 0.45) : f.auge;
    if (v === 10 && m === 7) return S;
    if (v > 9 && v < 12 && m > 1 && m < 4) return R;
    if (id === 'laida') { if (v === 12 && m > 3) return '#a3122f'; if (v === 13 && m > 4) return m % 2 ? '#fff8ea' : '#3a0d16'; if (v === 14 && m > 4) return '#a3122f'; return H; }
    if (f.frau) { if (v === 12 && m > 5 || v === 13 && m > 6) return '#d5485a'; if (v === 11 && m === 5) return '#a8344a'; }
    else if (v === 12 && m > 4) return m > 5 ? W : '#7c2a26'; else if (v === 13 && m > 5) return '#7c2a26';
    return v === 15 ? S : H;
  };
}
const mix = (a, b, m) => '#' + new T.Color(a).lerp(new T.Color(b), m).getHexString();
/* Was im Shop am Gesicht geändert wurde, über das eigene gemalt */
function gesichtNeu(f, alt) {
  const H = f.haut, K = '#7c2a26', { brauen: b, gesicht: g, bemalt: z } = f, bild = (l, x, y) => (u, v) => { const c = l[v - y]?.[u - x]; return c && c !== '.' ? c : null; }, herz = bild(['R.R', 'RRR', '.R.'], 11, 10);
  const blitz = new Set(['12,1', '11,2', '12,2', '11,3', '10,4', '11,4', '12,4', '13,4', '12,5', '11,10', '10,11', '11,11', '10,12']), stern = { '2,10': '#ffffff', '4,11': '#ffe56b', '1,8': '#ffe56b', '13,10': '#ffe56b', '11,11': '#ffffff', '14,8': '#ffffff', '3,3': '#ffffff', '12,3': '#ffe56b', '14,11': '#ff9fd0', '1,11': '#ff9fd0' };
  return (s, u, v) => {
    if (s !== 'v') return alt(s, u, v);
    const m = u < 8 ? u : 15 - u; let c = alt(s, u, v);
    if (b && v > 2 && v < 6) { c = H; if (b === 'duenn' ? v === 4 && m > 1 && m < 6 : b === 'dick' ? v > 3 && m > 1 && m < 6 : b === 'buschig' ? v > 3 && m > 0 && m < 7 || v === 3 && m % 2 && m < 7 : b === 'streng' ? v === (m > 4 ? 5 : m > 2 ? 4 : 3) && m > 0 && m < 7 || v === 5 && m === 4 : b === 'staunend' ? v === 3 && m > 1 && m < 6 : (v === 5 || v === 4 && m > 2) && m > 1 && m < 6 && u !== 11) c = f.brau; }
    if (g && g !== 'sanft' && g !== 'markant' && v > 10 && v < 15 && m > 2) {
      if (m > 3) c = H;
      if (g === 'grinsen') { if (v === 12 && m > 2) c = m < 4 ? K : '#ffffff'; if (v === 13 && m > 3) c = m < 5 ? K : m % 2 ? '#ffffff' : '#e6ecf2'; if (v === 14 && m > 4) c = K; }
      if (g === 'zunge') { if (v === 12 && m > 3) c = K; if (v > 12 && m > 5) c = m === 7 && v === 13 ? '#e0607a' : '#ff8fa3'; }
      if (g === 'cool') { if (v === 12 && u > 5 && u < 11 || v === 11 && u === 11) c = K; }
      if (g === 'zahnluecke') { if (v === 12 && m > 3) c = m === 4 ? K : u === 8 ? '#3a0d16' : '#ffffff'; if (v === 13 && m > 4) c = K; }
      if (g === 'vampir') { if (v === 12 && m > 3) c = '#8c1022'; if (v === 13 && m === 5 || v === 14 && m === 5) c = '#ffffff'; }
    }
    if (z && (v < 6 || v > 9 || m < 1)) {
      if (z === 'sprossen' && (v === 10 && m % 2 && m < 7 || v === 11 && (m === 2 || m === 4) || v === 9 && m < 1)) c = dunkel(H, 0.68);
      if (z === 'rouge' && v > 9 && v < 12 && m > 0 && m < 5) c = '#ff8299';
      if (z === 'lippen' && (v === 12 && m > 4 || v === 13 && m > 5)) c = v === 12 && m === 7 ? '#a8123c' : '#dc1f55';
      if (z === 'pflaster' && u > 9 && u < 15 && v > 9 && v < 12) c = u === 12 ? '#fff6e8' : '#f3c08a'; if (z === 'pflaster' && v === 2 && u > 2 && u < 7) c = u === 4 || u === 5 ? '#fff6e8' : '#f3c08a';
      if (z === 'herz') c = herz(u, v) ? '#ff2f6e' : c;
      if (z === 'katze') { if ((v === 10 || v === 12) && m < 4) c = '#2a2630'; if (v === 10 && m === 7) c = '#ff6f98'; if (v === 11 && m === 7) c = '#2a2630'; }
      if (z === 'narbe' && (u === 11 && v !== 11 && v > 2 && v < 13 || (v === 4 || v === 11) && u > 9 && u < 13)) c = '#b04a48';
      if (z === 'streifen' && m > 0 && m < 5 && (v === 10 || v === 12)) c = v === 10 ? '#1f8fe0' : '#ffffff';
      if (z === 'sterne') c = stern[`${u},${v}`] || c;
      if (z === 'blitz' && blitz.has(`${u},${v}`)) c = (u + v) % 3 ? '#e0263a' : '#2f8bff';
      if (z === 'tiger' && (m < 4 - (v % 2) && v % 2 === 0 || m === 7 && v < 5 || v === 2 && m > 4 || v === 4 && m > 5)) c = '#8a3a10';
    }
    return c;
  };
}
/* Lange geflochtene Zöpfe mit Schleife: vorn über den Schultern oder auf dem Rücken. y = Kopfmitte */
function zoepfe(h, f, hinten, y = 0) {
  const C = dunkel(f.haar, 0.74), bunt = (f.bunt || f.straehne) && haarfarbe(f, 14), x = hinten ? 4.6 : 6.4, z = hinten ? 6.8 : -6.7, q = (w, k, d, m, a, b, c, o) => h.q(w, k, d, m, a * PX, y + b * PX, c * PX, o);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) q(i > 3 ? 3 : 4, 3, 4, (t, u, v) => (bunt ? bunt(u, v, -8 - i * 2.4) : v === 2 ? C : (u + v + i) % 3 === 0 ? f.haar2 : f.haar), s * x + (i % 2 ? 0.45 : -0.45), -9.4 - i * 2.4, z, { quat: [0, 0, i % 2 ? 0.3 : -0.3] });
    q(5, 1, 5, '#ff8a2a', s * x, -21.2, z); q(2, 2, 1, '#ff8a2a', s * x - 2, -21.2, z + (hinten ? 2.9 : -2.9)); q(2, 2, 1, '#ff8a2a', s * x + 2, -21.2, z + (hinten ? 2.9 : -2.9)); q(3, 3, 3, (t, u, v) => (bunt ? bunt(u, v, -23) : v === 2 && u % 2 ? C : f.haar2), s * x, -23, z);
  }
}
/* Haarspange von Demet, Maße in Pixeln ab der Kopfmitte */
const falter3 = (h, x, y, z) => { h.q(5, 4, 1, (s, u, v) => (s !== 'v' ? null : u === 2 ? '#16305f' : v === 0 && u % 4 || v === 3 && u % 4 === 0 ? null : (u + v) % 3 === 1 ? '#ffffff' : '#6fc0ff'), x * PX, y * PX, z * PX); };
const LANGES = { locken: 1, zoepfe: 1, dutt: 0 };
function kopf(h, id, krone = true, zopf = true, f = D(id)) {
  const A = f.haar, B = f.haar2, C = dunkel(A, 0.74), g = new T.Group(), st = f.stil, z = h.z, N = FRISUR[st], hut = f.hut && HUT[f.hut];
  const haar = f.neu ? haarfarbe(f, (N ? N.lang : 18) > 12 ? 14 : -6) : (u, v) => ((u * 7 + v * 3) % 5 === 0 ? B : (u * 3 + v) % 7 === 0 ? C : A);
  h.q(16, 16, 16, f.neu ? gesichtNeu(f, gesicht(f, id)) : gesicht(f, id), 0, 0, 0);
  if (hut) h.grenze = hut.grenze;
  // Schale um den Kopf: vorn der Pony, seitlich und hinten je nach Frisur
  const pony = { lang: (m, v) => v < 3 || v < 5 && m < 5 || m < 2, locken: (m, v) => v < 4 && !(v === 3 && m % 3 === 1) || m < 1 && v < 8, bob: (m, v) => v < 5 || m < 2 && v < 15, kinn: (m, v) => v < 3 || v < 5 && m < 5 || m < 2 && v < 16, dutt: (m, v) => v < 3 || v < 4 && m < 6 || v < 6 && m < 3 || m < 1 && v < 11, zoepfe: (m, v) => v < 3 || v === 3 && m < 7 || v === 4 && m < 5 || v < 7 && m < 3 || m < 2, scheitel: (m, v) => v < 2 || v < 3 && m < 8 || v < 4 && m < 6 || v < 5 && m < 4 || v < 7 && m < 3 || m < 2 && v < 9, laida: (m, v) => v < 3 || v < 5 && m < 5 || m < 2 && v < 14 }[st];
  const lang = { lang: 18, bob: 18, kinn: 17, locken: 13, dutt: 12, zoepfe: 18, scheitel: 11, laida: 15 }[st];
  if (N && !N.kahl) h.q(18, 18, 18, (s, u, v) => {
    const c = (N.stoppel || v >= N.stoppelAb && s !== 'o' || N.stoppelAb === 0) ? mix(f.haut, f.haar, (u * 3 + v * 5) % 4 < 2 ? 0.5 : 0.68) : haar(u, v);
    if (s === 'o') return c; if (s === 'u') return null;
    if (s === 'v') return N.pony(Math.min(u, 17 - u), v) ? haar(u, v) : null;
    if (s === 'h') return v < (N.lang > 13 ? 18 : N.lang + 3) ? c : null;
    return v < ((s === 'r' ? 17 - u : u) < 7 && N.lang < 14 ? Math.min(N.lang, 9) : N.lang) ? c : null;
  }, 0, 0.012, 0.005);
  else if (!N) h.q(18, 18, 18, (s, u, v) => {
    if (st === 'scheitel' && (u === 8 || u === 9) && (s === 'o' && v < 13 || s === 'v' && v < 2)) return dunkel(f.haut, 0.86); // die Scheitellinie
    if (s === 'o') return haar(u, v);
    if (s === 'u') return null;
    if (s === 'v') return pony(Math.min(u, 17 - u), v) ? haar(u, v) : null;
    if (s === 'h') return v < (lang > 13 ? 18 : lang + 3) ? haar(u, v) : null;
    const vorn = s === 'r' ? 17 - u : u; // Abstand vom Gesicht
    return v < (vorn < 7 && lang < 14 ? Math.min(lang, 9) : lang) ? haar(u, v) : null;
  }, 0, 0.012, 0.005);
  const H = (w, k, d, x, y, q, o) => h.q(w, k, d, (s, u, v) => haar(u + w, v + k, y + k / 2 - v), x * PX, y * PX, q * PX, o);
  N?.mehr?.(H, f, h);
  if (st === 'lang') { H(18, 15, 5, 0, -11, 7.5); H(19, 6, 4, 0, 1, 8); for (const s of [-1, 1]) { H(4, 20, 7, s * 8.6, -7.5, 1.5); H(3, 17, 4, s * 9, -8, -6); H(8, 3, 3, s * 5, 8, -8.2); } }
  if (st === 'bob') { H(18, 8, 6, 0, -5, 7); for (const s of [-1, 1]) H(4, 14, 14, s * 8.6, -2.5, 1.5); H(16, 4, 2, 0, 6.5, -9.2); }
  if (st === 'kinn') { H(18, 9, 5, 0, -4.5, 7.4); H(19, 6, 4, 0, 1, 8); for (const s of [-1, 1]) { H(4, 13, 7, s * 8.6, -3, 1.5); H(3, 11, 4, s * 9, -4, -6); H(8, 3, 3, s * 5, 8, -8.2); } if (!f.neu) falter3(h, 7.6, 5.4, -9.9); }
  if (st === 'dutt') { H(8, 7, 8, 0, 12, 2); h.q(9, 2, 9, '#ffd33d', 0, 9.4 * PX, 2 * PX); for (const s of [-1, 1]) H(2, 9, 2, s * 8.6, -3, -7.5); H(10, 3, 2, 3, 7.5, -9.3); }
  if (st === 'zoepfe') { // Flechtkranz mit Edelweiß, dazu zwei lange Zöpfe
    for (let i = -4; i < 5; i++) h.q(3, 3, 4, (s, u, v) => (f.neu ? haar(u + i + 9, v, 9) : (u + v + i + 9) % 3 === 0 ? C : i % 2 ? B : A), i * 2.15 * PX, (9.9 - (i * i) / 14) * PX, -5.6 * PX, { quat: [0, 0, i % 2 ? 0.4 : -0.4] });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) h.q(3, 3, 4, (q, u, v) => (f.neu ? haar(u + i, v, 6) : (u + v + i) % 3 === 0 ? C : i % 2 ? B : A), s * 9.1 * PX, (7 - i * 1.6) * PX, (-3.4 + i * 2.6) * PX, { quat: [i % 2 ? 0.4 : -0.4, 0, 0] });
    for (const [x, y] of [[6.8, 6.8], [-6.8, 6.8]]) { h.q(5, 5, 1, (s, u, v) => (u === 2 || v === 2 || u === v || u + v === 4 ? (u === 2 && v === 2 ? '#ffcf33' : '#ffffff') : null), x * PX, y * PX, -9.6 * PX); h.q(1, 1, 1, '#ffcf33', x * PX, y * PX, -10.2 * PX); }
    if (zopf) zoepfe(h, f, false);
  }
  if (st === 'locken') for (let i = 0; i < 64; i++) { // Locken: viele kleine Würfel
    const y = 1 - i / 63 * 1.25, r = Math.sqrt(1 - y * y), w = i * 2.39996, X = Math.cos(w) * r, Q = Math.sin(w) * r, M = Math.max(Math.abs(X), Math.abs(y), Math.abs(Q));
    if (Q < -0.4 && y < 0.5 || y < 0.1 && Q < 0) continue;
    const n = 3 + (i % 3), F = [A, B, A, C][i % 4]; h.q(n, n, n, (s, u, v) => (f.neu ? haar(u + i, v + i, y / M * 9.4 + 1 - v) : u === 0 || v === n - 1 ? C : u === n - 1 && v === 0 ? B : F), X / M * 9.4 * PX, (y / M * 9.4 + z()) * PX, Q / M * 9.4 * PX);
  }
  if (st === 'scheitel') for (const s of [-1, 1]) { // Mittelscheitel: von der Mitte fallen die Strähnen nach beiden Seiten
    const str = (w, k, d, x, y, q, o) => h.q(w, k, d, (t, u, v) => (f.neu ? haar(u + w, v + k, y + k / 2 - v) : (t === 'v' || t === 'o') && (u * 3 + (s > 0 ? 1 : 2)) % 5 === 0 ? B : v === k - 1 && t === 'v' ? C : (u + v) % 4 === 0 ? C : A), s * x * PX, y * PX, q * PX, o);
    str(8, 2, 14, 5, 9.7, 1.2, { quat: [0, 0, -s * 0.16] }); str(7, 3, 3, 4.5, 8.3, -8.9, { quat: [0, 0, -s * 0.42] }); str(4, 5, 3, 7.7, 5.2, -8.8, { quat: [0, 0, -s * 0.24] }); str(3, 4, 3, 9, 1.6, -7.8, { quat: [0, 0, s * 0.08] }); str(3, 8, 9, 9, 4.4, -1.5); str(3, 6, 6, 8.9, 0.6, 5); str(8, 9, 3, 4.6, 2.6, 8.8);
  }
  if (st === 'laida') { // graue Haare mit Dutt, Schleife in Schokobraun
    H(8, 7, 8, 0, 11, 6.5); H(5, 3, 5, 0, 15.5, 6.5); h.q(10, 2, 10, '#5a2f1c', 0, 8.6 * PX, 6.5 * PX); for (const s of [-1, 1]) { H(3, 11, 6, s * 8.8, -2.5, 0); H(2, 8, 2, s * 8.8, -4, -7.5); h.q(2, 3, 2, '#fff3d6', s * 9.3 * PX, -5 * PX, -3 * PX); } H(15, 3, 2, 0, 7.4, -9.3);
  }
  if (id === 'laida' && krone) { // Krone aus Schokoladenstücken
    'BOSS'.split('').forEach((b, i) => { const M = { B: ['110', '101', '110', '101', '110'], O: ['111', '101', '101', '101', '111'], S: ['111', '100', '111', '001', '111'] }[b]; h.q(5, 7, 3, (s, u, v) => (s === 'v' && u > 0 && u < 4 && v > 0 && v < 6 && M[v - 1][u - 1] === '1' ? '#ffe2a8' : v === 6 ? '#4a2413' : '#7b4425'), (7.6 - i * 5.05) * PX, 14.8 * PX, -7 * PX); });
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) h.q(3, 6, 5, (q, u, v) => (v > 4 ? '#4a2413' : '#8a5030'), s * 9 * PX, 14.3 * PX, (-3 + i * 6) * PX);
  }
  delete h.grenze;
  if (BART[f.bart]) BART[f.bart](H, h, haar, f);
  else if (f.bart) { // Bart: Schale um das Kinn mit Öffnung für den Mund
    const voll = f.bart === 'voll', bh = voll ? 9 : 6;
    h.q(18, bh, 12, (s, u, v) => {
      if (s === 'o' || s === 'h') return null; if (s === 'u') return haar(u, v);
      if (s !== 'v') return (s === 'r' ? u : 11 - u) > (voll ? 2 : 5) || v > 3 ? haar(u, v) : null;
      const m = Math.min(u, 17 - u), t = v - (bh - 9);
      return (t === 5 && m > 5 || !voll && t === 6 && m > 7) ? null : t < 2 ? (m < 2 ? haar(u, v) : null) : t === 2 ? (m < 3 ? haar(u, v) : null) : t === 3 ? (m < 4 || voll && m > 5 ? haar(u, v) : null) : haar(u, v);
    }, 0, (voll ? -4.6 : -6.2) * PX, -3.3 * PX);
    if (voll) { H(14, 4, 6, 0, -9.6, -6.4); H(9, 3, 4, 0, -12, -6.8); H(5, 2, 2, 3, -3.2, -9.4); H(5, 2, 2, -3, -3.2, -9.4); }
  }
  if (f.brille && id !== 'fratze') { const R = id === 'laida' ? '#4a1022' : '#2b2b38'; h.q(18, 5, 1, (s, u, v) => { if (s !== 'v' && s !== 'h') return R; const m = Math.min(u, 17 - u); return v === 0 && m > 0 || v === 4 && m > 1 && m < 7 || m === 1 && v < 4 || m === 7 && v < 4 ? R : v === 1 && m === 8 ? R : null; }, 0, -0.2 * PX, -9.3 * PX); for (const s of [-1, 1]) h.q(1, 1, 9, R, s * 9.4 * PX, 1.2 * PX, -5 * PX); }
  const q = an(h); if (f.brillen) BRILLE[f.brillen](q);
  if (f.ohr && f.ohr !== 'ohne') OHR[f.ohr]((w, k, d, m, x, y, z, ...o) => q(w, k, d, m, x, y, z - 1.4, ...o));
  if (hut) { const F = f.hutfarbe || hut.farbe || '#8a8f9c', br = N?.breit && !hut.grenze ? N.breit : 1; hut.mal(br === 1 ? q : (w, k, d, m, x, y, z, ...o) => q(w * br, k, d * br, m, x * br, y, z * br, ...o), F, dunkel(F, 0.74), hell(F, 0.3), f.hut === 'schein' && st === 'dutt' ? 7 : f.hut === 'schein' && st === 'iro' ? 8 : N ? N.hoch || 0 : LANGES[st] || 0); }
  if (id === 'dilek' && !f.ohr) for (const s of [-1, 1]) h.q(1, 2, 1, '#ffd33d', s * 8.9 * PX, -3.5 * PX, -4 * PX);
  g.add(h.netz()); g.position.y = 1.53; return g;
}

// ---- Körper: 16 × 17 × 8 Pixel ----
/* Demets Schmetterling: rechte Hälfte gespiegelt, von außen (m = 2) bis zum Körper (m = 7) */
const FALTER = ['LL...k', 'LWWL.k', 'LWPWLk', '.LWWLk', '..LLLk', '.LPWLk', '.LWL..', '..L...'], FALTERFARBE = { L: '#bfe6ff', W: '#ffffff', P: '#ff9fd0', k: '#16305f' };
const falterMuster = (u, v) => { const a = (u + (v > 7 ? 3 : 0)) % 6, b = v % 7; return b < 3 && a < 3 ? (a === 1 ? (b === 1 ? '#16305f' : null) : b === 1 ? null : '#bfe6ff') : null; };
const VOGELBILD = ['..yyy...', '.yyky...', 'oyyyy...', '.yyyyyg.', '..yyygg.', '..yyyggg', '...yy..g'];
/* Farbtöne eines Kleidungsstücks */
const toene = (t, f) => ({ t, d: dunkel(t, 0.74), l: hell(t), l2: hell(t, 0.13), haut: f.haut, weiss: false });
function hemdNeu(f) {
  const O = OBER[f.ober], c0 = toene(f.top, f), gurt = O.guertel ? dunkel(f.hose, 0.8) : dunkel(f.hose, 0.55), k = O.weiss ? '#ffffff' : O.arm === 'ohne' ? f.haut : c0.l;
  return (s, u, v) => {
    if (s === 'o') return u > 5 && u < 10 && v > 2 && v < 7 ? f.haut : k; if (s === 'u' || v > 15) return f.hose;
    const m = u < 8 ? u : 15 - u, vorn = s === 'v'; if (v === 15) return vorn && m === 7 && !O.guertel ? '#d9c08a' : gurt;
    if (vorn && v === 0 && m > 5 && !O.hoch) return f.haut;
    return O.mal ? O.mal({ ...c0, s, u, v, m, vorn }) : v === 14 ? c0.d : c0.t;
  };
}
function hemd(id, f = D(id)) {
  if (f.ober) return hemdNeu(f);
  const t = f.top, d = dunkel(t, 0.74), l = hell(t), guertel = { dilek: ['#b83a72', '#ffd33d'], emre: ['#5c0f1b', '#5c0f1b'], mira: ['#1f3f7e', '#ffd33d'], leon: ['#ffd98a', '#ff8a2a'], aylin: ['#6a3f6b', '#ffd33d'], kaan: ['#4a3324', '#c9d0da'], laida: ['#2c1420', '#ffd33d'] }[id];
  return (s, u, v) => {
    if (s === 'o') return u > 5 && u < 10 && v > 2 && v < 7 ? f.haut : l; if (s === 'u') return f.hose;
    const m = u < 8 ? u : 15 - u, vorn = s === 'v';
    if (v === 15) return vorn && m === 7 ? guertel[1] : guertel[0]; if (v > 15) return f.hose;
    if (vorn && v === 0 && m > 5) return f.haut;
    if (id === 'dilek') { if (vorn && v > 3 && v < 11 && u > 3 && u < 12) { const c = VOGELBILD[v - 4][u - 4]; if (c !== '.') return { y: '#ffd93b', k: '#10131c', o: '#e8963a', g: '#c98a00' }[c]; } if (v === 0 && m > 3) return l; if (v === 13) return l; }
    if (id === 'emre') { if (vorn && (m === 6 && v > 0 && v < 6)) return '#ffffff'; if (vorn && v > 8 && v < 14 && m > 2) return v === 9 || m === 3 ? dunkel(t, 0.6) : d; if (v < 2) return d; }
    if (id === 'mira') { if (vorn && v > 2 && v < 11 && m > 1) { const c = FALTER[v - 3][m - 2]; if (c !== '.') return FALTERFARBE[c]; } if (v === 0 && m > 3 || v === 13) return l; if (!vorn && v > 1 && v < 13) { const c = falterMuster(u, v - 2); if (c) return c; } }
    if (id === 'leon') { // Dirndl: weiße Bluse, Mieder in Orange mit goldener Schnürung
      if (vorn && v === 1 && m > 5) return f.haut; if (vorn && v < 4 && !(m === 2 || m === 3)) return v === 3 ? '#e6dcd0' : '#fffaf2'; if (!vorn && v < 2) return '#fffaf2';
      if (vorn && m > 5) return v % 2 ? '#ffcf33' : '#fff1d8'; if (vorn && m === 5) return v % 3 === 0 ? '#e8edf3' : dunkel(t, 0.66); return v === 14 || v === (vorn ? 4 : 2) ? dunkel(t, 0.74) : (u * 3 + v * 5) % 11 === 0 ? '#ffa75a' : t;
    }
    if (id === 'aylin') { if (v === 8 && u % 3 === 1 || (v === 7 || v === 9) && u % 6 === 1) return '#ffd33d'; if (v === 0) return l; }
    if (id === 'kaan') return vorn && m > 4 ? (v === 1 && m > 5 ? '#cfcac0' : (u + v * 3) % 9 === 0 ? '#ddd8ce' : '#f1ede4') : v % 4 === 3 ? '#0d0e12' : t; // helles Oberteil unter der Pufferjacke
    if (id === 'laida') { if (vorn) { if (v < 3 && m > 4 - v * 0.6) return m === 7 && v ? '#ffffff' : v === 2 ? '#fff3d6' : '#efe6ea'; if (m === 7) return v % 3 === 0 ? '#ffd33d' : dunkel(t, 0.6); if (v > 9 && v < 13 && m > 1 && m < 6) return v === 10 ? '#4f1127' : d; } if (v === 14 || m === 0 && v > 2) return dunkel(t, 0.62); if ((u + v * 2) % 7 === 0) return l; }
    return v === 14 ? d : t;
  };
}
const JEANS = (f, q, u, v) => (q === 'v' && v === 6 && u > 1 && u < 6 ? hell(f, 0.07) : (q === 'r' || q === 'l') && u === 4 ? hell(f, 0.05) : v === 2 && q === 'v' && u > 4 ? hell(f, 0.05) : f);
/* Bein mit Schuh; u, v zählen von links und oben */
const SCHUHE = {
  kaan(h, f, x) { // Jeans mit Umschlag, hohe Leinenschuhe: schwarzer Stoff, weiße Senkel, Kappe und Sohle
    const S = '#f6f4ee', D = '#15151b';
    h.q(8, 17, 8, (q, u, v) => (q === 'u' ? '#b98a5a' : v === 16 ? S : v === 15 ? (q === 'v' ? S : '#e6e3da') : v > 10 ? (q === 'v' && u > 1 && u < 6 ? (v % 2 ? S : u === 3 || u === 4 ? '#3a3a46' : f.schuh) : q === 'h' && u > 2 && u < 5 ? '#e6e3da' : v === 11 ? '#34343f' : f.schuh) : v > 8 ? (v === 9 ? '#9cc0ea' : '#7fa8dc') : (q === 'r' || q === 'l') && u === 4 ? dunkel(f.hose, 0.72) : JEANS(f.hose, q, u, v)), 0, -8.5 * x, 0);
    h.q(8, 3, 5, (q, u, v) => { const vorn = q === 'o' ? v > 2 : q === 'v' || u === (q === 'r' ? 4 : 0) || u === (q === 'r' ? 3 : 1); return q === 'u' ? '#b98a5a' : q === 'o' ? (u > 1 && u < 6 && v < 3 ? (v % 2 ? S : D) : vorn ? S : f.schuh) : v === 2 ? S : v === 1 ? D : vorn ? S : f.schuh; }, 0, -15.5 * x, -6.5 * x);
  },
  leon(h, f, x) { // Kniebund aus Leder, weiße Strümpfe, Haferlschuhe
    h.q(8, 17, 8, (q, u, v) => (q === 'u' || v === 16 ? '#2b1a10' : v > 12 ? f.schuh : v > 8 ? (v === 9 ? f.top : v === 10 ? '#d9d2c6' : '#fffaf2') : v > 6 ? f.haut : v === 6 ? '#4f2d16' : '#7a4a26'), 0, -8.5 * x, 0);
    h.q(8, 4, 3, (q, u, v) => (q === 'u' || q !== 'o' && v === 3 ? '#2b1a10' : f.schuh), 0, -15 * x, -5.2 * x); h.q(4, 2, 1, (q, u, v) => (q === 'v' && u % 3 && v ? '#8a5a34' : '#dfe4ea'), 0, -13.8 * x, -6.6 * x);
  },
  dilek(h, f, x) { // Ballerinas: flach, Fußrücken und Knöchel frei
    h.q(8, 17, 8, (q, u, v) => (q === 'u' || v === 16 ? '#2a1a22' : v === 15 || v === 14 && q !== 'v' ? f.schuh : v > 11 ? f.haut : v === 11 ? hell(f.hose, 0.08) : JEANS(f.hose, q, u, v)), 0, -8.5 * x, 0);
    h.q(8, 2, 4, (q, u, v) => (q === 'u' || q !== 'o' && v === 1 ? '#2a1a22' : q === 'o' && v > 1 && u > 1 && u < 6 ? f.haut : f.schuh), 0, -16 * x, -6 * x);
    h.q(4, 1, 1, (q, u) => (u === 0 || u === 3 || q === 'r' || q === 'l' ? '#2a1a22' : '#ffd3e4'), 0, -14.6 * x, -7 * x);
  },
  emre(h, f, x) { // Sneaker: weiß, dunkelrote Streifen, dicke Sohle
    const R = f.top, S = '#c4a77d';
    h.q(8, 17, 8, (q, u, v) => (q === 'u' || v === 16 ? S : v === 15 ? '#ffffff' : v > 11 ? ((q === 'r' || q === 'l') && (u + v) % 3 === 0 ? R : q === 'h' && v === 12 ? R : f.schuh) : v === 11 ? hell(f.hose, 0.08) : JEANS(f.hose, q, u, v)), 0, -8.5 * x, 0);
    h.q(8, 4, 4, (q, u, v) => (q === 'u' || q !== 'o' && v === 3 ? S : q === 'o' ? (u > 2 && u < 5 ? (v % 2 ? R : '#ffffff') : f.schuh) : q === 'v' && v === 2 ? '#ffffff' : q !== 'v' && v === 1 ? R : f.schuh), 0, -15 * x, -6 * x);
  }
};
/* Pufferjacke: ein Wulst mit Glanzkante oben und dunkler Naht unten */
const wulst = (v, k, u = 0, F = null) => (F ? (v === 0 ? hell(F, 0.3) : v === k - 1 ? dunkel(F, 0.5) : v === 1 ? hell(F, 0.1) : F) : v === 0 ? ((u * 7) % 5 === 0 ? '#737889' : '#4d515f') : v === k - 1 ? '#0c0d11' : v === 1 ? ((u * 3) % 7 === 0 ? '#444855' : '#31343f') : '#23252e');
function beinNeu(h, f, s) {
  const B = HOSE[f.beinkleid], S = SCHUH[f.schuhe], b = toene(f.hose, f), c = { ...toene(f.schuh, f), akzent: f.top }, q = an(h, -17);
  h.q(8, 17, 8, (o, u, v) => (o === 'u' ? S.mal({ ...c, q: o, u, v: 16 }) : o === 'o' ? f.hose : v >= S.ab ? S.mal({ ...c, q: o, u, v }) : v < B.bis ? B.mal({ ...b, q: o, u, v }) : S.socke && v >= S.ab - 4 ? S.socke : f.haut), 0, -8.5 * PX, 0);
  B.bein?.(q, b, s); S.mehr?.(q, c, s);
  const g = new T.Group(); g.add(h.netz()); g.position.set(s * 4 * PX, 17 * PX, 0); return g;
}
function bein(h, id, s, f = D(id)) {
  if (f.beinkleid) return beinNeu(h, f, s);
  const nackt = id === 'aylin', sohle = f.schuh === '#ffffff' || f.schuh === '#e8edf3' ? '#aebccb' : '#f4f4f4';
  if (SCHUHE[id]) SCHUHE[id](h, f, PX);
  else {
    h.q(8, 17, 8, (q, u, v) => (q === 'u' ? sohle : v > 15 ? sohle : v > 12 ? (q === 'v' && u > 2 && u < 5 ? dunkel(f.schuh, 0.8) : f.schuh) : nackt ? (v > 9 ? '#ffffff' : f.haut) : v === 12 ? dunkel(f.hose, 0.75) : q === 'v' && v === 6 && u > 1 && u < 6 ? hell(f.hose, 0.18) : f.hose), 0, -8.5 * PX, 0);
    h.q(8, 4, 3, f.schuh, 0, -15 * PX, -5.2 * PX);
  }
  const g = new T.Group(); g.add(h.netz()); g.position.set(s * 4 * PX, 17 * PX, 0); return g;
}
/* Kleiner Laptop: k = 0 zugeklappt … 1 offen. Ursprung am Scharnier, die Tastatur liegt nach vorn (-z) */
const ZEILEN = [[1, 5, '#ff7fae'], [2, 8, '#7fe8ff'], [2, 6, '#b8ff8a'], [3, 9, '#ffe08a'], [2, 7, '#7fe8ff'], [1, 4, '#ff7fae']];
export function laptop(auf = 1.9) {
  const g = new T.Group(), b = new Bau(0.02), d = new Bau(0.02), l = new Bau(), a = '#c3cad5', k = '#2a2d38'; b.b(0.46, 0.026, 0.31, a, 0, 0, -0.155).b(0.4, 0.008, 0.14, k, 0, 0.014, -0.115).b(0.14, 0.006, 0.075, '#9aa3b2', 0, 0.014, -0.245);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) b.b(0.03, 0.008, 0.024, (r * 3 + c) % 11 === 0 ? '#14e0c8' : '#5a6072', (c - 4.5) * 0.038, 0.02, -0.062 - r * 0.034);
  d.b(0.46, 0.022, 0.31, a, 0, 0.004, -0.155).b(0.09, 0.006, 0.09, '#e9eef5', 0, 0.017, -0.155); g.add(b.netz()); const o = new T.Group(); o.position.y = 0.018; // Deckel klappt um das Scharnier
  l.b(0.42, 0.004, 0.265, '#0d2a4a', 0, -0.01, -0.158); ZEILEN.forEach(([x, w, f], i) => l.b(w * 0.034, 0.004, 0.017, f, 0.19 - x * 0.02 - w * 0.017, -0.0125, -0.262 + i * 0.038)); const n = l.netz(STOFF.licht); n.castShadow = n.receiveShadow = false; o.add(d.netz(), n); o.rotation.x = auf; g.add(o); g.deckel = o; return g;
}
const LANG = { laida: 1, emre: 1, aylin: 1, kaan: 1 };
/* Arm von der Schulter bis zur Hand */
function arm(h, id, von, nach, px = PX, f = D(id)) {
  const J = f.jacke && f.jacke !== 'puffer' && JACKE[f.jacke], A = J && J.arm !== null ? J : f.ober ? OBER[f.ober] : null;
  if (A) {
    const F = A === J ? f.jackenfarbe || J.farbe : f.top, c = A.weiss ? { ...toene(F, f), t: '#f6f7fa', d: '#d9dee6' } : toene(F, f), art = A === J ? 'lang' : A.arm, r = V(...von).sub(V(...nach)), n = Math.max(10, Math.round(r.length() / px) + 3), m = V(...von).add(V(...nach)).multiplyScalar(0.5), bis = art === 'lang' ? n - 4 : art === 'kurz' ? 6 : art === 'puff' ? 5 : 0;
    h.q(6, n, 6, (s, u, v) => (s === 'o' ? (bis ? c.t : f.haut) : s === 'u' || v >= bis ? f.haut : v === bis - 1 ? (A === J && J.lang === 9 ? c.l : c.d) : A.ae ? A.ae(c, v, u) : c.t), m.x, m.y, m.z, { px, dreh: r.toArray() });
    if (art === 'puff') { const p = V(...von).sub(r.normalize().multiplyScalar(2.2 * px)); h.q(7.4, 5, 7.4, (s, u, v) => (v === 4 && s !== 'o' ? c.d : u % 3 === 1 && s !== 'o' ? (A.weiss ? '#e6dcd0' : c.l2) : c.t), p.x, p.y, p.z, { px, dreh: r.toArray() }); }
    if (f.jacke !== 'puffer') return;
  }
  const d = V(...von).sub(V(...nach)), n = Math.max(10, Math.round(d.length() / px) + 3), ae = id === 'leon' ? '#fffaf2' : f.top, m = V(...von).add(V(...nach)).multiplyScalar(0.5);
  if (!A) h.q(6, n, 6, (s, u, v) => (s === 'o' ? ae : s === 'u' || v >= n - 4 ? f.haut : LANG[id] || v < 6 ? (v === n - 5 || !LANG[id] && v === 5 ? (id === 'leon' ? f.top : dunkel(ae, 0.72)) : ae) : id === 'leon' && v === n - 5 ? '#ffcf33' : f.haut), m.x, m.y, m.z, { px, dreh: d.toArray() });
  if (id === 'leon' && px === PX && !A) { const p = V(...von).sub(d.normalize().multiplyScalar(2.2 * px)); h.q(7, 5, 7, (s, u, v) => (v === 4 && s !== 'o' ? '#e6dcd0' : u % 3 === 1 && s !== 'o' ? '#efe6da' : ae), p.x, p.y, p.z, { px, dreh: d.toArray() }); } // Puffärmel
  if (f.neu ? f.jacke === 'puffer' : id === 'kaan') { const F = f.jackenfarbe, r = d.normalize(), l = (n - 6) * px, k = Math.max(3, Math.round(l / px / 4.2)); for (let i = 0; i < k; i++) { const p = V(...von).sub(r.clone().multiplyScalar(px * -1.4 + (i + 0.5) * l / k)); h.q(8, 4, 8, (s, u, v) => (s === 'o' ? F || '#31343f' : s === 'u' ? '#101116' : wulst(v, 4, u + i, F)), p.x, p.y, p.z, { px: px * (1 - i * 0.02), dreh: r.toArray() }); } } // gesteppte Ärmel
}
/* Jacke, Rock, Kette und Rücken aus dem Shop */
function drueber(h, f) {
  const q = an(h), O = f.ober && OBER[f.ober], J = f.jacke && f.jacke !== 'puffer' && JACKE[f.jacke], puff = f.jacke === 'puffer';
  if (O?.mehr) O.mehr(q, { ...toene(f.top, f), weiss: O.weiss }); if (f.beinkleid) HOSE[f.beinkleid].rock?.(q, toene(f.hose, f));
  if (J) {
    const c = toene(f.jackenfarbe || J.farbe, f), schale = (n, k, ab) => (s, u, v) => { const m = Math.min(u, n - 1 - u), vorn = s === 'v'; if (s === 'o') return ab ? null : u > 4 && u < 13 && v > 1 && v < 8 ? null : c.t; if (s === 'u') return null; if (vorn && m > n / 2 - 1 - J.offen) return null; return J.mal({ ...c, s, u, v: v + ab, m, vorn }); };
    q(18, 16, 10, schale(18, 16, 0), 0, 26.4, 0); if (J.lang) q(19, J.lang, 11, schale(19, J.lang, 16), 0, 18.8 - J.lang / 2, 0); J.mehr?.(q, c);
  }
  const vorn = puff ? 5.6 : J ? 5 : 4, hinten = f.jacke === 'regen' || f.ober === 'kapuze' && !J && !puff ? 7.4 : f.jacke === 'fell' ? 6.6 : puff ? 6.2 : J ? 5 : 4;
  if (f.kette) HALS[f.kette](q, -vorn - 0.3); if (f.ruecken) { const R = RUECKEN[f.ruecken], F = f.rueckenfarbe || R.farbe || '#8a8f9c'; R.mal(q, hinten, F, dunkel(F, 0.7), hell(F, 0.3)); }
}
const rumpfform = (h, id, f = D(id)) => {
  if (f.neu) drueber(h, f);
  if (f.neu ? f.jacke === 'puffer' : id === 'kaan') { const F = f.jackenfarbe; // offene Pufferjacke: vier Wülste je Seite, runder Rücken, dicker Kragen
    for (let i = 0; i < 4; i++) { const y = (31.9 - i * 4.15) * PX, b = i === 3 ? 0 : 1; for (const s of [-1, 1]) h.q(7, 4, 10 + b, (q, u, v) => (q === 'o' ? F || '#31343f' : q === 'u' ? '#101116' : (q === 'v' && u === (s > 0 ? 6 : 0)) ? (F ? hell(F, 0.45) : '#8a91a2') : wulst(v, 4, u + i, F)), s * 5.5 * PX, y, 0); h.q(5, 4, 2, (q, u, v) => wulst(v, 4, u + i, F), 0, y, (4.2 + b / 2) * PX); }
    for (const s of [-1, 1]) { h.q(5, 3, 11, (q, u, v) => wulst(v, 3, u, F), s * 6 * PX, 35 * PX, 0.3 * PX, { quat: [0, 0, -s * 0.14] }); } h.q(11, 3, 3, (q, u, v) => wulst(v, 3, u, F), 0, 35.2 * PX, 5.6 * PX);
  }
  h.q(16, 17, 8, hemd(id, f), 0, 25.5 * PX, 0); if (id === 'aylin' && !f.beinkleid) { h.q(17, 4, 9, D(id).hose, 0, 17.5 * PX, 0); h.q(19, 4, 11, (s, u) => (u % 4 ? '#6a3f6b' : '#55305a'), 0, 14.5 * PX, 0); } if (id === 'emre' && !f.ober) h.q(12, 4, 3, dunkel(f.top, 0.8), 0, 33 * PX, 5 * PX);
  if (id === 'leon' && !f.beinkleid) { // Dirndlrock in Falten, davor die goldene Schürze mit Schleife
    const R = D(id).hose, falte = b => (s, u, v) => (v === 2 && b ? '#ffcf33' : u % 4 === 0 ? dunkel(R, 0.72) : u % 4 === 2 ? '#cf5a24' : R);
    [[17, 9, 16.6], [19, 12, 14.2], [21, 15, 11.8]].forEach(([w, d, y], i) => { h.q(w, 3, d, falte(i > 1 ? 1 : 0), 0, y * PX, 0); h.q(9 + i, 3, 1, (s, u, v) => (i > 1 && v === 2 ? '#fff6e0' : (u + i) % 3 === 1 ? '#f2bf62' : '#ffd98a'), 0, y * PX, (-d / 2 - 0.4) * PX); });
    h.q(4, 3, 2, (s, u, v) => ((u === 1 || u === 2) && v === 1 ? '#c2571a' : '#ff8a2a'), 5 * PX, 18.2 * PX, -5 * PX); h.q(2, 5, 1, '#ff8a2a', 4.2 * PX, 15 * PX, -6.6 * PX, { quat: [0.12, 0, 0.12] }); h.q(2, 4, 1, '#ff8a2a', 6.2 * PX, 15.4 * PX, -6.5 * PX, { quat: [0.12, 0, -0.15] });
  }
};
/* aus = Aussehen aus dem Shop (regeln/shop.js), leer = Original */
const neueHaut = (id, f) => new Haut(id.charCodeAt(0) * 91 + id.length, f.neu ? 512 : 256);
export function mensch(id, waffen = true, aus = '') {
  const f = form(D(id), id, aus), h = neueHaut(id, f), g = new T.Group(), k = kopf(h, id, true, !waffen, f), oben = new T.Group();
  rumpfform(h, id, f); if (waffen && f.stil === 'zoepfe') zoepfe(h, f, true, 1.53); // im Kampf liegen die Zöpfe auf dem Rücken
  const rumpf = h.netz(), beine = [bein(h, id, -1, f), bein(h, id, 1, f)]; let hand = null;
  if (waffen) { // Arme und Waffe drehen sich gemeinsam um die Schultern
    arm(h, id, [0.385, -0.07, 0.02], [0.17, -0.21, -0.36], PX, f); arm(h, id, [-0.385, -0.07, 0.02], [0.05, -0.19, -0.5], PX, f);
    hand = new T.Group(); hand.position.set(0.14, -0.1, -0.4); hand.scale.setScalar(1.25); [0, 1, 2].forEach(i => hand.add(waffe(id, i))); oben.add(hand);
  } else { arm(h, id, [0.4, 0.02, 0], id === 'kaan' ? [0.36, -0.42, -0.4] : [0.43, -0.52, -0.02], PX, f); arm(h, id, [-0.4, 0.02, 0], [-0.43, -0.52, -0.02], PX, f); if (id === 'kaan') { const l = laptop(); l.position.set(0.34, -0.35, -0.55); l.rotation.set(0.12, 0.12, 0); oben.add(l); } }
  oben.add(h.netz()); oben.position.y = 1.2; let leib = null;
  if (waffen) { const innen = new T.Group(); innen.position.y = -17 * PX; innen.add(rumpf, k, oben); leib = new T.Group(); leib.position.y = 17 * PX; leib.add(innen); g.add(leib, ...beine); } else g.add(rumpf, k, oben, ...beine); // leib beugt sich an der Hüfte
  const v = id === 'dilek' ? VOEGEL.map(vogel) : []; if (v.length) g.add(...v);
  return { g, k, oben, hand, b: beine, v, leib };
}
/* Für die Startseite: ohne Waffe, Arme einzeln an den Schultern beweglich (0 = links im Bild) */
export function lobbymensch(id, aus = '') {
  const f = form(D(id), id, aus), h = neueHaut(id, f), g = new T.Group(), k = kopf(h, id, true, true, f); rumpfform(h, id, f);
  const rumpf = h.netz(), b = [bein(h, id, -1, f), bein(h, id, 1, f)];
  const arme = [1, -1].map(s => { const a = new T.Group(); arm(h, id, [0, 0.02, 0], [0, -0.52, 0], PX, f); a.add(h.netz()); a.position.set(s * 0.405, 1.21, 0); return a; });
  const v = id === 'dilek' ? VOEGEL.map(vogel) : [], leib = new T.Group(); leib.add(rumpf, k, ...arme); g.add(leib, ...b, ...v);
  return { g, leib, k, arme, b, v };
}
/* Laida: Arme einzeln beweglich, in der rechten Hand eine Tafel Schokolade; ohne Krone für den Wald */
export function laida(krone = true) {
  const h = new Haut(777), g = new T.Group(), k = kopf(h, 'laida', krone), rock = (q, u, v) => (q === 'u' ? '#120d16' : v === 0 ? '#1b151f' : u % 4 === 0 ? '#1f1826' : (u + v * 3) % 9 === 0 ? '#4a3a55' : '#2c2233');
  h.q(16, 17, 8, hemd('laida'), 0, 25.5 * PX, 0); h.q(17, 4, 9, rock, 0, 16.5 * PX, 0); h.q(19, 5, 11, rock, 0, 12.5 * PX, 0); h.q(20, 3, 12, rock, 0, 8.8 * PX, 0); for (const s of [-1, 1]) h.q(7, 2, 9, '#5a1530', s * 10.5 * PX, 34.6 * PX, 0);
  const rumpf = h.netz(), b = [bein(h, 'laida', -1), bein(h, 'laida', 1)];
  const arme = [-1, 1].map(s => { const a = new T.Group(); arm(h, 'laida', [0, 0.05, 0], [0, -0.5, 0]); a.add(h.netz()); a.position.set(s * 11 * PX, 1.17, 0); return a; });
  const tafel = schokolade(); tafel.position.set(0, -0.6, -0.12); tafel.rotation.set(1.2, 0, 0); arme[1].add(tafel);
  g.add(rumpf, k, ...arme, ...b); return { g, k, arme, b, tafel };
}
/* Ihr Kopf mit Schreckgesicht, für den Wald */
export function fratze() { return kopf(new Haut(778), 'fratze', false); }
let schoko = null;
/* Tafel Schokolade: oben ausgepackt mit Stücken, unten Goldfolie und rotes Papier */
export function schokolade() {
  if (!schoko) {
    const b = new Bau(0.02); b.b(0.4, 0.05, 0.66, '#4a2413', 0, 0, 0);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) b.b(0.115, 0.04, 0.115, '#6d3a1e', (c - 1) * 0.128, 0.04, -0.262 + r * 0.128).b(0.075, 0.02, 0.075, '#8f5430', (c - 1) * 0.128, 0.064, -0.262 + r * 0.128);
    b.b(0.43, 0.085, 0.06, '#ffd76a', 0, 0.005, 0.18).b(0.45, 0.1, 0.17, '#c2243c', 0, 0.005, 0.27).b(0.46, 0.104, 0.03, '#ffe9b0', 0, 0.005, 0.3).b(0.12, 0.11, 0.06, '#ffffff', 0, 0.005, 0.25); schoko = b.netz();
  }
  return new T.Group().add(schoko.clone());
}
/* Arme für die eigene Sicht; links holt beim Nachladen das Magazin */
export function haende(id, aus = '') { const f = form(D(id), id, aus), h = new Haut(5), o = 0.019, g = new T.Group(); arm(h, id, [0.2, -0.34, 0.62], [0.012, -0.09, 0.05], o, f); g.add(h.netz()); arm(h, id, [-0.42, -0.42, 0.45], [-0.045, -0.085, -0.18], o, f); g.links = h.netz(); g.add(g.links); return g; }

export function vogel(art) {
  const v = VOGEL[art], g = new T.Group(), b = new Bau();
  b.k(0.1, v.bauch, 0, 0, 0, 0.92, 0.95, 1.5).k(0.085, v.kopf, 0, 0.085, -0.125).k(0.075, v.kopf, 0, 0.045, -0.08, 1, 1, 1.1);
  b.geo(kegel(0.024, 0.055, 8), '#e8963a', 0, 0.066, -0.215, -2.3).k(0.022, v.streif, 0, 0.092, -0.205, 1.2, 0.7, 0.6);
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
    (b, l) => { griff(b, '#7a5bd0'); b.b(0.085, 0.115, 0.36, G, 0, 0.03, -0.08, 0, 0, 0, 0.4).b(0.088, 0.035, 0.3, W, 0, 0.0, -0.08).z(0.028, 0.2, N, 0, 0.035, -0.34, 0.024).ring(0.034, 0.01, G, 0, 0.035, -0.43).b(0.045, 0.16, 0.06, '#7a5bd0', 0, -0.09, -0.16, -0.12); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.b(0.012, 0.035, 0.16 - i * 0.03, i % 2 ? '#a9defa' : '#3d92ea', s * 0.05, 0.07 - i * 0.03, 0.02 + i * 0.015, -0.25, s * 0.22); b.k(0.035, '#ffe56b', 0, 0.105, -0.17).geo(kegel(0.012, 0.035, 8), '#e8963a', 0, 0.1, -0.215, -1.57); l.k(0.012, '#8ff', 0, 0.035, -0.445); },
    (b, l) => { griff(b, HZ); for (const s of [-1, 1]) b.z(0.032, 0.4, '#3d92ea', s * 0.034, 0.045, -0.27, 0.038); b.b(0.13, 0.1, 0.2, W, 0, 0.03, -0.04, 0, 0, 0, 0.35).b(0.1, 0.06, 0.2, HZ, 0, -0.01, -0.26, 0, 0, 0, 0.4).b(0.06, 0.1, 0.2, HZ, 0, -0.01, 0.17, -0.12, 0, 0, 0.4).k(0.062, '#e9c46a', 0, 0.12, -0.03, 1, 0.9, 1.2).ring(0.055, 0.012, G, 0, 0.09, -0.03, 1.57); for (let i = 0; i < 6; i++) b.k(0.012, '#8a5a12', Math.cos(i) * 0.035, 0.165, -0.03 + Math.sin(i) * 0.04); for (const s of [-1, 1]) l.z(0.02, 0.01, '#ffe56b', s * 0.034, 0.045, -0.475); },
    (b, l) => { griff(b, '#7a5bd0'); b.b(0.06, 0.07, 0.5, '#a9defa', 0, 0.02, -0.13, 0, 0, 0, 0.4).b(0.055, 0.1, 0.18, W, 0, -0.01, 0.2, 0, 0, 0, 0.4); for (const s of [-1, 1]) { b.stab([0, 0.03, -0.36], [s * 0.16, 0.04, -0.33], 0.018, '#3d92ea', 0.014).stab([s * 0.16, 0.04, -0.33], [s * 0.25, 0.04, -0.22], 0.014, G, 0.008); l.stab([s * 0.25, 0.04, -0.22], [0, 0.045, -0.06], 0.004, '#d8fbff'); } b.z(0.032, 0.17, N, 0, 0.115, -0.07, 0.036).b(0.02, 0.05, 0.05, N, 0, 0.075, -0.07); l.z(0.028, 0.006, '#7fe8ff', 0, 0.115, -0.157); b.z(0.008, 0.4, W, 0, 0.06, -0.26); l.geo(kegel(0.02, 0.06, 6), '#7fe8ff', 0, 0.06, -0.48, -1.57); }
  ],
  emre: [
    (b, l) => { griff(b, HZ); b.b(0.075, 0.11, 0.38, '#2c9a63', 0, 0.02, -0.1, 0, 0, 0, 0.3).b(0.08, 0.03, 0.34, '#1c6b43', 0, 0.075, -0.1).z(0.022, 0.28, N, 0, 0.03, -0.42).z(0.034, 0.08, M, 0, 0.03, -0.53).b(0.045, 0.17, 0.07, N, 0, -0.1, -0.15, -0.25).b(0.055, 0.09, 0.18, HZ, 0, 0, 0.19, -0.08); for (let i = 0; i < 5; i++) b.b(0.084, 0.012, 0.018, '#7fe0a4', 0, 0.02, -0.02 - i * 0.045); for (const s of [-1, 1]) b.k(0.035, '#58d08a', s * 0.045, 0.075, 0.04, 0.3, 0.6, 1.5); l.b(0.082, 0.02, 0.05, '#7dff9b', 0, 0.045, -0.24); },
    (b, l) => { griff(b, HZ); b.z(0.048, 0.42, M, 0, 0.045, -0.25, 0.058).z(0.075, 0.06, G, 0, 0.045, -0.47, 0.09).b(0.1, 0.12, 0.2, '#1c6b43', 0, 0.03, 0, 0, 0, 0, 0.35).b(0.075, 0.07, 0.17, HZ, 0, -0.03, -0.27, 0, 0, 0, 0.45).b(0.06, 0.12, 0.22, HZ, 0, -0.02, 0.2, -0.15, 0, 0, 0.45); for (const z of [-0.1, -0.2, -0.36]) b.ring(0.056, 0.012, G, 0, 0.045, z); for (const s of [-1, 1]) b.k(0.024, G, s * 0.055, 0.04, 0.02); l.z(0.05, 0.01, '#ff9d2e', 0, 0.045, -0.5); },
    (b, l) => { griff(b, '#33415c'); b.b(0.06, 0.09, 0.42, '#33415c', 0, 0.01, -0.05, 0, 0, 0, 0.3).z(0.018, 0.55, N, 0, 0.03, -0.5).z(0.03, 0.1, '#2c9a63', 0, 0.03, -0.76).b(0.055, 0.1, 0.22, '#2c9a63', 0, -0.005, 0.24, 0, 0, 0, 0.35).z(0.036, 0.24, N, 0, 0.12, -0.08, 0.042).b(0.02, 0.05, 0.1, M, 0, 0.075, -0.08); l.z(0.034, 0.006, '#5dff8f', 0, 0.12, -0.202); for (const s of [-1, 1]) b.stab([0, -0.01, -0.36], [s * 0.07, -0.15, -0.42], 0.009, M); b.b(0.04, 0.1, 0.07, N, 0, -0.07, -0.11).stab([0.03, 0.03, 0.04], [0.085, 0.01, 0.05], 0.009, M).k(0.016, M, 0.09, 0.01, 0.05); }
  ],
  mira: [
    // Spritzbeutel mit Zuckerguss
    (b, l) => { griff(b, '#2f6fc4'); b.b(0.13, 0.13, 0.12, '#dff0ff', 0, 0.03, 0.05).b(0.15, 0.15, 0.12, '#ffffff', 0, 0.03, -0.05).b(0.12, 0.12, 0.1, '#dff0ff', 0, 0.03, -0.15).b(0.09, 0.09, 0.08, '#ffffff', 0, 0.03, -0.23).ring(0.055, 0.014, '#3f8fe8', 0, 0.03, 0.115).b(0.07, 0.07, 0.05, '#3f8fe8', 0, 0.03, 0.14).b(0.04, 0.04, 0.07, '#ffffff', 0, 0.045, 0.185, 0.5); for (const s of [-1, 1]) b.b(0.012, 0.05, 0.05, '#ff9fd0', s * 0.08, 0.05, -0.05).b(0.012, 0.03, 0.03, '#3f8fe8', s * 0.08, 0.015, -0.085); b.z(0.042, 0.13, M, 0, 0.03, -0.325, 0.026); for (let i = 0; i < 3; i++) b.ring(0.036 - i * 0.004, 0.006, '#c9d2de', 0, 0.03, -0.29 - i * 0.032); l.k(0.03, '#ff9fd0', 0, 0.03, -0.4).k(0.021, '#ffc6e2', 0, 0.042, -0.43).k(0.012, '#ffffff', 0, 0.052, -0.45); },
    // Muffin-Kanone: Backform als Rohr, oben warten die nächsten Muffins
    (b, l) => { griff(b, HZ); b.b(0.1, 0.1, 0.24, '#2f6fc4', 0, 0.02, -0.04, 0, 0, 0, 0.35).z(0.06, 0.2, '#c9d2de', 0, 0.03, -0.25, 0.08).ring(0.085, 0.014, '#ffffff', 0, 0.03, -0.36).b(0.12, 0.12, 0.012, '#5a3018', 0, 0.03, -0.35).b(0.055, 0.08, 0.13, HZ, 0, 0, 0.13); for (const [z, f, k] of [[-0.09, '#ff9fd0', '#e0263a'], [0.02, '#8fd0ff', '#ffd33d']]) { b.b(0.075, 0.05, 0.075, '#d79a4e', 0, 0.092, z).b(0.095, 0.035, 0.095, f, 0, 0.128, z).b(0.062, 0.03, 0.062, f, 0, 0.158, z).k(0.015, k, 0, 0.186, z); for (const s of [-1, 1]) b.b(0.006, 0.045, 0.014, '#ffffff', s * 0.039, 0.09, z); } for (let i = 0; i < 4; i++) b.b(0.112, 0.008, 0.012, '#ffffff', 0, 0.0 + (i % 2) * 0.03, -0.18 - i * 0.04); l.z(0.045, 0.008, '#ffc46a', 0, 0.03, -0.359); },
    // Pilates-Schleuder: Gummiband zwischen zwei Griffen, gerollte Matte als Zielrohr, Gymnastikball als Magazin
    (b, l) => { griff(b, '#16305f'); b.b(0.055, 0.07, 0.46, '#3f8fe8', 0, 0.01, -0.1, 0, 0, 0, 0.35).b(0.05, 0.1, 0.18, '#ffffff', 0, -0.01, 0.2).z(0.02, 0.36, '#dfe8f4', 0, 0.02, -0.5).k(0.062, '#ff9fd0', 0, -0.075, -0.13).k(0.045, '#ffc6e2', 0, -0.075, -0.13, 1.12, 0.5, 1.12); for (const s of [-1, 1]) { b.stab([0, 0.02, -0.6], [s * 0.13, 0.07, -0.66], 0.016, '#ffffff').stab([s * 0.13, 0.02, -0.66], [s * 0.13, 0.12, -0.66], 0.022, '#16305f'); l.stab([s * 0.13, 0.07, -0.66], [0, 0.06, -0.22], 0.009, '#6fc0ff'); } b.z(0.04, 0.22, '#2f6fc4', 0, 0.12, -0.07, 0.04).z(0.028, 0.224, '#8fd0ff', 0, 0.12, -0.07).b(0.08, 0.08, 0.02, '#ffffff', 0, 0.12, -0.02).b(0.02, 0.05, 0.05, '#16305f', 0, 0.07, -0.07); l.z(0.018, 0.006, '#dff4ff', 0, 0.12, -0.186).k(0.024, '#ff4a6a', 0, 0.06, -0.24); }
  ],
  leon: [
    (b, l) => { griff(b, '#f07f2e'); b.b(0.09, 0.12, 0.3, W, 0, 0.03, -0.07, 0, 0, 0, 0.45).z(0.036, 0.22, '#6aa7ea', 0, 0.04, -0.31, 0.03).b(0.06, 0.09, 0.15, '#f07f2e', 0, 0, 0.15, 0, 0, 0, 0.4); l.z(0.034, 0.17, '#8fe3ff', 0, 0.115, -0.07); for (const z of [-0.16, 0.02]) b.z(0.042, 0.025, '#3a7fd0', 0, 0.115, z); for (let i = 0; i < 3; i++) { const w = i * 2.094 + 0.5; b.geo(kegel(0.016, 0.09, 5), '#c8f1ff', Math.cos(w) * 0.035, 0.04 + Math.sin(w) * 0.035, -0.42, -1.57); } l.k(0.014, '#dff8ff', 0, 0.04, -0.43); },
    (b, l) => { griff(b, '#3a7fd0'); b.z(0.07, 0.3, '#3a7fd0', 0, 0.035, -0.24, 0.085).z(0.092, 0.045, W, 0, 0.035, -0.39).b(0.12, 0.13, 0.17, '#f07f2e', 0, 0.03, -0.02, 0, 0, 0, 0.4).k(0.075, W, 0, 0.145, -0.03).k(0.05, W, 0.035, 0.125, 0.03).k(0.05, W, -0.035, 0.125, -0.075).b(0.06, 0.1, 0.16, '#f07f2e', 0, 0, 0.14, 0, 0, 0, 0.4); for (const z of [-0.14, -0.24]) b.ring(0.078, 0.01, W, 0, 0.035, z); l.z(0.07, 0.008, '#c8f1ff', 0, 0.035, -0.413); },
    (b, l) => { griff(b, '#f07f2e'); b.b(0.065, 0.09, 0.38, '#3a7fd0', 0, 0.01, -0.04, 0, 0, 0, 0.35).b(0.055, 0.11, 0.2, W, 0, -0.005, 0.23, 0, 0, 0, 0.4).b(0.05, 0.03, 0.3, '#f07f2e', 0, -0.035, -0.27); l.geo((() => { const g = kegel(0.04, 0.62, 6); g.rotateX(-1.5708); return g; })(), '#a8ecff', 0, 0.03, -0.52); for (let i = 0; i < 4; i++) b.geo(kegel(0.018, 0.08, 5), '#e2f8ff', (i % 2 ? 1 : -1) * 0.035, 0.05, -0.26 - i * 0.05, -1, 0, (i % 2 ? -1 : 1) * 0.8); b.z(0.034, 0.21, W, 0, 0.115, -0.06, 0.04).b(0.02, 0.05, 0.07, '#3a7fd0', 0, 0.075, -0.06); l.z(0.032, 0.006, '#ffb25e', 0, 0.115, -0.167); }
  ],
  aylin: [
    (b, l) => { b.z(0.018, 0.5, '#6a3f6b', 0, -0.03, -0.12, 0.022); for (const z of [0.1, -0.05, -0.2]) b.ring(0.024, 0.008, G, 0, -0.03, z); b.ring(0.07, 0.014, G, 0, 0.0, -0.42).ring(0.055, 0.009, '#1f8fb0', 0, 0.0, -0.42, 0, 1.57, 0); l.geo(wuerfel(0.045), '#c79bff', 0, 0.0, -0.42); for (let i = 0; i < 3; i++) { const w = i * 2.094; l.k(0.011, '#fff2a8', Math.cos(w) * 0.095, Math.sin(w) * 0.095, -0.42); } b.k(0.028, G, 0, -0.03, 0.15); },
    (b, l) => { griff(b, '#6a3f6b'); b.b(0.17, 0.035, 0.2, '#6a3f6b', 0, 0.05, -0.12, 0.12, 0, 0, 0.3).b(0.155, 0.03, 0.18, '#fff6da', 0, 0.075, -0.125, 0.12).b(0.02, 0.04, 0.2, G, 0, 0.055, -0.11, 0.12); for (let i = 0; i < 5; i++) { const w = i * 1.2566; l.geo(wuerfel(0.022), ['#ffd33d', '#c79bff', '#7fe8ff', '#ff9fd0', '#ffd33d'][i], Math.cos(w) * 0.06, 0.13 + Math.sin(w) * 0.05, -0.24 - (i % 2) * 0.03); } l.geo(wuerfel(0.03), '#fff2a8', 0, 0.13, -0.27); b.b(0.05, 0.05, 0.12, '#1f8fb0', 0, 0.01, -0.01); },
    (b, l) => { griff(b, '#1f8fb0'); b.z(0.02, 0.62, '#4a5f8a', 0, 0.02, -0.24).b(0.05, 0.09, 0.2, '#6a3f6b', 0, -0.005, 0.17, 0, 0, 0, 0.4).b(0.06, 0.07, 0.2, '#1f8fb0', 0, 0.015, -0.04, 0, 0, 0, 0.4); b.geo(new T.TorusGeometry(0.1, 0.02, 4, 7, 4.2), G, 0, 0.02, -0.52, 0, 0, -0.53); l.k(0.036, '#cfe4ff', 0, 0.02, -0.52); b.z(0.032, 0.18, G, 0, 0.1, -0.06, 0.037).b(0.018, 0.04, 0.05, N, 0, 0.065, -0.06); l.z(0.03, 0.006, '#b48cff', 0, 0.1, -0.152); for (let i = 0; i < 4; i++) l.k(0.01, '#fff2a8', 0.028, 0.03, -0.14 - i * 0.07); }
  ],
  kaan: [
    (b, l) => { griff(b, '#e5484d'); b.b(0.085, 0.12, 0.32, '#12a594', 0, 0.025, -0.07, 0, 0, 0, 0.22).b(0.09, 0.03, 0.2, N, 0, 0.07, -0.08); for (const [x, y] of [[-0.022, 0.05], [0.022, 0.05], [0, 0.012]]) b.z(0.016, 0.24, M, x, y, -0.33); b.z(0.05, 0.03, N, 0, 0.037, -0.25).z(0.048, 0.025, N, 0, 0.037, -0.42).z(0.07, 0.07, '#ffd33d', 0, -0.075, -0.12).z(0.045, 0.074, N, 0, -0.075, -0.12); l.b(0.091, 0.012, 0.25, '#5dffe6', 0, 0.0, -0.08); },
    (b, l) => { griff(b, '#ffd33d'); b.b(0.21, 0.17, 0.2, '#22304a', 0, 0.04, -0.2, 0, 0, 0, 0.14).b(0.07, 0.08, 0.2, '#12a594', 0, 0.01, 0.02, 0, 0, 0, 0.35); for (const s of [-1, 1]) { b.ring(0.046, 0.01, G, s * 0.052, 0.035, -0.305).z(0.042, 0.02, '#0c1018', s * 0.052, 0.035, -0.3); l.k(0.018, '#5dffe6', s * 0.052, 0.035, -0.31, 1, 1, 0.5); b.k(0.012, '#e5484d', s * 0.08, 0.105, -0.3); } b.stab([-0.07, 0.125, -0.2], [-0.05, 0.17, -0.2], 0.011, M).stab([-0.05, 0.17, -0.2], [0.05, 0.17, -0.2], 0.011, M).stab([0.05, 0.17, -0.2], [0.07, 0.125, -0.2], 0.011, M); for (let i = 0; i < 5; i++) l.b(0.012, 0.01 + (i % 3) * 0.008, 0.005, '#ffd33d', (i - 2) * 0.02, 0.1, -0.302); },
    (b, l) => { griff(b, '#22304a'); b.z(0.045, 0.42, '#5f7f9f', 0, 0.02, -0.08, 0.05).b(0.05, 0.1, 0.18, '#22304a', 0, 0, 0.2, 0, 0, 0, 0.4).geo(kegel(0.05, 0.12, 4), '#5f7f9f', 0, 0.09, 0.0, 0.4).k(0.052, '#dfe9f2', 0, 0.0, -0.23, 0.9, 0.7, 1.4); for (const s of [-1, 1]) { b.k(0.012, '#0c1018', s * 0.047, 0.045, -0.23); for (let i = 0; i < 3; i++) b.geo(kegel(0.009, 0.026, 4), '#fff', s * 0.03, 0.0, -0.27 - i * 0.012, 3.14); } b.z(0.012, 0.42, M, 0, 0.02, -0.47); b.geo(kegel(0.032, 0.1, 4), '#e8eef4', 0, 0.02, -0.71, -1.57); for (const s of [-1, 1]) b.stab([0, 0.02, -0.68], [s * 0.04, 0.02, -0.62], 0.008, '#e8eef4', 0.003); b.ring(0.045, 0.013, HZ, 0, -0.06, -0.12, 0, 1.57, 0).z(0.03, 0.16, N, 0, 0.115, -0.13, 0.035).b(0.02, 0.04, 0.04, N, 0, 0.08, -0.13); l.z(0.028, 0.006, '#5dffe6', 0, 0.115, -0.213); }
  ]
};
export const MUENDUNG = { dilek: [-0.46, -0.49, -0.5], emre: [-0.58, -0.51, -0.82], mira: [-0.45, -0.38, -0.7], leon: [-0.46, -0.42, -0.84], aylin: [-0.47, -0.3, -0.57], kaan: [-0.45, -0.32, -0.76] };
export function waffe(id, i) { const b = new Bau(), l = new Bau(), g = new T.Group(); BAU[id][i](b, l); g.add(b.netz(STOFF.matt)); const n = l.netz(STOFF.licht); n.castShadow = false; g.add(n); return g; }
