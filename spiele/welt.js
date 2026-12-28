/* Die Welten der 3D-Spiele im Pixel-Look: Park und Charlottenburg */
import * as T from '../vendor/three.js';
import { Bau, pixelbild, zufall, kegel } from './modelle.js';

await Promise.race([document.fonts.load('700 20px Fredoka'), new Promise(r => setTimeout(r, 2500))]).catch(() => {}); // Schilder brauchen die Schrift
const ton = (h, s, l) => `hsl(${h},${s}%,${l}%)`, N = 32;
/* 32 × 32 Pixel große Muster; p(x, y, Farbe) setzt einen Pixel */
const muster = mal => pixelbild(N, N, x => { const z = zufall(N * 91), p = (a, b, f, w = 1, h = 1) => { x.fillStyle = f; x.fillRect(a, b, w, h); }; mal(p, z); for (let i = 0; i < N * N; i++) { const k = z(); p(i % N, Math.floor(i / N), k < 0.5 ? `rgba(0,0,0,${k * 0.16})` : `rgba(255,255,255,${(k - 0.5) * 0.16})`); } }, true);
const steine = (p, z, reihen, spalten, fuge, f) => { p(0, 0, fuge, N, N); const h = N / reihen, w = N / spalten; for (let j = 0; j < reihen; j++) for (let i = 0; i < spalten; i++) { const [H, S, L] = f(z), x = i * w + (j % 2 ? w / 2 : 0); for (const o of [0, -N]) { p(x + o, j * h, ton(H, S, L), w - 1, h - 1); p(x + o, j * h, ton(H, S, L + 9), w - 1, 1); p(x + o, j * h + h - 2, ton(H, S, L - 9), w - 1, 1); } } };
const MAL = {
  ziegel: (p, z) => steine(p, z, 8, 4, '#b9a48e', q => [8 + q() * 9, 52, 42 + q() * 11]),
  stein: (p, z) => steine(p, z, 4, 2, '#5f6a78', q => [212, 13, 60 + q() * 11]),
  rand: (p, z) => steine(p, z, 4, 2, '#96794f', q => [37, 42, 66 + q() * 9]),
  hecke: (p, z) => { for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) p(x, y, ton(112 + z() * 22, 48, 20 + z() * 22), 2, 2); for (let i = 0; i < 5; i++) p(Math.floor(z() * 15) * 2, Math.floor(z() * 15) * 2, ['#ff8fb8', '#ffffff', '#ffd33d'][i % 3], 2, 2); },
  topf: (p, z) => { p(0, 0, '#b8bec8', N, N); for (let i = 0; i < 4; i++) p(i * 8, 0, '#8d95a3', 1, N); p(0, 0, '#dfe4ea', N, 3); p(0, 28, '#8d95a3', N, 4); },
  kiste: (p, z) => { for (let i = 0; i < 4; i++) { p(i * 8, 0, ton(31, 52, 48 + z() * 9), 7, N); p(i * 8 + 7, 0, '#6e431d', 1, N); } for (let i = 0; i < N; i++) { p(i, N - 1 - i, '#8a5526', 4, 1); p(i, N - i, '#6e431d', 4, 1); } for (const [a, b, c, d] of [[0, 0, N, 4], [0, 28, N, 4], [0, 0, 4, N], [28, 0, 4, N]]) { p(a, b, '#b9793c', c, d); p(a, b, '#d3975a', c > d ? c : 1, c > d ? 1 : d); } for (const a of [0, 27]) for (const b of [0, 27]) { p(a, b, '#59677a', 5, 5); p(a + 1, b + 1, '#a9b6c6', 2, 2); } }
};
/* Muster nach der stärksten Richtung abwickeln, damit Pixel überall gleich groß sind */
function abwickeln(g, m, skala) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), x = p.getX(i) + m[0], y = p.getY(i) + m[1], z = p.getZ(i) + m[2];
    if (b > 0.5) uv.setXY(i, x / skala, z / skala); else if (a > 0.5) uv.setXY(i, z / skala, y / skala); else uv.setXY(i, x / skala, y / skala);
  }
}
const farbe = f => { const c = new T.Color(f); c.convertLinearToSRGB(); return [c.r * 255, c.g * 255, c.b * 255]; };

