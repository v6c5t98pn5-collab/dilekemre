import { expect, test } from 'bun:test';
import { Guete, START, STUFEN, zusammen } from '../spiele/tvguete.js';
/* Gerät nachstellen: ms(stufe) = so lange dauert ein Bild */
const lauf = (g, ms, sek, t = 0) => { const ende = t + sek * 1000; while (t < ende) { const d = ms(g.s); t += d; g.bild(t, d); } return t; };
test('Schwacher Fernseher: wird in wenigen Sekunden gröber und schaukelt nicht', () => {
  const g = new Guete(null), ms = s => [17, 17, 40, 60, 90, 120][s]; lauf(g, ms, 5); expect(g.s).toBeLessThan(2);
  const war = []; let t = 5000; for (let i = 0; i < 120; i++) { t = lauf(g, ms, 1, t); war.push(g.s); } expect(war.slice(30).every(s => s === war.at(-1))).toBe(true); expect(g.s).toBe(1);
});
test('Schneller Fernseher: wird schärfer bis zum Anschlag', () => { const g = new Guete(null); lauf(g, () => 16.7, 60); expect(g.s).toBe(STUFEN.length - 1); });
test('Ladepausen und einzelne Ruckler ändern nichts', () => { const g = new Guete(null); let t = lauf(g, () => 20, 2); g.bild(t += 3000, 3000); for (let i = 0; i < 3; i++) g.bild(t += 120, 120); lauf(g, () => 20, 2, t); expect(g.s).toBe(START); });
test('Sehr langsames Gerät: auch bei weniger als zwei Bildern je Sekunde geht es nach unten', () => { const g = new Guete({ s: 5, d: 5 }); lauf(g, s => (s ? 900 : 200), 8); expect(g.s).toBe(0); });
test('Merkt sich die Stufe, Unsinn wird abgefangen', () => { expect(new Guete({ s: 0, d: 1 }).s).toBe(0); expect(new Guete({ s: 99 }).s).toBe(STUFEN.length - 1); expect(new Guete({ s: 'x' }).s).toBe(START); });
test('Zusammengelegte Meldungen verlieren kein Ereignis', () => {
  expect(zusammen({ a: 1, ev: [1, 2] }, { a: 2, ev: [3] })).toEqual({ a: 2, ev: [1, 2, 3] }); expect(zusammen(null, { a: 1 })).toEqual({ a: 1 }); expect(zusammen({ a: 1 }, { a: 2 })).toEqual({ a: 2 });
});
