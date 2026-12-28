/* Mensch ärgere dich nicht. Figur: -1 = Haus, 0–39 = Weg ab eigenem Start, 40–43 = Ziel */
import { nein, ganz } from './hilfe.js';
export const FELD = (farbe, p) => (farbe * 10 + p) % 40;

const steht = (s, i, p) => s.fig[i].indexOf(p);
function ziel(s, i, k) {
  const p = s.fig[i][k], w = s.wurf;
  if (p < 0) return w === 6 && steht(s, i, 0) < 0 ? 0 : null;
  const n = p + w;
  if (n > 43 || steht(s, i, n) >= 0) return null;
  for (let q = Math.max(40, p + 1); q < n; q++) if (steht(s, i, q) >= 0) return null; // im Ziel nicht springen
  return n;
}
export function moegliche(s) {
  const i = s.dran, alle = [0, 1, 2, 3].filter(k => ziel(s, i, k) !== null);
  // Startfeld freimachen und bei 6 herauskommen sind Pflicht.
  if (s.wurf === 6 && s.fig[i].includes(-1)) {
    const raus = alle.filter(k => s.fig[i][k] < 0);
    if (raus.length) return raus;
  }
  if (s.fig[i].includes(-1)) {
    const frei = alle.filter(k => s.fig[i][k] === 0);
    if (frei.length) return frei;
  }
  return alle;
}
// Drei Versuche, wenn keine Figur laufen kann (alle im Haus oder fertig aufgerückt)
function dreimal(s, i) {
  const f = s.fig[i], drin = f.filter(p => p >= 40).sort((a, b) => a - b);
  return f.every(p => p < 0 || p >= 40) && drin.every((p, k) => p === 44 - drin.length + k);
}
function wechsel(s) { s.dran = (s.dran + 1) % s.fig.length; s.phase = 'wurf'; s.versuch = 0; }

export default {
  id: 'mensch', min: 2, max: 4,
  neu(n, rnd) {
    return { rnd, farben: n === 2 ? [0, 2] : [0, 1, 2, 3].slice(0, n), fig: Array.from({ length: n }, () => [-1, -1, -1, -1]), dran: Math.floor(rnd() * n), phase: 'wurf', wurf: 0, versuch: 0, nr: 0, log: null, sieger: null };
  },
  dran: s => (s.sieger === null && s.phase !== 'zeig' ? [s.dran] : []),
  pause: s => (s.phase === 'wurf' ? 900 : 1000),
  auto: s => (s.phase === 'zeig' ? 1100 : 0),
  weiter(s) {
    if (s.wurf === 6 || (dreimal(s, s.dran) && s.versuch < 3)) s.phase = 'wurf';
    else wechsel(s);
  },
  zug(s, i, z) {
    if (s.sieger !== null) nein('Das Spiel ist vorbei.');
    if (i !== s.dran || s.phase === 'zeig') nein('Du bist noch nicht dran.');
    if (z.tu === 'wurf') {
      if (s.phase !== 'wurf') nein('Zieh zuerst eine Figur.');
      s.wurf = 1 + Math.floor(s.rnd() * 6); s.nr++; s.versuch++; s.log = null;
      s.phase = moegliche(s).length ? 'zieh' : 'zeig';
      return;
    }
    if (s.phase !== 'zieh') nein('Würfle zuerst.');
    const k = ganz(z.k, 0, 3);
    if (!moegliche(s).includes(k)) nein('Diese Figur kann gerade nicht ziehen.');
    const n = ziel(s, i, k);
    s.fig[i][k] = n;
    if (n < 40) s.fig.forEach((f, j) => {
      if (j === i) return;
      const t = f.findIndex(p => p >= 0 && p < 40 && FELD(s.farben[j], p) === FELD(s.farben[i], n));
      if (t >= 0) { f[t] = -1; s.log = { i, j }; }
    });
    if (s.fig[i].every(p => p >= 40)) { s.sieger = i; return; }
    if (s.wurf === 6) { s.phase = 'wurf'; s.versuch = 0; } else wechsel(s);
  },
  bot(s, i) {
    if (s.phase === 'wurf') return { tu: 'wurf' };
    const wert = k => {
      const n = ziel(s, i, k), p = s.fig[i][k];
      const schlag = n < 40 && s.fig.some((f, j) => j !== i && f.some(q => q >= 0 && q < 40 && FELD(s.farben[j], q) === FELD(s.farben[i], n)));
      return (schlag ? 100 : 0) + (n >= 40 && p < 40 ? 60 : 0) + (p >= 40 ? -20 : p);
    };
    return { tu: 'zieh', k: moegliche(s).sort((a, b) => wert(b) - wert(a))[0] };
  },
  ende: s => (s.sieger === null ? null : { sieger: [s.sieger] }),
  sicht: (s, i) => ({ farben: s.farben, fig: s.fig, dran: s.dran, phase: s.phase, wurf: s.wurf, nr: s.nr, log: s.log, kann: s.phase === 'zieh' && i === s.dran ? moegliche(s) : [] })
};