// ---- Böden: art(x, z, Zufall) liefert die Farbe an einer Stelle ----
const F = Object.fromEntries(Object.entries({ gras1: '#6abf4b', gras2: '#58a83f', gras3: '#7fd05c', weg1: '#e3cd9b', weg2: '#d4ba83', kante: '#a98f5c', pf1: '#a7a9ae', pf2: '#93959c', pf3: '#b9bbc0', fuge: '#74767d', teer1: '#4b4f58', teer2: '#444851', weiss: '#f2f2ee', bord: '#cfd2d8', geh1: '#c3c1ba', geh2: '#b3b1aa', gehf: '#97958e' }).map(([k, v]) => [k, farbe(v)]));
const gras = q => (q < 0.2 ? F.gras2 : q > 0.86 ? F.gras3 : F.gras1), kies = q => (q < 0.25 ? F.weg2 : F.weg1);
const PM = 16; // Pixel pro Meter
const BODEN = {
  park(x, z, q) {
    const r = Math.abs(Math.hypot(x / 6.4, z / 7.4) - 1) * 6.8, d = Math.min(r, Math.abs(x) > 6 ? Math.abs(z) : 99, Math.abs(z) > 7 ? Math.abs(x) : 99) + (q - 0.5) * 0.12;
    return d < 1 ? kies(q) : d < 1.18 ? F.kante : gras(q);
  },
  charlottenburg(x, z, q) {
    const X = Math.floor((x + 40) * PM), Z = Math.floor((z + 40) * PM), a = Math.abs(x);
    if (z > 8 && z < 15.2) { // Spandauer Damm
      if (z < 8.25 || z > 14.95) return F.bord;
      if (Math.abs(z - 11.6) < 0.09 && ((x + 40) % 3) < 1.7) return F.weiss;
      if (a < 1.8 && z > 8.5 && z < 14.7 && ((x + 40) % 0.9) < 0.45) return F.weiss; // Zebrastreifen
      return q < 0.5 ? F.teer1 : F.teer2;
    }
    if (z > 15.2 || z > 6.2) return X % 16 === 0 || Z % 16 === 0 ? F.gehf : q < 0.4 ? F.geh2 : F.geh1;
    if (z < -5.4 && a > 3.2 && !(z > -11.6 && z < -9.8) && z > -19.5) return a < 3.5 || z > -5.6 || a > 20.6 ? F.kante : a > 20.8 ? kies(q) : gras(q);
    if (z < -5.4) return kies(q);
    const u = X % 6, v = (Z + (Math.floor(X / 6) % 2) * 3) % 6; // Kopfsteinpflaster
    if (!u || !v) return F.fuge;
    const s = Math.sin(Math.floor(X / 6) * 12.9898 + Math.floor((Z + (Math.floor(X / 6) % 2) * 3) / 6) * 78.233) * 43758.5453, w = s - Math.floor(s);
    return w < 0.33 ? F.pf1 : w < 0.66 ? F.pf2 : F.pf3;
  }
};
function boden(K) {
  const g = K.g + 1, n = g * 2 * PM, z = zufall(4711), unten = K.boxen.filter(b => !b.y0 && b.m !== 'rand');
  const t = pixelbild(n, n, x => {
    const d = x.createImageData(n, n), a = d.data;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = BODEN[K.id]((i + 0.5) / PM - g, (j + 0.5) / PM - g, z()), l = 0.94 + z() * 0.1, k = (j * n + i) * 4; a[k] = c[0] * l; a[k + 1] = c[1] * l; a[k + 2] = c[2] * l; a[k + 3] = 255; }
    x.putImageData(d, 0, 0); x.fillStyle = '#0b1a2a30'; // weiche Schatten am Fuß der Klötze
    for (const b of unten) for (const r of [2, 5]) x.fillRect(Math.round((b.x0 + g) * PM) - r, Math.round((b.z0 + g) * PM) - r, Math.round((b.x1 - b.x0) * PM) + 2 * r, Math.round((b.z1 - b.z0) * PM) + 2 * r);
  });
  const m = new T.Mesh(new T.PlaneGeometry(2 * g, 2 * g), new T.MeshLambertMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}

