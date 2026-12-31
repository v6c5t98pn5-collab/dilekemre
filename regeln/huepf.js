/* Hüpf rüber: über Wiesen, Straßen, Gleise und Flüsse, wer am weitesten kommt, gewinnt.
   Die Strecke hängt nur von der Startzahl ab, Autos, Stämme und Züge nur von der Zeit. Darum rechnen Browser und Server jeden Sprung
   gleich: Das Spiel schickt nur „Richtung und Zeit“, der Server hüpft mit und merkt selbst, wen es erwischt.
   Eine Reihe ist ein Feld tief, Spalten gehen von -HALB bis HALB, Zeiten in Sekunden. */
import { nein, wahl, mischen } from './hilfe.js';

export const HUEPFER = { // Name und ein Satz zur Eigenheit; Modelle in spiele/huepffiguren.js, Laute in spiele/huepfton.js
  seker: ['Şeker', 'Wellensittich, plappert gern'], yusuf: ['Yusuf ibn Khalid', 'Kaninchen mit Wackelohren'],
  pamuk: ['Pamuk', 'Wellensittich, plustert sich auf'], yumus: ['Yumuş', 'Wellensittich, tanzt beim Warten'],
  fips: ['Fips', 'Fuchs mit Puschelschwanz'], funkel: ['Funkel', 'Drache, hustet Feuer'],
  lilli: ['Lilli', 'Einhorn mit Regenbogenmähne'], watschel: ['Watschel', 'Pinguin, wackelt beim Warten'], bommel: ['Bommel', 'Yeti, macht dicke Hüpfer'], flamme: ['Flämmchen', 'Phönix mit Glutfedern'],
  blubbi: ['Blubbi', 'Axolotl, lächelt immer'], quax: ['Quax', 'Froschkönig, quakt laut'], knut: ['Knut', 'Capybara mit Orange'], mochi: ['Mochi', 'Panda, döst gern ein'],
  resho: ['Resho', 'Rabe, ist ein Piç'], kurt: ['Kurt', 'Wolf, ganz entspannter Kerl'],
  schoki: ['Dilek', 'Schokotafel mit Handtasche'], demet: ['Demet', 'Cupcake, frisch gebacken']
};
export const NACHSPIEL = { resho: 3.4, schoki: 4.4, kurt: 3.9, demet: 4.1 }; // Sekunden: Auf Resho fällt noch ein Klavier, Schokolade Dilek frisst ein Bär, Kurt trifft der Blitz, unter Cupcake Demet reißt der Boden auf
export const HALB = 4, SPRUNG = 0.12, RUNDE = 36, RAND = HALB + 1.25, ABSTAND = 5;
export const ZUG = { v: 34, l: 15, vor: 1.75 }; // Tempo, Länge, Warnung vorher
const RAUS = 2.5, WAHLZEIT = 45;

