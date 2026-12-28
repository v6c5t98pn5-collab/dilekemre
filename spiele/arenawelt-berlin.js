/* Berlin: Pariser Platz mit Brandenburger Tor, Mauerstücken, Ampelmännchen, Fernsehturm und Siegessäule */
import * as T from '../vendor/three.js';
import { zufall } from './modelle.js';
import { F, PM, baum, farbe, gras, haus, kies, schrift, tafel } from './arenawelt-hilfen.js';

const G = Object.fromEntries(Object.entries({ p1: '#cdc6b6', p2: '#c2baa8', p3: '#d8d2c4', f: '#9d9585', s1: '#7f7a72', s2: '#6c675f' }).map(([k, v]) => [k, farbe(v)]));
export function boden(x, z, q) {
  const X = Math.floor((x + 40) * PM), Z = Math.floor((z + 40) * PM), a = Math.abs(x);
  if (z > 8.4 && z < 15.4) { // Unter den Linden
    if (z < 8.65 || z > 15.15) return F.bord;
    if (Math.abs(z - 11.9) < 0.09 && ((x + 40) % 3) < 1.7 && a > 3.2) return F.weiss;
    if (a < 2 && z > 8.9 && z < 14.9 && ((x + 40) % 0.9) < 0.45) return F.weiss;
    if (a > 2.5 && a < 2.8 && (x > 0 ? z < 11.9 : z > 11.9)) return F.weiss;
    return q < 0.5 ? F.teer1 : F.teer2;
  }
  if (z > 6.6) return X % 16 === 0 || Z % 16 === 0 ? F.gehf : q < 0.4 ? F.geh2 : F.geh1;
  if (Math.abs(z + 14.7) < 0.3) return X % 5 === 0 || Z % 5 === 0 ? G.f : q < 0.5 ? G.s1 : G.s2; // hier stand die Mauer: doppelte Pflasterreihe
  if (z < -14.4) return a > 3.6 && z > -20.6 && !(a > 11.6 && a < 13.4) ? (a < 3.9 || z > -15.4 ? F.kante : gras(q)) : z < -20.6 && a > 3.6 ? gras(q) : kies(q);
  const w = Math.abs(a - 13.4) < 0.25 && z > -8 || Math.abs(z + 7.6) < 0.25 && a < 13.4; if (w) return q < 0.5 ? G.s1 : G.s2;
  const u = X % 16, v = (Z + (Math.floor(X / 16) % 2) * 8) % 16; if (!u || !v) return G.f;
  const s = Math.sin(Math.floor(X / 16) * 12.99 + Math.floor((Z + (Math.floor(X / 16) % 2) * 8) / 16) * 78.23) * 43758.5, k = s - Math.floor(s);
  return k < 0.3 ? G.p1 : k < 0.65 ? G.p2 : G.p3;
}

