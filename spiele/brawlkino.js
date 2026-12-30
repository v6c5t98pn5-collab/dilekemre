/* Finisher des Federkampfs: Jede Figur hat drei maßlos übertriebene Szenenfolgen (Nummer 0 hier, 1 und 2 in brawlkino-1.js und brawlkino-2.js).
   Welche kommt, bestimmt die Spezialattacke, siehe FINISHER in regeln/brawl.js.
   p läuft von 0 bis 1 (5,5 Sekunden), q ist der Fortschritt innerhalb einer Szene.
   Maße in Einheiten von 1/900 Bildbreite: X und Y zählen ab der Bildmitte, F wie Y, hängt aber am Boden (wichtig im Hochformat). */
import { ding, handschuh, kopf, laptop, loewe, mix, mond, rose, taste, zigarette, GEIST, KONTUR } from './brawlfigur.js';
import { C, PI, S, blaetter, blick, bluete, blutmond, einschlag, erde, feuerfaust, feuerlaptop, flaeche, funkeln, glut, held, hiebe, klemm, ko, kreis, opfer, pose, pranke, ranke, rauch, raus, rein, riesentaste, ring, risse, savanne, schein, schrift, serverraum, sterne, stoerung, strahlen, streifen, tempolinien, titel, treffer, vieleck, wackeln, weiss, zacken, zaehler, zufall } from './brawlkino-hilfen.js';
import EINS from './brawlkino-1.js';
import ZWEI from './brawlkino-2.js';
export { schrift } from './brawlkino-hilfen.js';

const dilek = [
  [0.2, (k, q) => blick(k, q, () => { for (let i = 0; i < 9; i++) { const t = (q * 1.6 + i * 0.29) % 1.3; ding(k.x, 'dilek', i, (t - 0.15) * k.W, k.h * (0.2 + (i * 0.37 % 0.65)), 1.6 * k.E, 0, S(k.zeit * 30 + i), 3); } ding(k.x, 'dilek', 0, k.cx - 290 * k.E, k.cy - 10 * k.E, 6 * k.E, -0.15, S(k.zeit * 12) * 0.2 + 0.9, 1.5); })],
  [0.5, (k, q) => {
    const { x, W, h, E, cx, cy, G, zeit } = k, b = Math.floor(q * 26) % 5 === 0; if (b) flaeche(k, '#fff'); else flaeche(k, mix(G.glut, '#0a0620', 0.75), mix(G.glut, '#0a0620', 0.35)); wackeln(k, 26); strahlen(k, cx, cy, W, 16, zeit * 2, b ? G.glut + '66' : G.glut + '44'); tempolinien(k, b ? G.glut : '#ffffffcc', cx, cy, 70, 0.3);
    for (let i = 0; i < 20; i++) { const w = i * 2.4 + 0.5, t = (q * 9 + i * 0.37) % 1, d = (1 - t * 2) * W * 0.75; ding(x, 'dilek', i, cx + C(w) * d, cy + S(w) * d * 0.7, E * 1.5 * (1.2 + (i % 3) * 0.5), w + PI, S(zeit * 40 + i) * 0.9, 3); }
    opfer(k, cx + S(zeit * 50) * 14 * E, cy + 95 * E, 2.7 * E, Math.floor(q * 20) % 2 ? 1 : -1); hiebe(k, q); treffer(k); zaehler(k, `${Math.floor(q * q * 999)} TREFFER!`);
  }],
  [0.76, (k, q) => { // Drei Riesenvögel steigen vor der Sonne auf
    const { x, W, h, E, cx, cy, G, zeit } = k, u = raus(q * 1.5), sy = cy + (1 - u) * 160 * E - 30 * E; flaeche(k, '#3b1a6e', '#ff5fa8', '#ffd27a'); wackeln(k, 8 * q); strahlen(k, cx, sy, W * 1.2, 14, zeit * 0.5, '#fff2b83c'); glut(x, cx, sy, 460 * E, '#ffe56b', 0.7); kreis(x, '#fffbe0', cx, sy, 190 * E * (1 + q * 0.3));
    for (let i = 0; i < 5; i++) for (const [r, a] of [[60, -50], [80, 20], [52, 90]]) kreis(x, i % 2 ? '#ffb8d8' : '#ffd6ea', (i / 4) * W + a * E, h * 0.93 + (i % 2) * 14 * E, r * E);
    x.save(); x.globalAlpha = 0.3 + u * 0.7; for (const [n, a, r] of [[1, -330, -0.25], [2, 300, -0.1]]) ding(x, 'dilek', n, cx + a * E, cy + (60 - u * 90) * E, u * 4.2 * E, r, S(zeit * 8 + n) * 0.3 + 0.9, 1.8); ding(x, 'dilek', 0, cx - 20 * E, cy - 40 * E, (2 + u * 6) * E, -0.12, S(zeit * 7) * 0.3 + 1.1, 1.6); x.restore();
    for (let i = 0; i < 26; i++) { const w = i * 0.7 + zeit * 3, r = (200 - (zeit * 160 + i * 31) % 200) * E * 2.4; ding(x, 'dilek', i, cx + C(w) * r, cy + S(w) * r * 0.7, E * 0.8, w + 2, S(zeit * 30 + i), 3); }
    held(k, 'dilek', cx, cy + (200 - u * 60) * E, 2 * E, pose('ns', { glut: G.glut2, wehen: 6, wehenY: 26, boden: false })); glut(x, cx + 12 * E, cy - (10 + u * 60) * E, (50 + q * 170) * E, G.glut2, 0.8); titel(k, q);
  }],
  [0.88, (k, q) => {
    const { x, E, cx, cy, G, zeit } = k, w = 0.9; flaeche(k, G.glut, '#fff3d0'); wackeln(k, 34); streifen(k, '#ffffffbb', w, 40, 11); streifen(k, G.glut2, w, 18, 11); const a = cx - 130 * E + q * 170 * E, b = cy - 120 * E + q * 210 * E; glut(x, a, b, 420 * E, G.glut2, 0.9);
    for (let i = 1; i < 9; i++) ding(x, 'dilek', i, a - (i * 46 + 60) * E + S(i * 4) * 90 * E, b - (i * 50 + 40) * E - S(i * 4) * 90 * E, 1.7 * E, w, S(zeit * 40 + i), 2.6); ding(x, 'dilek', 0, a, b, (6 + q * 4) * E, w, 0.85 + S(zeit * 30) * 0.12, 1.5); opfer(k, cx + (190 + q * 90) * E, cy + (260 + q * 60) * E, 2.2 * E); weiss(k, (q - 0.75) * 4);
  }],
  [1, (k, q) => einschlag(k, q, (a, b, r) => { for (let i = 0; i < 16; i++) { const w = i * 0.393 + 0.2; ding(k.x, 'dilek', i, a + C(w) * (90 + r * 420) * k.E, b + S(w) * (90 + r * 330) * k.E, 1.3 * k.E, w, S(k.zeit * 40 + i), 3); } })]
];

