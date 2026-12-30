/* Endboss in drei Leveln: Laida (Charlottenburg), der Clown (Berlin) und der Löwe (München).
   Die Map bestimmt das Level, deshalb haben es online immer alle gleich.
   Gemeinsam sind Treffer, Leben, Laufen, Geschosse (s.wurf), angekündigte Felder (s.zonen) und Schallwellen (s.wellen).
   Jeder Boss hat eigene Angriffe: vor = Vorwarnzeit, tun = Angriff, wahl = womit er weitermacht. */
import { KARTEN, bewege, frei, strahl, weg } from './karten.js';
import { ARSENAL, figurSicht, herzen, lade, lenke, neuesLeben, position, rund, schuss, spielfigur } from './arena.js';
import { hoch, ladeTick } from './magazin.js';

export const MASS = 2.2, LEBEN_TEAM = 3, FALL = 9;
const lebt = m => m.tot <= 0;

function verletzt(s, i, menge, art) {
  const m = s.sp[i];
  if (!lebt(m) || m.schutz > 0 || s.aus || s.boss.tot) return;
  m.hp = Math.max(0, m.hp - menge);
  s.ev.push({ e: 'treffer', von: -1, an: i, menge, art });
  if (m.hp > 0) return;
  m.t++; m.rest--; m.tot = m.rest > 0 ? 4 : 9999;
  s.ev.push({ e: 'tot', von: -1, an: i });
  if (s.sp.every(q => q.rest <= 0)) s.aus = { sieger: [] };
}
function getroffen(s, i, menge, kopf) {
  const b = s.boss;
  if (!menge || b.tot || s.aus) return;
  if (b.akt?.art === 'benommen') menge = Math.round(menge * 1.5); // Löwe ist gegen die Wand gerannt
  b.hp = Math.max(0, b.hp - menge); s.sp[i].k += menge;
  s.ev.push({ e: 'treffer', von: i, an: -1, menge, kopf });
  if (b.tut?.art === 'naschen' && (b.tut.n -= menge) <= 0) { b.tut = null; b.pause = 0.9; } // gestört, keine Heilung
  if (!b.hp) { b.tot = 2.5; b.tut = b.akt = null; b.folge = []; s.wurf = []; s.zonen = []; s.wellen = []; s.ev.push({ e: 'tot', von: i, an: -1 }); }
}
/* art: 0 Schokolade, 1 Hüpfball, 2 Torte, 3 Luftballon, 4 Felsbrocken */
function wirf(s, ziel, dreh = 0, { art = 0, tempo = 15.5 + s.boss.phase * 2.5, menge = 22 } = {}) {
  const b = s.boss, w = b.p[3], c = Math.cos(w), n = Math.sin(w), o = [b.p[0] + c * 0.9 - n * 0.8, b.p[1] + 3.1, b.p[2] - n * 0.9 - c * 0.8];
  const z = [ziel.p[0], ziel.p[1] + hoch(ziel), ziel.p[2]], ab = Math.hypot(z[0] - o[0], z[2] - o[2]) || 1, t = Math.max(0.35, ab / tempo);
  const x = z[0] + ziel.v[0] * t * 0.45 - o[0], y = z[2] + ziel.v[1] * t * 0.45 - o[2], C = Math.cos(dreh), S = Math.sin(dreh);
  s.wurf.push({ id: ++s.nr, p: o, v: [(x * C - y * S) / t, (z[1] - o[1]) / t + FALL * t / 2, (x * S + y * C) / t], t: 0, art, menge });
}
const LAIDA = {
  wurf(s, z) { wirf(s, z); },
  faecher(s, z) { for (const d of s.boss.phase > 1 ? [-0.4, -0.2, 0, 0.2, 0.4] : [-0.22, 0, 0.22]) wirf(s, z, d); },
  regen(s) {
    const G = KARTEN[s.karte].g - 1, rein = v => Math.max(-G, Math.min(G, v));
    for (const m of s.sp) if (lebt(m)) for (let k = 0; k < 7 + s.boss.phase; k++) {
      const w = Math.random() * 6.3, r = k ? 1.5 + Math.random() * 4 : 0;
      s.wurf.push({ id: ++s.nr, p: [rein(m.p[0] + Math.cos(w) * r), 15 + k * 1.6, rein(m.p[2] + Math.sin(w) * r)], v: [0, -3, 0], t: 0, regen: 1 });
    }
  },
  stampf(s) {
    const b = s.boss;
    s.ev.push({ e: 'stampf', p: rund(b.p.slice(0, 3)) });
    s.sp.forEach((m, i) => { if (Math.hypot(m.p[0] - b.p[0], m.p[2] - b.p[2]) < 6.2 && m.p[1] < b.p[1] + 0.4) verletzt(s, i, 31); }); // wer springt, bleibt heil
  },
  /* Schokolade in alle Richtungen */
  kreis(s) { const b = s.boss, n = 12 + b.phase * 2; for (let i = 0; i < n; i++) { const w = i / n * 6.283 + b.p[3]; s.wurf.push({ id: ++s.nr, p: [b.p[0] + Math.sin(w), b.p[1] + 1.6, b.p[2] + Math.cos(w)], v: [Math.sin(w) * 11, 3.2, Math.cos(w) * 11], t: 0 }); } },
  /* Wer sie nicht stört, sieht zu, wie sie sich mit Schokolade heilt */
  naschen(s) { const b = s.boss; b.hp = Math.min(b.max, Math.round(b.hp + b.max * 0.1)); }
};
// ---- Felder, Wellen und Sprünge für Clown und Löwe ----
const abst = (m, x, z) => Math.hypot(m.p[0] - x, m.p[2] - z), GROSS = 0.95;
const platz = (K, x, z, r = GROSS, h = 3.8) => Math.abs(x) < K.g - r && Math.abs(z) < K.g - r && !K.boxen.some(b => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1 && b.y0 < h);
/* Nächste freie Stelle, an der der Boss stehen kann */
function freiBei(K, x, z) { for (let d = 0; d < 9; d += 0.6) for (let i = 0; i < 12; i++) { const w = i * 0.5236, a = x + Math.cos(w) * d, c = z + Math.sin(w) * d; if (platz(K, a, c)) return [a, c]; } return null; }
/* Rotes Feld, das nach t Sekunden zuschlägt. Wer springt oder draußen steht, bleibt heil. */
const zone = (s, x, z, r, t, menge, art) => s.zonen.push({ id: ++s.nr, p: [x, 0, z], r, t, max: t, menge, art });
/* Boss springt knapp vor das Ziel (sonst steht er im Bild); der Landeplatz ist ab der Ankündigung rot */
function setzAn(s, z, t, flug, r, menge) { const b = s.boss, x = b.p[0] - z.p[0], y = b.p[2] - z.p[2], w = Math.min(1, BOSSE[s.karte].davor / (Math.hypot(x, y) || 1)), o = freiBei(KARTEN[s.karte], z.p[0] + x * w, z.p[2] + y * w) || [b.p[0], b.p[2]]; b.satz = { nach: o, flug }; zone(s, o[0], o[1], r, t + flug, menge, 'satz'); }
function springt(s) { const b = s.boss; b.akt = { art: 'flug', t: 0, dauer: b.satz.flug, von: [b.k.x, b.k.z], nach: b.satz.nach }; }
const welle = (s, menge, v) => { const b = s.boss; s.wellen.push({ id: ++s.nr, p: [b.p[0], b.p[2]], r: 1.2, v, menge, weg: [] }); s.ev.push({ e: 'welle', p: rund(b.p.slice(0, 3)) }); };

