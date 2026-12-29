/* Hasen retten: Hasen einsammeln, Wölfe vertreiben, am Ende Gundi besiegen. Wer die meisten Hasen rettet, gewinnt. */
import { bewege, frei, strahl, weg } from './karten.js';
import { TEMPO, augenhoehe, haltung, hoch, ladeStart, ladeTick, patrone, takten } from './magazin.js';
import { ARSENAL } from './arena.js';
import { FORM, HASENKARTEN, karteOhne } from './hasenkarten.js';

export const LEBEN = 100, ROLLEN = 3, FAUST = { takt: 0.42, weit: 2.9, schaden: 24 }, WOLF = { klein: { hp: 42, v: 5.1, biss: 8, m: 0.55 }, mittel: { hp: 85, v: 4.5, biss: 13, m: 0.8 }, gross: { hp: 170, v: 3.7, biss: 21, m: 1.15 } }, GUNDI = { mass: 2.15, r: 0.85 };
export const FLUCH = ['blind', 'langsam', 'gift'], FLUCHZEIT = 7, VORLAUF = { kratzen: 0.6, beissen: 0.75, stein: 0.75, brocken: 1.35, ak: 0.9, fluch: 1.15, sprung: 0.7 };
const DAUER = 780, WELLEN = [[4, 2, 0], [4, 3, 1], [3, 4, 3]], HP = [0, 1600, 2800, 3950, 5000], VORRAT = 40;
const rund = v => Math.round(v * 100) / 100, R = p => p.map(rund), lebt = m => m.tot <= 0, weite = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), zu = (a, b) => Math.atan2(-(b[0] - a[0]), -(b[2] - a[2]));
const karte = s => karteOhne(s.karte, s.weg), meld = (s, e, x = {}) => s.ev.push({ e, ...x });
const leer = (K, x, z, r) => Math.abs(x) < K.g - r && Math.abs(z) < K.g - r && !K.boxen.some(b => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1);
function platz(s, r, ok = () => true) { const K = karte(s); for (let i = 0; i < 60; i++) { const x = (Math.random() * 2 - 1) * (K.g - 2), z = (Math.random() * 2 - 1) * (K.g - 2); if (leer(K, x, z, r) && ok(x, z)) return [x, 0, z, Math.random() * 6.3]; } return [0, 0, 6, 0]; }
const koerper = (p, r, h) => ({ x: p[0], y: 0, z: p[2], vy: 0, boden: true, r, h });

// ---- Schaden ----
function verletzt(s, i, menge, von) {
  const m = s.sp[i]; if (!lebt(m) || m.schutz > 0 || s.ende || s.aus) return;
  m.hp = Math.max(0, m.hp - menge); meld(s, 'aua', { i, menge, von }); if (m.hp > 0) return;
  m.rest--; m.fluch = null; const G = s.gundi, frisst = G && !G.tot && von !== 'wolf'; m.tot = m.rest > 0 ? (frisst ? 7 : 4) : 9999;
  meld(s, 'tot', { i, von, frisst: !!frisst, rest: m.rest });
  if (frisst) { G.tut = { art: 'fressen', t: 5.4, i }; const w = zu(m.p, G.p); G.k.x = m.p[0] - Math.sin(w) * 1.5; G.k.z = m.p[2] - Math.cos(w) * 1.5; if (!leer(karte(s), G.k.x, G.k.z, 0.5)) { G.k.x = G.p[0]; G.k.z = G.p[2]; } }
}
function wolfTrifft(s, i, w, menge, art, r) {
  w.hp -= menge; w.zorn = 5; w.wer = i; meld(s, 'wtreffer', { i, id: w.id, menge }); if (w.hp > 0) return;
  s.wolf = s.wolf.filter(q => q !== w); s.sp[i].k++; meld(s, 'wtot', { i, id: w.id, art: w.art, p: R(w.p), mit: art, r: r.map(rund) });
}
function gundiTrifft(s, i, menge, kopf) {
  const G = s.gundi; if (!G || G.tot || G.neu > 0 || s.aus) return; if (G.tut?.art === 'fressen') menge = Math.round(menge * 0.4);
  G.hp = Math.max(0, G.hp - menge); s.sp[i].d += menge; meld(s, 'gtreffer', { i, menge, kopf });
  if (!G.hp) { G.tot = 1; G.tut = null; s.stein = []; s.ende = 15; s.sp.forEach(m => { m.fluch = null; }); meld(s, 'gtot', { i, p: R(G.p) }); return; }
  const ph = G.hp > G.max * 0.66 ? 0 : G.hp > G.max * 0.33 ? 1 : 2; if (ph > G.phase) { G.phase = ph; G.tut = { art: 'wandel', t: 2.4 }; G.pause = 0.4; meld(s, 'phase', { n: ph }); }
}