const emre = [
  [0.21, (k, q) => { // lässig an der Zigarette ziehen
    const { x, W, h, E, cx, cy, zeit } = k, zug = klemm(1 - Math.abs(q - 0.45) * 5), aus = klemm((q - 0.62) * 3); flaeche(k, '#0b0a1c', '#2a1430'); x.save(); x.globalAlpha = 0.35; for (let i = 0; i < 6; i++) vieleck(x, '#ffb52e', [W * 0.62, -10, W * 0.62 + 30 * E, -10, W * (0.1 + i * 0.16), h + 10, W * (0.02 + i * 0.16), h + 10]); x.restore(); for (let i = 0; i < 9; i++) { x.fillStyle = '#ffffff14'; x.fillRect(0, h * 0.1 + i * h * 0.1, W, 3); }
    schein(x, cx + 260 * E, cy + 70 * E, (170 + zug * 300) * E, '#ff5a1e', 0.35 + zug * 0.5); const s = 8.4 * E * (1 + q * 0.1), hx = cx - 60 * E, hy = cy - 6 * E; x.save(); x.translate(hx, hy); x.scale(s, s); kopf(x, 'emre', { kleid: k.vonKleid, wut: 0.75, wehen: 2, glut: q > 0.75 ? '#ff7a1ecc' : null }); x.restore();
    const mx = hx + 13 * s, my = hy + 9 * s; zigarette(x, mx + 82 * E, my + 4 * E - zug * 5 * E, 2.7 * E, -0.05 - zug * 0.05, zeit * 9, 2.4); glut(x, mx + 172 * E, my, (26 + zug * 120) * E, '#ff7a1e', 0.9); rauch(k, mx + 176 * E, my - 8 * E, 12, 20, '#cfd2e0', 330, 60);
    if (aus) { x.fillStyle = '#e6e8f2'; for (let i = 0; i < 15; i++) { const t = klemm(aus * 1.5 - i * 0.03); x.globalAlpha = 0.75 * t; x.beginPath(); x.arc(mx + (40 + t * (90 + i * 34)) * E, my + S(i * 2.4 + zeit * 3) * (12 + i * 7) * E, (12 + i * 7) * t * E, 0, 7); x.fill(); } x.globalAlpha = 1; }
    if (q > 0.3) schrift(x, 'EINE NOCH ...', cx, h * 0.9 - 50 * E, 54 * E, '#ffffff', '#ff4a2e', -0.04, W * 0.8); weiss(k, (q - 0.93) * 14);
  }],
  [0.5, (k, q) => { // Handschuh-Hagel im Ring
    const { x, W, E, cx, cy, zeit } = k, b = Math.floor(q * 24) % 6 === 0; ring(k, '#ffe9b030'); if (b) weiss(k, 0.5); wackeln(k, 24); tempolinien(k, '#ffffffaa', cx, cy, 44, 0.42); const u = cx + S(zeit * 50) * 15 * E; opfer(k, u, cy + 120 * E, 2.8 * E, Math.floor(q * 18) % 2 ? 1 : -1);
    for (let i = 0; i < 13; i++) { const w = i * 2.4 + 0.3, t = (q * 8 + i * 0.29) % 1, d = t < 0.62 ? (1 - t / 0.62) * W * 0.6 + 60 * E : (60 + (t - 0.62) * 300) * E, a = cx + C(w) * d, c = cy + S(w) * d * 0.62; x.strokeStyle = '#ff4a2e66'; x.lineWidth = 44 * E; x.beginPath(); x.moveTo(a, c); x.lineTo(a + C(w) * 150 * E, c + S(w) * 93 * E); x.stroke(); handschuh(x, a, c, (2 + (i % 3) * 0.7) * E, w + PI, undefined, 2.6); if (t > 0.55 && t < 0.72) zacken(x, cx + C(w) * 55 * E, cy + S(w) * 55 * E, 95 * E, 9, i % 2 ? '#ffe56b' : '#fff', 4 * E, i); }
    hiebe(k, q, ['nl', 'sa', 'nl', 'na'], 14); zaehler(k, `${Math.floor(q * q * 777)} TREFFER!`);
  }],
  [0.73, (k, q) => { // Der Rauch formt den Riesenhandschuh
    const { x, W, h, E, cx, cy, G, zeit } = k, u = raus(q * 1.4); flaeche(k, '#12060f', '#5c1220', '#ff6a2a'); wackeln(k, 12 * q); strahlen(k, cx, cy - 40 * E, W, 14, zeit * 0.9, '#ffb52e2c'); for (let i = 0; i < 26; i++) { const t = (zeit * 0.5 + i * 0.137) % 1; x.globalAlpha = (1 - t) * 0.5; kreis(x, i % 3 ? '#5a4a58' : '#8a7480', cx + S(i * 5.1) * W * 0.5, h - t * h * 0.9, (40 + t * 80) * E); } x.globalAlpha = 1;
    glut(x, cx, cy - 70 * E, (200 + u * 260) * E, '#ff7a1e', 0.75); feuerfaust(k, cx + 10 * E, cy - (40 + u * 40) * E, (2 + u * 7.5) * E, -PI / 2 + S(zeit * 25) * 0.02, 0.75); for (let i = 0; i < 30; i++) { const t = (zeit * 1.3 + i * 0.21) % 1; x.fillStyle = i % 2 ? '#ffe56b' : '#ff9a1f'; x.globalAlpha = 1 - t; x.fillRect(cx + S(i * 7) * W * 0.42, h * 0.9 - t * h * 0.9, 6 * E, 10 * E); } x.globalAlpha = 1;
    glut(x, cx, cy + 90 * E, 190 * E, '#ffb52e', 0.75); held(k, 'emre', cx, cy + (215 - u * 20) * E, 2 * E, pose('ns', { glut: '#ffe56b', wehen: 6, wehenY: 20 })); zigarette(x, cx + 58 * E, cy + 25 * E, 0.9 * E, -0.2, zeit * 9, 2.4); titel(k, q);
  }],
  [0.85, (k, q) => { // Einschlag im Gesicht
    const { x, W, E, cx, cy, zeit } = k, u = rein(q * 1.5), t = q > 0.62; flaeche(k, t ? '#fff' : '#ff3a1e', t ? '#ffd33d' : '#ffb52e'); wackeln(k, t ? 60 : 24); streifen(k, t ? '#ff4a2e' : '#ffffffcc', 0, 50, 12); const a = -W * 0.2 + u * (cx + W * 0.2 - 40 * E); if (t) zacken(x, cx + 170 * E, cy, 390 * E, 16, '#ffe56b', 8 * E, zeit * 3);
    x.save(); x.translate(cx + (250 + (t ? (q - 0.62) * 300 : 0)) * E, cy - 10 * E); x.scale(-(t ? 5 : 7.2) * E, (t ? 9.5 : 7.2) * E); kopf(x, k.an, { kleid: k.anKleid, weh: t ? 1 : 0 }); x.restore(); feuerfaust(k, a, cy + 10 * E, 10 * E, 0, 1.3); if (t) schrift(x, 'KAWUMM!', cx - 60 * E, k.h * 0.22, 120 * E, '#ff3b30', '#fff', -0.1, W * 0.8); weiss(k, (q - 0.85) * 7);
  }],
  [1, (k, q) => { // bis zum Mond, dazu zählt der Ringrichter
    const { x, W, h, E, cx, cy, zeit } = k, r = raus(q * 1.9), mx = cx + 250 * E, my = cy - 60 * E, da = q > 0.42; flaeche(k, '#04021a', '#1a1040'); sterne(k, 120, 5); if (da) wackeln(k, 26 * (1 - q)); erde(k, W * 0.08, h * 1.05, 250 * E); kreis(x, '#f2ecd8', mx, my, 170 * E, 6 * E); for (const [a, b, s] of [[-70, -60, 30], [60, 70, 36], [40, -90, 20], [-60, 80, 22]]) kreis(x, '#d8cfae', mx + a * E, my + b * E, s * E);
    const ax = W * 0.14 + (mx - 60 * E - W * 0.14) * r, ay = h * 0.8 + (my - h * 0.8) * r; x.strokeStyle = '#ff9a1f'; x.lineWidth = 34 * E * (1 - q * 0.7); x.beginPath(); x.moveTo(W * 0.14, h * 0.8); x.lineTo(ax, ay); x.stroke(); x.strokeStyle = '#ffe56b'; x.lineWidth *= 0.45; x.stroke();
    if (da) { x.strokeStyle = KONTUR; x.lineWidth = 7 * E; for (let i = 0; i < 9; i++) { const w = i * 0.7 + 0.2; x.beginPath(); x.moveTo(mx - 60 * E, my); for (let j = 1; j < 4; j++) x.lineTo(mx - 60 * E + C(w + S(j * 9 + i) * 0.3) * j * 48 * E, my + S(w + S(j * 9 + i) * 0.3) * j * 48 * E); x.stroke(); } zacken(x, mx - 60 * E, my, (70 + q * 130) * E, 13, '#ff9a1f', 6 * E, zeit * 2); zacken(x, mx - 60 * E, my, (50 + q * 60) * E, 10, '#ffe56b', 0, -zeit); }
    opfer(k, ax, ay + 50 * E, (1.5 - r * 0.5) * E, 1, zeit * 14); if (!da) { const n = 8 + Math.floor(q / 0.14); schrift(x, n + '!', cx - 60 * E, cy - 20 * E, 190 * E * (1.3 - (q / 0.14 % 1) * 0.3), '#fff', '#ff4a2e', -0.08); } ko(k, (q - 0.42) * 1.7);
  }]
];