function wuerfel(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rest = (a, b) => ((a % b) + b) % b;

// ---- Strecke ----
/* reihe(k) liefert immer dieselbe Reihe. weg = die Spalte, auf der man sicher durchkommt: Sie bleibt überall frei. */
export function strecke(seed) {
  const z = wuerfel(seed), R = []; let weg = 0, letzte = '';
  const von = (a, b) => a + z() * (b - a), viele = (a, b) => Math.floor(von(a, b + 0.999)), muenze = (frei, p = 0.2) => (z() < p ? wahl(frei, z) : null), alle = Array.from({ length: HALB * 2 + 1 }, (_, i) => i - HALB);
  function wiese(dicht, bleibt = false) {
    const neu = bleibt ? weg : Math.max(-HALB, Math.min(HALB, weg + viele(-3, 3))), zu = {};
    for (const x of alle) if ((x < Math.min(weg, neu) || x > Math.max(weg, neu)) && z() < dicht) zu[x] = 1 + Math.floor(z() * 5);
    weg = neu; R.push({ art: 'wiese', zu, mu: muenze(alle.filter(x => !zu[x])) });
  }
  /* Autos und Stämme laufen auf einer Schleife der Länge RUNDE im Kreis; gebaut wird, bis die Schleife voll ist */
  function schleife(laenge, luecke) { const d = []; let o = von(0, RUNDE); const ende = o + RUNDE; for (;;) { const [l, m] = laenge(), g = luecke(); if (o + l + g > ende) break; d.push({ o: rest(o + l / 2, RUNDE), l, m }); o += l + g; } return d; }
  function strasse(h, ri) {
    const v = von(1.5, 2.6) + h * von(0.4, 2.6), last = z() < 0.35, kurz = Math.max(2.6, v * 1.05), weit = 7 - h * 2.2;
    R.push({ art: 'strasse', v: v * ri, dinge: schleife(() => { const q = z(); return last ? (q < 0.4 ? [3.1, 5] : [2.5, 6]) : q < 0.12 ? [2.5, 6] : [1.55, Math.floor(z() * 5)]; }, () => von(kurz, kurz + weit)), mu: muenze(alle, 0.16) });
  }
  function fluss(h, ri) { const v = (von(0.8, 1.4) + h * von(0, 1)) * ri, lang = h > 0.6 ? 3 : 4; R.push({ art: 'fluss', v, dinge: schleife(() => { const l = viele(2, lang); return [l, l]; }, () => von(1.4, 2.6 + h)), mu: null }); }
  function rosen() { const auf = alle.filter(x => x === weg || z() < 0.42); while (auf.length < 3) { const x = wahl(alle, z); if (!auf.includes(x)) auf.push(x); } R.push({ art: 'rosen', auf: Object.fromEntries(auf.map(x => [x, 1 + Math.floor(z() * 3)])), mu: muenze(auf, 0.25) }); }
  function abschnitt() {
    const k = R.length, h = Math.min(1, k / 160); if (!k) { wiese(0, true); wiese(0, true); wiese(0.12); return; }
    const arten = [['strasse', 5], ['fluss', k < 9 ? 0 : 3], ['gleis', k < 14 ? 0 : 1.8]].filter(a => a[1] && (a[0] !== letzte || a[0] === 'strasse' && (k < 9 || z() < 0.4))); let q = z() * arten.reduce((a, b) => a + b[1], 0), art = arten.at(-1)[0];
    for (const [a, g] of arten) { if (q < g) { art = a; break; } q -= g; } letzte = art; let ri = z() < 0.5 ? 1 : -1;
    const n = art === 'strasse' ? viele(1, 1.6 + h * 3.2) : art === 'fluss' ? viele(1, 1.5 + h * 2) : viele(1, 1 + h);
    for (let i = 0; i < n; i++) {
      if (art === 'strasse') strasse(h, ri); else if (art === 'gleis') R.push({ art: 'gleis', ri, takt: von(6.5, 11) - h * 1.5, o: von(0, 11), mu: null }); else if (z() < 0.3) rosen(); else fluss(h, ri);
      if (art === 'fluss' || z() < 0.7) ri = -ri; // Flüsse immer gegenläufig: Gleich schnelle Stämme kämen sonst nie zueinander
    }
    const w = viele(1, 2.7 - h); for (let i = 0; i < w; i++) wiese(i ? von(0.16, 0.36) : art === 'fluss' ? 0.12 : von(0.1, 0.26));
    offen(R.slice(-w));
  }
  /* Keine Sackgassen: Von jedem freien Feld der Wiese kommt man zum Ausgang (letzte Reihe, Spalte weg), sonst verschwindet ein Baum */
  function offen(W) {
    for (;;) {
      const da = new Set([`${W.length - 1},${weg}`]); for (const o of da) { const [i, x] = o.split(',').map(Number); for (const [a, b] of [[i, x - 1], [i, x + 1], [i - 1, x], [i + 1, x]]) if (W[a] && Math.abs(b) <= HALB && !W[a].zu[b]) da.add(`${a},${b}`); }
      const zu = W.flatMap((r, i) => alle.filter(x => !r.zu[x] && !da.has(`${i},${x}`)).map(x => [r, i, x]))[0]; if (!zu) return;
      const [r, i, x] = zu, y = alle.filter(q => da.has(`${i},${q}`)).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0]; let q = x; while (!r.zu[q]) q += Math.sign(y - x); delete r.zu[q];
    }
  }
  const hinten = { art: 'wiese', zu: Object.fromEntries(alle.map(x => [x, 4 + (x + 8) % 2])), mu: null };
  return { seed, reihe(k) { if (k < 0) return hinten; while (R.length <= k) abschnitt(); return R[k]; } };
}
/* Mitte eines Autos oder Stamms */
export const mitte = (R, d, t) => rest(d.o + R.v * t, RUNDE) - RUNDE / 2;
/* Zug: Zeit im Takt, davon ZUG.vor Sekunden Warnung, dann rauscht er vorbei */
export const zugZeit = (R, t) => rest(t + R.o, R.takt);
export const zugMitte = (R, t) => R.ri * (zugZeit(R, t) - ZUG.vor) * ZUG.v;

