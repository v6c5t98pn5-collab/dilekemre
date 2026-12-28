/* Räume mit Fernseher: Der Bildschirm belegt keinen Platz. */
import { test, expect } from 'bun:test';
import { SPIELE } from '../regeln/alle.js';
import { Raum } from '../regeln/raum.js';

const auf = () => {
  const p = { tv: [], a: [], b: [] }, r = new Raum({ code: 'TVTV', spiel: 'brawl', leer: () => { p.zu = true; } });
  r.fernseher('tv', m => p.tv.push(m));
  for (const k of ['a', 'b']) r.rein(k, { name: k, fig: 'dilek' }, m => p[k].push(JSON.parse(JSON.stringify(m))));
  return [r, p];
};
test('fernseher: kein Platz, darf starten, bekommt den Stand', async () => {
  const [r, p] = auf();
  expect(r.plaetze.length).toBe(2);
  expect(p.tv.findLast(m => m.t === 'raum')).toMatchObject({ ich: -1, tv: true });
  expect(p.a.findLast(m => m.t === 'raum')).toMatchObject({ ich: 0, tv: true });
  expect(() => r.nachricht('b', { t: 'start' })).toThrow();
  r.nachricht('tv', { t: 'zug', z: {} }); r.nachricht('tv', { t: 'start' });
  expect(r.status).toBe('spiel');
  p.tv.length = p.a.length = 0; await Bun.sleep(400);
  const n = p.a.filter(m => m.t === 'stand').length;
  expect(n).toBeGreaterThan(5); expect(n).toBeLessThan(400 / SPIELE.brawl.takt / (SPIELE.brawl.jede || 1) + 3);
  expect(p.tv.filter(m => m.t === 'stand').length).toBe(n);
  r.raus('tv'); expect(p.zu).toBe(true); expect(p.a.at(-1).t).toBe('zu');
});
test('fernseher: bleibt in der Lobby, wenn alle Handys gehen', () => {
  const [r, p] = auf();
  r.nachricht('a', { t: 'start' }); r.raus('a'); expect(r.status).toBe('spiel'); r.raus('b');
  expect([r.status, r.plaetze.length, !!p.zu]).toEqual(['warten', 0, false]);
  expect(() => r.nachricht('tv', { t: 'start' })).toThrow('Handy');
  r.getrennt('tv'); expect(!!p.zu).toBe(false); r.rein('tv', {}, m => p.tv.push(m)); expect(r.tv.da).toBe(true);
  expect(r.plaetze.length).toBe(0); r.raus('tv'); expect(p.zu).toBe(true);
});
test('ereignisse kommen trotz jede genau einmal an', async () => {
  const alt = SPIELE.arena.jede; SPIELE.arena.jede = 3;
  const da = [], r = new Raum({ code: 'EVEV', spiel: 'arena' });
  r.rein('a', { name: 'a', fig: 'emre' }, m => da.push(JSON.parse(JSON.stringify(m)))); r.starten();
  for (let i = 0; i < 5; i++) { r.s.ev.push({ e: 'probe', i }); if (i === 2) r.allen(); await Bun.sleep(70); }
  await Bun.sleep(200); r.schliessen(); SPIELE.arena.jede = alt;
  expect(da.filter(m => m.t === 'stand').flatMap(m => m.v.ev).filter(e => e.e === 'probe').map(e => e.i)).toEqual([0, 1, 2, 3, 4]);
});
