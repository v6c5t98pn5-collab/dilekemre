/* Werkzeug für die 3D-Welten: Muster, Tafeln mit Schrift, Häuser, Bäume und Bodenfarben */
import * as T from '../vendor/three.js';
import { pixelbild, zufall } from './modelle.js';

export const ton = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
const N = 32;
/* 32 × 32 Pixel große Muster; p(x, y, Farbe) setzt einen Pixel */
export const muster = mal => pixelbild(N, N, x => { const z = zufall(N * 91), p = (a, b, f, w = 1, h = 1) => { x.fillStyle = f; x.fillRect(a, b, w, h); }; mal(p, z); for (let i = 0; i < N * N; i++) { const k = z(); p(i % N, Math.floor(i / N), k < 0.5 ? `rgba(0,0,0,${k * 0.16})` : `rgba(255,255,255,${(k - 0.5) * 0.16})`); } }, true);
const steine = (p, z, reihen, spalten, fuge, f) => { p(0, 0, fuge, N, N); const h = N / reihen, w = N / spalten; for (let j = 0; j < reihen; j++) for (let i = 0; i < spalten; i++) { const [H, S, L] = f(z), x = i * w + (j % 2 ? w / 2 : 0); for (const o of [0, -N]) { p(x + o, j * h, ton(H, S, L), w - 1, h - 1); p(x + o, j * h, ton(H, S, L + 9), w - 1, 1); p(x + o, j * h + h - 2, ton(H, S, L - 9), w - 1, 1); } } };
export const MAL = {
  ziegel: (p, z) => steine(p, z, 8, 4, '#b9a48e', q => [8 + q() * 9, 52, 42 + q() * 11]),
  stein: (p, z) => steine(p, z, 4, 2, '#5f6a78', q => [212, 13, 60 + q() * 11]),
  rand: (p, z) => steine(p, z, 4, 2, '#96794f', q => [37, 42, 66 + q() * 9]),
  hecke: (p, z) => { for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) p(x, y, ton(112 + z() * 22, 48, 20 + z() * 22), 2, 2); for (let i = 0; i < 5; i++) p(Math.floor(z() * 15) * 2, Math.floor(z() * 15) * 2, ['#ff8fb8', '#ffffff', '#ffd33d'][i % 3], 2, 2); },
  topf: (p, z) => { p(0, 0, '#b8bec8', N, N); for (let i = 0; i < 4; i++) p(i * 8, 0, '#8d95a3', 1, N); p(0, 0, '#dfe4ea', N, 3); p(0, 28, '#8d95a3', N, 4); },
  kiste: (p, z) => { for (let i = 0; i < 4; i++) { p(i * 8, 0, ton(31, 52, 48 + z() * 9), 7, N); p(i * 8 + 7, 0, '#6e431d', 1, N); } for (let i = 0; i < N; i++) { p(i, N - 1 - i, '#8a5526', 4, 1); p(i, N - i, '#6e431d', 4, 1); } for (const [a, b, c, d] of [[0, 0, N, 4], [0, 28, N, 4], [0, 0, 4, N], [28, 0, 4, N]]) { p(a, b, '#b9793c', c, d); p(a, b, '#d3975a', c > d ? c : 1, c > d ? 1 : d); } for (const a of [0, 27]) for (const b of [0, 27]) { p(a, b, '#59677a', 5, 5); p(a + 1, b + 1, '#a9b6c6', 2, 2); } }
};
/* Muster nach der stärksten Richtung abwickeln, damit Pixel überall gleich groß sind */
export function abwickeln(g, m, skala) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), x = p.getX(i) + m[0], y = p.getY(i) + m[1], z = p.getZ(i) + m[2];
    if (b > 0.5) uv.setXY(i, x / skala, z / skala); else if (a > 0.5) uv.setXY(i, z / skala, y / skala); else uv.setXY(i, x / skala, y / skala);
  }
}
export const farbe = f => { const c = new T.Color(f); c.convertLinearToSRGB(); return [c.r * 255, c.g * 255, c.b * 255]; };


// ---- Bodenfarben ----
export const F = Object.fromEntries(Object.entries({ gras1: '#6abf4b', gras2: '#58a83f', gras3: '#7fd05c', weg1: '#e3cd9b', weg2: '#d4ba83', kante: '#a98f5c', pf1: '#a7a9ae', pf2: '#93959c', pf3: '#b9bbc0', fuge: '#74767d', teer1: '#4b4f58', teer2: '#444851', weiss: '#f2f2ee', bord: '#cfd2d8', geh1: '#c3c1ba', geh2: '#b3b1aa', gehf: '#97958e' }).map(([k, v]) => [k, farbe(v)]));
export const gras = q => (q < 0.2 ? F.gras2 : q > 0.86 ? F.gras3 : F.gras1), kies = q => (q < 0.25 ? F.weg2 : F.weg1);
export const PM = 16; // Pixel pro Meter

