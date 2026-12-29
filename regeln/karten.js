/* Karten der 3D-Spiele: Hindernisse, Startplätze, Bewegung, Strahlen und Wege.
   Einheiten in Metern, y zeigt nach oben, Blickrichtung bei yaw 0 ist -z. */
export const RADIUS = 0.35, HOEHE = 1.75, AUGE = 1.5;
const kasten = ([x, y, z, w, h, d, m]) => ({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2, m });
const rand = (g, h) => [[0, 0, -g - 0.5, 2 * g + 2, h, 1, 'rand'], [0, 0, g + 0.5, 2 * g + 2, h, 1, 'rand'], [-g - 0.5, 0, 0, 1, h, 2 * g + 2, 'rand'], [g + 0.5, 0, 0, 1, h, 2 * g + 2, 'rand']];

// ---- Park: punktsymmetrisch. [x, Unterkante, z, Breite, Höhe, Tiefe, Muster] ----
const halb = [
  [-9, 0, -9, 5, 3, 1, 'ziegel'], [-11, 0, -7, 1, 3, 3, 'ziegel'],
  [-4, 0, -12, 3, 1.2, 1.2, 'kiste'], [-3.4, 1.2, -12, 1.2, 1.2, 1.2, 'kiste'],
  [4, 0, -10, 1.2, 1.2, 1.2, 'kiste'], [9, 0, -12, 1, 2.6, 5, 'ziegel'],
  [12.5, 0, -7, 4, 1.1, 1, 'hecke'], [6, 0, -5, 4, 2.4, 1, 'stein'],
  [-14, 0, -1.5, 3, 1.1, 1, 'hecke'], [-7, 0, -2.5, 1.2, 1.2, 1.2, 'kiste'],
  [0, 0, -4.75, 3, 0.5, 0.9, 'stein'], [0, 0, -3.85, 3, 1, 0.9, 'stein'], // Treppe auf das Podest
  [14.5, 0, -14, 1.2, 1.2, 1.2, 'kiste'], [-15, 0, -14, 2.4, 1.2, 1.2, 'kiste']
];
const park = {
  id: 'park', name: 'Park', g: 18, dinge: [],
  boxen: [...halb, ...halb.map(([x, y, z, ...r]) => [-x, y, -z, ...r]), [0, 0, 0, 5, 1.5, 6.8, 'stein'], [-1.9, 1.5, 0, 0.8, 1, 2.4, 'hecke'], [1.9, 1.5, 0, 0.8, 1, 2.4, 'hecke'], ...rand(18, 5)],
  herzen: [[0, 1.5, 0], [-15.5, 0, 8], [15.5, 0, -8]],
  start: [[-15, 0, -11, -1.75], [15, 0, 11, 1.4], [15, 0, -11.5, 2.4], [-15, 0, 11.5, -0.75], [0, 0, -15.5, 3.14], [0, 0, 15.5, 0]]
};

