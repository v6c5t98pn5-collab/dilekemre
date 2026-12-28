/* 3D-Arena: Karte, Bewegung, Waffen, Ablauf und Computergegner.
   Einheiten in Metern, y zeigt nach oben, Blickrichtung bei yaw 0 ist -z. */
import { nein } from './hilfe.js';

export const GROESSE = 18, RADIUS = 0.35, HOEHE = 1.75, AUGE = 1.5, LEBEN = 100, ZIEL = 10, DAUER = 300;
/* Jede Figur hat drei eigene Waffen: 0 schnell, 1 nah, 2 weit. Der Schaden pro Sekunde ist ähnlich, das Gefühl verschieden. */
const w = (name, schaden, takt, magazin, laden, kugeln, streu, zoom, farbe, auto = false) => ({ name, schaden, takt, magazin, laden, kugeln, streu, zoom, farbe, auto });
export const ARSENAL = {
  dilek: [w('Federsturm', 9, 0.095, 36, 1.4, 1, 0.022, 1.25, '#ffd93b', true), w('Körnerflinte', 13, 0.8, 6, 1.9, 7, 0.075, 1.15, '#ffb84a'), w('Himmelsbogen', 62, 1.05, 6, 2, 1, 0.002, 2.8, '#6fe3ff')],
  emre: [w('Waldläufer', 13, 0.15, 28, 1.6, 1, 0.015, 1.4, '#7dff9b', true), w('Donnerbüchse', 19, 1, 4, 2.1, 6, 0.09, 1.1, '#ff9d2e'), w('Falkenauge', 80, 1.4, 5, 2.3, 1, 0.0015, 3.6, '#5dff8f')],
  mira: [w('Rubinlaser', 6, 0.07, 50, 1.7, 1, 0.012, 1.3, '#ff4d6d', true), w('Kirschkracher', 9, 0.6, 8, 1.8, 8, 0.08, 1.15, '#ff6a7a'), w('Skorpion', 70, 1.2, 5, 2.1, 1, 0.002, 3.2, '#ff3d5e')],
  leon: [w('Frostgewehr', 17, 0.2, 22, 1.5, 1, 0.01, 1.5, '#8fe3ff', true), w('Schneekanone', 11, 0.7, 7, 1.9, 7, 0.07, 1.15, '#e2f8ff'), w('Eiszapfen', 88, 1.6, 4, 2.4, 1, 0.0015, 3.4, '#a8ecff')],
  aylin: [w('Zauberstab', 21, 0.26, 18, 1.3, 1, 0.006, 1.4, '#c79bff', true), w('Sternenregen', 8, 0.75, 6, 1.8, 11, 0.095, 1.1, '#ffe56b'), w('Mondstrahl', 55, 0.9, 7, 2, 1, 0.003, 2.6, '#cfd9ff')],
  kaan: [w('Turbo-Dreher', 7, 0.08, 45, 1.9, 1, 0.028, 1.2, '#5dffe6', true), w('Bassbox', 15, 0.9, 5, 2, 7, 0.085, 1.1, '#ffd33d'), w('Hai-Harpune', 75, 1.3, 5, 2.2, 1, 0.002, 3, '#7fd0ff')]
};

// [x, Unterkante, z, Breite, Höhe, Tiefe, Muster]; die Karte ist punktsymmetrisch.
const halb = [
  [-9, 0, -9, 5, 3, 1, 'ziegel'], [-11, 0, -7, 1, 3, 3, 'ziegel'],
  [-4, 0, -12, 3, 1.2, 1.2, 'kiste'], [-3.4, 1.2, -12, 1.2, 1.2, 1.2, 'kiste'],
  [4, 0, -10, 1.2, 1.2, 1.2, 'kiste'], [9, 0, -12, 1, 2.6, 5, 'ziegel'],
  [12.5, 0, -7, 4, 1.1, 1, 'hecke'], [6, 0, -5, 4, 2.4, 1, 'stein'],
  [-14, 0, -1.5, 3, 1.1, 1, 'hecke'], [-7, 0, -2.5, 1.2, 1.2, 1.2, 'kiste'],
  // Treppe auf das Podest in der Mitte
  [0, 0, -4.75, 3, 0.5, 0.9, 'stein'], [0, 0, -3.85, 3, 1, 0.9, 'stein'],
  [14.5, 0, -14, 1.2, 1.2, 1.2, 'kiste'], [-15, 0, -14, 2.4, 1.2, 1.2, 'kiste']
];
const kasten = ([x, y, z, w, h, d, m]) => ({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2, m });
export const KARTE = [
  ...halb.map(kasten), ...halb.map(([x, y, z, ...r]) => kasten([-x, y, -z, ...r])),
  kasten([0, 0, 0, 5, 1.5, 6.8, 'stein']),
  kasten([-1.9, 1.5, 0, 0.8, 1, 2.4, 'hecke']), kasten([1.9, 1.5, 0, 0.8, 1, 2.4, 'hecke']),
  kasten([0, 0, -GROESSE - 0.5, 38, 5, 1, 'rand']), kasten([0, 0, GROESSE + 0.5, 38, 5, 1, 'rand']),
  kasten([-GROESSE - 0.5, 0, 0, 1, 5, 38, 'rand']), kasten([GROESSE + 0.5, 0, 0, 1, 5, 38, 'rand'])
];
export const HERZEN = [[0, 1.5, 0], [-15.5, 0, 8], [15.5, 0, -8]];
const START = [[-15, 0, -11, -1.75], [15, 0, 11, 1.4], [15, 0, -11.5, 2.4], [-15, 0, 11.5, -0.75], [0, 0, -15.5, 3.14], [0, 0, 15.5, 0]];

