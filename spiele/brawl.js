/* Federkampf: Darstellung, Steuerung, Fernseher und Handy-Controller. Die Regeln stehen in regeln/brawl.js. */
import { BUEHNEN, KINO, SPEZIAL, T, WAFFEN, angriff } from '../regeln/brawl.js';
import { GEIST, KONTUR, bombe, ding, handschuh, kaempfer, kopf, mix, gebaeck, pilatesring, taste, waffenbild, zigarette } from './brawlfigur.js';
import { buehne, kinoBild, schrift } from './brawlwelt.js';
import { gewand } from './brawlkleid.js';
import { MUENZE } from './muenzen.js';
import { muenzen2d } from './muenzstreu.js';
import { bildnisDann } from './bildnis.js';
import * as Ton from './ton.js';
import { fingerWache } from './finger.js';
if (!document.getElementById('brawlcss')) { const l = document.createElement('link'); l.id = 'brawlcss'; l.rel = 'stylesheet'; l.href = 'spiele/brawl.css'; document.head.append(l); await new Promise(r => { l.onload = l.onerror = r; }); }
await Promise.race([document.fonts.load('700 20px Fredoka'), new Promise(r => setTimeout(r, 2500))]).catch(() => {});

const LP = '<span class="lp"></span>', S = Math.sin, C = Math.cos, FARBEN = ['#ff5a5f', '#3d9bff', '#ffd33d', '#4fd06e'];
/* Schaden färbt wie im Vorbild: weiß, gelb, orange, rot, dunkelrot */
const STUFEN = [[0, '#ffffff'], [55, '#ffe56b'], [110, '#ff9d2e'], [165, '#f0352b'], [230, '#8c0f1e'], [400, '#3a0610']];
export function schadenFarbe(d) { let i = 1; while (i < STUFEN.length - 1 && d > STUFEN[i][0]) i++; const [a, f] = STUFEN[i - 1], [b, g] = STUFEN[i]; return mix(f, g, Math.max(0, Math.min(1, (d - a) / (b - a)))); }
const portrait = (id, n, aus) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.translate(n * 0.46, n * 0.54); x.scale(n / 58, n / 58); const g = gewand(id, aus); if (g) x.transform(0.86, 0, 0, 0.86, 1, 3 + g.hoch * 0.3); kopf(x, id, { wut: 0.6, kleid: g }); return c; };
const KNOPF = [['leicht', 'Leicht', 'faust'], ['stark', 'Spezial', 'stern'], ['sprung', 'Sprung', 'hoch'], ['weich', 'Ausweichen', 'dash'], ['wurf', 'Werfen', 'wurf']];
const BILD = { faust: '<path d="M7 11V7a2 2 0 0 1 4 0V6a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v7a6 6 0 0 1-6 6h-1a7 7 0 0 1-6-4l-2-4a2 2 0 0 1 3-1z"/>', stern: '<path d="M12 2.5l2.7 6.200 6.700.6-5.100 4.400 1.500 6.600L12 16.800l-5.800 3.500 1.500-6.600L2.600 9.300l6.700-.6z"/>', hoch: '<path d="M5 14l7-7 7 7M5 20l7-7 7 7"/>', dash: '<path d="M5 6l6 6-6 6M12 6l6 6-6 6"/>', wurf: '<path d="M4 20L18 6M10 5l9-1-1 9"/>' };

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
  const wache = fingerWache(() => [...(stick ? [stick.id] : []), ...finger.keys()], hoch, () => { finger.clear(); rechne(); if (stick) hoch({ pointerId: stick.id }); });
  return () => { wache(); removeEventListener('pointermove', zieh); removeEventListener('pointerup', hoch); removeEventListener('pointercancel', hoch); };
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
  const box = feld.firstElementChild, $ = q => box.querySelector(q); $('.cbild').append(portrait(pl[ich].fig, 120, pl[ich].aus)); const weg = touch(box, ein); let alt = -1;
  return { ohneLeiste: true, neu(v) { const f = v.sp[ich]; if (f[7] !== alt) { alt = f[7]; $('strong').textContent = f[7]; box.style.setProperty('--s', schadenFarbe(f[7])); } $('.cleben').innerHTML = LP.repeat(Math.max(0, f[8])); $('.cmeld').textContent = v.kino ? (v.kino.von === ich ? 'FINISHER!!!' : v.kino.an === ich ? 'Oh nein …' : '') : f[8] <= 0 ? 'Du bist raus. Schau zu!' : ''; for (const e of v.ev) { if (e.e === 'hit' && e.j === ich) navigator.vibrate?.(Math.min(120, 20 + e.v * 4)); if (e.e === 'hit' && e.i === ich) navigator.vibrate?.(12); if (e.e === 'ko' && e.i === ich) navigator.vibrate?.([120, 60, 220]); if (e.e === 'kino' && (e.von === ich || e.an === ich)) navigator.vibrate?.([60, 40, 60, 40, 60, 900, 100, 400]); } }, weg };
}

