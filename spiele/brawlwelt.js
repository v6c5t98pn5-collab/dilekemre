/* Bühnen des Federkampfs: gemalte Ebenen, die sich unterschiedlich schnell bewegen */
import { BUEHNEN } from '../regeln/brawl.js';
import { KONTUR } from './brawlfigur.js';

const S = Math.sin, C = Math.cos;
function zufall(a) { return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
const bild = (w, h, mal) => { const c = document.createElement('canvas'); c.width = w; c.height = h; mal(c.getContext('2d'), w, h); return c; };
const verlauf = (x, y0, y1, ...f) => { const g = x.createLinearGradient(0, y0, 0, y1); f.forEach((c, i) => g.addColorStop(i / (f.length - 1), c)); return g; };
const R = (x, f, a, b, w, h) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
const vieleck = (x, f, p, k = 0) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); x.fillStyle = f; x.fill(); if (k) { x.strokeStyle = KONTUR; x.lineWidth = k; x.lineJoin = 'round'; x.stroke(); } };
function wolke(x, a, b, s, f, f2) { for (const [c, d] of [[f2, 5], [f, 0]]) { x.fillStyle = c; x.beginPath(); for (const [u, v, r] of [[-50, 0, 24], [-22, -16, 30], [14, -24, 36], [48, -6, 26], [0, 4, 30], [72, 4, 16], [-74, 5, 14]]) { x.moveTo(a + u * s + r * s, b + (v + d) * s); x.arc(a + u * s, b + (v + d) * s, r * s, 0, 7); } x.fill(); } }

