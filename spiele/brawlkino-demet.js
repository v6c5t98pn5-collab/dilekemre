/* Demets drei Finisher: Backen und Pilates. Maße und Hilfen wie in brawlkino.js.
   torte = Szenen von Nummer 0, pilates und lawine = Nummer 1 und 2 als { name, glut, glut2, szenen } */
import { KONTUR, falter, gebaeck, mix, nudelholz, pilatesring } from './brawlfigur.js';
import { C, PI, S, blick, einschlag, flaeche, funkeln, glut, held, hiebe, kasten, klemm, ko, kreis, opfer, pose, rauch, raus, schein, schrift, statue, strahlen, streifen, tempolinien, titel, vieleck, wackeln, weiss, zacken, zaehler, zug } from './brawlkino-hilfen.js';

const STREUSEL = ['#ff7fc0', '#4fa8ff', '#ffe56b', '#ffffff', '#5fd36a'];
const ID = 'mira';
/* Schmetterlinge ziehen quer durchs Bild */
function schwarm(k, n, g = 1) { const { x, W, h, E, zeit } = k; for (let i = 0; i < n; i++) falter(x, (((i * 0.618 + zeit * 0.13 * (1 + i % 3 * 0.4)) % 1.15) - 0.07) * W, h * (0.1 + (i * 0.381 % 0.7)) + S(zeit * 5 + i) * 22 * E, (1.1 + i % 3 * 0.5) * g * E, 0.9 + S(zeit * 2 + i) * 0.3, S(zeit * 22 + i * 2), i % 2 ? ['#ffb3da', '#e0669f', '#ffffff'] : undefined, 3); }
function streusel(k, n, r, t) { const { x, E } = k; for (let i = 0; i < n; i++) { const w = i * 2.4, d = 60 + r * (150 + i * 53 % 420); x.save(); x.translate(k.X(C(w) * d), k.Y(S(w) * d * 0.75 + t * t * 160)); x.rotate(i + k.zeit * 7); kasten(x, STREUSEL[i % 5], -16 * E, -5 * E, 32 * E, 10 * E, 3 * E, 5 * E); x.restore(); } }
/* Karierte Backstube mit Regal; boden = Höhe der Arbeitsplatte */
function backstube(k, boden = 0.74) {
  const { x, W, h, E } = k; flaeche(k, '#bfe4ff', '#e8f6ff'); const f = 74 * E; for (let r = 0; r * f < h * boden; r++) for (let i = 0; i * f < W; i++) if ((i + r) % 2) { x.fillStyle = '#a3d5fb'; x.fillRect(i * f, r * f, f, f); }
  for (const [y, n0] of [[0.2, 0], [0.42, 2]]) { kasten(x, '#c98a4a', -20, h * y, W + 40, 16 * E, 4 * E); for (let i = 0; i * 105 * E < W; i++) gebaeck(x, i + n0, (55 + i * 105) * E, h * y - 32 * E, 1.35 * E); }
  kasten(x, '#f4f8fc', -20, h * boden, W + 40, h, 6 * E); x.fillStyle = '#8fc4ee'; x.fillRect(-20, h * boden + 20 * E, W + 40, 10 * E);
}
/* Hochzeitstorte, (a, b) = Mitte unten; n Stockwerke; oben sitzt ein Schmetterling */
function hochzeitstorte(x, a, b, s, n = 4, flug = 0) {
  x.save(); x.translate(a, b); x.scale(s, s); x.lineJoin = 'round'; kasten(x, '#e4ebf4', -92, -8, 184, 10, 3.5, 5); let y = -8;
  for (let i = 0; i < n; i++) { const w = 78 - i * 17, H = 42 - i * 3, f = ['#ffffff', '#8fd0ff', '#ffffff', '#ffb3da'][i % 4], g = ['#8fd0ff', '#ffffff', '#ffb3da', '#ffffff'][i % 4];
    kasten(x, f, -w, y - H, w * 2, H, 3.5, 6); x.fillStyle = '#1a2a5022'; x.fillRect(w * 0.45, y - H + 3, w * 0.5, H - 6);
    x.beginPath(); x.moveTo(-w - 3, y - H); const m = 7 - i; for (let j = 0; j < m; j++) { const u = -w - 3 + (j + 0.5) / m * (w * 2 + 6), v = -w - 3 + (j + 1) / m * (w * 2 + 6); x.quadraticCurveTo(u, y - H + (j % 2 ? 15 : 24), v, y - H + 3); } x.quadraticCurveTo(w, y - H - 8, 0, y - H - 8); x.quadraticCurveTo(-w, y - H - 8, -w - 3, y - H); x.fillStyle = g; x.fill(); x.strokeStyle = KONTUR; x.lineWidth = 3; x.stroke();
    for (let j = 0; j <= m; j++) kreis(x, j % 2 ? '#ff7fc0' : '#ffe56b', -w + 4 + j / m * (w * 2 - 8), y - 5, 5, 2); y -= H; }
  kreis(x, '#e0263a', 0, y - 14, 10, 3); falter(x, 0, y - 36, 1.1, 0, S(flug), undefined, 3); x.restore();
}
/* Gymnastikball */
function ball(x, a, b, r, f = '#4fa8ff', e = 1) { x.save(); x.translate(a, b); x.scale(1 / Math.sqrt(e), e); kreis(x, f, 0, 0, r, Math.max(3, r * 0.05)); x.strokeStyle = '#ffffff55'; x.lineWidth = r * 0.06; for (const v of [0.35, 0.7]) { x.beginPath(); x.ellipse(0, 0, r * 0.97, r * v, 0, 0, 7); x.stroke(); } x.fillStyle = '#ffffffbb'; x.beginPath(); x.ellipse(-r * 0.4, -r * 0.48, r * 0.24, r * 0.13, -0.7, 0, 7); x.fill(); x.restore(); }