const RUF = { dilek: { ns: 'zwitschern' }, emre: { ns: 'faust', ss: 'dampf', ds: 'glocke' }, mira: { ns: 'backen', ss: 'ring', ds: 'rollen' }, leon: { ns: 'gebruell' }, aylin: { ns: 'dorn' }, kaan: { ns: 'rechner', ds: 'klapper' } };
/* Übung: Aufgaben zum Abhaken, damit man alle Tricks kennenlernt */
const AUFGABEN = [['Zweimal springen', e => e.e === 'sprung' && e.luft], ['Leichte Attacke treffen', (e, i) => e.e === 'hit' && e.i === i && e.art[1] !== 's'], ['Am Boden mit Richtung ausweichen: Dash', e => e.e === 'dash'], ['Waffe aufheben (Leicht)', (e, i) => e.e === 'nimm' && e.i === i], ['Waffe werfen', (e, i) => e.e === 'wurf' && e.i === i],
  ['Spezial im Stehen', (e, i) => e.e === 'a' && e.i === i && e.n === 'ns'], ['Spezial zur Seite', (e, i) => e.e === 'a' && e.i === i && e.n === 'ss'], ['Spezial nach unten', (e, i) => e.e === 'a' && e.i === i && e.n === 'ds'], ['3er-Kombo schaffen', (e, i) => e.e === 'hit' && e.i === i && e.c > 2], ['Finisher auslösen', (e, i) => e.e === 'kino' && e.von === i]];

