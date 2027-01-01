/* Laidas Wald: Darstellung, Steuerung und Regie. Die Regeln stehen in regeln/wald.js, die Schreckmomente in spiele/waldschreck.js. */
import { fingerWache } from './finger.js';
import * as T from '../vendor/three.js';
import { AUGE, bewege, frei, richtung, strahl } from '../regeln/karten.js';
import { GREIF, HERZEN, SEITEN } from '../regeln/wald.js';
import { MAPS, seitenOrt } from '../regeln/waldkarte.js';
import { bilderDa, gehe, laidaPose, lade, mensch, netz } from './echt.js';
import { glueh, kegel, leinwand, quader, seitenbild, welt as bauWelt } from './waldwelt.js';
import { blutig, brumm, kopfweg, neuerKopf, schock as schockbild } from './schreckbild.js';
import { schrecken, SPRUECHE } from './waldschreck.js';
import { bereite } from './waldton.js';
import { komponiere } from './gruselmusik.js';
import * as Ton from './ton.js';
await Promise.all(['arena', 'wald'].map(n => document.getElementById(n + 'css') || new Promise(r => { const l = document.createElement('link'); l.id = n + 'css'; l.rel = 'stylesheet'; l.href = `spiele/${n}.css`; l.onload = l.onerror = r; document.head.append(l); })));

const G = Ton.grusel, dreh = w => Math.atan2(Math.sin(w), Math.cos(w)), eins = l => l[Math.floor(Math.random() * l.length)];
/* Laida spricht, wenn das Gerät eine deutsche Stimme hat */
function sprich(text, hoehe = 0.15) { try { if (!Ton.tonAn() || !window.speechSynthesis) return; const v = speechSynthesis.getVoices().find(q => /^de/i.test(q.lang)); if (!v) return; const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.pitch = hoehe; u.rate = 0.62; u.volume = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* ohne Stimme */ } }
const TEXT = {
  wald: { titel: 'Laidas Wald', wo: 'Such im dunklen Wald die acht Seiten aus Laidas Rezeptbuch. Sie hängen an besonderen Orten. Hast du alle, geht im Norden das Tor auf.', tor: ['Das Tor ist offen!', 'Lauf zum Licht im Norden'], hilf: 'Folge den Glühwürmchen zum Tor!' },
  krankenhaus: { titel: 'Verlassenes Krankenhaus', wo: 'In den alten Zimmern hängen acht Seiten aus Laidas Rezeptbuch. Hast du alle, springt am Ende des langen Flurs der Notausgang auf.', tor: ['Der Notausgang ist offen!', 'Lauf den langen Flur nach Norden'], hilf: 'Folge den Lichtern zum Notausgang!' },
  friedhof: { titel: 'Friedhof', wo: 'Zwischen Gräbern und Grüften hängen acht Seiten aus Laidas Rezeptbuch. Hast du alle, geht hinter der Kapelle das Tor auf.', tor: ['Das Tor ist offen!', 'Lauf hinter die Kapelle nach Norden'], hilf: 'Folge den Glühwürmchen zum Tor!' }
};

