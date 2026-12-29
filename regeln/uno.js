/* Uno. Karte: { id, f: 0–3 oder 4 (Farbwahl), w: '0'–'9' | 'aus' | 'dreh' | '+2' | 'wahl' | '+4' } */
import { nein, mischen, ganz } from './hilfe.js';

function karten() {
  const k = [];
  for (let f = 0; f < 4; f++) {
    k.push({ f, w: '0' });
    for (const w of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'aus', 'dreh', '+2']) k.push({ f, w }, { f, w });
  }
  for (let i = 0; i < 4; i++) k.push({ f: 4, w: 'wahl' }, { f: 4, w: '+4' });
  return k.map((x, id) => ({ id, ...x }));
}
/* s.plus: offene Summe aus + Karten. Wer dran ist, kontert oder nimmt alle Karten.
   Auf +2 passt jede +2 oder +4, auf +4 nur +4. Fehlt der Wert (alter Zustand), ist nichts offen. */
export const passt = (k, s) => (s.plus ? k.w === '+4' || (k.w === '+2' && s.oben.w === '+2') : k.f === 4 || k.f === s.farbe || k.w === s.oben.w);
const nach = (s, i, n = 1) => (((i + s.richtung * n) % s.hand.length) + s.hand.length) % s.hand.length;

function ziehen(s, i, n) {
  for (; n > 0; n--) {
    if (!s.stapel.length) { s.stapel = mischen(s.ablage.splice(0), s.rnd); }
    if (!s.stapel.length) return;
    s.hand[i].push(s.stapel.pop());
  }
}

export default {
  id: 'uno', min: 2, max: 4,
  neu(n, rnd) {
    const s = { rnd, stapel: mischen(karten(), rnd), ablage: [], hand: Array.from({ length: n }, () => []), richtung: 1, dran: Math.floor(rnd() * n), gezogen: null, plus: 0, log: null, sieger: null };
    s.hand.forEach((_, i) => ziehen(s, i, 7));
    s.oben = s.stapel.splice(s.stapel.findLastIndex(k => /^\d$/.test(k.w)), 1)[0];
    s.farbe = s.oben.f;
    return s;
  },
  dran: s => (s.sieger === null ? [s.dran] : []),
  pause: s => (s.plus ? 1900 : 1300), // offene Summe kurz stehen lassen, damit man sie lesen kann
  zug(s, i, z) {
    if (s.sieger !== null) nein('Das Spiel ist vorbei.');
    if (i !== s.dran) nein('Du bist noch nicht dran.');
    if (z.tu === 'ziehen' && s.plus) {
      const vor = s.hand[i].length;
      ziehen(s, i, s.plus);
      s.plus = 0; s.dran = nach(s, i); s.log = { i, tu: 'nimmt', n: s.hand[i].length - vor };
      return;
    }
    if (z.tu === 'ziehen') {
      if (s.gezogen !== null) nein('Du hast schon gezogen.');
      ziehen(s, i, 1);
      const k = s.hand[i].at(-1);
      s.log = { i, tu: 'zieht' };
      if (k && passt(k, s)) s.gezogen = k.id;
      else s.dran = nach(s, i);
      return;
    }
    if (z.tu === 'weiter') {
      if (s.gezogen === null) nein('Zieh zuerst eine Karte.');
      s.gezogen = null; s.dran = nach(s, i); s.log = { i, tu: 'passt' };
      return;
    }
    const h = s.hand[i], p = h.findIndex(k => k.id === z.id), k = h[p];
    if (!k) nein('Diese Karte hast du nicht.');
    if (s.gezogen !== null && s.gezogen !== k.id) nein('Du darfst nur die gezogene Karte legen.');
    if (!passt(k, s)) nein(s.plus ? `Kontere mit einer + Karte oder nimm ${s.plus} Karten.` : 'Diese Karte passt nicht.');
    const farbe = k.f === 4 ? ganz(z.farbe, 0, 3) : k.f;
    h.splice(p, 1);
    s.ablage.push(s.oben); s.oben = k; s.farbe = farbe; s.gezogen = null;
    const kontert = !!s.plus;
    s.log = { i, tu: 'legt', uno: h.length === 1, kontert };
    if (!h.length) { s.plus = 0; s.sieger = i; return; }
    if (h.length === 1 && !z.uno) { ziehen(s, i, 2); s.log = { i, tu: 'vergessen', kontert }; }
    let schritt = 1;
    if (k.w === 'dreh') { s.richtung *= -1; if (s.hand.length === 2) schritt = 2; }
    if (k.w === 'aus') schritt = 2;
    if (k.w === '+2' || k.w === '+4') s.plus = (s.plus || 0) + +k.w[1];
    s.dran = nach(s, i, schritt);
  },
  bot(s, i) {
    const h = s.hand[i], geht = h.filter(k => (s.gezogen === null || k.id === s.gezogen) && passt(k, s));
    if (!geht.length) return { tu: s.gezogen === null ? 'ziehen' : 'weiter' };
    if (s.plus && h.length > 1 && Math.random() < 0.1) return { tu: 'ziehen' }; // kontert meistens, nicht immer
    const eng = s.hand[nach(s, i)].length <= 2;
    const wert = k => (k.w === '+4' ? (eng ? 9 : 0) : k.w === 'wahl' ? 1 : k.w === '+2' || k.w === 'aus' ? (eng ? 8 : 4) : 3 + Math.random());
    const k = geht.sort((a, b) => wert(b) - wert(a))[0];
    const zahl = [0, 1, 2, 3].map(f => h.filter(x => x.f === f).length);
    return { tu: 'legen', id: k.id, farbe: zahl.indexOf(Math.max(...zahl)), uno: Math.random() > 0.12 };
  },
  ende: s => (s.sieger === null ? null : { sieger: [s.sieger] }),
  sicht: (s, i) => ({
    dran: s.dran, richtung: s.richtung, oben: s.oben, farbe: s.farbe, stapel: s.stapel.length, plus: s.plus || 0, log: s.log,
    zahl: s.hand.map(h => h.length), hand: s.hand[i] || [], gezogen: i === s.dran ? s.gezogen : null
  })
};
