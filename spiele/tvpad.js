/* Das Handy als Controller für das geteilte Bild am Fernseher. Es schickt nur, welcher Finger was drückt; gerechnet wird am Fernseher. */
import { ARSENAL } from '../regeln/arena.js';
import { knoepfe } from './steuerung.js';
import { fingerWache } from './finger.js';

/* Name → Knopf im Spiel. „lauf“ und „blick“ sind die freien Flächen links und rechts. */
export const SPIELKNOEPFE = {
  feuer: '.tast.feuer', zielen: '.tast.zielen', sprung: '.tast.sprung', ducken: '.tast.ducken', lad: '.tast.lad', granate: '.tast.granate', rennen: '.tast.rennen', lampe: '.tast.lampe', nimm: '.tast.nimm', luft: '.tast.luft', raus: '.tast.raus',
  heft: '.heft', kauf: '.kauf', weiter: '.weiter', w0: '[data-w="0"]', w1: '[data-w="1"]', w2: '[data-w="2"]', w3: '[data-w="3"]', w4: '[data-w="4"]'
};
export const REGLER = ['lauf', 'blick', ...Object.keys(SPIELKNOEPFE)];
const ZEIGT = ['an', 'leer', 'ruft', 'aus', 'zu', 'neu', 'drin', 'rennt'];
export const klassen = e => ZEIGT.filter(k => e.classList.contains(k)).concat(e.getAttribute('aria-pressed') === 'true' ? 'gewaehlt' : []);
/* Knöpfe in Fenstern (Startbild, Tresor, Notizen): kommen als Liste aufs Handy */
export function liste(spiel, o) {
  if (!o) return [];
  const f = [o.querySelector('.anfang:not([hidden])'), spiel === 'hotel' && o.querySelector('.lage:not([hidden])')].find(Boolean);
  return f ? [...f.querySelectorAll('button')].slice(0, 24).map(el => ({ el, t: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80), aus: el.disabled, art: /^(\d|Weg|OK)$/.test(el.textContent) ? 1 : el.classList.contains('an') ? 2 : 0 })) : [];
}

/* Text in einen Knopf, Ş und ş zusammengesetzt (siehe .h-s in app.css) */
const schreibe = (b, t) => b.append(...t.split(/([Şş])/).map(z => (/^[Şş]$/.test(z) ? Object.assign(document.createElement('i'), { className: z === 'ş' ? 'h-s k' : 'h-s', textContent: z }) : z)));
const css = n => document.getElementById(n + 'css') || new Promise(r => { const l = Object.assign(document.createElement('link'), { id: n + 'css', rel: 'stylesheet', href: `spiele/${n}.css` }); l.onload = l.onerror = r; document.head.append(l); });
const HEFT = '<button class="heft" aria-label="Notizen"><svg viewBox="0 0 24 24"><path d="M5 3h13v18H5zM8 3v18M11 8h4M11 12h4"/></svg></button>', FAUST = '<svg viewBox="0 0 40 24" height="24"><path fill="#ffd9b0" d="M8 6h20v4h4v8h-4v3H10v-4H8z"/><path fill="#d9a877" d="M13 6v7m5-7v7m5-7v7" stroke="#b98452" stroke-width="1.5"/></svg>';
const ORT = 'dilekemre.steuerung', mal = n => 2 ** ((n - 5) / 3.5);

