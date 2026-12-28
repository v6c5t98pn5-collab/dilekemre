/* Endboss Laida: alle zusammen gegen eine Riesin, die mit Schokolade wirft. */
import { KARTEN, bewege, frei, strahl, weg } from './karten.js';
import { ARSENAL, figurSicht, herzen, lenke, neuesLeben, position, rund, schuss, spielfigur } from './arena.js';

export const MASS = 2.2, LEBEN_TEAM = 3, FALL = 9;
const DAUER = 420, HP = [0, 2500, 3900, 5300, 6800];
const VORLAUF = { wurf: 0.5, faecher: 0.65, regen: 0.8, stampf: 0.8, kreis: 0.95, naschen: 2.6 };
const START = [[-3, 0, 17, 0], [5.5, 0, 17, 0], [-10.5, 0, 17.5, -0.3], [11, 0, 17, 0.4]];
const lebt = m => m.tot <= 0;

function verletzt(s, i, menge) {
  const m = s.sp[i];
  if (!lebt(m) || m.schutz > 0 || s.aus || s.boss.tot) return;
  m.hp = Math.max(0, m.hp - menge);
  s.ev.push({ e: 'treffer', von: -1, an: i, menge });
  if (m.hp > 0) return;
  m.t++; m.rest--; m.tot = m.rest > 0 ? 4 : 9999;
  s.ev.push({ e: 'tot', von: -1, an: i });
  if (s.sp.every(q => q.rest <= 0)) s.aus = { sieger: [] };
}
function getroffen(s, i, menge, kopf) {
  const b = s.boss;
  if (!menge || b.tot || s.aus) return;
  b.hp = Math.max(0, b.hp - menge); s.sp[i].k += menge;
  s.ev.push({ e: 'treffer', von: i, an: -1, menge, kopf });
  if (b.tut?.art === 'naschen' && (b.tut.n -= menge) <= 0) { b.tut = null; b.pause = 0.9; } // gestört, keine Heilung
  if (!b.hp) { b.tot = 2.5; b.tut = null; s.wurf = []; s.ev.push({ e: 'tot', von: i, an: -1 }); }
}
function wirf(s, ziel, dreh = 0) {
  const b = s.boss, w = b.p[3], c = Math.cos(w), n = Math.sin(w), o = [b.p[0] + c * 0.9 - n * 0.8, b.p[1] + 3.1, b.p[2] - n * 0.9 - c * 0.8];
  const z = [ziel.p[0], ziel.p[1] + 1, ziel.p[2]], ab = Math.hypot(z[0] - o[0], z[2] - o[2]) || 1, t = Math.max(0.35, ab / (15.5 + b.phase * 2.5));
  const x = z[0] + ziel.v[0] * t * 0.45 - o[0], y = z[2] + ziel.v[1] * t * 0.45 - o[2], C = Math.cos(dreh), S = Math.sin(dreh);
  s.wurf.push({ id: ++s.nr, p: o, v: [(x * C - y * S) / t, (z[1] - o[1]) / t + FALL * t / 2, (x * S + y * C) / t], t: 0 });
}
const TUN = {
  wurf(s, z) { wirf(s, z); },
  faecher(s, z) { for (const d of s.boss.phase > 1 ? [-0.4, -0.2, 0, 0.2, 0.4] : [-0.22, 0, 0.22]) wirf(s, z, d); },
  regen(s) {
    const G = KARTEN[s.karte].g - 1, rein = v => Math.max(-G, Math.min(G, v));
    for (const m of s.sp) if (lebt(m)) for (let k = 0; k < 7 + s.boss.phase; k++) {
      const w = Math.random() * 6.3, r = k ? 1.5 + Math.random() * 4 : 0;
      s.wurf.push({ id: ++s.nr, p: [rein(m.p[0] + Math.cos(w) * r), 15 + k * 1.6, rein(m.p[2] + Math.sin(w) * r)], v: [0, -3, 0], t: 0, regen: 1 });
    }
  },
  stampf(s) {
    const b = s.boss;
    s.ev.push({ e: 'stampf', p: rund(b.p.slice(0, 3)) });
    s.sp.forEach((m, i) => { if (Math.hypot(m.p[0] - b.p[0], m.p[2] - b.p[2]) < 6.2 && m.p[1] < b.p[1] + 0.4) verletzt(s, i, 31); }); // wer springt, bleibt heil
  },
  /* Schokolade in alle Richtungen */
  kreis(s) { const b = s.boss, n = 12 + b.phase * 2; for (let i = 0; i < n; i++) { const w = i / n * 6.283 + b.p[3]; s.wurf.push({ id: ++s.nr, p: [b.p[0] + Math.sin(w), b.p[1] + 1.6, b.p[2] + Math.cos(w)], v: [Math.sin(w) * 11, 3.2, Math.cos(w) * 11], t: 0 }); } },
  /* Wer sie nicht stört, sieht zu, wie sie sich mit Schokolade heilt */
  naschen(s) { const b = s.boss; b.hp = Math.min(b.max, Math.round(b.hp + b.max * 0.1)); }
};
function laida(s, dt) {
  const b = s.boss, K = KARTEN[s.karte], da = s.sp.filter(lebt);
  b.phase = b.hp > b.max * 0.66 ? 0 : b.hp > b.max * 0.33 ? 1 : 2;
  if (b.phase > b.genascht && !b.tut) { b.genascht = b.phase; b.tut = { art: 'naschen', t: VORLAUF.naschen, n: b.max * 0.03 }; s.ev.push({ e: 'laida', art: 'naschen' }); }
  if (!da.length || (b.ruhe -= dt) > 0) return;
  const ab = m => Math.hypot(m.p[0] - b.p[0], m.p[2] - b.p[2]);
  if ((b.wechsel -= dt) <= 0 || !b.ziel || !lebt(b.ziel)) { b.wechsel = 5; b.ziel = da[Math.floor(Math.random() * da.length)]; }
  const z = b.ziel, k = b.k, dx = z.p[0] - k.x, dz = z.p[2] - k.z, weit = Math.hypot(dx, dz) || 0.01;
  const sieht = frei([k.x, k.y + 3.1, k.z], [z.p[0], z.p[1] + 1.4, z.p[2]], K);
  let vx = 0, vz = 0;
  if (!b.tut) {
    if (!sieht || weit > 9) {
      if ((b.neu -= dt) <= 0) { b.neu = 0.3; b.punkt = weg([k.x, 0, k.z], z.p, K, 0.85, 3.8); }
      if (b.punkt) { const x = b.punkt[0] - k.x, y = b.punkt[1] - k.z, l = Math.hypot(x, y) || 1; vx = x / l; vz = y / l; }
    } else if (weit > 3) { vx = (dx * 0.5 - dz * b.um * 0.6) / weit; vz = (dz * 0.5 + dx * b.um * 0.6) / weit; }
  }
  const tempo = 2.5 + b.phase * 0.8, soll = Math.atan2(-dx, -dz), d = Math.atan2(Math.sin(soll - b.p[3]), Math.cos(soll - b.p[3]));
  bewege(k, vx * tempo * dt, vz * tempo * dt, dt, K);
  b.p = [k.x, k.y, k.z, b.p[3] + Math.max(-3.5 * dt, Math.min(3.5 * dt, d)), 0];
  if (b.tut) {
    if ((b.tut.t -= dt) > 0) return;
    TUN[b.tut.art](s, z); b.tut = null; b.pause = [1.15, 0.9, 0.68][b.phase] / (1 + (s.sp.length - 1) * 0.12); b.um = Math.random() < 0.5 ? -1 : 1;
  } else if ((b.pause -= dt) <= 0) {
    const w = Math.random();
    let art = null;
    if (Math.min(...da.map(ab)) < 5 && w < 0.6) art = 'stampf';
    else if (b.phase > 0 && Math.random() < 0.2) art = 'kreis';
    else if (b.phase > 0 && w > (b.phase > 1 ? 0.65 : 0.82)) art = 'regen';
    else if (sieht) art = b.phase > 0 && w > 0.35 ? 'faecher' : 'wurf';
    if (art) { b.tut = { art, t: VORLAUF[art] }; s.ev.push({ e: 'laida', art }); }
  }
}
function fliegen(s, dt) {
  const K = KARTEN[s.karte];
  s.wurf = s.wurf.filter(w => {
    const v = w.v, l = Math.hypot(...v) * dt || 0.001, r = v.map(q => q * dt / l), wand = strahl(w.p, r, K, l);
    for (const f of [0.33, 0.67, 1]) {
      const p = w.p.map((q, k) => q + r[k] * l * f);
      const i = s.sp.findIndex(m => lebt(m) && Math.hypot(m.p[0] - p[0], m.p[2] - p[2]) < 0.6 && p[1] > m.p[1] - 0.2 && p[1] < m.p[1] + 2);
      if (i >= 0 && l * f <= wand + 0.3) { verletzt(s, i, 22); return false; }
    }
    if (wand < l) return false;
    w.p = w.p.map((q, k) => q + v[k] * dt); v[1] -= FALL * dt; w.t += dt;
    return w.t < 6;
  });
}

