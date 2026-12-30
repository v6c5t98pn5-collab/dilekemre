/* Wellensittich-Flug: alle fliegen gleichzeitig dieselbe Strecke */
import { nein, ganz } from './hilfe.js';
export default {
  id: 'flug', geteilt: true, min: 1, max: 4,
  neu: (n, rnd) => ({ seed: Math.floor(rnd() * 1e9), start: Date.now(), pkt: Array(n).fill(0), weg: Array(n).fill(false), ziel: Array.from({ length: n }, () => 3 + Math.floor(rnd() * rnd() * 30)) }),
  dran: s => s.weg.flatMap((w, i) => (w ? [] : [i])),
  pause: s => (s.pkt.some(p => p) ? 1500 : 5200),
  zug(s, i, z) {
    if (s.weg[i]) nein('Du bist schon gelandet.');
    // Mehr Tore, als die Zeit zulässt, zählen nicht.
    const p = ganz(z.p, s.pkt[i], 9999);
    if (p > (Date.now() - s.start) / 1000 + 3) nein('Das war zu schnell.');
    s.pkt[i] = p;
    if (z.aus) s.weg[i] = true;
  },
  bot: (s, i) => (s.pkt[i] >= s.ziel[i] ? { p: s.pkt[i], aus: true } : { p: s.pkt[i] + 1 }),
  ende(s) {
    if (s.weg.includes(false)) return null;
    const m = Math.max(...s.pkt);
    return { sieger: s.pkt.length > 1 ? s.pkt.flatMap((p, i) => (p === m ? [i] : [])) : [0] };
  },
  sicht: s => ({ seed: s.seed, pkt: s.pkt, weg: s.weg })
};