const CLOWN = {
  /* Drei Hüpfbälle hintereinander */
  baelle(s, z) { const n = 3 + s.boss.phase; for (let i = 0; i < n; i++) spaeter(s, i * 0.2, () => lebt(z) && wirf(s, z, (Math.random() - 0.5) * 0.24, { art: 1, tempo: 17 + s.boss.phase * 1.5, menge: 25 })); },
  /* Torte ins Gesicht: nimmt kurz die Sicht */
  torte(s, z) { for (const d of [[0], [-0.16, 0.16], [-0.26, 0, 0.26]][s.boss.phase]) wirf(s, z, d, { art: 2, tempo: 21, menge: 30 }); },
  /* Luftballons schweben hinterher und platzen */
  ballons(s) { const b = s.boss, n = 2 + b.phase + s.sp.length; for (let i = 0; i < n; i++) { const w = i / n * 6.283; s.wurf.push({ id: ++s.nr, p: [b.p[0] + Math.sin(w) * 1.6, 2.6, b.p[2] + Math.cos(w) * 1.6], v: [Math.sin(w) * 3, 1, Math.cos(w) * 3], t: 0, art: 3, menge: 34, leben: 7 + i * 0.4 }); } },
  hammer: springt,
  /* Überraschungskisten springen dort auf, wo die Leute gerade stehen */
  kisten(s) { for (const m of s.sp) if (lebt(m)) for (let i = 0; i < 3 + s.boss.phase; i++) { const w = Math.random() * 6.3, d = i ? 2.6 + Math.random() * 3.4 : 0; zone(s, m.p[0] + Math.cos(w) * d, m.p[2] + Math.sin(w) * d, 2.3, 1.35 + i * 0.12, 34, 'kiste'); } },
  /* Rauchwolke: weg, und an anderer Stelle wieder da */
  puff(s, z) { const b = s.boss, K = KARTEN[s.karte]; for (let i = 0; i < 24; i++) { const w = Math.random() * 6.3, d = 7.5 + Math.random() * 4, x = z.p[0] + Math.cos(w) * d, y = z.p[2] + Math.sin(w) * d; if (!platz(K, x, y) || !frei([x, 3.1, y], [z.p[0], 1.4, z.p[2]], K)) continue; s.ev.push({ e: 'puff', p: rund(b.p.slice(0, 3)), nach: [rund([x, 0, y])].flat() }); b.k.x = x; b.k.z = y; b.k.y = 0; b.p = [x, 0, y, Math.atan2(-(z.p[0] - x), -(z.p[2] - y)), 0]; b.punkt = null; b.pause = 0.55; return; } }
};
const LOEWE = {
  /* Prankenhieb nach vorn; hinter ihm und weiter weg ist man sicher */
  pranke(s) { const b = s.boss, x = -Math.sin(b.p[3]), z = -Math.cos(b.p[3]); s.ev.push({ e: 'hieb', p: rund(b.p.slice(0, 4)) }); s.sp.forEach((m, i) => { const a = m.p[0] - b.p[0], c = m.p[2] - b.p[2], d = Math.hypot(a, c); if (d < 6.4 && (d < 1.3 || (a * x + c * z) / d > 0.4)) verletzt(s, i, 55); }); },
  satz: springt,
  /* Sturmangriff geradeaus; rennt er gegen eine Wand, ist er benommen */
  sturm(s) { const b = s.boss; b.akt = { art: 'rennt', t: 1.35, x: -Math.sin(b.p[3]), z: -Math.cos(b.p[3]), weg: [] }; },
  /* Gebrüll: Schallwellen am Boden, darüber springen oder in Deckung gehen */
  gebruell(s) { for (let i = 0; i <= s.boss.phase; i++) spaeter(s, i * 0.85, () => welle(s, 40, 11)); },
  /* Reißt Pflastersteine heraus */
  felsen(s, z) { const n = [3, 5, 7][s.boss.phase]; for (let i = 0; i < n; i++) wirf(s, z, (i - (n - 1) / 2) * 0.17, { art: 4, tempo: 22 + s.boss.phase * 1.5, menge: 36 }); },
  /* Feuer schießt nacheinander dort aus dem Boden, wo man steht: in Bewegung bleiben */
  feuer(s) { for (let i = 0; i < 4 + s.boss.phase; i++) spaeter(s, i * 0.42, () => { for (const m of s.sp) if (lebt(m)) zone(s, m.p[0], m.p[2], 2.4, 0.9, 42, 'feuer'); }); }
};