function spiel(feld, api, pl, ein, karte) {
  const ich = api.ich, tv = !!api.tv, handy = !tv && matchMedia('(pointer:coarse)').matches, figs = pl.map(p => p.fig);
  feld.innerHTML = `<div class="brawl ${tv ? 'tv' : ''}"><canvas></canvas><div class="bhud"><time></time><div class="bleute">${pl.map((p, i) => `<div class="bplatz" style="--p:${FARBEN[i]}"><span class="bring"></span><div><b>${api.esc(i === ich ? 'Du' : p.name)}</b><i></i></div></div>`).join('')}</div></div></div>`;
  const box = feld.firstElementChild, cv = box.querySelector('canvas'), x = cv.getContext('2d', { alpha: false }), plaetze = [...box.querySelectorAll('.bplatz')]; plaetze.forEach((p, i) => p.querySelector('.bring').append(portrait(figs[i], 112, pl[i].aus)));
  const B = buehne(karte), weg = [tastatur(ein)]; if (handy) weg.push(touch(box, ein)); let guete = tv ? Math.min(1, 1280 / innerWidth) : Math.min(devicePixelRatio || 1, 2), W = 0, Hh = 0, rf, vor = 0, v = null, beben = 0, blitz = 0, kinoAb = 0, bilder = 0, summe = 0, meldung = null, name = null, los = 0, jubel = 0;
  const ueben = karte === 'uebung', zahlen = [], offen = AUFGABEN.map(() => true); let getan = 0;
  const puffer = [], teile = [], ringe = [], spuren = figs.map(() => []), lauf = figs.map(() => 0), wehen = figs.map(() => [0, 0]), wirbel = figs.map(() => 0), cam = { x: 0, y: -120, s: 1 };
  const groesse = () => { const q = box.getBoundingClientRect(); if (!q.width) return; W = q.width; Hh = q.height; cv.width = Math.round(W * guete); cv.height = Math.round(Hh * guete); }, beob = new ResizeObserver(groesse); beob.observe(box); groesse();
  const listeNeu = () => { let l = box.querySelector('.baufgaben'); if (!l) { l = document.createElement('div'); l.className = 'baufgaben'; box.append(l); } const k = offen.indexOf(true); l.innerHTML = k < 0 ? '<b>Übung geschafft</b>' : `<b>Übung ${getan + 1} von ${AUFGABEN.length}</b><span>${AUFGABEN[k][0]}</span>`; };
  if (ueben) listeNeu();
  const teil = (a, b, n, f, w, o = {}) => { for (let i = 0; i < n && teile.length < 260; i++) { const r = Math.random() * 6.283, q = w * (0.3 + Math.random()); teile.push({ x: a, y: b, vx: C(r) * q + (o.vx || 0), vy: S(r) * q + (o.vy || 0), t: 1, d: 0.02 + Math.random() * 0.03, g: (o.g || 5) * (0.5 + Math.random()), f: Array.isArray(f) ? f[i % f.length] : f, feder: o.feder, w: r }); } };
  const ring = (a, b, r, f, d = 0.07) => ringe.push({ x: a, y: b, r, f, t: 1, d });
  const zeige = (t, f = '#ffe56b', d = 1100) => { meldung = { t, f, ab: performance.now(), d }; };

  function ereignis(e) {
    if (ueben) { const k = offen.findIndex((o, k) => o && AUFGABEN[k][1](e, Math.max(0, ich))); if (k >= 0) { offen[k] = false; getan++; api.ton('paar'); listeNeu(); if (getan === AUFGABEN.length) zeige('Alles geschafft!', '#4fd06e', 2500); } }
    const fig = i => GEIST[figs[i]];
    if (e.e === 'hit') { const s = e.art.length === 2 && e.art[1] === 's'; ring(e.x, e.y, 30 + e.v * 4, '#fff'); if (s) ring(e.x, e.y, 60 + e.v * 5, fig(e.i).glut, 0.045); teil(e.x, e.y, 6 + e.v * 0.7, ['#fff', fig(e.i).glut2, fig(e.i).glut], 5 + e.v * 0.4); if (figs[e.i] === 'dilek' || figs[e.i] === 'aylin') teil(e.x, e.y, s ? 10 : 3, fig(e.i).farben[0], 4 + e.v * 0.2, { feder: 1, g: 9 }); else if (figs[e.i] === 'emre' && s) teil(e.x, e.y, 8, ['#d8d6e0', '#b9b6c4'], 3, { g: 17 }); beben = Math.max(beben, e.v * (s ? 1 : 0.6)); if (e.v > 15) blitz = 0.35; if (e.c > 2 && (tv || ich < 0 || e.i === ich || e.j === ich)) { zeige(`${e.c}er-Kombo!`, FARBEN[e.i], 800); api.ton('combo'); } if (ueben) zahlen.push({ x: e.x, y: e.y - 50, t: 1, z: e.d, s }); api.ton(e.v > 14 ? 'wumms' : 'klatsch'); if (e.j === ich) navigator.vibrate?.(25); }
    if (e.e === 'a') { if (e.n[1] === 's') { api.ton(RUF[figs[e.i]]?.[e.n] || RUF[figs[e.i]]?.ns); if (e.i === ich) name = { t: SPEZIAL[figs[e.i]][e.n].name, ab: performance.now() }; } else api.ton('schwung'); }
    if (e.e === 'dash') { teil(e.x, e.y, 7, ['#fff', '#d9e6ef'], 3, { vx: -e.r * 4, vy: -1, g: 9 }); api.ton('zisch'); }
    if (e.e === 'aus') api.ton('zisch');
    if (e.e === 'sprung') { teil(e.x, e.y, 6, '#ffffff', 3, { g: 8 }); if (e.luft) ring(e.x, e.y, 36, '#fff', 0.09); api.ton('hopp'); }
    if (e.e === 'land') teil(e.x, e.y, 4, '#ffffff', 2.4, { g: 7 });
    if (e.e === 'beben') { ring(e.x, e.y, 120, '#ffe56b'); teil(e.x, e.y, 16, ['#fff', '#d8c9a8'], 8, { vy: -4 }); beben = 14; api.ton('wumms'); }
    if (e.e === 'prall') { api.ton('klapper'); teil(e.x, e.y, 6, ['#ffffff', '#3a3f50', '#7fe8ff'], 4, { g: 6 }); }
    if (e.e === 'bumm') { ring(e.x, e.y, 150, '#ffb52e', 0.05); ring(e.x, e.y, 90, '#fff'); teil(e.x, e.y, 34, ['#fff', '#ffb52e', '#ff4a2e', '#4a4456'], 15, { g: 13 }); beben = 22; blitz = 0.5; api.ton('explosion'); }
    if (e.e === 'nimm') { api.ton('herz'); if (e.i === ich) name = { t: e.w === 3 ? 'Bombe' : WAFFEN[figs[e.i]][e.w - 1][1], ab: performance.now() }; }
    if (e.e === 'ko') { jubel = performance.now() + 2600; const a = Math.max(-960, Math.min(960, e.x)), b = Math.max(-780, Math.min(540, e.y)); for (let i = 0; i < 4; i++) ring(a, b, 160 + i * 130, i % 2 ? '#fff' : fig(e.i).glut, 0.03); teil(a, b, 60, ['#fff', fig(e.i).glut, fig(e.i).glut2], 22, { g: 11 }); teil(a, b, 24, fig(e.i).farben.flat(), 13, { feder: 1, g: 14 }); beben = 34; blitz = 0.8; api.ton('explosion'); zeige(e.von >= 0 ? `${pl[e.von].name} schlägt ${pl[e.i].name} raus!` : `${pl[e.i].name} ist rausgefallen!`, FARBEN[Math.max(0, e.von)]); }
    if (e.e === 'kino') { kinoAb = performance.now(); api.ton('kino_' + figs[e.von] + (e.nr ? '_' + e.nr : '')); Ton.musikLeise?.(true); }
  }
  function mische(t) {
    const z = t - 40; while (puffer.length > 2 && puffer[1].t < z) puffer.shift(); const a = puffer[0], b = puffer[1] || a, k = b.t > a.t ? Math.max(0, Math.min(1.4, (z - a.t) / (b.t - a.t))) : 1;
    return b.v.sp.map((q, i) => { const p = a.v.sp[i]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 240) return q; const r = q.slice(); r[0] = p[0] + (q[0] - p[0]) * k; r[1] = p[1] + (q[1] - p[1]) * k; if (p[5] === q[5] && q[5]) r[6] = p[6] + (q[6] - p[6]) * k; return r; });
  }
  /* Effekte zu einem Angriff, Koordinaten relativ zu den Füßen, Blick nach rechts. vorn = vor der Figur gemalt */
  function effekt(i, a, af, m, zeit, vorn, waffe) {
    const id = figs[i], G = GEIST[id], u = (af - m.vor) / m.da, f1 = G.glut, f2 = G.glut2, zeig = (n, px, py, s, w, f = 0) => ding(x, id, n, px, py, s, w, f, 3.4), auf = Math.min(1, Math.max(0, u) * 2.6);
    const bogen = (px, py, r, a0, a1, b, f) => { for (const [c, d] of [[KONTUR, b + 5], [f, b], ['#ffffff', b * 0.4]]) { x.strokeStyle = c; x.lineWidth = d; x.beginPath(); x.arc(px, py, r, a0, a1); x.stroke(); } };
    const dorn = (px, py, h, b, f, nei = 0) => { x.beginPath(); x.moveTo(px - b, py); x.quadraticCurveTo(px - b * 0.3 + nei * 0.5, py - h * 0.6, px + nei, py - h); x.quadraticCurveTo(px + b * 0.7 + nei * 0.3, py - h * 0.4, px + b, py); x.closePath(); x.fillStyle = f; x.fill(); x.strokeStyle = KONTUR; x.lineWidth = 3.4; x.stroke(); };
    const rauch = (px, py, r, al = 0.8) => { x.save(); x.globalAlpha *= al; for (const [c, o] of [['#8d8a96', 3], ['#e6e4ec', 0]]) { x.fillStyle = c; x.beginPath(); x.arc(px, py + o, r, 0, 7); x.arc(px + r * 0.8, py + 4 + o, r * 0.7, 0, 7); x.arc(px - r * 0.8, py + 5 + o, r * 0.65, 0, 7); x.fill(); } x.restore(); };
    if (a[1] === 's') {
      if (af < m.vor && !vorn) { x.globalAlpha = 0.5 + S(zeit * 40) * 0.2; x.fillStyle = f1; x.beginPath(); x.arc(0, -50, 34 + af * 1.7, 0, 7); x.fill(); x.fillStyle = f2; x.beginPath(); x.arc(0, -50, 20 + af, 0, 7); x.fill(); x.globalAlpha = 1; }
      if (af < m.vor && vorn) for (let k = 0; k < 3; k++) { const w = zeit * 9 + k * 2.09, r = 62 - af * 2; zeig(k, C(w) * r, -54 + S(w) * r * 0.5, 0.48, w + 1.57, S(zeit * 30 + k)); }
      if (u < 0 || u >= 1.5 || !vorn) return;
      x.globalAlpha = Math.max(0, 1 - Math.max(0, u - 1) * 2);
      const key = id + a;
      if (key === 'dilekns') for (let k = 0; k < 7; k++) { const w = k * 0.9 + u * 11, y = -20 - ((u * 1.25 + k / 7) % 1) * 200; x.strokeStyle = k % 2 ? f1 : f2; x.lineWidth = 7; x.beginPath(); x.ellipse(0, y, 72, 15, 0, w, w + 2.2); x.stroke(); zeig(k, C(w + 2.2) * 72, y + S(w + 2.2) * 15, 0.85, C(w) > 0 ? 3.1 : 0, S(zeit * 40 + k)); }
      else if (key === 'dilekds') for (let k = 0; k < 8; k++) { const s = k % 2 ? 1 : -1, d = 26 + u * 130 - (k >> 1) * 20; zeig(k, s * d, -18 - (k >> 1) * 7, 0.95, s > 0 ? -0.1 : 3.24, S(zeit * 40 + k)); x.fillStyle = (k % 4 ? f1 : '#ffffff') + '88'; x.fillRect(s > 0 ? 10 : -d, -20 - (k >> 1) * 7, d - 10, 4); }
      else if (key === 'emrens') { // riesiger Aufwärtshaken mit Rauchspur
        for (let k = 0; k < 5; k++) rauch(24 + S(k * 3) * 12, 6 - k * 34 * auf, 17 - k * 1.5, 0.75); x.fillStyle = f1 + '99'; x.beginPath(); x.moveTo(-12, 0); x.quadraticCurveTo(0, -120, 26, -205 * auf); x.quadraticCurveTo(62, -110, 60, 0); x.fill(); handschuh(x, 26, -40 - 135 * auf, 1.95, -1.57, G.farben[0], 3.2);
      } else if (key === 'emreds') { for (const s of [-1, 1]) { handschuh(x, s * (30 + 84 * auf), -44 + S(auf * 3.1) * -40, 1.8, s > 0 ? 0.5 : 2.64, G.farben[0], 3.2); if (u > 0.3) { rauch(s * 130, -10, 20 + u * 8, 0.8); zigarette(x, s * (70 + u * 60), -80 - u * 30, 0.9, zeit * 14 * s, zeit, 3.4); } } }
      else if (key === 'emress') { rauch(56 + u * 14, -56, 10 + u * 12, 0.85); }
      else if (key === 'mirans') { const y = -20 - 150 * auf; const al = x.globalAlpha; x.globalAlpha = al * 0.75; for (let k = 0; k < 5; k++) { const b = -k * 36 * auf, w = 56 - k * 8; x.beginPath(); x.roundRect(-w, b - 34 * auf - 3, w * 2, 34 * auf + 3, 7); x.fillStyle = ['#ffffff', '#8fd0ff', '#ffb3da'][k % 3]; x.fill(); x.strokeStyle = KONTUR; x.lineWidth = 3.6; x.stroke(); x.fillStyle = ['#8fd0ff', '#ffffff', '#ffffff'][k % 3]; for (let j = 0; j < 5; j++) { x.beginPath(); x.arc((j - 2) * w * 0.42, b - 31 * auf, w * 0.2, 0, 7); x.fill(); } } x.globalAlpha = al; gebaeck(x, 0, 0, y - 22, 1.5, S(zeit * 12) * 0.2, 3); for (let k = 0; k < 3; k++) bogen(0, -30 - k * 60 * auf, 66 - k * 6, zeit * 12 + k, zeit * 12 + k + 1.9, 5, k % 2 ? f1 : f2); }
      else if (key === 'mirads' || key === 'kaanss' || key === 'dilekss' || key === 'mirass' || key === 'aylinss') { x.fillStyle = f2; x.beginPath(); x.arc(52, -54, 26 * Math.max(0, 1 - u) + 10, 0, 7); x.fill(); }
      else if (key === 'leonns' || key === 'leonss') { const ns = a === 'ns', w = ns ? -1.35 : 0, px = ns ? 18 : 66, py = ns ? -60 - 80 * auf : -56; x.save(); x.translate(px, py); x.rotate(w); x.fillStyle = f1 + '88'; x.beginPath(); x.moveTo(-170, 0); x.lineTo(20, -52); x.lineTo(66, 0); x.lineTo(20, 52); x.fill(); x.fillStyle = f2 + 'aa'; x.beginPath(); x.moveTo(-120, 0); x.lineTo(20, -30); x.lineTo(20, 30); x.fill(); x.restore(); zeig(0, px, py, 2.1, w, 0.5 + S(zeit * 26) * 0.5); }
      else if (key === 'leonds') { for (let k = 0; k < 4; k++) dorn(44 + k * 46, 4, Math.max(2, Math.min(1, u * 3.4 - k * 0.45) * (118 - Math.abs(k - 1.4) * 22)), 18, k % 2 ? f2 : f1, 18); for (const o of [0, 1, 2]) bogen(70, -60, 70 + o * 17, -0.9 + u, 0.5 + u * 0.6, 5, '#ffffff'); }
      else if (key === 'aylinns') { x.lineWidth = 12; for (const s of [-1, 1]) { x.strokeStyle = KONTUR; x.beginPath(); for (let k = 0; k <= 12; k++) x.lineTo(12 + S(k * 0.9 + zeit * 5) * 20 * s, -k * 16 * auf); x.stroke(); x.strokeStyle = s > 0 ? '#3f9a3f' : '#6cc85a'; x.lineWidth = 7; x.stroke(); x.lineWidth = 12; } for (let k = 0; k < 5; k++) zeig(0, 12 + S(k * 1.8) * 30, -(28 + k * 42) * auf, 0.8, -1.57 + S(k * 2) * 0.6); }
      else if (key === 'aylinds') { for (let k = 0; k < 6; k++) { const h = Math.max(2, Math.min(1, u * 3.6 - k * 0.4) * (66 + (k % 2) * 12)); dorn(18 + k * 44, 4, h, 13, k % 2 ? '#6cc85a' : '#3f9a3f', 12); if (h > 50 && k % 2) zeig(0, 30 + k * 44, -h, 0.6, -1.2); } }
      else if (key === 'kaands') { // Riesentasten schießen links und rechts aus dem Boden
        for (const s of [-1, 1]) for (let k = 2; k >= 0; k--) { const h = Math.max(2, Math.min(1, u * 3 - k * 0.4) * (62 - k * 10)), a = s * (44 + k * 36); x.fillStyle = (k % 2 ? f2 : f1) + '99'; x.beginPath(); x.moveTo(a - 17, 4); x.lineTo(a - 11, -h); x.lineTo(a + 11, -h); x.lineTo(a + 17, 4); x.fill(); taste(x, a, -h, 1.05, s * (0.12 + S(zeit * 20 + k) * 0.08), k + (s > 0 ? 1 : 3), 3.4); }
        ding(x, id, 0, 0, -26 - Math.abs(S(u * 5)) * 50, 1.5, S(zeit * 18) * 0.25, 0, 3); }
      else if (key === 'kaanns') bogen(10, -80, 40, -2.6, -0.5, 9, f1);
      x.globalAlpha = 1; return;
    }
    if (!vorn || u < -0.1 || u >= 1.6) return;
    const schuss = m.schuss && !m.b, B0 = { nl: [30, -58, 34, -0.7, 0.7], sl: [34, -52, 52, -0.9, 0.7], dl: [20, -14, 64, -0.45, 0.35], na: [6, -84, 46, -2.8, -0.3], sa: [30, -56, 50, -0.7, 0.8], da: [16, -22, 38, 0.1, 1.9], re: [0, -70, 58, zeit * 26, zeit * 26 + 3.6], gp: [0, -30, 40, 0.4, 2.7] }[a]; if (!B0) return;
    const t = Math.max(0, 1 - Math.max(0, u - 0.4) * 0.85), weit = waffe && waffe < 3 ? { lang: 34, schwer: 18, klinge: 12, faust: 6, bogen: 0 }[WAFFEN[id][waffe - 1][0]] : 0;
    if (schuss) { x.strokeStyle = '#ffffff'; x.lineWidth = 5 * t; x.beginPath(); x.arc(a === 'na' ? 6 : 54, a === 'na' ? -112 : -54, 10 + u * 20, 0, 7); x.stroke(); return; }
    bogen(B0[0], B0[1], B0[2] + weit, B0[3], B0[4], 12 * t, waffe === 1 && id === 'emre' ? '#ffcf33' : f1);
    if (id === 'emre' && u < 1 && !waffe) { const g = { nl: [66, -58, 0], sl: [84, -56, 0], sa: [80, -56, 0.1], na: [14, -128, -1.57], dl: [84, -16, 0], da: [30, 6, 1.2], gp: [0, 12, 1.57], re: [10, -134, -1.57] }[a]; handschuh(x, g[0], g[1], 1.05, g[2], G.farben[0], 3.4); }
    else if (a === 're' || a === 'gp') for (let k = 0; k < 2; k++) zeig(k, (k ? 1 : -1) * 34, a === 'gp' ? -74 : -44, 0.7, a === 'gp' ? 1.57 : -1.57, S(zeit * 40 + k));
  }
  /* Alles, was fliegt */
  function geschoss(q, t, zeit) {
    const [nr, a, b, vx, vy, i, art, w] = q, id = figs[i], G = GEIST[id], n = Math.min(60, t - puffer.at(-1).t) / 16.7 - 2, X = a + vx * n, Y = b + vy * n, r = Math.atan2(vy, vx), key = id + art;
    if (art === 'bo') { bombe(x, X, Y, 1.05, zeit); return; }
    if (art === 'wf') { x.save(); x.translate(X, Y); x.rotate(zeit * 26 * (Math.sign(vx) || 1)); x.translate(-14, 0); waffenbild(x, id, w || 1, zeit); x.restore(); return; }
    x.save(); x.translate(X, Y); x.rotate(r); const g = art[1] === 's' ? 1 : 0.55; x.fillStyle = G.glut + '99'; x.beginPath(); x.moveTo(34 * g, 0); x.lineTo(-120 * g, -22 * g); x.lineTo(-86 * g, 0); x.lineTo(-120 * g, 22 * g); x.fill(); x.fillStyle = '#ffffffcc'; x.beginPath(); x.moveTo(30 * g, 0); x.lineTo(-70 * g, -8 * g); x.lineTo(-70 * g, 8 * g); x.fill(); x.restore();
    if (key === 'dilekss') for (let k = 2; k >= 0; k--) ding(x, id, k, X - Math.sign(vx) * (k * 26 - 8), Y + (k ? (k - 1.5) * 30 : 0), 1.15 - k * 0.12, r, S(zeit * 45 + k), 3.4);
    else if (key === 'emress') { zigarette(x, X, Y, 1.15, r, zeit * 6, 3.2); if (Math.random() < 0.5) teil(X - vx, Y, 1, ['#d8d6e0', '#ff9a3a'], 1, { g: 9 }); }
    else if (key === 'mirass') pilatesring(x, X, Y, 1.35, zeit * 22, 3.2);
    else if (key === 'mirads') { const v = Math.sign(vx); for (let k = 0; k < 4; k++) { x.fillStyle = '#ffffff' + ['cc', '99', '66', '44'][k]; x.beginPath(); x.arc(X - v * (30 + k * 17), -9 - S(zeit * 22 + k * 2) * 5, 14 - k * 2, 0, 7); x.fill(); } gebaeck(x, v > 0 ? 0 : 2, X, -30, 1.35, v * zeit * 14, 3.2); }
    else if (key === 'kaanss' || key === 'kaanns') ding(x, id, 0, X, Y, key === 'kaanns' ? 1.8 : 1.35, zeit * 14 * (Math.sign(vx) || 1), 0, 3.2);
    else if (id === 'kaan') taste(x, X, Y, 0.85, zeit * 14, nr, 3.4);
    else ding(x, id, nr, X, Y, art[1] === 's' ? 1.05 : 0.8, r, S(zeit * 45), 3.4);
  }
  /* Begleiter aus dem Shop: ein kleines Bild, das hinter der Figur herhüpft oder schwebt */
  const kleider = pl.map(p => gewand(p.fig, p.aus)), tiere = pl.map((p, i) => { if (!kleider[i]?.tier) return null; const q = { b: null, x: null, y: 0, r: 1, luft: ['eule', 'geist', 'phoenix', 'gruendrache', 'eisdrache', 'feuerdrache', 'kristalldrache'].includes(kleider[i].tier) }; bildnisDann('tier', p.fig, p.aus, u => { const b = new Image(); b.onload = () => { q.b = b; }; b.src = u; }); return q; });
  function begleiter(i, px, py, r, boden, zeit, dt) {
    const q = tiere[i]; if (!q?.b) return; const zx = px - r * 46, zy = py - (q.luft ? 58 + S(zeit * 3 + i) * 5 : 0); if (q.x === null || Math.hypot(zx - q.x, zy - q.y) > 500) { q.x = zx; q.y = zy; } const d = (zx - q.x) * Math.min(1, dt * 7), g = 54; q.x += d; q.y += (zy - q.y) * Math.min(1, dt * 9); if (Math.abs(d) > 0.6) q.r = Math.sign(d); else q.r = r;
    x.save(); x.translate(q.x, q.y - (q.luft ? 0 : Math.abs(S(zeit * 12)) * Math.min(7, Math.abs(d) * 2))); x.scale(q.r, 1); x.drawImage(q.b, -g / 2, -g * 0.9, g, g); x.restore();
  }
  const streu = muenzen2d();
  let kleiner = false;
  function mal(t) {
    if (kleiner) { kleiner = false; groesse(); }
    rf = requestAnimationFrame(mal); const dt = Math.min(0.05, (t - vor) / 1000 || 0), zeit = t / 1000; vor = t; if (!v || !W) return; if (ich >= 0) gamepad(ein);
    const k60 = dt * 60, sp = mische(t); x.setTransform(guete, 0, 0, guete, 0, 0); x.lineJoin = x.lineCap = 'round';
    if (v.kino && kinoAb) { kinoBild(x, W, Hh, Math.min(0.999, (t - kinoAb) / (KINO / 60 * 1000)), figs[v.kino.von], figs[v.kino.an], zeit, v.kino.nr, [kleider[v.kino.von], kleider[v.kino.an]]); box.classList.add('kino'); return; } box.classList.remove('kino');
    // Kamera: alle Kämpfer im Bild
    const da = sp.filter(q => !(q[9] & 128)), xs = da.map(q => q[0]), ys = da.map(q => q[1] - 45), F = BUEHNEN[karte].fest; if (!da.length) { xs.push(0); ys.push(-60); }
    const x0 = Math.max(-1000, Math.min(...xs, F[0] * 0.55) - 190), x1 = Math.min(1000, Math.max(...xs, F[1] * 0.55) + 190), y0 = Math.max(-820, Math.min(...ys, -140) - 210), y1 = Math.min(480, Math.max(...ys, 40) + 130), z = Math.min(W / Math.max(x1 - x0, W < Hh ? 560 : 780), Hh / Math.max(y1 - y0, 430)), w = 1 - Math.exp(-dt * 5); cam.x += ((x0 + x1) / 2 - cam.x) * w; cam.y += ((y0 + y1) / 2 - cam.y) * w; cam.s += (z - cam.s) * w;
    B.hinten(x, W, Hh, cam, zeit, t < jubel); beben *= Math.pow(0.86, k60);
    x.save(); x.translate(W / 2 + (Math.random() - 0.5) * beben, Hh * (W < Hh ? 0.42 : 0.5) + (Math.random() - 0.5) * beben); x.scale(cam.s, cam.s); x.translate(-cam.x, -cam.y); B.vorn(x);
    streu.mal(x, zeit); for (const [id, a, b, typ] of v.waffen) { const y = b - 26 + S(zeit * 4 + id) * 5; x.fillStyle = typ ? '#ff7a4a55' : '#ffe56b66'; x.beginPath(); x.arc(a, y, 31, 0, 7); x.fill(); if (typ) { bombe(x, a, y, 1, zeit); continue; } x.save(); x.translate(a, y); x.rotate(-0.7 + S(zeit * 2 + id) * 0.2); x.lineWidth = 3.4; x.strokeStyle = KONTUR; for (const [f, p] of [['#eef3fa', [-6, -5, 26, -5, 34, 0, 26, 5, -6, 5]], ['#ffcf33', [-10, -12, -4, -12, -4, 12, -10, 12]], ['#8a5a30', [-25, -4, -10, -4, -10, 4, -25, 4]]]) { x.beginPath(); for (let k = 0; k < p.length; k += 2) x.lineTo(p[k], p[k + 1]); x.closePath(); x.fillStyle = f; x.fill(); x.stroke(); } x.restore(); }
    sp.forEach((q, i) => {
      const [px, py, vx, vy, r, a, af, , , bits, lade] = q; if (bits & 128) { spuren[i].length = 0; return; } const id = figs[i], boden = bits & 1, waffe = (bits & 64 ? 1 : 0) + (bits & 1024 ? 2 : 0), m = a && angriff(id, a, waffe);
      // Nachbilder bei Tempo
      const schnell = bits & 8 || bits & 2 && Math.hypot(vx, vy) > 12 || a === 'ss' || a === 'gp' || a === 're'; spuren[i].push([px, py]); if (spuren[i].length > 9) spuren[i].shift(); if (schnell && spuren[i].length > 2) { const s = spuren[i]; for (let k = 1; k < s.length; k++) { x.strokeStyle = GEIST[id].glut; x.globalAlpha = k / s.length * 0.5; x.lineWidth = k / s.length * 44; x.beginPath(); x.moveTo(s[k - 1][0], s[k - 1][1] - 48); x.lineTo(s[k][0], s[k][1] - 48); x.stroke(); } x.globalAlpha = 1; if (bits & 2 && Math.random() < 0.6) teil(px, py - 45, 1, ['#fff', '#cfd8e2'], 1.5, { g: 14 }); }
      if (boden) { x.fillStyle = '#00000040'; x.beginPath(); x.ellipse(px, py + 2, 30, 6, 0, 0, 7); x.fill(); }
      lauf[i] += Math.abs(vx) * 0.038 * k60; const wh = wehen[i]; wh[0] += (vx * r * 1.4 - wh[0]) * Math.min(1, dt * 9); wh[1] += (Math.max(-14, vy * 1.7) - wh[1]) * Math.min(1, dt * 9); if (!boden && vy < -9 && !a && !wirbel[i] && !(bits & 2)) wirbel[i] = 0.01; if (wirbel[i]) { wirbel[i] += 0.36 * k60; if (wirbel[i] > 6.28 || boden || a) wirbel[i] = 0; }
      begleiter(i, px, py, r, boden, zeit, dt);
      x.save(); x.translate(px, py); if (bits & 32 && !(bits & 1 && v.warte)) { x.strokeStyle = '#ffffffaa'; x.lineWidth = 4; x.beginPath(); x.arc(0, -48, 62 + S(zeit * 8) * 3, 0, 7); x.stroke(); } x.scale(r, 1); if (bits & 256) x.translate((Math.random() - 0.5) * 7, 0);
      if (m) effekt(i, a, af, m, zeit, false, waffe); if (bits & 4) x.globalAlpha = 0.5; const wut = lade ? 1 : undefined;
      kaempfer(x, id, { a: bits & 2 ? null : a, af, m, boden, stun: bits & 2, aus: bits & 4, dash: bits & 8, wand: bits & 16, waffe, vx: vx * r, vy, lauf: lauf[i], lade, wehen: Math.max(-14, Math.min(20, wh[0])), wehenY: wh[1], wirbel: id === 'emre' || id === 'dilek' ? wirbel[i] : 0, wut, glut: lade > 20 ? GEIST[id].glut2 : null, kleid: kleider[i] }, zeit); x.globalAlpha = 1; if (m) effekt(i, a, af, m, zeit, true, waffe); x.restore();
      // Dileks Wellensittiche fliegen mit
      if (!a && id === 'dilek') for (let k = 0; k < 3; k++) ding(x, id, k, px - r * (46 + k * 16) + S(zeit * 2 + k * 2) * 7, py - 96 - k * 13 + S(zeit * 4 + k) * 6, 0.44, r > 0 ? 0 : Math.PI, S(zeit * 22 + k * 2), 4.5);
      // Pfeil mit Namen
      const ny = py - 142 - (kleider[i]?.hoch || 0) - (id === 'dilek' ? 22 : 0); x.fillStyle = FARBEN[i]; x.strokeStyle = KONTUR; x.lineWidth = 3; x.beginPath(); x.moveTo(px - 9, ny); x.lineTo(px + 9, ny); x.lineTo(px, ny + 11); x.closePath(); x.stroke(); x.fill(); x.font = '600 17px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineWidth = 5; const n = i === ich ? 'Du' : pl[i].name; x.strokeText(n, px, ny - 5); x.fillStyle = '#fff'; x.fillText(n, px, ny - 5);
      if (Math.abs(px - cam.x) > W / 2 / cam.s || py < cam.y - Hh / 2 / cam.s) { x.fillStyle = FARBEN[i]; x.beginPath(); x.arc(Math.max(cam.x - W / 2 / cam.s + 34, Math.min(cam.x + W / 2 / cam.s - 34, px)), Math.max(cam.y - Hh / 2 / cam.s + 34, py - 45), 20, 0, 7); x.fill(); x.stroke(); }
    });
    for (const w of v.wurf) geschoss(w, t, zeit);
    for (let i = teile.length; i--;) { const p = teile[i]; p.t -= p.d * k60; if (p.t <= 0) { teile.splice(i, 1); continue; } p.x += p.vx * k60; p.y += p.vy * k60; const d = Math.pow(0.93, k60); p.vx *= d; p.vy = p.vy * d + (p.feder ? 0.05 : 0.1) * k60; x.fillStyle = p.f; if (p.feder) { x.save(); x.translate(p.x, p.y); x.rotate(p.w + S(zeit * 5 + p.w) * 0.8); x.beginPath(); x.ellipse(0, 0, p.g, p.g * 0.32, 0, 0, 7); x.fill(); x.restore(); } else { const g = p.g * p.t; x.beginPath(); x.arc(p.x, p.y, g, 0, 7); x.fill(); } }
    for (let i = ringe.length; i--;) { const p = ringe[i]; p.t -= p.d * k60; if (p.t <= 0) { ringe.splice(i, 1); continue; } x.globalAlpha = p.t; x.strokeStyle = p.f; x.lineWidth = 16 * p.t; x.beginPath(); x.arc(p.x, p.y, p.r * (1 - p.t * p.t), 0, 7); x.stroke(); x.globalAlpha = 1; } x.restore();
    for (let i = zahlen.length; i--;) { const p = zahlen[i]; p.t -= dt * 1.2; if (p.t <= 0) { zahlen.splice(i, 1); continue; } const X = W / 2 + (p.x - cam.x) * cam.s, Y = Hh / 2 + (p.y - cam.y) * cam.s - (1 - p.t) * 50; x.globalAlpha = Math.min(1, p.t * 2); schrift(x, String(p.z), X, Y, p.s ? 34 : 24, p.s ? '#ffe56b' : '#fff', KONTUR, 0); x.globalAlpha = 1; }
    if (name) { const a = (t - name.ab) / 900; if (a > 1) name = null; else { x.globalAlpha = Math.min(1, (1 - a) * 4); schrift(x, name.t, W / 2, Hh - (handy ? 26 : 40), Math.min(30, W * 0.034), GEIST[figs[ich]].glut2, KONTUR, 0, W * 0.5); x.globalAlpha = 1; } }
    B.davor(x, W, Hh, cam, zeit);
    if (blitz > 0.02) { x.fillStyle = `rgba(255,255,255,${blitz})`; x.fillRect(0, 0, W, Hh); blitz *= Math.pow(0.78, k60); }
    const g = Math.min(W * 0.16, Hh * 0.24); if (v.warte) los = t + 700; if (v.warte > 20) { const n = Math.ceil((v.warte - 20) / 60); schrift(x, String(n), W / 2, Hh * 0.4, g * (1 + ((v.warte - 20) % 60) / 120), '#ffe56b', '#ff5a5f', 0); } else if (v.warte || t < los) schrift(x, 'KÄMPFT!', W / 2, Hh * 0.4, g * 0.8, '#ffe56b', '#ff5a5f');
    if (meldung) { const a = (t - meldung.ab) / meldung.d; if (a > 1) meldung = null; else { x.globalAlpha = Math.min(1, (1 - a) * 4); schrift(x, meldung.t, W / 2, Hh * 0.24, Math.min(46, W * 0.05) * (1 + Math.max(0, 0.2 - a) * 3), '#fff', meldung.f, -0.03, W * 0.9); x.globalAlpha = 1; } }
    bilder++; summe += dt; if (summe > 2) { const fps = bilder / summe; bilder = summe = 0; if (fps < 42 && guete > (tv ? 0.4 : 0.6) && !document.hidden) { guete = Math.max(tv ? 0.4 : 0.6, guete * 0.8); kleiner = true; } } // umgestellt wird erst vor dem nächsten Malen, sonst blitzt es schwarz
  }
  Ton.musik?.(karte); rf = requestAnimationFrame(mal); let hAlt = '';
  return {
    ohneLeiste: true, muenz(m) { streu.setz(m); if (tv) m.mu.forEach((n, i) => { if (pl[i].bot) return; const b = plaetze[i].querySelector('b'); let q = b.querySelector('.tvmz'); if (!q) { b.insertAdjacentHTML('beforeend', `<span class="tvmz">${MUENZE}<u></u></span>`); q = b.querySelector('.tvmz'); } q.lastChild.textContent = n; }); },
    neu(n) {
      v = n; puffer.push({ t: performance.now(), v }); if (puffer.length > 12) puffer.shift(); if (v.kino && !kinoAb) kinoAb = performance.now() - (KINO - v.kino.t) / 60 * 1000; for (const e of v.ev) ereignis(e); if (!v.kino) { if (kinoAb) Ton.musikLeise?.(false); kinoAb = 0; }
      const h = v.sp.map(q => q[7] + ',' + q[8]).join() + v.zeit; if (h === hAlt) return; hAlt = h; box.querySelector('time').textContent = ueben ? 'Übung' : `${Math.floor(v.zeit / 60)}:${String(v.zeit % 60).padStart(2, '0')}`;
      v.sp.forEach((q, i) => { plaetze[i].style.setProperty('--s', schadenFarbe(q[7])); plaetze[i].classList.toggle('aus', q[8] <= 0); plaetze[i].querySelector('i').innerHTML = ueben ? q[7] + ' Schaden' : q[8] > 0 ? LP.repeat(q[8]) : 'raus'; });
    },
    weg() { Ton.musik?.(null); cancelAnimationFrame(rf); beob.disconnect(); weg.forEach(f => f()); }
  };
}
