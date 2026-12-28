/* 3D-Arena: Darstellung, Steuerung, eigene Bewegung. Die Regeln stehen in regeln/arena.js. */
import * as T from '../vendor/three.js';
import { FIG, VOGEL, VOEGEL, kopf } from '../figuren.js';
import { KARTE, HERZEN, WAFFEN, AUGE, LEBEN, bewege, strahl, treffer, richtung } from '../regeln/arena.js';
if (!document.getElementById('arenacss')) { const l = document.createElement('link'); l.id = 'arenacss'; l.rel = 'stylesheet'; l.href = 'spiele/arena.css'; document.head.append(l); await new Promise(r => { l.onload = l.onerror = r; }); }

function pixel(w, h, mal) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); mal((f, a, b, m = 1, n = 1) => { x.fillStyle = f; x.fillRect(a, b, m, n); });
  const t = new T.CanvasTexture(c); t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
const eines = a => a[Math.floor(Math.random() * a.length)];
const koerner = farben => p => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) p(eines(farben), i, j); };
const MUSTER = {
  gras: koerner(['#63b365', '#5cab5f', '#6bbb6c', '#57a45a']), stein: koerner(['#a9b4bf', '#a1acb8', '#b3bdc7', '#9aa6b2']), hecke: koerner(['#2f8f4c', '#37a058', '#278043', '#42ad62']),
  rand: p => { koerner(['#5d8fc4', '#5789bd', '#6496ca'])(p); p('#4a79ab', 0, 0, 16, 1); p('#4a79ab', 0, 0, 1, 16); },
  ziegel: p => { koerner(['#c4704f', '#bb6848', '#cc7a58'])(p); for (let j = 0; j < 16; j += 4) { p('#8d4b33', 0, j, 16, 1); p('#8d4b33', j % 8 ? 4 : 12, j, 1, 4); } },
  kiste: p => { koerner(['#d3a05a', '#cb9750', '#daa964'])(p); p('#8f622b', 0, 0, 16, 2); p('#8f622b', 0, 14, 16, 2); p('#8f622b', 0, 0, 2, 16); p('#8f622b', 14, 0, 2, 16); for (let i = 2; i < 14; i++) p('#a8773a', i, i, 2, 1); }
};
const wuerfel = (b, h, t, farbe, x = 0, y = 0, z = 0) => { const m = new T.Mesh(new T.BoxGeometry(b, h, t), Array.isArray(farbe) ? farbe : new T.MeshLambertMaterial({ color: farbe })); m.position.set(x, y, z); return m; };
const gelenk = (y, x, ...teile) => { const g = new T.Group(); g.position.set(x, y, 0); if (teile.length) g.add(...teile); return g; };

