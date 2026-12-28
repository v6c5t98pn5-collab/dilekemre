/* Maps der 3D-Arena: freie Startplätze, alles erreichbar, Computer spielen überall zu Ende */
import { test, expect } from 'bun:test';
import arena from '../regeln/arena.js';
import boss from '../regeln/boss.js';
import { AUGE, HOEHE, KARTEN, RADIUS, bewege, frei } from '../regeln/karten.js';

const passt = (K, x, z, r = RADIUS) => !K.boxen.some(b => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1 && b.y0 < HOEHE && b.y1 > 0);
test('arena und boss bieten nur Maps mit Namen an', () => { for (const k of [...arena.karten, ...boss.karten]) expect(KARTEN[k].name).toBeTruthy(); expect(arena.karten).toEqual(expect.arrayContaining(['muenchen', 'berlin', 'park', 'charlottenburg'])); });

for (const K of Object.values(KARTEN)) {
  test(`${K.name}: Startplätze haben Platz und liegen verteilt`, () => {
    for (const o of K.start) { expect([...o, passt(K, o[0], o[2], 0.7)]).toEqual([...o, true]); for (const q of K.start) if (q !== o) expect(Math.hypot(o[0] - q[0], o[2] - q[2])).toBeGreaterThan(12); }
    const [a, b] = K.start.map(o => [o[0], AUGE, o[2]]); if (K.id !== 'charlottenburg') expect(frei(a, b, K)).toBe(false); // zu Beginn sieht man sich nicht
  });
  test(`${K.name}: jede freie Stelle ist zu Fuß erreichbar`, () => {
    const S = 0.25, n = Math.round(K.g * 2 / S), ort = i => i * S - K.g + S / 2, offen = new Uint8Array(n * n), da = new Uint8Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) offen[j * n + i] = passt(K, ort(i), ort(j));
    const feld = o => Math.floor((o[2] + K.g) / S) * n + Math.floor((o[0] + K.g) / S), q = [feld(K.start[0])]; da[q[0]] = 1;
    for (let k = 0; k < q.length; k++) { const c = q[k] % n; for (const j of [c ? q[k] - 1 : -1, c < n - 1 ? q[k] + 1 : -1, q[k] - n, q[k] + n]) if (j >= 0 && j < n * n && offen[j] && !da[j]) { da[j] = 1; q.push(j); } }
    const zu = []; offen.forEach((v, i) => { if (v && !da[i]) zu.push([ort(i % n), ort(Math.floor(i / n))]); });
    expect(zu).toEqual([]);
    for (const o of [...K.start, ...K.herzen.filter(h => !h[1])]) expect([...o, da[feld(o)]]).toEqual([...o, 1]);
  });
  test(`${K.name}: niemand bleibt stecken`, () => { // zufällig laufen und springen, danach muss man noch wegkommen
    for (let k = 0; k < 60; k++) {
      const o = K.start[k % K.start.length], p = { x: o[0], y: o[1], z: o[2], vy: 0, boden: true }; let w = Math.random() * 6.3;
      for (let i = 0; i < 1200; i++) { if (i % 25 === 0) w += (Math.random() - 0.5) * 3; if (p.boden && Math.random() < 0.05) { p.vy = 7.2; p.boden = false; } bewege(p, Math.cos(w) * 0.28, Math.sin(w) * 0.28, 0.05, K); }
      expect(Math.abs(p.x) < K.g && Math.abs(p.z) < K.g && p.y >= 0).toBe(true);
      let weit = 0; for (let d = 0; d < 8; d++) { const q = { ...p }; for (let i = 0; i < 12; i++) { if (i === 1 && q.boden) { q.vy = 7.2; q.boden = false; } bewege(q, Math.cos(d * 0.785) * 0.28, Math.sin(d * 0.785) * 0.28, 0.05, K); } weit = Math.max(weit, Math.hypot(q.x - p.x, q.z - p.z)); }
      expect([K.id, +p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1), weit > 1]).toEqual([K.id, +p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1), true]);
    }
  });
}
for (const karte of arena.karten) test(`${KARTEN[karte].name}: Computer spielen zu Ende, faire Seiten`, () => {
  const siege = [0, 0], punkte = [0, 0]; let still = 0;
  for (let k = 0; k < 6; k++) {
    const s = arena.neu(2, Math.random, [], ['emre', 'emre'], karte), alt = [0, 0], seit = [0, 0]; let n = 0;
    while (!arena.ende(s)) { arena.tick(s, 0.05, [0, 1]); s.ev = []; expect(++n).toBeLessThan(6100); s.sp.forEach((m, i) => { const h = m.p[0] + m.p[2] * 100; if (m.tot > 0 || Math.abs(h - alt[i]) > 0.02) seit[i] = 0; else still = Math.max(still, ++seit[i]); alt[i] = h; }); }
    for (const i of arena.ende(s).sieger) siege[i]++; s.sp.forEach((m, i) => { punkte[i] += m.k; });
  }
  console.log(karte, 'Siege', siege, 'Punkte', punkte, 'längster Stillstand', still * 0.05, 's');
  expect(Math.min(...punkte)).toBeGreaterThan(15); expect(still * 0.05).toBeLessThan(8);
}, 120000);
test('Arena: Granaten, Kräfte und Schild wirken', () => {
  const s = arena.neu(2, Math.random, [], ['emre', 'dilek'], 'park'), o = KARTEN.park.start[4]; s.sp[0].schutz = s.sp[1].schutz = 0; s.sp[0].gran = 0; s.sp[0].p = [o[0] - 3, 0, o[2], 0, 0]; s.sp[1].p = [o[0], 0, o[2], 0, 0];
  arena.zug(s, 0, { tu: 'gran', r: [0.9, 0, 0] }); expect(s.gran.length).toBe(1); arena.zug(s, 0, { tu: 'gran', r: [1, 0, 0] }); expect(s.gran.length).toBe(1);
  for (let i = 0; i < 60; i++) arena.tick(s, 0.05, []); expect(s.gran.length).toBe(0); expect(s.sp[1].hp).toBeLessThan(100); expect(s.ev.some(e => e.e === 'bumm')).toBe(true);
  for (let i = 0; i < 400 && !s.kraft; i++) arena.tick(s, 0.05, []); expect(s.kraft).toBeTruthy(); s.kraft.art = 'schild'; s.sp[0].p = [s.kraft.p[0], 0, s.kraft.p[2], 0, 0]; arena.tick(s, 0.05, []); expect(s.sp[0].schild).toBe(60); expect(arena.sicht(s).sp[0].schild).toBe(60);
  for (const z of [{ tu: 'gran' }, { tu: 'gran', r: 'x' }]) arena.zug(s, 1, z);
});
