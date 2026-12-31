/* Hüpf rüber: Ansicht und Steuerung. Tippen hüpft vor, Wischen in die Richtung. Gerechnet wird hier sofort und genauso auf dem Server (regeln/huepf.js). */
import * as T from '../vendor/three.js';
import { HALB, HUEPFER, NACHSPIEL, RUNDE, SPRUNG, ZUG, huepf, kante, mitte, neueFigur, ort, schicksal, strecke, zugZeit } from '../regeln/huepf.js';
import { KOHLE, baer, blitz, figur, figurenWeg, klavier, riss, pose } from './huepffiguren.js';
import { HOEHE, Kruemel, Welt, adler, reifen } from './huepfwelt.js';
import { fingerWache } from './finger.js';
import { musik } from './ton.js';

const css = document.getElementById('huepfcss') || Object.assign(document.createElement('link'), { id: 'huepfcss', rel: 'stylesheet', href: 'spiele/huepf.css' });
if (!css.isConnected) { document.head.append(css); await new Promise(r => { css.onload = css.onerror = r; }); }
const TV = globalThis.FERNBILD || 0, ALLE = Object.keys(HUEPFER), ORT = 'dilekemre.huepf-', FIGORT = 'figur' + (TV ? '-tv' + TV : ''); // am Fernseher hat jeder Rahmen seine eigene Figur
const lies = k => { try { return localStorage.getItem(ORT + k); } catch { return null; } }, merke = (k, v) => { try { localStorage.setItem(ORT + k, v); } catch { /* privater Modus */ } };
const FARBE = { seker: '#7cc7f5', yusuf: '#b8e986', pamuk: '#5b7fd6', yumus: '#ffb199', fips: '#8fd9c8', funkel: '#ffd98a', lilli: '#b9a5f2', watschel: '#a8e0f7', bommel: '#f7a8a0', flamme: '#8cb8f0', blubbi: '#ffd1a3', quax: '#f5b6d8', knut: '#9fdca0', mochi: '#f7c65c', resho: '#e9a3a3', kurt: '#a9c6b4', schoki: '#ffc2d4', demet: '#fff0b8' };
const BILDER = {}; let gewaehlt = false; // Vorschaubilder der Figuren; gewaehlt = in diesem Besuch schon eine Figur ausgesucht
const NACH = [0, -Math.PI / 2, Math.PI, Math.PI / 2], WINKEL = 0.27, NEIG = 0.9, TAN = Math.tan(11 * Math.PI / 180);
const schoen = n => n.replace(/[Şş]/g, z => `<i class="h-s${z === 'ş' ? ' k' : ''}">${z}</i>`); // Fredoka hat kein Ş: Es wird aus S und Häkchen gebaut (app.css)
const weich = x => x * x * (3 - 2 * x), zwischen = (a, b, k) => a + (b - a) * k;

