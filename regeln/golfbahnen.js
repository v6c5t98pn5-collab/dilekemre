/* Golf: die neun Bahnen und das Gelände. Maße in Metern, Abschlag bei (0, 0), gespielt wird ungefähr nach +z (+x liegt dabei links). Das Meer steht auf Höhe 0.
   weg = [x, z, Höhe] Mitte der Bahn, breit = halbe Breite des kurzen Rasens, land = halbe Breite der Insel, inseln = eigene Landstücke [x1, z1, x2, z2, halbe Breite],
   gruen = [x, z, Radius], fahne = Loch vom Grünmittelpunkt aus, neig = Gefälle des Grüns, huegel = [x, z, Höhe, Weite], sand und teich = Ellipsen [x, z, rx, rz], baum = einzelne Bäume */
export const WELTEN = [{ id: 'kueste', name: 'Palmenküste' }, { id: 'blueten', name: 'Blütental' }, { id: 'berge', name: 'Adlerberge' }];
export const BAHNEN = [
  { name: 'Möwenblick', welt: 0, par: 3, weg: [[0, 0, 8], [3, 60, 5], [4, 118, 3]], breit: 12, land: 34, gruen: [4, 118, 11], fahne: [2, 3], neig: [0.008, -0.012], huegel: [[-24, 70, 3, 12]], sand: [[19, 110, 5, 7]], teich: [], baum: [[18, 62], [-20, 96]], wald: 0.5 },
  { name: 'Palmenbogen', welt: 0, par: 4, weg: [[0, 0, 5], [4, 110, 3], [-10, 185, 3], [-62, 262, 4]], breit: 15, land: 42, gruen: [-62, 262, 12], fahne: [-4, 2], neig: [-0.014, 0.006], huegel: [[22, 130, 4, 16], [-30, 120, 3, 14]], sand: [[14, 196, 6, 9], [-46, 268, 5, 5]], teich: [[-42, 190, 15, 20]], baum: [[-15, 130], [16, 90], [20, 168]], wald: 0.7 },
  { name: 'Inselgrün', welt: 0, par: 3, weg: [[0, 0, 7], [-4, 126, 3]], breit: 0, land: 0, inseln: [[0, -12, 0, 10, 24], [-4, 126, -4, 128, 21]], gruen: [-4, 127, 12], fahne: [3, -3], neig: [0.01, 0.01], huegel: [], sand: [[8, 138, 4, 3]], teich: [], baum: [[-15, 139], [13, 118]], wald: 0.4 },
  { name: 'Kirschallee', welt: 1, par: 4, weg: [[0, 0, 4], [2, 140, 3], [0, 292, 5]], breit: 13, land: 40, gruen: [0, 292, 12], fahne: [-3, -4], neig: [0.006, -0.016], huegel: [[-26, 60, 3, 14], [26, 210, 4, 16]], sand: [[-15, 280, 5, 7], [15, 288, 4, 6]], teich: [[0, 158, 30, 8]], baum: [], wald: 1.5 },
  { name: 'Hügelkuppe', welt: 1, par: 3, weg: [[0, 0, 3], [4, 50, 4], [8, 104, 12]], breit: 11, land: 36, gruen: [8, 104, 10], fahne: [0, 2], neig: [0.012, -0.02], huegel: [[-16, 104, -5, 9]], sand: [[-5, 88, 5, 4], [20, 92, 5, 4]], teich: [], baum: [[22, 60]], wald: 0.9 },
  { name: 'Drei Teiche', welt: 1, par: 5, weg: [[0, 0, 5], [18, 130, 3], [-14, 270, 3], [12, 418, 4]], breit: 16, land: 46, gruen: [12, 418, 13], fahne: [5, 2], neig: [-0.01, -0.01], huegel: [[-30, 90, 4, 18], [36, 250, 4, 18]], sand: [[-32, 236, 6, 8], [27, 408, 5, 8]], teich: [[-14, 168, 13, 18], [22, 300, 12, 20], [2, 386, 13, 8]], baum: [[30, 180], [-6, 330]], wald: 0.9 },
  { name: 'Adlerschlucht', welt: 2, par: 4, weg: [[0, 0, 20], [0, 150, 9], [-10, 268, 7]], breit: 17, land: 0, inseln: [[0, -12, 0, 22, 26], [0, 122, -10, 276, 40]], gruen: [-10, 268, 12], fahne: [-4, 3], neig: [0.012, 0.008], huegel: [[-36, 180, 6, 15], [34, 220, 6, 16]], sand: [[10, 200, 7, 6], [6, 268, 5, 7]], teich: [], baum: [[-22, 150]], wald: 0.9 },
  { name: 'Tannenknie', welt: 2, par: 4, weg: [[0, 0, 6], [-4, 130, 6], [14, 196, 7], [84, 262, 10]], breit: 14, land: 42, gruen: [84, 262, 12], fahne: [3, 4], neig: [0.018, 0.004], huegel: [[34, 130, 7, 20], [-34, 200, 5, 16]], sand: [[-22, 190, 6, 9], [70, 272, 6, 5]], teich: [], baum: [[20, 150], [14, 120], [30, 170]], wald: 1.6 },
  { name: 'Letzter Gipfel', welt: 2, par: 5, weg: [[0, 0, 30], [-8, 130, 20], [14, 270, 11], [-4, 405, 4]], breit: 17, land: 44, gruen: [-4, 405, 13], fahne: [0, 4], neig: [-0.012, -0.008], huegel: [[30, 150, 6, 18], [-36, 250, 7, 18]], sand: [[-16, 190, 7, 9], [32, 300, 6, 9], [14, 410, 5, 7]], teich: [[-4, 376, 26, 10]], baum: [[-4, 318]], wald: 1.1 }
];
export const zufall = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
const glatt = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const strecke = (x, z, a, b, c, d) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, z - b - v * t); };
const oval = ([a, b, c, d], x, z) => Math.hypot((x - a) / c, (z - b) / d);
const mitte = (B, x, z) => { let d = 9e9; for (let i = 1; i < B.weg.length; i++) d = Math.min(d, strecke(x, z, B.weg[i - 1][0], B.weg[i - 1][1], B.weg[i][0], B.weg[i][1])); return d; };
const wegHoehe = (B, x, z) => { let a = 0, b = 0; for (const [p, q, y] of B.weg) { const d = (x - p) ** 2 + (z - q) ** 2 + 400, w = 1 / (d * d); a += y * w; b += w; } return a / b; };
export const welle = (x, z) => Math.sin(x * 0.071 + 1.3) * Math.cos(z * 0.053) * 0.5 + Math.sin(x * 0.13 - z * 0.11) * 0.22;