const mira = [
  [0.19, (k, q) => blick(k, q, () => { sterne(k, 60, 3); blutmond(k, k.cx - 270 * k.E, k.cy - 20 * k.E, 190 * k.E, klemm(q * 1.6)); mond(k.x, k.cx - 270 * k.E, k.cy - 20 * k.E, 5 * k.E, k.zeit * 2, undefined, 2); })],
  [0.42, (k, q) => { // Die Finsternis verschlingt den Mond
    const { x, W, h, E, cx, cy, G, zeit } = k, u = raus(q * 1.3); flaeche(k, '#07030f', '#2a0a2a', '#7a1030'); sterne(k, 90, 11); const r = (210 + q * 50) * E, my = cy - (10 + u * 30) * E; strahlen(k, cx, my, W, 18, zeit * 0.3, '#ff2a3a1f'); blutmond(k, cx, my, r, klemm(q * 2), klemm(q * 1.5 - 0.35)); if (q > 0.85) { x.strokeStyle = '#ffd0c0'; x.lineWidth = 7 * E; x.beginPath(); x.arc(cx, my, r, 0, 7); x.stroke(); funkeln(k, cx - r * 0.7, my - r * 0.7, 330 * E, '#ff9a8a'); }
    for (let i = 0; i < 7; i++) kreis(x, ['#2a0b26', '#1c0719'][i % 2], (i / 6) * W, h * 0.99, (110 + (i * 37) % 60) * E); vieleck(x, '#14040f', [cx - 190 * E, h, cx - 90 * E, h * 0.8, cx + 90 * E, h * 0.8, cx + 210 * E, h]);
    for (let i = 0; i < 9; i++) { const w = zeit * 1.7 + i * 0.7; mond(x, cx + C(w) * 330 * E * u, my + S(w) * 130 * E * u, 1.1 * E, w * 4, undefined, 2.6); } held(k, 'mira', cx, h * 0.8 + 4, 2 * E, pose('ns', { glut: '#ff4a5a', wehen: 8, wehenY: 14 })); titel(k, q, '#ffe0c0', '#d3122e');
  }],
  [0.68, (k, q) => { // Schnitte im Dunkeln
    const { x, W, h, E, cx, cy, zeit } = k, n = Math.floor(q * 15), t = q * 15 % 1, hell = n % 2; flaeche(k, hell ? '#d3122e' : '#0a0410'); wackeln(k, 16); opfer(k, cx, cy + 110 * E, 2.9 * E, hell ? 1 : -1); const st = zufall(n + 3);
    for (let i = 0; i <= Math.min(n, 9); i++) { const w = i * 1.9 + 0.4, frisch = i === Math.min(n, 9), l = W * (frisch ? raus(t * 3) : 1), o = (S(i * 5.3)) * 70 * E, d = (frisch ? 26 * (1 - t) + 5 : 5) * E; x.save(); x.translate(cx - S(w) * o, cy + C(w) * o); x.rotate(w); vieleck(x, frisch ? '#fff' : hell ? '#ffffffb0' : '#ff4a5ac0', [-l, 0, 0, -d, l, 0, 0, d]); x.restore(); }
    const w = n * 1.9 + 0.4, d = (t * 2 - 1) * W * 0.5; mond(x, cx + C(w) * d, cy + S(w) * d, 5 * E, zeit * 40, undefined, 2); held(k, 'mira', cx + C(w) * d * 0.7 - 60 * E, cy + S(w) * d * 0.4 + 120 * E, 2.3 * E, pose(['sl', 'sa', 'na', 'ss'][n % 4], { waffe: 1, wehen: 12, boden: false })); if (st() < 0.4) treffer(k, 2); zaehler(k, `${n + 1} SCHNITTE!`);
  }],
  [0.84, (k, q) => { // Der Mond wird zur Sichel und teilt das Bild
    const { x, W, h, E, cx, cy, zeit } = k, s = klemm((q - 0.5) * 2.2), o = rein(s) * 260 * E, szene = () => { flaeche(k, '#3a0618', '#d3122e', '#ff9a6a'); streifen(k, '#ffffff44', -0.5, 26, 9); opfer(k, cx, cy + 205 * E, 3.2 * E, 1, 0.2); };
    if (!s) { szene(); wackeln(k, 20); const a = -W * 0.3 + q * 2 * W * 1.5; x.save(); x.translate(a, cy - (a - cx) * 0.55); x.rotate(-0.5 + zeit * 0.3); mond(x, 0, 0, 13 * E, 0, ['#ffd0a0', '#d3122e', '#ffffff'], 1.6); x.restore(); held(k, 'mira', a - 120 * E, cy - (a - cx) * 0.55 + 150 * E, 2 * E, pose('ss', { waffe: 1, wehen: 14, boden: false })); }
    else { flaeche(k, '#fff'); for (const v of [-1, 1]) { x.save(); x.beginPath(); x.moveTo(-W, cy + W * 0.55 + cx * 0.55); x.lineTo(W * 2, cy - W * 0.825 - cx * 0.0); x.lineTo(W * 2, v < 0 ? -h * 3 : h * 4); x.lineTo(-W, v < 0 ? -h * 3 : h * 4); x.closePath(); x.translate(v * o * 0.9, v * o * -0.5); x.clip(); szene(); x.restore(); } funkeln(k, cx, cy, 500 * E * (1 - s), '#ffd0a0'); }
    weiss(k, (q - 0.88) * 9);
  }],
  [1, (k, q) => { // Der Mond stürzt auf die Erde
    const { x, W, E, cx, cy, zeit } = k, f = klemm(q * 3.2), da = f >= 1, r = raus((q - 0.31) * 1.5); flaeche(k, '#0a0212', '#4a0820'); sterne(k, 100, 9); if (da) wackeln(k, 34 * (1 - q)); const b = cy + 170 * E; if (da) for (const s of [1, 0.7]) { x.strokeStyle = s === 1 ? '#ff9a6a' : '#fff0b0'; x.globalAlpha = 1 - r * 0.7; x.lineWidth = 24 * E * s; x.beginPath(); x.ellipse(cx, b - 100 * E, (220 + r * 560 * s) * E, (60 + r * 170 * s) * E, 0.12, 0, 7); x.stroke(); } x.globalAlpha = 1;
    erde(k, cx, b, 190 * E); const mx = cx - (1 - f) * 380 * E, my = b - 220 * E - (1 - f) * 330 * E; if (!da) { x.strokeStyle = '#ff5a3a88'; x.lineWidth = 240 * E; x.beginPath(); x.moveTo(mx, my); x.lineTo(mx - W, my - W * 0.87); x.stroke(); blutmond(k, mx, my, 150 * E, 1); opfer(k, mx + 110 * E, my + 150 * E, 0.9 * E); } else { zacken(x, cx, b - 150 * E, (120 + r * 240) * E, 16, '#d3122e', 7 * E, zeit); zacken(x, cx, b - 150 * E, (80 + r * 150) * E, 13, '#ffb06a', 0, -zeit); zacken(x, cx, b - 150 * E, (40 + r * 80) * E, 11, '#fff', 0, zeit); for (let i = 0; i < 14; i++) { const w = i * 0.449; mond(x, cx + C(w) * (100 + r * 480) * E, b - 150 * E + S(w) * (90 + r * 360) * E, (1 + i % 3 * 0.4) * E, zeit * 9 + i, ['#ff8a7a', '#7a0a20', '#ffe0c0'], 2.4); } opfer(k, cx + r * 380 * E, b - (150 + r * 230) * E, (1.2 - r * 0.6) * E, 1, zeit * 9); ko(k, (q - 0.31) * 1.45, '#ffe0a0', '#d3122e'); weiss(k, 1 - (q - 0.31) * 9); }
  }]
];