// ---- Demet 0: Hochzeitstorte des Grauens ----
export const torte = [
  [0.19, (k, q) => blick(k, q, () => { const { x, W, h, E, zeit } = k; for (let i = 0; i < 9; i++) { const t = (q * 1.5 + i * 0.29) % 1.3; gebaeck(x, i, (t - 0.15) * W, h * (0.2 + (i * 0.37 % 0.65)), 1.9 * E, zeit * 6 + i, 3); } falter(x, k.cx - 290 * E, k.cy, 7 * E, 0.3, S(zeit * 16), undefined, 1.6); })],
  [0.42, (k, q) => { // Der Gegner wird in der Rührschüssel untergerührt
    const { x, W, h, E, cx, zeit } = k, y = h * 0.6, w = zeit * 15; backstube(k, 0.8); wackeln(k, 12); tempolinien(k, '#ffffff66', cx, y, 30, 0.5);
    x.beginPath(); x.ellipse(cx, y, 270 * E, 62 * E, 0, 0, 7); x.fillStyle = '#f7dfa4'; x.fill(); x.strokeStyle = KONTUR; x.lineWidth = 8 * E; x.stroke(); x.strokeStyle = '#d9a955'; x.lineWidth = 9 * E; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(cx, y, (60 + i * 55) * E, (14 + i * 13) * E, 0, w + i, w + i + 3.6); x.stroke(); }
    opfer(k, cx + C(w * 0.6) * 140 * E, y + 34 * E + S(w * 0.6) * 22 * E, 2.1 * E, C(w * 0.6) > 0 ? 1 : -1, w * 0.6);
    for (const v of [-1, 1]) { x.save(); x.translate(cx + v * 58 * E, y - 10 * E); zug(x, KONTUR, 17 * E, 0, -330 * E, 0, 0); zug(x, '#dbe3ee', 9 * E, 0, -330 * E, 0, 0); x.lineWidth = 7 * E; for (let i = 0; i < 3; i++) { x.strokeStyle = i ? '#dbe3ee' : KONTUR; x.beginPath(); x.ellipse(0, -8 * E, Math.abs(C(w * 2 + i)) * 44 * E + 4 * E, 74 * E, 0, 0, 7); x.stroke(); } x.restore(); } kasten(x, '#3f8fe8', cx - 150 * E, y - 430 * E, 300 * E, 120 * E, 8 * E, 40 * E); falter(x, cx, y - 368 * E, 2.2 * E, 0, 0.8, ['#ffffff', '#ffb3da', '#ffffff'], 3);
    x.beginPath(); x.moveTo(cx - 275 * E, y); x.ellipse(cx, y, 275 * E, 64 * E, 0, PI, 0, true); x.quadraticCurveTo(cx + 250 * E, y + 230 * E, cx + 110 * E, y + 250 * E); x.lineTo(cx - 110 * E, y + 250 * E); x.quadraticCurveTo(cx - 250 * E, y + 230 * E, cx - 275 * E, y); x.fillStyle = '#6fc0ff'; x.fill(); x.strokeStyle = KONTUR; x.lineWidth = 8 * E; x.stroke(); zug(x, '#ffffffaa', 13 * E, cx - 220 * E, y + 80 * E, cx - 175 * E, y + 165 * E);
    for (let i = 0; i < 16; i++) { const t = (zeit * 2 + i * 0.31) % 1, a = i * 2.4; kreis(x, '#f7dfa4', cx + C(a) * (150 + t * 300) * E, y - S(t * PI) * 210 * E, (14 - t * 8) * E, 3 * E); }
    held(k, ID, k.X(-330), h * 0.97, 2.1 * E, pose('ns', { wehen: 5 })); titel(k, q * 1.2, '#ffffff', '#e0669f');
  }],
  [0.68, (k, q) => { // Tortenschlacht
    const { x, W, E, cx, cy, zeit } = k, n = Math.floor(q * 15), t = q * 15 % 1; flaeche(k, n % 2 ? '#ffd3ea' : '#bfe4ff'); streifen(k, '#ffffffaa', 0.5, 30, 9); wackeln(k, 24); opfer(k, cx + S(zeit * 50) * 14 * E, cy + 130 * E, 2.8 * E, n % 2 ? 1 : -1);
    for (let i = 0; i < 14; i++) { const w = i * 2.4 + 0.3, u = (q * 7 + i * 0.29) % 1, d = u < 0.65 ? (1 - u / 0.65) * W * 0.6 + 40 * E : 40 * E, a = cx + C(w) * d, b = cy + S(w) * d * 0.62; if (u < 0.65) gebaeck(x, i, a, b, (2.4 + i % 3 * 0.5) * E, zeit * 14 + i, 2.6); else { zacken(x, a, b, (60 + u * 60) * E, 9, ['#ffffff', '#ff9fd0', '#8fd0ff'][i % 3], 4 * E, i); } }
    if (t < 0.25) weiss(k, 0.35); hiebe(k, q, ['nl', 'sa', 'na'], 11); zaehler(k, `${Math.floor(q * q * 999)} TORTEN!`);
  }],
  [0.84, (k, q) => { // Das Riesen-Nudelholz walzt alles platt
    const { x, W, h, E, cx, zeit } = k, y = h * 0.74, a = -W * 0.35 + q * 1.7 * W, platt = klemm((a - cx + 150 * E) / (150 * E)); backstube(k); wackeln(k, 26); x.save(); x.translate(cx, y + 10 * E); x.scale(1 + platt * 1.1, 1 - platt * 0.86); opfer(k, 0, 0, 2.6 * E); x.restore();
    x.fillStyle = '#ffffffcc'; for (let i = 0; i < 18; i++) kreis(x, '#ffffffbb', a - (60 + i * 38) * E, y - (S(i * 3 + zeit * 9) * 26 + 12) * E, (34 - i) * E);
    nudelholz(x, a, y - 150 * E, 12 * E, PI / 2 + 0.12 + S(zeit * 30) * 0.02, 1.4); for (let i = 0; i < 6; i++) { const w = zeit * 18 + i * 1.047; if (C(w) > 0) zug(x, '#b87a3888', 7 * E, a - 110 * E, y - 150 * E - S(w) * 300 * E, a + 110 * E, y - 150 * E - S(w) * 300 * E); }
    if (platt > 0.9) schrift(x, 'PLATT!', cx, h * 0.3, 120 * E, '#ffffff', '#3f8fe8', -0.08, W * 0.85); weiss(k, (q - 0.9) * 10);
  }],
  [1, (k, q) => einschlag(k, q, (u, v, r) => { const { x, E, zeit } = k; hochzeitstorte(x, u, v + (60 - (1 - klemm(q * 6)) * 500) * E, (1.15 + r * 0.35) * E, 4, zeit * 20); for (let i = 0; i < 12; i++) { const w = i * 0.524; gebaeck(x, i, u + C(w) * (110 + r * 380) * E, v + S(w) * (90 + r * 230) * E, 1.4 * E, zeit * 9 + i, 3); } }, '#ffd3ea', '#8fd0ff')]
];

