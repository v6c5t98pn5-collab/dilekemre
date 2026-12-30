/* Die Kämpfer des Federkampfs: gezeichnete 2D-Figuren mit Gelenken, dicken Konturen und Schatten.
   Füße bei (0, 0), Blick nach rechts, y nach unten. Winkel: 0 = hängt nach unten, + = nach vorn. */
import { FIG } from '../figuren.js';
import { bart, brille, gesicht, haarHinten, haarVorn, hut, kette, oberteil, ohrring, rock, ruecken, schoss, schuhNeu, schulter } from './brawlkleid.js';

export const KONTUR = '#1a1226';
const S = Math.sin, C = Math.cos;
export function mix(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
export const dkl = (f, t = 0.32) => mix(f, '#1a1040', t), hl = (f, t = 0.28) => mix(f, '#fff6e0', t);
/* Womit jeder kämpft. Vögel hat nur Dilek; art bestimmt, was ding() zeichnet */
export const GEIST = {
  dilek: { art: 'vogel', farben: [['#ffd93b', '#f3b400', '#fff1a0'], ['#ffffff', '#3d92ea', '#dcecfb'], ['#a9defa', '#fff1a0', '#fff6ad']], glut: '#ff7fc0', glut2: '#ffe56b', name: 'TAUSEND-SITTICH-STURM' },
  emre: { art: 'box', farben: [['#e0263a', '#8c1022', '#ff8a8a']], glut: '#ff4a2e', glut2: '#ffb52e', name: 'LETZTE KIPPE, LETZTE RUNDE' },
  mira: { art: 'back', farben: [['#ff9fd0', '#e0669f', '#ffffff']], glut: '#4fa8ff', glut2: '#ffd3ea', name: 'HOCHZEITSTORTE DES GRAUENS' },
  leon: { art: 'loewe', farben: [['#ffb83d', '#c65a14', '#ffe6a0']], glut: '#ff9a1f', glut2: '#fff0a0', name: 'KÖNIGIN DER LÖWEN-PRANKE' },
  aylin: { art: 'rose', farben: [['#e8265e', '#8f0f3a', '#ff9dbb']], glut: '#ff3f7f', glut2: '#a6f27a', name: 'TAUSEND DORNEN' },
  kaan: { art: 'laptop', farben: [['#c3cad5', '#6d7688', '#0d2a4a']], glut: '#14e0c8', glut2: '#7fb8ff', name: 'SYSTEMABSTURZ AUS DEM ALL' }
};

// ---- Zeichenhilfen ----
export function linie(x, p, b, f) { x.strokeStyle = f; x.lineWidth = b; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); }
export function form(x, f, mal, b = 3.4) { x.beginPath(); mal(x); x.closePath(); x.fillStyle = f; x.fill(); if (b) { x.strokeStyle = KONTUR; x.lineWidth = b; x.stroke(); } }
const rund = (c, a, b, w, h, r) => { c.moveTo(a + r, b); c.arcTo(a + w, b, a + w, b + h, r); c.arcTo(a + w, b + h, a, b + h, r); c.arcTo(a, b + h, a, b, r); c.arcTo(a, b, a + w, b, r); };
/* Ein Gliedteil als Muskelform: h = Wölbung hinten, v = Wölbung vorn */
function muskel(ax, ay, bx, by, w0, h, v, w1) {
  const l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l, mx = ax + (bx - ax) * 0.42, my = ay + (by - ay) * 0.42, q = new Path2D(), k0 = 2 * h - (w0 + w1) / 2, k1 = 2 * v - (w0 + w1) / 2;
  q.moveTo(ax + nx * w0, ay + ny * w0); q.quadraticCurveTo(mx + nx * k0, my + ny * k0, bx + nx * w1, by + ny * w1); q.lineTo(bx - nx * w1, by - ny * w1); q.quadraticCurveTo(mx - nx * k1, my - ny * k1, ax - nx * w0, ay - ny * w0); q.closePath();
  const r = new Path2D(q); r.moveTo(ax + w0, ay); r.arc(ax, ay, w0, 0, -7, true); r.moveTo(bx + w1, by); r.arc(bx, by, w1, 0, -7, true); return r;
}
const schattiert = (x, q, f, dx = 2.4, dy = -2, sch = 0.36) => { x.fillStyle = dkl(f, sch); x.fill(q); x.save(); x.clip(q); x.translate(dx, dy); x.fillStyle = f; x.fill(q); x.restore(); };
/* Zwei Glieder mit gemeinsamer Kontur: [x0,y0,x1,y1,x2,y2], Breiten und Farben; stoff = 'jeans' oder 'pulli' malt Falten und Nähte */
function glied(x, p, b1, b2, f1, f2, hinten, stoff) {
  const [ax, ay, bx, by, cx, cy] = p, d = hinten ? 0.36 : 0, F1 = d ? dkl(f1, d) : f1, F2 = d ? dkl(f2, d) : f2, a = b1 / 2, b = b2 / 2, bein = stoff === 'jeans' || b1 > 15.5; x.lineCap = x.lineJoin = 'round';
  const o = muskel(ax, ay, bx, by, a * 1.02, a * (bein ? 1.05 : 0.98), a * (bein ? 1.22 : 1.2), b * 0.98), u = muskel(bx, by, cx, cy, b * 0.98, b * (bein ? 1.32 : 1.12), b * 1.04, b * 0.74);
  x.strokeStyle = KONTUR; x.lineWidth = 5.6; x.stroke(o); x.stroke(u); schattiert(x, u, F2); schattiert(x, o, F1);
  const l1 = Math.hypot(bx - ax, by - ay) || 1, l2 = Math.hypot(cx - bx, cy - by) || 1, t1 = [(bx - ax) / l1, (by - ay) / l1], t2 = [(cx - bx) / l2, (cy - by) / l2], P = (g, w, [tx, ty], ox, oy) => [ox + tx * g + ty * w, oy + ty * g - tx * w]; // w > 0 = vorn
  if (!hinten) { linie(x, [...P(4, a * 0.52, t1, ax, ay), ...P(l1 * 0.62, a * 0.62, t1, ax, ay)], 1.9, hl(F1, 0.3)); linie(x, [...P(5, b * 0.5, t2, bx, by), ...P(l2 * 0.6, b * 0.42, t2, bx, by)], 1.7, hl(F2, 0.3)); }
  if (stoff) { const dk = dkl(F2, 0.42); for (const [g, w0, w1] of [[2, -0.75, 0.15], [5.5, -0.8, -0.1]]) linie(x, [...P(g, b * w0, t2, bx, by), ...P(g - 2.5, b * w1, t2, bx, by)], 1.5, dk); linie(x, [...P(l1 - 5, -a * 0.8, t1, ax, ay), ...P(l1 - 2, 0, t1, ax, ay)], 1.5, dk); linie(x, [...P(l2 * 0.72, b * 0.6, t2, bx, by), ...P(l2 * 0.8, -b * 0.1, t2, bx, by)], 1.4, dk); }
  if (stoff === 'jeans' && !hinten) { x.setLineDash([2.4, 2]); linie(x, [...P(4, -a * 0.25, t1, ax, ay), ...P(l1 - 3, -b * 0.3, t1, ax, ay)], 1, '#c9954a'); x.setLineDash([]); }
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
  sw: [P(6, -0.35, 0.1, [-1.9, -1.3], [0.7, 1.9], [0.3, -0.5], [-0.5, -0.8]), P(9, 0.6, -0.35, [1.62, 1.6], [-1.2, -0.6], [1, 0], [-0.8, -0.95])], // Schwung mit Waffe oder Faust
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
    const [v, t] = AH[q.a === 'sl' && q.schwung ? 'sw' : q.a], { vor, da, nach } = q.m, ruhe = q.boden ? H.steh : H.fall; let p;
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
/* Boxhandschuh, Faust nach rechts */
export function handschuh(x, px, py, s, w, [k, d, h] = GEIST.emre.farben[0], kontur = 3) {
  x.save(); x.translate(px, py); x.rotate(w); if (C(w) < 0) x.scale(1, -1); x.scale(s, s); x.lineJoin = 'round';
  form(x, '#ffffff', c => c.rect(-30, -11, 14, 23), kontur); x.fillStyle = d; x.fillRect(-24, -10, 3, 21);
  form(x, d, c => { c.moveTo(-17, -13); c.quadraticCurveTo(-6, -24, 12, -21); c.quadraticCurveTo(31, -18, 30, 1); c.quadraticCurveTo(29, 18, 10, 18); c.lineTo(-17, 13); }, kontur);
  x.fillStyle = k; x.beginPath(); x.moveTo(-15, -12); x.quadraticCurveTo(-4, -22, 12, -19); x.quadraticCurveTo(28, -16, 27, -1); x.quadraticCurveTo(24, 10, 8, 10); x.lineTo(-15, 6); x.fill();
  form(x, k, c => { c.moveTo(-9, 1); c.quadraticCurveTo(0, -9, 13, -5); c.quadraticCurveTo(21, -1, 13, 5); c.quadraticCurveTo(2, 8, -9, 9); }, kontur * 0.8); x.fillStyle = h; x.beginPath(); x.ellipse(9, -14, 9, 3, 0.1, 0, 7); x.fill(); x.restore();
}
/* Zigarette, Glut nach rechts; f bewegt den Rauch */
export function zigarette(x, px, py, s, w, f = 0, kontur = 3) {
  x.save(); x.translate(px, py); x.rotate(w); x.scale(s, s); x.lineJoin = 'round';
  form(x, '#ffffff', c => c.rect(-12, -5, 38, 10), kontur); x.fillStyle = '#d5d8e2'; x.fillRect(-12, 1.5, 38, 3); form(x, '#e59a4a', c => c.rect(-32, -5, 20, 10), kontur); x.fillStyle = '#b86f28'; for (const [a, b] of [[-28, -2], [-22, 1], [-17, -3], [-25, 3]]) x.fillRect(a, b, 2, 2); x.fillStyle = '#ffd33d'; x.fillRect(-13, -4, 2.4, 8);
  form(x, '#6d6770', c => c.rect(26, -5, 5, 10), kontur * 0.8); form(x, '#ff4a1e', c => { c.moveTo(31, -5); c.quadraticCurveTo(40, 0, 31, 5); }, kontur * 0.8); x.fillStyle = '#ffd33d'; x.beginPath(); x.arc(32.5, 0, 2.2 + S(f * 3) * 0.5, 0, 7); x.fill(); x.restore();
}
/* Demets Backwaren, Mitte bei (px, py): n = 0 Kirschmuffin, 1 Tortenstück, 2 blauer Muffin mit Streuseln, 3 Donut */
export function gebaeck(x, n, px, py, s, w = 0, kontur = 3) {
  x.save(); x.translate(px, py); x.rotate(w); x.scale(s, s); x.lineJoin = x.lineCap = 'round'; n = ((n % 4) + 4) % 4;
  if (n === 3) { form(x, '#d79a4e', c => { c.arc(0, 0, 23, 0, 7); c.moveTo(8, 0); c.arc(0, 0, 8, 0, 7, true); }, kontur); x.strokeStyle = '#ff9fd0'; x.lineWidth = 9.5; x.beginPath(); x.arc(0, -0.5, 15.5, 0, 7); x.stroke(); for (let i = 0; i < 9; i++) { const a = i * 0.7; linie(x, [C(a) * 14, S(a) * 14, C(a + 0.2) * 17.5, S(a + 0.2) * 17.5], 2.6, ['#ffffff', '#4fa8ff', '#ffe56b'][i % 3]); } }
  else if (n === 1) { form(x, '#f3c887', c => { c.moveTo(-24, -9); c.lineTo(24, -9); c.lineTo(24, 18); c.lineTo(-24, 18); }, kontur); x.fillStyle = '#ffffff'; x.fillRect(-23, 1, 46, 5); x.fillStyle = '#e0263a'; x.fillRect(-23, 6, 46, 3); form(x, '#8fd0ff', c => { c.moveTo(-26, -8); c.quadraticCurveTo(-26, -18, -14, -18); c.lineTo(20, -18); c.quadraticCurveTo(27, -17, 26, -8); c.quadraticCurveTo(21, 0, 16, -7); c.quadraticCurveTo(10, 3, 4, -7); c.quadraticCurveTo(-3, 1, -9, -7); c.quadraticCurveTo(-17, 2, -26, -8); }, kontur * 0.85); form(x, '#e0263a', c => c.arc(2, -23, 6, 0, 7), kontur * 0.8); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, -25, 1.8, 0, 7); x.fill(); }
  else { const [f, d] = n ? ['#6fc0ff', '#3f8fe8'] : ['#ff9fd0', '#e0669f'];
    form(x, n ? '#fff6dc' : '#5aa9f0', c => { c.moveTo(-19, 1); c.lineTo(19, 1); c.lineTo(14, 23); c.lineTo(-14, 23); }, kontur); for (const a of [-10, -3.5, 3.5, 10]) linie(x, [a, 4, a * 0.78, 20], 2, n ? '#e8c890' : '#dff0ff');
    form(x, f, c => { c.moveTo(-23, 3); c.quadraticCurveTo(-29, -8, -18, -11); c.quadraticCurveTo(-17, -21, -6, -20); c.quadraticCurveTo(0, -30, 7, -20); c.quadraticCurveTo(18, -21, 18, -11); c.quadraticCurveTo(29, -7, 23, 3); c.quadraticCurveTo(0, 9, -23, 3); }, kontur); linie(x, [-17, -5, -4, -2, 14, -7], 2.6, d); linie(x, [-9, -14, 2, -12, 10, -16], 2.4, d); linie(x, [-15, -9, -11, -15], 2.6, '#ffffffcc');
    if (n) for (const [a, b, c1] of [[-12, -7, '#ffe56b'], [2, -7, '#ff7fc0'], [11, -11, '#ffffff'], [-2, -17, '#ffe56b'], [17, -1, '#ff7fc0'], [-19, 0, '#ffffff']]) linie(x, [a, b, a + 3, b + 2], 2.6, c1); else { form(x, '#e0263a', c => c.arc(1, -26, 6, 0, 7), kontur * 0.8); linie(x, [2, -31, 6, -37], 2.2, '#3f7a35'); x.fillStyle = '#fff'; x.beginPath(); x.arc(-1, -28, 1.8, 0, 7); x.fill(); } }
  x.restore();
}
/* Schmetterling von oben, Kopf nach -y; f = Flügelschlag -1…1 */
export function falter(x, px, py, s, w, f, [k, d, h] = ['#6fc0ff', '#2f6fc4', '#ffffff'], kontur = 2.4) {
  x.save(); x.translate(px, py); x.rotate(w); x.scale(s, s); x.lineJoin = x.lineCap = 'round'; const b = 0.62 + f * 0.36;
  for (const v of [-1, 1]) { x.save(); x.scale(v * b, 1); form(x, d, c => { c.moveTo(1, 1); c.quadraticCurveTo(17, 0, 15, 11); c.quadraticCurveTo(10, 21, 1, 7); }, kontur); form(x, k, c => { c.moveTo(1, 2); c.quadraticCurveTo(3, -17, 18, -17); c.quadraticCurveTo(26, -8, 18, 1); c.quadraticCurveTo(9, 6, 1, 4); }, kontur); x.fillStyle = h; x.beginPath(); x.ellipse(15, -9, 4, 3.4, 0.5, 0, 7); x.ellipse(10, 9, 2.4, 2.8, 0, 0, 7); x.fill(); x.restore(); }
  linie(x, [0, -7, 0, 9], 4.4, KONTUR); linie(x, [0, -7, -4, -14], 1.6, KONTUR); linie(x, [0, -7, 4, -14], 1.6, KONTUR); x.restore();
}
/* Pilates-Ring mit zwei Griffpolstern */
export function pilatesring(x, px, py, s, w, kontur = 3) {
  x.save(); x.translate(px, py); x.rotate(w); x.scale(s, s); x.lineCap = 'round'; for (const [f, b] of [[KONTUR, 6 + kontur * 1.7], ['#4fa8ff', 6], ['#bfe6ff', 1.8]]) { x.strokeStyle = f; x.lineWidth = b; x.beginPath(); x.ellipse(0, 0, 22, 20, 0, 0, 7); x.stroke(); } for (const v of [-1, 1]) form(x, '#ff9fd0', c => rund(c, v * 22 - 5, -10, 10, 20, 4.5), kontur); x.restore();
}
/* Nudelholz, Mitte bei (px, py), liegt waagerecht */
export function nudelholz(x, px, py, s, w, kontur = 3) {
  x.save(); x.translate(px, py); x.rotate(w); x.scale(s, s); x.lineJoin = 'round'; for (const v of [-1, 1]) { form(x, '#3f8fe8', c => rund(c, v > 0 ? 26 : -46, -4.5, 20, 9, 4.5), kontur); }
  form(x, '#e2ae68', c => rund(c, -29, -11, 58, 22, 6), kontur); x.fillStyle = '#c48a44'; x.fillRect(-26, 3.500, 52, 4.500); x.fillStyle = '#f8d8a4'; x.fillRect(-25, -7.500, 50, 3.600); for (const a of [-14, 4, 17]) linie(x, [a, -1, a + 7, -1], 1.3, '#b87a38'); x.restore();
}
/* Löwenkopf, Blick nach rechts; f = Maul auf */
export function loewe(x, px, py, s, w, f, [k, d, h] = GEIST.leon.farben[0], kontur = 3) {
  x.save(); x.translate(px, py); x.rotate(w); if (C(w) < 0) x.scale(1, -1); x.scale(s, s); x.lineJoin = 'round'; const m = 4 + Math.max(0, f) * 7;
  form(x, d, c => { for (let i = 0; i < 22; i++) { const r = i % 2 ? 21 : 32 + S(i * 5 + f * 2) * 2, a = 0.75 + i / 22 * 6.283; c.lineTo(-6 + C(a) * r, S(a) * r); } }, kontur);
  form(x, k, c => { c.moveTo(-14, -15); c.quadraticCurveTo(4, -21, 14, -12); c.lineTo(27, -6); c.lineTo(28, 1); c.lineTo(12, 3); c.lineTo(23, 3 + m); c.quadraticCurveTo(8, 15 + m, -10, 12); }, kontur); form(x, '#7a1a28', c => { c.moveTo(9, 2.5); c.lineTo(27, 2); c.lineTo(22, 4 + m); }, kontur * 0.6); x.fillStyle = '#fff'; for (const a of [18, 24]) { x.beginPath(); x.moveTo(a - 2, 2); x.lineTo(a + 2, 2); x.lineTo(a, 7); x.fill(); }
  form(x, '#3a1a14', c => c.ellipse(27, -6, 3.6, 3, 0.3, 0, 7), 0); form(x, k, c => c.arc(-9, -17, 5.6, 0, 7), kontur * 0.8); x.fillStyle = h; x.beginPath(); x.ellipse(13, -3, 8, 3, 0.2, 0, 7); x.fill(); linie(x, [4, -14, 14, -10], 3, KONTUR); x.fillStyle = '#fff'; x.beginPath(); x.arc(9, -8, 3.4, 0, 7); x.fill(); x.fillStyle = KONTUR; x.beginPath(); x.arc(10.4, -8, 1.8, 0, 7); x.fill(); x.restore();
}
/* Rose mit Stiel und Dornen, Blüte nach rechts */
export function rose(x, px, py, s, w, [k, d, h] = GEIST.aylin.farben[0], kontur = 3) {
  x.save(); x.translate(px, py); x.rotate(w); x.scale(s, s); x.lineJoin = x.lineCap = 'round';
  linie(x, [-36, 3, -16, -2, 6, 0], 4 + kontur * 2, KONTUR); linie(x, [-36, 3, -16, -2, 6, 0], 4, '#3f9a3f'); for (const [a, b, o] of [[-27, 1, -8], [-15, -2, 7], [-6, -1, -8]]) form(x, '#8fd860', c => { c.moveTo(a - 3, b); c.lineTo(a - 5, b + o); c.lineTo(a + 3, b); }, kontur * 0.6);
  for (const [a, b, r, f] of [[8, -9, 10, d], [8, 9, 10, d], [23, -8, 9.5, k], [23, 8, 9.5, k], [28, 0, 8.5, d]]) form(x, f, c => c.arc(a, b, r, 0, 7), kontur); form(x, k, c => c.arc(16, 0, 11, 0, 7), kontur * 0.8); x.strokeStyle = h; x.lineWidth = 2.6; x.beginPath(); x.arc(16, 0, 6.5, 0.4, 4.4); x.stroke(); x.beginPath(); x.arc(17, 1, 2.6, 3, 7); x.stroke(); x.restore();
}
/* Aufgeklappter Laptop von vorn, dreht mit w. bild = eigene Anzeige: 'code', 'blau' (Bluescreen) oder 'laden' */
export function laptop(x, px, py, s, w, [k, d, b] = GEIST.kaan.farben[0], kontur = 3, bild = 'code', zeit = 0) {
  x.save(); x.translate(px, py); x.rotate(w); x.scale(s, s); x.lineJoin = x.lineCap = 'round';
  form(x, k, c => rund(c, -20, -20, 40, 29, 3), kontur); x.fillStyle = bild === 'blau' ? '#1668d8' : b; x.fillRect(-17, -17, 34, 22);
  if (bild === 'blau') { linie(x, [-9, -13, -9, -10], 2.4, '#fff'); linie(x, [-9, -5, -9, -2], 2.4, '#fff'); x.strokeStyle = '#fff'; x.lineWidth = 2.4; x.beginPath(); x.arc(5, -7.500, 7, 2.2, 4.1); x.stroke(); }
  else if (bild === 'laden') { x.strokeStyle = '#2f5a86'; x.lineWidth = 3; x.beginPath(); x.arc(0, -6, 6.500, 0, 7); x.stroke(); x.strokeStyle = '#7fe8ff'; x.beginPath(); x.arc(0, -6, 6.500, zeit * 7, zeit * 7 + 2); x.stroke(); }
  else [[0, 13, '#ff7fae'], [3, 19, '#7fe8ff'], [3, 14, '#b8ff8a'], [6, 17, '#ffe08a'], [0, 9, '#7fe8ff']].forEach(([a, l, f], i) => linie(x, [-14 + a, -14 + i * 4.1, -14 + a + l, -14 + i * 4.1], 1.9, f));
  x.fillStyle = '#ffffff30'; x.beginPath(); x.moveTo(5, -17); x.lineTo(17, -17); x.lineTo(17, -5); x.fill();
  form(x, k, c => { c.moveTo(-20, 9); c.lineTo(20, 9); c.lineTo(27, 19); c.quadraticCurveTo(27, 22, 24, 22); c.lineTo(-24, 22); c.quadraticCurveTo(-27, 22, -27, 19); }, kontur); x.fillStyle = '#2a2d38'; x.beginPath(); x.moveTo(-17, 11); x.lineTo(17, 11); x.lineTo(20, 16); x.lineTo(-20, 16); x.fill(); linie(x, [-16, 13.500, 17, 13.500], 1.6, d); x.setLineDash([2, 2]); linie(x, [-16, 13.500, 17, 13.500], 2.6, '#dfe5ee'); x.setLineDash([]); linie(x, [-5, 18.600, 5, 18.600], 2, d); x.restore();
}
/* Zugeklappter Laptop von der Seite, wie er ihn unter dem Arm trägt */
export function laptopZu(x, px, py, s, w, hinten) { const F = c => (hinten ? dkl(c, 0.2) : c); x.save(); x.translate(px, py); x.rotate(w); x.scale(s, s); form(x, F('#c3cad5'), c => rund(c, -19, -13, 38, 26, 3.500), 3.2); linie(x, [-15, -9, 15, -9], 1.8, F('#eef2f7')); linie(x, [-16, 9.500, 16, 9.500], 1.6, F('#8a93a4')); form(x, F('#14e0c8'), c => c.rect(-3.500, -4, 7, 7), 1.4); x.restore(); }
/* Einzelne Taste von der Tastatur; n wählt das Zeichen darauf */
export function taste(x, px, py, s, w, n = 0, kontur = 3) {
  const v = n % 5, f = ['#3a3f50', '#14b8a8', '#3a3f50', '#e0465a', '#3f7fd8'][v]; x.save(); x.translate(px, py); x.rotate(w); x.scale(s, s); x.lineJoin = x.lineCap = 'round'; form(x, dkl(f, 0.45), c => rund(c, -16, -13, 32, 31, 6), kontur); x.fillStyle = f; x.beginPath(); x.roundRect(-13, -14, 26, 24, 5); x.fill(); linie(x, [-9, -11, 8, -11], 2, hl(f, 0.5));
  const W = p => linie(x, p, 3.4, '#fff'); if (v === 0) { W([-5, 5, 0, -7, 5, 5]); W([-3, 1, 3, 1]); } else if (v === 1) { W([7, -6, 7, 1, -7, 1]); W([-3, -3, -7, 1, -3, 5]); } else if (v === 2) { W([0, -7, 0, 5]); W([-5, -4, 5, 2]); W([-5, 2, 5, -4]); } else if (v === 3) { W([-5, -6, 5, 4]); W([5, -6, -5, 4]); } else { W([0, 5, 0, -6]); W([-5, -1, 0, -6, 5, -1]); } x.restore();
}
/* Das Zeichen der Figur: Vogel, Handschuh oder Zigarette, Gebäck, Löwe, Rose, Laptop oder Taste. n = Variante, s = Größe, w = Winkel, f = Flattern -1…1 */
export function ding(x, id, n, px, py, s, w, f, kontur) {
  const g = GEIST[id], a = g.farben[n % g.farben.length];
  if (g.art === 'vogel') sittich(x, px, py, s, w, f, a, kontur); else if (g.art === 'box') { if (n % 2) zigarette(x, px, py, s, w, f, kontur); else handschuh(x, px, py, s, w, a, kontur); }
  else if (g.art === 'back') gebaeck(x, n, px, py, s, w, kontur); else if (g.art === 'loewe') loewe(x, px, py, s, w, f, a, kontur); else if (g.art === 'rose') rose(x, px, py, s, w, a, kontur); else if (n % 2) taste(x, px, py, s, w, n >> 1, kontur); else laptop(x, px, py, s, w, a, kontur);
}

