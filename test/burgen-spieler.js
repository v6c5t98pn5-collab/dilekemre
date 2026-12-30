/* Hilfen zum Prüfen der Wolfsburgen: sucht mit den echten Sprungregeln einen Weg durchs Level und spielt gegen die Bosse */
import G, { T, figurNeu, laufe, levelNeu, hoehe } from '../regeln/burgen.js';
import { F, HOCH, LEVEL, karte } from '../regeln/burgenkarten.js';

/* Breitensuche über Ort, Tempo und Takt der Stege, ohne Gegner und mit kleiner Figur. Liefert { ziel, moehren, kanal, aus, weit } */
export function suche(lv, { max = 900000 } = {}) {
  const K = karte(lv), stumm = { push() {} }, ziel = K.ziel ? K.ziel[0] : K.saal[0] + 60, per = x => K.platten.some(p => !p.faellt && x > p.x - 200 && x < p.x + p.b + p.mx + 200), da = new Set(), mo = new Set();
  const p0 = figurNeu(0, ...K.start); p0.ev = 0; let lage = [{ p: p0, t: 0, fall: null }], weit = 0, n = 0, fertig = false, kanal = false; const zuege = [T.rechts, T.rechts | T.sprung, 0, T.sprung, T.links, T.links | T.sprung];
  while (lage.length && n < max && !(fertig && mo.size === K.moehren.length && kanal)) {
    const neu = [];
    for (const q of lage) for (const k of zuege) {
      const p = { ...q.p }, s = { K, g: K.g, t: q.t, ev: stumm, fall: q.fall ? q.fall.slice() : K.platten.map(() => 0) }; let tot = false; n++;
      for (let i = 0; i < 7 && !tot; i++) {
        s.t++; laufe(s, p, k); if (p.x < 12) p.x = 12; if (p.auf >= 0 && K.platten[p.auf].faellt && !s.fall[p.auf]) s.fall[p.auf] = 1; s.fall.forEach((f, j) => { if (f) s.fall[j] = f > 330 ? 0 : f + 1; });
        if (p.y > HOCH * F + 40) tot = true; const h = hoehe(p);
        for (const x of [p.x - 11, p.x + 11]) for (const y of [p.y - 1, p.y - h]) if (K.g[Math.floor(y / F) * K.W + Math.floor(x / F)] === '^' && p.y > Math.floor(y / F) * F + 12) tot = true;
        K.moehren.forEach(([x, y], j) => { if (Math.abs(p.x - x) < 25 && p.y > y - 16 && p.y - h < y + 16) mo.add(j); }); if (K.kanal && p.boden && Math.abs(p.x - K.kanal[0]) < 24 && Math.abs(p.y - K.kanal[1]) < 3) kanal = true;
      }
      if (tot) continue; weit = Math.max(weit, p.x); if (p.x > ziel) { fertig = true; continue; }
      const z = s.fall.some(Boolean) ? s.fall.map((f, j) => (f > 40 && Math.abs(K.platten[j].x - p.x) < 260 ? 1 : 0)).join('') : '', key = [Math.round(p.x / 18), Math.round(p.y / 18), Math.round(p.vx / 3), Math.round(p.vy / 5), p.boden ? 1 : 0, p.wand, per(p.x) ? Math.floor(s.t % 240 / 40) : 0, z].join();
      if (da.has(key)) continue; da.add(key); neu.push({ p, t: s.t, fall: s.fall });
    }
    lage = neu.filter(q => q.p.x > weit - 13 * F);
  }
  return { ziel: fertig, moehren: [...mo].sort(), kanal, weit: Math.round(weit / F), n };
}
/* Der Computer kämpft gegen den Boss von Level lv: weicht Angriffen aus und springt ihm auf den Kopf. klug = 0…1 */
export function kampf(lv, n = 1, klug = 1, kraft = 1, zeit = 60 * 240) {
  const s = G.neu(n, Math.random, [], [], 'welt1'); levelNeu(s, lv); s.leben = 3 * n; s.ph = 'los'; const K = s.K; s.geg = []; s.sp.forEach((p, i) => { p.x = K.saal[0] + 70 + i * 20; p.y = K.saal[2]; p.kraft = kraft; });
  let t = 0, rest = 99, letzt = 99; const wahl = s.sp.map(() => ({ k: 0, bis: 0 }));
  while (s.leben > 0 && s.ph !== 'sieg' && s.ph !== 'over' && t++ < zeit) {
    if (s.ph === 'text') { rest = Math.min(rest, letzt); s.ph = 'los'; s.geg = []; s.sp.forEach((p, i) => { p.x = K.saal[0] + 70 + i * 20; p.y = K.saal[2]; p.kraft = kraft; }); } if (s.boss) letzt = s.boss.hp;
    if (s.boss) s.sp.forEach((p, i) => {
      const b = s.boss, w = wahl[i]; if (t < w.bis) { p.k = w.k; return; } const d = b.x - p.x, a = Math.abs(d), weg = d > 0 ? T.links : T.rechts, hin = d > 0 ? T.rechts : T.links, mitte = (K.saal[0] + K.saal[1]) / 2; let k = 0; const patzt = Math.random() > klug;
      const gefahr = s.sch.find(q => q.i < 0 && !(q.warte > 14) && Math.abs(q.x + q.vx * 14 - p.x) < 44 && Math.abs(q.y + q.vy * 14 - p.y) < 70);
      if (patzt) { k = [0, weg, hin, T.sprung][Math.floor(Math.random() * 4)]; w.k = k; w.bis = t + 18; p.k = k; return; }
      if (b.weg) k = b.t < 50 ? (p.x < mitte ? T.rechts : T.links) : a < 110 ? (p.x < K.saal[0] + 90 ? T.rechts : p.x > K.saal[1] - 90 ? T.links : weg) : 0; else if (['renn', 'hieb'].includes(b.tut) && a < 190) k = T.sprung | hin; else if (gefahr) k = T.sprung | (p.x < mitte ? T.rechts : T.links);
      else if (['spring', 'hiebvor', 'rennvor', 'springvor', 'schnittvor'].includes(b.tut) && a < 200) k = (weg === T.links ? p.x > K.saal[0] + 70 : p.x < K.saal[1] - 70) ? weg : hin | T.sprung;
      else if (['geh', 'benommen', 'kugelvor', 'eisvor', 'rabevor', 'heulvor', 'regenvor'].includes(b.tut) && !b.unv) k = a > 145 || a < 60 && p.boden ? (a < 60 ? weg : hin) : hin | T.sprung; else k = a < 130 ? weg : 0;
      if (k & T.sprung && p.boden && p.kAlt & T.sprung) k &= ~T.sprung; w.k = k; w.bis = k & T.sprung ? t + 16 : t + 3; p.k = k;
    });
    else s.sp.forEach(p => { p.k = T.rechts; });
    G.schritt(s); s.ev = [];
  }
  return { sieg: s.ph === 'sieg', zeit: Math.round(t / 60), leben: s.leben, rest: s.ph === 'sieg' ? 0 : Math.min(rest, letzt) };
}
if (import.meta.main) {
  if (process.argv[2] === 'boss') for (const n of [1, 2, 4]) for (const lv of [2, 5, 8]) { const l = Array.from({ length: 60 }, () => kampf(lv, n, +(process.argv[3] || 0.8))); const w = l.filter(q => q.sieg); console.log(LEVEL[lv].burg, n, 'Siege', w.length + '/60', 'Zeit', Math.round(w.reduce((a, q) => a + q.zeit, 0) / (w.length || 1)), 'Rest', Math.round(l.reduce((a, q) => a + q.rest, 0) / 60)); }
  else LEVEL.forEach((l, i) => { const t = performance.now(), r = suche(i); console.log(l.name, JSON.stringify(r), Math.round(performance.now() - t) + ' ms'); });
}
