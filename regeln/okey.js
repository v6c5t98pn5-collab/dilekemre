/* Okey: Regeln und Computergegner */
import { Regel } from './hilfe.js';

const COLORS = ['rot', 'schwarz', 'blau', 'gelb'];
const START_SCORE = 20;
const next = s => (s + 1) % 4;
const prev = s => (s + 3) % 4;

function makeTiles() {
  const t = [];
  for (let k = 0; k < 2; k++)
    for (let c = 0; c < 4; c++)
      for (let n = 1; n <= 13; n++) t.push({ id: t.length, c, n });
  t.push({ id: 104, fake: true }, { id: 105, fake: true });
  return t;
}
function shuffle(a, rnd) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Der Okey ist ein Joker; der Falschjoker zählt als der Stein, den der Okey ersetzt.
const isWild = (t, okey) => !t.fake && t.c === okey.c && t.n === okey.n;
const value = (t, okey) => (t.fake ? okey : t);

/* Beste Aufteilung einer Hand in Reihen und Gruppen.
   Liefert { count, melds: [[Stein, ...]], rest: [Stein, ...] } */
function arrange(tiles, okey) {
  const wilds = tiles.filter(t => isWild(t, okey));
  const byKey = Array.from({ length: 52 }, () => []);
  for (const t of tiles) {
    if (isWild(t, okey)) continue;
    const v = value(t, okey);
    byKey[v.c * 13 + v.n - 1].push(t);
  }
  const cnt = byKey.map(a => a.length);
  const memo = new Map();
  const SUBSETS = [[0, 1], [0, 2], [1, 2], [0, 1, 2]];

  function search(from, w) {
    let i = from;
    while (i < 52 && !cnt[i]) i++;
    if (i === 52) return { m: 0 };
    const key = i + ':' + w + ':' + cnt.slice(i).join('');
    const hit = memo.get(key);
    if (hit) return hit;
    const c = Math.floor(i / 13), n = (i % 13) + 1;

    cnt[i]--;
    let best = search(i, w);            // Stein bleibt übrig
    const attempt = keys => {           // keys: Positionen der Kombination ohne i
      let need = 0;
      const used = [], shape = [];
      for (const k of keys) {
        if (k === i && !shape.includes(i)) { shape.push(i); continue; }
        if (cnt[k] > 0) { cnt[k]--; used.push(k); shape.push(k); }
        else { need++; shape.push(-1); }
      }
      if (need <= w) {
        const r = search(i, w - need);
        if (r.m + keys.length > best.m) best = { m: r.m + keys.length, shape, rest: r };
      }
      for (const k of used) cnt[k]++;
    };
    for (let len = 3; len <= 5; len++)
      for (let s = 1; s + len - 1 <= 14; s++) {
        const keys = [];
        for (let p = s; p < s + len; p++) keys.push(c * 13 + ((p - 1) % 13)); // 14 = die 1 nach der 13
        if (keys.includes(i)) attempt(keys);
      }
    const others = [0, 1, 2, 3].filter(x => x !== c);
    for (const sub of SUBSETS) attempt([i, ...sub.map(x => others[x] * 13 + n - 1)]);
    cnt[i]++;
    memo.set(key, best);
    return best;
  }

  const pool = byKey.map(a => a.slice()), wp = wilds.slice(), melds = [];
  const top = search(0, wilds.length);
  for (let r = top; r; r = r.rest)
    if (r.shape) melds.push(r.shape.map(k => (k < 0 ? wp.pop() : pool[k].pop())));
  return { count: top.m, melds, rest: pool.flat().concat(wp) };
}

/* Paare: Liefert { pairs, rest } – Okeys ergänzen einzelne Steine. */
function arrangePairs(tiles, okey) {
  const wilds = tiles.filter(t => isWild(t, okey)), groups = {}, pairs = [], singles = [];
  for (const t of tiles) {
    if (isWild(t, okey)) continue;
    const v = value(t, okey);
    (groups[v.c * 13 + v.n] ||= []).push(t);
  }
  for (const k in groups) {
    const g = groups[k];
    while (g.length > 1) pairs.push([g.pop(), g.pop()]);
    if (g.length) singles.push(g[0]);
  }
  while (wilds.length && singles.length) pairs.push([singles.shift(), wilds.pop()]);
  if (wilds.length === 2) pairs.push(wilds.splice(0));
  return { pairs, rest: singles.concat(wilds) };
}

