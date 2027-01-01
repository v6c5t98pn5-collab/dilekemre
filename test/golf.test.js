/* Golf: Ballflug, Bahnen und die Schwungerkennung mit nachgebildeten Handybewegungen */
import { test, expect } from 'bun:test';
import G, { PUTTER, SCHLAEGER, VOR, abstand, fliege, richtung, schlaege, vorschlag } from '../regeln/golf.js';
import { BAHNEN, belag } from '../regeln/golfbahnen.js';
import { ergebnis, listen, zaehlt } from '../regeln/rekorde.js';
import { Schwung, VOLL } from '../spiele/golfschwung.js';

test('Bahnen: Abschlag und Loch liegen richtig, kein Baum steht im Weg', () => {
  for (const B of BAHNEN) { expect(belag(B, 0, 0)).toBe('tee'); expect(belag(B, ...B.loch)).toBe('gruen'); for (const b of B.baeume) { expect(belag(B, b[0], b[1])).not.toBe('wasser'); expect(Math.hypot(b[0], b[1])).toBeGreaterThan(10); } }
});
test('Schläger fliegen so weit, wie sie versprechen; Drall nach rechts heißt -x', () => {
  const B = { ...BAHNEN[3], baeume: [] }; for (let s = 1; s < PUTTER; s++) { const a = fliege(B, { x: 0, z: 0 }, { w: 0, k: 1, c: 0, s }).ev[0]; expect(Math.abs(a[3] - SCHLAEGER[s].weit)).toBeLessThan(5); }
  const halb = fliege(B, { x: 0, z: 0 }, { w: 0, k: 0.5, c: 0, s: 2 }).ev[0][3]; expect(Math.abs(halb - 60)).toBeLessThan(9); expect(fliege(B, { x: 0, z: 0 }, { w: 0, k: 0.8, c: 0.4, s: 1 }).x).toBeLessThan(-8);
});
test('Putten: gerade und mit passender Kraft fällt der Ball, viel zu fest springt er drüber', () => {
  for (const B of BAHNEN) { const o = { x: B.loch[0], z: B.loch[1] - 1.5 }; expect(fliege(B, o, { w: 0, k: 0.42, s: PUTTER }).art).toBe('loch'); }
  const B = BAHNEN[0]; expect(fliege(B, { x: B.loch[0], z: B.loch[1] - 6.5 }, { w: 0, k: 1.15, s: PUTTER }).art).not.toBe('loch');
});
test('Dicht am Loch reicht der kleinste Schubs', () => { for (const d of [0.2, 0.4, 0.55]) { const s = G.neu(1, () => 0.2, [], [], 'kueste'), B = BAHNEN[0]; G.weiter(s); Object.assign(s.sp[0], { x: B.loch[0], z: B.loch[1] - d, n: 2 }); G.zug(s, 0, { w: 0, k: 0.01, c: 0, s: PUTTER }); expect(s.schuss.art).toBe('loch'); } });
test('Wasser kostet einen Schlag und der Ball liegt wieder an Land', () => {
  const s = G.neu(1, () => 0.2, [], [], 'kueste'); G.weiter(s); G.zug(s, 0, { w: Math.PI / 2, k: 1, c: 0, s: 1 }); expect(s.schuss.art).toBe('wasser'); expect(s.sp[0].n).toBe(2); expect(belag(BAHNEN[0], s.sp[0].x, s.sp[0].z)).not.toBe('wasser');
  expect(G.auto(s)).toBeGreaterThan((VOR + s.schuss.dauer) * 1000); expect(() => G.zug(s, 0, { w: 0, k: 1, c: 0, s: 0 })).toThrow();
});
test('Unsinnige Schläge werden abgelehnt', () => { const s = G.neu(1, Math.random, [], [], 'kueste'); G.weiter(s); for (const z of [{}, { w: NaN, k: 1, c: 0, s: 0 }, { w: 0, k: '1', c: 0, s: 0 }, { w: 0, k: 1, c: 0, s: 9 }]) expect(() => G.zug(s, 0, z)).toThrow(); });
test('Nach drei Bahnen steht das Ergebnis; Hilfe vom Computer zählt nicht für die Bestenliste', () => {
  const s = G.neu(1, Math.random, [], [], 'berge'); let n = 0; while (!G.ende(s)) { if (++n > 200) throw new Error('kein Ende'); if (G.dran(s).length) { const B = BAHNEN[s.nr], q = s.sp[0]; G.zug(s, 0, { w: richtung(B, q), k: Math.min(1, abstand(B, q) / 160), c: 0, s: vorschlag(B, q) }); } else G.weiter(s); }
  expect(s.sp[0].karte).toHaveLength(3); expect(ergebnis('golf', 'berge', s, 0, [0])).toBe(schlaege(s, 0)); s.sp[0].bot = true; expect(ergebnis('golf', 'berge', s, 0, [0])).toBe(null); expect(zaehlt('golf').art).toBe('tief'); expect(listen('golf')).toHaveLength(4);
});

