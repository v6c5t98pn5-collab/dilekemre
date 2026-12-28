/* Der Wald für „Laidas Wald“: Orte, Bäume, Wege. Immer gleich aufgebaut, damit Server und Handy dasselbe sehen.
   Einheiten in Metern, y zeigt nach oben, Blickrichtung bei yaw 0 ist -z. */
const G = 56;
const kasten = ([x, y, z, w, h, d]) => ({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2 });
function zufall(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* r = frei von Bäumen; seite = wo die Seite hängt [dx, y, dz, Drehung]; boxen relativ zum Ort */
export const ORTE = [
  { id: 'huette', name: 'Alte Hütte', x: -32, z: -30, r: 7, seite: [0, 1.5, -2.72, 0], boxen: [[0, 0, -3, 8, 3, 0.3], [-3.85, 0, 0, 0.3, 3, 6], [3.85, 0, 0, 0.3, 3, 6], [-2.6, 0, 3, 2.8, 3, 0.3], [2.6, 0, 3, 2.8, 3, 0.3], [-2.6, 0, -1.6, 1.4, 0.8, 1.8], [2.9, 0, -2, 1.2, 1.9, 0.8]] },
  { id: 'friedhof', name: 'Friedhof', x: 28, z: -37, r: 9, seite: [0, 1.4, -4.36, 0], boxen: [[0, 0, -6, 4, 3.2, 3], ...[-5, -2, 2, 5].flatMap(x => [-1.5, 2, 5.2].map(z => [x + (z === 2 ? 0.6 : 0), 0, z, 0.9, 1.1, 0.25]))] },
  { id: 'auto', name: 'Verlassenes Auto', x: 38, z: 8, r: 6, seite: [0, 1.02, 1.02, Math.PI * 0], boxen: [[0, 0, 0, 4.4, 0.9, 1.9], [0.2, 0.9, 0, 2.3, 0.65, 1.7]] },
  { id: 'spielplatz', name: 'Spielplatz', x: -38, z: 8, r: 8, seite: [4.5, 1.3, 0.24, 0], boxen: [[-3, 0, -1.6, 0.2, 2.8, 0.2], [-3, 0, 1.6, 0.2, 2.8, 0.2], [4.5, 0, 0, 1.6, 2.2, 0.4], [1, 0, -4.4, 1.3, 1.9, 1.3], [1, 0, -2.6, 0.8, 0.9, 2.2], [0.5, 0, 4.4, 3, 0.35, 3]] },
  { id: 'brunnen', name: 'Brunnen', x: 2, z: -13, r: 5, seite: [0, 0.62, 1.16, 0], boxen: [[0, 0, 0, 2.2, 1, 2.2], [-1, 1, 0, 0.18, 1.6, 0.18], [1, 1, 0, 0.18, 1.6, 0.18]] },
  { id: 'lager', name: 'Zeltlager', x: 26, z: 35, r: 7.5, seite: [-3, 0.95, 1.92, 0], boxen: [[-3, 0, 0, 3, 1.9, 3.6], [3.4, 0, -2.2, 3.6, 1.7, 2.8], [1.2, 0, 2.6, 1.1, 0.35, 1.1], [3.4, 0, 2.7, 0.5, 0.45, 2.2]] },
  { id: 'hochsitz', name: 'Hochsitz', x: -6, z: 45, r: 5, seite: [0, 1.5, -1.42, Math.PI], boxen: [[-1.2, 0, -1.2, 0.25, 4, 0.25], [1.2, 0, -1.2, 0.25, 4, 0.25], [-1.2, 0, 1.2, 0.25, 4, 0.25], [1.2, 0, 1.2, 0.25, 4, 0.25], [0, 0, -1.25, 2.6, 2, 0.14]] },
  { id: 'wohnwagen', name: 'Wohnwagen', x: -8, z: -41, r: 7, seite: [0.6, 1.5, 1.38, 0], boxen: [[0, 0, 0, 6, 2.8, 2.6], [4.4, 0, 2.6, 0.9, 0.8, 0.9]] },
  { id: 'steine', name: 'Steinkreis', x: -34, z: 34, r: 8, seite: [0, 1.25, 0.66, 0], boxen: [[0, 0, 0, 1.2, 2, 1.2], ...Array.from({ length: 7 }, (_, i) => { const w = i / 7 * 6.283; return [Math.round(Math.cos(w) * 50) / 10, 0, Math.round(Math.sin(w) * 50) / 10, 1.1, 2 + (i % 3) * 0.5, 1.1]; })] },
  { id: 'fabrik', name: 'Schokoladenfabrik', x: 40, z: -14, r: 8.5, seite: [0, 1.5, -4.32, 0], boxen: [[0, 0, -4.6, 11, 4.4, 0.4], [-5.4, 0, -1, 0.4, 3.4, 7], [5.4, 0, -2, 0.4, 2.6, 5], [-3.4, 0, 2.6, 3.8, 2.6, 0.4], [3.8, 0, 2.2, 1.2, 1, 1.2], [-2.8, 0, -1.8, 1.8, 2.3, 1.8], [2.6, 0, -2.4, 1.8, 2.3, 1.8]] }
];
export const TOR = [0, -G + 1.5], START = [[0, 0, 24, 0], [2, 0, 25, 0], [-2, 0, 25, 0], [0, 0, 27, 0]];
/* Hier wacht man auf, wenn Laida einen erwischt hat */
export const WACH = [[0, 0, 24, 0], [14, 0, 12, 1.2], [-16, 0, 14, -1], [16, 0, -20, 2], [-16, 0, -18, -2.2], [8, 0, 40, 0.4]];
export const AKKUS = [[-28, -26.5], [23, -31], [42, 11], [-34, 13], [4.5, -10], [20, 33], [-8.5, 41], [-3, -36.5], [-31, 38], [40, -9], [12, 8], [-14, -4]];
const KREUZ = [[0, 12], [18, 0], [-18, 0], [0, -26]];
export const WEGE = [[START[0], [0, 0, 12]], ...[[0, 1], [0, 2], [1, 3], [2, 3]].map(([a, b]) => [[KREUZ[a][0], 0, KREUZ[a][1]], [KREUZ[b][0], 0, KREUZ[b][1]]]), [[0, 0, -26], [0, 0, -G]],
  ...ORTE.map(o => { const k = KREUZ.slice().sort((a, b) => Math.hypot(a[0] - o.x, a[1] - o.z) - Math.hypot(b[0] - o.x, b[1] - o.z))[0], l = Math.hypot(k[0] - o.x, k[1] - o.z), f = (o.r - 1.5) / l; return [[k[0], 0, k[1]], [o.x + (k[0] - o.x) * f, 0, o.z + (k[1] - o.z) * f]]; })];
export function amWeg(x, z) { let n = 1e9; for (const [a, b] of WEGE) { const dx = b[0] - a[0], dz = b[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1))); n = Math.min(n, Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t)); } return n; }

