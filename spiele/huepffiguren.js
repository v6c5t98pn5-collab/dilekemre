/* Die achtzehn Figuren von „Hüpf rüber“, alles aus Klötzen. Vorn ist -z, ein Feld ist 1 breit, die Füße stehen auf y = 0.
   Man sieht sie meist von hinten oben: Rücken, Ohren und Schwanz müssen sie verraten. */
import * as T from '../vendor/three.js';
import { Bau, STOFF } from './modelle.js';

export const KLOTZ = new T.MeshLambertMaterial({ vertexColors: true });
const S = '#1b1a22', W = '#ffffff', PI = Math.PI;
/* Augen mit Glanzpunkt, vorn am Kopf */
const augen = (b, x, y, z, g = 0.09, f = S) => { for (const s of [-1, 1]) b.b(g, g * 1.25, 0.03, f, s * x, y, z).b(g * 0.4, g * 0.42, 0.035, W, s * x - g * 0.2, y + g * 0.32, z - 0.003); return b; };
const paar = (b, w, h, d, f, x, y, z, rx = 0, ry = 0, rz = 0) => { for (const s of [-1, 1]) b.b(w, h, d, f, s * x, y, z, rx, s * ry, s * rz); return b; };
const neu = () => new Bau();

/* Herz aus Klötzen, g = Größe eines Klotzes */
const herzform = (b, f, x, y, z, g) => b.b(g * 1.7, g, g, f, x - g * 1.05, y + g, z).b(g * 1.7, g, g, f, x + g * 1.05, y + g, z).b(g * 5, g, g, f, x, y, z).b(g * 3, g, g, f, x, y - g, z).b(g, g, g, f, x, y - g * 2, z);

/* Kirsche mit Stiel für den Cupcake */
const kirsche = () => neu().b(0.17, 0.15, 0.17, '#e0142f', 0, 0.075, 0).b(0.12, 0.19, 0.12, '#e0142f', 0, 0.075, 0).b(0.05, 0.04, 0.02, W, -0.04, 0.115, -0.087).b(0.05, 0.04, 0.02, W, 0.04, 0.115, 0.087).b(0.025, 0.14, 0.025, '#4c8a2b', 0.02, 0.22, 0, 0, 0, -0.3).b(0.09, 0.02, 0.05, '#6fbf3a', 0.08, 0.27, 0);

