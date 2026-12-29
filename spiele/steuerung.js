/* Bedienung wie in einem Handy-Shooter, gemeinsam für Arena, Endboss und Hasen retten:
   Laufknopf, Umschauen, Knöpfe, Tastatur und Maus, Haltung (zielen, ducken, rennen, rutschen), Rückstoß und die Bewegung der Waffe in der Hand. */
import { AUGE } from '../regeln/karten.js';
import { AUGE_DUCK, HALTUNG, TEMPO } from '../regeln/magazin.js';
import { Bau } from './modelle.js';
import { fingerWache } from './finger.js';

const svg = (d, mehr = '') => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}"/>${mehr}</svg>`, punkt = (x, y, r) => `<circle class="v" cx="${x}" cy="${y}" r="${r}"/>`;
export const BILD = {
  feuer: `<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(45 24 24)"><path class="v" d="M17 19c0-8 3-13 7-16 4 3 7 8 7 16z"/><path class="v" d="M17 22h14v17H17zM15 41.500h18v4H15z"/></g></svg>`,
  zielen: svg('M24 4v11M24 33v11M4 24h11M33 24h11', '<circle cx="24" cy="24" r="14"/>' + punkt(24, 24, 2.6)),
  ducken: svg('M22 18v11M22 29h11v12h5M22 29l-4 12H8M22 20l9 5h8', punkt(23, 10, 5)),
  sprung: svg('M24 15v11M24 17l-10-5M24 17l10-5M24 26l-8 4 1 7M24 26l8 4-1 7M14 44h20', punkt(24, 7, 4.6)),
  laden: svg('M40 25a16 16 0 1 1-5-12M36 4v10H26', '<path class="v" d="M19 17h9l2 14h-9z"/>'),
  granate: svg('M27 13l9 3v11M20 13V7h9v6', '<path class="v" d="M24.500 14c8 0 11 6 11 13S31 43 24.500 43 13.500 34 13.500 27s3-13 11-13z"/>'),
  rennen: svg('M12 26l12-11 12 11M12 38l12-11 12 11'),
  rad: svg('M24 5v7M24 36v7M5 24h7M36 24h7M10.600 10.600l5 5M32.400 32.400l5 5M37.400 10.600l-5 5M15.600 32.400l-5 5', '<circle cx="24" cy="24" r="9"/>')
};
const knopf = (tu, name, klasse = tu) => `<button class="tast ${klasse}" data-tu="${tu}" aria-label="${name}" data-n="${name}">${BILD[tu]}</button>`;
/* Alle Bedienteile; muss ins Spielfeld (.arena) */
export const knoepfe = granate => `<div class="stick"><i></i><span class="renn">${BILD.rennen}</span></div>${knopf('feuer', 'Schießen')}${knopf('feuer', 'Schießen', 'feuer links')}${knopf('zielen', 'Zielen')}${knopf('sprung', 'Springen')}${knopf('ducken', 'Ducken')}${knopf('laden', 'Nachladen', 'lad')}${granate ? knopf('granate', 'Granate') : ''}
  <button class="tast rad" data-tu="rad" aria-label="Steuerung einstellen">${BILD.rad}</button><div class="regler" hidden></div>`;
export const FERNROHR = `<div class="hud rohr" hidden><svg viewBox="-100 -100 200 200" aria-hidden="true"><path d="M-100 0h88M12 0h88M0-100v88M0 12v88"/><path class="d" d="M-100 0h50M50 0h50M0 50v50M-30-4v8M-20-3v6M20-3v6M30-4v8M-4 20h8M-3 30h6M-4 40h8"/><circle class="o" r="1.400"/></svg></div>`;

// ---- Einstellungen, auf dem Handy gemerkt ----
const ORT = 'dilekemre.steuerung', E = { blick: 5, ziel: 5, links: true, kennt: false };
try { Object.assign(E, JSON.parse(localStorage[ORT] || '{}')); } catch { /* unlesbar: Standard */ }
const merke = () => { try { localStorage[ORT] = JSON.stringify(E); } catch { /* privater Modus */ } }, mal = n => 2 ** ((n - 5) / 3.5);