/* Stimmung je Bühne: Himmel oben nach unten, Wolken [hell, Schatten], Stadt in drei Tiefen, Dunst unten, Bretter [Holz, Kante, Fuge, Zierde] */
const THEMA = {
  schloss: { himmel: ['#2f7fd6', '#7cc6f5', '#ffe9b8', '#ffc98a'], wolke: ['#ffffff', '#cfe6f7'], stadt: ['#a9cfe6', '#86b3d4', '#6c9cc0'], dunst: '#ffffff44', hoch: 340, grund: ['#4f9a4e', '#a9d98a'], brett: ['#a5683a', '#d99a5a', '#7a4524', '#ffcf33'] },
  funkturm: { nacht: true, himmel: ['#120f3a', '#3b2a7a', '#b0468c', '#ff9a5e'], wolke: ['#7a55a8', '#5a3f8f'], stadt: ['#5a3580', '#3a2566', '#2b1c52'], dunst: '#ff8ab855', brett: ['#5b4fa6', '#a99bf0', '#3d3470', '#ffcf33'] },
  tor: { nacht: true, himmel: ['#071437', '#123a6e', '#1f7a94', '#f2b866'], wolke: ['#2f5f8a', '#1f466e'], stadt: ['#1d4a72', '#143658', '#0e2844'], dunst: '#ffcf7a33', hoch: 300, grund: ['#7a5a3a', '#3a3050'], brett: ['#c9b48a', '#f4e6c0', '#8a744c', '#4fc8a8'] },
  spree: { himmel: ['#1f9fe0', '#6fd3f2', '#c9f3ee', '#f4fbe0'], wolke: ['#ffffff', '#c4ecf4'], stadt: ['#a8dbe4', '#7fc0cf', '#5fa6ba'], dunst: '#e8fff855', hoch: 210, grund: ['#2aa3c8', '#1c86b4'], brett: ['#8a5a34', '#c98d56', '#5c391f', '#ff5a5f'] },
  uebung: { himmel: ['#bfeee0', '#e6fbf2', '#fff3da', '#ffe3bf'], wolke: null, stadt: null, dunst: '#ffffff00', brett: ['#4fb8a4', '#9ae6d4', '#2f8a78', '#ffd33d'] }
};
/* Himmel für Tag (Schloss, Spree) und Nacht (Funkturm, Tor) */
function himmel(id) {
  return bild(1280, 720, (x, w, h) => {
    const z = zufall(77), { nacht, himmel: farben, wolke: w0 } = THEMA[id], [wa, wb] = w0 || []; R(x, verlauf(x, 0, h, ...farben), 0, 0, w, h);
    if (nacht) { for (let i = 0; i < 170; i++) { x.globalAlpha = 0.3 + z() * 0.7; R(x, '#fff', z() * w, z() * h * 0.55, 1 + z() * 2, 1 + z() * 2); } x.globalAlpha = 1; x.fillStyle = '#fff3c9'; x.beginPath(); x.arc(980, 150, 74, 0, 7); x.fill(); x.fillStyle = '#efd9a0'; for (const [a, b, r] of [[955, 130, 14], [1005, 175, 19], [995, 115, 8]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } }
    else { const g = x.createRadialGradient(300, 330, 10, 300, 330, 420); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.14, '#fff2b8'); g.addColorStop(0.16, '#fff2b888'); g.addColorStop(1, '#fff2b800'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalAlpha = 0.12; for (let i = 0; i < 14; i++) { const a = i * 0.449; vieleck(x, '#fff', [300, 330, 300 + C(a) * 1400, 330 + S(a) * 1400, 300 + C(a + 0.16) * 1400, 330 + S(a + 0.16) * 1400]); } x.globalAlpha = 1; }
    if (wa) for (let i = 0; i < 9; i++) wolke(x, z() * w, 90 + z() * 330, 0.5 + z() * 0.9, wa, wb);
  });
}
/* Brandenburger Tor im Scheinwerferlicht */
function brandenburg(x, m, h) {
  const s = 1.7, X = a => m + a * s, Y = b => h - b * s, k = (f, a, b, w, H) => R(x, f, X(a), Y(b), w * s, H * s), stein = '#f6d99a', hell = '#fff0c4', sch = '#c79a55', tief = '#7a5630';
  const g = x.createRadialGradient(m, h - 150, 20, m, h - 150, 620); g.addColorStop(0, '#ffdf90aa'); g.addColorStop(1, '#ffdf9000'); x.fillStyle = g; x.fillRect(0, 0, 2000, h);
  for (const [a, b] of [[-210, -330], [-120, -170], [120, 170], [210, 330]]) vieleck(x, verlauf(x, Y(430), Y(20), '#fff2c000', '#fff2c044'), [X(a - 6), Y(20), X(a + 6), Y(20), X(b + 34), Y(440), X(b - 34), Y(440)]);
  for (const v of [-1, 1]) { const a = v < 0 ? -262 : 170; k(sch, a, 92, 92, 92); k(stein, a + 3, 92, 86, 88); vieleck(x, hell, [X(a - 5), Y(92), X(a + 46), Y(122), X(a + 97), Y(92)]); vieleck(x, sch, [X(a + 8), Y(95), X(a + 46), Y(116), X(a + 84), Y(95)]); for (let i = 0; i < 4; i++) { k(tief, a + 9 + i * 21, 76, 11, 76); k(hell, a + 3 + i * 21, 84, 7, 84); } }
  k(tief, -160, 150, 320, 150); for (let i = 0; i < 6; i++) { const a = -160 + i * 60.4; k(sch, a, 150, 18, 150); k(stein, a, 150, 14, 150); k(hell, a + 2, 146, 4, 138); for (const u of [7, 10.5]) k(sch, a + u, 144, 1, 132); k(hell, a - 3, 154, 24, 7); k(hell, a - 3, 8, 24, 8); }
  k('#ffcf7a', -40, 140, 1, 1); for (let i = 0; i < 5; i++) { x.fillStyle = verlauf(x, Y(146), Y(0), '#1a2f5a', '#f0a85a'); x.fillRect(X(-141.5 + i * 60.4), Y(146), 42 * s, 146 * s); }
  k(hell, -172, 164, 344, 10); k(stein, -168, 190, 336, 26); for (let i = 0; i < 15; i++) k(sch, -160 + i * 22, 186, 13, 17); k(hell, -176, 198, 352, 8); k(stein, -120, 222, 240, 24); k(sch, -120, 201, 240, 3); k(hell, -126, 229, 252, 7); k(stein, -46, 240, 92, 12);
  const gr = '#4fc8a8', gd = '#2a8a76'; // Quadriga
  for (let i = 0; i < 4; i++) { const a = -40 + i * 22; x.fillStyle = i % 2 ? gr : gd; x.beginPath(); x.ellipse(X(a), Y(256), 10 * s, 6.5 * s, 0, 0, 7); x.fill(); vieleck(x, i % 2 ? gr : gd, [X(a - 9), Y(258), X(a - 15), Y(274), X(a - 20), Y(271), X(a - 21), Y(267), X(a - 14), Y(266), X(a - 6), Y(251)]); for (const u of [-7, -2, 4, 8]) k(i % 2 ? gr : gd, a + u, 252, 2.4, 13); }
  k(gr, 34, 262, 20, 16); x.fillStyle = gd; x.beginPath(); x.arc(X(44), Y(246), 8 * s, 0, 7); x.fill(); k(gr, 38, 288, 8, 28); x.fillStyle = gr; x.beginPath(); x.arc(X(42), Y(292), 5 * s, 0, 7); x.fill(); vieleck(x, gr, [X(46), Y(284), X(66), Y(302), X(62), Y(276), X(47), Y(270)]); k(gd, 29, 312, 2.4, 54); x.strokeStyle = gd; x.lineWidth = 3 * s; x.beginPath(); x.arc(X(30), Y(318), 6 * s, 0, 7); x.stroke();
  R(x, verlauf(x, h - 26, h, '#d9b070', '#7a5a3a'), 0, h - 16, 2000, 16); for (let i = 0; i < 14; i++) { const a = 60 + i * 145; if (Math.abs(a - m) < 330) continue; x.fillStyle = '#0f3a3e'; x.beginPath(); x.arc(a, h - 44, 40, 0, 7); x.arc(a + 34, h - 34, 30, 0, 7); x.fill(); R(x, '#26343e', a - 60, h - 92, 5, 92); x.fillStyle = '#ffe9a8'; x.beginPath(); x.arc(a - 57, h - 96, 10, 0, 7); x.fill(); }
}
/* Oberbaumbrücke mit ihren beiden Türmen */
function bruecke(x, w, h) {
  const zi = '#c8553d', hell = '#e58a63', dkl = '#8f3527', m = w / 2, y = h - 210; for (let i = 0; i < 40; i++) { x.fillStyle = i % 2 ? '#5fb86a' : '#4aa35c'; x.beginPath(); x.arc(i * 52, h - 80, 34 + (i * 17) % 20, 0, 7); x.fill(); }
  R(x, zi, 0, y, w, 74); R(x, hell, 0, y, w, 9); R(x, dkl, 0, y + 62, w, 12); for (let i = 0; i < 34; i++) { x.fillStyle = '#7a2c22'; x.beginPath(); x.arc(i * 60 + 28, y + 38, 19, Math.PI, 0); x.lineTo(i * 60 + 47, y + 60); x.lineTo(i * 60 + 9, y + 60); x.fill(); }
  x.fillStyle = zi; x.beginPath(); x.rect(0, y + 70, w, 150); for (let i = 0; i < 7; i++) { const a = i * 300 + 100; x.moveTo(a + 125, h + 10); x.ellipse(a, h + 10, 125, 118, 0, 0, Math.PI, true); } x.fill('evenodd'); x.strokeStyle = hell; x.lineWidth = 9; for (let i = 0; i < 7; i++) { x.beginPath(); x.ellipse(i * 300 + 100, h + 10, 125, 118, 0, Math.PI, 0); x.stroke(); }
  for (const a of [m - 210, m + 90]) { R(x, zi, a, y - 170, 120, 300); R(x, hell, a, y - 170, 14, 300); R(x, dkl, a + 104, y - 170, 16, 300); for (const b of [-140, -70]) for (const u of [24, 66]) { x.fillStyle = '#5a1f1c'; x.beginPath(); x.arc(a + u + 11, y + b, 11, Math.PI, 0); x.lineTo(a + u + 22, y + b + 34); x.lineTo(a + u, y + b + 34); x.fill(); } R(x, hell, a - 9, y - 186, 138, 18); for (let i = 0; i < 6; i++) R(x, hell, a - 9 + i * 25, y - 200, 14, 16); vieleck(x, '#4a5f78', [a + 6, y - 186, a + 60, y - 330, a + 114, y - 186]); vieleck(x, '#6f8aa6', [a + 6, y - 186, a + 60, y - 330, a + 46, y - 186]); R(x, '#ffd33d', a + 58, y - 352, 4, 26); vieleck(x, '#ff5a5f', [a + 62, y - 352, a + 92, y - 343, a + 62, y - 334]); }
}
/* Übungsraum: helle Halle mit Fenstern, Sprossenwand und Zielscheiben */
function halle() {
  return bild(2000, 760, (x, w, h) => {
    R(x, '#f4e6c8', 0, 0, w, h); for (let i = 0; i < 20; i++) R(x, i % 2 ? '#f0dfbc' : '#f7ecd3', i * 100, 0, 100, h); R(x, '#5cc0ac', 0, h - 250, w, 90); R(x, '#8be0cd', 0, h - 250, w, 10); R(x, '#fff', 0, h - 214, w, 12);
    for (const a of [150, 690, 1130, 1670]) { R(x, KONTUR, a - 8, 120, 196, 266); x.fillStyle = verlauf(x, 128, 380, '#6fc8f5', '#d6f4ff'); x.fillRect(a, 128, 180, 250); wolke(x, a + 90, 270, 0.7, '#ffffff', '#d5ecf7'); R(x, '#fff', a + 86, 128, 8, 250); R(x, '#fff', a, 246, 180, 8); x.globalAlpha = 0.3; vieleck(x, '#fff', [a, 378, a + 180, 378, a + 60, h, a - 160, h]); x.globalAlpha = 1; }
    for (const a of [430, 1450]) { for (const u of [0, 110]) R(x, '#a5683a', a + u, 90, 12, 420); for (let i = 0; i < 10; i++) { R(x, '#d99a5a', a, 110 + i * 40, 122, 11); R(x, '#8a5228', a, 118 + i * 40, 122, 3); } }
    for (const [a, b, r] of [[1000, 210, 86]]) for (const [f, q] of [[KONTUR, 1.07], ['#ff5a5f', 1], ['#fff', 0.78], ['#ff5a5f', 0.56], ['#fff', 0.34], ['#ffd33d', 0.16]]) { x.fillStyle = f; x.beginPath(); x.arc(a, b, r * q, 0, 7); x.fill(); }
    R(x, '#c98d56', 0, h - 160, w, 160); for (let i = 0; i < 5; i++) R(x, i % 2 ? '#bd7f48' : '#d99e66', 0, h - 160 + i * 32, w, 30); for (const [a, f] of [[330, '#ff5a5f'], [1620, '#3d9bff']]) { R(x, KONTUR, a - 3, 0, 6, 330); x.fillStyle = KONTUR; x.beginPath(); x.roundRect(a - 45, 326, 90, 216, 34); x.fill(); x.fillStyle = f; x.beginPath(); x.roundRect(a - 39, 332, 78, 204, 30); x.fill(); R(x, '#ffffff55', a - 26, 356, 13, 150); R(x, '#fff', a - 39, 410, 78, 26); }
  });
}
/* Entfernte Stadt, weit unten; Mitte unten = Ursprung */
function ferne(id) {
  if (id === 'uebung') return halle();
  return bild(2000, 760, (x, w, h) => {
    const z = zufall(31), { nacht, stadt } = THEMA[id], m = w / 2;
    for (const [n, f, k] of [[34, stadt[0], 0.8], [26, stadt[1], 1]]) for (let i = 0; i < n; i++) { const b = 50 + z() * 60, H = (90 + z() * 130) * k, a = i / n * w; R(x, f, a, h - H, b, H); vieleck(x, f, [a - 4, h - H, a + b / 2, h - H - 24, a + b + 4, h - H]); if (nacht) for (let j = 0; j < 8; j++) R(x, z() < 0.5 ? '#ffd98a' : '#ff9ad0', a + 6 + z() * (b - 14), h - H + 8 + z() * (H - 20), 5, 7); }
    // Fernsehturm
    const t = m + 640, q = stadt[2]; vieleck(x, q, [t - 9, h, t - 3, h - 470, t + 3, h - 470, t + 9, h]); x.fillStyle = q; x.beginPath(); x.arc(t, h - 400, 30, 0, 7); x.fill(); R(x, nacht ? '#ff5a5a' : '#d8ecf8', t - 28, h - 404, 56, 6); R(x, '#e5484d', t - 1.5, h - 560, 3, 92);
    if (id === 'tor') brandenburg(x, m, h); else if (id === 'spree') bruecke(x, w, h); else if (id === 'schloss') { // Schloss Charlottenburg
      const s = 1.5, X = a => m + a * s, Y = b => h - b * s, wand = '#f6dfa4', sch = '#d9b878', weiss = '#fff6df', dach = '#c0583e';
      const fl = (a, b, H) => { R(x, wand, X(a), Y(H), b * s, H * s); R(x, sch, X(a), Y(H), b * s, 5 * s); R(x, weiss, X(a), Y(H * 0.52), b * s, 3 * s); for (let i = 0; i < b / 17; i++) { R(x, weiss, X(a + 2 + i * 17), Y(H - 8), 3 * s, (H - 8) * s); for (const u of [H - 16, H * 0.46]) { R(x, weiss, X(a + 7 + i * 17), Y(u + 1.5), 9 * s, 27 * s); R(x, '#4f7aa0', X(a + 8.500 + i * 17), Y(u), 6 * s, 24 * s); R(x, '#a9d2ea', X(a + 8.500 + i * 17), Y(u), 2 * s, 9 * s); } } };
      vieleck(x, dach, [X(-260), Y(92), X(-245), Y(122), X(245), Y(122), X(260), Y(92)]); fl(-255, 510, 92); vieleck(x, dach, [X(-68), Y(112), X(-56), Y(134), X(56), Y(134), X(68), Y(112)]); fl(-64, 128, 112); vieleck(x, weiss, [X(-46), Y(112), X(0), Y(138), X(46), Y(112)]); vieleck(x, sch, [X(-36), Y(115), X(0), Y(133), X(36), Y(115)]);
      R(x, wand, X(-34), Y(178), 68 * s, 48 * s); for (const a of [-24, -5, 14]) R(x, '#4f7aa0', X(a), Y(172), 10 * s, 34 * s); R(x, weiss, X(-38), Y(182), 76 * s, 6 * s); x.fillStyle = '#5fb59b'; x.beginPath(); x.ellipse(X(0), Y(182), 36 * s, 40 * s, 0, Math.PI, 0); x.fill(); x.fillStyle = '#86d2ba'; x.beginPath(); x.ellipse(X(-10), Y(182), 12 * s, 35 * s, 0, Math.PI, 0); x.fill(); R(x, wand, X(-8), Y(238), 16 * s, 20 * s); x.fillStyle = '#5fb59b'; x.beginPath(); x.ellipse(X(0), Y(238), 10 * s, 11 * s, 0, Math.PI, 0); x.fill(); vieleck(x, '#ffcf33', [X(-2), Y(248), X(-5), Y(268), X(8), Y(272), X(2), Y(262), X(3), Y(248)]);
      R(x, verlauf(x, h - 60, h, '#7cc46a', '#4f9a4e'), 0, h - 34, w, 34); for (let i = 0; i < 46; i++) { x.fillStyle = i % 2 ? '#4f9a4e' : '#66b25a'; x.beginPath(); x.arc(i * 45, h - 30, 20 + z() * 12, 0, 7); x.fill(); }
    }
  });
}
/* Felsblock mit Verzierung; Ursprung = Mitte der Oberkante */
function block(id) {
  const [x0, x1, , y1] = BUEHNEN[id].fest, b = x1 - x0;
  return bild((b + 80) * 2, 760, (x, w) => {
    x.scale(2, 2); x.translate(w / 4, 40); const h = b / 2, z = zufall(9);
    if (BLOCK[id]) BLOCK[id](x, h, b, y1, z);
    else if (id === 'funkturm') { // Aussichtsplattform des Funkturms
      vieleck(x, '#3d3470', [-h * 0.55, y1, -h * 0.3, y1 + 170, h * 0.3, y1 + 170, h * 0.55, y1], 5); x.strokeStyle = '#6d5fb0'; x.lineWidth = 7; for (let i = 0; i < 4; i++) { const a = h * (0.52 - i * 0.06), c = y1 + i * 45; x.beginPath(); x.moveTo(-a, c); x.lineTo(a - 14, c + 45); x.moveTo(a, c); x.lineTo(-a + 14, c + 45); x.stroke(); }
      vieleck(x, '#4a4088', [-h, 0, h, 0, h - 8, y1 - 26, h - 40, y1, -h + 40, y1, -h + 8, y1 - 26], 6); R(x, '#332b63', -h + 9, 62, b - 18, 50); for (let i = 0; i < b / 44 - 1; i++) { R(x, i % 3 ? '#ffd98a' : '#7fe8ff', -h + 24 + i * 44, 68, 32, 38); R(x, '#ffffff66', -h + 24 + i * 44, 68, 8, 38); } R(x, '#7466c4', -h + 3, 3, b - 6, 20); R(x, '#a99bf0', -h + 3, 3, b - 6, 6); for (let i = 0; i < b / 30; i++) vieleck(x, i % 2 ? '#ffd33d' : '#2a2352', [-h + 6 + i * 30, 26, -h + 24 + i * 30, 26, -h + 14 + i * 30, 42, -h - 4 + i * 30 + 6, 42]);
    } else { // Schwebende Insel aus dem Schlossgarten
      vieleck(x, '#8b7a90', [-h + 6, y1 - 60, -h * 0.72, y1 + 40, -h * 0.4, y1 + 60, -h * 0.2, y1 + 150, h * 0.08, y1 + 110, h * 0.35, y1 + 165, h * 0.55, y1 + 50, h * 0.8, y1 + 30, h - 6, y1 - 60], 6); vieleck(x, '#6f6078', [-h * 0.1, y1, -h * 0.2, y1 + 145, h * 0.04, y1 + 104, h * 0.35, y1 + 160, h * 0.5, y1]);
      vieleck(x, '#d8c9a8', [-h, 0, h, 0, h - 4, y1 - 30, h - 30, y1, -h + 30, y1, -h + 4, y1 - 30], 6);
      for (let r = 0; r < 3; r++) for (let i = 0; i < b / 74 + 1; i++) { const a = -h + 8 + i * 74 - (r % 2) * 37, l = Math.max(a, -h + 7), k = Math.min(a + 69, h - 7); if (k - l < 12) continue; const f = ['#cdbb95', '#e2d5b6', '#c2ae88'][Math.floor(z() * 3)]; R(x, f, l, 34 + r * 42, k - l, 37); R(x, '#fff4d855', l, 34 + r * 42, k - l, 5); R(x, '#6b532e44', l, 65 + r * 42, k - l, 6); }
      for (const a of [-h * 0.62, 0, h * 0.62]) { x.fillStyle = KONTUR; x.beginPath(); x.arc(a, 88, 27, 0, 7); x.fill(); x.fillStyle = '#ffcf33'; x.beginPath(); x.arc(a, 88, 23, 0, 7); x.fill(); x.fillStyle = '#3f8f7a'; x.beginPath(); x.arc(a, 88, 17, 0, 7); x.fill(); vieleck(x, '#ffe79a', [a - 11, 88, a - 3, 80, a + 9, 78, a + 4, 86, a + 10, 92, a - 1, 93, a - 5, 99]); }
      vieleck(x, '#4fae4c', [-h - 7, -3, h + 7, -3, h + 8, 14, ...Array.from({ length: 41 }, (_, i) => [h + 8 - i * (b + 16) / 40, i % 2 ? 36 - z() * 5 : 18]).flat(), -h - 8, 14], 5); R(x, '#8ee06c', -h - 5, -1, b + 10, 7); for (let i = 0; i < 26; i++) { const a = -h + z() * b; vieleck(x, '#6cc85a', [a, 1, a + 3, -9 - z() * 6, a + 7, 1]); if (i % 3 === 0) { x.fillStyle = ['#ff7fb8', '#fff', '#ffd33d'][i % 9 / 3]; x.beginPath(); x.arc(a + 16, -5, 4, 0, 7); x.fill(); } }
    }
  });
}
/* Eigene Blöcke der neuen Bühnen; h = halbe Breite, Ursprung Mitte der Oberkante */
const BLOCK = {
  tor(x, h, b, y1, z) { // Mauerkrone aus Sandstein mit goldenem Fries
    vieleck(x, '#7a6650', [-h * 0.86, y1, -h * 0.7, y1 + 60, -h * 0.34, y1 + 78, -h * 0.12, y1 + 160, h * 0.16, y1 + 120, h * 0.42, y1 + 150, h * 0.66, y1 + 56, h * 0.86, y1], 6); vieleck(x, '#5f4e40', [-h * 0.2, y1, -h * 0.12, y1 + 154, h * 0.16, y1 + 114, h * 0.42, y1 + 144, h * 0.5, y1]);
    vieleck(x, '#e6cf9c', [-h, 0, h, 0, h, 30, h - 14, 42, h - 14, y1 - 14, h - 30, y1, -h + 30, y1, -h + 14, y1 - 14, -h + 14, 42, -h, 30], 6); R(x, '#fff2cc', -h + 4, 3, b - 8, 9); R(x, '#c2a56c', -h + 4, 24, b - 8, 6); R(x, '#274a78', -h + 18, 50, b - 36, 46);
    for (let i = 0; i < 9; i++) { const a = -h + 60 + i * (b - 120) / 8; x.strokeStyle = '#ffd76a'; x.lineWidth = 4; x.beginPath(); x.arc(a, 73, 14, 0, 7); x.stroke(); vieleck(x, '#ffd76a', [a, 62, a + 4, 71, a + 11, 73, a + 4, 77, a, 85, a - 4, 77, a - 11, 73, a - 4, 71]); } for (let i = 0; i < b / 62; i++) { R(x, ['#d9bf88', '#eedaae', '#ccb076'][Math.floor(z() * 3)], -h + 18 + i * 62, 102, Math.max(0, Math.min(58, h - 18 - (-h + 18 + i * 62))), y1 - 120); }
    for (const a of [-h + 34, h - 34]) { x.fillStyle = '#ffe9a855'; x.beginPath(); x.arc(a, 0, 40, Math.PI, 0); x.fill(); }
  },
  spree(x, h, b, y1) { // Ausflugsschiff: Deck oben, Rumpf mit Bullaugen
    vieleck(x, '#f7fbff', [-h, 0, h, 0, h - 5, 46, -h + 5, 46], 6); vieleck(x, '#d63a45', [-h + 5, 46, h - 5, 46, h - 34, y1 + 34, -h + 60, y1 + 34], 6); vieleck(x, '#a32433', [-h + 40, y1 + 6, h - 24, y1 + 6, h - 34, y1 + 31, -h + 60, y1 + 31]); R(x, '#d99a5a', -h + 3, 3, b - 6, 11); for (let i = 0; i < b / 40; i++) R(x, '#a5683a', -h + 24 + i * 40, 3, 2.5, 11); R(x, '#2f7fd6', -h + 7, 34, b - 14, 7);
    for (let i = 0; i < 9; i++) { const a = -h + 72 + i * (b - 144) / 8; x.fillStyle = KONTUR; x.beginPath(); x.arc(a, 74, 16, 0, 7); x.fill(); x.fillStyle = '#ffd33d'; x.beginPath(); x.arc(a, 74, 13, 0, 7); x.fill(); x.fillStyle = '#7fd6f5'; x.beginPath(); x.arc(a, 74, 9, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(a - 5, 68, 5, 4); }
    for (const a of [-h + 30, h - 30]) { x.strokeStyle = KONTUR; x.lineWidth = 15; x.beginPath(); x.arc(a, 32, 14, 0, 7); x.stroke(); x.strokeStyle = '#ff8a2a'; x.lineWidth = 9; x.stroke(); x.strokeStyle = '#fff'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(a, 32, 14, i * 1.57, i * 1.57 + 0.5); x.stroke(); } }
    x.font = '700 24px Fredoka, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('SPREE-SITTICH', 0, y1 + 4);
  },
  uebung(x, h, b, y1) { // weiche Matten auf einem Holzpodest
    vieleck(x, '#d99a5a', [-h + 10, 40, h - 10, 40, h - 10, y1, -h + 10, y1], 6); for (let i = 0; i < 4; i++) R(x, i % 2 ? '#c98848' : '#e6ae72', -h + 14, 46 + i * 30, b - 28, 27); vieleck(x, '#3fae98', [-h, 0, h, 0, h, 34, h - 8, 42, -h + 8, 42, -h, 34], 6); R(x, '#8be6d2', -h + 4, 3, b - 8, 8); for (let i = 1; i < 8; i++) R(x, '#2f8a78', -h + i * b / 8, 3, 3, 37);
    x.strokeStyle = '#ffffff'; x.lineWidth = 4; for (let i = 0; i < 9; i++) { const a = -h + 22 + i * (b - 44) / 8; x.beginPath(); x.moveTo(a, 13); x.lineTo(a, i % 4 ? 22 : 31); x.stroke(); } vieleck(x, '#fff6e0', [-92, 60, 92, 60, 92, 112, -92, 112], 5); x.font = '700 38px Fredoka, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#e5484d'; x.fillText('ÜBUNG', 0, 100);
  }
};
function brett(b, [holz, kante, fuge, zier]) { return bild((b + 30) * 2, 120, x => { x.scale(2, 2); x.translate(15, 12); vieleck(x, holz, [0, 0, b, 0, b - 8, 17, 8, 17], 5); R(x, kante, 2, 1, b - 4, 6); for (let i = 1; i < b / 34; i++) R(x, fuge, i * 34, 7, 2.5, 9); vieleck(x, zier, [b / 2 - 9, 6, b / 2, 26, b / 2 + 9, 6], 3.5); }); }

/* Bewegtes im Hintergrund, in Bildschirmkoordinaten */
const LEBEN = {
  tor(x, W, h, zeit) { // Feuerwerk
    for (let i = 0; i < 4; i++) { const t = (zeit * 0.33 + i * 0.27) % 1, n = Math.floor(zeit * 0.33 + i * 0.27), a = W * (0.12 + ((n * 0.37 + i * 0.29) % 0.76)), b = h * (0.12 + ((n * 0.23 + i * 0.17) % 0.24)), f = ['#ffd76a', '#ff7fae', '#7fe8ff', '#a6f27a'][(n + i) % 4]; if (t < 0.25) { x.fillStyle = '#ffe9b0'; x.fillRect(a - 1.5, h * 0.75 + (b - h * 0.75) * t * 4, 3, 14); continue; }
      const u = (t - 0.25) / 0.75, r = (1 - (1 - u) ** 3) * h * 0.17; x.fillStyle = f; x.globalAlpha = 1 - u; for (const [m, g] of [[1, 3.6], [0.62, 2.6]]) for (let j = 0; j < 18; j++) { const w = j * 0.349 + m; x.beginPath(); x.arc(a + C(w) * r * m, b + S(w) * r * m + u * u * h * 0.05, g, 0, 7); x.fill(); } } x.globalAlpha = 1;
  },
  spree(x, W, h, zeit, s, y0, cx) { // gelbe U-Bahn auf der Brücke
    const l = 2400 * s, a = cx - l / 2 + (zeit * 130 * s) % l, y = y0 - 257 * s; for (let i = 0; i < 4; i++) { const u = a - i * 158 * s; x.fillStyle = KONTUR; x.fillRect(u - 3 * s, y - 3 * s, 154 * s, 52 * s); x.fillStyle = '#ffd21f'; x.fillRect(u, y, 148 * s, 46 * s); x.fillStyle = '#28405a'; for (let j = 0; j < 4; j++) x.fillRect(u + (9 + j * 35) * s, y + 9 * s, 25 * s, 17 * s); x.fillStyle = '#e0a800'; x.fillRect(u, y + 34 * s, 148 * s, 5 * s); }
  }
};
/* Bewegtes direkt an der Bühne, in Weltkoordinaten; die Kämpfer stehen davor */
function wasser(x) {
  const t = performance.now() / 1000; for (const a of [-490, 490]) { for (const u of [-52, 52]) { R(x, KONTUR, a + u - 9, -34, 18, 260); R(x, '#8a5a34', a + u - 5, -34, 10, 260); R(x, '#c98d56', a + u - 5, -34, 3, 260); } }
  for (const [f, y, h, g] of [['#2aa3c8', 96, 9, 0.9], ['#1c86b4', 122, 11, -1.2], ['#14689a', 160, 12, 0.7]]) { x.fillStyle = f; x.beginPath(); x.moveTo(-2600, 1500); for (let a = -2600; a <= 2600; a += 50) x.lineTo(a, y + S(a * 0.013 + t * g * 1.6) * h * 0.6 + S(a * 0.031 - t * g) * h * 0.4); x.lineTo(2600, 1500); x.fill(); }
  x.fillStyle = '#d8f8ff'; for (let i = 0; i < 26; i++) { const a = ((i * 211 + t * (18 + i % 5 * 9)) % 2600) - 1300; x.globalAlpha = 0.35 + 0.3 * S(t * 2 + i); x.fillRect(a, 118 + (i * 37) % 130, 34 + i % 4 * 16, 3.5); } x.globalAlpha = 1;
}

export function buehne(id) {
  const Th = THEMA[id], H = himmel(id), F = ferne(id), B = block(id), K = BUEHNEN[id], br = K.weich.map(([a, b]) => brett(b - a, Th.brett));
  return {
    hinten(x, W, h, cam, zeit) { // Ebenen bewegen sich unterschiedlich schnell
      x.drawImage(H, -40 - cam.x * 0.02, -20 - cam.y * 0.02, W + 80, h + 60);
      if (id === 'uebung') { const s = Math.max((W + 120) / 2000, (h + 110) / 760); x.drawImage(F, W / 2 - 1000 * s - cam.x * 0.05, h / 2 - 380 * s - Math.max(-50, Math.min(50, cam.y * 0.06)), 2000 * s, 760 * s); return; }
      if (id === 'tor') LEBEN.tor(x, W, h, zeit);
      for (let i = 0; i < 5; i++) { const a = ((zeit * (9 + i * 4) + i * 397) % (W + 400)) - 200; x.globalAlpha = 0.75; wolke(x, a, h * (0.18 + i * 0.13), 0.6 + (i % 3) * 0.35, ...Th.wolke); x.globalAlpha = 1; }
      const s = Math.max(W / 1500, h / 900) * (0.7 + cam.s * 0.25), cx = W / 2 - cam.x * 0.16 * s, y0 = h + 60 * s - cam.y * 0.2 * s + 60 - (Th.hoch || 0) * s; if (id === 'spree') LEBEN.spree(x, W, h, zeit, s, y0, cx); x.drawImage(F, cx - 1000 * s, y0 - 760 * s, 2000 * s, 760 * s); if (Th.grund && y0 < h) { x.fillStyle = verlauf(x, y0 - 1, h, ...Th.grund); x.fillRect(0, y0 - 1, W, h - y0 + 1); }
      x.fillStyle = verlauf(x, h * 0.6, h, '#ffffff00', Th.dunst); x.fillRect(0, h * 0.6, W, h * 0.4);
    },
    vorn(x) { if (id === 'spree') wasser(x); x.drawImage(B, K.fest[0] - 40, K.fest[2] - 40, B.width / 2, B.height / 2); K.weich.forEach(([a, , y], i) => x.drawImage(br[i], a - 15, y - 12, br[i].width / 2, 60)); }
  };
}

export { kinoBild, schrift } from './brawlkino.js';