// ---- Charlottenburg: im Norden das Schloss, in der Mitte der Reiter, im Süden der Spandauer Damm ----
/* Dinge mit eigenem Modell: [Art, x, z, Variante]; daraus entstehen auch ihre Hindernisse. */
const DING = {
  reiter: (x, z) => [[x, 0, z, 4.4, 0.5, 5.4, 'stein'], [x, 0.5, z, 3.4, 0.5, 4.4, 'stein'], [x, 1, z, 1.8, 1.8, 2.8, 'x'], [x, 2.8, z, 0.8, 2.4, 2.2, 'x']],
  bus: (x, z) => [[x, 0, z, 10, 4, 2.5, 'x']],
  auto: (x, z) => [[x, 0, z, 4.2, 0.85, 1.8, 'x'], [x + 0.15, 0.85, z, 2.2, 0.65, 1.6, 'x']],
  bude: (x, z) => [[x, 0, z, 2.4, 2.8, 4, 'x']],
  saeule: (x, z) => [[x, 0, z, 1.3, 3.3, 1.3, 'x']],
  ubahn: (x, z) => [[x, 0, z, 2.6, 2.7, 4.4, 'x']],
  laterne: (x, z) => [[x, 0, z, 0.3, 4.2, 0.3, 'x']],
  bank: (x, z) => [[x, 0, z, 2, 0.5, 0.6, 'x']],
  // München
  mariensaeule: (x, z) => [[x, 0, z, 5, 0.45, 5, 'stein'], [x, 0.45, z, 3.8, 0.45, 3.8, 'stein'], [x, 0.9, z, 2, 2.2, 2, 'x'], [x, 3.1, z, 0.9, 7, 0.9, 'x']],
  fischbrunnen: (x, z) => [[x, 0, z, 4.4, 0.95, 4.4, 'x'], [x, 0.95, z, 1.2, 2.4, 1.2, 'x']],
  maibaum: (x, z) => [[x, 0, z, 1.8, 0.5, 1.8, 'x'], [x, 0.5, z, 0.5, 13, 0.5, 'x']],
  biertisch: (x, z) => [[x, 0, z, 2.6, 0.85, 0.9, 'x'], [x, 0, z - 0.85, 2.6, 0.48, 0.4, 'x'], [x, 0, z + 0.85, 2.6, 0.48, 0.4, 'x']],
  kastanie: (x, z) => [[x, 0, z, 0.7, 3.4, 0.7, 'x']],
  stand: (x, z) => [[x, 0, z, 3.4, 2.7, 2.2, 'x']],
  schank: (x, z) => [[x, 0, z, 2.4, 2.9, 5, 'x']],
  loewe: (x, z) => [[x, 0, z, 1.3, 1, 2.4, 'x'], [x, 1, z, 0.8, 1.5, 1.9, 'x']],
  faesser: (x, z) => [[x, 0, z, 2.3, 1.15, 1.1, 'x'], [x, 1.15, z, 1.1, 1.05, 1.1, 'x']],
  // Berlin
  tor: (x, z) => [...[-9.7, -5.9, -2.1, 2.1, 5.9, 9.7].map(a => [x + a, 0, z, 1, 7.6, 5, 'x']), ...[-1, 1].map(s => [x + s * 12.6, 0, z, 4.8, 5.4, 5, 'x']), [x, 7.6, z, 21, 3.4, 5.6, 'x']],
  mauer: (x, z) => [[x, 0, z, 3.6, 3, 0.4, 'x'], [x, 0, z, 3.6, 0.35, 1.3, 'x']],
  mauerquer: (x, z) => [[x, 0, z, 0.4, 3, 3.6, 'x'], [x, 0, z, 1.3, 0.35, 3.6, 'x']],
  ampel: (x, z) => [[x, 0, z, 0.3, 3.4, 0.3, 'x']],
  baer: (x, z) => [[x, 0, z, 1.5, 0.5, 1.5, 'x'], [x, 0.5, z, 1.1, 2.1, 0.9, 'x']],
  linde: (x, z) => [[x, 0, z, 0.6, 3.4, 0.6, 'x']]
};
const dinge = [
  ['reiter', 0, -4], ['bus', -14.5, 13.2], ['auto', 17, 13.4, 0], ['auto', 13.5, 9.8, 1], ['auto', -9.5, 9.7, 2],
  ['bude', 18, -2.5], ['saeule', -12, 5], ['saeule', 8.5, 4.6], ['ubahn', -18, -3],
  ['laterne', -7.5, 6.8], ['laterne', 7.5, 6.8], ['laterne', -7.5, -15], ['laterne', 7.5, -15], ['laterne', 20.6, 6.8], ['laterne', -20.6, 6.8],
  ['bank', -5, 5.3], ['bank', 4, 5.3], ['bank', -14.5, -9.2], ['bank', 14.5, -9.2]
];
const charlottenburg = {
  id: 'charlottenburg', name: 'Charlottenburg', g: 22, dinge,
  boxen: [
    // Schlossgarten: Hecken links und rechts vom Hauptweg
    ...[-1, 1].flatMap(s => [[s * 10, 0, -13, 7, 1.15, 1, 'hecke'], [s * 13, 0, -7, 1, 1.15, 3.4, 'hecke'], [s * 8.5, 0, -6.6, 4.5, 1.15, 1, 'hecke'], [s * 5.6, 0, -17.5, 1.4, 2.4, 1.4, 'stein'], [s * 17.5, 0, -16.5, 1.2, 1.2, 1.2, 'kiste']]),
    [16.3, 0, -16.5, 1.2, 1.2, 1.2, 'kiste'], [17.5, 1.2, -16.5, 1.2, 1.2, 1.2, 'kiste'], [-16.5, 0, 2.6, 1.2, 1.2, 1.2, 'kiste'], [13, 0, 1.8, 3, 1.1, 1.1, 'topf'], [-8.5, 0, 0.4, 3, 1.1, 1.1, 'topf'],
    [15.5, 0, 18.5, 2.4, 1.2, 1.2, 'kiste'], [2, 0, 18.4, 3, 1.1, 1.1, 'topf'], [-14, 0, 18.4, 3, 1.1, 1.1, 'topf'],
    ...dinge.flatMap(([a, x, z]) => DING[a](x, z)), ...rand(22, 14)
  ],
  herzen: [[0, 0, -10], [-19, 0, 10], [8, 0, 12.5]],
  start: [[-18, 0, -18, -2.4], [18.5, 0, 18, 0.75], [18.5, 0, -12, 1.9], [-19, 0, 17.5, -0.75], [0, 0, 16.5, 0], [0, 0, -16, 3.14]]
};