/* Alles, was ein Level ausmacht. leben für 1 bis 4 Leute, pausen und tempo je Phase */
export const BOSSE = {
  charlottenburg: {
    level: 1, id: 'laida', tun: LAIDA, dauer: 420, leben: [0, 2500, 3900, 5300, 6800], pausen: [1.15, 0.9, 0.68], tempo: p => 2.5 + p * 0.8, dreh: 3.5, ort: [0, -12],
    start: [[-3, 0, 17, 0], [5.5, 0, 17, 0], [-10.5, 0, 17.5, -0.3], [11, 0, 17, 0.4]],
    vor: { wurf: 0.5, faecher: 0.65, regen: 0.8, stampf: 0.8, kreis: 0.95, naschen: 2.6 },
    wahl(s, b, nah, sieht) {
      const w = Math.random();
      if (nah < 5 && w < 0.6) return 'stampf';
      if (b.phase > 0 && Math.random() < 0.2) return 'kreis';
      if (b.phase > 0 && w > (b.phase > 1 ? 0.65 : 0.82)) return 'regen';
      return sieht ? b.phase > 0 && w > 0.35 ? 'faecher' : 'wurf' : null;
    }
  },
  berlin: {
    level: 2, id: 'clown', tun: CLOWN, dauer: 480, leben: [0, 3200, 5600, 7600, 9700], pausen: [1.15, 0.85, 0.6], tempo: p => 3.2 + p * 0.8, dreh: 4, davor: 2.3, ort: [0, 0],
    start: [[-1.5, 0, 17, 0], [1.5, 0, 17, 0], [-4, 0, 13, 0], [4, 0, 13, 0]],
    vor: { baelle: 0.55, torte: 0.6, ballons: 0.8, hammer: 0.7, kisten: 0.7, puff: 0.45 },
    an(s, art, z) { if (art === 'hammer') setzAn(s, z, this.vor.hammer, 0.6, 4, 38); },
    wahl(s, b, nah, sieht) {
      const l = [['hammer', nah < 6 ? 5 : 2], ['kisten', 2 + b.phase], ['ballons', s.wurf.some(w => w.art === 3) ? 0 : 2]];
      if (sieht) l.push(['baelle', 4], ['torte', 3]); if (b.phase > 0) l.push(['puff', sieht ? 1.6 : 4]);
      return lose(l, b.zuletzt);
    }
  },
  muenchen: {
    level: 3, id: 'loewe', tun: LOEWE, dauer: 600, leben: [0, 6500, 12500, 19000, 25500], pausen: [0.8, 0.5, 0.28], tempo: p => 4.2 + p * 0.8, dreh: 4.5, davor: 4, ort: [0, 0],
    start: [[-2, 0, 17, 0], [2, 0, 17, 0], [-4, 0, 7.4, 0], [4, 0, 7.4, 0]],
    vor: { pranke: 0.9, satz: 0.6, sturm: 0.85, gebruell: 0.75, felsen: 0.6, feuer: 0.6 }, starr: { pranke: 0.6, sturm: 0.38 },
    an(s, art, z) { if (art === 'satz') setzAn(s, z, this.vor.satz, 0.55, 4.9, 58); },
    wahl(s, b, nah, sieht) {
      if (nah < 6 && b.zuletzt !== 'pranke' && Math.random() < 0.65) return 'pranke';
      const l = [['satz', 3], ['gebruell', 2.4], ['feuer', b.phase > 0 ? 3 : 1]]; if (sieht) l.push(['sturm', nah > 5 ? 3.4 : 1], ['felsen', 2.6]);
      return lose(l, b.zuletzt);
    }
  }
};
function lose(l, nicht) { const r = l.filter(q => q[0] !== nicht && q[1] > 0); let w = Math.random() * r.reduce((a, q) => a + q[1], 0); for (const [a, g] of r) if ((w -= g) <= 0) return a; return r[0]?.[0] || null; }
const spaeter = (s, t, f) => { s.boss.folge.push({ t, f }); };

