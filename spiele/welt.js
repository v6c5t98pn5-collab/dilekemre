/* Die Welt der Arena: Boden, Mauern, Kisten, Hecken, Bäume, Himmel */
import * as T from '../vendor/three.js';
import { Bau } from './modelle.js';
import { KARTE, HERZEN } from '../regeln/arena.js';

function zufall(a) { return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
function bild(n, mal, wdh = true) {
  const c = document.createElement('canvas'); c.width = c.height = n; mal(c.getContext('2d'), n, zufall(n + 7));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (wdh) t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
const rund = (x, a, b, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const ton = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;
function rausch(x, n, z, m, a) { for (let i = 0; i < m; i++) { x.fillStyle = z() < 0.5 ? `rgba(0,0,0,${z() * a})` : `rgba(255,255,255,${z() * a})`; const g = 1 + z() * 3; x.fillRect(z() * n, z() * n, g, g); } }
/* Ein Quader mit Lichtkante oben und Schatten unten */
function block(x, a, b, w, h, r, H, S, L) {
  rund(x, a, b, w, h, r, ton(H, S, L * 0.62)); rund(x, a, b, w - 2, h - 4, r, ton(H, S, L * 1.17)); rund(x, a + 2, b + 3, w - 5, h - 8, r, ton(H, S, L));
}
const MAL = {
  gras(x, n, z) {
    x.fillStyle = '#6cbf55'; x.fillRect(0, 0, n, n);
    for (let i = 0; i < 90; i++) { const a = z() * n, b = z() * n, r = 25 + z() * 60; for (const u of [0, -n, n]) for (const v of [0, -n, n]) { const g = x.createRadialGradient(a + u, b + v, 0, a + u, b + v, r); g.addColorStop(0, i % 2 ? '#8ad35d30' : '#3f974638'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(a + u - r, b + v - r, r * 2, r * 2); } }
    for (let i = 0; i < 2600; i++) { const a = z() * n, b = z() * n; x.strokeStyle = ton(92 + z() * 26, 45 + z() * 15, 34 + z() * 24) + ''; x.globalAlpha = 0.55; x.lineWidth = 1.5; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (z() - 0.5) * 7, b - 5 - z() * 8); x.stroke(); }
    x.globalAlpha = 1;
  },
  ziegel(x, n, z) { x.fillStyle = '#cdb9a3'; x.fillRect(0, 0, n, n); const h = n / 8, w = n / 4; for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { z(); const q = zufall(((i + 4) % 4) * 31 + j * 77 + 5); q(); block(x, i * w + (j % 2 ? w / 2 : 0) + 3, j * h + 3, w - 6, h - 6, 5, 10 + q() * 10, 50 + q() * 12, 44 + q() * 13); if (j % 2 && i === -1) { const e = zufall(3 * 31 + j * 77 + 5); e(); } } rausch(x, n, z, 2600, 0.09); },
  stein(x, n, z) { x.fillStyle = '#6f7a88'; x.fillRect(0, 0, n, n); const h = n / 4; for (let j = 0; j < 4; j++) { const q = zufall(j * 91 + 3); q(); const m = n * (0.3 + q() * 0.25); block(x, 3, j * h + 3, m - 6, h - 6, 9, 212, 14, 66 + q() * 10); block(x, m + 3, j * h + 3, n - m - 6, h - 6, 9, 212, 13, 64 + q() * 12); } rausch(x, n, z, 3400, 0.08); },
  rand(x, n, z) { x.fillStyle = '#a5895f'; x.fillRect(0, 0, n, n); const h = n / 6, w = n / 3; for (let j = 0; j < 6; j++) for (let i = -1; i < 3; i++) { const q = zufall(((i + 3) % 3) * 53 + j * 29 + 9); q(); q(); block(x, i * w + (j % 2 ? w / 2 : 0) + 3, j * h + 3, w - 6, h - 6, 8, 36 + q() * 8, 42, 72 + q() * 9); } rausch(x, n, z, 3000, 0.07); },
  kiste(x, n, z) {
    x.fillStyle = '#6e431d'; x.fillRect(0, 0, n, n); const w = n / 5;
    for (let i = 0; i < 5; i++) { const L = 52 + z() * 9; rund(x, i * w + 2, 0, w - 4, n, 3, ton(32, 52, L)); for (let k = 0; k < 14; k++) { x.strokeStyle = ton(28, 50, L - 9 - z() * 8); x.globalAlpha = 0.6; x.lineWidth = 1 + z() * 2; const a = i * w + 6 + z() * (w - 12); x.beginPath(); x.moveTo(a, 0); x.bezierCurveTo(a + z() * 8 - 4, n / 3, a + z() * 8 - 4, n / 1.5, a, n); x.stroke(); } x.globalAlpha = 1; }
    x.save(); x.translate(n / 2, n / 2); x.rotate(-Math.PI / 4); x.fillStyle = '#0004'; x.fillRect(-n, -n * 0.07 + 6, 2 * n, n * 0.16); block(x, -n, -n * 0.08, 2 * n, n * 0.16, 2, 30, 50, 47); x.restore();
    const r = n * 0.13; x.fillStyle = '#0004'; x.fillRect(r, r, n - 2 * r, 7); for (const [a, b, c, d] of [[0, 0, n, r], [0, n - r, n, r], [0, 0, r, n], [n - r, 0, r, n]]) block(x, a, b, c, d, 3, 31, 54, 56);
    for (const a of [0, 1]) for (const b of [0, 1]) { rund(x, a ? n - r * 1.5 : 0, b ? n - r * 1.5 : 0, r * 1.5, r * 1.5, 8, '#59677a'); rund(x, (a ? n - r * 1.5 : 0) + 3, (b ? n - r * 1.5 : 0) + 3, r * 1.5 - 8, r * 1.5 - 9, 6, '#8593a6'); x.fillStyle = '#dfe6ee'; x.beginPath(); x.arc(a ? n - r * 0.72 : r * 0.72, b ? n - r * 0.72 : r * 0.72, 7, 0, 7); x.fill(); }
  },
  hecke(x, n, z) { x.fillStyle = '#2c7a3b'; x.fillRect(0, 0, n, n); for (let i = 0; i < 900; i++) { x.fillStyle = ton(110 + z() * 28, 45, 24 + z() * 26); x.beginPath(); x.ellipse(z() * n, z() * n, 5 + z() * 6, 3 + z() * 4, z() * 3, 0, 7); x.fill(); } }
};
/* Ecken nach der stärksten Richtung abwickeln, damit Muster überall gleich groß sind */
function abwickeln(g, m, skala) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)), x = p.getX(i) + m[0], y = p.getY(i) + m[1], z = p.getZ(i) + m[2];
    if (b >= a && b >= c) uv.setXY(i, x / skala, z / skala); else if (a > c) uv.setXY(i, z / skala, y / skala); else uv.setXY(i, x / skala, y / skala);
  }
}
export function welt(sz, handy) {
  const z = zufall(4711), nach = {}, blatt = new Bau(), px = handy ? 256 : 512;
  const farbig = new T.MeshLambertMaterial({ vertexColors: true });
  for (const b of KARTE) {
    const w = b.x1 - b.x0, h = b.y1 - b.y0, d = b.z1 - b.z0, m = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2];
    const g = b.m === 'rand' ? new T.BoxGeometry(w, h, d).toNonIndexed() : new T.RoundedBoxGeometry(w, h, d, 2, b.m === 'hecke' ? 0.14 : 0.045);
    if (b.m === 'kiste') {
      const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, qx = Math.max(1, Math.round(w / 1.2)), qz = Math.max(1, Math.round(d / 1.2));
      for (let i = 0; i < p.count; i++) { const A = Math.abs(n.getX(i)), B = Math.abs(n.getY(i)), C = Math.abs(n.getZ(i)), X = (p.getX(i) / w + 0.5) * qx, Y = p.getY(i) / h + 0.5, Z = (p.getZ(i) / d + 0.5) * qz; if (B >= A && B >= C) uv.setXY(i, X, Z); else if (A > C) uv.setXY(i, Z, Y); else uv.setXY(i, X, Y); }
    } else abwickeln(g, m, { ziegel: 2, stein: 2, rand: 3, hecke: 1.4 }[b.m]);
    g.translate(...m); (nach[b.m] ||= []).push(g);
    if (b.m === 'hecke') { // Blätterbüschel und Blüten auf der Hecke
      const an = Math.round((w * d + (w + d) * h) * (handy ? 9 : 16));
      for (let i = 0; i < an; i++) { const s = z(); let x = b.x0 + z() * w, y = b.y1, q = b.z0 + z() * d; if (s < 0.6) { y = b.y0 + z() * h; if (z() < w / (w + d)) q = z() < 0.5 ? b.z0 : b.z1; else x = z() < 0.5 ? b.x0 : b.x1; } blatt.geo(new T.IcosahedronGeometry(0.07 + z() * 0.07), ton(108 + z() * 30, 48, 27 + z() * 20).replace(/ /g, ','), x, y, q, z() * 3, z() * 3, 0); if (i % 9 === 0) blatt.geo(new T.IcosahedronGeometry(0.05), ['#ff8fb8', '#fff', '#ffd33d'][i % 3], x, y + 0.07, q); }
    }
    if (b.m === 'ziegel') blatt.b(w + 0.12, 0.12, d + 0.12, '#e4d6c2', m[0], b.y1 - 0.02, m[2]);
    if (b.m === 'rand') { const lang = w > d ? w : d; for (let i = 0; i < lang / 1.5; i++) { const o = -lang / 2 + 0.75 + i * 1.5; blatt.b(w > d ? 0.85 : 1.1, 0.5, w > d ? 1.1 : 0.85, '#dfc48f', m[0] + (w > d ? o : 0), b.y1 + 0.2, m[2] + (w > d ? 0 : o)); } }
  }
  for (const m in nach) {
    const t = bild(px, MAL[m]), n = new T.Mesh(T.mergeGeometries(nach[m]), new T.MeshLambertMaterial({ map: t, bumpMap: handy ? null : t, bumpScale: 2 })); n.castShadow = true; n.receiveShadow = true; sz.add(n);
  }
  // Boden: Gras, darüber Wege und weiche Schatten an den Kanten
  const gr = bild(px, MAL.gras); gr.repeat.set(9, 9);
  const boden = new T.Mesh(new T.PlaneGeometry(38, 38), new T.MeshLambertMaterial({ map: gr })); boden.rotation.x = -Math.PI / 2; boden.receiveShadow = true; sz.add(boden);
  const auf = bild(1024, (x, n, q) => {
    const M = n / 38, P = v => (v + 19) * M; x.lineCap = x.lineJoin = 'round';
    for (const [b, f] of [[2.7, '#8a7a4a70'], [2.3, '#d9c08a'], [1.7, '#e6d09c']]) { x.strokeStyle = f; x.lineWidth = b * M; x.beginPath(); x.ellipse(P(0), P(0), 6.4 * M, 7.4 * M, 0, 0, 7); for (const s of [-1, 1]) { x.moveTo(P(6.4 * s), P(0)); x.lineTo(P(17 * s), P(0.8 * s)); x.moveTo(P(0), P(7.4 * s)); x.lineTo(P(0.8 * s), P(17 * s)); } x.stroke(); }
    for (let i = 0; i < 2600; i++) { const w = q() * 7, r = 6.4 + (q() - 0.5) * 2; x.fillStyle = q() < 0.5 ? '#b89b6266' : '#fff3cf66'; x.fillRect(P(Math.cos(w) * r), P(Math.sin(w) * (r + 1)), 2 + q() * 3, 2 + q() * 2); }
    x.shadowColor = '#0b2a1acc'; x.shadowBlur = 1.1 * M; x.fillStyle = '#0b2a1a99';
    for (const b of KARTE) if (!b.y0) x.fillRect(P(b.x0), P(b.z0), (b.x1 - b.x0) * M, (b.z1 - b.z0) * M);
  }, false);
  const oben = new T.Mesh(new T.PlaneGeometry(38, 38), new T.MeshLambertMaterial({ map: auf, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); oben.rotation.x = -Math.PI / 2; oben.position.y = 0.012; oben.receiveShadow = true; sz.add(oben);
  const frei = (x, q, r) => !KARTE.some(b => !b.y0 && x > b.x0 - r && x < b.x1 + r && q > b.z0 - r && q < b.z1 + r) && Math.abs(Math.hypot(x / 6.4, q / 7.4) - 1) > 0.23 && (Math.abs(q) > 1.8 || Math.abs(x) < 5) && (Math.abs(x) > 1.8 || Math.abs(q) < 6);
  // Grasbüschel und Blumen
  const hg = new T.BufferGeometry(), e = []; for (let i = 0; i < 5; i++) { const w = i * 1.257, c = Math.cos(w), s = Math.sin(w); e.push(c * 0.02 - s * 0.018, 0, s * 0.02 + c * 0.018, c * 0.02 + s * 0.018, 0, s * 0.02 - c * 0.018, c * 0.075, 0.16 + (i % 3) * 0.05, s * 0.075); }
  hg.setAttribute('position', new T.Float32BufferAttribute(e, 3)); hg.setAttribute('normal', new T.Float32BufferAttribute(e.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const an = handy ? 700 : 1800, halme = new T.InstancedMesh(hg, new T.MeshLambertMaterial({ side: T.DoubleSide }), an), o = new T.Object3D(), f = new T.Color();
  for (let i = 0; i < an; i++) { let x, q; do { x = (z() - 0.5) * 35; q = (z() - 0.5) * 35; } while (!frei(x, q, 0.1)); o.position.set(x, 0, q); o.rotation.y = z() * 6; o.scale.setScalar(0.7 + z() * 0.9); o.updateMatrix(); halme.setMatrixAt(i, o.matrix); halme.setColorAt(i, f.setHSL(0.24 + z() * 0.08, 0.5, 0.36 + z() * 0.16)); }
  halme.receiveShadow = true; sz.add(halme);
  for (let i = 0; i < (handy ? 50 : 110); i++) { let x, q; do { x = (z() - 0.5) * 35; q = (z() - 0.5) * 35; } while (!frei(x, q, 0.2)); const c = ['#ffffff', '#ffd33d', '#ff8fb8', '#b48cff'][i % 4], h = 0.13 + z() * 0.12; blatt.geo(new T.CylinderGeometry(0.008, 0.008, h, 4), '#3f8f3f', x, h / 2, q); for (let k = 0; k < 5; k++) blatt.geo(new T.IcosahedronGeometry(0.03), c, x + Math.cos(k * 1.257) * 0.036, h, q + Math.sin(k * 1.257) * 0.036); blatt.geo(new T.IcosahedronGeometry(0.022), c === '#ffd33d' ? '#c9661e' : '#ffb400', x, h + 0.012, q); }
  // Draußen: Bäume, Hügel, Wolken, Ballons
  const fern = new Bau(), kugel = (r, c, x, y, q, a = 1, b = 1, d = 1) => { const g = new T.IcosahedronGeometry(r, 2); g.scale(a, b, d); fern.geo(g, c, x, y, q); };
  for (let i = 0; i < 40; i++) { const w = i / 40 * 6.283 + z() * 0.1, r = 25 + z() * 9, x = Math.cos(w) * r, q = Math.sin(w) * r, h = 4 + z() * 3.5, H = 100 + z() * 35, L = 32 + z() * 12, c = l => `hsl(${H},45%,${l}%)`; fern.geo(new T.CylinderGeometry(0.22, 0.36, h, 7), '#7a4d2a', x, h / 2, q); if (i % 4 === 0) for (let k = 0; k < 4; k++) fern.geo(new T.ConeGeometry(2 - k * 0.42, 2.2, 9), c(L - 8 + k * 4), x, h * 0.5 + k * 1.25, q); else { kugel(1.9, c(L), x, h + 0.7, q, 1, 0.9); kugel(1.35, c(L + 7), x + 0.9, h + 1.7, q + 0.5); kugel(1.25, c(L - 5), x - 1.2, h + 0.5, q - 0.7); kugel(1.1, c(L + 10), x - 0.3, h + 2.3, q); } }
  for (let i = 0; i < 12; i++) { const w = i * 0.5236 + 0.2; kugel(15, `hsl(${104 + z() * 20},38%,${50 + z() * 10}%)`, Math.cos(w) * 58, -4, Math.sin(w) * 58, 1.3, 0.75 + z() * 0.4, 1.3); }
  fern.geo(new T.CircleGeometry(70, 32), '#6fb75c', 0, -0.15, 0, -Math.PI / 2); const fm = fern.netz(farbig); fm.castShadow = fm.receiveShadow = false; sz.add(fm);
  const bm = blatt.netz(farbig); sz.add(bm);
  const wo = new Bau(); for (let i = 0; i < 15; i++) { const w = i * 0.42 + z() * 0.2, r = 58 + z() * 12, x = Math.cos(w) * r, q = Math.sin(w) * r, y = 22 + z() * 15; for (let k = 0; k < 6; k++) { const g = new T.IcosahedronGeometry(3 + z() * 2.2, 2); g.scale(1.25, 0.72, 1.25); wo.geo(g, k % 2 ? '#ffffff' : '#eef7ff', x + (k - 2.5) * 3 * Math.sin(w), y + z() * 1.6, q - (k - 2.5) * 3 * Math.cos(w)); } }
  const wm = wo.netz(new T.MeshLambertMaterial({ vertexColors: true, emissive: '#bcd6ea', emissiveIntensity: 0.45, fog: false })); wm.castShadow = wm.receiveShadow = false; sz.add(wm);
  const ballons = [['#e5484d', 30, 20, -32], ['#ffd33d', -36, 25, 14], ['#7a5bd0', 12, 28, 42]].map(([c, x, y, q]) => { const b = new Bau(); for (let i = 0; i < 10; i++) { const g = new T.SphereGeometry(3, 5, 16, i * 0.6283, 0.6283); g.scale(1, 1.15, 1); b.geo(g, i % 2 ? '#fff' : c, 0, 0, 0); } b.b(1, 0.8, 1, '#9a5a2c', 0, -5, 0); for (const s of [-1, 1]) for (const u of [-1, 1]) b.stab([s * 0.4, -4.7, u * 0.4], [s * 1.5, -2.5, u * 1.5], 0.03, '#6b3d1e'); const n = b.netz(new T.MeshLambertMaterial({ vertexColors: true, fog: false })); n.castShadow = n.receiveShadow = false; n.position.set(x, y, q); n.y0 = y; sz.add(n); return n; });
  // Himmel mit Verlauf und Sonne
  const hi = new T.SphereGeometry(85, 24, 16), hp = hi.attributes.position, hc = []; const u = new T.Color('#e4f5ff'), m = new T.Color('#8accf7'), ob = new T.Color('#3f93e6');
  for (let i = 0; i < hp.count; i++) { const h = Math.max(0, hp.getY(i) / 85); f.copy(u).lerp(m, Math.min(1, h * 3.2)); if (h > 0.31) f.lerp(ob, (h - 0.31) * 1.25); hc.push(f.r, f.g, f.b); }
  hi.setAttribute('color', new T.Float32BufferAttribute(hc, 3)); sz.add(new T.Mesh(hi, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })));
  const sonne = new T.Sprite(new T.SpriteMaterial({ map: schein('#fff6cf'), blending: T.AdditiveBlending, fog: false, depthWrite: false })); sonne.position.set(37, 58, 24); sonne.scale.setScalar(38); sz.add(sonne);
  // Herzen
  const herzen = HERZEN.map(([x, y, q]) => { const g = new T.Group(), b = new Bau(); for (const s of [-1, 1]) b.k(0.13, '#ff3f5a', s * 0.095, 0.07, 0, 1, 1, 0.7); const k = new T.ConeGeometry(0.205, 0.3, 24); k.scale(1, 1, 0.62); b.geo(k, '#ff3f5a', 0, -0.13, 0, Math.PI); b.k(0.03, '#ffd0d8', -0.12, 0.13, -0.075, 1.3, 1, 0.5); g.add(b.netz(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, emissive: '#ff2040', emissiveIntensity: 0.25 }))); const r = new T.Mesh(new T.TorusGeometry(0.42, 0.025, 6, 30), new T.MeshBasicMaterial({ color: '#ffb0bd' })); r.rotation.x = Math.PI / 2; r.position.y = -0.57; g.add(r); g.position.set(x, y + 0.62, q); sz.add(g); return g; });
  return { herzen, beweg(t) { ballons.forEach((b, i) => { b.position.y = b.y0 + Math.sin(t * 0.3 + i * 2) * 0.8; b.rotation.y = t * 0.06; }); wm.rotation.y = t * 0.004; } };
}
export function schein(farbe) { return bild(128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.22, farbe); g.addColorStop(0.5, farbe + '55'); g.addColorStop(1, farbe + '00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false); }
