/* Zeichenhilfen für die Finisher des Federkampfs */
import { GEIST, KONTUR, ball, ding, handschuh, kaempfer, kopf, loewe, mix, mond, rose, zigarette } from './brawlfigur.js';

export const S = Math.sin, C = Math.cos, PI = Math.PI;
export function zufall(a) { return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
export const verlauf = (x, y0, y1, ...f) => { const g = x.createLinearGradient(0, y0, 0, y1); f.forEach((c, i) => g.addColorStop(i / (f.length - 1), c)); return g; };
export const klemm = t => Math.max(0, Math.min(1, t)), raus = t => 1 - (1 - klemm(t)) ** 3, rein = t => klemm(t) ** 3;
export const vieleck = (x, f, p, k = 0) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); x.fillStyle = f; x.fill(); if (k) { x.strokeStyle = KONTUR; x.lineWidth = k; x.stroke(); } };
export const kreis = (x, f, a, b, r, k = 0) => { x.beginPath(); x.arc(a, b, Math.max(0, r), 0, 7); x.fillStyle = f; x.fill(); if (k) { x.strokeStyle = KONTUR; x.lineWidth = k; x.stroke(); } };

export function schrift(x, t, a, b, g, f, k = '#fff', dreh = -0.06, breite = 9999) {
  x.save(); x.translate(a, b); x.rotate(dreh); x.transform(1, 0, -0.18, 1, 0, 0); x.font = `700 ${g}px Fredoka, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const w = x.measureText(t).width; if (w > breite) x.scale(breite / w, breite / w);
  x.strokeStyle = KONTUR; x.lineWidth = g * 0.34; x.strokeText(t, g * 0.05, g * 0.07); x.strokeStyle = k; x.lineWidth = g * 0.16; x.strokeText(t, 0, 0); x.fillStyle = f; x.fillText(t, 0, 0); x.restore();
}
/* Alle Szenen bekommen k = { x, W, h, E (Maßstab), cx, cy, z (Zufall je Bild), zeit, G, von, an } */
export const flaeche = (k, ...f) => { k.x.fillStyle = f.length > 1 ? verlauf(k.x, 0, k.h, ...f) : f[0]; k.x.fillRect(-60, -60, k.W + 120, k.h + 120); };
export const wackeln = (k, n) => k.x.translate((k.z() - 0.5) * n * k.E, (k.z() - 0.5) * n * k.E);
export const weiss = (k, a, f = '255,255,255') => { if (a > 0.01) { k.x.fillStyle = `rgba(${f},${Math.min(1, a)})`; k.x.fillRect(-60, -60, k.W + 120, k.h + 120); } };
export function tempolinien({ x, W, h, z }, f, a, b, n = 60, innen = 0.35) { const r = Math.hypot(W, h); x.fillStyle = f; x.beginPath(); for (let i = 0; i < n; i++) { const w = z() * 6.283, d = 0.006 + z() * 0.022, k = r * (innen + z() * 0.25); x.moveTo(a + C(w) * k, b + S(w) * k); x.lineTo(a + C(w - d) * r, b + S(w - d) * r); x.lineTo(a + C(w + d) * r, b + S(w + d) * r); } x.fill(); }
export function strahlen({ x, W, h }, a, b, r, n, dreh, f) { if (r >= W) r = Math.max(r, Math.hypot(W, h)); x.fillStyle = f; x.beginPath(); for (let i = 0; i < n; i++) { const w = dreh + i / n * 6.283; x.moveTo(a, b); x.lineTo(a + C(w) * r, b + S(w) * r); x.lineTo(a + C(w + PI / n) * r, b + S(w + PI / n) * r); } x.fill(); }
export function streifen({ x, W, h, z, E }, f, w = 0, n = 40, dick = 9) { x.save(); x.translate(W / 2, h / 2); x.rotate(w); x.fillStyle = f; for (let i = 0; i < n; i++) x.fillRect((z() - 0.6) * W * 1.8, (z() - 0.5) * W * 1.4, W * (0.2 + z() * 0.6), (2 + z() * dick) * E); x.restore(); }
export function glut(x, a, b, r, f, st = 1) { const g = x.createRadialGradient(a, b, 0, a, b, Math.max(1, r)); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, f + 'dd'); g.addColorStop(1, f + '00'); x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = klemm(st); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); x.restore(); }
export function schein(x, a, b, r, f, st = 1) { const g = x.createRadialGradient(a, b, 0, a, b, Math.max(1, r)); g.addColorStop(0, f); g.addColorStop(1, f + '00'); x.save(); x.globalAlpha *= st; x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); x.restore(); }
export function zacken(x, a, b, r, n, f, k, dreh) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const w = dreh + i / n * PI, q = i % 2 ? r * 0.55 : r * (0.85 + 0.3 * Math.abs(S(i * 7.3))); x.lineTo(a + C(w) * q, b + S(w) * q); } x.closePath(); x.fillStyle = f; x.fill(); if (k) { x.strokeStyle = KONTUR; x.lineWidth = k; x.stroke(); } }
export const held = (k, id, a, b, s, q, r = 1, dreh = 0) => { const { x } = k; x.save(); x.translate(a, b); if (dreh) { x.translate(0, -52 * s); x.rotate(dreh); x.translate(0, 52 * s); } x.scale(s * r, s); kaempfer(x, id, { vx: 0, vy: 0, ...q }, k.zeit); x.restore(); };
export const M = { vor: 8, da: 30, nach: 9 }, pose = (a, mehr) => ({ a, af: 14, m: M, wut: 1, boden: true, ...mehr });
export const opfer = (k, a, b, s, r = 1, dreh = 0) => held(k, k.an, a, b, s, { stun: 1 }, r, dreh);
export function sterne({ x, W, h }, n = 110, saat = 8, dx = 0, dy = 0) { const st = zufall(saat); x.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const a = st() * W, b = st() * h; x.globalAlpha = 0.3 + st() * 0.7; x.fillRect((((a + dx) % W) + W) % W, (((b + dy) % h) + h) % h, 2.4, 2.4); } x.globalAlpha = 1; }
export function rauch({ x, zeit, E }, a, b, n, gr, f, hoch = 200, schraeg = 40) { x.fillStyle = f; for (let i = 0; i < n; i++) { const t = (zeit * 0.8 + i / n) % 1; x.globalAlpha = (1 - t) * 0.6; x.beginPath(); x.arc(a + S(i * 2.3 + t * 4) * 16 * E + t * schraeg * E, b - t * hoch * E, (gr * (0.4 + t)) * E, 0, 7); x.fill(); } x.globalAlpha = 1; }
export function erde({ x, E }, a, b, e, land = '#58b35a', meer = '#2f8bdb') {
  x.save(); x.beginPath(); x.arc(a, b, e, 0, 7); x.fillStyle = meer; x.fill(); x.clip(); x.fillStyle = land; const s = e / 210; for (const [u, v, r, t] of [[-90, -70, 80, 50], [40, -110, 70, 36], [90, 20, 60, 90], [-60, 80, 90, 44], [10, -10, 50, 30]]) { x.beginPath(); x.ellipse(a + u * s, b + v * s, r * s, t * s, u, 0, 7); x.fill(); }
  x.fillStyle = '#ffffffaa'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(a + S(i * 2.4) * 130 * s, b + C(i * 1.7) * 150 * s, 70 * s, 11 * s, 0.2, 0, 7); x.fill(); } x.fillStyle = '#04021a66'; x.beginPath(); x.arc(a + 60 * s, b + 50 * s, e * 1.15, 0, 7); x.arc(a - 50 * s, b - 50 * s, e * 1.1, 0, 7, true); x.fill('evenodd'); x.restore(); x.strokeStyle = KONTUR; x.lineWidth = 6 * E; x.beginPath(); x.arc(a, b, e, 0, 7); x.stroke();
}
export const ko = (k, q, f = '#ffe56b', r = '#ff3b30') => { if (q <= 0) return; const g = 1 + (1 - klemm(q * 5)) * 3; schrift(k.x, 'K.O.!', k.cx, k.cy + (k.G.koy ?? -10) * k.E, 190 * k.E * g, f, r, -0.09, k.W * 0.9 * g); };
export const titel = (k, q, f, r) => schrift(k.x, k.G.name.slice(0, Math.ceil(k.G.name.length * klemm(q * 1.7))), k.cx, k.h * 0.9 - 56 * k.E, 66 * k.E, f || k.G.glut2, r || k.G.glut, -0.05, k.W * 0.92);
export const zaehler = (k, t, dreh = -0.07) => schrift(k.x, t, k.cx, k.h * 0.9 - 60 * k.E, 74 * k.E, k.G.glut2, k.G.rand || '#fff', dreh + (k.z() - 0.5) * 0.03, k.W * 0.85);
export const treffer = (k, n = 4, weit = 260) => { for (let i = 0; i < n; i++) zacken(k.x, k.cx + (k.z() - 0.5) * weit * k.E, k.cy + (k.z() - 0.5) * weit * k.E, (40 + k.z() * 60) * k.E, 8, i % 2 ? k.G.glut2 : '#fff', 4 * k.E, k.z() * 6); };
export function funkeln({ x, E }, a, b, l, f) { if (l <= 0) return; glut(x, a, b, l * 0.55, f, 0.8); x.fillStyle = '#fff'; for (const [u, v] of [[l, 7 * E], [7 * E, l * 0.6]]) { x.beginPath(); x.moveTo(a - u, b); x.lineTo(a, b - v); x.lineTo(a + u, b); x.lineTo(a, b + v); x.fill(); } }
/* Gesicht im schrägen Streifen, dahinter das Zeichen der Figur */
export function blick(k, q, mehr) {
  const { x, W, h, E, cx, cy, G, von, zeit } = k, r = raus(q * 2.4); flaeche(k, KONTUR); if (q > 0.5) wackeln(k, 9);
  x.save(); x.beginPath(); x.moveTo(-20, h * (0.5 - 0.42 * r)); x.lineTo(W + 20, h * (0.5 - 0.52 * r)); x.lineTo(W + 20, h * (0.5 + 0.42 * r)); x.lineTo(-20, h * (0.5 + 0.52 * r)); x.clip();
  flaeche(k, G.glut, mix(G.glut, '#1a1040', 0.6)); streifen(k, '#ffffff55', 0, 34, 7); mehr?.(r);
  x.translate(cx + (1 - r) * W * 0.8 - q * 22 * E, cy + 6 * E); const s = 8.6 * E * (1 + q * 0.12); x.scale(s, s); kopf(x, von, { wut: 1, glut: q > 0.5 ? G.glut + 'cc' : null, wehen: 7 + S(zeit * 20) * 3 }); x.restore();
  if (q > 0.5) funkeln(k, cx + 78 * E, cy - 24 * E, (1 - Math.abs(q - 0.65) * 3) * 430 * E, G.glut2);
}
/* Angreifer blitzt um das Opfer herum auf und schlägt zu */
export function hiebe(k, q, posen = ['nl', 'sl', 'sa', 'na'], tempo = 18) { const n = Math.floor(q * tempo), s = n % 2 ? 1 : -1, t = q * tempo % 1; held(k, k.von, k.cx - s * (170 - t * 60) * k.E, k.cy + (125 + S(n * 3) * 45) * k.E, 2.5 * k.E, pose(posen[n % posen.length], { af: 6, m: { vor: 3, da: 6, nach: 9 }, wehen: 9, waffe: 1, boden: false }), s); }

/* Riesiger Einschlag auf der Erde, vom Weltall aus gesehen */
export function einschlag(k, q, mehr, land, meer) {
  const { x, h, E, cx, cy, G, zeit } = k, r = raus(q), e = 210 * E, a = cx, b = cy + 60 * E; flaeche(k, '#04021a'); sterne(k); wackeln(k, 22 * (1 - q)); x.strokeStyle = G.glut2;
  const ringe = (u, v) => { for (const [s, d] of [[1, 26], [0.72, 12]]) { x.globalAlpha = 1 - q * 0.8; x.strokeStyle = G.glut2; x.lineWidth = d * E; x.beginPath(); x.ellipse(a, b, e * (0.9 + r * 2.4 * s), e * (0.3 + r * 0.8 * s), -0.2, u, v); x.stroke(); } x.globalAlpha = 1; };
  ringe(PI, 6.283); erde(k, a, b, e, land, meer); ringe(0, PI);
  x.save(); x.translate(a - 40 * E, b - 90 * E); x.rotate(-0.25); x.globalCompositeOperation = 'lighter'; const s = 60 * E * (1.2 - q); x.fillStyle = G.glut; x.fillRect(-s, -h, s * 2, h); x.fillStyle = '#fff'; x.fillRect(-s / 2, -h, s, h); x.restore();
  const u = a - 40 * E, v = b - 90 * E; zacken(x, u, v, (60 + r * 200) * E, 14, G.glut, 7 * E, zeit); zacken(x, u, v, (40 + r * 130) * E, 12, G.glut2, 0, -zeit); zacken(x, u, v, (20 + r * 70) * E, 10, '#fff', 0, zeit * 2); mehr?.(u, v, r);
  opfer(k, a + (60 + r * 330) * E, b - (120 + r * 190) * E, (1.2 - r * 0.7) * E); ko(k, q); weiss(k, 1 - q * 8);
}

export function ring(k, licht) { // Boxring mit Publikum
  const { x, W, h, E, z, zeit } = k, st = zufall(4); flaeche(k, '#0d0820', '#3a1030', '#6a1a2a');
  for (const [a, w] of [[-0.25, 0.32], [0.25, -0.32], [0, 0]]) { x.save(); x.translate(W * (0.5 + a * 1.4), -20); x.rotate(w + S(zeit * 2 + a * 9) * 0.05); vieleck(x, licht, [-14 * E, 0, 14 * E, 0, 210 * E, h * 1.2, -210 * E, h * 1.2]); x.restore(); }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) { const a = (i + (r % 2) / 2) / 25 * W, b = h * (0.46 + r * 0.055) + S(zeit * 14 + i * 2 + r) * 6 * E; kreis(x, ['#1c1130', '#261538', '#311a42'][r], a, b, (15 + st() * 5) * E); x.fillRect(a - 17 * E, b + 9 * E, 34 * E, 50 * E); }
  for (let i = 0; i < 5; i++) if (z() < 0.4) funkeln(k, z() * W, h * (0.42 + z() * 0.16), 50 * E, '#ffffff');
  vieleck(x, '#e8edf5', [W * 0.12, h * 0.68, W * 0.88, h * 0.68, W * 1.1, h + 40, -W * 0.1, h + 40], 5 * E); vieleck(x, '#c9d3e4', [W * 0.3, h * 0.76, W * 0.7, h * 0.76, W * 0.78, h * 0.95, W * 0.22, h * 0.95]);
  for (const [i, f] of [[0, '#ff3b45'], [1, '#ffffff'], [2, '#3d7bff']]) { const b = h * (0.52 + i * 0.05); for (const [d, c] of [[13, KONTUR], [7, f]]) { x.strokeStyle = c; x.lineWidth = d * E; x.beginPath(); x.moveTo(-20, b + 60 * E); x.lineTo(W * 0.12, b); x.lineTo(W * 0.88, b); x.lineTo(W + 20, b + 60 * E); x.stroke(); } }
  for (const [a, f] of [[0.12, '#ff3b45'], [0.88, '#3d7bff']]) vieleck(x, f, [W * a - 15 * E, h * 0.48, W * a + 15 * E, h * 0.48, W * a + 15 * E, h * 0.7, W * a - 15 * E, h * 0.7], 5 * E);
}
/* Handschuh in Flammen */
export function feuerfaust(k, a, b, s, w, st = 1) { const { x, zeit } = k; x.save(); x.translate(a, b); x.rotate(w); for (const [f, g] of [['#ff4a1e', 1], ['#ff9a1f', 0.76], ['#ffe56b', 0.5]]) { x.beginPath(); x.moveTo(34 * s, 0); for (let i = 0; i <= 8; i++) { const o = i / 8 * PI - PI / 2, r = (i % 2 ? 26 : 40 + S(zeit * 30 + i * 3) * 8) * g; x.lineTo((-C(o) * r * 2.1 * st - 8) * s, S(o) * r * s); } x.closePath(); x.fillStyle = f; x.fill(); } x.restore(); handschuh(x, a, b, s, w, undefined, 2); }

export function blutmond({ x, G }, a, b, r, rot, finster = 0) { const f = mix('#fff0c0', '#d3122e', rot); schein(x, a, b, r * 2.1, rot > 0.5 ? '#ff2a3a' : G.glut, 0.7); kreis(x, f, a, b, r); x.save(); x.beginPath(); x.arc(a, b, r, 0, 7); x.clip(); for (const [u, v, s] of [[-0.36, -0.3, 0.14], [0.3, 0.25, 0.2], [0.18, -0.45, 0.1], [-0.25, 0.4, 0.12], [0.55, -0.15, 0.08]]) kreis(x, mix(f, '#4a0820', 0.3), a + u * r, b + v * r, s * r); if (finster) kreis(x, '#12040f', a + (1 - finster) * r * 2.1, b - (1 - finster) * r * 0.5, r * 0.97); x.restore(); }

export function savanne(k, sonne = 1) { const { x, W, h, E, cx } = k; flaeche(k, '#5a1a3a', '#ff6a2a', '#ffd35a'); schein(x, cx, h * 0.62, 480 * E, '#fff0a0', 0.8); kreis(x, '#fff3b0', cx, h * 0.62, 180 * E * sonne); vieleck(x, '#7a2a1a', [-60, h * 0.76, W * 0.3, h * 0.72, W * 0.7, h * 0.77, W + 60, h * 0.73, W + 60, h + 60, -60, h + 60]); for (const [a, s] of [[0.13, 1], [0.86, 1.3]]) { x.strokeStyle = '#3a100f'; x.lineWidth = 13 * E * s; x.beginPath(); x.moveTo(W * a, h * 0.78); x.lineTo(W * a + 12 * E, h * 0.78 - 120 * E * s); x.stroke(); x.fillStyle = '#3a100f'; for (const [u, v, r] of [[0, -130, 100], [50, -160, 70], [-50, -152, 60]]) { x.beginPath(); x.ellipse(W * a + u * E * s, h * 0.78 + v * E * s, r * E * s, 19 * E * s, 0, 0, 7); x.fill(); } } }
export function pranke(x, a, b, s, w = 0, f = '#ffb83d') { x.save(); x.translate(a, b); x.rotate(w); x.scale(s, s); x.lineJoin = 'round'; for (let i = 0; i < 4; i++) { const u = -45 + i * 30, v = 58 - Math.abs(i - 1.5) * 9; vieleck(x, '#fff', [u - 7, v + 14, u + 7, v + 14, u, v + 42], 4); } vieleck(x, f, [-46, -260, 46, -260, 58, -30, 66, 30, -66, 30, -58, -30], 5); x.beginPath(); for (let i = 0; i < 4; i++) { const u = -45 + i * 30, v = 50 - Math.abs(i - 1.5) * 9; x.moveTo(u + 20, v); x.ellipse(u, v, 20, 25, 0, 0, 7); } x.strokeStyle = KONTUR; x.lineWidth = 9; x.stroke(); x.fillStyle = f; x.fill(); x.beginPath(); x.ellipse(0, 14, 60, 32, 0, 0, 7); x.fill(); x.fillStyle = '#ffe6a0'; x.fillRect(-30, -250, 12, 190); x.restore(); }
export function risse({ x, E, W }, a, b, n, r, f, saat = 5) { const st = zufall(saat); x.strokeStyle = f; for (let i = 0; i < n; i++) { let w = i / n * 6.283 + st() * 0.3, u = a, v = b; for (let j = 0; j < 5; j++) { x.lineWidth = Math.max(1, (15 - j * 3) * E); x.beginPath(); x.moveTo(u, v); w += (st() - 0.5) * 0.9; u += C(w) * r * W * 0.13; v += S(w) * r * W * 0.08; x.lineTo(u, v); x.stroke(); } } }

export function ranke({ x, E }, p, l, d) { // p = Funktion t -> [x, y]
  const n = Math.max(2, Math.ceil(30 * l)); for (const [f, b] of [[KONTUR, d + 9], ['#2f7d36', d], ['#7fcf58', d * 0.3]]) { x.strokeStyle = f; x.lineWidth = b * E; x.beginPath(); for (let i = 0; i <= n; i++) { const [a, c] = p(i / 30); x.lineTo(a, c); } x.stroke(); }
  for (let i = 2; i < n; i += 2) { const [a, b] = p(i / 30), [c, e] = p((i + 1) / 30), w = Math.atan2(e - b, c - a) + (i % 4 ? 1.3 : -1.3), r = (d * 0.5 + 24) * E; vieleck(x, '#c8f29a', [a + C(w - 0.5) * d * 0.45 * E, b + S(w - 0.5) * d * 0.45 * E, a + C(w) * r, b + S(w) * r, a + C(w + 0.5) * d * 0.45 * E, b + S(w + 0.5) * d * 0.45 * E], 3 * E); }
}
export function blaetter({ x, W, h, E, zeit }, n, f = ['#ff5f95', '#e8265e', '#ffb0c8'], tempo = 1) { for (let i = 0; i < n; i++) { const a = ((i * 0.6180 + zeit * 0.22 * tempo * (1 + i % 3 * 0.4)) % 1.1) * W, b = ((i * 0.3819 + zeit * 0.13 * tempo * (1 + i % 4 * 0.3)) % 1.1) * h; x.save(); x.translate(a, b); x.rotate(zeit * 4 + i); x.scale(1, 0.55 + S(zeit * 6 + i) * 0.35); x.fillStyle = f[i % f.length]; x.beginPath(); x.ellipse(0, 0, (11 + i % 4 * 5) * E, (8 + i % 4 * 3) * E, 0, 0, 7); x.fill(); x.restore(); } }
/* Aufblühende Riesenrose von vorn, o = Öffnung 0…1 */
export function bluete({ x, E, zeit }, a, b, r, o) { for (let s = 4; s >= 0; s--) { const n = 5 + s, R = r * (0.16 + s * 0.17) * (0.35 + o * 0.65); for (let i = 0; i < n; i++) { const w = i / n * 6.283 + s * 0.7 + zeit * 0.1; x.save(); x.translate(a + C(w) * R * 0.72, b + S(w) * R * 0.72); x.rotate(w); x.beginPath(); x.ellipse(0, 0, R * 0.6 + r * 0.05, R * 0.62 + r * 0.07, 0, 0, 7); x.fillStyle = mix('#ff6f9f', '#8f0f3a', s % 2 ? 0.25 + s * 0.1 : s * 0.13); x.fill(); x.strokeStyle = KONTUR; x.lineWidth = Math.min(5 * E, r * 0.04); x.stroke(); x.restore(); } } kreis(x, '#ffd0de', a, b, r * 0.09, 4 * E); }

export function korb({ x, E }, a, b, s, kaputt = 0) { // Brett und Ring; Netz hängt unter (a, b)
  x.save(); x.translate(a, b); x.scale(s * E, s * E); x.lineJoin = 'round'; if (kaputt) { for (let i = 0; i < 16; i++) { const w = i * 0.8, d = kaputt * (60 + i * 13); x.save(); x.translate(30 + C(w) * d, -70 + S(w) * d + kaputt * kaputt * 60); x.rotate(i + kaputt * 5); vieleck(x, i % 3 ? '#e8f4ffdd' : '#ff6a3a', [-16, -10, 14, -13, 5, 15], 3); x.restore(); } } else { vieleck(x, '#f2f8ff', [-95, -150, 95, -150, 95, -20, -95, -20], 6); x.strokeStyle = '#ff5a2a'; x.lineWidth = 7; x.strokeRect(-34, -88, 68, 52); }
  x.strokeStyle = '#ffffffdd'; x.lineWidth = 3; for (let i = 0; i < 7; i++) { const u = -52 + i * 17.4; x.beginPath(); x.moveTo(u, 0); x.lineTo(u * 0.55 + 6, 44); x.lineTo(u * 0.5, 78); x.moveTo(u, 0); x.lineTo(u * 0.55 - 6, 44); x.stroke(); } for (const [f, d] of [[KONTUR, 17], ['#ff5a2a', 10]]) { x.strokeStyle = f; x.lineWidth = d; x.beginPath(); x.ellipse(0, 0, 56, 13, 0, 0, 7); x.stroke(); } x.restore();
}
export function feuerball(k, a, b, s, w) { const { x, zeit } = k; for (const [f, g] of [['#ff4a1e', 1], ['#ff9a1f', 0.8], ['#ffe56b', 0.6]]) { x.save(); x.translate(a, b); x.rotate(w); x.beginPath(); x.moveTo(27 * s, 0); for (let i = 0; i <= 8; i++) { const o = i / 8 * PI - PI / 2, r = (i % 2 ? 24 : 38 + S(zeit * 30 + i * 3) * 7) * g; x.lineTo(-C(o) * r * 2.4 * s, S(o) * r * s); } x.closePath(); x.fillStyle = f; x.fill(); x.restore(); } ball(x, a, b, s, zeit * 14, undefined, 2); }
export function platz(k) { const { x, W, h, E } = k, st = zufall(6); flaeche(k, '#0a1238', '#1d4a7a', '#14a8a0'); for (let i = 0; i < 15; i++) { const a = i / 14 * W, H = (90 + st() * 170) * E; x.fillStyle = '#0d1b3e'; x.fillRect(a - 40 * E, h * 0.72 - H, 78 * E, H); for (let j = 0; j < 7; j++) { x.fillStyle = st() < 0.6 ? '#ffd98a' : '#14e0c8'; x.fillRect(a - 30 * E + st() * 54 * E, h * 0.72 - H + st() * H * 0.9, 8 * E, 10 * E); } } for (const a of [0.08, 0.92]) { x.strokeStyle = '#26335c'; x.lineWidth = 10 * E; x.beginPath(); x.moveTo(W * a, h * 0.75); x.lineTo(W * a, h * 0.2); x.stroke(); glut(x, W * a, h * 0.2, 170 * E, '#bff8ff', 0.8); } vieleck(x, '#d9763a', [-60, h * 0.72, W + 60, h * 0.72, W + 60, h + 60, -60, h + 60]); x.strokeStyle = '#ffe9c8'; x.lineWidth = 6 * E; x.beginPath(); x.moveTo(0, h * 0.745); x.lineTo(W, h * 0.745); x.stroke(); x.beginPath(); x.ellipse(W / 2, h * 0.9, 210 * E, 46 * E, 0, 0, 7); x.stroke(); }

// ---- Bausteine für die Finisher 1 und 2 ----
export const zug = (x, f, b, ...p) => { x.strokeStyle = f; x.lineWidth = b; x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
export const doppel = (x, f, b, rand, ...p) => { zug(x, KONTUR, b + rand, ...p); zug(x, f, b, ...p); };
export const kasten = (x, f, a, b, w, h, k = 0, r = 0) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = f; x.fill(); if (k) { x.strokeStyle = KONTUR; x.lineWidth = k; x.stroke(); } };
export const wolke = (x, a, b, s, f = '#ffffff') => { for (const [u, v, r] of [[-62, 6, 34], [-20, -14, 48], [30, -8, 42], [66, 10, 28]]) kreis(x, f, a + u * s, b + v * s, r * s); };
export function herz(x, a, b, s, f, k = 0) { x.beginPath(); x.moveTo(a, b + 14 * s); x.bezierCurveTo(a - 28 * s, b - 6 * s, a - 13 * s, b - 28 * s, a, b - 14 * s); x.bezierCurveTo(a + 13 * s, b - 28 * s, a + 28 * s, b - 6 * s, a, b + 14 * s); x.fillStyle = f; x.fill(); if (k) { x.strokeStyle = KONTUR; x.lineWidth = k; x.stroke(); } }
let guss;
/* Figur in einer einzigen Farbe, z. B. als Goldstatue; hinten liegt die getönte Zeichnung */
export function statue(k, a, b, s, f, st = 0.8, r = 1) {
  guss ||= document.createElement('canvas'); const g = Math.ceil(260 * s); if (guss.width !== g) guss.width = guss.height = g; const y = guss.getContext('2d'); y.globalCompositeOperation = 'source-over'; y.globalAlpha = 1; y.clearRect(0, 0, g, g); y.lineJoin = y.lineCap = 'round';
  held({ ...k, x: y, zeit: 1 }, k.an, g / 2, g * 0.72, s, { stun: 1 }, r); y.globalCompositeOperation = 'source-atop'; y.globalAlpha = st; const v = y.createLinearGradient(0, 0, g, g); v.addColorStop(0, '#ffffff'); v.addColorStop(0.4, f); v.addColorStop(1, mix(f, '#000000', 0.45)); y.fillStyle = v; y.fillRect(0, 0, g, g); k.x.drawImage(guss, a - g / 2, b - g * 0.72);
}
