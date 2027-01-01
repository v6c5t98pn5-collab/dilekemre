/* Lässt den Computer alle Spiele gegen sich selbst zu Ende spielen: bun test */
import { test, expect } from 'bun:test';
import { SPIELE } from '../regeln/alle.js';
import { felder, gueltig, zufall } from '../regeln/schiffe.js';
import { KARTEN, bewege, weg } from '../regeln/karten.js';
import { Raum } from '../regeln/raum.js';
import { FELD, SICHER } from '../regeln/mensch.js';

/* Mensch ärgere dich nicht: überall höchstens eine Figur, auf Sicherheitsfeldern höchstens zwei. Gibt die Zahl der Paare zurück. */
function felderPruefen(s) {
  const n = {};
  s.fig.forEach((f, i) => f.forEach(p => { if (p >= 0) { const o = p < 40 ? FELD(s.farben[i], p) : `${i}-${p}`; n[o] = (n[o] || 0) + 1; } }));
  for (const [o, z] of Object.entries(n)) if (z > (SICHER.includes(+o) ? 2 : 1)) throw new Error(`${z} Figuren auf Feld ${o}`);
  return Object.values(n).filter(z => z === 2).length;
}

for (const g of Object.values(SPIELE)) if (!g.takt && g.id !== 'flug') for (let n = g.min; n <= g.max; n++)
  test(`${g.id} zu ${n}`, () => {
    for (let k = 0; k < (g.id === 'okey' ? 2 : g.id === 'golf' ? 1 : g.id === 'viergewinnt' ? 4 : 40); k++) {
      const s = g.neu(n, Math.random, ['A', 'B', 'C', 'D'].slice(0, n));
      let z = 0;
      while (!g.ende(s)) {
        if (++z > 20000) throw new Error('kein Ende');
        const d = g.dran(s);
        for (let i = 0; i < n; i++) JSON.stringify(g.sicht(s, i));
        if (g.auto?.(s)) g.weiter(s);
        else { expect(d.length).toBeGreaterThan(0); g.zug(s, d[0], g.bot(s, d[0])); }
        if (g.id === 'uno') expect(s.hand.flat().length + s.stapel.length + s.ablage.length + 1).toBe(108);
        if (g.id === 'mensch') felderPruefen(s);
      }
      for (const i of g.ende(s).sieger) expect(i).toBeLessThan(n);
    }
  }, 60000);

