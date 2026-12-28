/* Bühnen des Federkampfs und die Finisher-Animation */
import { BUEHNEN } from '../regeln/brawl.js';
import { GEIST, KONTUR, geist, kaempfer, kopf, mix } from './brawlfigur.js';

const S = Math.sin, C = Math.cos;
function zufall(a) { return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
const bild = (w, h, mal) => { const c = document.createElement('canvas'); c.width = w; c.height = h; mal(c.getContext('2d'), w, h); return c; };
const verlauf = (x, y0, y1, ...f) => { const g = x.createLinearGradient(0, y0, 0, y1); f.forEach((c, i) => g.addColorStop(i / (f.length - 1), c)); return g; };
const R = (x, f, a, b, w, h) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
const vieleck = (x, f, p, k = 0) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); x.fillStyle = f; x.fill(); if (k) { x.strokeStyle = KONTUR; x.lineWidth = k; x.lineJoin = 'round'; x.stroke(); } };
function wolke(x, a, b, s, f, f2) { for (const [c, d] of [[f2, 5], [f, 0]]) { x.fillStyle = c; x.beginPath(); for (const [u, v, r] of [[-50, 0, 24], [-22, -16, 30], [14, -24, 36], [48, -6, 26], [0, 4, 30], [72, 4, 16], [-74, 5, 14]]) { x.moveTo(a + u * s + r * s, b + (v + d) * s); x.arc(a + u * s, b + (v + d) * s, r * s, 0, 7); } x.fill(); } }

