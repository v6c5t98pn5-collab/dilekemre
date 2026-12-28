/* Die Kämpfer des Federkampfs: gezeichnete 2D-Figuren mit Gelenken, dicken Konturen und Schatten.
   Füße bei (0, 0), Blick nach rechts, y nach unten. Winkel: 0 = hängt nach unten, + = nach vorn. */
import { FIG } from '../figuren.js';

export const KONTUR = '#1a1226';
const S = Math.sin, C = Math.cos;
export function mix(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const dkl = (f, t = 0.32) => mix(f, '#1a1040', t), hl = (f, t = 0.28) => mix(f, '#fff6e0', t);
/* Begleiter: jeder kämpft mit seinem Vogel */
export const GEIST = {
  dilek: { art: 'sittich', farben: [['#ffd93b', '#f3b400', '#fff1a0'], ['#ffffff', '#3d92ea', '#dcecfb'], ['#a9defa', '#fff1a0', '#fff6ad']], glut: '#ff7fc0', glut2: '#ffe56b', name: 'TAUSEND-SITTICH-STURM' },
  emre: { art: 'falke', farben: [['#b5562c', '#6d2a1c', '#ffd9a0']], glut: '#ff4a2e', glut2: '#ffb52e', name: 'KAISERFALKE: HIMMELSBRUCH' },
  mira: { art: 'falke', farben: [['#e5304a', '#7a1030', '#ffb0a0']], glut: '#ff2f6d', glut2: '#ff9f5a', name: 'RUBIN-PHÖNIX' },
  leon: { art: 'falke', farben: [['#f2f8ff', '#8fb8e0', '#ffffff']], glut: '#4fc8ff', glut2: '#e2f8ff', name: 'SCHNEE-EULEN-LAWINE' },
  aylin: { art: 'sittich', farben: [['#4a3a78', '#2a1f4d', '#9a7bff'], ['#5a4a90', '#33265c', '#c79bff']], glut: '#a05aff', glut2: '#ffe56b', name: 'MITTERNACHTS-RABEN' },
  kaan: { art: 'sittich', farben: [['#19c2ae', '#0c6f78', '#ffb052'], ['#2fa0e8', '#12528f', '#ffb052']], glut: '#14e0c8', glut2: '#ffd33d', name: 'EISVOGEL-TSUNAMI' }
};

// ---- Zeichenhilfen ----
function linie(x, p, b, f) { x.strokeStyle = f; x.lineWidth = b; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); }
function form(x, f, mal, b = 3.4) { x.beginPath(); mal(x); x.closePath(); x.fillStyle = f; x.fill(); if (b) { x.strokeStyle = KONTUR; x.lineWidth = b; x.stroke(); } }
/* Zwei Glieder mit gemeinsamer Kontur: [x0,y0,x1,y1,x2,y2], Breiten und Farben */
function glied(x, p, b1, b2, f1, f2, hinten) {
  const [ax, ay, bx, by, cx, cy] = p; x.lineCap = x.lineJoin = 'round';
  linie(x, [ax, ay, bx, by], b1 + 5.4, KONTUR); linie(x, [bx, by, cx, cy], b2 + 5.4, KONTUR);
  const d = hinten ? 0.34 : 0; const F1 = d ? dkl(f1, d) : f1, F2 = d ? dkl(f2, d) : f2;
  linie(x, [bx, by, cx, cy], b2, dkl(F2)); linie(x, [ax, ay, bx, by], b1, dkl(F1)); // Schattenseite
  const o = 1.5; linie(x, [bx + o * 0.5, by - o, cx + o * 0.5, cy - o], b2 - 3, F2); linie(x, [ax + o * 0.5, ay - o, bx + o * 0.5, by - o], b1 - 3, F1);
}

