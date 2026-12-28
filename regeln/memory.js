/* Memory mit 24 Karten */
import { nein, mischen, ganz } from './hilfe.js';
export default {
  id: 'memory', min: 2, max: 4,
  neu(n, rnd) {
    return { k: mischen([...Array(24)].map((_, i) => i >> 1), rnd), weg: Array(24).fill(null), auf: [], dran: Math.floor(rnd() * n), pkt: Array(n).fill(0), kennt: {}, zeig: false, aus: null };
  },
  dran: s => (s.aus || s.zeig ? [] : [s.dran]),
  pause: s => (s.auf.length ? 900 : 1100),
  auto: s => (s.zeig ? 1300 : 0),
  weiter(s) { s.auf = []; s.zeig = false; s.dran = (s.dran + 1) % s.pkt.length; },
  zug(s, i, z) {
    if (s.aus) nein('Das Spiel ist vorbei.');
    if (i !== s.dran || s.zeig) nein('Du bist noch nicht dran.');
    const x = ganz(z.x, 0, 23);
    if (s.weg[x] !== null || s.auf.includes(x)) nein('Diese Karte liegt schon offen.');
    s.auf.push(x); s.kennt[x] = s.k[x];
    if (s.auf.length < 2) return;
    const [a, b] = s.auf;
    if (s.k[a] !== s.k[b]) { s.zeig = true; return; }
    s.weg[a] = s.weg[b] = i; s.pkt[i]++; s.auf = [];
    if (!s.weg.includes(null)) { const m = Math.max(...s.pkt); s.aus = { sieger: s.pkt.flatMap((p, j) => (p === m ? [j] : [])) }; }
  },
  bot(s) {
    const zu = s.k.map((_, x) => x).filter(x => s.weg[x] === null && !s.auf.includes(x));
    const kennt = x => x in s.kennt && Math.random() < 0.7;
    const irgend = () => { const neu = zu.filter(x => !(x in s.kennt)), a = neu.length ? neu : zu; return a[Math.floor(Math.random() * a.length)]; };
    if (s.auf.length) return { x: zu.find(x => s.k[x] === s.k[s.auf[0]] && kennt(x)) ?? irgend() };
    const b = zu.filter(kennt);
    return { x: b.find(x => b.some(y => y !== x && s.k[x] === s.k[y])) ?? irgend() };
  },
  ende: s => s.aus,
  sicht: s => ({ karten: s.k.map((b, x) => (s.weg[x] !== null || s.auf.includes(x) ? b : null)), weg: s.weg, auf: s.auf, dran: s.dran, pkt: s.pkt, zeig: s.zeig })
};
