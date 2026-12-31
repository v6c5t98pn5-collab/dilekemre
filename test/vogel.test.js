/* „Mein Vogel“: Werte sinken mit der Zeit, Kaufen, Minispiele, Level, Gast → Konto, falsche Eingaben */
import { expect, test } from 'bun:test';
import * as V from '../regeln/vogel.js';
import { Konten } from '../server/konten.js';
const T = 1e12, H = 36e5, K = c => String(c).repeat(32).slice(0, 32), los = (art = 'pamuk') => { const v = V.neu(); V.tu(v, { tu: 'waehle', art }, T, 0); return v; };
test('Werte sinken, bleiben aber zwischen 0 und 100; im Schlaf kommt Energie zurück', () => {
  const v = los(), b = v.vogel.pamuk, a = [...b.w]; V.tu(v, { tu: 'da' }, T + 2 * H, 0); b.w.forEach((x, i) => expect(x).toBeLessThan(a[i])); V.tu(v, { tu: 'da' }, T + 900 * H, 0); expect(b.w).toEqual([0, 0, 0, 0]);
  V.tu(v, { tu: 'schlaf' }, T + 900 * H, 0); expect(b.s).toBe(1); V.tu(v, { tu: 'da' }, T + 902 * H, 0); expect(b.w[2]).toBe(100); expect(() => V.tu(v, { tu: 'futter', id: 'koerner' }, T + 902 * H, 0)).toThrow('schläft');
});
test('Nur der gewählte Vogel wird hungrig, die anderen warten', () => { const v = los(); V.tu(v, { tu: 'waehle', art: 'seker' }, T, 0); V.tu(v, { tu: 'da' }, T + 5 * H, 0); expect(v.vogel.pamuk.w[0]).toBe(70); V.tu(v, { tu: 'waehle', art: 'pamuk' }, T + 5 * H, 0); expect(v.vogel.pamuk.w[0]).toBe(70); expect(v.vogel.seker.w[0]).toBe(35); });
test('Füttern: kostet, macht satt, geht nicht ohne Geld, nicht über satt und nicht unter Level', () => {
  const v = los(), b = v.vogel.pamuk; expect(V.tu(v, { tu: 'futter', id: 'apfel' }, T, 6).kostet).toBe(6); expect(b.w[0]).toBe(86); expect(() => V.tu(v, { tu: 'futter', id: 'apfel' }, T, 5)).toThrow('fehlen'); expect(() => V.tu(v, { tu: 'futter', id: 'torte' }, T, 99)).toThrow('Level 5');
  V.tu(v, { tu: 'futter', id: 'koerner' }, T, 0); expect(() => V.tu(v, { tu: 'futter', id: 'koerner' }, T, 0)).toThrow('pappsatt'); for (const id of ['x', null, 'constructor', 3]) expect(() => V.tu(v, { tu: 'futter', id }, T, 99)).toThrow();
});
test('Minispiele: Münzen nur für das, was in der Zeit möglich ist; jede Runde macht müde', () => {
  const v = los(), b = v.vogel.pamuk; expect(V.tu(v, { tu: 'spiel', spiel: 'koerner', n: 999, dauer: 30 }, T, 0).lohn).toBe(50); expect(b.w[2]).toBe(82);
  const e = V.tu(v, { tu: 'spiel', spiel: 'koerner', n: 80, dauer: 9999 }, T + 3000, 0); expect(e.lohn).toBeLessThanOrEqual(5); for (const n of [-1, 1.5, NaN, '9']) expect(() => V.tu(v, { tu: 'spiel', spiel: 'lied', n, dauer: 9 }, T, 0)).toThrow(); expect(() => V.tu(v, { tu: 'spiel', spiel: 'toString', n: 1, dauer: 9 }, T, 0)).toThrow();
  b.w[2] = 2; expect(() => V.tu(v, { tu: 'spiel', spiel: 'lied', n: 1, dauer: 9 }, T + 3000, 0)).toThrow('müde');
});
test('Level: steigt mit Erfahrung und bringt Münzen', () => { expect(V.stufe(0)).toBe(1); expect(V.stufe(V.epAb(7))).toBe(7); expect(V.stufe(1e9)).toBe(V.HOECHST); const v = los(), b = v.vogel.pamuk; b.ep = 29.9; b.w[3] = 0; const e = V.tu(v, { tu: 'bad' }, T, 0); expect(e.stufe).toBe(2); expect(e.lohn).toBe(V.stufenlohn(2)); });
test('Konten: kaufen, anziehen, speichern, vom Gast ins Konto', async () => {
  const k = new Konten(null), a = K('a'); k.vogel(a, { tu: 'da' }); expect(k.kasse(a)).toBe(null); k.vogel(a, { tu: 'waehle', art: 'yumus' }); expect(() => k.vogel(a, { tu: 'kauf', id: 'ko:party' })).toThrow('fehlen'); k.verdient(a, 500);
  expect(k.vogel(a, { tu: 'kauf', id: 'ko:party' }).e.gekauft).toBe('ko:party'); expect(k.stand(a).m).toBe(380); k.vogel(a, { tu: 'kauf', id: 'ko:party' }); expect(k.stand(a).m).toBe(380); expect(k.kasse(a).v.vogel.yumus.an.ko).toBe('party');
  k.vogel(a, { tu: 'an', s: 'ko', id: '' }); expect(k.kasse(a).v.vogel.yumus.an).toEqual({}); expect(() => k.vogel(a, { tu: 'an', s: 'ko', id: 'krone' })).toThrow('gehört'); expect(() => k.vogel(a, { tu: 'an', s: '__proto__', id: 'x' })).toThrow(); expect(() => k.vogel(a, { tu: 'kauf', id: 'ko:krone' })).toThrow('Level');
  await k.anlegen(a, { name: 'Mia', pw: 'geheim1' }, 'dilek', () => true); expect(k.vogel(a, { tu: 'da' }).v.jetzt).toBe('yumus'); const b = K('b'); k.vogel(b, { tu: 'waehle', art: 'seker' }); k.verdient(b, 200); k.vogel(b, { tu: 'kauf', id: 'ha:schal' }); await k.anmelden(b, { name: 'Mia', pw: 'geheim1' }, () => true);
  const v = k.vogel(b, { tu: 'da' }).v; expect(v.jetzt).toBe('yumus'); expect(Object.keys(v.vogel).sort()).toEqual(['seker', 'yumus']); expect(v.ding.sort()).toEqual(['ha:schal', 'ko:party']); expect(JSON.parse(JSON.stringify(v))).toEqual(v);
});
test('Laden: jede Kennung einmal, vernünftige Preise', () => { for (const [s, l] of Object.entries(V.LADEN)) { expect(V.STELLE[s]).toBeTruthy(); expect(new Set(l.map(x => x[0])).size).toBe(l.length); for (const [id, n, p, ab] of l) { expect(V.ding(`${s}:${id}`).name).toBe(n); expect(p >= 0 && ab >= 1 && ab <= V.HOECHST).toBe(true); } } for (const s of V.ZIMMER) expect(V.LADEN[s][0][2]).toBe(0); });
test('Für alles aus dem Laden und jedes Essen gibt es eine Zeichnung', async () => {
  const text = async f => Bun.file(new URL(`../spiele/${f}.js`, import.meta.url)).text(), kleid = await text('vogelkleid'), zimmer = await text('vogelzimmer'), essen = await text('vogelessen');
  for (const [s, l] of Object.entries(V.LADEN)) for (const [id] of l) expect([s, id, new RegExp(`^ {2}${id}(\\(|:)`, 'm').test(V.ANZIEHEN.includes(s) ? kleid : zimmer)]).toEqual([s, id, true]); for (const id of Object.keys(V.ESSEN)) expect([id, new RegExp(`^ {2}${id}\\(`, 'm').test(essen)]).toEqual([id, true]);
});