const leon = [
  [0.19, (k, q) => blick(k, q, () => loewe(k.x, k.cx - 300 * k.E, k.cy + 10 * k.E, 5.4 * k.E, 0, q, undefined, 1.8))],
  [0.42, (k, q) => { // Gebrüll, das alles wegbläst
    const { x, W, h, E, cx, cy, zeit } = k, u = raus(q * 2.2); savanne(k); wackeln(k, 34 * klemm(q * 2 - 0.4)); const lx = cx - 210 * E, m = klemm(q * 3 - 0.6); loewe(x, lx, cy + 10 * E, (3 + u * 5.6) * E, -0.05, m * 2 + S(zeit * 50) * 0.15 * m, undefined, 1.7); if (m) for (let i = 0; i < 7; i++) { const t = (zeit * 2.2 + i / 7) % 1; x.strokeStyle = i % 2 ? '#fff' : '#ffe56b'; x.globalAlpha = 1 - t; x.lineWidth = (6 + t * 22) * E; x.beginPath(); x.arc(lx + 150 * E, cy + 10 * E, (50 + t * 620) * E, -0.75, 0.75); x.stroke(); } x.globalAlpha = 1; if (m) streifen(k, '#ffffff66', 0, 22, 6);
    held(k, 'leon', lx - 60 * E, h * 0.9, 1.7 * E, pose('ns', { glut: '#ffe56b', wehen: 8 })); opfer(k, cx + (230 + m * 90) * E, cy + (110 + S(zeit * 40) * 10) * E, 2.1 * E, -1, m * 0.7); schrift(x, 'ROOOAAR!', cx + 130 * E, h * 0.22, (60 + m * 60) * E, '#ffe56b', '#d8321a', -0.08 + S(zeit * 60) * 0.02 * m, W * 0.65);
  }],
  [0.64, (k, q) => { // Prankenhiebe reißen das Bild auf
    const { x, W, h, E, cx, cy, zeit } = k, n = Math.floor(q * 9), t = q * 9 % 1; flaeche(k, '#ff9a1f', '#a52a14'); wackeln(k, 30); strahlen(k, cx, cy, W, 16, zeit, '#ffe56b55'); tempolinien(k, '#fff8', cx, cy, 40, 0.4); opfer(k, cx + S(zeit * 50) * 14 * E, cy + 115 * E, 2.8 * E, n % 2 ? 1 : -1);
    for (let j = Math.max(0, n - 2); j <= n; j++) { const s = j % 2 ? 1 : -1, l = j === n ? raus(t * 2.4) : 1; x.save(); x.globalAlpha = j === n ? 1 : 0.45; x.translate(cx, cy + S(j * 4) * 60 * E); x.rotate(s * (0.6 + S(j) * 0.3)); for (let i = -1.5; i < 2; i++) { const o = i * 62 * E, a = -W * 0.42, e = a + W * 0.84 * l; vieleck(x, KONTUR, [a, o, (a + e) / 2, o - 24 * E, e, o + 5, (a + e) / 2, o + 17 * E]); vieleck(x, '#fff3c0', [a + 14, o, (a + e) / 2, o - 13 * E, e - 10, o + 3, (a + e) / 2, o + 7 * E]); } x.restore(); }
    hiebe(k, q, ['sa', 'sl', 'na'], 9); for (const s of [-1, 1]) loewe(x, cx + s * (W * 0.42 - S(q * 28 + s) * 40 * E), cy + 60 * E * s, 2.7 * E, s > 0 ? PI : 0, S(zeit * 20), undefined, 2.2); zaehler(k, `${Math.floor(q * q * 640)} TREFFER!`);
  }],
  [0.84, (k, q) => { // Die Riesenpranke kommt von oben
    const { x, W, h, E, cx, cy, zeit } = k, u = raus(q * 1.6), f = rein((q - 0.62) * 3.2); savanne(k, 1.3); x.fillStyle = `rgba(40,6,20,${u * 0.45})`; x.fillRect(-60, -60, W + 120, h + 120); wackeln(k, 8 + f * 40); glut(x, cx, 40 * E, 380 * E * u, '#ffb83d', 0.6); x.fillStyle = `rgba(20,4,10,${0.2 + u * 0.5})`; x.beginPath(); x.ellipse(cx, h * 0.86, 250 * E * u, 36 * E * u, 0, 0, 7); x.fill();
    opfer(k, cx, h * 0.87, 1.7 * E); held(k, 'leon', cx - 330 * E, h * 0.88, 1.9 * E, pose('ns', { glut: '#ffe56b', wehen: 6 })); pranke(x, cx, -190 * E + u * 250 * E + f * (h * 0.8 - 60 * E), 2.5 * E, S(zeit * 9) * 0.02 * (1 - f)); if (q < 0.72) titel(k, q * 1.4); weiss(k, (q - 0.93) * 14);
  }],
  [1, (k, q) => { // Krater in Prankenform
    const { x, W, E, cx, cy, zeit } = k, r = raus(q * 1.4); flaeche(k, '#e8903a', '#b8541f'); wackeln(k, 40 * (1 - q)); risse(k, cx, cy, 15, r * 1.2, '#5a1c12'); x.globalAlpha = 1 - r * 0.6; for (const s of [1, 0.7]) { x.strokeStyle = '#fff0a0'; x.lineWidth = 34 * E * s; x.beginPath(); x.ellipse(cx, cy, (160 + r * W / E * 0.55 * s) * E, (110 + r * 330 * s) * E, 0, 0, 7); x.stroke(); } x.globalAlpha = 1;
    for (const [f, s] of [['#5a1c12', 1.12], ['#32100f', 1]]) { x.fillStyle = f; x.beginPath(); x.ellipse(cx, cy + 70 * E, 150 * E * s, 112 * E * s, 0, 0, 7); x.fill(); for (const [a, b, w] of [[-165, -50, -0.5], [-62, -120, -0.15], [62, -120, 0.15], [165, -50, 0.5]]) { x.beginPath(); x.ellipse(cx + a * E, cy + b * E, 46 * E * s, 66 * E * s, w, 0, 7); x.fill(); } } for (let i = 0; i < 22; i++) { const w = i * 0.94, d = (120 + r * 460 * (0.5 + (i % 5) * 0.14)) * E; x.save(); x.translate(cx + C(w) * d, cy + S(w) * d * 0.65); x.rotate(zeit * 6 + i); vieleck(x, '#8a3a1c', [-16 * E, -9 * E, 12 * E, -15 * E, 17 * E, 8 * E, -8 * E, 14 * E], 3 * E); x.restore(); }
    opfer(k, cx, cy + 120 * E, 1.3 * E, 1, -1.3); ko(k, q * 1.1, '#ffe56b', '#d8321a'); weiss(k, 1 - q * 8);
  }]
];

