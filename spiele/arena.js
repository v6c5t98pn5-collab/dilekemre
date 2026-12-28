/* Arena und Endboss: Darstellung, Steuerung, eigene Bewegung. Die Regeln stehen in regeln/arena.js und regeln/boss.js. */
import * as T from '../vendor/three.js';
import { FIG, kopf } from '../figuren.js';
import { ARSENAL, LEBEN } from '../regeln/arena.js';
import { KARTEN, AUGE, bewege, strahl, treffer, richtung } from '../regeln/karten.js';
import { MASS, FALL } from '../regeln/boss.js';
import { mensch, haende, vogel, waffe, flattern, josef, tastatur, MUENDUNG } from './modelle.js';
import { welt, licht, schein } from './welt.js';
import { VOEGEL } from '../figuren.js';
if (!document.getElementById('arenacss')) { const l = document.createElement('link'); l.id = 'arenacss'; l.rel = 'stylesheet'; l.href = 'spiele/arena.css'; document.head.append(l); await new Promise(r => { l.onload = l.onerror = r; }); }

function schild(name) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
  x.font = '600 34px Fredoka'; const w = Math.min(244, x.measureText(name).width + 34); x.fillStyle = '#17324ac0'; x.beginPath(); x.roundRect(128 - w / 2, 8, w, 48, 24); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(name, 128, 44, 220);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, toneMapped: false })); s.scale.set(1, 0.25, 1); s.position.y = 2.32; return s;
}