// ---- Körperhaltungen ----
/* y = Hüfte tiefer, t = Oberkörper, h = Kopf, A/a = vorderer/hinterer Arm, B/b = vorderes/hinteres Bein, d = Drehung */
const P = (y, t, h, A, a, B, b, d = 0) => [y, t, h, ...A, ...a, ...B, ...b, d];
const H = {
  steh: P(5, 0.14, -0.05, [0.35, 2.1], [-0.25, 1.75], [0.62, -0.12], [-0.42, -0.62]),
  sprung: P(0, 0.12, 0.1, [2.3, 2.9], [-1.1, -0.4], [1.25, -0.35], [0.05, -0.75]),
  fall: P(0, 0.05, 0.15, [1.9, 2.5], [-1.7, -2.3], [0.75, 0], [-0.35, -0.95]),
  dash: P(15, 0.85, -0.45, [-0.9, -0.5], [-1.3, -0.9], [1.35, 0.1], [-0.95, -1.15]),
  wand: P(0, -0.1, 0.1, [1.5, 2.6], [0.4, 1.2], [0.9, -0.2], [0.3, -0.7]),
  aus: P(12, -0.35, 0.2, [0.9, 2.5], [0.5, 2.3], [0.8, -0.5], [-0.3, -0.9]),
  au: P(0, -0.7, -0.5, [1.9, 1.4], [2.3, 2.6], [1.1, 0.4], [0.5, 0.9]),
  sieg: P(0, -0.05, -0.12, [2.7, 3.3], [-0.5, 0.9], [0.22, 0.05], [-0.25, -0.2])
};
const AH = { // Angriffe: Ausholen, Treffen
  nl: [P(6, -0.1, 0, [-0.8, 0.9], [0.5, 2], [0.5, -0.1], [-0.4, -0.7]), P(7, 0.42, -0.2, [1.5, 1.58], [-0.7, 0.9], [0.8, 0], [-0.7, -0.8])],
  sl: [P(6, 0.35, 0, [0.2, 1.8], [-0.4, 1.2], [0.4, -1.3], [-0.2, -0.4]), P(2, -0.62, 0.35, [-0.5, 0.6], [-1.2, -0.3], [1.68, 1.62], [-0.12, -0.32])],
  dl: [P(18, 0.4, 0, [0.4, 1.6], [-0.6, 0.6], [1.2, -0.7], [0.4, -1.3]), P(23, -0.5, 0.3, [-0.9, -0.2], [-1.3, -0.9], [1.42, 1.5], [1.15, -1.2])],
  na: [P(4, 0.3, 0, [0.1, 1], [-0.4, 0.8], [0.7, -0.4], [-0.2, -0.9]), P(-2, -0.2, -0.35, [2.9, 3.15], [2.3, 2.9], [0.5, -0.1], [-0.5, -0.9])],
  sa: [P(0, -0.25, 0, [-1.1, 0.2], [0.6, 1.9], [0.9, -0.6], [-0.1, -1]), P(0, 0.62, -0.4, [1.55, 1.6], [-1.3, -0.6], [0.5, -0.9], [-0.9, -1.1])],
  da: [P(0, 0.2, 0, [1.6, 2.6], [-1.2, -0.4], [1.3, -0.8], [0.7, -1.2]), P(0, -0.5, 0.35, [-1.6, -2.1], [-2, -2.4], [0.58, 0.5], [0.95, -0.9])],
  re: [P(12, 0.3, 0, [0.1, 1.2], [-0.5, 0.6], [0.9, -0.6], [-0.2, -0.9]), P(-4, -0.08, -0.4, [3.05, 3.12], [-0.6, 0.2], [0.75, -0.7], [-0.15, -0.55])],
  gp: [P(0, 0.1, 0, [2.9, 3.4], [2.7, 3.2], [1.3, -0.7], [0.9, -1]), P(0, 0.55, 0.1, [0.35, 0.2], [0.1, 0.05], [1.5, -0.6], [1.1, -0.9])],
  ns: [P(16, 0.4, 0.2, [0.2, 1.1], [-0.3, 0.8], [1, -0.7], [-0.1, -1.1]), P(-4, -0.18, -0.45, [2.95, 3.1], [-2.6, -3], [0.4, -0.1], [-0.4, -0.6])],
  ss: [P(12, -0.4, 0.2, [-1.4, 0.1], [0.8, 2], [0.7, -0.2], [-0.7, -1]), P(12, 0.75, -0.5, [1.55, 1.57], [-1.5, -1], [1.15, 0.05], [-1, -1.05])],
  ds: [P(-2, -0.3, -0.2, [2.7, 3.3], [2.4, 3], [0.6, -0.3], [-0.3, -0.8]), P(26, 0.95, -0.4, [0.75, 0.35], [-1.5, -1.2], [1.4, -0.9], [-0.7, -1.6])],
  wurf: [P(4, -0.2, 0, [2.4, 3], [0.6, 1.8], [0.6, 0], [-0.4, -0.6]), P(5, 0.5, -0.2, [1.4, 1.3], [-0.9, -0.3], [0.8, 0], [-0.6, -0.8])]
};
const misch = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), sanft = t => t * t * (3 - 2 * t), raus = t => 1 - (1 - t) ** 3;
/* q = { a, af, m (Angriffsdaten), boden, stun, aus, dash, wand, vx, vy, tief }, zeit in Sekunden */
export function haltung(q, zeit) {
  if (q.pose) return H[q.pose] || AH[q.pose][1];
  if (q.stun) { const p = H.au.slice(); p[11] = Math.max(-1.5, Math.min(1.5, -Math.hypot(q.vx, q.vy) * 0.05)); p[7] += S(zeit * 30) * 0.3; p[9] += C(zeit * 27) * 0.3; p[3] += S(zeit * 25) * 0.35; return p; }
  if (q.a && AH[q.a]) {
    const [v, t] = AH[q.a], { vor, da, nach } = q.m, ruhe = q.boden ? H.steh : H.fall; let p;
    if (q.af < vor) p = misch(ruhe, v, raus(Math.min(1, q.af / vor * 1.3))); else if (q.af < vor + da) p = misch(v, t, raus(Math.min(1, (q.af - vor + 1) / 3))); else p = misch(t, ruhe, sanft(Math.min(1, (q.af - vor - da) / nach)));
    if (q.a === 're' && q.af >= vor) p[11] = (q.af - vor) * 0.42 * (q.af < vor + 15 ? 1 : 0); if (q.a === 'na' && q.af >= vor && q.af < vor + da) p[11] = -(q.af - vor) * 0.2;
    if (q.lade) { p[3] += S(zeit * 70) * 0.06; p[0] += 2; } return p;
  }
  if (q.aus) return H.aus; if (q.dash) return H.dash; if (q.wand) return H.wand;
  if (!q.boden) { const p = misch(H.sprung, H.fall, Math.max(0, Math.min(1, (q.vy + 6) / 12))); if (q.wirbel) p[11] = q.wirbel; return p; }
  if (Math.abs(q.vx) > 1.2) { // Laufen: Beine und Arme schwingen gegengleich
    const w = q.lauf, s = S(w), c = C(w), bein = (s, c) => [s * 0.95 + 0.12, s * 0.7 - 0.45 - Math.max(0, c) * 1.15];
    return P(5 - Math.abs(c) * 5, 0.42, -0.25, [-s * 1.15, -s * 0.8 + 1.15], [s * 1.15, s * 0.8 + 1.15], bein(s, c), bein(-s, -c));
  }
  const p = H.steh.slice(), at = S(zeit * 3.4); p[0] += at * 1.6; p[1] += at * 0.02; p[4] += at * 0.08; p[6] -= at * 0.08; return p;
}

