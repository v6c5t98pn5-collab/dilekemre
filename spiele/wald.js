/* Laidas Wald: Darstellung, Steuerung und alle Schreckmomente. Die Regeln stehen in regeln/wald.js. */
import { fingerWache } from './finger.js';
import * as T from '../vendor/three.js';
import { kopf } from '../figuren.js';
import { AUGE, bewege, frei } from '../regeln/karten.js';
import { GREIF, HERZEN, SEITEN } from '../regeln/wald.js';
import { AKKUS, BAEUME, WALD as K, seitenOrt } from '../regeln/waldkarte.js';
import { Bau, fratze, laida, mensch, schokolade } from './modelle.js';
import { seitenbild, wald } from './waldwelt.js';
import * as Ton from './ton.js';
await Promise.all(['arena', 'wald'].map(n => document.getElementById(n + 'css') || new Promise(r => { const l = document.createElement('link'); l.id = n + 'css'; l.rel = 'stylesheet'; l.href = `spiele/${n}.css`; l.onload = l.onerror = r; document.head.append(l); })));

const G = Ton.grusel, dreh = w => Math.atan2(Math.sin(w), Math.cos(w)), eins = l => l[Math.floor(Math.random() * l.length)];
const SPRUECHE = ['Möchtest du Schokolade?', 'Ich sehe dich.', 'Bleib doch zum Essen.', 'Nur ein kleines Stück.', 'Hinter dir.', 'Lauf nicht weg, mein Schatz.', 'Du riechst so süß.'];
/* Laida spricht, wenn das Gerät eine deutsche Stimme hat */
function sprich(text) { try { if (!Ton.tonAn() || !window.speechSynthesis) return; const v = speechSynthesis.getVoices().find(q => /^de/i.test(q.lang)); if (!v) return; const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.pitch = 0.15; u.rate = 0.62; u.volume = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* ohne Stimme */ } }
/* Schokohand auf dem Bildschirm */
function hand() { const c = document.createElement('canvas'); c.className = 'klecks'; c.width = 44; c.height = 52; const x = c.getContext('2d'); x.fillStyle = '#4a2413'; for (const [a, b, w, h] of [[10, 24, 24, 20], [12, 42, 18, 5], [9, 6, 6, 20], [17, 2, 6, 24], [25, 4, 6, 22], [32, 10, 5, 17], [2, 28, 10, 6]]) x.fillRect(a, b, w, h); x.fillStyle = '#6d3a1e'; for (let i = 0; i < 46; i++) x.fillRect(9 + Math.random() * 24, 6 + Math.random() * 38, 2, 2); x.fillStyle = '#4a2413'; for (const [a, h] of [[14, 6], [22, 8], [29, 4]]) x.fillRect(a, 44, 3, h); c.style.cssText = `left:${10 + Math.random() * 50}%;top:${8 + Math.random() * 30}%;--w:${Math.round((Math.random() - 0.5) * 60)}deg`; return c; }

