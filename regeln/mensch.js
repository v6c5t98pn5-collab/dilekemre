/* Mensch ärgere dich nicht. Figur: -1 = Haus, 0–39 = Weg ab eigenem Start, 40–43 = Ziel */
import { nein, ganz } from './hilfe.js';
export const FELD = (farbe, p) => (farbe * 10 + p) % 40;
/* Sicherheitsfelder: genau in der Mitte zwischen zwei Startfeldern. Dort stehen bis zu zwei Figuren
   (egal welcher Farbe), und niemand wird geschlagen. Eine dritte kann dort nicht landen, nur vorbeiziehen. */
export const SICHER = [5, 15, 25, 35], PLATZ = 2;
export const sicher = feld => SICHER.includes(feld);

const steht = (s, i, p) => s.fig[i].indexOf(p);
// Alle Figuren auf einem Feld des Wegs als [Spieler, Figur]
const auf = (s, feld) => s.fig.flatMap((f, j) => f.flatMap((p, k) => (p >= 0 && p < 40 && FELD(s.farben[j], p) === feld ? [[j, k]] : [])));
function ziel(s, i, k) {
  const p = s.fig[i][k], w = s.wurf;
  if (p < 0) return w === 6 && steht(s, i, 0) < 0 ? 0 : null;
  const n = p + w;
  if (n > 43) return null;
  if (n < 40 && sicher(FELD(s.farben[i], n))) return auf(s, FELD(s.farben[i], n)).length < PLATZ ? n : null;
  if (steht(s, i, n) >= 0) return null;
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
// Wie viele fremde Figuren könnten eine Figur von i auf Position p mit dem nächsten Wurf schlagen?
function gefahr(s, i, p) {
  if (p < 0 || p >= 40 || sicher(FELD(s.farben[i], p))) return 0;
  const feld = FELD(s.farben[i], p);
  return s.fig.reduce((n, f, j) => n + (j === i ? 0 : f.filter(q => {
    if (q < 0) return feld === FELD(s.farben[j], 0);
    const w = (feld - FELD(s.farben[j], q) + 40) % 40;
    return q < 40 && w >= 1 && w <= 6 && q + w < 40;
  }).length), 0);
}
function wechsel(s) { s.dran = (s.dran + 1) % s.fig.length; s.phase = 'wurf'; s.versuch = 0; }

export default {
  id: 'mensch', min: 2, max: 4,
  neu(n, rnd) {
    return { rnd, farben: n === 2 ? [0, 2] : [0, 1, 2, 3].slice(0, n), fig: Array.from({ length: n }, () => [-1, -1, -1, -1]), dran: Math.floor(rnd() * n), phase: 'wurf', wurf: 0, versuch: 0, nr: 0, log: null, sicher: null, sieger: null };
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
      s.wurf = 1 + Math.floor(s.rnd() * 6); s.nr++; s.versuch++; s.log = s.sicher = null;
      s.phase = moegliche(s).length ? 'zieh' : 'zeig';
      return;
    }
    if (s.phase !== 'zieh') nein('Würfle zuerst.');
    const k = ganz(z.k, 0, 3);
    if (!moegliche(s).includes(k)) nein('Diese Figur kann gerade nicht ziehen.');
    const n = ziel(s, i, k);
    s.fig[i][k] = n;
    if (n < 40) {
      const feld = FELD(s.farben[i], n);
      if (sicher(feld)) s.sicher = i;
      else for (const [j, t] of auf(s, feld)) if (j !== i) { s.fig[j][t] = -1; s.log = { i, j }; }
    }
    if (s.fig[i].every(p => p >= 40)) { s.sieger = i; return; }
    if (s.wurf === 6) { s.phase = 'wurf'; s.versuch = 0; } else wechsel(s);
  },
  bot(s, i) {
    if (s.phase === 'wurf') return { tu: 'wurf' };
    const wert = k => {
      const n = ziel(s, i, k), p = s.fig[i][k], hier = p >= 0 && p < 40 && sicher(FELD(s.farben[i], p)), dort = n < 40 && sicher(FELD(s.farben[i], n));
      const schlag = n < 40 && !dort && auf(s, FELD(s.farben[i], n)).some(([j]) => j !== i);
      // Vor Verfolgern flüchten, Sicherheitsfelder ansteuern und nicht ohne Not verlassen; je weiter vorn, desto wichtiger
      const schutz = (gefahr(s, i, p) - gefahr(s, i, n)) * (8 + p / 2) + (dort ? 15 : 0) - (hier ? 12 : 0);
      return (schlag ? 100 : 0) + (n >= 40 && p < 40 ? 60 : 0) + (p >= 40 ? -20 : p) + schutz;
    };
    return { tu: 'zieh', k: moegliche(s).sort((a, b) => wert(b) - wert(a))[0] };
  },
  ende: s => (s.sieger === null ? null : { sieger: [s.sieger] }),
  sicht: (s, i) => ({ farben: s.farben, fig: s.fig, dran: s.dran, phase: s.phase, wurf: s.wurf, nr: s.nr, log: s.log, sicher: s.sicher, kann: s.phase === 'zieh' && i === s.dran ? moegliche(s) : [] })
};
