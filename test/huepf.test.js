/* Hüpf rüber: Strecke schaffbar, Zusammenstöße, Sieger, Computer, Schummeln */
import { test, expect } from 'bun:test';
import G, { HALB, HUEPFER, RUNDE, SPRUNG, huepf, kante, mitte, neueFigur, ort, plan, schicksal, strecke, zugMitte, ZUG } from '../regeln/huepf.js';
import { Regel } from '../regeln/raum.js';

const reihen = (w, art, n = 400) => Array.from({ length: n }, (_, k) => k).filter(k => w.reihe(k).art === art);
const los = (n, bots = []) => { const s = G.neu(n, Math.random); for (let i = 0; i < n; i++) if (!bots.includes(i)) G.zug(s, i, { tu: 'fig', f: Object.keys(HUEPFER)[i], ok: true }); G.tick(s, 0.05, bots); while (s.t < 0) G.tick(s, 0.05, bots); return s; };

test('siebzehn Figuren, die drei Wellensittiche und Yusuf vorn, der Server nimmt jede an', () => { const k = Object.values(HUEPFER).map(f => f[0]); expect(k.length).toBe(17); expect(new Set(k).size).toBe(17); expect(k.slice(0, 4)).toEqual(['Şeker', 'Yusuf ibn Khalid', 'Pamuk', 'Yumuş']);
  for (const f of Object.keys(HUEPFER)) { const s = G.neu(1, Math.random); G.zug(s, 0, { tu: 'fig', f, ok: true }); G.tick(s, 0.05, []); expect(G.sicht(s).sp[0].f).toBe(f); } });

test('gleiche Startzahl, gleiche Strecke', () => {
  const a = strecke(77), b = strecke(77); b.reihe(300); for (let k = 0; k < 300; k++) expect(a.reihe(k)).toEqual(b.reihe(k)); expect(JSON.stringify(strecke(78).reihe(40)) + strecke(78).reihe(41).art).not.toBe(JSON.stringify(a.reihe(40)) + a.reihe(41).art);
});

test('nie eine Wand: jede Wiese und jede Seerosenreihe hat einen durchgehenden Weg', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const w = strecke(seed * 7919); let da = null; // da = Spalten, auf denen man in dieser Reihe stehen kann
    for (let k = 0; k < 400; k++) {
      const R = w.reihe(k), alle = Array.from({ length: HALB * 2 + 1 }, (_, i) => i - HALB), frei = R.art === 'wiese' ? alle.filter(x => !R.zu[x]) : R.art === 'rosen' ? alle.filter(x => R.auf[x]) : alle;
      const fest = R.art === 'wiese' || R.art === 'rosen'; let neu = new Set(frei.filter(x => !da || da.has(x)));
      if (!fest) neu = new Set(alle); else for (let i = 0; i < 9; i++) for (const x of frei) if (neu.has(x - 1) || neu.has(x + 1)) neu.add(x);
      if (!neu.size) throw new Error(`Startzahl ${seed}, Reihe ${k} ist zu`); da = neu;
    }
  }
});

test('Strecke schaffbar: Über 60 Startzahlen kommt man immer bis Reihe 220, ohne dass der Adler holt', () => {
  let knapp = 99, laengste = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const w = strecke(seed * 104729), p = neueFigur('fips'); let t = 0, warte = 0;
    while (p.max < 220) {
      const l = plan(w, p, Math.max(t, p.tl), 0.25, 0.12); // ruhige Hand: vier Sprünge in der Sekunde
      if (!l) { t = Math.max(t, p.tl) + 0.3; warte += 0.3; if (schicksal(w, p, t)) throw new Error(`Startzahl ${seed}, Reihe ${p.max}: ${schicksal(w, p, t).art}`); continue; }
      warte = 0; for (const [d, q] of l) { const e = schicksal(w, p, q); if (e) throw new Error(`Startzahl ${seed}, Reihe ${p.r}: ${e.art}`); laengste = Math.max(laengste, q - t); expect(huepf(w, p, d, q)).toBe(true); t = q; knapp = Math.min(knapp, p.r - kante(p, q)); }
    }
  }
  console.log('knappster Abstand zum Adler', knapp.toFixed(2), 'Reihen, längste Wartezeit', laengste.toFixed(1), 's'); expect(knapp).toBeGreaterThan(0.3);
}, 120000);