// ---- Hasen ----
function neuerHase(s) { const alle = [...s.wolf, ...(s.gundi ? [s.gundi] : [])], p = platz(s, 0.5, (x, z) => alle.every(w => Math.hypot(w.p[0] - x, w.p[2] - z) > 8) && s.sp.every(m => Math.hypot(m.p[0] - x, m.p[2] - z) > 5)); s.vorrat--; s.hase.push({ id: ++s.nr, gold: s.nr % 11 === 0, p, k: koerper(p, 0.22, 0.4), t: 0, f: Math.floor(Math.random() * 4) }); }
function hasen(s, dt, K) {
  if ((s.hneu -= dt) <= 0 && s.vorrat > 0 && s.hase.length < (s.gundi ? 5 : 11 + s.sp.length)) { s.hneu = s.gundi ? 6 : 2.4; neuerHase(s); }
  const feind = [...s.wolf, ...(s.gundi && !s.gundi.tot ? [s.gundi] : [])];
  s.hase = s.hase.filter(h => {
    let n = null, d = 7.5; for (const w of feind) { const q = weite(w.p, h.p); if (q < d) { d = q; n = w; } }
    if (n) { if ((h.t -= dt) <= 0 || !h.angst) { h.t = 0.35; h.w = zu(n.p, h.p) + (Math.random() - 0.5) * 0.9; } h.angst = 1; } else if ((h.t -= dt) <= 0) { h.angst = 0; h.t = 0.8 + Math.random() * 2.4; h.steht = Math.random() < 0.45; h.w = Math.random() * 6.3; }
    const v = h.angst ? 4.35 : h.steht ? 0 : 1.7, x = h.k.x, z = h.k.z; if (v) { bewege(h.k, -Math.sin(h.w) * v * dt, -Math.cos(h.w) * v * dt, dt, K); if (Math.hypot(h.k.x - x, h.k.z - z) < v * dt * 0.4) { h.w += 1.9 + Math.random(); h.t = 0.4; } } h.p = [h.k.x, h.k.y, h.k.z, h.w ?? h.p[3]]; h.v = v;
    const i = s.sp.findIndex(m => lebt(m) && weite(m.p, h.p) < 1.4 && m.p[1] < h.p[1] + 1.4); if (i >= 0) { s.sp[i].h += h.gold ? 3 : 1; meld(s, 'hase', { i, p: R(h.p), gold: h.gold, f: h.f }); return false; }
    return true;
  });
}