function kopf3d(f) {
  const g = new T.Group(), H = f.haut, A = f.haar;
  const gesicht = pixel(16, 16, p => {
    p(H, 0, 0, 16, 16);
    p(A, 0, 0, 16, f.stil === 'kurz' || f.stil === 'kappe' ? 3 : 4); if (f.stil !== 'kurz' && f.stil !== 'kappe') { p(A, 0, 0, 2, 9); p(A, 14, 0, 2, 9); }
    for (const x of [3, 10]) { p('#ffffff', x, 7, 3, 3); p(f.auge2, x + (x < 8 ? 1 : 0), 7, 2, 3); p(f.auge, x + (x < 8 ? 1 : 0), 8, 2, 2); p('#10151d', x + (x < 8 ? 2 : 0), 8, 1, 1); p(f.brau, x, f.frau ? 6 : 5, 3, 1); if (f.frau) p('#2a1a12', x < 8 ? x - 1 : x + 3, 7, 1, 1); }
    if (f.brille) { p('#2b2b38', 2, 6, 5, 1); p('#2b2b38', 9, 6, 5, 1); p('#2b2b38', 7, 7, 2, 1); p('#2b2b38', 2, 10, 5, 1); p('#2b2b38', 9, 10, 5, 1); }
    if (f.bart) { p(A, 0, 11, 16, 5); p('#ffffff', 6, 12, 4, 1); } else { p(f.frau ? '#d8505c' : '#a35a45', 6, 12, 4, 1); p('#f29a90', 2, 11, 2, 1); p('#f29a90', 12, 11, 2, 1); }
  });
  const haut = new T.MeshLambertMaterial({ color: H }), haar = new T.MeshLambertMaterial({ color: A }), vorn = new T.MeshLambertMaterial({ map: gesicht });
  g.add(wuerfel(0.56, 0.56, 0.56, [haut, haut, haar, haut, haar, vorn], 0, 0.28, 0)); // -z ist vorn
  const h = (b, k, t, x, y, z, c = A) => g.add(wuerfel(b, k, t, c, x, y, z));
  if (f.stil === 'kappe') { h(0.62, 0.2, 0.62, 0, 0.54, 0, f.kappe); h(0.5, 0.05, 0.28, 0, 0.47, -0.4, '#0d7f72'); }
  else {
    h(0.62, 0.12, 0.62, 0, 0.58, 0);
    h(0.62, f.stil === 'kurz' ? 0.3 : 0.46, 0.12, 0, f.stil === 'kurz' ? 0.42 : 0.33, 0.29);
    for (const x of [-0.3, 0.3]) h(0.07, f.stil === 'kurz' ? 0.18 : 0.4, 0.4, x, f.stil === 'kurz' ? 0.45 : 0.36, 0.12);
  }
  if (f.stil === 'lang') { h(0.6, 0.75, 0.13, 0, -0.1, 0.3); h(0.13, 0.62, 0.16, -0.31, 0, 0.14, f.haar2); h(0.13, 0.62, 0.16, 0.31, 0, 0.14, f.haar2); }
  if (f.stil === 'bob') for (const x of [-0.31, 0.31]) h(0.1, 0.42, 0.5, x, 0.2, 0.04);
  if (f.stil === 'dutt') h(0.28, 0.26, 0.28, 0, 0.76, 0.1);
  if (f.stil === 'locken') for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.31, y = 0.34 + (i % 5) * 0.085; const z = Math.sin(a) * r; if (z < -0.1 && y < 0.52) continue; h(0.17, 0.17, 0.17, Math.cos(a) * r, y + 0.03, z, i % 2 ? A : f.haar2); }
  return g;
}
function vogel3d(art) {
  const v = VOGEL[art], g = new T.Group();
  g.add(wuerfel(0.15, 0.15, 0.27, v.bauch), wuerfel(0.14, 0.14, 0.14, v.kopf, 0, 0.1, -0.14), wuerfel(0.05, 0.05, 0.05, '#e8963a', 0, 0.08, -0.23), wuerfel(0.07, 0.03, 0.24, v.schwanz, 0, 0, 0.23));
  for (const x of [-0.072, 0.072]) g.add(wuerfel(0.012, 0.035, 0.035, '#10151d', x, 0.125, -0.17), wuerfel(0.012, 0.03, 0.03, v.backe, x, 0.07, -0.17));
  g.fl = [-1, 1].map(s => { const w = new T.Group(); w.position.set(s * 0.07, 0.05, 0); w.add(wuerfel(0.2, 0.025, 0.16, v.fluegel, s * 0.1, 0, 0), wuerfel(0.2, 0.027, 0.03, v.streif, s * 0.1, 0, 0.05)); w.s = s; g.add(w); return w; });
  g.traverse(o => { if (o.isMesh) { o.material.emissive.copy(o.material.color); o.material.emissiveIntensity = 0.3; } }); // auch im Gegenlicht bunt
  return g;
}
function flattern(voegel, t, um) {
  voegel.forEach((g, i) => { const [x, y, z] = um[i]; g.position.set(x + Math.sin(t * 1.3 + i * 2) * 0.07, y + Math.sin(t * 2.6 + i * 1.7) * 0.07, z); g.fl.forEach(w => { w.rotation.z = w.s * Math.sin(t * 26 + i) * 0.8; }); });
}
function waffe3d(i) {
  const g = new T.Group(), b = (...a) => g.add(wuerfel(...a));
  if (i === 0) { b(0.09, 0.12, 0.5, '#2f7de1', 0, 0, -0.15); b(0.05, 0.05, 0.2, '#17324a', 0, 0.01, -0.46); b(0.06, 0.18, 0.09, '#ffd33d', 0, -0.13, -0.18); b(0.06, 0.15, 0.07, '#17324a', 0, -0.12, 0.05); }
  if (i === 1) { b(0.12, 0.09, 0.62, '#5b6675', 0, 0.02, -0.25); b(0.13, 0.08, 0.2, '#a5683a', 0, -0.05, -0.32); b(0.09, 0.13, 0.26, '#a5683a', 0, -0.05, 0.12); }
  if (i === 2) { b(0.07, 0.1, 0.55, '#2fa65a', 0, 0, -0.1); b(0.035, 0.035, 0.55, '#17324a', 0, 0.02, -0.6); b(0.06, 0.07, 0.22, '#17324a', 0, 0.1, -0.12); b(0.06, 0.15, 0.07, '#17324a', 0, -0.11, 0.05); }
  return g;
}
export function mensch3d(id) {
  const f = FIG[id], g = new T.Group();
  const bein = s => gelenk(0.72, s * 0.13, wuerfel(0.22, 0.6, 0.24, f.hose, 0, -0.3, 0), wuerfel(0.23, 0.13, 0.32, f.schuh, 0, -0.655, -0.03));
  const arm = s => gelenk(1.22, s * 0.35, wuerfel(0.17, 0.24, 0.2, f.top, 0, -0.1, 0), wuerfel(0.14, 0.36, 0.16, f.haut, 0, -0.38, 0));
  const k = gelenk(1.27, 0, kopf3d(f)), hand = gelenk(1.05, 0.2);
  hand.position.z = -0.42; hand.add(...WAFFEN.map((_, i) => waffe3d(i)));
  const a = [arm(-1), arm(1)], b = [bein(-1), bein(1)];
  g.add(wuerfel(0.5, 0.56, 0.28, f.top, 0, 0.99, 0), k, hand, ...a, ...b);
  const v = id === 'dilek' ? VOEGEL.map(vogel3d) : []; if (v.length) g.add(...v);
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return { g, k, hand, a, b, v };
}