export default function (feld, api) {
  const ich = api.ich, pl = api.raum().plaetze, solo = pl.length === 1, handy = matchMedia('(pointer: coarse)').matches;
  feld.innerHTML = `<div class="flug huepf"><canvas></canvas><div class="h-namen"></div><div class="h-oben"><b>0</b><span><i></i><em>0</em><u></u></span></div><div class="h-liste"></div><div class="h-ansage"></div><div class="h-tipp"></div><div class="h-schau" hidden><button aria-label="Vorige Figur">‹</button><span><small>Du schaust zu</small><b></b></span><button aria-label="Nächste Figur">›</button></div><button class="knopf h-wechsel" hidden>Figur wechseln</button>
  <div class="anfang" hidden><div class="h-kopf"><h2></h2><p></p></div><button class="knopf haupt h-los">Los geht’s!</button><div class="h-wahl">${ALLE.map(f => `<button data-f="${f}" style="--f:${FARBE[f]}"><img alt="" ${BILDER[f] ? `src="${BILDER[f]}"` : ''}><span><b>${schoen(HUEPFER[f][0])}</b></span></button>`).join('')}</div><small></small></div></div>`;
  const box = feld.firstElementChild, $ = q => box.querySelector(q), cv = $('canvas'), start0 = $('.anfang'); let r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: !TV, powerPreference: 'high-performance' }); }
  catch { feld.innerHTML = '<div class="brettspiel"><p style="padding:20px;text-align:center">Dein Browser kann gerade kein 3D anzeigen. Schließ andere Apps oder probier einen anderen Browser.</p></div>'; return { neu() {}, weg() {} }; }
  let guete = Math.min(devicePixelRatio || 1, handy ? 1.75 : 2), schattenAn = true;
  r.setPixelRatio(guete); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = T.NeutralToneMapping;
  const sz = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, 1, 160), sonne = new T.DirectionalLight('#fff1d2', 2.4), krumen = new Kruemel(sz); sz.background = new T.Color('#86ba3a');
  sz.add(new T.HemisphereLight('#e8f5ff', '#b7ad92', 2.05), sonne, sonne.target); sonne.castShadow = true; sonne.shadow.mapSize.setScalar(handy ? 1024 : 2048); Object.assign(sonne.shadow.camera, { left: -17, right: 17, top: 15, bottom: -13, near: 1, far: 60 }); sonne.shadow.bias = -0.0012; sonne.shadow.normalBias = 0.03;
  const dunkel = new T.Mesh(new T.CircleGeometry(0.62, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#0a1a0a', transparent: true, opacity: 0, depthWrite: false })); dunkel.visible = false; sz.add(dunkel);

  let v = null, w = null, welt = null, p = neueFigur(ALLE.includes(lies(FIGORT)) ? lies(FIGORT) : ALLE[TV ? TV - 1 : 0]), uhr0 = null, letzteZeit = -9, rf = 0, vor = 0, warten = [], druck = 0, gesendet = 0, sprungGesendet = 0, bebt = 0, wahlBlick = 1, cz = 0, cx = 0, breit = 1, hoch = 1, bilder = 0, summe = 0, zu = false;
  let rekord = +lies('rekord') || 0, rekordAlt = rekord, neuerRekord = false, gewarnt = false, zahl = null, ansageBis = 0, plappert = 4, offen = false, bimmelt = new Map(), blickAuf = ich;
  const S = pl.map(() => ({ f: null, von: [0, 0, 0], start: -9, nr: 0, dreh: 0, soll: 0, aus: null, x: 0, y: 0, z: 0, adler: null, reifen: null, bums: -9 })), jetzt = () => performance.now() / 1000;
  const namen = pl.map((q, i) => { if (i === ich) return null; const b = document.createElement('b'); b.textContent = q.name; b.style.setProperty('--sf', `var(--s${i})`); b.hidden = true; $('.h-namen').append(b); return b; });
  /* Spielzeit: läuft hier weiter und folgt sanft der Uhr des Servers, nie rückwärts */
  const zeit = () => { if (uhr0 === null) return jetzt() % 1000; return letzteZeit = Math.max(letzteZeit, jetzt() - uhr0); };
  function stelle(t) { const n = jetzt() - t; if (uhr0 === null) { uhr0 = n; letzteZeit = -9; return; } const vorn = n - uhr0; if (vorn < 0) uhr0 = n; else if (vorn > 0.5) { uhr0 = n - 0.1; letzteZeit = Math.min(letzteZeit, t + 0.1); if (p.zeit > letzteZeit) letzteZeit = p.zeit; } }
  const lebt = () => p.tot === null, spielt = () => v?.ph === 'los' && lebt() && !offen && !v.aus, reihe = k => w.reihe(k);

  // ---- Hüpfen ----
  function springt(i, q) { const s = S[i]; s.von = [s.x, s.y, s.z]; s.start = jetzt(); s.soll = NACH[q.d]; s.nr = q.nr; s.gelandet = false; }
  function versuche() {
    if (!spielt()) { warten.length = 0; return; }
    const t = Math.round(zeit() * 1000) / 1000; if (!warten.length || t < 0 || t < p.tl || t < p.zeit) return;
    const e = schicksal(w, p, t); if (e) return stirb(e);
    const d = warten.shift(), warMax = p.max, mu = p.mu;
    if (!huepf(w, p, d, t)) { S[ich].soll = NACH[d]; S[ich].bums = jetzt(); api.ton('hu_bums'); return; }
    p.zeit = t; springt(ich, p); api.zug({ tu: 'h', d, t }); gesendet = sprungGesendet = jetzt(); api.ton('hu_hopp'); $('.h-wechsel').hidden = true; tipp('');
    if (p.mu > mu) { setTimeout(() => { if (!zu) { api.ton('hu_muenze'); krumen.los([S[ich].x, 0.5, -p.r], ['#ffd23a', '#fff3a8'], 9, 2.6, { g: 0.08, d: 0.5 }); } }, SPRUNG * 1000); $('.h-oben em').textContent = p.mu; }
    if (p.max > warMax) { const b = $('.h-oben b'); b.textContent = p.max; b.classList.remove('neu'); void b.offsetWidth; b.classList.add('neu'); if (p.max > rekord) { rekord = p.max; if (rekordAlt && !neuerRekord) { api.ton('hu_rekord'); ansage('Neuer Rekord!', 1.6); krumen.los([S[ich].x, 1, -p.r], ['#ff5a6e', '#ffe04a', '#4aa8ff', '#4fd07a'], 26, 5, { g: 0.1, d: 1.1 }); } neuerRekord = true; zeigRekord(); } if (p.max >= plappert) { plappert = p.max + 9 + Math.floor(Math.random() * 9); api.ton('hu_' + p.f); if (p.f === 'funkel') feuer(S[ich]); } }
  }
  /* Wer raus ist, schaut den anderen zu und blättert mit Tippen, Wischen, Pfeiltasten oder den Knöpfen weiter */
  const wache0 = () => v.sp.map((_, i) => i).filter(i => i !== ich && v.sp[i].tot === null);
  let schaut = false; function blaettere(r) { const l = wache0(); if (!schaut || !l.length) return; const i = l.indexOf(blickAuf); blickAuf = i < 0 ? l[0] : l[(i + r + l.length) % l.length]; zeigSchau(l); }
  function zeigSchau(l) { const e = $('.h-schau'), h = schaut && l.length ? `${api.name(blickAuf)}|${l.length}` : ''; if (e.alt === h) return; e.alt = h; e.hidden = !h; if (h) { e.querySelector('b').textContent = api.name(blickAuf); e.querySelectorAll('button').forEach(b => { b.hidden = l.length < 2; }); } }
  const huepfe = d => { if (schaut) { blaettere(d === 3 || d === 2 ? -1 : 1); return; } if (!spielt()) return; if (warten.length < 2) warten.push(d); versuche(); };
  function stirb(e) { p.tot = e.t; p.art = e.art; p.zeit = e.t; warten.length = 0; api.zug({ tu: 't', t: Math.max(e.t, zeit()) + 0.001 }); if (neuerRekord) merke('rekord', rekord); try { navigator.vibrate?.(60); } catch { /* egal */ } }
  const feuer = s => krumen.los([s.x - Math.sin(s.dreh) * 0.5, s.y + 0.62, s.z - Math.cos(s.dreh) * 0.5], ['#ff5a1f', '#ffb21f', '#fff0a0'], 12, 1.6, { g: 0.13, d: 0.5, schwer: -2, hoch: 0.4 });

  // ---- Anzeige ----
  const tipp = t => { const e = $('.h-tipp'); if (e.textContent !== t) e.textContent = t; }, ansage = (t, d = 1) => { const e = $('.h-ansage'); e.textContent = t; e.classList.remove('neu'); void e.offsetWidth; e.classList.add('neu'); ansageBis = jetzt() + d; };
  const zeigRekord = () => { $('.h-oben u').textContent = rekord ? `Rekord ${rekord}` : ''; };
  function liste() { if (solo) return; const l = v.sp.map((q, i) => ({ i, m: i === ich ? p.max : q.max, aus: i === ich ? !lebt() : q.tot !== null })).sort((a, b) => b.m - a.m); const h = l.map(q => `<div class="${q.aus ? 'aus' : ''}${q.i === ich ? ' ich' : ''}" style="--sf:var(--s${q.i})"><b>${api.esc(api.name(q.i))}</b><i>${+q.m}</i></div>`).join(''), e = $('.h-liste'); if (e.alt !== h) { e.alt = h; e.innerHTML = h; } }
  function auswahl(an) {
    offen = an; start0.hidden = !an; box.classList.toggle('waehlt', an); if (!an) return; $('.h-wechsel').hidden = true; tipp('');
    const [n, s] = HUEPFER[p.f]; $('.h-kopf h2').innerHTML = schoen(n); $('.h-kopf p').textContent = s;
    for (const b of start0.querySelectorAll('[data-f]')) { b.classList.toggle('an', b.dataset.f === p.f); b.setAttribute('aria-pressed', b.dataset.f === p.f); }
    const los = $('.h-los'), fertig = !solo && p.ok, text = fertig ? 'Warte auf die anderen …' : 'Los geht’s!'; if (los.textContent !== text) los.textContent = text; los.disabled = fertig;
    const leute = api.raum().plaetze.map((q, i) => (q.bot ? null : i === ich ? p.ok : v.sp[i].ok)).filter(q => q !== null), wieViele = leute.length, fertige = leute.filter(Boolean).length;
    const wer = solo ? (rekord ? `Dein Rekord: ${rekord} Reihen` : 'Tippen: vor. Wischen: in die Richtung') : `${wieViele > 2 ? `${fertige} von ${wieViele} sind bereit` : api.raum().plaetze.map((q, i) => (q.bot ? null : i === ich ? (p.ok ? 'Du bist bereit' : 'Du wählst noch') : `${q.name} ${v.sp[i].ok ? 'ist bereit' : 'wählt noch'}`)).filter(Boolean).join(', ')}${v.rest < 20 ? `. Start in ${Math.max(0, v.rest)}` : ''}`; if ($('.anfang small').textContent !== wer) $('.anfang small').textContent = wer;
  }
  function nimm(f, ok) { if (f !== p.f) { p.f = f; S[ich].start = jetzt(); S[ich].von = [0, 0, 0]; if (BILDER[f] !== undefined || !ok) api.ton('hu_' + f); } if (ok) { p.ok = gewaehlt = true; merke(FIGORT, f); } api.zug({ tu: 'fig', f, ok: p.ok }); if (solo && ok) { auswahl(false); bereit(); } else auswahl(true); }
  function bereit() { tipp(handy ? 'Tippen zum Hüpfen, wischen zum Lenken' : 'Pfeiltasten oder WASD zum Hüpfen'); if (solo && !TV && !p.nr) $('.h-wechsel').hidden = false; }
  start0.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.f) nimm(b.dataset.f, p.ok && !solo); else nimm(p.f, true); };
  $('.h-schau').onclick = e => { const b = e.target.closest('button'); if (b) blaettere(b === $('.h-schau button') ? -1 : 1); };
  $('.h-wechsel').onclick = () => { if (!p.nr) auswahl(true); };

  // ---- Finger und Tasten ----
  const finger = new Map();
  function runter(e) { if (e.target.closest('button,.anfang')) return; e.preventDefault(); finger.set(e.pointerId, { x: e.clientX, y: e.clientY, fertig: false }); druck = 1; }
  function zieht(e) { const f = finger.get(e.pointerId); if (!f || f.fertig) return; const x = e.clientX - f.x, y = e.clientY - f.y; if (Math.max(Math.abs(x), Math.abs(y)) < 22) return; f.fertig = true; druck = 0; huepfe(Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0); }
  function hochF(e, still) { const f = finger.get(e.pointerId); if (!f) return; finger.delete(e.pointerId); druck = 0; if (!f.fertig && !still && e.type !== 'pointercancel') huepfe(0); }
  const TASTE = { ArrowUp: 0, KeyW: 0, Space: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };
  function taste(e) {
    if (e.target.tagName === 'INPUT' || document.getElementById('blatt')?.open || document.getElementById('ende')) return; const d = TASTE[e.code];
    if (offen) { const l = [...start0.querySelectorAll('[data-f]')], reihe = l.filter(b => b.offsetTop === l[0].offsetTop).length, i = ALLE.indexOf(p.f), n = e.code === 'Space' || e.code === 'Enter' ? 0 : [-reihe, 1, reihe, -1][d]; if (n === undefined || e.repeat) return; e.preventDefault(); if (!n) { if (!$('.h-los').disabled) nimm(p.f, true); } else nimm(ALLE[(i + n + ALLE.length) % ALLE.length], p.ok && !solo); return; }
    if (d === undefined || v?.ph !== 'los') return; e.preventDefault(); if (!e.repeat) huepfe(d);
  }
  const nein = e => e.preventDefault(), H = [[box, 'pointerdown', runter], [window, 'pointermove', zieht], [window, 'pointerup', hochF], [window, 'pointercancel', hochF], [box, 'contextmenu', nein], [window, 'keydown', taste]]; H.forEach(([o, t, f]) => o.addEventListener(t, f));
  const wache = fingerWache(() => [...finger.keys()], e => hochF(e, true), () => { finger.clear(); druck = 0; });

  // ---- Bild ----
  function groesse() { const q = box.getBoundingClientRect(); if (!q.width || !q.height) return; breit = q.width; hoch = q.height; r.setSize(breit, hoch, false); cam.aspect = breit / hoch; }
  const beob = new ResizeObserver(groesse); beob.observe(box); groesse(); globalThis.FERN?.({ r, sz, groesse });
  /* Vorschau: ein Bild je Durchgang, gemalt in eine Ecke der Leinwand, die danach gleich überdeckt wird */
  let studio = null, hutweit = 0; // Şekers Partyhut ist hoch, die Auswahl geht dafür etwas weiter weg
  function vorschau() {
    const id = ALLE.find(f => !BILDER[f]); if (!id) { studio = null; return false; }
    if (!studio) { studio = { s: new T.Scene(), c: new T.PerspectiveCamera(20, 1, 0.1, 40), b: Object.assign(document.createElement('canvas'), { width: 200, height: 200 }) }; const l = new T.DirectionalLight('#fff3dc', 2.4); l.position.set(-3, 6, -5); studio.s.add(new T.HemisphereLight('#f2f9ff', '#c9bba5', 2.4), l); studio.c.position.set(-1.5, 1.75, -4); studio.c.lookAt(0, 0.56, 0); }
    const n = Math.min(200, Math.floor(Math.min(breit, hoch) * r.getPixelRatio())), e = n / r.getPixelRatio(), f = figur(id), hut = id === 'seker'; pose(f, 0, 9, 0.3); studio.c.fov = hut ? 24 : 20; studio.c.lookAt(0, hut ? 0.7 : 0.56, 0); studio.c.updateProjectionMatrix(); studio.s.background = new T.Color(FARBE[id]); studio.s.add(f.g); r.setViewport(0, 0, e, e); r.setScissor(0, 0, e, e); r.setScissorTest(true); r.render(studio.s, studio.c); r.setScissorTest(false); r.setViewport(0, 0, breit, hoch);
    const x = studio.b.getContext('2d'); x.drawImage(cv, 0, cv.height - n, n, n, 0, 0, 200, 200); BILDER[id] = studio.b.toDataURL('image/png'); f.weg(); const i = start0.querySelector(`[data-f="${id}"] img`); if (i) i.src = BILDER[id]; return true;
  }
  /* Resho: Egal was passiert, danach fällt ein Klavier auf ihn. Kein Tusch, keine Warnung. AUFPRALL = Sekunden nach dem Unglück */
  const AUFPRALL = { auto: 0.8, zug: 1.25, adler: 0.65 }, LANDUNG = { auto: 1.35, zug: 1.6, adler: 1.3 }, eigen = {};
  /* Allein: Die Autos der Reihe machen Platz und bleiben dann vor dem Klavier stehen */
  function verkehr(q, s, x, wann) {
    const R = reihe(q.r); if (!solo || R.art !== 'strasse') return null; const frei = u => R.dinge.every(d => Math.abs(mitte(R, d, u) - x) > d.l / 2 + 1.25), such = (von, ja) => { let u = von; while (u < von + RUNDE && frei(u) !== ja) u += 0.02; return u; };
    let da = s.aus.t + wann; if (!frei(da)) da = such(s.aus.t, true) + 0.02; return { r: q.r, da, halt: such(da, false) - 0.02 };
  }
  function lenke(V, i, s, a, wann) { if (!V) return; eigen[V.r] = a < wann ? s.aus.t + (V.da - s.aus.t) * a / wann : Math.min(V.halt, V.da + a - wann); if (a > wann && !V.hupt && eigen[V.r] >= V.halt) { V.hupt = true; if (i === ich) api.ton('hu_hupe'); } }
  function klavierFaellt(i, q, s, a) {
    const wann = AUFPRALL[q.art] || 1.5, G = s.f.g, R = reihe(q.r), nass = !AUFPRALL[q.art], A = s.klavier ||= klavier(); if (!s.aus.kl) { s.aus.kl = true; s.aus.v = verkehr(q, s, G.position.x, wann); sz.add(A.g, A.cay); A.g.visible = A.cay.visible = false; }
    lenke(s.aus.v, i, s, a, wann);
    const b = a - wann, x = s.aus.x, z = s.aus.z, y = nass ? -0.35 : HOEHE[R.art] + 0.03; if (b < -0.22) return; A.g.visible = true;
    if (b < 0) { const f = 1 + b / 0.22; A.g.position.set(nass ? G.position.x : x, y + 12 * (1 - f * f), z); A.g.rotation.set(0, 0, 0.05); A.beine.scale.y = 1; A.deckel.rotation.z = 0; return; }
    if (!s.aus.bums) { s.aus.bums = true; s.aus.kx = nass ? G.position.x : x; if (i === ich || Math.abs(s.z - S[ich].z) < 9) api.ton('hu_klavier'); if (nass) { krumen.los([s.aus.kx, -0.1, z], ['#ffffff', '#bdeeff', '#7fd8fb'], 34, 6, { g: 0.15, d: 0.9, hoch: 1.5 }); if (i === ich) api.ton('hu_platsch'); } else krumen.los([x, y + 0.1, z], ['#fdfbf4', '#101014', '#d9d2c0'], 9, 2.6, { g: 0.09, d: 0.7, breit: 1.2 }); if (i === ich) bebt = 0.45; }
    A.beine.scale.y = 0.1; A.deckel.rotation.z = b < 0.5 ? Math.sin(b / 0.5 * Math.PI) * 0.7 : 0; const X = s.aus.kx, weg = solo ? 0 : Math.max(0, b - 1.7) * 1.2; // zu mehreren macht es den Weg wieder frei
    A.g.position.set(X, y - 0.3 - weg - (nass ? b * b * 1.6 : 0), z); A.g.rotation.set(0, 0, nass ? 0.05 + b * 0.3 : 0.045); A.g.visible = weg < 1 && (!nass || b < 1.1);
    if (nass) { G.visible = false; if (s.reifen) { A.cay.visible = true; A.cay.position.copy(s.reifen.position); A.cay.position.y -= 0.12; } } // zurück bleiben der Schwimmreifen und der Çay
    else { G.visible = weg < 0.1; G.position.set(X, y, z); G.rotation.set(0, Math.PI, 0); const K = s.f.koerper; K.position.y = 0; K.rotation.set(0, 0, 0); K.scale.set(2.1, 0.05, 1.7); s.f.teile.forEach(o => { if (o.art === 'halt' || o.art === 'rauch') o.n.visible = false; }); A.cay.visible = weg < 0.1; A.cay.position.set(X + (X > 2.5 ? -1.02 : 1.02), y - 0.02, z + 0.12); }
  }
  /* Schokolade Dilek: Ein Bär hüpft herbei, hebt sie hoch, frisst sie in drei Bissen, reibt sich den Bauch und hüpft wieder davon */
  function baerKommt(i, q, s, a, n) {
    const wann = LANDUNG[q.art] || 1.75, G = s.f.g, K = s.f.koerper, R = reihe(q.r), nass = !LANDUNG[q.art], A = s.baer ||= baer(); if (!s.aus.b) { s.aus.b = { biss: 0, tapp: 0 }; s.aus.v = verkehr(q, s, G.position.x, wann); sz.add(A.g); A.g.visible = false; }
    lenke(s.aus.v, i, s, a, wann); const M = s.aus.b, b = a - wann, ton = t => { if (i === ich || Math.abs(s.z - S[ich].z) < 9) api.ton(t); }; if (b < -0.9) return; A.g.visible = true;
    if (M.x === undefined || b < 0) { M.gx = nass ? G.position.x : s.aus.x; M.x = Math.max(-3.6, Math.min(3.6, M.gx)); } const seite = M.x > 0 ? -1 : 1, y = nass ? -0.75 : HOEHE[R.art], hin = 1 - Math.max(0, -b) / 0.9, fort = Math.max(0, b - 2.15), weit = b < 0 ? 1 - hin : fort / 0.9, sprung = weit * 3 % 1, z = s.aus.z - 0.42;
    A.g.position.set(M.x + seite * weit * 7.5, zwischen(y, 0, Math.min(1, weit * 3)) + (weit > 0 ? 4 * sprung * (1 - sprung) * 1.7 : 0), z + weit * 1.2); A.g.visible = weit < 1.5; if (b < 0) { const p = Math.floor(hin * 3); if (p > M.tapp) { M.tapp = p; ton('hu_tapps'); } }
    const blick = b < 0 ? seite * Math.PI / 2 : fort ? -seite * Math.PI / 2 : Math.PI; let d = (blick - (M.dreh ?? blick)) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; M.dreh = (M.dreh ?? blick) + d * 0.25; A.g.rotation.set(0, M.dreh, 0);
    if (b < 0) { for (const m of A.arme) m.rotation.x = Math.sin(hin * 19) * 0.5; return; }
    if (!M.da) { M.da = true; ton('hu_tapps'); if (i === ich) bebt = 0.4; if (nass) { ton('hu_platsch'); krumen.los([M.x, -0.1, z], ['#ffffff', '#bdeeff', '#7fd8fb'], 30, 5, { g: 0.14, d: 0.9, hoch: 1.4 }); } if (s.reifen) M.ring = [s.reifen.position.x, s.reifen.position.z]; }
    // hochheben und fressen: 0 bis 0.35 anheben, dann drei Bisse
    const auf = weich(Math.min(1, b / 0.35)), bisse = b < 0.5 ? 0 : b < 0.85 ? 1 : b < 1.2 ? 2 : 3, satt = b > 1.3; if (bisse > M.biss) { M.biss = bisse; ton('hu_mampf'); krumen.los([M.x, y + 1.35, z + 0.75], ['#7a4424', '#94562f', '#5a2f17', '#ff6f9f'], 11, 2.4, { g: 0.09, d: 0.6 }); }
    if (satt && !M.satt && b > 1.6) { M.satt = true; ton('hu_ruelps'); krumen.los([M.x, y + 1.7, z + 0.6], ['#ff4f7f', '#ff9cc0', '#ffd0de'], 12, 1.6, { g: 0.13, d: 1.1, schwer: -1.5 }); }
    G.visible = bisse < 3; G.position.set(zwischen(M.gx, M.x, auf), zwischen(nass ? G.position.y : y, y + 0.85, auf), zwischen(s.aus.z, z + 0.82, auf)); G.rotation.set(0, Math.PI, 0); K.position.y = 0; K.rotation.set(0, 0, 0); const f = 0.85; K.scale.set(f, f * [1, 0.66, 0.34, 0.1][bisse] * (q.art === 'auto' ? Math.max(0.1, auf) : 1), f); s.f.teile.forEach(o => { if (o.art === 'herz') o.n.visible = false; });
    const kaut = b > 0.45 && b < 1.5 ? Math.sin(n * 26) * 0.08 : 0; A.kopf.rotation.x = kaut + (satt && b < 2.1 ? -0.12 : 0); A.bauch.scale.set(1 + Math.min(1, M.biss / 3) * 0.12, 1, 1 + M.biss * 0.6);
    A.arme.forEach((m, k) => { m.rotation.x = satt ? 0.85 + Math.sin(n * 9 + k * 3) * 0.12 : 1.5 * auf; m.rotation.z = (k ? -1 : 1) * (satt ? 0.55 : 0.35 * auf); });
  }
  /* Kurt: Der Blitz schlägt ein, Kurt steht verkohlt da, blinzelt, raucht in Ruhe weiter und zerfällt dann zu Asche */
  function blitzTrifft(i, q, s, a, n) {
    const wann = AUFPRALL[q.art] || 1.5, G = s.f.g, K = s.f.koerper, R = reihe(q.r), nass = !AUFPRALL[q.art], A = s.blitz ||= blitz(); if (!s.aus.bl) { s.aus.bl = {}; s.aus.v = verkehr(q, s, G.position.x, wann); sz.add(A.g); K.add(A.aug); A.g.visible = A.aug.visible = false; }
    lenke(s.aus.v, i, s, a, wann); const M = s.aus.bl, b = a - wann, nah = i === ich || Math.abs(s.z - S[ich].z) < 9, ton = t => { if (nah) api.ton(t); }; if (b < 0) return; const y = nass ? G.position.y : HOEHE[R.art] + 0.02, x = nass ? G.position.x : s.aus.x, z = s.aus.z;
    if (!M.da) { M.da = true; ton('hu_blitz'); if (nah) { box.classList.remove('blitzt'); void box.offsetWidth; box.classList.add('blitzt'); } if (i === ich) bebt = 0.7; krumen.los([x, y + 0.4, z], ['#ffffff', '#cfe6ff', '#ffe04a'], 22, 6, { g: 0.09, d: 0.6 }); for (const t of s.f.teile) if (t.art !== 'rauch') t.n.material = KOHLE; K.children[0].material = KOHLE; }
    A.g.visible = true; A.g.position.set(x, y, z); A.zacken[0].visible = b < 0.11; A.zacken[1].visible = b > 0.15 && b < 0.27; const asche = b > 1.75; A.asche.visible = asche && !nass; G.visible = !asche; A.aug.visible = !(b > 0.75 && b < 0.85 || b > 1.05 && b < 1.15);
    if (!M.zisch && b > 0.35) { M.zisch = true; ton('hu_brutzel'); } if (b > 0.2 && b < 1.7 && n - (M.r || 0) > 0.13) { M.r = n; krumen.los([x, y + 1, z], ['#55535c', '#77757f', '#3a3940'], 2, 0.5, { g: 0.13, d: 0.9, schwer: -1.6, breit: 0.5 }); }
    if (asche && !M.asche) { M.asche = true; ton('hu_asche'); krumen.los([x, y + 0.5, z], ['#2b2a30', '#3a3940', '#4b4a52'], 22, 2, { g: 0.12, d: 0.8, breit: 0.6 }); }
    G.position.set(x + (b < 0.45 ? Math.sin(n * 70) * 0.035 : 0), y, z); G.rotation.set(0, Math.PI - 0.25, 0); K.position.y = 0; K.rotation.set(0, 0, 0); K.scale.set(1, 1, 1);
  }
  /* Cupcake Demet: Der Boden bebt und reißt auf, sie rudert kurz in der Luft, fällt hinein, der Riss klappt zu. Übrig bleibt die Kirsche */
  function bodenReisst(i, q, s, a, n) {
    const wann = AUFPRALL[q.art] || 1.4, G = s.f.g, K = s.f.koerper, R = reihe(q.r), nass = !AUFPRALL[q.art], A = s.riss ||= riss(nass); if (!s.aus.ri) { s.aus.ri = { von: 0 }; s.aus.v = verkehr(q, s, G.position.x, wann); sz.add(A.g); A.g.visible = false; }
    lenke(s.aus.v, i, s, a, wann); const M = s.aus.ri, b = a - wann, nah = i === ich || Math.abs(s.z - S[ich].z) < 9, ton = t => { if (nah) api.ton(t); }; if (b < 0) return; const y = HOEHE[R.art] + (R.art === 'gleis' ? 0.12 : nass ? 0.05 : 0.02), x = nass ? G.position.x : s.aus.x, z = s.aus.z, erde = nass ? ['#ffffff', '#bdeeff', '#7fd8fb'] : ['#8a5a34', '#5a3820', '#a87a4c'];
    if (!M.da) { M.da = true; M.von = nass ? G.position.y : y; ton('hu_riss'); } if (i === ich && b < 1) bebt = Math.max(bebt, 0.3); if (b < 1.05 && n - (M.r || 0) > 0.09) { M.r = n; krumen.los([x + (Math.random() - 0.5) * 2 * Math.min(1, b * 1.6), y + 0.05, z + (Math.random() - 0.5) * 0.4], erde, 2, 1.6, { g: 0.08, d: 0.5 }); }
    const auf = weich(Math.min(1, Math.max(0, b - 0.55) / 0.35)), zu2 = weich(Math.min(1, Math.max(0, b - 2) / 0.16)), f = Math.max(0, b - 1.3); A.g.visible = true; A.g.position.set(x, y, z); A.spalt.visible = zu2 < 1; A.spalt.scale.set(Math.min(1, 0.15 + b * 1.7), 1, Math.max(0.02, (0.08 + 0.92 * auf) * (1 - zu2)));
    if (f && !M.fall) { M.fall = true; ton('hu_fall'); } if (f && s.reifen) s.reifen.visible = false; if (zu2 === 1 && !M.zu) { M.zu = true; ton('hu_zuklapp'); if (i === ich) bebt = 0.45; krumen.los([x, y + 0.08, z], erde, 24, 2.6, { g: 0.1, d: 0.7, breit: 1.6 }); }
    // sie steht wieder auf, zappelt über dem Loch und fällt
    const steh = Math.min(1, b / 0.22), platt = q.art === 'auto' || q.art === 'zug', luft = auf * (f ? 0 : 1); G.visible = f < 0.75; G.position.set(x + (b < 0.55 ? Math.sin(n * 60) * 0.02 : 0), zwischen(M.von, y, steh) + luft * 0.1 - f * f * 6, z); G.rotation.set(0, Math.PI - 0.2, 0); K.position.y = 0; K.rotation.set(0, 0, luft * Math.sin(n * 22) * 0.14 + f * 0.5); const h = platt ? zwischen(0.07, 1, weich(steh)) : 1, w = platt ? zwischen(1.5, 1, steh) : 1; K.scale.set(w, h * (1 + Math.min(0.2, f * 0.5)), w);
    for (const o of s.f.teile) if (o.art === 'arm') { o.n.rotation.z = o.s * (auf ? 2.3 + Math.sin(n * 30 + o.s) * 0.5 : 0.3); } else if (o.art === 'frucht') o.n.visible = !f;
    // die Kirsche hüpft heraus und landet vor dem Riss, beim Zuklappen macht sie noch einen Satz
    const k = Math.min(1, f / 0.62), c = Math.max(0, b - 2.16), satz = c < 0.4 ? Math.sin(c / 0.4 * Math.PI) * 0.32 : c < 0.6 ? Math.sin((c - 0.4) / 0.2 * Math.PI) * 0.08 : 0; A.kirsche.visible = f > 0; A.kirsche.position.set(0.12 * k, 1.03 * (1 - k) + 4 * k * (1 - k) * 0.95 + satz, 0.52 * k); A.kirsche.rotation.set(k < 1 ? k * Math.PI * 4 : 0, 0.4, satz * 0.6); A.kirsche.scale.setScalar(1.15);
  }
  /* Eine Figur zeichnen: Sprung, Drift, Drehung und die verschiedenen Enden */
  function zeichne(i, t, n, dt) {
    const s = S[i], q = i === ich ? p : v.sp[i]; if (!s.f || s.f.id !== q.f) { s.f?.weg(); s.f = figur(q.f, i !== ich); sz.add(s.f.g); }
    if (i !== ich && s.nr !== q.nr) springt(i, q);
    const R = reihe(q.r), G = s.f.g, k = Math.min(1, (n - s.start) / (SPRUNG + 0.02)), seit = n - s.start - SPRUNG, zx = ort(q, t), zy = HOEHE[R.art] + (q.nass ? -0.1 : R.art === 'fluss' || R.art === 'rosen' ? welt.wippBei(q.r, zx, t) : 0), h = k < 1 ? 4 * k * (1 - k) : 0;
    s.x = zwischen(s.von[0], zx, k); s.z = zwischen(s.von[2], -q.r, k); s.y = zwischen(s.von[1], zy, k); const bs = n - s.bums, B = bs < 0.16 ? Math.sin(bs / 0.16 * Math.PI) * 0.16 : 0;
    if (k >= 1 && !s.gelandet && s.nr) { s.gelandet = true; if (!q.nass) { if (R.art === 'fluss' || R.art === 'rosen') { welt.tauche(q.r, zx, t); if (i === ich) api.ton(R.art === 'fluss' ? 'hu_holz' : 'hu_blatt'); } else krumen.los([s.x, s.y + 0.05, s.z], R.art === 'wiese' ? ['#c9ee7a', '#8cc63c'] : ['#aeb4c2', '#858b9b'], i === ich ? 5 : 3, 1.5, { g: 0.07, d: 0.35, breit: 0.5 }); } }
    let d = ((offen && i === ich ? Math.PI + WINKEL + Math.sin(n * 1.1) * 0.4 : s.soll) - s.dreh) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; s.dreh += d * Math.min(1, dt * (offen ? 7 : 26));
    G.visible = i === ich || !offen; G.position.set(s.x - Math.sin(s.soll) * B, s.y + h * 0.5, s.z - Math.cos(s.soll) * B); G.rotation.set(0, s.dreh, 0); G.scale.setScalar(1); pose(s.f, h, seit, n + i * 3.1); if (i === ich && druck && k >= 1 && spielt()) s.f.koerper.scale.set(1.12, 0.78, 1.12);
    if (q.tot === null || t < q.tot) return; if (!s.aus) { s.aus = { n, t: q.tot, x: s.x, z: s.z, y: s.y }; ende(i, q, s, t); } const a = n - s.aus.n, K = s.f.koerper, resho = q.f === 'resho', extra = !!NACHSPIEL[q.f];
    if (q.art === 'auto') { G.position.set(s.aus.x, HOEHE.strasse + 0.01, s.aus.z); const f = Math.min(1, a / 0.07); K.scale.set(1 + f * 0.5, 1 - f * 0.93, 1 + f * 0.5); K.rotation.set(0, 0, 0); }
    else if (q.art === 'zug' && extra) { const f = Math.min(1, a / 0.95); G.position.set(s.aus.x, HOEHE.gleis + 0.03 + 9 * f * (1 - f) * 1.6, s.aus.z); K.rotation.set(f * Math.PI * 6, 0, f * Math.PI * 4); if (f === 1) K.scale.set(1.5, 0.07, 1.5); } // hoch und wieder herunter
    else if (q.art === 'zug') { G.position.set(s.aus.x + R.ri * a * 4.2, 0.2 + a * 10.5 - a * a * 8.5, s.aus.z + a * 0.8); K.rotation.set(a * 7, 0, -R.ri * a * 13); G.visible = a < 1.3; /* in hohem Bogen davon */ }
    else if (q.art === 'adler' && extra) { // der Adler kommt zu spät, schaut kurz und fliegt wieder
      const A = s.adler ||= adler(); if (!A.g.parent) sz.add(A.g); const f = weich(Math.min(1, a / 0.6)), g = Math.max(0, a - (resho ? 2.1 : 1.2)); A.g.visible = g < 2; A.schlag(n, 1); A.g.position.set(s.aus.x + (1 - f) * -3 - 0.5 - g * 3, s.aus.y + 2.1 + (1 - f) * 7 + Math.sin(n * 5) * 0.06 + g * g * 4, s.aus.z - 1.9 - (1 - f) * 10 - g * 5); A.g.rotation.set(g ? 0 : 0.25 * f, Math.PI + (g ? 2.6 : 0), 0);
    }
    else if (q.art === 'adler') {
      const A = s.adler ||= adler(); if (!A.g.parent) sz.add(A.g); A.g.visible = a < 3; A.schlag(n, a < 0.55 ? 0.35 : 1); const f = Math.min(1, a / 0.55), g = Math.max(0, a - 0.55); A.g.position.set(s.aus.x + (1 - f) * -3 + g * 1.2, s.aus.y + 1.32 + (1 - f) * (1 - f) * 9 + g * g * 5, s.aus.z - (1 - f) * 12 + g * 6.5); A.g.rotation.set(g ? 0.35 : -0.5 * (1 - f), Math.PI + (g ? -0.18 : 0), 0);
      if (g) { G.position.set(A.g.position.x, A.g.position.y - 1.36, A.g.position.z); K.rotation.set(Math.sin(n * 18) * 0.3, 0, Math.sin(n * 15) * 0.3); G.visible = a < 3; }
    } else { // Wasser: untertauchen und mit Schwimmreifen wieder auftauchen
      const f = Math.min(1, a / 0.3), auf = weich(Math.min(1, Math.max(0, (a - 0.62) / 0.35))), D = R.art === 'fluss' ? R.v * 0.6 : 0; G.position.set(extra ? zwischen(s.aus.x + D * a, Math.max(-3.6, Math.min(3.6, s.aus.x)), weich(Math.min(1, a / 1.2))) : s.aus.x + D * a, zwischen(s.aus.y - f * 1.15, -0.5 + Math.sin(n * 3) * 0.05, auf), s.aus.z); K.rotation.set(0, auf ? Math.sin(n * 1.4) * 0.5 : a * 7, auf * Math.sin(n * 2.6) * 0.12);
      const F = s.reifen ||= reifen(); if (!F.parent) sz.add(F); F.visible = auf > 0; F.position.set(G.position.x, G.position.y + 0.29, G.position.z); F.rotation.set(Math.sin(n * 2.6) * 0.08, n * 0.5, Math.sin(n * 3) * 0.08); if (auf && !s.aus.auf) { s.aus.auf = true; krumen.los([G.position.x, -0.1, s.aus.z], ['#ffffff', '#bdeeff'], 12, 2.4, { g: 0.1 }); }
    }
    if (resho) klavierFaellt(i, q, s, a); else if (q.f === 'kurt') blitzTrifft(i, q, s, a, n); else if (q.f === 'demet') bodenReisst(i, q, s, a, n); else if (extra) baerKommt(i, q, s, a, n);
  }
  function ende(i, q, s, t) {
    const o = [s.x, 0.2, s.z], mein = i === ich, laut = (...l) => { if (mein) l.forEach(x => api.ton(x)); }; if (mein) bebt = q.art === 'zug' ? 0.6 : 0.35;
    if (q.art === 'auto') { laut('hu_hupe', 'hu_platt'); krumen.los(o, [FARBE[q.f], '#ffffff', '#ffe04a'], 16, 4.5, { g: 0.09, d: 0.8 }); }
    else if (q.art === 'zug') { laut('hu_platt', 'hu_zug'); krumen.los(o, [FARBE[q.f], '#ffffff', '#ffe04a'], 24, 7, { g: 0.11, d: 1 }); }
    else if (q.art === 'adler') { laut('hu_adler', 'hu_fluegel'); if (!NACHSPIEL[q.f]) setTimeout(() => { if (!zu) { krumen.los([s.x, 0.7, s.z], ['#6b4526', '#ffffff', '#4f311a'], 16, 3, { g: 0.13, d: 1.4, schwer: 2.2 }); laut('hu_' + q.f); } }, 560); }
    else { laut('hu_platsch'); krumen.los([s.x, -0.15, s.z], ['#ffffff', '#bdeeff', '#7fd8fb'], 30, 5.2, { g: 0.14, d: 0.85, hoch: 1.5 }); }
  }
  function bild(ms) {
    rf = requestAnimationFrame(bild); const n = jetzt(), dt = Math.min(0.05, (ms - vor) / 1000 || 0); vor = ms; if (!v || !welt) return; const t = zeit(), los = v.ph === 'los', me = S[ich];
    if (spielt() && t >= 0) { versuche(); const e = lebt() && schicksal(w, p, t); if (e) stirb(e); else if (n - gesendet > 0.25 && p.nr) { gesendet = n; api.zug({ tu: 't', t: Math.round(t * 1000) / 1000 }); } }
    if (los && !solo) { const z = t < 0 ? Math.ceil(-t) : 0; if (z !== zahl) { if (z) { ansage(String(z), 0.95); api.ton('hu_zahl'); } else if (zahl) { ansage('Los!', 0.8); api.ton('hu_los'); } zahl = z; } } if (ansageBis && n > ansageBis) { ansageBis = 0; $('.h-ansage').textContent = ''; }
    // Wem schaut die Kamera zu? Bin ich raus, dann dem Besten, der noch hüpft
    if (!lebt() && me.aus && n - me.aus.n > (NACHSPIEL[p.f] || 1.9) && !solo) { const l = wache0(), F = S[blickAuf].aus; schaut = true; if (l.length && !l.includes(blickAuf) && (blickAuf === ich || !F || n - F.n > (NACHSPIEL[v.sp[blickAuf].f] || 1.5))) blickAuf = l.reduce((a, b) => (v.sp[b].r > v.sp[a].r ? b : a)); if (l.length) tipp(''); zeigSchau(api.raum().status === 'ende' ? [] : l); }
    const tan = TAN, W = Math.max(5.1 / (tan * cam.aspect), (hoch < 420 ? 4.4 : 5.3) / tan), q = blickAuf === ich ? p : v.sp[blickAuf], ka = los ? kante(q, t) : -5, hh = tan * W, vorn = Math.min(4.2, hh * 0.34);
    if (lebt() || blickAuf !== ich || !me.aus) { const f = S[blickAuf], ziel = Math.max(-f.z, Math.min(ka + 3.4, -f.z + 2.5)); cz += (ziel - cz) * Math.min(1, dt * (blickAuf === ich ? 6.5 : 3)); cx += (Math.max(-2.2, Math.min(2.2, f.x * (Math.abs(f.x) > 3 ? 0.42 : 0.3))) - cx) * Math.min(1, dt * 4); }
    wahlBlick += ((offen ? 1 : 0) - wahlBlick) * Math.min(1, dt * 5); if (wahlBlick < 0.002) wahlBlick = 0; const b = weich(wahlBlick), schmal = cam.aspect < 1, nah = Math.max(5.6, 1.15 / (tan * cam.aspect)) * (1 + (cam.aspect > 0.7 ? 0.62 : 0.32) * (hutweit += ((p.f === 'seker' ? 1 : p.f === 'demet' ? 0.6 : 0) - hutweit) * Math.min(1, dt * 6))), E = zwischen(W, nah, b), el = zwischen(NEIG, 0.6, b), az = WINKEL;
    const reich = Math.ceil((hh + 1.5) / Math.sin(NEIG) + 1); welt.setze(Math.floor(cz + vorn - reich * 0.92), Math.ceil(cz + vorn + reich * 1.12) + (schmal ? 0 : 3));
    welt.bewege(t, p.geh, eigen); v.sp.forEach((_, i) => zeichne(i, t, n, dt)); krumen.schritt(dt); laeute(t); if (p.f === 'funkel' && Math.floor(n / 6) !== me.hust) { me.hust = Math.floor(n / 6); if (lebt() && n - me.start > 0.8) feuer(me); }
    bebt = Math.max(0, bebt - dt); const z0 = -(cz + vorn * (1 - b)), x0 = cx * (1 - b), y0 = b * (0.5 + 0.1 * hutweit), w0 = bebt * 0.35; cam.position.set(x0 + Math.sin(az) * Math.cos(el) * E + (Math.random() - 0.5) * w0, y0 + Math.sin(el) * E, z0 + Math.cos(az) * Math.cos(el) * E + (Math.random() - 0.5) * w0); cam.lookAt(x0, y0, z0); cam.near = Math.max(1, E - 26); cam.far = E + 40;
    if (b > 0.001) cam.setViewOffset(breit, hoch, schmal ? 0 : breit * 0.29 * b, schmal ? hoch * 0.31 * b : 0, breit, hoch); else cam.clearViewOffset(); cam.updateProjectionMatrix();
    const lz = Math.round(z0 / 2) * 2; sonne.target.position.set(0, 0, lz); sonne.position.set(-13, 24, lz + 11);
    // Adler im Anflug: Schatten und Warnung
    const bleibt = spielt() && p.tk !== null && t > 0 ? p.r - kante(p, t) : 9; dunkel.visible = bleibt < 1.5 || p.art === 'adler' && me.aus && n - me.aus.n < 0.6; if (dunkel.visible) { dunkel.position.set(me.x, me.y + 0.03, me.z); dunkel.material.opacity = Math.min(0.5, (1.5 - bleibt) * 0.45); dunkel.scale.setScalar(2.2 - Math.min(1.2, (1.5 - bleibt) * 0.8)); } if (bleibt < 1.5 && !gewarnt) { gewarnt = true; api.ton('hu_adler'); tipp('Schnell weiter, der Adler kommt!'); $('.h-tipp').classList.add('oben'); } else if (bleibt > 2.2 && gewarnt) { gewarnt = false; tipp(''); $('.h-tipp').classList.remove('oben'); }
    box.classList.toggle('gefahr', bleibt < 1.5);
    namen.forEach((e, i) => { if (!e) return; const s = S[i], da = !offen && !(s.aus && n - s.aus.n > 1.5); if (!da) { e.hidden = true; return; } const P = new T.Vector3(s.x, s.y + 1.25, s.z).project(cam); e.hidden = Math.abs(P.x) > 1.02 || Math.abs(P.y) > 1.02; if (!e.hidden) e.style.transform = `translate(${((P.x + 1) / 2 * breit).toFixed(1)}px,${((1 - P.y) / 2 * hoch).toFixed(1)}px) translate(-50%,-100%)`; });
    if (offen || !BILDER.fertig) { if (!vorschau()) BILDER.fertig = 1; } bilder++; summe += dt;
    if (summe > 2) { const fps = bilder / summe; bilder = summe = 0; if (fps < 38 && !document.hidden && !globalThis.FERN) { if (guete > 0.8) { guete = Math.max(0.75, guete * 0.82); r.setPixelRatio(guete); groesse(); } else if (schattenAn && fps < 24) { schattenAn = false; sonne.castShadow = false; } } }
    if (schattenAn && bilder % (globalThis.FERNSCHATTEN || (handy ? 2 : 1)) === 0) r.shadowMap.needsUpdate = true; r.render(sz, cam);
  }
  /* Glocke an den Gleisen und der vorbeirauschende Zug, nur in der Nähe */
  function laeute(t) { if (v.ph !== 'los' || !lebt() || t < 0) return; for (let k = Math.max(0, p.r - 2); k < p.r + 5; k++) { const R = reihe(k); if (R.art !== 'gleis') continue; const z = zugZeit(R, t), a = bimmelt.get(k) ?? 9, was = z < 0.4 ? 1 : z > ZUG.vor - 0.3 && z < ZUG.vor + 0.2 ? 2 : 0; if (was && a !== was) api.ton(was === 1 ? 'hu_glocke' : 'hu_zug'); if (was || z > 3) bimmelt.set(k, was); } if (bimmelt.size > 12) bimmelt.delete(bimmelt.keys().next().value); }
  zeigRekord(); rf = requestAnimationFrame(bild);

  return {
    ohneLeiste: true,
    bildVon: i => BILDER[v?.sp[i]?.f],
    endText: () => (solo ? (NACHSPIEL[p.f] && !neuerRekord ? `${{ resho: 'Klavier.', schoki: 'Aufgefressen!', kurt: 'Vom Blitz getroffen.', demet: 'Vom Boden verschluckt.' }[p.f]} ${p.max} ${p.max === 1 ? 'Reihe' : 'Reihen'}.` : neuerRekord ? `Neuer Rekord: ${p.max} ${p.max === 1 ? 'Reihe' : 'Reihen'}!` : `${p.max} ${p.max === 1 ? 'Reihe' : 'Reihen'} geschafft!`) : null),
    neu(m) {
      const erst = !v, warWahl = v?.ph !== 'los'; v = m; const s = m.sp[ich];
      if (erst) {
        w = strecke(m.seed); welt = new Welt(sz, w); if (m.ph === 'los') { Object.assign(p, s); S[ich].nr = s.nr; if (s.nr) { S[ich].x = s.x; S[ich].z = -s.r; cz = s.r; } rekordAlt = rekord; $('.h-oben b').textContent = p.max; $('.h-oben em').textContent = p.mu; }
        m.sp.forEach((q, i) => { Object.assign(S[i], { x: q.x, z: -q.r, von: [q.x, 0, -q.r], nr: q.nr }); });
        if (m.ph === 'wahl') { if (solo && gewaehlt && !TV) { nimm(p.f, true); wahlBlick = 0; } else { p.ok = false; api.zug({ tu: 'fig', f: p.f, ok: false }); auswahl(true); } }
      }
      if (m.ph === 'wahl') { if (offen && !solo) auswahl(true); return; }
      if (warWahl) { if (!solo) { auswahl(false); bereit(); } uhr0 = null; } stelle(m.t);
      if (!p.nr) { p.x = s.x; p.k0 = s.k0; p.tk = s.tk; p.zeit = 0; if (!solo) p.f = s.f; }
      if (s.tot !== null && lebt() && (s.nr >= p.nr || jetzt() - sprungGesendet > 1.5)) { Object.assign(p, s); if (neuerRekord) merke('rekord', rekord); }
      else if (lebt() && s.tot === null && (s.nr > p.nr || s.nr < p.nr && jetzt() - sprungGesendet > 1.5)) { const f = p.f; Object.assign(p, s, { f }); springt(ich, p); $('.h-oben b').textContent = p.max; } // Leitung war weg: weiter, wo der Server mich gesehen hat
      liste(); const an = api.raum().status !== 'ende'; musik(an ? 'huepf' : null);
    },
    raumNeu() { if (api.raum().status === 'ende') { musik(null); tipp(''); $('.h-wechsel').hidden = true; if (neuerRekord) merke('rekord', rekord); } },
    weg() {
      zu = true; cancelAnimationFrame(rf); musik(null); beob.disconnect(); wache(); H.forEach(([o, t, f]) => o.removeEventListener(t, f)); if (neuerRekord) merke('rekord', rekord);
      for (const s of S) { s.f?.weg(); s.adler?.weg(); s.klavier?.weg(); s.baer?.weg(); s.blitz?.weg(); s.riss?.weg(); s.reifen?.geometry.dispose(); } welt?.weg(); krumen.weg(); dunkel.geometry.dispose(); dunkel.material.dispose(); figurenWeg(); r.dispose(); r.forceContextLoss?.(); v = null;
    }
  };
}
