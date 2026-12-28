/* Schiffe versenken, 9 × 9. Schiff: { x, y, l, q } – q = quer */
import { nein, ganz } from './hilfe.js';
export const N = 9, FLOTTE = [5, 4, 3, 3, 2];
export const felder = s => Array.from({ length: s.l }, (_, k) => (s.y + (s.q ? 0 : k)) * N + s.x + (s.q ? k : 0));
export function gueltig(flotte) {
  const belegt = new Set();
  for (const s of flotte) {
    if (s.x < 0 || s.y < 0 || s.x + (s.q ? s.l : 1) > N || s.y + (s.q ? 1 : s.l) > N) return false;
    for (const f of felder(s)) if (belegt.has(f)) return false;
    for (const f of felder(s)) belegt.add(f);
  }
  return true;
}
export function zufall(rnd = Math.random) {
  const fl = [];
  while (fl.length < FLOTTE.length) {
    const s = { x: Math.floor(rnd() * N), y: Math.floor(rnd() * N), l: FLOTTE[fl.length], q: rnd() < 0.5 };
    if (gueltig([...fl, s])) fl.push(s);
  }
  return fl;
}
const versenkt = (s, i) => (s.fl[i] || []).filter(x => felder(x).every(f => s.schuss[i][f]));
export default {
  id: 'schiffe', min: 2, max: 2,
  // schuss[i] = Schüsse auf das Meer von i: 0 nichts, 1 Wasser, 2 Treffer
  neu: (n, rnd) => ({ fl: [null, null], schuss: [Array(N * N).fill(0), Array(N * N).fill(0)], dran: Math.floor(rnd() * 2), letzt: null, aus: null }),
  dran: s => (s.aus ? [] : s.fl.includes(null) ? [0, 1].filter(i => !s.fl[i]) : [s.dran]),
  pause: () => 1100,
  zug(s, i, z) {
    if (s.aus) nein('Das Spiel ist vorbei.');
    if (z.fl) {
      if (s.fl[i]) nein('Deine Schiffe stehen schon.');
      if (!Array.isArray(z.fl) || z.fl.length !== 5) nein('Es fehlen Schiffe.');
      const fl = z.fl.map((a, k) => ({ x: ganz(a?.x, 0, N - 1), y: ganz(a?.y, 0, N - 1), l: FLOTTE[k], q: !!a.q }));
      if (!gueltig(fl)) nein('Die Schiffe überschneiden sich.');
      s.fl[i] = fl;
      return;
    }
    if (s.fl.includes(null)) nein('Es sind noch nicht alle bereit.');
    if (i !== s.dran) nein('Du bist noch nicht dran.');
    const x = ganz(z.x, 0, N * N - 1), g = 1 - i;
    if (s.schuss[g][x]) nein('Dort hast du schon hingeschossen.');
    const t = s.fl[g].some(b => felder(b).includes(x));
    s.schuss[g][x] = t ? 2 : 1; s.letzt = { i, x, t };
    if (versenkt(s, g).length === 5) s.aus = { sieger: [i] };
    else if (!t) s.dran = g;
  },
  bot(s, i) {
    if (!s.fl[i]) return { fl: zufall() };
    const m = s.schuss[1 - i], weg = new Set(versenkt(s, 1 - i).flatMap(felder));
    const offen = m.flatMap((v, x) => (v === 2 && !weg.has(x) ? [x] : []));
    const nb = x => [[1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([a, b]) => { const c = (x % N) + a, r = Math.floor(x / N) + b; return c >= 0 && c < N && r >= 0 && r < N ? [r * N + c] : []; });
    let ziel = [];
    for (const a of offen) for (const b of offen) { // Linie weiterführen
      const d = b - a;
      if ((d === 1 && nb(a).includes(b)) || d === N) for (const x of [a - d, b + d]) if (m[x] === 0 && (nb(a).includes(x) || nb(b).includes(x))) ziel.push(x);
    }
    if (!ziel.length) ziel = offen.flatMap(nb).filter(x => m[x] === 0);
    if (!ziel.length) ziel = m.flatMap((v, x) => (v === 0 && (x % N + Math.floor(x / N)) % 2 === 0 ? [x] : []));
    if (!ziel.length) ziel = m.flatMap((v, x) => (v === 0 ? [x] : []));
    return { x: ziel[Math.floor(Math.random() * ziel.length)] };
  },
  ende: s => s.aus,
  sicht: (s, i) => ({
    bereit: s.fl.map(f => !!f), dran: s.dran, letzt: s.letzt, schuss: s.schuss, ich: s.fl[i] || null,
    versenkt: [versenkt(s, 0), versenkt(s, 1)], rest: s.aus ? s.fl : null
  })
};