/* Tafel mit Schrift oder Bild, zeigt nach ry = 0 in Richtung +z */
function tafel(sz, w, h, px, mal, x, y, z, ry = 0, licht = false) {
  const t = pixelbild(Math.round(w * px), Math.round(h * px), mal), m = new T.Mesh(new T.PlaneGeometry(w, h), licht ? new T.MeshBasicMaterial({ map: t }) : new T.MeshLambertMaterial({ map: t }));
  m.position.set(x, y, z); m.rotation.y = ry; sz.add(m); return m;
}
/* Pixelherz, weil die Schrift kein Herzzeichen hat */
const herz = (x, a, b, p, f) => { x.fillStyle = f; ['.#.#.', '#####', '#####', '.###.', '..#..'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') x.fillRect(Math.round(a + (i - 2.5) * p), Math.round(b + (j - 2.5) * p), p, p); })); };
const schrift = (text, bg, fg, g = 0.62, mitHerz = false) => (x, w, h) => {
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = `700 ${Math.round(h * g)}px Fredoka, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h * 0.55, w * 0.92);
  if (mitHerz) for (const s of [0.1, 0.9]) herz(x, w * s, h / 2, Math.max(1, Math.floor(h / 8)), fg);
};

// ---- Charlottenburg: Häuser, Schloss und alles, was auf der Straße steht ----
function haus(sz, bau, x, z, ry, b, h, f, laden, schild, saat) {
  const q = zufall(saat), P = 12, c = Math.cos(ry), s = Math.sin(ry), ort = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  const n = Math.max(2, Math.round(b / 2.1)), etagen = Math.floor((h - 3.6) / 2.9), fw = b * P / n;
  tafel(sz, b, h, P, (g, W, H) => {
    const p = (a, d, w, k, i) => { g.fillStyle = i; g.fillRect(Math.round(a), Math.round(d), Math.round(w), Math.round(k)); }, hell = ton(f[0], f[1] * 0.6, Math.min(94, f[2] + 14)), dkl = ton(f[0], f[1], f[2] - 16);
    p(0, 0, W, H, ton(...f)); for (let i = 0; i < W * H / 9; i++) p(q() * W, q() * H, 1, 1, q() < 0.5 ? '#00000012' : '#ffffff18');
    for (const a of [0, W - 4]) for (let d = 0; d < H; d += 8) p(a, d, 4, 7, hell);
    p(0, 0, W, 5, hell); p(0, 5, W, 2, dkl); for (let a = 2; a < W; a += 6) p(a, 7, 3, 3, hell);
    for (let e = 0; e < etagen; e++) for (let i = 0; i < n; i++) {
      const X = i * fw + fw / 2 - 6, Y = 17 + e * 35; p(X - 2, Y - 3, 16, 26, hell); p(X - 3, Y - 5, 18, 3, hell); p(X - 3, Y + 23, 18, 2, dkl); if (e === 0) p(X + 2, Y - 7, 8, 2, hell);
      const an = q() < 0.22; p(X, Y, 12, 22, '#2c3a4d'); p(X + 1, Y + 1, 5, 20, an ? '#ffd98a' : '#5f86a8'); p(X + 6, Y + 1, 5, 20, an ? '#f7c66b' : '#4f7391'); p(X + 1, Y + 7, 10, 1, '#f4f4f0'); p(X + 5, Y + 1, 1, 20, '#f4f4f0'); if (!an) { p(X + 2, Y + 2, 2, 4, '#a9cfe6'); p(X + 8, Y + 10, 2, 5, '#8fb8d2'); }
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
function schloss(sz, bau) {
  const z = -21.95, P = 12, creme = '#f0dfae', weiss = '#fbf5e4';
  const front = (w, h, u, zz, mitte) => tafel(sz, w, h, P, (g, W, H) => {
    const p = (a, d, b, k, i) => { g.fillStyle = i; g.fillRect(Math.round(a), Math.round(d), Math.round(b), Math.round(k)); }, q = zufall(Math.round(w * 7 + u + 60)); p(0, 0, W, H, creme); for (let i = 0; i < W * H / 9; i++) p(q() * W, q() * H, 1, 1, q() < 0.5 ? '#0000000f' : '#ffffff20');
    p(0, 0, W, 5, weiss); p(0, 5, W, 2, '#c9b57e'); p(0, H * 0.52, W, 3, weiss); p(0, H - 9, W, 9, '#b9ad95');
    const n = Math.round(w / 2.2), f = W / n; for (let i = 0; i <= n; i++) { p(i * f - 2, 7, 4, H - 16, weiss); p(i * f - 3, 7, 6, 3, '#e2cf9a'); }
    for (let i = 0; i < n; i++) for (const [Y, k] of [[14, H * 0.3], [H * 0.6, H * 0.27]]) { const X = i * f + f / 2 - 5; if (mitte && Y > 20 && Math.abs(i - (n - 1) / 2) < 1) { p(X - 2, Y - 2, 14, H - Y, weiss); p(X, Y, 10, H - Y, '#5b3a22'); p(X + 4, Y, 1, H - Y, '#3b2414'); p(X + 6, Y + 20, 2, 2, '#ffd33d'); continue; } p(X - 2, Y - 2, 14, k + 4, weiss); p(X, Y, 10, k, '#3d5a74'); p(X + 1, Y + 1, 3, 4, '#9cc4dc'); for (let y = 6; y < k; y += 7) p(X, Y + y, 10, 1, weiss); p(X + 5, Y, 1, k, weiss); }
  }, u, h / 2, zz);
  front(46, 8.5, 0, z); for (let i = 0; i < 4; i++) bau.b(46, 0.8, 6 - i * 1.3, i % 2 ? '#a5563c' : '#b86347', 0, 8.9 + i * 0.75, z - 3 - i * 0.3);
  for (let i = -5; i < 6; i++) if (i) { bau.b(1.3, 1.3, 1, weiss, i * 3.8, 9.9, z - 0.6).b(0.8, 0.8, 0.1, '#3d5a74', i * 3.8, 9.9, z - 0.08); }
  bau.b(14, 11, 3, creme, 0, 5.5, z - 1.4); front(14, 11, 0, z + 0.12, true); bau.b(14.6, 0.5, 3.6, weiss, 0, 11.2, z - 1.2);
  for (let i = 0; i < 5; i++) bau.b(11 - i * 2.2, 0.42, 0.7, i % 2 ? creme : weiss, 0, 11.6 + i * 0.42, z + 0.05); bau.b(1, 0.9, 0.3, '#ffcf33', 0, 12.2, z + 0.5);
  // Turm mit grüner Kuppel und goldener Fortuna
  const Z = z - 4; bau.b(7.4, 3, 7.4, creme, 0, 13, Z).b(6.4, 5, 6.4, creme, 0, 16.6, Z).b(7, 0.5, 7, weiss, 0, 14.4, Z).b(7, 0.6, 7, weiss, 0, 19.3, Z);
  for (const s of [-1, 0, 1]) bau.b(1.1, 3, 0.2, '#3d5a74', s * 2, 16.8, Z + 3.2).b(0.35, 4.6, 0.3, weiss, s * 2 + 1, 16.8, Z + 3.25).b(0.35, 4.6, 0.3, weiss, s * 2 - 1, 16.8, Z + 3.25).b(0.2, 3, 1.1, '#3d5a74', 3.2, 16.8, Z + s * 2).b(0.2, 3, 1.1, '#3d5a74', -3.2, 16.8, Z + s * 2);
  [[6.4, 0.9], [6.1, 0.9], [5.5, 0.9], [4.6, 0.8], [3.4, 0.7], [2.2, 0.5]].reduce((y, [b, h], i) => { bau.b(b, h, b, i % 2 ? '#58ab93' : '#6cc0a6', 0, y + h / 2, Z); return y + h; }, 19.6);
  bau.b(1.6, 2, 1.6, creme, 0, 25.2, Z).b(1.9, 0.3, 1.9, weiss, 0, 26.2, Z).b(1.3, 0.7, 1.3, '#58ab93', 0, 26.7, Z).k(0.3, '#ffcf33', 0, 27.4, Z).b(0.35, 1.3, 0.35, '#ffcf33', 0, 28.2, Z).b(1.3, 0.2, 0.2, '#ffe27a', 0.2, 28.6, Z).b(0.4, 0.4, 0.4, '#ffe27a', 0, 29.05, Z);
}
const DINGE = {
  reiter(b, x, z) { const g = '#4d8a78', d = '#3b6e60', h = '#66a792'; b.b(1.8, 1.8, 2.8, '#c9c3b4', x, 1.9, z).b(2.1, 0.25, 3.1, '#e2ddd0', x, 2.7, z).b(2.1, 0.25, 3.1, '#e2ddd0', x, 1.12, z).b(1, 0.6, 0.05, '#c79b2e', x, 1.95, z + 1.42); // Pferd und Kurfürst schauen nach Süden
    b.b(0.6, 0.65, 1.5, g, x, 3.95, z).b(0.4, 0.8, 0.45, g, x, 4.45, z + 0.8, 0.5).b(0.32, 0.35, 0.7, h, x, 4.8, z + 1.15, 0.3).b(0.14, 0.75, 0.2, d, x, 4.5, z + 0.55, 0.5).b(0.16, 0.7, 0.2, d, x, 3.75, z - 0.85, -0.3); for (const s of [-1, 1]) b.b(0.18, 0.9, 0.2, d, x + s * 0.2, 3.25, z - 0.55); b.b(0.18, 0.9, 0.2, d, x + 0.2, 3.25, z + 0.55).b(0.18, 0.5, 0.2, d, x - 0.2, 3.65, z + 0.8, -0.9);
    b.b(0.5, 0.75, 0.35, h, x, 4.65, z - 0.1).b(0.34, 0.34, 0.34, h, x, 5.2, z - 0.1).b(0.5, 0.14, 0.42, d, x, 5.4, z - 0.12).b(0.7, 0.9, 0.12, d, x, 4.5, z - 0.38, 0.35).b(0.14, 0.14, 0.7, h, x + 0.32, 4.8, z + 0.25).b(0.08, 0.08, 0.6, '#ffcf33', x + 0.32, 4.85, z + 0.8); for (const s of [-1, 1]) b.b(0.18, 0.7, 0.24, h, x + s * 0.38, 4.1, z + 0.05); },
  bus(b, x, z, v, sz) { const G = '#f6c514', g = '#22303f'; b.b(10, 3.5, 2.5, G, x, 2.2, z).b(10.02, 0.35, 2.52, '#3a3d45', x, 0.6, z).b(9.4, 0.12, 2.3, '#fff3c0', x, 4, z).b(10.03, 0.12, 2.53, '#e0ae00', x, 2.35, z); for (const y of [1.55, 3.1]) for (const s of [-1, 1]) { b.b(9.5, 0.95, 0.04, g, x, y, z + s * 1.25); for (let i = 0; i < 6; i++) b.b(1.3, 0.8, 0.05, i % 2 ? '#7fb0cc' : '#6c9dba', x - 3.9 + i * 1.56, y, z + s * 1.26); } for (const s of [-1, 1]) b.b(0.04, 1.1, 2.1, '#7fb0cc', x + s * 5.01, 1.6, z).b(0.04, 0.9, 2.1, '#6c9dba', x + s * 5.01, 3.1, z).b(0.08, 0.2, 0.35, '#fff6c4', x + 5, 0.75, z + s * 0.9).b(0.08, 0.2, 0.35, '#e5484d', x - 5, 0.75, z + s * 0.9); for (const a of [-3.2, 2.9]) for (const s of [-1, 1]) b.b(1, 1, 0.3, '#15181f', x + a, 0.5, z + s * 1.15).b(0.5, 0.5, 0.32, '#aebccb', x + a, 0.5, z + s * 1.16);
    for (const s of [-1, 1]) { tafel(sz, 3.6, 0.42, 40, schrift('M45 Schloss Charlottenburg', '#101418', '#ffb52e', 0.66), x + 2.6, 2.34, z + s * 1.275, s > 0 ? 0 : Math.PI, true); tafel(sz, 3.6, 0.42, 40, schrift('Dilek & Emre', '#ffffff', '#e5484d', 0.72, true), x - 2.4, 2.34, z + s * 1.275, s > 0 ? 0 : Math.PI); } },
  auto(b, x, z, v, sz) { const f = ['#efe3bd', '#e5484d', '#3a7fd0'][v]; b.b(4.2, 0.55, 1.8, f, x, 0.57, z).b(2.2, 0.62, 1.55, '#22303f', x + 0.15, 1.12, z).b(1.9, 0.1, 1.6, f, x + 0.15, 1.45, z); for (const a of [-0.95, 0.2, 1.25]) b.b(0.12, 0.6, 1.62, f, x + a, 1.13, z); for (const a of [-1.3, 1.3]) for (const s of [-1, 1]) b.b(0.66, 0.66, 0.24, '#15181f', x + a, 0.33, z + s * 0.82).b(0.32, 0.32, 0.26, '#cfd6df', x + a, 0.33, z + s * 0.83); for (const s of [-1, 1]) b.b(0.06, 0.18, 0.4, '#fff6c4', x - 2.1, 0.65, z + s * 0.6).b(0.06, 0.18, 0.4, '#c4252b', x + 2.1, 0.65, z + s * 0.6); b.b(0.06, 0.16, 1.7, '#3a3d45', x - 2.1, 0.36, z).b(0.06, 0.16, 1.7, '#3a3d45', x + 2.1, 0.36, z); if (!v) for (const s of [-1, 1]) tafel(sz, 0.8, 0.26, 60, schrift('TAXI', '#ffd33d', '#17324a', 0.8), x + 0.15, 1.62, z + s * 0.02, s > 0 ? 0 : Math.PI, true); },
  bude(b, x, z, v, sz) { b.b(2.4, 1.05, 4, '#e5484d', x, 0.52, z).b(2.4, 0.1, 4, '#ffffff', x - 0.12, 1.1, z).b(0.3, 1.4, 4, '#fff3d6', x + 1.05, 1.8, z).b(0.12, 1.4, 0.12, '#fff', x - 1.1, 1.8, z - 1.9).b(0.12, 1.4, 0.12, '#fff', x - 1.1, 1.8, z + 1.9).b(2.6, 0.3, 4.2, '#fff3d6', x, 2.65, z).b(1.4, 0.3, 2, '#3a3d45', x + 0.2, 1.2, z); for (let i = 0; i < 9; i++) b.b(0.9, 0.08, 0.46, i % 2 ? '#ffffff' : '#e5484d', x - 1.5, 2.42, z - 1.86 + i * 0.465, 0, 0, 0.35); for (let i = 0; i < 4; i++) b.b(0.4, 0.1, 0.12, '#a8481f', x - 0.1, 1.4, z - 0.6 + i * 0.35); b.b(0.14, 0.35, 0.14, '#c4252b', x - 0.95, 1.3, z + 1.2).b(0.14, 0.35, 0.14, '#ffd33d', x - 0.95, 1.3, z + 1.45); b.b(0.4, 0.4, 2.4, '#a8481f', x, 3.05, z).b(0.3, 0.1, 2.2, '#e5484d', x, 3.28, z); tafel(sz, 3.9, 0.5, 40, schrift('Currywurst 36 b', '#7a1712', '#ffd33d', 0.74), x - 1.31, 2.78, z, -Math.PI / 2); },
  saeule(b, x, z, v, sz) { b.b(1.1, 2.7, 1.1, '#e9e2d0', x, 1.5, z).b(1.3, 0.3, 1.3, '#4d6e5d', x, 0.15, z).b(1.35, 0.25, 1.35, '#4d6e5d', x, 2.95, z).b(0.9, 0.2, 0.9, '#3b5a4a', x, 3.15, z); const T4 = [['ENDBOSS', 'JOSEF', '#7a1712', '#ffd33d'], ['OKEY', 'heute 20 Uhr', '#2a7a5c', '#fff'], ['Wellensittich', 'Flug-Schau', '#3d92ea', '#fff'], ['Ich mag', 'Berlin', '#ffffff', '#e5484d']]; T4.forEach(([a, c, bg, fg], i) => { const w = i * Math.PI / 2; tafel(sz, 0.95, 1.9, 60, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 2; g.strokeRect(3, 3, W - 6, H - 6); g.fillStyle = fg; g.textAlign = 'center'; g.font = '700 15px Fredoka, sans-serif'; g.fillText(a, W / 2, 26, W - 10); g.font = '600 12px Fredoka, sans-serif'; g.fillText(c, W / 2, 44, W - 10); g.fillRect(W / 2 - 14, 60, 28, 28); g.fillStyle = bg; g.fillRect(W / 2 - 8, 68, 5, 5); g.fillRect(W / 2 + 3, 68, 5, 5); g.fillRect(W / 2 - 7, 79, 14, 4); }, x + Math.sin(w) * 0.56, 1.55, z + Math.cos(w) * 0.56, w); }); },
  ubahn(b, x, z, v, sz) { b.b(2.6, 0.25, 4.4, '#33415c', x, 2.55, z).b(2.3, 0.15, 4.1, '#59677a', x, 2.72, z); for (const s of [-1, 1]) { b.b(0.12, 1, 4.4, '#cfd6df', x + s * 1.24, 0.5, z); for (const u of [-2.1, 0, 2.1]) b.b(0.14, 2.5, 0.14, '#33415c', x + s * 1.2, 1.25, z + u); b.b(0.05, 1.4, 4.2, '#a9cfe6', x + s * 1.24, 1.75, z); } b.b(2.4, 2.4, 0.1, '#1b2430', x, 1.2, z + 1.6).b(2.4, 2.4, 0.15, '#cfd6df', x, 1.2, z - 2.1); for (let i = 0; i < 4; i++) b.b(2.2, 0.12, 0.14, '#7d8794', x, 0.95 - i * 0.26, z + 1.7 + i * 0.13); b.b(0.14, 1.6, 0.14, '#33415c', x + 1, 3.5, z + 1.9); for (const s of [-1, 1]) tafel(sz, 1, 1, 24, schrift('U', '#1c5fb8', '#ffffff', 1), x + 1, 4.3, z + 1.9 + s * 0.09, s > 0 ? 0 : Math.PI, true); tafel(sz, 2.5, 0.36, 60, schrift('Sophie-Charlotte-Platz', '#1c5fb8', '#ffffff', 0.7), x, 2.55, z + 2.22, 0, true); tafel(sz, 4.2, 0.36, 40, schrift('U-Bahn Sophie-Charlotte-Platz', '#1c5fb8', '#ffffff', 0.7), x + 1.32, 2.55, z, Math.PI / 2, true); },
  laterne(b, x, z) { const f = '#2f4a3f'; b.b(0.34, 0.5, 0.34, f, x, 0.25, z).b(0.14, 3.2, 0.14, f, x, 1.9, z).b(0.8, 0.08, 0.08, f, x, 3.2, z).b(0.42, 0.55, 0.42, '#fff3c0', x, 3.75, z).b(0.52, 0.1, 0.52, f, x, 3.48, z).b(0.52, 0.14, 0.52, f, x, 4.08, z).b(0.2, 0.2, 0.2, f, x, 4.22, z); },
  bank(b, x, z) { for (let i = 0; i < 3; i++) b.b(2, 0.07, 0.17, '#a5683a', x, 0.47, z - 0.2 + i * 0.2); for (const s of [-1, 1]) b.b(0.1, 0.45, 0.5, '#2f4a3f', x + s * 0.8, 0.22, z); }
};
function charlottenburg(sz, blatt, fern) {
  schloss(sz, fern);
  let x = 22; const O = [[8.4, 12.6, [350, 40, 74], 'Emres Spielhalle', ['#2c9a63', '#fff']], [9.6, 14.6, [45, 62, 72], 'Späti', ['#e5484d', '#fff']], [8.6, 13.4, [205, 32, 72], 'Café Dilek', ['#7a5bd0', '#fff']], [9.4, 15, [24, 52, 70], 'Zoohandlung Welli', ['#ffd33d', '#17324a']], [8, 12.8, [95, 24, 70], 'Bäckerei', ['#8a5526', '#fff']]];
  O.forEach(([b, h, f, l, s], i) => { haus(sz, fern, x - b / 2, 21.95, Math.PI, b, h, f, l, s, 31 + i * 17); x -= b; });
  for (const s of [-1, 1]) { let z = 22; [[9, 13.6, [s > 0 ? 32 : 215, 38, 72], s > 0 ? 'Döner am Schloss' : 'Buchladen', ['#c4252b', '#fff']], [8.6, 14.8, [s > 0 ? 180 : 12, 28, 72], s > 0 ? 'Kino' : 'Eis & Kuchen', ['#22304a', '#ffd33d']], [9, 13, [s > 0 ? 50 : 140, 36, 74], s > 0 ? 'Apotheke' : 'Tastatur-Reparatur', [s > 0 ? '#2fa65a' : '#23262f', s > 0 ? '#fff' : '#4dff88']], [8.6, 14, [s > 0 ? 8 : 40, 34, 74], null, null], [9, 13, [210, 20, 78], null, null]].forEach(([b, h, f, l, q], i) => { haus(sz, fern, s * 21.95, z - b / 2, -s * Math.PI / 2, b, h, f, l, q, 7 + i * 13 + s); z -= b; }); }
  // Straßenschilder
  for (const [t, X, Z] of [['Spandauer Damm', 7.5, 6.8], ['Schloßstraße', -7.5, 6.8]]) for (const r of [0, Math.PI]) tafel(sz, 1.7, 0.34, 60, schrift(t, '#ffffff', '#15181f', 0.74), X, 2.75, Z + (r ? -0.09 : 0.09), r);
  // In der Ferne: Funkturm und Gedächtniskirche
  for (let i = 0; i < 9; i++) { const w = 6 - i * 0.62; for (const a of [-1, 1]) for (const c of [-1, 1]) fern.b(0.5, 5.2, 0.5, '#7d8794', 46 + a * w / 2, 2.5 + i * 5, 34 + c * w / 2); fern.b(w + 0.4, 0.35, w + 0.4, '#8d97a4', 46, 5 + i * 5, 34); } fern.b(5, 2.2, 5, '#59677a', 46, 21, 34).b(3.6, 2.2, 3.6, '#59677a', 46, 44, 34).b(0.4, 9, 0.4, '#e5484d', 46, 50, 34);
  fern.b(9, 24, 9, '#8f8577', -44, 12, 30); [[8, 5], [6.6, 4], [5, 4], [3.2, 3]].reduce((y, [w, h], i) => { fern.b(w, h, w, i % 2 ? '#7f7568' : '#8f8577', -44 + i * 0.35, y + h / 2, 30 - i * 0.3); return y + h; }, 24); fern.b(1.5, 5, 0.3, '#2c3a4d', -39.4, 17, 28).b(0.3, 5, 1.5, '#2c3a4d', -39.4, 17, 30).b(2.4, 2.4, 0.3, '#ffd33d', -43, 21, 25.4);
}

/* abend = dramatischer Himmel für den Endboss */
export function welt(sz, handy, K, abend = false) {
  const z = zufall(4711), nach = {}, blatt = new Bau(1 / 16), fern = new Bau(1 / 6), stadt = K.id === 'charlottenburg';
  for (const b of K.boxen) {
    if (b.m === 'x' || stadt && b.m === 'rand') continue;
    const w = b.x1 - b.x0, h = b.y1 - b.y0, d = b.z1 - b.z0, m = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2], g = new T.BoxGeometry(w, h, d).toNonIndexed();
    if (b.m === 'kiste') { const uv = g.attributes.uv, n = g.attributes.normal, q = [w, h, d].map(v => Math.max(1, Math.round(v / 1.2))); for (let i = 0; i < uv.count; i++) { const A = Math.abs(n.getX(i)) > 0.5, B = Math.abs(n.getY(i)) > 0.5; uv.setXY(i, uv.getX(i) * (A ? q[2] : q[0]), uv.getY(i) * (B ? q[2] : q[1])); } } else abwickeln(g, m, b.m === 'topf' ? 1.1 : 2);
    g.translate(...m); (nach[b.m] ||= []).push(g);
    if (b.m === 'hecke' || b.m === 'topf') for (let i = 0; i < w * d * (b.m === 'topf' ? 9 : 3); i++) { const s = 0.14 + z() * 0.16, X = b.x0 + 0.15 + z() * (w - 0.3), Z = b.z0 + 0.15 + z() * (d - 0.3); blatt.b(s, s, s, ton(108 + z() * 30, 48, 26 + z() * 18), X, b.y1 + s * 0.3, Z); if (i % 2) blatt.b(0.12, 0.12, 0.12, ['#ff8fb8', '#ffffff', '#ffd33d', '#e5484d'][Math.floor(z() * 4)], X, b.y1 + s * 0.8 + 0.06, Z); }
    if (b.m === 'ziegel') blatt.b(w + 0.12, 0.14, d + 0.12, '#e4d6c2', m[0], b.y1 - 0.02, m[2]);
    if (b.m === 'rand') { const l = Math.max(w, d); for (let i = 0; i < l / 1.5; i++) { const o = -l / 2 + 0.75 + i * 1.5; blatt.b(w > d ? 0.85 : 1.1, 0.5, w > d ? 1.1 : 0.85, '#dfc48f', m[0] + (w > d ? o : 0), b.y1 + 0.2, m[2] + (w > d ? 0 : o)); } }
  }
  for (const m in nach) { const n = new T.Mesh(T.mergeGeometries(nach[m]), new T.MeshLambertMaterial({ map: muster(MAL[m]) })); n.castShadow = n.receiveShadow = true; sz.add(n); }
  sz.add(boden(K));
  for (const [a, x, q, v] of K.dinge) DINGE[a](blatt, x, q, v, sz);
  const baum = (x, q, h, r, b) => { b.b(0.45, h, 0.45, '#7a4d2a', x, h / 2, q); for (const [w, y] of [[2, 0], [1.5, 0.8], [0.8, 1.35]]) b.b(r * w, r * 0.8, r * w, ton(105 + z() * 25, 45, 30 + z() * 9), x, h + y * r * 0.8, q); };
  if (stadt) charlottenburg(sz, blatt, fern);
  else {
    const frei = (x, q, r) => !K.boxen.some(b => !b.y0 && x > b.x0 - r && x < b.x1 + r && q > b.z0 - r && q < b.z1 + r) && BODEN.park(x, q, 0.5) === F.gras1;
    const wo = r => { let x, q; do { x = (z() - 0.5) * 35; q = (z() - 0.5) * 35; } while (!frei(x, q, r)); return [x, q]; };
    const an = handy ? 350 : 900, halme = new T.InstancedMesh(new T.BoxGeometry(0.06, 0.3, 0.06), new T.MeshLambertMaterial(), an), o = new T.Object3D(), f = new T.Color();
    for (let i = 0; i < an; i++) { const [x, q] = wo(0.1); o.position.set(x, 0.08, q); o.scale.setScalar(0.7 + z() * 0.8); o.updateMatrix(); halme.setMatrixAt(i, o.matrix); halme.setColorAt(i, f.setHSL(0.27 + z() * 0.05, 0.6, 0.2 + z() * 0.1)); } halme.receiveShadow = true; sz.add(halme);
    for (let i = 0; i < 70; i++) { const [x, q] = wo(0.2), h = 0.18 + z() * 0.12, c = ['#ffffff', '#ffd33d', '#ff8fb8', '#b48cff'][i % 4]; blatt.b(0.03, h, 0.03, '#3f8f3f', x, h / 2, q).b(0.16, 0.06, 0.06, c, x, h, q).b(0.06, 0.06, 0.16, c, x, h, q).b(0.06, 0.08, 0.06, '#ffb400', x, h + 0.01, q); }
    for (let i = 0; i < 36; i++) { const w = i / 36 * 6.283 + z() * 0.1, r = 25 + z() * 9; baum(Math.cos(w) * r, Math.sin(w) * r, 4 + z() * 3, 1.9 + z() * 0.7, fern); }
    for (let i = 0; i < 12; i++) { const w = i * 0.5236 + 0.2, h = 5 + z() * 6; for (let k = 0; k < 3; k++) fern.b(26 - k * 7, h / 2, 26 - k * 7, ton(106 + z() * 10, 38, 44 + k * 5), Math.cos(w) * 58, k * h / 2, Math.sin(w) * 58); }
  }
  fern.b(170, 0.1, 170, stadt ? '#9a9b9f' : '#64b04a', 0, -0.2, 0); const fm = fern.netz(); fm.castShadow = false; sz.add(fm); sz.add(blatt.netz());
  // Wolken, Himmel, Sonne: alles eckig
  const wo = new Bau(0.5); for (let i = 0; i < 16; i++) { const w = i * 0.393 + z() * 0.2, r = 60 + z() * 10, x = Math.cos(w) * r, q = Math.sin(w) * r, y = 30 + z() * 14; for (let k = 0; k < 4; k++) wo.b(5 + z() * 5, 1.8 + z() * 1.4, 5 + z() * 5, abend ? '#ffb796' : '#ffffff', x + (k - 1.5) * 4 * Math.sin(w), y + (k % 2) * 1.2, q - (k - 1.5) * 4 * Math.cos(w)); }
  const wm = wo.netz(new T.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, opacity: 0.92 })); wm.castShadow = wm.receiveShadow = false; sz.add(wm);
  const H = (abend ? ['#ffb27a', '#e0708a', '#4a3a86'] : ['#d9f1ff', '#86c8f7', '#3f93e6']).map(farbe), st = 24;
  const himmel = pixelbild(1, st * 4, x => { for (let i = 0; i < st * 4; i++) { const h = Math.max(0, 1 - i / (st * 2)), a = h < 0.4 ? 0 : 1, t = Math.round((a ? (h - 0.4) / 0.6 : h / 0.4) * 8) / 8; x.fillStyle = `rgb(${[0, 1, 2].map(k => Math.round(H[a][k] + (H[a + 1][k] - H[a][k]) * t))})`; x.fillRect(0, i, 1, 1); } });
  sz.add(new T.Mesh(new T.SphereGeometry(100, 24, 32), new T.MeshBasicMaterial({ map: himmel, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })));
  const so = new T.Mesh(new T.BoxGeometry(9, 9, 9), new T.MeshBasicMaterial({ color: abend ? '#ffe0a0' : '#fff7c9', fog: false, toneMapped: false })); so.position.set(45, abend ? 34 : 66, 29); so.lookAt(0, 0, 0); sz.add(so);
  // Herzen aus Pixeln
  const herzen = K.herzen.map(([x, y, q]) => { const g = new T.Group(), b = new Bau(); ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') b.b(0.08, 0.08, 0.16, i === 1 && j === 1 ? '#ffd0d8' : '#ff2f4d', (i - 3) * 0.08, 0.2 - j * 0.08, 0); })); const n = b.netz(new T.MeshLambertMaterial({ vertexColors: true, emissive: '#ff2040', emissiveIntensity: 0.35 })); g.add(n); g.position.set(x, y + 0.7, q); sz.add(g); return g; });
  return { herzen, beweg(t) { wm.rotation.y = t * 0.004; } };
}
export function licht(sz, handy, K, abend = false) {
  sz.fog = new T.Fog(abend ? '#f0a184' : '#cfeaff', 40, 120);
  sz.add(new T.HemisphereLight(abend ? '#ffd9c4' : '#e6f4ff', abend ? '#7a5f78' : '#8f9a80', abend ? 1.9 : 1.8));
  const s = new T.DirectionalLight(abend ? '#ffc58a' : '#fff0cf', abend ? 2.6 : 2.7), g = K.g + 6; s.position.set(20, abend ? 24 : 31, 13); s.castShadow = true; s.shadow.mapSize.setScalar(handy ? 1536 : 2048); Object.assign(s.shadow.camera, { left: -g, right: g, top: g, bottom: -g, near: 1, far: 90 }); s.shadow.bias = -0.0008; s.shadow.normalBias = 0.05; sz.add(s);
}
export function schein(f) { return pixelbild(16, 16, x => { for (let i = 0; i < 256; i++) { const a = i % 16 - 7.5, b = Math.floor(i / 16) - 7.5, r = Math.abs(a) + Math.abs(b); if (r > 8) continue; x.globalAlpha = r < 3 ? 1 : r < 6 ? 0.55 : 0.2; x.fillStyle = f; x.fillRect(i % 16, Math.floor(i / 16), 1, 1); } }); }
