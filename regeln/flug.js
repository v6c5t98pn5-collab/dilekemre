/* Wellensittich-Flug: alle fliegen gleichzeitig dieselbe Strecke */
import { nein, ganz } from './hilfe.js';
const wurf = (seed, k) => { let t = Math.imul((seed ^ (k * 0x9e3779b1)) >>> 0 | 1, 0x6d2b79f5); t ^= t >>> 15; t = Math.imul(t, 0x2545f491); return ((t ^ (t >>> 13)) >>> 0) / 4294967296; };
/* Münze in der Lücke k: Höhe neben der Mitte in Bildpunkten, oder null. In zwei von drei Lücken liegt eine. */
export const muenzeBei = (seed, k) => (k % 3 === seed % 3 ? null : Math.round((wurf(seed, k) - 0.5) * 92));
const muenzenBis = (seed, p) => { let n = 0; for (let k = 0; k <= p; k++) if (muenzeBei(seed, k) !== null) n++; return n; }; // so viele kann man bis Tor p höchstens haben
export default {
  id: 'flug', geteilt: true, min: 1, max: 4,
  neu: (n, rnd) => ({ seed: Math.floor(rnd() * 1e9), start: Date.now(), pkt: Array(n).fill(0), mu: Array(n).fill(0), weg: Array(n).fill(false), ziel: Array.from({ length: n }, () => 3 + Math.floor(rnd() * rnd() * 30)) }),
  dran: s => s.weg.flatMap((w, i) => (w ? [] : [i])),
  pause: s => (s.pkt.some(p => p) ? 1500 : 5200),
  zug(s, i, z) {
    if (s.weg[i]) nein('Du bist schon gelandet.');
    // Mehr Tore, als die Zeit zulässt, zählen nicht.
    const p = ganz(z.p, s.pkt[i], 9999);
    if (p > (Date.now() - s.start) / 1000 + 3) nein('Das war zu schnell.');
    s.pkt[i] = p; if (Number.isInteger(z.m)) s.mu[i] = Math.max(s.mu[i], Math.min(z.m, muenzenBis(s.seed, p)));
    if (z.aus) s.weg[i] = true;
  },
  bot: (s, i) => (s.pkt[i] >= s.ziel[i] ? { p: s.pkt[i], aus: true } : { p: s.pkt[i] + 1 }),
  ende(s) {
    if (s.weg.includes(false)) return null;
    const m = Math.max(...s.pkt);
    return { sieger: s.pkt.length > 1 ? s.pkt.flatMap((p, i) => (p === m ? [i] : [])) : [0] };
  },
  sicht: s => ({ seed: s.seed, pkt: s.pkt, mu: s.mu, weg: s.weg })
};
