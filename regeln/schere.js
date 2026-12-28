/* Schere-Stein-Papier: wer zuerst drei Runden gewinnt. 0 Schere, 1 Stein, 2 Papier */
import { nein, ganz } from './hilfe.js';
export default {
  id: 'schere', min: 2, max: 2,
  neu: () => ({ w: [null, null], pkt: [0, 0], runde: 1, zeig: false, gew: null, aus: null }),
  dran: s => (s.aus || s.zeig ? [] : [0, 1].filter(i => s.w[i] === null)),
  pause: () => 700 + Math.random() * 1200,
  auto: s => (s.zeig && !s.aus ? 2600 : 0),
  weiter(s) { s.w = [null, null]; s.zeig = false; s.gew = null; s.runde++; },
  zug(s, i, z) {
    if (s.aus || s.zeig) nein('Gleich geht es weiter.');
    if (s.w[i] !== null) nein('Du hast schon gewählt.');
    s.w[i] = ganz(z.w, 0, 2);
    if (s.w.includes(null)) return;
    s.zeig = true;
    const d = (s.w[0] - s.w[1] + 3) % 3;
    if (!d) return;
    s.gew = d === 1 ? 0 : 1; s.pkt[s.gew]++;
    if (s.pkt[s.gew] === 3) s.aus = { sieger: [s.gew] };
  },
  bot: () => ({ w: Math.floor(Math.random() * 3) }),
  ende: s => s.aus,
  sicht: (s, i) => ({ ...s, w: s.zeig ? s.w : s.w.map((x, j) => (j === i ? x : null)), fertig: s.w.map(x => x !== null) })
};