/* zoom() = Vergrößerung der Waffe, aufZiel() = Fadenkreuz liegt auf einem Gegner, starr() = Umschauen gesperrt, kannZielen() = Waffe hat ein Visier,
   tu = { sprung, laden, granate, wechsel(i), rad(±1) } */
export function steuerung(box, { handy, zoom, aufZiel, tu, starr = () => false, kannZielen = () => true }) {
  const $ = q => box.querySelector(q), st = $('.stick'), griff = st.firstElementChild, feuerK = [...box.querySelectorAll('.feuer')], blicke = new Map(), tasten = new Set(), RAD = 54; // so weit reicht der Stick, danach wandert er mit
  let stick = null, voll = false, warVoll = false, rutscht = 0, richt = [0, 0], maus = false, zurueck = 0, lernUhr = 0;
  const S = { yaw: 0, pitch: 0, mx: 0, mz: 0, feuer: false, zielt: false, duckt: false, rennt: false, auge: AUGE, z: 0, r: 0, l: 0, quer: 0, blueht: 0, laedt: false, tipp: false };
  const zeig = (q, an, k = 'an') => { const e = $(q); if (e.classList.contains(k) !== an) e.classList.toggle(k, an); };
  const schiessen = () => { S.feuer = maus || [...blicke.values()].some(f => f.feuer); };
  Object.defineProperty(S, 'visier', { get: () => S.zielt && !S.laedt }); // beim Nachladen geht die Waffe kurz herunter
  S.zielen = (an = !S.zielt) => { S.zielt = an && kannZielen(); };
  S.ducken = (an = !S.duckt) => { if (an && S.rennt && rutscht <= 0) { rutscht = TEMPO.rutschzeit; richt = [-Math.sin(S.yaw), -Math.cos(S.yaw)]; tu.rutschen?.(); } S.duckt = an; warVoll = voll || tasten.has('ShiftLeft') || tasten.has('ShiftRight'); };
  const springen = () => { if (S.duckt) { S.duckt = false; rutscht = 0; } else tu.sprung(); }; // aus der Hocke steht man erst auf

  // ---- Finger und Maus ----
  const stelle = () => Object.assign(st.style, { left: stick.x - 62 + 'px', top: stick.y - 62 + 'px', bottom: 'auto' });
  const dreh = (dx, dy, k = 1) => { if (starr()) return; k *= 0.0052 * (S.visier ? mal(E.ziel) / zoom() : 1) * mal(E.blick); S.yaw -= dx * k; S.pitch = Math.max(-1.45, Math.min(1.45, S.pitch - dy * k)); };
  function mausTasten(e) { if (!maus && e.buttons & 1) S.tipp = true; maus = !!(e.buttons & 1); S.zielen(!!(e.buttons & 2)); schiessen(); }
  function runter(e) {
    if (e.target.closest('.regler')) return;
    const wahl = e.target.closest('[data-w]'), t = e.target.closest('[data-tu]')?.dataset.tu;
    if (!handy && e.pointerType === 'mouse' && !wahl && t !== 'rad') { if (document.pointerLockElement !== box) { try { box.requestPointerLock()?.catch?.(() => {}); } catch { /* ohne Mausfang */ } } return mausTasten(e); }
    e.preventDefault(); const q = box.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top;
    if (wahl) tu.wechsel(+wahl.dataset.w); else if (t === 'zielen') S.zielen(); else if (t === 'ducken') S.ducken(); else if (t === 'sprung') springen(); else if (t === 'rad') return regler(); else if (t && t !== 'feuer') tu[t]();
    // Links laufen; jeder andere Finger schaut um, auch wenn er auf einem Knopf liegt
    if (!t && !wahl && x < q.width * 0.45 && !stick) { stick = { id: e.pointerId, x, y }; st.classList.add('an'); stelle(); }
    else { blicke.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp, feuer: t === 'feuer' }); if (t === 'feuer') { e.target.closest('.feuer').classList.add('an'); S.tipp = true; schiessen(); } }
  }
  function zieht(e) {
    if (stick?.id === e.pointerId) {
      const q = box.getBoundingClientRect(); let a = e.clientX - q.left - stick.x, b = e.clientY - q.top - stick.y; const l = Math.hypot(a, b) || 1;
      voll = l > RAD * 1.1 && b < 0 && Math.abs(a) < -b * 0.75; // ganz nach vorn gezogen: rennen
      if (l > RAD * 1.35) { const z = l - RAD * 1.35; stick.x += a / l * z; stick.y += b / l * z; stelle(); }
      const m = Math.min(1, RAD / l), s = Math.max(0, (l * m / RAD - 0.12) / 0.88); griff.style.transform = `translate(${a * m}px,${b * m}px)`; S.mx = a / l * s; S.mz = b / l * s;
    } else if (blicke.has(e.pointerId)) { // langsam ziehen zielt fein, schnell ziehen dreht weit; am Gegner wird es ruhiger
      const f = blicke.get(e.pointerId), dx = e.clientX - f.x, dy = e.clientY - f.y, v = Math.hypot(dx, dy) / Math.max(4, e.timeStamp - f.t); dreh(dx, dy, Math.min(1.55, 0.75 + v * 0.55) * (aufZiel() ? 0.6 : 1)); f.x = e.clientX; f.y = e.clientY; f.t = e.timeStamp;
    } else if (document.pointerLockElement === box) { if (e.button !== -1) mausTasten(e); dreh(e.movementX * 0.45, e.movementY * 0.45); }
  }
  function hoch(e) {
    if (stick?.id === e.pointerId) { stick = null; voll = false; S.mx = S.mz = 0; griff.style.transform = ''; st.removeAttribute('style'); st.classList.remove('an'); }
    if (blicke.delete(e.pointerId) && ![...blicke.values()].some(f => f.feuer)) feuerK.forEach(b => b.classList.remove('an'));
    if (e.pointerType === 'mouse' && !handy) { maus = false; S.zielen(false); } schiessen();
  }
  const taste = e => {
    if (document.getElementById('blatt').open) return;
    if (e.type === 'keyup') return tasten.delete(e.code);
    tasten.add(e.code); if (e.code === 'Space') { e.preventDefault(); if (!e.repeat || !S.duckt) springen(); } if (e.repeat) return;
    if (e.code === 'KeyR') tu.laden(); if (e.code === 'KeyG') tu.granate?.(); if (e.code === 'KeyC') S.ducken(); if (/^Digit[12345]$/.test(e.code)) tu.wechsel(+e.code[5] - 1);
  };
  const rad = e => { e.preventDefault(); if (Math.abs(e.deltaY) > 3) tu.rad(Math.sign(e.deltaY)); };
  const los = () => { tasten.clear(); maus = false; blicke.clear(); feuerK.forEach(b => b.classList.remove('an')); if (stick) hoch({ pointerId: stick.id }); schiessen(); };
  const F = [[box, 'pointerdown', runter], [window, 'pointermove', zieht], [window, 'pointerup', hoch], [window, 'pointercancel', hoch], [window, 'keydown', taste], [window, 'keyup', taste], [window, 'blur', los], [box, 'contextmenu', e => e.preventDefault()], [box, 'wheel', rad]];
  F.forEach(([o, t, f]) => o.addEventListener(t, f, t === 'wheel' ? { passive: false } : undefined));
  const wache = fingerWache(() => [...(stick ? [stick.id] : []), ...blicke.keys()], hoch, los);

  // ---- Kleine Einstellung und Hinweise ----
  function lernen(sek = 14) { if (!handy) return; clearTimeout(lernUhr); box.classList.add('lernt'); lernUhr = setTimeout(() => box.classList.remove('lernt'), sek * 1000); if (!E.kennt) { E.kennt = true; merke(); } }
  const linksZeigen = () => { feuerK[1].hidden = !E.links; };
  function regler() {
    const r = $('.regler'); if (!r.hidden) { r.hidden = true; return; } if (document.pointerLockElement === box) document.exitPointerLock();
    const zeile = (k, t) => `<div><span>${t}</span><button data-r="${k}" data-d="-1" aria-label="${t}: langsamer">−</button><b>${E[k]}</b><button data-r="${k}" data-d="1" aria-label="${t}: schneller">+</button></div>`;
    r.innerHTML = `<strong>Steuerung</strong>${zeile('blick', 'Umschauen')}${zeile('ziel', 'Beim Zielen')}${handy ? `<div><span>Feuerknopf links</span><button data-r="links" class="breit">${E.links ? 'An' : 'Aus'}</button></div><button data-r="hilfe" class="zeile">Knöpfe erklären</button>` : '<p>WASD laufen, Umschalt rennen, Maus schießen, rechte Maustaste zielen, C ducken, R nachladen, Leertaste springen, 1 bis 5 Waffen</p>'}<button data-r="zu" class="zeile gut">Fertig</button>`; r.hidden = false;
  }
  $('.regler').onclick = e => { const b = e.target.closest('[data-r]'), k = b?.dataset.r; if (!b) return; if (k === 'zu') return regler(); if (k === 'hilfe') { regler(); return lernen(); } if (k === 'links') { E.links = !E.links; b.textContent = E.links ? 'An' : 'Aus'; linksZeigen(); } else { E[k] = Math.max(1, Math.min(10, E[k] + +b.dataset.d)); b.parentElement.querySelector('b').textContent = E[k]; } merke(); };
  linksZeigen(); if (!E.kennt) lernen();

  /* Schritt in diesem Bild [x, z] in Metern; lahm < 1 = verflucht, schnell > 1 = Kraft, basis = Tempo beim Gehen */
  S.lauf = (dt, { boden, lahm = 1, schnell = 1, basis = TEMPO.gehen } = {}) => {
    let a = S.mx, b = S.mz; if (tasten.has('KeyW') || tasten.has('ArrowUp')) b--; if (tasten.has('KeyS') || tasten.has('ArrowDown')) b++; if (tasten.has('KeyA') || tasten.has('ArrowLeft')) a--; if (tasten.has('KeyD') || tasten.has('ArrowRight')) a++;
    const l = Math.hypot(a, b); if (l > 1) { a /= l; b /= l; } S.l = Math.min(1, l); S.quer = a;
    const will = (voll || tasten.has('ShiftLeft') || tasten.has('ShiftRight')) && b < -0.5; if (!will) warVoll = false;
    if (will && !warVoll && S.duckt && rutscht <= 0) S.duckt = false; // losrennen steht auf
    S.rennt = will && !S.duckt && !S.visier && !S.feuer && lahm === 1;
    const sn = Math.sin(S.yaw), cs = Math.cos(S.yaw); let v = (S.visier ? S.duckt ? TEMPO.beides : TEMPO.zielen : S.duckt ? TEMPO.ducken : S.rennt ? TEMPO.rennen * (basis > TEMPO.gehen ? 1.04 : 1) : basis) * lahm * schnell * dt;
    if (rutscht > 0) { rutscht -= dt; if (boden) { v = TEMPO.rutschen * (0.45 + 0.55 * Math.max(0, rutscht) / TEMPO.rutschzeit) * schnell * dt; return [richt[0] * v, richt[1] * v]; } }
    return [(a * cs + b * sn) * v, (b * cs - a * sn) * v];
  };
  /* Übergänge: Auge, Visier, Rennen, Rückstoß */
  S.schritt = dt => {
    const zu = (k, soll, t) => { S[k] += (soll - S[k]) * Math.min(1, dt * t); }; zu('auge', S.duckt ? AUGE_DUCK : AUGE, 13); zu('z', S.visier ? 1 : 0, 15); zu('r', S.rennt ? 1 : 0, 11); S.blueht = Math.max(0, S.blueht - dt * 1.6);
    const d = zurueck * Math.min(1, dt * 7); zurueck -= d; S.pitch = Math.max(-1.45, S.pitch - d);
    zeig('.zielen', S.zielt); zeig('.ducken', S.duckt); zeig('.stick', S.rennt, 'rennt');
  };
  S.stoss = (w, auto) => { const k = [0.008, 0.05, 0.045][w] * (S.zielt ? 0.7 : 1) * (S.duckt ? 0.75 : 1); S.pitch = Math.min(1.5, S.pitch + k); S.yaw += (Math.random() - 0.5) * k * 0.5; zurueck += k * 0.62; if (auto) S.blueht = Math.min(0.6, S.blueht + 0.07); };
  /* Streuung: Zielen und Ducken machen ruhiger, Laufen, Springen und Dauerfeuer unruhiger */
  S.streu = boden => (S.visier ? 0.4 : 1 + 0.25 * S.l) * (S.duckt ? 0.75 : 1) * (boden ? 1 : 1.7) * (1 + S.blueht);
  S.hal = () => (S.duckt ? HALTUNG.duckt : 0) | (S.visier ? HALTUNG.zielt : 0) | (S.rennt ? HALTUNG.rennt : 0);
  S.neu = yaw => { S.yaw = yaw; S.pitch = 0; S.zielt = S.duckt = S.rennt = S.tipp = false; rutscht = zurueck = S.blueht = 0; };
  S.weg = () => { wache(); clearTimeout(lernUhr); F.forEach(([o, t, f]) => o.removeEventListener(t, f)); };
  return S;
}
export const meldText = handy => (handy ? 'Links laufen, ganz nach vorn ziehen: rennen' : 'Klick ins Bild. WASD und Maus, Umschalt rennen, C ducken, R laden');