// ---- Figur ----
/* r Reihe, x Spalte bei der Landung, tl Landezeit, v Drift auf dem Stamm, nass = daneben gesprungen, max weiteste Reihe, k0/tk Kante des Adlers */
export const neueFigur = f => ({ f, ok: false, r: 0, x: 0, tl: 0, v: 0, d: 0, nass: false, max: 0, k0: -ABSTAND, tk: null, mu: 0, geh: [], nr: 0, zeit: 0, tot: null, art: null });
export const ort = (p, t) => p.x + p.v * Math.max(0, t - p.tl);
const tempo = max => Math.min(1, 0.45 + max * 0.0035); // so schnell rückt der Adler nach
export const kante = (p, t) => (p.tk === null ? p.k0 : p.k0 + Math.max(0, t - p.tk) * tempo(p.max));
const adlerZeit = p => (p.tk === null ? Infinity : p.tk + (p.r - p.k0) / tempo(p.max));

/* Ein Sprung: d = 0 vor, 1 rechts, 2 zurück, 3 links. Gibt false zurück, wenn da ein Baum steht oder das Feld endet. */
export function huepf(w, p, d, t) {
  const r = p.r + (d === 0 ? 1 : d === 2 ? -1 : 0), R = w.reihe(r), tl = t + SPRUNG, alt = ort(p, t); let x = alt + (d === 1 ? 1 : d === 3 ? -1 : 0), v = 0, nass = false;
  if (r < 0) return false;
  if (R.art === 'fluss') {
    let auf = null; for (const s of R.dinge) { const q = x - mitte(R, s, tl); if (Math.abs(q) <= s.l / 2 + 0.22 && (!auf || Math.abs(q) < Math.abs(auf.q))) auf = { s, q }; }
    if (auf) { const { s, q } = auf, m = (s.l - 1) / 2; x += Math.max(0, Math.min(s.l - 1, Math.round(q + m))) - m - q; v = R.v; } else nass = true;
  } else {
    x = Math.round(x); if (Math.abs(x) > HALB) { if (r === p.r) return false; x = Math.sign(x) * HALB; }
    if (R.art === 'wiese' && R.zu[x]) return false;
    if (R.art === 'rosen' && !R.auf[x]) nass = true;
  }
  if (p.tk === null) p.tk = t;
  Object.assign(p, { r, x, v, d, tl, nass, nr: p.nr + 1 });
  if (r > p.max) { p.k0 = Math.max(kante(p, t), r - ABSTAND); p.tk = t; p.max = r; }
  if (R.mu === x && !nass && !p.geh.includes(r)) { p.mu++; p.geh.push(r); if (p.geh.length > 12) p.geh.shift(); }
  return true;
}
/* Wann und wie erwischt es die Figur, wenn sie bis „bis“ stehen bleibt? { t, art } oder null. eng = Sicherheitsabstand für den Computer */
export function schicksal(w, p, bis, eng = 0) {
  if (p.nass) return p.tl <= bis ? { t: p.tl, art: 'wasser' } : null;
  const R = w.reihe(p.r), a = p.tl - 0.05; let t = adlerZeit(p), art = 'adler';
  const nimm = (q, was) => { if (q < t) { t = q; art = was; } };
  if (R.art === 'strasse') for (const s of R.dinge) { // erster Moment, in dem die Schleife das Auto auf die Figur schiebt
    const h = s.l / 2 + 0.27 + eng, V = Math.abs(R.v), q = rest((mitte(R, s, a) - p.x) * Math.sign(R.v) + h, RUNDE); // q = wie weit das Auto schon über die erste Berührung hinaus ist
    nimm(q <= 2 * h ? a : a + (RUNDE - q) / V, 'auto');
  } else if (R.art === 'gleis') {
    const h = (ZUG.l / 2 + 0.3 + eng) / ZUG.v, m = ZUG.vor + R.ri * p.x / ZUG.v, q = rest(zugZeit(R, a) - m + h, R.takt);
    nimm(q <= 2 * h ? a : a + R.takt - q, 'zug');
  } else if (R.art === 'fluss' && p.v) nimm(p.tl + (RAND - Math.sign(p.v) * p.x) / Math.abs(p.v), 'weg');
  return t <= bis ? { t, art } : null;
}