// ---- Wölfe ----
function lauf(s, w, ziel, v, dt, K, r) {
  const d = weite(w.p, ziel) || 0.01; let x = (ziel[0] - w.p[0]) / d, z = (ziel[2] - w.p[2]) / d;
  if (!frei([w.p[0], 0.45, w.p[2]], [ziel[0], 0.45, ziel[2]], K) || w.stur > 0) { w.stur = Math.max(0, (w.stur || 0) - dt); if ((w.neu = (w.neu || 0) - dt) <= 0) { w.neu = 0.3 + Math.random() * 0.15; w.punkt = weg(w.p, ziel, K, r, 1.4); } if (w.punkt) { const a = w.punkt[0] - w.p[0], b = w.punkt[1] - w.p[2], l = Math.hypot(a, b) || 1; x = a / l; z = b / l; } }
  const a = w.k.x, b = w.k.z; bewege(w.k, x * v * dt, z * v * dt, dt, K); if (Math.hypot(w.k.x - a, w.k.z - b) < v * dt * 0.25) { w.fest = (w.fest || 0) + dt; w.stur = 1; if (w.fest > 0.9) { const q = weg(w.p, ziel, K, r, 1.4); if (q) { w.k.x += (q[0] - w.k.x) * 0.6; w.k.z += (q[1] - w.k.z) * 0.6; } w.fest = 0; } } else w.fest = 0;
  const soll = Math.atan2(-x, -z); w.p = [w.k.x, w.k.y, w.k.z, w.p[3] + Math.atan2(Math.sin(soll - w.p[3]), Math.cos(soll - w.p[3])) * Math.min(1, dt * 9)];
}
function woelfe(s, dt, K) {
  if (s.kommt.length && (s.wneu -= dt) <= 0) { s.wneu = 0.7; const art = s.kommt.shift(), W = WOLF[art], S = Math.floor(Math.random() * 4), a = (Math.random() * 2 - 1) * (K.g - 3), r = K.g - 1.5; let p = [[a, 0, -r, 3.14], [a, 0, r, 0], [-r, 0, a, -1.57], [r, 0, a, 1.57]][S]; if (!leer(K, p[0], p[2], 0.7)) p = platz(s, 0.7, (x, z) => Math.max(Math.abs(x), Math.abs(z)) > K.g - 6); s.wolf.push({ id: ++s.nr, art, p, hp: W.hp, k: koerper(p, art === 'gross' ? 0.42 : 0.34, 1), cd: 1, zorn: 0, wer: 0 }); }
  s.wolf.forEach(w => {
    const W = WOLF[w.art]; w.cd -= dt; w.zorn -= dt; w.wahl = (w.wahl || 0) - dt;
    if (w.wahl <= 0 || !w.ziel) { w.wahl = 0.6 + Math.random() * 0.5; let n = 1e9; w.ziel = null; s.hase.forEach(h => { const d = weite(h.p, w.p); if (d < n) { n = d; w.ziel = { h: h.id }; } }); s.sp.forEach((m, i) => { if (!lebt(m) || m.schutz > 0) return; const d = weite(m.p, w.p) * (w.zorn > 0 && w.wer === i ? 0.25 : w.art === 'gross' ? 0.75 : 1.7); if (d < n) { n = d; w.ziel = { i }; } }); }
    const z = w.ziel && ('h' in w.ziel ? s.hase.find(h => h.id === w.ziel.h) : lebt(s.sp[w.ziel.i]) ? s.sp[w.ziel.i] : null); if (!z) { w.ziel = null; return; }
    const d = weite(w.p, z.p), nah = 'h' in w.ziel ? 0.75 : 1.15 + W.m * 0.35;
    if (d > nah * 0.8) lauf(s, w, z.p, W.v * (w.cd > 0.5 && 'i' in w.ziel ? 0.35 : 1), dt, K, w.k.r + 0.06);
    if (d < nah && w.cd <= 0) { if ('h' in w.ziel) { s.hase = s.hase.filter(h => h !== z); s.weggefressen++; w.cd = 2.2; w.ziel = null; meld(s, 'gerissen', { p: R(z.p), id: w.id }); } else if (z.p[1] < 1.3) { w.cd = 1.15; meld(s, 'biss', { id: w.id }); verletzt(s, w.ziel.i, Math.round(W.biss * (s.sp.length > 1 ? 1 : 0.65)), 'wolf'); } }
  });
  if (!s.gundi && !s.wolf.length && !s.kommt.length) {
    if (s.pause === null) { s.pause = s.welle < WELLEN.length ? 3.5 : 6; if (s.welle >= WELLEN.length) meld(s, 'stille'); }
    if ((s.pause -= dt) > 0) return; s.pause = null;
    if (s.welle < WELLEN.length) { const n = s.sp.length > 1 ? s.sp.length - 1 : -1, [a, b, c] = WELLEN[s.welle++]; s.kommt = [...Array(a + n).fill('klein'), ...Array(b + n).fill('mittel'), ...Array(Math.max(0, c + Math.floor(n / 2))).fill('gross')].sort(() => Math.random() - 0.5); s.wneu = 0.3; meld(s, 'welle', { n: s.welle, von: WELLEN.length }); }
    else { const p = platz(s, 1.4, (x, z) => s.sp.every(m => Math.hypot(m.p[0] - x, m.p[2] - z) > 11)), hp = HP[s.sp.length]; s.vorrat = Math.max(s.vorrat, 8); s.gundi = { p, hp, max: hp, phase: 0, k: { ...koerper(p, GUNDI.r, 3) }, neu: 5, tut: null, pause: 1, fluch: 9, ziel: 0, wechsel: 0, um: 1, tot: 0 }; meld(s, 'gundi', { p: R(p) }); }
  }
}