for (const B of BAHNEN) {
  const [gx, gz] = B.gruen; B.loch = [gx + B.fahne[0], gz + B.fahne[1]]; B.gh = wegHoehe(B, gx, gz); B.th = wegHoehe(B, 0, 0); B.lang = 0;
  for (let i = 1; i < B.weg.length; i++) B.lang += Math.hypot(B.weg[i][0] - B.weg[i - 1][0], B.weg[i][1] - B.weg[i - 1][1]); B.lang = Math.round(B.lang);
}
/* Abstand zum Inselrand: über 0 = Land */
export function rand(B, x, z) { const w = Math.sin(x * 0.09 + z * 0.05) * 2.4 + Math.sin(z * 0.13) * 1.8; let r = B.land ? B.land - mitte(B, x, z) : -9e9; for (const [a, b, c, d, h] of B.inseln || []) r = Math.max(r, h - strecke(x, z, a, b, c, d)); return r + w; }
export function hoehe(B, x, z) {
  let h = wegHoehe(B, x, z) + welle(x, z) * 0.9; for (const [a, b, y, r] of B.huegel) h += y * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (2 * r * r));
  const [gx, gz, gr] = B.gruen, gd = Math.hypot(x - gx, z - gz); h += (B.th - h) * (1 - glatt(4, 12, Math.hypot(x, z)));
  if (gd < gr + 14) h += (B.gh + (x - gx) * B.neig[0] + (z - gz) * B.neig[1] + Math.sin((x - gx) * 0.35) * Math.cos((z - gz) * 0.3) * 0.05 - h) * (1 - glatt(gr + 1, gr + 14, gd));
  for (const s of B.sand) { const o = oval(s, x, z); if (o < 1.15) h -= 0.7 * (1 - glatt(0.55, 1.15, o)); }
  for (const t of B.teich) { const o = oval(t, x, z); if (o < 1.5) h += (-2.2 - h) * (1 - glatt(0.8, 1.5, o)); }
  const r = rand(B, x, z); return r > 9 ? h : -5 + (h + 5) * glatt(-7, 9, r);
}
export function belag(B, x, z, h = hoehe(B, x, z)) {
  if (h < 0) return 'wasser'; const gd = Math.hypot(x - B.gruen[0], z - B.gruen[1]); if (gd < B.gruen[2]) return 'gruen';
  for (const s of B.sand) if (oval(s, x, z) < 1) return 'sand'; if (Math.hypot(x, z) < 4.5) return 'tee'; if (h < 0.9) return 'strand';
  return gd < B.gruen[2] + 3.5 || B.breit && mitte(B, x, z) < B.breit && z > 24 && rand(B, x, z) > 8 ? 'kurz' : 'hoch';
}
/* Bäume stehen immer gleich: [x, z, Höhe, Art 0 bis 1]. Nie auf der Bahn, im Sand oder dicht am Grün */
for (const B of BAHNEN) {
  const r = zufall(97 + BAHNEN.indexOf(B) * 31), l = B.baum.map(([x, z]) => [x, z, 7 + r() * 2, r()]), xs = [...B.weg.map(q => q[0]), 0], zs = B.weg.map(q => q[1]), a = Math.min(...xs) - 50, b = Math.max(...xs) + 50, d = Math.max(...zs) + 45;
  for (let i = 0; i < 1500 && l.length < 26 + B.wald * B.lang * 0.2; i++) {
    const x = a + r() * (b - a), z = -24 + r() * (d + 24), h = hoehe(B, x, z); if (h < 1.1 || rand(B, x, z) < 7 || mitte(B, x, z) < B.breit + 6 || Math.hypot(x - B.gruen[0], z - B.gruen[1]) < B.gruen[2] + 9 || Math.hypot(x, z) < 14 || Math.abs(x) < 8 && z < 60) continue;
    if (B.sand.some(s => oval(s, x, z) < 1.4) || B.teich.some(s => oval(s, x, z) < 1.35) || l.some(q => Math.hypot(q[0] - x, q[1] - z) < 4.5)) continue; l.push([x, z, 6 + r() * 4, r()]);
  }
  B.baeume = l.map(q => [...q, hoehe(B, q[0], q[1])]);
}