// ---- Computer ----
/* Sucht den schnellsten sicheren Weg bis zur nächsten Wiese hinter dem Hindernis: Suche über Reihe, Spalte und Zeit */
export function plan(w, p, t0, takt = 0.24, eng = 0.2, weit = 44) {
  let ziel = p.r + 1; while (w.reihe(ziel).art !== 'wiese') ziel++; while (w.reihe(ziel + 1).art === 'wiese') ziel++;
  let lage = [{ p: { ...p, geh: p.geh, mu: 0 }, zug: null }]; const da = new Set();
  const liste = q => { const l = []; for (; q; q = q.vor) if (q.zug) l.push(q.zug); return l.reverse(); };
  for (let i = 0; i < weit; i++) {
    const t = Math.round((t0 + i * takt) * 1000) / 1000, neu = [];
    for (const q of lage) for (const d of [0, 1, 3, 4, 2]) {
      const n = { ...q.p, geh: [] }; if (d < 4 && !huepf(w, n, d, t) || n.r < p.r - 3) continue;
      if (schicksal(w, n, t + takt + 0.02, eng) || Math.abs(ort(n, t + takt)) > HALB + 0.6) continue;
      const k = `${n.r},${Math.round(ort(n, t + takt) * 2)},${i}`; if (da.has(k)) continue; da.add(k);
      const e = { p: n, vor: q, zug: d < 4 ? [d, t] : null }; if (n.r >= ziel) return liste(e); neu.push(e);
    }
    if (neu.length > 90) neu.sort((a, b) => b.p.r - a.p.r).length = 90; lage = neu; if (!lage.length) return null;
  }
  return null;
}
function computer(s, p) {
  if (p.max >= p.ziel) { // jetzt wird er leichtsinnig und schaut nicht mehr hin
    p.weg = []; if (s.t < p.warten) return; p.warten = s.t + 0.3; const t = Math.max(s.t, p.tl); if (!huepf(s.w, p, 0, t)) huepf(s.w, p, Math.random() < 0.5 ? 1 : 3, t) || huepf(s.w, p, 2, t); return;
  }
  if (!p.weg?.length && s.t >= p.warten) { p.weg = plan(s.w, p, Math.max(s.t + 0.05, p.tl), p.hast) || []; if (!p.weg.length) p.warten = s.t + 0.4; }
  while (p.weg?.length && p.weg[0][1] <= s.t) { const [d, t] = p.weg.shift(); huepf(s.w, p, d, t); if (!p.weg.length) p.warten = s.t + Math.random() * 0.5; }
}