export default function (feld, api) {
  const ich = api.ich, pl = api.raum().plaetze, K = MAPS[api.raum().karte] || MAPS.wald, TX = TEXT[K.id], handy = matchMedia('(pointer:coarse)').matches;
  feld.innerHTML = `<div class="arena wald ${handy ? '' : 'maus'}"><canvas></canvas><canvas class="koernung" width="256" height="160"></canvas><div class="hud rand"></div><div class="hud angst"></div>
  <div class="hud oben"><svg viewBox="0 0 19 24" aria-hidden="true"><path d="M1 1h12l5 5v17H1z" fill="#d8cba6"/><path d="M5 9h9M5 13h9M5 17h6" stroke="#4a2413" stroke-width="2"/></svg><b>0 / ${SEITEN}</b><span class="hz"></span><time hidden></time></div>
  <div class="hud werte"><div class="akku">Akku<span><i></i></span></div><div class="puste">Puste<span><i></i></span></div></div><div class="hud freunde"></div>
  <div class="hud ansage"></div><div class="hud meldung"></div>
  <div class="stick"><i></i></div><button class="tast rennen">Rennen</button><button class="tast lampe an">Licht</button><button class="tast nimm" hidden>Seite nehmen</button>
  <div class="hud hauch"></div><div class="hud lider"></div><div class="hud blattseite" hidden></div><div class="hud schwarz"><b></b><span></span></div>
  <div class="anfang"><h2>${TX.titel}</h2><p>${TX.wo}</p><p>Laida ist auch hier. Rennst du, hört sie dich. Jagt sie dich, dann häng sie ab oder leuchte ihr ins Gesicht: Das bremst sie, kostet aber viel Akku. Und sieh nicht zu lange weg, wenn sie irgendwo steht.</p><button class="knopf haupt" disabled>Lädt …</button><small>Achtung: sehr gruselig, laute Geräusche und flackerndes Licht. Mit Kopfhörern ist es am schlimmsten.</small></div></div>`;
  const box = feld.firstElementChild, $ = q => box.querySelector(q); let r;
  try { r = new T.WebGLRenderer({ canvas: $('canvas'), antialias: !handy, powerPreference: 'high-performance' }); }
  catch { feld.innerHTML = '<div class="brettspiel"><p style="padding:20px;text-align:center">Dein Browser kann gerade kein 3D anzeigen. Schließ andere Apps oder probier einen anderen Browser.</p></div>'; return { neu() {}, weg() {} }; }
  let guete = Math.min(devicePixelRatio || 1, handy ? 1.25 : 1.6); r.setPixelRatio(guete); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.5;
  let welt = { schritt() {}, glueh: glueh() }, da = false; const sz = new T.Scene(), cam = new T.PerspectiveCamera(72, 1, 0.05, 130); cam.rotation.order = 'YXZ'; sz.add(cam);

  // Taschenlampe in der Hand
  const STARK = 130, lampe = new T.SpotLight('#fff0d6', STARK, 40, 0.74, 0.55, 0.8); lampe.map = kegel(); lampe.position.set(0.22, -0.18, 0); lampe.castShadow = true; lampe.shadow.mapSize.setScalar(handy ? 768 : 1536); lampe.shadow.camera.near = 0.3; lampe.shadow.camera.far = 24; lampe.shadow.bias = -0.002; lampe.shadow.normalBias = 0.03; cam.add(lampe, lampe.target); lampe.target.position.set(0, -0.03, -6);
  const rest = new T.PointLight('#9db4e6', 1.5, 7, 1.4); cam.add(rest); // ohne Akku sieht man gerade noch die eigenen Füße
  const greif = new T.Group(); greif.position.set(0.27, -0.25, -0.5); cam.add(greif);
  // Schreckgesicht direkt vor der Kamera, Laida selbst und die Augen, die im Dunkeln leuchten
  const schreckG = new T.Group(), sLicht = new T.PointLight('#ffe0c8', 0, 3, 1.2); sLicht.position.set(-0.16, -0.3, 0.42); schreckG.add(sLicht); schreckG.visible = false; cam.add(schreckG);
  const L = { g: new T.Group(), f: null }; L.g.visible = false; sz.add(L.g); let sKopf = null, sTafel = null, augen = [];
  const lp = { puffer: [], x: 0, z: 0, w: 0, lauf: 0, art: null, wie: null, takt: 0 }; let geist = null; // geist = Einbildung, nur auf diesem Handy
  // Mitspieler
  const andere = pl.map((q, i) => { if (i === ich) return null; const g = new T.Group(); g.visible = false; sz.add(g); const s = new T.SpotLight('#ffeec4', 34, 20, 0.45, 0.7, 1.2); s.position.set(0.3, 1.2, -0.3); s.target.position.set(0.1, 0.8, -6); g.add(s, s.target); const t = leinwand(256, 64, x => { x.font = '600 36px Fredoka, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#ffffffd0'; x.fillText(q.name, 128, 44, 250); }), n = new T.Sprite(new T.SpriteMaterial({ map: t, toneMapped: false, transparent: true, depthWrite: false })); n.scale.set(1, 0.25, 1); n.position.y = 2.1; g.add(n); return { g, s, puffer: [], lauf: 0, alt: [0, 0], weit: 0 }; });
  const batterie = [['blech', 0, 0.02, 0, 0.13, 0.2, 0.09], ['rost', 0.03, 0.22, 0, 0.03, 0.03, 0.03], ['rost', -0.03, 0.22, 0, 0.03, 0.03, 0.03]];
  const seitenM = [], akkuM = K.akkus.map(([x, z]) => { const g = new T.Group(), s = new T.Sprite(new T.SpriteMaterial({ map: welt.glueh, color: '#6dff9a', blending: T.AdditiveBlending, transparent: true, opacity: 0.4, depthWrite: false })); s.position.y = 0.25; s.scale.setScalar(0.9); g.add(quader(batterie), s); g.position.set(x, 0.02, z); sz.add(g); return g; });
  // Glühwürmchen, Krähen
  const wuermer = Array.from({ length: 9 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: welt.glueh, color: '#d8ff7a', blending: T.AdditiveBlending, transparent: true, opacity: 0, depthWrite: false, fog: false })); s.scale.setScalar(0.28); sz.add(s); return s; }); let wurmBis = 0, wurmStart = 0;
  const federn = new T.MeshStandardMaterial({ color: '#0b0c10', roughness: 0.7, side: T.DoubleSide }), fluegelG = s => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.09, s * 0.2, 0.02, -0.1, s * 0.42, 0, 0.02, s * 0.3, 0, 0.12, s * 0.16, 0, 0.1, 0, 0, 0.12], 3)); g.setIndex([0, 1, 5, 1, 4, 5, 1, 3, 4, 1, 2, 3]); g.computeVertexNormals(); return g; }, rumpf = new T.SphereGeometry(0.075, 10, 8).scale(0.8, 0.8, 2.4);
  const kraehen = Array.from({ length: 9 }, () => { const m = new T.Group(), f = [-1, 1].map(s => new T.Mesh(fluegelG(s), federn)); m.add(new T.Mesh(rumpf, federn), ...f); m.visible = false; sz.add(m); return { m, f, v: [0, 0, 0], t: 0 }; });
  let stuhl = null; // Rollstuhl, der von allein losrollt
  /* Modelle laden; so lange zeigt der Startbildschirm den Fortschritt */
  const knopfL = () => $('.anfang .knopf');
  async function aufbau() {
    const figs = [...new Set(pl.filter((_, i) => i !== ich).map(q => q.fig))]; let a = 0, b = 0; const zeig = () => { if (!zu) knopfL().textContent = `Lädt … ${Math.round((a + b) * 50)} %`; };
    const [, w, m] = await Promise.all([bereite('angst', 'fang', 'stich', 'packt'), bauWelt(sz, K, handy, q => { a = q; zeig(); }), lade(['laida', 'm-lampe', 'm-koffer', ...(K.innen ? ['m-rollstuhl'] : []), ...figs], q => { b = q; zeig(); })]); await bilderDa(); if (zu) return; komponiere('wald');
    welt = w; const f = mensch(m.laida); L.f = f; L.g.add(f.g); const v = f.ort('eye.R'); augen = ['eye.L', 'eye.R'].map(n => { const q = new T.Sprite(new T.SpriteMaterial({ map: w.glueh, color: '#ffe9c8', blending: T.AdditiveBlending, depthWrite: false, transparent: true })); q.scale.setScalar(0.09); q.position.set(0, 0, -0.03); f.k[n].add(q); return q; }); void v;
    sKopf = mensch(m.laida); sKopf.g.rotation.y = Math.PI; const h = sKopf.ort('head'); sKopf.g.position.set(h[0], -h[1] - 0.06, h[2]); schreckG.add(sKopf.g); sKopf.g.traverse(o => { o.castShadow = false; });
    sTafel = tafel(); sTafel.position.set(0.34, -0.2, 0.12); sTafel.rotation.set(0.2, -0.35, -0.3); schreckG.add(sTafel);
    const lm = netz(m['m-lampe']); lm.rotation.set(0.05, Math.PI + 0.06, 0); lm.position.set(0, -0.06, 0.02); lm.traverse(o => { o.castShadow = false; if (o.material) { o.material = new T.MeshBasicMaterial({ map: o.material.map, color: '#45423e' }); } }); greif.add(lm); for (const t of m.laida.teile) t.mat.color.set({ 'laida-stoff': '#5a4c4c', 'laida-haut': '#c4beb6', zaehne: '#9c8653' }[t.name] || '#b4b4b4');
    if (m['m-rollstuhl']) { stuhl = { g: netz(m['m-rollstuhl']), t: 0 }; stuhl.g.visible = false; sz.add(stuhl.g); }
    andere.forEach((o, i) => { if (!o) return; o.f = mensch(m[pl[i].fig]); o.g.add(o.f.g); const l = netz(m['m-lampe']); l.position.set(0.3, 1.12, -0.32); l.rotation.y = Math.PI; o.g.add(l); });
    // Einmal alles vorbereiten, damit beim ersten Schreck nichts ruckelt
    haut(m.laida); S.probe(true); L.g.visible = schreckG.visible = true; L.g.position.set(cam.position.x, 0, cam.position.z - 3); laidaPose(f, 'jagt', 0, 0); laidaPose(sKopf, 'fratze', 0, 0); welt.schritt(0, 0.01, p, false); r.render(sz, cam); S.probe(false); L.g.visible = schreckG.visible = false;
    da = true; const kn = knopfL(); kn.disabled = false; kn.textContent = 'Licht an'; kn.onclick = los; if (v0) { const q = v0; v0 = null; neuerStand(q); }
  }
  /* Laidas Haut: tiefe dunkle Augenhöhlen, blutige Tränen, ein verschmierter Mund und Adern unter der Haut */
  function haut(m) {
    const teil = m.teile.find(q => q.name === 'laida-haut'), [, y, z] = L.f.ort('eye.R'), my = y - 0.083; if (!teil) return;
    blutig([L.f, sKopf], teil, ({ tupfe, linie }) => {
      for (const s of [-1, 1]) { const x = s * 0.035; tupfe([x, y, z], 0.029, '#0a0102', 0.5); tupfe([x, y - 0.004, z], 0.021, '#260202', 0.6); for (const [a, b, l, br] of [[-0.006, -0.012, 0.075, 0.011], [0.004, 0.004, 0.1, 0.007], [0.013, 0.02, 0.055, 0.006]]) linie([[x + a * s, y - 0.012, z], [x + b * s, y - 0.012 - l * 0.5, z - 0.005], [x + b * s * 1.2, y - 0.012 - l, z]], br, '#5c0306'); for (let i = 0; i < 6; i++) { const w = i * 1.05 + s, p = [x + Math.cos(w) * 0.03, y + Math.sin(w) * 0.024, z], e = [x + Math.cos(w + 0.3) * 0.062, y + Math.sin(w + 0.3) * 0.055, z + 0.01]; linie([p, [(p[0] + e[0]) / 2 + 0.005, (p[1] + e[1]) / 2, z], e], 0.0028, '#2a1230', 0.6, 0.003); } }
      tupfe([0, my, z - 0.012], 0.036, '#5a0000', 0.8); tupfe([0.014, my - 0.032, z], 0.026, '#7a0000', 0.75); for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.008; linie([[x, my - 0.012, z - 0.01], [x * 1.2, my - 0.045, z], [x * 1.25, my - 0.06 - Math.random() * 0.05, z + 0.03]], 0.006 + Math.random() * 0.007, '#560305'); } linie([[-0.02, my, z], [-0.05, my + 0.02, z + 0.02], [-0.07, my + 0.012, z + 0.05]], 0.014, '#4c0305', 0.7); linie([[0.018, y + 0.075, z + 0.01], [0.022, y + 0.045, z], [0.05, y + 0.02, z]], 0.007, '#5a0205');
    }); for (const t of m.teile) if (t.name === 'zaehne') { const n = t.mat.clone(); n.color.set('#8a4a3a'); sKopf.g.traverse(o => { if (o.isSkinnedMesh && o.material === t.mat) o.material = n; }); }
  }
  /* Angebissene Tafel Schokolade */
  function tafel() { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#2c140a', roughness: 0.42 }), s = new T.BoxGeometry(0.048, 0.048, 0.016), u = new T.BoxGeometry(0.054, 0.054, 0.012); for (let a = 0; a < 4; a++) for (let b = 0; b < 6; b++) { if (b > 3 && a + b > 6) continue; const q = new T.Mesh(s, m), w = new T.Mesh(u, m); q.position.set(a * 0.054, b * 0.054, 0.007); w.position.set(a * 0.054, b * 0.054, -0.004); g.add(q, w); } return g; }
  let v0 = null, nahLicht = 0.5;

  const p = { x: 0, y: 0, z: 0, vy: 0, boden: true }; let yaw = 0, pitch = 0, leben = 0, v = null, bereit = false, tot = false, licht = true, rennt = false, puste = 1, ausser = false, vor = 0, rf, gesendet = 0, schrittW = 0, seitW = 1, n = 0, hp = HERZEN, bebt = 0, meldBis = 0, flacker = 0, dunkelBis = 0, wackel = [0, 1, 1], trug = null, fang = null, schwarzAb = 0, seit = performance.now(), naechster = 0, letzte = [], jagt = false, hetzeUm = 0, hetzeK = 0, herzUm = 0, schreckT = null, schlussDa = false, nah = -1, druckUm = 0, korn = 0, bilder = 0, summe = 0, zu = false, uhren = [];
  let stick = null, mx = 0, mz = 0; const blicke = new Map(), tasten = new Set(), st = $('.stick'), knopf = st.firstElementChild;
  const spaeter = (ms, f) => { uhren.push(setTimeout(() => { if (!zu) f(); }, ms)); }, meld = (t, d = 2600) => { $('.meldung').textContent = t; meldBis = performance.now() + d; };
  const ansage = (t, u = '', f = '#fff') => { const d = document.createElement('div'); d.innerHTML = '<b></b><span></span>'; d.firstChild.textContent = t; d.lastChild.textContent = u; d.style.setProperty('--f', f); $('.ansage').replaceChildren(d); setTimeout(() => d.remove(), 1900); };
  const schwarz = (t, u = '', an = true, weiss = false) => { const s = $('.schwarz'); s.children[0].textContent = t; s.children[1].textContent = u; s.classList.toggle('da', an); s.classList.toggle('weiss', weiss); };
  const vorn = (d, seite = 0) => [p.x - Math.sin(yaw) * d + Math.cos(yaw) * seite, p.z - Math.cos(yaw) * d - Math.sin(yaw) * seite], pan = (x, z) => { const a = x - p.x, b = z - p.z, d = Math.hypot(a, b) || 1; return Math.max(-0.9, Math.min(0.9, (a * Math.cos(yaw) - b * Math.sin(yaw)) / d)); };
  const freiHier = (x, z, q = 0.45) => Math.abs(x) < K.g - 1 && Math.abs(z) < K.g - 1 && !K.boxen.some(b => x + q > b.x0 && x - q < b.x1 && z + q > b.z0 && z - q < b.z1 && b.y0 < 2);

  // ---- Schreckmomente ----
  /* Gesicht springt in die Kamera. wie: 'sprung', 'seite', 'unten', 'kopfueber'; art = Schrei (0 bis 3) */
  function gesicht(dauer = 0.55, { lang = false, wie = 'sprung', tafel: mitTafel = lang } = {}) {
    schreckT = neuerKopf(wie, dauer); schreckG.visible = true; box.classList.add('schreck'); if (sTafel) sTafel.visible = mitTafel; const los = wie === 'greift' ? 340 : 0;
    if (los) { G('schreck', 'packt', 0.8); bebt = Math.max(bebt, 0.8); wucht.los(0.6, 0); } const ab = () => { if (schreckT?.wie !== wie) return; G('schreck', lang ? 'fang' : 'angst', 1); bebt = Math.max(bebt, lang ? 2.2 : 1.6); wucht.los(lang ? 1.2 : 1, 0); if (los) wucht.hand(Math.random() < 0.5 ? -8 : 62, 34 + Math.random() * 24); brumm(lang ? [260, 50, 380, 60, 480] : [180, 40, 160]); }; los ? spaeter(los, ab) : ab();
  }
  const wucht = schockbild(box, cam);
  /* Schreck ohne Gesicht vor der Kamera: Klang, Beben, Ruck nach vorn, Blut am Rand und Zittern in der Hand */
  const schock = (was = 'stich', l = 1, seite = 0, beben = 1.2) => { G('schreck', was, l, seite); bebt = Math.max(bebt, beben * l); wucht.los(l * 0.9, 0.8); brumm(was === 'angst' ? [160, 40, 120] : 110); };
  /* Sie schiebt sich lautlos von der Seite neben dein Gesicht */
  function schulter(dauer) { schreckT = { t: 0, start: performance.now(), dauer, wie: 'schulter', s: Math.random() < 0.5 ? -1 : 1 }; schreckG.visible = true; if (sTafel) sTafel.visible = false; }
  const dunkel = ms => { dunkelBis = Math.max(dunkelBis, performance.now() + ms); };
  const ohr = (x, z) => { const a = x - p.x, b = z - p.z; return [a * Math.cos(yaw) - b * Math.sin(yaw), a * Math.sin(yaw) + b * Math.cos(yaw)]; }; // Lage zum Kopf: rechts, hinten
  const H = {
    K, p, G, sz, box, spaeter, vorn, pan, ohr, freiHier, gesicht, schulter, schock, wucht, brumm, meld, sprich, kraehen, dunkel, name: pl[ich].name, get glueh() { return welt.glueh; }, get lampen() { return welt.lampen || []; }, get stuhl() { return stuhl; }, get yaw() { return yaw; }, get geist() { return geist; }, set geist(q) { geist = q; }, get ernst() { return jagt || tot || !!lp.art; }, get schulterDa() { return schreckT?.wie === 'schulter'; },
    flacker: x => { flacker = Math.max(flacker, x); }, beben: x => { bebt = Math.max(bebt, x); }, blitz: x => welt.blitz?.(x), trug: (t, ms) => { trug = { t, bis: performance.now() + ms }; }, hauch: () => { const q = $('.hauch'); q.classList.remove('da'); void q.offsetWidth; q.classList.add('da'); }
  };
  const S = schrecken(H), SCHRECKEN = S.liste;
  /* Regie in Wellen: Ruhe, dann Vorboten mit wachsender Spannung, dann der Schreck. Danach Entwarnung, und manchmal kommt doch noch etwas.
     Ab und zu passiert am Ende gar nichts, damit man sich auf nichts verlassen kann. */
  let phase = 'ruhe', vorboten = 2, druck = 0, still = false; const oft = {};
  function waehle(laut) {
    const l = Object.entries(SCHRECKEN).filter(([k, q]) => !!q.laut === laut && !letzte.includes(k) && n >= (q.ab || 0) && (!q.nur || q.nur.includes(K.id)));
    for (let i = 0; i < 6 && l.length; i++) { // was selten dran war und zu dieser Map gehört, kommt eher
      const g = l.map(([k, q]) => (q.nur ? 2 : 1) / (1 + (oft[k] || 0) * 2.5)); let z = Math.random() * g.reduce((a, b) => a + b, 0), j = 0; while (j < g.length - 1 && (z -= g[j]) > 0) j++;
      const [k, q] = l.splice(j, 1)[0], mit = q.geht ? q.geht() : []; if (!mit) continue; oft[k] = (oft[k] || 0) + 1; letzte.push(k); if (letzte.length > 9) letzte.shift(); return () => q.tu(mit);
    }
    return null;
  }
  const ruhe = (a, b) => { phase = 'ruhe'; druck = 0; naechster = Math.max(naechster, performance.now() + (a + Math.random() * (b - a)) * 1000); };
  function regie(t) {
    if (!bereit || tot || jagt || lp.art || geist || schreckT || !$('.blattseite').hidden || schlussDa || ausser) { if (jagt || lp.art) { phase = 'ruhe'; druck = 0; } still = false; naechster = Math.max(naechster, t + 3200); return; }
    if (t < naechster) return;
    const eile = 1 - n * 0.055;
    if (phase === 'ruhe') { const kalt = n > 0 && Math.random() < 0.14; /* aus heiterem Himmel */ phase = kalt ? 'spitze' : 'vorbote'; vorboten = Math.floor(Math.random() * 3) + (n < 2 ? 1 : 0); druck = 0.25; }
    if (phase === 'vorbote' && vorboten > 0) { vorboten--; waehle(false)?.(); druck = Math.min(0.85, druck + 0.22); naechster = t + (4200 + Math.random() * 4200) * eile; return; }
    if (phase === 'vorbote') { // kurz vor dem Schreck: Stille, ansteigende Streicher oder nichts
      phase = 'spitze'; druck = 1; const q = Math.random(); if (q < 0.38) { G('stille', 2.4); naechster = t + 1500 + Math.random() * 1300; } else if (q < 0.7) { G('streicher', 3, 0.4); naechster = t + 2900; } else naechster = t + 300; return;
    }
    if (phase === 'spitze' && Math.random() < 0.14) { phase = 'finte'; druck = 0; naechster = t + 2600 + Math.random() * 4500; return; } // Fehlalarm; der Schreck kommt, wenn man aufatmet
    if (!still) { still = true; druck = 0; G('leere', 0.75); if (Math.random() < 0.3) G('luftholen', [Math.random() - 0.5, 1], 0.5); naechster = t + 380 + Math.random() * 260; return; } // ein Augenblick ohne jeden Ton
    still = false; const w = waehle(true); if (!w) { naechster = t + 500; return; } w(); const doch = phase !== 'doch' && Math.random() < 0.2 + n * 0.015; phase = doch ? 'doch' : 'ruhe'; druck = 0; naechster = t + (doch ? 5000 + Math.random() * 4500 : (Math.random() < 0.15 ? 26000 + Math.random() * 8000 : 10500 + Math.random() * 13000) * eile); // mal kurz, mal sehr lang Ruhe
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
  /* Seite im Hintergrund: laufende Schrecken brechen ab, damit beim Zurückkommen nichts hängt */
  const pause = () => { if (!document.hidden) return; G('schreckAus'); G('laut'); if (!fang) { S.ruhe(); if (!geist?.fest) geist = null; ruhe(4, 9); } }; document.addEventListener('visibilitychange', pause);
  const wache = fingerWache(() => [...(stick ? [stick.id] : []), ...blicke.keys()], hoch, stopp);
  $('.rennen').onpointerdown = e => { e.preventDefault(); rennUm(!rennt); }; $('.lampe').onpointerdown = e => { e.preventDefault(); lichtUm(); }; $('.nimm').onpointerdown = e => { e.preventDefault(); nimm(); };
  function los() { if (bereit || !da) return; bereit = true; $('.anfang').hidden = true; seit = performance.now(); naechster = seit + 9000; setTimeout(() => { if (zu) return; G('klick'); G('grundton', K.innen); }, 60); try { speechSynthesis?.getVoices(); } catch { /* egal */ } meld(handy ? 'Links laufen, rechts umschauen' : 'WASD laufen, Umschalt rennen, F Licht, E nehmen', 5000); if (!handy) try { box.requestPointerLock()?.catch?.(() => {}); } catch { /* egal */ } }
  function groesse() { const q = box.getBoundingClientRect(); if (!q.width) return; r.setSize(q.width, q.height, false); cam.aspect = q.width / q.height; cam.fov = cam.aspect < 1 ? 80 : 70; cam.updateProjectionMatrix(); greif.position.x = cam.aspect < 1 ? 0.16 : 0.27; }
  const beob = new ResizeObserver(groesse); beob.observe(box); groesse(); globalThis.FERN?.({ r, sz, groesse });
  const kx = $('.koernung').getContext('2d'), kbilder = Array.from({ length: 5 }, () => { const d = kx.createImageData(256, 160); for (let i = 0; i < d.data.length; i += 4) { const g = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = g; d.data[i + 3] = 255; } return d; });

  /* Zwischen zwei Meldungen des Servers weich zeichnen */
  function mische(f, t) { const z = t - 110; while (f.length > 2 && f[1].t < z) f.shift(); if (!f.length) return null; const a = f[0], b = f[1] || a, k = b.t > a.t ? Math.max(0, Math.min(1, (z - a.t) / (b.t - a.t))) : 1; return [a.p[0] + (b.p[0] - a.p[0]) * k, a.p[2] + (b.p[2] - a.p[2]) * k, a.p[3] + dreh(b.p[3] - a.p[3]) * k, a.p[1] + (b.p[1] - a.p[1]) * k]; }
  let schwarzAn = false; const faerb = an => { if (an !== schwarzAn && L.f) { schwarzAn = an; L.g.traverse(o => { if (o.isSkinnedMesh) { const m = o.material, u = m.userData; if (an) { u.f = m.color.getHex(); u.e = m.emissiveIntensity; } m.color.set(an ? '#000000' : u.f); m.emissiveIntensity = an ? 0 : u.e; } }); } };
  function zeigLaida(t, dt) {
    let x, z, w, y = 0, art, echt = false;
    if (lp.art && !geist?.fest) { const q = mische(lp.puffer, t); if (!q) return; [x, z, w] = q; echt = true; art = lp.wie === 'schreit' || lp.wie === 'kriecht' ? lp.wie : lp.art === 'jagt' ? 'jagt' : lp.wie || 'steht'; }
    else if (geist) {
      if (geist.tu) { geist.tu(geist, t, dt); if (!geist) { L.g.visible = false; return; } }
      if (t > geist.bis) { const g = geist; geist = null; L.g.visible = false; g.ende?.(); return; }
      const g = geist; ({ x, z, art } = g); y = g.y || 0; if (g.von) { const k = Math.min(1, (t - g.start) / (g.bis - g.start)); x = g.von[0] + (g.nach[0] - g.von[0]) * k; z = g.von[1] + (g.nach[1] - g.von[1]) * k; w = Math.atan2(-(g.nach[0] - g.von[0]), -(g.nach[1] - g.von[1])); } else w = g.w ?? Math.atan2(-(p.x - x), -(p.z - z));
      const seitw = Math.abs(dreh(Math.atan2(-(x - p.x), -(z - p.z)) - yaw));
      if (g.blick && seitw < 0.75) { const f = g.blick; g.blick = null; f(g); if (geist !== g) { L.g.visible = false; return; } } // umgedreht!
      if (g.licht && (g.hell = (g.hell || 0) + (seitw < 0.22 ? dt * (licht ? 1 : 0.4) : 0)) > g.licht) { geist = null; L.g.visible = false; dunkel(220); G('wisch', pan(x, z)); if (Math.random() < 0.3) spaeter(1800, () => { if (!geist && !lp.art && !tot) { G('kichern', [0, 1], 0.3); S.hinten(); } }); return; }
    } else { L.g.visible = false; return; }
    if (art === 'verdreht') w += Math.PI; faerb(!echt && !!geist?.schwarz);
    const weg = Math.hypot(x - lp.x, z - lp.z); lp.x = x; lp.z = z; if (weg < 1) lp.lauf += weg * 2.6; const jg = art === 'jagt' || art === 'kriecht' || art === 'schreit', s = t / 1000; L.f.wild = Math.min(1, 0.15 + n * 0.11);
    L.g.visible = true; L.g.position.set(x, y, z); L.g.rotation.set(0, w, 0);
    laidaPose(L.f, art, s, lp.lauf * (art === 'kriecht' ? 1.7 : 0.95));
    augen.forEach(q => { q.material.opacity = schwarzAn ? 0 : jg ? 0.6 : 0.34 + Math.sin(s * 3) * 0.08; });
  }
  /* Erwischt: Sie reißt dich herum, schreit, wirft dich um und zieht dich an den Füßen weg */
  function fange(letztes) {
    const w = lp.art || L.g.visible ? Math.atan2(-(lp.x - p.x), -(lp.z - p.z)) : yaw + Math.PI, t0 = performance.now(), zieh = [-Math.sin(w), -Math.cos(w)]; let zug = 0; fang = { t0, w, yaw, pitch, x: p.x, z: p.z }; S.ruhe(); druck = 0; $('.meldung').textContent = ''; schreckT = null; schreckG.visible = false; rest.intensity = 1.5; box.classList.add('schreck'); G('laut');
    geist = { x: p.x + zieh[0] * 1.5, z: p.z + zieh[1] * 1.5, art: 'schreit', start: t0, bis: t0 + 3300, fest: 1, tu(g, t, dt) { const s = (t - t0) / 1000; if (!fang) return void (geist = null); if (s < 0.45) return; g.art = 'zerrt'; const q = [fang.x + zieh[0] * dt * 0.85, fang.z + zieh[1] * dt * 0.85]; if (s > 2.05 && freiHier(...q, 0.3)) { [fang.x, fang.z] = q; zug += dt; } g.x = fang.x + zieh[0] * 1.35; g.z = fang.z + zieh[1] * 1.35; g.w = w + Math.PI; lp.lauf += dt * 2; } };
const dann = (ms, f) => spaeter(ms, () => { if (fang?.t0 === t0) f(); }); // ist man schon wieder wach, fällt der Rest aus
    G('schreck', 'packt', 1); G('stille', 4); bebt = 1.4; wucht.los(1, 0.7); wucht.hand(56, 44); flacker = 3.4; brumm([140, 60, 100]); dann(430, () => { gesicht(1.2, { lang: true }); }); dann(1650, () => { G('platsch'); G('schleifen', 1.6); bebt = 1.8; wucht.los(0.9, 0.5); wucht.hand(48, 30); brumm([90, 60, 90, 60, 90, 60, 90]); }); dann(2100, () => G('atem', [0, -1], 0.5, 1));
    dann(2850, () => gesicht(0.85, { wie: 'greift' })); dann(3700, () => { dann(900, () => { fang = null; }); geist = null; schwarzAb = performance.now() + 2600; schwarz(letztes ? 'Laida hat dich' : 'Laida hat dich erwischt', letztes ? 'Es gibt jetzt Schokolade. Für immer.' : 'Du wachst gleich wieder auf …'); G('schreckAus'); G('kichern', [0, 1], 0.4); for (let i = 0; i < 3; i++) spaeter(500 + i * 560, () => G('herz', 0.6 - i * 0.15)); });
  }

  function bild(t) {
    rf = requestAnimationFrame(bild); const dt = Math.max(0, Math.min(0.05, (t - vor) / 1000 || 0.016)), s = t / 1000; vor = t; if (!v || !da) return;
    const offen = n >= SEITEN, m = v.sp[ich];
    // laufen
    let ax = mx + (tasten.has('KeyD') ? 1 : 0) - (tasten.has('KeyA') ? 1 : 0), az = mz + (tasten.has('KeyS') ? 1 : 0) - (tasten.has('KeyW') ? 1 : 0), la = Math.hypot(ax, az); if (la > 1) { ax /= la; az /= la; la = 1; }
    if (tasten.has('ArrowLeft')) yaw += dt * 2; if (tasten.has('ArrowRight')) yaw -= dt * 2;
    const will = (rennt || tasten.has('ShiftLeft')) && la > 0.3, kann = will && puste > 0; puste = Math.max(-0.25, Math.min(1, puste + (kann ? -dt / 6.5 : dt / 9))); if (will && puste <= 0 && rennt) rennUm(false);
    let v1 = 0; if (bereit && !tot && !ausser) { const v0 = kann ? 5.1 : 3.05, x = p.x, z = p.z; bewege(p, (ax * Math.cos(yaw) + az * Math.sin(yaw)) * v0 * dt, (az * Math.cos(yaw) - ax * Math.sin(yaw)) * v0 * dt, dt, K); v1 = Math.hypot(p.x - x, p.z - z); schrittW += v1; if (schrittW > (kann ? 1.35 : 0.95)) { schrittW = 0; seitW *= -1; G('schritt', kann); } }
    // Kamera; nach dem Ausscheiden bei den anderen zuschauen
    const zuschau = (m.tot > 99 || m.raus) && !v.schluss ? andere.find((o, i) => o && !v.sp[i].raus && v.sp[i].tot < 99 && !pl[i].bot) || andere.find((o, i) => o && !v.sp[i].raus && v.sp[i].tot < 99) : null;
    bebt = Math.max(0, bebt - dt * 1.6); const zit = () => (Math.random() - 0.5) * bebt * 0.09;
    if (zuschau && !schreckT && !fang) { const g = zuschau.g, w = g.rotation.y; cam.position.set(g.position.x + Math.sin(w) * 2.4, 2.3, g.position.z + Math.cos(w) * 2.4); cam.rotation.set(-0.16, w, 0); if ($('.schwarz').classList.contains('da') && t > schwarzAb) { schwarz('', '', false); box.classList.remove('schreck'); } }
    else { const wp = Math.sin(schrittW / (kann ? 1.35 : 0.95) * Math.PI); cam.position.set(p.x + zit(), p.y + AUGE + (v1 ? wp * (kann ? 0.07 : 0.035) : Math.sin(s * 1.6) * 0.008) + zit(), p.z + zit()); cam.rotation.set(pitch + zit() * 0.6, yaw, (v1 ? wp * seitW * 0.012 : 0) + zit() * 0.5); }
    if (fang) { const q = (t - fang.t0) / 1000, a = Math.min(1, q / 0.38), e = 1 - (1 - a) ** 3, k = Math.max(0, Math.min(1, (q - 1.65) / 0.4)), f = k * k; yaw = fang.yaw + dreh(fang.w - fang.yaw) * e; cam.position.set(fang.x + zit(), AUGE - f * 1.2 + (q > 2.05 ? Math.abs(Math.sin(q * 7)) * 0.035 : 0) + zit(), fang.z + zit()); cam.rotation.set(fang.pitch * (1 - e) + f * 0.3, yaw + Math.sin(q * 3) * 0.05 * f, f * 0.42 + zit()); }
    greif.visible = !zuschau && (!schreckT || schreckT.wie === 'schulter') && !tot; greif.position.y = -0.25 + Math.sin(s * 1.6) * 0.004 - (v1 ? Math.abs(Math.sin(schrittW * 3)) * 0.012 : 0);
    // Licht: Akku, Flackern, Aussetzer
    // Höchstens drei Lichtwechsel pro Sekunde, damit niemandem schlecht wird
    flacker = Math.max(0, flacker - dt); const finster = t < dunkelBis, lDa = lp.art ? Math.hypot(lp.x - p.x, lp.z - p.z) : 99, wackelig = flacker > 0 || lDa < 9 && lp.art === 'jagt' || m.akku < 12;
    if (t > wackel[0]) { wackel[0] = t + 180 + Math.random() * 170; wackel[1] = wackelig && wackel[1] === 1 && Math.random() < 0.7 ? 0.12 + Math.random() * 0.4 : 1; } wackel[2] += (wackel[1] - wackel[2]) * Math.min(1, dt * 28);
    let h = licht && m.akku > 0 && (!tot || fang) && !finster ? wackel[2] : 0; if (m.akku < 25) h *= 0.5 + m.akku / 50; { // Das Auge gewöhnt sich ans Licht: Nahes blendet nicht, Fernes bleibt sichtbar
      let d = Math.min(...[-0.32, 0, 0.32].map(q => strahl([p.x, 1.45, p.z], richtung(yaw + q, pitch), K, 14) * (q ? 1.25 : 1))); for (const f of [L.g, ...andere.map(o => o?.g)]) if (f?.visible) { const a = f.position.x - p.x, b = f.position.z - p.z, q = Math.hypot(a, b); if (Math.abs(dreh(Math.atan2(-a, -b) - yaw)) < 0.45) d = Math.min(d, q); } nahLicht += (Math.max(0.05, Math.min(1, (d / 8) ** 1.15)) - nahLicht) * Math.min(1, dt * 7); lampe.intensity = (schreckT && schreckT.wie !== 'schulter' ? 0 : STARK * nahLicht) * h; }
    welt.schritt(s, dt, zuschau ? { x: zuschau.g.position.x, z: zuschau.g.position.z } : p, offen);
    // Mitspieler
    andere.forEach((o, i) => { if (!o) return; const q = mische(o.puffer, t), d = v.sp[i]; o.g.visible = !!q && !d.raus && !(d.tot > 0); if (!o.g.visible) return; o.g.position.set(q[0], q[3], q[1]); o.g.rotation.y = q[2]; const w = Math.hypot(q[0] - o.alt[0], q[1] - o.alt[1]); o.alt = [q[0], q[1]]; if (w < 1) o.lauf += w * 3; o.weit += (Math.min(1, w / dt / 4.6) - o.weit) * Math.min(1, dt * 8); gehe(o.f, o.lauf * 0.75, o.weit, s + i); o.s.intensity = d.licht ? 34 : 0; });
    S.schritt(t, dt); zeigLaida(t, dt);
    // Schreckgesicht
    if (schreckT) {
      const q = schreckT; q.t = Math.max(0, t - q.start) / 1000; const k = Math.min(1, q.t / 0.11), ks = k * k * (3 - 2 * k), z = (Math.random() - 0.5) * 0.025, o = sKopf.k;
      if (q.wie === 'schulter') { const a = Math.min(1, q.t / 2.2, Math.max(0, (q.dauer - q.t) / 0.25)), e = a * a * (3 - 2 * a), rand = Math.min(0.34, cam.aspect * 0.3); schreckG.position.set(q.s * (rand + 0.42 * (1 - e)), -0.03, -0.54); schreckG.rotation.set(0, -q.s * 0.35, q.s * -0.16 * e); laidaPose(sKopf, 'lausch', s, 0); o.head.scale.set(1, 1, 1); o.jaw.rotation.x = -0.03 - Math.max(0, q.t - 2.4) * 0.3; sLicht.intensity = 0.09 * e; }
      else { const w = kopfweg(q, cam.aspect), { r, mund: m } = w; schreckG.position.set(w.x, w.y, w.z); schreckG.rotation.set(0, 0, w.rz); laidaPose(sKopf, q.wie === 'greift' ? 'greift' : 'fratze', s * 1.6, 0); for (const b of ['spine01', 'spine03', 'neck01']) o[b].rotation.set(0, 0, 0); o.head.rotation.set(0.05 + r(4) * 0.1 - w.stoss * 0.08, r(5) * 0.17, r(3) * 0.16); sLicht.intensity = 1.15; o.jaw.rotation.x = -0.3 - m * 0.55 - w.stoss * 0.12 + r(2) * 0.07; o.head.scale.set(1 - m * 0.06, 1 + m * 0.12 + w.stoss * 0.06, 1); }
      rest.intensity = q.wie === 'schulter' ? 1.1 : 0.3; if (q.t > q.dauer) { rest.intensity = 1.5; schreckT = null; if (!fang) box.classList.remove('schreck'); schreckG.visible = false; sLicht.intensity = 0; }
    }
    // Nähe: Rauschen, roter Rand, Herzschlag, Hetzmusik
    const x = lp.art ? Math.max(0, Math.min(1, (lp.art === 'jagt' ? 15 - lDa : 10 - lDa) / 12)) : geist ? 0.3 : 0; G('nahe', tot ? 0 : x); if (t > druckUm) { druckUm = t + 250; G('spannung', tot || !bereit ? 0 : jagt ? 0.75 : Math.min(1, Math.max(druck, x * 0.8) + n * 0.035)); } if (!globalThis.FERNBILD && ++korn % 3 === 0) kx.putImageData(kbilder[Math.floor(Math.random() * 5)], 0, 0); $('.koernung').style.opacity = (schreckT ? 0.12 : 0.04 + x * 0.13 + n * 0.005).toFixed(2); $('.angst').style.opacity = tot ? 0 : (jagt ? 0.35 + x * 0.5 : x * 0.4).toFixed(2);
    if (jagt && !tot && bereit && t > hetzeUm) { G('hetze', hetzeK++, 0.5 + x * 0.6); hetzeUm = t + 1360; } if (bereit && !tot && (x > 0.05 || n > 4 || druck > 0.6) && t > herzUm) { { const y = Math.max(x, druck * 0.45); G('herz', 0.22 + y * 0.6); herzUm = t + 1000 - y * 560; } }
    if (lp.art === 'jagt' && t > lp.takt) { lp.takt = t + (lp.wie === 'kriecht' ? 150 : 300); if (lp.wie !== 'schreit') G('ihrSchritt', ohr(lp.x, lp.z), Math.max(0, 1 - lDa / 20)); }
    // Seite in Reichweite?
    nah = -1; if (bereit && !tot && !ausser) v.wo.forEach((o, k) => { if (v.seiten[k]) return; const q = seitenOrt(K, o), a = q[0] - p.x, b = q[2] - p.z, d = Math.hypot(a, b); if (d < GREIF - 0.2 && frei([p.x, 1.5, p.z], [q[0] + Math.sin(q[3]) * 0.2, q[1], q[2] + Math.cos(q[3]) * 0.2], K) && (d < 0.9 || Math.abs(dreh(Math.atan2(-a, -b) - yaw)) < 1.1)) nah = k; }); if ($('.nimm').hidden === nah >= 0) $('.nimm').hidden = nah < 0;
    // Glühwürmchen zeigen nach langer Suche den Weg
    if (bereit && !tot && !ausser && !jagt && t - seit > (offen ? 9000 : 42000) && t > wurmBis) { wurmStart = t; wurmBis = t + 15000; seit = t - (offen ? 0 : 14000); meld(offen ? TX.hilf : 'Folge den Glühwürmchen'); }
    if (t < wurmBis) { let zi = offen ? [K.tor[0], 0, K.tor[1]] : null, b = 1e9; if (!offen) v.wo.forEach((o, k) => { if (v.seiten[k]) return; const q = seitenOrt(K, o), d = Math.hypot(q[0] - p.x, q[2] - p.z); if (d < b) { b = d; zi = q; } }); if (zi) { const a = zi[0] - p.x, c = zi[2] - p.z, d = Math.hypot(a, c) || 1; wuermer.forEach((w, i) => { const e = Math.min(d, 2.2 + i * 0.8); w.position.set(p.x + a / d * e + Math.sin(s * 1.7 + i * 2) * 0.35, 1.25 + Math.sin(s * 2.3 + i) * 0.25, p.z + c / d * e + Math.cos(s * 1.3 + i * 3) * 0.35); w.material.opacity = Math.min(1, (t - wurmStart) / 900, (wurmBis - t) / 900) * (0.6 + Math.sin(s * 5 + i) * 0.4); }); } } else if (wuermer[0].material.opacity) wuermer.forEach(w => { w.material.opacity = 0; });
    for (const k of kraehen) if (k.t > 0) { k.t -= dt; k.m.position.x += k.v[0] * dt; k.m.position.y += k.v[1] * dt; k.m.position.z += k.v[2] * dt; k.m.rotation.set(0.3, Math.atan2(-k.v[0], -k.v[2]), 0); k.f.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * Math.sin(s * 30 + k.v[0]) * 0.8; }); if (k.t <= 0) k.m.visible = false; }
    if (stuhl?.t) { const k = Math.min(1, (t - stuhl.start) / 2300), e = 1 - (1 - k) ** 1.6; stuhl.g.visible = true; stuhl.g.position.set(stuhl.a[0] + (stuhl.e[0] - stuhl.a[0]) * e, 0, stuhl.a[1] + (stuhl.e[1] - stuhl.a[1]) * e); stuhl.g.rotation.y = Math.atan2(stuhl.e[0] - stuhl.a[0], stuhl.e[1] - stuhl.a[1]) + Math.sin(t / 90) * 0.02; if (t - stuhl.start > 5200) { stuhl.t = 0; stuhl.g.visible = false; } }
    regie(t); wucht.schritt(t);
    $('.puste i').style.transform = `scaleX(${Math.max(0, puste).toFixed(2)})`; $('.puste').classList.toggle('knapp', puste < 0.2); if (meldBis && t > meldBis) { $('.meldung').textContent = ''; meldBis = 0; }
    if (bereit && !tot && !ausser && t - gesendet > 50) { gesendet = t; api.zug({ tu: 'pos', l: leben, p: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), +yaw.toFixed(2), +pitch.toFixed(2)], licht: licht && t >= dunkelBis }); }
    bilder++; summe += dt; if (summe > 2.5) { const f = bilder / summe; bilder = summe = 0; if (f < 34 && !document.hidden && !globalThis.FERN) { if (guete > 0.75) { guete = Math.max(0.7, guete * 0.82); r.setPixelRatio(guete); groesse(); } else lampe.castShadow = false; } }
    if (globalThis.FERN && bilder % (globalThis.FERNSCHATTEN || 1) === 0) r.shadowMap.needsUpdate = true; r.render(sz, cam);
  }
  rf = requestAnimationFrame(bild); aufbau().catch(e => { console.error(e); if (!zu) { knopfL().textContent = 'Noch einmal laden'; knopfL().disabled = false; knopfL().onclick = () => location.reload(); } });

  function gefunden(e) {
    seit = performance.now(); wurmBis = 0; const wer = e.i === ich ? 'Du hast' : `${pl[e.i].name} hat`; G('papier'); const b = $('.oben b'); b.classList.remove('neu'); void b.offsetWidth; b.classList.add('neu');
    if (e.i !== ich) return meld(`${wer} eine Seite gefunden`);
    const w = $('.blattseite'); w.replaceChildren(seitenbild(e.k).image); w.hidden = false;
    // Danach: mal ändert sich die Schrift, mal steht sie hinter dir, mal geht das Licht aus, mal passiert nichts
    const art = fundArt = eins(['blatt', 'hinten', 'gesicht', 'dunkel', 'ruhe', 'leise'].filter(q => q !== fundArt)), fertig = () => { w.hidden = true; return n < SEITEN && !jagt && !tot && !lp.art; }; ruhe(9, 15);
    if (art === 'blatt') { spaeter(1100, () => { const c = w.firstChild, x = c?.getContext?.('2d'); if (!x) return; x.fillStyle = '#120503d8'; x.fillRect(0, 0, 512, 680); x.fillStyle = '#d8c39a'; x.textAlign = 'center'; x.font = '170px Kritzel, Fredoka'; x.fillText('HINTER', 256, 300, 470); x.fillText('DIR', 256, 480, 470); schock('stich', 0.8); }); spaeter(1950, () => { if (fertig()) { G('atem', [0, 1], 0.6, 1); S.hinten(); } }); }
    else spaeter(1500, () => { if (!fertig()) return; if (art === 'hinten') { G('stille', 2); G('atem', [0.2, 1], 0.6, 1); S.hinten(); } else if (art === 'gesicht') gesicht(0.55, { wie: eins(['sprung', 'seite', 'unten', 'oben', 'quer']) }); else if (art === 'dunkel') { G('klack', 0, 0.9); dunkel(2600); spaeter(700, () => G('schritt', 1)); spaeter(1200, () => G('ihrSchritt', [0.4, 1], 0.7)); spaeter(1900, () => G('kichern', [0, 1], 0.35)); } else if (art === 'leise') { G('fluestern', [0.8, 0.6], 0.6); sprich(eins(SPRUECHE)); } });
  }
  let fundArt = null;
  function neuerStand(nv) {
    if (!da) { v0 = nv; return; } // Ereignisse vor dem Laden sind überholt
    v = nv; const m = v.sp[ich], t = performance.now();
    if (!seitenM.length) v.wo.forEach((o, k) => { const [x, y, z, w] = seitenOrt(K, o), bi = seitenbild(k), q = new T.Mesh(new T.PlaneGeometry(0.42, 0.56), new T.MeshStandardMaterial({ map: bi, roughness: 0.95, color: '#5e5b54', emissive: '#ffffff', emissiveMap: bi, emissiveIntensity: 0.07, side: T.DoubleSide })), g = new T.Group(), s = new T.Sprite(new T.SpriteMaterial({ map: welt.glueh, color: '#ffe0a0', blending: T.AdditiveBlending, transparent: true, opacity: 0.26, depthWrite: false })); s.scale.setScalar(1.7); s.position.z = 0.12; g.add(q, s); g.position.set(x, y, z); g.rotation.y = w; sz.add(g); seitenM.push(g); });
    if (m.l !== leben) { const wach = leben > 0; leben = m.l; [p.x, p.y, p.z, yaw] = m.p; pitch = 0; p.vy = 0; puste = 1; if (wach) { schwarz('', '', false); fang = geist = null; if (!schreckT) box.classList.remove('schreck'); $('.lider').classList.add('da'); spaeter(2600, () => $('.lider').classList.remove('da')); G('keuchen'); ruhe(12, 18); meld(`Noch ${m.hp} ${m.hp === 1 ? 'Herz' : 'Herzen'}. Sei vorsichtig!`, 3500); } }
    tot = m.tot > 0; ausser = m.raus; if (n !== v.n) welt.verfall?.(v.n); n = v.n; box.style.setProperty('--n', n); hp = m.hp; const L1 = v.laida; if (L1) { if (!lp.art) lp.puffer.length = 0; if (!geist?.fest) geist = null; lp.art = L1.art; lp.wie = L1.wie; lp.puffer.push({ t, p: L1.p }); } else { lp.art = null; } if (lp.puffer.length > 30) lp.puffer.shift(); jagt = L1?.art === 'jagt' && L1.ziel === ich;
    andere.forEach((o, i) => { if (!o) return; o.puffer.push({ t, p: v.sp[i].p }); if (o.puffer.length > 30) o.puffer.shift(); });
    seitenM.forEach((g, k) => { g.visible = !v.seiten[k]; }); akkuM.forEach((g, k) => { g.visible = v.akkus[k]; });
    const b = $('.oben b'), tx = trug && t < trug.bis ? trug.t : `${n} / ${SEITEN}`; if (b.textContent !== tx) b.textContent = tx; const hz = $('.hz'); if (hz.dataset.n !== '' + hp) { hz.dataset.n = hp; hz.innerHTML = Array.from({ length: HERZEN }, (_, i) => `<span class="lp ${i < hp ? '' : 'leer'}"></span>`).join(''); }
    const ti = $('time'); ti.hidden = v.zeit > 120; ti.textContent = `${Math.floor(v.zeit / 60)}:${String(v.zeit % 60).padStart(2, '0')}`; $('.akku i').style.transform = `scaleX(${m.akku / 100})`; if (!m.akku && !$('.akku').classList.contains('leer') && !tot) meld('Akku leer! Such eine Batterie, sie leuchten grün', 4500); $('.akku').classList.toggle('leer', !m.akku); $('.akku').classList.toggle('knapp', m.akku < 20);
    if (pl.length > 1) { const h = pl.map((q, i) => (i === ich ? '' : `<div class="${v.sp[i].raus || v.sp[i].tot > 99 ? 'raus' : ''}"><img src="bilder/echt-${q.fig}.webp" alt=""><span>${v.sp[i].raus ? 'draußen' : v.sp[i].tot > 0 ? 'erwischt' : `${v.sp[i].hp} ${v.sp[i].hp === 1 ? 'Herz' : 'Herzen'}`}</span></div>`)).join(''), f = $('.freunde'); if (f.dataset.h !== h) { f.dataset.h = h; f.innerHTML = h; } }
    for (const e of v.ev) {
      if (e.e === 'seite') gefunden(e);
      if (e.e === 'akku' && e.i === ich) { G('akku'); meld('Neue Batterie'); }
      if (e.e === 'da' && e.i === ich && bereit) { if (e.hinten) { G('fluestern', [0, 1], 0.7); spaeter(600, () => sprich('Hinter dir.')); } else { G('stich', 0.5); flacker = 0.4; } }
      if (e.e === 'jagd') { if (e.i === ich) { S.ruhe(); dunkelBis = Math.min(dunkelBis, t + 250); ansage('Lauf!', e.wie === 'kriecht' ? 'Sie kommt auf allen vieren' : 'Laida ist hinter dir her', '#ff3b3b'); G('laut'); { const d = Math.hypot(lp.x - p.x, lp.z - p.z); G('schreck', 'angst', 0.95, pan(lp.x, lp.z), Math.max(0, Math.min(0.8, (d - 9) / 16))); } bebt = Math.max(bebt, 0.6); wucht.los(0.6, 0.3); if (schreckT && !fang) schreckT.dauer = Math.min(schreckT.dauer, schreckT.t + 0.12); /* sofort freie Sicht */ hetzeUm = t + 500; brumm([120, 60, 120, 60, 200]); } else meld(`Laida jagt ${pl[e.i].name}!`); }
      if (e.e === 'naeher' && e.i === ich && Math.random() < 0.5) G('ihrSchritt', lp.art ? ohr(lp.x, lp.z) : 0, 0.3);
      if (e.e === 'weg' && e.i === ich) { G('kichern', [0.5, 1], 0.25); flacker = 0.6; }
      if (e.e === 'gefasst') { if (e.i === ich) { rennUm(false); fange(!e.hp); } else { meld(`Laida hat ${pl[e.i].name} erwischt`); G('schreck', 'angst', 0.8, 0.5, 0.8); } }
      if (e.e === 'tor') spaeter(1600, () => { ansage(...TX.tor, '#ffd98a'); G('torAuf'); seit = performance.now() - 6000; bebt = 0.8; });
      if (e.e === 'raus') { if (e.i === ich) { G('frei'); schwarz('Du bist draußen!', 'Endlich in Sicherheit …', true, true); if (!v.schluss && v.sp.some((q, i) => i !== ich && !q.raus && q.tot < 99)) spaeter(2300, () => { if (!schlussDa) schwarz('', '', false); }); } else meld(`${pl[e.i].name} ist entkommen`); }
    }
    if (v.schluss && !schlussDa) { schlussDa = true; if (m.raus) { spaeter(3100, () => { schwarz('', '', false); gesicht(1.7, { lang: true }); }); spaeter(4750, () => schwarz('Du bist draußen!', 'Oder etwa nicht?', true)); } }
    if (api.raum().status === 'ende' && document.pointerLockElement === box) document.exitPointerLock();
  }
  return {
    ohneLeiste: true, neu: neuerStand,
    weg() {
      wache(); zu = true; G('schreckAus'); document.removeEventListener('visibilitychange', pause); uhren.forEach(clearTimeout); cancelAnimationFrame(rf); G('halt'); try { speechSynthesis?.cancel(); } catch { /* egal */ } beob.disconnect(); if (document.pointerLockElement === box) document.exitPointerLock();
      removeEventListener('pointermove', zieht); removeEventListener('pointerup', hoch); removeEventListener('pointercancel', hoch); removeEventListener('keydown', taste); removeEventListener('keyup', taste); removeEventListener('blur', stopp);
      sz.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); } }); r.dispose(); r.forceContextLoss();
    }
  };
}
