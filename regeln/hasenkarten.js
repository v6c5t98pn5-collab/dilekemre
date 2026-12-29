/* Maps für „Hasen retten“: Wald mit Lagerfeuer, Feld mit Hütten, Spielplatz. Meter, y nach oben, yaw 0 schaut nach -z.
   teile = Dinge, die Gundi ausreißen und werfen kann: [Art, x, z, Drehung in Vierteln]. Fehlt eins, fehlen auch seine Hindernisse. */
const G = 25;
function zufall(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* Hindernisse je Ding, relativ zur Mitte: [x, y, z, Breite, Höhe, Tiefe] */
export const FORM = {
  stein: [[0, 0, 0, 1.7, 1.2, 1.4]], fels: [[0, 0, 0, 2.6, 2, 2.2]], zelt: [[0, 0, 0, 2.6, 1.8, 3.2]], holz: [[0, 0, 0, 2.6, 1.1, 1.2]],
  huette: [[0, 0, 0, 5, 3.2, 4.4]], jaeger: [[-1, 0, -1, 0.3, 4.6, 0.3], [1, 0, -1, 0.3, 4.6, 0.3], [-1, 0, 1, 0.3, 4.6, 0.3], [1, 0, 1, 0.3, 4.6, 0.3]], heu: [[0, 0, 0, 1.7, 1.4, 1.7]],
  rutsche: [[0, 0, -1.3, 1.4, 2.4, 1.5], [0, 0, 0.8, 0.9, 1, 2.8]], schaukel: [[-2, 0, 0, 0.3, 2.8, 0.9], [2, 0, 0, 0.3, 2.8, 0.9]], spielhaus: [[0, 0, 0, 2.8, 2.6, 2.4]], block: [[0, 0, 0, 1.5, 1.5, 1.5]], karussell: [[0, 0, 0, 2.6, 0.75, 2.6]], wippe: [[0, 0, 0, 0.6, 0.7, 3.6]], wipptier: [[0, 0, 0, 0.6, 1, 1.2]], kletter: [[-1.3, 0, -1.3, 0.25, 2.4, 0.25], [1.3, 0, -1.3, 0.25, 2.4, 0.25], [-1.3, 0, 1.3, 0.25, 2.4, 0.25], [1.3, 0, 1.3, 0.25, 2.4, 0.25]],
  baum: [[0, 0, 0, 0.7, 5, 0.7]], feuer: [[0, 0, 0, 1.6, 0.45, 1.6]], stamm: [[0, 0, 0, 2.6, 0.5, 0.6]], bank: [[0, 0, 0, 2, 0.5, 0.6]], sand: [[-2.4, 0, 0, 0.3, 0.35, 5], [2.4, 0, 0, 0.3, 0.35, 5], [0, 0, -2.4, 4.5, 0.35, 0.3], [0, 0, 2.4, 4.5, 0.35, 0.3]], zaun: [[0, 0, 0, 3, 1, 0.2]], puppe: [[0, 0, 0, 0.4, 2, 0.4]], brunnen: [[0, 0, 0, 1.9, 1, 1.9]]
};
const dreh = ([x, y, z, w, h, d], r) => (r % 4 === 1 ? [z, y, -x, d, h, w] : r % 4 === 2 ? [-x, y, -z, w, h, d] : r % 4 === 3 ? [-z, y, x, d, h, w] : [x, y, z, w, h, d]);
function kasten([art, X, Z, r = 0], teil = -1) { return FORM[art].map(f => { const [x, y, z, w, h, d] = dreh(f, r); return { x0: X + x - w / 2, x1: X + x + w / 2, y0: y, y1: y + h, z0: Z + z - d / 2, z1: Z + z + d / 2, teil }; }); }
const rand = [[0, -G - 0.5, 2 * G + 2, 1], [0, G + 0.5, 2 * G + 2, 1], [-G - 0.5, 0, 1, 2 * G + 2], [G + 0.5, 0, 1, 2 * G + 2]].map(([x, z, w, d]) => ({ x0: x - w / 2, x1: x + w / 2, y0: 0, y1: 5, z0: z - d / 2, z1: z + d / 2, teil: -1 }));
const START = [[-3, 0, 8, 0.3], [3, 0, 8, -0.3], [-3, 0, -8, 2.8], [3, 0, -8, -2.8]];
const WAFFEN = [[-11, 5], [11, -5], [5, 13], [-5, -13], [17, 10], [-17, -10]], HERZEN = [[-14, 13], [14, -13], [0, 19]];
const frei = (l, x, z, r) => [...START.map(s => [s[0], s[2]]), ...WAFFEN, ...HERZEN].every(q => Math.hypot(q[0] - x, q[1] - z) > r + 0.7) && l.every(([a, X, Z]) => Math.hypot(X - x, Z - z) > r + Math.max(...FORM[a].map(f => Math.max(Math.abs(f[0]) + f[3] / 2, Math.abs(f[2]) + f[5] / 2))));
// Bei (0, 8.6) spielen die Filmszenen, dort bleibt Platz
function streu(saat, n, l, art, r, von = 0) { const z = zufall(saat), aus = []; for (let i = 0; i < 4000 && aus.length < n; i++) { const x = (z() * 2 - 1) * (G - 1.6), y = (z() * 2 - 1) * (G - 1.6); if (Math.hypot(x, y) < von || Math.hypot(x, y - 8.6) < 4.2 || !frei([...l, ...aus], x, y, r)) continue; aus.push([art, +x.toFixed(1), +y.toFixed(1), Math.floor(z() * 4)]); } return aus; }

const wT = [['zelt', -7, -3, 1], ['zelt', 7.5, 2.5, 3], ['fels', -18, 4, 0], ['fels', 19, -9, 1], ['fels', 4, -19, 0], ['stein', 11, 9, 0], ['stein', -10, 14, 1], ['stein', -13, -14, 0], ['stein', 14, 17, 1], ['stein', 12, -14.5, 0], ['holz', 0, 13.5, 0], ['holz', -15, -4, 1]];
const wF = [['feuer', 0, 0, 0], ['stamm', 0, 3, 0], ['stamm', 0, -3, 0], ['stamm', 3.4, 0, 1], ['stamm', -3.4, 0, 1]];
const fT = [['huette', -14.5, -17.5, 0], ['huette', 15, 15, 2], ['huette', -17, 18, 1], ['jaeger', 18, -16, 0], ['jaeger', -19.5, -2, 0], ['heu', 8, 3, 0], ['heu', -7, 2.5, 0], ['heu', 9.7, 3.3, 0], ['heu', 1, -16, 0], ['heu', -9, 11.5, 0], ['stein', 12, -10, 0], ['stein', -11, -6.5, 1], ['stein', 6, 19, 0], ['fels', 20.5, 3, 0], ['holz', -9, -18, 1], ['holz', 9, 15.5, 1]];
const fF = [['brunnen', 0, 0, 0], ['puppe', 6, -8, 0], ['zaun', -8, 7, 0], ['zaun', -11, 8.8, 0], ['zaun', 14, -1.5, 1], ['zaun', 14, 2, 1], ['zaun', -1.5, -20, 0], ['zaun', 2.5, -20, 0]];
const sT = [['rutsche', -8, -4, 0], ['schaukel', 9, 4, 1], ['spielhaus', -15, 17, 1], ['spielhaus', 16, -17, 3], ['karussell', 14, 14.5, 0], ['wippe', -14, 0, 0], ['wippe', 6, -15, 1], ['kletter', -11, 10, 0], ['rutsche', 18, 3, 1], ['block', 1, 13, 0], ['block', 2.7, 13.4, 0], ['block', -19, -15, 0], ['block', 9, -10, 0], ['wipptier', -6, 17, 0], ['wipptier', -20, 7, 1], ['wipptier', 11, -19, 0], ['stein', 20, 20, 0], ['stein', -13, -19, 0]];
const sF = [['sand', 0, 0, 0], ['bank', -7, 5.5, 0], ['bank', 7, -5, 0], ['bank', 21.5, -8, 1], ['bank', -4, -18, 0], ['brunnen', 20, 11.5, 0]];
/* Acht Automaten (Perks, Glückskiste, Schmiede) im Kreis verteilt, jeder mit freiem Weg ringsum: [x, z, Drehung]. Reihenfolge wie LADEN in hasenextra.js */
FORM.automat = [[0, 0, 0, 1, 2, 1]];
function automaten(saat, l) { const z = zufall(saat), aus = []; for (let i = 0; i < 8; i++) for (let v = 0; v < 900; v++) { const a = (i + 0.5 + (z() - 0.5) * (0.5 + v / 900)) * Math.PI / 4, r = 7.5 + z() * 13, x = Math.sin(a) * r, y = Math.cos(a) * r; if (Math.max(Math.abs(x), Math.abs(y)) > G - 2.6 || Math.hypot(x, y - 8.6) < 5 || !frei([...l, ...aus.map(q => ['automat', q[0], q[1]])], x, y, 2.35)) continue; const p = [+x.toFixed(1), +y.toFixed(1)]; aus.push([...p, +Math.atan2(p[0], p[1]).toFixed(2)]); break; } return aus; }
const alsArt = l => l.map(q => ['automat', q[0], q[1], 0]);
const mach = (id, name, teile, fest, stationen) => ({ stationen, id, name, g: G, teile, fest, netze: {}, start: START, waffen: WAFFEN, herzen: HERZEN, boxen: [...teile.flatMap((t, i) => kasten(t, i)), ...fest.flatMap(t => kasten(t)), ...alsArt(stationen).flatMap(t => kasten(t)), ...rand] });
const wA = automaten(5, [...wT, ...wF]), fA = automaten(9, [...fT, ...fF]), sA = automaten(4, [...sT, ...sF]);
export const HASENKARTEN = {
  lager: mach('lager', 'Wald mit Lagerfeuer', wT, [...wF, ...streu(77, 46, [...wT, ...wF, ...alsArt(wA)], 'baum', 1.25, 6)], wA),
  feld: mach('feld', 'Feld mit Jägerhütten', fT, [...fF, ...streu(31, 9, [...fT, ...fF, ...alsArt(fA)], 'baum', 1.6, 15)], fA),
  spielplatz: mach('spielplatz', 'Spielplatz', sT, [...sF, ...streu(12, 12, [...sT, ...sF, ...alsArt(sA)], 'baum', 1.6, 14)], sA)
};
/* Map ohne die Teile, die Gundi schon geworfen hat; weg = Liste von Nummern */
const merker = new Map();
export function karteOhne(id, weg) { const s = id + ':' + weg.join(); if (!weg.length) return HASENKARTEN[id]; if (!merker.has(s)) { if (merker.size > 300) merker.clear(); const K = HASENKARTEN[id]; merker.set(s, { ...K, netze: {}, boxen: K.boxen.filter(b => !weg.includes(b.teil)) }); } return merker.get(s); }

/* ---- Laufwege für Gundi, Sirto und die Wölfe ----
   Alles rechnet mit der Breite der Figur, damit niemand mit der Schulter an einem Baum hängen bleibt. Über Kanten bis 0,4 m steigen sie hinweg. */
const KANTE = 0.4;
export const leer = (K, x, z, r) => Math.abs(x) < K.g - r && Math.abs(z) < K.g - r && !K.boxen.some(b => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1);
/* Kommt eine Figur mit Radius r geradeaus von (x, z) nach (X, Z)? Was sie am Start schon berührt, zählt erst, wenn sie weiter hineinliefe. luft = Abstand, der dabei bleiben soll */
export function breitFrei(K, x, z, X, Z, r, y = 0, luft = 0.04, kante = KANTE) {
  const ax = Math.min(x, X) - r - luft, ex = Math.max(x, X) + r + luft, az = Math.min(z, Z) - r - luft, ez = Math.max(z, Z) + r + luft, dx = X - x, dz = Z - z;
  for (const b of K.boxen) {
    if (b.x0 >= ex || b.x1 <= ax || b.z0 >= ez || b.z1 <= az || b.y1 <= y + kante) continue;
    let e = r + luft; if (x + e > b.x0 && x - e < b.x1 && z + e > b.z0 && z - e < b.z1) e = r - 0.001;
    let a = 0, o = 1;
    if (Math.abs(dx) < 1e-9) { if (x <= b.x0 - e || x >= b.x1 + e) continue; } else { const u = (b.x0 - e - x) / dx, v = (b.x1 + e - x) / dx; a = Math.max(a, Math.min(u, v)); o = Math.min(o, Math.max(u, v)); }
    if (Math.abs(dz) < 1e-9) { if (z <= b.z0 - e || z >= b.z1 + e) continue; } else { const u = (b.z0 - e - z) / dz, v = (b.z1 + e - z) / dz; a = Math.max(a, Math.min(u, v)); o = Math.min(o, Math.max(u, v)); }
    if (a < o) return false;
  }
  return true;
}
/* Raster mit n Feldern je Meter: 1 = dort passt die Figur nicht hin */
function raster(K, r, n, kante) {
  const G = K.g, B = G * 2 * n, netz = new Uint8Array(B * B), von = v => Math.max(0, Math.floor((v + G) * n - 0.5) + 1), bis = v => Math.min(B - 1, Math.ceil((v + G) * n - 0.5) - 1);
  for (const b of K.boxen) if (b.y1 > kante) for (let j = von(b.z0 - r), a = von(b.x0 - r), e = bis(b.x1 + r); j <= bis(b.z1 + r); j++) if (e >= a) netz.fill(1, j * B + a, j * B + e + 1);
  return netz;
}
function suche(K, x, z, X, Z, r, y, n, luft, kante) {
  const G = K.g, B = G * 2 * n, netz = (K.netze[`breit${r},${n}`] ||= raster(K, r + luft, n, kante)), m = v => Math.max(0, Math.min(B - 1, Math.floor((v + G) * n))), px = i => (i % B + 0.5) / n - G, pz = i => (Math.floor(i / B) + 0.5) / n - G, geht = f => breitFrei(K, x, z, px(f), pz(f), r, y, luft * 0.6, kante);
  const weit = new Int32Array(B * B).fill(1e9), vor = new Int32Array(B * B).fill(-1), faecher = Array.from({ length: 16 }, () => []); let offen = 0;
  const rein = (i, d, v) => { if (netz[i] || d >= weit[i]) return; weit[i] = d; vor[i] = v; faecher[d % 16].push(i); offen++; };
  // Start: Felder ringsum, die geradeaus erreichbar sind (das eigene kann zu eng sein)
  const a = m(x), c = m(z); for (const R of [1, 2]) { if (offen) break; for (let j = Math.max(0, c - R); j <= Math.min(B - 1, c + R); j++) for (let i = Math.max(0, a - R); i <= Math.min(B - 1, a + R); i++) { const f = j * B + i; if (!netz[f] && geht(f)) rein(f, Math.round(Math.hypot(px(f) - x, pz(f) - z) * 5 * n), -1); } }
  const ende = m(Z) * B + m(X); let ziel = -1, nah = 1e9; // von allen erreichbaren Feldern das nächste am Ziel
  for (let d = 0; offen; d++) { const l = faecher[d % 16]; faecher[d % 16] = []; offen -= l.length; for (const f of l) {
    if (weit[f] !== d) continue; const q = Math.hypot(px(f) - X, pz(f) - Z) + d * 1e-4; if (q < nah) { nah = q; ziel = f; }
    if (f === ende) { offen = 0; break; }
    const i = f % B, L = i > 0 && !netz[f - 1], R = i < B - 1 && !netz[f + 1], O = f >= B && !netz[f - B], U = f < B * B - B && !netz[f + B];
    if (L) rein(f - 1, d + 5, f); if (R) rein(f + 1, d + 5, f); if (O) rein(f - B, d + 5, f); if (U) rein(f + B, d + 5, f);
    if (L && O) rein(f - B - 1, d + 7, f); if (R && O) rein(f - B + 1, d + 7, f); if (L && U) rein(f + B - 1, d + 7, f); if (R && U) rein(f + B + 1, d + 7, f);
  } }
  if (ziel < 0) return { nah, p: null }; if (nah > Math.hypot(x - X, z - Z) - 0.1) return { nah, p: null };
  for (let f = ziel; ; f = vor[f]) if (vor[f] < 0 || geht(f)) return { nah, p: [px(f), pz(f)] };
}
/* Nächster Punkt auf dem Weg zu (X, Z): so weit voraus, wie man in voller Breite geradeaus kommt. Ist das Ziel zu eng, geht es zum nächsten erreichbaren Platz.
   Steckt die Figur in einer engen Lücke, sucht ein feineres Raster den Ausgang, dort auch über Baumstämme und Bänke. null = näher geht es nicht */
export function wegpunkt(K, x, z, X, Z, r, y = 0) {
  const a = suche(K, x, z, X, Z, r, y, 1, 0.06, KANTE); if (a.nah < 3) return a.p;
  const b = suche(K, x, z, X, Z, r, y, 2, 0.01, 0.55); return b.nah < a.nah - 0.8 ? b.p : a.p;
}
/* Notausgang aus einer Lücke, in die sonst nur ein Sturmlauf oder Sprung führt: nächster Platz, von dem es weitergeht; null = es liegt nicht an der Lücke */
export function ausweg(K, x, z, X, Z, r) {
  const d = Math.hypot(X - x, Z - z);
  for (let w = 0.25; w < 3.1; w += 0.25) for (let i = 0; i < 12; i++) { const a = x + Math.sin(i * Math.PI / 6) * w, c = z + Math.cos(i * Math.PI / 6) * w; if (leer(K, a, c, r + 0.02) && suche(K, a, c, X, Z, r, 0, 1, 0.06, KANTE).nah < d - 2) return [a, c]; }
  return null;
}
