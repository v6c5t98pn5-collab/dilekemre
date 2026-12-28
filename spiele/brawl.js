/* Federkampf: Darstellung, Steuerung, Fernseher und Handy-Controller. Die Regeln stehen in regeln/brawl.js. */
import { BUEHNEN, KINO, T, angriff } from '../regeln/brawl.js';
import { GEIST, KONTUR, geist, kaempfer, kopf, mix } from './brawlfigur.js';
import { buehne, kinoBild, schrift } from './brawlwelt.js';
if (!document.getElementById('brawlcss')) { const l = document.createElement('link'); l.id = 'brawlcss'; l.rel = 'stylesheet'; l.href = 'spiele/brawl.css'; document.head.append(l); await new Promise(r => { l.onload = l.onerror = r; }); }
await Promise.race([document.fonts.load('700 20px Fredoka'), new Promise(r => setTimeout(r, 2500))]).catch(() => {});

const LP = '<span class="lp"></span>', S = Math.sin, C = Math.cos, FARBEN = ['#ff5a5f', '#3d9bff', '#ffd33d', '#4fd06e'];
/* Schaden färbt wie im Vorbild: weiß, gelb, orange, rot, dunkelrot */
const STUFEN = [[0, '#ffffff'], [55, '#ffe56b'], [110, '#ff9d2e'], [165, '#f0352b'], [230, '#8c0f1e'], [400, '#3a0610']];
export function schadenFarbe(d) { let i = 1; while (i < STUFEN.length - 1 && d > STUFEN[i][0]) i++; const [a, f] = STUFEN[i - 1], [b, g] = STUFEN[i]; return mix(f, g, Math.max(0, Math.min(1, (d - a) / (b - a)))); }
const portrait = (id, n) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.translate(n * 0.46, n * 0.54); x.scale(n / 58, n / 58); kopf(x, id, { wut: 0.6 }); return c; };
const KNOPF = [['leicht', 'Leicht', 'faust'], ['stark', 'Spezial', 'vogel'], ['sprung', 'Sprung', 'hoch'], ['weich', 'Ausweichen', 'dash'], ['wurf', 'Werfen', 'wurf']];
const BILD = { faust: '<path d="M7 11V7a2 2 0 0 1 4 0V6a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v7a6 6 0 0 1-6 6h-1a7 7 0 0 1-6-4l-2-4a2 2 0 0 1 3-1z"/>', vogel: '<path d="M3 13c5 0 6-8 12-8 1 0 2 .6 2.500 1.500L21 8l-3 1.500C18 16 13 19 7 19l3-3c-3 0-5-1-7-3z"/>', hoch: '<path d="M5 14l7-7 7 7M5 20l7-7 7 7"/>', dash: '<path d="M5 6l6 6-6 6M12 6l6 6-6 6"/>', wurf: '<path d="M4 20L18 6M10 5l9-1-1 9"/>' };

