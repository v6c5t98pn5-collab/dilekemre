/* München: Marienplatz mit Neuem Rathaus, Frauenkirche, Mariensäule und Biergarten */
import * as T from '../vendor/three.js';
import { Bau, zufall } from './modelle.js';
import { F, PM, farbe, gras, haus, kies, schrift, tafel, ton } from './arenawelt-hilfen.js';

const G = Object.fromEntries(Object.entries({ p1: '#c9c4b8', p2: '#bdb7aa', p3: '#d3cfc4', f: '#958f82', r1: '#a89f90', r2: '#9b9283' }).map(([k, v]) => [k, farbe(v)]));
export function boden(x, z, q) {
  const X = Math.floor((x + 40) * PM), Z = Math.floor((z + 40) * PM), a = Math.abs(x);
  if (z > 5.8) { // Biergarten: Kies, am Rand Rasen
    if (z < 6.1) return F.kante;
    if (a > 20.4 || z > 20.6) return a < 20.6 && z < 20.8 ? F.kante : gras(q);
    return Math.hypot(x, z - 10.5) < 2.2 && Math.hypot(x, z - 10.5) > 1.95 ? F.kante : kies(q);
  }
  const r = Math.hypot(x, z + 5);
  if (r > 4.2 && r < 4.7 || Math.abs(z + 11) < 0.18 && a > 5) return G.r1;
  if (r < 4.2) { const w = Math.floor((Math.atan2(z + 5, x) + 3.1416) / 0.3927); return (w + Math.floor(r * 1.4)) % 2 ? G.r1 : G.p3; }
  const b = 24, u = X % b, v = (Z + (Math.floor(X / b) % 2) * 8) % 16; if (!u || !v) return G.f; // große Granitplatten
  const s = Math.sin(Math.floor(X / b) * 12.99 + Math.floor((Z + (Math.floor(X / b) % 2) * 8) / 16) * 78.23) * 43758.5, w = s - Math.floor(s);
  return w < 0.3 ? G.p1 : w < 0.65 ? G.p2 : G.p3;
}