/* Bäume: [x, z, Art 0–3, Größe, Drehung] */
export const BAEUME = (() => {
  const z = zufall(4711), l = [];
  for (let i = 0; i < 6000 && l.length < 430; i++) {
    const x = (z() * 2 - 1) * (G - 1.5), y = (z() * 2 - 1) * (G - 1.5), art = Math.floor(z() * 4), g = 0.8 + z() * 0.6, d = z() * 6.28;
    if (amWeg(x, y) < 1.9 || ORTE.some(o => Math.hypot(o.x - x, o.z - y) < o.r) || [...START, ...WACH].some(o => Math.hypot(o[0] - x, o[2] - y) < 2.5) || AKKUS.some(o => Math.hypot(o[0] - x, o[1] - y) < 1.6) || l.some(b => Math.hypot(b[0] - x, b[1] - y) < 2.7)) continue;
    l.push([+x.toFixed(2), +y.toFixed(2), art, +g.toFixed(2), +d.toFixed(2)]);
  }
  return l;
})();
export const WALD = {
  id: 'wald', name: 'Laidas Wald', g: G, netze: {},
  boxen: [...ORTE.flatMap(o => o.boxen.map(([x, y, z, ...r]) => [o.x + x, y, o.z + z, ...r])), ...BAEUME.map(([x, z, , g]) => [x, 0, z, 0.5 * g, 6, 0.5 * g]),
    [0, 0, -G - 0.5, 2 * G + 2, 4, 1], [0, 0, G + 0.5, 2 * G + 2, 4, 1], [-G - 0.5, 0, 0, 1, 4, 2 * G + 2], [G + 0.5, 0, 0, 1, 4, 2 * G + 2]].map(kasten)
};
/* Wo die Seite an einem Ort hängt */
export const seitenOrt = i => { const o = ORTE[i], [x, y, z, w] = o.seite; return [o.x + x, y, o.z + z, w]; };
