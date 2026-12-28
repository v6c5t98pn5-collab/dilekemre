/* Laidas Wald: alles erreichbar, Seiten zählen, Computer kommen durch */
import { test, expect } from 'bun:test';
import wald, { SEITEN, GREIF } from '../regeln/wald.js';
import { AKKUS, BAEUME, ORTE, START, TOR, WACH, WALD, seitenOrt } from '../regeln/waldkarte.js';
import { bewege, weg } from '../regeln/karten.js';

const geht = (von, nach, nah) => { let p = [von[0], 0, von[2]]; for (let i = 0; i < 500; i++) { if (Math.hypot(p[0] - nach[0], p[2] - nach[2]) < nah) return true; const q = weg(p, nach, WALD, 0.42); if (!q) return Math.hypot(p[0] - nach[0], p[2] - nach[2]) < nah + 0.8; p = [q[0], 0, q[1]]; } return false; };
test('Wald: genug Bäume, alle Orte, Akkus und das Tor sind erreichbar', () => {
  expect(BAEUME.length).toBeGreaterThan(300);
  for (let i = 0; i < ORTE.length; i++) expect([ORTE[i].id, geht(START[0], seitenOrt(i), GREIF - 0.5)]).toEqual([ORTE[i].id, true]);
  for (const a of AKKUS) expect([a, geht(START[0], [a[0], 0, a[1]], 1)]).toEqual([a, true]);
  for (const a of WACH) expect(geht(a, [TOR[0], 0, TOR[1]], 1.5)).toBe(true);
});
test('Wald: Startplätze sind frei', () => { for (const o of [...START, ...WACH]) { const p = { x: o[0], y: 0, z: o[2], vy: 0, boden: true }; bewege(p, 0.5, 0, 0.05, WALD); expect(p.x).toBeCloseTo(o[0] + 0.5, 3); } });
test('Wald: Seite nur aus der Nähe, kein Springen durch den Wald', () => {
  const s = wald.neu(1, Math.random); wald.zug(s, 0, { tu: 'seite', k: 0 }); expect(s.n).toBe(0);
  wald.zug(s, 0, { tu: 'pos', l: 1, p: [40, 0, -40, 0, 0], licht: true }); expect(s.sp[0].p[0]).toBe(0);
  const o = seitenOrt(s.wo[0]); s.sp[0].p = [o[0], 0, o[2] + 1, 0, 0]; wald.zug(s, 0, { tu: 'seite', k: 0 }); wald.zug(s, 0, { tu: 'seite', k: 0 }); expect(s.n).toBe(1);
  for (const z of [{}, { tu: 'pos', p: 'x' }, { tu: 'pos', l: 1, p: [NaN, 0, 0, 0, 0] }, { tu: 'seite', k: 99 }]) wald.zug(s, 0, z);
});
for (let n = 1; n <= 4; n += 1.5) test(`Wald: ${Math.floor(n)} Computer spielen zu Ende`, () => {
  const k = Math.floor(n), alle = [...Array(k).keys()], aus = [];
  for (let r = 0; r < 4; r++) {
    const s = wald.neu(k, Math.random), art = {};
    while (!wald.ende(s)) { wald.tick(s, 0.05, alle); for (const e of s.ev) art[e.e] = (art[e.e] || 0) + 1; JSON.stringify(wald.sicht(s)); s.ev = []; expect(Number.isFinite(s.laida.p[0])).toBe(true); }
    aus.push(`${s.aus.sieger.length ? 'Sieg' : 'verloren'} ${Math.round(900 - s.zeit)}s Seiten ${s.n} ${JSON.stringify(art)}`); expect(s.n).toBeLessThanOrEqual(SEITEN);
  }
  console.log(k, aus.join('\n  '));
}, 60000);
