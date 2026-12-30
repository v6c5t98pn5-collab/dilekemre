/* Okey-Tisch: Steine ziehen, auf dem Brett ordnen, ablegen */
import { arrange, arrangePairs, isWild, value, COLORS } from '../regeln/okey.js';
if (!document.getElementById('okeycss')) { const l = document.createElement('link'); l.id = 'okeycss'; l.rel = 'stylesheet'; l.href = 'spiele/okey.css'; document.head.append(l); await new Promise(r => { l.onload = l.onerror = r; }); }
const SHAPES = ['●', '◆', '■', '▲'], SLOTS = 32;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
function tileEl(t, okey) {
  if (!t) return el('div', 'empty');
  const e = el('div', 'tile ' + (t.fake ? 'fake' : 'c' + t.c));
  e.append(el('b', '', t.fake ? '✽' : t.n), el('i', '', t.fake ? 'Joker' : SHAPES[t.c]));
  if (okey && isWild(t, okey)) e.classList.add('okey');
  e.setAttribute('role', 'img'); e.setAttribute('aria-label', t.fake ? 'Falschjoker' : `${COLORS[t.c]} ${t.n}`);
  return e;
}
export default function (feld, api) {
  feld.innerHTML = `<div class="okeytisch"><div id="table" class="felt"><div id="p2"></div><div id="p3"></div><div id="p1"></div><div id="d2" class="spot"></div><div id="d1" class="spot"></div><button id="left" class="spot"></button><button id="drop" class="spot" aria-label="Ablegen"></button>
  <div id="mid"><div><button id="pile" class="spot" aria-label="Vom Stapel ziehen"></button><small>Stapel</small></div><div><div id="ind" class="spot"></div><small>Gösterge</small></div></div></div>
  <div id="line"><div id="me"></div><p id="msg" role="status"></p></div><div id="rack"></div>
  <div id="acts"><button id="sort">Ordnen</button><button id="pairs">Paare</button><button id="show" hidden>Gösterge zeigen</button><button id="done" class="go">Fertig!</button></div></div>`;
  const wurzel = feld.firstElementChild, $ = id => wurzel.querySelector('#' + id), tv = !!api.tv, ich = tv ? 0 : api.ich; // am Fernseher nur der Tisch, die Steine sind auf den Handys
  if (tv) wurzel.classList.add('schau');
  let v = null, slots = Array(SLOTS).fill(null), sel = null, fresh = null, dealt = 0, gewarnt = null, warDran = false, d = null;
  const tile = id => v.hand.find(t => t.id === id), mine = () => !tv && v.turn === ich;
  const cols = () => getComputedStyle($('rack')).gridTemplateColumns.split(' ').length;
  const bySuit = (a, b) => { const x = value(a, v.okey), y = value(b, v.okey); return x.c - y.c || x.n - y.n; };
  function place(groups, rest) {
    const w = cols(), out = Array(SLOTS).fill(null);
    let p = 0;
    for (const g of groups) {
      if (p % w + g.length > w) p += w - p % w;
      for (const t of g) out[p++] = t.id;
      if (p % w) p++;
    }
    if (p + rest.length > SLOTS) { const all = groups.flat().concat(rest); slots = Array.from({ length: SLOTS }, (_, i) => all[i]?.id ?? null); return; }
    const line = Math.ceil(p / w) * w;
    if (line + rest.length <= SLOTS) p = line;
    for (const t of rest) out[p++] = t.id;
    slots = out;
  }
  function order(paare) {
    if (paare) { const a = arrangePairs(v.hand, v.okey); place(a.pairs, a.rest.sort(bySuit)); }
    else { const a = arrange(v.hand, v.okey); place(a.melds, a.rest.sort(bySuit)); }
    rack();
  }
  function sync() {
    if (tv) return;
    const ids = new Set(v.hand.map(t => t.id));
    if (dealt !== v.round) { dealt = v.round; sel = fresh = null; place([], v.hand.slice().sort(bySuit)); return; }
    slots = slots.map(x => (ids.has(x) ? x : null));
    for (const t of v.hand) if (!slots.includes(t.id)) {
      const last = slots.reduce((m, x, k) => (x === null ? m : k), -1);
      slots[last + 1 < SLOTS ? last + 1 : slots.lastIndexOf(null)] = t.id; fresh = t.id;
    }
    if (v.phase !== 'discard' || !mine()) fresh = null;
    if (!ids.has(sel)) sel = null;
  }
  function rack() {
    if (tv) return;
    $('rack').replaceChildren(...slots.map((id, i) => {
      const s = el('div', 'slot'); s.dataset.i = i;
      if (id !== null) { s.append(tileEl(tile(id), v.okey)); s.classList.toggle('sel', id === sel); s.classList.toggle('new', id === fresh); }
      return s;
    }));
    buttons();
  }
  function discard(id) {
    if (!mine() || v.phase !== 'discard') return api.hinweis(mine() ? 'Zieh zuerst einen Stein.' : 'Du bist noch nicht dran.');
    if (id === null) return api.hinweis('Wähle zuerst einen Stein aus.');
    if (isWild(tile(id), v.okey) && gewarnt !== id) { gewarnt = id; return api.hinweis('Das ist der Okey, dein Joker. Leg ihn noch einmal ab, wenn du das wirklich willst.'); }
    api.zug({ do: 'discard', id });
  }
  const at = (x, y) => document.elementFromPoint(x, y);
  $('rack').addEventListener('pointerdown', e => { const s = e.target.closest('.slot'); if (s && !d) d = { i: +s.dataset.i, x: e.clientX, y: e.clientY, p: e.pointerId, ghost: null }; });
  const bewegt = e => {
    if (!d || e.pointerId !== d.p || slots[d.i] === null) return;
    if (!d.ghost) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return;
      const src = $('rack').children[d.i];
      d.ghost = tileEl(tile(slots[d.i]), v.okey); d.ghost.classList.add('ghost'); d.ghost.style.width = src.clientWidth + 'px'; src.classList.add('drag'); wurzel.append(d.ghost);
    }
    const r = wurzel.getBoundingClientRect();
    d.ghost.style.left = e.clientX - r.left + 'px'; d.ghost.style.top = e.clientY - r.top + 'px';
    wurzel.querySelectorAll('.over').forEach(x => x.classList.remove('over')); at(e.clientX, e.clientY)?.closest('.slot')?.classList.add('over');
  };
  const los = e => {
    if (!d || e.pointerId !== d.p) return;
    const { i, ghost } = d; d = null; ghost?.remove();
    if (!v?.hand) return;
    if (e.type === 'pointercancel') return rack();
    const tausch = (a, b) => { [slots[a], slots[b]] = [slots[b], slots[a]]; };
    if (ghost) {
      const hit = at(e.clientX, e.clientY), s = hit?.closest('.slot');
      if (s) tausch(i, +s.dataset.i); else if (hit?.closest('#drop')) { sel = slots[i]; discard(sel); }
    } else {
      const id = slots[i];
      if (sel === null) sel = id; else if (id === sel) sel = null; else { tausch(slots.indexOf(sel), i); sel = null; }
    }
    rack();
  };
  addEventListener('pointermove', bewegt); addEventListener('pointerup', los); addEventListener('pointercancel', los);
  function buttons() {
    const draw = mine() && v.phase === 'draw', put = mine() && v.phase === 'discard', l = v.seats[(ich + 3) % 4];
    $('left').disabled = !draw || !l.top; $('left').classList.toggle('can', draw && !!l.top);
    $('pile').disabled = !draw; $('pile').classList.toggle('can', draw);
    $('drop').disabled = !put; $('drop').classList.toggle('can', put && sel !== null);
    $('done').disabled = !put || sel === null; $('show').hidden = !v.canShow;
  }
  function plate(box, i) {
    const s = v.seats[i], p = api.raum().plaetze[i];
    box.className = 'pl ' + (i === v.turn ? 'on ' : '') + (p.da ? '' : 'away');
    box.innerHTML = `<span class="ava">${api.kopf(p.fig, p.aus)}</span><span><em>${api.esc(api.name(i))}</em><strong>${s.score}</strong></span>`;
  }
  function ergebnis() {
    const r = v.result, box = el('div', 'runde');
    const text = r.winner === null ? 'Der Stapel ist leer. Niemand verliert Punkte.' : `Fertig ${r.kind === 'pairs' ? 'mit sieben Paaren' : 'mit Reihen und Gruppen'}${r.withOkey ? ' und dem Okey als letztem Stein' : ''}. Alle anderen verlieren ${r.loss} Punkte.`;
    const m = el('div', 'melds');
    for (const g of r.melds) { const x = el('div', 'm'); for (const t of g) x.append(tileEl(t, v.okey)); m.append(x); }
    const b = el('button', 'knopf haupt', 'Nächste Runde'); b.onclick = () => api.zug({ do: 'next' });
    box.append(el('h2', '', r.winner === null ? 'Unentschieden' : r.winner === ich && !tv ? 'Du gewinnst die Runde!' : `${v.seats[r.winner].name} gewinnt die Runde`), el('p', '', text), m);
    if (v.phase === 'over' && !tv) box.append(b);
    return box;
  }
  $('left').onclick = () => { api.ton('zieh'); api.zug({ do: 'draw', from: 'left' }); };
  $('pile').onclick = () => { api.ton('zieh'); api.zug({ do: 'draw', from: 'pile' }); };
  $('drop').onclick = () => discard(sel); $('done').onclick = () => api.zug({ do: 'finish', id: sel }); $('show').onclick = () => api.zug({ do: 'show' });
  $('sort').onclick = () => order(false); $('pairs').onclick = () => order(true);
  return {
    ohneLeiste: true,
    neu(n) {
      v = n; sync();
      const seat = k => (ich + k) % 4;
      plate($('p1'), seat(1)); plate($('p2'), seat(2)); plate($('p3'), seat(3)); plate($('me'), ich);
      for (const [id, k] of [['d1', 1], ['d2', 2], ['left', 3], ['drop', 0]]) $(id).replaceChildren(tileEl(v.seats[seat(k)].top, v.okey));
      $('left').setAttribute('aria-label', `Stein von ${v.seats[seat(3)].name} nehmen`);
      const back = el('div', 'tile back'); back.append(el('b', '', v.pile)); $('pile').replaceChildren(back); $('ind').replaceChildren(tileEl(v.indicator));
      if (!d) rack(); else buttons();
      if (tv) $('drop').after($('me'));
      $('msg').textContent = mine() && v.phase === 'draw' ? 'Du bist dran: Zieh vom Stapel oder nimm den linken Stein.' : mine() && v.phase === 'discard' ? 'Wähle einen Stein und leg ihn ab.' : v.log;
      const jetzt = mine() && v.phase === 'draw'; if (jetzt && !warDran) { navigator.vibrate?.(60); api.ton('dran'); } warDran = jetzt;
      wurzel.querySelector('.runde')?.remove(); if (v.phase === 'over' || v.phase === 'end') wurzel.append(ergebnis());
    },
    weg() { removeEventListener('pointermove', bewegt); removeEventListener('pointerup', los); removeEventListener('pointercancel', los); }
  };
}