// ---- München: im Norden das Neue Rathaus, in der Mitte die Mariensäule, im Süden der Biergarten ----
const dingeM = [
  ['mariensaeule', 0, -5], ['fischbrunnen', 10.5, -14], ['ubahn', -11.5, -14, 'Marienplatz'], ['maibaum', 0, 10.5],
  ['stand', -14, -4.5, 0], ['stand', 14, -5.5, 1], ['stand', -18.5, -10.5, 2], ['stand', 18.8, -10.5, 3], ['loewe', -7, 0.5, 0], ['loewe', 7, 0.5, 1],
  ['schank', -19.5, 12.5], ['faesser', -14.5, 18.6], ['faesser', 19.4, 12.4], ['faesser', 5.4, 18.6],
  ['biertisch', -6.5, 9], ['biertisch', 6.5, 9], ['biertisch', -7.5, 14.5], ['biertisch', 7.5, 14.5], ['biertisch', -13.5, 11.8], ['biertisch', 13.5, 11.8],
  ['kastanie', -10.5, 17.2, 0], ['kastanie', 10.5, 17.2, 0], ['kastanie', -16, 7.6, 0], ['kastanie', 16, 7.6, 0],
  ['laterne', -7.5, -10], ['laterne', 6.5, -10], ['laterne', -10.6, 2.5], ['laterne', 10.6, 2.5], ['bank', -3.6, -11.6], ['bank', 3.4, -11.6], ['bank', 0, 3]
];
const muenchen = {
  id: 'muenchen', name: 'München', g: 22, dinge: dingeM,
  boxen: [
    ...[-1, 1].flatMap(s => [[s * 5.4, 0, 5.8, 5, 1.15, 0.9, 'hecke'], [s * 13, 0, 5.4, 5, 1.15, 0.9, 'hecke'], [s * 5.2, 0, -5, 1.1, 1.1, 3, 'topf'], [s * 18.6, 0, -1.2, 1.2, 1.2, 1.2, 'kiste'], [s * 16.3, 0, -17.4, 1.2, 1.2, 1.2, 'kiste']]),
    [18.6, 1.2, -1.2, 1.2, 1.2, 1.2, 'kiste'], [-17.4, 0, -1.2, 1.2, 1.2, 1.2, 'kiste'], [-3.4, 0, -17.6, 3, 1.1, 1.1, 'topf'], [4.2, 0, -17.6, 3, 1.1, 1.1, 'topf'], [15.4, 0, 18.4, 2.4, 1.2, 1.2, 'kiste'],
    ...dingeM.flatMap(([a, x, z]) => DING[a](x, z)), ...rand(22, 14)
  ],
  herzen: [[0, 0, 7], [-19.5, 0, -6.5], [19.5, 0, 4]],
  start: [[-19, 0, -18.5, -2.4], [19.5, 0, 18.8, 0.75], [19.5, 0, -18.5, 2.4], [-19, 0, 18.8, -0.75], [0, 0, 17.5, 0], [0, 0, -19.5, 3.14]]
};

