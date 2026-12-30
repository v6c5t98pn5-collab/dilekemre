/* Fliegen durch die Lücken; der Kopf der eigenen Figur sitzt auf dem Wellensittich */
import { vogelBild } from '../figuren.js';
import { bildnisDann } from './bildnis.js';
import { muenzeBei } from '../regeln/flug.js';
const B = 400, H = 640, AB = 210, LUECKE = 172;
const bild = q => { const i = new Image(); i.src = q; return i; };
function wuerfel(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export default function (feld, api) {
  feld.innerHTML = '<div class="flug"><canvas></canvas></div>';
  const box = feld.firstElementChild, cv = box.firstElementChild, x = cv.getContext('2d');
  const { fig: id, aus } = api.raum().plaetze[api.ich], dilek = id === 'dilek';
  const kopf = new Image(); bildnisDann('frei', id, aus || '', u => { kopf.src = u; });
  const voegel = ['gelb', 'weiss', 'hell'].map(a => [0, 1].map(n => bild(vogelBild(a, n))));
  let v = null, tore = [], rnd, y = 280, vy = 0, weg = 0, tor = 0, tot = false, start = 0, vor = 0, rf, schweif = [], muenzen = 0, geholt = new Set(), funkeln = [];
  const lochBei = k => { while (tore.length <= k) tore.push(120 + rnd() * (H - 240 - LUECKE) + LUECKE / 2); return tore[k]; };
  const hoch = e => { e?.preventDefault?.(); if (!v || tot || performance.now() < start) return; vy = -395; api.ton('flatter'); };
  const taste = e => { if (e.code === 'Space' && !e.repeat) hoch(e); };
  box.addEventListener('pointerdown', hoch); addEventListener('keydown', taste);
  function male(t) {
    rf = requestAnimationFrame(male);
    const dt = Math.min(globalThis.FERN ? 0.07 : 0.033, (t - vor) / 1000 || 0); vor = t;
    const r = box.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const s = h / H, breit = w / s, px = Math.min(120, breit * 0.28);
    if (v && t > start && !tot) {
      const tempo = 150 + Math.min(70, tor * 2.5);
      vy += 1250 * dt; y += vy * dt; weg += tempo * dt;
      const k = Math.floor((weg + 30) / AB) - 1;
      let crash = y > H - 52 || y < -30;
      for (const q of [k, k + 1]) if (q >= 0) { const dx = (q + 1) * AB + 100 - weg - 100; if (Math.abs(dx) < 34 + 15 && Math.abs(y - lochBei(q)) > LUECKE / 2 - 17) crash = true; }
      for (const q of [k, k + 1]) { const m = q >= 0 && !geholt.has(q) ? muenzeBei(v.seed, q) : null; if (m !== null && !crash && Math.hypot((q + 1) * AB - weg, y - lochBei(q) - m) < 36) { geholt.add(q); muenzen++; api.ton('muenze'); funkeln.push([(q + 1) * AB, lochBei(q) + m, t]); } }
      const neu = Math.max(0, Math.floor((weg - 34) / AB));
      if (!crash && neu > tor) { tor = neu; api.ton('tor'); api.zug({ p: tor, m: muenzen }); }
      if (crash) { tot = true; vy = -250; api.ton('schlag'); api.zug({ p: tor, m: muenzen, aus: true }); }
    } else if (tot && y < H + 80) { vy += 1250 * dt; y += vy * dt; }
    else if (v && !tot) y = 280 + Math.sin(t / 260) * 9;
    x.setTransform(s, 0, 0, s, 0, 0);
    // Abendhimmel über Berlin, drei Ebenen in verschiedenem Tempo
    const lauf = (tempo, abst, fn) => { const w = weg * tempo, n = Math.floor(w / abst); for (let i = -1; i < breit / abst + 2; i++) fn(i * abst - w % abst, i + n); };
    const g = (y0, y1, ...f) => { const v = x.createLinearGradient(0, y0, 0, y1); f.forEach((c, i) => v.addColorStop(i / (f.length - 1), c)); return v; };
    x.fillStyle = g(0, H, '#2b1a63', '#8a2f8f', '#ff6f7d', '#ffc27a'); x.fillRect(0, 0, breit, H);
    x.fillStyle = '#ffe9b0'; x.beginPath(); x.arc(breit * 0.72, 400, 62, 0, 7); x.fill(); x.fillStyle = '#fff3cf40'; x.beginPath(); x.arc(breit * 0.72, 400, 92, 0, 7); x.fill();
    x.fillStyle = '#ffffffb0'; lauf(0.05, 47, (X, n) => { const r = (n * 7919 % 97 + 97) % 97; x.fillRect(X, 14 + r * 2.200, 2 + r % 2, 2 + r % 2); });
    lauf(0.12, 190, (X, n) => { const Y = 110 + ((n * 73 % 150) + 150) % 150; x.fillStyle = '#ffb3c94d'; x.beginPath(); for (const [a, b, r] of [[0, 0, 24], [28, -12, 30], [60, 0, 24], [30, 6, 28]]) { x.moveTo(X + a + r, Y + b); x.arc(X + a, Y + b, r, 0, 7); } x.fill(); });
    lauf(0.25, 92, (X, n) => { const r = ((n * 53 % 100) + 100) % 100, h = 90 + r * 1.300; x.fillStyle = '#7a2a78'; x.fillRect(X, H - 34 - h, 74, h); if (r > 62) { x.fillRect(X + 34, H - 34 - h - 70, 5, 70); x.beginPath(); x.arc(X + 36.5, H - 34 - h - 34, 12, 0, 7); x.fill(); } x.fillStyle = '#ffcf7a80'; for (let a = 0; a < 3; a++) for (let b = 0; b < h / 26 - 1; b++) if ((n + a * 3 + b * 5) % 4) x.fillRect(X + 11 + a * 20, H - 34 - h + 14 + b * 26, 10, 12); });
    lauf(0.5, 78, (X, n) => { x.fillStyle = '#451a5c'; x.beginPath(); for (const [a, b, r] of [[0, 0, 34], [30, -16 - ((n * 31 % 14) + 14) % 14, 32], [58, 0, 34]]) { x.moveTo(X + a + r, H - 38 + b); x.arc(X + a, H - 38 + b, r, 0, 7); } x.fill(); });
    if (v) for (let k = Math.max(0, Math.floor((weg - 200) / AB) - 1); ; k++) {
      const X = (k + 1) * AB - weg + px; if (X > breit + 60) break;
      const L = lochBei(k), o = L - LUECKE / 2, u = L + LUECKE / 2, fs = x.createLinearGradient(X - 28, 0, X + 28, 0); fs.addColorStop(0, '#1a7f6c'); fs.addColorStop(0.3, '#5fe0bd'); fs.addColorStop(1, '#0f5a55');
      x.strokeStyle = '#1a1033'; x.lineWidth = 4;
      for (const [a, b] of [[-20, o + 20], [u, H - u]]) { x.fillStyle = fs; x.beginPath(); x.rect(X - 28, a, 56, b); x.fill(); x.stroke(); }
      x.fillStyle = fs; for (const y0 of [o - 24, u]) { x.beginPath(); x.roundRect(X - 35, y0, 70, 24, 8); x.fill(); x.stroke(); }
      x.fillStyle = k < tor ? '#ffffff' : '#ffffff70'; x.beginPath(); x.moveTo(X, u + 19); x.bezierCurveTo(X - 14, u + 8, X - 6, u, X, u + 7); x.bezierCurveTo(X + 6, u, X + 14, u + 8, X, u + 19); x.fill();
      const m = geholt.has(k) ? null : muenzeBei(v.seed, k); if (m !== null) muenzeMalen(X, L + m, 13, t / 260 + k);
    }
    funkeln = funkeln.filter(([, , a]) => t - a < 420); for (const [a, b, c] of funkeln) { const q = (t - c) / 420; x.fillStyle = `rgba(255,232,120,${1 - q})`; for (let i = 0; i < 6; i++) x.fillRect(a - weg + px + Math.cos(i * 1.05) * q * 34 - 3, b + Math.sin(i * 1.05) * q * 34 - 3, 6, 6); }
    x.fillStyle = '#2a1145'; x.fillRect(0, H - 34, breit, 34); x.fillStyle = '#ff7fae'; x.fillRect(0, H - 34, breit, 5);
    schweif.unshift(y); schweif.length = Math.min(schweif.length, 40);
    const vogelBei = (i, X, Y, g, w) => { const b = voegel[i][Math.floor(t / 90 + i) % 2]; if (!b.complete || !b.width) return; x.save(); x.translate(X, Y); x.rotate(w); x.drawImage(b, -g / 2, -g * 0.44, g, g * 0.875); x.restore(); };
    const w0 = Math.max(-0.4, Math.min(1, vy / 700));
    if (dilek) { vogelBei(1, px - 44, (schweif[12] ?? y) - 22, 34, w0 / 2); vogelBei(2, px - 52, (schweif[20] ?? y) + 16, 34, w0 / 2); }
    vogelBei(dilek ? 0 : { emre: 2, mira: 1, leon: 0, aylin: 1, kaan: 2 }[id], px, y + 8, 72, w0);
    if (kopf.complete && kopf.width) { x.save(); x.translate(px - 4, y + 6); x.rotate(w0); x.drawImage(kopf, -27, -56, 52, 52); x.restore(); }
    x.fillStyle = '#fff'; x.strokeStyle = '#1a1033'; x.lineWidth = 9; x.lineJoin = 'round'; x.textAlign = 'center'; const text = (s, X, Y) => { x.strokeText(s, X, Y); x.fillText(s, X, Y); };
    x.font = '700 54px Fredoka'; if (v) text(t < start ? Math.ceil((start - t) / 1000) : tor, breit / 2, 74);
    x.font = '600 21px Fredoka';
    if (v && t > start && !tot) { muenzeMalen(breit / 2 - 16, 98, 9, 0); x.textAlign = 'left'; text(muenzen, breit / 2 - 1, 105); x.textAlign = 'center'; }
    if (t < start) text('Tippen zum Fliegen', breit / 2, 110);
    else if (tot && v.weg.includes(false)) text('Gelandet! Die anderen fliegen noch …', breit / 2, 110);
  }
  function muenzeMalen(X, Y, r, w) { const b = Math.max(0.18, Math.abs(Math.cos(w))) * r; x.save(); x.lineWidth = 3; x.strokeStyle = '#7a4a00'; x.fillStyle = '#ffcf2e'; x.beginPath(); x.ellipse(X, Y, b, r, 0, 0, 7); x.fill(); x.stroke(); if (b > r * 0.5) { x.fillStyle = '#fff3a8'; x.fillRect(X - b * 0.3, Y - r * 0.5, b * 0.6, r); } x.restore(); }
  rf = requestAnimationFrame(male);
  return {
    neu(n) { if (!v) { rnd = wuerfel(n.seed); start = performance.now() + 3000; muenzen = n.mu?.[api.ich] || 0; if (n.weg[api.ich]) tot = true; } v = n; },
    leiste: v => v.pkt.map((p, i) => ({ text: `${p} ${p === 1 ? 'Tor' : 'Tore'}${v.weg[i] ? ' · gelandet' : ''}`, an: !v.weg[i] })),
    weg() { cancelAnimationFrame(rf); removeEventListener('keydown', taste); }
  };
}
