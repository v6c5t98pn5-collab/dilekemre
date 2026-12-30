/* Geteiltes Bild am Fernseher: jeder Spieler bekommt einen eigenen Rahmen (tvbild.html), in dem das Spiel wie auf seinem Handy läuft.
   Die Finger kommen vom Handy (spiele/tvpad.js) und werden hier zu Berührungen im Rahmen. */
import { MUENZE } from './muenzen.js';
import { REGLER, SPIELKNOEPFE, liste, klassen } from './tvpad.js';
const css = document.getElementById('tvcss') || Object.assign(document.createElement('link'), { id: 'tvcss', rel: 'stylesheet', href: 'spiele/tv.css' });
if (!css.isConnected) { document.head.append(css); await new Promise(r => { css.onload = css.onerror = r; }); }

let klang = null;
const tonHolen = () => { try { klang ||= new AudioContext(); if (klang.state === 'suspended') klang.resume(); } catch { /* ohne Ton */ } return klang; };
for (const e of ['pointerdown', 'keydown', 'click']) addEventListener(e, tonHolen, { capture: true });
const zahl = (x, g = 4000) => (Number.isFinite(x) ? Math.max(-g, Math.min(g, x)) : 0);

export default function (feld, api) {
  const spiel = api.raum().spiel, bilder = new Map(); let mz = null, rf = 0, vor = 0, stand = null, zu = false;
  feld.innerHTML = '<div class="tvteile"></div>'; const teile = feld.firstElementChild;
  tonHolen();
  const zuletzt = new Map(), ton = (...a) => { const t = performance.now(), k = String(a[0]); if (t - (zuletzt.get(k) || -99) < 40) return; zuletzt.set(k, t); api.ton(...a); }; // gleicher Ton aus zwei Bildern nur einmal

  function neuesBild(i) {
    const p = api.raum().plaetze[i], el = api.el(`<section class="tvteil" style="--sf:var(--s${i})"><iframe src="tvbild.html" title="${api.esc(p.name)}" tabindex="-1" allow="autoplay"></iframe><b class="tvname">${api.kopf(p.fig, p.aus)}${api.esc(p.name)}</b><div class="tvweg" hidden>Handy getrennt …</div></section>`);
    const f = el.querySelector('iframe'), b = { i, el, f, a: null, finger: new Map(), pad: '', seit: 0, wartet: null };
    f.dataset.nr = bilder.size + 1; f.klang = klang; f.brumm = m => api.sende({ t: 'pad', i, d: { b: m } });
    f.onload = async () => {
      f.onload = null; const w = f.contentWindow;
      try {
        const a = await w.starte(spiel, { ...api, ich: i, tv: false, controller: false, ton, zug: z => { if (!zu) api.sende({ t: 'zug', i, z }); }, name: j => (j === i ? 'Du' : api.raum().plaetze[j].name) });
        if (zu || !bilder.has(i)) return a.weg?.();
        b.a = a; if (mz) a.muenz?.({ ...mz, e: [] }); if (stand) zeig(b, stand);
      } catch (e) { console.error(e); api.hinweis('Das Spiel konnte nicht geladen werden. Lade die Seite neu.'); }
    };
    return b;
  }
  /* Wie viele Bilder, wie groß: einer bekommt alles, zwei nebeneinander, drei und vier im Viereck */
  function ordne() {
    if (zu) return;
    const pl = api.raum().plaetze;
    pl.forEach((p, i) => { if (!p.bot && !bilder.has(i)) { const b = neuesBild(i); bilder.set(i, b); teile.append(b.el); } });
    for (const [i, b] of bilder) {
      if (pl[i] && !pl[i].bot) { const weg = !pl[i].da; b.el.querySelector('.tvweg').hidden = !weg; if (weg) lasse(b); continue; }
      if (bilder.size > 1) { bilder.delete(i); b.a?.weg?.(); b.el.remove(); }
    }
    const n = bilder.size; teile.className = `tvteile n${n}`; const r = teile.getBoundingClientRect(); if (!r.width) return;
    for (const b of bilder.values()) {
      const q = b.el.getBoundingClientRect(), k = q.width >= q.height ? q.height / (n > 1 ? 410 : 480) : q.width / 440;
      Object.assign(b.f.style, { width: q.width / k + 'px', height: q.height / k + 'px', transform: `scale(${k})` }); b.f.dataset.schaerfe = Math.max(0.75, k * (devicePixelRatio || 1) * (n > 2 ? 0.8 : 1)).toFixed(2);
    }
  }
  const beob = new ResizeObserver(ordne); beob.observe(teile);
  /* mehrere Bilder teilen sich die Meldung: jedes bekommt seine eigene Kopie */
  const zeig = (b, m) => { const v = m.vs ? m.vs[b.i] : m.v; if (v) b.a.neu(bilder.size > 1 ? JSON.parse(JSON.stringify(v)) : v); };

  // ---- Finger vom Handy ----
  const box = b => b.f.contentDocument?.querySelector('.arena,.flug');
  function schick(b, art, id, ziel, x, y) {
    const w = b.f.contentWindow; if (!ziel) return;
    ziel.dispatchEvent(new w.PointerEvent(art, { bubbles: true, cancelable: true, pointerId: 100 + id, pointerType: 'touch', isPrimary: false, clientX: x, clientY: y, button: art === 'pointermove' ? -1 : 0, buttons: art === 'pointerup' ? 0 : 1 }));
  }
  function runter(b, id, was) {
    const w = b.f.contentWindow, o = box(b); if (!o) return; if (b.finger.has(id)) hoch(b, id);
    let ziel = o, x = w.innerWidth * (was === 'lauf' ? 0.18 : 0.7), y = w.innerHeight * 0.62;
    if (REGLER.includes(was) && was !== 'lauf' && was !== 'blick') { ziel = o.querySelector(SPIELKNOEPFE[was]); if (!ziel || ziel.hidden || ziel.disabled) return; }
    b.finger.set(id, { ziel, x, y, dx: 0, dy: 0, zx: 0, zy: 0, folgt: was !== 'lauf' }); schick(b, 'pointerdown', id, ziel, x, y);
  }
  const bewege = (b, id, f) => schick(b, 'pointermove', id, f.ziel.isConnected ? f.ziel : box(b), f.x + f.dx, f.y + f.dy);
  function hoch(b, id) {
    const f = b.finger.get(id); if (!f) return;
    if (f.dx !== f.zx || f.dy !== f.zy) { f.dx = f.zx; f.dy = f.zy; bewege(b, id, f); }
    const z = f.ziel.isConnected ? f.ziel : box(b); schick(b, 'pointerup', id, z, f.x + f.dx, f.y + f.dy); if (f.ziel.tagName === 'BUTTON' && f.ziel.isConnected) f.ziel.click(); b.finger.delete(id);
  }
  const lasse = b => { if (b.a) for (const id of [...b.finger.keys()]) hoch(b, id); };
  function fern(m) {
    const b = bilder.get(m.i); if (!b?.a) return;
    for (const e of m.d.slice(0, 40)) {
      if (!Array.isArray(e)) continue; const id = Math.abs(zahl(e[1], 1e6)) | 0;
      if (e[0] === 'r' && b.finger.size < 6 && REGLER.includes(e[2])) runter(b, id, e[2]);
      else if (e[0] === 'z') { const f = b.finger.get(id); if (f) { f.zx = zahl(e[2]); f.zy = zahl(e[3]); } }
      else if (e[0] === 'h') hoch(b, id);
      else if (e[0] === 'k') { const l = liste(spiel, box(b))[id]; if (l && l.t === e[2] && !l.aus) l.el.click(); }
      else if (e[0] === 'los') lasse(b);
      else if (e[0] === 'da') b.pad = ''; // Handy ist neu dabei: Knöpfe noch einmal schicken
    }
  }
  /* Handys melden etwa 30-mal in der Sekunde; dazwischen wird weich weitergedreht */
  function bild(t) {
    rf = requestAnimationFrame(bild); const dt = Math.min(0.05, (t - vor) / 1000 || 0), k = 1 - Math.exp(-dt * 34); vor = t;
    for (const b of bilder.values()) {
      if (!b.a) continue;
      for (const [id, f] of b.finger) { let x = f.zx - f.dx, y = f.zy - f.dy; if (!x && !y) continue; if (f.folgt && Math.abs(x) + Math.abs(y) > 0.4) { x *= k; y *= k; } f.dx += x; f.dy += y; if (Math.abs(f.zx - f.dx) + Math.abs(f.zy - f.dy) < 0.05) { f.dx = f.zx; f.dy = f.zy; } bewege(b, id, f); }
      if (t - b.seit < 110) continue; b.seit = t;
      const o = box(b); if (!o) continue;
      const d = { k: klassen(o), s: {}, l: liste(spiel, o).map(q => [q.t, q.aus ? 1 : 0, q.art]) };
      for (const [n, wahl] of Object.entries(SPIELKNOEPFE)) { const e = o.querySelector(wahl); if (e) d.s[n] = e.hidden ? 0 : [klassen(e), e.disabled ? 1 : 0, ...(/^(nimm|kauf|weiter|w4)$/.test(n) ? [(n === 'w4' ? e.getAttribute('aria-label') || '' : e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60)] : [])]; }
      const j = JSON.stringify(d); if (j !== b.pad) { b.pad = j; api.sende({ t: 'pad', i: b.i, d }); }
    }
  }
  ordne(); rf = requestAnimationFrame(bild);
  return {
    ohneLeiste: true, fern,
    muenz(m) { mz = m; for (const b of bilder.values()) { b.a?.muenz?.(m); let q = b.el.querySelector('.tvmz'); if (!q) { q = api.el(`<span class="tvmz">${MUENZE}<i></i></span>`); b.el.querySelector('.tvname').append(q); } q.lastChild.textContent = m.mu[b.i] || 0; } },
    raumNeu: ordne, bildVon: i => [...bilder.values()].find(b => b.a)?.a.bildVon?.(i),
    neu(v, m) { stand = m; for (const b of bilder.values()) if (b.a) zeig(b, m); },
    weg() { zu = true; cancelAnimationFrame(rf); beob.disconnect(); for (const b of bilder.values()) { try { b.a?.weg?.(); } catch (e) { console.error(e); } b.el.remove(); } bilder.clear(); }
  };
}