test('Auto, Zug, Fluss, Seerose und Adler: ausgerechnet stimmt mit Nachschauen überein', () => {
  const w = strecke(4711), arten = {};
  for (const art of ['strasse', 'gleis']) for (const r of reihen(w, art).slice(0, 25)) for (let x = -HALB; x <= HALB; x += 2) {
    const p = { ...neueFigur('fips'), r, x, tl: 3.05 }, R = w.reihe(r), e = schicksal(w, p, 60); let t = 3;
    const nah = q => (art === 'strasse' ? R.dinge.some(d => Math.abs(mitte(R, d, q) - x) < d.l / 2 + 0.27) : Math.abs(zugMitte(R, q) - x) < ZUG.l / 2 + 0.3);
    while (!nah(t) && t < 60) t += 0.002; expect(e.art).toBe(art === 'strasse' ? 'auto' : 'zug'); expect(Math.abs(e.t - t)).toBeLessThan(0.01); arten[e.art] = 1;
  }
  for (const r of reihen(w, 'fluss').slice(0, 20)) {
    const R = w.reihe(r), p = { ...neueFigur('fips'), r: r - 1, x: 0, tl: 0, max: r, k0: -999, tk: 0 }; let auf = 0, nass = 0;
    for (let t = 1; t < 20; t += 0.05) { const q = { ...p, geh: [] }; huepf(w, q, 0, t); const trocken = R.dinge.some(d => Math.abs(mitte(R, d, q.tl) - q.x) <= d.l / 2 + 0.001); expect(q.nass).toBe(!trocken); if (q.nass) { nass++; expect(schicksal(w, q, 99).art).toBe('wasser'); } else { auf++; const e = schicksal(w, q, 99); expect(e.art).toBe('weg'); expect(R.dinge.some(d => Math.abs(mitte(R, d, q.tl + 0.5) - ort(q, q.tl + 0.5)) < d.l / 2)).toBe(true); } }
    expect(auf).toBeGreaterThan(20); expect(nass).toBeGreaterThan(20);
  }
  const q = neueFigur('fips'); huepf(w, q, 0, 1); const e = schicksal(w, q, 99); expect(e.art).toBe('adler'); expect(e.t).toBeGreaterThan(6); expect(kante(q, e.t)).toBeCloseTo(q.r, 5); expect(Object.keys(arten).length).toBe(2); expect(RUNDE).toBeGreaterThan(30);
});

test('Bäume und Rand halten auf, zurück geht es nicht hinter den Start', () => {
  const w = strecke(5), r = reihen(w, 'wiese').find(k => k > 3 && Object.keys(w.reihe(k).zu).length), x = +Object.keys(w.reihe(r).zu)[0], p = { ...neueFigur('quax'), r: r - 1, x }, vorher = JSON.stringify(p);
  expect(huepf(w, p, 0, 1)).toBe(false); expect(JSON.stringify(p)).toBe(vorher); expect(huepf(w, { ...neueFigur('quax') }, 2, 1)).toBe(false); expect(huepf(w, { ...neueFigur('quax'), x: HALB }, 1, 1)).toBe(false);
});

for (let n = 1; n <= 4; n++) test(`Computer spielt durch zu ${n}`, () => {
  const weit = [], art = {};
  for (let k = 0; k < 12; k++) {
    const alle = Array.from({ length: n }, (_, i) => i), s = G.neu(n, Math.random); let z = 0;
    while (!G.ende(s)) { if (++z > 20000) throw new Error('kein Ende'); G.tick(s, 0.05, alle); JSON.stringify(G.sicht(s, 0)); s.ev = []; }
    const e = G.ende(s).sieger; expect(e.length).toBeGreaterThan(0); for (const i of e) expect(s.sp[i].max).toBe(Math.max(...s.sp.map(p => p.max))); for (const p of s.sp) { weit.push(p.max); art[p.art] = (art[p.art] || 0) + 1; expect(p.max).toBeGreaterThanOrEqual(8); }
  }
  console.log(`zu ${n}: Reihen`, Math.min(...weit), 'bis', Math.max(...weit), 'im Schnitt', Math.round(weit.reduce((a, b) => a + b) / weit.length), art);
}, 60000);