function handeln(s, dt) {
  const b = s.boss, K = KARTEN[s.karte], B = BOSSE[s.karte], da = s.sp.filter(lebt);
  b.phase = b.hp > b.max * 0.66 ? 0 : b.hp > b.max * 0.33 ? 1 : 2;
  if (B.level === 1 && b.phase > b.genascht && !b.tut) { b.genascht = b.phase; b.tut = { art: 'naschen', t: B.vor.naschen, n: b.max * 0.03 }; s.ev.push({ e: B.id, art: 'naschen' }); }
  for (const q of b.folge.splice(0)) { if ((q.t -= dt) <= 0) q.f(); else b.folge.push(q); }
  if (b.akt && laeuftAkt(s, b, K, dt)) return;
  if (!da.length || (b.ruhe -= dt) > 0) return;
  const ab = m => Math.hypot(m.p[0] - b.p[0], m.p[2] - b.p[2]);
  if ((b.wechsel -= dt) <= 0 || !b.ziel || !lebt(b.ziel)) { b.wechsel = 5; b.ziel = da[Math.floor(Math.random() * da.length)]; }
  const z = b.ziel, k = b.k, dx = z.p[0] - k.x, dz = z.p[2] - k.z, weit = Math.hypot(dx, dz) || 0.01;
  const sieht = frei([k.x, k.y + 3.1, k.z], [z.p[0], z.p[1] + 1.4 * hoch(z), z.p[2]], K);
  let vx = 0, vz = 0;
  if (!b.tut) {
    if (!sieht || weit > 9) {
      if ((b.neu -= dt) <= 0) { b.neu = 0.3; b.punkt = weg([k.x, 0, k.z], z.p, K, 0.85, 3.8); }
      if (b.punkt) { const x = b.punkt[0] - k.x, y = b.punkt[1] - k.z, l = Math.hypot(x, y) || 1; vx = x / l; vz = y / l; }
    } else if (weit > 3) { vx = (dx * 0.5 - dz * b.um * 0.6) / weit; vz = (dz * 0.5 + dx * b.um * 0.6) / weit; }
  }
  const tempo = B.tempo(b.phase), soll = Math.atan2(-dx, -dz), d = Math.atan2(Math.sin(soll - b.p[3]), Math.cos(soll - b.p[3]));
  const dreh = b.tut && b.tut.t < (B.starr?.[b.tut.art] || 0) ? 0 : B.dreh; // kurz vor Hieb und Sturm steht die Richtung fest
  bewege(k, vx * tempo * dt, vz * tempo * dt, dt, K);
  b.p = [k.x, k.y, k.z, b.p[3] + Math.max(-dreh * dt, Math.min(dreh * dt, d)), 0];
  if (b.tut) {
    if ((b.tut.t -= dt) > 0) return;
    const art = b.tut.art; b.tut = null; b.pause = B.pausen[b.phase] / (1 + (s.sp.length - 1) * 0.12); b.um = Math.random() < 0.5 ? -1 : 1; B.tun[art](s, z);
  } else if ((b.pause -= dt) <= 0) {
    const art = B.wahl(s, b, Math.min(...da.map(ab)), sieht);
    if (art) { b.zuletzt = art; b.tut = { art, t: B.vor[art] }; B.an?.(s, art, z); s.ev.push({ e: B.id, art }); }
  }
}
/* Sprung, Sturmangriff und Benommenheit laufen, bis sie fertig sind */
function laeuftAkt(s, b, K, dt) {
  const a = b.akt, k = b.k;
  if (a.art === 'flug') {
    a.t = Math.min(a.dauer, a.t + dt); const q = a.t / a.dauer; k.x = a.von[0] + (a.nach[0] - a.von[0]) * q; k.z = a.von[1] + (a.nach[1] - a.von[1]) * q; k.y = Math.sin(q * Math.PI) * 4.2;
    const x = a.nach[0] - a.von[0], z = a.nach[1] - a.von[1]; b.p = [k.x, k.y, k.z, Math.hypot(x, z) > 1 ? Math.atan2(-x, -z) : b.p[3], 0];
    if (q >= 1) { k.y = 0; k.vy = 0; k.boden = true; b.p[1] = 0; b.akt = null; s.ev.push({ e: 'stampf', p: rund(b.p.slice(0, 3)) }); }
    return true;
  }
  if (a.art === 'benommen') { if ((a.t -= dt) <= 0) b.akt = null; return true; }
  const x = k.x, z = k.z, v = 15; bewege(k, a.x * v * dt, a.z * v * dt, dt, K); const kam = Math.hypot(k.x - x, k.z - z); b.p = [k.x, k.y, k.z, b.p[3], 0];
  s.sp.forEach((m, i) => { if (!a.weg.includes(i) && lebt(m) && abst(m, k.x, k.z) < 1.9 && m.p[1] < k.y + 2.4) { a.weg.push(i); verletzt(s, i, 60); } });
  if (kam < v * dt * 0.45) { b.akt = { art: 'benommen', t: 2.4 }; b.folge = []; s.ev.push({ e: 'benommen', p: rund(b.p.slice(0, 3)) }); } else if ((a.t -= dt) <= 0) b.akt = null;
  return true;
}
function felder(s, dt) {
  const K = KARTEN[s.karte];
  s.zonen = s.zonen.filter(q => { if ((q.t -= dt) > 0) return true; s.ev.push({ e: 'zone', p: rund(q.p), r: q.r, art: q.art }); s.sp.forEach((m, i) => { if (abst(m, q.p[0], q.p[2]) < q.r && m.p[1] < 0.5) verletzt(s, i, q.menge, q.art); }); return false; });
  s.wellen = s.wellen.filter(w => {
    w.r += w.v * dt;
    s.sp.forEach((m, i) => { if (w.weg.includes(i) || !lebt(m)) return; const d = abst(m, w.p[0], w.p[1]); if (w.r < d) return; w.weg.push(i); if (w.r - d < 1.2 && m.p[1] < 0.4 && frei([w.p[0], 0.9, w.p[1]], [m.p[0], 0.9, m.p[2]], K)) verletzt(s, i, w.menge, 'welle'); });
    return w.r < 24;
  });
}
/* Luftballon: schwebt langsam zum nächsten Menschen und platzt */
function ballon(s, w, dt) {
  let z = null, n = 1e9; for (const m of s.sp) { const d = abst(m, w.p[0], w.p[2]); if (lebt(m) && d < n) { n = d; z = m; } }
  const v = 3.3 + s.boss.phase * 0.35; if (z) { const x = z.p[0] - w.p[0], y = z.p[1] + 1.3 - w.p[1], q = z.p[2] - w.p[2], l = Math.hypot(x, y, q) || 1, k = Math.min(1, dt * 1.8); w.v = [x, y, q].map((a, i) => w.v[i] + (a / l * v - w.v[i]) * k); }
  w.p = w.p.map((q, k) => q + w.v[k] * dt); w.t += dt;
  if (n > 1.1 && w.t < w.leben) return true;
  s.ev.push({ e: 'platzt', p: rund(w.p) }); s.sp.forEach((m, i) => { if (abst(m, w.p[0], w.p[2]) < 2.1) verletzt(s, i, w.menge, 'ballon'); }); return false;
}
function fliegen(s, dt) {
  const K = KARTEN[s.karte];
  s.wurf = s.wurf.filter(w => {
    if (w.art === 3) return ballon(s, w, dt);
    const v = w.v, l = Math.hypot(...v) * dt || 0.001, r = v.map(q => q * dt / l), wand = strahl(w.p, r, K, l);
    for (const f of [0.33, 0.67, 1]) {
      const p = w.p.map((q, k) => q + r[k] * l * f);
      const i = s.sp.findIndex(m => lebt(m) && Math.hypot(m.p[0] - p[0], m.p[2] - p[2]) < 0.6 && p[1] > m.p[1] - 0.2 && p[1] < m.p[1] + 2 * hoch(m));
      if (i >= 0 && l * f <= wand + 0.3) { verletzt(s, i, w.menge || 22, w.art === 2 ? 'torte' : undefined); return false; }
    }
    if (wand < l) { if (w.art !== 1 || w.p[1] > 0.8 || v[1] > 0 || (w.huepf = (w.huepf || 0) + 1) > 3) return false; v[1] = Math.abs(v[1]) * 0.72 + 1; w.p[1] = Math.max(0.25, w.p[1]); return true; } // Hüpfball springt vom Boden ab
    w.p = w.p.map((q, k) => q + v[k] * dt); v[1] -= FALL * dt; w.t += dt;
    return w.t < 6;
  });
}

