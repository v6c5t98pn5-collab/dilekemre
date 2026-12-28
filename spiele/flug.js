/* Fliegen durch die Lücken; der Kopf der eigenen Figur sitzt auf dem Wellensittich */
import { kopfFrei, vogel } from '../figuren.js';
const B = 400, H = 640, AB = 210, LUECKE = 172;
const bild = s => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', '<svg width="192" height="168" ')); return i; };
function wuerfel(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export default function (feld, api) {
  feld.innerHTML = '<div class="flug"><canvas></canvas></div>';
  const box = feld.firstElementChild, cv = box.firstElementChild, x = cv.getContext('2d');
  const id = api.raum().plaetze[api.ich].fig, dilek = id === 'dilek';
  const kopf = new Image(); kopf.src = 'data:image/svg+xml,' + encodeURIComponent(kopfFrei(id));
  const voegel = ['gelb', 'weiss', 'hell'].map(a => bild(vogel(a)));
  let v = null, tore = [], rnd, y = 280, vy = 0, weg = 0, tor = 0, tot = false, start = 0, vor = 0, rf, schweif = [];
  const lochBei = k => { while (tore.length <= k) tore.push(120 + rnd() * (H - 240 - LUECKE) + LUECKE / 2); return tore[k]; };
  const hoch = e => { e?.preventDefault?.(); if (!v || tot || performance.now() < start) return; vy = -395; api.ton('flatter'); };
  const taste = e => { if (e.code === 'Space' && !e.repeat) hoch(e); };
  box.addEventListener('pointerdown', hoch); addEventListener('keydown', taste);
  function male(t) {
    rf = requestAnimationFrame(male);
    const dt = Math.min(0.033, (t - vor) / 1000 || 0); vor = t;
    const r = box.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const s = h / H, breit = w / s, px = Math.min(120, breit * 0.28);
    if (v && t > start && !tot) {
      const tempo = 150 + Math.min(70, tor * 2.5);
      vy += 1250 * dt; y += vy * dt; weg += tempo * dt;
      const k = Math.floor((weg + 30) / AB) - 1;
      let crash = y > H - 52 || y < -30;
      for (const q of [k, k + 1]) if (q >= 0) { const dx = (q + 1) * AB + 100 - weg - 100; if (Math.abs(dx) < 34 + 15 && Math.abs(y - lochBei(q)) > LUECKE / 2 - 17) crash = true; }
      const neu = Math.max(0, Math.floor((weg - 34) / AB));
      if (!crash && neu > tor) { tor = neu; api.ton('tor'); api.zug({ p: tor }); }
      if (crash) { tot = true; vy = -250; api.ton('schlag'); api.zug({ p: tor, aus: true }); }
    } else if (tot && y < H + 80) { vy += 1250 * dt; y += vy * dt; }
    else if (v && !tot) y = 280 + Math.sin(t / 260) * 9;
    x.setTransform(s, 0, 0, s, 0, 0);
    x.fillStyle = '#a7dcf7'; x.fillRect(0, 0, breit, H);
    x.fillStyle = '#d3eefb'; for (let i = 0; i < breit / 150 + 2; i++) { const X = i * 150 - (weg * 0.25) % 150, Y = 90 + ((i + Math.floor(weg * 0.25 / 150)) * 73) % 150; x.beginPath(); x.ellipse(X, Y, 42, 15, 0, 0, 7); x.ellipse(X + 18, Y - 12, 24, 16, 0, 0, 7); x.fill(); }
    x.fillStyle = '#7cc48a'; for (let i = 0; i < breit / 120 + 2; i++) { const X = i * 120 - (weg * 0.5) % 120; x.beginPath(); x.ellipse(X, H - 34, 90, 60, 0, 0, 7); x.fill(); }
    if (v) for (let k = Math.max(0, Math.floor((weg - 200) / AB) - 1); ; k++) {
      const X = (k + 1) * AB - weg + px; if (X > breit + 60) break;
      const L = lochBei(k), o = L - LUECKE / 2, u = L + LUECKE / 2;
      for (const [a, b] of [[-20, o + 20], [u, H - u]]) { x.fillStyle = '#2fa65a'; x.beginPath(); x.roundRect(X - 28, a, 56, b, 10); x.fill(); x.fillStyle = '#ffffff33'; x.fillRect(X - 20, a, 9, b); }
      x.fillStyle = '#23864a'; x.beginPath(); x.roundRect(X - 34, o - 20, 68, 20, 7); x.roundRect(X - 34, u, 68, 20, 7); x.fill();
    }
    x.fillStyle = '#4f9d58'; x.fillRect(0, H - 34, breit, 34); x.fillStyle = '#6cb974'; x.fillRect(0, H - 34, breit, 7);
    schweif.unshift(y); schweif.length = Math.min(schweif.length, 40);
    const vogelBei = (i, X, Y, g, w) => { if (!voegel[i].complete) return; x.save(); x.translate(X, Y); x.rotate(w); x.scale(1, 1 + Math.sin(t / 45 + i) * 0.06); x.drawImage(voegel[i], -g / 2, -g * 0.44, g, g * 0.875); x.restore(); };
    const w0 = Math.max(-0.4, Math.min(1, vy / 700));
    if (dilek) { vogelBei(1, px - 44, (schweif[12] ?? y) - 22, 34, w0 / 2); vogelBei(2, px - 52, (schweif[20] ?? y) + 16, 34, w0 / 2); }
    vogelBei(dilek ? 0 : { emre: 2, mira: 1, leon: 0, aylin: 1, kaan: 2 }[id], px, y + 8, 62, w0);
    if (kopf.complete) { x.save(); x.translate(px - 4, y + 6); x.rotate(w0); x.drawImage(kopf, -21, -45, 42, 42); x.restore(); }
    x.fillStyle = '#17324a'; x.textAlign = 'center';
    x.font = '700 54px Fredoka'; if (v) x.fillText(t < start ? Math.ceil((start - t) / 1000) : tor, breit / 2, 74);
    x.font = '600 21px Fredoka';
    if (t < start) x.fillText('Tippen zum Fliegen', breit / 2, 110);
    else if (tot && v.weg.includes(false)) x.fillText('Gelandet! Die anderen fliegen noch …', breit / 2, 110);
  }
  rf = requestAnimationFrame(male);
  return {
    neu(n) { if (!v) { rnd = wuerfel(n.seed); start = performance.now() + 3000; if (n.weg[api.ich]) tot = true; } v = n; },
    leiste: v => v.pkt.map((p, i) => ({ text: `${p} Tore${v.weg[i] ? ' · gelandet' : ''}`, an: !v.weg[i] })),
    weg() { cancelAnimationFrame(rf); removeEventListener('keydown', taste); }
  };
}