/* Tasten sammeln und nur Änderungen senden */
function eingabe(api) {
  const quelle = { touch: 0, tasten: 0, pad: 0 }; let alt = 0;
  return { setze(q, k) { quelle[q] = k; const n = quelle.touch | quelle.tasten | quelle.pad; if (n !== alt) { alt = n; api.zug({ tu: 'k', k: n }); } }, von: q => quelle[q] };
}
/* Stick links, fünf Knöpfe rechts; auch als Controller für den Fernseher */
function touch(box, ein) {
  const pad = document.createElement('div'); pad.className = 'bpad'; pad.innerHTML = `<div class="bstick"><i></i></div><div class="bknoepfe">${KNOPF.map(([n, t, b]) => `<button data-t="${n}" class="k-${n}" aria-label="${t}"><svg viewBox="0 0 24 24">${BILD[b]}</svg><span>${t}</span></button>`).join('')}</div>`; box.append(pad);
  const st = pad.querySelector('.bstick'), kn = st.firstElementChild; let stick = null, richtung = 0, knoepfe = 0; const finger = new Map(), los = () => ein.setze('touch', richtung | knoepfe);
  const rechne = () => { knoepfe = 0; for (const b of finger.values()) if (b) knoepfe |= T[b.dataset.t]; pad.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('an', !!(knoepfe & T[b.dataset.t]))); los(); };
  const unter = e => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-t]') || null;
  const runter = e => { e.preventDefault(); const q = box.getBoundingClientRect(); if (e.clientX - q.left < q.width * 0.46 && !stick) { stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; Object.assign(st.style, { left: e.clientX - q.left - st.offsetWidth / 2 + 'px', top: e.clientY - q.top - st.offsetHeight / 2 + 'px', bottom: 'auto' }); st.classList.add('an'); } else { const b = unter(e); if (b) { finger.set(e.pointerId, b); navigator.vibrate?.(8); rechne(); } } };
  const zieh = e => { if (stick?.id === e.pointerId) { let a = e.clientX - stick.x, b = e.clientY - stick.y; const l = Math.hypot(a, b), m = Math.min(1, 44 / (l || 1)); kn.style.transform = `translate(${a * m}px,${b * m}px)`; richtung = l < 13 ? 0 : (a < -l * 0.38 ? T.links : a > l * 0.38 ? T.rechts : 0) | (b < -l * 0.45 ? T.hoch : b > l * 0.45 ? T.runter : 0); los(); } else if (finger.has(e.pointerId)) { const b = unter(e); if (b && b !== finger.get(e.pointerId)) { finger.set(e.pointerId, b); rechne(); } } };
  const hoch = e => { if (stick?.id === e.pointerId) { stick = null; richtung = 0; kn.style.transform = ''; st.removeAttribute('style'); st.classList.remove('an'); los(); } if (finger.delete(e.pointerId)) rechne(); };
  pad.addEventListener('pointerdown', runter); addEventListener('pointermove', zieh); addEventListener('pointerup', hoch); addEventListener('pointercancel', hoch); pad.addEventListener('contextmenu', e => e.preventDefault());
  return () => { removeEventListener('pointermove', zieh); removeEventListener('pointerup', hoch); removeEventListener('pointercancel', hoch); };
}
const TASTEN = { KeyA: T.links, ArrowLeft: T.links, KeyD: T.rechts, ArrowRight: T.rechts, KeyW: T.hoch | T.sprung, ArrowUp: T.hoch | T.sprung, KeyS: T.runter, ArrowDown: T.runter, Space: T.sprung, KeyJ: T.leicht, KeyC: T.leicht, KeyK: T.stark, KeyX: T.stark, KeyL: T.weich, KeyZ: T.weich, KeyY: T.weich, ShiftLeft: T.weich, KeyH: T.wurf, KeyV: T.wurf };
function tastatur(ein) {
  const an = new Set(), rechne = () => { let k = 0; for (const c of an) k |= TASTEN[c]; ein.setze('tasten', k); };
  const f = e => { if (!TASTEN[e.code] || document.getElementById('blatt')?.open || e.target.closest?.('input')) return; e.preventDefault(); if (e.type === 'keydown') an.add(e.code); else an.delete(e.code); rechne(); }, weg = () => { an.clear(); rechne(); };
  addEventListener('keydown', f); addEventListener('keyup', f); addEventListener('blur', weg); return () => { removeEventListener('keydown', f); removeEventListener('keyup', f); removeEventListener('blur', weg); };
}
function gamepad(ein) { const g = [...(navigator.getGamepads?.() || [])].find(q => q?.connected); if (!g) return; const b = n => g.buttons[n]?.pressed, [x = 0, y = 0] = g.axes; ein.setze('pad', (x < -0.4 || b(14) ? T.links : 0) | (x > 0.4 || b(15) ? T.rechts : 0) | (y < -0.5 || b(12) ? T.hoch : 0) | (y > 0.5 || b(13) ? T.runter : 0) | (b(0) ? T.sprung : 0) | (b(2) ? T.leicht : 0) | (b(3) ? T.stark : 0) | (b(5) || b(7) ? T.weich : 0) | (b(1) ? T.wurf : 0)); }

export default function (feld, api) {
  const raum = api.raum(), pl = raum.plaetze, ein = eingabe(api);
  return api.controller ? controller(feld, api, pl, ein) : spiel(feld, api, pl, ein, raum.karte);
}