// ---- Vögel ----
/* Kleiner Vogel; s = Größe, w = Winkel, f = Flügelschlag -1…1 */
export function sittich(x, px, py, s, w, f, [k, fl, br], kontur = 3) {
  x.save(); x.translate(px, py); x.rotate(w); if (C(w) < 0) x.scale(1, -1); x.scale(s, s); x.lineJoin = 'round';
  form(x, fl, c => { c.moveTo(-8, -3); c.lineTo(-38, 1); c.lineTo(-30, 5); c.lineTo(-34, 9); c.lineTo(-8, 5); }, kontur);
  const flug = (o, g) => form(x, o ? dkl(fl) : fl, c => { c.moveTo(6, -3); c.quadraticCurveTo(0, -34 * g, -20, -40 * g); c.lineTo(-17, -29 * g); c.lineTo(-26, -27 * g); c.lineTo(-20, -17 * g); c.lineTo(-27, -12 * g); c.quadraticCurveTo(-14, 0, -6, 2); }, kontur);
  flug(1, f * 0.8 + 0.25);
  form(x, k, c => { c.moveTo(24, -5); c.quadraticCurveTo(20, -16, 9, -13); c.quadraticCurveTo(-8, -10, -14, 0); c.quadraticCurveTo(-4, 13, 10, 8); c.quadraticCurveTo(22, 5, 24, -5); }, kontur);
  x.fillStyle = br; x.beginPath(); x.ellipse(8, 3, 9, 4, -0.2, 0, 7); x.fill();
  form(x, '#ff9d2e', c => { c.moveTo(22, -9); c.lineTo(31, -3); c.lineTo(22, -1); }, kontur * 0.8); x.fillStyle = KONTUR; x.beginPath(); x.arc(16, -7, 2.6, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(16, -9, 1.6, 1.6);
  flug(0, f); x.restore();
}
/* Großer Raubvogel im Flug nach rechts */
export function falke(x, px, py, s, w, f, [k, fl, br], kontur = 3) {
  x.save(); x.translate(px, py); x.rotate(w); if (C(w) < 0) x.scale(1, -1); x.scale(s, s); x.lineJoin = 'round';
  form(x, fl, c => { c.moveTo(-18, -4); c.lineTo(-52, -10); c.lineTo(-47, -2); c.lineTo(-55, 2); c.lineTo(-47, 6); c.lineTo(-50, 13); c.lineTo(-16, 8); }, kontur);
  const flug = (o, g) => { form(x, o ? dkl(k) : k, c => { c.moveTo(14, -6); c.quadraticCurveTo(12, -44 * g, -18, -66 * g); c.lineTo(-16, -56 * g); c.lineTo(-32, -60 * g); c.lineTo(-27, -47 * g); c.lineTo(-42, -46 * g); c.lineTo(-33, -33 * g); c.lineTo(-44, -27 * g); c.quadraticCurveTo(-26, -8, -10, 2); }, kontur); x.fillStyle = o ? dkl(fl) : fl; x.beginPath(); x.moveTo(6, -10 * g); x.quadraticCurveTo(0, -34 * g, -18, -44 * g); x.lineTo(-15, -30 * g); x.lineTo(-26, -26 * g); x.quadraticCurveTo(-14, -8 * g, 0, -3); x.fill(); };
  flug(1, f * 0.85 + 0.2);
  form(x, k, c => { c.moveTo(40, -9); c.quadraticCurveTo(34, -22, 20, -17); c.quadraticCurveTo(-6, -15, -24, 1); c.quadraticCurveTo(-4, 17, 18, 9); c.quadraticCurveTo(34, 5, 40, -9); }, kontur);
  x.fillStyle = br; x.beginPath(); x.moveTo(34, -4); x.quadraticCurveTo(14, 10, -14, 3); x.quadraticCurveTo(10, -2, 34, -4); x.fill();
  form(x, '#ffb52e', c => { c.moveTo(37, -14); c.quadraticCurveTo(52, -13, 50, 0); c.quadraticCurveTo(44, -5, 37, -4); }, kontur * 0.8);
  x.fillStyle = '#ffe56b'; x.beginPath(); x.arc(30, -11, 3.6, 0, 7); x.fill(); x.fillStyle = KONTUR; x.beginPath(); x.arc(31, -11, 1.9, 0, 7); x.fill(); linie(x, [24, -17, 36, -13], 3, KONTUR);
  for (const o of [0, 8]) { linie(x, [2 - o, 8, 10 - o, 17], 5, KONTUR); linie(x, [2 - o, 8, 10 - o, 17], 2.4, '#ffb52e'); }
  flug(0, f); x.restore();
}
export const geist = (x, id, n, px, py, s, w, f, kontur) => { const g = GEIST[id]; (g.art === 'falke' ? falke : sittich)(x, px, py, g.art === 'falke' ? s * 0.62 : s, w, f, g.farben[n % g.farben.length], kontur); };

// ---- Kopf: Mittelpunkt (0, 0), Blick nach rechts ----
export function kopf(x, id, z = {}) {
  const f = FIG[id], A = f.haar, B = hl(f.haar2, 0.05), D = dkl(A, 0.42), wut = z.wut || 0, weh = z.weh, wx = z.wehen || 0, wy = z.wehenY || 0; x.lineJoin = x.lineCap = 'round';
  // Haare hinten
  if (f.stil === 'lang') { const l = 40; form(x, D, c => { c.moveTo(4, -17); c.quadraticCurveTo(-18, -18, -19, 0); c.quadraticCurveTo(-26 - wx * 0.5, 16 - wy * 0.3, -21 - wx, l - wy); c.lineTo(-14 - wx * 0.9, l - 8 - wy); c.lineTo(-11 - wx * 0.8, l + 3 - wy); c.lineTo(-4 - wx * 0.6, l - 10 - wy * 0.8); c.quadraticCurveTo(2, 18, 4, 6); }); form(x, A, c => { c.moveTo(-6, -14); c.quadraticCurveTo(-21, -8, -18, 8); c.quadraticCurveTo(-20 - wx * 0.6, 22, -15 - wx * 0.8, l - 12 - wy); c.quadraticCurveTo(-10, 18, -6, 6); }, 0); }
  if (f.stil === 'bob') form(x, D, c => { c.moveTo(6, -18); c.quadraticCurveTo(-22, -20, -20, 4); c.lineTo(-23 - wx * 0.4, 17 - wy * 0.3); c.lineTo(-13, 14); c.lineTo(-9, 20); c.lineTo(-2, 10); });
  if (f.stil === 'dutt') { form(x, A, c => c.arc(-13 - wx * 0.1, -19, 9.5, 0, 7)); x.strokeStyle = B; x.lineWidth = 2; x.beginPath(); x.arc(-13, -19, 5, 0.5, 4); x.stroke(); }
  if (f.stil === 'locken') for (const [a, b, r] of [[-15, 2, 7.5], [-17, -6, 8], [-12, 9, 6]]) form(x, D, c => c.arc(a, b, r, 0, 7));
  // Gesicht
  form(x, dkl(f.haut, 0.2), c => { c.moveTo(-12, -12); c.quadraticCurveTo(2, -20, 13, -10); c.lineTo(14.5, -1); c.lineTo(16.5, 3); c.lineTo(13.5, 5); c.quadraticCurveTo(13, f.frau ? 13 : 15, f.frau ? 5 : 6, f.frau ? 15.5 : 16.5); c.quadraticCurveTo(-5, 14, -11, 4); });
  form(x, f.haut, c => { c.moveTo(-9, -12); c.quadraticCurveTo(4, -18, 12.5, -9); c.lineTo(13.6, -1); c.lineTo(15, 2.6); c.lineTo(12.6, 4); c.quadraticCurveTo(12, 11, 6, 12.6); c.quadraticCurveTo(-1, 10, -4, 2); }, 0);
  if (f.bart) { const voll = f.bart === 'voll'; form(x, A, c => { c.moveTo(-9, -3); c.quadraticCurveTo(-3, 6, 4, 5); c.lineTo(8, 4.6); c.lineTo(14, 5); c.lineTo(15.5, 9); c.quadraticCurveTo(17, voll ? 20 : 16, 7, voll ? 25 : 19); c.quadraticCurveTo(-7, voll ? 20 : 15, -11, 3); }, 2.8); linie(x, [1, 10, 4, voll ? 20 : 15], 1.6, B); linie(x, [7, 13, 9, voll ? 20 : 15], 1.6, B); linie(x, [-4, 7, -2, 13], 1.6, B); }
  // Mund, Nase, Augen
  const mund = f.bart ? '#ffffff' : KONTUR;
  if (weh) form(x, '#7a1a28', c => c.ellipse(9.5, 9, 3.6, 3.2, 0, 0, 7), 1.8); else if (wut) { form(x, '#fff', c => { c.moveTo(5, 7); c.lineTo(13, 6.4); c.lineTo(12.4, 10.4); c.lineTo(6, 10.6); }, 1.6); linie(x, [5.5, 8.6, 12.6, 8.4], 0.9, KONTUR); } else linie(x, f.bart ? [6, 9, 10, 9.6, 12.6, 8.6] : [6, 9, 10, 9.8, 12.8, 8], f.bart ? 2.4 : 1.8, f.frau ? '#c23350' : mund);
  const auge = (a, b) => { if (weh) { linie(x, [a - b / 2, -5.5, a + b / 2, -3, a - b / 2, -0.8], 1.9, KONTUR); return; } form(x, '#fff', c => { c.moveTo(a - b / 2, -6 + wut); c.quadraticCurveTo(a, -9 + wut * 2, a + b / 2, -5.6 + wut * 2.6); c.lineTo(a + b / 2 - 0.4, -0.6); c.quadraticCurveTo(a, 1, a - b / 2 + 0.6, -0.8); }, 0); x.save(); x.beginPath(); x.rect(a - b / 2, -7 + wut * 2, b, 8.4 - wut * 2); x.clip(); x.fillStyle = f.auge; x.beginPath(); x.ellipse(a + 0.8, -3, b * 0.33, 3.5, 0, 0, 7); x.fill(); x.fillStyle = KONTUR; x.beginPath(); x.ellipse(a + 1, -3, b * 0.15, 1.9, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(a - 0.4, -5, 1.5, 1.5); x.restore();
    linie(x, [a - b / 2 - (f.frau ? 1.6 : 0.4), -6.2 + wut, a, -8 + wut * 1.8, a + b / 2, -5.8 + wut * 2.4], f.frau ? 2.5 : 1.8, KONTUR); };
  auge(3.2, 6.6); auge(11.2, 4.4); const br = f.frau ? 2.2 : 3.4; linie(x, [-1.2, -10.6 - (weh ? 2 : 0), 3, -12 + wut * 2.4, 6.6, -9.8 + wut * 2.2], br, f.brau); linie(x, [9, -9.8 + wut * 2, 12.8, -11 + wut], br, f.brau);
  if (f.brille) { x.strokeStyle = '#2b2b38'; x.lineWidth = 1.8; for (const [a, b] of [[3.2, 5], [11.6, 3.6]]) { x.beginPath(); x.ellipse(a, -3.4, b, 4.9, 0, 0, 7); x.stroke(); } linie(x, [-2, -4, -9, -5], 1.8, '#2b2b38'); }
  if (z.glut) { x.globalCompositeOperation = 'lighter'; x.fillStyle = z.glut; for (const a of [3.8, 12]) { x.beginPath(); x.ellipse(a, -3.4, 5, 3, 0, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-over'; }
  form(x, f.haut, c => c.ellipse(-7, -0.5, 3.4, 4.6, 0.2, 0, 7), 2.2); if (id === 'dilek') { x.fillStyle = '#ffd33d'; x.beginPath(); x.arc(-7, 5.5, 2, 0, 7); x.fill(); }
  // Haare vorn
  if (f.stil === 'lang') { form(x, A, c => { c.moveTo(13, -11); c.quadraticCurveTo(12, -23, -4, -21.5); c.quadraticCurveTo(-21, -19, -19, 2); c.quadraticCurveTo(-18, 14, -13 - wx * 0.3, 22 - wy * 0.3); c.quadraticCurveTo(-11, 8, -8, -2); c.quadraticCurveTo(-4, -9, 3, -14); c.quadraticCurveTo(9, -14, 13, -11); }); linie(x, [-2, -18, -11, -12, -14, 0], 2.2, B); linie(x, [4, -18, -3, -15], 1.8, B); }
  if (f.stil === 'locken') { for (const [a, b, r] of [[-15, -9, 7.5], [-11, -17, 8], [-2, -21, 8.4], [7, -20, 7.6], [13, -14, 5.8], [-9, -8, 5.6], [2, -14.5, 5.6], [9, -13.5, 4.4]]) form(x, A, c => c.arc(a - wx * 0.15, b, r, 0, 7), 2.6); x.strokeStyle = B; x.lineWidth = 1.9; for (const [a, b, r] of [[-11, -17, 4.4], [-2, -21, 4.6], [7, -20, 4], [-15, -9, 4], [2, -15, 2.8]]) { x.beginPath(); x.arc(a - wx * 0.15, b, r, 2.6, 5.4); x.stroke(); } }
  if (f.stil === 'bob') { form(x, A, c => { c.moveTo(15, -8); c.quadraticCurveTo(14, -23, -4, -22); c.quadraticCurveTo(-23, -20, -21, 2); c.lineTo(-20 - wx * 0.3, 12); c.lineTo(-12, 9); c.lineTo(-8, -6); c.lineTo(0, -8); c.lineTo(3, -11.5); c.lineTo(8, -8); }); linie(x, [4, -18, -8, -17, -15, -8], 2.2, '#6a5f92'); }
  if (f.stil === 'dutt') { form(x, A, c => { c.moveTo(14, -9); c.quadraticCurveTo(12, -22, -4, -20.5); c.quadraticCurveTo(-19, -18, -17, 0); c.lineTo(-10, 3); c.quadraticCurveTo(-10, -8, 0, -12); c.quadraticCurveTo(9, -14, 14, -9); }); linie(x, [5, -16, -6, -15, -12, -7], 2, B); form(x, A, c => { c.moveTo(-9, -4); c.quadraticCurveTo(-12, 8, -8 - wx * 0.2, 14); c.quadraticCurveTo(-5, 4, -5, -6); }, 2); }
  if (f.stil === 'kurz') { form(x, A, c => { c.moveTo(15, -9); c.lineTo(17, -19); c.lineTo(10, -18); c.lineTo(9, -26); c.lineTo(1, -21); c.lineTo(-4, -27); c.lineTo(-8, -20); c.lineTo(-17, -21); c.lineTo(-15, -13); c.lineTo(-20, -9); c.lineTo(-14, 2); c.lineTo(-9, 1); c.lineTo(-8, -8); c.lineTo(0, -10); c.lineTo(4, -14); c.lineTo(8, -9.5); }); linie(x, [6, -20, 0, -17], 2, B); linie(x, [-6, -20, -11, -14], 2, B); }
  if (f.stil === 'kappe') { form(x, A, c => { c.moveTo(-6, -8); c.lineTo(-15, -8); c.lineTo(-14, 5); c.lineTo(-8, 1); }, 2.4); form(x, f.kappe, c => { c.moveTo(13, -9); c.quadraticCurveTo(12, -25, -4, -24); c.quadraticCurveTo(-19, -22, -17, -7); c.quadraticCurveTo(-3, -11, 13, -9); }); form(x, dkl(f.kappe), c => { c.moveTo(10, -13); c.quadraticCurveTo(22, -14, 27, -8); c.quadraticCurveTo(18, -8, 10, -8.5); }); form(x, '#ffd33d', c => c.arc(1, -17, 4, 0, 7), 2); }
}

// ---- Ganze Figur ----
function schuh(x, id, px, py, w, hinten) {
  const f = FIG[id], F = c => (hinten ? dkl(c, 0.3) : c); x.save(); x.translate(px, py); x.rotate(-w * 0.75);
  if (id === 'dilek' || id === 'aylin') { // Ballerinas: flach, der Fußrücken bleibt frei
    form(x, F(f.haut), c => { c.moveTo(-6, -5); c.lineTo(4, -5); c.lineTo(13, 2); c.lineTo(-6, 3); }, 2.8); form(x, F(f.schuh), c => { c.moveTo(-8, -3); c.quadraticCurveTo(-4, 1.5, 5, 0); c.quadraticCurveTo(15, -1.5, 17, 4); c.lineTo(16, 6); c.lineTo(-8, 6); }, 2.8); x.fillStyle = F(hl(f.schuh, 0.5)); x.beginPath(); x.arc(7, 0.5, 2, 0, 7); x.fill();
  } else { form(x, F(f.schuh), c => { c.moveTo(-8, -9); c.lineTo(5, -9); c.quadraticCurveTo(9, -3.5, 16, -3); c.quadraticCurveTo(21, 0, 19.5, 5); c.lineTo(-9, 5); c.quadraticCurveTo(-10, -4, -8, -9); }, 3); form(x, F(f.schuh.toLowerCase() > '#d' ? '#c9ced8' : '#f4f4f4'), c => { c.rect(-10, 3.4, 30, 4); }, 2); if (id === 'emre') { linie(x, [0, 1.5, 3.5, -5], 2.6, F('#8c1c2b')); linie(x, [5, 1.5, 8, -3.4], 2.6, F('#8c1c2b')); } else linie(x, [2, -5, 7, -2], 2, F('#ffffff')); }
  x.restore();
}
function faust(x, id, px, py, w, hinten, waffe) {
  const f = FIG[id], g = GEIST[id], h = hinten ? dkl(f.haut, 0.34) : f.haut;
  if (waffe) { x.save(); x.translate(px, py); x.rotate(Math.PI / 2 - w); for (let i = 0; i < 3; i++) form(x, [g.glut, g.glut2, '#ffffff'][i], c => { c.moveTo(-4, -5 + i * 5); c.quadraticCurveTo(20, -14 + i * 7, 38 - i * 5, -9 + i * 8); c.quadraticCurveTo(22, 0 + i * 5, -4, i * 5); }, 2.4); x.restore(); }
  form(x, h, c => c.arc(px, py, 7.4, 0, 7), 3); x.save(); x.translate(px, py); x.rotate(Math.PI / 2 - w); linie(x, [3, -3.6, 5.4, -3.6], 1.5, KONTUR); linie(x, [3.4, 0, 6, 0], 1.5, KONTUR); linie(x, [3, 3.6, 5.4, 3.6], 1.5, KONTUR); form(x, hinten ? dkl(f.top, 0.4) : dkl(f.top, 0.12), c => c.rect(-9, -6, 5, 12), 2.2); x.restore();
}
/* q wie bei haltung(), dazu wut, weh, glut, wehen; liefert die Position der vorderen Hand */
export function kaempfer(x, id, q, zeit) {
  const f = FIG[id], p = haltung(q, zeit), [y, t, h, A1, A2, a1, a2, B1, B2, b1, b2, d] = p, frau = !!f.frau, L = 23, R = 31, U = 17.5, V = 17;
  x.save(); if (d) { x.translate(0, -52); x.rotate(d); x.translate(0, 52); }
  const hx = 0, hy = -L * 2 - 5 + y, sx = hx + S(t) * R, sy = hy - C(t) * R, bein = (o, u, v) => { const kx = hx + o + S(u) * L, ky = hy + C(u) * L; return [hx + o, hy, kx, ky, kx + S(v) * L, ky + C(v) * L]; }, arm = (o, u, v) => { const ox = sx + C(t) * o, oy = sy + 4 + S(t) * o, kx = ox + S(u) * U, ky = oy + C(u) * U; return [ox, oy, kx, ky, kx + S(v) * V, ky + C(v) * V]; };
  const lang = id === 'emre' || id === 'aylin' || id === 'mira' || id === 'kaan', ae = id === 'kaan' ? '#12a594' : f.top, nackt = id === 'aylin', hose = nackt ? f.haut : f.hose, dick = frau ? 12.5 : 14.5;
  const zb = (u, v, o, hi) => { const g = bein(o, u, v); if (id === 'dilek') { const m = [g[2] + (g[4] - g[2]) * 0.8, g[3] + (g[5] - g[3]) * 0.8]; glied(x, [g[2], g[3], m[0], m[1], g[4], g[5]], 7, 6.5, f.haut, f.haut, hi); glied(x, [g[0], g[1], g[2], g[3], m[0], m[1]], dick, dick - 3.5, hose, hose, hi); } else glied(x, g, dick, dick - 3, hose, nackt ? '#fff' : hose, hi); schuh(x, id, g[4], g[5] - 1, v + 0.1 > 0.9 ? v : q.boden && !q.a ? 0 : v, hi); };
  const za = (u, v, o, hi) => { const g = arm(o, u, v); glied(x, g, frau ? 10 : 13, frau ? 8.5 : 11, ae, lang ? ae : f.haut, hi); if (!lang) { const m = [g[0] + (g[2] - g[0]) * 0.6, g[1] + (g[3] - g[1]) * 0.6]; linie(x, [m[0], m[1], g[2], g[3]], frau ? 7 : 10, hi ? dkl(f.haut, 0.34) : f.haut); } faust(x, id, g[4], g[5], v, hi, q.waffe); return [g[4], g[5]]; };
  za(a1, a2, frau ? 6 : 8, true); zb(b1, b2, frau ? 2.5 : 3, true);
  // Rumpf
  x.save(); x.translate(hx, hy); x.rotate(t); x.lineJoin = 'round'; const s = frau ? 12.5 : 17, w = frau ? 8 : 11.5, hu = frau ? 10.5 : 11;
  const rumpf = c => { c.moveTo(-s, -R + 3); c.quadraticCurveTo(0, -R - 6, s, -R + 3); c.quadraticCurveTo(s + 1, -R + 14, w + (frau ? 2 : 0), -10); c.lineTo(hu, 5); c.lineTo(-hu, 5); c.lineTo(-w, -10); c.quadraticCurveTo(-s - 1, -R + 14, -s, -R + 3); };
  form(x, dkl(f.top), rumpf, 3.6); x.save(); x.beginPath(); rumpf(x); x.clip(); x.fillStyle = f.top; x.beginPath(); x.moveTo(-6, -40); x.quadraticCurveTo(-7, -14, -2, 8); x.lineTo(24, 8); x.lineTo(24, -40); x.fill();
  if (id === 'emre') { x.fillStyle = dkl(f.top, 0.5); x.beginPath(); x.moveTo(-2, -12); x.lineTo(13, -12); x.lineTo(14, -3); x.lineTo(-4, -3); x.fill(); linie(x, [3, -27, 3.5, -17], 1.8, '#fff'); linie(x, [9, -27, 9.5, -19], 1.8, '#fff'); linie(x, [-16, -29, 18, -30], 6, dkl(f.top, 0.45)); }
  if (id === 'dilek') { x.fillStyle = f.haut; x.beginPath(); x.ellipse(6, -34, 8, 7.5, 0.1, 0, 7); x.fill(); x.save(); x.translate(3, -16); sittich(x, 0, 0, 0.32, -0.2, 0.8, ['#ffd93b', '#f3b400', '#fff1a0'], 4); x.restore(); }
  if (id === 'mira') { x.fillStyle = '#23202e'; x.beginPath(); x.moveTo(2, -36); x.lineTo(12, -36); x.lineTo(9, 6); x.lineTo(3, 6); x.fill(); linie(x, [2, -34, 3, 6], 1.6, '#d9dee6'); }
  if (id === 'leon') for (const o of [-24, -13]) linie(x, [-20, o, 20, o - 1], 4, '#fff'); if (id === 'aylin') for (let i = 0; i < 3; i++) { x.fillStyle = '#ffd33d'; x.beginPath(); x.arc(-3 + i * 6, -14, 2, 0, 7); x.fill(); } if (id === 'kaan') { x.fillStyle = '#12a594'; x.fillRect(-20, -40, 19, 50); x.fillRect(12, -40, 9, 50); x.strokeStyle = '#ffd33d'; x.lineWidth = 2.2; x.beginPath(); x.arc(6, -27, 6, 0.2, 2.9); x.stroke(); }
  x.restore(); if (nackt) form(x, f.hose, c => { c.moveTo(-10, 0); c.lineTo(10, 0); c.quadraticCurveTo(16, 10, 18, 17); c.lineTo(7, 14); c.lineTo(0, 18); c.lineTo(-8, 14); c.lineTo(-17, 17); c.quadraticCurveTo(-13, 8, -10, 0); }, 3); else { form(x, f.hose, c => { c.moveTo(-hu, 0); c.lineTo(hu, 0); c.lineTo(hu + 1, 8); c.lineTo(-hu - 1, 8); }, 0); form(x, KONTUR, c => c.rect(-hu - 0.5, -2.5, hu * 2 + 1, 5), 1.5); x.fillStyle = '#ffd33d'; x.fillRect(3, -2.4, 5.5, 4.8); }
  x.restore();
  zb(B1, B2, frau ? -1 : -2, false);
  // Hals und Kopf
  const kx = sx + S(t + h * 0.4) * 13 + 2, ky = sy - C(t + h * 0.4) * 15; linie(x, [sx, sy, kx - 2, ky + 6], frau ? 11.5 : 15, KONTUR); linie(x, [sx, sy - 1, kx - 2, ky + 6], frau ? 7 : 10, dkl(f.haut, 0.25));
  x.save(); x.translate(kx, ky); x.rotate(t * 0.45 + h); x.scale(1.06, 1.06); kopf(x, id, { wut: q.wut ?? (q.a ? 1 : 0), weh: q.weh ?? q.stun, glut: q.glut, wehen: q.wehen, wehenY: q.wehenY }); x.restore();
  const m = za(A1, A2, frau ? -5 : -7, false); x.restore(); return m;
}