/* Zustand des Nachladens auf den Knöpfen und unter dem Fadenkreuz; k = 0 bis 1 oder null */
export function ladeAnzeige(box, k, voll, knapp) {
  const b = box.querySelector('.lad'), l = box.querySelector('.laedt'); b.style.setProperty('--z', k === null ? '0deg' : k * 360 + 'deg'); b.classList.toggle('leer', k === null && voll); b.classList.toggle('ruft', k === null && knapp);
  l.hidden = k === null && !knapp; l.classList.toggle('ruft', k === null); if (k !== null) l.firstChild.style.transform = `scaleX(${k.toFixed(3)})`;
}

/* Magazin, Patrone oder Energiezelle in der Hand; g gehört an die Waffe */
export function ladeteil(farbe, w) {
  const b = new Bau(0.0125); if (w === 1) b.b(0.034, 0.034, 0.075, farbe, 0, 0, 0).b(0.036, 0.036, 0.022, '#ffd33d', 0, 0, 0.045); else b.b(0.046, w ? 0.1 : 0.15, 0.066, '#26303f', 0, 0, 0).b(0.05, 0.02, 0.07, farbe, 0, w ? -0.045 : -0.07, 0).b(0.03, 0.02, 0.05, '#ffd33d', 0, w ? 0.055 : 0.08, 0);
  const m = b.netz(); m.visible = false; return m;
}
const glatt = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/* Eigene Waffe im Bild. hand mit linkem Arm und Ladeteilen, z = Zustand des Bildes; k = Fortschritt beim Nachladen oder null */
export function waffePose({ hand, arm, teile }, S, { w, k, zieh, rueck, wippe, schritt, schmal }) {
  const [q0, q1] = wippe, z = S.z, r = S.r * (k === null ? 1 : 0.3), e = k === null ? 0 : glatt(Math.min(k / 0.1, (1 - k) / 0.12)), ruhe = 1 - z * 0.75, mix = (a, b) => a + (b - a) * z;
  const x = mix(0.235 * schmal, 0) * (1 - e * 0.35), ruck = k === null ? 0 : Math.max(0, 1 - Math.abs(k - 0.5) / 0.035) * (w === 1 ? 0.4 : 1) + Math.max(0, 1 - Math.abs(k - 0.87) / 0.05);
  hand.position.set(x + q0 * ruhe + Math.cos(schritt * 0.8) * (0.006 + r * 0.02) * ruhe - r * 0.05, mix(-0.19, -0.128) + Math.sin(schritt * 1.6) * (0.009 + r * 0.016) * ruhe - zieh * 0.3 - q1 * ruhe - r * 0.05 + e * 0.035 + ruck * 0.02 - (S.duckt ? 0.012 : 0), mix(-0.42, -0.4) + rueck * [0.035, 0.1, 0.12][w] * mix(1, 0.6) - e * 0.03);
  hand.rotation.set(rueck * [0.05, 0.2, 0.16][w] * mix(1, 0.4) - zieh * 0.9 - r * 0.25 + e * 0.3 + ruck * 0.07, (q0 * 0.8 + 0.04) * ruhe + r * 0.75 + e * 0.35, (e * -0.5 - q0) * ruhe + r * 0.2);
  // Linke Hand holt das neue Magazin von unten; bei der zweiten Waffe steckt sie Patronen einzeln nach
  const t = teile[w]; teile.forEach((m, i) => { m.visible = i === w && k !== null && (w === 1 ? k > 0.18 && k < 0.7 : k > 0.05 && k < 0.52); }); let holt = 0;
  if (k !== null) {
    if (w === 1) { const u = (k - 0.18) / 0.12, n = u - Math.floor(u); holt = k > 0.18 && k < 0.7 ? 1 - glatt(n * 1.25) : glatt(Math.min((k - 0.08) / 0.1, (0.8 - k) / 0.1)); t.position.set(-0.02 - holt * 0.1, -0.03 - holt * 0.22, -0.08 - holt * 0.03); }
    else { const raus = glatt((k - 0.05) / 0.17), rein = glatt((k - 0.3) / 0.2); holt = k < 0.3 ? raus : 1 - rein; t.position.set(-holt * 0.09, -0.1 - holt * 0.34, -0.15 + holt * 0.08); t.rotation.set(holt * 0.5, 0, holt * 0.4); if (k > 0.78 && k < 0.95) holt = -Math.sin((k - 0.78) / 0.17 * Math.PI) * 0.25; }
  }
  arm.position.set(-Math.max(0, holt) * 0.07, holt * -0.3, Math.max(0, holt) * 0.1 - Math.min(0, holt) * 0.3);
}
/* Figur der anderen: geduckt, zielend, ladend */
export function haltungZeigen(g, b, dt, s) {
  g.tief = (g.tief || 0) + (((b.hal & 1) && !b.tot ? 1 : 0) - (g.tief || 0)) * Math.min(1, dt * 11); g.lade = (g.lade || 0) + ((b.lad ? 1 : 0) - (g.lade || 0)) * Math.min(1, dt * 9);
  const t = g.tief; g.senkt = 0.5 * t; if (t > 0.01) { g.g.position.y -= g.senkt; g.b[0].rotation.x = g.b[0].rotation.x * (1 - t * 0.75) + 1.42 * t; g.b[1].rotation.x = g.b[1].rotation.x * (1 - t * 0.75) - 1.45 * t; g.k.rotation.x += 0.5 * t; }
  g.leib.rotation.x = -0.62 * t - (b.hal & 4 ? 0.16 : 0); g.oben.rotation.x += 0.62 * t; g.hand.rotation.x = g.lade * 0.7; g.hand.rotation.z = g.lade * (0.5 + Math.sin(s * 9) * 0.12); if (g.lade > 0.01) g.oben.rotation.x -= g.lade * 0.25;
}