function himmel(id) {
  return bild(1280, 720, (x, w, h) => {
    const z = zufall(77), nacht = id === 'funkturm'; R(x, nacht ? verlauf(x, 0, h, '#120f3a', '#3b2a7a', '#b0468c', '#ff9a5e') : verlauf(x, 0, h, '#2f7fd6', '#7cc6f5', '#ffe9b8', '#ffc98a'), 0, 0, w, h);
    if (nacht) { for (let i = 0; i < 170; i++) { x.globalAlpha = 0.3 + z() * 0.7; R(x, '#fff', z() * w, z() * h * 0.55, 1 + z() * 2, 1 + z() * 2); } x.globalAlpha = 1; x.fillStyle = '#fff3c9'; x.beginPath(); x.arc(980, 150, 74, 0, 7); x.fill(); x.fillStyle = '#efd9a0'; for (const [a, b, r] of [[955, 130, 14], [1005, 175, 19], [995, 115, 8]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } }
    else { const g = x.createRadialGradient(300, 330, 10, 300, 330, 420); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.14, '#fff2b8'); g.addColorStop(0.16, '#fff2b888'); g.addColorStop(1, '#fff2b800'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalAlpha = 0.12; for (let i = 0; i < 14; i++) { const a = i * 0.449; vieleck(x, '#fff', [300, 330, 300 + C(a) * 1400, 330 + S(a) * 1400, 300 + C(a + 0.16) * 1400, 330 + S(a + 0.16) * 1400]); } x.globalAlpha = 1; }
    for (let i = 0; i < 9; i++) wolke(x, z() * w, 90 + z() * 330, 0.5 + z() * 0.9, nacht ? '#6a4a9a' : '#ffffff', nacht ? '#4a3585' : '#cfe6f7');
  });
}
/* Entfernte Stadt, weit unten; Mitte unten = Ursprung */
function ferne(id) {
  return bild(2000, 760, (x, w, h) => {
    const z = zufall(31), nacht = id === 'funkturm', m = w / 2;
    for (const [n, f, k] of [[34, nacht ? '#5a3580' : '#a9cfe6', 0.8], [26, nacht ? '#3a2566' : '#86b3d4', 1]]) for (let i = 0; i < n; i++) { const b = 50 + z() * 60, H = (90 + z() * 130) * k, a = i / n * w; R(x, f, a, h - H, b, H); vieleck(x, f, [a - 4, h - H, a + b / 2, h - H - 24, a + b + 4, h - H]); if (nacht) for (let j = 0; j < 8; j++) R(x, z() < 0.5 ? '#ffd98a' : '#ff9ad0', a + 6 + z() * (b - 14), h - H + 8 + z() * (H - 20), 5, 7); }
    // Fernsehturm
    const t = m + 640, q = nacht ? '#2b1c52' : '#6c9cc0'; vieleck(x, q, [t - 9, h, t - 3, h - 470, t + 3, h - 470, t + 9, h]); x.fillStyle = q; x.beginPath(); x.arc(t, h - 400, 30, 0, 7); x.fill(); R(x, nacht ? '#ff5a5a' : '#d8ecf8', t - 28, h - 404, 56, 6); R(x, '#e5484d', t - 1.5, h - 560, 3, 92);
    if (!nacht) { // Schloss Charlottenburg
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
  const [x0, x1, , y1] = BUEHNEN[id].fest, b = x1 - x0, nacht = id === 'funkturm';
  return bild((b + 80) * 2, 760, (x, w) => {
    x.scale(2, 2); x.translate(w / 4, 40); const h = b / 2, z = zufall(9);
    if (nacht) { // Aussichtsplattform des Funkturms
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
function brett(b, nacht) { return bild((b + 30) * 2, 120, x => { x.scale(2, 2); x.translate(15, 12); vieleck(x, nacht ? '#5b4fa6' : '#a5683a', [0, 0, b, 0, b - 8, 17, 8, 17], 5); R(x, nacht ? '#a99bf0' : '#d99a5a', 2, 1, b - 4, 6); for (let i = 1; i < b / 34; i++) R(x, nacht ? '#3d3470' : '#7a4524', i * 34, 7, 2.5, 9); vieleck(x, '#ffcf33', [b / 2 - 9, 6, b / 2, 26, b / 2 + 9, 6], 3.5); }); }

export function buehne(id) {
  const H = himmel(id), F = ferne(id), B = block(id), K = BUEHNEN[id], br = K.weich.map(([a, b]) => brett(b - a, id === 'funkturm'));
  return {
    hinten(x, W, h, cam, zeit) { // Ebenen bewegen sich unterschiedlich schnell
      x.drawImage(H, -40 - cam.x * 0.02, -20 - cam.y * 0.02, W + 80, h + 60);
      const s = Math.max(W / 1500, h / 900) * (0.7 + cam.s * 0.25); x.drawImage(F, W / 2 - 1000 * s - cam.x * 0.16 * s, h - 700 * s - cam.y * 0.2 * s + 60, 2000 * s, 760 * s); x.fillStyle = verlauf(x, h * 0.6, h, '#ffffff00', id === 'funkturm' ? '#ff8ab855' : '#ffffff99'); x.fillRect(0, h * 0.6, W, h * 0.4);
      for (let i = 0; i < 5; i++) { const a = ((zeit * (9 + i * 4) + i * 397) % (W + 400)) - 200; x.globalAlpha = 0.75; wolke(x, a, h * (0.18 + i * 0.13), 0.6 + (i % 3) * 0.35, id === 'funkturm' ? '#7a55a8' : '#ffffff', id === 'funkturm' ? '#5a3f8f' : '#d5e9f7'); x.globalAlpha = 1; }
    },
    vorn(x) { x.drawImage(B, K.fest[0] - 40, K.fest[2] - 40, B.width / 2, B.height / 2); K.weich.forEach(([a, , y], i) => x.drawImage(br[i], a - 15, y - 12, br[i].width / 2, 60)); }
  };
}

// ---- Finisher: übertriebene Animation, p läuft von 0 bis 1 ----
const stufe = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a))), raus = t => 1 - (1 - t) ** 3;
export function schrift(x, t, a, b, g, f, k = '#fff', dreh = -0.06, breite = 9999) {
  x.save(); x.translate(a, b); x.rotate(dreh); x.transform(1, 0, -0.18, 1, 0, 0); x.font = `700 ${g}px Fredoka, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const w = x.measureText(t).width; if (w > breite) x.scale(breite / w, breite / w);
  x.strokeStyle = KONTUR; x.lineWidth = g * 0.34; x.strokeText(t, g * 0.05, g * 0.07); x.strokeStyle = k; x.lineWidth = g * 0.16; x.strokeText(t, 0, 0); x.fillStyle = f; x.fillText(t, 0, 0); x.restore();
}
function tempolinien(x, W, h, z, f, a, b, n = 60, innen = 0.35) { const r = Math.hypot(W, h); x.fillStyle = f; for (let i = 0; i < n; i++) { const w = z() * 6.283, d = 0.006 + z() * 0.022, k = r * (innen + z() * 0.25); x.beginPath(); x.moveTo(a + C(w) * k, b + S(w) * k); x.lineTo(a + C(w - d) * r, b + S(w - d) * r); x.lineTo(a + C(w + d) * r, b + S(w + d) * r); x.fill(); } }
function strahlen(x, a, b, r, n, dreh, f) { x.fillStyle = f; for (let i = 0; i < n; i++) { const w = dreh + i / n * 6.283; x.beginPath(); x.moveTo(a, b); x.lineTo(a + C(w) * r, b + S(w) * r); x.lineTo(a + C(w + 3.14 / n) * r, b + S(w + 3.14 / n) * r); x.fill(); } }
function glut(x, a, b, r, f, st = 1) { const g = x.createRadialGradient(a, b, 0, a, b, Math.max(1, r)); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, f + 'dd'); g.addColorStop(1, f + '00'); x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = st; x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); x.restore(); }
function zacken(x, a, b, r, n, f, k, dreh) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const w = dreh + i / n * Math.PI, q = i % 2 ? r * 0.55 : r * (0.85 + 0.3 * Math.abs(S(i * 7.3))); x.lineTo(a + C(w) * q, b + S(w) * q); } x.closePath(); x.fillStyle = f; x.fill(); if (k) { x.strokeStyle = KONTUR; x.lineWidth = k; x.stroke(); } }
const held = (x, id, a, b, s, q, zeit, r = 1) => { x.save(); x.translate(a, b); x.scale(s * r, s); kaempfer(x, id, q, zeit); x.restore(); };

export function kinoBild(x, W, h, p, von, an, zeit) {
  const G = GEIST[von], z = zufall(1 + Math.floor(zeit * 24)), m = Math.min(W, h * 1.5), E = m / 900, cx = W / 2, cy = h / 2, balken = h * 0.1;
  x.save(); x.lineJoin = x.lineCap = 'round';
  const wackeln = n => x.translate((z() - 0.5) * n, (z() - 0.5) * n);
  if (p < 0.2) { // 1. Blick: riesiges Gesicht, Augen leuchten auf
    const q = p / 0.2, r = raus(Math.min(1, q * 2.4)); x.fillStyle = KONTUR; x.fillRect(0, 0, W, h); wackeln(q > 0.5 ? 9 * E : 0);
    x.save(); x.beginPath(); x.moveTo(-20, h * (0.5 - 0.42 * r)); x.lineTo(W + 20, h * (0.5 - 0.52 * r)); x.lineTo(W + 20, h * (0.5 + 0.42 * r)); x.lineTo(-20, h * (0.5 + 0.52 * r)); x.clip();
    x.fillStyle = verlauf(x, 0, h, G.glut, mix(G.glut, '#1a1040', 0.6)); x.fillRect(-20, 0, W + 40, h); x.fillStyle = '#ffffff55'; for (let i = 0; i < 34; i++) x.fillRect(z() * W * 1.4 - W * 0.2, z() * h, W * (0.2 + z() * 0.5), 2 + z() * 7 * E);
    geist(x, von, 0, cx - 290 * E, cy - 10 * E, 6 * E, -0.15, S(zeit * 12) * 0.2 + 0.9, 1.5);
    x.translate(cx + (1 - r) * W * 0.8 - q * 22 * E, cy + 6 * E); x.scale(8.6 * E * (1 + q * 0.12), 8.6 * E * (1 + q * 0.12)); kopf(x, von, { wut: 1, glut: q > 0.5 ? G.glut + 'cc' : null, wehen: 7 + S(zeit * 20) * 3 }); x.restore();
    if (q > 0.5) { const a = cx + 78 * E, b = cy - 24 * E, l = (1 - Math.abs(q - 0.65) * 3) * 430 * E; if (l > 0) { glut(x, a, b, l * 0.55, G.glut2, 0.8); x.fillStyle = '#fff'; for (const [u, v] of [[l, 7 * E], [7 * E, l * 0.6]]) { x.beginPath(); x.moveTo(a - u, b); x.lineTo(a, b - v); x.lineTo(a + u, b); x.lineTo(a, b + v); x.fill(); } } }
  } else if (p < 0.52) { // 2. Trefferhagel
    const q = stufe(p, 0.2, 0.52), blitz = Math.floor(q * 26) % 5 === 0; x.fillStyle = blitz ? '#ffffff' : verlauf(x, 0, h, mix(G.glut, '#0a0620', 0.75), mix(G.glut, '#0a0620', 0.35)); x.fillRect(0, 0, W, h); wackeln(26 * E); strahlen(x, cx, cy, W, 16, zeit * 2, blitz ? G.glut + '66' : G.glut + '44'); tempolinien(x, W, h, z, blitz ? G.glut : '#ffffffcc', cx, cy, 70, 0.3);
    for (let i = 0; i < 16; i++) { const w = i * 2.4 + 0.5, t = (q * 9 + i * 0.37) % 1, d = (1 - t * 2) * W * 0.75, gr = G.art === 'falke' ? 2 : 1.5; geist(x, von, i, cx + C(w) * d, cy + S(w) * d * 0.7, E * gr * (1.2 + (i % 3) * 0.5), w + Math.PI, S(zeit * 40 + i) * 0.9, 3); }
    held(x, an, cx + S(zeit * 50) * 14 * E, cy + 95 * E, 2.7 * E, { stun: 1, vx: 0, vy: 0 }, zeit, Math.floor(q * 20) % 2 ? 1 : -1);
    const k = Math.floor(q * 18), s = k % 2 ? 1 : -1, t = q * 18 % 1; x.save(); x.globalAlpha = 0.9; held(x, von, cx - s * (170 - t * 60) * E, cy + (70 + S(k * 3) * 90) * E, 2.6 * E, { a: ['nl', 'sl', 'sa', 'na'][k % 4], af: 6, m: { vor: 3, da: 6, nach: 9 }, vx: 0, vy: 0, wut: 1, wehen: 9, waffe: 1, boden: false }, zeit, s); x.restore();
    for (let i = 0; i < 4; i++) { const a = cx + (z() - 0.5) * 260 * E, b = cy + (z() - 0.5) * 260 * E; zacken(x, a, b, (40 + z() * 60) * E, 8, i % 2 ? G.glut2 : '#fff', 4 * E, z() * 6); }
    schrift(x, `${Math.floor(q * q * 999)} TREFFER!`, cx, h - balken - 60 * E, 74 * E, G.glut2, '#fff', -0.07 + (z() - 0.5) * 0.03, W * 0.85);
  } else if (p < 0.76) { // 3. Vor dem Riesenmond wächst der Geistervogel
    const q = stufe(p, 0.52, 0.76), u = raus(Math.min(1, q * 1.5)); x.fillStyle = verlauf(x, 0, h, '#05031a', mix(G.glut, '#05031a', 0.55)); x.fillRect(0, 0, W, h); const st = zufall(5); for (let i = 0; i < 120; i++) { x.fillStyle = '#ffffff' + (st() < 0.5 ? '88' : 'ff'); x.fillRect(st() * W, st() * h, 2, 2); }
    const M = 250 * E * (1 + q * 0.25); glut(x, cx, cy - 20 * E, M * 1.9, G.glut, 0.55); x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(cx, cy - 20 * E, M, 0, 7); x.fill(); x.fillStyle = '#ecd9a6'; for (const [a, b, r] of [[-90, -70, 34], [70, 60, 46], [40, -110, 22], [-60, 90, 26], [130, -40, 18]]) { x.beginPath(); x.arc(cx + a * E * 1.2, cy - 20 * E + b * E * 1.2, r * E, 0, 7); x.fill(); }
    wackeln(10 * E * q); strahlen(x, cx, cy, W, 12, zeit * 0.8, G.glut + '30');
    x.save(); x.globalAlpha = 0.35 + u * 0.65; for (let i = 0; i < 26; i++) { const w = i * 0.7 + zeit * 3, r = (200 - (zeit * 160 + i * 31) % 200) * E * 2; geist(x, von, i, cx + C(w) * r, cy + S(w) * r * 0.7, E * 0.8, w + 2, S(zeit * 30 + i), 3); } geist(x, von, 0, cx - 20 * E, cy - 30 * E, (2 + u * 6) * E, -0.12, S(zeit * 7) * 0.3 + 1.15, 1.6); x.restore();
    held(x, von, cx, cy + (190 - u * 60) * E, 2 * E, { a: 'ns', af: 14, m: { vor: 8, da: 30, nach: 9 }, vx: 0, vy: 0, wut: 1, glut: G.glut2, wehen: 6, wehenY: 26, boden: false }, zeit); glut(x, cx + 12 * E, cy - (50 + u * 60) * E + 40 * E, (50 + q * 190) * E, G.glut2, 0.9);
    schrift(x, G.name.slice(0, Math.ceil(G.name.length * Math.min(1, q * 1.7))), cx, h - balken - 56 * E, 66 * E, G.glut2, G.glut, -0.05, W * 0.92);
  } else if (p < 0.88) { // 4. Sturzflug
    const q = stufe(p, 0.76, 0.88), w = 0.9; x.fillStyle = verlauf(x, 0, h, G.glut, '#fff3d0'); x.fillRect(0, 0, W, h); wackeln(34 * E); x.save(); x.translate(cx, cy); x.rotate(w); for (let i = 0; i < 60; i++) { x.fillStyle = i % 3 ? '#ffffffbb' : G.glut2; x.fillRect((z() - 0.5) * W * 2.4, (z() - 0.5) * W * 1.8, W * (0.2 + z() * 0.6), (2 + z() * 11) * E); } x.restore();
    const a = cx - 130 * E + q * 170 * E, b = cy - 120 * E + q * 210 * E; glut(x, a, b, 420 * E, G.glut2, 0.9); geist(x, von, 0, a, b, (6 + q * 4) * E, w, 0.85 + S(zeit * 30) * 0.12, 1.5); held(x, an, cx + (190 + q * 90) * E, cy + (260 + q * 60) * E, 2.2 * E, { stun: 1, vx: 9, vy: 9, weh: 1 }, zeit);
    if (q > 0.75) { x.fillStyle = `rgba(255,255,255,${(q - 0.75) * 4})`; x.fillRect(-60, -60, W + 120, h + 120); }
  } else { // 5. Einschlag, vom Weltall aus gesehen
    const q = stufe(p, 0.88, 1), r = raus(q), e = 210 * E, ex = cx, ey = cy + 60 * E; x.fillStyle = '#04021a'; x.fillRect(0, 0, W, h); const st = zufall(8); for (let i = 0; i < 160; i++) { x.fillStyle = '#fff'; x.globalAlpha = st(); x.fillRect(st() * W, st() * h, 2, 2); } x.globalAlpha = 1; wackeln(22 * E * (1 - q));
    x.strokeStyle = G.glut2; for (const [k, b] of [[1, 26], [0.72, 12]]) { x.globalAlpha = 1 - q * 0.8; x.lineWidth = b * E; x.beginPath(); x.ellipse(ex, ey, e * (0.9 + r * 2.4 * k), e * (0.3 + r * 0.8 * k), -0.2, Math.PI, 6.283); x.stroke(); } x.globalAlpha = 1;
    x.save(); x.beginPath(); x.arc(ex, ey, e, 0, 7); x.fillStyle = '#2f8bdb'; x.fill(); x.clip(); x.fillStyle = '#58b35a'; for (const [a, b, u, v] of [[-90, -70, 80, 50], [40, -110, 70, 36], [90, 20, 60, 90], [-60, 80, 90, 44], [10, -10, 50, 30]]) { x.beginPath(); x.ellipse(ex + a * E, ey + b * E, u * E, v * E, a, 0, 7); x.fill(); } x.fillStyle = '#ffffffaa'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(ex + S(i * 2.4) * 130 * E, ey + C(i * 1.7) * 150 * E, 70 * E, 11 * E, 0.2, 0, 7); x.fill(); } x.fillStyle = '#04021a66'; x.beginPath(); x.arc(ex + 60 * E, ey + 50 * E, e * 1.15, 0, 7); x.arc(ex - 50 * E, ey - 50 * E, e * 1.1, 0, 7, true); x.fill('evenodd'); x.restore(); x.strokeStyle = KONTUR; x.lineWidth = 6 * E; x.beginPath(); x.arc(ex, ey, e, 0, 7); x.stroke();
    x.strokeStyle = G.glut2; x.beginPath(); x.ellipse(ex, ey, e * (0.9 + r * 2.4), e * (0.3 + r * 0.8), -0.2, 0, Math.PI); x.globalAlpha = 1 - q * 0.8; x.lineWidth = 26 * E; x.stroke(); x.globalAlpha = 1;
    x.save(); x.translate(ex - 40 * E, ey - 90 * E); x.rotate(-0.25); x.globalCompositeOperation = 'lighter'; const sb = 60 * E * (1.2 - q); x.fillStyle = G.glut; x.fillRect(-sb, -h, sb * 2, h); x.fillStyle = '#fff'; x.fillRect(-sb / 2, -h, sb, h); x.restore(); zacken(x, ex - 40 * E, ey - 90 * E, (60 + r * 200) * E, 14, G.glut, 7 * E, zeit); zacken(x, ex - 40 * E, ey - 90 * E, (40 + r * 130) * E, 12, G.glut2, 0, -zeit); zacken(x, ex - 40 * E, ey - 90 * E, (20 + r * 70) * E, 10, '#fff', 0, zeit * 2);
    held(x, an, ex + (60 + r * 330) * E, ey - (120 + r * 190) * E, (1.2 - r * 0.7) * E, { stun: 1, vx: 14, vy: 0 }, zeit);
    const g = 1 + (1 - Math.min(1, q * 5)) * 3; schrift(x, 'K.O.!', cx, cy - 10 * E, 190 * E * g, '#ffe56b', '#ff3b30', -0.09, W * 0.9 * g); if (q < 0.12) { x.fillStyle = `rgba(255,255,255,${1 - q * 8})`; x.fillRect(-60, -60, W + 120, h + 120); }
  }
  x.restore();
  x.fillStyle = '#000'; const o = Math.min(1, p * 14, (1 - p) * 20 + 0.001); x.fillRect(0, 0, W, balken * o); x.fillRect(0, h - balken * o, W, balken * o);
}