// ---- Demet 1: Pilates bis zum Umfallen ----
function studio(k) { // heller Übungsraum mit Fenstern und Holzboden
  const { x, W, h, E } = k; flaeche(k, '#e4f2ff', '#ffe9f4'); for (let i = 0; i < 5; i++) { const a = W * (0.02 + i * 0.2); kasten(x, '#a8dcff', a, h * 0.12, W * 0.16, h * 0.42, 6 * E, 10 * E); vieleck(x, '#ffffff66', [a + W * 0.03, h * 0.12, a + W * 0.08, h * 0.12, a + W * 0.05, h * 0.54, a, h * 0.54]); zug(x, KONTUR, 4 * E, a + W * 0.08, h * 0.12, a + W * 0.08, h * 0.54); }
  x.fillStyle = '#e6bd8a'; x.fillRect(-60, h * 0.68, W + 120, h); for (let i = -6; i < 14; i++) zug(x, '#c99a62', 3 * E, W * (0.5 + (i - 4) * 0.08), h * 0.68, W * (0.5 + (i - 4) * 0.26), h + 40); zug(x, '#ffffff', 14 * E, -60, h * 0.68, W + 60, h * 0.68);
}
const matte = (x, a, b, w, E, f = '#4fa8ff') => { vieleck(x, f, [a - w, b, a + w, b, a + w * 1.12, b + 46 * E, a - w * 1.12, b + 46 * E], 5 * E); vieleck(x, '#ffffff44', [a - w, b, a - w * 0.7, b, a - w * 0.78, b + 46 * E, a - w * 1.12, b + 46 * E]); };
export const pilates = { name: 'PILATES BIS ZUM UMFALLEN', glut: '#2f8fe8', glut2: '#e4f4ff', rand: '#e0669f', szenen: [
  [0.21, (k, q) => { // Ganz ruhig: Sie balanciert auf dem Ball
    const { x, W, h, E, cx, zeit } = k, a = cx + S(zeit * 2.4) * 26 * E, at = 1 + S(zeit * 4) * 0.03; studio(k); schein(x, cx, k.Y(-40), 430 * E, '#ffffff', 0.7); matte(x, cx, h * 0.84, 330 * E, E); ball(x, a, h * 0.86 - 78 * E, 88 * E, '#ff9fd0', at); held(k, ID, a, h * 0.86 - 160 * E, (1.85 + q * 0.25) * E, pose(q > 0.55 ? 'ns' : 'x', { wut: q > 0.55 ? 1 : 0, wehen: 2 }), 1, S(zeit * 2.4) * -0.12); schwarm(k, 6, 0.8);
    schrift(x, q < 0.5 ? 'TIEF EINATMEN ...' : 'UND AUA!', cx, h * 0.9 - 30 * E, 56 * E, '#ffffff', '#2f8fe8', -0.03, W * 0.85); weiss(k, (q - 0.94) * 14);
  }],
  [0.43, (k, q) => { // Pilates-Ringe schnüren den Gegner ein
    const { x, W, E, cx, cy, zeit } = k; flaeche(k, '#1a4a9a', '#4fa8ff', '#ffd3ea'); strahlen(k, cx, cy, W * 1.2, 16, zeit * 0.4, '#ffffff22'); opfer(k, cx, cy + 125 * E, 2.5 * E, 1, S(zeit * 22) * 0.06);
    for (let i = 0; i < 6; i++) { const t = klemm(q * 5 - i * 0.55), e = raus(t), w = i * 1.047; if (!t) continue; x.save(); x.translate(cx + C(w) * (1 - e) * W * 0.6, cy + (90 - i * 34) * E + S(w) * (1 - e) * 420 * E); x.scale(1, 0.42 + (1 - e) * 0.5); pilatesring(x, 0, 0, (4.1 - e * 0.5 + S(zeit * 20 + i) * 0.08) * E, (1 - e) * 9, 1.8); x.restore(); if (e > 0.9 && t < 0.99) zacken(x, cx, cy + (90 - i * 34) * E, 120 * E, 10, '#ffffff', 4 * E, i); }
    held(k, ID, k.X(-350), k.Y(230), 2 * E, pose('ss', { wehen: 6, boden: false })); titel(k, q * 1.3, '#ffffff', '#e0669f'); if (q > 0.9) weiss(k, S((q - 0.9) * 31));
  }],
  [0.63, (k, q) => { // Bauch, Beine, Po: Gymnastikbälle von allen Seiten
    const { x, W, h, E, cx, cy, zeit } = k, n = Math.floor(q * 11), t = q * 11 % 1, s = n % 2 ? 1 : -1; studio(k); streifen(k, '#ffffffaa', 0, 26, 7); wackeln(k, 24); const u = s * (1 - 2 * t) * -230 * E, hoch = S(t * PI) * 130 * E;
    for (const v of [-1, 1]) { const nah = v === -s && t < 0.3 || v === s && t > 0.8; ball(x, cx + v * 370 * E, cy + 60 * E, 150 * E, v > 0 ? '#ff9fd0' : '#4fa8ff', nah ? 0.86 : 1); if (nah) zacken(x, cx + v * 235 * E, cy + 20 * E, 95 * E, 9, '#ffe56b', 4 * E, n); } opfer(k, cx + u, cy + 130 * E - hoch, 2.4 * E, s, zeit * 13);
    for (let i = 0; i < 7; i++) { const p = (q * 5 + i * 0.37) % 1, a = (i * 0.41 % 1) * W; ball(x, a, -80 * E + p * (h + 160 * E), (38 + i % 3 * 14) * E, STREUSEL[i % 4]); } hiebe(k, q, ['ns', 'sa', 'sl'], 8); zaehler(k, `${Math.floor(q * q * 500)} WIEDERHOLUNGEN!`);
  }],
  [0.83, (k, q) => { // Das Gummiband wird bis zum Zerreißen gespannt
    const { x, W, h, E, zeit } = k, z = raus(q * 1.15), a = k.X(210 - z * 510), b = k.Y(90) + S(zeit * 60) * z * 7 * E, r = k.X(250); studio(k); tempolinien(k, '#ffffff99', a, b, 30, 0.45); wackeln(k, 5 + q * 22);
    for (const v of [-1, 1]) { const y = k.Y(60 + v * 190); kasten(x, '#2f6fc4', r - 16 * E, y - 40 * E, 32 * E, 80 * E, 6 * E, 10 * E); for (const [f, d] of [[KONTUR, 30 - z * 9], [mix('#4fa8ff', '#ff3b6a', z), 20 - z * 9]]) zug(x, f, d * E, r, y, a - 20 * E, b - 40 * E); } opfer(k, a, b + 60 * E, 2.3 * E, 1, -0.5 - z * 0.3); held(k, ID, a - 90 * E, b + 130 * E, 2.3 * E, pose('sl', { wehen: 8, wut: 1 }));
    schrift(x, 'SCHÖÖÖN DEHNEN!', k.cx, h * 0.22, (46 + q * 22) * E, '#ffffff', '#e0669f', -0.03, W * 0.9);
  }],
  [1, (k, q) => { // Kurz ist es still, dann knallt das Band
    const { x, W, E, cx, cy, zeit } = k, da = q > 0.22, t = klemm((q - 0.22) / 0.78), r = raus(t * 1.5); flaeche(k, '#1a4a9a', '#4fa8ff', '#ffd3ea'); if (!da) { opfer(k, k.X(-300), k.Y(150), 2.3 * E, 1, -0.8); funkeln(k, k.X(-260), k.Y(60), 240 * E * S(q / 0.22 * PI), '#ffffff'); return; }
    wackeln(k, 34 * (1 - t)); strahlen(k, cx, cy, W * 1.3, 22, zeit * 0.3, '#ffffff33'); for (let i = 0; i < 3; i++) { x.globalAlpha = 1 - r * 0.5; pilatesring(x, cx, cy, (4 + r * (10 + i * 7)) * E, zeit + i, 1.4); } x.globalAlpha = 1; zacken(x, cx, cy, (130 + r * 190) * E, 18, '#ff9fd0', 6 * E, zeit * 0.6); zacken(x, cx, cy, (80 + r * 120) * E, 14, '#ffffff', 0, -zeit);
    for (let i = 0; i < 9; i++) { const w = i * 0.698; ball(x, k.X(C(w) * (90 + r * 400)), k.Y(S(w) * (80 + r * 260)), (34 + i % 3 * 12) * E, STREUSEL[i % 4]); } schwarm(k, 8); opfer(k, k.X(-200 + r * 560), k.Y(90 - r * 230), (2.4 - r * 1.2) * E, 1, zeit * 15); ko(k, t * 1.1, '#ffffff', '#2f6fc4'); weiss(k, 1 - t * 6);
  }]
] };

