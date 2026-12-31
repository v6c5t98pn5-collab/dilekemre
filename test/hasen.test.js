/* Hasen retten: Maps erreichbar, Ablauf bis Gundi, Fäuste und Waffen, Computer spielen zu Ende */
import { test, expect } from 'bun:test';
import hasen, { GUNDI, WOLF } from '../regeln/hasen.js';
import { HASENKARTEN, karteOhne } from '../regeln/hasenkarten.js';
import { BOSSDAEMPFUNG, EXTRA } from '../regeln/hasenextra.js';
import { epAb } from '../regeln/hasenstufen.js';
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
}, 30000);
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

/* Der Spieler steht reihum hinter Bäumen und Automaten. Gemessen wird nur, wenn der Gegner laufen will: Umkehren fast auf der Stelle (Zittern) und eine Sekunde ohne Vorankommen (Hängen) */
for (const id of hasen.karten) test(`${HASENKARTEN[id].name}: Gundi, Sirto und große Wölfe bleiben an Bäumen nicht hängen und zittern nicht`, () => {
  const K = HASENKARTEN[id], dicke = K.boxen.filter(b => b.y1 > 1.4 && Math.abs(b.x0) < 24 && Math.abs(b.z0) < 24);
  for (const [wer, phase] of [['gundi', 0], ['gundi', 1], ['gundi', 2], ['sirto', 0], ['sirto', 1], ['alpha', 0], ['gross', 0], ['klon', 0]]) {
    const s = hasen.neu(1, Math.random, [], [], id), m = s.sp[0], wolf = wer in WOLF; s.wolf = []; s.kommt = []; s.welle = wer === 'sirto' ? 6 : 3; s.akt = wer === 'sirto' ? 2 : 1; s.pause = wolf ? 1e9 : 0.01; s.vorrat = 0;
    if (wolf) s.wolf = [{ id: 999, art: wer, p: [0, 0, 6, 0], hp: 1e9, k: { x: 0, y: 0, z: 6, vy: 0, boden: true, r: wer === 'klon' ? 0.6 : 0.42, h: 1 }, cd: 1, zorn: 0, wer: 0 }]; else for (let i = 0; i < 3 && !s.gundi; i++) hasen.tick(s, 0.05, []);
    let will = 0, um = 0, haengt = 0, starr = 0, l = [], n = 0;
    for (let t = 0; t < 4000; t++) {
      const g = wolf ? s.wolf[0] : s.gundi, G = s.gundi; if (t % 100 === 0) { const b = dicke[n++ * 7 % dicke.length], x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2, d = Math.hypot(x - g.p[0], z - g.p[2]) || 1, w = Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2 + 0.6; m.p = [x + (x - g.p[0]) / d * w, 0, z + (z - g.p[2]) / d * w].map((q, i) => (i === 1 ? 0 : Math.max(-22, Math.min(22, q)))).concat(0, 0); l = []; }
      m.hp = m.max; m.tot = 0; m.fluch = null; s.hase = []; s.zeit = 500; if (G) { if (!t) G.neu = 0; G.phase = phase; G.hp = G.max; if (wer === 'gundi') G.hp *= [1, 0.6, 0.3][phase]; s.weg = []; }
      hasen.tick(s, 0.05, []); s.ev = []; expect(g.p.every(Number.isFinite)).toBe(true); if (!wolf && hasen.sicht(s).gundi.neu) starr++; if (g.tut || g.wund > 0 || g.cd > 0.5 || Math.hypot(m.p[0] - g.p[0], m.p[2] - g.p[2]) < 3.6) { l = []; continue; }
      will++; l.push([g.p[0], g.p[2]]); const e = l.length - 1; if (e > 1) { const a = l[e][0] - l[e - 1][0], b = l[e][1] - l[e - 1][1], c = l[e - 1][0] - l[e - 2][0], d = l[e - 1][1] - l[e - 2][1]; if (a * c + b * d < -0.3 * Math.hypot(a, b) * Math.hypot(c, d) && Math.hypot(a, b) > 0.02 && Math.hypot(c, d) > 0.02) um++; } if (e >= 20 && Math.hypot(l[e][0] - l[e - 20][0], l[e][1] - l[e - 20][1]) < 0.5) haengt++;
    }
    expect([wer, phase + 1, 'erstarrt nach dem Auftritt', starr]).toEqual([wer, phase + 1, 'erstarrt nach dem Auftritt', 0]); expect(will).toBeGreaterThan(200); expect([wer, phase + 1, 'Umkehren je Minute', um / will * 1200 < (wolf ? 30 : 15) ? 'ruhig' : um / will * 1200]).toEqual([wer, phase + 1, 'Umkehren je Minute', 'ruhig']); expect([wer, phase + 1, 'hängt', haengt / will < 0.03 ? 'nein' : haengt / will]).toEqual([wer, phase + 1, 'hängt', 'nein']);
  }
}, 60000);
test('Gundi landet nach Sprung und Fressen nie in einem Hindernis', () => {
  for (const id of hasen.karten) { const s = hasen.neu(1, Math.random, [], [], id), m = s.sp[0], K = HASENKARTEN[id], frei = p => !K.boxen.some(b => b.y1 > 0.6 && p[0] + GUNDI.r - 0.01 > b.x0 && p[0] - GUNDI.r + 0.01 < b.x1 && p[2] + GUNDI.r - 0.01 > b.z0 && p[2] - GUNDI.r + 0.01 < b.z1); s.welle = 3; s.pause = 0.01; s.wolf = []; s.kommt = []; for (let i = 0; i < 3 && !s.gundi; i++) hasen.tick(s, 0.05, []); const G = s.gundi; G.neu = 0;
    for (const b of K.boxen.filter(b => b.y1 > 1.4 && Math.abs(b.x0) < 23 && Math.abs(b.z0) < 23)) { m.p = [b.x1 + 0.4, 0, (b.z0 + b.z1) / 2, 0, 0]; m.hp = m.max; m.tot = 0; m.rest = 3; m.schutz = 0; G.tut = { art: 'beissen', t: 0.01, i: 0 }; for (let i = 0; i < 90 && G.tut; i++) { m.hp = m.max; hasen.tick(s, 0.05, []); } expect([id, G.p, frei(G.p)]).toEqual([id, G.p, true]);
      m.hp = 1; m.tot = 0; m.schutz = 0; m.p = [b.x1 + 0.4, 0, (b.z0 + b.z1) / 2, 0, 0]; G.tut = { art: 'kratzen', t: 0.01, i: 0 }; G.k.x = 0; G.k.z = 6; G.p = [m.p[0] + 2.5, 0, m.p[2], Math.PI / 2]; hasen.tick(s, 0.05, []); expect(G.tut?.art).toBe('fressen'); hasen.tick(s, 0.05, []); expect([id, G.p, frei(G.p)]).toEqual([id, G.p, true]); } }
});
/* Gundi und Sirto starten dicht an Bäumen, Zelten und Automaten, das Ziel steht weit weg: Nach spätestens 14 Sekunden müssen sie da sein (Sirto umkreist sein Ziel mit bis zu zehn Metern Abstand) */
for (const id of hasen.karten) test(`${HASENKARTEN[id].name}: Gundi und Sirto kommen aus jeder engen Stelle heraus`, () => {
  const K = HASENKARTEN[id], passt = (x, z, r) => Math.abs(x) < K.g - r && Math.abs(z) < K.g - r && !K.boxen.some(b => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1), eng = [], ziele = K.waffen.concat(K.herzen);
  for (let x = -24; x <= 24; x += 0.7) for (let z = -24; z <= 24; z += 0.7) if (passt(x, z, 0.87) && !passt(x, z, 0.98)) eng.push([x, z]); expect(eng.length).toBeGreaterThan(60); const fest = [];
  for (const wer of ['gundi', 'sirto']) for (let i = 0; i < eng.length; i += 3) {
    const [x, z] = eng[i], q = ziele[i % ziele.length], s = hasen.neu(1, Math.random, [], [], id), m = s.sp[0], da = () => Math.hypot(s.gundi.p[0] - q[0], s.gundi.p[2] - q[1]) < (wer === 'sirto' ? 10 : 3.6); s.wolf = []; s.kommt = []; s.welle = wer === 'sirto' ? 6 : 3; s.akt = wer === 'sirto' ? 2 : 1; s.pause = 0.01; s.vorrat = 0; for (let k = 0; k < 3 && !s.gundi; k++) hasen.tick(s, 0.05, []);
    const G = s.gundi; G.neu = 0; G.k.x = x; G.k.z = z; G.p = [x, 0, z, 0]; let t = 0; for (; t < 280 && !da(); t++) { G.fluch = 9; G.pause = 1; G.tut = null; m.p = [q[0], 0, q[1], 0, 0]; m.hp = m.max; hasen.tick(s, 0.05, []); s.ev = []; } if (!da()) fest.push([wer, +x.toFixed(1), +z.toFixed(1), q, G.p.map(v => +v.toFixed(1))]);
  }
  expect(fest).toEqual([]);
}, 60000);
test('Sonderwaffen: gegen Wölfe voller Schaden, gegen Bosse gedämpft, aber besser als nichts', () => {
  expect(BOSSDAEMPFUNG.length).toBe(EXTRA.length); for (const f of BOSSDAEMPFUNG) { expect(f).toBeGreaterThan(0.2); expect(f).toBeLessThan(1); }
  const x = 1, s = hasen.neu(1, Math.random, [], ['emre'], 'feld'), m = s.sp[0]; Object.assign(s, { welle: 3, wolf: [], kommt: [], pause: 0.01 }); for (let i = 0; i < 3 && !s.gundi; i++) hasen.tick(s, 0.05, []);
  const hau = w => { m.p = [0, 0, 8.6, 0, 0]; m.schuss = 0; m.mag[4] = 5; hasen.zug(s, 0, { tu: 'schuss', w: 4, r: [0, 0, -1], t: [{ id: w, n: 1 }] }); }; s.waffen[0][4] = EXTRA[x]; m.extra = x; s.gundi.neu = 0; s.gundi.p = [0, 0, 4, 0]; const vor = s.gundi.hp; hau('g'); const boss = vor - s.gundi.hp;
  s.gundi.p = [15, 0, -15, 0]; const w = { id: 900, art: 'alpha', p: [0, 0, 4, 0], hp: 5000, k: { x: 0, y: 0, z: 4, vy: 0, boden: true, r: 0.3, h: 1 }, cd: 9, zorn: 0, wer: 0 }; s.wolf = [w]; hau(900); const wolf = 5000 - w.hp; expect(boss).toBeGreaterThan(0); expect(Math.abs(boss - wolf * BOSSDAEMPFUNG[x])).toBeLessThan(2);
});
test('Bosse wachsen mit der Stufe der Spieler, und kein einzelner Treffer nimmt ein volles Leben', () => {
  const hp = st => { const s = hasen.neu(2, Math.random, [], [], 'feld', st ? [epAb(st), epAb(st)] : undefined); Object.assign(s, { welle: 3, wolf: [], kommt: [], pause: 0.01 }); for (let i = 0; i < 3 && !s.gundi; i++) hasen.tick(s, 0.05, []); return s.gundi.max; }; expect(hp(20)).toBeGreaterThan(hp(0) * 1.1); expect(hp(20)).toBeLessThan(hp(0) * 2);
  let groesst = 0, voll = 0; for (const akt of [1, 2]) { const s = hasen.neu(4, Math.random, [], ['emre', 'dilek', 'leon', 'aylin'], 'lager', Array(4).fill(epAb(20))); Object.assign(s, { akt, welle: akt * 3, wolf: [], kommt: [], pause: 0.01 }); for (let t = 0; t < 5000; t++) { s.sp.forEach(m => { m.hp = m.max; m.rest = 3; }); s.zeit = 500; if (s.gundi) { s.gundi.hp = s.gundi.max; if (s.gundi.neu > 0) s.gundi.neu = 0.01; s.gundi.phase = Math.floor(t / 1000) % (akt > 1 ? 5 : 3); } hasen.tick(s, 0.05, [0, 1, 2, 3]); for (const e of s.ev) if (e.e === 'aua') { voll++; groesst = Math.max(groesst, e.menge); } s.ev = []; } }
  expect(voll).toBeGreaterThan(20); expect(groesst).toBeLessThan(100);
}, 30000);
test('Rudel: etwas mehr Wölfe, aber nie zu viele auf einmal', () => {
  for (const [n, viele] of [[1, 9], [4, 19]]) { const s = hasen.neu(n, Math.random, [], [], 'feld'); s.welle = 5; s.akt = 2; s.pause = 0.01; s.vorrat = 99; let max = 0; for (let t = 0; t < 700; t++) { s.sp.forEach(m => { m.hp = m.max; }); hasen.tick(s, 0.05, []); max = Math.max(max, s.wolf.length); s.ev = []; } expect(s.wolf.length + s.kommt.length).toBeGreaterThan(n > 1 ? 18 : 10); expect(max).toBeLessThanOrEqual(viele); }
});