const aylin = [
  [0.19, (k, q) => blick(k, q, () => { blaetter(k, 26, undefined, 4); rose(k.x, k.cx - 280 * k.E, k.cy + 10 * k.E, 5.4 * k.E, -0.9 + q * 0.3, undefined, 1.8); })],
  [0.44, (k, q) => { // Dornenranken fesseln den Gegner
    const { x, W, h, E, cx, cy, zeit } = k, l = raus(q * 1.25); flaeche(k, '#1c0a24', '#5c1440', '#2a5a30'); strahlen(k, cx, cy, W, 12, zeit * 0.4, '#ff3f7f22'); wackeln(k, 10); for (let i = 0; i < 8; i++) kreis(x, i % 2 ? '#163a1f' : '#1f4d28', i / 7 * W, h * 0.98, (70 + i * 23 % 50) * E);
    const spirale = (s, ph) => t => { const u = klemm(t * 2), v = klemm(t * 2 - 1), w = ph + v * 11; return v ? [cx + C(w) * 80 * E * s, cy + (150 - v * 220 + S(w) * 22) * E] : [cx + s * (420 - u * 340) * E + S(u * 6) * 40 * E, h * 0.98 - (h * 0.98 - cy - 150 * E) * u * u - S(u * PI) * 160 * E]; };
    ranke(k, spirale(1, 0), l, 24); opfer(k, cx + S(zeit * 45) * 5 * E, cy + 130 * E, 2.5 * E, 1); ranke(k, spirale(-1, 0.6), l, 24); for (const [s, a] of [[1, 0.2], [-1, 0.35]]) for (let i = 0; i < 4; i++) { const t = a + i * 0.09; if (l > t) { const [u, v] = spirale(s, s > 0 ? 0 : 0.6)(t); rose(x, u, v, 1.1 * E * klemm((l - t) * 6), i * 1.4 + s, undefined, 2.4); } }
    held(k, 'aylin', W * 0.13, h * 0.9, 1.8 * E, pose('ss', { glut: '#ff9dbb', wehen: 6 })); blaetter(k, 20); schrift(x, 'HAB DICH!', cx + 170 * E, h * 0.2, 62 * E, '#a6f27a', '#8f0f3a', 0.05, W * 0.5);
  }],
  [0.66, (k, q) => { // Rosen- und Dornenhagel
    const { x, W, E, cx, cy, zeit } = k, b = Math.floor(q * 20) % 5 === 0; flaeche(k, b ? '#fff' : '#ff3f7f', b ? '#ffd0de' : '#5a0a35'); wackeln(k, 26); tempolinien(k, b ? '#ff3f7f' : '#ffd0decc', cx, cy, 60, 0.32); opfer(k, cx + S(zeit * 50) * 14 * E, cy + 100 * E, 2.7 * E, Math.floor(q * 16) % 2 ? 1 : -1);
    for (let i = 0; i < 22; i++) { const w = i * 2.4, t = (q * 7 + i * 0.31) % 1, d = (1 - t * 1.6) * W * 0.6, a = cx + C(w) * d, c = cy + S(w) * d * 0.7; if (i % 3) { x.save(); x.translate(a, c); x.rotate(w + PI); vieleck(x, '#c8f29a', [-46 * E, -9 * E, 40 * E, 0, -46 * E, 9 * E], 4 * E); x.restore(); } else rose(x, a, c, 2.3 * E, w + PI, undefined, 2.4); } blaetter(k, 30, ['#ffb0c8', '#fff', '#ff5f95'], 5); hiebe(k, q, ['sl', 'nl', 'sa'], 12); treffer(k, 3); zaehler(k, `${Math.floor(q * q * 1000)} DORNEN!`);
  }],
  [0.84, (k, q) => { // Die Riesenrose blüht auf und schließt sich um das Opfer
    const { x, W, h, E, cx, cy, zeit } = k, u = raus(q * 1.5), zu = rein((q - 0.7) * 3.3); flaeche(k, '#2a0a3a', '#c02a6a', '#ffc0a0'); strahlen(k, cx, cy - 20 * E, W, 16, zeit * 0.5, '#ffe0ec38'); wackeln(k, 8 + zu * 30); schein(x, cx, cy, 460 * E, '#ff9dbb', 0.7); bluete(k, cx, cy - 20 * E, (120 + u * 250) * E, u * (1 - zu * 0.7)); opfer(k, cx, cy + (60 - zu * 20) * E, 1.4 * E * (1 - zu), 1, zeit * 4 * zu); if (zu) bluete(k, cx, cy - 20 * E, 330 * E * zu, 0.55); blaetter(k, 34, undefined, 2);
    held(k, 'aylin', cx - W * 0.33, h * 0.9, 1.9 * E, pose('ns', { glut: '#a6f27a', wehen: 6, wehenY: 12 })); if (q < 0.8) titel(k, q * 1.3, '#ffe0ec', '#8f0f3a'); weiss(k, (q - 0.92) * 13);
  }],
  [1, (k, q) => einschlag(k, q, (a, b, r) => { const { x, E, zeit } = k; bluete(k, a, b, (110 + r * 190) * E, 1); for (let i = 0; i < 26; i++) { const w = i * 0.95, d = (90 + r * 560 * (0.5 + i % 4 * 0.17)) * E; x.save(); x.translate(a + C(w) * d, b + S(w) * d * 0.75); x.rotate(zeit * 5 + i); x.fillStyle = ['#ff5f95', '#e8265e', '#ffb0c8'][i % 3]; x.beginPath(); x.ellipse(0, 0, 24 * E, 14 * E, 0, 0, 7); x.fill(); x.strokeStyle = KONTUR; x.lineWidth = 3 * E; x.stroke(); x.restore(); } }, '#ff7fae', '#7a2a7a')]
];

