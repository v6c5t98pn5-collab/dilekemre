/* 4 gewinnt: 7 Spalten, 6 Reihen; Feld = Reihe * 7 + Spalte, Reihe 0 ist unten */
import { nein, ganz } from './hilfe.js';
const LINIEN = [];
for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
  const l = [0, 1, 2, 3].map(k => [r + dr * k, c + dc * k]);
  if (l.every(([a, b]) => a < 6 && b >= 0 && b < 7)) LINIEN.push(l.map(([a, b]) => a * 7 + b));
}
const frei = (f, c) => { for (let r = 0; r < 6; r++) if (f[r * 7 + c] === null) return r * 7 + c; return -1; };
const reihe = f => LINIEN.find(l => f[l[0]] !== null && l.every(x => f[x] === f[l[0]])) || null;
const FOLGE = [3, 2, 4, 1, 5, 0, 6];
function punkte(f, ich) {
  let p = 0;
  for (const l of LINIEN) {
    let a = 0, b = 0;
    for (const x of l) if (f[x] === ich) a++; else if (f[x] !== null) b++;
    if (a && b) continue;
    p += [0, 1, 6, 30, 0][a] - [0, 1, 6, 34, 0][b];
  }
  return p;
}
function suche(f, ich, am, tiefe, a, b) {
  if (reihe(f)) return am === ich ? -10000 - tiefe : 10000 + tiefe;
  if (!tiefe) return punkte(f, ich);
  let best = am === ich ? -Infinity : Infinity, geht = false;
  for (const c of FOLGE) {
    const x = frei(f, c);
    if (x < 0) continue;
    geht = true;
    f[x] = am;
    const w = suche(f, ich, 1 - am, tiefe - 1, a, b);
    f[x] = null;
    if (am === ich) { best = Math.max(best, w); a = Math.max(a, w); } else { best = Math.min(best, w); b = Math.min(b, w); }
    if (a >= b) break;
  }
  return geht ? best : 0;
}
export default {
  id: 'viergewinnt', min: 2, max: 2,
  neu: (n, rnd) => ({ f: Array(42).fill(null), dran: Math.floor(rnd() * 2), letzt: null, linie: null, aus: null }),
  dran: s => (s.aus ? [] : [s.dran]),
  pause: () => 900,
  zug(s, i, z) {
    if (s.aus) nein('Das Spiel ist vorbei.');
    if (i !== s.dran) nein('Du bist noch nicht dran.');
    const x = frei(s.f, ganz(z.c, 0, 6));
    if (x < 0) nein('Diese Spalte ist voll.');
    s.f[x] = i; s.letzt = x; s.linie = reihe(s.f);
    if (s.linie) s.aus = { sieger: [i] };
    else if (!s.f.includes(null)) s.aus = { sieger: [] };
    else s.dran = 1 - i;
  },
  bot(s, i) {
    let best = -Infinity, c0 = 3;
    for (const c of FOLGE) {
      const x = frei(s.f, c);
      if (x < 0) continue;
      s.f[x] = i;
      const w = suche(s.f, i, 1 - i, 4, -Infinity, Infinity) + Math.random() * 6;
      s.f[x] = null;
      if (w > best) { best = w; c0 = c; }
    }
    return { c: c0 };
  },
  ende: s => s.aus,
  sicht: s => s
};