// ---- Demet 2: Muffin-Lawine ----
const hang = (k, y, f) => { const { x, W, h, E } = k; x.beginPath(); x.moveTo(-60, h + 60); for (let i = 0; i <= 10; i++) x.quadraticCurveTo(-60 + (i - 0.5) / 10 * (W + 120), y - 70 * E, -60 + i / 10 * (W + 120), y + (i % 2) * 26 * E); x.lineTo(W + 60, h + 60); x.fillStyle = f; x.fill(); x.strokeStyle = KONTUR; x.lineWidth = 6 * E; x.stroke(); };
export const lawine = { name: 'MUFFIN-LAWINE', glut: '#ff5fae', glut2: '#fff0f8', rand: '#2f6fc4', koy: 120, szenen: [
  [0.21, (k, q) => { // Zuckergipfel, sie wirft den ersten Muffin
    const { x, W, h, E, cx, zeit } = k; flaeche(k, '#4fa8ff', '#bfe4ff', '#fff0f8'); schwarm(k, 7, 0.8); for (const [a, s, f] of [[-300, 0.8, '#ffd3ea'], [310, 0.9, '#ffd3ea'], [0, 1.25, '#ff9fd0']]) { vieleck(x, f, [k.X(a), h * 0.62 - 330 * s * E, k.X(a + 330 * s), h + 60, k.X(a - 330 * s), h + 60], 7 * E); vieleck(x, '#ffffff', [k.X(a), h * 0.62 - 330 * s * E, k.X(a + 90 * s), h * 0.62 - 200 * s * E, k.X(a + 30 * s), h * 0.62 - 225 * s * E, k.X(a - 20 * s), h * 0.62 - 180 * s * E, k.X(a - 90 * s), h * 0.62 - 205 * s * E], 5 * E); }
    held(k, ID, cx, h * 0.74 - 60 * E, (2 + q * 0.4) * E, pose(q > 0.5 ? 'ds' : 'x', { wut: q > 0.5 ? 1 : 0, wehen: 4 })); const t = klemm((q - 0.45) * 2); gebaeck(x, 0, cx + (50 + t * 260) * E, h * 0.5 - S(t * PI) * 150 * E + t * 200 * E, (1.6 + t * 3) * E, t * 8, 2.4); schrift(x, 'WER HAT HUNGER?', cx, h * 0.9 - 30 * E, 56 * E, '#ffffff', '#ff5fae', -0.03, W * 0.85); weiss(k, (q - 0.95) * 14);
  }],
  [0.45, (k, q) => { // Die Lawine rollt, Demet surft auf dem Backblech
    const { x, W, h, E, cy, zeit } = k, u = raus(q * 1.3); flaeche(k, '#4fa8ff', '#bfe4ff', '#fff0f8'); wackeln(k, 18); hang(k, h * 0.84, '#ffd3ea'); opfer(k, k.X(330 - S(zeit * 22) * 8), h * 0.88, 1.9 * E, -1); const f = a => k.Y(-190 + u * 40) + ((a + 420) / 700) ** 2 * 420 * E, ende = -300 + u * 560;
    for (let r = 5; r >= 0; r--) for (let i = 0; i < 13; i++) { const a = ende - i * 72 - r * 26, b = f(a) + r * 74 * E; gebaeck(x, i * 3 + r, k.X(a), b + S(zeit * 14 + i * 2 + r) * 12 * E, (2.1 + (i + r) % 3 * 0.35) * E, zeit * 7 + i + r, 2.6); } for (let i = 0; i < 16; i++) kreis(x, '#ffffffcc', k.X(ende + 40 + S(i * 2.2 + zeit * 6) * 60), f(ende) + (i * 22 - 40) * E, (18 + i % 4 * 9) * E);
    const a = k.X(ende - 190), b = f(ende - 190) - 66 * E; x.save(); x.translate(a, b); x.rotate(0.28 + S(zeit * 9) * 0.06); kasten(x, '#c9d2de', -125 * E, -8 * E, 250 * E, 20 * E, 5 * E, 8 * E); held(k, ID, 0, -10 * E, 2.4 * E, pose('ss', { wehen: 10, waffe: 1 })); x.restore(); titel(k, q * 1.2, '#ffffff', '#ff5fae');
  }],
  [0.65, (k, q) => { // Ab in den Ofen
    const { x, W, h, E, cx, cy, zeit } = k, g = 0.6 + S(zeit * 18) * 0.15, w = 330 * E, o = 190 * E; backstube(k, 0.86); wackeln(k, 8 + q * 14); kasten(x, '#3f8fe8', cx - w - 50 * E, cy - o - 100 * E, (w + 50 * E) * 2, o * 2 + 170 * E, 9 * E, 30 * E); kasten(x, '#3a1208', cx - w, cy - o, w * 2, o * 2, 8 * E, 20 * E);
    x.save(); x.beginPath(); x.roundRect(cx - w, cy - o, w * 2, o * 2, 20 * E); x.clip(); schein(x, cx, cy + o, 480 * E, '#ff7a1c', g + 0.3); for (let i = 0; i < 4; i++) zug(x, i % 2 ? '#ffd34a' : '#ff9a1f', 8 * E, cx - w, cy - o + 14 * E + i * 6 * E, cx + w, cy - o + 14 * E + i * 6 * E); gebaeck(x, 0, cx - 210 * E, cy + 120 * E, (2 + q) * E, 0, 2.6); gebaeck(x, 2, cx + 210 * E, cy + 120 * E, (2 + q) * E, 0, 2.6); opfer(k, cx + S(zeit * 45) * 7 * E, cy + 150 * E, 2.6 * E, Math.floor(q * 8) % 2 ? 1 : -1); for (let i = 0; i < 9; i++) { const a = cx - w + (i + 0.5) / 9 * w * 2, l = (80 + S(zeit * 17 + i * 2) * 30) * E; for (const [f, s] of [['#ff4a1e', 1], ['#ffb02a', 0.6]]) vieleck(x, f, [a - 40 * E * s, cy + o, a, cy + o - l * s, a + 40 * E * s, cy + o]); } vieleck(x, '#ffffff22', [cx - w, cy - o, cx - w + 150 * E, cy - o, cx - w + 20 * E, cy + o, cx - w, cy + o]); x.restore();
    for (let i = 0; i < 4; i++) kreis(x, '#ffffff', cx + (i - 1.5) * 130 * E, cy - o - 52 * E, 24 * E, 5 * E); rauch(k, cx - w, cy - o - 100 * E, 8, 26, '#ffffff', 200, 30); rauch(k, cx + w, cy - o - 100 * E, 8, 26, '#ffffff', 200, -30); zaehler(k, `${180 + Math.floor(q * q * 819)} GRAD!`); if (q > 0.93) weiss(k, (q - 0.93) * 14);
  }],
  [0.83, (k, q) => { // Zuckerguss von oben, bis nichts mehr zu sehen ist
    const { x, h, E, cx, cy, zeit } = k, t = klemm(q * 1.7), fest = q > 0.62; flaeche(k, '#ffd3ea', '#bfe4ff'); strahlen(k, cx, cy, k.W * 1.2, 16, zeit * 0.3, '#ffffff55'); wackeln(k, fest ? 0 : 14); gebaeck(x, 2, cx, cy + 210 * E, 8 * E, 0, 1.8); if (t < 0.7) opfer(k, cx, cy + 90 * E, 2.2 * E, 1, S(zeit * 20) * 0.1); else statue(k, cx, cy + 90 * E, 2.2 * E, '#ff9fd0', 0.72);
    for (let i = 0; i < 5; i++) { const s = klemm(t * 5 - i), b = 205 - i * 38; if (s) { x.beginPath(); x.ellipse(cx, cy + b * E, (225 - i * 36) * E * s, (44 - i * 5) * E * s, 0, 0, 7); x.fillStyle = i % 2 ? '#ff9fd0' : '#ffc6e2'; x.fill(); x.strokeStyle = KONTUR; x.lineWidth = 5 * E; x.stroke(); } } if (!fest) { const a = cx + S(zeit * 12) * 70 * E; zug(x, KONTUR, 44 * E, a, -40, a, cy + (150 - t * 130) * E); zug(x, '#ff9fd0', 32 * E, a, -40, a, cy + (150 - t * 130) * E); vieleck(x, '#c9d2de', [a - 60 * E, -20, a + 60 * E, -20, a + 26 * E, 90 * E, a - 26 * E, 90 * E], 6 * E); }
    for (let i = 0; i < 22; i++) { const p = klemm(q * 2 - i * 0.03), a = i * 2.4; x.save(); x.translate(cx + C(a) * (40 + i * 7) * E, -60 + p * (cy + (60 + S(a) * 70) * E + 60)); x.rotate(a); kasten(x, STREUSEL[i % 5], -14 * E, -5 * E, 28 * E, 10 * E, 2.5 * E, 5 * E); x.restore(); } if (fest) schrift(x, 'PLATSCH!', cx, h * 0.2, 110 * E, '#ffffff', '#2f8fe8', -0.08, k.W * 0.85);
  }],
  [1, (k, q) => { // Der Riesenmuffin platzt
    const { x, W, h, E, cx, cy, zeit } = k, r = raus(q * 1.5); flaeche(k, '#fff0f8', '#ffb3da', '#4fa8ff'); strahlen(k, cx, cy, W * 1.2, 18, zeit * 0.2, '#ffffff77'); wackeln(k, 40 * (1 - q)); glut(x, cx, cy, 380 * E, '#ff9fd0', 1 - q); zacken(x, cx, cy, (150 + r * 190) * E, 16, '#ffffff', 6 * E, zeit * 0.4); gebaeck(x, 0, cx, cy + 20 * E, (9 + r * 2) * E, S(zeit * 20) * 0.05 * (1 - q), 1.6);
    for (let i = 0; i < 16; i++) { const w = i * 0.393; gebaeck(x, i, k.X(C(w) * (100 + r * 400)), k.Y(S(w) * (90 + r * 270)), 1.7 * E, zeit * 8 + i, 2.6); } streusel(k, 40, r, q); schwarm(k, 6); opfer(k, k.X(r * 300), k.Y(70 - r * 150), (2 - r * 0.7) * E, 1, zeit * 10); held(k, ID, k.X(-350), h * 0.92, 2.2 * E, pose('sl', { waffe: 1, wehen: 9 })); ko(k, q * 1.15, '#ffffff', '#ff5fae'); weiss(k, 1 - q * 8);
  }]
] };
