/* 3D-Arena: Darstellung, Steuerung, eigene Bewegung. Die Regeln stehen in regeln/arena.js. */
import * as T from '../vendor/three.js';
import { FIG, kopf } from '../figuren.js';
import { ARSENAL, AUGE, LEBEN, bewege, strahl, treffer, richtung } from '../regeln/arena.js';
import { mensch, haende, vogel, waffe, flattern, MUENDUNG } from './modelle.js';
import { welt, schein } from './welt.js';
import { VOEGEL } from '../figuren.js';
if (!document.getElementById('arenacss')) { const l = document.createElement('link'); l.id = 'arenacss'; l.rel = 'stylesheet'; l.href = 'spiele/arena.css'; document.head.append(l); await new Promise(r => { l.onload = l.onerror = r; }); }

function schild(name) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
  x.font = '600 34px Fredoka'; const w = Math.min(244, x.measureText(name).width + 34); x.fillStyle = '#17324ac0'; x.beginPath(); x.roundRect(128 - w / 2, 8, w, 48, 24); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(name, 128, 44, 220);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, toneMapped: false })); s.scale.set(1, 0.25, 1); s.position.y = 2.32; return s;
}

export default function (feld, api) {
  const ich = api.ich, er = 1 - ich, pl = api.raum().plaetze, handy = matchMedia('(pointer:coarse)').matches;
  const WAFFEN = ARSENAL[pl[ich].fig], GW = ARSENAL[pl[er].fig];
  feld.innerHTML = `<div class="arena ${handy ? '' : 'maus'}"><canvas></canvas><div class="hud rot"></div><div class="hud kreuz"></div>
  <div class="hud punkte">${kopf(pl[ich].fig)}<b id="p0">0</b><time></time><b id="p1">0</b>${kopf(pl[er].fig)}</div><div class="hud meldung"></div>
  <div class="hud leben"><div><i></i></div></div><div class="hud muni"></div>
  <div class="waffen">${WAFFEN.map((w, i) => `<button data-w="${i}" aria-pressed="${!i}"><img src="bilder/waffe-${pl[ich].fig}-${i}.webp" alt="">${w.name}</button>`).join('')}</div>
  <div class="stick"><i></i></div><button class="tast feuer" aria-label="Schießen"></button><button class="tast sprung">Sprung</button><button class="tast zoom">Zoom</button><button class="tast lad">Laden</button><div class="hud mitte" hidden></div></div>`;
  const box = feld.firstElementChild, $ = q => box.querySelector(q);
  let r;
  try { r = new T.WebGLRenderer({ canvas: $('canvas'), antialias: !handy, powerPreference: 'high-performance' }); }
  catch { feld.innerHTML = '<div class="brettspiel"><p style="padding:20px;text-align:center">Dein Browser kann gerade kein 3D anzeigen. Schließ andere Apps oder probier einen anderen Browser.</p></div>'; return { neu() {}, weg() {} }; }
  let guete = Math.min(devicePixelRatio || 1, handy ? 1.6 : 2), schattenAn = true;
  r.setPixelRatio(guete); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = T.NeutralToneMapping;
  const sz = new T.Scene(); sz.fog = new T.Fog('#cfeaff', 30, 95);
  const cam = new T.PerspectiveCamera(75, 1, 0.05, 120); cam.rotation.order = 'YXZ'; sz.add(cam);
  sz.add(new T.HemisphereLight('#dff1ff', '#87a06a', 1.7));
  const sonne = new T.DirectionalLight('#fff0cf', 2.9); sonne.position.set(16, 25, 10.4); sonne.castShadow = true; sonne.shadow.mapSize.setScalar(handy ? 1536 : 2048); Object.assign(sonne.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 70 }); sonne.shadow.bias = -0.0008; sonne.shadow.normalBias = 0.04; sz.add(sonne);
  const park = welt(sz, handy), herzen = park.herzen;
  const gegner = mensch(pl[er].fig); gegner.g.add(schild(pl[er].name)); sz.add(gegner.g);
  // Eigene Hände mit Waffe; bei Dilek fliegen die Vögel links und rechts im Bild mit
  const hand = new T.Group(), waffen = WAFFEN.map((_, i) => waffe(pl[ich].fig, i));
  hand.add(haende(pl[ich].fig), ...waffen); hand.scale.setScalar(0.64); cam.add(hand);
  const meineV = pl[ich].fig === 'dilek' ? VOEGEL.map(vogel) : []; meineV.forEach(v => { v.scale.setScalar(0.5); cam.add(v); });
  const strahlen = schein('#ffffff'), glanz = (farbe, g) => { const q = new T.Sprite(new T.SpriteMaterial({ map: strahlen, color: farbe, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); q.scale.setScalar(g); return q; };
  const blitz = glanz('#fff2a8', 0.42), blitzG = glanz('#fff2a8', 0.7); blitz.visible = blitzG.visible = false; hand.add(blitz); gegner.hand.add(blitzG);
  cam.traverse(o => { o.castShadow = o.receiveShadow = false; });
  const strich = new T.BoxGeometry(1, 1, 1), krume = new T.IcosahedronGeometry(0.045), stoffe = {}, stoffVon = (f, hell) => (stoffe[f + hell] ||= hell ? new T.MeshBasicMaterial({ color: f, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }) : new T.MeshLambertMaterial({ color: f, emissive: f, emissiveIntensity: 0.25 }));

  const p = { x: 0, y: 0, z: 0, vy: 0, boden: true }; let yaw = 0, pitch = 0, leben = 0, w = 0, bereitAb = 0, ladenBis = 0, zoom = false, schritt = 0, rueck = 0, v = null, tot = false, hp = LEBEN, gesendet = 0, blitzBis = 0, meldBis = 0;
  let hx = 0.2, zieh = 0, wippe = [0, 0], wAlt = [0, 0], fallen = 0, blitzGBis = 0, bilder = 0, summe = 0; const muni = WAFFEN.map(x => x.magazin), puffer = [], spuren = [], teile = [], tasten = new Set();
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

  function schiess(jetzt) {
    const a = WAFFEN[w];
    if (jetzt < bereitAb || ladenBis) return;
    if (!muni[w]) return lade();
    muni[w]--; bereitAb = jetzt + a.takt * 1000; rueck = 1; blitzBis = jetzt + 45; api.ton('w' + w); blitz.material.rotation = Math.random() * 6;
    const o = [p.x, p.y + AUGE, p.z], ziel = gegner.g.position, geg = [ziel.x, ziel.y, ziel.z];
    let ry = yaw, rp = pitch;
    if (handy && !tot && gegner.g.visible) { // kleine Zielhilfe auf dem Handy
      const d = [geg[0] - o[0], geg[1] + 1 - o[1], geg[2] - o[2]], ab = Math.hypot(...d), ty = Math.atan2(-d[0], -d[2]), tp = Math.asin(d[1] / ab), dy = Math.atan2(Math.sin(ty - yaw), Math.cos(ty - yaw)), dp = tp - pitch;
      if (Math.hypot(dy, dp) < 0.09 && strahl(o, d.map(q => q / ab), ab) >= ab - 0.1) { ry += dy * 0.75; rp += dp * 0.75; }
    }
    let n = 0, kopfT = false; const start = blitz.getWorldPosition(new T.Vector3()).toArray();
    for (let i = 0; i < a.kugeln; i++) {
      const st = a.streu * (zoom ? 0.4 : 1), ri = richtung(ry + (Math.random() - 0.5) * 2 * st, rp + (Math.random() - 0.5) * 2 * st), wand = strahl(o, ri), h = gegner.g.visible && treffer(o, ri, geg), t = h && h.t < wand;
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
    zieh = Math.max(0, zieh - dt * 5); wippe[0] += ((yaw - wAlt[0]) * 0.9 - wippe[0]) * Math.min(1, dt * 9); wippe[1] += ((pitch - wAlt[1]) * 0.9 - wippe[1]) * Math.min(1, dt * 9); wAlt = [yaw, pitch]; const q0 = Math.max(-0.12, Math.min(0.12, wippe[0])), q1 = Math.max(-0.1, Math.min(0.1, wippe[1])), lad = ladenBis ? Math.sin(Math.min(1, Math.max(0, 1 - (ladenBis - t) / (WAFFEN[w].laden * 1000))) * Math.PI) : 0;
    const zx = zoom ? 0.05 : 0.235 * schmal; hx += (zx - hx) * Math.min(1, dt * 14);
    hand.position.set(hx + q0 + Math.cos(schritt * 0.8) * 0.006, -0.19 + Math.sin(schritt * 1.6) * 0.009 - lad * 0.1 - zieh * 0.3 - q1, -0.42 + rueck * [0.035, 0.1, 0.12][w]); hand.rotation.set(rueck * [0.05, 0.2, 0.16][w] - lad * 0.5 - zieh * 0.9, q0 * 0.8 + 0.04, lad * 0.6 - q0); blitz.visible = t < blitzBis;
    flattern(meineV, s, [[-0.68 * schmal, 0.32, -1.3], [0.7 * schmal, 0.43, -1.4], [-0.74 * schmal, -0.1, -1.25]]); meineV.forEach(q => { q.visible = !zoom && !tot; });
    // Gegner leicht verzögert zeichnen, damit er flüssig läuft
    const z = t - 110; while (puffer.length > 2 && puffer[1].t < z) puffer.shift();
    if (puffer.length) {
      const a = puffer[0], b = puffer[1] || a, k = b.t > a.t ? Math.max(0, Math.min(1, (z - a.t) / (b.t - a.t))) : 1, q = a.l === b.l ? k : 1, m = i => a.p[i] + (b.p[i] - a.p[i]) * q;
      const x = m(0), y = m(1), zz = m(2), dw = Math.atan2(Math.sin(b.p[3] - a.p[3]), Math.cos(b.p[3] - a.p[3])), G = gegner.g; G.position.set(x, y, zz); G.rotation.y = a.p[3] + dw * q;
      const v1 = Math.hypot(x - gAlt[0], zz - gAlt[1]); gAlt = [x, zz]; if (v1 < 1) lauf += v1 * 3.2; const sw = v1 / (dt || 1) > 0.4 ? Math.sin(lauf) * 0.75 : 0;
      gegner.b[0].rotation.x = sw; gegner.b[1].rotation.x = -sw; const pi = m(4); gegner.k.rotation.x = pi * 0.7;
      gegner.oben.rotation.x = pi; gegner.oben.position.y = 1.2 + Math.abs(sw) * 0.02; gegner.hand.children.forEach((c, i) => { if (i < 3) c.visible = i === b.w; }); blitzG.visible = t < blitzGBis; blitzG.position.set(0, 0.03, MUENDUNG[pl[er].fig][b.w] || -0.4); blitzG.material.color.set(GW[b.w].farbe);
      fallen = b.tot ? Math.min(1, fallen + dt * 3.2) : 0; G.rotation.order = 'YXZ'; G.rotation.x = fallen * 1.5; G.visible = fallen < 1 && (!b.sch || Math.floor(s * 8) % 2 === 0); flattern(gegner.v, s, [[0.72, 1.55, -0.05], [-0.75, 1.85, 0.1], [-0.62, 1.2, 0.3]]);
    }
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
        if (e.e === 'schuss' && e.i === er) { const [x, y, z] = [g.p[0], g.p[1] + 1.1, g.p[2]]; const G = GW[e.w]; for (let k = 0; k < Math.min(4, G.kugeln); k++) splitter(spur([x, y, z], k ? e.r.map(q => q + (Math.random() - 0.5) * G.streu * 2) : e.r, e.d, G.farbe, e.w === 2 ? 0.05 : 0.026), '#e9e2c8', 1); blitzGBis = performance.now() + 50; api.ton('fern'); }
        if (e.e === 'treffer' && e.an === er) { $('.kreuz').classList.add('t'); setTimeout(() => $('.kreuz')?.classList.remove('t'), 110); api.ton('hit'); }
        if (e.e === 'treffer' && e.an === ich) { $('.rot').classList.add('da'); setTimeout(() => $('.rot')?.classList.remove('da'), 90); api.ton('aua'); navigator.vibrate?.(40); }
        if (e.e === 'tot') { meld(e.von === ich ? (e.kopf ? 'Kopftreffer! Punkt für dich' : 'Punkt für dich!') : `Punkt für ${pl[er].name}`); if (e.von === ich) api.ton('paar'); const o = e.an === er ? g.p : m.p; splitter([o[0], o[1] + 1, o[2]], FIG[pl[e.an].fig].top, 16, 6); splitter([o[0], o[1] + 1.2, o[2]], (e.von === ich ? WAFFEN : GW)[0].farbe, 12, 7); }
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