export default function (feld, api) {
  const ich = api.ich, er = 1 - ich, pl = api.raum().plaetze, handy = matchMedia('(pointer:coarse)').matches;
  feld.innerHTML = `<div class="arena ${handy ? '' : 'maus'}"><canvas></canvas><div class="hud rot"></div><div class="hud kreuz"></div>
  <div class="hud punkte">${kopf(pl[ich].fig)}<b id="p0">0</b><time></time><b id="p1">0</b>${kopf(pl[er].fig)}</div><div class="hud meldung"></div>
  <div class="hud leben"><div><i></i></div></div><div class="hud muni"></div>
  <div class="waffen">${WAFFEN.map((w, i) => `<button data-w="${i}" aria-pressed="${!i}">${w.name}</button>`).join('')}</div>
  <div class="stick"><i></i></div><button class="tast feuer" aria-label="Schießen"></button><button class="tast sprung">Sprung</button><button class="tast zoom">Zoom</button><button class="tast lad">Laden</button><div class="hud mitte" hidden></div></div>`;
  const box = feld.firstElementChild, $ = q => box.querySelector(q);
  let r;
  try { r = new T.WebGLRenderer({ canvas: $('canvas'), antialias: !handy, powerPreference: 'high-performance' }); }
  catch { feld.innerHTML = '<div class="brettspiel"><p style="padding:20px;text-align:center">Dein Browser kann gerade kein 3D anzeigen. Schließ andere Apps oder probier einen anderen Browser.</p></div>'; return { neu() {}, weg() {} }; }
  r.setPixelRatio(Math.min(devicePixelRatio || 1, handy ? 1.5 : 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false;
  const sz = new T.Scene(); sz.background = new T.Color('#8fd0f5'); sz.fog = new T.Fog('#8fd0f5', 28, 70);
  const cam = new T.PerspectiveCamera(75, 1, 0.05, 90); cam.rotation.order = 'YXZ'; sz.add(cam);
  sz.add(new T.HemisphereLight('#e8f6ff', '#7d9a78', 2.1));
  const sonne = new T.DirectionalLight('#fff3d6', 2.2); sonne.position.set(14, 26, 9); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 70 }); sonne.shadow.bias = -0.0008; sonne.shadow.normalBias = 0.04; sz.add(sonne);
  const stoff = {}; for (const m in MUSTER) stoff[m] = new T.MeshLambertMaterial({ map: pixel(16, 16, MUSTER[m]) });
  function block(b, m) {
    const w = b.x1 - b.x0, h = b.y1 - b.y0, d = b.z1 - b.z0, g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, q = m === 'kiste' ? 1.2 : 1;
    [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]].forEach(([a, c], s) => { for (let i = s * 4; i < s * 4 + 4; i++) uv.setXY(i, uv.getX(i) * a / q, uv.getY(i) * c / q); });
    const n = new T.Mesh(g, stoff[m]); n.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2); n.castShadow = m !== 'rand'; n.receiveShadow = true; sz.add(n);
  }
  block({ x0: -19, x1: 19, y0: -1, y1: 0, z0: -19, z1: 19 }, 'gras'); for (const b of KARTE) block(b, b.m);
  const herzen = HERZEN.map(([x, y, z]) => { const g = new T.Group(); for (const [a, b, w, h] of [[-0.12, 0.1, 0.2, 0.2], [0.12, 0.1, 0.2, 0.2], [0, 0, 0.44, 0.14], [0, -0.1, 0.28, 0.12], [0, -0.2, 0.12, 0.1]]) g.add(wuerfel(w, h, 0.14, '#ff4d62', a, b, 0)); g.position.set(x, y + 0.6, z); sz.add(g); return g; });
  const gegner = mensch3d(pl[er].fig); sz.add(gegner.g);
  // Eigene Hand mit Waffe; bei Dilek fliegen die Vögel links und rechts im Bild mit
  const f = FIG[pl[ich].fig], hand = new T.Group(), waffen = WAFFEN.map((_, i) => waffe3d(i));
  hand.add(wuerfel(0.1, 0.1, 0.42, f.haut, 0.02, -0.13, 0.2), wuerfel(0.13, 0.13, 0.2, f.top, 0.02, -0.13, 0.42), ...waffen); hand.scale.setScalar(0.55); cam.add(hand);
  const meineV = pl[ich].fig === 'dilek' ? VOEGEL.map(vogel3d) : []; meineV.forEach(v => { v.scale.setScalar(0.42); cam.add(v); });
  const blitz = wuerfel(0.12, 0.12, 0.12, '#fff2a8'); blitz.material = new T.MeshBasicMaterial({ color: '#fff2a8' }); blitz.position.set(0, 0.02, -0.72); blitz.visible = false; hand.add(blitz);

  const p = { x: 0, y: 0, z: 0, vy: 0, boden: true }; let yaw = 0, pitch = 0, leben = 0, w = 0, bereitAb = 0, ladenBis = 0, zoom = false, schritt = 0, rueck = 0, v = null, tot = false, hp = LEBEN, gesendet = 0, blitzBis = 0, meldBis = 0;
  const muni = WAFFEN.map(x => x.magazin), puffer = [], spuren = [], teile = [], tasten = new Set();
  let feuer = false, warFeuer = false, stick = null, blick = null, mx = 0, mz = 0, rf, vor = 0;

  const meld = (t, d = 2200) => { $('.meldung').textContent = t; meldBis = performance.now() + d; };
  const nimm = i => { if (i === w) return; w = i; ladenBis = 0; zoom = false; bereitAb = Math.max(bereitAb, performance.now() + 250); hud(); };
  const lade = () => { if (!ladenBis && muni[w] < WAFFEN[w].magazin) { ladenBis = performance.now() + WAFFEN[w].laden * 1000; api.ton('laden'); hud(); } };
  function hud() {
    $('.muni').textContent = ladenBis ? 'Lädt …' : `${muni[w]} / ${WAFFEN[w].magazin}`; $('.leben i').style.width = hp + '%'; $('.leben i').style.background = hp > 50 ? '#4fd06e' : hp > 25 ? '#ffd33d' : '#ff5a5f';
    box.querySelectorAll('[data-w]').forEach((b, i) => b.setAttribute('aria-pressed', i === w)); waffen.forEach((g, i) => { g.visible = i === w; });
  }
  function spur(von, ri, d, farbe) {
    const g = new T.BufferGeometry(), e = von.map((q, k) => q + ri[k] * d); g.setAttribute('position', new T.Float32BufferAttribute([...von, ...e], 3));
    const l = new T.Line(g, new T.LineBasicMaterial({ color: farbe, transparent: true, opacity: 0.8 })); sz.add(l); spuren.push({ l, t: 0.09 }); return e;
  }
  function splitter(o, farbe, n) { for (let i = 0; i < n; i++) { const m = wuerfel(0.07, 0.07, 0.07, farbe, ...o); sz.add(m); teile.push({ m, v: [(Math.random() - 0.5) * 4, Math.random() * 4, (Math.random() - 0.5) * 4], t: 0.5 }); } }

  function schiess(jetzt) {
    const a = WAFFEN[w];
    if (jetzt < bereitAb || ladenBis) return;
    if (!muni[w]) return lade();
    muni[w]--; bereitAb = jetzt + a.takt * 1000; rueck = 1; blitzBis = jetzt + 45; api.ton('w' + w);
    const o = [p.x, p.y + AUGE, p.z], ziel = gegner.g.position, geg = [ziel.x, ziel.y, ziel.z];
    let ry = yaw, rp = pitch;
    if (handy && !tot && gegner.g.visible) { // kleine Zielhilfe auf dem Handy
      const d = [geg[0] - o[0], geg[1] + 1 - o[1], geg[2] - o[2]], ab = Math.hypot(...d), ty = Math.atan2(-d[0], -d[2]), tp = Math.asin(d[1] / ab), dy = Math.atan2(Math.sin(ty - yaw), Math.cos(ty - yaw)), dp = tp - pitch;
      if (Math.hypot(dy, dp) < 0.09 && strahl(o, d.map(q => q / ab), ab) >= ab - 0.1) { ry += dy * 0.75; rp += dp * 0.75; }
    }
    let n = 0, kopfT = false; const start = [p.x + Math.cos(yaw) * 0.2, p.y + AUGE - 0.18, p.z - Math.sin(yaw) * 0.2];
    for (let i = 0; i < a.kugeln; i++) {
      const st = a.streu * (zoom ? 0.4 : 1), ri = richtung(ry + (Math.random() - 0.5) * 2 * st, rp + (Math.random() - 0.5) * 2 * st), wand = strahl(o, ri), h = gegner.g.visible && treffer(o, ri, geg), t = h && h.t < wand;
      if (t) { n++; kopfT ||= h.kopf; }
      const e = spur(start, ri, t ? h.t : wand, '#fff2a8'); splitter(e, t ? '#ff5a5f' : '#e9e2c8', t ? 3 : 1);
    }
    api.zug({ tu: 'schuss', w, r: richtung(ry, rp).map(q => +q.toFixed(4)), n, kopf: kopfT && a.kugeln === 1 });
    pitch = Math.min(1.5, pitch + [0.006, 0.035, 0.03][w]);
    if (!muni[w]) lade(); hud();
  }

  // ---- Eingabe ----
  const st = $('.stick'), knopf = st.firstElementChild;
  function runter(e) {
    if (e.target.closest('.waffen,.sprung,.zoom,.lad')) return;
    if (!handy && e.pointerType === 'mouse') { if (document.pointerLockElement !== box) { try { box.requestPointerLock()?.catch?.(() => {}); } catch { /* ohne Mausfang */ } } if (e.button === 2) zoom = !zoom; else feuer = true; return; }
    e.preventDefault(); const q = box.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top;
    if (e.target.closest('.feuer')) { feuer = true; blick = { id: e.pointerId, x: e.clientX, y: e.clientY, feuer: true }; }
    else if (x < q.width * 0.45 && !stick) { stick = { id: e.pointerId, x, y }; Object.assign(st.style, { left: x - 62 + 'px', top: y - 62 + 'px', bottom: 'auto' }); }
    else if (!blick) blick = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }
  const dreh = (dx, dy) => { const k = 0.0052 / (zoom ? WAFFEN[w].zoom : 1); yaw -= dx * k; pitch = Math.max(-1.45, Math.min(1.45, pitch - dy * k)); };
  function zieht(e) {
    if (stick?.id === e.pointerId) {
      const q = box.getBoundingClientRect(); let a = e.clientX - q.left - stick.x, b = e.clientY - q.top - stick.y; const l = Math.hypot(a, b), m = Math.min(1, 46 / (l || 1)); a *= m; b *= m;
      knopf.style.transform = `translate(${a}px,${b}px)`; mx = Math.abs(a) < 6 ? 0 : a / 46; mz = Math.abs(b) < 6 ? 0 : b / 46;
    } else if (blick?.id === e.pointerId) { dreh(e.clientX - blick.x, e.clientY - blick.y); blick.x = e.clientX; blick.y = e.clientY; }
    else if (document.pointerLockElement === box) dreh(e.movementX * 0.45, e.movementY * 0.45);
  }
  function hoch(e) {
    if (stick?.id === e.pointerId) { stick = null; mx = mz = 0; knopf.style.transform = ''; st.removeAttribute('style'); }
    if (blick?.id === e.pointerId) { if (blick.feuer) feuer = false; blick = null; }
    if (e.pointerType === 'mouse') feuer = false;
  }
  const spring = () => { if (p.boden && !tot) { p.vy = 7.2; p.boden = false; } };
  const taste = e => {
    if (document.getElementById('blatt').open) return;
    if (e.type === 'keyup') return tasten.delete(e.code);
    tasten.add(e.code); if (e.code === 'Space') { e.preventDefault(); spring(); } if (e.code === 'KeyR') lade(); if (/^Digit[123]$/.test(e.code)) nimm(+e.code[5] - 1);
  };
  const los = () => { tasten.clear(); feuer = false; };
  box.addEventListener('pointerdown', runter); addEventListener('pointermove', zieht); addEventListener('pointerup', hoch); addEventListener('pointercancel', hoch); addEventListener('keydown', taste); addEventListener('keyup', taste); addEventListener('blur', los);
  box.addEventListener('contextmenu', e => e.preventDefault());
  $('.sprung').onpointerdown = e => { e.preventDefault(); spring(); }; $('.zoom').onpointerdown = e => { e.preventDefault(); zoom = !zoom; }; $('.lad').onpointerdown = e => { e.preventDefault(); lade(); };
  box.querySelectorAll('[data-w]').forEach(b => { b.onpointerdown = e => { e.preventDefault(); nimm(+b.dataset.w); }; });

  function groesse() { const q = box.getBoundingClientRect(); if (!q.width) return; r.setSize(q.width, q.height, false); cam.aspect = q.width / q.height; cam.updateProjectionMatrix(); }
  const beob = new ResizeObserver(groesse); beob.observe(box); groesse(); r.shadowMap.needsUpdate = true; hud();
  let gAlt = [0, 0], lauf = 0;
  function bild(t) {
    rf = requestAnimationFrame(bild);
    const dt = Math.min(0.05, (t - vor) / 1000 || 0), s = t / 1000; vor = t;
    if (!v) return;
    const spielt = api.raum().status === 'spiel';
    if (!tot && spielt) {
      let a = mx, b = mz;
      if (tasten.has('KeyW') || tasten.has('ArrowUp')) b--; if (tasten.has('KeyS') || tasten.has('ArrowDown')) b++; if (tasten.has('KeyA') || tasten.has('ArrowLeft')) a--; if (tasten.has('KeyD') || tasten.has('ArrowRight')) a++;
      const l = Math.hypot(a, b); if (l > 1) { a /= l; b /= l; }
      const tempo = zoom ? 3 : 5.6, sn = Math.sin(yaw), cs = Math.cos(yaw);
      bewege(p, (a * cs + b * sn) * tempo * dt, (b * cs - a * sn) * tempo * dt, dt);
      if (p.boden) schritt += Math.min(1, l) * dt * 10;
      if (ladenBis && t > ladenBis) { muni[w] = WAFFEN[w].magazin; ladenBis = 0; hud(); }
      if (feuer && (WAFFEN[w].auto || !warFeuer || t > bereitAb + 60)) schiess(t); warFeuer = feuer;
      if (t - gesendet > 50) { gesendet = t; api.zug({ tu: 'pos', l: leben, w, p: [p.x, p.y, p.z, yaw, pitch].map(q => +q.toFixed(3)) }); }
    }
    cam.position.set(p.x, p.y + (tot ? 0.4 : AUGE) + Math.sin(schritt * 1.6) * 0.03, p.z); cam.rotation.set(pitch, yaw, tot ? 0.5 : 0);
    const fov = (cam.aspect < 1 ? 88 : 72) / (zoom ? WAFFEN[w].zoom : 1); if (Math.abs(cam.fov - fov) > 0.1) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 14); cam.updateProjectionMatrix(); }
    rueck = Math.max(0, rueck - dt * 7);
    const schmal = Math.min(1, cam.aspect * 0.75); hand.visible = !tot && !(zoom && w === 2);
    hand.position.set(0.25 * schmal, -0.23 + Math.sin(schritt * 1.6) * 0.012 - (ladenBis ? 0.14 : 0), -0.45 + rueck * 0.09); hand.rotation.set(rueck * 0.12 - (ladenBis ? 0.5 : 0), 0, 0); blitz.visible = t < blitzBis;
    flattern(meineV, s, [[-0.62 * schmal, 0.3, -1.3], [0.66 * schmal, 0.42, -1.4], [-0.72 * schmal, -0.08, -1.25]]); meineV.forEach(q => { q.visible = !zoom && !tot; });
    // Gegner leicht verzögert zeichnen, damit er flüssig läuft
    const z = t - 110; while (puffer.length > 2 && puffer[1].t < z) puffer.shift();
    if (puffer.length) {
      const a = puffer[0], b = puffer[1] || a, k = b.t > a.t ? Math.max(0, Math.min(1, (z - a.t) / (b.t - a.t))) : 1, q = a.l === b.l ? k : 1, m = i => a.p[i] + (b.p[i] - a.p[i]) * q;
      const x = m(0), y = m(1), zz = m(2), dw = Math.atan2(Math.sin(b.p[3] - a.p[3]), Math.cos(b.p[3] - a.p[3])), G = gegner.g; G.position.set(x, y, zz); G.rotation.y = a.p[3] + dw * q;
      const v1 = Math.hypot(x - gAlt[0], zz - gAlt[1]); gAlt = [x, zz]; if (v1 < 1) lauf += v1 * 3.2; const sw = v1 / (dt || 1) > 0.4 ? Math.sin(lauf) * 0.75 : 0;
      gegner.b[0].rotation.x = sw; gegner.b[1].rotation.x = -sw; const pi = m(4); gegner.k.rotation.x = pi * 0.7;
      gegner.a[1].rotation.x = 1.25 + pi; gegner.a[0].rotation.x = 1.15 + pi; gegner.a[0].rotation.z = 0.5; gegner.a[1].rotation.z = -0.25; gegner.hand.rotation.x = pi; gegner.hand.children.forEach((c, i) => { c.visible = i === b.w; });
      G.visible = !b.tot && (!b.sch || Math.floor(s * 8) % 2 === 0); flattern(gegner.v, s, [[-0.85, 1.65, 0], [0.85, 1.85, 0.1], [0.6, 2.25, 0.35]]);
    }
    herzen.forEach((h, i) => { h.visible = v.herz[i]; h.rotation.y = s * 1.6; });
    for (let i = spuren.length; i--;) if ((spuren[i].t -= dt) <= 0) { const { l } = spuren[i]; sz.remove(l); l.geometry.dispose(); l.material.dispose(); spuren.splice(i, 1); }
    for (let i = teile.length; i--;) { const q = teile[i]; q.t -= dt; q.v[1] -= 12 * dt; q.m.position.x += q.v[0] * dt; q.m.position.y += q.v[1] * dt; q.m.position.z += q.v[2] * dt; if (q.t <= 0) { sz.remove(q.m); q.m.geometry.dispose(); q.m.material.dispose(); teile.splice(i, 1); } }
    if (meldBis && t > meldBis) { meldBis = 0; $('.meldung').textContent = ''; }
    r.render(sz, cam);
  }
  rf = requestAnimationFrame(bild);
  if (!v) meld(handy ? 'Links laufen, rechts zielen' : 'Klick ins Bild, dann WASD und Maus', 4500);
  return {
    ohneLeiste: true,
    neu(n) {
      v = n; const m = v.sp[ich], g = v.sp[er], jetzt = performance.now();
      if (m.l !== leben) { leben = m.l; [p.x, p.y, p.z, yaw] = m.p; pitch = 0; p.vy = 0; p.boden = true; WAFFEN.forEach((x, i) => { muni[i] = x.magazin; }); ladenBis = 0; zoom = false; }
      puffer.push({ t: jetzt, p: g.p, l: g.l, w: g.w, tot: g.tot > 0, sch: g.sch }); if (puffer.length > 30) puffer.shift();
      tot = m.tot > 0; hp = m.hp;
      const mi = $('.mitte'); mi.hidden = !tot; if (tot) mi.textContent = `Weiter in ${Math.ceil(m.tot)} …`;
      $('#p0').textContent = m.k; $('#p1').textContent = g.k; $('time').textContent = `${Math.floor(v.zeit / 60)}:${String(v.zeit % 60).padStart(2, '0')}`;
      for (const e of v.ev) {
        if (e.e === 'schuss' && e.i === er) { const [x, y, z] = [g.p[0], g.p[1] + 1.1, g.p[2]]; splitter(spur([x, y, z], e.r, e.d, '#ffb0a0'), '#e9e2c8', 1); api.ton('fern'); }
        if (e.e === 'treffer' && e.an === er) { $('.kreuz').classList.add('t'); setTimeout(() => $('.kreuz')?.classList.remove('t'), 110); api.ton('hit'); }
        if (e.e === 'treffer' && e.an === ich) { $('.rot').classList.add('da'); setTimeout(() => $('.rot')?.classList.remove('da'), 90); api.ton('aua'); navigator.vibrate?.(40); }
        if (e.e === 'tot') { meld(e.von === ich ? (e.kopf ? 'Kopftreffer! Punkt für dich' : 'Punkt für dich!') : `Punkt für ${pl[er].name}`); if (e.von === ich) api.ton('paar'); const o = e.an === er ? g.p : m.p; splitter([o[0], o[1] + 1, o[2]], FIG[pl[e.an].fig].top, 14); }
        if (e.e === 'herz' && e.i === ich) { api.ton('herz'); meld('+40 Leben'); }
      }
      if (api.raum().status === 'ende' || v.sp.some(q => q.k >= 10)) { if (document.pointerLockElement === box) document.exitPointerLock(); }
      hud();
    },
    weg() {
      cancelAnimationFrame(rf); beob.disconnect(); if (document.pointerLockElement === box) document.exitPointerLock();
      removeEventListener('pointermove', zieht); removeEventListener('pointerup', hoch); removeEventListener('pointercancel', hoch); removeEventListener('keydown', taste); removeEventListener('keyup', taste); removeEventListener('blur', los);
      sz.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); } }); r.dispose(); r.forceContextLoss();
    }
  };
}
