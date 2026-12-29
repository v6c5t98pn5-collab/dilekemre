/* Laidas Wald: alles erreichbar, Seiten zählen, Computer kommen durch */
import { test, expect } from 'bun:test';
import wald, { SEITEN, GREIF } from '../regeln/wald.js';
import { MAPS, seitenOrt } from '../regeln/waldkarte.js';
import { bewege, weg } from '../regeln/karten.js';

const geht = (K, von, nach, nah) => { let p = [von[0], 0, von[2]]; for (let i = 0; i < 500; i++) { if (Math.hypot(p[0] - nach[0], p[2] - nach[2]) < nah) return true; const q = weg(p, nach, K, 0.42); if (!q) return Math.hypot(p[0] - nach[0], p[2] - nach[2]) < nah + 0.8; p = [q[0], 0, q[1]]; } return false; };
for (const K of Object.values(MAPS)) {
  test(`${K.name}: alle Orte, Batterien und das Tor sind erreichbar`, () => {
    expect(K.orte.length).toBeGreaterThanOrEqual(SEITEN + 2);
    for (let i = 0; i < K.orte.length; i++) expect([K.orte[i].id, geht(K, K.start[0], seitenOrt(K, i), GREIF - 0.5)]).toEqual([K.orte[i].id, true]);
    for (const a of K.akkus) expect([a, geht(K, K.start[0], [a[0], 0, a[1]], 1)]).toEqual([a, true]);
    for (const a of K.wach) expect([a, geht(K, a, [K.tor[0], 0, K.tor[1]], 1.5)]).toEqual([a, true]);
  });
  test(`${K.name}: Seiten hängen frei und Startplätze sind frei`, () => {
    for (const o of K.orte) { const [x, y, z, w] = o.seite, p = [x + Math.sin(w) * 0.12, y, z + Math.cos(w) * 0.12]; expect([o.id, K.boxen.some(b => p[0] > b.x0 && p[0] < b.x1 && p[2] > b.z0 && p[2] < b.z1 && y > b.y0 && y < b.y1)]).toEqual([o.id, false]); }
    for (const o of [...K.start, ...K.wach]) { const p = { x: o[0], y: 0, z: o[2], vy: 0, boden: true }; bewege(p, 0.3, 0, 0.05, K); expect([o, +p.x.toFixed(2), p.y]).toEqual([o, +(o[0] + 0.3).toFixed(2), 0]); }
  });
}
test('Wald: Seite nur aus der Nähe, kein Springen durch den Wald', () => {
  const s = wald.neu(1, Math.random), K = MAPS.wald; wald.zug(s, 0, { tu: 'seite', k: 0 }); expect(s.n).toBe(0);
  wald.zug(s, 0, { tu: 'pos', l: 1, p: [30, 0, -30, 0, 0], licht: true }); expect(s.sp[0].p[0]).toBe(0);
  const o = seitenOrt(K, s.wo[0]); s.sp[0].p = [o[0], 0, o[2] + 1, 0, 0]; wald.zug(s, 0, { tu: 'seite', k: 0 }); wald.zug(s, 0, { tu: 'seite', k: 0 }); expect(s.n).toBe(1);
  for (const z of [{}, { tu: 'pos', p: 'x' }, { tu: 'pos', l: 1, p: [NaN, 0, 0, 0, 0] }, { tu: 'seite', k: 99 }]) wald.zug(s, 0, z);
});
for (const id of Object.keys(MAPS)) for (const k of [1, 2, 4]) test(`${id}: ${k} Computer spielen zu Ende`, () => {
  const alle = [...Array(k).keys()], aus = [];
  for (let r = 0; r < 3; r++) {
    const s = wald.neu(k, Math.random, [], [], id), art = {}; expect(s.karte).toBe(id);
    while (!wald.ende(s)) { wald.tick(s, 0.05, alle); for (const e of s.ev) art[e.e] = (art[e.e] || 0) + 1; JSON.stringify(wald.sicht(s)); s.ev = []; expect(Number.isFinite(s.laida.p[0])).toBe(true); }
    aus.push(`${s.aus.sieger.length ? 'Sieg' : 'verloren'} ${Math.round(900 - s.zeit)}s Seiten ${s.n} ${JSON.stringify(art)}`); expect(s.n).toBeLessThanOrEqual(SEITEN);
  }
  console.log(id, k, aus.join('\n  '));
}, 90000);