/* Das Handy ist nur Controller, gespielt wird am Fernseher */
function controller(feld, api, pl, ein) {
  const ich = api.ich, g = GEIST[pl[ich].fig]; feld.innerHTML = `<div class="brawl controller" style="--g:${g.glut};--p:${FARBEN[ich]}"><div class="cstand"><span class="cbild"></span><div><b>${api.esc(pl[ich].name)}</b><i class="cleben"></i></div><strong>0</strong></div><p class="cdreh">Dreh dein Handy quer</p><div class="cmeld"></div></div>`;
  const box = feld.firstElementChild, $ = q => box.querySelector(q); $('.cbild').append(portrait(pl[ich].fig, 120)); const weg = touch(box, ein); let alt = -1;
  return { ohneLeiste: true, neu(v) { const f = v.sp[ich]; if (f[7] !== alt) { alt = f[7]; $('strong').textContent = f[7]; box.style.setProperty('--s', schadenFarbe(f[7])); } $('.cleben').innerHTML = LP.repeat(Math.max(0, f[8])); $('.cmeld').textContent = v.kino ? (v.kino.von === ich ? 'FINISHER!!!' : v.kino.an === ich ? 'Oh nein …' : '') : f[8] <= 0 ? 'Du bist raus. Schau zu!' : ''; for (const e of v.ev) { if (e.e === 'hit' && e.j === ich) navigator.vibrate?.(Math.min(120, 20 + e.v * 4)); if (e.e === 'hit' && e.i === ich) navigator.vibrate?.(12); if (e.e === 'ko' && e.i === ich) navigator.vibrate?.([120, 60, 220]); if (e.e === 'kino' && (e.von === ich || e.an === ich)) navigator.vibrate?.([60, 40, 60, 40, 60, 900, 100, 400]); } }, weg };
}