export default function (feld, api) {
  const ich = api.ich, er = 1 - ich, pl = api.raum().plaetze, mitBoss = api.raum().spiel === 'boss', K = KARTEN[api.raum().karte] || KARTEN.park, handy = matchMedia('(pointer:coarse)').matches;
  const WA = pl.map(q => ARSENAL[q.fig]), WAFFEN = WA[ich];
  feld.innerHTML = `<div class="arena ${handy ? '' : 'maus'}"><canvas></canvas><div class="hud rot"></div><div class="hud kreuz"></div>
  ${mitBoss ? `<div class="hud punkte">${kopf(pl[ich].fig)}<b id="p0"></b><time></time></div><div class="hud bossbalken">${kopf('josef')}<div><b>Endboss Josef</b><span><i></i></span></div></div>` : `<div class="hud punkte">${kopf(pl[ich].fig)}<b id="p0">0</b><time></time><b id="p1">0</b>${kopf(pl[er].fig)}</div>`}<div class="hud meldung"></div>
  <div class="hud leben"><div><i></i></div></div><div class="hud muni"></div>
  <div class="waffen">${WAFFEN.map((w, i) => `<button data-w="${i}" aria-pressed="${!i}"><img src="bilder/waffe-${pl[ich].fig}-${i}.webp" alt="">${w.name}</button>`).join('')}</div>
  <div class="stick"><i></i></div><button class="tast feuer" aria-label="Schießen"></button><button class="tast sprung">Sprung</button><button class="tast zoom">Zoom</button><button class="tast lad">Laden</button><div class="hud mitte" hidden></div></div>`;
  const box = feld.firstElementChild, $ = q => box.querySelector(q);
  let r;
  try { r = new T.WebGLRenderer({ canvas: $('canvas'), antialias: !handy, powerPreference: 'high-performance' }); }
  catch { feld.innerHTML = '<div class="brettspiel"><p style="padding:20px;text-align:center">Dein Browser kann gerade kein 3D anzeigen. Schließ andere Apps oder probier einen anderen Browser.</p></div>'; return { neu() {}, weg() {} }; }
  let guete = Math.min(devicePixelRatio || 1, handy ? 1.6 : 2), schattenAn = true;
  r.setPixelRatio(guete); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = T.NeutralToneMapping;
  const sz = new T.Scene(); licht(sz, handy, K, mitBoss);
  const cam = new T.PerspectiveCamera(75, 1, 0.05, 160); cam.rotation.order = 'YXZ'; sz.add(cam);
  const park = welt(sz, handy, K, mitBoss), herzen = park.herzen;
  // Alle anderen Figuren; puffer = die letzten Stände, damit sie flüssig laufen
  const andere = pl.map((q, i) => { if (i === ich) return null; const m = mensch(q.fig); m.g.add(schild(q.name)); sz.add(m.g); return { ...m, puffer: [], alt: [0, 0], lauf: 0, fallen: 0, blitzBis: 0 }; });
  const gegner = mitBoss ? null : andere[er];
  const B = mitBoss ? { ...josef(), puffer: [], alt: [0, 0], lauf: 0, fallen: 0, tut: null, seit: 0, wurf: 0, rot: 0 } : null, fliegt = new Map(), ringe = [];
  if (B) { B.g.scale.setScalar(MASS); sz.add(B.g); }
  const ziel = () => (B ? (v.boss.tot ? null : { p: B.g.position, m: MASS }) : gegner.g.visible ? { p: gegner.g.position, m: 1 } : null);
  // Eigene Hände mit Waffe; bei Dilek fliegen die Vögel links und rechts im Bild mit
  const hand = new T.Group(), waffen = WAFFEN.map((_, i) => waffe(pl[ich].fig, i));
  hand.add(haende(pl[ich].fig), ...waffen); hand.scale.setScalar(0.64); cam.add(hand);
  const meineV = pl[ich].fig === 'dilek' ? VOEGEL.map(vogel) : []; meineV.forEach(v => { v.scale.setScalar(0.5); cam.add(v); });
  const strahlen = schein('#ffffff'), glanz = (farbe, g) => { const q = new T.Sprite(new T.SpriteMaterial({ map: strahlen, color: farbe, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); q.scale.setScalar(g); return q; };
  const blitz = glanz('#fff2a8', 0.42); blitz.visible = false; hand.add(blitz); andere.forEach(g => { if (g) { g.blitz = glanz('#fff2a8', 0.7); g.blitz.visible = false; g.hand.add(g.blitz); } });
  cam.traverse(o => { o.castShadow = o.receiveShadow = false; });
  const strich = new T.BoxGeometry(1, 1, 1), krume = new T.BoxGeometry(0.08, 0.08, 0.08), stoffe = {}, stoffVon = (f, hell) => (stoffe[f + hell] ||= hell ? new T.MeshBasicMaterial({ color: f, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }) : new T.MeshLambertMaterial({ color: f, emissive: f, emissiveIntensity: 0.25 }));

  const p = { x: 0, y: 0, z: 0, vy: 0, boden: true }; let yaw = 0, pitch = 0, leben = 0, w = 0, bereitAb = 0, ladenBis = 0, zoom = false, schritt = 0, rueck = 0, v = null, tot = false, hp = LEBEN, gesendet = 0, blitzBis = 0, meldBis = 0;
  let hx = 0.2, zieh = 0, wippe = [0, 0], wAlt = [0, 0], bebt = 0, bilder = 0, summe = 0; const muni = WAFFEN.map(x => x.magazin), spuren = [], teile = [], tasten = new Set();
  let feuer = false, warFeuer = false, stick = null, blick = null, mx = 0, mz = 0, rf, vor = 0;

  const meld = (t, d = 2200) => { $('.meldung').textContent = t; meldBis = performance.now() + d; };
  const nimm = i => { if (i === w) return; w = i; ladenBis = 0; zoom = false; zieh = 1; bereitAb = Math.max(bereitAb, performance.now() + 250); hud(); };
  const lade = () => { if (!ladenBis && muni[w] < WAFFEN[w].magazin) { ladenBis = performance.now() + WAFFEN[w].laden * 1000; api.ton('laden'); hud(); } };
  function hud() {
    $('.muni').textContent = ladenBis ? 'Lädt …' : `${muni[w]} / ${WAFFEN[w].magazin}`; $('.leben i').style.width = hp + '%'; $('.leben i').style.background = hp > 50 ? '#4fd06e' : hp > 25 ? '#ffd33d' : '#ff5a5f';
    box.querySelectorAll('[data-w]').forEach((b, i) => b.setAttribute('aria-pressed', i === w)); waffen.forEach((g, i) => { g.visible = i === w; }); blitz.position.set(0, 0.03, MUENDUNG[pl[ich].fig][w] - 0.03); blitz.material.color.set(WAFFEN[w].farbe);
  }
  function spur(von, ri, d, farbe, dick = 0.022) {
    const e = von.map((q, k) => q + ri[k] * d), m = new T.Mesh(strich, stoffVon(farbe, true)); m.scale.set(dick, dick, d); m.position.set(...von.map((q, k) => (q + e[k]) / 2)); m.lookAt(...e); sz.add(m); spuren.push({ m, t: 0.09, d: dick });
    const g = glanz(farbe, 0.45); g.position.set(...e); sz.add(g); spuren.push({ m: g, t: 0.12, glanz: true }); return e;
  }
  function splitter(o, farbe, n, wucht = 4) { for (let i = 0; i < n; i++) { const m = new T.Mesh(krume, stoffVon(farbe, false)); m.position.set(...o); m.scale.setScalar(0.5 + Math.random()); sz.add(m); teile.push({ m, v: [(Math.random() - 0.5) * wucht, Math.random() * wucht, (Math.random() - 0.5) * wucht], t: 0.55 }); } }

  /* Schadenszahl, die am Treffer aufsteigt */
  function zahlZeigen(e) { const d = document.createElement('div'); d.className = 'hud schaden' + (e.kopf ? ' kopfschuss' : ''); d.textContent = e.menge; d.style.left = 50 + (Math.random() - 0.5) * 14 + '%'; box.append(d); setTimeout(() => d.remove(), 650); }

  function schiess(jetzt) {
    const a = WAFFEN[w];
    if (jetzt < bereitAb || ladenBis) return;
    if (!muni[w]) return lade();
    muni[w]--; bereitAb = jetzt + a.takt * 1000; rueck = 1; blitzBis = jetzt + 45; api.ton('w' + w); blitz.material.rotation = Math.random() * 6;
    const o = [p.x, p.y + AUGE, p.z], Z = ziel(), geg = Z && Z.p.toArray();
    let ry = yaw, rp = pitch;
    if (handy && !tot && Z) { // kleine Zielhilfe auf dem Handy
      const d = [geg[0] - o[0], geg[1] + Z.m - o[1], geg[2] - o[2]], ab = Math.hypot(...d), ty = Math.atan2(-d[0], -d[2]), tp = Math.asin(d[1] / ab), dy = Math.atan2(Math.sin(ty - yaw), Math.cos(ty - yaw)), dp = tp - pitch;
      if (Math.hypot(dy, dp) < 0.09 && strahl(o, d.map(q => q / ab), K, ab) >= ab - 0.1) { ry += dy * 0.75; rp += dp * 0.75; }
    }
    let n = 0, kopfT = false; const start = blitz.getWorldPosition(new T.Vector3()).toArray();
    for (let i = 0; i < a.kugeln; i++) {
      const st = a.streu * (zoom ? 0.4 : 1), ri = richtung(ry + (Math.random() - 0.5) * 2 * st, rp + (Math.random() - 0.5) * 2 * st), wand = strahl(o, ri, K), h = Z && treffer(o, ri, geg, Z.m), t = h && h.t < wand;
      if (t) { n++; kopfT ||= h.kopf; }
      const e = o.map((q, k) => q + ri[k] * (t ? h.t : wand)), v = e.map((q, k) => q - start[k]), l = Math.hypot(...v) || 1; spur(start, v.map(q => q / l), l, a.farbe, w === 2 ? 0.045 : 0.02); splitter(e, t ? a.farbe : '#e9e2c8', t ? 4 : 2);
    }
    api.zug({ tu: 'schuss', w, r: richtung(ry, rp).map(q => +q.toFixed(4)), n, kopf: kopfT && a.kugeln === 1 });
    pitch = Math.min(1.5, pitch + [0.005, 0.035, 0.03][w]);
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
  /* Leicht verzögert zeichnen, damit alles flüssig läuft: Stand zwischen zwei Meldungen */
  function mische(g, t, dt) {
    const f = g.puffer, z = t - 110; while (f.length > 2 && f[1].t < z) f.shift();
    if (!f.length) return null;
    const a = f[0], b = f[1] || a, k = b.t > a.t ? Math.max(0, Math.min(1, (z - a.t) / (b.t - a.t))) : 1, q = a.l === b.l ? k : 1, m = i => a.p[i] + (b.p[i] - a.p[i]) * q;
    const x = m(0), y = m(2); g.g.position.set(x, m(1), y); g.g.rotation.order = 'YXZ'; g.g.rotation.y = a.p[3] + Math.atan2(Math.sin(b.p[3] - a.p[3]), Math.cos(b.p[3] - a.p[3])) * q;
    const v1 = Math.hypot(x - g.alt[0], y - g.alt[1]); g.alt = [x, y]; return { b, weg: v1 < 1 ? v1 : 0, laeuft: v1 < 1 && v1 / (dt || 1) > 0.4, neigung: m(4) };
  }
  function zeichne(g, i, t, s, dt) {
    const q = mische(g, t, dt); if (!q) return;
    const { b, neigung } = q; g.lauf += q.weg * 3.2; const sw = q.laeuft ? Math.sin(g.lauf) * 0.75 : 0; g.b[0].rotation.x = sw; g.b[1].rotation.x = -sw; g.k.rotation.x = neigung * 0.7;
    g.oben.rotation.x = neigung; g.oben.position.y = 1.2 + Math.abs(sw) * 0.02; g.hand.children.forEach((c, k) => { if (k < 3) c.visible = k === b.w; }); g.blitz.visible = t < g.blitzBis; g.blitz.position.set(0, 0.03, MUENDUNG[pl[i].fig][b.w] || -0.4); g.blitz.material.color.set(WA[i][b.w].farbe);
    g.fallen = b.tot ? Math.min(1, g.fallen + dt * 3.2) : 0; g.g.rotation.x = g.fallen * 1.5; g.g.visible = g.fallen < 1 && (!b.sch || Math.floor(s * 8) % 2 === 0); flattern(g.v, s, [[0.72, 1.55, -0.05], [-0.75, 1.85, 0.1], [-0.62, 1.2, 0.3]]);
  }
  function boss(t, s, dt) {
    const q = mische(B, t, dt); if (!q) return;
    B.lauf += q.weg * 1.3; B.seit += dt; const sw = q.laeuft ? Math.sin(B.lauf) * 0.6 : 0, zu = (o, w, k) => { o.rotation.x += (w - o.rotation.x) * Math.min(1, dt * k); };
    B.b[0].rotation.x = sw; B.b[1].rotation.x = -sw; B.g.position.y += Math.abs(sw) * 0.08;
    // Arme: ausholen, werfen, beide Hände hoch für Regen und Stampfen
    const tut = v.boss.tut, hoch = tut === 'regen' || tut === 'stampf', wirft = t < B.wurf;
    zu(B.arme[1], hoch ? 2.9 : tut ? -2.4 + 5.1 : wirft ? 0.9 : -sw * 0.8, wirft ? 26 : 9); zu(B.arme[0], hoch ? 2.9 : tut ? 0.7 : sw * 0.8, 9); B.tast.visible = !wirft;
    if (tut === 'stampf') B.g.position.y += Math.sin(Math.min(1, B.seit / 0.85) * Math.PI) * 1.6;
    B.k.rotation.set(tut ? 0.25 : 0, 0, Math.sin(s * 2) * 0.05); B.rot = Math.max(0, B.rot - dt * 6); B.g.traverse(o => { if (o.material?.emissive && o.material !== B.tast.children[0].material) o.material.emissive.setRGB(B.rot * 0.45 + (v.boss.phase === 2 ? 0.08 + Math.sin(s * 9) * 0.06 : 0), 0, 0); });
    if (v.boss.tot) { B.fallen = Math.min(1, B.fallen + dt * 0.9); B.g.rotation.x = -B.fallen * B.fallen * 1.5; if (Math.random() < 0.4) splitter([B.alt[0] + (Math.random() - 0.5) * 3, 1 + Math.random() * 3, B.alt[1] + (Math.random() - 0.5) * 3], ['#ffd33d', '#ffffff', '#ff3b30'][Math.floor(Math.random() * 3)], 2, 6); }
    for (const w of fliegt.values()) { w.v[1] -= FALL * dt; ['x', 'y', 'z'].forEach((a, i) => { w.p[i] += w.v[i] * dt; w.m.position[a] += (w.p[i] - w.m.position[a]) * Math.min(1, dt * 18); }); w.m.position.y = Math.max(0.1, w.m.position.y); w.m.rotation.x += dt * 9; w.m.rotation.y += dt * 5; if (w.kreis) w.kreis.scale.setScalar(Math.max(0.3, 1.25 - w.p[1] / 22)); }
    for (let i = ringe.length; i--;) { const q = ringe[i]; q.t += dt; q.m.scale.set(1 + q.t * 13, 1, 1 + q.t * 13); q.m.material.opacity = Math.max(0, 0.8 - q.t * 1.7); if (q.t > 0.5) { sz.remove(q.m); q.m.material.dispose(); ringe.splice(i, 1); } }
  }
  const kreisForm = new T.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), kreisStoff = new T.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: 0.45, depthWrite: false }), ringForm = T.mergeGeometries([[0, 1, 1], [0, -1, 1], [1, 0, 0], [-1, 0, 0]].map(([x, z, q]) => new T.BoxGeometry(q ? 0.86 : 0.14, 0.25, q ? 0.14 : 0.86).translate(x * 0.43, 0.1, z * 0.43)));
  function wuerfe(liste) {
    const da = new Set();
    for (const [id, x, y, z, a, b, c, regen] of liste) {
      da.add(id); let w = fliegt.get(id);
      if (!w) { const m = tastatur(); m.scale.setScalar(1.35); m.position.set(x, y, z); sz.add(m); w = { m }; if (regen) { w.kreis = new T.Mesh(kreisForm, kreisStoff); w.kreis.position.set(x, boden(x, z) + 0.04, z); sz.add(w.kreis); } fliegt.set(id, w); }
      w.p = [x, y, z]; w.v = [a, b, c];
    }
    for (const [id, w] of fliegt) if (!da.has(id)) { fliegt.delete(id); sz.remove(w.m); if (w.kreis) sz.remove(w.kreis); const o = w.m.position.toArray(); splitter(o, '#eef2f7', 7, 5); splitter(o, '#23262f', 4, 4); splitter(o, '#ff3b30', 1, 5); const n = Math.hypot(o[0] - p.x, o[2] - p.z); if (n < 14) api.ton('tasten'); }
  }
  const boden = (x, z) => K.boxen.reduce((h, b) => (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 < 4.5 ? Math.max(h, b.y1) : h), 0);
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
      bewege(p, (a * cs + b * sn) * tempo * dt, (b * cs - a * sn) * tempo * dt, dt, K);
      if (p.boden) schritt += Math.min(1, l) * dt * 10;
      if (ladenBis && t > ladenBis) { muni[w] = WAFFEN[w].magazin; ladenBis = 0; hud(); }
      if (feuer && (WAFFEN[w].auto || !warFeuer || t > bereitAb + 60)) schiess(t); warFeuer = feuer;
      if (t - gesendet > 50) { gesendet = t; api.zug({ tu: 'pos', l: leben, w, p: [p.x, p.y, p.z, yaw, pitch].map(q => +q.toFixed(3)) }); }
    }
    bebt = Math.max(0, bebt - dt * 1.6); cam.position.set(p.x + (Math.random() - 0.5) * bebt * 0.2, p.y + (tot ? 0.4 : AUGE) + Math.sin(schritt * 1.6) * 0.03 + (Math.random() - 0.5) * bebt * 0.25, p.z); cam.rotation.set(pitch, yaw, tot ? 0.5 : 0);
    const fov = (cam.aspect < 1 ? 88 : 72) / (zoom ? WAFFEN[w].zoom : 1); if (Math.abs(cam.fov - fov) > 0.1) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 14); cam.updateProjectionMatrix(); }
    rueck = Math.max(0, rueck - dt * 7);
    const schmal = Math.min(1, cam.aspect * 0.75); hand.visible = !tot && !(zoom && w === 2);
    zieh = Math.max(0, zieh - dt * 5); wippe[0] += ((yaw - wAlt[0]) * 0.9 - wippe[0]) * Math.min(1, dt * 9); wippe[1] += ((pitch - wAlt[1]) * 0.9 - wippe[1]) * Math.min(1, dt * 9); wAlt = [yaw, pitch]; const q0 = Math.max(-0.12, Math.min(0.12, wippe[0])), q1 = Math.max(-0.1, Math.min(0.1, wippe[1])), lad = ladenBis ? Math.sin(Math.min(1, Math.max(0, 1 - (ladenBis - t) / (WAFFEN[w].laden * 1000))) * Math.PI) : 0;
    const zx = zoom ? 0.05 : 0.235 * schmal; hx += (zx - hx) * Math.min(1, dt * 14);
    hand.position.set(hx + q0 + Math.cos(schritt * 0.8) * 0.006, -0.19 + Math.sin(schritt * 1.6) * 0.009 - lad * 0.1 - zieh * 0.3 - q1, -0.42 + rueck * [0.035, 0.1, 0.12][w]); hand.rotation.set(rueck * [0.05, 0.2, 0.16][w] - lad * 0.5 - zieh * 0.9, q0 * 0.8 + 0.04, lad * 0.6 - q0); blitz.visible = t < blitzBis;
    flattern(meineV, s, [[-0.68 * schmal, 0.32, -1.3], [0.7 * schmal, 0.43, -1.4], [-0.74 * schmal, -0.1, -1.25]]); meineV.forEach(q => { q.visible = !zoom && !tot; });
    andere.forEach((g, i) => { if (g) zeichne(g, i, t, s, dt); }); if (B) boss(t, s, dt);
    herzen.forEach((h, i) => { h.visible = v.herz[i]; h.rotation.y = s * 1.6; }); park.beweg(s);
    for (let i = spuren.length; i--;) if ((spuren[i].t -= dt) <= 0) { const { m, glanz: g } = spuren[i]; sz.remove(m); if (g) m.material.dispose(); spuren.splice(i, 1); } else if (!spuren[i].glanz) spuren[i].m.scale.x = spuren[i].m.scale.y = spuren[i].d * spuren[i].t / 0.09;
    for (let i = teile.length; i--;) { const q = teile[i]; q.t -= dt; q.v[1] -= 12 * dt; q.m.position.x += q.v[0] * dt; q.m.position.y += q.v[1] * dt; q.m.position.z += q.v[2] * dt; if (q.m.position.y < 0.03) { q.m.position.y = 0.03; q.v = [0, 0, 0]; } if (q.t <= 0) { sz.remove(q.m); teile.splice(i, 1); } }
    if (meldBis && t > meldBis) { meldBis = 0; $('.meldung').textContent = ''; }
    // Läuft es nicht flüssig, wird die Auflösung von selbst kleiner
    bilder++; summe += dt; if (summe > 2) { const fps = bilder / summe; bilder = summe = 0; if (fps < 38 && !document.hidden) { if (guete > 0.8) { guete = Math.max(0.75, guete * 0.82); r.setPixelRatio(guete); groesse(); } else schattenAn = false; } }
    if (schattenAn && (!handy || bilder % 2 === 0)) r.shadowMap.needsUpdate = true;
    r.render(sz, cam);
  }
  rf = requestAnimationFrame(bild);
  if (!v) meld((mitBoss ? 'Besiegt Josef! ' : '') + (handy ? 'Links laufen, rechts zielen' : 'Klick ins Bild, dann WASD und Maus'), 4500);
  return {
    ohneLeiste: true,
    neu(n) {
      v = n; const m = v.sp[ich], jetzt = performance.now();
      if (m.l !== leben) { leben = m.l; [p.x, p.y, p.z, yaw] = m.p; pitch = 0; p.vy = 0; p.boden = true; WAFFEN.forEach((x, i) => { muni[i] = x.magazin; }); ladenBis = 0; zoom = false; }
      andere.forEach((o, i) => { if (!o) return; const g = v.sp[i]; o.puffer.push({ t: jetzt, p: g.p, l: g.l, w: g.w, tot: g.tot > 0, sch: g.sch }); if (o.puffer.length > 30) o.puffer.shift(); });
      if (B) { B.puffer.push({ t: jetzt, p: v.boss.p, l: 0 }); if (B.puffer.length > 30) B.puffer.shift(); wuerfe(v.wurf); $('.bossbalken i').style.width = v.boss.hp / v.boss.max * 100 + '%'; }
      tot = m.tot > 0; hp = m.hp;
      const mi = $('.mitte'); mi.hidden = !tot; if (tot) mi.textContent = m.tot > 99 ? (pl.length > 1 ? 'Keine Leben mehr. Die anderen kämpfen weiter!' : 'Josef war stärker …') : `Weiter in ${Math.ceil(m.tot)} …`;
      if (B) $('#p0').innerHTML = [0, 1, 2].map(i => `<span class="lp ${i < m.rest ? '' : 'leer'}"></span>`).join(''); else { $('#p0').textContent = m.k; $('#p1').textContent = v.sp[er].k; } $('time').textContent = `${Math.floor(v.zeit / 60)}:${String(v.zeit % 60).padStart(2, '0')}`;
      for (const e of v.ev) {
        if (e.e === 'schuss' && e.i !== ich) { const q = v.sp[e.i].p, x = [q[0], q[1] + 1.1, q[2]], G = WA[e.i][e.w]; for (let k = 0; k < Math.min(4, G.kugeln); k++) splitter(spur(x, k ? e.r.map(q => q + (Math.random() - 0.5) * G.streu * 2) : e.r, e.d, G.farbe, e.w === 2 ? 0.05 : 0.026), '#e9e2c8', 1); andere[e.i].blitzBis = jetzt + 50; api.ton('fern'); }
        if (e.e === 'treffer' && e.von === ich) { $('.kreuz').classList.add('t'); setTimeout(() => $('.kreuz')?.classList.remove('t'), 110); api.ton('hit'); zahlZeigen(e); }
        if (e.e === 'treffer' && e.an === -1) B.rot = 1;
        if (e.e === 'treffer' && e.an === ich) { $('.rot').classList.add('da'); setTimeout(() => $('.rot')?.classList.remove('da'), 90); api.ton('aua'); navigator.vibrate?.(40); if (B) bebt = 1; }
        if (e.e === 'josef') { B.seit = 0; if (e.art === 'regen') { meld('Tastatur-Regen! Weg von den roten Feldern!'); api.ton('warnung'); } if (e.art === 'stampf') { meld('Josef stampft – spring!', 1200); api.ton('warnung'); } if (e.art === 'wurf' || e.art === 'faecher') setTimeout(() => { if (B) { B.wurf = performance.now() + 260; api.ton('schwung'); } }, e.art === 'wurf' ? 500 : 650); }
        if (e.e === 'stampf') { const r1 = new T.Mesh(ringForm, new T.MeshBasicMaterial({ color: '#ffd33d', transparent: true })); r1.position.set(...e.p); sz.add(r1); ringe.push({ m: r1, t: 0 }); bebt = 1.6; api.ton('boom'); splitter([e.p[0], 0.3, e.p[2]], '#a7a9ae', 14, 8); }
        if (e.e === 'tot') {
          const wo = e.an === -1 ? v.boss.p : v.sp[e.an].p;
          if (B) { if (e.an === -1) { meld('Josef ist besiegt!', 5000); api.ton('boom'); } else { meld(e.an === ich ? 'Autsch, eine Tastatur!' : `${pl[e.an].name} ist umgefallen`); } } else { meld(e.von === ich ? (e.kopf ? 'Kopftreffer! Punkt für dich' : 'Punkt für dich!') : `Punkt für ${pl[er].name}`); if (e.von === ich) api.ton('paar'); }
          splitter([wo[0], wo[1] + 1, wo[2]], e.an === -1 ? '#ffd33d' : FIG[pl[e.an].fig].top, 16, 6); splitter([wo[0], wo[1] + 1.2, wo[2]], e.von < 0 ? '#eef2f7' : WA[e.von][0].farbe, 12, 7);
        }
        if (e.e === 'herz' && e.i === ich) { api.ton('herz'); meld('+40 Leben'); }
      }
      if (api.raum().status === 'ende' || !B && v.sp.some(q => q.k >= 10)) { if (document.pointerLockElement === box) document.exitPointerLock(); }
      hud();
    },
    weg() {
      cancelAnimationFrame(rf); beob.disconnect(); if (document.pointerLockElement === box) document.exitPointerLock();
      removeEventListener('pointermove', zieht); removeEventListener('pointerup', hoch); removeEventListener('pointercancel', hoch); removeEventListener('keydown', taste); removeEventListener('keyup', taste); removeEventListener('blur', los);
      sz.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); } }); r.dispose(); r.forceContextLoss();
    }
  };
}
