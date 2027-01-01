/* Golf auf dem Handy: zielen, Schläger wählen und schwingen. Läuft als Controller am Fernseher und über dem eigenen Bild. Die Schwungerkennung steht in golfschwung.js. */
import { PUTTER, SCHLAEGER, BELAG, abstand, lage, putterWeit, richtung, vorschlag } from '../regeln/golf.js';
import { BAHNEN, belag } from '../regeln/golfbahnen.js';
import { Schwung, VOLL, frage, lausche } from './golfschwung.js';
import { fingerWache } from './finger.js';
const merk = { get: k => { try { return localStorage.getItem('dilekemre.golf-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('dilekemre.golf-' + k, v); } catch { /* egal */ } } };
const HAND = '<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 62a42 42 0 0 1 30-36" stroke-dasharray="1 10"/><path d="M52 14l-3 13 12 5"/></g><g transform="rotate(24 66 62)"><rect x="50" y="34" width="32" height="62" rx="7" fill="#fff"/><rect x="54" y="41" width="24" height="44" rx="2" fill="#1d6b3a"/><circle cx="66" cy="52" r="6" fill="#ffd23a"/></g><path d="M60 20q12 4 22 18" fill="none" stroke="#f2b48a" stroke-width="17" stroke-linecap="round"/><circle cx="52" cy="110" r="5" fill="#fff"/></svg>';
const KARTE = { leicht: 'Leicht', normal: 'Normal', stark: 'Stark' };
export const weite = (B, q, s) => (s === PUTTER ? putterWeit(abstand(B, q)) : SCHLAEGER[s].weit * lage(belag(B, q.x, q.z), s));
export const meter = d => (d < 10 ? `${d.toFixed(1).replace('.', ',')} m` : `${Math.round(d)} m`);

let frei = false; // Erlaubnis für den Sensor gilt, bis die Seite neu geladen wird
/* h: zug(z), ton(n), hinweis(t), ziel() nach jeder Änderung, live(grad) beim Schwingen. Gibt es keinen Sensor, wird gezogen statt geschwungen */
export function golfpad(box, h) {
  const el = document.createElement('div'); el.className = 'g-pad'; el.innerHTML = `<div class="g-zielen"><span class="g-lage"></span><div class="g-seil"><i></i></div><small>Zum Zielen nach links oder rechts ziehen</small></div>
  <div class="g-wahl"><button data-s="-1" aria-label="Längerer Schläger">‹</button><div><b></b><small></small></div><button data-s="1" aria-label="Kürzerer Schläger">›</button></div>
  <div class="g-mess"><div class="g-balken"><i></i><u></u></div><span></span></div><button class="g-halt"><b></b><small></small></button><div class="g-unten"><button data-t="probe" aria-pressed="false">Probeschwung</button><button data-t="mehr">Einstellen</button></div><div class="g-tafel" hidden></div>`; box.append(el);
  const $ = q => el.querySelector(q), halt = $('.g-halt'), tafel = $('.g-tafel'), seil = $('.g-seil i'); let v = null, dran = false, w = 0, s = 0, B = BAHNEN[0], q = null, probe = false, art = merk.get('art') === 'ziehen' ? 'ziehen' : 'schwung', erlaubt = false, horch = null, zug = null, finger = null, wartet = false, zuletzt = '', erst = 0;
  const schwung = new Schwung({ treffer: t => schlag(t), stand: (p, ph) => { h.live?.(probe || !dran ? 0 : p, ph); if (ph === 'sacht') text('Etwas schneller durchschwingen'); el.classList.toggle('holt', ph === 'auf' || ph === 'ab'); if (ph === 'auf') text('Und durch!'); if (ph === 'weg' || ph === 'treffer') { halt.classList.remove('an'); schrift(); } } }); schwung.voll = VOLL[merk.get('kraft')] || VOLL.normal;
  const text = t => { halt.querySelector('b').textContent = t; }, nurProbe = () => probe || !dran;
  function schrift() { text(wartet ? 'Gut getroffen!' : art === 'ziehen' ? 'Runterziehen' : 'Halten und schwingen'); halt.querySelector('small').textContent = wartet ? '' : art === 'ziehen' ? 'und loslassen. Je weiter, desto fester' : nurProbe() ? 'Nur zum Üben, der Ball bleibt liegen' : 'Ausholen und durchschwingen'; el.classList.toggle('dran', dran && !wartet); el.classList.toggle('probe', nurProbe()); }
  function zeige() {
    if (!q) return; const d = abstand(B, q), m = weite(B, q, s), k = d / m * (s === PUTTER ? 1.04 : 0.87); /* mit Ausrollen */ $('.g-wahl b').textContent = SCHLAEGER[s].name; $('.g-wahl small').textContent = `bis ${Math.round(m)} m`; $('.g-lage').textContent = `${BELAG[belag(B, q.x, q.z)]} · noch ${meter(d)}`; $('.g-balken u').style.cssText = k <= 1.12 ? `bottom:${Math.min(100, k / 1.15 * 100)}%` : 'display:none'; $('.g-mess span').textContent = zuletzt || (k <= 1.12 ? `Loch: ${Math.round(k * 100)} %` : 'Volle Kraft'); seil.style.transform = `translateX(${(-(w - erst) * 260) % 24}px)`;
  }
  const balken = k => { $('.g-balken i').style.height = Math.min(100, k / 1.15 * 100) + '%'; };
  function schlag({ k, c, fest }) {
    halt.classList.remove('an'); zug = null; balken(k); const wie = fest > 1.12 ? 'Zu viel Kraft!' : Math.abs(c) > 0.25 ? (c > 0 ? 'Dreht nach rechts' : 'Dreht nach links') : `${Math.round(k * 100)} %`; zuletzt = wie;
    if (nurProbe()) { h.ton('go_probe'); navigator.vibrate?.(25); zeige(); text(wie); setTimeout(() => { if (!zu) schrift(); }, 1300); return; }
    navigator.vibrate?.(s === PUTTER ? 30 : [55, 20, 25]); h.ton(s === PUTTER ? 'go_putt' : s ? 'go_eisen' : 'go_holz'); wartet = true; setTimeout(() => { if (!zu) { wartet = false; schrift(); } }, 2500); schrift(); zeige(); h.zug({ w, k, c, s });
  }
  let zu = false;
  async function sensor(still) {
    const a = frei ? 'ja' : await frage(); if (zu) return; if (a !== 'ja' && still) return hilfe(); if (a !== 'ja') { art = 'ziehen'; h.hinweis(a === 'nein' ? 'Ohne Erlaubnis für Bewegung geht es mit Ziehen' : 'Dieses Gerät merkt keine Bewegung: Zieh zum Schlagen'); schrift(); return; }
    erlaubt = frei = true; horch ||= lausche(schwung); setTimeout(() => { if (!zu && art === 'schwung' && !horch.da()) { art = 'ziehen'; h.hinweis('Dein Gerät meldet keine Bewegung: Zieh zum Schlagen'); schrift(); } }, 1500);
  }
  function hilfe() {
    tafel.hidden = false; tafel.innerHTML = `${HAND}<h3>Dein Handy ist der Schläger</h3><ol><li>Halt es wie einen Griff, die <b>obere Kante zeigt zum Boden</b>.</li><li>Daumen auf den großen Knopf und <b>drauflassen</b>.</li><li>Ausholen und durchschwingen. Fester schwingen heißt weiter.</li></ol><p>Gut festhalten und Platz um dich herum lassen!</p><button class="knopf haupt">Los geht’s</button>`;
    tafel.querySelector('button').onclick = () => { tafel.hidden = true; merk.set('hilfe', 1); h.ton('go_klick'); if (art === 'schwung') sensor(); };
  }
  function einstellen() {
    const kr = Object.keys(VOLL).find(k => VOLL[k] === schwung.voll), zeile = (t, l, an, d) => `<p>${t}</p><div class="g-reihe">${l.map(([k, n]) => `<button data-${d}="${k}" aria-pressed="${k === an}">${n}</button>`).join('')}</div>`; tafel.hidden = false;
    tafel.innerHTML = `<h3>Einstellen</h3>${zeile('So fest musst du für volle Kraft schwingen', Object.entries(KARTE), kr, 'k')}${zeile('So schlägst du', [['schwung', 'Schwingen'], ['ziehen', 'Ziehen']], art, 'a')}<button class="knopf" data-h>Wie geht das?</button><button class="knopf haupt" data-f>Fertig</button>`;
    for (const b of tafel.querySelectorAll('[data-k]')) b.onclick = () => { schwung.voll = VOLL[b.dataset.k]; merk.set('kraft', b.dataset.k); einstellen(); }; for (const b of tafel.querySelectorAll('[data-a]')) b.onclick = () => { art = b.dataset.a; merk.set('art', art); if (art === 'schwung') sensor(); schrift(); einstellen(); };
    tafel.querySelector('[data-h]').onclick = hilfe; tafel.querySelector('[data-f]').onclick = () => { tafel.hidden = true; };
  }
  // Halten und schwingen, oder ziehen
  const runter = e => { e.preventDefault(); if (wartet || zug) return; halt.setPointerCapture?.(e.pointerId); zug = { id: e.pointerId, x: e.clientX, y: e.clientY, k: 0, c: 0 }; halt.classList.add('an'); navigator.vibrate?.(12); zuletzt = ''; balken(0); if (art === 'schwung') { if (!erlaubt) sensor(); schwung.putt = s === PUTTER; schwung.halte(); text('Jetzt ausholen'); } else text('Ziehen …'); };
  const ziehe = e => { if (!zug || e.pointerId !== zug.id || art !== 'ziehen') return; const r = Math.min(260, innerHeight * 0.34); zug.k = Math.max(0, Math.min(1.15, (e.clientY - zug.y) / r)); zug.c = Math.abs(e.clientX - zug.x) < 25 ? 0 : Math.max(-1, Math.min(1, (zug.x - e.clientX) / 220)); balken(zug.k); h.live?.(nurProbe() ? 0 : zug.k * 110, 'auf'); $('.g-mess span').textContent = `${Math.round(zug.k * 100)} %`; };
  const hoch = e => { if (!zug || e.pointerId !== zug.id) return; const z = zug; if (art === 'ziehen') { zug = null; halt.classList.remove('an'); h.live?.(0, 'weg'); if (z.k > (s === PUTTER ? 0.015 : 0.05)) schlag({ k: z.k, c: s === PUTTER ? 0 : z.c, fest: z.k }); else { schrift(); balken(0); } return; } zug = null; halt.classList.remove('an'); if (e.type !== 'pointerup' && schwung.haelt) { schwung.nach = 1.5; return; } schwung.lass(); if (!schwung.haelt) schrift(); };
  halt.addEventListener('pointerdown', runter); halt.addEventListener('pointermove', ziehe); for (const t of ['pointerup', 'pointercancel']) halt.addEventListener(t, hoch); el.addEventListener('contextmenu', e => e.preventDefault());
  const wache = fingerWache(() => (zug ? [zug.id] : []), hoch, () => { if (zug) hoch({ pointerId: zug.id, type: 'pointercancel' }); });
  // Zielen: über das freie Feld ziehen
  const feld = h.feld || $('.g-zielen'), zr = e => { if (!dran || wartet || finger || e.target.closest?.('button,.g-tafel')) return; finger = { id: e.pointerId, x: e.clientX }; }, zm = e => { if (finger?.id !== e.pointerId) return; const d = e.clientX - finger.x; finger.x = e.clientX; w -= d * (s === PUTTER ? 0.0009 : 0.0022); zeige(); h.ziel?.(); }, zh = e => { if (finger?.id === e.pointerId) finger = null; };
  feld.addEventListener('pointerdown', zr); addEventListener('pointermove', zm); addEventListener('pointerup', zh); addEventListener('pointercancel', zh);
  const waehle = n => { if (!dran || wartet) return; s = (s + n + SCHLAEGER.length) % SCHLAEGER.length; zuletzt = ''; h.ton('go_klick'); zeige(); h.ziel?.(); }; for (const b of el.querySelectorAll('[data-s]')) b.onclick = () => waehle(+b.dataset.s);
  $('[data-t=probe]').onclick = e => { probe = !probe; e.currentTarget.setAttribute('aria-pressed', probe); schrift(); }; $('[data-t=mehr]').onclick = einstellen;
  const taste = e => { if (!dran || wartet || document.getElementById('blatt')?.open || e.target.closest?.('input')) return; const r = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (r) { e.preventDefault(); w += r * (s === PUTTER ? 0.004 : 0.012); zeige(); h.ziel?.(); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); waehle(e.key === 'ArrowUp' ? -1 : 1); } }; addEventListener('keydown', taste);
  if (art === 'schwung' && globalThis.DeviceMotionEvent && matchMedia('(pointer:coarse)').matches) { if (!merk.get('hilfe')) hilfe(); else sensor(true); } else { art = 'ziehen'; } schrift();
  let wer = '';
  return {
    el, get w() { return w; }, get s() { return s; }, schlag,
    neu(n, ich) { v = n; B = BAHNEN[v.nr]; q = v.sp[ich]; dran = v.ph === 'ziel' && v.dran === ich; const k = `${v.li}:${v.zahl}:${v.dran}:${v.ph}`; if (k !== wer) { wer = k; if (dran) { w = erst = richtung(B, q); s = vorschlag(B, q); zuletzt = ''; wartet = false; probe = false; $('[data-t=probe]').setAttribute('aria-pressed', false); balken(0); navigator.vibrate?.([40, 60, 40]); h.ton('dran'); h.ziel?.(); } else if (v.ph !== 'flug') zuletzt = ''; schrift(); } zeige(); },
    weg() { zu = true; horch?.weg(); wache(); removeEventListener('pointermove', zm); removeEventListener('pointerup', zh); removeEventListener('pointercancel', zh); removeEventListener('keydown', taste); el.remove(); }
  };
}