// ---- Gundi ----
function wirfStein(s, von, ziel, gross, art) {
  const o = [von[0], gross ? 4.6 : 3.4, von[2]], z = [ziel.p[0] + ziel.v[0] * 0.35, ziel.p[1] + 0.7, ziel.p[2] + ziel.v[1] * 0.35], t = Math.max(0.5, Math.hypot(z[0] - o[0], z[2] - o[2]) / (gross ? 13 : 19));
  s.stein.push({ id: ++s.nr, art, gross, p: o, v: [(z[0] - o[0]) / t, (z[1] - o[1]) / t + 5 * t, (z[2] - o[2]) / t], t: 0 });
}
function gundi(s, dt, K) {
  const G = s.gundi, da = s.sp.flatMap((m, i) => (lebt(m) ? [i] : [])); if (G.tot) return;
  if (G.neu > 0) { G.neu -= dt; if (da.length) G.p[3] = zu(G.p, s.sp[da[0]].p); return; }
  if (G.tut) {
    G.tut.t -= dt; const T = G.tut, z = s.sp[T.i ?? G.ziel];
    if (T.art === 'fressen') { G.p = [G.k.x, 0, G.k.z, zu([G.k.x, 0, G.k.z], z.p)]; if (T.t <= 0) { G.tut = null; G.pause = 1; } return; }
    if (T.art === 'wandel') { if (T.t <= 0) G.tut = null; return; }
    if (T.phase !== 'tut' && T.art !== 'sprung') { const soll = zu(G.p, z.p); G.p[3] += Math.atan2(Math.sin(soll - G.p[3]), Math.cos(soll - G.p[3])) * Math.min(1, dt * 6); }
    if (T.art === 'ak' && T.t <= 0) { // Feuerstoß
      T.phase = 'tut'; T.n ??= 16 + s.sp.length * 2; T.cd = (T.cd ?? 0) - dt; const soll = zu(G.p, z.p); G.p[3] += Math.max(-1.9 * dt, Math.min(1.9 * dt, Math.atan2(Math.sin(soll - G.p[3]), Math.cos(soll - G.p[3]))));
      while (T.cd <= 0 && T.n > 0) { T.cd += 0.105; T.n--; const o = [G.p[0] - Math.sin(G.p[3]) * 1.3, 2.7, G.p[2] - Math.cos(G.p[3]) * 1.3], d = weite(G.p, z.p) || 1, w = G.p[3] + (Math.random() - 0.5) * 0.11, h = (z.p[1] + 0.95 * hoch(z) - 2.7) / d + (Math.random() - 0.5) * 0.06, l = Math.hypot(1, h), r = [-Math.sin(w) / l, h / l, -Math.cos(w) / l], wand = strahl(o, r, K, 60); let t = wand, wen = -1;
        s.sp.forEach((m, i) => { if (!lebt(m)) return; const f = hoch(m), v = [m.p[0] - o[0], m.p[1] + 0.9 * f - o[1], m.p[2] - o[2]], a = v[0] * r[0] + v[1] * r[1] + v[2] * r[2]; if (a > 0 && a < t && Math.hypot(v[0] - r[0] * a, v[2] - r[2] * a) < 0.42 && Math.abs(v[1] - r[1] * a) < 0.95 * f) { t = a; wen = i; } });
        meld(s, 'ak', { o: R(o), z: R(o.map((q, k) => q + r[k] * t)), g: wen >= 0 ? 1 : 0 }); if (wen >= 0) verletzt(s, wen, 7, 'ak'); if (G.tut !== T) return; }
      if (T.n <= 0) { G.tut = null; G.pause = 1.1; } return;
    }
    if (T.art === 'sprung') { const x = T.nach[0] - T.von[0], q = T.nach[2] - T.von[2], k = Math.min(1, 1 - T.t / VORLAUF.sprung); G.k.x = T.von[0] + x * k; G.k.z = T.von[2] + q * k; G.p = [G.k.x, Math.sin(k * Math.PI) * 2.2, G.k.z, G.p[3]]; if (T.t <= 0) { G.p[1] = 0; G.tut = null; G.pause = 0.9; meld(s, 'landet', { p: R(G.p) }); s.sp.forEach((m, i) => { if (weite(m.p, G.p) < 2.7 && m.p[1] < 1.6) verletzt(s, i, 30, 'biss'); }); } return; }
    if (T.t > 0) return;
    G.tut = null; G.pause = [0.75, 0.8, 0.7][G.phase]; G.um *= Math.random() < 0.5 ? -1 : 1;
    if (T.art === 'kratzen') { meld(s, 'hieb', { p: R(G.p) }); s.sp.forEach((m, i) => { const a = zu(G.p, m.p) - G.p[3]; if (weite(m.p, G.p) < 3.9 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 1.15) verletzt(s, i, 24, 'kratzen'); }); }
    if (T.art === 'beissen') { const d = weite(G.p, z.p), f = Math.max(0, d - 1) / (d || 1); let n = [G.p[0] + (z.p[0] - G.p[0]) * f, 0, G.p[2] + (z.p[2] - G.p[2]) * f]; for (let i = 0; i < 8 && !leer(K, n[0], n[2], 0.8); i++) n = n.map((q, k) => q + (G.p[k] - q) * 0.2); G.tut = { art: 'sprung', t: VORLAUF.sprung, von: [...G.p], nach: n, i: T.i }; }
    if (T.art === 'stein') { wirfStein(s, G.p, z, false, 'stein'); if (s.sp.length > 1 && da.length > 1) wirfStein(s, G.p, s.sp[da.find(i => i !== T.i) ?? T.i], false, 'stein'); meld(s, 'wurf'); }
    if (T.art === 'brocken') { wirfStein(s, G.p, z, true, T.teil); meld(s, 'wurf', { gross: 1 }); G.pause = 1.2; }
    if (T.art === 'fluch') { const f = FLUCH[Math.floor(Math.random() * 3)]; for (const i of da) if (i === T.i || Math.random() < 0.45) { if (weite(s.sp[i].p, G.p) < 26 && s.sp[i].schutz <= 0) { s.sp[i].fluch = { art: f, t: FLUCHZEIT, tick: 1 }; meld(s, 'fluch', { i, art: f }); } } G.fluch = 15 + Math.random() * 5; }
    return;
  }
  if (!da.length) return;
  if ((G.wechsel -= dt) <= 0 || !lebt(s.sp[G.ziel])) { G.wechsel = 5; G.ziel = da[Math.floor(Math.random() * da.length)]; }
  const z = s.sp[G.ziel], d = weite(G.p, z.p), sieht = frei([G.p[0], 2.9, G.p[2]], [z.p[0], z.p[1] + 1.3 * hoch(z), z.p[2]], K), wunsch = [2.2, 11, 12][G.phase], v = [4.3, 3.6, 3.3][G.phase]; G.fluch -= dt;
  if (d > wunsch || !sieht) lauf(s, G, z.p, v, dt, K, GUNDI.r + 0.1); else { const x = (z.p[0] - G.p[0]) / d, q = (z.p[2] - G.p[2]) / d; if (G.phase) bewege(G.k, -q * G.um * v * 0.7 * dt - x * (d < 6 ? v * 0.6 * dt : 0), x * G.um * v * 0.7 * dt - q * (d < 6 ? v * 0.6 * dt : 0), dt, K); const soll = zu(G.p, z.p); G.p = [G.k.x, 0, G.k.z, G.p[3] + Math.atan2(Math.sin(soll - G.p[3]), Math.cos(soll - G.p[3])) * Math.min(1, dt * 7)]; }
  if ((G.pause -= dt) > 0) return; const tu = (art, x = {}) => { G.tut = { art, t: VORLAUF[art], i: G.ziel, ...x }; meld(s, 'tut', { art, i: G.ziel }); };
  if (G.fluch <= 0) return tu('fluch');
  if (d < 3.4) return tu('kratzen'); if (G.phase === 0) { if (d < 10 && sieht && Math.random() < dt * 3) tu('beissen'); return; }
  if (!sieht) return;
  if (G.phase === 1) { const teile = HASENKARTEN[s.karte].teile, j = teile.map((t, k) => [k, Math.hypot(t[1] - G.p[0], t[2] - G.p[2])]).filter(q => !s.weg.includes(q[0])).sort((a, b) => a[1] - b[1])[0]; if (j && j[1] < 13 && Math.random() < 0.5) { s.weg = [...s.weg, j[0]].sort((a, b) => a - b); meld(s, 'reisst', { k: j[0] }); return tu('brocken', { teil: teile[j[0]][0], k: j[0] }); } return tu('stein'); }
  if (Math.random() < 0.2 && d < 10) return tu('beissen'); tu('ak');
}
function steine(s, dt, K) {
  s.stein = s.stein.filter(w => {
    w.v[1] -= 10 * dt; w.t += dt; const n = w.p.map((q, k) => q + w.v[k] * dt), r = w.gross ? 1.7 : 0.75, trifft = s.sp.some(m => lebt(m) && Math.hypot(m.p[0] - n[0], m.p[1] + 0.9 - n[1], m.p[2] - n[2]) < r + 0.35);
    const wand = n[1] < (w.gross ? 0.8 : 0.3) || w.t > 0.25 && K.boxen.some(b => n[0] > b.x0 && n[0] < b.x1 && n[1] > b.y0 && n[1] < b.y1 && n[2] > b.z0 && n[2] < b.z1); w.p = n; if (!trifft && !wand && w.t < 5) return true;
    meld(s, 'kracht', { p: R(n), gross: w.gross, art: w.art }); s.sp.forEach((m, i) => { const d = Math.hypot(m.p[0] - n[0], m.p[2] - n[2]); if (d < (w.gross ? 3.2 : 1.4) && m.p[1] < 2.4) verletzt(s, i, w.gross ? Math.round(44 - d * 5) : 24, 'stein'); }); return false;
  });
}