const WB = ['#3f8fe0', '#f7faff'], HOLZ = '#a5683a', STEIN = '#cfc6b2', GRAU = '#a99f8c', DKL = '#6f6759';
/* Weiß-blaue Rauten */
const rauten = (x, w, h, g = 6) => { x.fillStyle = WB[1]; x.fillRect(0, 0, w, h); x.fillStyle = WB[0]; for (let j = -1; j <= h / g; j++) for (let i = -1; i <= w / g; i++) if ((i + j) % 2 === 0) { x.beginPath(); x.moveTo(i * g + g / 2, j * g - g / 2); x.lineTo(i * g + g * 1.5, j * g + g / 2); x.lineTo(i * g + g / 2, j * g + g * 1.5); x.lineTo(i * g - g / 2, j * g + g / 2); x.fill(); } };
const STAND = [['Brezn', '#8a5526', '#ffe9b8'], ['Obst & Gemüse', '#2fa65a', '#ffffff'], ['Lebkuchen', '#c4252b', '#ffffff'], ['Blumen', '#7a5bd0', '#ffffff']];
export const DINGE = {
  mariensaeule(b, x, z) {
    b.b(2, 2.2, 2, '#c98f86', x, 2, z).b(2.3, 0.22, 2.3, '#efe6d6', x, 1.02, z).b(2.3, 0.25, 2.3, '#efe6d6', x, 3.05, z);
    for (const [a, c] of [[1.35, 1.35], [-1.35, 1.35], [1.35, -1.35], [-1.35, -1.35]]) b.b(0.5, 0.5, 0.5, '#efe6d6', x + a, 1.15, z + c).b(0.34, 0.45, 0.34, '#6f7f5a', x + a, 1.6, z + c).b(0.26, 0.26, 0.26, '#8a9a70', x + a, 1.95, z + c).b(0.5, 0.2, 0.1, '#8a9a70', x + a, 1.75, z + c - 0.1);
    for (const s of [0, 1, 2, 3]) { const w = s * Math.PI / 2, X = Math.round(Math.sin(w)), Z = Math.round(Math.cos(w)); b.b(X ? 0.06 : 1.2, 1.1, Z ? 0.06 : 1.2, '#efe6d6', x + X * 1.02, 2.1, z + Z * 1.02).b(X ? 0.08 : 0.7, 0.5, Z ? 0.08 : 0.7, '#c79b2e', x + X * 1.03, 2.15, z + Z * 1.03); }
    b.b(1.1, 0.4, 1.1, '#efe6d6', x, 3.35, z).b(0.85, 5.6, 0.85, '#b9705f', x, 6.3, z).b(0.5, 5.6, 0.9, '#c98374', x, 6.3, z).b(0.9, 5.6, 0.5, '#c98374', x, 6.3, z);
    b.b(1.1, 0.3, 1.1, '#e8c04a', x, 9.2, z).b(1.35, 0.3, 1.35, '#ffcf33', x, 9.5, z).b(1.1, 0.2, 1.1, '#e8b52a', x, 9.75, z); // goldene Maria mit Krone und Zepter
    b.b(0.8, 0.12, 0.4, '#fff3c0', x, 9.92, z).b(0.75, 0.9, 0.6, '#ffcf33', x, 10.4, z).b(0.58, 0.7, 0.45, '#ffd95a', x, 11.1, z).b(0.36, 0.36, 0.36, '#ffe48a', x, 11.65, z).b(0.42, 0.16, 0.42, '#ffcf33', x, 11.9, z).b(0.12, 0.2, 0.12, '#fff3c0', x, 12.08, z).b(0.3, 0.4, 0.3, '#ffe48a', x + 0.36, 11.2, z + 0.15).b(0.08, 1.1, 0.08, '#ffcf33', x - 0.45, 11.2, z + 0.2);
  },
  fischbrunnen(b, x, z) {
    for (const s of [-1, 1]) b.b(4.4, 0.95, 0.4, '#b5ab98', x, 0.47, z + s * 2).b(0.4, 0.95, 4.4, '#b5ab98', x + s * 2, 0.47, z).b(4.6, 0.14, 0.55, '#d6cebd', x, 0.95, z + s * 2).b(0.55, 0.14, 4.6, '#d6cebd', x + s * 2, 0.95, z);
    b.b(3.6, 0.1, 3.6, '#4fb4e0', x, 0.76, z).b(1.2, 1.1, 1.2, '#b5ab98', x, 1.1, z).b(1.7, 0.2, 1.7, '#d6cebd', x, 1.7, z).b(1.3, 0.1, 1.3, '#7fd0f0', x, 1.82, z).b(0.5, 0.8, 0.5, '#b5ab98', x, 2.1, z);
    b.b(0.34, 0.36, 0.9, '#5f8f80', x, 2.8, z, 0.5).b(0.1, 0.4, 0.3, '#7fb3a2', x, 2.62, z - 0.55, 0.9).b(0.4, 0.16, 0.3, '#7fb3a2', x, 3, z + 0.1); // der Fisch
    for (let i = 0; i < 4; i++) { const w = i * Math.PI / 2 + 0.785, a = Math.sin(w), c = Math.cos(w); b.b(0.3, 0.55, 0.3, '#4d6e5d', x + a * 1.15, 1.05, z + c * 1.15).b(0.24, 0.24, 0.24, '#6f9483', x + a * 1.15, 1.45, z + c * 1.15); for (let k = 0; k < 4; k++) b.b(0.09, 0.22, 0.09, '#c9efff', x + a * (0.75 + k * 0.17), 1.75 - k * k * 0.075, z + c * (0.75 + k * 0.17)); }
  },
  maibaum(b, x, z, v, sz) {
    b.b(1.8, 0.5, 1.8, '#a89f90', x, 0.25, z).b(1.1, 0.4, 1.1, HOLZ, x, 0.7, z);
    for (let i = 0; i < 26; i++) b.b(0.42 - i * 0.006, 0.5, 0.42 - i * 0.006, WB[i % 2], x, 0.9 + i * 0.5, z, 0, i * 0.26);
    for (const [y, r] of [[12.2, 1.1], [9.6, 1.4]]) for (let i = 0; i < 12; i++) { const w = i * 0.5236; b.b(0.42, 0.34, 0.42, i % 3 ? '#3f8f3f' : '#5fae4a', x + Math.sin(w) * r, y, z + Math.cos(w) * r); if (i % 3 === 0) b.b(0.06, 0.8, 0.06, '#e5484d', x + Math.sin(w) * r, y + 0.45, z + Math.cos(w) * r, Math.cos(w) * -0.5, 0, Math.sin(w) * 0.5); }
    b.b(0.9, 0.5, 0.9, '#3f8f3f', x, 13.9, z).b(0.6, 0.5, 0.6, '#5fae4a', x, 14.4, z).b(0.3, 0.5, 0.3, '#3f8f3f', x, 14.9, z);
    const Z = [['Brezn', '#ffffff', '#8a5526'], ['Radi', '#e5484d', '#ffffff'], ['Prosit', '#ffd33d', '#17324a'], ['Musi', '#2fa65a', '#ffffff'], ['Gaudi', '#3f8fe0', '#ffffff'], ['Servus', '#7a5bd0', '#ffffff']]; // Zunftschilder
    Z.forEach(([t, bg, fg], i) => { const y = 4.4 + Math.floor(i / 2) * 1.5, s = i % 2 ? 1 : -1; b.b(2, 0.08, 0.08, '#23303f', x + s * 1.1, y + 0.45, z).b(1.4, 0.72, 0.08, '#fff3d6', x + s * 1.25, y, z); for (const r of [0, Math.PI]) tafel(sz, 1.28, 0.6, 50, schrift(t, bg, fg, 0.6), x + s * 1.25, y, z + (r ? -0.05 : 0.05), r); });
  },
  biertisch(b, x, z) {
    b.b(2.6, 0.08, 0.86, '#d3975a', x, 0.81, z).b(2.6, 0.03, 0.4, '#c6884a', x, 0.86, z); for (const s of [-1, 1]) { b.b(0.08, 0.78, 0.7, '#4d6e5d', x + s * 1, 0.4, z).b(2.6, 0.07, 0.36, '#d3975a', x, 0.45, z + s * 0.85); for (const a of [-1, 1]) b.b(0.07, 0.43, 0.3, '#4d6e5d', x + a, 0.22, z + s * 0.85); }
    b.b(0.5, 0.02, 0.88, WB[0], x, 0.87, z).b(0.25, 0.022, 0.88, WB[1], x, 0.872, z);
    for (const [a, c] of [[-0.9, 0.2], [0.75, -0.2], [0.95, 0.18]]) b.b(0.13, 0.2, 0.13, '#f5a623', x + a, 0.97, z + c).b(0.14, 0.07, 0.14, '#fffdf2', x + a, 1.1, z + c).b(0.04, 0.12, 0.05, '#ffd98a', x + a + 0.09, 0.98, z + c); // Maßkrüge
    b.b(0.36, 0.05, 0.1, '#a8611f', x - 0.45, 0.9, z - 0.15).b(0.1, 0.05, 0.26, '#a8611f', x - 0.6, 0.9, z - 0.08).b(0.1, 0.05, 0.26, '#a8611f', x - 0.3, 0.9, z - 0.08).b(0.24, 0.05, 0.08, '#a8611f', x - 0.45, 0.9, z + 0.05).b(0.05, 0.06, 0.05, '#fff', x - 0.6, 0.93, z).b(0.05, 0.06, 0.05, '#fff', x - 0.33, 0.93, z - 0.14);
  },
  kastanie(b, x, z) { const q = zufall(Math.round(Math.abs(x * 31 + z * 7)) + 5); b.b(0.7, 3.4, 0.7, '#7a4d2a', x, 1.7, z).b(0.3, 1.3, 0.3, '#6e431d', x + 0.6, 3.2, z, 0, 0, -0.7).b(0.3, 1.3, 0.3, '#6e431d', x - 0.6, 3.2, z, 0, 0, 0.7);
    for (const [w, y, h] of [[3, 4, 0.9], [4.2, 4.9, 1.1], [3.4, 5.9, 1.1], [2, 6.8, 0.8]]) b.b(w, h, w, ton(98 + q() * 22, 46, 27 + q() * 9), x, y, z);
    for (let i = 0; i < 38; i++) { const w = q() * 6.3, y = 3.8 + q() * 2.7, r = 2.3 - Math.abs(y - 4.9) * 0.55 + q() * 0.4, g = 0.7 + q() * 0.6; b.b(g, g * 0.8, g, ton(96 + q() * 26, 48, 28 + q() * 12), x + Math.sin(w) * r, y, z + Math.cos(w) * r); if (i % 2) b.b(0.2, 0.42, 0.2, i % 4 === 1 ? '#fff3f6' : '#ff9ab8', x + Math.sin(w) * (r + 0.3), y + 0.5, z + Math.cos(w) * (r + 0.3)); } },
  stand(b, x, z, v, sz) {
    const [t, f, fg] = STAND[v], q = zufall(77 + v * 9), s = z < -8 ? 1 : 1; // offen nach Süden
    b.b(3.4, 1, 2.1, HOLZ, x, 0.5, z).b(3.4, 0.08, 2.2, '#d3975a', x, 1.03, z).b(3.4, 1.6, 0.12, '#8a5526', x, 1.8, z - 1); for (let i = 0; i < 7; i++) b.b(0.05, 0.96, 0.04, '#6e431d', x - 1.5 + i * 0.5, 0.5, z + 1.07);
    for (const a of [-1.62, 1.62]) b.b(0.1, 1.6, 0.1, '#fff', x + a, 1.8, z + 1); for (let i = 0; i < 9; i++) b.b(0.4, 0.1, 2.7, i % 2 ? '#ffffff' : f, x - 1.6 + i * 0.4, 2.68, z + 0.15, 0.12); for (let i = 0; i < 9; i++) b.b(0.4, 0.24, 0.05, i % 2 ? '#ffffff' : f, x - 1.6 + i * 0.4, 2.42, z + 1.48);
    for (let k = 0; k < 4; k++) { const X = x - 1.2 + k * 0.8; b.b(0.72, 0.16, 0.9, '#b9793c', X, 1.13, z + 0.4, 0.15);
      for (let i = 0; i < 9; i++) { const a = X - 0.22 + (i % 3) * 0.22, c = z + 0.14 + Math.floor(i / 3) * 0.25, y = 1.3 - Math.floor(i / 3) * 0.035; if (v === 0) b.b(0.18, 0.08, 0.14, '#a8611f', a, y, c).b(0.05, 0.09, 0.05, '#fff3d6', a, y, c); else if (v === 1) b.b(0.17, 0.16, 0.17, ['#e5484d', '#ffd33d', '#6fbf4a', '#f07f2e'][k], a, y, c); else if (v === 2) b.b(0.18, 0.1, 0.18, ['#8a4a1f', '#a85a24'][i % 2], a, y, c).b(0.1, 0.11, 0.1, ['#ffffff', '#ff8fb8'][k % 2], a, y, c); else b.b(0.06, 0.3, 0.06, '#3f8f3f', a, y + 0.08, c).b(0.16, 0.14, 0.16, ['#e5484d', '#ffd33d', '#ff8fb8', '#b48cff'][Math.floor(q() * 4)], a, y + 0.26, c); } }
    tafel(sz, 3.2, 0.5, 44, schrift(t, f, fg, 0.72), x, 2.95, z + 1.05); b.b(3.3, 0.6, 0.08, '#fff3d6', x, 2.95, z + 0.99); tafel(sz, 3.2, 0.5, 44, schrift(t, f, fg, 0.72), x, 1.9, z - 1.07, Math.PI);
    if (!v) { const B = '#a8611f'; b.b(1.5, 0.22, 0.24, B, x, 3.4, z + 0.6).b(0.22, 0.9, 0.24, B, x - 0.72, 3.8, z + 0.6).b(0.22, 0.9, 0.24, B, x + 0.72, 3.8, z + 0.6).b(0.6, 0.22, 0.24, B, x - 0.42, 4.25, z + 0.6).b(0.6, 0.22, 0.24, B, x + 0.42, 4.25, z + 0.6).b(0.2, 0.8, 0.25, B, x - 0.2, 3.85, z + 0.6, 0, 0, 0.6).b(0.2, 0.8, 0.25, B, x + 0.2, 3.85, z + 0.6, 0, 0, -0.6); for (const [a, y] of [[-0.6, 3.5], [0, 3.45], [0.5, 4.3], [-0.45, 4.32], [0.74, 3.8]]) b.b(0.09, 0.09, 0.27, '#ffffff', x + a, y, z + 0.6); } // Riesenbrezn
  },
  schank(b, x, z, v, sz) {
    b.b(2.4, 1.1, 5, '#8a5526', x, 0.55, z).b(2.6, 0.1, 5.1, '#d3975a', x, 1.13, z).b(0.3, 1.6, 5, '#6e431d', x - 1.05, 1.9, z); for (const c of [-2.4, 2.4]) b.b(0.16, 1.6, 0.16, HOLZ, x + 1.1, 1.9, z + c); b.b(2.9, 0.16, 5.4, '#7a3f2e', x, 2.8, z).b(1.9, 0.3, 5.4, '#8f4a36', x, 3, z).b(0.9, 0.3, 5.4, '#a3523b', x, 3.25, z);
    for (let i = 0; i < 4; i++) b.b(0.5, 0.55, 0.6, '#b9793c', x - 0.5, 1.5, z - 1.7 + i * 1.1).b(0.52, 0.06, 0.62, '#59677a', x - 0.5, 1.35, z - 1.7 + i * 1.1).b(0.52, 0.06, 0.62, '#59677a', x - 0.5, 1.65, z - 1.7 + i * 1.1).b(0.2, 0.06, 0.06, '#ffcf33', x - 0.18, 1.42, z - 1.7 + i * 1.1);
    for (let i = 0; i < 9; i++) b.b(0.14, 0.2, 0.14, '#f5a623', x + 0.8, 1.28, z - 2 + i * 0.5).b(0.15, 0.07, 0.15, '#fffdf2', x + 0.8, 1.41, z - 2 + i * 0.5);
    tafel(sz, 4.9, 0.62, 40, (g, w, h) => { rauten(g, w, h, 8); schriftAuf(g, w, h, 'Biergarten', '#17324a'); }, x + 1.46, 2.72, z, Math.PI / 2);
  },
  loewe(b, x, z, v) { // Pedestal und sitzender Löwe, schaut nach Süden
    const f = v ? '#3f8fe0' : '#e8b52a', d = v ? '#2c6cb4' : '#b9821c', m = v ? '#f7faff' : '#8a5526';
    b.b(1.3, 1, 2.4, STEIN, x, 0.5, z).b(1.45, 0.14, 2.55, '#efe6d6', x, 0.98, z).b(1.45, 0.16, 2.55, '#b5ab98', x, 0.08, z).b(0.7, 0.45, 0.04, '#c79b2e', x, 0.52, z + 1.21);
    b.b(0.74, 0.8, 1.1, f, x, 1.45, z - 0.35, 0.35).b(0.66, 0.95, 0.6, f, x, 1.75, z + 0.25).b(0.95, 0.9, 0.55, m, x, 2.15, z + 0.35).b(0.8, 1.05, 0.4, m, x, 2.12, z + 0.3).b(0.56, 0.52, 0.5, f, x, 2.2, z + 0.65).b(0.34, 0.26, 0.24, d, x, 2.08, z + 0.95).b(0.14, 0.1, 0.06, '#23262f', x, 2.18, z + 1.08); for (const s of [-1, 1]) b.b(0.09, 0.09, 0.04, '#10131c', x + s * 0.15, 2.32, z + 0.91).b(0.16, 0.16, 0.1, d, x + s * 0.3, 2.58, z + 0.5).b(0.2, 0.8, 0.24, f, x + s * 0.24, 1.42, z + 0.65).b(0.24, 0.14, 0.36, d, x + s * 0.24, 1.1, z + 0.75).b(0.24, 0.4, 0.7, d, x + s * 0.36, 1.25, z - 0.4);
    b.b(0.12, 0.12, 0.9, f, x + 0.35, 1.15, z - 0.75).b(0.2, 0.2, 0.24, m, x + 0.35, 1.2, z - 1.1);
    if (v) for (const [a, y, c] of [[0.38, 1.6, 0], [-0.38, 1.45, -0.4], [0.38, 1.3, -0.6], [-0.34, 1.8, 0.2]]) b.b(0.03, 0.24, 0.24, WB[1], x + a, y, z + c, 0.785);
  },
  faesser(b, x, z) { for (const [a, y] of [[-0.57, 0], [0.57, 0], [0, 1.12]]) { b.b(1, 1.08, 0.76, '#b9793c', x + a, y + 0.55, z).b(0.76, 1.08, 1, '#a5683a', x + a, y + 0.55, z).b(0.9, 1.1, 0.9, '#c6884a', x + a, y + 0.55, z); for (const h of [0.2, 0.9]) b.b(1.03, 0.09, 0.79, '#4b5563', x + a, y + h, z).b(0.79, 0.09, 1.03, '#4b5563', x + a, y + h, z).b(0.94, 0.09, 0.94, '#4b5563', x + a, y + h, z); b.b(0.4, 0.4, 0.05, WB[0], x + a, y + 0.55, z + 0.51).b(0.2, 0.2, 0.06, WB[1], x + a, y + 0.55, z + 0.515); } }
};
function schriftAuf(g, w, h, t, f) { g.font = `700 ${Math.round(h * 0.74)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const l = g.measureText(t).width + 16; g.fillStyle = '#ffffff'; g.fillRect((w - l) / 2, 1, l, h - 2); g.fillStyle = f; g.fillText(t, w / 2, h * 0.54); }

function rathaus(sz, bau) {
  const z = -21.95, P = 12;
  const front = (w, h, u, zz, turm, saat) => tafel(sz, w, h, P, (g, W, H) => {
    const p = (a, d, b, k, i) => { g.fillStyle = i; g.fillRect(Math.round(a), Math.round(d), Math.round(b), Math.round(k)); }, q = zufall(saat);
    p(0, 0, W, H, GRAU); for (let i = 0; i < W * H / 7; i++) p(q() * W, q() * H, 2, 1, q() < 0.5 ? '#00000016' : '#ffffff20');
    const spitz = (X, Y, b, k, an) => { p(X - 2, Y + 3, b + 4, k + 1, STEIN); p(X, Y, b, 4, STEIN); p(X + b / 2 - 2, Y - 3, 4, 4, STEIN); for (let i = 0; i < 4; i++) p(X + 4 - i - (i > 2 ? 1 : 0), Y + i + 1, b - 8 + 2 * i + (i > 2 ? 2 : 0), 1, '#2c3a4d'); p(X, Y + 5, b, k - 5, '#2c3a4d'); p(X + 1, Y + 5, b / 2 - 2, k - 6, an ? '#ffd98a' : '#55789a'); p(X + b / 2 + 1, Y + 5, b / 2 - 2, k - 6, an ? '#f7c66b' : '#486a88'); p(X, Y + k * 0.55, b, 1, STEIN); };
    const n = Math.max(1, Math.round(w / 2.3)), f = W / n; p(0, 0, W, 4, STEIN); for (let a = 0; a < W; a += 8) p(a + 1, 4, 5, 6, DKL), p(a + 2, 5, 3, 4, STEIN);
    for (const y of turm ? [H * 0.25, H * 0.5, H * 0.75] : [H * 0.36, H * 0.66]) { p(0, y, W, 3, STEIN); p(0, y + 3, W, 2, DKL); }
    for (let i = 0; i < n; i++) for (const [Y, k] of turm ? [[14, H * 0.14], [H * 0.29, H * 0.15], [H * 0.54, H * 0.15]] : [[16, H * 0.2], [H * 0.42, H * 0.19]]) { const X = i * f + f / 2 - 7; spitz(X, Y, 14, k, q() < (sz.abend ? 0.6 : 0.2)); if (!turm && i % 2 === 0) { p(X - 3, Y + k + 2, 20, 4, DKL); for (let a = 0; a < 6; a++) p(X - 3 + a * 3.4, Y + k + (a % 2), 3, 3, a % 2 ? '#e5484d' : '#3f8f3f'); } } // Geranien
    for (let i = 0; i <= n; i++) { p(i * f - 2, 10, 4, H, STEIN); p(i * f - 1, 10, 1, H, '#e6dec9'); for (const y of [0.32, 0.62]) { p(i * f - 3, H * y - 8, 6, 9, DKL); p(i * f - 1, H * y - 7, 3, 7, '#d9cfb8'); } } // Säulen mit kleinen Figuren
    const L = H * 0.7; for (let i = 0; i < n; i++) { const X = i * f + 4, b = f - 8; p(X, L + 8, b, H, '#2a2620'); for (let k = 0; k < 4; k++) p(X + k * 2, L + 8 - k * 2, b - k * 4, 2, '#2a2620'); if (i % 3 !== 1) { p(X + 3, L + 14, b - 6, H - L - 22, '#7a5a34'); p(X + 5, L + 16, b - 10, H - L - 30, i % 2 ? '#ffd98a' : '#8fb8d2'); } }
    p(0, H - 4, W, 4, DKL);
  }, u, h / 2, zz);
  front(46, 14.5, 0, z, false, 311); bau.b(46, 0.5, 0.8, STEIN, 0, 14.6, z - 0.2);
  for (let i = 0; i < 5; i++) bau.b(46, 0.9, 5 - i, i % 2 ? '#7a4434' : '#8c5040', 0, 15.2 + i * 0.8, z - 3 - i * 0.35);
  for (let i = -9; i <= 9; i++) { const x = i * 2.42; if (Math.abs(x - 5) < 4) continue; const g = i % 3 === 0; bau.b(0.5, g ? 3.4 : 1.6, 0.5, STEIN, x, 14.8 + (g ? 1.7 : 0.8), z).b(0.3, 1, 0.3, GRAU, x, 15.9 + (g ? 2.4 : 0.6), z).b(0.14, 0.6, 0.14, '#e8c04a', x, 16.6 + (g ? 2.5 : 0.6), z); if (g) { for (let k = 0; k < 4; k++) bau.b(3.6 - k * 0.9, 0.7, 0.6, k % 2 ? STEIN : GRAU, x + 1.2, 15.1 + k * 0.7, z - 0.2); bau.b(0.8, 1.2, 0.1, '#2c3a4d', x + 1.2, 15.7, z + 0.12); } }
  // Turm mit Glockenspiel, Uhr und Münchner Kindl
  const x = 5, Z = z - 2; bau.b(6.6, 27, 5, GRAU, x, 13.5, Z - 0.6); front(6.6, 27, x, z + 0.18 - 0.2 + 0.15, true, 87);
  for (const s of [-1, 1]) for (let y = 0; y < 6; y++) bau.b(0.8 - y * 0.06, 4.4, 0.8, y % 2 ? STEIN : '#beb49f', x + s * 3.3, 2.2 + y * 4.4, z + 0.1);
  bau.b(7.6, 0.5, 6, STEIN, x, 27.1, Z - 0.4); for (const a of [-3.3, -1.1, 1.1, 3.3]) bau.b(0.4, 2, 0.4, STEIN, x + a, 28, Z + 2.2).b(0.16, 0.8, 0.16, '#e8c04a', x + a, 29.3, Z + 2.2);
  bau.b(5, 5, 4, GRAU, x, 29.6, Z - 0.5).b(5.4, 0.4, 4.4, STEIN, x, 32.2, Z - 0.5); for (const a of [-1.3, 0, 1.3]) bau.b(0.8, 3.2, 0.1, '#2c3a4d', x + a, 29.6, Z + 1.54);
  [[4, 2.2], [3.2, 2.2], [2.4, 2.4], [1.6, 2.4], [0.9, 2.4]].reduce((y, [w, h], i) => { bau.b(w, h, w * 0.85, i % 2 ? '#6d9c86' : '#5d8c77', x, y + h / 2, Z - 0.5); return y + h; }, 32.4); bau.b(0.5, 1, 0.5, '#e8c04a', x, 44.4, Z - 0.5).b(0.3, 0.3, 0.3, '#ffe48a', x, 45, Z - 0.5);
  tafel(sz, 3.4, 3.4, 20, (g, W, H) => { const p = (a, d, b, k, i) => { g.fillStyle = i; g.fillRect(a, d, b, k); }; p(0, 0, W, H, '#1f3a5c'); g.strokeStyle = '#e8c04a'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4); g.beginPath(); g.arc(W / 2, H / 2, 25, 0, 7); g.fillStyle = '#f7f1df'; g.fill(); g.lineWidth = 3; g.stroke(); for (let i = 0; i < 12; i++) p(Math.round(W / 2 + Math.sin(i * 0.5236) * 20) - 1, Math.round(H / 2 - Math.cos(i * 0.5236) * 20) - 1, 3, 3, '#17324a'); p(W / 2 - 2, H / 2 - 18, 3, 19, '#17324a'); p(W / 2 - 1, H / 2 - 1, 13, 3, '#17324a'); }, x, 24.2, z + 0.4);
  for (const y of [10.4, 13.6]) { bau.b(5.4, 0.3, 1.6, STEIN, x, y, z + 0.6).b(5.2, 2.6, 0.1, '#2a2620', x, y + 1.5, z + 0.25).b(5.6, 0.3, 1.7, '#5d8c77', x, y + 2.9, z + 0.6); for (const a of [-2.5, -0.9, 0.9, 2.5]) bau.b(0.18, 2.6, 0.18, '#e8c04a', x + a, y + 1.4, z + 1.25); }
}
/* Tänzer und Ritter des Glockenspiels drehen sich */
function glockenspiel(sz) {
  return [[10.6, ['#e5484d', '#ffffff', '#3f8fe0', '#ffd33d', '#2fa65a', '#ffffff']], [13.8, ['#3f8fe0', '#e8c04a', '#e5484d', '#e8c04a']]].map(([y, F2], k) => {
    const b = new Bau(); F2.forEach((f, i) => { const w = i / F2.length * 6.283, x = Math.sin(w) * 1.75, z = Math.cos(w) * 0.42; b.b(0.4, 0.75, 0.34, f, x, 0.55, z).b(0.3, 0.3, 0.3, '#f0c09a', x, 1.1, z).b(0.4, 0.14, 0.4, k ? '#aebccb' : '#5b3a22', x, 1.3, z); if (k) b.b(0.35, 0.5, 0.9, '#8a5526', x, 0.3, z); });
    const m = b.netz(); m.castShadow = false; m.position.set(5, y, -21.4); sz.add(m); return m;
  });
}
export function kulisse(sz, blatt, fern, szene) {
  rathaus(sz, fern); const figuren = glockenspiel(szene);
  // Frauenkirche: zwei Backsteintürme mit grünen Hauben
  const R = '#a5503c', r2 = '#8f4333';
  for (const x of [-20, -10.5]) {
    fern.b(6.4, 32, 6.4, R, x, 16, -36); for (const y of [19, 24, 29.5]) fern.b(6.8, 0.5, 6.8, '#e0c9a8', x, y, -36); for (const s of [-1, 1]) fern.b(0.7, 32, 0.7, r2, x + s * 3.1, 16, -32.9);
    for (const y of [21.6, 26.8]) for (const s of [-1.3, 1.3]) fern.b(1, 3, 0.2, '#2c2320', x + s, y, -32.75).b(0.3, 3, 1, '#2c2320', x + 3.2, y, -36 + s);
    fern.b(2.6, 2.6, 0.2, '#1f3a5c', x, 31.2 - 0.2, -32.7).b(1.9, 1.9, 0.24, '#f7f1df', x, 31, -32.68).b(0.16, 0.9, 0.3, '#17324a', x, 31.3, -32.66).b(0.7, 0.16, 0.3, '#17324a', x + 0.25, 31, -32.66);
    fern.b(5.4, 3, 5.4, R, x, 33.5, -36).b(5.8, 0.4, 5.8, '#e0c9a8', x, 35, -36); [[5.2, 0.8], [6, 1], [6, 1], [5.2, 0.9], [4, 0.8], [2.6, 0.7], [1.3, 0.8]].reduce((y, [w, h], i) => { fern.b(w, h, w, i % 2 ? '#5fb096' : '#72c3a8', x, y + h / 2, -36); return y + h; }, 35.2); fern.b(0.5, 1.6, 0.5, '#e8c04a', x, 42, -36).b(0.9, 0.9, 0.9, '#ffcf33', x, 42.6, -36);
  }
  fern.b(12, 16, 30, R, -15.2, 8, -52); for (let i = 0; i < 7; i++) fern.b(13 - i * 1.8, 1.8, 30, i % 2 ? '#9c4a36' : '#b0573f', -15.2, 16.8 + i * 1.7, -52);
  // Alter Peter und Altes Rathaus schauen über die Dächer
  fern.b(6, 30, 6, '#e6dcc4', 37, 15, 10).b(6.6, 0.6, 6.6, '#fff8e6', 37, 22, 10).b(6.6, 0.6, 6.6, '#fff8e6', 37, 30, 10); for (const s of [-1.4, 1.4]) fern.b(0.2, 3, 1, '#2c3a4d', 33.95, 26, 10 + s); fern.b(0.2, 2.2, 2.2, '#f7f1df', 33.9, 19, 10); [[5, 1.6], [4, 1.6], [3, 2], [1.8, 2.4], [0.9, 2.4]].reduce((y, [w, h], i) => { fern.b(w, h, w, i % 2 ? '#5b636f' : '#6b7480', 37, y + h / 2, 10); return y + h; }, 30.3); fern.b(0.3, 2, 0.3, '#ffcf33', 37, 41.4, 10);
  fern.b(5, 22, 5, '#efe6d6', -34, 11, 2); for (let i = 0; i < 6; i++) fern.b(5.6 - i * 0.9, 1.5, 5.6 - i * 0.9, i % 2 ? '#a3523b' : '#b86347', -34, 22.7 + i * 1.5, 2); fern.b(0.2, 2, 2, '#1f3a5c', -31.45, 18, 2);
  // Häuser rundherum
  let x = 22; [[9.2, 13.2, [42, 62, 76], 'Backstube Demet', ['#2f7fe0', '#fff']], [8.8, 14.6, [352, 38, 78], 'Dileks Vogelcafé', ['#2f7fc4', '#fff']], [9, 13.8, [96, 26, 76], 'Zum Stüberl', ['#23303f', '#ffd33d']], [8.6, 15, [24, 48, 74], 'Emres Boxstudio', ['#2c9a63', '#fff']], [8.4, 13, [205, 36, 78], 'Käse & Radi', ['#ffd33d', '#17324a']]].forEach(([b, h, f, l, s], i) => { haus(sz, fern, x - b / 2, 21.95, Math.PI, b, h, f, l, s, 131 + i * 17); x -= b; });
  for (const s of [-1, 1]) { let z = 22; [[9, 13.4, [s > 0 ? 38 : 12, 52, 76], s > 0 ? 'Weißwurst-Alm' : 'Dirndl-Stube Lina', [s > 0 ? '#3f8fe0' : '#c2571a', '#fff']], [8.6, 14.8, [s > 0 ? 340 : 190, 32, 78], s > 0 ? 'Josefs Musik' : 'Konditorei Gül', [s > 0 ? '#22304a' : '#d0488a', '#ffd33d']], [9, 13, [s > 0 ? 88 : 48, 34, 76], s > 0 ? 'Spielwaren' : 'Kaffeerösterei', [s > 0 ? '#2fa65a' : '#5b3a22', '#fff']], [8.6, 14.2, [s > 0 ? 20 : 220, 34, 78], s > 0 ? 'Schuhplattler' : 'Uhren Huber', [s > 0 ? '#c4252b' : '#17324a', '#ffe9b8']], [9, 13, [s > 0 ? 50 : 32, 40, 78], null, null]].forEach(([b, h, f, l, q], i) => { haus(sz, fern, s * 21.95, z - b / 2, -s * Math.PI / 2, b, h, f, l, q, 57 + i * 13 + s); z -= b; }); }
  // Weiß-blaue Fahnen und Wimpelketten über dem Biergarten
  for (const s of [-1, 1]) tafel(sz, 1.6, 7, 16, (g, w, h) => rauten(g, w, h, 8), 5 + s * 8, 9, -21.7);
  for (const X of [-9, 9]) for (let i = 0; i < 24; i++) { const u = i / 23, a = X * (1 - u) + X * 2.4 * u * 0.98, y = 10.5 * (1 - u) + 8.6 * u - Math.sin(u * 3.14) * 1.8; blatt.b(0.34, 0.4, 0.03, [WB[0], WB[1], '#ffd33d'][i % 3], X > 0 ? u * 21.5 : -u * 21.5, y, 10.5, 0, 0, 0.785); }
  for (let i = 0; i < 22; i++) { const u = i / 21; blatt.b(0.03, 0.4, 0.34, [WB[0], WB[1], '#ffd33d'][i % 3], 0, 10.5 * (1 - u) + 8.6 * u - Math.sin(u * 3.14) * 1.6, 10.5 + u * 11, 0.785); }
  // Kleinigkeiten
  for (const [X, Z] of [[-9.8, -20.6], [13.5, -20.8], [-16, -20.7]]) { blatt.b(0.6, 0.5, 0.6, '#b5603a', X, 0.25, Z).b(0.9, 0.9, 0.9, '#3f8f3f', X, 0.95, Z).b(0.6, 0.6, 0.6, '#5fae4a', X, 1.6, Z); }
  return t => { figuren[0].rotation.y = t * 0.5; figuren[1].rotation.y = -t * 0.7; };
}
