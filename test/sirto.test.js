/* Sirto als Endboss: Bewegung, rote Schnitte, Raben, Szene, Finisher mit Planet, Stufen der Figuren */
import { test, expect } from 'bun:test';
import hasen from '../regeln/hasen.js';
import { AUFTRITT, FILM, FINISHER, FUSSBALL, PAUSE_TOT, PLANETEN, SZENE } from '../regeln/sirto.js';
import { FIG } from '../figuren.js';
import { SCHNITT, SCHNITTSCHADEN, schnitt } from '../regeln/sirtowaffen.js';
import { EPMAX, STUFEN, boni, epAb, epGut, stufeVon } from '../regeln/hasenstufen.js';
import { HASENKARTEN } from '../regeln/hasenkarten.js';
import { EXTRA, SCHUB } from '../regeln/hasenextra.js';
import { Raum } from '../regeln/raum.js';
/* Spiel, das gerade bei Sirto ankommt; mit film=false beginnt der Kampf sofort */
function boss(n = 1, { id = 'lager', film = false, phase = 0 } = {}) {
  const s = hasen.neu(n, Math.random, [], [], id); s.akt = 2; s.welle = 6; s.wolf = []; s.kommt = []; s.vorrat = 0; s.hase = []; s.pause = 0.01; for (let i = 0; i < 3 && !s.gundi; i++) hasen.tick(s, 0.05, []); if (!film) { s.gundi.neu = 0; s.gundi.phase = phase; s.sp.forEach(m => { m.schutz = 0; }); } return s;
}
const ruhig = s => { const G = s.gundi; G.pause = 99; G.hagel = 99; G.ruf = 99; G.bild = 99; s.rabpause = 99; }, alle = (s, art) => s.ev.filter(e => e.e === art);

