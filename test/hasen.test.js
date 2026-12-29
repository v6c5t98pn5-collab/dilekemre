/* Hasen retten: Maps erreichbar, Ablauf bis Gundi, Fäuste und Waffen, Computer spielen zu Ende */
import { test, expect } from 'bun:test';
import hasen, { GUNDI, WOLF } from '../regeln/hasen.js';
import { HASENKARTEN, karteOhne } from '../regeln/hasenkarten.js';
import { weg } from '../regeln/karten.js';
const geht = (K, von, nach, r) => { let p = [von[0], 0, von[2]]; for (let i = 0; i < 300; i++) { if (Math.hypot(p[0] - nach[0], p[2] - nach[2]) < 1.3) return true; const q = weg(p, nach, K, r); if (!q) return Math.hypot(p[0] - nach[0], p[2] - nach[2]) < 2; p = [q[0], 0, q[1]]; } return false; };
for (const K of Object.values(HASENKARTEN)) test(`${K.name}: Waffen und Herzen erreichbar, auch für Gundi`, () => { for (const [x, z] of [...K.waffen, ...K.herzen]) for (const r of [0.42, GUNDI.r + 0.1]) expect([x, z, r, geht(K, K.start[0], [x, 0, z], r)]).toEqual([x, z, r, true]); expect(karteOhne(K.id, [0]).boxen.length).toBeLessThan(K.boxen.length); });
test('Fäuste, Waffen vom Boden und unsinnige Eingaben', () => {
  const s = hasen.neu(1, Math.random, [], ['emre'], 'feld'), m = s.sp[0]; s.wolf = [{ id: 999, art: 'klein', p: [m.p[0], 0, m.p[2] - 1.5, 0], hp: 42, k: { x: 0, y: 0, z: 0, vy: 0, boden: true, r: 0.3, h: 1 }, cd: 9, zorn: 0, wer: 0 }]; m.p[3] = 0;
  const hau = () => { m.schuss = 0; hasen.zug(s, 0, { tu: 'schuss', w: 3, r: [0, -0.4, -1], t: [{ id: 999, n: 1 }] }); }; hau(); expect(s.wolf[0].hp).toBeLessThan(42); hau(); expect(s.wolf.length).toBe(0); expect(m.k).toBe(1);
  hasen.zug(s, 0, { tu: 'schuss', w: 0, r: [0, 0, -1], t: [] }); expect(m.mun).toEqual([0, 0, 0, 0, 0]); m.p = [...s.boden[0].p, 0, 0]; hasen.tick(s, 0.05, []); expect(m.mun[0]).toBeGreaterThan(20);
  for (const z of [{}, { tu: 'pos', p: [1] }, { tu: 'schuss' }, { tu: 'schuss', w: 0, r: [NaN, 0, 0] }, { tu: 'schuss', w: 9, r: [1, 0, 0], t: 'x' }, { tu: 'schuss', w: 3, r: [1, 0, 0], t: [null, { id: 'g', n: 3 }] }]) hasen.zug(s, 0, z);
});
test('Ohne Sieg über Gundi gewinnt niemand', () => { const s = hasen.neu(2, Math.random, [], [], 'lager'); s.sp[0].h = 30; s.zeit = 0.01; hasen.tick(s, 0.05, []); expect(hasen.ende(s).sieger).toEqual([]); });
for (const id of hasen.karten) test(`${HASENKARTEN[id].name}: Computer spielen zu Ende`, () => {
  for (const n of [1, 2, 4]) { const aus = []; for (let r = 0; r < 3; r++) { const s = hasen.neu(n, Math.random, [], ['emre', 'dilek', 'leon', 'aylin'], id), a = {}; let t = 0, gu = 0; while (!hasen.ende(s)) { hasen.tick(s, 0.05, [0, 1, 2, 3].slice(0, n)); for (const e of s.ev) { const q = e.e === 'tut' ? e.art : e.e; a[q] = (a[q] || 0) + 1; } if (s.gundi && !gu) gu = t; if (++t % 7 === 0) JSON.stringify(hasen.sicht(s)); s.ev = []; for (const w of s.wolf) expect(Number.isFinite(w.p[0])).toBe(true); expect(t).toBeLessThan(36000); }
    aus.push(`${s.aus.sieger.length ? 'Sieg' : 'verloren'} ${Math.round(t / 20)}s Gundi ab ${Math.round(gu / 20)}s Akt ${s.akt} Welle ${s.welle} ${s.gundi ? `${s.gundi.art} HP ${Math.round(s.gundi.hp)} Phase ${s.gundi.phase + 1}` : ''} Punkte [${s.sp.map(m => m.pkt)}] Perks [${s.sp.map(m => m.perks.length + '+' + m.pap)}] Hasen [${s.sp.map(m => m.h)}] gerissen ${s.weggefressen}` + (r ? '' : ' ' + JSON.stringify(a))); } console.log(id, n, aus.join('\n   ')); }
}, 180000);
