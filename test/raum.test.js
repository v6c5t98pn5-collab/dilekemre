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

test('Geteiltes Bild: Fernseher zieht für die Spieler, Handys schicken Finger, Spiel lässt sich wechseln', async () => {
  const p = { tv: [], a: [], b: [] }, r = new Raum({ code: 'TVTV', spiel: 'hotel' });
  r.fernseher('tv', m => p.tv.push(m));
  r.rein('a', { name: 'A', fig: 'emre' }, m => p.a.push(m)); r.rein('b', { name: 'B', fig: 'dilek' }, m => p.b.push(m));
  r.nachricht('tv', { t: 'spiel', spiel: 'arena' }); expect(r.spiel).toBe('arena'); expect(r.plaetze.length).toBe(2);
  r.nachricht('a', { t: 'spiel', spiel: 'uno' }); expect(r.spiel).toBe('arena'); // nur der Fernseher darf wechseln
  r.nachricht('tv', { t: 'spiel', spiel: 'gibtsnicht' }); expect(r.spiel).toBe('arena');
  r.nachricht('tv', { t: 'spiel', spiel: 'hotel' }); r.nachricht('tv', { t: 'bot', n: 1 }); expect(r.plaetze.length).toBe(2); // im Hotel gibt es keine Helfer
  r.nachricht('tv', { t: 'start' });
  const st = p.tv.findLast(m => m.t === 'stand'); expect(st.vs.length).toBe(2);
  p.tv.length = p.a.length = p.b.length = 0; await Bun.sleep(600);
  expect(p.a.filter(m => m.t === 'stand').length).toBeLessThan(p.tv.filter(m => m.t === 'stand').length / 5);
  r.nachricht('a', { t: 'fern', d: [['r', 1, 'lauf']] }); expect(p.tv.at(-1)).toEqual({ t: 'fern', i: 0, d: [['r', 1, 'lauf']] });
  r.nachricht('tv', { t: 'pad', i: 1, d: { s: {} } }); expect(p.b.at(-1)).toEqual({ t: 'pad', d: { s: {} } });
  const [x, y] = r.s.sp[1].p; r.nachricht('tv', { t: 'zug', i: 1, z: { tu: 'pos', l: r.s.sp[1].l, p: [x, y, 1, 0, 1], d: true } }); expect(r.s.sp[1].p[2]).toBe(1);
  r.nachricht('tv', { t: 'zug', i: 7, z: { tu: 'pos' } }); r.nachricht('tv', { t: 'pad', i: 9, d: {} }); // gibt es nicht: passiert nichts
  r.raus('tv');
});
test('Ohne geteiltes Bild darf der Fernseher nicht mitspielen', () => {
  const r = new Raum({ code: 'TVTV', spiel: 'viergewinnt' }); r.fernseher('tv', () => {}); r.rein('a', { name: 'A', fig: 'emre' }, () => {}); r.rein('b', { name: 'B', fig: 'dilek' }, () => {});
  r.nachricht('tv', { t: 'start' }); r.nachricht('tv', { t: 'zug', i: 0, z: { c: 1 } }); expect(r.s.f.every(f => f === null)).toBe(true); r.raus('tv');
});