export default {
  id: 'boss', geteilt: true, min: 1, max: 4, takt: 50, karten: ['charlottenburg', 'berlin', 'muenchen'], kartenNamen: { charlottenburg: 'Level 1: Laida', berlin: 'Level 2: Clown', muenchen: 'Level 3: Löwe' },
  neu(n, rnd, namen, figs, karte = 'charlottenburg') {
    if (!BOSSE[karte]) karte = 'charlottenburg'; const B = BOSSE[karte], p = [B.ort[0], 0, B.ort[1], 3.14, 0];
    const waffen = Array.from({ length: n }, (_, i) => ARSENAL[figs?.[i]] || ARSENAL.emre);
    return {
      karte, waffen, zeit: B.dauer, dauer: B.dauer, ev: [], herz: KARTEN[karte].herzen.map(() => 0), aus: null, nr: 0, wurf: [], zonen: [], wellen: [],
      sp: Array.from({ length: n }, (_, i) => ({ ...spielfigur(B.start[i], waffen[i]), rest: LEBEN_TEAM, v: [0, 0], alt: null })),
      boss: { p, hp: B.leben[n], max: B.leben[n], akt: null, folge: [], zuletzt: null, tot: 0, phase: 0, genascht: 0, tut: null, ruhe: 3.5, pause: 0.5, wechsel: 0, ziel: null, neu: 0, um: 1, k: { x: p[0], y: 0, z: p[2], vy: 0, boden: true, r: 0.8, h: 3.8 } }
    };
  },
  dran: () => [],
  pause: () => 0,
  zug(s, i, z) {
    if (s.aus) return;
    if (z.tu === 'pos') position(s, i, z);
    if (z.tu === 'lad') lade(s, i, z);
    if (z.tu === 'schuss') getroffen(s, i, schuss(s, i, z, s.boss, MASS), !!z.kopf);
  },
  tick(s, dt, bots) {
    if (s.aus) return;
    const b = s.boss;
    if (b.tot) { if ((b.tot -= dt) <= 0) s.aus = { sieger: s.sp.map((_, i) => i) }; return; }
    if ((s.zeit -= dt) <= 0) { s.zeit = 0; s.aus = { sieger: [] }; return; }
    s.sp.forEach((m, i) => {
      m.schuss -= dt; ladeTick(m, s.waffen[i], dt); m.schutz = Math.max(0, m.schutz - dt);
      if (m.tot > 0) { if (m.rest > 0 && (m.tot -= dt) <= 0) { neuesLeben(m, BOSSE[s.karte].start[i], s.waffen[i]); m.schutz = 2.5; m.alt = null; } return; }
      herzen(s, m, i);
      if (bots.includes(i)) lenke(s, i, dt, b, MASS, n => getroffen(s, i, n, false));
      if (m.alt && dt > 0) m.v = [0, 2].map((a, k) => m.v[k] * 0.7 + Math.max(-7, Math.min(7, (m.p[a] - m.alt[a]) / dt)) * 0.3);
      m.alt = m.p;
    });
    s.herz.forEach((h, k) => { if (h > 0) s.herz[k] = h - dt; });
    handeln(s, dt); fliegen(s, dt); felder(s, dt);
  },
  ende: s => s.aus,
  sicht: s => ({
    zeit: Math.ceil(s.zeit), herz: s.herz.map(h => h <= 0), ev: s.ev, sp: s.sp.map(m => ({ ...figurSicht(m), rest: m.rest })),
    boss: { p: rund(s.boss.p), hp: s.boss.hp, max: s.boss.max, phase: s.boss.phase, tut: s.boss.akt?.art || s.boss.tut?.art || null, tot: s.boss.tot > 0 || s.boss.hp <= 0 },
    wurf: s.wurf.map(w => [w.id, ...rund(w.p), ...rund(w.v), w.regen || 0, w.art || 0]), zonen: s.zonen.map(q => [q.id, ...rund(q.p), q.r, rund([q.t])[0], q.max, q.art]), wellen: s.wellen.map(w => [w.id, ...rund(w.p), rund([w.r])[0]])
  })
};