/* Sind diese 14 Steine eine fertige Hand? */
function winning(tiles, okey) {
  if (tiles.length !== 14) return null;
  const a = arrange(tiles, okey);
  if (a.count === 14) return { kind: 'melds', melds: a.melds };
  const p = arrangePairs(tiles, okey);
  if (p.pairs.length === 7) return { kind: 'pairs', melds: p.pairs };
  return null;
}

function botDiscard(hand, okey) {
  let best = null;
  for (const t of hand) {
    const rest = hand.filter(x => x !== t);
    const win = winning(rest, okey);
    const wild = isWild(t, okey);
    if (win) {
      const s = 1000 + (wild ? 1 : 0);
      if (!best || s > best.s) best = { id: t.id, finish: true, s };
      continue;
    }
    if (wild) continue;
    const v = value(t, okey);
    let link = 0;
    for (const x of rest) {
      if (isWild(x, okey)) continue;
      const y = value(x, okey);
      if (y.n === v.n && y.c !== v.c) link += 2;
      if (y.c === v.c) {
        const d = Math.abs(y.n - v.n);
        if (d === 1) link += 2; else if (d === 2) link += 1;
      }
    }
    const s = arrange(rest, okey).count * 10 - link;
    if (!best || s > best.s) best = { id: t.id, finish: false, s };
  }
  return best;
}

function botDraw(hand, left, okey) {
  if (!left) return 'pile';
  if (isWild(left, okey)) return 'left';
  const now = arrange(hand, okey).count;
  const withLeft = hand.concat(left);
  return arrange(withLeft, okey).count > now ? 'left' : 'pile';
}

const deny = msg => { throw new Regel(msg); };

class Game {
  constructor(rnd = Math.random) {
    this.rnd = rnd;
    this.phase = 'lobby'; // lobby | draw | discard | over | end
    this.seats = [];
    this.round = 0;
    this.dealer = Math.floor(rnd() * 4);
    this.log = '';
  }
  start(names) {
    this.seats = names.map(name => ({ name, score: START_SCORE, hand: [], discards: [], moves: 0 }));
    this.round = 0;
    this.deal();
  }
  deal() {
    this.round++;
    this.dealer = next(this.dealer);
    const tiles = shuffle(makeTiles(), this.rnd);
    this.indicator = tiles.splice(tiles.findIndex(t => !t.fake), 1)[0];
    this.okey = { c: this.indicator.c, n: (this.indicator.n % 13) + 1 };
    const first = next(this.dealer);
    this.seats.forEach((s, i) => {
      s.hand = tiles.splice(0, i === first ? 15 : 14);
      s.discards = [];
      s.moves = 0;
      s.drew = false;
    });
    this.pile = tiles;
    this.turn = first;
    this.phase = 'discard';
    this.result = null;
    this.shown = false;
    this.log = `Runde ${this.round}: ${this.seats[first].name} beginnt.`;
  }
  left(seat) { const d = this.seats[prev(seat)].discards; return d[d.length - 1] || null; }
  need(seat, phase) {
    if (this.phase !== 'draw' && this.phase !== 'discard') deny('Gerade läuft keine Runde.');
    if (this.turn !== seat) deny('Du bist noch nicht dran.');
    if (this.phase !== phase) deny(phase === 'draw' ? 'Du hast schon gezogen. Leg jetzt einen Stein ab.' : 'Zieh zuerst einen Stein.');
  }
  draw(seat, from) {
    this.need(seat, 'draw');
    const s = this.seats[seat];
    if (from === 'left') {
      if (!this.left(seat)) deny('Dort liegt kein Stein.');
      s.hand.push(this.seats[prev(seat)].discards.pop());
      this.log = `${s.name} nimmt den Stein von ${this.seats[prev(seat)].name}.`;
    } else {
      s.hand.push(this.pile.pop());
      this.log = `${s.name} zieht vom Stapel.`;
    }
    s.drew = true;
    this.phase = 'discard';
  }
  take(seat, id) {
    const h = this.seats[seat].hand, i = h.findIndex(t => t.id === id);
    if (i < 0) deny('Diesen Stein hast du nicht.');
    return i;
  }
  discard(seat, id) {
    this.need(seat, 'discard');
    const s = this.seats[seat];
    s.discards.push(s.hand.splice(this.take(seat, id), 1)[0]);
    s.moves++;
    this.log = `${s.name} legt ab.`;
    if (!this.pile.length) return this.close({ winner: null, kind: 'empty', loss: 0, melds: [] });
    this.turn = next(seat);
    this.phase = 'draw';
  }
  finish(seat, id) {
    this.need(seat, 'discard');
    const s = this.seats[seat], i = this.take(seat, id), last = s.hand[i];
    const win = winning(s.hand.filter(t => t.id !== id), this.okey);
    if (!win) deny('Noch nicht fertig: Es sind noch Steine ohne Reihe, Gruppe oder Paar übrig.');
    s.hand.splice(i, 1);
    const withOkey = isWild(last, this.okey);
    const loss = 2 * (win.kind === 'pairs' ? 2 : 1) * (withOkey ? 2 : 1);
    this.seats.forEach((x, k) => { if (k !== seat) x.score -= loss; });
    this.close({ winner: seat, kind: win.kind, withOkey, loss, melds: win.melds });
  }
  canShow(seat) {
    return !this.shown && (this.phase === 'draw' || this.phase === 'discard') && this.seats[seat].moves === 0 && !this.seats[seat].drew &&
      this.seats[seat].hand.some(t => !t.fake && t.c === this.indicator.c && t.n === this.indicator.n);
  }
  show(seat) {
    if (!this.canShow(seat)) deny('Die Gösterge kannst du nur vor deinem ersten Zug zeigen.');
    this.shown = true;
    this.seats.forEach((x, k) => { if (k !== seat) x.score -= 1; });
    this.log = `${this.seats[seat].name} zeigt die Gösterge. Alle anderen verlieren 1 Punkt.`;
  }
  close(result) {
    this.result = result;
    const w = result.winner;
    this.log = w === null ? 'Der Stapel ist leer. Niemand gewinnt die Runde.' : `${this.seats[w].name} gewinnt die Runde!`;
    this.phase = this.seats.some(s => s.score <= 0) ? 'end' : 'over';
    if (this.phase === 'end') {
      const top = Math.max(...this.seats.map(s => s.score));
      this.champions = this.seats.map((s, i) => i).filter(i => this.seats[i].score === top);
    }
  }
}