export default function (feld, api) {
  const ich = api.ich, pl = api.raum().plaetze, handy = matchMedia('(pointer:coarse)').matches;
  feld.innerHTML = `<div class="arena wald ${handy ? '' : 'maus'}"><canvas></canvas><canvas class="koernung" width="160" height="100"></canvas><div class="hud rand"></div><div class="hud angst"></div>
  <div class="hud oben"><svg viewBox="0 0 19 24" aria-hidden="true"><path d="M1 1h12l5 5v17H1z" fill="#d8cba6"/><path d="M5 9h9M5 13h9M5 17h6" stroke="#4a2413" stroke-width="2"/></svg><b>0 / ${SEITEN}</b><span class="hz"></span><time hidden></time></div>
  <div class="hud werte"><div class="akku">Akku<span><i></i></span></div><div class="puste">Puste<span><i></i></span></div></div><div class="hud freunde"></div>
  <div class="hud ansage"></div><div class="hud meldung"></div>
  <div class="stick"><i></i></div><button class="tast rennen">Rennen</button><button class="tast lampe an">Licht</button><button class="tast nimm" hidden>Seite nehmen</button>
  <div class="hud blitz"></div><div class="hud blattseite" hidden></div><div class="hud schwarz"><b></b><span></span></div>
  <div class="anfang"><h2>Laidas Wald</h2><p>Such im dunklen Wald die acht Seiten aus Laidas Rezeptbuch. Sie hängen an besonderen Orten. Hast du alle, geht im Norden das Tor auf.</p><p>Laida ist auch hier. Wenn sie dich jagt, renn weg oder leuchte ihr ins Gesicht: Dann wird sie langsamer.</p><button class="knopf haupt">Licht an</button><small>Achtung: sehr gruselig, laute Geräusche und flackerndes Licht. Mit Kopfhörern ist es am schlimmsten.</small></div></div>`;
  const box = feld.firstElementChild, $ = q => box.querySelector(q); let r;
  try { r = new T.WebGLRenderer({ canvas: $('canvas'), antialias: !handy, powerPreference: 'high-performance' }); }
  catch { feld.innerHTML = '<div class="brettspiel"><p style="padding:20px;text-align:center">Dein Browser kann gerade kein 3D anzeigen. Schließ andere Apps oder probier einen anderen Browser.</p></div>'; return { neu() {}, weg() {} }; }
  let guete = Math.min(devicePixelRatio || 1, handy ? 1.35 : 1.75); r.setPixelRatio(guete); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.15;
  const sz = new T.Scene(), welt = wald(sz, handy), cam = new T.PerspectiveCamera(72, 1, 0.05, 130); cam.rotation.order = 'YXZ'; sz.add(cam);

  // Taschenlampe in der Hand
  const lampe = new T.SpotLight('#fff0cf', 120, 38, 0.6, 0.65, 1.15); lampe.position.set(0.22, -0.18, 0); lampe.castShadow = true; lampe.shadow.mapSize.setScalar(handy ? 512 : 1024); lampe.shadow.camera.near = 0.4; lampe.shadow.camera.far = 30; lampe.shadow.bias = -0.002; lampe.shadow.normalBias = 0.04; cam.add(lampe, lampe.target); lampe.target.position.set(0, -0.03, -6);
  const rest = new T.PointLight('#9db4e6', 1.8, 8, 1.4); cam.add(rest); // ohne Akku sieht man gerade noch die eigenen Füße
  const greif = new T.Group(); { const b = new Bau(0.01); b.z(0.032, 0.2, '#1d2026', 0, 0, 0).z(0.046, 0.08, '#2b2f37', 0, 0, -0.13).b(0.07, 0.07, 0.012, '#fff3cf', 0, 0, -0.173).b(0.02, 0.012, 0.03, '#f0183f', 0, 0.036, -0.03).b(0.1, 0.085, 0.1, '#e0b08c', 0.012, -0.012, 0.03).b(0.115, 0.1, 0.26, '#3a2230', 0.03, -0.03, 0.19, -0.12, 0.1, 0); const m = b.netz(); m.castShadow = false; greif.add(m); } greif.position.set(0.27, -0.25, -0.5); cam.add(greif);
  // Schreckgesicht direkt vor der Kamera
  const schreckG = new T.Group(), sKopf = fratze(), sTafel = schokolade(), sLicht = new T.PointLight('#ffd8c8', 0, 3, 1.2); sKopf.position.set(0, 0, 0); sKopf.rotation.y = Math.PI; sTafel.position.set(0.52, -0.2, 0.05); sTafel.rotation.set(1.35, 0.25, -0.35); sLicht.position.set(-0.12, -0.42, 0.95); schreckG.add(sKopf, sTafel, sLicht); schreckG.visible = false; cam.add(schreckG); schreckG.traverse(o => { o.castShadow = o.receiveShadow = false; });
  // Laida selbst: groß und dünn, mit zwei Köpfen zum Tauschen
  const L = laida(false), boese = fratze(); L.g.add(boese); L.g.scale.set(1.04, 1.24, 1.04); L.g.visible = false; sz.add(L.g); const lStoffe = new Set(); L.g.traverse(o => { if (o.material?.emissive) lStoffe.add(o.material); }); for (const m of lStoffe) if (m.map && !m.vertexColors) { m.emissive.set('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.075; m.color.setScalar(0.38); }
  const augen = [-1, 1].map(s => { const q = new T.Sprite(new T.SpriteMaterial({ map: welt.glueh, color: '#ff2a1a', blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); q.scale.setScalar(0.3); q.position.set(s * 0.125, 1.6, -0.34); L.g.add(q); return q; });
  const lp = { puffer: [], x: 0, z: 0, w: 0, lauf: 0, bis: 0, art: null, takt: 0 }; let geist = null; // geist = Einbildung, nur auf diesem Handy
  // Mitspieler
  const andere = pl.map((q, i) => { if (i === ich) return null; const m = mensch(q.fig, false); m.v.forEach(v => { v.visible = false; }); sz.add(m.g); const s = new T.SpotLight('#ffeec4', 34, 20, 0.45, 0.7, 1.4); s.position.set(0.3, 1.2, -0.3); s.target.position.set(0.1, 0.8, -6); m.g.add(s, s.target); const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.font = '600 36px Fredoka, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#ffffffd0'; x.fillText(q.name, 128, 44, 250); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const n = new T.Sprite(new T.SpriteMaterial({ map: t, toneMapped: false, transparent: true, depthWrite: false })); n.scale.set(1, 0.25, 1); n.position.y = 2.2; m.g.add(n); return { ...m, s, puffer: [], lauf: 0, alt: [0, 0] }; });
  const seitenM = [], akkuM = AKKUS.map(([x, z]) => { const b = new Bau(0.01).b(0.14, 0.26, 0.14, '#2f8f4a', 0, 0.14, 0).b(0.15, 0.07, 0.15, '#e8c04a', 0, 0.24, 0).b(0.06, 0.04, 0.06, '#c9ccd4', 0, 0.3, 0).netz(), g = new T.Group(), s = new T.Sprite(new T.SpriteMaterial({ map: welt.glueh, color: '#6dff9a', blending: T.AdditiveBlending, transparent: true, opacity: 0.45, depthWrite: false })); s.position.y = 0.25; s.scale.setScalar(0.9); g.add(b, s); g.position.set(x, 0.02, z); sz.add(g); return g; });
  // Glühwürmchen, Krähen
  const wuermer = Array.from({ length: 9 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: welt.glueh, color: '#d8ff7a', blending: T.AdditiveBlending, transparent: true, opacity: 0, depthWrite: false, fog: false })); s.scale.setScalar(0.28); sz.add(s); return s; }); let wurmBis = 0, wurmStart = 0;
  const kraehen = Array.from({ length: 9 }, () => { const b = new Bau(0.02).b(0.12, 0.1, 0.34, '#0b0c10', 0, 0, 0).b(0.5, 0.03, 0.18, '#101218', 0, 0.03, 0), m = b.netz(); m.visible = false; sz.add(m); return { m, v: [0, 0, 0], t: 0 }; });

  const p = { x: 0, y: 0, z: 0, vy: 0, boden: true }; let yaw = 0, pitch = 0, leben = 0, v = null, bereit = false, tot = false, licht = true, rennt = false, puste = 1, ausser = false, vor = 0, rf, gesendet = 0, schrittW = 0, seitW = 1, n = 0, hp = HERZEN, bebt = 0, meldBis = 0, flacker = 0, dunkel = 0, seit = performance.now(), naechster = 0, letzte = [], jagt = false, hetzeUm = 0, hetzeK = 0, herzUm = 0, schreckT = null, schlussDa = false, nah = -1, korn = 0, bilder = 0, summe = 0, zu = false, uhren = [];
  let stick = null, mx = 0, mz = 0; const blicke = new Map(), tasten = new Set(), st = $('.stick'), knopf = st.firstElementChild;
  const spaeter = (ms, f) => { uhren.push(setTimeout(() => { if (!zu) f(); }, ms)); }, meld = (t, d = 2600) => { $('.meldung').textContent = t; meldBis = performance.now() + d; };
  const ansage = (t, u = '', f = '#fff') => { const d = document.createElement('div'); d.innerHTML = '<b></b><span></span>'; d.firstChild.textContent = t; d.lastChild.textContent = u; d.style.setProperty('--f', f); $('.ansage').replaceChildren(d); setTimeout(() => d.remove(), 1900); };
  const schwarz = (t, u = '', an = true, weiss = false) => { const s = $('.schwarz'); s.children[0].textContent = t; s.children[1].textContent = u; s.classList.toggle('da', an); s.classList.toggle('weiss', weiss); };
  const vorn = (d, seite = 0) => [p.x - Math.sin(yaw) * d + Math.cos(yaw) * seite, p.z - Math.cos(yaw) * d - Math.sin(yaw) * seite], pan = (x, z) => { const a = x - p.x, b = z - p.z, d = Math.hypot(a, b) || 1; return Math.max(-0.9, Math.min(0.9, (a * Math.cos(yaw) - b * Math.sin(yaw)) / d)); };
  const freiHier = (x, z, q = 0.45) => Math.abs(x) < K.g - 1 && Math.abs(z) < K.g - 1 && !K.boxen.some(b => x + q > b.x0 && x - q < b.x1 && z + q > b.z0 && z - q < b.z1 && b.y0 < 2);

  // ---- Schreckmomente ----
  /* Gesicht springt in die Kamera; kopfueber = fällt von oben herunter */
  function gesicht(dauer = 0.55, { lang = false, kopfueber = false, tafel = lang } = {}) { schreckT = { t: 0, start: performance.now(), dauer, kopfueber }; schreckG.visible = true; box.classList.add('schreck'); sTafel.visible = tafel; G('schrei', lang ? 1 : 0, 0, lang ? 1 : 0.85); bebt = Math.max(bebt, lang ? 1.6 : 1); navigator.vibrate?.(lang ? [120, 40, 260] : 140); }
  const SCHRECKEN = {
    // laut
    gesicht: { laut: 1, tu() { G('sog', 0.9); flacker = 0.9; spaeter(900, () => gesicht(0.5)); } },
    kopfueber: { laut: 1, tu() { G('knacks', 0, 0.5); spaeter(700, () => gesicht(0.75, { kopfueber: true })); } },
    vormir: { laut: 1, geht: () => { const q = vorn(3.4); return freiHier(...q) && frei([p.x, 1.4, p.z], [q[0], 1.4, q[1]], K) && [q]; }, tu([q]) { flacker = 0.7; dunkel = 0.75; spaeter(650, () => { geist = { x: q[0], z: q[1], bis: performance.now() + 620, art: 'jagt' }; G('stich', 1); bebt = 0.7; }); spaeter(1270, () => { dunkel = 0.35; }); } },
    huscht: { laut: 1, geht: () => { const s = Math.random() < 0.5 ? -1 : 1, a = vorn(7, s * 5.5), b = vorn(6.2, -s * 5.5), m = vorn(6.6); return frei([p.x, 1.4, p.z], [m[0], 1.4, m[1]], K) && [a, b]; }, tu([a, b]) { geist = { x: a[0], z: a[1], von: a, nach: b, start: performance.now(), bis: performance.now() + 950, art: 'jagt' }; G('stich', 0.75, pan(...a)); for (let i = 0; i < 5; i++) spaeter(i * 170, () => G('ihrSchritt', pan(...a) * (1 - i * 0.4), 0.8)); } },
    hinterdir: { laut: 1, tu() { for (let i = 0; i < 7; i++) spaeter(i * (330 - i * 25), () => G('ihrSchritt', (i % 2 ? 0.25 : -0.25), 0.2 + i * 0.12)); spaeter(1700, () => { const q = vorn(-2.2); if (freiHier(...q)) geist = { x: q[0], z: q[1], bis: performance.now() + 2600, art: 'jagt', blick: 1 }; else gesicht(0.4); }); } },
    kraehen: { laut: 1, tu() { const q = vorn(5, (Math.random() - 0.5) * 5); kraehen.forEach(k => { k.m.visible = true; k.t = 2.6; k.m.position.set(q[0] + Math.random() * 2, 0.5 + Math.random(), q[1] + Math.random() * 2); const a = Math.random() * 6.3; k.v = [(p.x - q[0]) * 0.5 + Math.cos(a) * 3, 2.2 + Math.random() * 2, (p.z - q[1]) * 0.5 + Math.sin(a) * 3]; }); G('kraehen', pan(...q)); G('stich', 0.35); bebt = 0.4; } },
    baum: { laut: 1, tu() { const s = Math.random() < 0.5 ? -0.8 : 0.8; G('baumfall', s); spaeter(1450, () => { bebt = 1.3; navigator.vibrate?.(90); }); } },
    schokohand: { laut: 1, tu() { box.append(hand()); G('platsch'); G('stich', 0.55); bebt = 0.6; spaeter(260, () => { box.append(hand()); G('platsch'); }); spaeter(5400, () => box.querySelectorAll('.klecks').forEach(k => k.remove())); } },
    // leise, bauen Spannung auf
    fluestern: { tu() { G('fluestern', Math.random() < 0.5 ? -0.95 : 0.95, 0.6); spaeter(500, () => sprich(eins(SPRUECHE))); } },
    knacks: { tu() { const s = Math.random() < 0.5 ? -0.8 : 0.8; G('knacks', s, 0.6); spaeter(900, () => G('knacks', s * 0.6, 0.8)); } },
    kichern: { tu() { G('kichern', (Math.random() - 0.5) * 1.8, 0.32); } },
    spieluhr: { tu() { G('spieluhr', (Math.random() - 0.5) * 1.6, 0.17); spaeter(5600, () => { if (!jagt && !tot && Math.random() < 0.5) gesicht(0.45); }); } },
    lichtaus: { tu() { G('klick'); dunkel = 1; spaeter(1900, () => { dunkel = 0; G('klick'); if (Math.random() < 0.55) { const q = vorn(2.6); if (freiHier(...q)) { geist = { x: q[0], z: q[1], bis: performance.now() + 480, art: 'jagt' }; G('stich', 0.95); bebt = 0.7; } } }); } },
    tuer: { tu() { G('tuer', (Math.random() - 0.5) * 1.6); } }
  };
  function regie(jetzt) {
    if (!bereit || tot || jagt || lp.art || geist || schreckT || !$('.blattseite').hidden || schlussDa || ausser) { naechster = Math.max(naechster, jetzt + 3500); return; }
    if (jetzt < naechster) return;
    const laut = Math.random() < 0.6, l = Object.keys(SCHRECKEN).filter(k => !!SCHRECKEN[k].laut === laut && !letzte.includes(k)), k = eins(l), s = SCHRECKEN[k], mit = s.geht ? s.geht() : [];
    if (!mit) { naechster = jetzt + 400; return; }
    letzte.push(k); if (letzte.length > 4) letzte.shift(); s.tu(mit); naechster = jetzt + Math.max(7500, 15500 - n * 1000) * (0.7 + Math.random() * 0.7) * (laut ? 1.15 : 0.7);
  }

  // ---- Eingabe ----
  const RAD = 54, stelle = () => Object.assign(st.style, { left: stick.x - 62 + 'px', top: stick.y - 62 + 'px', bottom: 'auto' });
  function runter(e) {
    if (e.target.closest('.tast,.anfang')) return;
    if (!handy && e.pointerType === 'mouse') { if (document.pointerLockElement !== box) try { box.requestPointerLock()?.catch?.(() => {}); } catch { /* ohne Mausfang */ } return; }
    e.preventDefault(); const q = box.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top;
    if (x < q.width * 0.45 && !stick) { stick = { id: e.pointerId, x, y }; st.classList.add('an'); stelle(); } else blicke.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  const schau = (dx, dy) => { yaw -= dx * 0.0052; pitch = Math.max(-1.4, Math.min(1.4, pitch - dy * 0.0046)); };
  function zieht(e) {
    if (stick?.id === e.pointerId) { const q = box.getBoundingClientRect(); let a = e.clientX - q.left - stick.x, b = e.clientY - q.top - stick.y; const l = Math.hypot(a, b) || 1; if (l > RAD * 1.35) { const z = l - RAD * 1.35; stick.x += a / l * z; stick.y += b / l * z; stelle(); } const m = Math.min(1, RAD / l), s = Math.max(0, (l * m / RAD - 0.12) / 0.88); knopf.style.transform = `translate(${a * m}px,${b * m}px)`; mx = a / l * s; mz = b / l * s; }
    else if (blicke.has(e.pointerId)) { const f = blicke.get(e.pointerId); schau(e.clientX - f.x, e.clientY - f.y); f.x = e.clientX; f.y = e.clientY; }
    else if (document.pointerLockElement === box) schau(e.movementX * 0.45, e.movementY * 0.45);
  }
  function hoch(e) { if (stick?.id === e.pointerId) { stick = null; mx = mz = 0; knopf.style.transform = ''; st.removeAttribute('style'); st.classList.remove('an'); } blicke.delete(e.pointerId); }
  const lichtUm = () => { licht = !licht; $('.lampe').classList.toggle('an', licht); G('klick'); }, rennUm = x => { rennt = x; $('.rennen').classList.toggle('an', x); }, nimm = () => { if (nah >= 0) api.zug({ tu: 'seite', k: nah }); };
  const taste = e => { if (document.getElementById('blatt').open) return; if (e.type === 'keyup') return tasten.delete(e.code); if (!bereit && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); return los(); } if (e.repeat) return; tasten.add(e.code); if (e.code === 'KeyF') lichtUm(); if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); nimm(); } };
  const stopp = () => { tasten.clear(); blicke.clear(); if (stick) hoch({ pointerId: stick.id }); };
  box.addEventListener('pointerdown', runter); addEventListener('pointermove', zieht); addEventListener('pointerup', hoch); addEventListener('pointercancel', hoch); addEventListener('keydown', taste); addEventListener('keyup', taste); addEventListener('blur', stopp); box.addEventListener('contextmenu', e => e.preventDefault());
  const wache = fingerWache(() => [...(stick ? [stick.id] : []), ...blicke.keys()], hoch, stopp);
  $('.rennen').onpointerdown = e => { e.preventDefault(); rennUm(!rennt); }; $('.lampe').onpointerdown = e => { e.preventDefault(); lichtUm(); }; $('.nimm').onpointerdown = e => { e.preventDefault(); nimm(); };
  function los() { if (bereit) return; bereit = true; $('.anfang').hidden = true; seit = performance.now(); naechster = seit + 11000; setTimeout(() => { if (zu) return; G('klick'); G('grundton'); }, 60); try { speechSynthesis?.getVoices(); } catch { /* egal */ } meld(handy ? 'Links laufen, rechts umschauen' : 'WASD laufen, Umschalt rennen, F Licht, E nehmen', 5000); if (!handy) try { box.requestPointerLock()?.catch?.(() => {}); } catch { /* egal */ } }
  $('.anfang .knopf').onclick = los;
  function groesse() { const q = box.getBoundingClientRect(); if (!q.width) return; r.setSize(q.width, q.height, false); cam.aspect = q.width / q.height; cam.fov = cam.aspect < 1 ? 80 : 70; cam.updateProjectionMatrix(); greif.position.x = cam.aspect < 1 ? 0.16 : 0.27; }
  const beob = new ResizeObserver(groesse); beob.observe(box); groesse();
  const kx = $('.koernung').getContext('2d'), kbilder = Array.from({ length: 5 }, () => { const d = kx.createImageData(160, 100); for (let i = 0; i < d.data.length; i += 4) { const g = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = g; d.data[i + 3] = 255; } return d; });

  /* Zwischen zwei Meldungen des Servers weich zeichnen */
  function mische(f, t) { const z = t - 110; while (f.length > 2 && f[1].t < z) f.shift(); if (!f.length) return null; const a = f[0], b = f[1] || a, k = b.t > a.t ? Math.max(0, Math.min(1, (z - a.t) / (b.t - a.t))) : 1; return [a.p[0] + (b.p[0] - a.p[0]) * k, a.p[2] + (b.p[2] - a.p[2]) * k, a.p[3] + dreh(b.p[3] - a.p[3]) * k, a.p[1] + (b.p[1] - a.p[1]) * k]; }
  function zeigLaida(t, dt) {
    let x, z, w, art;
    if (lp.art) { const q = mische(lp.puffer, t); if (!q) return; [x, z, w] = q; art = lp.art; }
    else if (geist) {
      if (t > geist.bis) { geist = null; L.g.visible = false; return; }
      ({ x, z, art } = geist); if (geist.von) { const k = Math.min(1, (t - geist.start) / (geist.bis - geist.start)); x = geist.von[0] + (geist.nach[0] - geist.von[0]) * k; z = geist.von[1] + (geist.nach[1] - geist.von[1]) * k; w = Math.atan2(-(geist.nach[0] - geist.von[0]), -(geist.nach[1] - geist.von[1])); } else w = Math.atan2(-(p.x - x), -(p.z - z));
      if (geist.blick && Math.abs(dreh(Math.atan2(-(x - p.x), -(z - p.z)) - yaw)) < 0.75) { geist = null; L.g.visible = false; gesicht(0.6); return; } // umgedreht!
    } else { L.g.visible = false; return; }
    const weg = Math.hypot(x - lp.x, z - lp.z); lp.x = x; lp.z = z; if (weg < 1) lp.lauf += weg * 2.6; const jg = art === 'jagt', s = t / 1000, sw = jg ? Math.sin(lp.lauf) * 0.85 : 0;
    L.g.visible = true; L.g.position.set(x, jg ? Math.abs(Math.sin(lp.lauf)) * 0.07 : 0, z); L.g.rotation.set(jg ? -0.13 : 0, w, jg ? Math.sin(s * 31) * 0.035 : 0);
    L.k.visible = !jg; boese.visible = jg; const zuck = Math.sin(s * 2.3) > 0.93 ? 0.5 : 0; L.k.rotation.set(0, 0, 0.3 * Math.sin(s * 0.7) + zuck * Math.sin(s * 50) * 0.4); boese.rotation.set(0.05, 0, Math.sin(s * 27) * 0.16 + 0.12);
    L.b[0].rotation.x = sw; L.b[1].rotation.x = -sw; L.arme[0].rotation.x = jg ? 1.5 + Math.sin(s * 19) * 0.14 : 0.04; L.arme[1].rotation.x = jg ? 1.75 + Math.sin(s * 17) * 0.18 : 0.75 + Math.sin(s * 1.1) * 0.05; L.arme[0].rotation.z = jg ? -0.12 : 0;
    augen.forEach(q => { q.material.opacity = jg ? 0.75 : 0.42 + Math.sin(s * 3) * 0.1; });
  }

  function bild(t) {
    rf = requestAnimationFrame(bild); const dt = Math.min(0.05, (t - vor) / 1000 || 0.016), s = t / 1000; vor = t; if (!v) return;
    const offen = n >= SEITEN, m = v.sp[ich];
    // laufen
    let ax = mx + (tasten.has('KeyD') ? 1 : 0) - (tasten.has('KeyA') ? 1 : 0), az = mz + (tasten.has('KeyS') ? 1 : 0) - (tasten.has('KeyW') ? 1 : 0), la = Math.hypot(ax, az); if (la > 1) { ax /= la; az /= la; la = 1; }
    if (tasten.has('ArrowLeft')) yaw += dt * 2; if (tasten.has('ArrowRight')) yaw -= dt * 2;
    const will = (rennt || tasten.has('ShiftLeft')) && la > 0.3, kann = will && puste > 0; puste = Math.max(-0.25, Math.min(1, puste + (kann ? -dt / 6.5 : dt / 9))); if (will && puste <= 0 && rennt) rennUm(false);
    let v1 = 0; if (bereit && !tot && !ausser) { const v0 = kann ? 5.1 : 3.05, x = p.x, z = p.z; bewege(p, (ax * Math.cos(yaw) + az * Math.sin(yaw)) * v0 * dt, (az * Math.cos(yaw) - ax * Math.sin(yaw)) * v0 * dt, dt, K); v1 = Math.hypot(p.x - x, p.z - z); schrittW += v1; if (schrittW > (kann ? 1.35 : 0.95)) { schrittW = 0; seitW *= -1; G('schritt', kann); } }
    // Kamera; nach dem Ausscheiden bei den anderen zuschauen
    const zuschau = (m.tot > 99 || m.raus) && !v.schluss ? andere.find((o, i) => o && !v.sp[i].raus && v.sp[i].tot < 99 && !pl[i].bot) || andere.find((o, i) => o && !v.sp[i].raus && v.sp[i].tot < 99) : null;
    bebt = Math.max(0, bebt - dt * 1.6); const zit = () => (Math.random() - 0.5) * bebt * 0.09;
    if (zuschau && !schreckT) { const g = zuschau.g, w = g.rotation.y; cam.position.set(g.position.x + Math.sin(w) * 2.4, 2.3, g.position.z + Math.cos(w) * 2.4); cam.rotation.set(-0.16, w, 0); if ($('.schwarz').classList.contains('da')) schwarz('', '', false); }
    else { const wp = Math.sin(schrittW / (kann ? 1.35 : 0.95) * Math.PI); cam.position.set(p.x + zit(), p.y + AUGE + (v1 ? wp * (kann ? 0.07 : 0.035) : Math.sin(s * 1.6) * 0.008) + zit(), p.z + zit()); cam.rotation.set(pitch + zit() * 0.6, yaw, (v1 ? wp * seitW * 0.012 : 0) + zit() * 0.5); }
    greif.visible = !zuschau && !schreckT && !tot; greif.position.y = -0.25 + Math.sin(s * 1.6) * 0.004 - (v1 ? Math.abs(Math.sin(schrittW * 3)) * 0.012 : 0);
    // Licht: Akku, Flackern, Aussetzer
    flacker = Math.max(0, flacker - dt); dunkel = Math.max(0, dunkel); if (dunkel && dunkel < 1) dunkel = Math.max(0, dunkel - dt); const lDa = lp.art ? Math.hypot(lp.x - p.x, lp.z - p.z) : 99, wackelig = flacker > 0 || lDa < 9 && lp.art === 'jagt' || m.akku < 12;
    let h = licht && m.akku > 0 && !tot ? 1 : 0; if (wackelig && Math.random() < 0.28) h *= 0.15 + Math.random() * 0.4; if (dunkel === 1 || dunkel > 0.36) h = 0; if (m.akku < 25) h *= 0.5 + m.akku / 50; lampe.intensity = (schreckT ? 0 : 120) * h;
    welt.schritt(s, dt, zuschau ? { x: zuschau.g.position.x, z: zuschau.g.position.z } : p, offen);
    // Mitspieler
    andere.forEach((o, i) => { if (!o) return; const q = mische(o.puffer, t), d = v.sp[i]; o.g.visible = !!q && !d.raus && !(d.tot > 0); if (!o.g.visible) return; o.g.position.set(q[0], q[3], q[1]); o.g.rotation.y = q[2]; const w = Math.hypot(q[0] - o.alt[0], q[1] - o.alt[1]); o.alt = [q[0], q[1]]; if (w < 1) o.lauf += w * 3; const sw = w > 0.004 ? Math.sin(o.lauf) * 0.7 : 0; o.b[0].rotation.x = sw; o.b[1].rotation.x = -sw; o.s.intensity = d.licht ? 34 : 0; });
    zeigLaida(t, dt);
    // Schreckgesicht
    if (schreckT) { const q = schreckT; q.t = Math.max(0, t - q.start) / 1000; const k = Math.min(1, q.t / 0.11), ende = q.t > q.dauer; const z = -2.8 + k * 1.86, y = q.kopfueber ? 1.6 - k * 1.6 : -0.5 + k * 0.5; schreckG.position.set((Math.random() - 0.5) * 0.05, y - 0.02 + (Math.random() - 0.5) * 0.05, z + Math.sin(q.t * 34) * 0.035); sKopf.rotation.set(Math.sin(q.t * 41) * 0.09, Math.PI + Math.sin(q.t * 37) * 0.13, (q.kopfueber ? Math.PI : 0) + Math.sin(q.t * 29) * 0.17); sLicht.intensity = 1.5 + Math.random() * 0.9; if (ende) { schreckT = null; box.classList.remove('schreck'); schreckG.visible = false; sLicht.intensity = 0; } }
    // Nähe: Rauschen, roter Rand, Herzschlag, Hetzmusik
    const x = lp.art ? Math.max(0, Math.min(1, (lp.art === 'jagt' ? 15 - lDa : 10 - lDa) / 12)) : geist ? 0.35 : 0; G('nahe', tot ? 0 : x); if (++korn % 3 === 0) kx.putImageData(kbilder[Math.floor(Math.random() * 5)], 0, 0); $('.koernung').style.opacity = (schreckT ? 0.32 : 0.045 + x * 0.3).toFixed(2); $('.angst').style.opacity = tot ? 0 : (jagt ? 0.35 + x * 0.5 : x * 0.4).toFixed(2);
    if (jagt && !tot && bereit && t > hetzeUm) { G('hetze', hetzeK++, 0.5 + x * 0.6); hetzeUm = t + 1360; } if (bereit && !tot && (x > 0.05 || n > 4) && t > herzUm) { G('herz', 0.25 + x * 0.6); herzUm = t + 1000 - x * 560; }
    if (lp.art === 'jagt' && t > lp.takt) { lp.takt = t + 300; G('ihrSchritt', pan(lp.x, lp.z), Math.max(0, 1 - lDa / 20)); }
    // Seite in Reichweite?
    nah = -1; if (bereit && !tot && !ausser) v.wo.forEach((o, k) => { if (v.seiten[k]) return; const q = seitenOrt(o), a = q[0] - p.x, b = q[2] - p.z, d = Math.hypot(a, b); if (d < GREIF - 0.2 && (d < 0.9 || Math.abs(dreh(Math.atan2(-a, -b) - yaw)) < 1.1)) nah = k; }); if ($('.nimm').hidden === nah >= 0) $('.nimm').hidden = nah < 0;
    // Glühwürmchen zeigen nach langer Suche den Weg
    if (bereit && !tot && !ausser && !jagt && t - seit > (offen ? 9000 : 42000) && t > wurmBis) { wurmStart = t; wurmBis = t + 15000; seit = t - (offen ? 0 : 14000); meld(offen ? 'Folge den Glühwürmchen zum Tor!' : 'Folge den Glühwürmchen'); }
    if (t < wurmBis) { let zi = offen ? [0, 0, -K.g + 1] : null, b = 1e9; if (!offen) v.wo.forEach((o, k) => { if (v.seiten[k]) return; const q = seitenOrt(o), d = Math.hypot(q[0] - p.x, q[2] - p.z); if (d < b) { b = d; zi = q; } }); if (zi) { const a = zi[0] - p.x, c = zi[2] - p.z, d = Math.hypot(a, c) || 1; wuermer.forEach((w, i) => { const e = Math.min(d, 2.2 + i * 0.8); w.position.set(p.x + a / d * e + Math.sin(s * 1.7 + i * 2) * 0.35, 1.25 + Math.sin(s * 2.3 + i) * 0.25, p.z + c / d * e + Math.cos(s * 1.3 + i * 3) * 0.35); w.material.opacity = Math.min(1, (t - wurmStart) / 900, (wurmBis - t) / 900) * (0.6 + Math.sin(s * 5 + i) * 0.4); }); } } else if (wuermer[0].material.opacity) wuermer.forEach(w => { w.material.opacity = 0; });
    for (const k of kraehen) if (k.t > 0) { k.t -= dt; k.m.position.x += k.v[0] * dt; k.m.position.y += k.v[1] * dt; k.m.position.z += k.v[2] * dt; k.m.rotation.set(0.3, Math.atan2(-k.v[0], -k.v[2]), Math.sin(s * 34 + k.v[0]) * 0.7); if (k.t <= 0) k.m.visible = false; }
    regie(t);
    $('.puste i').style.transform = `scaleX(${Math.max(0, puste).toFixed(2)})`; $('.puste').classList.toggle('knapp', puste < 0.2); if (meldBis && t > meldBis) { $('.meldung').textContent = ''; meldBis = 0; }
    if (bereit && !tot && !ausser && t - gesendet > 50) { gesendet = t; api.zug({ tu: 'pos', l: leben, p: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), +yaw.toFixed(2), +pitch.toFixed(2)], licht: licht && dunkel < 0.4 }); }
    bilder++; summe += dt; if (summe > 2.5) { const f = bilder / summe; bilder = summe = 0; if (f < 34 && !document.hidden) { if (guete > 0.75) { guete = Math.max(0.7, guete * 0.82); r.setPixelRatio(guete); groesse(); } else lampe.castShadow = false; } }
    r.render(sz, cam);
  }
  rf = requestAnimationFrame(bild);

  function gefunden(e) {
    seit = performance.now(); wurmBis = 0; const wer = e.i === ich ? 'Du hast' : `${pl[e.i].name} hat`; G('papier'); const b = $('.oben b'); b.classList.remove('neu'); void b.offsetWidth; b.classList.add('neu');
    if (e.i !== ich) return meld(`${wer} eine Seite gefunden`);
    const w = $('.blattseite'); w.replaceChildren(seitenbild(e.k, 4).image); w.hidden = false;
    spaeter(1500, () => { w.hidden = true; if (n >= SEITEN || jagt || tot) return; if (e.n % 2 === 0 || Math.random() < 0.3) gesicht(0.55); else if (Math.random() < 0.6) { G('fluestern', 0.8, 0.6); sprich(eins(SPRUECHE)); } }); naechster = performance.now() + 9000;
  }
  function neuerStand(nv) {
    v = nv; const m = v.sp[ich], t = performance.now();
    if (!seitenM.length) v.wo.forEach((o, k) => { const [x, y, z, w] = seitenOrt(o), bi = seitenbild(k), q = new T.Mesh(new T.PlaneGeometry(0.46, 0.6), new T.MeshLambertMaterial({ map: bi, color: '#707070', emissive: '#ffffff', emissiveMap: bi, emissiveIntensity: 0.16, side: T.DoubleSide })), g = new T.Group(), s = new T.Sprite(new T.SpriteMaterial({ map: welt.glueh, color: '#ffe0a0', blending: T.AdditiveBlending, transparent: true, opacity: 0.26, depthWrite: false })); s.scale.setScalar(1.7); s.position.z = 0.12; g.add(q, s); g.position.set(x, y, z); g.rotation.y = w; sz.add(g); seitenM.push(g); });
    if (m.l !== leben) { leben = m.l; [p.x, p.y, p.z, yaw] = m.p; pitch = 0; p.vy = 0; puste = 1; if (tot) { schwarz('', '', false); meld(`Noch ${m.hp} ${m.hp === 1 ? 'Herz' : 'Herzen'}. Sei vorsichtig!`, 3500); naechster = t + 9000; } }
    tot = m.tot > 0; ausser = m.raus; n = v.n; hp = m.hp; const L1 = v.laida; if (L1) { if (!lp.art) lp.puffer.length = 0; geist = null; lp.art = L1.art; lp.puffer.push({ t, p: L1.p }); } else { lp.art = null; } if (lp.puffer.length > 30) lp.puffer.shift(); jagt = L1?.art === 'jagt' && L1.ziel === ich;
    andere.forEach((o, i) => { if (!o) return; o.puffer.push({ t, p: v.sp[i].p }); if (o.puffer.length > 30) o.puffer.shift(); });
    seitenM.forEach((g, k) => { g.visible = !v.seiten[k]; }); akkuM.forEach((g, k) => { g.visible = v.akkus[k]; });
    const b = $('.oben b'), tx = `${n} / ${SEITEN}`; if (b.textContent !== tx) b.textContent = tx; const hz = $('.hz'); if (hz.dataset.n !== '' + hp) { hz.dataset.n = hp; hz.innerHTML = Array.from({ length: HERZEN }, (_, i) => `<span class="lp ${i < hp ? '' : 'leer'}"></span>`).join(''); }
    const ti = $('time'); ti.hidden = v.zeit > 120; ti.textContent = `${Math.floor(v.zeit / 60)}:${String(v.zeit % 60).padStart(2, '0')}`; $('.akku i').style.transform = `scaleX(${m.akku / 100})`; if (!m.akku && !$('.akku').classList.contains('leer') && !tot) meld('Akku leer! Such eine Batterie, sie leuchten grün', 4500); $('.akku').classList.toggle('leer', !m.akku); $('.akku').classList.toggle('knapp', m.akku < 20);
    if (pl.length > 1) { const h = pl.map((q, i) => (i === ich ? '' : `<div class="${v.sp[i].raus || v.sp[i].tot > 99 ? 'raus' : ''}">${kopf(q.fig)}<span>${v.sp[i].raus ? 'draußen' : v.sp[i].tot > 0 ? 'erwischt' : `${v.sp[i].hp} ${v.sp[i].hp === 1 ? 'Herz' : 'Herzen'}`}</span></div>`)).join(''), f = $('.freunde'); if (f.dataset.h !== h) { f.dataset.h = h; f.innerHTML = h; } }
    for (const e of v.ev) {
      if (e.e === 'seite') gefunden(e);
      if (e.e === 'akku' && e.i === ich) { G('akku'); meld('Neue Batterie'); }
      if (e.e === 'da' && e.i === ich && bereit) { if (e.hinten) { G('fluestern', 0, 0.7); spaeter(600, () => sprich('Hinter dir.')); } else { G('stich', 0.5); flacker = 0.4; } }
      if (e.e === 'jagd') { if (e.i === ich) { ansage('Lauf!', 'Laida ist hinter dir her', '#ff3b3b'); G('stich', 1); hetzeUm = t + 500; navigator.vibrate?.([80, 60, 80]); } else meld(`Laida jagt ${pl[e.i].name}!`); }
      if (e.e === 'weg' && e.i === ich) { G('kichern', 0.4, 0.25); flacker = 0.6; }
      if (e.e === 'gefasst') { if (e.i === ich) { rennUm(false); gesicht(1.9, { lang: true }); spaeter(1850, () => { schwarz(e.hp ? 'Laida hat dich erwischt' : 'Laida hat dich', e.hp ? 'Du wachst gleich wieder auf …' : 'Es gibt jetzt Schokolade. Für immer.'); G('kichern', 0, 0.4); }); } else { meld(`Laida hat ${pl[e.i].name} erwischt`); G('schrei', 1, 0.5, 0.25); } }
      if (e.e === 'tor') spaeter(1600, () => { ansage('Das Tor ist offen!', 'Lauf zum Licht im Norden', '#ffd98a'); G('torAuf'); seit = performance.now() - 6000; bebt = 0.8; });
      if (e.e === 'raus') { if (e.i === ich) { G('frei'); schwarz('Du bist draußen!', 'Endlich in Sicherheit …', true, true); if (!v.schluss && v.sp.some((q, i) => i !== ich && !q.raus && q.tot < 99)) spaeter(2300, () => { if (!schlussDa) schwarz('', '', false); }); } else meld(`${pl[e.i].name} ist entkommen`); }
    }
    if (v.schluss && !schlussDa) { schlussDa = true; if (m.raus) { spaeter(3100, () => { schwarz('', '', false); gesicht(1.7, { lang: true }); }); spaeter(4750, () => schwarz('Du bist draußen!', 'Oder etwa nicht?', true)); } }
    if (api.raum().status === 'ende' && document.pointerLockElement === box) document.exitPointerLock();
  }
  return {
    ohneLeiste: true, neu: neuerStand,
    weg() {
      wache(); zu = true; uhren.forEach(clearTimeout); cancelAnimationFrame(rf); G('halt'); try { speechSynthesis?.cancel(); } catch { /* egal */ } beob.disconnect(); if (document.pointerLockElement === box) document.exitPointerLock();
      removeEventListener('pointermove', zieht); removeEventListener('pointerup', hoch); removeEventListener('pointercancel', hoch); removeEventListener('keydown', taste); removeEventListener('keyup', taste); removeEventListener('blur', stopp);
      sz.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); } }); r.dispose(); r.forceContextLoss();
    }
  };
}