/* Ein nachgebildeter Schwung: oben = Ausholwinkel, tempo = höchstes Tempo beim Durchschwingen, dreh = Verdrehung um den Griff am Ende, lesart = Reihenfolge der Messwerte */
function schwinge({ oben = 120, tempo = 430, dreh = 0, lesart = 0, schief = 0.3, hz = 60, putt = false, lasslos = false, pause = 0.2, rauschen = 2, vorlauf = true, voll = VOLL.normal }) {
  const l = [], dt = 1 / hz, S = new Schwung({ treffer: t => l.push(t) }); S.putt = putt; S.voll = voll; const achse = [Math.cos(schief), 0, Math.sin(schief)]; let g = [0, -9.3, -3.1], um = 0; // um = bisher verdreht; der Schwung bleibt dabei in seiner Ebene
  const schritt = (v, y = 0) => { um += y * dt * Math.PI / 180; const w = [(achse[0] * Math.cos(um) - achse[2] * Math.sin(um)) * v, y, (achse[2] * Math.cos(um) + achse[0] * Math.sin(um)) * v].map(n => n + (Math.random() - 0.5) * rauschen), a = w.map(n => n * Math.PI / 180), d = [a[1] * g[2] - a[2] * g[1], a[2] * g[0] - a[0] * g[2], a[0] * g[1] - a[1] * g[0]]; g = g.map((n, i) => n - d[i] * dt); S.messe(lesart ? w : [w[2], w[0], w[1]], g, dt); };
  if (vorlauf) for (let t = 0; t < 2; t += dt) schritt(Math.sin(t * 6) * 60, Math.cos(t * 5) * 50);
  S.halte(); for (let t = 0; t < 0.6; t += dt) schritt(0); const T = oben / 110; let w = 0; for (let t = 0; t < T; t += dt) { const v = oben / T * Math.PI / 2 * Math.sin(t / T * Math.PI); w += v * dt; schritt(v); } for (let t = 0; t < pause; t += dt) schritt(0);
  const D = w / tempo * Math.PI / 2; let los = false; for (let t = 0; t < D * 1.6 && !l.length; t += dt) { const v = tempo * Math.sin(Math.min(1, t / D * 0.62 + 0.02) * Math.PI); if (lasslos && !los && t > D * 0.35) { los = true; S.lass(); } schritt(-v, dreh / D); } return { l, S };
}
test('Schwung: Tempo wird zu Kraft, egal wie schräg das Handy gehalten wird', () => {
  for (const schief of [0, 0.5, 1.2, 2.5]) for (const hz of [60, 100]) for (const tempo of [150, 300, 430]) { const { l } = schwinge({ tempo, schief, hz }); expect(l).toHaveLength(1); expect(Math.abs(l[0].k - tempo / 430)).toBeLessThan(0.12); expect(Math.abs(l[0].c)).toBeLessThan(0.12); }
  expect(schwinge({ tempo: 300, voll: VOLL.leicht }).l[0].k).toBeGreaterThan(0.9); expect(schwinge({ tempo: 900 }).l[0].k).toBe(1.15);
});
test('Schwung: kurzes und sehr weites Ausholen', () => { for (const oben of [35, 90, 170, 230]) expect(schwinge({ oben }).l).toHaveLength(1); });
test('Schwung: beide Lesarten der Messwerte werden erkannt', () => { const { l, S } = schwinge({ lesart: 1 }); expect(S.lesart).toBe(1); expect(l).toHaveLength(1); expect(Math.abs(l[0].k - 1)).toBeLessThan(0.15); expect(schwinge({ lesart: 0 }).S.lesart).toBe(0); });
test('Schwung: verdrehtes Handy gibt Drall, in die richtige Richtung', () => { expect(schwinge({ dreh: 45 }).l[0].c).toBeGreaterThan(0.2); expect(schwinge({ dreh: -45 }).l[0].c).toBeLessThan(-0.2); });
test('Schwung: im Durchschwingen losgelassen zählt, nur langsam zurückgeführt nicht', () => { expect(schwinge({ lasslos: true }).l).toHaveLength(1); expect(schwinge({ tempo: 30, oben: 60 }).l).toHaveLength(0); });
test('Putten: kleine Bewegung reicht', () => { const { l } = schwinge({ putt: true, oben: 18, tempo: 75 }); expect(l).toHaveLength(1); expect(l[0].k).toBeGreaterThan(0.35); expect(l[0].k).toBeLessThan(0.65); expect(l[0].c).toBe(0); });
