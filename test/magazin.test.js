/* Magazine, Nachladen, Schussfolge und Ducken: Der Server prüft alles, das Handy rechnet nur voraus */
import { test, expect } from 'bun:test';
import arena, { ARSENAL } from '../regeln/arena.js';
import boss from '../regeln/boss.js';
import hasen from '../regeln/hasen.js';
import { AUGE, KARTEN, frei, treffer } from '../regeln/karten.js';
import { AUGE_DUCK, DUCK, haltung } from '../regeln/magazin.js';

const G = { arena: () => arena.neu(2, Math.random, [], ['emre', 'dilek'], 'park'), boss: () => boss.neu(1, Math.random, [], ['emre'], 'berlin') }, R = { arena, boss };
const oben = [0, 1, 0], peng = (g, s, w = 0) => g.zug(s, 0, { tu: 'schuss', w, r: oben, n: 0, t: [] }), zaehl = s => s.ev.filter(e => e.e === 'schuss' && e.i === 0).length;

for (const k of ['arena', 'boss']) test(`${k}: Magazin leert sich, lädt von selbst nach und schießt solange nicht`, () => {
  const g = R[k], s = G[k](), m = s.sp[0], W = ARSENAL.emre[0]; s.ev = [];
  for (let i = 0; i < W.magazin; i++) { m.schuss = 0; peng(g, s); } expect(zaehl(s)).toBe(W.magazin); expect(m.mag[0]).toBe(0); expect(m.lad.w).toBe(0);
  m.schuss = 0; peng(g, s); expect(zaehl(s)).toBe(W.magazin); expect(g.sicht(s).sp[0].lad).toBe(1);
  for (let t = 0; t < W.laden + 0.1; t += 0.05) { m.hp = 100; m.schutz = 1; g.tick(s, 0.05, []); } expect(m.mag[0]).toBe(W.magazin); expect(m.lad).toBe(null); s.ev = []; peng(g, s); expect(zaehl(s)).toBe(1); expect(g.sicht(s).sp[0].mag[0]).toBe(W.magazin - 1);
});
test('Nachladen auf Knopfdruck; Waffenwechsel bricht ab; volles Magazin lädt nicht', () => {
  const s = G.arena(), m = s.sp[0]; arena.zug(s, 0, { tu: 'lad', w: 0 }); expect(m.lad).toBe(null); peng(arena, s); arena.zug(s, 0, { tu: 'lad', w: 0 }); expect(m.lad.w).toBe(0);
  arena.zug(s, 0, { tu: 'pos', l: m.leben, w: 1, h: 0, p: [...m.p.slice(0, 4), 0] }); expect(m.lad).toBe(null); for (let i = 0; i < 60; i++) arena.tick(s, 0.05, []); expect(m.mag[0]).toBe(ARSENAL.emre[0].magazin - 1);
});
test('niemand schießt schneller als seine Waffe oder am Magazin vorbei, auch bei gebündelten Nachrichten', () => {
  for (const fig in ARSENAL) for (const w of [0, 1, 2]) {
    const s = arena.neu(2, Math.random, [], [fig, 'emre'], 'park'), W = ARSENAL[fig][w]; s.ev = []; s.sp[1].schutz = 99; const T = 12;
    for (let t = 0; t < T; t += 0.05) { for (let i = 0; i < 20; i++) peng(arena, s, w); arena.tick(s, 0.05, []); }
    const runde = (W.magazin - 1) * W.takt * 0.9 - W.takt * 0.55 + W.laden - 0.25, hoechst = (Math.floor(T / runde) + 1) * W.magazin; expect(zaehl(s)).toBeLessThanOrEqual(Math.min(hoechst, Math.ceil(T / (W.takt * 0.9)) + 3)); expect(zaehl(s)).toBeGreaterThan(3);
  }
});
test('ehrliches Handy: jeder Schuss zählt, auch wenn Nachrichten schwankend spät ankommen', () => {
  for (const w of [0, 1, 2]) {
    const s = G.arena(), W = ARSENAL.emre[w], post = []; s.ev = []; let mag = W.magazin, bereit = 0, lad = 0, n = 0, zuletzt = 0; const senden = (t, z) => { zuletzt = Math.max(zuletzt, t + 0.04 + Math.random() * 0.12); post.push([zuletzt, z]); };
    for (let t = 0; t < 20; t += 0.01) {
      if (lad && t >= lad) { lad = 0; mag = W.magazin; } if (!lad && t >= bereit && t < 19) { mag--; n++; bereit = t + W.takt; senden(t, { tu: 'schuss', w, r: oben, n: 0 }); if (!mag) { lad = t + W.laden; senden(t, { tu: 'lad', w }); } }
      while (post.length && post[0][0] <= t) arena.zug(s, 0, post.shift()[1]); if (Math.round(t * 100) % 5 === 0) arena.tick(s, 0.05, []);
    }
    expect(zaehl(s) / n).toBeGreaterThan(0.97);
  }
});
test('Hasen: Magazin und Tasche; aufheben, nachladen, Munition geht nie ins Minus', () => {
  const s = hasen.neu(1, Math.random, [], ['emre'], 'feld'), m = s.sp[0], W = ARSENAL.emre, b = s.boden.find(q => q.w === 1); m.schutz = 999; peng(hasen, s, 1); expect(m.mag).toEqual([0, 0, 0, 0, 0]);
  m.p = [...b.p, 0, 0]; hasen.tick(s, 0.05, []); expect(m.mag[1]).toBe(W[1].magazin); expect(m.mun[1]).toBe(W[1].magazin * 2); s.ev = []; let n = 0;
  for (let t = 0; t < 90; t += 0.05) { m.p = [20, 0, 20, 0, 0]; b.weg = 9; s.wolf = []; s.pause = 9; m.schuss = 0; peng(hasen, s, 1); hasen.tick(s, 0.05, []); n += zaehl(s); s.ev = []; expect(m.mag[1] + m.mun[1]).toBeGreaterThanOrEqual(0); } expect(n).toBe(W[1].magazin * 3); expect(m.mun[1]).toBe(0); expect(m.lad).toBe(null);
  hasen.zug(s, 0, { tu: 'schuss', w: 3, r: [0, 0, -1], t: [] }); expect(s.ev.some(e => e.e === 'faust')).toBe(true);
});
test('Ducken: kleinere Figur, hinter Hecke und Kiste geschützt, tieferes Auge', () => {
  const K = KARTEN.park, kiste = K.boxen.find(b => b.m === 'kiste' && b.y0 === 0 && !K.boxen.some(q => q !== b && q.y0 > 0 && q.x0 < b.x1 && q.x1 > b.x0 && q.z0 < b.z1 && q.z1 > b.z0) && Math.abs(b.x0) < 10); expect(kiste).toBeTruthy();
  const x = (kiste.x0 + kiste.x1) / 2, s = G.arena(), [a, g] = s.sp; let da = 0; g.schutz = 0; a.p = [x, 0, kiste.z0 - 5, Math.PI, 0]; g.p = [x, 0, kiste.z1 + 0.5, 0, 0]; if (!frei([x, 1.5, a.p[2]], [x, 1.6, g.p[2]], K)) return expect('Testplatz verdeckt').toBe('');
  const los = (hal, y) => { g.hal = hal; g.hp = 100; a.schuss = 0; a.mag = [9, 9, 9]; const r = [0, y - AUGE, g.p[2] - a.p[2]].map((q, _, l) => q / Math.hypot(...l)); arena.zug(s, 0, { tu: 'schuss', w: 0, r, n: 1 }); return g.hp; }; expect(los(0, 1.6)).toBeLessThan(100); expect(los(1, 0.8)).toBe(100);
  const r = [0, 0, 1]; expect(treffer([0, 1.5, -5], r, [0, 0, 0], 1, 1)).toBeTruthy(); expect(treffer([0, 1.5, -5], r, [0, 0, 0], 1, DUCK)).toBe(null); expect(DUCK * 1.85).toBeLessThan(1.2); expect(AUGE_DUCK).toBeLessThan(AUGE);
  for (const h of [undefined, null, -1, 8, 1.5, 'x', {}, NaN]) expect(haltung(h)).toBe(0);
});
test('Computer laden nach und ducken sich manchmal', () => {
  for (const [g, s] of [[arena, arena.neu(2, Math.random, [], ['emre', 'leon'], 'park')], [hasen, hasen.neu(2, Math.random, [], ['emre', 'leon'], 'feld')]]) { let lad = 0, duck = 0, n = 0; for (; n < 4000 && !g.ende(s); n++) { g.tick(s, 0.05, [0, 1]); for (const m of g.sicht(s).sp) { lad += m.lad; duck += m.hal & 1; } s.ev = []; for (const m of s.sp) expect(Math.min(...m.mag)).toBeGreaterThanOrEqual(0); } expect(lad).toBeGreaterThan(20); expect(duck).toBeGreaterThan(20); expect(duck).toBeLessThan(n); }
});