// ---- Berlin: im Norden der Tiergarten, davor das Brandenburger Tor, im Süden Unter den Linden ----
const dingeB = [
  ['tor', 0, -11], ['bus', 12.5, 13.6, 1], ['auto', -12.5, 13.4, 3], ['auto', 9, 10.2, 1], ['auto', -7.5, 10.2, 0],
  ['mauer', -11, -2.6, 0], ['mauer', 11, -1.6, 1], ['mauer', -4.4, 1.6, 2], ['mauer', 5, 2.4, 3], ['mauerquer', -16.6, 2.4, 4], ['mauerquer', 16.4, 4, 5], ['mauer', 0, -4.6, 6],
  ['baer', -6.4, -5.6, 0], ['baer', 6.4, -5.4, 1], ['bude', 19.2, -3.5], ['ubahn', -19, -5.5, 'Brandenburger Tor'], ['saeule', -10.8, 5.4], ['saeule', 10.4, 5.8],
  ['ampel', -2.9, 7.9, 0], ['ampel', 2.9, 7.9, 0], ['ampel', -2.9, 15.9, 1], ['ampel', 2.9, 15.9, 1],
  ['linde', -6.5, 17.4], ['linde', 6.5, 17.4], ['linde', -14, 17.4], ['linde', 14, 17.4],
  ['laterne', -8.2, -2.6], ['laterne', 8.2, -1.6], ['laterne', -5.4, 7.6], ['laterne', 5.6, 7.6], ['laterne', -4, -17.5], ['laterne', 4, -17.5], ['bank', -10, 7.4], ['bank', 1.2, 5.6], ['bank', -8.5, -15.6], ['bank', 8.5, -15.6]
];
const berlin = {
  id: 'berlin', name: 'Berlin', g: 22, dinge: dingeB,
  boxen: [
    ...[-1, 1].flatMap(s => [[s * 9.5, 0, -18.6, 5, 1.15, 1, 'hecke'], [s * 15, 0, -16.4, 1, 1.15, 3, 'hecke'], [s * 18.2, 0, -10.6, 1.2, 1.2, 1.2, 'kiste'], [s * 10.5, 0, 19.2, 3, 1.1, 1.1, 'topf']]),
    [-18.2, 1.2, -10.6, 1.2, 1.2, 1.2, 'kiste'], [19.4, 0, -10.6, 1.2, 1.2, 1.2, 'kiste'], [0, 0, 18.8, 3, 1.1, 1.1, 'topf'], [-19.4, 0, 5.6, 1.2, 1.2, 1.2, 'kiste'], [12.4, 0, 2.6, 1.2, 1.2, 1.2, 'kiste'], [-11, 0, 1.6, 1.2, 1.2, 1.2, 'kiste'],
    ...dingeB.flatMap(([a, x, z]) => DING[a](x, z)), ...rand(22, 14)
  ],
  herzen: [[0, 0, -11], [-19.5, 0, 10.5], [19.5, 0, 8]],
  start: [[-19, 0, -19, -2.4], [19.5, 0, 19, 0.75], [19, 0, -19, 2.4], [-19.5, 0, 19, -0.75], [0, 0, 16.6, 0], [0, 0, -19.5, 3.14]]
};
export const KARTEN = { charlottenburg, muenchen, berlin, park };
for (const k of Object.values(KARTEN)) { k.boxen = k.boxen.map(kasten); k.netze = {}; }

const trifft = (b, x, y, z, r, h) => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1 && y + h > b.y0 + 0.001 && y < b.y1 - 0.001;

