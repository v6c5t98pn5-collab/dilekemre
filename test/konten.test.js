/* Konto, Münzen, Shop: Kauf, Übergang vom Gast ins Konto, Doppelbuchung, falsche Eingaben, kaputte Datei, Geheimes bleibt geheim */
import { afterAll, expect, test } from 'bun:test';
import { mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { SPIELE } from '../regeln/alle.js';
import { muenzeBei } from '../regeln/flug.js';
import { lohn, MUENZEN, TAG } from '../regeln/muenzen.js';
import { Raum } from '../regeln/raum.js';
import { Streu } from '../regeln/streumuenzen.js';
import { erlaubt, LAENGSTENS, lies, REITER, schreib, seltenheit, STELLEN, teil, VORRAT } from '../regeln/shop.js';
import { Konten } from '../server/konten.js';
import { Rekorde } from '../server/rekorde.js';
const datei = () => mkdtempSync(tmpdir() + '/kon-') + '/unter/konten.json', K = n => String(n).repeat(32), da = () => true;
const reich = (k, key, m) => { k.kasse(key, true).m = m; };

test('Preistabelle: Kennungen eindeutig, Preise in den Stufen, jede Stelle im Shop zu finden', () => {
  for (const [v, l] of Object.entries(VORRAT)) {
    expect(new Set(l.map(t => t[0])).size).toBe(l.length);
    expect(l.some(t => t[2] === 0)).toBe(true);
    for (const [id, name, preis] of l) { expect(id).toMatch(/^[a-z]+$/); expect(name).toBeTruthy(); expect(preis === 0 || preis >= 300 && preis <= 40000 && Number.isInteger(preis)).toBe(true); expect(teil(`${v}:${id}`).preis).toBe(preis); }
  }
  expect(REITER.flatMap(r => r[1]).sort()).toEqual(Object.keys(STELLEN).sort());
  expect(Object.keys(STELLEN).map(s => `${s}:${VORRAT[STELLEN[s][1]].map(t => t[0]).sort((a, b) => b.length - a.length)[0]}`).join(',').length).toBeLessThan(LAENGSTENS);
  expect([seltenheit(0), seltenheit(300), seltenheit(15000)]).toEqual([0, 1, 5]);
});
test('Aussehen: nur Bekanntes, nur Eigenes, keine Fallen', () => {
  expect(schreib(lies('hf:pink,fr:iro'))).toBe('fr:iro,hf:pink');
  for (const x of ['fr:constructor', '__proto__:kurz', 'constructor:x', 'fr:iro:x', 'fr', '', null, 7, {}, ['fr:iro'], 'fr:iro,'.repeat(200)]) expect(lies(x)).toEqual({});
  expect(erlaubt('fr:kurz,hu:krone,oc:gold', new Set(['fa:gold']))).toBe('fr:kurz,oc:gold');
  expect(teil('constructor')).toBe(null); expect(teil({})).toBe(null);
});
test('Kaufen: Preis vom Server, nie doppelt, nie ins Minus', () => {
  const k = new Konten(null), a = K('a');
  expect(() => k.kaufe(a, 'hu:krone')).toThrow('fehlen noch 12000'); reich(k, a, 12500);
  expect(k.kaufe(a, 'hu:krone')).toBe(true); expect(k.kaufe(a, 'hu:krone')).toBe(false); expect(k.stand(a)).toMatchObject({ m: 500, b: ['hu:krone'] });
  expect(() => k.kaufe(a, 'fr:lang')).toThrow('fehlen noch 100'); expect(() => k.kaufe(a, 'hu:gibtsnicht')).toThrow(); expect(() => k.kaufe(a, '__proto__')).toThrow(); expect(() => k.kaufe(a, ['hu:krone'])).toThrow();
  expect(k.kaufe(a, 'fr:kurz')).toBe(false); expect(k.stand(a).b).toEqual(['hu:krone']);
  k.zieh(a, 'emre', 'hu:krone,fr:iro,ha:kakao'); expect(k.stand(a).a).toEqual({ emre: 'ha:kakao,hu:krone' });
  expect(() => k.zieh(a, '__proto__', 'ha:kakao')).toThrow(); expect(() => k.zieh(a, 'laida', 'ha:kakao')).toThrow(); expect(k.aussehen(a, 'constructor')).toBe('');
  k.zieh(a, 'emre', ''); expect(k.stand(a).a).toEqual({});
});
test('Tagesgrenze, auch gegen den Computer', () => {
  const k = new Konten(null), a = K('a');
  expect(k.verdient(a, 500, true)).toEqual({ plus: 500, voll: false }); expect(k.verdient(a, 500, true)).toEqual({ plus: TAG.computer - 500, voll: true });
  expect(k.verdient(a, 5000).plus).toBe(TAG.alles - TAG.computer); expect(k.verdient(a, 5).plus).toBe(0);
  k.kasse(a).tag[0]--; expect(k.verdient(a, 5).plus).toBe(5); for (const x of [-5, 1.5, NaN, '7', null]) expect(k.verdient(a, x)).toBe(null);
});
test('Gast → Konto: alles kommt genau einmal an, auch von zwei Geräten', async () => {
  const k = new Konten(null), a = K('a'), b = K('b');
  reich(k, a, 1500); k.kaufe(a, 'hu:cap'); k.zieh(a, 'dilek', 'hu:cap'); reich(k, b, 900); k.kaufe(b, 'hu:cap'); k.kaufe(b, 'bi:rund'); k.zieh(b, 'dilek', 'bi:rund'); k.zieh(b, 'emre', 'bi:rund');
  const [e, zwei] = await Promise.allSettled([k.anlegen(a, { name: 'Mia', pw: 'geheim1' }, 'dilek', da), k.anlegen(a, { name: 'mia', pw: 'geheim1' }, 'dilek', da)]);
  expect(zwei.status).toBe('rejected'); expect(e.value.code).toMatch(/^([A-Z2-9]{4}-){3}[A-Z2-9]{4}$/); expect(k.stand(a)).toMatchObject({ name: 'Mia', m: 1000, b: ['hu:cap'], a: { dilek: 'hu:cap' } });
  await expect(k.anlegen(a, { name: 'Zwei', pw: 'geheim1' }, 'dilek', da)).rejects.toThrow('schon angemeldet');
  await k.anmelden(b, { name: ' MIA ', pw: 'geheim1' }, da); // 0 Münzen übrig, die zweite Kappe wird erstattet
  expect(k.stand(b)).toMatchObject({ m: 1500, b: ['hu:cap', 'bi:rund'], a: { dilek: 'hu:cap', emre: 'bi:rund' } }); expect(k.stand(a).m).toBe(1500);
  k.abmelden(b); expect(k.stand(b)).toMatchObject({ name: null, m: 0, b: [] }); await k.anmelden(b, { name: 'mia', pw: 'geheim1' }, da); expect(k.stand(b).m).toBe(1500);
});
test('Tagesgrenze lässt sich mit neuen Gästen nicht umgehen', async () => {
  const k = new Konten(null); k.verdient(K(1), 1500); await k.anlegen(K(1), { name: 'Lea', pw: 'geheim1' }, 'emre', da);
  k.verdient(K(2), 1500); await k.anmelden(K(2), { name: 'Lea', pw: 'geheim1' }, da); expect(k.stand(K(2)).m).toBe(1500);
});
test('Anmelden: gleiche Meldung, Bremse, Sitzungen, Passwort ändern, Code, löschen', async () => {
  const k = new Konten(null), a = K('a'), b = K('b'), c = K('c'), m = async p => { try { await p; } catch (e) { return e.message; } };
  for (const [n, p] of [['x', 'geheim1'], ['Emre', 'kurz'], ['<b>x</b>', 'geheim1'], ['a'.repeat(15), 'geheim1'], [{}, 'geheim1'], ['Emre', 7], [' ', 'geheim1'], ['Emre', 'x'.repeat(201)]]) await expect(k.anlegen(a, { name: n, pw: p }, 'emre', da)).rejects.toThrow();
  const { marke, code } = await k.anlegen(a, { name: 'Emre', pw: 'geheim1' }, 'emre', da);
  expect(await m(k.anlegen(b, { name: 'EMRE', pw: 'geheim1' }, 'emre', da))).toContain('schon');
  expect(await m(k.anmelden(b, { name: 'Emre', pw: 'falsch1' }, da))).toBe(await m(k.anmelden(b, { name: 'Niemand', pw: 'falsch1' }, da)));
  const f = await Promise.all(Array.from({ length: 12 }, () => m(k.anmelden(b, { name: 'Emre', pw: 'falsch2' }, da)))); expect(f.filter(x => x.includes('Zu viele')).length).toBeGreaterThan(7);
  expect(await m(k.anmelden(b, { name: 'Emre', pw: 'geheim1' }, da))).toContain('Zu viele'); k.bremse.da.clear();
  expect(k.weiter(c, marke)).toBeTruthy(); expect(k.weiter(b, 'f'.repeat(64))).toBe(null); expect(k.weiter(b, { a: 1 })).toBe(null); expect(k.konto(b)).toBe(null);
  expect(await m(k.aendern(a, { alt: 'falsch1', pw: 'neues-pw' }))).toContain('stimmt nicht'); const n = await k.aendern(a, { alt: 'geheim1', pw: 'neues-pw' });
  expect(k.weiter(b, marke)).toBe(null); expect(k.konto(c)).toBe(null); expect(k.weiter(b, n.marke)).toBeTruthy(); k.abmelden(b, n.marke); expect(k.weiter(b, n.marke)).toBe(null);
  expect(await m(k.retten(b, { name: 'Emre', code: 'AAAA-BBBB-CCCC-DDDD', pw: 'drittes1' }, da))).toContain('Code'); const r = await k.retten(b, { name: 'emre', code: code.toLowerCase().replaceAll('-', ' '), pw: 'drittes1' }, da);
  expect(r.code).not.toBe(code); k.abmelden(b, r.marke); expect(await m(k.retten(b, { name: 'Emre', code, pw: 'viertes1' }, da))).toContain('Code');
  await k.anmelden(b, { name: 'Emre', pw: 'drittes1' }, da); expect(await m(k.loeschen(b, { pw: 'nein-nein' }))).toContain('stimmt nicht'); await k.loeschen(b, { pw: 'drittes1' }); expect(k.konto(b)).toBe(null); expect(k.namen.size).toBe(0);
});
test('Gerät ist weg, bevor das Rechnen fertig ist: kein halbes Konto', async () => { const k = new Konten(null); expect(await k.anlegen(K('a'), { name: 'Emre', pw: 'geheim1' }, 'emre', () => false)).toBe(null); expect(k.namen.size).toBe(0); });
test('Speicher: Rechte, nichts Geheimes im Klartext, Neustart, kaputte Datei, keine Doppelbuchung danach', async () => {
  const d = datei(), k = new Konten(d), a = K('a'); reich(k, a, 700); const { marke, code } = await k.anlegen(a, { name: 'Emre', pw: 'Geheim-99' }, 'emre', da); reich(k, K('b'), 50); expect(k.schonDa(a, 'abcdef')).toBe(false); k.sichern();
  const t = readFileSync(d, 'utf8'); for (const x of [a, K('b'), marke, code, code.replaceAll('-', ''), 'Geheim-99']) expect(t).not.toContain(x); expect(statSync(d).mode & 0o777).toBe(0o600); expect(t).toContain('$argon2id$');
  const z = new Konten(d); expect(statSync(d + '.sicher').mode & 0o777).toBe(0o600); z.weiter(K('c'), marke); expect(z.stand(K('c')).m).toBe(700); expect(z.stand(K('b')).m).toBe(50); expect(z.schonDa(a, 'abcdef')).toBe(true);
  writeFileSync(d, '{kaputt'); const y = new Konten(d); y.weiter(a, marke); expect(y.stand(a).m).toBe(700); expect(readdirSync(d.replace('/konten.json', '')).some(f => f.includes('kaputt'))).toBe(true);
});
test('Rekorde: Gerät und Konto werden zusammengeführt, genau einmal', () => {
  const r = new Rekorde(null); r.trage('g', 'Gast', 'emre', 'huepf', null, 30); r.trage('konto:1', 'Emre', 'emre', 'huepf', null, 20); r.trage('g', 'Gast', 'emre', 'uno', null, 1); r.trage('konto:1', 'Emre', 'emre', 'uno', null, 1); r.trage('g', 'Gast', 'emre', 'wald', 'wald', 300); r.trage('konto:1', 'Emre', 'emre', 'wald', 'wald', 100);
  r.zusammen('g', 'konto:1', 'Emre', 'kaan'); r.zusammen('g', 'konto:1', 'Emre', 'kaan');
  expect([r.liste('konto:1', 'huepf').l, r.liste('konto:1', 'uno').ich.w, r.liste('konto:1', 'wald', 'wald').ich.w]).toEqual([[{ p: 1, name: 'Emre', fig: 'kaan', w: 30, ich: true }], 2, 100]); expect(r.liste('g', 'uno').ich).toBe(null);
  r.loesche('konto:1'); expect(r.liste('x', 'uno').l).toEqual([]);
});
test('Lohn: Höchstwert je Runde, Mindestdauer, Unsinn gibt nichts', () => {
  expect(lohn('huepf', 8, 60)).toBe(32); expect(lohn('huepf', 9999, 9999)).toBe(MUENZEN.huepf.je * MUENZEN.huepf.hoechst); expect(lohn('flug', 30, 5)).toBe(10); expect(lohn('flug', 0, 5, 10)).toBe(0); expect(lohn('flug', 0, 30, 10)).toBe(10);
  for (const x of [[NaN, 9], [1.5, 9], [-1, 9], [3, NaN], [3, -1]]) expect(lohn('flug', ...x)).toBe(0); for (const s of ['wald', 'hotel', 'constructor', null]) expect(lohn(s, 5, 50)).toBe(0);
});
test('Flug: Münzen nur, wo welche liegen; der Raum meldet sie einmal je Mensch', () => {
  const G = SPIELE.flug, s = G.neu(2, () => 0.5); s.start = Date.now() - 60000; let n = 0; for (let k = 0; k <= 9; k++) { const y = muenzeBei(s.seed, k); if (y !== null) { n++; expect(Math.abs(y)).toBeLessThan(50); } }
  G.zug(s, 0, { p: 9, m: 999 }); expect(s.mu).toEqual([n, 0]); G.zug(s, 0, { p: 9, m: 2 }); expect(s.mu[0]).toBe(n); G.zug(s, 1, { p: 9, m: 'x' }); expect(s.mu[1]).toBe(0);
  const da = [], r = new Raum({ code: 'X', spiel: 'flug', muenzen: (p, ...e) => da.push([p.key, ...e]) }); r.rein('a', { name: 'a', fig: 'dilek' }, () => {}); r.rein('b', { name: 'b', fig: 'emre' }, () => {}); r.botDazu(); r.starten();
  r.s.mu = [4, 6, 0]; r.s.pkt = [9, 7, 0]; r.raus('b'); r.s.weg = [true, true, true]; r.schluss(); r.raus('a'); expect(da).toEqual([['b', 'flug', 6, 0, false], ['a', 'flug', 4, 0, true]]);
});
test('Aussehen im Raum: kommt nur vom Konto, wechselt nicht mitten in der Runde, Computer haben keins', () => {
  const kl = { a: 'fr:kurz', b: '' }, da = [], r = new Raum({ code: 'X', spiel: 'tictactoe', kleid: (k, f) => (f === 'emre' ? kl[k] : '') }), raum = () => da.findLast(m => m.t === 'raum').plaetze;
  r.rein('a', { name: 'a', fig: 'emre', aus: 'hu:krone' }, m => da.push(m)); expect(raum()[0].aus).toBe('fr:kurz'); r.rein('b', { name: 'b', fig: 'emre', aus: 'hu:krone' }, () => {}); expect('aus' in raum()[1]).toBe(false);
  r.nachricht('b', { t: 'fig', fig: 'emre', aus: 'hu:krone' }); expect('aus' in raum()[1]).toBe(false); r.starten(); kl.a = 'fr:iro'; r.umgezogen('a'); expect(r.plaetze[0].aus).toBe('fr:kurz'); r.raus('b'); r.raus('a');
  const c = new Raum({ code: 'Y', spiel: 'uno', kleid: () => 'fr:kurz' }); c.rein('a', { name: 'a', fig: 'emre' }, m => da.push(m)); c.botDazu(); c.allen(); expect(raum().map(p => p.aus)).toEqual(['fr:kurz', undefined]);
  c.nachricht('a', { t: 'fig', fig: 'kaan' }); expect(Object.keys(raum()[0]).sort()).toEqual(['aus', 'bereit', 'bot', 'da', 'fig', 'name', 'siege']); c.raus('a');
});
test('Münzen in allen Spielen außer Horror; eine gute Runde bringt 10 bis 100', () => {
  expect(Object.keys(MUENZEN).sort()).toEqual(Object.keys(SPIELE).filter(s => s !== 'wald' && s !== 'hotel').sort());
  for (const [s, m] of Object.entries(MUENZEN)) { expect(!!m.anzahl + !!m.streu + !!m.nach).toBe(1); expect(m.text).toBeTruthy(); expect(m.je * m.hoechst).toBeGreaterThan(10); expect(m.je * m.hoechst).toBeLessThanOrEqual(120); }
});
test('Münzen für gute Züge: ändern am Spiel nichts, nie weniger als null', () => {
  for (const [id, M] of Object.entries(MUENZEN)) if (M.nach) for (let k = 0; k < (id === 'okey' ? 1 : 5); k++) {
    const G = SPIELE[id], n = G.max, s = G.neu(n, Math.random, ['a', 'b', 'c', 'd']); let summe = 0;
    while (!G.ende(s)) { if (G.auto?.(s)) { G.weiter(s); continue; } const i = G.dran(s)[0], z = G.bot(s, i), v = M.vor?.(s, i); G.zug(s, i, z); const da = JSON.stringify(s); for (const [j, x] of M.nach(s, i, z, v)) { expect(Number.isInteger(x) && x >= 0 && j >= 0 && j < n).toBe(true); summe += x; } expect(JSON.stringify(s)).toBe(da); }
    expect(summe).toBeGreaterThan(0);
  }
}, 30000);
test('Streumünzen: erreichbar, Computer lassen sie liegen, Übung hat keine, Sammeln zählt einmal', () => {
  for (const id of ['arena', 'boss', 'hasen', 'brawl']) for (const karte of SPIELE[id].karten) {
    const s = SPIELE[id].neu(2, Math.random, ['a', 'b'], ['emre', 'dilek'], karte), q = new Streu(id, s), mu = [0, 0]; if (karte === 'uebung') { expect(q.l).toEqual([]); expect(q.tick(s, 9, [], mu)).toBe(false); continue; }
    expect(q.l.length).toBeGreaterThan(3); s.warte = 0; const [a, b] = q.l[0].p, n = q.l.length, hin = m => (id === 'brawl' ? Object.assign(m, { x: a, y: b + 45 }) : Object.assign(m, { p: [a, 0, b, 0, 0], tot: 0 })); hin(s.sp[0]);
    expect(q.tick(s, 0.05, [0, 1], mu)).toBe(false); expect(q.tick(s, 0.05, [1], mu)).toBe(true); expect(mu).toEqual([1, 0]); expect(q.e.length).toBe(1); expect(q.l.length).toBe(n - 1); expect(q.tick(s, 0.05, [1], mu)).toBe(false); expect(q.tick(s, 6, [0, 1], mu)).toBe(true); expect(q.l.length).toBe(n);
  }
});
test('Raum: Münzen nur für selbst gezogene Züge, Meldung nur bei Änderung, Lohn auch beim Gehen', () => {
  const da = [], post = [], r = new Raum({ code: 'X', spiel: 'memory', muenzen: (p, ...e) => da.push([p.key, ...e]) }); r.rein('a', { name: 'a', fig: 'dilek' }, m => post.push(m)); r.rein('b', { name: 'b', fig: 'emre' }, () => {}); r.starten();
  const mz = () => post.filter(m => m.t === 'mz').length, paar = v => { const x = r.s.k.findIndex((_, q) => r.s.weg[q] === null); return [x, r.s.k.findIndex((k, q) => q !== x && k === r.s.k[x])][v]; }; r.s.dran = 0; const n = mz(); expect(n).toBeGreaterThan(0);
  const p = [paar(0), paar(1)]; r.nachricht('a', { t: 'zug', z: { x: p[0] } }); expect(mz()).toBe(n); r.nachricht('a', { t: 'zug', z: { x: p[1] } }); expect(mz()).toBe(n + 1); expect(r.mu).toEqual([1, 0]);
  const o = [paar(0), paar(1)]; r.ziehe(0, { x: o[0] }, false); r.ziehe(0, { x: o[1] }, false); expect(r.s.pkt[0]).toBe(2); expect(r.mu).toEqual([1, 0]); r.raus('a'); r.raus('b'); expect(da).toEqual([['a', 'memory', 1, 0, false]]);
});

// ---- Über die Leitung: der echte Server, zwei Leute ----
const frei = Bun.serve({ port: 0, fetch: () => new Response('') }), PORT = frei.port; await frei.stop(true); // irgendein freier Anschluss
const srv = Bun.spawn(['bun', import.meta.dir + '/../server/server.js'], { env: { ...process.env, PORT, TEST: 1, VERSION_DATEI: '', KONTEN_DATEI: '', REKORD_DATEI: '' }, stdout: 'pipe', stderr: 'pipe' });
afterAll(() => srv.kill());
const mensch = async (key, mehr = {}) => {
  for (let i = 0; ; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch { if (i > 60) throw new Error('Server fehlt'); await Bun.sleep(100); } }
  const w = new WebSocket(`ws://127.0.0.1:${PORT}/ws`), l = []; w.onmessage = e => l.push(JSON.parse(e.data)); await new Promise(r => { w.onopen = r; });
  const p = { l, w, sende: m => w.send(JSON.stringify(m)), async warte(f, was) { for (let i = 0; i < 100; i++) { const m = l.findLast(f); if (m) return m; await Bun.sleep(50); } throw new Error('kommt nicht: ' + was); } }; p.sende({ t: 'hallo', key, name: 'Gast', fig: 'emre', ...mehr }); await p.warte(m => m.t === 'konto', 'konto'); return p;
};
test('Leitung: Konto, Münzen nachmelden, Geheimes geht nie an andere', async () => {
  const ka = 'a1'.repeat(16), kb = 'b2'.repeat(16), a = await mensch(ka), b = await mensch(kb);
  a.sende({ t: 'runde', nr: 'abcdef12', spiel: 'huepf', n: 10, dauer: 90 }); a.sende({ t: 'runde', nr: 'abcdef12', spiel: 'huepf', n: 10, dauer: 90 }); a.sende({ t: 'runde', nr: 'abcdef13', spiel: 'hotel', n: 10, dauer: 90 }); a.sende({ t: 'runde', nr: 'abcdef14', spiel: 'huepf', n: 1e9, dauer: null });
  await a.warte(m => m.t === 'muenzen', 'muenzen'); a.l.length = 0; a.sende({ t: 'konto', tu: 'neu', name: 'Prüfer', pw: 'streng-geheim' });
  const an = await a.warte(m => m.t === 'angemeldet', 'angemeldet'); expect(await a.warte(m => m.t === 'konto', 'stand')).toMatchObject({ name: 'Prüfer', m: 40 });
  a.sende({ t: 'neu', spiel: 'tictactoe' }); const { code } = await a.warte(m => m.t === 'raum', 'raum'); b.sende({ t: 'rein', code }); await b.warte(m => m.t === 'raum' && m.plaetze.length === 2, 'zwei'); a.sende({ t: 'chat', text: 'hi' }); a.sende({ t: 'kauf', id: 'hu:krone' }); a.sende({ t: 'zieh', fig: 'emre', a: 'hu:krone,ha:kakao' }); a.sende({ t: 'start' });
  await a.warte(m => m.t === 'fehler' && m.text.includes('fehlen'), 'zu wenig'); expect((await a.warte(m => m.t === 'konto' && m.a.emre, 'aussehen')).a.emre).toBe('ha:kakao'); b.sende({ t: 'rekorde' }); b.sende({ t: 'rekorde', spiel: 'huepf' }); await b.warte(m => m.t === 'rekorde' && m.spiel, 'rekorde'); await b.warte(m => m.t === 'stand', 'stand');
  const alles = JSON.stringify(b.l); for (const x of [ka, kb, an.marke, an.code, 'streng-geheim', '$argon2', 'abdruck', 'konto:']) expect(alles).not.toContain(x); expect(JSON.stringify(a.l)).not.toContain(ka);
  const c = await mensch('c3'.repeat(16), { marke: an.marke }); expect(c.l.find(m => m.t === 'konto')).toMatchObject({ name: 'Prüfer', m: 40 }); const e = await mensch('d4'.repeat(16), { marke: 'f'.repeat(64) }); expect(e.l.find(m => m.t === 'angemeldet').marke).toBe(null); expect(e.l.find(m => m.t === 'konto').name).toBe(null);
  c.sende({ t: 'konto', tu: 'pw', alt: 'streng-geheim', pw: 'noch-geheimer' }); await c.warte(m => m.t === 'angemeldet' && m.marke, 'neu'); expect((await a.warte(m => m.t === 'angemeldet' && !m.marke, 'raus')).neu).toBe(true); expect(a.l.findLast(m => m.t === 'konto').name).toBe(null);
  for (const p of [a, b, c, e]) p.w.close();
}, 20000);
test('Leitung: Mitspieler sehen nur geprüftes Aussehen, sonst nichts vom Konto', async () => {
  const ka = 'e5'.repeat(16), kb = 'f6'.repeat(16), a = await mensch(ka, { name: 'Anna', aus: 'hu:krone' }), b = await mensch(kb, { name: 'Bert' }), an = f => b.warte(m => m === b.l.findLast(x => x.t === 'raum') && f(m.plaetze[0]), 'aussehen'); // immer der neueste Stand
  a.sende({ t: 'zieh', fig: 'emre', a: 'hu:krone,ha:kakao,fr:kurz,be:phoenix' }); a.sende({ t: 'neu', spiel: 'tictactoe' }); const { code } = await a.warte(m => m.t === 'raum', 'raum'); b.sende({ t: 'rein', code }); expect((await an(p => p.aus)).plaetze[0].aus).toBe('fr:kurz,ha:kakao');
  a.sende({ t: 'zieh', fig: 'emre', a: 'ha:kakao' }); await an(p => p.aus === 'ha:kakao'); a.sende({ t: 'profil', name: 'Anna', fig: 'kaan', aus: 'hu:krone' }); await an(p => p.fig === 'kaan' && !('aus' in p)); a.sende({ t: 'profil', name: 'Anna', fig: 'emre' }); await an(p => p.aus === 'ha:kakao');
  a.sende({ t: 'chat', text: 'hi', aus: 'hu:krone' }); expect((await b.warte(m => m.t === 'chat' && m.text === 'hi', 'chat')).aus).toBe('ha:kakao'); const text = JSON.stringify(b.l.filter(m => m.t !== 'konto')); for (const x of [ka, 'krone', 'phoenix', '"m":', 'konto:', 'marke']) expect(text).not.toContain(x);
  for (const p of [a, b]) p.w.close();
}, 20000);
test('Sperre: abgemeldet, kein Anmelden, kein Code, danach alles wieder da', async () => {
  const d = datei(), x = new Konten(d), sperre = o => { writeFileSync(d.replace('konten.json', 'gesperrt.json'), JSON.stringify(o)); x.sperrZeit = 0; };
  const { id, marke, code } = await x.anlegen(K(1), { name: 'Tester', pw: 'geheim1' }, 'emre', da); reich(x, K(1), 500); x.sichern(); sperre({ [id]: {} });
  expect(x.konto(K(1))).toBe(null); expect(x.stand(K(1)).m).toBe(0); expect(x.weiter(K(2), marke)).toBe(null);
  await expect(x.anmelden(K(3), { name: 'Tester', pw: 'geheim1' }, da)).rejects.toThrow('gesperrt'); await expect(x.retten(K(3), { name: 'Tester', code, pw: 'geheim2' }, da)).rejects.toThrow('gesperrt');
  sperre({}); expect(x.weiter(K(2), marke)).toBe(id); expect(x.stand(K(2)).m).toBe(500);
});