function spiel(feld, api, pl, ein, karte) {
  const ich = api.ich, tv = !!api.tv, handy = !tv && matchMedia('(pointer:coarse)').matches, figs = pl.map(p => p.fig);
  feld.innerHTML = `<div class="brawl ${tv ? 'tv' : ''}"><canvas></canvas><div class="bhud"><time></time><div class="bleute">${pl.map((p, i) => `<div class="bplatz" style="--p:${FARBEN[i]}"><span class="bring"></span><div><b>${api.esc(i === ich ? 'Du' : p.name)}</b><i></i></div></div>`).join('')}</div></div></div>`;
  const box = feld.firstElementChild, cv = box.querySelector('canvas'), x = cv.getContext('2d', { alpha: false }), plaetze = [...box.querySelectorAll('.bplatz')]; plaetze.forEach((p, i) => p.querySelector('.bring').append(portrait(figs[i], 112)));
  const B = buehne(karte), weg = [tastatur(ein)]; if (handy) weg.push(touch(box, ein)); let guete = Math.min(devicePixelRatio || 1, tv ? 1 : 2), W = 0, Hh = 0, rf, vor = 0, v = null, beben = 0, blitz = 0, kinoAb = 0, bilder = 0, summe = 0, meldung = null;
  const puffer = [], teile = [], ringe = [], spuren = figs.map(() => []), lauf = figs.map(() => 0), wehen = figs.map(() => [0, 0]), wirbel = figs.map(() => 0), cam = { x: 0, y: -120, s: 1 };
  const groesse = () => { const q = box.getBoundingClientRect(); if (!q.width) return; W = q.width; Hh = q.height; cv.width = Math.round(W * guete); cv.height = Math.round(Hh * guete); }, beob = new ResizeObserver(groesse); beob.observe(box); groesse();
  const teil = (a, b, n, f, w, o = {}) => { for (let i = 0; i < n && teile.length < 260; i++) { const r = Math.random() * 6.283, q = w * (0.3 + Math.random()); teile.push({ x: a, y: b, vx: C(r) * q + (o.vx || 0), vy: S(r) * q + (o.vy || 0), t: 1, d: 0.02 + Math.random() * 0.03, g: (o.g || 5) * (0.5 + Math.random()), f: Array.isArray(f) ? f[i % f.length] : f, feder: o.feder, w: r }); } };
  const ring = (a, b, r, f, d = 0.07) => ringe.push({ x: a, y: b, r, f, t: 1, d });
  const zeige = (t, f = '#ffe56b', d = 1100) => { meldung = { t, f, ab: performance.now(), d }; };

  function ereignis(e) {
    const fig = i => GEIST[figs[i]];
    if (e.e === 'hit') { const s = e.art.length === 2 && e.art[1] === 's'; ring(e.x, e.y, 30 + e.v * 4, '#fff'); if (s) ring(e.x, e.y, 60 + e.v * 5, fig(e.i).glut, 0.045); teil(e.x, e.y, 6 + e.v * 0.7, ['#fff', fig(e.i).glut2, fig(e.i).glut], 5 + e.v * 0.4); teil(e.x, e.y, s ? 10 : 3, fig(e.i).farben[0], 4 + e.v * 0.2, { feder: 1, g: 9 }); beben = Math.max(beben, e.v * (s ? 1 : 0.6)); if (e.v > 15) blitz = 0.35; api.ton(e.v > 14 ? 'wumms' : 'klatsch'); if (e.j === ich) navigator.vibrate?.(25); }
    if (e.e === 'a') { if (e.n[1] === 's') { api.ton('schrei'); } else api.ton('schwung'); }
    if (e.e === 'dash') { teil(e.x, e.y, 7, ['#fff', '#d9e6ef'], 3, { vx: -e.r * 4, vy: -1, g: 9 }); api.ton('zisch'); }
    if (e.e === 'aus') api.ton('zisch');
    if (e.e === 'sprung') { teil(e.x, e.y, 6, '#ffffff', 3, { g: 8 }); if (e.luft) ring(e.x, e.y, 36, '#fff', 0.09); api.ton('hopp'); }
    if (e.e === 'land') teil(e.x, e.y, 4, '#ffffff', 2.4, { g: 7 });
    if (e.e === 'beben') { ring(e.x, e.y, 120, '#ffe56b'); teil(e.x, e.y, 16, ['#fff', '#d8c9a8'], 8, { vy: -4 }); beben = 14; api.ton('wumms'); }
    if (e.e === 'nimm') { api.ton('herz'); }
    if (e.e === 'ko') { const a = Math.max(-960, Math.min(960, e.x)), b = Math.max(-780, Math.min(540, e.y)); for (let i = 0; i < 4; i++) ring(a, b, 160 + i * 130, i % 2 ? '#fff' : fig(e.i).glut, 0.03); teil(a, b, 60, ['#fff', fig(e.i).glut, fig(e.i).glut2], 22, { g: 11 }); teil(a, b, 24, fig(e.i).farben.flat(), 13, { feder: 1, g: 14 }); beben = 34; blitz = 0.8; api.ton('explosion'); zeige(e.von >= 0 ? `${pl[e.von].name} schlägt ${pl[e.i].name} raus!` : `${pl[e.i].name} ist rausgefallen!`, FARBEN[Math.max(0, e.von)]); }
    if (e.e === 'kino') { kinoAb = performance.now(); api.ton('kino'); }
  }
  function mische(t) {
    const z = t - 40; while (puffer.length > 2 && puffer[1].t < z) puffer.shift(); const a = puffer[0], b = puffer[1] || a, k = b.t > a.t ? Math.max(0, Math.min(1.4, (z - a.t) / (b.t - a.t))) : 1;
    return b.v.sp.map((q, i) => { const p = a.v.sp[i]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 240) return q; const r = q.slice(); r[0] = p[0] + (q[0] - p[0]) * k; r[1] = p[1] + (q[1] - p[1]) * k; if (p[5] === q[5] && q[5]) r[6] = p[6] + (q[6] - p[6]) * k; return r; });
  }
  /* Vogel- und Schlageffekte zu einem Angriff, Koordinaten relativ zu den Füßen, Blick nach rechts */
  function effekt(i, a, af, m, zeit, vorn) {
    const id = figs[i], G = GEIST[id], u = (af - m.vor) / m.da, da = u >= 0 && u < 1, vog = (n, px, py, s, w, f) => geist(x, id, n, px, py, s, w, f, 3.4);
    if (a[1] === 's') {
      if (af < m.vor && !vorn) { x.globalAlpha = 0.5 + S(zeit * 40) * 0.2; x.fillStyle = G.glut; x.beginPath(); x.arc(0, -50, 34 + af * 1.7, 0, 7); x.fill(); x.fillStyle = G.glut2; x.beginPath(); x.arc(0, -50, 20 + af, 0, 7); x.fill(); x.globalAlpha = 1; }
      if (af < m.vor && vorn) for (let k = 0; k < 3; k++) { const w = zeit * 9 + k * 2.09, r = 62 - af * 2; vog(k, C(w) * r, -54 + S(w) * r * 0.5, 0.52, w + 1.57, S(zeit * 30 + k)); }
      if (u >= 0 && u < 1.5 && vorn) {
        const schwund = Math.max(0, 1 - Math.max(0, u - 1) * 2); x.globalAlpha = schwund;
        if (G.art === 'sittich') {
          if (a === 'ns') for (let k = 0; k < 7; k++) { const w = k * 0.9 + u * 11, y = -20 - ((u * 1.25 + k / 7) % 1) * 200; x.strokeStyle = k % 2 ? G.glut : G.glut2; x.lineWidth = 7; x.beginPath(); x.ellipse(0, y, 72, 15, 0, w, w + 2.2); x.stroke(); vog(k, C(w + 2.2) * 72, y + S(w + 2.2) * 15, 0.85, C(w) > 0 ? 3.1 : 0, S(zeit * 40 + k)); }
          if (a === 'ds') for (let k = 0; k < 8; k++) { const s = k % 2 ? 1 : -1, d = 26 + u * 130 - (k >> 1) * 20; vog(k, s * d, -18 - (k >> 1) * 7, 0.95, s > 0 ? -0.1 : 3.24, S(zeit * 40 + k)); x.fillStyle = (k % 4 ? G.glut : '#ffffff') + '88'; x.fillRect(s > 0 ? 10 : -d, -20 - (k >> 1) * 7, d - 10, 4); }
          if (a === 'ss' && u < 1) { x.fillStyle = G.glut2; x.beginPath(); x.arc(52, -54, 26 * (1 - u) + 10, 0, 7); x.fill(); }
        } else {
          if (a === 'ns') { x.fillStyle = G.glut + '99'; x.beginPath(); x.moveTo(-14, 0); x.quadraticCurveTo(10, -150, 30, -210 * Math.min(1, u + 0.4)); x.quadraticCurveTo(60, -120, 62, 0); x.fill(); vog(0, 30, -60 - Math.min(1, u) * 130, 2.1, -1.45, S(zeit * 25) * 0.7); }
          if (a === 'ss') { x.fillStyle = G.glut + '88'; x.beginPath(); x.moveTo(-150, -56); x.lineTo(70, -98); x.lineTo(128, -54); x.lineTo(70, -12); x.fill(); vog(0, 70, -54, 2.2, 0, S(zeit * 22) * 0.4 + 0.5); }
          if (a === 'ds') { for (let k = 0; k < 4; k++) { const h = Math.max(0, Math.min(1, u * 3.4 - k * 0.45)) * (118 - Math.abs(k - 1.4) * 22); x.beginPath(); x.moveTo(24 + k * 46, 4); x.quadraticCurveTo(34 + k * 46, -h * 0.7, 62 + k * 46, -h); x.quadraticCurveTo(58 + k * 46, -h * 0.4, 56 + k * 46, 4); x.fillStyle = k % 2 ? G.glut2 : G.glut; x.fill(); x.strokeStyle = KONTUR; x.lineWidth = 3.4; x.stroke(); } vog(0, 100, -100 * Math.min(1, u * 2), 1.7, -0.9, S(zeit * 25)); }
        }
        x.globalAlpha = 1;
      }
    } else if (vorn && u >= -0.1 && u < 1.6) { // Schlagbogen
      const B = { nl: [30, -58, 34, -0.7, 0.7], sl: [34, -48, 52, -0.9, 0.7], dl: [20, -14, 64, -0.45, 0.35], na: [6, -84, 46, -2.8, -0.3], sa: [30, -56, 50, -0.7, 0.8], da: [16, -22, 38, 0.1, 1.9], re: [0, -70, 58, zeit * 26, zeit * 26 + 3.6], gp: [0, -30, 40, 0.4, 2.7] }[a]; if (!B) return;
      const t = Math.max(0, 1 - Math.max(0, u - 0.4) * 0.85); for (const [f, b, r] of [[KONTUR, 17, 0], [G.glut, 12, 0], ['#ffffff', 5, 4]]) { x.strokeStyle = f; x.lineWidth = b * t; x.beginPath(); x.arc(B[0], B[1], B[2] + r, B[3], B[4]); x.stroke(); }
      if (a === 're' || a === 'gp') for (let k = 0; k < 2; k++) vog(k, (k ? 1 : -1) * 34, a === 'gp' ? -74 : -44, 0.7, a === 'gp' ? 1.57 : -1.57, S(zeit * 40 + k));
    }
  }
  function mal(t) {
    rf = requestAnimationFrame(mal); const dt = Math.min(0.05, (t - vor) / 1000 || 0), zeit = t / 1000; vor = t; if (!v || !W) return; if (ich >= 0) gamepad(ein);
    const k60 = dt * 60, sp = mische(t); x.setTransform(guete, 0, 0, guete, 0, 0); x.lineJoin = x.lineCap = 'round';
    if (v.kino && kinoAb) { kinoBild(x, W, Hh, Math.min(0.999, (t - kinoAb) / (KINO / 60 * 1000)), figs[v.kino.von], figs[v.kino.an], zeit); box.classList.add('kino'); return; } box.classList.remove('kino');
    // Kamera: alle Kämpfer im Bild
    const da = sp.filter(q => !(q[9] & 128)), xs = da.map(q => q[0]), ys = da.map(q => q[1] - 45), F = BUEHNEN[karte].fest; if (!da.length) { xs.push(0); ys.push(-60); }
    const x0 = Math.max(-1000, Math.min(...xs, F[0] * 0.55) - 190), x1 = Math.min(1000, Math.max(...xs, F[1] * 0.55) + 190), y0 = Math.max(-820, Math.min(...ys, -140) - 210), y1 = Math.min(480, Math.max(...ys, 40) + 130), z = Math.min(W / Math.max(x1 - x0, W < Hh ? 560 : 780), Hh / Math.max(y1 - y0, 430)), w = 1 - Math.exp(-dt * 5); cam.x += ((x0 + x1) / 2 - cam.x) * w; cam.y += ((y0 + y1) / 2 - cam.y) * w; cam.s += (z - cam.s) * w;
    B.hinten(x, W, Hh, cam, zeit); beben *= Math.pow(0.86, k60);
    x.save(); x.translate(W / 2 + (Math.random() - 0.5) * beben, Hh * (W < Hh ? 0.42 : 0.5) + (Math.random() - 0.5) * beben); x.scale(cam.s, cam.s); x.translate(-cam.x, -cam.y); B.vorn(x);
    for (const [id, a, b] of v.waffen) { x.save(); x.translate(a, b - 26 + S(zeit * 4 + id) * 5); x.rotate(zeit * 1.5); x.fillStyle = '#ffe56b55'; x.beginPath(); x.arc(0, 0, 30, 0, 7); x.fill(); for (let k = 0; k < 3; k++) { x.rotate(2.094); x.beginPath(); x.moveTo(0, 3); x.quadraticCurveTo(18, -12, 32, -4); x.quadraticCurveTo(18, 6, 0, 3); x.fillStyle = ['#ffe56b', '#ff7fc0', '#7fe8ff'][k]; x.fill(); x.strokeStyle = KONTUR; x.lineWidth = 3.4; x.stroke(); } x.restore(); }
    sp.forEach((q, i) => {
      const [px, py, vx, vy, r, a, af, , , bits, lade] = q; if (bits & 128) { spuren[i].length = 0; return; } const id = figs[i], boden = bits & 1, m = a && angriff(id, a);
      // Nachbilder bei Tempo
      const schnell = bits & 8 || bits & 2 && Math.hypot(vx, vy) > 12 || a === 'ss' || a === 'gp' || a === 're'; spuren[i].push([px, py]); if (spuren[i].length > 9) spuren[i].shift(); if (schnell && spuren[i].length > 2) { const s = spuren[i]; for (let k = 1; k < s.length; k++) { x.strokeStyle = GEIST[id].glut; x.globalAlpha = k / s.length * 0.5; x.lineWidth = k / s.length * 44; x.beginPath(); x.moveTo(s[k - 1][0], s[k - 1][1] - 48); x.lineTo(s[k][0], s[k][1] - 48); x.stroke(); } x.globalAlpha = 1; if (bits & 2 && Math.random() < 0.6) teil(px, py - 45, 1, ['#fff', '#cfd8e2'], 1.5, { g: 14 }); }
      if (boden) { x.fillStyle = '#00000040'; x.beginPath(); x.ellipse(px, py + 2, 30, 6, 0, 0, 7); x.fill(); }
      lauf[i] += Math.abs(vx) * 0.038 * k60; const wh = wehen[i]; wh[0] += (vx * r * 1.4 - wh[0]) * Math.min(1, dt * 9); wh[1] += (Math.max(-14, vy * 1.7) - wh[1]) * Math.min(1, dt * 9); if (!boden && vy < -9 && !a && !wirbel[i] && !(bits & 2)) wirbel[i] = 0.01; if (wirbel[i]) { wirbel[i] += 0.36 * k60; if (wirbel[i] > 6.28 || boden || a) wirbel[i] = 0; }
      x.save(); x.translate(px, py); if (bits & 32 && !(bits & 1 && v.warte)) { x.strokeStyle = '#ffffffaa'; x.lineWidth = 4; x.beginPath(); x.arc(0, -48, 62 + S(zeit * 8) * 3, 0, 7); x.stroke(); } x.scale(r, 1); if (bits & 256) x.translate((Math.random() - 0.5) * 7, 0);
      if (m) effekt(i, a, af, m, zeit, false); if (bits & 4) x.globalAlpha = 0.5; const wut = lade ? 1 : undefined;
      kaempfer(x, id, { a: bits & 2 ? null : a, af, m, boden, stun: bits & 2, aus: bits & 4, dash: bits & 8, wand: bits & 16, waffe: bits & 64, vx: vx * r, vy, lauf: lauf[i], lade, wehen: Math.max(-14, Math.min(20, wh[0])), wehenY: wh[1], wirbel: id === 'emre' || id === 'dilek' ? wirbel[i] : 0, wut, glut: lade > 20 ? GEIST[id].glut2 : null }, zeit); x.globalAlpha = 1; if (m) effekt(i, a, af, m, zeit, true); x.restore();
      // Begleiter fliegt mit
      if (!a) for (let k = 0; k < (id === 'dilek' ? 3 : 1); k++) geist(x, id, k, px - r * (46 + k * 16) + S(zeit * 2 + k * 2) * 7, py - 96 - k * 13 + S(zeit * 4 + k) * 6, 0.44, r > 0 ? 0 : Math.PI, S(zeit * 22 + k * 2), 4.5);
      // Pfeil mit Namen
      const ny = py - 142 - (id === 'dilek' ? 22 : 0); x.fillStyle = FARBEN[i]; x.strokeStyle = KONTUR; x.lineWidth = 3; x.beginPath(); x.moveTo(px - 9, ny); x.lineTo(px + 9, ny); x.lineTo(px, ny + 11); x.closePath(); x.stroke(); x.fill(); x.font = '600 17px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineWidth = 5; const n = i === ich ? 'Du' : pl[i].name; x.strokeText(n, px, ny - 5); x.fillStyle = '#fff'; x.fillText(n, px, ny - 5);
      if (Math.abs(px - cam.x) > W / 2 / cam.s || py < cam.y - Hh / 2 / cam.s) { x.fillStyle = FARBEN[i]; x.beginPath(); x.arc(Math.max(cam.x - W / 2 / cam.s + 34, Math.min(cam.x + W / 2 / cam.s - 34, px)), Math.max(cam.y - Hh / 2 / cam.s + 34, py - 45), 20, 0, 7); x.fill(); x.stroke(); }
    });
    for (const [, a, b, vx, vy, i, art] of v.wurf) { const w = Math.atan2(vy, vx), n = Math.min(60, t - puffer.at(-1).t) / 16.7 - 2, X = a + vx * n, Y = b + vy * n; if (art === 'wf') { x.save(); x.translate(X, Y); x.rotate(zeit * 28); for (let k = 0; k < 2; k++) { x.rotate(Math.PI); x.beginPath(); x.moveTo(0, 4); x.quadraticCurveTo(18, -12, 34, -4); x.quadraticCurveTo(18, 7, 0, 4); x.fillStyle = GEIST[figs[i]].glut; x.fill(); x.strokeStyle = KONTUR; x.lineWidth = 3.4; x.stroke(); } x.restore(); } else { const G = GEIST[figs[i]]; x.save(); x.translate(X, Y); x.rotate(w); x.fillStyle = G.glut + '99'; x.beginPath(); x.moveTo(34, 0); x.lineTo(-120, -22); x.lineTo(-86, 0); x.lineTo(-120, 22); x.fill(); x.fillStyle = '#ffffffcc'; x.beginPath(); x.moveTo(30, 0); x.lineTo(-70, -8); x.lineTo(-70, 8); x.fill(); x.restore(); for (let k = 2; k >= 0; k--) geist(x, figs[i], k, X - Math.sign(vx) * (k * 26 - 8), Y + (k ? (k - 1.5) * 30 : 0), 1.15 - k * 0.12, w, S(zeit * 45 + k), 3.4); } }
    for (let i = teile.length; i--;) { const p = teile[i]; p.t -= p.d * k60; if (p.t <= 0) { teile.splice(i, 1); continue; } p.x += p.vx * k60; p.y += p.vy * k60; const d = Math.pow(0.93, k60); p.vx *= d; p.vy = p.vy * d + (p.feder ? 0.05 : 0.1) * k60; x.fillStyle = p.f; if (p.feder) { x.save(); x.translate(p.x, p.y); x.rotate(p.w + S(zeit * 5 + p.w) * 0.8); x.beginPath(); x.ellipse(0, 0, p.g, p.g * 0.32, 0, 0, 7); x.fill(); x.restore(); } else { const g = p.g * p.t; x.beginPath(); x.arc(p.x, p.y, g, 0, 7); x.fill(); } }
    for (let i = ringe.length; i--;) { const p = ringe[i]; p.t -= p.d * k60; if (p.t <= 0) { ringe.splice(i, 1); continue; } x.globalAlpha = p.t; x.strokeStyle = p.f; x.lineWidth = 16 * p.t; x.beginPath(); x.arc(p.x, p.y, p.r * (1 - p.t * p.t), 0, 7); x.stroke(); x.globalAlpha = 1; } x.restore();
    if (blitz > 0.02) { x.fillStyle = `rgba(255,255,255,${blitz})`; x.fillRect(0, 0, W, Hh); blitz *= Math.pow(0.78, k60); }
    const g = Math.min(W * 0.16, Hh * 0.24); if (v.warte > 20) { const n = Math.ceil((v.warte - 20) / 60); schrift(x, String(n), W / 2, Hh * 0.4, g * (1 + ((v.warte - 20) % 60) / 120), '#ffe56b', '#ff5a5f', 0); } else if (v.warte || v.zeit > 299) schrift(x, 'KÄMPFT!', W / 2, Hh * 0.4, g * 0.8, '#ffe56b', '#ff5a5f');
    if (meldung) { const a = (t - meldung.ab) / meldung.d; if (a > 1) meldung = null; else { x.globalAlpha = Math.min(1, (1 - a) * 4); schrift(x, meldung.t, W / 2, Hh * 0.24, Math.min(46, W * 0.05) * (1 + Math.max(0, 0.2 - a) * 3), '#fff', meldung.f, -0.03, W * 0.9); x.globalAlpha = 1; } }
    bilder++; summe += dt; if (summe > 2) { const fps = bilder / summe; bilder = summe = 0; if (fps < 42 && guete > 0.6 && !document.hidden) { guete = Math.max(0.6, guete * 0.8); groesse(); } }
  }
  rf = requestAnimationFrame(mal); let hAlt = '';
  return {
    ohneLeiste: true,
    neu(n) {
      v = n; puffer.push({ t: performance.now(), v }); if (puffer.length > 12) puffer.shift(); if (v.kino && !kinoAb) kinoAb = performance.now() - (KINO - v.kino.t) / 60 * 1000; for (const e of v.ev) ereignis(e); if (!v.kino) kinoAb = 0;
      const h = v.sp.map(q => q[7] + ',' + q[8]).join() + v.zeit; if (h === hAlt) return; hAlt = h; box.querySelector('time').textContent = `${Math.floor(v.zeit / 60)}:${String(v.zeit % 60).padStart(2, '0')}`;
      v.sp.forEach((q, i) => { plaetze[i].style.setProperty('--s', schadenFarbe(q[7])); plaetze[i].classList.toggle('aus', q[8] <= 0); plaetze[i].querySelector('i').innerHTML = q[8] > 0 ? LP.repeat(q[8]) : 'raus'; });
    },
    weg() { cancelAnimationFrame(rf); beob.disconnect(); weg.forEach(f => f()); }
  };
}
