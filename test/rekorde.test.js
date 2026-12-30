/* Bestenlisten: was zählt, Reihenfolge, Speicher, Meldung aus dem Raum */
import { test, expect } from 'bun:test';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { SPIELE } from '../regeln/alle.js';
import { Raum } from '../regeln/raum.js';
import { ergebnis, gueltig, listen, wertText } from '../regeln/rekorde.js';
import { Rekorde } from '../server/rekorde.js';
const datei = () => mkdtempSync(tmpdir() + '/rek-') + '/unter/rekorde.json';

test('jedes Spiel hat eine Liste, und ein frisches Spiel ergibt noch nichts', () => {
  for (const [k, g] of Object.entries(SPIELE)) {
    expect(listen(k).length).toBeGreaterThan(0);
    const n = Math.max(g.min, 1), karte = g.karten?.[0], s = g.neu(n, Math.random, Array(n).fill('A'), ['dilek', 'emre', 'mira', 'kaan'].slice(0, n), karte, Array(n).fill(0));
    expect(ergebnis(k, karte, s, 0)).toBe(null);
  }
});
test('Unmögliches wird abgelehnt', () => {
  for (const [s, k, w] of [['constructor', null, 1], ['huepf', null, 1.5], ['huepf', null, 99999], ['huepf', null, NaN], ['uno', null, 7], ['hotel', 'gibtsnicht', 300], ['wald', 'wald', 3], ['brawl', 'uebung', 1]]) expect(gueltig(s, k, w)).toBe(false);
  expect(gueltig('hotel', 'normal', 300.5)).toBe(true);
});
test('Weite: nur besser zählt, Zeit: kürzer ist besser, Siege zählen zusammen', () => {
  const r = new Rekorde(null);
  expect(r.trage('a', 'Emre', 'emre', 'huepf', null, 30)).toMatchObject({ neu: true, platz: 1, alt: null });
  expect(r.trage('a', 'Emre', 'emre', 'huepf', null, 20)).toMatchObject({ neu: false, best: 30 });
  expect(r.trage('b', 'Dilek', 'dilek', 'huepf', null, 31)).toMatchObject({ platz: 1, von: 2 });
  r.trage('a', 'Emre', 'emre', 'wald', 'wald', 200); r.trage('b', 'Dilek', 'dilek', 'wald', 'wald', 150.5); r.trage('b', 'Dilek', 'dilek', 'wald', 'wald', 180);
  expect(r.liste('a', 'wald', 'wald').l.map(z => [z.name, z.w])).toEqual([['Dilek', 150.5], ['Emre', 200]]);
  expect(r.liste('a', 'wald', 'friedhof').l).toEqual([]);
  r.trage('a', 'Emre', 'emre', 'uno', null, 1); expect(r.trage('a', 'Emre', 'emre', 'uno', null, 1)).toMatchObject({ best: 2, neu: true });
  r.profil('a', 'Emre der Große', 'kaan'); expect(r.liste('b', 'uno').l[0]).toEqual({ p: 1, name: 'Emre der Große', fig: 'kaan', w: 2 });
  expect(r.alle('a').alle.length).toBe(Object.keys(SPIELE).flatMap(listen).length);
  expect(wertText('wald', 150.5)).toBe('2:30,5'); expect(wertText('wald', 59.96)).toBe('1:00,0'); expect(wertText('huepf', 1)).toBe('1 Reihe');
});
test('Speicher: übersteht einen Neustart, enthält keinen Schlüssel, kaputte Datei geht nicht verloren', () => {
  const d = datei(), key = 'f'.repeat(32), a = new Rekorde(d); a.trage(key, 'Emre', 'emre', 'flug', null, 12); a.sichern();
  expect(readFileSync(d, 'utf8')).not.toContain(key);
  const b = new Rekorde(d); expect(b.liste(key, 'flug').ich).toMatchObject({ w: 12, p: 1 });
  writeFileSync(d, '{kaputt'); const c = new Rekorde(d); expect(c.liste(key, 'flug').ich.w).toBe(12);
  expect(readdirSync(d.replace('/rekorde.json', '')).some(f => f.includes('kaputt'))).toBe(true);
});
test('Raum meldet Menschen am Ende und beim Gehen, den Computer nie', () => {
  const da = [], r = new Raum({ code: 'X', spiel: 'flug', rekord: (p, ...e) => da.push([p.key, ...e]) });
  r.rein('a', { name: 'a', fig: 'dilek' }, () => {}); r.rein('b', { name: 'b', fig: 'emre' }, () => {}); r.botDazu(); r.starten();
  r.s.pkt = [7, 9, 3]; r.raus('b'); expect(da).toEqual([['b', 'flug', undefined, 9]]);
  r.s.weg = [true, true, true]; r.schluss(); expect(da.slice(1)).toEqual([['a', 'flug', undefined, 7]]);
  r.raus('a'); expect(da.length).toBe(2);
});
test('Siege: nur der Sieger, kein Punkt bei Unentschieden', () => {
  expect(ergebnis('uno', undefined, {}, 0, [0])).toBe(1); expect(ergebnis('uno', undefined, {}, 1, [0])).toBe(null); expect(ergebnis('uno', undefined, {}, 0)).toBe(null);
  expect(ergebnis('memory', undefined, {}, 0, [0, 1])).toBe(null);
});
