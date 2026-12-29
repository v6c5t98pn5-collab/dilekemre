/* Hotel Nachtruh: jede Zufallsrunde lösbar, Schlösser halten dicht, Verstecken, Verfolger, Sieg, Niederlage und Unsinn */
import { test, expect } from 'bun:test';
import hotel, { STUFEN, ziel } from '../regeln/hotel.js';
import * as K from '../regeln/hotelkarte.js';
import { TEXTE, text } from '../regeln/hoteltexte.js';
import { runde, Spieler } from './hotel-spieler.js';

const zufall = n => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const START = { e: 1, x: 11.75, z: 12.75 }, alle = () => true, ohne = k => !K.tueren[k].schloss;
const lange = (s, sek, bei) => { const ev = []; for (let t = 0; t < sek && !s.aus; t += 0.05) { bei?.(s); hotel.tick(s, 0.05, []); ev.push(...s.ev); s.ev = []; } return ev; }, ja = (ev, e) => ev.some(q => q.e === e);
const stell = (s, i, e, x, z, w = 0) => { const m = s.sp[i]; m.p = [x, z, w, 0]; m.e = e; m.schutz = 0; };
const vor = (s, i, m) => { const [x, z] = K.stelle(m); stell(s, i, m.e, x, z); };

test('Alle Möbel, Verstecke, Fundorte und Aufwachplätze sind erreichbar', () => {
  for (const m of [...K.moebel.filter(m => m.fach || m.versteck || m.ding), K.dinge.zettel, K.dinge.klingel, K.dinge.haus]) { const p = K.stelle(m), w = K.weg(START, { e: m.e, x: p[0], z: p[1] }, alle); expect([m.raum, m.art, !!w && K.abstand(m, p[0], p[1]) < 1.2]).toEqual([m.raum, m.art, true]); }
  for (const p of [...K.START, ...K.WACH]) { expect([p, K.stoesst(p.e, p.x, p.z, () => false)]).toEqual([p, false]); expect(!!K.weg(p, START, ohne)).toBe(true); }
});
test('Ohne Schlüssel kommt niemand in verschlossene Räume', () => {
  for (const r of Object.values(K.raeume)) { if (r.id === 'dtreppe') continue; const q = K.freiIn(r.id); expect([r.id, !!K.weg(START, q, ohne)]).toEqual([r.id, r.zone === 'frei']); expect([r.id, !!K.weg(START, q, alle)]).toEqual([r.id, true]); }
});
test('2000 Zufallsrunden: Alles Wichtige liegt dort, wo man schon hinkommt, und die Hinweise stimmen', () => {
  for (let n = 0; n < 2000; n++) {
    const s = hotel.neu(1, zufall(n)), zone = (a, id) => s.fach.flatMap((f, k) => (f.a === a && (!id || f.id === id) ? [K.raeume[K.faecher[k].raum].zone] : []));
    expect(zone('schluessel', 'keller')).toEqual(['frei']); expect(zone('sicherung')).toEqual(['keller', 'keller', 'keller']); expect(zone('notiz', 'schalter')).toEqual(['keller']); expect(zone('notiz', 'karte')).toEqual(['frei']); expect(zone('notiz', 'tresor')).toEqual(['buero']); expect(zone('notiz', 'taschenuhr')).toEqual(['kind']); expect(zone('schluessel', 'kurbel')).toEqual(['dach']); expect(zone('schluessel', 'z14')).toEqual(['dach']);
    expect(s.code).toMatch(/^[0-3]\d[01]\d$/); expect([...s.folge].sort()).toEqual([0, 1, 2, 3]); expect(s.zeit[1] % 5).toBe(0); expect(ziel(s)[1]).toBeTruthy();
  }
});
test('Die Runden sind wirklich verschieden', () => { const l = Array.from({ length: 40 }, (_, n) => hotel.neu(1, zufall(n * 7))); expect(new Set(l.map(s => s.code)).size).toBeGreaterThan(30); expect(new Set(l.map(s => s.fach.findIndex(f => f.id === 'keller'))).size).toBeGreaterThan(12); expect(new Set(l.map(s => s.folge.join())).size).toBeGreaterThan(12); });
for (const karte of Object.keys(STUFEN)) test(`${karte}: Ein Testspieler löst 25 Zufallsrunden nur mit den gefundenen Hinweisen`, () => {
  for (let n = 0; n < 25; n++) { const o = runde(1, zufall(n * 31 + 5), karte, { ohneIhn: true, max: 900 }); expect([n, o.s.aus?.sieger]).toEqual([n, [0]]); expect(o.art.lied).toBe(1); expect(o.art.draussen).toBe(1); }
}, 120000);
test('Mit Herrn Schweig im Haus: Wer sich versteckt, kann es schaffen', () => {
  let sieg = 0; for (let n = 0; n < 8; n++) { const o = runde(1 + n % 2, zufall(n), 'leicht', { jeder: s => { expect(Number.isFinite(s.er.x + s.er.z + s.er.w)).toBe(true); } }); expect(o.s.aus).not.toBeNull(); sieg += o.s.aus.sieger.length > 0; } expect(sieg).toBeGreaterThanOrEqual(6);
}, 120000);
test('Zu viert endet jede Runde, und nur wer draußen ist, hat gewonnen', () => {
  for (let n = 0; n < 3; n++) { const o = runde(4, zufall(n + 90), 'normal'); expect(o.s.aus.sieger).toEqual(o.s.sp.flatMap((m, i) => (m.raus ? [i] : []))); }
}, 120000);

