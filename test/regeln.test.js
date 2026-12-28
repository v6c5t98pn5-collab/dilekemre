/* Lässt den Computer alle Spiele gegen sich selbst zu Ende spielen: bun test */
import { test, expect } from 'bun:test';
import { SPIELE } from '../regeln/alle.js';
import { felder, gueltig, zufall } from '../regeln/schiffe.js';
import { Raum } from '../regeln/raum.js';

for (const g of Object.values(SPIELE)) if (!g.takt && g.id !== 'flug') for (let n = g.min; n <= g.max; n++)
  test(`${g.id} zu ${n}`, () => {
    for (let k = 0; k < (g.id === 'okey' ? 2 : g.id === 'viergewinnt' ? 4 : 40); k++) {
      const s = g.neu(n, Math.random, ['A', 'B', 'C', 'D'].slice(0, n));
      let z = 0;
      while (!g.ende(s)) {
        if (++z > 20000) throw new Error('kein Ende');
        const d = g.dran(s);
        for (let i = 0; i < n; i++) JSON.stringify(g.sicht(s, i));
        if (g.auto?.(s)) g.weiter(s);
        else { expect(d.length).toBeGreaterThan(0); g.zug(s, d[0], g.bot(s, d[0])); }
        if (g.id === 'uno') expect(s.hand.flat().length + s.stapel.length + s.ablage.length + 1).toBe(108);
        if (g.id === 'mensch') for (const f of s.fig) { const u = f.filter(p => p >= 0); expect(new Set(u).size).toBe(u.length); }
      }
      for (const i of g.ende(s).sieger) expect(i).toBeLessThan(n);
    }
  }, 60000);

test('arena: zwei Computer', () => {
  const g = SPIELE.arena, s = g.neu();
  let bewegt = 0;
  while (!g.ende(s)) { const v = s.sp[0].p; g.tick(s, 0.05, [0, 1]); bewegt += Math.hypot(s.sp[0].p[0] - v[0], s.sp[0].p[2] - v[2]) > 0.05; s.ev = []; }
  console.log('Arena', s.sp.map(m => m.k), 'Restzeit', Math.round(s.zeit), 'Schritte bewegt', bewegt);
  expect(s.sp[0].k + s.sp[1].k).toBeGreaterThan(3);
});
test('schiffe: Aufstellung', () => { for (let i = 0; i < 200; i++) { const f = zufall(); expect(gueltig(f)).toBe(true); expect(new Set(f.flatMap(felder)).size).toBe(17); } });
test('uno: fremde Handkarten bleiben geheim', () => {
  const g = SPIELE.uno, s = g.neu(2, Math.random);
  const v = g.sicht(s, 0);
  expect(v.hand).toBe(s.hand[0]); expect(JSON.stringify(v)).not.toContain(JSON.stringify(s.hand[1]));
});
test('raum: beitreten, gehen, Computer übernimmt', async () => {
  const a = [], b = []; let zu = false;
  const r = new Raum({ code: 'TEST', spiel: 'viergewinnt', leer: () => { zu = true; } });
  r.rein('a', { name: 'A', fig: 'dilek' }, m => a.push(m)); r.rein('b', { name: 'A', fig: 'emre' }, m => b.push(m));
  expect(r.plaetze[1].name).toBe('A 2');
  expect(() => r.nachricht('b', { t: 'start' })).toThrow();
  r.nachricht('a', { t: 'start' });
  expect(b.at(-1).t).toBe('stand');
  const d = r.s.dran; expect(() => r.nachricht(d ? 'a' : 'b', { t: 'zug', z: { c: 1 } })).toThrow('noch nicht dran');
  r.nachricht(d ? 'b' : 'a', { t: 'zug', z: { c: 1 } }); expect(r.s.f[1]).toBe(d);
  r.raus('b'); expect(r.plaetze[1].bot).toBe(true);
  r.raus('a'); expect(zu).toBe(true);
});