/* Wellensittich: Şeker, Pamuk und Yumuş haben denselben Bau. Farben: Kopf, Scheitel, Bauch, Brust, Wellen, Wachshaut, Backe, Punkte, Flügel, Flügelspitze, Schwanz oben und unten; ohne D keine Wellen, ohne P keine Punkte */
function sittich({ G, H, L, B, D, N, C, P, F, E, U, V }, mehr, aermel) {
  const k = neu().b(0.44, 0.46, 0.4, L, 0, 0.34, 0.02).b(0.4, 0.3, 0.06, B, 0, 0.32, -0.19);
  k.b(0.46, 0.36, 0.42, G, 0, 0.72, -0.02).b(0.38, 0.06, 0.34, H, 0, 0.92, -0.02).b(0.12, 0.09, 0.06, N, 0, 0.8, -0.24).b(0.12, 0.13, 0.1, '#f2a33a', 0, 0.7, -0.26).b(0.08, 0.06, 0.05, '#d9822a', 0, 0.63, -0.24); augen(k, 0.15, 0.77, -0.235);
  if (D) for (const [y, w] of [[0.86, 0.4], [0.78, 0.44], [0.7, 0.44], [0.62, 0.42]]) k.b(w, 0.026, 0.02, D, 0, y, 0.195).b(0.02, 0.026, 0.2, D, 0.232, y, 0.09).b(0.02, 0.026, 0.2, D, -0.232, y, 0.09); // Wellen am Hinterkopf
  paar(k, 0.08, 0.06, 0.03, C, 0.17, 0.615, -0.225); if (P) for (const x of [-0.1, 0, 0.1]) k.b(0.04, 0.04, 0.03, P, x, 0.55, -0.22);
  paar(k, 0.12, 0.05, 0.18, '#e79aa0', 0.11, 0.03, -0.04).b(0.18, 0.08, 0.34, U, 0, 0.16, 0.34, 0.5).b(0.1, 0.05, 0.3, V, 0, 0.06, 0.52, 0.45);
  const fl = s => { const b = neu().b(0.08, 0.36, 0.36, F, s * 0.03, -0.16, 0.05).b(0.07, 0.12, 0.26, E, s * 0.03, -0.34, 0.16); if (D && !aermel) for (let i = 0; i < 4; i++) b.b(0.02, 0.03, 0.34, D, s * 0.075, -0.05 - i * 0.075, 0.05).b(0.07, 0.03, 0.02, D, s * 0.03, -0.05 - i * 0.075, 0.235); aermel?.(b, s); return b; };
  mehr?.(k); return { k, t: [[fl(-1), [-0.24, 0.52, 0], 'fluegel', -1], [fl(1), [0.24, 0.52, 0], 'fluegel', 1]] };
}
/* Strickpulli über dem Wellensittich: Farbe, Rippen, Bündchen; dazu passende Ärmel über den Flügeln */
const pulli = (k, f, r, b) => { k.b(0.47, 0.36, 0.47, f, 0, 0.37, 0).b(0.485, 0.06, 0.485, b, 0, 0.19, 0); for (const s of [-1, 1]) for (let i = -3; i <= 3; i++) k.b(0.026, 0.3, 0.02, r, i * 0.066, 0.375, s * 0.236); };
const strick = (f, r, b) => (q, s) => { q.b(0.1, 0.31, 0.39, f, s * 0.035, -0.12, 0.05).b(0.115, 0.055, 0.405, b, s * 0.035, -0.285, 0.05); for (let i = -2; i <= 2; i++) q.b(0.02, 0.26, 0.026, r, s * 0.083, -0.125, 0.05 + i * 0.075); };
/* Jede Figur: k = Körper, dazu bewegliche Teile [Klötze, Ort, Art, Seite]. Arten: ohr, fluegel, schwanz, arm, kopf, glut (leuchtet), rauch, kette (pendelt), halt (in der Hand, r = schräg), herz (schwebt herum) */
const PLAN = {
  seker: () => sittich({ G: '#ffd92e', H: '#ffe873', L: '#ffd92e', B: '#ffe873', N: '#ffab2e', C: '#ffffff', F: '#fff0a0', E: '#ffc91f', U: '#ffc91f', V: '#ffe04a' }, k => { // Partyhut: bunte Ringe, Punkte, Puschel und Gummiband
    ['#ff4f9a', '#ffffff', '#3fb8ff', '#ffffff', '#ff4f9a', '#7a5cff'].forEach((f, i) => k.b(0.32 - i * 0.05, 0.07, 0.32 - i * 0.05, f, 0, 0.98 + i * 0.068, -0.02)); k.b(0.13, 0.1, 0.13, '#ffe14a', 0, 1.4, -0.02).b(0.08, 0.16, 0.08, '#ff9a2e', 0, 1.4, -0.02).b(0.18, 0.05, 0.05, '#ff9a2e', 0, 1.4, -0.02).b(0.05, 0.05, 0.18, '#ff9a2e', 0, 1.4, -0.02);
    paar(k, 0.02, 0.4, 0.03, '#ff4f9a', 0.236, 0.75, -0.02); for (const [x, y, z] of [[-0.08, 0.98, -0.185], [0.08, 0.98, -0.185], [0, 1.117, -0.135]]) k.b(0.045, 0.045, 0.02, '#ffe14a', x, y, z); }),
  // Farben wie Dileks weißer und heller Vogel (VOGEL in figuren.js)
  pamuk: () => sittich({ G: '#ffffff', H: '#ffffff', L: '#f4f9ff', B: '#d3ecff', D: '#63b9f2', N: '#3d92ea', C: '#63b9f2', F: '#8fd0f8', E: '#ffffff', U: '#63b9f2', V: '#3d92ea' }, k => { // Federschopf wie ein Wattebausch, dazu ein schwarzer Strickpulli mit Rollkragen
    pulli(k, '#1e1d23', '#3a3943', '#131217'); k.b(0.5, 0.09, 0.48, '#26252c', 0, 0.545, -0.005); for (let i = -3; i <= 3; i++) k.b(0.026, 0.07, 0.02, '#42414c', i * 0.07, 0.545, -0.247).b(0.026, 0.07, 0.02, '#42414c', i * 0.07, 0.545, 0.237);
    k.b(0.24, 0.13, 0.22, '#ffffff', 0, 0.99, -0.03).b(0.14, 0.11, 0.13, '#bfe4fb', 0.05, 1.08, 0.0).b(0.1, 0.1, 0.1, '#ffffff', -0.09, 1.07, -0.05); }, strick('#1e1d23', '#3a3943', '#131217')),
  yumus: () => sittich({ G: '#fff5a3', H: '#fffbd2', L: '#86cffa', B: '#b4e3fd', D: '#4aa9e6', N: '#5aa9f0', C: '#ff9fb4', F: '#fff5a3', E: '#86cffa', U: '#fff08a', V: '#5fb8ee' }, k => { // Weihnachten: Zipfelmütze, roter Mantel mit Gürtel, grüner Schal
    const R = '#d9202e', D = '#b01522'; k.b(0.47, 0.36, 0.47, R, 0, 0.37, 0).b(0.5, 0.07, 0.5, W, 0, 0.19, 0).b(0.07, 0.28, 0.02, W, 0, 0.37, -0.238).b(0.485, 0.065, 0.485, '#1c1a20', 0, 0.31, 0).b(0.12, 0.1, 0.03, '#ffd34a', 0, 0.31, -0.248).b(0.06, 0.045, 0.035, '#1c1a20', 0, 0.31, -0.25);
    k.b(0.51, 0.085, 0.49, '#1f9a4c', 0, 0.54, -0.005).b(0.12, 0.2, 0.05, '#1f9a4c', 0.13, 0.43, -0.262).b(0.125, 0.03, 0.055, W, 0.13, 0.4, -0.262).b(0.125, 0.03, 0.055, W, 0.13, 0.345, -0.262);
    k.b(0.52, 0.1, 0.48, W, 0, 0.94, -0.02).b(0.42, 0.12, 0.38, R, 0, 1.04, -0.02).b(0.32, 0.1, 0.3, R, 0.04, 1.14, 0).b(0.24, 0.09, 0.22, D, 0.12, 1.2, 0.02).b(0.18, 0.1, 0.16, R, 0.23, 1.17, 0.03).b(0.13, 0.13, 0.12, D, 0.31, 1.08, 0.03).b(0.14, 0.14, 0.14, W, 0.32, 0.98, 0.03); },
  (q, s) => { q.b(0.1, 0.3, 0.39, '#d9202e', s * 0.035, -0.12, 0.05).b(0.125, 0.07, 0.41, W, s * 0.035, -0.28, 0.05); }),
  yusuf() {
    const R = '#ff8fc3', H = '#ffd3e6', D = '#f06aa8', k = neu().b(0.46, 0.4, 0.46, R, 0, 0.29, 0.04).b(0.32, 0.28, 0.05, H, 0, 0.28, -0.2).b(0.5, 0.42, 0.42, R, 0, 0.66, -0.06).b(0.26, 0.17, 0.08, H, 0, 0.56, -0.28).b(0.08, 0.055, 0.05, '#e0447f', 0, 0.635, -0.315).b(0.09, 0.07, 0.03, W, 0, 0.5, -0.31);
    augen(k, 0.165, 0.7, -0.275, 0.1); paar(k, 0.09, 0.05, 0.03, '#ff5f9f', 0.2, 0.585, -0.265); paar(k, 0.16, 0.1, 0.26, H, 0.14, 0.05, -0.1); paar(k, 0.12, 0.2, 0.12, D, 0.19, 0.32, -0.16); k.b(0.22, 0.2, 0.16, W, 0, 0.26, 0.32).b(0.14, 0.12, 0.08, '#fff4f9', 0, 0.28, 0.42);
    const ohr = s => neu().b(0.14, 0.44, 0.09, R, 0, 0.21, 0).b(0.075, 0.33, 0.03, '#ff5f9f', 0, 0.2, -0.045).b(0.1, 0.06, 0.08, H, 0, 0.45, 0);
    return { k, t: [[ohr(), [-0.13, 0.85, 0], 'ohr', -1], [ohr(), [0.13, 0.85, 0], 'ohr', 1]] };
  },
  fips() {
    const O = '#ff7a21', D = '#d95a10', k = neu().b(0.4, 0.34, 0.5, O, 0, 0.32, 0.03).b(0.26, 0.24, 0.06, W, 0, 0.32, -0.22).b(0.52, 0.38, 0.38, O, 0, 0.68, -0.08).b(0.26, 0.18, 0.2, W, 0, 0.57, -0.34).b(0.18, 0.06, 0.2, O, 0, 0.68, -0.34).b(0.09, 0.08, 0.06, S, 0, 0.64, -0.46); paar(k, 0.12, 0.2, 0.05, W, 0.2, 0.58, -0.26); augen(k, 0.16, 0.73, -0.275);
    for (const z of [-0.12, 0.18]) paar(k, 0.13, 0.17, 0.14, '#3a2320', 0.13, 0.085, z); k.b(0.14, 0.04, 0.4, D, 0, 0.5, 0.05);
    const ohr = () => neu().b(0.17, 0.12, 0.1, O, 0, 0.05, 0).b(0.12, 0.09, 0.09, O, 0, 0.14, 0).b(0.07, 0.07, 0.08, '#3a2320', 0, 0.21, 0).b(0.09, 0.09, 0.02, '#ffd9b8', 0, 0.06, -0.05);
    const sch = neu().b(0.16, 0.16, 0.2, D, 0, 0.02, 0.08).b(0.26, 0.28, 0.26, O, 0, 0.12, 0.24).b(0.28, 0.26, 0.2, O, 0, 0.26, 0.36).b(0.22, 0.24, 0.18, W, 0, 0.42, 0.42).b(0.12, 0.1, 0.1, W, 0, 0.57, 0.43);
    return { k, t: [[ohr(), [-0.16, 0.86, -0.06], 'ohr', -1], [ohr(), [0.16, 0.86, -0.06], 'ohr', 1], [sch, [0, 0.36, 0.26], 'schwanz', 1]] };
  },
  funkel() {
    const G = '#1fb27a', D = '#138058', B = '#ffe08a', O = '#ff8a1f', k = neu().b(0.46, 0.42, 0.48, G, 0, 0.32, 0.03).b(0.32, 0.34, 0.05, B, 0, 0.31, -0.22).b(0.46, 0.36, 0.38, G, 0, 0.7, -0.06).b(0.34, 0.2, 0.2, G, 0, 0.62, -0.32).b(0.36, 0.06, 0.21, B, 0, 0.53, -0.32); augen(k, 0.15, 0.78, -0.255, 0.1); paar(k, 0.045, 0.045, 0.03, '#0c5a3c', 0.09, 0.67, -0.42); paar(k, 0.05, 0.05, 0.03, W, 0.12, 0.49, -0.42);
    paar(k, 0.07, 0.2, 0.07, B, 0.15, 0.95, 0.04, -0.4); for (const [y, z, h] of [[0.94, 0.0, 0.14], [0.82, 0.16, 0.16], [0.6, 0.24, 0.16], [0.44, 0.31, 0.16]]) k.b(0.07, h, 0.13, O, 0, y, z, 0.5); for (const z of [-0.12, 0.18]) paar(k, 0.15, 0.13, 0.17, D, 0.16, 0.065, z);
    const fl = s => neu().b(0.36, 0.05, 0.09, D, s * 0.18, 0, -0.1).b(0.32, 0.03, 0.2, O, s * 0.18, 0, 0.02).b(0.18, 0.03, 0.12, O, s * 0.12, 0, 0.16).b(0.06, 0.06, 0.16, B, s * 0.36, 0, -0.08), sch = neu().b(0.22, 0.18, 0.24, G, 0, 0, 0.08).b(0.14, 0.13, 0.24, G, 0, 0.02, 0.28).b(0.24, 0.05, 0.1, O, 0, 0.05, 0.42).b(0.12, 0.06, 0.1, O, 0, 0.05, 0.5);
    return { k, t: [[fl(-1), [-0.2, 0.55, 0.12], 'fluegel', -1, 0.5], [fl(1), [0.2, 0.55, 0.12], 'fluegel', 1, 0.5], [sch, [0, 0.22, 0.26], 'schwanz', 1]] };
  },
  lilli() {
    const H = '#dfe3f5', B = ['#ff5a6e', '#ff9d3c', '#ffe04a', '#4fd07a', '#4aa8ff', '#a56bff'], k = neu().b(0.38, 0.34, 0.56, W, 0, 0.42, 0.08).b(0.28, 0.36, 0.22, W, 0, 0.64, -0.16).b(0.34, 0.32, 0.32, W, 0, 0.82, -0.24).b(0.27, 0.2, 0.18, '#ffe3ee', 0, 0.74, -0.44); paar(k, 0.04, 0.04, 0.02, '#d987a8', 0.07, 0.76, -0.535); augen(k, 0.13, 0.86, -0.405, 0.085, '#3b2a6b'); paar(k, 0.07, 0.04, 0.02, '#ff9cc2', 0.15, 0.77, -0.405);
    for (const z of [-0.12, 0.28]) { paar(k, 0.13, 0.2, 0.13, W, 0.12, 0.18, z); paar(k, 0.14, 0.09, 0.14, '#ffc94a', 0.12, 0.045, z); } paar(k, 0.08, 0.13, 0.07, H, 0.13, 1.02, -0.17); k.b(0.085, 0.12, 0.085, '#ffd23d', 0, 1.04, -0.32, -0.25).b(0.06, 0.12, 0.06, '#ffe27a', 0, 1.15, -0.35, -0.25).b(0.035, 0.1, 0.035, '#fff2b8', 0, 1.25, -0.375, -0.25);
    B.forEach((f, i) => { k.b(0.13, 0.14, 0.13, f, 0, 1.0 - i * 0.085, -0.13 + i * 0.045 + (i > 1 ? 0.03 : 0), 0.2).b(0.08, 0.16, 0.09, f, i % 2 ? 0.13 : -0.13, 0.9 - i * 0.07, -0.09 + i * 0.02); }); k.b(0.14, 0.08, 0.1, B[5], 0.03, 1.0, -0.3);
    const sch = neu(); B.forEach((f, i) => sch.b(0.09, 0.14, 0.1, f, (i % 3 - 1) * 0.07, 0.03 - Math.floor(i / 3) * 0.12, 0.06 + Math.floor(i / 3) * 0.07).b(0.07, 0.13, 0.08, f, (i % 3 - 1) * 0.07, -0.22 - Math.floor(i / 3) * 0.08, 0.16));
    return { k, t: [[sch, [0, 0.54, 0.36], 'schwanz', 1]] };
  },
  watschel() {
    const B = '#26365e', D = '#1b2848', k = neu().b(0.5, 0.5, 0.42, B, 0, 0.34, 0.02).b(0.38, 0.44, 0.05, W, 0, 0.32, -0.2).b(0.46, 0.34, 0.4, B, 0, 0.74, 0).b(0.36, 0.2, 0.04, W, 0, 0.7, -0.2).b(0.16, 0.08, 0.14, '#ff9d1f', 0, 0.68, -0.27).b(0.12, 0.05, 0.1, '#e57f0c', 0, 0.625, -0.25); augen(k, 0.12, 0.76, -0.225, 0.08);
    paar(k, 0.19, 0.06, 0.24, '#ff9d1f', 0.13, 0.03, -0.08); k.b(0.54, 0.12, 0.47, '#e5384a', 0, 0.56, 0.01).b(0.12, 0.22, 0.06, '#c42638', 0.16, 0.45, -0.22).b(0.14, 0.1, 0.12, D, 0, 0.14, 0.27).b(0.2, 0.04, 0.1, D, 0, 0.94, 0);
    const fl = s => neu().b(0.07, 0.36, 0.24, D, s * 0.03, -0.17, 0).b(0.06, 0.1, 0.16, B, s * 0.03, -0.38, 0);
    return { k, t: [[fl(-1), [-0.27, 0.54, 0.02], 'fluegel', -1], [fl(1), [0.27, 0.54, 0.02], 'fluegel', 1]] };
  },
  bommel() {
    const F = '#f4fbff', G = '#cfe6f5', B = '#5aa9dc', k = neu().b(0.56, 0.5, 0.46, F, 0, 0.36, 0.02).b(0.6, 0.12, 0.5, G, 0, 0.2, 0.02).b(0.54, 0.4, 0.44, F, 0, 0.78, -0.02).b(0.58, 0.12, 0.47, G, 0, 0.6, 0).b(0.38, 0.26, 0.04, B, 0, 0.76, -0.24).b(0.2, 0.06, 0.03, '#1f3d5c', 0, 0.68, -0.265); paar(k, 0.045, 0.06, 0.03, W, 0.06, 0.69, -0.275); augen(k, 0.1, 0.8, -0.265, 0.09);
    for (let i = 0; i < 5; i++) k.b(0.1, 0.1, 0.1, i % 2 ? G : F, -0.2 + i * 0.1, 1.0, -0.1 + (i % 3) * 0.08, 0, i, 0.2); for (const [x, y] of [[-0.16, 0.86], [0.1, 0.8], [-0.02, 0.5], [0.18, 0.42], [-0.2, 0.4], [0.05, 0.3]]) k.b(0.12, 0.09, 0.05, G, x, y, 0.24);
    paar(k, 0.08, 0.16, 0.08, '#8a6a4a', 0.22, 1.02, 0.02, 0, 0, 0.35); paar(k, 0.06, 0.1, 0.06, '#c9a77c', 0.27, 1.13, 0.02, 0, 0, -0.1); paar(k, 0.22, 0.12, 0.3, B, 0.16, 0.06, -0.05);
    const arm = s => neu().b(0.16, 0.42, 0.2, F, s * 0.05, -0.18, 0).b(0.18, 0.1, 0.22, G, s * 0.05, -0.28, 0).b(0.17, 0.12, 0.18, B, s * 0.05, -0.42, 0);
    return { k, t: [[arm(-1), [-0.3, 0.6, 0], 'arm', -1], [arm(1), [0.3, 0.6, 0], 'arm', 1]] };
  },
  flamme() {
    const R = '#f0341c', O = '#ff8a12', G = '#ffd23a', k = neu().b(0.4, 0.42, 0.4, R, 0, 0.34, 0.02).b(0.3, 0.32, 0.05, O, 0, 0.33, -0.19).b(0.4, 0.34, 0.36, R, 0, 0.72, -0.06).b(0.13, 0.13, 0.16, G, 0, 0.69, -0.29).b(0.09, 0.05, 0.1, '#d99a10', 0, 0.61, -0.27); augen(k, 0.13, 0.76, -0.245, 0.09); paar(k, 0.13, 0.05, 0.2, G, 0.1, 0.03, -0.06); k.b(0.42, 0.08, 0.38, O, 0, 0.55, -0.02);
    const kamm = neu().b(0.08, 0.2, 0.1, G, 0, 0.98, -0.12, -0.35).b(0.08, 0.26, 0.1, O, 0, 0.99, 0.0, -0.55).b(0.07, 0.2, 0.1, G, 0, 0.93, 0.13, -0.8);
    const fl = s => neu().b(0.08, 0.34, 0.34, R, s * 0.03, -0.14, 0.05).b(0.07, 0.12, 0.3, O, s * 0.035, -0.32, 0.12).b(0.06, 0.08, 0.24, G, s * 0.04, -0.4, 0.2), sch = neu().b(0.14, 0.07, 0.36, O, 0, 0, 0.16, 0.25).b(0.1, 0.06, 0.4, G, -0.14, 0.02, 0.18, 0.1, -0.3).b(0.1, 0.06, 0.4, G, 0.14, 0.02, 0.18, 0.1, 0.3).b(0.1, 0.08, 0.12, '#fff3a8', 0, -0.05, 0.36).b(0.1, 0.08, 0.1, '#ff5a2a', -0.2, 0.0, 0.38).b(0.1, 0.08, 0.1, '#ff5a2a', 0.2, 0.0, 0.38);
    return { k, t: [[kamm, [0, 0, 0], 'glut', 1], [fl(-1), [-0.22, 0.52, 0], 'fluegel', -1], [fl(1), [0.22, 0.52, 0], 'fluegel', 1], [sch, [0, 0.26, 0.2], 'glut', 1, 1]] };
  },
  blubbi() {
    const L = '#cbb4ff', H = '#efe6ff', M = '#ff4f9c', k = neu().b(0.4, 0.28, 0.56, L, 0, 0.24, 0.08).b(0.32, 0.1, 0.5, H, 0, 0.13, 0.04).b(0.6, 0.36, 0.4, L, 0, 0.5, -0.18).b(0.5, 0.12, 0.05, H, 0, 0.4, -0.37).b(0.22, 0.03, 0.03, '#7a4a9c', 0, 0.42, -0.4); paar(k, 0.03, 0.05, 0.03, '#7a4a9c', 0.12, 0.44, -0.4); augen(k, 0.21, 0.55, -0.385, 0.08); paar(k, 0.08, 0.05, 0.03, '#ff9cc8', 0.24, 0.45, -0.385);
    for (const z of [-0.12, 0.26]) paar(k, 0.16, 0.08, 0.13, '#b295f2', 0.23, 0.05, z, 0, 0.4); for (let i = 0; i < 4; i++) k.b(0.05, 0.12, 0.12, '#a583ee', 0, 0.42, 0.06 + i * 0.09);
    const kie = s => { const b = neu(); for (const [y, w] of [[0.12, 0.5], [0, 0.05], [-0.12, -0.4]]) b.b(0.26, 0.06, 0.06, M, s * 0.12, y * 1.1, 0, 0, 0, s * w).b(0.07, 0.12, 0.05, '#ff86bd', s * (0.24 - Math.abs(y) * 0.3), y * 1.1 + w * 0.13, 0.02); return b; }, sch = neu().b(0.12, 0.22, 0.28, L, 0, 0.02, 0.12).b(0.05, 0.3, 0.34, '#ff86bd', 0, 0.05, 0.2).b(0.08, 0.14, 0.16, L, 0, 0.02, 0.32);
    return { k, t: [[kie(-1), [-0.29, 0.56, -0.06], 'ohr', -1], [kie(1), [0.29, 0.56, -0.06], 'ohr', 1], [sch, [0, 0.25, 0.34], 'schwanz', 1]] };
  },
  quax() {
    const G = '#8ed62e', D = '#5fa51a', B = '#eaf7b0', k = neu().b(0.5, 0.34, 0.46, G, 0, 0.27, 0.02).b(0.36, 0.26, 0.05, B, 0, 0.25, -0.21).b(0.54, 0.26, 0.42, G, 0, 0.55, -0.04).b(0.5, 0.05, 0.05, '#3d7010', 0, 0.5, -0.24).b(0.44, 0.09, 0.05, B, 0, 0.44, -0.23); paar(k, 0.18, 0.18, 0.18, G, 0.17, 0.72, -0.12); paar(k, 0.13, 0.13, 0.03, W, 0.17, 0.73, -0.215); paar(k, 0.065, 0.09, 0.03, S, 0.16, 0.725, -0.23); paar(k, 0.05, 0.05, 0.03, '#ff9c8a', 0.22, 0.56, -0.255);
    paar(k, 0.16, 0.2, 0.3, D, 0.27, 0.14, 0.1); paar(k, 0.2, 0.05, 0.2, G, 0.25, 0.025, -0.14); k.b(0.56, 0.07, 0.46, '#fff', 0, 0.42, 0.03).b(0.54, 0.3, 0.07, '#d8283f', 0, 0.26, 0.27, 0.15).b(0.56, 0.06, 0.09, '#fff', 0, 0.1, 0.3); for (const x of [-0.18, 0, 0.18]) k.b(0.03, 0.05, 0.1, S, x, 0.1, 0.302);
    k.b(0.26, 0.08, 0.26, '#ffcf2e', 0, 0.74, 0.04); for (const [x, z] of [[-0.1, -0.07], [0.1, -0.07], [-0.1, 0.15], [0.1, 0.15], [0, 0.15], [0, -0.07]]) k.b(0.06, 0.1, 0.05, '#ffdd55', x, 0.82, z); k.b(0.05, 0.05, 0.03, '#e5384a', 0, 0.74, -0.1).b(0.05, 0.05, 0.03, '#4a8cff', 0, 0.74, 0.18);
    return { k, t: [] };
  },
  knut() {
    const B = '#a8713f', D = '#7f5029', H = '#c08a55', k = neu().b(0.46, 0.4, 0.62, B, 0, 0.36, 0.08).b(0.48, 0.1, 0.5, D, 0, 0.54, 0.1).b(0.4, 0.34, 0.36, B, 0, 0.66, -0.2).b(0.34, 0.28, 0.22, H, 0, 0.62, -0.44).b(0.2, 0.09, 0.04, '#4b2d18', 0, 0.71, -0.56).b(0.12, 0.03, 0.03, '#4b2d18', 0, 0.55, -0.56); for (const s of [-1, 1]) k.b(0.03, 0.05, 0.1, S, s * 0.205, 0.74, -0.27).b(0.032, 0.025, 0.12, D, s * 0.205, 0.78, -0.27); augen(k, 0.135, 0.755, -0.385, 0.06);
    paar(k, 0.1, 0.1, 0.07, D, 0.16, 0.86, -0.08); for (const z of [-0.14, 0.28]) paar(k, 0.14, 0.18, 0.15, D, 0.14, 0.09, z); k.b(0.12, 0.08, 0.05, D, 0, 0.42, 0.41);
    const frucht = neu().b(0.24, 0.2, 0.24, '#ff9416', 0, 0.1, 0).b(0.18, 0.26, 0.18, '#ffa833', 0, 0.1, 0).b(0.04, 0.07, 0.04, '#5a3a1a', 0, 0.25, 0).b(0.14, 0.03, 0.08, '#3fae3f', 0.08, 0.27, 0, 0, 0.4, 0.2);
    return { k, t: [[frucht, [0, 0.83, -0.2], 'frucht', 1]] };
  },
  mochi() {
    const k = neu().b(0.5, 0.42, 0.44, W, 0, 0.32, 0.03).b(0.54, 0.16, 0.47, '#24232b', 0, 0.47, 0.02).b(0.56, 0.42, 0.42, W, 0, 0.74, -0.04).b(0.22, 0.14, 0.06, '#f2f2f6', 0, 0.63, -0.27).b(0.09, 0.06, 0.05, S, 0, 0.675, -0.3); paar(k, 0.16, 0.16, 0.03, '#24232b', 0.15, 0.755, -0.255, 0, 0, -0.25); augen(k, 0.145, 0.765, -0.272, 0.07, '#0b0b10'); paar(k, 0.04, 0.045, 0.03, W, 0.15, 0.79, -0.29);
    paar(k, 0.17, 0.15, 0.13, '#24232b', 0.23, 0.98, 0.0); paar(k, 0.2, 0.14, 0.26, '#24232b', 0.16, 0.07, -0.06); k.b(0.14, 0.12, 0.08, W, 0, 0.24, 0.28); paar(k, 0.07, 0.05, 0.02, '#ffb3c4', 0.22, 0.64, -0.255);
    const arm = s => { const b = neu().b(0.14, 0.32, 0.17, '#24232b', s * 0.04, -0.13, 0); if (s > 0) b.b(0.05, 0.5, 0.05, '#6fbf3a', 0.05, -0.12, -0.12, 0.25).b(0.055, 0.03, 0.055, '#4f9a26', 0.05, -0.1, -0.12, 0.25).b(0.14, 0.03, 0.08, '#4fae2c', 0.12, 0.12, -0.06, 0, 0.3, 0.4).b(0.12, 0.03, 0.07, '#63c23a', -0.03, 0.08, -0.07, 0, -0.3, -0.4); return b; };
    return { k, t: [[arm(-1), [-0.27, 0.5, -0.02], 'arm', -1], [arm(1), [0.27, 0.5, -0.02], 'arm', 1]] };
  },
  resho() { // Rabe mit irakischem Tuch um den Hals, in einem Flügel ein Glas Çay, im anderen ein Shawarma
    const N = '#23232f', D = '#15151d', B = '#3d4a86', L = '#5a4a92', T1 = '#f4f1ea', T2 = '#17171d', k = neu().b(0.42, 0.46, 0.4, N, 0, 0.34, 0.02).b(0.34, 0.24, 0.05, '#30303f', 0, 0.26, -0.19).b(0.44, 0.34, 0.4, N, 0, 0.74, -0.02);
    k.b(0.15, 0.12, 0.2, '#4a4a55', 0, 0.74, -0.3).b(0.12, 0.08, 0.12, '#3a3a45', 0, 0.72, -0.44).b(0.13, 0.05, 0.16, '#2c2c35', 0, 0.655, -0.28); paar(k, 0.13, 0.13, 0.03, '#ffe9a8', 0.13, 0.795, -0.225); paar(k, 0.06, 0.09, 0.03, S, 0.115, 0.785, -0.24); paar(k, 0.025, 0.03, 0.03, W, 0.135, 0.815, -0.247); paar(k, 0.17, 0.05, 0.05, D, 0.13, 0.865, -0.24, 0, 0, 0.3);
    k.b(0.34, 0.05, 0.32, D, 0, 0.93, 0).b(0.07, 0.15, 0.1, N, 0, 0.99, -0.06, 0.5).b(0.06, 0.13, 0.1, B, -0.09, 0.97, 0.02, 0.7, 0, 0.25).b(0.06, 0.13, 0.1, L, 0.09, 0.97, 0.03, 0.7, 0, -0.25); // zerzauster Schopf
    // Tuch: weiß mit schwarzem Gittermuster, vorn und hinten ein Zipfel
    k.b(0.52, 0.13, 0.49, T1, 0, 0.545, 0).b(0.48, 0.06, 0.45, T1, 0, 0.63, 0).b(0.36, 0.1, 0.05, T1, 0, 0.45, -0.235).b(0.22, 0.09, 0.05, T1, 0, 0.36, -0.235).b(0.09, 0.07, 0.05, T1, 0, 0.29, -0.235).b(0.34, 0.1, 0.05, T1, 0, 0.45, 0.235).b(0.18, 0.09, 0.05, T1, 0, 0.36, 0.235);
    for (const s of [-1, 1]) { for (let x = -2; x <= 2; x++) k.b(0.05, 0.05, 0.02, T2, x * 0.1, 0.575, s * 0.24).b(0.05, 0.05, 0.02, T2, x * 0.1 * 0.98 + (x < 2 ? 0.05 : -0.45), 0.52, s * 0.24).b(0.02, 0.05, 0.05, T2, s * 0.256, 0.575, x * 0.095).b(0.02, 0.05, 0.05, T2, s * 0.256, 0.52, x * 0.095 + (x < 2 ? 0.047 : -0.42)); for (const [x, y] of [[-0.12, 0.45], [-0.04, 0.45], [0.04, 0.45], [0.12, 0.45], [-0.06, 0.37], [0.02, 0.37]]) k.b(0.045, 0.045, 0.02, T2, x + 0.01, y, s * 0.256); }
    for (const x of [-0.14, -0.07, 0, 0.07, 0.14]) k.b(0.025, 0.07, 0.03, x ? T2 : T1, x, 0.385 - (0.14 - Math.abs(x)) * 0.95, -0.24); // Fransen
    paar(k, 0.13, 0.05, 0.2, '#4a4a55', 0.11, 0.03, -0.06); const sch = neu(); for (const x of [-1, 0, 1]) sch.b(0.14, 0.06, 0.38 - Math.abs(x) * 0.05, x ? N : D, x * 0.1, -Math.abs(x) * 0.02, 0.18, 0.25, x * 0.28).b(0.1, 0.03, 0.12, x ? B : L, x * 0.15, 0.01 - Math.abs(x) * 0.02, 0.28, 0.25, x * 0.28);
    const fl = s => neu().b(0.08, 0.34, 0.34, N, s * 0.03, -0.15, 0.04).b(0.07, 0.12, 0.26, D, s * 0.03, -0.32, 0.12).b(0.09, 0.1, 0.24, N, s * 0.05, -0.25, -0.16).b(0.03, 0.07, 0.28, B, s * 0.075, -0.08, 0.05).b(0.03, 0.06, 0.24, L, s * 0.075, -0.17, 0.08).b(0.03, 0.05, 0.2, B, s * 0.075, -0.27, 0.12);
    const cay = neu().b(0.24, 0.03, 0.24, W, 0, 0, 0).b(0.25, 0.012, 0.1, '#d42f3c', 0, 0.004, 0).b(0.13, 0.05, 0.13, '#e8762a', 0, 0.045, 0).b(0.1, 0.05, 0.1, '#c8481a', 0, 0.09, 0).b(0.14, 0.09, 0.14, '#b83a14', 0, 0.155, 0).b(0.15, 0.03, 0.15, '#e9f6fb', 0, 0.21, 0).b(0.11, 0.012, 0.11, '#a83210', 0, 0.226, 0).b(0.05, 0.035, 0.05, W, 0.085, 0.03, -0.075);
    const wrap = neu().b(0.17, 0.2, 0.17, '#f3efe6', 0, 0, 0).b(0.175, 0.04, 0.175, '#d42f3c', 0, -0.03, 0).b(0.12, 0.06, 0.12, '#e2dccd', 0, -0.12, 0).b(0.15, 0.16, 0.15, '#e6b877', 0, 0.16, 0).b(0.155, 0.03, 0.155, '#c98f4c', 0, 0.13, 0).b(0.07, 0.07, 0.07, '#8a4a22', -0.03, 0.26, 0.02).b(0.06, 0.06, 0.06, '#a85c2c', 0.035, 0.255, -0.03).b(0.05, 0.06, 0.05, '#5fb83a', 0.04, 0.26, 0.04).b(0.05, 0.05, 0.05, '#e5384a', -0.035, 0.255, -0.045).b(0.04, 0.04, 0.04, '#fffbe8', 0, 0.285, 0);
    const dampf = () => neu().b(0.055, 0.055, 0.055, W, 0, 0, 0);
    return { k, t: [[fl(-1), [-0.24, 0.54, 0], 'fluegel', -1], [fl(1), [0.24, 0.54, 0], 'fluegel', 1], [sch, [0, 0.24, 0.18], 'schwanz', 1], [cay, [-0.34, 0.3, -0.26], 'halt', -1], [wrap, [0.34, 0.36, -0.27], 'halt', 1, 0.3], ...[0, 1].map(i => [dampf(), [-0.34, 0.56, -0.26], 'rauch', -1, i / 2])] };
  },
  kurt() { // Wolf: rechts die Zigarette, links die Gebetskette (Tespih)
    const G = '#7d8796', D = '#59616f', H = '#d9dee6', k = neu().b(0.46, 0.44, 0.42, G, 0, 0.34, 0.02).b(0.3, 0.36, 0.05, H, 0, 0.35, -0.2).b(0.5, 0.36, 0.4, G, 0, 0.74, -0.04).b(0.44, 0.07, 0.34, D, 0, 0.91, 0.0).b(0.26, 0.17, 0.2, H, 0, 0.64, -0.32).b(0.2, 0.05, 0.2, G, 0, 0.74, -0.32).b(0.1, 0.08, 0.06, S, 0, 0.72, -0.43).b(0.15, 0.025, 0.03, '#4a3038', 0.03, 0.6, -0.425);
    augen(k, 0.155, 0.785, -0.25, 0.085, '#3a2a12'); paar(k, 0.13, 0.055, 0.045, D, 0.155, 0.835, -0.25); paar(k, 0.12, 0.2, 0.2, H, 0.25, 0.62, -0.08); k.b(0.54, 0.1, 0.46, D, 0, 0.54, 0.02); paar(k, 0.09, 0.4, 0.05, '#2f4a3c', 0.17, 0.34, -0.225); k.b(0.5, 0.36, 0.06, '#2f4a3c', 0, 0.34, 0.23).b(0.3, 0.05, 0.03, '#ffc93a', 0, 0.38, 0.265); paar(k, 0.19, 0.12, 0.26, D, 0.13, 0.06, -0.05);
    const ohr = () => neu().b(0.16, 0.12, 0.1, G, 0, 0.05, 0).b(0.11, 0.09, 0.09, G, 0, 0.14, 0).b(0.06, 0.07, 0.08, D, 0, 0.21, 0).b(0.08, 0.1, 0.02, '#e7b9b9', 0, 0.07, -0.05), sch = neu().b(0.16, 0.16, 0.22, D, 0, 0, 0.08).b(0.24, 0.24, 0.26, G, 0, 0.02, 0.26).b(0.16, 0.16, 0.14, H, 0, 0.04, 0.43);
    const arm = s => { const b = neu().b(0.15, 0.3, 0.18, G, s * 0.05, -0.12, 0).b(0.16, 0.13, 0.19, D, s * 0.06, -0.3, -0.02); if (s > 0) b.b(0.055, 0.055, 0.2, W, 0.09, -0.29, -0.2).b(0.057, 0.057, 0.07, '#e8963c', 0.09, -0.29, -0.12); return b; };
    const kette = neu(), n = 13; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; kette.b(0.062, 0.062, 0.062, i % 4 === 0 ? '#ffd76a' : '#c2481f', Math.sin(a) * 0.03, -0.16 + Math.cos(a) * 0.16, Math.sin(a) * 0.12); } kette.b(0.05, 0.1, 0.05, '#ffd76a', 0, -0.38, 0).b(0.07, 0.11, 0.07, '#7a1f2a', 0, -0.47, 0);
    const rauch = () => neu().b(0.09, 0.09, 0.09, '#f2f4f8', 0, 0, 0).b(0.06, 0.06, 0.06, '#dde2ea', 0.05, 0.05, 0.02);
    return { k, t: [[ohr(), [-0.16, 0.9, -0.02], 'ohr', -1], [ohr(), [0.16, 0.9, -0.02], 'ohr', 1], [sch, [0, 0.26, 0.24], 'schwanz', 1], [arm(-1), [-0.26, 0.54, -0.02], 'arm', -1], [arm(1), [0.26, 0.54, -0.02], 'arm', 1], [neu().b(0.062, 0.062, 0.05, '#ff5a1e', 0.09, -0.29, -0.31), [0.26, 0.54, -0.02], 'arm', 1, 1], [kette, [-0.36, 0.28, -0.14], 'kette', -1], ...[0, 1, 2].map(i => [rauch(), [0.36, 0.5, -0.32], 'rauch', 1, i / 3])] };
  },
  schoki() { // Tafel Schokolade namens Dilek: hinten die Stückchen, vorn das Lächeln, unten rosa Papier mit Goldrand
    const C = '#7a4424', H = '#94562f', D = '#5a2f17', R = '#ff6f9f', k = neu().b(0.62, 0.5, 0.22, C, 0, 0.71, 0).b(0.68, 0.34, 0.27, R, 0, 0.3, 0).b(0.7, 0.05, 0.29, '#ffd45e', 0, 0.485, 0).b(0.66, 0.03, 0.25, '#fff0c0', 0, 0.52, 0);
    for (const x of [-0.205, 0, 0.205]) { for (const y of [0.63, 0.83]) k.b(0.175, 0.165, 0.05, H, x, y, 0.125).b(0.12, 0.11, 0.02, '#a8663a', x, y, 0.155); k.b(0.175, 0.05, 0.17, H, x, 0.975, 0); } k.b(0.6, 0.45, 0.02, H, 0, 0.75, -0.115);
    augen(k, 0.15, 0.82, -0.135, 0.105); paar(k, 0.1, 0.06, 0.02, '#ff8fb0', 0.225, 0.7, -0.13); for (const [x, y] of [[-0.1, 0.71], [-0.065, 0.675], [0, 0.66], [0.065, 0.675], [0.1, 0.71]]) k.b(0.055, 0.04, 0.02, '#3a1a0c', x, y, -0.13); k.b(0.09, 0.03, 0.02, '#ff5a7a', 0, 0.685, -0.128);
    herzform(k, '#ffffff', 0, 0.31, -0.145, 0.05); herzform(k, '#ffffff', 0, 0.31, 0.145, 0.05); paar(k, 0.17, 0.1, 0.24, D, 0.15, 0.05, -0.04);
    const L = '#8e5bd6', M = '#6f3fb5', O = '#ffd45e', tasche = neu().b(0.3, 0.19, 0.13, L, 0.18, -0.2, 0).b(0.26, 0.04, 0.11, L, 0.18, -0.09, 0).b(0.31, 0.09, 0.14, M, 0.18, -0.13, 0).b(0.32, 0.03, 0.15, M, 0.18, -0.29, 0).b(0.07, 0.07, 0.17, O, 0.18, -0.17, 0).b(0.03, 0.15, 0.03, O, 0.09, 0, 0).b(0.03, 0.15, 0.03, O, 0.27, 0, 0).b(0.21, 0.03, 0.03, O, 0.18, 0.08, 0);
    const arm = s => neu().b(0.09, 0.26, 0.12, D, s * 0.03, -0.11, 0).b(0.1, 0.09, 0.13, C, s * 0.03, -0.25, 0);
    return { k, t: [[arm(-1), [-0.35, 0.6, 0], 'arm', -1], [arm(1), [0.35, 0.6, 0], 'arm', 1], [tasche, [0.34, 0.36, -0.04], 'halt', 1], ...[0, 1, 2, 3, 4].map(i => [herzform(neu(), i % 2 ? '#ff4f7f' : '#ff9cc0', 0, 0, 0, i % 2 ? 0.045 : 0.035), [0, 0.6, 0], 'herz', 1, i / 5])] };
  },
  demet() { // Cupcake: hellblaues Förmchen mit Falten, rosa Sahne in Stufen, Streusel und Kirsche
    const F = '#6db7ff', D = '#3f8fe8', R = '#ff9ccb', H = '#ffc4e0', k = neu().b(0.5, 0.12, 0.44, D, 0, 0.13, 0).b(0.56, 0.14, 0.5, F, 0, 0.25, 0).b(0.62, 0.16, 0.56, F, 0, 0.39, 0).b(0.66, 0.04, 0.6, '#d9eeff', 0, 0.485, 0).b(0.62, 0.06, 0.56, '#d99a55', 0, 0.52, 0);
    for (let i = -2; i <= 2; i++) k.b(0.045, 0.27, 0.02, D, i * 0.125, 0.325, 0.281).b(0.02, 0.27, 0.045, D, 0.311, 0.325, i * 0.11).b(0.02, 0.27, 0.045, D, -0.311, 0.325, i * 0.11);
    k.b(0.74, 0.14, 0.68, R, 0, 0.6, 0).b(0.62, 0.06, 0.56, H, 0, 0.69, 0).b(0.56, 0.13, 0.52, R, 0.01, 0.76, 0).b(0.44, 0.06, 0.4, H, 0, 0.845, 0).b(0.38, 0.12, 0.34, R, -0.01, 0.91, 0).b(0.22, 0.08, 0.2, H, 0, 0.99, 0);
    const S2 = ['#ffe14a', '#4fd0ff', '#ffffff', '#8be04e', '#b98cff']; [[-0.28, 0.62, 0.345], [0.1, 0.59, 0.345], [0.29, 0.63, 0.345], [-0.1, 0.77, 0.265], [0.18, 0.75, 0.265], [0.05, 0.92, 0.175], [-0.25, 0.62, -0.345], [0.24, 0.6, -0.345], [0.02, 0.63, -0.345], [-0.14, 0.77, -0.265], [0.17, 0.78, -0.265], [-0.07, 0.92, -0.175]].forEach(([x, y, z], i) => k.b(0.085, 0.032, 0.025, S2[i % 5], x, y, z, 0, 0, i * 1.1)); for (const s of [-1, 1]) [[0.6, -0.2], [0.63, 0.12], [0.77, -0.04]].forEach(([y, z], i) => k.b(0.025, 0.032, 0.085, S2[(i * 2 + s + 5) % 5], s * (y > 0.7 ? 0.295 : 0.375), y, z, i, 0, 0));
    augen(k, 0.14, 0.39, -0.29, 0.095); paar(k, 0.09, 0.05, 0.02, '#ff8fb8', 0.235, 0.3, -0.285); for (const [x, y] of [[-0.06, 0.3], [0, 0.275], [0.06, 0.3]]) k.b(0.055, 0.035, 0.02, '#27498c', x, y, -0.287); paar(k, 0.15, 0.08, 0.22, '#27498c', 0.12, 0.04, -0.04);
    const arm = s => neu().b(0.08, 0.2, 0.1, D, s * 0.03, -0.08, 0).b(0.09, 0.08, 0.11, '#ffffff', s * 0.03, -0.2, 0);
    return { k, t: [[arm(-1), [-0.32, 0.4, 0], 'arm', -1], [arm(1), [0.32, 0.4, 0], 'arm', 1], [kirsche(), [0, 1.03, 0], 'frucht', 1]] };
  }
};
/* Der Blitz für Kurt: zwei Zacken im Wechsel, weiße Augen für die verkohlte Figur, am Ende ein Häufchen Asche mit Tespih */
export const KOHLE = new T.MeshLambertMaterial({ color: '#1c1b20' });
export function blitz() {
  const zack = saat => { const b = neu(); let p = [0, 0, 0]; for (let i = 1; i <= 9; i++) { const n = [i === 9 ? 0.6 : Math.sin(i * 2.4 + saat) * 0.75, i * 1.5, Math.cos(i * 1.7 + saat) * 0.3]; b.stab(p, n, 0.15, '#cfe6ff').stab(p, n, 0.08, '#ffffff'); if (i % 3 === 1) b.stab(n, [n[0] + (i % 2 ? 1.2 : -1.2), n[1] - 1.3, n[2]], 0.06, '#9fc8ff'); p = n; } return new T.Mesh(b.netz(STOFF.licht).geometry, STOFF.licht); };
  const g = new T.Group(), zacken = [zack(0.4), zack(2.6)], aug = new T.Mesh(augen(neu(), 0.155, 0.785, -0.275, 0.12, '#ffffff').netz(KLOTZ).geometry, KLOTZ), h = neu().b(0.7, 0.1, 0.55, '#2b2a30', 0, 0.05, 0).b(0.46, 0.1, 0.36, '#3a3940', 0.03, 0.14, 0).b(0.2, 0.08, 0.18, '#4b4a52', 0, 0.22, 0); for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * PI; h.b(0.06, 0.06, 0.06, i % 4 ? '#c2481f' : '#ffd76a', 0.46 + Math.sin(a) * 0.15, 0.04, 0.2 + Math.cos(a) * 0.13); } h.b(0.2, 0.05, 0.05, W, -0.05, 0.27, 0.05, 0, 0.5, 0.15).b(0.05, 0.055, 0.055, '#ff5a1e', -0.155, 0.255, 0);
  const asche = new T.Mesh(h.netz(KLOTZ).geometry, KLOTZ); asche.castShadow = true; g.add(...zacken, asche); return { g, zacken, aug, asche, weg() { for (const n of [...zacken, aug, asche]) n.geometry.dispose(); g.removeFromParent(); aug.removeFromParent(); } };
}
/* Der Riss unter Cupcake Demet: liegt flach auf dem Boden (y = 0), Länge in x. Man schaut von +z hinein, deshalb sieht man an der hinteren Kante die Erde. Wer darunter sinkt, ist verschwunden. wasser = Loch im Fluss */
export function riss(wasser) {
  const [A, B, C, R] = wasser ? ['#2b86c4', '#1b5f97', '#0a2338', '#e6f8ff'] : ['#8a5a34', '#5a3820', '#140b08', '#a87a4c'], b = neu(), T2 = [0.05, 0.12, 0.24, 0.34, 0.4, 0.42, 0.38, 0.42, 0.33, 0.25, 0.13, 0.05], Z2 = [0.1, 0.02, 0.07, -0.02, 0.03, -0.01, 0.03, -0.03, 0.03, -0.05, 0.02, -0.06];
  T2.forEach((h, i) => { const x = (i - 5.5) * 0.2, z = Z2[i], w = 0.205; b.b(w, 0.012, h * 2, C, x, 0.006, z); if (h > 0.1) b.b(w, 0.012, h * 0.42, A, x, 0.012, z - h * 0.79).b(w, 0.012, h * 0.3, B, x, 0.012, z - h * 0.44); if (h > 0.2) for (const s of [-1, 1]) b.b(0.1 + (i * 37 % 5) * 0.025, 0.05 + (i * 13 % 3) * 0.025, 0.07, R, x + (i % 2 ? 0.04 : -0.04), 0.025, z + s * (h + 0.03), 0, i * 0.9, 0); });
  for (const [x, z, l, w] of [[-0.75, 0.24, 0.34, 0.7], [0.62, -0.32, 0.36, 0.8], [0.85, 0.16, 0.3, -0.6], [-0.6, -0.27, 0.3, -0.8]]) b.b(l, 0.012, 0.035, C, x, 0.006, z, 0, w, 0);
  const n = new T.Mesh(b.netz(KLOTZ).geometry, KLOTZ), k = new T.Mesh(kirsche().netz(KLOTZ).geometry, KLOTZ), g = new T.Group(); n.receiveShadow = true; k.castShadow = true; g.add(n, k); return { g, spalt: n, kirsche: k, weg() { n.geometry.dispose(); k.geometry.dispose(); g.removeFromParent(); } };
}
/* Der Bär, der Schokolade Dilek frisst: vorn ist -z. arme heben sich beim Fressen, bauch wird dicker */
export function baer() {
  const B = '#8a5a34', D = '#6b4224', H = '#d9a870', mach = (q, o = [0, 0, 0]) => { const n = new T.Mesh(q.netz(KLOTZ).geometry, KLOTZ); n.castShadow = true; n.position.set(...o); return n; }, k = neu().b(1.05, 0.85, 0.8, B, 0, 0.72, 0.05).b(0.95, 0.3, 0.75, D, 0, 1.12, 0.06).b(0.2, 0.2, 0.12, D, 0, 0.5, 0.48); paar(k, 0.36, 0.34, 0.46, D, 0.28, 0.17, -0.03); paar(k, 0.3, 0.06, 0.1, H, 0.28, 0.1, -0.28);
  const kopf = neu().b(0.86, 0.66, 0.66, B, 0, 0.33, 0).b(0.44, 0.3, 0.26, H, 0, 0.2, -0.42).b(0.17, 0.12, 0.08, S, 0, 0.31, -0.56).b(0.24, 0.05, 0.03, '#4a2414', 0, 0.12, -0.555); paar(kopf, 0.24, 0.22, 0.16, B, 0.34, 0.7, 0.05); paar(kopf, 0.13, 0.12, 0.04, H, 0.34, 0.69, -0.045); augen(kopf, 0.22, 0.42, -0.345, 0.1); paar(kopf, 0.16, 0.05, 0.05, D, 0.22, 0.53, -0.34, 0, 0, -0.15);
  const arm = s => mach(neu().b(0.26, 0.56, 0.3, B, 0, -0.2, 0).b(0.28, 0.16, 0.32, D, 0, -0.46, 0).b(0.2, 0.05, 0.05, '#f3e6d0', 0, -0.52, -0.16), [s * 0.6, 1.08, -0.08]);
  const g = new T.Group(), K = mach(k), A = [arm(-1), arm(1)], F = mach(kopf, [0, 1.2, -0.05]), P = mach(neu().b(0.66, 0.6, 0.1, H, 0, 0, 0), [0, 0.7, -0.36]); g.add(K, F, P, ...A); return { g, kopf: F, bauch: P, arme: A, weg() { for (const n of [K, F, P, ...A]) n.geometry.dispose(); g.removeFromParent(); } };
}
/* Reshos Klavier: Flügel mit Tasten zur Kamera (+z), Deckel und Beine extra, dazu ein Glas Çay, das heil bleibt */
export function klavier() {
  const K = '#16161c', H = '#2a2a34', G = '#c9a24a', b = neu(), mach = (q, o = [0, 0, 0]) => { const n = new T.Mesh(q.netz(KLOTZ).geometry, KLOTZ); n.castShadow = n.receiveShadow = true; n.position.set(...o); return n; };
  b.b(1.44, 0.26, 0.62, K, 0, 0.5, 0.12).b(1.02, 0.26, 0.34, K, -0.21, 0.5, -0.34).b(0.74, 0.26, 0.2, K, -0.35, 0.5, -0.6).b(1.46, 0.03, 0.64, H, 0, 0.375, 0.12).b(1.34, 0.02, 0.5, G, 0, 0.625, 0.12).b(0.92, 0.02, 0.3, G, -0.21, 0.625, -0.36);
  b.b(1.44, 0.1, 0.26, K, 0, 0.42, 0.52); for (const s of [-1, 1]) b.b(0.08, 0.17, 0.26, K, s * 0.68, 0.53, 0.52); for (let i = 0; i < 14; i++) { const x = -0.585 + i * 0.09; b.b(0.08, 0.05, 0.22, '#fdfbf4', x, 0.49, 0.53); if (![2, 6, 9, 13].includes(i)) b.b(0.045, 0.05, 0.13, '#101014', x + 0.045, 0.525, 0.49); }
  const deckel = neu().b(1.46, 0.045, 0.64, K, 0.73, 0, 0.12).b(1.04, 0.045, 0.34, K, 0.52, 0, -0.35).b(0.76, 0.045, 0.2, K, 0.38, 0, -0.61).b(1.3, 0.01, 0.05, H, 0.73, 0.026, 0.3), beine = neu(); for (const [x, z] of [[-0.6, 0.34], [0.6, 0.34], [-0.4, -0.52]]) beine.b(0.12, 0.38, 0.12, K, x, 0.19, z).b(0.08, 0.05, 0.08, G, x, 0.02, z);
  const cay = neu().b(0.26, 0.03, 0.26, W, 0, 0.02, 0).b(0.14, 0.05, 0.14, '#e8762a', 0, 0.065, 0).b(0.11, 0.05, 0.11, '#c8481a', 0, 0.11, 0).b(0.15, 0.1, 0.15, '#b83a14', 0, 0.18, 0).b(0.16, 0.03, 0.16, '#e9f6fb', 0, 0.24, 0).b(0.12, 0.012, 0.12, '#a83210', 0, 0.257, 0);
  const g = new T.Group(), D = mach(deckel, [-0.73, 0.655, 0]), B = mach(beine), C = mach(cay), k = mach(b); g.add(k, D, B); C.visible = false; return { g, deckel: D, beine: B, cay: C, weg() { for (const n of [k, D, B, C]) n.geometry.dispose(); g.removeFromParent(); C.removeFromParent(); } };
}
const lager = new Map();
export function figurenWeg() { for (const F of lager.values()) { F.k.dispose(); F.t.forEach(t => t.g.dispose()); } lager.clear(); KLOTZ.dispose(); }
/* Klötze nur einmal zusammenfügen, danach teilen sich alle Figuren dieselbe Form */
function formen(id) {
  if (!lager.has(id)) { const p = PLAN[id](), g = (b, m) => { const n = b.netz(m); return n.geometry; }; lager.set(id, { k: g(p.k), t: p.t.map(([b, o, art, s, q]) => ({ g: g(b), o, art, s, q })) }); }
  return lager.get(id);
}
/* Figur: g steht auf dem Feld, koerper wird gestaucht und gedreht. geist = leicht durchsichtig für die Mitspieler */
export function figur(id, geist = false) {
  const F = formen(id), stoff = geist ? new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.62 }) : KLOTZ, glut = geist ? stoff : STOFF.licht, koerper = new T.Group(), g = new T.Group(), netz = (q, m) => { const n = new T.Mesh(q, m); n.castShadow = true; return n; };
  koerper.add(netz(F.k, stoff)); const teile = F.t.map(({ g: q, o, art, s, q: r }) => { const n = netz(q, art === 'glut' || art === 'arm' && r ? glut : stoff); n.position.set(...o); koerper.add(n); return { n, art, s, r, y: o[1] }; });
  g.add(koerper); return { id, g, koerper, teile, geist, weg() { if (geist) stoff.dispose(); g.removeFromParent(); } };
}
/* Bewegung: h = Höhe im Sprung 0 bis 1, seit = Sekunden seit der Landung, t = Uhr. Jede Figur wartet auf ihre Art. */
export function pose(f, h, seit, t) {
  const K = f.koerper, wart = Math.min(1, Math.max(0, seit - 0.4)), dick = f.id === 'bommel' ? 1.5 : 1, federt = seit < 0.26 ? Math.sin(seit / 0.26 * PI) * (1 - seit / 0.26) * 0.42 * dick : 0; let y = 1 + h * 0.14 - federt, rz = 0, rx = 0, hoch = 0, bausch = 1;
  if (f.id === 'watschel') rz = Math.sin(t * 7) * 0.12 * wart; else if (f.id === 'bommel') y += Math.sin(t * 3) * 0.035 * wart; else if (f.id === 'mochi') rx = wart * Math.max(0, Math.sin(t * 0.9)) * -0.16; else if (f.id === 'seker') hoch = Math.abs(Math.sin(t * 6)) * 0.05 * wart * (Math.sin(t * 1.3) > 0 ? 1 : 0); else if (f.id === 'pamuk') { const b = Math.max(0, Math.sin(t * 1.5)) ** 3 * wart; bausch = 1 + b * 0.17 + b * Math.sin(t * 38) * 0.02; } else if (f.id === 'yumus') { rz = Math.sin(t * 4.2) * 0.15 * wart; hoch = Math.abs(Math.sin(t * 4.2)) * 0.05 * wart; } else if (f.id === 'kurt') { rx = -0.07 * wart; rz = Math.sin(t * 1.4) * 0.035 * wart; } else if (f.id === 'schoki') { rz = Math.sin(t * 3) * 0.09 * wart; hoch = Math.abs(Math.sin(t * 3)) * 0.05 * wart; } else if (f.id === 'resho') { rz = Math.sin(t * 2.6) * 0.07 * wart; rx = Math.max(0, Math.sin(t * 5.2)) * -0.08 * wart; } else if (f.id === 'quax') y += Math.max(0, Math.sin(t * 5)) * 0.07 * wart; else y += Math.sin(t * 4) * 0.018 * wart;
  K.scale.set(bausch / Math.sqrt(y), y * (0.5 + bausch / 2), bausch / Math.sqrt(y)); K.rotation.set(rx, 0, rz); K.position.y = hoch;
  for (const q of f.teile) {
    const r = q.n.rotation;
    if (q.art === 'ohr') { r.x = -h * 0.9 + federt * 1.6 + (f.id === 'yusuf' ? Math.max(0, Math.sin(t * 2.3 + q.s)) * 0.32 * wart : 0); r.z = -q.s * (0.12 + h * 0.2) + (f.id === 'blubbi' ? Math.sin(t * 3) * 0.12 * q.s : 0); }
    else if (q.art === 'fluegel') r.z = q.s * ((q.r || 0) + (h > 0 ? 1.15 + Math.sin(t * 46) * 0.75 : f.id === 'watschel' ? 0.25 + Math.sin(t * 7) * 0.12 * wart : f.id === 'funkel' ? Math.sin(t * 4) * 0.14 : 0.06 + Math.max(0, Math.sin(t * 1.7)) * Math.abs(Math.sin(t * 24)) * 0.35 * wart));
    else if (q.art === 'arm') { r.z = q.s * (0.08 + h * 1.5); r.x = f.id === 'mochi' && q.s > 0 ? -0.3 - wart * 0.25 : f.id === 'kurt' && q.s > 0 ? 0.55 : 0; }
    else if (q.art === 'kette') { r.y = 0.95; r.x = Math.sin(t * 3.2) * 0.42 * (1 - h) - h * 0.9; r.z = -h * 0.5; q.n.position.y = q.y + h * 0.16; }
    else if (q.art === 'halt') { q.n.position.set(q.s * (0.34 + h * 0.2), q.y + h * 0.16 + (q.s > 0 ? Math.max(0, Math.sin(t * 1.1)) * 0.05 * wart : 0), q.n.position.z); r.x = (q.r || 0) * -1; r.z = q.r ? -0.2 : 0; }
    else if (q.art === 'herz') { const w = t * 1.5 + q.r * 2 * PI, u = (t * 0.35 + q.r * 2) % 1; q.n.position.set(Math.sin(w) * 0.6, 0.35 + u * 0.95, Math.cos(w) * 0.42); q.n.scale.setScalar(Math.max(0.01, Math.sin(u * PI)) * 1.15); r.y = Math.sin(t * 2 + q.r * 9) * 0.5; }
    else if (q.art === 'rauch') { const u = (t * 0.45 + q.r) % 1, g = h ? 0 : Math.sin(u * PI) * (0.6 + u * 0.8); q.n.visible = g > 0.05; q.n.scale.setScalar(Math.max(0.05, g)); q.n.position.y = q.y + u * 0.6; r.y = u * 2; }
    else if (q.art === 'schwanz') { r.y = Math.sin(t * (h ? 20 : 5)) * 0.24; r.x = -h * 0.5; }
    else if (q.art === 'frucht') { q.n.position.y = q.y + h * 0.2 + federt * 0.12; r.y = t * 0.5; }
    else if (q.art === 'glut') { const s = 1 + Math.sin(t * 17) * 0.05 + Math.sin(t * 29) * 0.03; q.n.scale.set(1, s, s); if (q.r) r.x = Math.sin(t * 5) * 0.09 - h * 0.4; }
  }
}