/* Tafel mit Schrift oder Bild, zeigt nach ry = 0 in Richtung +z */
export function tafel(sz, w, h, px, mal, x, y, z, ry = 0, licht = false) { sz.liste.push({ w, h, W: Math.round(w * px), H: Math.round(h * px), mal, x, y, z, ry, licht }); }
/* Sammelt alle Tafeln einer Welt und malt sie auf ein gemeinsames Bild: zwei Netze statt vieler Dutzend */
export class Tafeln {
  constructor(abend) { this.liste = []; this.abend = abend; }
  netze(sz) {
    const B = 2048, R = 4, L = this.liste.sort((a, b) => b.H - a.H); let a = 0, b = 0, h = 0;
    for (const t of L) { const W = t.W + 2 * R, H = t.H + 2 * R; if (a + W > B) { a = 0; b += h; h = 0; } t.a = a + R; t.b = b + R; a += W; h = Math.max(h, H); }
    const hoch = Math.ceil((b + h) / 64) * 64;
    const bild = pixelbild(B, hoch, x => { for (const t of L) {
      x.save(); x.beginPath(); x.rect(t.a, t.b, t.W, t.H); x.clip(); x.translate(t.a, t.b); t.mal(x, t.W, t.H); x.restore();
      const c = x.canvas, { a, b, W, H } = t; // Rand verlängern, damit von weitem nichts ausfranst
      x.drawImage(c, a, b, 1, H, a - R, b, R, H); x.drawImage(c, a + W - 1, b, 1, H, a + W, b, R, H); x.drawImage(c, a - R, b, W + 2 * R, 1, a - R, b - R, W + 2 * R, R); x.drawImage(c, a - R, b + H - 1, W + 2 * R, 1, a - R, b + H, W + 2 * R, R);
    } });
    for (const licht of [false, true]) {
      const g = L.filter(t => t.licht === licht).map(t => { const p = new T.PlaneGeometry(t.w, t.h), uv = p.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, (t.a + uv.getX(i) * t.W) / B, 1 - (t.b + (1 - uv.getY(i)) * t.H) / hoch); p.rotateY(t.ry); p.translate(t.x, t.y, t.z); return p; });
      if (!g.length) continue;
      const m = new T.Mesh(T.mergeGeometries(g), licht ? new T.MeshBasicMaterial({ map: bild }) : new T.MeshLambertMaterial({ map: bild })); m.receiveShadow = !licht; sz.add(m);
    }
  }
}
/* Pixelherz, weil die Schrift kein Herzzeichen hat */
export const herz = (x, a, b, p, f) => { x.fillStyle = f; ['.#.#.', '#####', '#####', '.###.', '..#..'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') x.fillRect(Math.round(a + (i - 2.5) * p), Math.round(b + (j - 2.5) * p), p, p); })); };
export const schrift = (text, bg, fg, g = 0.62, mitHerz = false) => (x, w, h) => {
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = `700 ${Math.round(h * g)}px Fredoka, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h * 0.55, w * 0.92);
  if (mitHerz) for (const s of [0.1, 0.9]) herz(x, w * s, h / 2, Math.max(1, Math.floor(h / 8)), fg);
};

// ---- Stadthaus mit Balkonen, Laden und Markise ----
export function haus(sz, bau, x, z, ry, b, h, f, laden, schild, saat) {
  const q = zufall(saat), P = 12, c = Math.cos(ry), s = Math.sin(ry), ort = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  const n = Math.max(2, Math.round(b / 2.1)), etagen = Math.floor((h - 3.6) / 2.9), fw = b * P / n;
  tafel(sz, b, h, P, (g, W, H) => {
    const p = (a, d, w, k, i) => { g.fillStyle = i; g.fillRect(Math.round(a), Math.round(d), Math.round(w), Math.round(k)); }, hell = ton(f[0], f[1] * 0.6, Math.min(94, f[2] + 14)), dkl = ton(f[0], f[1], f[2] - 16);
    p(0, 0, W, H, ton(...f)); for (let i = 0; i < W * H / 9; i++) p(q() * W, q() * H, 1, 1, q() < 0.5 ? '#00000012' : '#ffffff18');
    for (const a of [0, W - 4]) for (let d = 0; d < H; d += 8) p(a, d, 4, 7, hell);
    p(0, 0, W, 5, hell); p(0, 5, W, 2, dkl); for (let a = 2; a < W; a += 6) p(a, 7, 3, 3, hell);
    for (let e = 0; e < etagen; e++) for (let i = 0; i < n; i++) {
      const X = i * fw + fw / 2 - 6, Y = 17 + e * 35; p(X - 2, Y - 3, 16, 26, hell); p(X - 3, Y - 5, 18, 3, hell); p(X - 3, Y + 23, 18, 2, dkl); if (e === 0) p(X + 2, Y - 7, 8, 2, hell);
      const an = q() < (sz.abend ? 0.6 : 0.22); p(X, Y, 12, 22, '#2c3a4d'); p(X + 1, Y + 1, 5, 20, an ? '#ffd98a' : '#5f86a8'); p(X + 6, Y + 1, 5, 20, an ? '#f7c66b' : '#4f7391'); p(X + 1, Y + 7, 10, 1, '#f4f4f0'); p(X + 5, Y + 1, 1, 20, '#f4f4f0'); if (!an) { p(X + 2, Y + 2, 2, 4, '#a9cfe6'); p(X + 8, Y + 10, 2, 5, '#8fb8d2'); }
      if (e === etagen - 1) { p(0, Y + 27, W, 2, hell); }
    }
    const L = H - 40; p(0, L, W, 40, ton(f[0], f[1] * 0.5, f[2] - 26)); p(0, H - 6, W, 6, '#5a5d66');
    p(4, L + 14, W * 0.62, 21, '#22303f'); p(6, L + 16, W * 0.62 - 4, 17, '#7fb0cc'); for (let i = 0; i < 7; i++) p(9 + i * W * 0.085, L + 24, 4, 9, ['#e5484d', '#ffd33d', '#2fa65a', '#f07f2e', '#fff'][Math.floor(q() * 5)]); p(8, L + 17, 12, 3, '#cfe8f5');
    p(W * 0.72, L + 13, 16, 27, '#3b2618'); p(W * 0.72 + 2, L + 15, 12, 12, '#6e93ab'); p(W * 0.72 + 11, L + 31, 2, 2, '#ffd33d');
  }, x, h / 2, z, ry);
  const kl = (w, hh, d, fa, u, y, v) => { const [X, Z] = ort(u, v); bau.b(Math.abs(c) > 0.5 ? w : d, hh, Math.abs(c) > 0.5 ? d : w, fa, X, y, Z); };
  kl(b, 0.35, 0.7, ton(f[0], f[1] * 0.6, 86), 0, h, 0.1); for (let i = 0; i < 4; i++) kl(b, 0.75, 4 - i * 0.9, i % 2 ? '#8f4632' : '#a3523b', 0, h + 0.5 + i * 0.7, -2 - i * 0.45);
  for (let i = 0; i < n; i += 2) kl(1.3, 1.3, 1.4, '#e8e2d6', (i + 0.5) * b / n - b / 2, h + 1.1, -0.5);
  kl(0.9, 1.8, 0.9, '#7a3f2e', b * 0.3, h + 3.4, -2.8);
  for (let e = 0; e < etagen; e++) if ((e + saat) % 2) for (const i of [Math.floor(n / 2), 0]) { const u = (i + 0.5) * b / n - b / 2, y = h - (17 + e * 35 + 24) / P; kl(1.7, 0.14, 0.8, '#d9d3c6', u, y, 0.4); kl(1.7, 0.08, 0.08, '#23303f', u, y + 0.75, 0.78); for (let k = 0; k < 6; k++) kl(0.06, 0.7, 0.06, '#23303f', u - 0.8 + k * 0.32, y + 0.4, 0.78); kl(1.5, 0.22, 0.2, ['#e5484d', '#ff8fb8', '#ffd33d'][(e + i) % 3], u, y + 0.62, 0.92); }
  if (laden) { const [X, Z] = ort(0, 0.12); kl(b * 0.9, 0.95, 0.2, schild[0], 0, 2.95, 0); tafel(sz, b * 0.88, 0.85, 34, schrift(laden, schild[0], schild[1]), X, 2.95, Z, ry); for (let i = 0; i < 8; i++) kl(b * 0.62 / 8, 0.12, 1.1, i % 2 ? '#ffffff' : schild[0], -b * 0.15 + (i - 3.5) * b * 0.62 / 8, 2.4, 0.5); }
}
const ZB = zufall(977);
export const baum = (b, x, q, h, r, z = ZB) => { b.b(0.45, h, 0.45, '#7a4d2a', x, h / 2, q); for (const [w, y] of [[2, 0], [1.5, 0.8], [0.8, 1.35]]) b.b(r * w, r * 0.8, r * w, ton(105 + z() * 25, 45, 30 + z() * 9), x, h + y * r * 0.8, q); for (let i = 0; i < 9; i++) { const w = i * 0.7 + z(), g = r * (0.3 + z() * 0.25); b.b(g, g, g, ton(100 + z() * 32, 47, 29 + z() * 12), x + Math.sin(w) * r * 0.98, h + (z() - 0.3) * r * 0.9, q + Math.cos(w) * r * 0.98); } };