const zeitRauch = () => performance.now() / 1000;
// ---- Kopf: Mittelpunkt (0, 0), Blick nach rechts ----
export function kopf(x, id, z = {}) {
  const g = z.kleid, f = g ? g.f : FIG[id], hd = g?.frisur ? '' : id, A = f.haar, B = hl(f.haar2, 0.05), D = dkl(A, f.stil === 'zoepfe' ? 0.3 : 0.42), wut = z.wut || 0, weh = z.weh, wx = z.wehen || 0, wy = z.wehenY || 0; x.lineJoin = x.lineCap = 'round';
  // Haare hinten
  if (f.stil === 'neu') haarHinten(x, g, A, B, D, wx, wy);
  if (f.stil === 'lang') { const l = 40; form(x, D, c => { c.moveTo(4, -17); c.quadraticCurveTo(-18, -18, -19, 0); c.quadraticCurveTo(-26 - wx * 0.5, 16 - wy * 0.3, -21 - wx, l - wy); c.lineTo(-14 - wx * 0.9, l - 8 - wy); c.lineTo(-11 - wx * 0.8, l + 3 - wy); c.lineTo(-4 - wx * 0.6, l - 10 - wy * 0.8); c.quadraticCurveTo(2, 18, 4, 6); }); form(x, A, c => { c.moveTo(-6, -14); c.quadraticCurveTo(-21, -8, -18, 8); c.quadraticCurveTo(-20 - wx * 0.6, 22, -15 - wx * 0.8, l - 12 - wy); c.quadraticCurveTo(-10, 18, -6, 6); }, 0); }
  if (f.stil === 'bob') form(x, D, c => { c.moveTo(6, -18); c.quadraticCurveTo(-22, -20, -20, 4); c.lineTo(-23 - wx * 0.4, 17 - wy * 0.3); c.lineTo(-13, 14); c.lineTo(-9, 20); c.lineTo(-2, 10); });
  if (f.stil === 'kinn') { form(x, D, c => { c.moveTo(6, -18); c.quadraticCurveTo(-21, -20, -20, 2); c.quadraticCurveTo(-23 - wx * 0.35, 10, -21 - wx * 0.45, 18 - wy * 0.3); c.quadraticCurveTo(-14 - wx * 0.3, 21 - wy * 0.2, -7, 17); c.lineTo(-2, 8); }); form(x, A, c => { c.moveTo(-6, -14); c.quadraticCurveTo(-20, -8, -18, 6); c.quadraticCurveTo(-20 - wx * 0.3, 12, -17 - wx * 0.35, 16 - wy * 0.25); c.quadraticCurveTo(-10, 15, -7, 6); }, 0); }
  if (f.stil === 'dutt') { form(x, A, c => c.arc(-13 - wx * 0.1, -19, 9.5, 0, 7)); x.strokeStyle = B; x.lineWidth = 2; x.beginPath(); x.arc(-13, -19, 5, 0.5, 4); x.stroke(); }
  if (f.stil === 'locken') for (const [a, b, r] of [[-15, 2, 7.5], [-17, -6, 8], [-12, 9, 6]]) form(x, D, c => c.arc(a, b, r, 0, 7));
  if (f.stil === 'zoepfe') { // offene blonde Mähne, darauf ein geflochtener Zopf mit Schleife
    const l = 46; form(x, D, c => { c.moveTo(4, -18); c.quadraticCurveTo(-21, -20, -20, 0); c.quadraticCurveTo(-29 - wx * 0.5, 18 - wy * 0.3, -27 - wx, l - wy); c.lineTo(-19 - wx * 0.9, l - 7 - wy); c.lineTo(-14 - wx * 0.8, l + 3 - wy); c.lineTo(-7 - wx * 0.6, l - 11 - wy * 0.8); c.quadraticCurveTo(0, 18, 3, 6); }); form(x, A, c => { c.moveTo(-6, -15); c.quadraticCurveTo(-21, -9, -18, 8); c.quadraticCurveTo(-24 - wx * 0.6, 24, -22 - wx * 0.85, l - 9 - wy); c.lineTo(-13 - wx * 0.75, l - 8 - wy); c.quadraticCurveTo(-5 - wx * 0.3, 22, -4, 6); }, 0); linie(x, [-9, 4, -10 - wx * 0.35, 20 - wy * 0.4, -12 - wx * 0.7, 34 - wy * 0.8], 1.8, B);
    for (let i = 0; i < 7; i++) { const t = i / 6, a = -17 - t * 5 - wx * 0.85 * t * t, b = 3 + i * 5.6 - wy * 0.85 * t * t; x.save(); x.translate(a, b); x.rotate((i % 2 ? 0.5 : -0.5) + wx * 0.03 * t); form(x, i % 2 ? A : hl(A, 0.16), c => c.ellipse(0, 0, 6 - i * 0.3, 4.3, 0, 0, 7), 2); linie(x, [-3, -1, 2.500, 1], 1.3, i % 2 ? B : D); x.restore(); }
    const a = -22 - wx * 0.92, b = 42 - wy * 0.9; form(x, B, c => { c.moveTo(a - 3, b); c.lineTo(a - 5 - wx * 0.2, b + 9); c.lineTo(a, b + 7); c.lineTo(a + 4 - wx * 0.2, b + 10); c.lineTo(a + 3, b); }, 2); for (const v of [-1, 1]) form(x, '#ff7a1e', c => { c.moveTo(a, b); c.quadraticCurveTo(a + v * 5, b - 7, a + v * 9, b - 3); c.quadraticCurveTo(a + v * 8, b + 4, a, b); }, 1.8); form(x, '#ffcf33', c => c.arc(a, b, 1.9, 0, 7), 1.4); }
  // Gesicht
  form(x, dkl(f.haut, 0.2), c => { c.moveTo(-12, -12); c.quadraticCurveTo(2, -20, 13, -10); c.lineTo(14.5, -1); c.lineTo(16.5, 3); c.lineTo(13.5, 5); c.quadraticCurveTo(13, f.frau ? 13 : 15, f.frau ? 5 : 6, f.frau ? 15.5 : 16.5); c.quadraticCurveTo(-5, 14, -11, 4); });
  form(x, f.haut, c => { c.moveTo(-9, -12); c.quadraticCurveTo(4, -18, 12.5, -9); c.lineTo(13.6, -1); c.lineTo(15, 2.6); c.lineTo(12.6, 4); c.quadraticCurveTo(12, 11, 6, 12.6); c.quadraticCurveTo(-1, 10, -4, 2); }, 0);
  x.fillStyle = dkl(f.haut, 0.22); x.beginPath(); x.moveTo(13, 1); x.lineTo(16, 3.4); x.lineTo(11, 4.4); x.fill(); x.fillStyle = f.frau ? '#ff8f9c66' : '#e0705044'; x.beginPath(); x.ellipse(2.500, 3.4, 3.6, 1.9, -0.1, 0, 7); x.fill(); x.fillStyle = hl(f.haut, 0.55); x.beginPath(); x.ellipse(13.6, 0.2, 0.9, 1.7, -0.3, 0, 7); x.fill();
  if (f.bart) { const voll = f.bart === 'voll'; form(x, A, c => { c.moveTo(-9, -3); c.quadraticCurveTo(-3, 6, 4, 5); c.lineTo(8, 4.6); c.lineTo(14, 5); c.lineTo(15.5, 9); c.quadraticCurveTo(17, voll ? 20 : 16, 7, voll ? 25 : 19); c.quadraticCurveTo(-7, voll ? 20 : 15, -11, 3); }, 2.8); linie(x, [1, 10, 4, voll ? 20 : 15], 1.6, B); linie(x, [7, 13, 9, voll ? 20 : 15], 1.6, B); linie(x, [-4, 7, -2, 13], 1.6, B); if (voll) { form(x, D, c => { c.moveTo(-10, 4); c.quadraticCurveTo(-7, 17, 2, 22); c.lineTo(5, 27); c.lineTo(7, 23.500); c.lineTo(11, 26); c.quadraticCurveTo(12, 20, 14.500, 17); c.quadraticCurveTo(8, 22, 1, 17); c.quadraticCurveTo(-6, 13, -10, 4); }, 0); for (const [a, b, e, g] of [[-6, 6, -3, 12], [-1, 9, 1, 17], [4, 14, 6, 21], [11, 13, 11, 19]]) linie(x, [a, b, e, g], 1.3, hl(B, 0.12)); form(x, A, c => { c.moveTo(4, 5.500); c.quadraticCurveTo(9, 2.6, 15.500, 5); c.quadraticCurveTo(16, 7.6, 13, 7.4); c.quadraticCurveTo(9, 5.8, 4, 8); }, 1.6); } }
  if (g?.bart) bart(x, g, A, B, D);
  // Mund, Nase, Augen
  const mund = f.bart ? '#ffffff' : KONTUR;
  if (weh) form(x, '#7a1a28', c => c.ellipse(9.5, 9, 3.6, 3.2, 0, 0, 7), 1.8); else if (wut) { form(x, '#fff', c => { c.moveTo(5, 7); c.lineTo(13, 6.4); c.lineTo(12.4, 10.4); c.lineTo(6, 10.6); }, 1.6); linie(x, [5.5, 8.6, 12.6, 8.4], 0.9, KONTUR); } else linie(x, f.bart ? [6, 9, 10, 9.6, 12.6, 8.6] : [6, 9, 10, 9.8, 12.8, 8], f.bart ? 2.4 : 1.8, f.frau ? '#c23350' : mund);
  const auge = (a, b) => { if (weh) { linie(x, [a - b / 2, -5.5, a + b / 2, -3, a - b / 2, -0.8], 1.9, KONTUR); return; } form(x, '#fff', c => { c.moveTo(a - b / 2, -6 + wut); c.quadraticCurveTo(a, -9 + wut * 2, a + b / 2, -5.6 + wut * 2.6); c.lineTo(a + b / 2 - 0.4, -0.6); c.quadraticCurveTo(a, 1, a - b / 2 + 0.6, -0.8); }, 0); x.save(); x.beginPath(); x.rect(a - b / 2, -7 + wut * 2, b, 8.4 - wut * 2); x.clip(); x.fillStyle = f.auge; x.beginPath(); x.ellipse(a + 0.8, -3, b * 0.33, 3.5, 0, 0, 7); x.fill(); x.fillStyle = KONTUR; x.beginPath(); x.ellipse(a + 1, -3, b * 0.15, 1.9, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(a - 0.4, -5, 1.5, 1.5); x.restore();
    linie(x, [a - b / 2 - (f.frau ? 1.6 : 0.4), -6.2 + wut, a, -8 + wut * 1.8, a + b / 2, -5.8 + wut * 2.4], f.frau ? 2.5 : 1.8, KONTUR); };
  auge(3.2, 6.6); auge(11.2, 4.4); const br = f.frau ? 2.2 : 3.4; linie(x, [-1.2, -10.6 - (weh ? 2 : 0), 3, -12 + wut * 2.4, 6.6, -9.8 + wut * 2.2], br, f.brau); linie(x, [9, -9.8 + wut * 2, 12.8, -11 + wut], br, f.brau);
  if (f.brille) { x.strokeStyle = '#2b2b38'; x.lineWidth = 1.8; for (const [a, b] of [[3.2, 5], [11.6, 3.6]]) { x.beginPath(); x.ellipse(a, -3.4, b, 4.9, 0, 0, 7); x.stroke(); } linie(x, [-2, -4, -9, -5], 1.8, '#2b2b38'); }
  if (g) { gesicht(x, g); if (g.brille) brille(x, g); }
  if (z.glut) { x.globalCompositeOperation = 'lighter'; x.fillStyle = z.glut; for (const a of [3.8, 12]) { x.beginPath(); x.ellipse(a, -3.4, 5, 3, 0, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-over'; }
  form(x, f.haut, c => c.ellipse(-7, -0.5, 3.4, 4.6, 0.2, 0, 7), 2.2); if (id === 'dilek') { x.fillStyle = '#ffd33d'; x.beginPath(); x.arc(-7, 5.5, 2, 0, 7); x.fill(); } if (g) ohrring(x, g);
  if (id === 'emre' && !weh) { zigarette(x, 21, 10.5, 0.4, 0.12, zeitRauch(), 5); x.strokeStyle = '#ffffffb0'; x.lineWidth = 2.4; const t = zeitRauch(); x.beginPath(); for (let i = 0; i < 7; i++) x.lineTo(34 + S(t * 3 - i * 0.9) * (0.6 + i * 0.7) - wx * i * 0.18, 8 - i * 4); x.stroke(); }
  // Haare vorn
  if (f.stil === 'neu') haarVorn(x, g, A, B, D, wx);
  if (f.stil === 'lang') { form(x, A, c => { c.moveTo(13, -11); c.quadraticCurveTo(12, -23, -4, -21.5); c.quadraticCurveTo(-21, -19, -19, 2); c.quadraticCurveTo(-18, 14, -13 - wx * 0.3, 22 - wy * 0.3); c.quadraticCurveTo(-11, 8, -8, -2); c.quadraticCurveTo(-4, -9, 3, -14); c.quadraticCurveTo(9, -14, 13, -11); }); linie(x, [-2, -18, -11, -12, -14, 0], 2.2, B); linie(x, [4, -18, -3, -15], 1.8, B);
    for (const [q, f1, b1] of [[[-6, -20, -15, -13, -17, 0, -15, 12], D, 1.6], [[1, -20, -8, -14, -11, -4], D, 1.4], [[8, -20, 1, -17, -5, -11], D, 1.3], [[-9, -18.5, -15.500, -9, -15.500, 4], hl(B, 0.3), 1.3], [[10, -17, 4, -16], hl(B, 0.3), 1.2]]) linie(x, q, b1, f1);
    if (hd === 'dilek') for (const [w, f1, l] of [[-2.55, '#ffd93b', 19], [-2.15, '#6cc3f5', 22], [-1.75, '#ff7fc0', 17]]) { x.save(); x.translate(-9, -17); x.rotate(w - wx * 0.02); form(x, f1, c => { c.moveTo(0, 0); c.quadraticCurveTo(l * 0.5, -6, l, 0); c.quadraticCurveTo(l * 0.5, 5, 0, 0); }, 2); linie(x, [3, 0, l - 4, 0], 1, '#ffffff'); x.restore(); }
    if (hd === 'dilek') form(x, '#ffd33d', c => c.arc(-9, -17, 3, 0, 7), 1.8); }
  if (f.stil === 'locken') {
    const L = [[-16, -8, 7.5], [-13, -17, 7.8], [-5, -22, 8], [4, -23, 7.6], [11, -19, 6.6], [15, -13, 4.8], [-10, -7, 5.4], [-3, -15, 6.4], [5, -15.5, 5.6], [10.5, -12.500, 3.8]];
    x.strokeStyle = KONTUR; x.lineWidth = 5.4; x.beginPath(); for (const [a, b, r] of L) { x.moveTo(a + r - wx * 0.15, b); x.arc(a - wx * 0.15, b, r, 0, 7); } x.stroke(); x.fillStyle = D; x.fill();
    for (const [a, b, r] of L) { x.fillStyle = A; x.beginPath(); x.arc(a + 1 - wx * 0.15, b - 1.2, r * 0.86, 0, 7); x.fill(); }
    for (const [a, b, r] of L) { x.strokeStyle = D; x.lineWidth = 1.5; x.beginPath(); x.arc(a - wx * 0.15, b, r * 0.92, 0.3, 2.7); x.stroke(); x.strokeStyle = B; x.lineWidth = 1.7; x.beginPath(); x.arc(a - wx * 0.15, b - 0.4, r * 0.55, 2.9, 6); x.stroke(); x.strokeStyle = hl(B, 0.35); x.lineWidth = 1.2; x.beginPath(); x.arc(a + 0.6 - wx * 0.15, b - 1, r * 0.72, 4, 5.4); x.stroke(); }
    for (const [a, b] of [[-20, -2], [-19, -17], [-9, -27], [8, -28], [16, -20]]) { x.strokeStyle = KONTUR; x.lineWidth = 4.6; x.beginPath(); x.arc(a - wx * 0.3, b, 3.4, 0, 7); x.stroke(); x.fillStyle = A; x.fill(); }
  }
  if (f.stil === 'bob') { form(x, A, c => { c.moveTo(15, -8); c.quadraticCurveTo(14, -23, -4, -22); c.quadraticCurveTo(-23, -20, -21, 2); c.lineTo(-20 - wx * 0.3, 12); c.lineTo(-12, 9); c.lineTo(-8, -6); c.lineTo(0, -8); c.lineTo(3, -11.5); c.lineTo(8, -8); }); linie(x, [4, -18, -8, -17, -15, -8], 2.2, hl(B, 0.25)); }
  if (f.stil === 'kinn') { // Dileks Scheitel, aber nur kinnlang und nach innen geföhnt
    form(x, A, c => { c.moveTo(13, -11); c.quadraticCurveTo(12, -23, -4, -21.5); c.quadraticCurveTo(-21, -19, -19.5, 1); c.quadraticCurveTo(-20 - wx * 0.2, 9, -17 - wx * 0.3, 15 - wy * 0.2); c.quadraticCurveTo(-11 - wx * 0.15, 17 - wy * 0.2, -7, 11); c.quadraticCurveTo(-11, 5, -8, -2); c.quadraticCurveTo(-4, -9, 3, -14); c.quadraticCurveTo(9, -14, 13, -11); }); linie(x, [-2, -18, -11, -12, -14, 0], 2.2, B); linie(x, [4, -18, -3, -15], 1.8, B);
    for (const [q, f1, b1] of [[[-6, -20, -15, -13, -17, -1, -16, 9], D, 1.6], [[1, -20, -8, -14, -11, -4], D, 1.4], [[8, -20, 1, -17, -5, -11], D, 1.3], [[-9, -18.5, -15.5, -9, -15.5, 4], hl(B, 0.3), 1.3], [[10, -17, 4, -16], hl(B, 0.3), 1.2]]) linie(x, q, b1, f1);
  }
  if (hd === 'mira' && !g?.hut) falter(x, -10, -15, 0.55, -0.7, 0.75, undefined, 4); // Haarspange
  if (f.stil === 'dutt') { form(x, A, c => { c.moveTo(14, -9); c.quadraticCurveTo(12, -22, -4, -20.5); c.quadraticCurveTo(-19, -18, -17, 0); c.lineTo(-10, 3); c.quadraticCurveTo(-10, -8, 0, -12); c.quadraticCurveTo(9, -14, 14, -9); }); linie(x, [5, -16, -6, -15, -12, -7], 2, B); form(x, A, c => { c.moveTo(-9, -4); c.quadraticCurveTo(-12, 8, -8 - wx * 0.2, 14); c.quadraticCurveTo(-5, 4, -5, -6); }, 2); }
  if (f.stil === 'zoepfe') { // Scheitel, Strähne vor dem Ohr, schmaler Flechtkranz mit Edelweiß
    form(x, A, c => { c.moveTo(14.500, -9); c.quadraticCurveTo(14, -23, -4, -22); c.quadraticCurveTo(-21, -20, -20, 2); c.quadraticCurveTo(-19 - wx * 0.2, 14, -14 - wx * 0.35, 21 - wy * 0.3); c.quadraticCurveTo(-10, 9, -8, -2); c.quadraticCurveTo(-3, -9, 4, -14.500); c.quadraticCurveTo(10, -14, 14.500, -9); }); for (const [q, f1, b1] of [[[2, -15, -9, -9, -14, 3], B, 2], [[-9, -10, -15, -3, -16, 12], D, 1.5], [[9, -15.500, 4, -16.500], B, 1.6], [[-14, -9, -17.500, 0], hl(B, 0.3), 1.3]]) linie(x, q, b1, f1);
    for (let i = 0; i < 8; i++) { const w = 3.75 + i * 0.27, a = -3 + C(w) * 15.500, b = -4 + S(w) * 16.500; x.save(); x.translate(a, b); x.rotate(w + 1.57 + (i % 2 ? 0.5 : -0.5)); x.fillStyle = D; x.beginPath(); x.ellipse(0, 0, 4.300, 3, 0, 0, 7); x.fill(); x.fillStyle = i % 2 ? B : hl(B, 0.35); x.beginPath(); x.ellipse(0, -0.300, 3.500, 2.100, 0, 0, 7); x.fill(); x.restore(); }
    x.save(); x.translate(-11, -13); for (let i = 0; i < 7; i++) { x.rotate(0.898); form(x, '#ffffff', c => { c.moveTo(0, 0); c.quadraticCurveTo(3, -2.600, 0, -6.500); c.quadraticCurveTo(-3, -2.600, 0, 0); }, 1.4); } form(x, '#ffcf33', c => c.arc(0, 0, 2.100, 0, 7), 1.2); x.restore(); form(x, '#ffcf33', c => c.arc(-7, 6, 1.7, 0, 7), 1.3);
  }
  if (hd === 'aylin' && !g?.hut) { for (const [a, b, e, g] of [[8, -17, -4, -17], [3, -14, -10, -11], [-4, -18, -15, -8]]) linie(x, [a, b, e, g], 1.4, D); linie(x, [6, -18, -3, -18.500], 1.3, hl(B, 0.4)); for (const w of [2.5, 3.6]) { x.save(); x.translate(-11, -14); x.rotate(w); form(x, '#4aa84c', c => { c.moveTo(0, 0); c.quadraticCurveTo(7, -6, 14, 0); c.quadraticCurveTo(7, 5, 0, 0); }, 2); x.restore(); } rose(x, -14, -12, 0.42, -0.6, GEIST.aylin.farben[0], 5); }
  if (f.stil === 'scheitel') { // Mittelscheitel: zwei Vorhänge, der hintere legt sich über das Ohr
    form(x, D, c => { c.moveTo(-3, -19); c.quadraticCurveTo(-22, -18, -19.500, 1); c.lineTo(-16.500 - wx * 0.2, 6); c.lineTo(-13, 4); c.lineTo(-10 - wx * 0.1, 8); c.lineTo(-7, 0); }, 2.8);
    form(x, A, c => { c.moveTo(6, -21); c.quadraticCurveTo(-3, -26, -11, -20.500); c.quadraticCurveTo(-21, -15, -18.500, -1); c.quadraticCurveTo(-17 - wx * 0.3, 3, -13 - wx * 0.35, 3 - wy * 0.2); c.quadraticCurveTo(-13, 0, -9, -1.500); c.quadraticCurveTo(-5, -4, -4.500, -8); c.quadraticCurveTo(1, -12, 6, -21); }, 2.8);
    form(x, A, c => { c.moveTo(6, -21); c.quadraticCurveTo(12, -24.500, 16, -17.500); c.quadraticCurveTo(19 - wx * 0.15, -11, 17.500 - wx * 0.3, -5 - wy * 0.2); c.quadraticCurveTo(14.500, -8, 13.500, -11.500); c.quadraticCurveTo(9, -14, 6, -21); }, 2.8);
    linie(x, [6, -20.500, 5.400, -17], 1.6, hl(f.haut, 0.2)); // Scheitellinie
    for (const [q, f1, b1] of [[[2, -20, -5, -14, -9, -5], B, 1.9], [[-2, -21.500, -10, -15, -13, -3], B, 1.7], [[-8, -20, -15.500, -12, -16, -2], hl(B, 0.22), 1.4], [[3.500, -18.500, -1, -12.500], D, 1.4], [[9.500, -20, 13.500, -15, 16, -9], B, 1.7], [[12, -20.500, 16, -14], hl(B, 0.25), 1.3]]) linie(x, q, b1, f1);
  }
  if (g) hut(x, g);
}

// ---- Ganze Figur ----
function schuh(x, id, px, py, w, hinten, g) {
  const f = g ? g.f : FIG[id], F = c => (hinten ? dkl(c, 0.3) : c); x.save(); x.translate(px, py); x.rotate(-w * 0.75);
  x.scale(1.1, 1.1);
  if (g?.schuh) schuhNeu(x, g, F); else if (id === 'dilek') { // Ballerinas mit Schleife und Riemchen
    form(x, F(f.haut), c => { c.moveTo(-6, -7); c.lineTo(3, -7); c.lineTo(13, 2); c.lineTo(-6, 3); }, 2.8); form(x, F(f.schuh), c => { c.moveTo(-8.5, -4); c.quadraticCurveTo(-4, 2, 5, 0); c.quadraticCurveTo(15, -2, 18, 4); c.lineTo(17, 6.5); c.lineTo(-9, 6.5); }, 2.8); x.fillStyle = F(dkl(f.schuh, 0.45)); x.fillRect(-8, 4.4, 25, 2); linie(x, [-5, -5, 5, -4], 2.2, F(f.schuh)); linie(x, [8, 1, 14, 1.6], 1.6, F('#ffd3ea')); form(x, F('#fff1a0'), c => { c.moveTo(6, 0); c.lineTo(2, -4); c.lineTo(3, 2); c.lineTo(6, 0); c.lineTo(10, -4); c.lineTo(10, 2); }, 1.4);
  } else if (id === 'emre') { // hohe Sneaker mit Zunge, Streifen, Sohle
    form(x, F('#f6f6f8'), c => { c.moveTo(-9, -13); c.lineTo(2, -13); c.lineTo(5, -9); c.quadraticCurveTo(10, -3.5, 16, -3.2); c.quadraticCurveTo(21.5, 0, 20, 5); c.lineTo(-10, 5); c.quadraticCurveTo(-11, -5, -9, -13); }, 3); x.fillStyle = F('#cfd3de'); x.beginPath(); x.moveTo(-9, -4); x.quadraticCurveTo(2, 4, 19, 2); x.lineTo(19, 5); x.lineTo(-9, 5); x.fill(); form(x, F('#b3202f'), c => { c.moveTo(-9, -13); c.lineTo(-4, -13); c.lineTo(-3, 3); c.lineTo(-10, 3); }, 1.6); form(x, F('#b3202f'), c => { c.moveTo(-1, 2); c.lineTo(5, -4); c.lineTo(9, -2.500); c.lineTo(4, 2.500); }, 1.2); form(x, F('#ffffff'), c => { c.moveTo(-11.5, 3); c.lineTo(20.5, 3); c.lineTo(19, 8); c.lineTo(-10.5, 8); }, 2.4); linie(x, [-8, 6, 17, 6], 1.3, F('#b3202f')); for (const [a, b] of [[4, -9], [7, -6.500], [10.5, -4.500]]) linie(x, [a - 3, b + 1.6, a + 1, b], 1.5, F('#3a3444'));
  } else if (id === 'leon') { // Haferlschuhe mit Silberschnalle, weiße Stutzen mit oranger Borte
    form(x, F('#ffffff'), c => { c.moveTo(-8, -21); c.lineTo(5, -21); c.lineTo(4.500, -4); c.lineTo(-8, -4); }, 2.8); linie(x, [-6.500, -17.500, 3.500, -17.500], 3, F('#ff8a2a')); for (const o of [-4, 0]) linie(x, [o, -14, o, -8], 1.2, F('#cfc8d8'));
    form(x, F('#8a5530'), c => { c.moveTo(-9, -8); c.quadraticCurveTo(-2, -5, 5, -8); c.quadraticCurveTo(9, -3, 15, -2.600); c.quadraticCurveTo(19.500, 0, 18.500, 5); c.lineTo(-10, 5); c.quadraticCurveTo(-10.500, -3, -9, -8); }, 2.8); linie(x, [-7, 0, 2, 1, 16, 2.500], 2, F('#5c351c')); linie(x, [8, -2.200, 14, -0.800], 1.6, F('#d09a68')); form(x, F('#2b2b38'), c => { c.moveTo(-11, 3.400); c.lineTo(19, 3.400); c.lineTo(17.500, 7); c.lineTo(-10, 7); }, 2.2); form(x, F('#e8edf3'), c => c.rect(1.500, -5.500, 5, 5), 1.4);
  } else if (id === 'mira') { // himmelblaue Turnschuhe mit Schmetterling
    form(x, F(f.schuh), c => { c.moveTo(-9, -10); c.lineTo(4, -10); c.quadraticCurveTo(9, -3.5, 16, -3); c.quadraticCurveTo(21, 0, 19.5, 5); c.lineTo(-10, 5); c.quadraticCurveTo(-10.5, -4, -9, -10); }, 3); x.fillStyle = F(dkl(f.schuh, 0.25)); x.beginPath(); x.moveTo(-8, -4); x.quadraticCurveTo(3, 4, 18, 2); x.lineTo(18, 4); x.lineTo(-8, 4); x.fill(); form(x, F('#ffffff'), c => c.rect(-11, 3.2, 31, 4.6), 2.2); for (const [a, b] of [[6, -7], [9.5, -4.6]]) linie(x, [a - 4, b + 1.8, a, b], 1.7, F('#ffffff')); falter(x, -3.5, -2.5, 0.26, 0, 0.7, [F('#ffffff'), F('#ff9fd0'), F('#ffd3ea')], 5);
  } else if (id === 'kaan') { // hohe Leinenschuhe: schwarzer Stoff, weiße Kappe, Senkel, Sohle mit schwarzem Streifen
    form(x, F('#25252e'), c => { c.moveTo(-9, -17); c.lineTo(4, -17); c.lineTo(5, -9); c.quadraticCurveTo(10, -3.500, 16, -2.600); c.lineTo(17, 5); c.lineTo(-10, 5); c.quadraticCurveTo(-10.500, -5, -9, -17); }, 3); x.fillStyle = F('#3a3a48'); x.beginPath(); x.moveTo(-4, -16); x.lineTo(1, -16); x.quadraticCurveTo(1, -5, 9, 1); x.lineTo(-2, 1); x.fill();
    form(x, F('#fbfaf5'), c => { c.moveTo(10.500, 4); c.quadraticCurveTo(10, -3.600, 15, -3.200); c.quadraticCurveTo(21, -1, 20.500, 4); }, 2.2); form(x, F('#fbfaf5'), c => { c.moveTo(-11, 2.600); c.lineTo(20.800, 2.600); c.lineTo(20, 8); c.lineTo(-10.500, 8); }, 2.4); linie(x, [-9.500, 4.600, 19, 4.600], 1.3, F('#25252e')); linie(x, [-8, -15.500, -8.500, 1], 1.8, F('#e9e6dd'));
    for (const [a, b] of [[4.500, -14], [5, -10.600], [7, -7.400], [10, -4.600]]) linie(x, [a - 5, b + 1.800, a, b], 1.9, F('#ffffff'));
  } else if (id === 'aylin') { // Ballerinas: flach, der Fußrücken bleibt frei
    form(x, F(f.haut), c => { c.moveTo(-6, -5); c.lineTo(4, -5); c.lineTo(13, 2); c.lineTo(-6, 3); }, 2.8); form(x, F(f.schuh), c => { c.moveTo(-8, -3); c.quadraticCurveTo(-4, 1.5, 5, 0); c.quadraticCurveTo(15, -1.5, 17, 4); c.lineTo(16, 6); c.lineTo(-8, 6); }, 2.8); x.fillStyle = F(hl(f.schuh, 0.5)); x.beginPath(); x.arc(7, 0.5, 2, 0, 7); x.fill();
  } else { form(x, F(f.schuh), c => { c.moveTo(-8, -9); c.lineTo(5, -9); c.quadraticCurveTo(9, -3.5, 16, -3); c.quadraticCurveTo(21, 0, 19.5, 5); c.lineTo(-9, 5); c.quadraticCurveTo(-10, -4, -8, -9); }, 3); form(x, F(f.schuh.toLowerCase() > '#d' ? '#c9ced8' : '#f4f4f4'), c => { c.rect(-10, 3.4, 30, 4); }, 2); if (id === 'emre') { linie(x, [0, 1.5, 3.5, -5], 2.6, F('#8c1c2b')); linie(x, [5, 1.5, 8, -3.4], 2.6, F('#8c1c2b')); } else linie(x, [2, -5, 7, -2], 2, F('#ffffff')); }
  x.restore();
}
/* Waffe in der Hand; +x zeigt vom Arm weg. n = 1 oder 2 (siehe WAFFEN in den Regeln), 3 = Bombe */
export function bombe(x, px, py, s, zeit) { x.save(); x.translate(px, py); x.scale(s, s); linie(x, [6, -14, 13, -24, 20, -22], 6, KONTUR); linie(x, [6, -14, 13, -24, 20, -22], 2.6, '#e8d9b0'); form(x, '#3a3450', c => c.arc(0, 0, 17, 0, 7), 3.4); x.fillStyle = '#8a82b0'; x.beginPath(); x.ellipse(-6, -8, 5, 3, -0.7, 0, 7); x.fill(); form(x, '#ff4a2e', c => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 9 + S(zeit * 40) * 2, a = i * 0.628 + zeit * 6; c.lineTo(21 + C(a) * r, -22 + S(a) * r); } }, 2); x.restore(); }
function bogen(x, f1, f2, zier) { x.lineCap = 'round'; const b = (d, f) => { x.strokeStyle = f; x.lineWidth = d; x.beginPath(); x.moveTo(-6, -40); x.quadraticCurveTo(14, -32, 12, 0); x.quadraticCurveTo(14, 32, -6, 40); x.stroke(); }; linie(x, [-6, -40, -8, 0, -6, 40], 2, '#ffffff'); b(12, KONTUR); b(6.500, f1); for (const s of [-1, 1]) form(x, f2, c => { c.moveTo(-4, 40 * s); c.lineTo(-18, 50 * s); c.lineTo(-2, 47 * s); c.lineTo(8, 34 * s); }, 2.4); zier?.(); }
export function waffenbild(x, id, n, zeit = 0) {
  const g = GEIST[id], a = g.farben[0]; x.lineJoin = x.lineCap = 'round'; if (n === 3) return bombe(x, 14, -4, 0.9, zeit);
  const stab = (l, d, f) => { linie(x, [-16, 0, l, 0], d + 5, KONTUR); linie(x, [-16, 0, l, 0], d, f); linie(x, [-14, -1.4, l - 2, -1.4], d * 0.3, hl(f, 0.5)); };
  if (id === 'dilek') { if (n === 1) bogen(x, '#ff7fc0', '#ffe56b', () => sittich(x, 14, 0, 0.42, 0, 0.7, a, 4)); else for (let i = 0; i < 3; i++) form(x, [g.glut, g.glut2, '#ffffff'][i], c => { c.moveTo(-4, -5 + i * 5); c.quadraticCurveTo(20, -14 + i * 7, 40 - i * 5, -9 + i * 8); c.quadraticCurveTo(22, 0 + i * 5, -4, i * 5); }, 2.4); }
  if (id === 'emre') { if (n === 1) handschuh(x, 8, 0, 0.92, 0, ['#ffcf33', '#c47a10', '#fff3b0'], 3.4); else zigarette(x, 30, 0, 1.3, 0, zeit * 4, 2.6); }
  if (id === 'mira') { if (n === 1) { x.save(); x.scale(1.28, 1.28); nudelholz(x, 32, 0, 1, 0, 2.6); x.restore(); } else { stab(8, 6, '#3f8fe8'); form(x, '#e4ebf4', c => { c.moveTo(7, -3); c.lineTo(14, -9); c.lineTo(46, -2); c.quadraticCurveTo(49, 0, 46, 2); c.lineTo(14, 9); c.lineTo(7, 3); }, 3); linie(x, [15, -5, 38, -1], 2.2, '#ffffff'); gebaeck(x, 1, 25, -10, 0.5, 0, 4.4); } }
  if (id === 'leon') { if (n === 1) { stab(34, 6, '#8a5a30'); form(x, '#c9d2de', c => c.rect(28, -21, 24, 42), 3.4); x.fillStyle = '#8f9bb0'; x.fillRect(30, 8, 20, 11); form(x, '#ffd33d', c => { c.moveTo(42, -13); c.lineTo(33, 2); c.lineTo(40, 1); c.lineTo(37, 13); c.lineTo(48, -3); c.lineTo(41, -2); }, 2); } else { form(x, a[0], c => c.ellipse(8, 0, 17, 14, 0, 0, 7), 3.2); for (const o of [-9, 0, 9]) form(x, '#ffffff', c => { c.moveTo(17, o - 4); c.lineTo(36, o * 1.3); c.lineTo(17, o + 4); }, 2.4); } }
  if (id === 'aylin') { if (n === 1) { stab(46, 5, '#3f9a3f'); for (const o of [8, 24]) form(x, '#8fd860', c => { c.moveTo(o - 4, -3); c.lineTo(o + 2, -13); c.lineTo(o + 5, -3); }, 2); form(x, '#ffffff', c => { c.moveTo(50, -6); c.lineTo(78, 0); c.lineTo(50, 6); }, 3); rose(x, 32, 0, 0.72, 0, a, 3.4); } else bogen(x, '#3f9a3f', '#8fd860', () => rose(x, 6, 0, 0.42, 0, a, 4)); }
  if (id === 'kaan') { if (n === 1) { form(x, '#ffcf33', c => { c.moveTo(-14, -4); c.lineTo(24, -6); c.quadraticCurveTo(56, -13, 58, 0); c.quadraticCurveTo(56, 13, 24, 6); c.lineTo(-14, 4); }, 3.4); linie(x, [26, -4, 50, -6], 3, '#fff6c0'); form(x, '#12a594', c => c.rect(-15, -5, 18, 10), 2.4); } else { x.save(); x.rotate(-0.08); laptop(x, 20, -8, 0.92, 0.08, a, 3.4); x.restore(); taste(x, 47 + S(zeit * 9) * 3, -10, 0.34, zeit * 3, 1, 6); } }
}
function faust(x, id, px, py, w, hinten, waffe, zeit, frei, f = FIG[id]) {
  const h = hinten ? dkl(f.haut, 0.34) : f.haut, einzeln = waffe === 3 || waffe && /^(emre2|mira1|leon1|aylin|kaan|dilek1)/.test(id + waffe);
  x.save(); x.translate(px, py); x.rotate(Math.PI / 2 - w); if (waffe && !(hinten && einzeln)) waffenbild(x, id, waffe, zeit); x.restore();
  if (id === 'kaan' && hinten && !waffe && !frei) laptopZu(x, px + S(w) * 9, py + C(w) * 9 - 3, 0.92, Math.PI / 2 - w - 0.35, true); // Laptop in der hinteren Hand
  if (id === 'emre') { if (waffe !== 1) handschuh(x, px + S(w) * 4, py + C(w) * 4, 0.62, Math.PI / 2 - w, hinten ? ['#a81a30', '#5e0a1c', '#d05060'] : GEIST.emre.farben[0], 4.6); return; }
  if (id === 'dilek') { x.save(); x.translate(px, py); x.rotate(Math.PI / 2 - w); const F = c => (hinten ? dkl(c, 0.34) : c); form(x, F('#ffd33d'), c => { c.moveTo(-17, -6); c.lineTo(-5, -5); c.lineTo(-5, 5); c.lineTo(-17, 6); }, 2.6); linie(x, [-14, -4.5, -14, 4.5], 1.6, F('#c98a10')); linie(x, [-8, -3.6, -8, 3.6], 1.6, F('#c98a10')); for (const [o, f1] of [[-6, '#6cc3f5'], [0, '#ff7fc0'], [6, '#fff1a0']]) form(x, F(f1), c => { c.moveTo(-16, o * 0.6 - 2); c.quadraticCurveTo(-26, o - 3, -31, o * 1.5); c.quadraticCurveTo(-25, o + 3, -16, o * 0.6 + 2); }, 1.8);
    form(x, h, c => { c.moveTo(-5, -5.5); c.quadraticCurveTo(4, -9, 8, -4); c.quadraticCurveTo(10, 1, 7, 5); c.quadraticCurveTo(1, 8, -5, 5); }, 2.8); for (const o of [-2.6, 0.6, 3.6]) linie(x, [3.5, o, 7.4, o], 1.3, KONTUR); linie(x, [-2, 1, 3, 3.6], 1.3, dkl(h, 0.4)); x.restore(); return; }
  { const F = c => (hinten ? dkl(c, 0.34) : c), [k1, k2] = { mira: ['#ffffff', '#6fc0ff'], leon: ['#8a5530', '#ffcf33'], aylin: ['#3f9a3f', '#8fd860'], kaan: ['#2b2d38', '#5a5f70'] }[id]; x.save(); x.translate(px, py); x.rotate(Math.PI / 2 - w); const b = f.frau ? 6 : 8; form(x, F(k1), c => { c.moveTo(-19, -b); c.lineTo(-6, -b + 1); c.lineTo(-6, b - 1); c.lineTo(-19, b); }, 2.6); linie(x, [-16, -b + 1.500, -16, b - 1.500], 2, F(k2)); linie(x, [-9.500, -b + 2, -9.500, b - 2], 2, F(k2)); if (id === 'leon') for (const o of [-18, -13, -8]) form(x, F('#ffffff'), c => { c.moveTo(o, -b); c.lineTo(o + 1.500, -b - 7); c.lineTo(o + 4, -b); }, 1.6); if (id === 'aylin') for (const o of [-17, -11]) form(x, F('#8fd860'), c => { c.moveTo(o, -b); c.lineTo(o, -b - 6); c.lineTo(o + 4, -b); }, 1.5); x.restore(); }
  form(x, h, c => c.arc(px, py, 7.4, 0, 7), 3); x.save(); x.translate(px, py); x.rotate(Math.PI / 2 - w); linie(x, [3, -3.6, 5.4, -3.6], 1.5, KONTUR); linie(x, [3.4, 0, 6, 0], 1.5, KONTUR); linie(x, [3, 3.6, 5.4, 3.6], 1.5, KONTUR); form(x, hinten ? dkl(f.top, 0.4) : dkl(f.top, 0.12), c => c.rect(-9, -6, 5, 12), 2.2); x.restore();
}
/* Linas Dirndlrock: folgt den Beinen (Winkel v vorn, h hinten) und schwingt im Wind; vorn die goldene Schürze */
function dirndlrock(x, f, v, h, wx, wy, zeit) {
  const o = S(zeit * 4) * 0.03, n = 8, p = (i, r) => { const t = i / n, w = h - 0.12 + (v - h + 0.3) * t + o - wx * 0.018 * (1 - t), l = r * (26 - Math.max(-3, Math.min(7, wy * 0.35))); return [(t - 0.5) * 21 + S(w) * l, C(w) * l + (r === 1 && i % 2 ? 2.4 : 0)]; }, auf = r => { for (let i = 0; i <= n; i++) x.lineTo(...p(i, r)); };
  const rock = c => { c.moveTo(-12, -2); for (let i = 0; i <= n; i++) c.lineTo(...p(i, 1)); c.lineTo(12, -2); };
  form(x, f.hose, rock, 3); x.save(); x.beginPath(); rock(x); x.clip(); x.fillStyle = dkl(f.hose, 0.32); x.beginPath(); x.moveTo(-14, -3); for (let i = -1; i <= 2; i++) x.lineTo(...p(i, 1.3)); x.lineTo(-5, -3); x.fill(); for (const i of [2, 3, 4]) linie(x, [-8 + i * 2, 0, ...p(i, 1)], 1.6, dkl(f.hose, 0.5)); linie(x, [-1.500, 2, ...p(3.500, 0.85)], 1.8, hl(f.hose, 0.22)); x.strokeStyle = '#ffcf33'; x.lineWidth = 2.6; x.beginPath(); auf(0.86); x.stroke();
  form(x, '#ffdf9a', c => { c.moveTo(1, -3); c.lineTo(...p(4.700, 0.97)); c.lineTo(...p(6, 1.02)); c.lineTo(...p(7.400, 0.95)); c.lineTo(11, -3); }, 2); for (const i of [5.500, 6.600]) linie(x, [2 + (i - 5) * 4, 3, ...p(i, 0.88)], 1.3, '#dca348'); x.restore();
}
/* Ärmel der Pufferjacke: dicke Wülste mit Naht dazwischen und Glanzkante */
function pufferarm(x, [ax, ay, bx, by, cx, cy], f, hinten) {
  const F = hinten ? dkl(f, 0.3) : hl(f, 0.08), L = [[ax, ay, bx, by, 9.8, 9.2, 0], [bx, by, cx, cy, 9, 7.600, 0.02]], w = []; for (const [a, b, c, d, r0, r1, o] of L) for (const t of o ? [0.12, 0.5, 0.82] : [0.06, 0.4, 0.74]) w.push([a + (c - a) * t, b + (d - b) * t, r0 + (r1 - r0) * t, Math.atan2(d - b, c - a)]); w.reverse();
  x.strokeStyle = KONTUR; x.lineWidth = 5.6; for (const [a, b, r, d] of w) { x.beginPath(); x.ellipse(a, b, r * 0.62, r, d, 0, 7); x.stroke(); }
  for (const [a, b, r, d] of w) { x.beginPath(); x.ellipse(a, b, r * 0.62, r, d, 0, 7); x.fillStyle = dkl(F, 0.55); x.fill(); x.save(); x.translate(a, b); x.rotate(d); x.fillStyle = F; x.beginPath(); x.ellipse(0.500, -0.500, r * 0.44, r * 0.84, 0, 0, 7); x.fill(); x.strokeStyle = hinten ? '#555a6c' : '#9aa1b6'; x.lineWidth = 1.8; x.beginPath(); x.ellipse(0, 0, r * 0.34, r * 0.72, 0, d > 0.8 || d < -2 ? 3.5 : 3.9, d > 0.8 || d < -2 ? 4.9 : 5.4); x.stroke(); x.restore(); }
}
/* q wie bei haltung(), dazu wut, weh, glut, wehen; liefert die Position der vorderen Hand */
export function kaempfer(x, id, q, zeit) {
  if (q.a === 'sl' && (q.waffe || id === 'emre')) q = { ...q, schwung: true };
  const g = q.kleid || null, f = g ? g.f : FIG[id], oid = g?.oben ? '' : id, gid = g && (g.oben || g.unten) ? '' : id, p = haltung(q, zeit), [y, t, h, A1, A2, a1, a2, B1, B2, b1, b2, d] = p, frau = !!(g ? g.koerperfrau : f.frau), L = 23, R = 31, U = 17.5, V = 17;
  x.save(); if (d) { x.translate(0, -52); x.rotate(d); x.translate(0, 52); }
  const hx = 0, hy = -L * 2 - 5 + y, sx = hx + S(t) * R, sy = hy - C(t) * R, bein = (o, u, v) => { const kx = hx + o + S(u) * L, ky = hy + C(u) * L; return [hx + o, hy, kx, ky, kx + S(v) * L, ky + C(v) * L]; }, arm = (o, u, v) => { const ox = sx + C(t) * o, oy = sy + 4 + S(t) * o, kx = ox + S(u) * U, ky = oy + C(u) * U; return [ox, oy, kx, ky, kx + S(v) * V, ky + C(v) * V]; };
  const lang = g?.oben ? g.arm === 'lang' : id === 'emre' || id === 'aylin' || id === 'kaan', ae = g?.jacke && g.jacke !== 'weste' ? g.jackenfarbe : g?.oben && g.arm === 'ohne' ? f.haut : id === 'leon' && !(g?.L.ob) ? '#fffaf2' : f.top, nackt = id === 'aylin' && !g?.unten, leder = id === 'leon' && !g?.unten, kurz = g?.unten && (g.rock || g.hose === 'shorts' || g.hose === 'jeansshorts'), hose = g?.rock || nackt ? f.haut : leder ? '#7a4a26' : f.hose, dick = frau ? 15 : 18.5, j = kurz ? null : g?.unten || id === 'dilek' || id === 'emre' || id === 'mira' || id === 'kaan' ? 'jeans' : null;
  const zb = (u, v, o, hi) => { const g = bein(o, u, v); if (id === 'dilek' && !q.kleid?.unten) { const m = [g[2] + (g[4] - g[2]) * 0.8, g[3] + (g[5] - g[3]) * 0.8]; glied(x, [g[2], g[3], m[0], m[1], g[4], g[5]], 8.500, 7, f.haut, f.haut, hi); glied(x, [g[0], g[1], g[2], g[3], m[0], m[1]], dick, dick - 3, hose, hose, hi, j); { const l = Math.hypot(m[0] - g[2], m[1] - g[3]) || 1, tx = (m[0] - g[2]) / l, ty = (m[1] - g[3]) / l; linie(x, [m[0] - ty * 5.4, m[1] + tx * 5.4, m[0] + ty * 5.4, m[1] - tx * 5.4], 7.4, KONTUR); linie(x, [m[0] - ty * 5, m[1] + tx * 5, m[0] + ty * 5, m[1] - tx * 5], 3.8, hi ? '#2c2a3c' : '#4a4860'); } } else glied(x, g, dick, dick - 3.5, hose, nackt || leder ? '#fff' : kurz ? f.haut : hose, hi, leder ? null : j); schuh(x, id, g[4], g[5] - 1, v + 0.1 > 0.9 ? v : q.boden && !q.a ? 0 : v, hi, q.kleid); };
  const za = (u, v, o, hi) => { const g = arm(o, u, v); { const b1 = frau ? 11.5 : 17, b2 = frau ? 10 : 14.5; if (oid === 'kaan' || q.kleid?.jacke === 'puffer') pufferarm(x, g, ae, hi); else if (lang) glied(x, g, b1, b2, ae, ae, hi, 'pulli'); else { glied(x, g, b1, b2, f.haut, f.haut, hi); const m = [g[0] + (g[2] - g[0]) * 0.55, g[1] + (g[3] - g[1]) * 0.55], q = muskel(g[0], g[1], m[0], m[1], b1 * 0.6, b1 * 0.66, b1 * 0.7, b1 * 0.68); x.strokeStyle = KONTUR; x.lineWidth = 5; x.stroke(q); schattiert(x, q, hi ? dkl(ae, 0.36) : ae, 2, -2); } } faust(x, id, g[4], g[5], v, hi, +q.waffe, zeit, q.frei, f); return [g[4], g[5]]; };
  za(a1, a2, frau ? 6 : 8, true); zb(b1, b2, frau ? 2.5 : 3, true);
  // Rumpf
  x.save(); x.translate(hx, hy); x.rotate(t); x.lineJoin = 'round'; const s = frau ? 13.5 : 20.5, w = frau ? 8 : 12, hu = frau ? 11.5 : 12;
  const rumpf = c => { c.moveTo(-s, -R + 3); c.quadraticCurveTo(0, -R - 6, s, -R + 3); c.quadraticCurveTo(s + 1, -R + 14, w + (frau ? 2 : 0), -10); c.lineTo(hu, 5); c.lineTo(-hu, 5); c.lineTo(-w, -10); c.quadraticCurveTo(-s - 1, -R + 14, -s, -R + 3); };
  if (g) ruecken(x, g, q.wehen || 0, q.wehenY || 0, zeit);
  if (oid === 'dilek' && !g?.ruecken) { // Federumhang weht nach hinten
    const wx = q.wehen || 0, wy = q.wehenY || 0; [['#3d92ea', 40], ['#ffd93b', 33], ['#a9defa', 27], ['#ff7fc0', 21]].forEach(([c1, l], k) => { for (const e of [0, 1]) { const ex = -10 - l * 0.45 - wx * (1.2 + k * 0.1) - e * 7 + S(zeit * 5 + k + e) * 1.6, ey = -R + l * 1.02 - Math.abs(wx) * 0.7 - wy * 0.8 + e * 5 - k * 2; form(x, e ? dkl(c1, 0.15) : c1, c => { c.moveTo(-4, -R + 1); c.quadraticCurveTo(-18 - wx * 0.4, -R + 8, ex, ey); c.quadraticCurveTo(-9 - wx * 0.3, -R + l * 0.7, -3, -R + 10); }, 2.4); linie(x, [-8, -R + 6, ex * 0.8, ey * 0.85 - 4], 1.1, hl(c1, 0.6)); } });
  }
  { const wx = q.wehen || 0, wy = q.wehenY || 0, wo = S(zeit * 4) * 2;
    if (oid === 'mira' && !g?.ruecken) for (const [k, a, b, f1] of [[0, -34, -30, ['#6fc0ff', '#2f6fc4', '#ffffff']], [1, -44, -6, ['#ffb3da', '#e0669f', '#ffffff']], [2, -26, 14, ['#bfe6ff', '#4fa8ff', '#ffffff']]]) falter(x, a - wx * (1.2 + k * 0.3) + S(zeit * 2.3 + k * 2) * 4, b - wy * 0.5 + C(zeit * 3 + k * 1.7) * 5, 0.5, 0.5 + S(zeit * 2 + k) * 0.4, S(zeit * 17 + k * 2), f1, 4); // Schmetterlinge flattern hinterher
    if (gid === 'aylin') for (const [k, c1] of [[0, '#8f0f3a'], [1, '#c81d52'], [2, '#8f0f3a']]) form(x, c1, c => { c.moveTo(-6, -3); c.quadraticCurveTo(-26 - wx - k * 2, 2 + k * 5 - wy, -30 - wx * 1.6 + k * 8, 18 + k * 5 - wy + wo); c.quadraticCurveTo(-14 - wx * 0.5, 18 + k * 2, 4, 4); }, 2.4);
  }
  if (oid === 'emre') { form(x, dkl(f.top, 0.3), c => { c.moveTo(6, -R + 1); c.quadraticCurveTo(-4, -R - 14, -20, -R - 8); c.quadraticCurveTo(-29, -R + 4, -20, -R + 13); c.quadraticCurveTo(-8, -R + 12, 6, -R + 4); }, 3.2); x.fillStyle = dkl(f.top, 0.62); x.beginPath(); x.ellipse(-9, -R - 2, 9, 5, -0.2, 0, 7); x.fill(); }
  form(x, dkl(f.top), rumpf, 3.6); x.save(); x.beginPath(); rumpf(x); x.clip(); x.fillStyle = f.top; x.beginPath(); x.moveTo(-6, -40); x.quadraticCurveTo(-7, -14, -2, 8); x.lineTo(24, 8); x.lineTo(24, -40); x.fill();
  if (g?.oben) oberteil(x, g, zeit);
  if (oid === 'emre') { // Kapuzenpulli: Brustmuskeln, Tasche, Kordeln, Falten, Bund
    x.fillStyle = hl(f.top, 0.16); x.beginPath(); x.moveTo(4, -32); x.quadraticCurveTo(18, -33, 20, -22); x.quadraticCurveTo(14, -16, 5, -19); x.fill(); linie(x, [-9, -18, 2, -15.500, 17, -17], 1.8, dkl(f.top, 0.55)); linie(x, [-16, -27, -13, -12, -9, -4], 1.8, dkl(f.top, 0.6)); linie(x, [-12, -20, -5, -9], 1.4, dkl(f.top, 0.6));
    form(x, dkl(f.top, 0.2), c => { c.moveTo(-3, -12); c.lineTo(13, -12); c.lineTo(15, -2); c.lineTo(-6, -2); }, 1.8); linie(x, [-1, -10, 12, -10], 1, hl(f.top, 0.35)); linie(x, [4, -29, 4.500, -18], 2, '#fff'); linie(x, [11, -29, 11, -20], 2, '#fff'); linie(x, [4.500, -18, 4.500, -15.500], 2.6, '#ffcf33'); linie(x, [11, -20, 11, -17.500], 2.6, '#ffcf33');
  }
  if (oid === 'dilek') { x.fillStyle = f.haut; x.beginPath(); x.ellipse(6, -34, 8.5, 8, 0.1, 0, 7); x.fill(); linie(x, [-2, -30, 5, -25.500, 13, -30], 1.8, dkl(f.top, 0.5)); linie(x, [-9, -20, -4, -13, -3, -6], 1.5, dkl(f.top, 0.5)); linie(x, [10, -16, 6, -12], 1.3, dkl(f.top, 0.5)); x.fillStyle = hl(f.top, 0.4); x.beginPath(); x.ellipse(9, -22, 4, 2, -0.3, 0, 7); x.fill(); x.save(); x.translate(3, -15); sittich(x, 0, 0, 0.32, -0.2, 0.8, ['#ffd93b', '#f3b400', '#fff1a0'], 4); x.restore(); for (let k = 0; k < 6; k++) { x.fillStyle = k % 2 ? hl(f.top, 0.3) : dkl(f.top, 0.15); x.beginPath(); x.arc(-10 + k * 4.4, -1, 3, 0, 7); x.fill(); } }
  if (oid === 'mira') { // blaues Shirt mit großem Schmetterling, unten ein heller Saum
    x.fillStyle = f.haut; x.beginPath(); x.ellipse(6, -34, 8.5, 8, 0.1, 0, 7); x.fill(); linie(x, [-2, -30, 5, -25.5, 13, -30], 1.8, dkl(f.top, 0.5)); linie(x, [-9, -20, -5, -13, -4, -6], 1.5, dkl(f.top, 0.5)); x.fillStyle = hl(f.top, 0.4); x.beginPath(); x.ellipse(12, -23, 3, 1.6, -0.3, 0, 7); x.fill(); falter(x, 4.5, -14, 0.46, 0.08, 0.8, ['#e4f4ff', '#ffb3da', '#4fa8ff'], 4); falter(x, -8.5, -24, 0.2, -0.5, 0.7, ['#bfe6ff', '#bfe6ff', '#ffffff'], 5); for (let k = 0; k < 6; k++) { x.fillStyle = k % 2 ? '#bfe6ff' : '#ffffff'; x.beginPath(); x.arc(-10 + k * 4.4, -1, 2.8, 0, 7); x.fill(); }
  }
  if (oid === 'leon') { // Dirndl: weiße Bluse, Mieder mit Goldschnürung, Zahnkette
    x.fillStyle = '#d9d2de'; x.fillRect(-24, -44, 48, 21); x.fillStyle = '#fffaf2'; x.beginPath(); x.moveTo(-5, -44); x.lineTo(24, -44); x.lineTo(24, -20); x.lineTo(-6, -20); x.fill(); x.fillStyle = f.haut; x.beginPath(); x.ellipse(6, -35, 7.500, 6, 0.1, 0, 7); x.fill(); linie(x, [-2, -31, 5, -28.500, 13, -31], 1.6, '#c9bfd0');
    x.fillStyle = dkl(f.top); x.beginPath(); x.moveTo(-18, -24); x.quadraticCurveTo(0, -19, 18, -24); x.lineTo(16, 8); x.lineTo(-14, 8); x.fill(); x.fillStyle = f.top; x.beginPath(); x.moveTo(-5, -21.500); x.quadraticCurveTo(6, -20.500, 18, -24); x.lineTo(16, 8); x.lineTo(-2, 8); x.fill(); linie(x, [-12, -36, -9, -22], 4.500, dkl(f.top, 0.2)); linie(x, [-18, -24, 0, -20.500, 18, -24], 2, '#ffcf33');
    x.fillStyle = '#fff1d8'; x.beginPath(); x.moveTo(3, -20.500); x.lineTo(12, -21.500); x.lineTo(10, 4); x.lineTo(4, 4); x.fill(); for (let k = 0; k < 4; k++) { linie(x, [3, -18 + k * 4.6, 11.500, -14.500 + k * 4.6], 1.5, '#c47a10'); linie(x, [11.500, -18 + k * 4.6, 3.500, -14.500 + k * 4.6], 1.5, '#c47a10'); } linie(x, [-12, -15, -7, -3], 1.5, dkl(f.top, 0.5));
    linie(x, [-3, -34, 6, -26, 15, -32], 1.6, '#5c351c'); for (const [a, b] of [[2, -29], [6.500, -26], [11, -28.500]]) form(x, '#ffffff', c => { c.moveTo(a - 1.8, b); c.lineTo(a + 1.8, b); c.lineTo(a, b + 5); }, 1.1);
  }
  if (oid === 'aylin') { // Mieder mit Schnürung und Ranken
    x.fillStyle = '#5a2140'; x.beginPath(); x.moveTo(-16, -17); x.quadraticCurveTo(2, -10, 18, -18); x.lineTo(16, 8); x.lineTo(-14, 8); x.fill(); x.fillStyle = '#7d3058'; x.beginPath(); x.moveTo(-1, -13); x.quadraticCurveTo(8, -12, 18, -18); x.lineTo(16, 8); x.lineTo(1, 8); x.fill(); linie(x, [-16, -17, 2, -11.500, 18, -18], 2, '#ffcf33'); for (let k = 0; k < 3; k++) { linie(x, [3, -9 + k * 4, 10, -6 + k * 4], 1.3, '#ffe6a0'); linie(x, [10, -9 + k * 4, 3, -6 + k * 4], 1.3, '#ffe6a0'); } linie(x, [-10, -30, -6, -24, 1, -22], 1.6, dkl(f.top, 0.5)); x.fillStyle = hl(f.top, 0.3); x.beginPath(); x.ellipse(9, -24, 4, 2.200, -0.3, 0, 7); x.fill();
  }
  if (oid === 'kaan') { // offene Pufferjacke über hellem Oberteil: Wülste, Nähte, Glanzkanten
    x.fillStyle = '#f1ede4'; x.fillRect(1, -44, 13, 54); linie(x, [3, -31, 8, -28.500, 13, -31], 1.6, '#c9c3b6'); linie(x, [5, -16, 9, -12], 1.4, '#cfc8ba'); linie(x, [4, -7, 8, -4], 1.4, '#cfc8ba');
    for (let i = 0; i < 4; i++) { const y = -36 + i * 10.500; for (const [a, b] of [[-26, 2], [13, 26]]) { x.fillStyle = '#0c0d12'; x.fillRect(a, y, b - a, 11); x.fillStyle = f.top; x.beginPath(); x.roundRect(a, y + 0.500, b - a, 9, 4); x.fill(); x.fillStyle = '#474c5e'; x.beginPath(); x.roundRect(a + 5, y + 1.200, b - a - 6, 3.600, 1.800); x.fill(); } linie(x, [-9, y + 2.200, -1.500, y + 2.200], 1.8, '#a3a9bc'); linie(x, [15, y + 2.200, 18.500, y + 2.200], 1.6, '#a3a9bc'); }
    linie(x, [1.800, -40, 1.800, 8], 2.4, KONTUR); linie(x, [1.800, -40, 1.800, 8], 1, '#c9d0da'); linie(x, [13.400, -40, 13.400, 8], 2.2, KONTUR); linie(x, [13.400, -40, 13.400, 8], 1, '#c9d0da');
  }
  x.restore(); if (nackt) form(x, f.hose, c => { c.moveTo(-10, 0); c.lineTo(10, 0); c.quadraticCurveTo(16, 10, 18, 17); c.lineTo(7, 14); c.lineTo(0, 18); c.lineTo(-8, 14); c.lineTo(-17, 17); c.quadraticCurveTo(-13, 8, -10, 0); }, 3); if (nackt) { for (const [a, l, c1] of [[-9, 17, '#e8265e'], [9, 17, '#e8265e'], [-3, 20, '#ff5f8c'], [4, 19, '#e8265e']]) form(x, c1, c => { c.moveTo(a - 5, 0); c.quadraticCurveTo(a * 1.5 - 9, l * 0.7, a * 1.5, l); c.quadraticCurveTo(a * 1.5 + 8, l * 0.7, a + 5, 0); }, 2.2); form(x, '#3f9a3f', c => c.rect(-11.500, -3, 23, 5.500), 2.2); rose(x, 2, 0, 0.32, 0, GEIST.aylin.farben[0], 5); } else { form(x, f.hose, c => { c.moveTo(-hu, 0); c.lineTo(hu, 0); c.lineTo(hu + 1, 8); c.lineTo(-hu - 1, 8); }, 0); form(x, KONTUR, c => c.rect(-hu - 0.5, -2.5, hu * 2 + 1, 5), 1.5); if (gid === 'emre') { form(x, '#8c1022', c => c.rect(-hu - 1.5, -4, hu * 2 + 3, 9), 2.6); form(x, '#ffcf33', c => { c.moveTo(-1, -7); c.lineTo(12, -7); c.lineTo(15, 0.500); c.lineTo(12, 8); c.lineTo(-1, 8); c.lineTo(-4, 0.500); }, 2.6); form(x, '#e0263a', c => c.arc(5.5, 0.5, 4, 0, 7), 1.6); linie(x, [0, -4.600, 9, -4.600], 1.5, '#fff3b0'); for (const a of [-10, -7]) linie(x, [a, -2, a, 3], 2, '#ffcf33'); } else if (gid === 'dilek') { form(x, '#ffd33d', c => c.arc(6, 0, 4.4, 0, 7), 2); form(x, '#ff7fc0', c => c.arc(6, 0, 1.8, 0, 7), 0); for (const [a, f1, l] of [[-7, '#6cc3f5', 17], [-3, '#ffd93b', 14]]) form(x, f1, c => { c.moveTo(a - 1, 2); c.quadraticCurveTo(a - 6, 2 + l * 0.6, a - 3 - (q.wehen || 0) * 0.5, 2 + l); c.quadraticCurveTo(a + 4, 2 + l * 0.5, a + 2, 2); }, 1.8); } else if (gid === 'mira') { form(x, '#ffffff', c => c.rect(-hu - 1, -3, hu * 2 + 2, 6.5), 2.2); falter(x, 5, 0.5, 0.36, 0, 0.85, undefined, 4.5); } else if (oid === 'kaan' || gid === 'leon') { form(x, '#4a3324', c => c.rect(-hu - 1, -2, hu * 2 + 2, 6), 2.2); form(x, '#c9d0da', c => c.rect(3, -3, 8, 8), 1.8); form(x, f.top, c => rund(c, -hu - 5, -8, hu + 7, 9, 4), 2.8); linie(x, [-12, -5.500, -3, -5.500], 1.8, '#a3a9bc'); form(x, f.top, c => rund(c, 11.500, -8, 5, 8.500, 2.500), 2.4); } }
  x.restore();
  zb(B1, B2, frau ? -1 : -2, false);
  if (g?.rock || g?.jacke || g?.an) { x.save(); x.translate(hx, hy); if (g.rock) rock(x, g, Math.max(0.24, B1, b1), Math.min(-0.3, B1, b1), q.wehen || 0, zeit); x.rotate(t); schoss(x, g, q.wehen || 0, q.wehenY || 0); x.restore(); }
  if (leder) { x.save(); x.translate(hx, hy); dirndlrock(x, f, Math.max(0.3, B1, b1), Math.min(-0.38, B1, b1), q.wehen || 0, q.wehenY || 0, zeit); x.rotate(t); form(x, '#5c351c', c => c.rect(-hu - 1.500, -5, hu * 2 + 3, 7), 2.4); loewe(x, 5, -1.500, 0.27, 0, 0.4, ['#ffcf33', '#c47a10', '#fff3b0'], 6); x.restore(); }
  // Hals und Kopf
  const kx = sx + S(t + h * 0.4) * 13 + 2, ky = sy - C(t + h * 0.4) * 15; linie(x, [sx, sy, kx - 2, ky + 6], frau ? 11.5 : 15, KONTUR); linie(x, [sx, sy - 1, kx - 2, ky + 6], frau ? 7 : 10, dkl(f.haut, 0.25));
  if (g?.kette) { x.save(); x.translate(sx, sy); x.rotate(t); kette(x, g); x.restore(); }
  if (oid === 'kaan') { x.save(); x.translate(sx, sy); x.rotate(t); form(x, f.top, c => { c.moveTo(-15, 5); c.quadraticCurveTo(-18, -9, -8, -10); c.quadraticCurveTo(1, -10, 2, 2); c.quadraticCurveTo(-5, 7, -15, 5); }, 3); linie(x, [-13, -3, -8, -6.500, -2, -5.500], 1.9, '#a3a9bc'); linie(x, [-13, 1.500, -3, 0.500], 1.6, '#0c0d12'); form(x, f.top, c => { c.moveTo(12, 3); c.quadraticCurveTo(12, -6, 16, -5); c.quadraticCurveTo(20, -2, 18, 5); }, 2.4); x.restore(); } // dicker Kragen
  x.save(); x.translate(kx, ky); x.rotate(t * 0.45 + h); x.scale(1.06, 1.06); kopf(x, id, { wut: q.wut ?? (q.a ? 1 : 0), weh: q.weh ?? q.stun, glut: q.glut, wehen: q.wehen, wehenY: q.wehenY, kleid: g }); x.restore();
  if (oid === 'aylin') { for (const [a, b] of [[-12, 2], [-4, -3]]) { x.save(); x.translate(sx + a, sy + b + 2); x.rotate(a * 0.2); form(x, '#4aa84c', c => { c.moveTo(-8, 0); c.quadraticCurveTo(0, -7, 9, 0); c.quadraticCurveTo(0, 6, -8, 0); }, 2); x.restore(); } rose(x, sx - 9, sy + 2, 0.38, -0.7, GEIST.aylin.farben[0], 5); }
  if (oid === 'dilek') { x.save(); x.translate(sx, sy); x.rotate(t); for (const [a, c1] of [[-2.7, '#3d92ea'], [2.75, '#ffd93b'], [2.1, '#ff7fc0'], [1.5, '#a9defa']]) { x.save(); x.translate(-5, 3); x.rotate(a); form(x, c1, c => { c.moveTo(0, -3); c.quadraticCurveTo(9, -6, 15, 0); c.quadraticCurveTo(9, 5, 0, 3); }, 2); x.restore(); } x.restore(); }
  const m = za(A1, A2, frau ? -5 : -7, false);
  if (g?.an) { x.save(); x.translate(sx - (frau ? 5 : 7) * C(t), sy + 3); x.rotate(t); schulter(x, g, zeit); x.restore(); }
  if (oid === 'leon') { x.save(); x.translate(sx - 5 * C(t) - 2, sy + 1); x.rotate(t - 0.25); loewe(x, 0, 0, 0.36, 0, 0.5, GEIST.leon.farben[0], 5.5); x.restore(); } // Löwenkopf auf der Schulter
  x.restore(); return m;
}