export { arrange, arrangePairs, winning, isWild, value, COLORS };

export default {
  id: 'okey', min: 4, max: 4,
  neu(n, rnd, namen) { const g = new Game(rnd); g.start(namen); return g; },
  dran: g => (g.phase === 'draw' || g.phase === 'discard' ? [g.turn] : []),
  pause: () => 1100,
  auto: g => (g.phase === 'over' ? 25000 : 0),
  weiter(g) { g.deal(); },
  zug(g, i, m) {
    if (m.do === 'draw') g.draw(i, m.from === 'left' ? 'left' : 'pile');
    else if (m.do === 'discard') g.discard(i, m.id);
    else if (m.do === 'finish') g.finish(i, m.id);
    else if (m.do === 'show') g.show(i);
    else if (m.do === 'next') { if (g.phase === 'over') g.deal(); }
    else deny('Das geht nicht.');
  },
  bot(g, i) {
    const h = g.seats[i].hand;
    if (g.canShow(i)) return { do: 'show' };
    if (g.phase === 'draw') return { do: 'draw', from: g.pile.length ? botDraw(h, g.left(i), g.okey) : 'left' };
    const b = botDiscard(h, g.okey);
    return { do: b.finish ? 'finish' : 'discard', id: b.id };
  },
  ende: g => (g.phase === 'end' ? { sieger: g.champions } : null),
  sicht(g, i) {
    return {
      phase: g.phase, log: g.log, round: g.round, turn: g.turn, indicator: g.indicator, okey: g.okey,
      pile: g.pile.length, result: g.result, champions: g.phase === 'end' ? g.champions : null,
      seats: g.seats.map(s => ({ name: s.name, score: s.score, top: s.discards.at(-1) || null })),
      hand: g.seats[i]?.hand, canShow: i >= 0 && g.canShow(i)
    };
  }
};