const kaan = [
  [0.19, (k, q) => blick(k, q, () => { const { x, E, cx, cy, zeit } = k; for (let i = 0; i < 9; i++) taste(x, ((q * 2 + i * 0.27) % 1.2) * k.W, k.h * 0.78 - Math.abs(S(q * 9 + i * 1.7)) * k.h * 0.55, 1.5 * E, zeit * 9 + i, i, 2.6); laptop(x, cx - 270 * E, cy + 6 * E, 6 * E, -0.12 + S(zeit * 5) * 0.05, undefined, 1.8, q > 0.62 ? 'blau' : 'code', zeit); if (q > 0.62) stoerung(k, 4); })],
  [0.45, (k, q) => { // Tastenhagel im Serverraum: jeder Treffer eine Fehlermeldung
    const { x, W, h, E, cx, cy, zeit } = k; serverraum(k); wackeln(k, 16); const n = Math.floor(q * 15), t = q * 15 % 1, s = n % 2 ? 1 : -1, z = (u, i) => { const v = klemm(u); return [cx - s * (330 - v * 330) * E, k.F(10 + v * 50 - S(v * PI) * (40 + i * 34))]; };
    for (let i = Math.max(0, n - 6); i < n; i++) { const a = cx + (((i * 197) % 620) - 310) * E, b = k.F(-120 + (i * 83) % 130), g = Math.min(1, (q * 15 - i) * 3); x.save(); x.translate(a, b); x.scale(g, g); vieleck(x, '#f3f6fb', [-82 * E, -34 * E, 82 * E, -34 * E, 82 * E, 38 * E, -82 * E, 38 * E], 5 * E); vieleck(x, '#e0465a', [-82 * E, -34 * E, 82 * E, -34 * E, 82 * E, -12 * E, -82 * E, -12 * E], 3 * E); kreis(x, '#e0465a', -54 * E, 13 * E, 15 * E, 3 * E); schrift(x, 'FEHLER', 20 * E, 13 * E, 26 * E, '#1b2440', '#f3f6fb', 0); x.restore(); }
    opfer(k, cx + s * (1 - t) * 26 * E, h * 0.88, 2.5 * E, s); held(k, 'kaan', cx - s * 350 * E, h * 0.9, 2.3 * E, pose(['sa', 'nl', 'ss'][n % 3], { af: 6, m: { vor: 3, da: 6, nach: 9 }, waffe: 2 }), s);
    for (let i = 0; i < 4; i++) { const u = t * 1.7 - i * 0.16; if (u < 0 || u > 1.05) continue; const [a, b] = z(u, i), [c, d] = z(u - 0.3, i); x.strokeStyle = i % 2 ? '#7fb8ffaa' : '#14e0c8aa'; x.lineWidth = 30 * E; x.beginPath(); x.moveTo(c, d); x.lineTo(a, b); x.stroke(); taste(x, a, b, 2.1 * E, zeit * 16 + i, n + i, 2.4); }
    if (t > 0.5) zacken(x, cx, k.F(60), (60 + (t - 0.5) * 220) * E, 10, n % 2 ? '#7fe8ff' : '#fff', 5 * E, n); if (n % 5 === 4) stoerung(k, 5); zaehler(k, `${Math.floor(q * q * 555)} FEHLER!`);
  }],
  [0.68, (k, q) => { // Sprung bis über die Wolken und ins All
    const { x, W, h, E, cx, cy, zeit } = k, u = raus(q * 1.2); flaeche(k, mix('#2f7fd6', '#04021a', klemm(u * 1.3)), mix('#a8e4ff', '#1a1050', u)); if (u > 0.35) { x.save(); x.globalAlpha = klemm(u * 2 - 0.7); sterne(k, 100, 14, 0, zeit * 300); x.restore(); } erde(k, cx, h + (300 - u * 80) * E + 260 * E * (1 - u), (430 - u * 140) * E); for (let i = 0; i < 10; i++) { const b = ((i * 0.31 + zeit * 2.3) % 1.4 - 0.2) * h; x.globalAlpha = 1 - klemm(u * 1.5 - 0.4); for (const [a, r] of [[-45, 34], [0, 48], [48, 30]]) kreis(x, '#fff', (i * 0.37 % 1) * W + a * E, b, r * E); } x.globalAlpha = 1; wackeln(k, 10);
    x.fillStyle = '#ffffff99'; for (let i = 0; i < 26; i++) x.fillRect(k.z() * W, k.z() * h, 3 * E, (60 + k.z() * 190) * E); vieleck(x, '#14e0c866', [cx - 70 * E, cy + 90 * E, cx + 70 * E, cy + 90 * E, cx + 150 * E, h + 60, cx - 150 * E, h + 60]); vieleck(x, '#ffffff88', [cx - 30 * E, cy + 90 * E, cx + 30 * E, cy + 90 * E, cx + 60 * E, h + 60, cx - 60 * E, h + 60]);
    for (let i = 0; i < 14; i++) { const w = i * 0.9 + zeit * 2.4, r = (150 + (i * 53) % 210) * E; taste(x, cx + C(w) * r, cy - 90 * E + S(w) * r * 0.55, (0.8 + i % 3 * 0.35) * E, w * 2, i, 3); } const g = 2.3 + q * 1.5, y = cy - (72 + g * 20) * E; glut(x, cx + 10 * E, y, (150 + q * 170) * E, '#14e0c8', 0.8); held(k, 'kaan', cx, cy + 195 * E, 2.05 * E, pose('ns', { glut: '#7fe8ff', wehenY: -10, boden: false, frei: 1 })); laptop(x, cx + 10 * E, y, g * E, S(zeit * 11) * 0.08, undefined, 2, 'laden', zeit); titel(k, q, '#7fe8ff', '#0f6f88');
  }],
  [0.84, (k, q) => { // Sturz mit brennendem Laptop auf die größte Eingabetaste der Welt
    const { x, h, E, cx, cy, zeit } = k, u = rein(q * 1.1), w = 1.05; flaeche(k, '#04021a', '#7a1a4a', '#ff8a2a'); sterne(k, 60, 4, 0, -zeit * 900); wackeln(k, 30); streifen(k, '#ffe56baa', w, 44, 10); riesentaste(k, cx + 200 * E, h * 0.81 + (1 - u) * 60 * E, 1.25); opfer(k, cx + 210 * E, h * 0.76 + (1 - u) * 60 * E, 1.6 * E, 1, 0.3); const a = cx - 230 * E + u * 380 * E, b = cy - 210 * E + u * 330 * E; glut(x, a, b, 380 * E, '#ff9a1f', 0.8); feuerlaptop(k, a + 20 * E, b, (3.2 + q * 1.4) * E, w, 'blau'); held(k, 'kaan', a - 125 * E, b - 10 * E, 2.7 * E, pose('sa', { glut: '#7fe8ff', wehenY: -12, boden: false, frei: 1 }), 1, 0.45); if (q > 0.5) schrift(x, 'EINGABE!', cx - 170 * E, h * 0.82, 84 * E, '#7fe8ff', '#0f6f88', -0.1, k.W * 0.5); weiss(k, (q - 0.82) * 6);
  }],
  [1, (k, q) => { // Aufprall: Laptop steckt in der Erde, Tasten fliegen, der Gegner wird nicht mehr gefunden
    const { x, W, h, E, cx, cy, zeit, G } = k, r = raus(q * 1.3); flaeche(k, '#04021a', '#12305a'); sterne(k); wackeln(k, 40 * (1 - q)); const b = h * 1.02; for (const s of [1, 0.65]) { x.strokeStyle = s === 1 ? G.glut : '#7fb8ff'; x.globalAlpha = 1 - r * 0.6; x.lineWidth = 26 * E * s; x.beginPath(); x.ellipse(cx, b - 250 * E, (160 + r * 700 * s) * E, (50 + r * 190 * s) * E, 0, 0, 7); x.stroke(); } x.globalAlpha = 1; erde(k, cx, b, 270 * E); risse(k, cx, b - 200 * E, 9, 0.8 + r * 0.5, '#04243a', 12); zacken(x, cx, b - 260 * E, (110 + r * 270) * E, 15, '#1668d8', 7 * E, zeit); zacken(x, cx, b - 260 * E, (70 + r * 170) * E, 12, '#7fe8ff', 0, -zeit); laptop(x, cx, k.F(60), (9 - r * 2.6) * E, 0.1 + S(zeit * 30) * 0.05 * (1 - q), undefined, 1.8, 'blau');
    for (let i = 0; i < 26; i++) { const w = i * 0.95 + 0.3, d = (60 + r * 560 * (0.45 + i % 5 * 0.14)) * E; taste(x, cx + C(w) * d, k.F(70) + S(w) * d * 0.72 + q * q * 90 * E, (1 + i % 3 * 0.5) * E, zeit * 8 + i, i, 2.6); } opfer(k, cx - (80 + r * 330) * E, cy - (r * 190 - 60) * E, (1.4 - r * 0.6) * E, 1, zeit * 10); if (q < 0.35 || Math.floor(q * 30) % 7 === 0) stoerung(k, 9); schrift(x, 'FEHLER 404: GEGNER NICHT GEFUNDEN', cx, h * 0.19, 50 * E, '#fff', '#1668d8', 0.02, W * 0.88); ko(k, q * 1.1, '#7fe8ff', '#0f5fa8'); weiss(k, 1 - q * 8);
  }]
];

