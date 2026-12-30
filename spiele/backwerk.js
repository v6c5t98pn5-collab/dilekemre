/* Demets Backwaren und Schmetterlinge aus Klötzchen: für die Startseite, ihre Halle und ihren Film */
import * as T from '../vendor/three.js';
import { Bau, STOFF } from './modelle.js';

/* Stockwerk: runde Scheibe aus Streifen mit Zuckerguss, der am Rand herunterläuft */
function stock(b, r, y, h, f, guss, tupfen) {
  const d = r / 5; for (let i = -4; i <= 4; i++) { const w = Math.sqrt(r * r - (i * d * 1.08) ** 2) * 2; b.b(w, h, d * 1.09, f, 0, y + h / 2, i * d * 1.08).b(w + 0.015, h * 0.18, d * 1.09, guss, 0, y + h, i * d * 1.08); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, x = Math.sin(a), z = Math.cos(a); b.b(r * 0.24, h * (i % 3 ? 0.28 : 0.5), r * 0.24, guss, x * r * 0.92, y + h * (i % 3 ? 0.88 : 0.78), z * r * 0.92, 0, a, 0); if (i % 2) b.b(r * 0.14, r * 0.14, r * 0.14, tupfen, x * r * 1.01, y + h * 0.12, z * r * 1.01, 0, a, 0); }
}
export function torte(r = 0.3) {
  const b = new Bau(0.02); b.b(r * 2.3, 0.03, r * 2.3, '#dfe8f4', 0, 0.015, 0); stock(b, r, 0.03, r * 0.72, '#ffffff', '#6fc0ff', '#ff9fd0'); stock(b, r * 0.7, 0.03 + r * 0.76, r * 0.62, '#ffd3ea', '#ffffff', '#4fa8ff'); stock(b, r * 0.42, 0.03 + r * 1.42, r * 0.5, '#ffffff', '#ff9fd0', '#ffe56b');
  const y = 0.03 + r * 2; for (let i = 0; i < 5; i++) { const a = i * 1.257; b.b(r * 0.13, r * 0.13, r * 0.13, '#e0263a', Math.sin(a) * r * 0.26, y, Math.cos(a) * r * 0.26); } return b.b(r * 0.2, r * 0.2, r * 0.2, '#e0263a', 0, y + r * 0.04, 0).netz();
}
export function muffin(s = 0.1, guss = '#ff9fd0', form = '#5aa9f0') {
  const b = new Bau(0.02); b.b(s * 1.3, s * 0.9, s * 1.3, form, 0, s * 0.45, 0); for (const v of [-1, 1]) for (const u of [-0.4, 0, 0.4]) b.b(s * 0.12, s * 0.84, 0.004, '#dff0ff', u * s, s * 0.45, v * s * 0.655).b(0.004, s * 0.84, s * 0.12, '#dff0ff', v * s * 0.655, s * 0.45, u * s);
  b.b(s * 1.75, s * 0.4, s * 1.75, guss, 0, s * 1.05, 0).b(s * 1.3, s * 0.38, s * 1.3, guss, 0, s * 1.38, 0).b(s * 0.8, s * 0.3, s * 0.8, guss, 0, s * 1.68, 0); for (const [x, z, f] of [[0.7, 0.4, '#ffe56b'], [-0.6, -0.65, '#ffffff'], [0.1, -0.8, '#4fa8ff'], [-0.75, 0.3, '#5fd36a'], [0.5, -0.5, '#ffffff']]) b.b(s * 0.24, s * 0.1, s * 0.1, f, x * s, s * 1.28, z * s, 0, x * 3, 0);
  return b.b(s * 0.42, s * 0.42, s * 0.42, '#e0263a', 0, s * 2.02, 0).netz();
}
/* Klecks Zuckerguss und Gymnastikball: fliegen aus Demets Waffen */
export const klecks = s => new Bau(0.02).b(s * 1.6, s * 1.6, s * 2, '#ff9fd0', 0, 0, 0).b(s * 1.1, s * 1.1, s * 2.7, '#ffc6e2', 0, 0, 0).b(s * 0.7, s * 0.7, s * 0.7, '#ffffff', s * 0.5, s * 0.6, 0).netz();
export const gymnastikball = s => new Bau(0.02).b(s * 2, s * 1.3, s * 1.3, '#4fa8ff', 0, 0, 0).b(s * 1.3, s * 2, s * 1.3, '#4fa8ff', 0, 0, 0).b(s * 1.3, s * 1.3, s * 2, '#4fa8ff', 0, 0, 0).b(s * 1.66, s * 1.66, s * 1.66, '#6fc0ff', 0, 0, 0).b(s * 2.04, s * 0.25, s * 0.7, '#ffffff', 0, 0, 0).b(s * 0.7, s * 0.25, s * 2.04, '#ffffff', 0, 0, 0).netz();
const FLUEGEL = ['.LLL.', 'LLWLL', 'LWPWL', '.LLLL', '..LL.', '.LPWL', '.LWL.'];
/* Schmetterling, liegt flach (Kopf nach -z); schlag(f) klappt die Flügel, f = -1…1 */
export function falter(p = 0.035, farbe = '#6fc0ff', punkt = '#ff9fd0') {
  const g = new T.Group(); g.add(new Bau().b(p, p, p * 7, '#16305f', 0, 0, 0).b(p * 0.4, p * 0.4, p * 2, '#16305f', p * 0.8, p * 0.6, -p * 4.2).b(p * 0.4, p * 0.4, p * 2, '#16305f', -p * 0.8, p * 0.6, -p * 4.2).netz());
  const fl = [-1, 1].map(s => { const b = new Bau(); FLUEGEL.forEach((r, v) => [...r].forEach((c, u) => { if (c !== '.') b.b(p, p * 0.35, p, { L: farbe, W: '#ffffff', P: punkt }[c], s * (4.5 - u + 0.5) * p, 0, (v - 3) * p); })); const q = b.netz(STOFF.matt); g.add(q); return q; });
  return { g, schlag: f => fl.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * (0.45 + f * 0.75); }) };
}