export default async function (feld, api) {
  const spiel = api.raum().spiel, ich = api.ich, p = api.raum().plaetze[ich], schiesst = ['arena', 'boss', 'hasen'].includes(spiel);
  await Promise.all([css('arena'), css('tv'), ...(['wald', 'hotel', 'hasen'].includes(spiel) ? [css(spiel)] : [])]);
  const E = { blick: 5, ziel: 5 }; try { const a = JSON.parse(localStorage[ORT] || '{}'); for (const k in E) if (k in a) E[k] = +a[k] || 5; } catch { /* Standard */ }
  const waffen = schiesst ? `<div class="waffen">${ARSENAL[p.fig].map((w, i) => `<button data-w="${i}" aria-label="${w.name}"><img src="bilder/waffe-${p.fig}-${i}.webp" alt=""></button>`).join('')}${spiel === 'hasen' ? `<button data-w="4" class="sonder" hidden></button><button data-w="3" aria-label="Fäuste">${FAUST}</button>` : ''}</div>` : '';
  const innen = spiel === 'flug' ? '<div class="flatter">Tippen<small>Jeder Tipp lässt dich steigen</small></div>'
    : spiel === 'huepf' ? '<div class="flatter">Tippen<small>Ein Hüpfer nach vorn</small><svg viewBox="0 0 120 44" aria-hidden="true"><path d="M26 22H6l9-9M6 22l9 9M46 32V12l-9 9M46 12l9 9M74 12v20l-9-9M74 32l9-9M94 22h20l-9-9M114 22l-9 9"/></svg><small>Wischen: in die Richtung hüpfen</small></div>'
    : schiesst ? knoepfe(spiel === 'arena') + waffen + (spiel === 'hasen' ? '<button class="kauf" style="--f:#ffd33d" hidden></button><button class="weiter" hidden>Überspringen</button>' : '')
      : `<div class="stick"><i></i></div><button class="tast rennen">Rennen</button>${spiel === 'hotel' ? '<button class="tast ducken">Ducken</button>' : ''}<button class="tast lampe an">Licht</button><button class="tast nimm" hidden></button>${spiel === 'hotel' ? `<button class="tast luft" hidden>Luft<br>anhalten</button><button class="tast raus" hidden>Raus</button>${HEFT}` : ''}`;
  feld.innerHTML = `<div class="arena ${spiel} tvpad" style="--sf:var(--s${ich})"><div class="padkopf">${api.kopf(p.fig, p.aus)}<span><b>${api.esc(p.name)}</b>Schau auf den Fernseher</span></div>${innen}<div class="padliste" hidden></div></div>`;
  const box = feld.firstElementChild, $ = q => box.querySelector(q), stick = $('.stick'), griff = stick?.firstElementChild, finger = new Map(), offen = []; let uhr = 0, zuletzt = 0, nr = 0, listeAlt = '', zielt = false, da = false;
  box.querySelectorAll('.lernt').forEach(e => e.classList.remove('lernt'));

  const raus = () => { clearTimeout(uhr); uhr = 0; for (const f of finger.values()) if (f.neu) { f.neu = false; offen.push(['z', f.nr, +f.sx.toFixed(1), +f.sy.toFixed(1)]); } if (offen.length) { api.sende({ t: 'fern', d: offen.splice(0) }); zuletzt = performance.now(); } };
  const bald = () => { uhr ||= setTimeout(raus, Math.max(0, 33 - (performance.now() - zuletzt))); };
  function runter(e) {
    if (e.target.closest('.padliste,.regler')) return; e.preventDefault();
    const q = box.getBoundingClientRect(), k = e.target.closest('button'), was = k && Object.keys(SPIELKNOEPFE).find(n => k.matches(SPIELKNOEPFE[n]));
    if (k?.matches('.rad')) return regler();
    const frei = e.clientX - q.left < q.width * 0.45 && stick && ![...finger.values()].some(f => f.was === 'lauf') && !box.classList.contains('drin'), art = was || (frei ? 'lauf' : 'blick');
    finger.set(e.pointerId, { nr: ++nr, was: art, x: e.clientX, y: e.clientY, sx: 0, sy: 0, neu: false, k }); offen.push(['r', nr, art]); k?.classList.add('drueckt'); if (was || spiel === 'flug' || spiel === 'huepf') navigator.vibrate?.(8);
    if (art === 'lauf') { stick.classList.add('an'); Object.assign(stick.style, { left: e.clientX - q.left - 62 + 'px', top: e.clientY - q.top - 62 + 'px', bottom: 'auto' }); }
    raus();
  }
  function zieht(e) {
    const f = finger.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y;
    if (f.was === 'lauf') { f.sx = dx; f.sy = dy; const m = Math.min(1, 54 / (Math.hypot(dx, dy) || 1)); griff.style.transform = `translate(${dx * m}px,${dy * m}px)`; }
    else { const k = schiesst ? mal(zielt ? E.ziel : E.blick) : 1; f.sx += dx * k; f.sy += dy * k; f.x = e.clientX; f.y = e.clientY; }
    f.neu = true; bald();
  }
  function hoch(e) {
    const f = finger.get(e.pointerId); if (!f) return; raus(); finger.delete(e.pointerId); f.k?.classList.remove('drueckt'); offen.push(['h', f.nr]); raus();
    if (f.was === 'lauf') { griff.style.transform = ''; stick.removeAttribute('style'); stick.classList.remove('an', 'rennt'); }
  }
  const los = () => { for (const id of [...finger.keys()]) hoch({ pointerId: id }); offen.push(['los', 0]); raus(); };
  function regler() {
    const r = $('.regler'); if (!r.hidden) { r.hidden = true; return; }
    r.innerHTML = `<strong>Steuerung</strong>${[['blick', 'Umschauen'], ['ziel', 'Beim Zielen']].map(([k, t]) => `<div><span>${t}</span><button data-r="${k}" data-d="-1" aria-label="${t}: langsamer">−</button><b>${E[k]}</b><button data-r="${k}" data-d="1" aria-label="${t}: schneller">+</button></div>`).join('')}<button data-r="zu" class="zeile gut">Fertig</button>`; r.hidden = false;
    r.onclick = e => { const b = e.target.closest('[data-r]'), k = b?.dataset.r; if (!b) return; if (k === 'zu') { r.hidden = true; return; } E[k] = Math.max(1, Math.min(10, E[k] + +b.dataset.d)); b.parentElement.querySelector('b').textContent = E[k]; try { localStorage[ORT] = JSON.stringify({ ...JSON.parse(localStorage[ORT] || '{}'), ...E }); } catch { /* privater Modus */ } };
  }
  const nein = e => e.preventDefault(), F = [[box, 'pointerdown', runter], [window, 'pointermove', zieht], [window, 'pointerup', hoch], [window, 'pointercancel', hoch], [box, 'contextmenu', nein]];
  F.forEach(([o, t, f]) => o.addEventListener(t, f)); const wache = fingerWache(() => [...finger.keys()], hoch, los);

  /* Zustand der Knöpfe vom Fernseher. Alles nur als Text, nie als HTML. */
  const setz = (e, an) => { for (const k of ZEIGT) if (k !== 'rennt') e.classList.toggle(k, an.includes(k)); if (e.dataset.w) e.setAttribute('aria-pressed', an.includes('gewaehlt')); };
  function pad(d) {
    if (!d || typeof d !== 'object') return; if (d.b) { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(d.b); } catch { /* egal */ } return; } da = true;
    const an = Array.isArray(d.k) ? d.k : []; box.classList.toggle('drin', an.includes('drin')); zielt = !!d.s?.zielen?.[0]?.includes?.('an');
    for (const [n, wahl] of Object.entries(SPIELKNOEPFE)) {
      const e = $(wahl), s = d.s?.[n]; if (!e) continue; const zeigt = Array.isArray(s); if (e.hidden === zeigt) e.hidden = !zeigt; if (!zeigt) continue;
      setz(e, Array.isArray(s[0]) ? s[0] : []); e.disabled = !!s[1]; if (s[2] !== undefined && e.textContent !== String(s[2])) e.textContent = String(s[2]);
    }
    const l = Array.isArray(d.l) ? d.l.slice(0, 24) : [], j = JSON.stringify(l), k = $('.padliste'); if (j === listeAlt) return; listeAlt = j; k.hidden = !l.length; if (l.length && finger.size) los();
    k.classList.toggle('zahlen', l.filter(q => q[2] === 1).length > 9);
    k.replaceChildren(...l.map(([t, aus, art], i) => { const b = document.createElement('button'); schreibe(b, String(t)); b.disabled = !!aus; b.className = art === 1 ? 'zahl' : art === 2 ? 'an' : ''; b.onclick = () => { navigator.vibrate?.(8); offen.push(['k', i, String(t)]); raus(); }; return b; }));
  }
  // Bis der Fernseher antwortet, immer wieder melden: Er lädt vielleicht noch
  const ruf = setInterval(() => { if (da) return clearInterval(ruf); offen.push(['da', 0]); raus(); }, 700);
  return { ohneLeiste: true, neu() {}, pad, weg() { clearInterval(ruf); clearTimeout(uhr); wache(); F.forEach(([o, t, f]) => o.removeEventListener(t, f)); } };
}