// ---- Computer ----
function rechner(s, i, dt, K) {
  const m = s.sp[i], k = m.bk ||= koerper(m.p, 0.35, 1.75); if (!lebt(m)) return; k.x = m.p[0]; k.z = m.p[2]; k.y = m.p[1];
  const W = s.waffen[i], A0 = m.p[1] + augenhoehe(m), hatM = q => m.mag[q] + m.mun[q] > 0, G = s.gundi && !s.gundi.tot && s.gundi.neu <= 0 ? s.gundi : null; let feind = null, n = 17; for (const w of s.wolf) { const d = weite(w.p, m.p); if (d < n && frei([m.p[0], A0, m.p[2]], [w.p[0], 0.7, w.p[2]], K)) { n = d; feind = w; } } if (G && frei([m.p[0], A0, m.p[2]], [G.p[0], 2.4, G.p[2]], K)) { feind = G; n = weite(G.p, m.p); }
  const hat = [2, 0, 1].filter(hatM), w = m.lad ? m.lad.w : hat.length ? (n < 6 && hatM(1) ? 1 : hat.find(q => q !== 1) ?? 1) : 3; m.w = w; m.schuss -= dt; if (!feind && w < 3 && m.mag[w] < W[w].magazin * 0.5) ladeStart(m, W, w, m.mun);
  let ziel = null, nd = 1e9; const nimm = (p, f) => { const d = weite(p, m.p) * f; if (d < nd) { nd = d; ziel = p; } };
  if (!hat.length || m.mun[0] + m.mag[0] + (m.mun[1] + m.mag[1]) * 4 + (m.mun[2] + m.mag[2]) * 5 < 25) s.boden.forEach(b => { if (!b.weg) nimm(b.p, hat.length ? 0.8 : 0.35); }); if (m.hp < 45) s.herz.forEach((h, q) => { if (h <= 0) nimm([K.herzen[q][0], 0, K.herzen[q][1]], 0.5); }); s.hase.forEach(h => nimm(h.p, G ? 1.5 : 0.9)); if (w === 3 && feind) nimm(feind.p, 0.9);
  const gefahr = G && (G.tut && G.tut.art !== 'ak' && weite(G.p, m.p) < 8 || weite(G.p, m.p) < 5); m.hal = feind && !gefahr && n > 6 && w < 3 && (m.duckt || G?.tut?.art === 'ak' && G.tut.i === i) ? 1 : 0;
  const lahm = m.fluch?.art === 'langsam' ? 0.45 : 1, v = (m.hal & 1 ? TEMPO.ducken : 4.6) * lahm; if ((m.um = (m.um ?? 1), (m.umt = (m.umt || 0) - dt) <= 0)) { m.umt = 0.8 + Math.random(); m.um = Math.random() < 0.5 ? -1 : 1; m.duckt = Math.random() < 0.18; }
  let a = 0, b = 0;
  if (gefahr || feind && n < 3 && w !== 3) { const p = (gefahr ? G : feind).p, d = weite(p, m.p) || 1; a = (m.p[0] - p[0]) / d * 0.8 - (m.p[2] - p[2]) / d * m.um * 0.7; b = (m.p[2] - p[2]) / d * 0.8 + (m.p[0] - p[0]) / d * m.um * 0.7; }
  else if (ziel) { if ((m.neu = (m.neu || 0) - dt) <= 0) { m.neu = 0.3; m.punkt = frei([m.p[0], 0.4, m.p[2]], [ziel[0], 0.4, ziel[2]], K) ? [ziel[0], ziel[2]] : weg(m.p, ziel, K); } if (m.punkt) { a = m.punkt[0] - m.p[0]; b = m.punkt[1] - m.p[2]; const l = Math.hypot(a, b) || 1; a /= l; b /= l; } }
  const x0 = k.x, z0 = k.z; bewege(k, a * v * dt, b * v * dt, dt, K); if ((a || b) && Math.hypot(k.x - x0, k.z - z0) < v * dt * 0.2 && k.boden) { k.vy = 7; k.boden = false; m.neu = 0; }
  const blick = feind ? zu(m.p, feind.p) : Math.atan2(-a, -b); m.p = [k.x, k.y, k.z, blick, feind ? -0.05 : 0];
  if (!feind || m.schuss > 0) return; if (w === 3) { if (n > FAUST.weit - 0.3 + (feind === G ? 0.6 : 0)) return; m.schuss = FAUST.takt * 1.5; meld(s, 'faust', { i }); if (feind === G) gundiTrifft(s, i, FAUST.schaden, false); else wolfTrifft(s, i, feind, FAUST.schaden, 3, [-Math.sin(blick), 0, -Math.cos(blick)]); return; }
  const A = W[w]; if (!patrone(m, W, w, m.mun)) return; m.schuss = A.takt * 1.7; const ho = feind === G ? 2.4 : 0.6, r = [feind.p[0] - m.p[0], ho - augenhoehe(m), feind.p[2] - m.p[2]], l = Math.hypot(...r); r.forEach((q, j) => { r[j] = q / l; }); meld(s, 'schuss', { i, w, r: r.map(rund), d: rund(l) });
  if (Math.random() < Math.max(0.2, 0.62 - n * 0.02)) { const menge = Math.round(A.schaden * (A.kugeln > 1 ? Math.max(1, A.kugeln * (0.55 - n * 0.03)) : 0.9)); if (feind === G) gundiTrifft(s, i, menge, false); else wolfTrifft(s, i, feind, menge, w, r); }
}

