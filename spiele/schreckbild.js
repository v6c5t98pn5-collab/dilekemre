/* Was beide Horrorspiele für ihre Schreckbilder brauchen: blutige Gesichter, der Weg des Gesichts in die Kamera, Blut auf dem Glas und der Ruck durchs ganze Bild */
import * as T from '../vendor/three.js';
const PI = Math.PI, zf = (a, b) => a + Math.random() * (b - a), klemm = (a, b, x) => Math.max(a, Math.min(b, x)), weich = k => k * k * (3 - 2 * k);

/* Haut bemalen: Kopie des Bildes, gemalt wird an Stellen des Kopfes [x, y, z] in Metern. fig = Figuren, die die neue Haut bekommen */
export function blutig(fig, teil, male) {
  const bild = teil.mat.map?.image; if (!bild?.width) return; const c = document.createElement('canvas'), B = c.width = bild.width, H = c.height = bild.height, x = c.getContext('2d'), P = teil.geo.attributes.position, N = teil.geo.attributes.normal, U = teil.geo.attributes.uv; x.drawImage(bild, 0, 0); x.lineCap = 'round';
  const vorn = []; for (let i = 0; i < P.count; i++) if (P.getY(i) > 1.6 && N.getZ(i) < 0.35) vorn.push(i); const uv = i => [((U.getX(i) % 1 + 1) % 1) * B, (1 - (U.getY(i) % 1 + 1) % 1) * H];
  const nah = ([a, b, d]) => { let n = -1, w = 1e9; for (const i of vorn) { const q = (P.getX(i) - a) ** 2 + (P.getY(i) - b) ** 2 + (P.getZ(i) - d) ** 2; if (q < w) { w = q; n = i; } } return n; };
  /* Weicher Fleck: jeder Hautpunkt im Umkreis r bekommt Farbe */
  const tupfe = ([a, b, d], r, farbe, st = 0.5, gr = 0.012) => { x.fillStyle = farbe; for (const i of vorn) { const q = Math.hypot(P.getX(i) - a, P.getY(i) - b, (P.getZ(i) - d) * 0.6) / r; if (q > 1) continue; const [u, v] = uv(i); x.globalAlpha = st * (1 - q) ** 0.7 * zf(0.6, 1); x.beginPath(); x.arc(u, v, B * gr * zf(0.6, 1.3), 0, 7); x.fill(); } x.globalAlpha = 1; };
  /* Linie über die Haut, Punkt für Punkt gesucht, damit sie dem Gesicht folgt */
  const linie = (punkte, br, farbe, st = 0.9, zitter = 0.0016) => { x.strokeStyle = farbe; x.globalAlpha = st; let vor = null; const n = 46; for (let k = 0; k <= n; k++) { const f = k / n * (punkte.length - 1), i = Math.min(punkte.length - 2, Math.floor(f)), g = f - i, p = punkte[i].map((w, j) => w + (punkte[i + 1][j] - w) * g + (j < 2 ? zf(-zitter, zitter) : 0)), q = uv(nah(p)); if (vor && Math.hypot(q[0] - vor[0], q[1] - vor[1]) < B * 0.05) { x.lineWidth = B * br * (1 - k / n * 0.45) * zf(0.75, 1.25); x.beginPath(); x.moveTo(...vor); x.lineTo(...q); x.stroke(); } vor = q; } x.globalAlpha = 1; };
  male({ tupfe, linie }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = teil.mat.map.flipY; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; const m = teil.mat.clone(); m.map = t; for (const f of fig) f.g.traverse(o => { if (o.isSkinnedMesh && o.material === teil.mat) o.material = m; }); return m;
}

/* Weg des Gesichts: springt aus einer Richtung ins Bild, reißt den Mund auf und stößt mitten im Schreck noch einmal zu.
   Alles ruckartig in 14 Stufen je Sekunde. a = Breite zu Höhe des Bildes. Liefert Ort, Drehung, Mund 0 bis 1 und Zittern r(1 bis 5) */
export const WEGE = { sprung: [0, -0.4], seite: [1.1, 0], unten: [0, -1.4], oben: [0, 1.3], kopfueber: [0, 1.2], quer: [1.2, 0.1], greift: [0, -0.95] };
export function kopfweg(q, a) {
  const n = Math.floor(q.t * 14) + q.zufall * 97, r = i => { const x = Math.sin(n * 12.9898 + i * 78.233) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }, greift = q.wie === 'greift', los = greift ? 0.34 : 0, k = weich(klemm(0, 1, (q.t - los) / 0.09)), stoss = weich(klemm(0, 1, (q.t - los - Math.max(0.16, (q.dauer - los) * 0.42)) / 0.07)), wo = WEGE[q.wie] || WEGE.sprung, weit = a < 1 ? 0.33 : 0.31, nah = a < 1 ? 0.235 : 0.215, rest = 1 - k;
  let y = wo[1] * rest, z = -(weit - (weit - nah) * stoss) - (q.wie === 'sprung' ? 1.9 * rest : 0.18 * rest); if (greift) { const g = weich(klemm(0, 1, q.t / 0.1)); y = (-1.3 + 0.62 * g) * rest; z = -0.62 * rest + z * k; }
  return { k, stoss, r, x: (wo[0] * q.s) * rest + r(1) * 0.012, y: y + r(2) * 0.012, z, rz: (q.wie === 'kopfueber' ? PI : q.wie === 'quer' ? q.s * 1.25 : q.schief) + r(3) * 0.1 * k, mund: klemm(0, 1, (q.t - los) / 0.16) };
}
export const neuerKopf = (wie, dauer, x) => ({ t: 0, start: performance.now(), dauer, wie, s: Math.random() < 0.5 ? -1 : 1, schief: zf(-0.25, 0.25), zufall: Math.random(), ...x });

/* Blutige Hand auf dem Glas, rutscht langsam ab. blut = false: Schokolade */
export function hand(blut = true) {
  const c = document.createElement('canvas'); c.width = 440; c.height = 560; const x = c.getContext('2d'), w = Math.random; x.lineCap = 'round'; const [R, G, B] = blut ? [88, 2, 3] : [44, 18, 6];
  const druck = (a, b, d, e, br) => { for (let i = 0; i < 26; i++) { const t = i / 25, r = br * (0.85 + Math.sin(t * 9) * 0.12); x.fillStyle = `rgba(${R + w() * 34},${G + w() * 9},${B + w() * 6},${0.3 + w() * 0.35})`; x.beginPath(); x.ellipse(a + (d - a) * t + (w() - 0.5) * 5, b + (e - b) * t, r, r * 1.15, 0, 0, 7); x.fill(); } };
  druck(150, 330, 285, 350, 66); druck(160, 400, 260, 410, 58); druck(120, 270, 96, 110, 22); druck(182, 250, 176, 52, 24); druck(240, 250, 252, 64, 23); druck(295, 275, 326, 128, 19); druck(112, 385, 42, 285, 25);
  for (let i = 0; i < 9; i++) { const a = 110 + w() * 210, l = 40 + w() * 120, g = x.createLinearGradient(0, 430, 0, 430 + l); g.addColorStop(0, `rgba(${R},${G},${B},.8)`); g.addColorStop(1, `rgba(${R},${G},${B},0)`); x.strokeStyle = g; x.lineWidth = 4 + w() * 12; x.beginPath(); x.moveTo(a, 420); x.lineTo(a + (w() - 0.5) * 10, 430 + l); x.stroke(); }
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(0,0,0,${w() * 0.4})`; x.fillRect(w() * 440, w() * 560, 1 + w() * 22, 1); } return c;
}

/* Blut am Bildrand, Spritzer auf dem Glas und der Ruck durchs Bild. Alles hängt nur an der Uhr und hört von selbst wieder auf.
   Es wird einmal schnell dunkelrot und klingt langsam ab: kein Flackern */
export function schock(box, cam) {
  const c = document.createElement('canvas'); c.className = 'blutrand'; c.width = 480; c.height = 320; const x = c.getContext('2d'), v = x.createRadialGradient(240, 160, 90, 240, 160, 300); v.addColorStop(0, '#2a000000'); v.addColorStop(0.45, '#2a000066'); v.addColorStop(1, '#0c0000f5'); x.fillStyle = v; x.fillRect(0, 0, 480, 320);
  for (let i = 0; i < 230; i++) { const w = zf(0, 7), d = zf(0.82, 1.15), a = 240 + Math.cos(w) * 262 * d, b = 160 + Math.sin(w) * 178 * d, r = zf(1.5, 15) * (d - 0.55); x.fillStyle = `rgba(${zf(60, 110) | 0},${zf(0, 6) | 0},${zf(2, 8) | 0},${zf(0.35, 0.85)})`; x.beginPath(); x.ellipse(a, b, r, r * zf(0.7, 1.4), w, 0, 7); x.fill(); if (i % 4) continue; x.lineWidth = zf(1, 4); x.strokeStyle = x.fillStyle; x.beginPath(); x.moveTo(a, b); x.lineTo(a + zf(-2, 2), b + zf(8, 46)); x.stroke(); }
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;z-index:4'; box.append(c); const haende = [hand(), hand(), hand()]; let nr = 0, t0 = -1e9, st = 0, zoom = 0, hin = 1, schief = false;
  return {
    /* stark 0 bis 1,2; z = Ruck nach vorn (0 bis 1) */
    los(stark = 1, z = 0.6) { t0 = performance.now(); st = stark; zoom = z; hin = Math.random() < 0.5 ? -1 : 1; },
    hand(l, o, dreh = zf(-40, 40), gr = 46) { const q = haende[nr++ % 3]; q.getAnimations?.().forEach(a => a.cancel()); q.style.cssText = `position:absolute;inset:auto;left:${l}%;top:${o}%;width:${gr}vmin;height:${gr * 1.18}vmin;pointer-events:none;z-index:5`; box.append(q); const f = { transform: `rotate(${dreh}deg)` }; q.animate?.([{ transform: `scale(1.7) rotate(${dreh}deg)`, opacity: 0 }, { ...f, opacity: 0.95, offset: 0.04 }, { ...f, opacity: 0.9, offset: 0.45 }, { transform: `translateY(46px) rotate(${dreh}deg)`, opacity: 0 }], { duration: 3200, fill: 'both' }).finished.then(() => q.remove(), () => {}) || setTimeout(() => q.remove(), 3200); },
    schritt(t) {
      const s = (t - t0) / 1000, an = s < 1.7; if (!an && !schief) return; const k = an ? Math.min(1, s / 0.05) * Math.exp(-s * 2.6) * Math.min(1, (1.7 - s) / 0.3) * st : 0; c.style.opacity = an ? Math.min(1, Math.min(1, s / 0.05) * st * Math.min(1, (1.7 - s) / 1.2)).toFixed(2) : 0;
      cam.updateProjectionMatrix(); const e = cam.projectionMatrix.elements; if (k > 0.004) { const n = 1 + k * zoom * 0.42, w = Math.sin(s * 31) * 0.1 * k * hin; e[0] *= n * (1 + w * 0.7); e[5] *= n * (1 - w * 0.5); e[4] += e[0] * w * 1.3; e[1] += e[5] * Math.cos(s * 27) * 0.05 * k * hin; } cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); schief = an;
    }
  };
}
/* Handy zittert; am Fernseher landet es auf dem Controller */
export const brumm = m => { try { navigator.vibrate?.(m); } catch { /* egal */ } };
