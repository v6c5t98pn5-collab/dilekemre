/* Hasen retten: Maps erreichbar, Ablauf bis Gundi, Fäuste und Waffen, Computer spielen zu Ende */
import { test, expect } from 'bun:test';
import hasen, { GUNDI, WOLF } from '../regeln/hasen.js';
import { HASENKARTEN, karteOhne } from '../regeln/hasenkarten.js';
import { EXTRA } from '../regeln/hasenextra.js';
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
test('Perks, Kiste und Schmiede: nur am Automaten, nur mit genug Punkten, Perks einmal', () => {
  for (const id of hasen.karten) { const K = HASENKARTEN[id]; expect(K.stationen.length).toBe(8); const s = hasen.neu(1, Math.random, [], ['emre'], id), m = s.sp[0], hin = k => { m.p = [K.stationen[k][0] - Math.sin(K.stationen[k][2]) * 1.6, 0, K.stationen[k][1] - Math.cos(K.stationen[k][2]) * 1.6, 0, 0]; }, kauf = k => hasen.zug(s, 0, { tu: 'kauf', k });
    hin(0); kauf(0); expect(m.perks).toEqual([]); m.pkt = 900; hin(1); kauf(0); expect(m.pkt).toBe(900); hin(0); kauf(0); expect(m.perks).toEqual(['herz']); expect(m.pkt).toBe(0); expect(m.max).toBe(160); m.pkt = 9000; kauf(0); expect(m.pkt).toBe(9000);
    hin(6); kauf(6); expect(m.extra).toBeGreaterThanOrEqual(0); expect(m.mag[4]).toBe(s.waffen[0][4].magazin); hin(7); kauf(7); kauf(7); kauf(7); expect(m.pap).toBe(2); for (const k of [-1, 99, 0.5, '1', null]) kauf(k); expect(JSON.stringify(hasen.sicht(s)).length).toBeGreaterThan(100); }
});
test('Sonderwaffen: Explosion, Blitz und Eis wirken', () => {
  for (const x of [0, 3, 4]) { const s = hasen.neu(1, Math.random, [], ['emre'], 'feld'), m = s.sp[0]; m.p = [0, 0, 8.6, 0, 0]; s.waffen[0][4] = EXTRA[x]; m.extra = x; m.mag[4] = 5; s.wolf = [0, 1, 2].map(i => ({ id: 900 + i, art: 'alpha', p: [i * 1.4, 0, 4, 0], hp: 420, k: { x: 0, y: 0, z: 4, vy: 0, boden: true, r: 0.3, h: 1 }, cd: 9, zorn: 0, wer: 0 })); hasen.zug(s, 0, { tu: 'schuss', w: 4, r: [0, 0, -1], t: [{ id: 900, n: 1 }] }); expect(m.mag[4]).toBe(4); expect(s.wolf[0].hp).toBeLessThan(420); expect(s.wolf[1].hp < 420).toBe(x !== 4); expect(s.wolf[0].eis > 0).toBe(x === 4); }
});
test('Sirto und sein Rudel bleiben immer innerhalb der Map', () => {
  for (const id of hasen.karten) for (const phase of [0, 2, 3, 4]) { const K = HASENKARTEN[id], s = hasen.neu(2, Math.random, [], [], id); s.akt = 2; s.welle = 6; s.wolf = []; s.kommt = []; s.pause = 0.01; for (let i = 0; i < 3; i++) hasen.tick(s, 0.05, []); s.gundi.neu = 0; s.gundi.phase = phase; const ecke = [[23.5, 23.5], [-23.5, 23.5], [0, -23.8]];
    for (let t = 0; t < 1600; t++) { s.sp.forEach((m, i) => { const [x, z] = ecke[(i + Math.floor(t / 500)) % 3]; m.hp = m.max; m.p = [x, 0, z, 0, 0]; }); s.gundi.hp = s.gundi.max; s.zeit = 500; if (t % 300 === 299) { s.wolf = []; s.kommt = []; s.gundi.bild = s.gundi.ruf = 0; } hasen.tick(s, 0.05, []); s.ev = []; for (const w of [s.gundi, ...s.wolf]) { expect(Math.abs(w.p[0])).toBeLessThan(K.g); expect(Math.abs(w.p[2])).toBeLessThan(K.g); } } }
});
test('Nach Gundi klaut Sirto den Hasen, dann kommen Rudel 4 bis 6; Sirtos fünf Phasen lassen sich nicht überspringen', () => {
  const s = hasen.neu(1, Math.random, [], ['emre'], 'lager'), m = s.sp[0], G = () => s.gundi, ruhe = () => { m.hp = m.max; m.tot = 0; s.wolf = []; s.kommt = []; }, hau = () => { m.schuss = 0; m.p = [G().p[0], 0, G().p[2] + 1.6, 0, 0]; hasen.zug(s, 0, { tu: 'schuss', w: 3, r: [0, 0, -1], t: [{ id: 'g', n: 1 }] }); };
  s.welle = 3; s.pause = 0.01; ruhe(); for (let i = 0; i < 3 && !G(); i++) hasen.tick(s, 0.05, []); expect(G().art).toBe('gundi'); G().neu = 0; G().tut = null; G().hp = 1; hau(); expect(s.zwischen).toBeGreaterThan(15); expect(hasen.sicht(s).zwischen).toBe(1); const pkt = m.pkt; expect(pkt).toBeGreaterThan(0);
  for (let t = 0; t < 23; t += 0.05) hasen.tick(s, 0.05, []); expect(s.akt).toBe(2); expect(s.gundi).toBe(null); expect(hasen.ende(s)).toBeFalsy(); for (let t = 0; t < 12 && s.welle < 4; t += 0.05) { hasen.tick(s, 0.05, []); m.hp = m.max; } expect(s.welle).toBe(4); expect([...s.kommt, ...s.wolf.map(w => w.art)]).toContain('schatten');
  s.welle = 6; s.pause = 0.01; ruhe(); for (let i = 0; i < 3 && !G(); i++) hasen.tick(s, 0.05, []); expect(G().art).toBe('sirto'); G().neu = 0;
  for (let f = 0; f < 5; f++) { expect(G().phase).toBe(f); G().tut = null; G().schild = false; G().hp = G().max * (1 - (f + 1) / 5) + 1; s.kraft.sofort = 9; hau(); } expect(!!G().tot).toBe(true); expect(s.ende).toBeGreaterThan(20); for (let t = 0; t < 30; t += 0.05) hasen.tick(s, 0.05, []); expect(hasen.ende(s).sieger).toEqual([0]);
});
for (const id of hasen.karten) test(`${HASENKARTEN[id].name}: Computer spielen zu Ende`, () => {
  for (const n of [1, 2, 4]) { const aus = []; for (let r = 0; r < 3; r++) { const s = hasen.neu(n, Math.random, [], ['emre', 'dilek', 'leon', 'aylin'], id), a = {}; let t = 0, gu = 0; while (!hasen.ende(s)) { hasen.tick(s, 0.05, [0, 1, 2, 3].slice(0, n)); for (const e of s.ev) { const q = e.e === 'tut' ? e.art : e.e; a[q] = (a[q] || 0) + 1; } if (s.gundi && !gu) gu = t; if (++t % 7 === 0) JSON.stringify(hasen.sicht(s)); s.ev = []; for (const w of s.wolf) expect(Number.isFinite(w.p[0])).toBe(true); expect(t).toBeLessThan(36000); }
    aus.push(`${s.aus.sieger.length ? 'Sieg' : 'verloren'} ${Math.round(t / 20)}s Gundi ab ${Math.round(gu / 20)}s Akt ${s.akt} Welle ${s.welle} ${s.gundi ? `${s.gundi.art} HP ${Math.round(s.gundi.hp)} Phase ${s.gundi.phase + 1}` : ''} Punkte [${s.sp.map(m => m.pkt)}] Perks [${s.sp.map(m => m.perks.length + '+' + m.pap)}] Hasen [${s.sp.map(m => m.h)}] gerissen ${s.weggefressen}` + (r ? '' : ' ' + JSON.stringify(a))); } console.log(id, n, aus.join('\n   ')); }
}, 180000);