export default {
  id: 'boss', min: 1, max: 4, takt: 50, karten: ['charlottenburg'],
  neu(n, rnd, namen, figs, karte = 'charlottenburg') {
    const p = [0, 0, -12, 3.14, 0];
    return {
      karte, waffen: Array.from({ length: n }, (_, i) => ARSENAL[figs?.[i]] || ARSENAL.emre), zeit: DAUER, ev: [], herz: KARTEN[karte].herzen.map(() => 0), aus: null, nr: 0, wurf: [],
      sp: Array.from({ length: n }, (_, i) => ({ ...spielfigur(START[i]), rest: LEBEN_TEAM, v: [0, 0], alt: null })),
      boss: { p, hp: HP[n], max: HP[n], tot: 0, phase: 0, genascht: 0, tut: null, ruhe: 3.5, pause: 0.5, wechsel: 0, ziel: null, neu: 0, um: 1, k: { x: p[0], y: 0, z: p[2], vy: 0, boden: true, r: 0.8, h: 3.8 } }
    };
  },
  dran: () => [],
  pause: () => 0,
  zug(s, i, z) {
    if (s.aus) return;
    if (z.tu === 'pos') position(s, i, z);
    if (z.tu === 'schuss') getroffen(s, i, schuss(s, i, z, s.boss, MASS), !!z.kopf);
  },
  tick(s, dt, bots) {
    if (s.aus) return;
    const b = s.boss;
    if (b.tot) { if ((b.tot -= dt) <= 0) s.aus = { sieger: s.sp.map((_, i) => i) }; return; }
    if ((s.zeit -= dt) <= 0) { s.zeit = 0; s.aus = { sieger: [] }; return; }
    s.sp.forEach((m, i) => {
      m.schuss -= dt; m.schutz = Math.max(0, m.schutz - dt);
      if (m.tot > 0) { if (m.rest > 0 && (m.tot -= dt) <= 0) { neuesLeben(m, START[i]); m.schutz = 2.5; m.alt = null; } return; }
      herzen(s, m, i);
      if (bots.includes(i)) lenke(s, i, dt, b, MASS, n => getroffen(s, i, n, false));
      if (m.alt) m.v = [0, 2].map((a, k) => m.v[k] * 0.7 + Math.max(-7, Math.min(7, (m.p[a] - m.alt[a]) / dt)) * 0.3);
      m.alt = m.p;
    });
    s.herz.forEach((h, k) => { if (h > 0) s.herz[k] = h - dt; });
    laida(s, dt); fliegen(s, dt);
  },
  ende: s => s.aus,
  sicht: s => ({
    zeit: Math.ceil(s.zeit), herz: s.herz.map(h => h <= 0), ev: s.ev, sp: s.sp.map(m => ({ ...figurSicht(m), rest: m.rest })),
    boss: { p: rund(s.boss.p), hp: s.boss.hp, max: s.boss.max, phase: s.boss.phase, tut: s.boss.tut?.art || null, tot: s.boss.tot > 0 || s.boss.hp <= 0 },
    wurf: s.wurf.map(w => [w.id, ...rund(w.p), ...rund(w.v), w.regen || 0])
  })
};