const stirb = (p, e) => { p.tot = e.t; p.art = e.art; p.zeit = e.t; };
const lebt = p => p.tot === null;
export default {
  id: 'huepf', geteilt: true, min: 1, max: 4, takt: 50, jede: 2,
  neu(n, rnd) {
    const f = mischen(Object.keys(HUEPFER), rnd), seed = Math.floor(rnd() * 1e9);
    return { seed, w: strecke(seed), ph: 'wahl', t: 0, rest: WAHLZEIT, aus: null, sp: Array.from({ length: n }, (_, i) => ({ ...neueFigur(f[i]), x: i * 2 - n + 1, ziel: 10 + Math.floor(rnd() * rnd() * 65), hast: 0.22 + rnd() * 0.1, warten: 0, weg: null, mensch: false, bot: false })), ev: [] };
  },
  tick(s, dt, bots) {
    s.sp.forEach((p, i) => { p.bot = !p.mensch && bots.includes(i); });
    if (s.ph === 'wahl') {
      const wer = s.sp.filter((p, i) => !bots.includes(i)); if (wer.length > 1) s.rest -= dt;
      if (wer.some(p => !p.ok) && s.rest > 0) return;
      s.ph = 'los'; s.t = s.sp.length > 1 ? -3 : 0; const weg = s.sp.filter(p => p.mensch).map(p => p.f), frei = Object.keys(HUEPFER).filter(f => !s.sp.some(p => p.f === f));
      for (const p of s.sp) { p.ok = true; if (s.sp.length > 1) p.tk = 1; if (!p.mensch && weg.includes(p.f)) p.f = frei.pop(); } return; // der Computer nimmt niemandem die Figur weg
    }
    s.t += dt; if (s.t < 0) return;
    const menschen = s.sp.filter(p => !p.bot);
    if (menschen.length && !menschen.some(lebt)) for (const p of s.sp) if (p.bot) p.ziel = Math.min(p.ziel, p.max + 5); // niemand soll lange auf den Computer warten
    s.sp.forEach((p, i) => {
      if (!lebt(p)) return; if (p.bot) computer(s, p);
      const bis = p.bot || bots.includes(i) ? s.t : Math.max(p.zeit, s.t - RAUS), e = schicksal(s.w, p, bis); if (e) stirb(p, e); else p.zeit = Math.max(p.zeit, bis);
    });
    const da = s.sp.filter(lebt);
    if (s.aus === null && !da.length) s.aus = s.t; // Schluss ist erst, wenn es auch den Letzten erwischt hat; bis dahin schauen die anderen zu
  },
  zug(s, i, z) {
    const p = s.sp[i];
    if (z.tu === 'fig') {
      if (s.ph !== 'wahl' && !(s.sp.length === 1 && !p.nr)) return; if (typeof z.f !== 'string' || !Object.hasOwn(HUEPFER, z.f)) nein('Diese Figur gibt es nicht.');
      p.mensch = true; p.f = z.f; p.ok = z.ok === true; return; // allein darf man noch bis zum ersten Sprung wechseln
    }
    if (z.tu !== 'h' && z.tu !== 't' || !Number.isFinite(z.t)) nein('Das geht nicht.');
    if (s.ph !== 'los' || !lebt(p) || s.aus !== null) return; // kam zu spät an
    p.mensch = true;
    if (z.t < 0 || z.t > s.t + 0.8) nein('Das war zu schnell.');
    if (z.t < p.zeit) return; // lange Leitung: Der Server war schon weiter
    const e = schicksal(s.w, p, z.t); if (e) return stirb(p, e);
    if (z.tu === 't') { p.zeit = z.t; return; }
    if (![0, 1, 2, 3].includes(z.d)) nein('Das geht nicht.');
    if (z.t < p.tl - 1e-6) nein('Das war zu schnell.');
    if (huepf(s.w, p, z.d, z.t)) p.zeit = z.t; // durch Bäume geht es nicht, dann bleibt er stehen
  },
  ende(s) {
    if (s.aus === null || s.t < s.aus + Math.max(1.9, ...s.sp.filter(p => NACHSPIEL[p.f] && p.tot > s.aus - 1.5).map(p => NACHSPIEL[p.f]))) return null;
    const m = Math.max(...s.sp.map(p => p.max * 1000 + p.mu)); return { sieger: s.sp.flatMap((p, i) => (p.max * 1000 + p.mu === m ? [i] : [])) };
  },
  dran: () => [], pause: () => 0, bot: () => null,
  sicht: s => ({ seed: s.seed, ph: s.ph, t: +s.t.toFixed(3), rest: Math.ceil(s.rest), aus: s.aus !== null, sp: s.sp.map(({ f, ok, r, x, tl, v, d, nass, max, k0, tk, mu, geh, nr, tot, art, bot }) => ({ f, ok, r, x, tl, v, d, nass, max, k0, tk, mu, geh, nr, tot, art, bot })) })
};
