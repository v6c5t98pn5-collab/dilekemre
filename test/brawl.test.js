import { expect, test } from 'bun:test';
import g, { ANGRIFF, BUEHNEN, FINISHER, KAEMPFER, SPEZIAL, T, WAFFEN, angriff } from '../regeln/brawl.js';
import kinotoene from '../spiele/kinotoene.js';

const figs = Object.keys(KAEMPFER);
const start = (fig, karte = 'schloss') => { const s = g.neu(2, Math.random, [], [fig, 'dilek'], karte); s.warte = 0; for (const f of s.sp) f.schutz = 0; s.nachschub = 1e9; return s; };
const druecke = (s, i, k, n) => { g.zug(s, i, { tu: 'k', k }); for (let j = 0; j < n; j++) g.schritt(s, []); g.zug(s, i, { tu: 'k', k: 0 }); };

test('jede Figur hat drei Spezialattacken und zwei Waffen', () => {
  for (const f of figs) { expect(Object.keys(SPEZIAL[f])).toEqual(['ns', 'ss', 'ds']); expect(WAFFEN[f].length).toBe(2); for (const n of Object.keys(ANGRIFF)) for (const w of [0, 1, 2, 3]) { const m = angriff(f, n, w); expect(m.vor).toBeGreaterThan(1); expect(m.b || m.schuss).toBeTruthy(); } }
});
test('jede Spezialattacke trifft einen Gegner in der Nähe', () => {
  for (const f of figs) for (const [n, k, dx, dy] of [['ns', T.stark, 14, f === 'kaan' ? -150 : -70], ['ss', T.stark | T.rechts, 120, 0], ['ds', T.stark | T.runter, 80, 0]]) {
    const s = start(f); Object.assign(s.sp[0], { x: -60, r: 1 }); let hit = false;
    g.zug(s, 0, { tu: 'k', k });
    for (let i = 0; i < 70 && !hit; i++) { if (i === 2) g.zug(s, 0, { tu: 'k', k: 0 }); Object.assign(s.sp[1], { x: -60 + dx, y: dy, vx: 0, vy: 0 }); g.schritt(s, []); hit = s.ev.some(e => e.e === 'hit' && e.art === n); }
    expect(`${f} ${n} ${hit}`).toBe(`${f} ${n} true`);
  }
});
test('Übung: keine Leben verlieren, Uhr steht, Computer steht still', () => {
  const s = start('emre', 'uebung'), x = s.sp[1].x; for (let i = 0; i < 600; i++) g.schritt(s, [1]); expect(s.sp[1].x).toBe(x);
  s.sp[1].x = 5000; for (let i = 0; i < 400; i++) g.schritt(s, [1]); expect(s.sp[1].leben).toBe(3); expect(s.aus).toBe(null); expect(Math.abs(s.sp[1].x)).toBeLessThan(400); expect(g.sicht(s).zeit).toBe(300);
});
test('Bombe explodiert und trifft', () => {
  const s = start('emre'); Object.assign(s.sp[0], { waffe: 3, x: -100, r: 1 }); s.sp[1].x = 60; druecke(s, 0, T.leicht, 90); expect(s.ev.some(e => e.e === 'bumm')).toBe(true); expect(s.sp[1].dmg).toBeGreaterThan(15); expect(s.sp[0].waffe).toBe(0);
});
test('tödliche Spezialattacke löst den Finisher aus, danach fehlt ein Leben', () => {
  const s = start('emre'); Object.assign(s.sp[0], { x: 0, r: 1 }); Object.assign(s.sp[1], { x: 30, dmg: 390 }); druecke(s, 0, T.stark, 60); expect(s.kino?.von).toBe(0); for (let i = 0; i < 340; i++) g.schritt(s, []); expect(s.kino).toBe(null); expect(s.sp[1].leben).toBe(2);
});
test('jede Spezialattacke löst ihren eigenen Finisher aus, auch in der Ansicht für später Dazugekommene', () => {
  const richtung = { ns: 0, ss: T.rechts, ds: T.runter };
  for (const f of figs) {
    expect(Object.values(FINISHER[f]).sort()).toEqual([0, 1, 2]);
    for (const [art, k] of Object.entries(richtung)) {
      let s; for (let x = 20; x <= 200 && !s?.kino; x += 15) { s = start(f); Object.assign(s.sp[0], { x: 0, r: 1 }); Object.assign(s.sp[1], { x, dmg: 390 }); g.zug(s, 0, { tu: 'k', k: T.stark | k }); for (let j = 0; j < 90 && !s.kino; j++) g.schritt(s, []); }
      expect([f, art, s.kino?.art, s.kino?.nr]).toEqual([f, art, art, FINISHER[f][art]]); expect(g.sicht(s).kino.nr).toBe(FINISHER[f][art]); expect(s.ev.find(e => e.e === 'kino').nr).toBe(FINISHER[f][art]);
    }
  }
});
test('zu jedem neuen Finisher gibt es einen Ton, der in die 5,5 Sekunden passt', () => {
  const namen = figs.flatMap(f => [`kino_${f}_1`, `kino_${f}_2`]).sort(); let ende = 0, n = 0;
  const merk = (t, d, ...z) => { n++; expect([t, d, ...z].every(Number.isFinite)).toBe(true); expect(t).toBeGreaterThanOrEqual(0); ende = Math.max(ende, t + d); };
  const toene = kinotoene({ pieps: (f, t, d, art = 'sine', l = 0.12, bis = f) => { merk(t, d, f, l, bis); expect(Math.min(f, bis)).toBeGreaterThan(0); expect(['sine', 'triangle', 'square', 'sawtooth']).toContain(art); }, rausch: (d, f, l, t = 0) => merk(t, d, f, l), schlag: (t, l = 0.3) => merk(t, 0.1, l), knall: t => merk(t, 0.3), akkord: (t, noten, d = 0.55) => merk(t, d, ...noten) });
  expect(Object.keys(toene).sort()).toEqual(namen); for (const name of namen) { ende = n = 0; toene[name](); expect(n).toBeGreaterThan(20); expect(ende).toBeLessThan(6); }
});
test('alle Bühnen: Computer spielen zu Ende', () => {
  for (const k of Object.keys(BUEHNEN).filter(k => k !== 'uebung')) { const s = g.neu(4, Math.random, [], ['emre', 'leon', 'aylin', 'kaan'], k); let n = 0; while (!s.aus && n++ < 40000) { g.schritt(s, [0, 1, 2, 3]); s.ev = []; } expect(s.aus?.sieger.length).toBeGreaterThan(0); }
});