test('Sirto ist ständig unterwegs: viel Weg je Minute, keine langen Stillstände, viele verschiedene Angriffe', () => {
  for (const phase of [0, 1, 2, 3, 4]) {
    const s = boss(1, { phase }), G = s.gundi, m = s.sp[0], arten = new Set(); let weg = 0, still = 0, laengste = 0, alt = [...G.p], n = 0;
    for (let t = 0; t < 2400; t++) { if (t % 80 === 0) m.p = [Math.sin(t * 0.004) * 12, 0, Math.cos(t * 0.004) * 12, 0, 0]; m.hp = m.max; m.tot = 0; m.rest = 3; m.fluch = null; G.phase = phase; G.hp = G.max; s.zeit = 500; if (t % 200 === 0) { s.wolf = []; s.kommt = []; } hasen.tick(s, 0.05, []); if (G.tut) arten.add(G.tut.art); s.ev = []; const d = Math.hypot(G.p[0] - alt[0], G.p[2] - alt[2]); alt = [...G.p]; if (d < 4) weg += d; n++; if (d < 0.02 && !(G.wund > 0) && !G.tut) { still++; laengste = Math.max(laengste, still); } else still = 0; }
    expect([phase, 'Meter je Minute', weg / n * 1200 > 150]).toEqual([phase, 'Meter je Minute', true]); expect([phase, 'steht höchstens 1 s', laengste <= 20 || laengste]).toEqual([phase, 'steht höchstens 1 s', true]); expect(arten.size).toBeGreaterThan(phase === 4 ? 6 : 3);
  }
}, 30000);
test('Rote Schnitte treffen, wer stehen bleibt, und lassen sich je nach Art vermeiden', () => {
  let bahn; const B = HASENKARTEN.lager.boxen.filter(b => b.y1 > 0.1); for (let x = -18; x < 18 && !bahn; x++) for (let z = -10; z < 18 && !bahn; z++) if (!B.some(b => b.x1 > x - 3 && b.x0 < x + 3 && b.z1 > z - 7 && b.z0 < z + 1)) bahn = [x, z]; // freie Bahn suchen
  const lauf = (art, tu = {}) => { const s = boss(1, { phase: 4 }), G = s.gundi, m = s.sp[0]; ruhig(s); const [X, Z] = bahn, K = HASENKARTEN.lager; G.p = [X, 0, Z, 0]; m.p = [X + (tu.x || 0), tu.y || 0, Z - 6, 0, 0]; m.hal = tu.duck ? 1 : 0; const hp = m.hp; s.schnitte = []; schnitt(s, G, art, 0, K); G.k.x = 20; G.k.z = 20; G.p = [20, 0, 20, 0]; for (let i = 0; i < 12; i++) { m.schutz = 0; hasen.tick(s, 0.05, []); m.p = [X + (tu.x || 0), tu.y || 0, Z - 6, 0, 0]; } return hp - m.hp; };
  for (const art of Object.keys(SCHNITT)) expect([art, lauf(art) >= SCHNITTSCHADEN * 0.7]).toEqual([art, true]);
  expect(lauf('steil', { x: 1.3 })).toBe(0); expect(lauf('kreuz', { x: 2 })).toBe(0); expect(lauf('tief', { y: 0.8 })).toBe(0); expect(lauf('hoch', { duck: 1 })).toBe(0); // zur Seite, springen, ducken
  expect(lauf('tief', { duck: 1 })).toBeGreaterThan(0); expect(lauf('hoch', { y: 0.4 })).toBeGreaterThan(0);
});
test('Schnitte enden an Hindernissen und bleiben nicht liegen', () => { for (const id of hasen.karten) { const s = boss(1, { id, phase: 4 }); ruhig(s); for (let i = 0; i < 24; i++) schnitt(s, s.gundi, 'steil', i * 0.262, HASENKARTEN[id]); s.ev = []; s.sp[0].p = [23, 9, 23, 0, 0]; for (let i = 0; i < 60; i++) hasen.tick(s, 0.05, []); expect(s.schnitte.length).toBe(0); expect(alle(s, 'schnittwand').length).toBeGreaterThan(3); } });
test('Raben kündigen sich an, treffen Stehende, verfehlen Laufende, lassen sich abschießen und kommen wieder', () => {
  const sturz = weg => { const s = boss(1), m = s.sp[0]; ruhig(s); m.p = [0, 0, 8.6, 0, 0]; const hp = m.hp; s.rabpause = 0; let warn = 0; for (let i = 0; i < 60 && !s.ev.some(e => e.e === 'rabe' && (e.was === 'trifft' || e.was === 'daneben')); i++) { ruhig(s); if (!warn) s.rabpause = 0; hasen.tick(s, 0.05, []); if (s.raben.some(r => r.art === 'warn')) warn += 0.05; else if (weg && warn) m.p[0] += 0.28; m.hp = Math.min(m.hp, hp); if (s.raben.every(r => r.art === 'kreis')) continue; } expect(warn).toBeGreaterThan(1); return hp - m.hp; };
  expect(sturz(false)).toBeGreaterThan(8); expect(sturz(true)).toBe(0);
  const s = boss(1), m = s.sp[0], r = s.raben[0]; ruhig(s); hasen.tick(s, 0.05, []); m.mun = [99, 0, 0, 0, 0]; m.mag = [30, 0, 0, 0, 0]; const vor = m.ep; for (let i = 0; i < 60 && r.art !== 'weg'; i++) { r.p = [m.p[0], 3, m.p[2] - 2, 0]; m.schuss = 0; m.mag[0] = 30; const v = [r.p[0] - m.p[0], r.p[1] - m.p[1] - 1.5, r.p[2] - m.p[2]], l = Math.hypot(...v); hasen.zug(s, 0, { tu: 'schuss', w: 0, r: v.map(x => x / l), t: [{ id: 'r0', n: 1 }] }); }
  expect(r.art).toBe('weg'); expect(m.ep).toBeGreaterThan(vor); m.p = [20, 0, 20, 0, 0]; for (let i = 0; i < 340 && r.art === 'weg'; i++) { ruhig(s); m.hp = m.max; hasen.tick(s, 0.05, []); } expect(r.art).toBe('kreis');
});
test('Die Szene hält das Spiel an, niemand ist verwundbar, und sie endet immer', () => {
  const s = boss(2, { film: true }), z = s.zeit, hp = s.sp.map(m => m.hp), p = s.sp.map(m => [...m.p]); expect(hasen.sicht(s).szene).toBeGreaterThan(SZENE - 1); s.zonen.push({ id: 1, p: [...s.sp[0].p.slice(0, 3)], r: 5, t: 0.01, max: 1, art: 0 });
  for (let i = 0; i < 100; i++) hasen.tick(s, 0.05, []); hasen.zug(s, 0, { tu: 'pos', l: s.sp[0].l, w: 3, h: 0, p: [9, 0, 9, 0, 0] }); expect(s.zeit).toBe(z); expect(s.sp.map(m => m.hp)).toEqual(hp); expect(s.sp.map(m => [...m.p])).toEqual(p); let n = 100; while (hasen.sicht(s).szene > 0 && n < 1000) { hasen.tick(s, 0.05, []); n++; } expect(n * 0.05).toBeLessThan(SZENE + 1); expect(s.gundi.neu).toBeLessThanOrEqual(AUFTRITT);
  const q = boss(2, { film: true }); for (let i = 0; i < 3; i++) hasen.zug(q, 0, { tu: 'weiter' }); hasen.tick(q, 0.05, []); expect(hasen.sicht(q).szene).toBeGreaterThan(10); hasen.zug(q, 1, { tu: 'weiter' }); hasen.tick(q, 0.05, []); expect(hasen.sicht(q).szene).toBe(0); // erst wenn beide wollen
  const a = boss(2, { film: true }); a.sp[1].tot = 9999; a.sp[1].rest = 0; hasen.zug(a, 0, { tu: 'weiter' }); hasen.tick(a, 0.05, []); expect(hasen.sicht(a).szene).toBe(0); const b = boss(3, { film: true }); hasen.zug(b, 0, { tu: 'weiter' }); hasen.tick(b, 0.05, [1, 2]); expect(hasen.sicht(b).szene).toBe(0); // Tote und Computer halten nicht auf
});
/* Sirto erwischt Spieler i, dem danach noch rest Leben bleiben */
const erwischt = (s, i, rest = 2, bots = []) => { ruhig(s); const m = s.sp[i]; Object.assign(m, { rest: rest + 1, tot: 0, film: 0, hp: 1, schutz: 0, p: [i * 9 - 9, 0, 9, 0, 0] }); s.gundi.pause = 9; s.zonen = [{ id: 1, p: [...m.p.slice(0, 3)], r: 2, t: 0.01, max: 1, art: 0 }]; hasen.tick(s, 0.05, bots); return m; }, laeuft = (s, sek, bots = []) => { for (let i = 0; i < sek * 20 && !hasen.ende(s); i++) hasen.tick(s, 0.05, bots); };
test('Kopf ab: Wer noch Leben hat, sieht nur die kurze Szene, mit einem Planeten vom Server und nie zweimal demselben hintereinander', () => {
  const da = new Set(), s = boss(1); let alt = -1; for (let i = 0; i < 120; i++) { s.ev = []; s.gundi.phase = i % 5; const m = erwischt(s, 0, 1 + i % 2), e = alle(s, 'tot')[0]; expect(e.film).toBeUndefined(); expect(e.planet).not.toBe(alt); alt = e.planet; da.add(alt); expect(hasen.sicht(s).sp[0].planet).toBe(alt); expect(m.film).toBeGreaterThan(FINISHER); expect(m.film).toBeLessThan(PAUSE_TOT); expect(m.tot).toBeGreaterThan(FINISHER); expect(m.tot).toBeLessThanOrEqual(PAUSE_TOT); } expect([...da].sort()).toEqual(PLANETEN.map((_, i) => i));
  const q = boss(2), a = erwischt(q, 0, 1), z = q.zeit; expect(hasen.sicht(q).sp.map(m => m.film > 0)).toEqual([true, false]); expect(hasen.sicht(q).fall).toBe(null); q.sp[1].hp = q.sp[1].max = 1e6; laeuft(q, 3); expect(q.zeit).toBeLessThan(z - 2.9); expect(a.film).toBeGreaterThan(3); // der andere spielt weiter
});
test('Zu zweit: Der eine sieht beim letzten Leben seinen langen Film und schaut dann zu, der andere danach nur die kurze Szene', () => {
  const s = boss(2); s.sp[1].hp = s.sp[1].max = 1e6; const a = erwischt(s, 0, 0); expect(alle(s, 'tot')[0].film).toBe(1); expect(a.film).toBeGreaterThan(FILM[s.figs[0]] - 0.1); expect(s.fall).toBe(null); s.ev = [];
  const b = erwischt(s, 1, 1); expect(alle(s, 'tot')[0].planet).toBeGreaterThanOrEqual(0); expect(b.film).toBeLessThan(PAUSE_TOT); expect(s.fall).toBe(null); laeuft(s, PAUSE_TOT + 0.2); expect(b.tot).toBe(0); expect(b.film).toBe(0); expect(a.film).toBeGreaterThan(3); expect(s.fall).toBe(null); // sein Film läuft weiter
  b.schutz = 99; laeuft(s, 12); expect(a.film).toBe(0); expect(a.tot).toBeGreaterThan(0); expect(s.fall).toBe(null); erwischt(s, 1, 0); expect(hasen.sicht(s).fall[0]).toBe(1); expect(hasen.sicht(s).fall[1]).toBeGreaterThan(FILM[s.figs[1]] - 0.2);
});
test('Tod durch Wölfe (auch während Sirto kämpft) oder Gundi: keine Kopf-ab-Szene und kein Film', () => {
  for (const wer of ['wolf', 'gundi']) for (const rest of [1, 0]) {
    const s = boss(1), m = s.sp[0]; if (wer === 'wolf') { ruhig(s); s.gundi.p = [-15, 0, -15, 0]; Object.assign(s.gundi.k, { x: -15, z: -15 }); s.wolf = [{ id: 999, art: 'gross', p: [9, 0, 10, 0], hp: 500, k: { x: 9, y: 0, z: 10, vy: 0, boden: true, r: 0.42, h: 1 }, cd: 0, zorn: 0, wer: 0 }]; } else { s.akt = 1; s.welle = 3; s.gundi = null; s.pause = 0.01; }
    Object.assign(m, { rest: rest + 1, hp: 1, schutz: 0, p: [9, 0, 9, 0, 0] }); let von = null; for (let i = 0; i < 1200 && !m.tot; i++) { s.ev = []; hasen.tick(s, 0.05, []); if (wer === 'wolf') { s.gundi.pause = 99; } von = alle(s, 'tot')[0] || von; }
    expect(m.tot).toBeGreaterThan(0); expect(von.von === 'wolf').toBe(wer === 'wolf'); expect([von.planet, von.film, m.film, m.rest]).toEqual([undefined, undefined, 0, rest]);
  }
});
test('Todesfilm: jede Figur hat einen von 10 bis 16 Sekunden, nur beim letzten Leben und nur für den Getöteten, die anderen spielen weiter', () => {
  expect(Object.keys(FILM).sort()).toEqual(Object.keys(FIG).sort()); for (const d of [...Object.values(FILM), FUSSBALL]) { expect(d).toBeGreaterThanOrEqual(10); expect(d).toBeLessThanOrEqual(16); }
  for (const f of Object.keys(FILM)) { const s = hasen.neu(1, Math.random, [], [f]); expect(s.figs).toEqual([f]); }
  const s = boss(2), z = s.zeit, m = erwischt(s, 0, 0); expect(alle(s, 'tot')[0].film).toBe(1); expect(m.film).toBeGreaterThan(FILM[s.figs[0]] - 0.1); expect(hasen.sicht(s).sp[1].film).toBe(0); expect(hasen.sicht(s).fall).toBe(null); s.sp[1].hp = s.sp[1].max = 1e6; laeuft(s, 3); expect(s.zeit).toBeLessThan(z - 2.9);
  hasen.zug(s, 1, { tu: 'pos', l: s.sp[1].l, w: 3, h: 0, p: [0.2, 0, 9, 0, 0] }); expect(s.sp[1].p[0]).toBeCloseTo(0.2); expect(m.film).toBeGreaterThan(5);
});
test('Nach der kurzen Szene geht es immer nach derselben Zeit weiter: von allein, mit „Überspringen“ und bei schnell aufeinanderfolgenden Toden', () => {
  for (const tippt of [false, true]) { const s = boss(1), m = erwischt(s, 0); let t = 0; while (m.tot > 0 && t < 30) { if (tippt) hasen.zug(s, 0, { tu: 'weiter' }); hasen.tick(s, 0.05, []); t += 0.05; } expect(Math.abs(t - PAUSE_TOT)).toBeLessThan(0.2); expect(m.film).toBe(0); expect(m.schutz).toBeGreaterThan(2); expect(m.l).toBe(2); }
  const s = boss(1), z = s.zeit; for (const r of [2, 1]) { const m = erwischt(s, 0, r), l = m.l; hasen.zug(s, 0, { tu: 'weiter' }); laeuft(s, PAUSE_TOT + 0.2); expect(m.l).toBe(l + 1); expect(m.tot).toBe(0); expect(hasen.sicht(s).sp[0].film).toBe(0); } expect(s.fall).toBe(null); expect(s.zeit).toBeLessThan(z);
  const b = boss(2), q = erwischt(b, 1, 2, [1]); laeuft(b, PAUSE_TOT + 0.2, [1]); expect(q.tot).toBe(0); // Computer-Helfer warten nicht auf Filme
});
test('Lebt niemand mehr und dauert eine Szene länger als die Pause, steht die Welt so lange still', () => {
  const s = boss(1); erwischt(s, 0); s.sp[0].film = 13; laeuft(s, PAUSE_TOT); const z = s.zeit, p = [...s.gundi.p]; laeuft(s, 4); expect(z - s.zeit).toBeLessThan(0.2); expect(s.gundi.p[0]).toBeCloseTo(p[0], 1);
});
test('Sirto gewinnt: erst der Film des Letzten, dann genau einmal der Kopf-Fußball für alle, dann das Ende', () => {
  for (const n of [1, 2, 4]) { const s = boss(n); for (let i = 0; i < n - 1; i++) { s.sp[i].rest = 0; s.sp[i].tot = 9999; } erwischt(s, n - 1, 0); const F = hasen.sicht(s).fall; expect(F[0]).toBe(n - 1); expect(F[1]).toBeGreaterThan(FILM[s.figs[n - 1]] - 0.2); let t = 0, wechsel = 0, vor = true; while (!hasen.ende(s) && t < 60) { hasen.tick(s, 0.05, []); t += 0.05; const film = s.fall.film > 0; if (film !== vor) { wechsel++; vor = film; } } expect(wechsel).toBe(1); expect(t).toBeGreaterThan(FILM[s.figs[n - 1]] + FUSSBALL - 0.5); expect(t).toBeLessThan(FILM[s.figs[n - 1]] + FUSSBALL + 2); expect(hasen.ende(s).sieger).toEqual([]); }
  const s = boss(3); s.sp[0].rest = 0; s.sp[0].tot = 9999; s.sp[2].rest = 0; s.sp[2].tot = 9999; erwischt(s, 1, 0, [2]); hasen.zug(s, 0, { tu: 'weiter' }); laeuft(s, 0.1, [2]); expect(s.fall.film).toBeGreaterThan(5); hasen.zug(s, 1, { tu: 'weiter' }); laeuft(s, 0.1, [2]); expect(s.fall.film).toBe(0); expect(s.fall.fussball).toBeGreaterThan(FUSSBALL - 1); for (const i of [0, 1]) hasen.zug(s, i, { tu: 'weiter' }); laeuft(s, 0.1, [2]); expect(hasen.ende(s).sieger).toEqual([]); // überspringen, wenn beide Menschen wollen
  const u = boss(2); u.zeit = 0.01; laeuft(u, 0.1); expect(hasen.sicht(u).fall.slice(0, 2)).toEqual([-1, 0]); laeuft(u, FUSSBALL + 1); expect(hasen.ende(u).sieger).toEqual([]); // Zeit um: gleich zum Fußball
  const b = boss(1); erwischt(b, 0, 0, [0]); laeuft(b, 40, [0]); expect(hasen.ende(b).sieger).toEqual([]); // niemand mehr da: endet trotzdem
});
test('Stufen: unsinnige Erfahrung wird abgefangen, Vorteile sind begrenzt und wirken', () => {
  for (const x of [undefined, null, NaN, -5, '99', {}, [], Infinity]) expect(epGut(x)).toBe(0); expect(epGut(1e12)).toBe(EPMAX); expect(stufeVon(EPMAX)).toBe(STUFEN); for (let n = 1; n <= STUFEN; n++) { expect(stufeVon(epAb(n))).toBe(n); if (n > 1) expect(stufeVon(epAb(n) - 1)).toBe(n - 1); }
  const b = boni(STUFEN); expect(b.leben).toBeLessThanOrEqual(60); expect(b.schaden).toBeLessThanOrEqual(1.4); expect(b.tempo).toBeLessThanOrEqual(1.1); expect(boni(1)).toEqual({ leben: 0, schaden: 1, tempo: 1, laden: 1, punkte: 0, waffe: false, extra: false });
  const s = hasen.neu(3, Math.random, [], [], 'lager', [1e9, 'x']); expect(s.sp.map(m => m.st)).toEqual([STUFEN, 1, 1]); expect(s.sp[0].max).toBeGreaterThan(s.sp[1].max); expect(s.sp[0].mag[0]).toBeGreaterThan(0); expect(s.sp[1].mag[0]).toBe(0); expect(s.sp[1].pkt).toBe(0);
});
test('Der Raum gibt Erfahrung geprüft weiter; andere Spiele bleiben unberührt', () => {
  const post = [], r = new Raum({ code: 'T', spiel: 'hasen', karte: 'lager' }); r.rein('a', { name: 'A', fig: 'dilek', ep: 1e9 }, m => post.push(m)); r.nachricht('a', { t: 'fig', fig: 'emre', ep: epAb(5) }); expect(post.findLast(m => m.t === 'raum').plaetze[0]).toMatchObject({ fig: 'emre', st: 5 }); r.starten(); expect(r.s.sp[0].st).toBe(5); r.schluss?.(); clearInterval(r.takt); clearTimeout(r.uhr);
  const u = new Raum({ code: 'U', spiel: 'uno' }), p2 = []; u.rein('a', { name: 'A', fig: 'dilek', ep: 1e9 }, m => p2.push(m)); expect(p2.findLast(m => m.t === 'raum').plaetze[0].st).toBeUndefined();
});
/* Der Film nach dem Sieg zeigt den, der den letzten Treffer hatte: Ereignis und Stand müssen ihn nennen */
const gleich = (art, n = 2) => { let s; if (art === 'sirto') s = boss(n, { phase: 4 }); else { s = hasen.neu(n, Math.random, [], [], 'lager'); s.welle = 3; s.pause = 0.01; for (let i = 0; i < 3 && !s.gundi; i++) hasen.tick(s, 0.05, []); s.gundi.neu = 0; } expect(s.gundi.art).toBe(art); expect(hasen.sicht(s).letzter).toBe(-1); s.vorrat = 0; s.hase = []; s.gundi.hp = 1; s.gundi.schild = false; s.gundi.tut = null; s.sp.forEach((m, i) => { m.schuss = 0; m.p = [s.gundi.p[0] + i * 0.4, 0, s.gundi.p[2] + 1.6, 0, 0]; }); s.ev = []; return s; };
const nennt = (s, i) => { expect(alle(s, 'gtot').map(e => e.i)).toEqual([i]); expect(hasen.sicht(s).letzter).toBe(i); }, hau = (s, i, w = 3) => hasen.zug(s, i, { tu: 'schuss', w, r: [0, 0, -1], t: [{ id: 'g', n: 1 }] });
for (const art of ['gundi', 'sirto']) test(`Letzter Treffer gegen ${art}: Ereignis und Stand nennen den Richtigen, auch Helfer, Sonderwaffen und wenn andere ausgeschieden sind`, () => {
  for (const i of [0, 1]) { const s = gleich(art); hau(s, i); nennt(s, i); hau(s, 1 - i); nennt(s, i); } // wer danach noch schlägt, ändert nichts
  const a = gleich(art); a.sp[0].d = 9999; a.sp[0].tot = 9999; a.sp[0].rest = 0; hau(a, 0); expect(a.letzter).toBe(-1); hau(a, 1); nennt(a, 1); // der andere hat mehr Schaden gemacht und ist ausgeschieden
  for (const x of EXTRA) { const s = gleich(art); s.waffen[1][SCHUB] = x; s.sp[1].mag[SCHUB] = x.magazin; hau(s, 1, SCHUB); expect([x.name, s.letzter]).toEqual([x.name, 1]); nennt(s, 1); }
  let s; for (let v = 0; v < 20 && !(s?.letzter >= 0); v++) { s = gleich(art, 3); s.sp[0].tot = s.sp[1].tot = 9999; s.sp[0].rest = s.sp[1].rest = 0; for (let t = 0; t < 200 && s.letzter < 0; t++) { const m = s.sp[2]; m.hp = m.max; m.schutz = 1; s.zeit = 500; hasen.tick(s, 0.05, [2]); } } nennt(s, 2); // Computer-Helfer
});
test('Nach Gundis Film beginnt der letzte Treffer von vorn; wer die Runde verlässt, bleibt im Film', () => {
  const s = gleich('gundi'); hau(s, 1); for (let t = 0; t < 23; t += 0.05) hasen.tick(s, 0.05, []); expect(s.akt).toBe(2); expect(hasen.sicht(s).letzter).toBe(-1);
  const r = new Raum({ code: 'L', spiel: 'hasen', karte: 'lager' }), post = []; r.rein('a', { name: 'A', fig: 'emre' }, m => post.push(m)); r.rein('b', { name: 'B', fig: 'dilek' }, () => {}); r.starten(); clearInterval(r.takt); r.s = gleich('sirto'); hau(r.s, 1); r.raus('b'); r.stand(); expect(post.findLast(m => m.t === 'stand').v.letzter).toBe(1); expect(post.findLast(m => m.t === 'raum').plaetze[1]).toMatchObject({ name: 'B', fig: 'dilek', bot: true }); r.schliessen();
});