const FOLGEN = Object.fromEntries(Object.entries({ dilek, emre, mira, leon, aylin, kaan }).map(([id, szenen]) => [id, [{ szenen }, ...(EINS[id] || ZWEI[id])]]));
/* Szenengrenzen aller Finisher je Figur, damit der Ton dazu passt (Anteile von 5,5 Sekunden) */
export const SCHNITTE = Object.fromEntries(Object.entries(FOLGEN).map(([id, l]) => [id, l.map(f => f.szenen.map(s => s[0]))]));
export function kinoBild(x, W, h, p, von, an, zeit, nr = 0, [vonKleid, anKleid] = []) {
  const { szenen, ...eigen } = FOLGEN[von][nr] || FOLGEN[von][0], E = Math.min(W, h * 1.5) / 900, cx = W / 2, cy = h / 2;
  const k = { x, W, h, E, cx, cy, X: u => cx + u * E, Y: v => cy + v * E, F: v => h * 0.9 + (v - 240) * E, z: zufall(1 + Math.floor(zeit * 24)), zeit, G: { ...GEIST[von], ...eigen }, von, an, vonKleid, anKleid }; let ab = 0;
  for (const [bis, mal] of szenen) { if (p < bis || bis === 1) { x.save(); x.lineJoin = x.lineCap = 'round'; mal(k, klemm((p - ab) / (bis - ab))); x.restore(); break; } ab = bis; }
  const o = Math.min(1, p * 14, (1 - p) * 20 + 0.001) * h * 0.1; x.fillStyle = '#000'; x.fillRect(0, 0, W, o); x.fillRect(0, h - o, W, o);
}
