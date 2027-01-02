/* Die drei Wolfsburgen: Jedes Level ist zu schaffen, alle Möhren sind erreichbar, und das ganze Abenteuer läuft von Anfang bis Ende durch */
import { test, expect } from 'bun:test';
import G, { GEGNER, LEINE, RUHE, T, WEIT, levelNeu } from '../regeln/burgen.js';
import { F, LEVEL, WELTEN, karte } from '../regeln/burgenkarten.js';
import { ergebnis } from '../regeln/rekorde.js';
import { MUENZEN } from '../regeln/muenzen.js';
import { kampf, suche } from './burgen-spieler.js';

const los = (n = 1, lv = 0) => { const s = G.neu(n, Math.random, [], [], 'welt1'); levelNeu(s, lv); s.ph = 'los'; s.geg = []; s.ev = []; return s; };
const schritte = (s, n, k = 0) => { for (let i = 0; i < n; i++) { s.sp.forEach((p, j) => { p.k = Array.isArray(k) ? k[j] : k; }); G.schritt(s); } };

LEVEL.forEach((l, i) => test(`level: „${l.name}“ ist zu schaffen, mit Kanal und allen Möhren`, () => { const r = suche(i); expect(r).toMatchObject({ ziel: true, kanal: true, moehren: [0, 1, 2] }); }, 60000));
test('level: Gegner sind bekannt und stehen nicht in der Wand', () => {
  LEVEL.forEach((l, i) => { const K = karte(i); expect(!!K.saal).toBe(!!l.burg); for (const [art, x, y] of K.gegner) { expect(GEGNER[art]).toBeDefined(); if (art !== 'banane') expect('#='.includes(K.g[Math.floor((y - 4) / F) * K.W + Math.floor(x / F)])).toBe(false); } });
});
test('ablauf: vom Anfang bis Yusuf frei ist', () => {
  const s = G.neu(2, Math.random, [], [], 'welt1'), gesehen = new Set(); let n = 0; s.ph === 'text' || expect(s.ph).toBe('text');
  while (!G.ende(s) && n++ < 60000) { gesehen.add(s.lv); s.sp.forEach((p, i) => { p.k = n % 40 < 3 ? T.sprung : 0; p.unv = 9; if (s.ph === 'los' && !i) { if (s.K.ziel) p.x = s.K.ziel[0] + 5; else if (!s.boss) p.x = s.K.saal[0] + 80; else if (s.boss.hp && s.boss.tut !== 'auftritt') { s.boss.hp = Math.min(s.boss.hp, 1); if (!s.boss.weg && s.boss.tut !== 'tot') { p.x = s.boss.x; p.y = s.boss.y - s.boss.h + 4; p.vy = 3; p.boden = false; p.auf = -1; s.boss.unv = 0; } } p.vy ||= 0; } }); G.schritt(s); if (n % 50 === 0) JSON.stringify(G.sicht(s)); s.ev = []; }
  expect([...gesehen]).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]); expect(G.ende(s)).toEqual({ sieger: [0, 1] }); expect(ergebnis('burgen', 'welt1', s, 0, [0, 1])).toBeGreaterThan(1500); expect(MUENZEN.burgen.anzahl(s, 0)).toBeGreaterThan(0);
});
test('kanal: hinunter, Münzen holen und weiter vorn wieder heraus', () => {
  const s = los(2), K = s.K; Object.assign(s.sp[0], { x: K.kanal[0], y: K.kanal[1] }); schritte(s, 5); schritte(s, 3, [T.runter, 0]); expect(s.kanal).not.toBe(null); schritte(s, 120); expect(s.unten).toBe(1); s.sp.forEach(p => expect(p.x > K.raum[0] && p.x < K.raum[1]).toBe(true));
  schritte(s, 60, T.rechts); expect(s.mu).toBeGreaterThan(0); Object.assign(s.sp[1], { x: K.raum[2][0], y: K.raum[2][1], vx: 0 }); schritte(s, 4); schritte(s, 3, [0, T.runter]); schritte(s, 120); expect(s.unten).toBe(0); expect(Math.abs(s.sp[0].x - K.aus[0])).toBeLessThan(60); expect(K.aus[0]).toBeGreaterThan(K.kanal[0]);
});
test('kiste und Kraft: groß werden, werfen, einfrieren, ein Treffer macht wieder klein', () => {
  const s = los(1), p = s.sp[0], K = s.K, i = +Object.keys(K.inhalt).find(k => K.inhalt[k] === 'knoedel'), x = (i % K.W + 0.5) * F; Object.assign(p, { x, y: 384 }); schritte(s, 25, T.sprung); expect(s.g[i]).toBe('g'); expect(s.it.length).toBe(1); s.it[0].x = p.x; s.it[0].y = p.y; s.it[0].t = 20; schritte(s, 1); expect(p.kraft).toBe(1);
  p.kraft = 3; p.unv = 0; p.r = 1; s.geg = [{ id: 1, art: 'erdbeere', x: p.x + 80, y: 384, vx: 0, vy: 0, hp: 1, t: 0, eis: 0, z: 0, wach: true }]; schritte(s, 60); s.geg[0].x = p.x + 90; schritte(s, 30, T.wurf); expect(s.geg[0].eis).toBeGreaterThan(0);
  s.geg[0].eis = 0; s.geg[0].x = p.x; p.unv = 0; schritte(s, 1); expect(p.kraft).toBe(1); p.unv = 0; s.geg[0].x = p.x; schritte(s, 1); expect(p.kraft).toBe(0); p.unv = 0; s.geg[0].x = p.x; schritte(s, 1); expect(p.tot).toBeGreaterThan(0);
});
test('draufspringen: Erdbeere platzt, Ananas sticht', () => {
  for (const [art, weg] of [['erdbeere', true], ['ananas', false]]) { const s = los(1), p = s.sp[0]; s.geg = [{ id: 1, art, x: 300, y: 384, vx: 0, vy: 0, hp: 1, t: 0, eis: 0, z: 0, wach: true }]; Object.assign(p, { x: 300, y: 300, vy: 4, boden: false, unv: 0 }); schritte(s, 14); expect(s.geg.length === 0).toBe(weg); expect(p.tot > 0).toBe(!weg); }
});
test('zusammen: Wer stirbt oder zu weit hinten ist, kommt im Korb nach; ohne Leben ist Schluss', () => {
  const s = los(2), [a, b] = s.sp; b.y = 700; schritte(s, 2); expect(b.tot).toBeGreaterThan(0); const l = s.leben; schritte(s, 140); expect(b.korb).toBeGreaterThan(0); schritte(s, 60); schritte(s, 2, [0, T.sprung]); expect(b.korb).toBe(0); expect(s.leben).toBe(l);
  a.x = 60 * F; a.y = 200; a.vy = 0; schritte(s, 2); expect(b.korb).toBeGreaterThan(0); a.y = b.y = 900; a.korb = b.korb = 0; s.leben = 2; schritte(s, 900); expect(G.ende(s)).toEqual({ sieger: [] });
});
test('zusammenbleiben: Vorn geht es erst weiter, wenn alle nachkommen, und niemand stirbt am Bildrand', () => {
  for (const lv of [0, 1, 3, 4, 6, 7]) { const s = los(2, lv), [a, b] = s.sp; let weit = 0; for (let i = 0; i < 900; i++) { s.geg = []; a.unv = 9; b.ruhe = 0; const r = a.rett; schritte(s, 1, [T.rechts | (i % 50 < 25 ? T.sprung : 0), 0]); if (a.tot === 1 && a.y > 480) expect(r).toBeLessThan(2); if (!a.korb && !a.tot) weit = Math.max(weit, a.x - b.x); } expect(weit).toBeLessThanOrEqual(WEIT + 1); expect(b.korb + b.tot).toBe(0); }
  const s = los(2), [a, b] = s.sp; s.g = s.g.map((c, i) => (i >= 12 * s.K.W ? '#' : ' ')); s.K = { ...s.K, g: s.g, platten: [] }; s.fall = []; a.y = b.y = 12 * 32; schritte(s, 300, [T.rechts, T.runter]); expect(a.x - b.x).toBeLessThanOrEqual(LEINE + 1); expect(a.wart).toBeGreaterThan(0); expect(G.sicht(s).sp[0][6] & 4096).toBe(4096);
  const x = a.x; schritte(s, 60, [T.rechts, T.rechts]); expect(a.x).toBeGreaterThan(x + 100); schritte(s, 300, [0, T.links]); expect(a.x - b.x).toBeLessThanOrEqual(LEINE + 1);
  schritte(s, RUHE + 30, [T.rechts, 0]); expect(b.korb).toBeGreaterThan(0); schritte(s, 500, [T.rechts, 0]); expect(b.korb).toBeGreaterThan(0); schritte(s, 90, [0, 0]); schritte(s, 2, [0, T.sprung]); expect(b.korb).toBe(0); // wer nichts drückt, hält die anderen nicht auf
});
test('zusammenbleiben: Wer wegen des Wartens in die Grube fällt, verliert kein Leben', () => {
  const s = los(2), [a] = s.sp, l = s.leben; a.rett = 50; a.y = 900; schritte(s, 1); expect(a.korb).toBeGreaterThan(0); expect(s.leben).toBe(l);
});
test('laterne: Nach dem Fehlversuch geht es dort weiter, geholte Münzen bleiben weg', () => {
  const s = los(1), p = s.sp[0], [x, y] = s.K.laternen[0], o = s.g.indexOf('o'); s.g[o] = ' '; Object.assign(p, { x, y }); schritte(s, 2); expect(s.laterne).toBe(0); p.y = 900; schritte(s, 100); expect(s.ph).toBe('text'); expect(Math.abs(p.x - x)).toBeLessThan(5); expect(s.g[o]).toBe(' '); schritte(s, 80); expect(s.ph).toBe('los');
});
test('weg: Wer die Verbindung verliert, stört nicht und kommt im Korb zurück', () => {
  const s = los(2); G.tick(s, 0.05, [1]); expect(s.sp[1].weg).toBe(true); s.sp[0].x = 50 * F; for (let i = 0; i < 40; i++) G.tick(s, 0.05, [1]); expect(s.sp[0].x).toBeGreaterThan(40 * F); G.tick(s, 0.05, []); expect(s.sp[1].weg).toBe(false); expect(s.sp[1].korb).toBeGreaterThan(0);
  expect(() => G.zug(s, 0, { tu: 'k', k: 99 })).toThrow(); expect(() => G.zug(s, 0, { tu: 'x' })).toThrow();
});
test('bosse: alle zu besiegen, Gandon ist der stärkste', () => {
  const quote = (lv, n = 1, k = 0.8) => { let m = 0; for (let i = 0; i < 40; i++) if (kampf(lv, n, k).sieg) m++; return m; }, [g, s, w] = [2, 5, 8].map(lv => quote(lv)); expect(g).toBeGreaterThan(30); expect(s).toBeGreaterThan(22); expect(quote(8, 2, 0.92)).toBeGreaterThan(28); expect(w).toBeLessThan(s); expect(WELTEN.map(q => q.boss)).toEqual(['gundi', 'sirto', 'gandon']);
}, 60000);
test('stand: klein genug für lange Leitungen', () => { for (let i = 0; i < 9; i++) { const s = los(4, i); s.geg = []; levelNeu(s, i); s.ph = 'los'; schritte(s, 200, T.rechts); expect(JSON.stringify(G.sicht(s)).length).toBeLessThan(6000); } });