/* p: { x, y, z, vy, boden, r?, h? }. Schiebt die Figur und lässt sie Stufen bis 0,55 m steigen. */
export function bewege(p, dx, dz, dt, K) {
  const r = p.r || RADIUS, h = p.h || HOEHE, stoesst = (x, y, z) => K.boxen.some(b => trifft(b, x, y, z, r, h));
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2));
  for (let i = 0; i < n; i++) for (const [a, b] of [[dx / n, 0], [0, dz / n]]) {
    if (!a && !b) continue;
    if (!stoesst(p.x + a, p.y, p.z + b)) { p.x += a; p.z += b; }
    else if (p.boden && !stoesst(p.x + a, p.y + 0.55, p.z + b)) { p.x += a; p.z += b; p.y += 0.55; p.vy = 0; }
  }
  p.vy -= 20 * dt;
  const y = p.y + p.vy * dt;
  let boden = 0;
  for (const b of K.boxen) if (trifft(b, p.x, y, p.z, r, h)) {
    if (p.vy <= 0 && p.y >= b.y1 - 0.6) boden = Math.max(boden, b.y1);
    else if (p.vy > 0) { p.vy = 0; return p; }
  }
  p.boden = y <= boden;
  p.y = p.boden ? boden : y;
  if (p.boden) p.vy = 0;
  return p;
}
/* Entfernung bis zur ersten Wand (höchstens max) */
export function strahl(o, r, K, max = 80) {
  let t = r[1] < 0 ? Math.min(max, -o[1] / r[1]) : max;
  for (const b of K.boxen) {
    let a = 0, e = t;
    for (const [q, d, l, h] of [[o[0], r[0], b.x0, b.x1], [o[1], r[1], b.y0, b.y1], [o[2], r[2], b.z0, b.z1]]) {
      if (Math.abs(d) < 1e-9) { if (q < l || q > h) { a = 1; e = 0; } continue; }
      const u = (l - q) / d, v = (h - q) / d;
      a = Math.max(a, Math.min(u, v)); e = Math.min(e, Math.max(u, v));
    }
    if (a <= e && a < t) t = a;
  }
  return t;
}
/* Trifft der Strahl die Figur bei [x,y,z]? mass = Größe der Figur, hoch < 1 = geduckt. Liefert { t, kopf } oder null. */
export function treffer(o, r, [x, y, z], mass = 1, hoch = 1) {
  let bester = null;
  for (const [y0, y1, w, kopf] of [[y, y + 1.25 * mass * hoch, 0.36 * mass, false], [y + 1.25 * mass * hoch, y + 1.85 * mass * hoch, 0.32 * mass, true]]) {
    let a = 0, e = 100;
    for (const [q, d, l, h] of [[o[0], r[0], x - w, x + w], [o[1], r[1], y0, y1], [o[2], r[2], z - w, z + w]]) {
      if (Math.abs(d) < 1e-9) { if (q < l || q > h) e = -1; continue; }
      const u = (l - q) / d, v = (h - q) / d;
      a = Math.max(a, Math.min(u, v)); e = Math.min(e, Math.max(u, v));
    }
    if (a <= e && (!bester || a < bester.t)) bester = { t: a, kopf };
  }
  return bester;
}
export const richtung = (yaw, pitch) => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
export function frei(a, b, K) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1;
  return strahl(a, d.map(v => v / l), K, l) >= l - 0.05;
}

/* Nächster Punkt auf dem Weg, über ein Raster mit 1 m Kantenlänge; r = Platzbedarf der Figur */
export function weg(von, nach, K, r = 0.42, hoehe = HOEHE) {
  const G = K.g, B = G * 2, m = v => Math.max(0, Math.min(B - 1, Math.floor(v + G))), ort = i => [(i % B) - G + 0.5, Math.floor(i / B) - G + 0.5];
  const zu = (K.netze[r] ||= Array.from({ length: B * B }, (_, i) => { const [x, z] = ort(i); return K.boxen.some(b => trifft(b, x, 0, z, r, hoehe)); }));
  const a = m(von[2]) * B + m(von[0]);
  let z = m(nach[2]) * B + m(nach[0]);
  if (zu[z]) { // Ziel steht auf einem Hindernis: nächstes freies Feld nehmen
    let n = 1e9; const [x, y] = ort(z);
    zu.forEach((v, i) => { if (v) return; const [p, q] = ort(i), d = (p - x) ** 2 + (q - y) ** 2; if (d < n) { n = d; z = i; } });
  }
  if (a === z) return null;
  const vor = new Map([[z, z]]), q = [z];
  for (let k = 0; k < q.length; k++) {
    const i = q[k], c = i % B;
    if (i === a) break;
    for (const j of [c ? i - 1 : -1, c < B - 1 ? i + 1 : -1, i - B, i + B])
      if (j >= 0 && j < B * B && !vor.has(j) && (!zu[j] || j === a)) { vor.set(j, i); q.push(j); }
  }
  const n = vor.get(a);
  return n === undefined ? null : ort(n);
}