const SAND = '#dcc99c', HELL = '#efe0ba', TIEF = '#bfa877', KUPFER = '#5aa58c', KUPFER2 = '#478a75';
/* Pixelbilder für die Mauer; jedes Zeichen ist ein Klotz */
const BILDER = [
  ['..#...#..', '.###.###.', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
  ['...###...', '..#####..', '..#o#o#..', '..#####..', '.#######.', '#.#####.#', '..##.##..', '.##...##.'],
  ['....#....', '...###...', '#########', '.#######.', '..#####..', '..#####..', '.##...##.', '.#.....#.'],
  ['.........', '..##.##..', '.#######.', '#########', '#.#####.#', '..#####..', '..#.#.#..', '.........']
];
function mauerbild(v, seite) {
  const THEMA = [['#ff5a8a', '#ffd33d', 'BERLIN'], ['#22b8cf', '#ff922b', 'FREI'], ['#7a5bd0', '#7dff9b', 'LIEBE'], ['#2fa65a', '#ffe56b', 'TANZ'], ['#e5484d', '#8fe3ff', 'FRIEDE'], ['#3a7fd0', '#ffb4d2', 'DU & ICH'], ['#ff922b', '#ffffff', 'HALLO']][(v + seite * 3) % 7];
  return (x, W, H) => {
    const q = zufall(41 + v * 17 + seite * 5), p = (a, b, w, h, f) => { x.fillStyle = f; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
    p(0, 0, W, H, '#c9c8c2'); for (let i = 0; i < 5; i++) { const y = i * H / 5; for (let k = 0; k < W; k += 4) p(k, y + Math.sin(k * 0.06 + i + v) * 8, 4, H / 5 + 9, [THEMA[0], '#23262f', THEMA[1], '#ffffff', THEMA[0]][(i + v) % 5]); }
    for (let i = 0; i < 26; i++) { const s = 3 + Math.floor(q() * 4) * 3; p(q() * W, q() * H, s, s, [THEMA[0], THEMA[1], '#ffffff', '#23262f', '#ff3b7a', '#4dd2ff'][i % 6]); }
    const B = BILDER[(v + seite) % 4], k = Math.floor(H * 0.52 / 8), X = Math.round(W * (seite ? 0.66 : 0.06)), Y = Math.round(H * 0.38);
    for (const [d, f] of [[2, '#23262f'], [0, THEMA[1]]]) B.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') p(X + i * k + d - (d ? 4 : 0), Y + j * k + d - (d ? 4 : 0), k + (d ? 4 : 0), k + (d ? 4 : 0), f); if (c === 'o' && !d) p(X + i * k, Y + j * k, k, k, '#23262f'); }));
    x.font = `700 ${Math.round(H * 0.3)}px Fredoka, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const tx = W * (seite ? 0.36 : 0.66), ty = H * 0.24;
    for (const [a, b, f] of [[3, 3, '#23262f'], [-2, 0, '#23262f'], [2, 0, '#23262f'], [0, -2, '#23262f'], [0, 0, '#ffffff']]) { x.fillStyle = f; x.fillText(THEMA[2], tx + a, ty + b, W * 0.6); }
    for (let i = 0; i < 9; i++) p(q() * W, H * (0.4 + q() * 0.3), 2, 6 + q() * 22, [THEMA[1], '#ffffff', THEMA[0]][i % 3]); // Farbnasen
    for (const a of [1, 2]) p(W * a / 3 - 1, 0, 2, H, '#00000040'); p(0, H - 5, W, 5, '#00000030');
  };
}
function mauer(b, x, z, v, sz, quer) {
  const B = (w, h, d, f, a, y, c) => (quer ? b.b(d, h, w, f, x + c, y, z + a) : b.b(w, h, d, f, x + a, y, z + c));
  B(3.6, 2.8, 0.36, '#c9c8c2', 0, 1.4, 0); B(3.6, 0.35, 1.3, '#b3b1aa', 0, 0.17, 0); B(3.6, 0.36, 0.5, '#d8d6cf', 0, 2.88, 0); B(3.6, 0.12, 0.3, '#e6e4de', 0, 3.08, 0);
  for (const s of [0, 1]) tafel(sz, 3.56, 2.34, 34, mauerbild(v, s), quer ? x + (s ? -0.2 : 0.2) : x, 1.52, quer ? z : z + (s ? -0.2 : 0.2), (quer ? Math.PI / 2 : 0) + s * Math.PI);
}
const ampelBild = (geht, an) => (x, W, H) => { x.fillStyle = '#15181f'; x.fillRect(0, 0, W, H); x.fillStyle = an ? (geht ? '#3dff7a' : '#ff4438') : geht ? '#1c4a2c' : '#4a1c1c'; const M = geht ? ['...###....', '.#######..', '...###....', '...###....', '.#####.#..', '#.####..#.', '..#####...', '..##.##...', '.##...##..', '##.....##.'] : ['...####...', '.########.', '...####...', '...####...', '##########', '##########', '...####...', '...####...', '...#..#...', '..##..##..']; const k = Math.floor(W / 11); M.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') x.fillRect(i * k + Math.floor((W - 10 * k) / 2), j * k + Math.floor((H - 10 * k) / 2), k, k); })); };
export const DINGE = {
  tor(b, x, z, v, sz) {
    for (const a of [-9.7, -5.9, -2.1, 2.1, 5.9, 9.7]) { const X = x + a;
      b.b(0.7, 7, 3.4, SAND, X, 3.6, z); for (const y of [2, 3.4, 4.8]) b.b(0.72, 0.05, 3.42, TIEF, X, y, z);
      for (const s of [-1, 1]) { const Z = z + s * 2; b.b(1.05, 0.35, 1.05, HELL, X, 0.17, Z).b(0.95, 0.2, 0.95, SAND, X, 0.44, Z).b(0.78, 6.2, 0.78, SAND, X, 3.6, Z).b(0.9, 6.2, 0.46, HELL, X, 3.6, Z).b(0.46, 6.2, 0.9, HELL, X, 3.6, Z).b(0.62, 6.2, 0.84, '#e5d4a9', X, 3.6, Z).b(0.95, 0.25, 0.95, HELL, X, 6.85, Z).b(1.1, 0.3, 1.1, SAND, X, 7.15, Z).b(0.98, 0.35, 1, TIEF, X, 7.45, Z); } }
    b.b(21, 0.9, 5.3, SAND, x, 8.05, z).b(21.4, 0.25, 5.7, HELL, x, 8.6, z).b(20.8, 0.9, 5, '#d2bd8c', x, 9.1, z).b(21.6, 0.3, 5.9, HELL, x, 9.68, z).b(21, 0.12, 5.4, TIEF, x, 7.62, z);
    for (const s of [-1, 1]) for (let i = 0; i < 28; i++) b.b(0.3, 0.8, 0.14, i % 2 ? HELL : TIEF, x - 10.1 + i * 0.75, 9.1, z + s * 2.55); // Fries
    b.b(12, 1.3, 4.4, SAND, x, 10.4, z).b(12.5, 0.25, 4.8, HELL, x, 11.1, z).b(7, 0.4, 3.6, SAND, x, 11.4, z).b(5.4, 0.35, 3.2, HELL, x, 11.75, z); b.b(5.4, 0.9, 0.08, TIEF, x, 10.42, z + 2.22);
    // Quadriga: vier Pferde, Wagen und Viktoria, Blick nach Süden zum Platz
    for (const a of [-1.5, -0.5, 0.5, 1.5]) { const X = x + a, f = a % 1 ? KUPFER : KUPFER2; b.b(0.42, 0.55, 1.2, KUPFER, X, 12.95, z + 0.6).b(0.3, 0.75, 0.34, KUPFER, X, 13.45, z + 1.2, 0.5).b(0.24, 0.28, 0.55, '#74c0a6', X, 13.8, z + 1.5, 0.3).b(0.1, 0.6, 0.16, f, X, 13.5, z + 1.02, 0.5); for (const [c, s, w] of [[1.05, -0.13, -0.6], [1.05, 0.13, 0.1], [0.1, -0.13, 0], [0.1, 0.13, 0.25]]) b.b(0.12, 0.8, 0.14, KUPFER2, X + s, 12.35, z + c, w); b.b(0.12, 0.6, 0.12, KUPFER2, X, 12.85, z - 0.05, -0.5); }
    b.b(1.3, 0.7, 0.9, KUPFER2, x, 12.7, z - 0.8).b(1.4, 0.14, 1, '#74c0a6', x, 13.05, z - 0.8); for (const s of [-1, 1]) b.b(0.12, 0.9, 0.9, KUPFER2, x + s * 0.75, 12.4, z - 0.8);
    b.b(0.5, 1.1, 0.4, KUPFER, x, 13.7, z - 0.8).b(0.32, 0.36, 0.32, '#74c0a6', x, 14.45, z - 0.8); for (const s of [-1, 1]) b.b(0.7, 1, 0.1, '#74c0a6', x + s * 0.55, 14, z - 1.05, 0, 0, s * -0.5); b.b(0.1, 2.6, 0.1, KUPFER2, x + 0.5, 14.3, z - 0.5).b(0.6, 0.6, 0.1, KUPFER2, x + 0.5, 15.5, z - 0.5).b(0.3, 0.3, 0.12, '#dff5ec', x + 0.5, 15.5, z - 0.5).b(0.7, 0.3, 0.12, KUPFER, x + 0.5, 16, z - 0.5);
    // Torhäuser
    for (const s of [-1, 1]) { const X = x + s * 12.6; b.b(4.8, 4.6, 5, SAND, X, 2.3, z).b(5, 0.4, 5.2, HELL, X, 0.2, z).b(5.1, 0.35, 5.3, HELL, X, 4.65, z); for (let i = 0; i < 4; i++) b.b(5 - i * 1.2, 0.26, 5.2, i % 2 ? SAND : TIEF, X, 4.95 + i * 0.26, z); for (const c of [-1, 1]) { for (const a of [-1.8, -0.6, 0.6, 1.8]) b.b(0.5, 3.8, 0.24, HELL, X + a, 2.4, z + c * 2.56); b.b(0.75, 2.4, 0.08, '#5b3a22', X, 1.6, z + c * 2.52); for (const a of [-1.2, 1.2]) b.b(0.7, 1.4, 0.06, '#2c3a4d', X + a, 2.6, z + c * 2.52); } for (const c of [-1.4, 0, 1.4]) b.b(0.06, 1.6, 0.8, '#2c3a4d', X + s * 2.41, 2.5, z + c); }
  },
  mauer(b, x, z, v, sz) { mauer(b, x, z, v, sz, false); },
  mauerquer(b, x, z, v, sz) { mauer(b, x, z, v, sz, true); },
  ampel(b, x, z, v) { // die Bilder dazu wechseln, siehe unten
    const s = v ? -1 : 1; b.b(0.3, 0.2, 0.3, '#3a3d45', x, 0.1, z).b(0.14, 3.3, 0.14, '#7d8794', x, 1.65, z).b(0.56, 1.14, 0.36, '#23262f', x, 2.75, z + s * 0.16).b(0.66, 0.08, 0.5, '#15181f', x, 3.36, z + s * 0.2).b(0.22, 0.34, 0.2, '#ffd33d', x, 1.15, z + s * 0.12).b(0.1, 0.1, 0.06, '#e5484d', x, 1.15, z + s * 0.24);
  },
  baer(b, x, z, v) { // bunter Bär mit erhobenen Tatzen
    const [f, g, h] = v ? ['#3a7fd0', '#ffd33d', '#ff5a8a'] : ['#e5484d', '#ffffff', '#ffd33d'];
    b.b(1.5, 0.5, 1.5, '#6c675f', x, 0.25, z).b(1.6, 0.1, 1.6, '#8d877c', x, 0.5, z); for (const s of [-1, 1]) b.b(0.4, 0.6, 0.5, s > 0 ? f : h, x + s * 0.28, 0.82, z).b(0.42, 0.16, 0.66, g, x + s * 0.28, 0.6, z + 0.08).b(0.28, 0.75, 0.3, s > 0 ? g : f, x + s * 0.62, 2.25, z, 0, 0, s * -0.35).b(0.32, 0.26, 0.34, h, x + s * 0.76, 2.68, z).b(0.2, 0.2, 0.14, h, x + s * 0.27, 2.86, z);
    b.b(1.02, 0.45, 0.76, f, x, 1.25, z).b(1.05, 0.4, 0.8, g, x, 1.6, z).b(0.94, 0.4, 0.72, h, x, 1.95, z).b(0.5, 0.6, 0.06, '#ffffff', x, 1.55, z + 0.4).b(0.26, 0.26, 0.05, '#e5484d', x, 1.6, z + 0.44).b(0.76, 0.62, 0.62, f, x, 2.45, z).b(0.36, 0.26, 0.22, g, x, 2.33, z + 0.38).b(0.14, 0.1, 0.06, '#15181f', x, 2.42, z + 0.5); for (const s of [-1, 1]) b.b(0.1, 0.12, 0.04, '#15181f', x + s * 0.19, 2.56, z + 0.32);
    for (const [a, y, c] of [[0.5, 1.3, 0.1], [-0.53, 1.6, -0.1], [0.4, 1.95, 0.37], [-0.3, 1.2, 0.39], [0.2, 1.3, -0.4], [-0.2, 1.9, -0.38]]) b.b(0.18, 0.18, 0.18, '#ffffff', x + a, y, z + c);
  },
  linde(b, x, z) { baum(b, x, z, 3.4, 1.5); b.b(1.5, 0.06, 1.5, '#5b4a36', x, 0.03, z).b(1.6, 0.1, 0.08, '#4b4f58', x, 0.05, z + 0.78).b(1.6, 0.1, 0.08, '#4b4f58', x, 0.05, z - 0.78); }
};
export function kulisse(sz, blatt, fern, szene, K) {
  const q = zufall(815);
  // Norden: Tiergarten und Straße des 17. Juni bis zur Siegessäule
  for (const s of [-1, 1]) { fern.b(18.4, 1.5, 1, '#3c7f35', s * 12.8, 0.75, -22.6); for (let i = 0; i < 18; i++) fern.b(0.9, 0.3, 1.1, i % 2 ? '#468f3c' : '#357030', s * (4.1 + i * 1.03), 1.6, -22.6); fern.b(0.9, 2.2, 0.9, SAND, s * 3.2, 1.1, -22.6).b(1.1, 0.3, 1.1, HELL, s * 3.2, 2.3, -22.6).b(0.5, 0.5, 0.5, '#ffcf33', s * 3.2, 2.7, -22.6); }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) baum(fern, s * (6 + q() * 1.4), -26 - i * 5, 3.8 + q(), 2 + q() * 0.6); for (let i = 0; i < 26; i++) baum(fern, (i % 2 ? 1 : -1) * (12 + q() * 22), -25 - q() * 22, 4 + q() * 2.4, 2.4 + q()); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) baum(fern, s * (24.5 + q() * 2), -20 + i * 3.6, 4.4 + q(), 2 + q() * 0.5);
  fern.b(7, 0.06, 40, '#4b4f58', 0, -0.1, -43); for (let i = 0; i < 9; i++) fern.b(0.3, 0.08, 2, '#f2f2ee', 0, -0.08, -26 - i * 4);
  const S = -58; fern.b(9, 2.6, 9, '#a5563c', 0, 1.3, S).b(7, 3.4, 7, SAND, 0, 4.3, S).b(7.6, 0.6, 7.6, HELL, 0, 6.2, S); for (let i = 0; i < 4; i++) fern.b(3 - i * 0.25, 5.4, 3 - i * 0.25, SAND, 0, 9.2 + i * 5.6, S).b(3.4 - i * 0.25, 0.3, 3.4 - i * 0.25, '#ffcf33', 0, 12 + i * 5.6, S);
  fern.b(3.6, 0.7, 3.6, HELL, 0, 29.4, S).b(1.7, 2.8, 1.3, '#ffcf33', 0, 31.2, S).b(0.9, 1, 0.9, '#ffe48a', 0, 33.1, S); for (const s of [-1, 1]) fern.b(0.5, 3, 2.2, '#ffd95a', s * 1.3, 32.6, S - 0.8, 0.3, s * 0.4); fern.b(0.3, 3.4, 0.3, '#ffe48a', 1.3, 33, S + 0.8).b(1, 0.4, 0.4, '#ffe48a', -1, 33.6, S + 0.8);
  // Reichstag mit Glaskuppel und Fahne
  const X = -36, Z = -40; fern.b(26, 11, 12, '#b5aa94', X, 5.5, Z).b(27, 0.8, 13, '#d6cebd', X, 11.2, Z).b(9, 13, 13.6, '#c2b8a3', X, 6.5, Z); for (let i = 0; i < 5; i++) fern.b(8.6 - i * 1.8, 0.7, 1, i % 2 ? '#d6cebd' : '#b5aa94', X, 13.3 + i * 0.7, Z + 6.5); for (const s of [-1, 1]) fern.b(4, 15, 13, '#b5aa94', X + s * 11.6, 7.5, Z).b(4.4, 0.6, 13.4, '#d6cebd', X + s * 11.6, 15.2, Z); for (let i = 0; i < 6; i++) fern.b(0.7, 9, 0.7, '#e2dac8', X - 3.6 + i * 1.44, 5.5, Z + 7.1); for (let i = 0; i < 12; i++) if (i < 4 || i > 7) fern.b(1, 5, 0.3, '#2c3a4d', X - 11 + i * 2, 6.5, Z + 6.1);
  [[8.4, 1.6], [8, 1.6], [7, 1.5], [5.4, 1.3], [3.4, 1]].reduce((y, [w, h], i) => { fern.b(w, h, w, i % 2 ? '#a9d8ea' : '#c4e8f5', X, y + h / 2, Z).b(w + 0.3, 0.16, w + 0.3, '#eef4f7', X, y, Z); return y + h; }, 11.6); fern.b(0.2, 6, 0.2, '#e6edf3', X + 11.6, 18, Z); ['#23262f', '#e5484d', '#ffcf33'].forEach((f, i) => fern.b(3, 0.65, 0.12, f, X + 13.2, 20.6 - i * 0.65, Z));
  // Fernsehturm am Alex
  const a = 33, c = 48; [[7, 5, '#c9ccd0'], [3.6, 12, '#d6d9dc'], [3, 14, '#cfd2d6'], [2.5, 12, '#d6d9dc']].reduce((y, [w, h, f]) => { fern.b(w, h, w, f, a, y + h / 2, c); return y + h; }, 0);
  [[3.4, 1], [6, 1.2], [7.6, 1.6], [8.4, 2], [7.6, 1.6], [6, 1.2], [3.4, 1]].reduce((y, [w, h], i) => { fern.b(w, h, w, i % 2 ? '#aebccb' : '#c9d6e2', a, y + h / 2, c); if (i === 3) fern.b(w + 0.2, 0.5, w + 0.2, '#3a4a5e', a, y + h / 2, c); return y + h; }, 43); for (const [u, w] of [[4.25, 0], [-4.25, 0], [0, 4.25], [0, -4.25]]) fern.b(u ? 0.1 : 1.6, 1.4, u ? 1.6 : 0.1, '#ffffff', a + u, 48, c + w);
  for (let i = 0; i < 9; i++) fern.b(1.5 - i * 0.14, 2.4, 1.5 - i * 0.14, i % 2 ? '#ffffff' : '#e5484d', a, 53.8 + i * 2.4, c);
  // Häuser
  let x = 22; [[9.4, 14.4, [38, 44, 74], 'Kiosk am Tor', ['#e5484d', '#fff']], [8.6, 13, [200, 30, 74], 'Dileks Federmoden', ['#ffd33d', '#17324a']], [9, 15, [14, 42, 72], 'Emres Spielothek', ['#2c9a63', '#fff']], [8.6, 13.6, [50, 50, 78], 'Berliner Pfannkuchen', ['#d0488a', '#fff']], [8.4, 14.6, [160, 22, 72], 'Technoladen', ['#23262f', '#4dff88']]].forEach(([b, h, f, l, s], i) => { haus(sz, fern, x - b / 2, 21.95, Math.PI, b, h, f, l, s, 231 + i * 17); x -= b; });
  for (const s of [-1, 1]) { let z = 22; [[9, 13.6, [s > 0 ? 24 : 210, 40, 72], s > 0 ? 'Döner Mustafa' : 'Plattenladen', [s > 0 ? '#c4252b' : '#23262f', s > 0 ? '#fff' : '#ffd33d']], [8.8, 15, [s > 0 ? 44 : 344, 34, 78], s > 0 ? 'Hotel Dilek' : 'Galerie Gül', [s > 0 ? '#17324a' : '#7a5bd0', '#ffe9b8']], [9, 14.2, [s > 0 ? 40 : 34, 30, 80], s > 0 ? 'Ayla Akademie' : 'Leons Eisbar', [s > 0 ? '#2f7fc4' : '#3fb0c9', '#fff']]].forEach(([b, h, f, l, q], i) => { haus(sz, fern, s * 21.95, z - b / 2, -s * Math.PI / 2, b, h, f, l, q, 157 + i * 13 + s); z -= b; });
    // moderne Glasfassade als Abschluss, danach der Park
    tafel(sz, 9.4, 13, 10, (g, W, H) => { const p = (a, d, w, k, i) => { g.fillStyle = i; g.fillRect(Math.round(a), Math.round(d), Math.round(w), Math.round(k)); }; p(0, 0, W, H, '#d8d2c4'); for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { const X = 4 + i * 15, Y = 6 + j * 25, an = q() < (sz.abend ? 0.6 : 0.16); p(X, Y, 12, 20, '#2c3a4d'); p(X + 1, Y + 1, 10, 18, an ? '#ffd98a' : ['#7fb4d2', '#6fa3c2', '#8fc3de'][Math.floor(q() * 3)]); if (!an) { p(X + 2, Y + 2, 2, 8, '#c4e4f2'); p(X + 5, Y + 2, 1, 5, '#c4e4f2'); } } }, s * 21.95, 6.5, z - 4.7, -s * Math.PI / 2);
    fern.b(5, 13, 9.4, '#cbc4b4', s * 24.5, 6.45, z - 4.7).b(5.6, 0.5, 9.8, '#efe8da', s * 24.4, 13.1, z - 4.7); z -= 9.4; fern.b(0.7, 1.3, 22 + z, '#3c7f35', s * 22.5, 0.65, (z - 22) / 2).b(0.12, 1.9, 22 + z, '#4b5563', s * 22.05, 0.95, (z - 22) / 2); }
  for (const [t, u, w] of [['Pariser Platz', -5.4, 7.6], ['Unter den Linden', 5.6, 7.6]]) for (const r of [0, Math.PI]) tafel(sz, 1.7, 0.34, 60, schrift(t, '#ffffff', '#15181f', 0.74), u, 2.75, w + (r ? -0.09 : 0.09), r);
  // Ampelmännchen: rot und grün im Wechsel, das Licht liegt als zweite Tafel darüber
  const rot = [], gruen = [];
  for (const [art, u, w, v] of K.dinge) if (art === 'ampel') { const s = v ? -1 : 1, ry = v ? Math.PI : 0, z = w + s * 0.35; tafel(sz, 0.46, 0.46, 72, ampelBild(false, false), u, 3.02, z, ry, true); tafel(sz, 0.46, 0.46, 72, ampelBild(true, false), u, 2.5, z, ry, true); rot.push([u, 3.02, z + s * 0.01, ry]); gruen.push([u, 2.5, z + s * 0.01, ry]); }
  const licht = [rot, gruen].map((L, i) => { const g = L.map(([u, y, w, ry]) => new T.PlaneGeometry(0.46, 0.46).rotateY(ry).translate(u, y, w)), c = document.createElement('canvas'); c.width = c.height = 33; ampelBild(!!i, true)(c.getContext('2d'), 33, 33); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; const m = new T.Mesh(T.mergeGeometries(g), new T.MeshBasicMaterial({ map: t, toneMapped: false })); szene.add(m); return m; });
  const lampe = new T.Mesh(new T.BoxGeometry(1.6, 1.6, 1.6), new T.MeshBasicMaterial({ color: '#ff3030', fog: false, toneMapped: false })); lampe.position.set(a, 76, c); szene.add(lampe);
  return t => { const g = t % 14 < 7; licht[0].visible = !g; licht[1].visible = g; lampe.visible = t % 2 < 1.1; };
}