for (const karte of SPIELE.arena.karten) test(`arena: zwei Computer (${karte})`, () => {
  const g = SPIELE.arena, s = g.neu(2, Math.random, [], ['dilek', 'emre'], karte);
  let bewegt = 0;
  while (!g.ende(s)) { const v = s.sp[0].p; g.tick(s, 0.05, [0, 1]); bewegt += Math.hypot(s.sp[0].p[0] - v[0], s.sp[0].p[2] - v[2]) > 0.05; s.ev = []; }
  console.log(karte, s.sp.map(m => m.k), 'Restzeit', Math.round(s.zeit), 'Schritte bewegt', bewegt);
  expect(s.sp[0].k + s.sp[1].k).toBeGreaterThan(3);
}, 60000);
test('karten: Startplätze und Herzen sind frei und erreichbar', () => {
  for (const K of Object.values(KARTEN)) for (const o of [...K.start, ...K.herzen.filter(h => !h[1])]) {
    const p = bewege({ x: o[0], y: o[1], z: o[2], vy: 0, boden: true }, 0.05, 0.05, 0.05, K);
    expect([K.id, ...o, Math.abs(p.x - o[0]) > 0.04 && Math.abs(p.z - o[2]) > 0.04 && p.y === o[1]]).toEqual([K.id, ...o, true]);
    expect(weg(o, K.start[o === K.start[0] ? 1 : 0], K)).not.toBeNull();
  }
});
for (let n = 1; n <= 4; n++) test(`boss: ${n} Computer gegen Laida`, () => {
  const g = SPIELE.boss, art = {}, aus = [];
  for (let k = 0; k < 4; k++) {
    const s = g.neu(n, Math.random, [], ['dilek', 'emre', 'mira', 'kaan']), alle = s.sp.map((_, i) => i);
    while (!g.ende(s)) { g.tick(s, 0.05, alle); JSON.stringify(g.sicht(s)); for (const e of s.ev) { if (e.e === 'laida') art[e.art] = (art[e.art] || 0) + 1; } s.ev = []; expect(Number.isFinite(s.boss.p[0])).toBe(true); }
    aus.push(`${s.aus.sieger.length ? 'Sieg' : 'verloren'} ${Math.round(420 - s.zeit)}s ${s.boss.hp} [${s.sp.map(m => m.rest)}]`);
  }
  console.log(n, art, aus.join(' | '));
  expect(art.wurf).toBeGreaterThan(5);
}, 120000);
/* Mensch ärgere dich nicht: Stellung vorgeben, Spieler 0 hat gewürfelt */
const stellung = (fig, wurf) => { const g = SPIELE.mensch; return { ...g.neu(fig.length, Math.random), fig, dran: 0, phase: 'zieh', wurf }; };
const kann = s => SPIELE.mensch.sicht(s, 0).kann;
test('mensch: Sicherheitsfelder liegen für alle Farben gleich und sind keine Startfelder', () => {
  for (const farbe of [0, 1, 2, 3]) { expect(SICHER.map(f => (f + 10 * farbe) % 40).sort((a, b) => a - b)).toEqual(SICHER); expect(SICHER).not.toContain(FELD(farbe, 0)); }
});
test('mensch: zwei Figuren stehen auf dem Sicherheitsfeld, keine wird geschlagen', () => {
  const g = SPIELE.mensch, fremd = stellung([[3, -1, -1, -1], [25, -1, -1, -1]], 2); // bei zwei Spielern: Feld 5 = Position 25 der zweiten Farbe
  g.zug(fremd, 0, { tu: 'zieh', k: 0 });
  expect(fremd.fig).toEqual([[5, -1, -1, -1], [25, -1, -1, -1]]); expect(fremd.log).toBeNull(); expect(fremd.sicher).toBe(0);
  const eigen = stellung([[3, 5, -1, -1], [30, -1, -1, -1]], 2);
  g.zug(eigen, 0, { tu: 'zieh', k: 0 }); expect(eigen.fig[0]).toEqual([5, 5, -1, -1]);
  // Von zwei gleichen zieht nur die gewählte weiter
  Object.assign(eigen, { dran: 0, phase: 'zieh', wurf: 1 }); expect(kann(eigen)).toEqual([0, 1]);
  g.zug(eigen, 0, { tu: 'zieh', k: 1 }); expect(eigen.fig[0]).toEqual([5, 6, -1, -1]); expect(eigen.sicher).toBeFalsy();
});
test('mensch: eine dritte Figur kommt nicht aufs Sicherheitsfeld, aber daran vorbei', () => {
  const g = SPIELE.mensch;
  for (const [fig, name] of [[[[3, 5, -1, -1], [25, -1, -1, -1]], 'gemischt'], [[[3, 5, 5, -1], [-1, -1, -1, -1]], 'zwei eigene'], [[[3, -1, -1, -1], [25, 25, -1, -1]], 'zwei fremde']]) {
    const voll = stellung(structuredClone(fig), 2);
    expect([name, kann(voll).includes(0)]).toEqual([name, false]); expect(() => g.zug(voll, 0, { tu: 'zieh', k: 0 })).toThrow('nicht ziehen');
    const vorbei = stellung(structuredClone(fig), 3); g.zug(vorbei, 0, { tu: 'zieh', k: 0 });
    expect(vorbei.fig[0][0]).toBe(6); expect(vorbei.fig[1]).toEqual(fig[1]);
  }
  // Kein Zug möglich: Der Nächste ist dran, nichts hängt
  const s = stellung([[3, 40, 41, 42], [25, 25, -1, -1]], 0); Object.assign(s, { phase: 'wurf', rnd: () => 0.2 });
  g.zug(s, 0, { tu: 'wurf' }); expect(s.wurf).toBe(2); expect(s.phase).toBe('zeig'); g.weiter(s); expect([s.dran, s.phase]).toEqual([1, 'wurf']);
});
test('mensch: auf normalen Feldern wird geschlagen, die eigene Figur blockiert', () => {
  const g = SPIELE.mensch, s = stellung([[4, 3, -1, -1], [26, 25, -1, -1]], 2);
  g.zug(s, 0, { tu: 'zieh', k: 0 }); expect(s.fig).toEqual([[6, 3, -1, -1], [-1, 25, -1, -1]]); expect(s.log).toEqual({ i: 0, j: 1 });
  expect(kann(stellung([[6, 8, -1, -1], [-1, -1, -1, -1]], 2))).toEqual([1]);
  const start = stellung([[-1, 12, -1, -1], [20, -1, -1, -1]], 6); // Herauskommen ist Pflicht und schlägt
  expect(kann(start)).toEqual([0, 2, 3]); g.zug(start, 0, { tu: 'zieh', k: 0 }); expect(start.fig[1][0]).toBe(-1);
  expect(kann(stellung([[0, 12, -1, -1], [-1, -1, -1, -1]], 4))).toEqual([0]); // Startfeld freimachen
  expect(kann(stellung([[0, 12, -1, -1], [25, 25, -1, -1]], 5))).toEqual([1]); // außer das Sicherheitsfeld davor ist voll
});
for (const n of [2, 3, 4]) test(`mensch: 150 Computerrunden zu ${n} enden, die Sicherheitsfelder werden genutzt`, () => {
  const g = SPIELE.mensch; let paare = 0;
  for (let r = 0; r < 150; r++) {
    const s = g.neu(n, Math.random);
    for (let z = 0; !g.ende(s); z++) {
      if (z > 20000) throw new Error('kein Ende');
      if (g.auto(s)) g.weiter(s); else g.zug(s, s.dran, g.bot(s, s.dran));
      paare += felderPruefen(s);
    }
  }
  expect(paare).toBeGreaterThan(50);
}, 60000);
test('mensch: eine Runde von vor den Sicherheitsfeldern läuft weiter', () => {
  const g = SPIELE.mensch, s = g.neu(4, Math.random); delete s.sicher; Object.assign(s, { fig: [[5, 6, -1, -1], [15, 3, -1, -1], [40, 2, -1, -1], [35, 9, -1, -1]] });
  JSON.stringify(g.sicht(s, 0));
  while (!g.ende(s)) { if (g.auto(s)) g.weiter(s); else g.zug(s, s.dran, g.bot(s, s.dran)); felderPruefen(s); }
});
test('schiffe: Aufstellung', () => { for (let i = 0; i < 200; i++) { const f = zufall(); expect(gueltig(f)).toBe(true); expect(new Set(f.flatMap(felder)).size).toBe(17); } });
test('uno: fremde Handkarten bleiben geheim', () => {
  const g = SPIELE.uno, s = g.neu(2, Math.random);
  const v = g.sicht(s, 0);
  expect(v.hand).toBe(s.hand[0]); expect(JSON.stringify(v)).not.toContain(JSON.stringify(s.hand[1]));
});
/* Uno-Runde mit festen Handkarten: Der Rest liegt im Stapel, es bleiben immer 108 Karten. */
function unoTisch(haende, { dran = 0, richtung = 1, oben = [0, '5'] } = {}) {
  const g = SPIELE.uno, s = g.neu(haende.length, Math.random), alle = [...s.hand.flat(), ...s.stapel, s.oben];
  const hol = ([f, w]) => { const p = alle.findIndex(k => k.f === f && k.w === w); if (p < 0) throw new Error(`Karte fehlt: ${f} ${w}`); return alle.splice(p, 1)[0]; };
  s.oben = hol(oben); s.farbe = s.oben.f; s.hand = haende.map((h, i) => h.flatMap(k => (k === R ? [0, 1, 2].map(f => [f, `${i + 1}`]) : [k])).map(hol)); s.stapel = alle; Object.assign(s, { dran, richtung });
  return { g, s, zahl: () => s.hand.map(h => h.length), alle: () => s.hand.flat().length + s.stapel.length + s.ablage.length + 1,
    lege: (i, w, mehr) => g.zug(s, i, { tu: 'legen', id: s.hand[i].find(k => k.w === w).id, farbe: 1, uno: true, ...mehr }), nimm: i => g.zug(s, i, { tu: 'ziehen' }) };
}
const R = 'drei Zahlenkarten', P2 = [[0, '+2'], [1, '+2'], [2, '+2'], [3, '+2']], P4 = [4, '+4'];
test('uno: +2 auf +2 gibt dem ersten Leger vier Karten', () => {
  const t = unoTisch([[P2[0], R], [P2[1], R]]);
  t.lege(0, '+2'); expect([t.s.dran, t.s.plus, ...t.zahl()]).toEqual([1, 2, 3, 4]);
  t.lege(1, '+2'); expect([t.s.dran, t.s.plus, t.s.log.kontert]).toEqual([0, 4, true]); expect(t.g.sicht(t.s, 0).plus).toBe(4);
  t.nimm(0); expect([t.s.dran, t.s.plus, ...t.zahl()]).toEqual([1, 0, 7, 3]); expect(t.s.log).toEqual({ i: 0, tu: 'nimmt', n: 4 }); expect(t.alle()).toBe(108);
});
for (const richtung of [1, -1]) test(`uno: Konterkette zu viert, Richtung ${richtung}`, () => {
  const t = unoTisch([[P2[0], R], [P2[1], P4, R], [P4, R], [P2[3], P4, R]], { richtung }), a = richtung === 1 ? 1 : 3;
  t.lege(0, '+2'); expect(t.s.dran).toBe(a);
  t.lege(a, '+2'); expect([t.s.dran, t.s.plus]).toEqual([2, 4]);
  t.lege(2, '+4'); expect([t.s.dran, t.s.plus]).toEqual([4 - a, 8]);
  t.lege(4 - a, '+4'); expect([t.s.dran, t.s.plus]).toEqual([0, 12]);
  t.nimm(0); expect(t.zahl()[0]).toBe(15); expect([t.s.dran, t.s.plus, t.alle()]).toEqual([a, 0, 108]);
});
test('uno: was kontert und was nicht', () => {
  const t = unoTisch([[P4, R], [P2[1], [4, 'wahl'], [1, 'aus'], [1, 'dreh'], R], [R]]);
  t.lege(0, '+4', { farbe: 0 }); const vorher = JSON.stringify(t.s);
  for (const w of ['+2', 'wahl', 'aus', 'dreh', '2']) expect(() => t.lege(1, w)).toThrow('nimm 4 Karten');
  expect(() => t.g.zug(t.s, 1, { tu: 'weiter' })).toThrow(); expect(() => t.nimm(2)).toThrow('noch nicht dran');
  expect(JSON.stringify(t.s)).toBe(vorher); expect(t.g.bot(t.s, 1)).toEqual({ tu: 'ziehen' });
  t.nimm(1); expect([t.s.dran, t.zahl()[1], t.s.gezogen]).toEqual([2, 11, null]);
  t.lege(2, '3'); expect(t.s.dran).toBe(0); // danach gilt wieder die gewählte Farbe
});
test('uno: letzte + Karte gewinnt, Uno-Strafe bleibt getrennt', () => {
  let t = unoTisch([[P2[0], R], [P2[1]]]);
  t.lege(0, '+2'); t.lege(1, '+2'); expect(t.g.ende(t.s)).toEqual({ sieger: [1] }); expect(t.zahl()).toEqual([3, 0]); expect(t.alle()).toBe(108);
  t = unoTisch([[P2[0], [0, '1']], [P2[1], R]]);
  t.lege(0, '+2', { uno: false }); expect([t.s.log.tu, t.s.plus, ...t.zahl()]).toEqual(['vergessen', 2, 3, 4]);
});
test('uno: leerer Stapel und alter Zustand hängen nicht', () => {
  const t = unoTisch([[P2[0], R], [P2[1], R]]);
  t.s.hand[1].push(...t.s.stapel.splice(1)); t.lege(0, '+2'); t.lege(1, '+2'); // übrig: eine Karte im Stapel, zwei in der Ablage
  t.nimm(0); expect([t.s.log.n, t.s.dran, t.s.plus, t.alle()]).toEqual([3, 1, 0, 108]);
  const a = unoTisch([[P2[0], R], [R]]); delete a.s.plus;
  expect(a.g.sicht(a.s, 0).plus).toBe(0); a.lege(0, '+2'); expect(a.s.plus).toBe(2); a.nimm(1); expect(a.zahl()[1]).toBe(5);
});
test('uno: Computer kontert meistens', () => {
  const t = unoTisch([[P2[0], R], [P2[1], R]]); t.lege(0, '+2');
  let k = 0; for (let i = 0; i < 1000; i++) k += t.g.bot(t.s, 1).tu === 'legen';
  expect(k).toBeGreaterThan(800); expect(k).toBeLessThan(1000);
});
test('uno: viele Computerrunden enden immer', () => {
  let konter = 0, hoch = 0;
  for (let k = 0; k < 900; k++) {
    const g = SPIELE.uno, n = 2 + k % 3, s = g.neu(n, Math.random);
    for (let z = 0; !g.ende(s); z++) {
      if (z > 20000) throw new Error('kein Ende');
      const i = s.dran, plus = s.plus, vor = s.hand[i].length, x = g.bot(s, i), da = s.stapel.length + s.ablage.length;
      g.zug(s, i, x);
      if (plus && x.tu === 'ziehen') { expect(s.hand[i].length - vor).toBe(Math.min(plus, da)); expect(s.dran).toBe((i + s.richtung + n) % n); }
      konter += !!(plus && x.tu === 'legen'); hoch = Math.max(hoch, s.plus);
      if (s.hand.flat().length + s.stapel.length + s.ablage.length + 1 !== 108) throw new Error('Karten verloren');
    }
  }
  console.log('Uno: gekontert', konter, 'höchste Summe', hoch);
  expect(konter).toBeGreaterThan(50);
}, 60000);
test('uno: Computer übernimmt bei offener Summe', async () => {
  const b = [], r = new Raum({ code: 'TEST', spiel: 'uno' });
  r.rein('a', { name: 'A', fig: 'dilek' }, () => {}); r.rein('b', { name: 'B', fig: 'emre' }, m => b.push(m)); r.nachricht('a', { t: 'start' });
  const t = unoTisch([[P2[0], R], [P2[1], R]], { dran: 1, oben: [1, '5'] }); r.s = t.s;
  r.nachricht('b', { t: 'zug', z: { tu: 'legen', id: t.s.hand[1][0].id, uno: false } }); expect([t.s.dran, t.s.plus]).toEqual([0, 2]);
  r.raus('a'); await new Promise(f => setTimeout(f, 2300));
  expect(['nimmt', 'legt']).toContain(t.s.log.tu); expect([t.s.dran, t.s.log.i, t.s.plus]).toEqual([1, 0, t.s.log.tu === 'legt' ? 4 : 0]);
  expect(b.findLast(m => m.t === 'stand').v.plus).toBe(t.s.plus); r.raus('b');
});
test('raum: beitreten, gehen, Computer übernimmt', async () => {
  const a = [], b = []; let zu = false;
  const r = new Raum({ code: 'TEST', spiel: 'viergewinnt', leer: () => { zu = true; } });
  r.rein('a', { name: 'A', fig: 'dilek' }, m => a.push(m)); r.rein('b', { name: 'A', fig: 'emre' }, m => b.push(m));
  expect(r.plaetze[1].name).toBe('A 2');
  expect(() => r.nachricht('b', { t: 'start' })).toThrow();
  r.nachricht('a', { t: 'start' });
  expect(b.at(-1).t).toBe('stand');
  const d = r.s.dran; expect(() => r.nachricht(d ? 'a' : 'b', { t: 'zug', z: { c: 1 } })).toThrow('noch nicht dran');
  r.nachricht(d ? 'b' : 'a', { t: 'zug', z: { c: 1 } }); expect(r.s.f[1]).toBe(d);
  r.raus('b'); expect(r.plaetze[1].bot).toBe(true);
  r.raus('a'); expect(zu).toBe(true);
});
