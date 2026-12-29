import { test, expect } from 'bun:test';
import boss, { BOSSE } from '../regeln/boss.js';
import { KARTEN } from '../regeln/karten.js';
import { Spieler, partie } from './boss-spieler.js';

const neu = (karte, n = 1) => boss.neu(n, Math.random, [], ['emre', 'dilek', 'mira', 'kaan'].slice(0, n), karte);
test('boss: drei Level, jedes mit echter Map, Namen und freien Startplätzen', () => {
  expect(boss.karten).toEqual(Object.keys(BOSSE)); expect(Object.values(BOSSE).map(b => b.level)).toEqual([1, 2, 3]);
  for (const k of boss.karten) {
    expect(boss.kartenNamen[k]).toStartWith(`Level ${BOSSE[k].level}: `); const B = BOSSE[k], K = KARTEN[k];
    for (const [x, z, r] of [[...B.ort, 0.95], ...B.start.map(o => [o[0], o[2], 0.5])]) { expect(Math.max(Math.abs(x), Math.abs(z)) + r).toBeLessThan(K.g); expect(K.boxen.some(b => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1 && b.y0 < 3.8)).toBe(false); }
    for (const a in B.vor) expect(typeof B.tun[a]).toBe('function');
  }
  expect(neu('gibtesnicht').karte).toBe('charlottenburg'); expect(neu(undefined).boss.max).toBe(2500);
});
test('boss: Leben steigen von Level zu Level', () => { for (let n = 1; n <= 4; n++) { const l = boss.karten.map(k => neu(k, n).boss.max); expect(l[1] / l[0]).toBeGreaterThan(1.25); expect(l[2] / l[1]).toBeGreaterThan(1.5); } });

/* Nur ein einziger Angriff, Schaden wird gezählt und geheilt */
function nur(karte, art, weicht, dauer = 45) {
  const B = BOSSE[karte], alt = B.wahl, s = neu(karte), q = new Spieler(0, 'profi'); let n = 0, treffer = 0; q.schiesst = false; s.boss.genascht = 9;
  B.wahl = (_, b, nah, sieht) => (sieht ? art : null);
  try { for (let t = 0; t < dauer; t += 0.05) { s.sp[0].hp = 100; s.sp[0].schutz = 0; boss.tick(s, 0.05, []); if (weicht) q.zug(boss, s, 0.05); for (const e of s.ev) { if (e.e === B.id) n++; if (e.e === 'treffer') treffer++; } JSON.stringify(boss.sicht(s)); s.ev = []; } } finally { B.wahl = alt; }
  return { n, quote: treffer / Math.max(1, n) };
}
for (const k of ['berlin', 'muenchen']) for (const art of Object.keys(BOSSE[k].vor).filter(a => a !== 'puff' && a !== 'pranke')) test(`${BOSSE[k].id}: ${art} trifft, wer stehen bleibt, und lässt sich ausweichen`, () => {
  const steht = nur(k, art, false), weicht = nur(k, art, true); expect(steht.n).toBeGreaterThan(3); expect(steht.quote).toBeGreaterThan(0.3); expect(weicht.quote).toBeLessThan(steht.quote * 0.5);
}, 60000);
test('loewe: Prankenhieb aus 3,5 bis 5,5 Metern trifft Stillsteher, Ausweichen klappt meistens', () => {
  const lauf = weicht => { let treffer = 0; for (let i = 0; i < 60; i++) {
    const s = neu('muenchen'), m = s.sp[0], b = s.boss, w = Math.random() * 6.3, d = 3.5 + Math.random() * 2, q = new Spieler(0, 'profi'); q.schiesst = false; q.uebersieht = 0; m.schutz = 0; Object.assign(b.k, { x: 0, z: 8 }); b.p = [0, 0, 8, w, 0]; b.ruhe = 0; b.ziel = m; b.wechsel = 9;
    m.p = [-Math.sin(w) * d, 0, 8 - Math.cos(w) * d, 0, 0]; b.tut = { art: 'pranke', t: BOSSE.muenchen.vor.pranke }; while (b.tut) { boss.tick(s, 0.05, []); if (weicht && b.tut) q.zug(boss, s, 0.05); } if (s.ev.some(e => e.e === 'treffer')) treffer++;
  } return treffer / 60; };
  const a = lauf(false), b = lauf(true); console.log('Pranke', a, b); expect(a).toBeGreaterThan(0.9); expect(b).toBeLessThan(0.35);
});
test('loewe: rennt er gegen eine Wand, ist er benommen und nimmt mehr Schaden', () => {
  const s = neu('muenchen'), b = s.boss; Object.assign(b.k, { x: 0, z: -18 }); b.p = [0, 0, -18, 0, 0]; b.ruhe = 0; BOSSE.muenchen.tun.sturm(s); for (let i = 0; i < 20 && b.akt?.art !== 'benommen'; i++) boss.tick(s, 0.05, []);
  expect(b.akt.art).toBe('benommen'); expect(boss.sicht(s).boss.tut).toBe('benommen');
});
test('boss: Sieg räumt alles auf und endet für alle gleich', () => {
  for (const k of boss.karten) { const s = neu(k, 2); s.sp[0].schuss = 0; s.boss.hp = 1; s.boss.p = [s.sp[0].p[0], 0, s.sp[0].p[2] - 4, 0, 0]; const r = [0, 0.1, -1]; boss.zug(s, 0, { tu: 'schuss', w: 0, r, n: 1 }); expect(s.boss.hp).toBe(0); expect(s.zonen.length + s.wellen.length + s.wurf.length + s.boss.folge.length).toBe(0); for (let i = 0; i < 60; i++) boss.tick(s, 0.05, []); expect(s.aus).toEqual({ sieger: [0, 1] }); }
});
test('boss: jedes Level ist schwerer als das vorige', () => {
  const rest = boss.karten.map(k => { let tode = 0, dauer = 0; for (let i = 0; i < 3; i++) { const q = partie(boss, k, ['gut', 'gut']); tode += q.tode; dauer += BOSSE[k].dauer - q.s.zeit; } return { tode, dauer }; });
  console.log(rest); expect(rest[2].tode).toBeGreaterThan(rest[0].tode + 2); expect(rest[1].tode).toBeGreaterThanOrEqual(rest[0].tode);
}, 120000);
test('boss: ein Takt ohne Zeit macht die Geschosse nicht kaputt', () => {
  const s = neu('berlin'), q = s.sp[0]; boss.tick(s, 0.05, []); boss.tick(s, 0, []); boss.tick(s, 0.05, []); expect(q.v.every(Number.isFinite)).toBe(true);
  s.boss.ziel = q; BOSSE.berlin.tun.torte(s, q); expect(s.wurf[0].v.every(Number.isFinite)).toBe(true);
});