test('Sieger: wer weiter ist, bei Gleichstand mit mehr Münzen', () => {
  const s = los(3), S = (...l) => { l.forEach(([max, mu], i) => Object.assign(s.sp[i], { max, mu, tot: 1 })); s.aus = s.t - 5; return G.ende(s).sieger; };
  expect(S([4, 9], [7, 0], [6, 2])).toEqual([1]); expect(S([7, 1], [7, 3], [2, 9])).toEqual([1]); expect(S([7, 1], [7, 1], [2, 9])).toEqual([0, 1]);
});

test('Mensch gegen Computer: Nach seinem Ende geht es zügig zu Ende', () => {
  for (let k = 0; k < 5; k++) { const s = los(4, [1, 2, 3]); s.sp[0].tot = s.t; s.sp[0].art = 'auto'; let t = 0; while (!G.ende(s)) { G.tick(s, 0.05, [1, 2, 3]); t += 0.05; if (t > 60) throw new Error('zu lang'); } expect(t).toBeLessThan(45); }
});

test('Auswahl: nur bekannte Figuren, Start wenn alle bereit sind', () => {
  const s = G.neu(2, Math.random); for (const f of ['<b>x</b>', 'constructor', '__proto__', 7, null, undefined]) expect(() => G.zug(s, 0, { tu: 'fig', f, ok: true })).toThrow(Regel);
  G.zug(s, 0, { tu: 'fig', f: 'yusuf', ok: true }); G.tick(s, 0.05, []); expect(s.ph).toBe('wahl'); G.zug(s, 1, { tu: 'fig', f: 'seker', ok: true }); G.tick(s, 0.05, []); expect(s.ph).toBe('los'); expect(s.t).toBe(-3); expect(G.sicht(s).sp.map(p => p.f)).toEqual(['yusuf', 'seker']);
  const q = G.neu(2, Math.random); G.zug(q, 0, { tu: 'fig', f: 'yusuf', ok: true }); for (let i = 0; i < 1000; i++) G.tick(q, 0.05, []); expect(q.ph).toBe('los'); // wer trödelt, hält niemanden auf
});

test('Schummeln wird abgelehnt', () => {
  const s = los(1); for (let i = 0; i < 20; i++) G.tick(s, 0.05, []); const t = +s.t.toFixed(3), p = s.sp[0];
  for (const z of [{ tu: 'h', d: 0, t: t + 5 }, { tu: 'h', d: 9, t }, { tu: 'h', d: '0', t }, { tu: 'h', d: 0 }, { tu: 'h', d: 0, t: NaN }, { tu: 'h', d: 0, t: '1' }, { tu: 'h', d: 0, t: -4 }, { tu: 'tot' }, { r: 500 }, {}]) expect(() => G.zug(s, 0, z)).toThrow(Regel);
  expect(p.max).toBe(0); G.zug(s, 0, { tu: 'h', d: 0, t }); expect(p.max).toBe(1); expect(() => G.zug(s, 0, { tu: 'h', d: 0, t: t + SPRUNG / 2 })).toThrow(Regel); expect(p.max).toBe(1);
  G.zug(s, 0, { tu: 'h', d: 0, t: t - 1 }); expect(p.max).toBe(1); // in der Vergangenheit springen geht nicht
  // Wer sein Ende verschweigt, den erwischt es trotzdem
  const r = reihen(s.w, 'strasse')[0]; Object.assign(p, { r, x: 0, tl: s.t, zeit: s.t, k0: r - 5, tk: s.t, max: r }); for (let i = 0; i < 600 && p.tot === null; i++) G.tick(s, 0.05, []); expect(['auto', 'adler']).toContain(p.art);
  const vorbei = p.max; G.zug(s, 0, { tu: 'h', d: 0, t: s.t }); expect(p.max).toBe(vorbei);
});
test('Zu mehreren ist erst Schluss, wenn es auch den Letzten erwischt hat, egal wie weit er vorn ist', () => {
  const s = los(3); for (const i of [0, 1]) Object.assign(s.sp[i], { tot: s.t, art: 'auto', max: 2 }); Object.assign(s.sp[2], { max: 60, tk: null, zeit: s.t }); G.tick(s, 0.05, []); expect(s.aus).toBe(null); expect(G.ende(s)).toBe(null);
  Object.assign(s.sp[2], { tot: s.t, art: 'auto' }); G.tick(s, 0.05, []); expect(s.aus).not.toBe(null); for (let i = 0; i < 100; i++) G.tick(s, 0.05, []); expect(G.ende(s)).toEqual({ sieger: [2] });
});