/* Er steht vor dem Spieler im Speisesaal */
const szene = (abstand = 5, karte = 'normal') => { const s = hotel.neu(1, zufall(3), [], [], karte); s.stolper.fill(0); stell(s, 0, 1, 15.2, 8, 0); Object.assign(s.er, { e: 1, x: 15.2 + abstand, z: 8, w: Math.PI / 2, art: 'streift', bleibt: 99, ziel: { e: 1, x: 15.2, z: 8 }, weg: null }); return s; };
test('Er sieht einen vor sich, jagt und erwischt; danach wacht man woanders auf', () => {
  const s = szene(), ev = lange(s, 6); expect(ja(ev, 'jagd')).toBe(true); expect(ev.find(e => e.e === 'gefasst')).toMatchObject({ i: 0, hp: 3, wie: 'lauf' }); expect(s.er.art).toBe('weg'); lange(s, 8); expect(s.sp[0].tot).toBeLessThanOrEqual(0); expect(Math.hypot(s.sp[0].p[0] - 15.2, s.sp[0].p[1] - 8)).toBeGreaterThan(3); expect(s.sp[0].hp).toBe(3);
});
test('Durch Wände und geschlossene Türen sieht er nicht, geduckt im Dunkeln erst spät', () => {
  const s = szene(); s.er.x = 12; s.er.z = 7; s.er.ziel = null; stell(s, 0, 1, 15.2, 14); hotel.tick(s, 0.05, []); expect(s.sp[0].sicht).toBe(0);
  const a = szene(5.5); hotel.tick(a, 0.05, []); expect(a.sp[0].sicht).toBeGreaterThan(0); const b = szene(5.5); b.sp[0].duckt = true; b.sp[0].licht = false; hotel.tick(b, 0.05, []); expect(b.sp[0].sicht).toBe(0);
});
const versteck = (s, art, raum) => K.verstecke.findIndex(v => v.versteck === art && v.raum === raum);
test('Im Versteck: Wer die Luft anhält, wird nicht gefunden, wer atmet, schon', () => {
  for (const halten of [true, false]) for (let n = 0; n < 12; n++) {
    const s = szene(), k = versteck(s, 'schrank', 'speise'), v = K.verstecke[k]; Object.assign(s.er, { e: 0, x: 7, z: 6, art: 'weg', t: 99 }); vor(s, 0, v); hotel.zug(s, 0, { tu: 'rein', k }); expect(s.sp[0].vk).toBe(k); expect(s.sp[0].gesehen).toBe(false);
    const [x, z] = K.stelle(v); Object.assign(s.er, { e: 1, x, z, art: 'sucht', liste: [k], weg: null }); hotel.zug(s, 0, { tu: 'luft', an: halten }); const ev = lange(s, 5); expect(ja(ev, 'schaut')).toBe(true); expect(ja(ev, 'gefasst')).toBe(!halten); if (halten) expect(ja(ev, 'vorbei')).toBe(true);
  }
});
test('Sieht er einen ins Versteck steigen, zieht er einen heraus, auch mit angehaltener Luft', () => {
  const s = szene(6), k = versteck(s, 'schrank', 'speise'); vor(s, 0, K.verstecke[k]); s.er.x = s.sp[0].p[0] + 2; s.er.z = 9; s.er.w = 0.6; s.er.weg = null; hotel.tick(s, 0.05, []); expect(s.sp[0].sicht).toBeGreaterThan(0); hotel.zug(s, 0, { tu: 'rein', k }); expect(s.sp[0].gesehen).toBe(true); hotel.zug(s, 0, { tu: 'luft', an: true }); const ev = lange(s, 8); expect(ja(ev, 'holt')).toBe(true); expect(ev.find(e => e.e === 'gefasst').wie).toBe('versteck');
});
test('Die Luft reicht nicht ewig, und jedes Versteck fasst nur eine Person', () => {
  const s = hotel.neu(2, zufall(1)); s.er.t = 99; const k = versteck(s, 'theke', 'halle'); for (const i of [0, 1]) { vor(s, i, K.verstecke[k]); hotel.zug(s, i, { tu: 'rein', k }); } expect(s.sp.map(m => m.vk)).toEqual([k, -1]); hotel.zug(s, 0, { tu: 'luft', an: true }); expect(ja(lange(s, 9), 'japst')).toBe(true); expect(s.sp[0].haelt).toBe(false); hotel.zug(s, 0, { tu: 'raus' }); expect(s.sp[0].vk).toBe(-1);
});
test('Er hört Rennen, Türen und Klirren, Schleichen nicht', () => {
  const hoert = tu => { const s = hotel.neu(1, zufall(2)); s.stolper.fill(0); stell(s, 0, 1, 11, 5.2); Object.assign(s.er, { e: 1, x: 11, z: 12.5, w: Math.PI, art: 'horcht', t: 99 }); return ja(lange(s, 1.5, s => { tu(s); s.er.w = Math.PI; }), 'hoert'); };
  expect(hoert(s => { s.sp[0].strecke = 0.23; })).toBe(true); expect(hoert(s => { s.sp[0].duckt = true; s.sp[0].strecke = 0.06; })).toBe(false); expect(hoert(() => {})).toBe(false);
  const s = hotel.neu(1, zufall(2)), k = K.stolper.findIndex(q => q.raum === 'flur1'); s.stolper.fill(1); Object.assign(s.er, { e: 1, x: 11, z: 11, art: 'horcht', t: 99, w: Math.PI }); stell(s, 0, 1, K.stolper[k].x, K.stolper[k].z); const ev = lange(s, 0.6, s => { s.sp[0].strecke = 0.13; }); expect(ja(ev, 'klirr')).toBe(true); expect(ja(ev, 'hoert')).toBe(true); expect(s.stolper[k]).toBe(0);
});
test('Das Grammofon lockt ihn an', () => {
  const s = hotel.neu(1, zufall(2)); s.strom = 1; vor(s, 0, K.dinge.grammofon); hotel.zug(s, 0, { tu: 'ding', id: 'grammofon' }); expect(s.gram).toBeGreaterThan(10); stell(s, 0, 2, 3.5, 4); Object.assign(s.er, { e: 1, x: 18, z: 12.5, art: 'streift', bleibt: 99 }); lange(s, 14); expect(s.er.art).toBe('lauscht'); expect(K.raumBei(1, s.er.x, s.er.z)).toBe('bib');
});
test('Er zieht sich nach einer Weile zurück und kommt nie im Blickfeld wieder', () => {
  const s = hotel.neu(1, zufall(8)); s.er.t = 0.1; let da = 0, fort = 0; stell(s, 0, 1, 11, 11); s.sp[0].schutz = 1e9; const ev = lange(s, 420, s => { for (const e of s.ev) void e; }); for (const e of ev) { da += e.e === 'kommt'; fort += e.e === 'geht'; } expect(da).toBeGreaterThan(1); expect(fort).toBeGreaterThan(0);
  for (let n = 0; n < 40; n++) { const q = hotel.neu(1, zufall(n)); q.er.t = 0.01; stell(q, 0, 1, 11, 11); hotel.tick(q, 0.05, []); if (q.er.art !== 'weg') expect(q.er.e !== 1 || !K.sicht(1, 11, 11, q.er.x, q.er.z, k => q.tuer[k] === 1)).toBe(true); }
});
test('Falscher Hebel knallt und setzt zurück, richtige Folge bringt Licht', () => {
  const s = hotel.neu(1, zufall(4)); s.er.t = 999; vor(s, 0, K.dinge.strom); hotel.zug(s, 0, { tu: 'hebel', k: s.folge[0] }); expect(s.hebel).toEqual([]); s.sich = 3; hotel.zug(s, 0, { tu: 'ding', id: 'strom' }); expect(s.drin).toBe(3);
  hotel.zug(s, 0, { tu: 'hebel', k: s.folge[0] }); hotel.zug(s, 0, { tu: 'hebel', k: s.folge[2] }); expect(s.hebel).toEqual([]); expect(ja(s.ev, 'knall')).toBe(true); for (const k of s.folge) hotel.zug(s, 0, { tu: 'hebel', k }); expect(s.strom).toBe(1);
});
test('Alle Herzen weg: verloren', () => { const s = szene(4, 'albtraum'); for (let n = 0; n < 3; n++) { stell(s, 0, 1, 15.2, 8); s.sp[0].tot = 0; Object.assign(s.er, { e: 1, x: 18, z: 8, w: Math.PI / 2, art: 'jagt', i: 0, blind: 0, weg: null, neu: 0 }); lange(s, 4); } expect(s.sp[0].hp).toBe(0); lange(s, 8); expect(s.aus).toEqual({ sieger: [] }); });
test('Wer geht, hält die anderen nicht auf und wird nicht gejagt', () => { const s = hotel.neu(2, zufall(5)); Object.assign(s.er, { e: 1, x: 11, z: 9, w: Math.PI, art: 'streift', bleibt: 99 }); stell(s, 0, 2, 3.5, 4); for (let t = 0; t < 200; t++) hotel.tick(s, 0.05, [1]); expect(s.sp[1].hp).toBe(STUFEN.normal.herzen); });
test('Unsinn und Schummeln bleiben folgenlos', () => {
  const s = hotel.neu(1, zufall(6)), vorher = [...s.sp[0].p], [x, z] = vorher;
  for (const q of [null, 5, 'x', [], {}, { tu: 'pos' }, { tu: 'pos', l: 1, p: 'abc' }, { tu: 'pos', l: 1, p: [NaN, 0, 0, 0, 1] }, { tu: 'pos', l: 1, p: [3, 3, 0, 0, 1] }, { tu: 'pos', l: 1, p: [x, z, 0, 0, 3] }, { tu: 'pos', l: 9, p: [x, z - 0.1, 0, 0, 1] }, { tu: 'tuer', k: 999 }, { tu: 'tuer', k: -1 }, { tu: 'tuer', k: '1' }, { tu: 'tuer', k: K.NR.keller }, { tu: 'fach', k: 0 }, { tu: 'fach', k: 1.5 }, { tu: 'fach', k: 'constructor' }, { tu: 'rein', k: 77 }, { tu: 'rein', k: -1 }, { tu: 'ding', id: 'constructor' }, { tu: 'ding', id: '__proto__' }, { tu: 'ding', id: {} }, { tu: 'ding', id: 'tisch13' }, { tu: 'ding', id: 'haus' }, { tu: 'code', v: s.code }, { tu: 'code', v: {} }, { tu: 'zeit', h: 1e99, m: 'x' }, { tu: 'hebel', k: 1 }, { tu: 'luft', an: true }, { tu: 'raus' }]) hotel.zug(s, 0, q);
  hotel.zug(s, 7, { tu: 'raus' }); hotel.zug(s, -1, {}); expect(s.sp[0].p).toEqual(vorher); expect(s.hab).toEqual({}); expect(s.fach.every(f => !f.auf)).toBe(true); expect(s.sp[0].vk).toBe(-1); expect(s.strom).toBe(0);
  // durch die Wand und durch die verschlossene Tür
  stell(s, 0, 1, 11, 6.35); hotel.zug(s, 0, { tu: 'pos', l: 1, p: [10.9, 5.7, 0, 0, 1], licht: true }); expect(s.sp[0].p[1]).toBe(6.35); stell(s, 0, 1, 8.4, 4); hotel.zug(s, 0, { tu: 'pos', l: 1, p: [7.7, 4, 0, 0, 1] }); expect(s.sp[0].p[0]).toBe(8.4);
  vor(s, 0, K.dinge.haus); hotel.zug(s, 0, { tu: 'ding', id: 'haus' }); expect(s.tor).toBe(0); s.hab.buero = 1; vor(s, 0, K.dinge.uhr); hotel.zug(s, 0, { tu: 'zeit', h: s.zeit[0], m: s.zeit[1] }); expect(s.hab.dach).toBeUndefined(); // erst den Hinweis finden
});
test('Was der Bildschirm bekommt, verrät keine Lösung und bleibt klein', () => { const s = hotel.neu(4, zufall(7)), t = JSON.stringify(hotel.sicht(s, 0)); expect(t).not.toContain(s.code); expect(t).not.toContain(s.wert.karte); expect(t.length).toBeLessThan(2500); for (const id of Object.keys(TEXTE)) expect(text(id, 'hier').text).not.toContain('{x}'); expect(Spieler).toBeTruthy(); });
