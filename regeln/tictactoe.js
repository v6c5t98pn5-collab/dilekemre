/* Tic-Tac-Toe: wer zuerst drei Runden gewinnt */
import { nein, ganz } from './hilfe.js';
const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const reihe = f => L.find(l => f[l[0]] !== null && l.every(x => f[x] === f[l[0]])) || null;
function wert(f, ich, am) {
  if (reihe(f)) return am === ich ? -1 : 1;
  if (!f.includes(null)) return 0;
  const w = f.map((v, x) => { if (v !== null) return null; f[x] = am; const r = wert(f, ich, 1 - am); f[x] = null; return r; }).filter(r => r !== null);
  return am === ich ? Math.max(...w) : Math.min(...w);
}
export default {
  id: 'tictactoe', min: 2, max: 2,
  neu(n, rnd) { const a = Math.floor(rnd() * 2); return { f: Array(9).fill(null), dran: a, anfang: a, linie: null, pkt: [0, 0], pause: false, aus: null }; },
  dran: s => (s.aus || s.pause ? [] : [s.dran]),
  pause: () => 800,
  auto: s => (s.pause && !s.aus ? 1800 : 0),
  weiter(s) { s.f = Array(9).fill(null); s.linie = null; s.pause = false; s.dran = s.anfang = 1 - s.anfang; },
  zug(s, i, z) {
    if (s.aus || s.pause) nein('Gleich geht es weiter.');
    if (i !== s.dran) nein('Du bist noch nicht dran.');
    const x = ganz(z.x, 0, 8);
    if (s.f[x] !== null) nein('Das Feld ist schon belegt.');
    s.f[x] = i; s.linie = reihe(s.f);
    if (s.linie) { s.pkt[i]++; s.pause = true; if (s.pkt[i] === 3) s.aus = { sieger: [i] }; }
    else if (!s.f.includes(null)) s.pause = true;
    else s.dran = 1 - i;
  },
  bot(s, i) {
    const frei = s.f.map((v, x) => (v === null ? x : -1)).filter(x => x >= 0);
    if (Math.random() < 0.3 || frei.length === 9) return { x: frei[Math.floor(Math.random() * frei.length)] };
    const w = frei.map(x => { s.f[x] = i; const r = wert(s.f, i, 1 - i); s.f[x] = null; return r; });
    return { x: frei[w.indexOf(Math.max(...w))] };
  },
  ende: s => s.aus,
  sicht: s => s
};