export default {
  id: 'hasen', min: 1, max: 4, takt: 50, karten: ['lager', 'feld', 'spielplatz'], kartenNamen: Object.fromEntries(Object.values(HASENKARTEN).map(k => [k.id, k.name])),
  neu(n, rnd, namen, figs = [], id = 'lager') {
    const K = HASENKARTEN[id], s = { karte: id, zeit: DAUER, ev: [], aus: null, ende: 0, nr: 0, weg: [], hase: [], vorrat: VORRAT + n * 6, hneu: 0, weggefressen: 0, wolf: [], kommt: [], wneu: 0, welle: 0, pause: 14, gundi: null, stein: [], herz: K.herzen.map(() => 0), waffen: Array.from({ length: n }, (_, i) => ARSENAL[figs[i]] || ARSENAL.emre),
      boden: K.waffen.map(([x, z], i) => ({ p: [x, 0, z], w: i % 3, weg: 0 })), sp: Array.from({ length: n }, (_, i) => ({ p: [...K.start[i], 0], l: 1, hp: LEBEN, tot: 0, rest: ROLLEN, schutz: 3, h: 0, k: 0, d: 0, w: 3, mun: [0, 0, 0], mag: [0, 0, 0], lad: null, hal: 0, schuss: 0, fluch: null, v: [0, 0], alt: null })) };
    for (let i = 0; i < 9 + n; i++) neuerHase(s); return s;
  },
  dran: () => [], pause: () => 0,
  zug(s, i, z) {
    const m = s.sp[i]; if (s.aus || !lebt(m)) return;
    if (z.tu === 'pos' && z.l === m.l && Array.isArray(z.p) && z.p.length === 5 && z.p.every(Number.isFinite)) { const g = HASENKARTEN[s.karte].g; m.p = [Math.max(-g, Math.min(g, z.p[0])), Math.max(0, Math.min(8, z.p[1])), Math.max(-g, Math.min(g, z.p[2])), z.p[3], Math.max(-1.5, Math.min(1.5, z.p[4]))]; if (z.w === 3 || [0, 1, 2].includes(z.w)) m.w = z.w; m.hal = haltung(z.h); if (m.lad && m.lad.w !== m.w) m.lad = null; }
    if (z.tu === 'lad') ladeStart(m, s.waffen[i], z.w, m.mun);
    if (z.tu !== 'schuss' || !Array.isArray(z.r) || z.r.length !== 3 || !z.r.every(Number.isFinite)) return;
    const faust = z.w === 3, A = faust ? FAUST : s.waffen[i][z.w]; if (!A || m.schuss > A.takt * 0.35 || !faust && !patrone(m, s.waffen[i], z.w, m.mun)) return; takten(m, A.takt); m.w = z.w; m.schutz = 0; if (faust) m.lad = null; const K = karte(s), l = Math.hypot(...z.r) || 1, r = z.r.map(q => q / l), o = [m.p[0], m.p[1] + augenhoehe(m), m.p[2]];
    if (faust) meld(s, 'faust', { i }); else { meld(s, 'schuss', { i, w: z.w, r: r.map(rund), d: rund(strahl(o, r, K)) }); }
    const treffer = Array.isArray(z.t) ? z.t.slice(0, 8) : []; let rest = faust ? 1 : A.kugeln;
    for (const t of treffer) { // der Schütze meldet, hier wird geprüft
      if (!t || rest <= 0) break; const n = Math.min(rest, Math.max(0, t.n | 0)); if (!n) continue; const G = t.id === 'g' ? s.gundi : null, w = G ? null : s.wolf.find(q => q.id === t.id); if (!G && !w) continue; const ma = G ? GUNDI.mass : WOLF[w.art].m, q = (G || w).p, mitte = [q[0], q[1] + ma, q[2]], v = mitte.map((x, k) => x - o[k]), a = v[0] * r[0] + v[1] * r[1] + v[2] * r[2];
      if (a < -1 || Math.hypot(...v.map((x, k) => x - r[k] * a)) > 1.6 + ma || faust && Math.hypot(v[0], v[2]) > FAUST.weit + ma * 0.5 + 0.6) continue; if (!frei(o, mitte, K) && !frei(o, [q[0], q[1] + ma * 1.6, q[2]], K)) continue; rest -= n;
      const menge = Math.round(A.schaden * n * (t.kopf ? 1.6 : 1)); if (G) gundiTrifft(s, i, menge, !!t.kopf); else wolfTrifft(s, i, w, menge, z.w, r);
    }
  },
  tick(s, dt, bots) {
    if (s.aus) return; const K = karte(s);
    if (s.ende) { if ((s.ende -= dt) <= 0) { const m = Math.max(...s.sp.map(q => q.h)); s.aus = { sieger: s.gundi?.tot ? s.sp.flatMap((q, i) => (q.h === m ? [i] : [])) : [] }; } return; }
    if ((s.zeit -= dt) <= 0) { s.zeit = 0; s.aus = { sieger: [] }; return; }
    s.sp.forEach((m, i) => {
      m.schutz = Math.max(0, m.schutz - dt); ladeTick(m, s.waffen[i], dt, m.mun); if (!bots.includes(i)) m.schuss -= dt;
      if (m.tot > 0) { if (m.rest > 0 && (m.tot -= dt) <= 0) { const p = platz(s, 0.6, (x, z) => [...s.wolf, ...(s.gundi ? [s.gundi] : [])].every(w => Math.hypot(w.p[0] - x, w.p[2] - z) > 9)); Object.assign(m, { p: [...p, 0], hp: LEBEN, tot: 0, schutz: 3, l: m.l + 1, alt: null, punkt: null, lad: null, hal: 0 }); } return; }
      if (m.fluch) { const f = m.fluch; if (f.art === 'gift' && (f.tick -= dt) <= 0) { f.tick = 1; if (m.hp > 4) verletzt(s, i, 4, 'gift'); } if ((f.t -= dt) <= 0) m.fluch = null; }
      if (bots.includes(i)) rechner(s, i, dt, K); if (s.ende || !lebt(m)) return;
      if (m.alt) m.v = [0, 2].map((a, k) => m.v[k] * 0.7 + Math.max(-7, Math.min(7, (m.p[a] - m.alt[a]) / dt)) * 0.3); m.alt = m.p;
      s.boden.forEach((b, k) => { if (!b.weg && weite(b.p, m.p) < 1.5 && m.p[1] < 1.2) { b.weg = 13; const A = s.waffen[i][b.w]; let n = A.magazin * 3; if (!m.mag[b.w] && !m.lad) { m.mag[b.w] = A.magazin; n -= A.magazin; } m.mun[b.w] = Math.min(A.magazin * 5 - m.mag[b.w], m.mun[b.w] + n); meld(s, 'waffe', { i, w: b.w, k, menge: m.mag[b.w] + m.mun[b.w] }); } });
      s.herz.forEach((h, k) => { if (h <= 0 && m.hp < LEBEN && Math.hypot(K.herzen[k][0] - m.p[0], K.herzen[k][1] - m.p[2]) < 1.3) { m.hp = Math.min(LEBEN, m.hp + 45); s.herz[k] = 17; if (m.fluch?.art === 'gift') m.fluch = null; meld(s, 'herz', { i }); } });
    });
    s.boden.forEach(b => { if (b.weg && (b.weg -= dt) <= 0) { b.weg = 0; b.w = Math.floor(Math.random() * 3); } }); s.herz.forEach((h, k) => { if (h > 0) s.herz[k] = h - dt; });
    hasen(s, dt, K); woelfe(s, dt, K); if (s.gundi && !s.ende) { gundi(s, dt, karte(s)); steine(s, dt, karte(s)); }
    if (!s.ende && s.sp.every(m => m.rest <= 0)) s.ende = 5.5;
  },
  ende: s => s.aus,
  sicht: s => ({
    zeit: Math.ceil(s.zeit), ev: s.ev, welle: s.welle, offen: s.wolf.length + s.kommt.length, weg: s.weg, tot: s.weggefressen, herz: s.herz.map(h => h <= 0), boden: s.boden.map(b => (b.weg ? -1 : b.w)), schluss: s.ende > 0,
    hase: s.hase.map(h => [h.id, ...R(h.p), h.v || 0, h.gold ? 1 : 0, h.f]), wolf: s.wolf.map(w => [w.id, ['klein', 'mittel', 'gross'].indexOf(w.art), ...R(w.p), Math.round(w.hp / WOLF[w.art].hp * 100)]), stein: s.stein.map(w => [w.id, w.art, w.gross ? 1 : 0, ...R(w.p), ...R(w.v)]),
    gundi: s.gundi && { p: R(s.gundi.p), hp: s.gundi.hp, max: s.gundi.max, phase: s.gundi.phase, neu: s.gundi.neu > 0, tut: s.gundi.tut?.art || null, t: rund(s.gundi.tut?.t || 0), teil: s.gundi.tut?.teil || null, wen: s.gundi.tut?.i ?? s.gundi.ziel, tot: !!s.gundi.tot },
    sp: s.sp.map(m => ({ p: R(m.p), l: m.l, hp: Math.round(m.hp), tot: m.tot > 0 ? rund(m.tot) : 0, rest: m.rest, sch: m.schutz > 0, h: m.h, k: m.k, d: m.d, w: m.w, mun: m.mun, mag: m.mag, hal: m.hal, lad: m.lad ? 1 : 0, fluch: m.fluch?.art || null }))
  })
};
export { FORM };