const trifft = (b, x, y, z, r = RADIUS) => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1 && y + HOEHE > b.y0 + 0.001 && y < b.y1 - 0.001;
const stoesst = (x, y, z) => KARTE.some(b => trifft(b, x, y, z));

/* p: { x, y, z, vy, boden }. Schiebt die Figur und lässt sie Stufen bis 0,55 m steigen. */
export function bewege(p, dx, dz, dt) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2));
  for (let i = 0; i < n; i++) for (const [a, b] of [[dx / n, 0], [0, dz / n]]) {
    if (!a && !b) continue;
    if (!stoesst(p.x + a, p.y, p.z + b)) { p.x += a; p.z += b; }
    else if (p.boden && !stoesst(p.x + a, p.y + 0.55, p.z + b)) { p.x += a; p.z += b; p.y += 0.55; p.vy = 0; }
  }
  p.vy -= 20 * dt;
  const y = p.y + p.vy * dt;
  let boden = 0;
  for (const b of KARTE) if (trifft(b, p.x, y, p.z)) {
    if (p.vy <= 0 && p.y >= b.y1 - 0.6) boden = Math.max(boden, b.y1);
    else if (p.vy > 0) { p.vy = 0; return p; }
  }
  p.boden = y <= boden;
  p.y = p.boden ? boden : y;
  if (p.boden) p.vy = 0;
  return p;
}
/* Entfernung bis zur ersten Wand (höchstens max) */
export function strahl(o, r, max = 80) {
  let t = r[1] < 0 ? Math.min(max, -o[1] / r[1]) : max;
  for (const b of KARTE) {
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
/* Trifft der Strahl die Figur bei [x,y,z]? Liefert { t, kopf } oder null. */
export function treffer(o, r, [x, y, z]) {
  let bester = null;
  for (const [y0, y1, w, kopf] of [[y, y + 1.25, 0.36, false], [y + 1.25, y + 1.85, 0.32, true]]) {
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
const auge = s => [s.p[0], s.p[1] + AUGE, s.p[2]];
export function frei(a, b) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1;
  return strahl(a, d.map(v => v / l), l) >= l - 0.05;
}

// ---- Wege für den Computergegner: ein Raster mit 1 m Kantenlänge ----
const B = GROESSE * 2, zelle = (x, z) => Math.floor(z + GROESSE) * B + Math.floor(x + GROESSE);
const zu = Array.from({ length: B * B }, (_, i) => {
  const x = (i % B) - GROESSE + 0.5, z = Math.floor(i / B) - GROESSE + 0.5;
  return KARTE.some(b => trifft(b, x, 0, z, 0.42));
});
function weg(von, nach) {
  const a = zelle(von[0], von[2]);
  let z = zelle(nach[0], nach[2]);
  const vor = new Map([[z, z]]), q = [z];
  for (let k = 0; k < q.length; k++) {
    const i = q[k];
    if (i === a) break;
    const c = i % B;
    for (const j of [c ? i - 1 : -1, c < B - 1 ? i + 1 : -1, i - B, i + B])
      if (j >= 0 && j < B * B && !vor.has(j) && (!zu[j] || j === a)) { vor.set(j, i); q.push(j); }
  }
  const n = vor.get(a);
  return n === undefined ? null : [(n % B) - GROESSE + 0.5, Math.floor(n / B) - GROESSE + 0.5];
}

function geboren(s, i) {
  const m = s.sp[i], g = s.sp[1 - i];
  const ab = v => (g ? Math.hypot(v[0] - g.p[0], v[2] - g.p[2]) : 0);
  const orte = START.slice().sort((a, b) => ab(b) - ab(a)).slice(0, 3);
  const o = m.leben ? orte[Math.floor(Math.random() * orte.length)] : START[i];
  Object.assign(m, { p: [...o, 0], hp: LEBEN, tot: 0, schutz: 1.5, leben: m.leben + 1, k3: null });
}
function schaden(s, von, an, menge, kopf) {
  const g = s.sp[an];
  if (g.tot > 0 || g.schutz > 0 || s.aus) return;
  g.hp = Math.max(0, g.hp - menge);
  s.ev.push({ e: 'treffer', von, an, menge, kopf });
  if (g.hp > 0) return;
  g.tot = 3; g.t++; s.sp[von].k++;
  s.ev.push({ e: 'tot', von, an, kopf });
  if (s.sp[von].k >= ZIEL) s.aus = { sieger: [von] };
}
const zahl = (x, m = 1000) => (Number.isFinite(x) && Math.abs(x) <= m ? x : nein('Ungültig.'));

export default {
  id: 'arena', min: 2, max: 2, takt: 50,
  neu(n, rnd, namen, figs = ['dilek', 'emre']) {
    const s = { waffen: figs.map(f => ARSENAL[f] || ARSENAL.emre), zeit: DAUER, sp: [], ev: [], herz: HERZEN.map(() => 0), aus: null };
    for (let i = 0; i < 2; i++) s.sp.push({ p: [...START[i], 0], hp: LEBEN, w: 0, k: 0, t: 0, tot: 0, schutz: 0, leben: 0, schuss: 0 });
    s.sp.forEach((_, i) => geboren(s, i));
    s.sp.forEach(m => { m.schutz = 4; });
    return s;
  },
  dran: () => [],
  pause: () => 0,
  zug(s, i, z) {
    const m = s.sp[i];
    if (s.aus) return;
    if (z.tu === 'pos') {
      if (m.tot > 0 || z.l !== m.leben || !Array.isArray(z.p)) return;
      const p = [0, 1, 2, 3, 4].map(k => zahl(z.p[k]));
      p[0] = Math.max(-GROESSE, Math.min(GROESSE, p[0])); p[2] = Math.max(-GROESSE, Math.min(GROESSE, p[2])); p[1] = Math.max(0, Math.min(8, p[1]));
      m.p = p; m.w = s.waffen[i][z.w] ? z.w : 0;
      return;
    }
    if (z.tu !== 'schuss' || m.tot > 0) return;
    const w = s.waffen[i][z.w];
    if (!w || m.schuss > w.takt * 0.35) return;
    m.schuss = Math.max(0, m.schuss) + w.takt * 0.9; m.schutz = 0;
    const r = [0, 1, 2].map(k => zahl(z.r?.[k], 1.01)), l = Math.hypot(...r) || 1, o = auge(m);
    r.forEach((v, k) => { r[k] = v / l; });
    s.ev.push({ e: 'schuss', i, w: z.w, r, d: strahl(o, r) });
    const g = s.sp[1 - i], n = Math.min(w.kugeln, Math.max(0, z.n | 0));
    if (!n) return;
    // Der Schütze meldet den Treffer; hier wird geprüft, ob er möglich war.
    const mitte = [g.p[0], g.p[1] + 1, g.p[2]], v = mitte.map((q, k) => q - o[k]), t = v[0] * r[0] + v[1] * r[1] + v[2] * r[2];
    if (t < -1 || Math.hypot(...v.map((q, k) => q - r[k] * t)) > 2.4) return;
    if (!frei(o, mitte) && !frei(o, [g.p[0], g.p[1] + 1.6, g.p[2]])) return;
    schaden(s, i, 1 - i, Math.round(w.schaden * n * (z.kopf ? 1.6 : 1)), !!z.kopf);
  },
  /* 20-mal pro Sekunde; bots = Plätze, die der Computer steuert */
  tick(s, dt, bots) {
    if (s.aus) return;
    s.zeit = Math.max(0, s.zeit - dt);
    if (!s.zeit) {
      const [a, b] = s.sp;
      s.aus = { sieger: a.k === b.k ? [] : [a.k > b.k ? 0 : 1] };
      return;
    }
    s.sp.forEach((m, i) => {
      m.schuss -= dt; m.schutz = Math.max(0, m.schutz - dt);
      if (m.tot > 0) { m.tot -= dt; if (m.tot <= 0) geboren(s, i); return; }
      HERZEN.forEach((h, k) => {
        if (s.herz[k] <= 0 && m.hp < LEBEN && Math.hypot(h[0] - m.p[0], h[1] - m.p[1], h[2] - m.p[2]) < 1.2) {
          m.hp = Math.min(LEBEN, m.hp + 40); s.herz[k] = 18; s.ev.push({ e: 'herz', i });
        }
      });
      if (bots.includes(i)) this.lenke(s, i, dt);
    });
    s.herz.forEach((h, k) => { if (h > 0) s.herz[k] = h - dt; });
  },
  lenke(s, i, dt) {
    const m = s.sp[i], g = s.sp[1 - i];
    const k = (m.k3 ||= { x: m.p[0], y: m.p[1], z: m.p[2], vy: 0, boden: true, yaw: m.p[3], ziel: null, neu: 0, seit: 0, um: 1, wann: 0, wahl: 0 });
    const da = g.tot <= 0 && frei(auge(m), [g.p[0], g.p[1] + 1.4, g.p[2]]);
    const dx = g.p[0] - k.x, dz = g.p[2] - k.z, ab = Math.hypot(dx, dz);
    k.seit = da ? k.seit + dt : 0;
    if ((k.wann -= dt) <= 0) { k.wann = 0.6 + Math.random(); k.um = Math.random() < 0.5 ? -1 : 1; k.sprung = Math.random() < 0.25; }
    if (da) k.wahl = ab < 6 ? 1 : ab > 17 ? 2 : 0;
    m.w = k.wahl;
    let vx = 0, vz = 0, pitch = 0, soll = k.yaw;
    if (da) {
      const vor = ab > 11 ? 0.7 : ab < 4 ? -0.6 : 0.1;
      vx = (dx * vor - dz * k.um * 0.8) / ab; vz = (dz * vor + dx * k.um * 0.8) / ab;
      soll = Math.atan2(-dx, -dz); pitch = Math.atan2(g.p[1] + 1 - m.p[1] - AUGE, ab);
      k.ziel = [g.p[0], 0, g.p[2]];
    } else {
      if ((k.neu -= dt) <= 0) {
        k.neu = 0.25;
        if (!k.ziel || Math.hypot(k.ziel[0] - k.x, k.ziel[2] - k.z) < 1.5) {
          const h = m.hp < 50 ? [1, 2].find(q => s.herz[q] <= 0) : undefined;
          k.ziel = h ? HERZEN[h] : Math.random() < 0.6 ? [g.p[0], 0, g.p[2]] : START[Math.floor(Math.random() * START.length)];
        }
        k.punkt = weg([k.x, 0, k.z], k.ziel);
        if (!k.punkt) k.ziel = null;
      }
      if (k.punkt) { const a = k.punkt[0] - k.x, b = k.punkt[1] - k.z, l = Math.hypot(a, b); if (l > 0.1) { vx = a / l; vz = b / l; soll = Math.atan2(-vx, -vz); } else k.neu = 0; }
    }
    const dreh = Math.atan2(Math.sin(soll - k.yaw), Math.cos(soll - k.yaw));
    k.yaw += Math.max(-5 * dt, Math.min(5 * dt, dreh));
    if (k.sprung && k.boden && da) { k.vy = 7; k.boden = false; k.sprung = false; }
    bewege(k, vx * 4.2 * dt, vz * 4.2 * dt, dt);
    m.p = [k.x, k.y, k.z, k.yaw, pitch];
    if (da && k.seit > 0.55 && Math.abs(dreh) < 0.25 && m.schuss <= 0) {
      const w = s.waffen[i][m.w], quote = Math.max(0.12, 0.5 - ab * 0.017);
      m.schuss = w.takt * (w.auto ? 1.7 : 1.5); m.schutz = 0;
      const hit = Math.random() < quote, st = hit ? 0.01 : 0.07;
      const r = richtung(k.yaw + dreh + (Math.random() - 0.5) * st, pitch + (Math.random() - 0.5) * st);
      s.ev.push({ e: 'schuss', i, w: m.w, r, d: strahl(auge(m), r) });
      if (hit) schaden(s, i, 1 - i, Math.round(w.schaden * (w.kugeln > 1 ? 1 + Math.floor(Math.random() * w.kugeln * 0.45) : m.w === 2 ? 0.6 : 0.8)), false);
    }
  },
  ende: s => s.aus,
  sicht: s => ({
    zeit: Math.ceil(s.zeit), herz: s.herz.map(h => h <= 0), ev: s.ev,
    sp: s.sp.map(m => ({ p: m.p.map(v => Math.round(v * 1000) / 1000), hp: m.hp, w: m.w, k: m.k, t: m.t, tot: Math.max(0, m.tot), sch: m.schutz > 0, l: m.leben }))
  })
};
