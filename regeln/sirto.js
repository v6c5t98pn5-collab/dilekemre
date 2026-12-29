/* Sirto, der weiße Wolf: zweiter Boss von „Hasen retten“ mit fünf Phasen.
   1 Eisjäger: Sturmlauf und Prankenhieb. 2 Schneesturm: schlechte Sicht, Eiszapfen fallen auf Kreise am Boden.
   3 Ruf des Rudels: Solange sein Rudel lebt, schützt ihn ein Eispanzer. 4 Spiegelbilder: drei Trugbilder jagen mit. 5 Raserei: alles, schneller, dazu Eisatem. */
import { bewege, frei } from './karten.js';
import { hoch } from './magazin.js';
export const SIRTO = { mass: 1.75, r: 0.85, hp: [0, 4000, 7400, 11200, 14600] }, SPHASEN = ['Eisjäger', 'Schneesturm', 'Ruf des Rudels', 'Spiegelbilder', 'Raserei'];
export const SVOR = { pranke: 0.55, sturm: 0.85, splitter: 0.95, heulen: 1.4, spiegel: 1.2, atem: 1, stampf: 0.75 };
const dreh = w => Math.atan2(Math.sin(w), Math.cos(w)), TEMPO = [4.7, 4.2, 3.6, 4.8, 5.3], PAUSE = [1.1, 1, 1.15, 0.9, 0.6];

/* h = Hilfen aus hasen.js */
export function sirto(s, dt, K, h) {
  const { verletzt, meld, lauf, kreise, weite, zu, lebt, leer, platz, wolf } = h, G = s.gundi, da = s.sp.flatMap((m, i) => (lebt(m) ? [i] : [])), n = s.sp.length;
  if (G.tot) return; G.wund = Math.max(0, (G.wund || 0) - dt);
  const zone = (x, z, t, r = 2.1) => s.zonen.push({ id: ++s.nr, p: [x, 0, z], r, t, max: t }), rufe = () => s.wolf.some(w => w.art !== 'klon') || s.kommt.length > 0;
  G.schild = G.phase === 2 && rufe();
  if (G.neu > 0) { G.neu -= dt; if (da.length) G.p[3] = zu(G.p, s.sp[da[0]].p); return; }
  if (!da.length) { G.tut = null; return; }
  if ((G.wechsel -= dt) <= 0 || !lebt(s.sp[G.ziel])) { G.wechsel = 5; G.ziel = da[Math.floor(Math.random() * da.length)]; }
  // Im Schneesturm und in der Raserei fallen ständig Eiszapfen
  if ((G.phase === 1 || G.phase === 4) && G.tut?.art !== 'wandel' && (G.hagel = (G.hagel ?? 1.5) - dt) <= 0) { G.hagel = G.phase === 1 ? 0.95 : 1.7; const m = s.sp[da[Math.floor(Math.random() * da.length)]], a = Math.random() * 6.3, d = Math.random() * 3.6; zone(m.p[0] + Math.sin(a) * d, m.p[2] + Math.cos(a) * d, 1.35, 1.8); }
  const T = G.tut, z = s.sp[T?.i ?? G.ziel];
  const wende = (soll, v) => { const a = dreh(soll - G.p[3]); G.p[3] += Math.max(-v * dt, Math.min(v * dt, a)); };
  if (T) {
    T.t -= dt; if (T.art === 'wandel') { if (T.t <= 0) { G.tut = null; G.pause = 0.3; if (G.phase === 2) G.ruf = 0; if (G.phase === 3) G.bild = 0; } return; }
    if (T.t > 0) { if (!(T.art === 'sturm' && T.t < 0.3)) wende(zu(G.p, z.p), T.art === 'sturm' ? 7 : 5); return; } // kurz vor dem Sturm steht die Richtung fest
    if (T.art === 'sturm') {
      if (!T.an) { T.an = true; T.rest = 17; T.traf = []; meld(s, 'losturm', {}); }
      const r = [-Math.sin(G.p[3]), -Math.cos(G.p[3])], v = 19, x = G.k.x, q = G.k.z; bewege(G.k, r[0] * v * dt, r[1] * v * dt, dt, K); const weg = Math.hypot(G.k.x - x, G.k.z - q); G.p = [G.k.x, 0, G.k.z, G.p[3]]; T.rest -= v * dt;
      for (const i of da) if (!T.traf.includes(i) && weite(s.sp[i].p, G.p) < 1.75 && s.sp[i].p[1] < 1.7) { T.traf.push(i); verletzt(s, i, 32, 'sirto'); if (G.tut !== T) return; }
      const wand = weg < v * dt * 0.35; if (!wand && T.rest > 0) return;
      if (wand) { G.wund = 2.4; meld(s, 'prallt', { p: [G.p[0] + r[0] * 1.6, 1, G.p[2] + r[1] * 1.6] }); G.tut = null; G.pause = 2.4; return; }
      G.tut = T.noch > 0 ? { art: 'sturm', t: 0.5, i: da[Math.floor(Math.random() * da.length)], noch: T.noch - 1 } : null; if (G.tut) meld(s, 'tut', { art: 'sturm', i: G.tut.i }); G.pause = PAUSE[G.phase]; return;
    }
    if (T.art === 'atem') {
      if (!T.an) { T.an = true; T.rest = 2.6; T.cd = 0; } T.rest -= dt; T.cd -= dt; wende(zu(G.p, z.p), 0.85);
      if (T.cd <= 0) { T.cd = 0.16; const o = [G.p[0] - Math.sin(G.p[3]) * 1.9, 1.5, G.p[2] - Math.cos(G.p[3]) * 1.9]; for (const i of da) { const m = s.sp[i], d = weite(m.p, G.p); if (d < 19 && Math.abs(dreh(zu(G.p, m.p) - G.p[3])) < 0.1 + 0.55 / Math.max(1, d) && frei(o, [m.p[0], m.p[1] + 1.1 * hoch(m), m.p[2]], K)) { verletzt(s, i, 6, 'sirto'); if (lebt(m) && !m.fluch) m.fluch = { art: 'kalt', t: 1.2, tick: 1 }; if (G.tut !== T) return; } } }
      if (T.rest <= 0) { G.tut = null; G.pause = 1.2; } return;
    }
    G.tut = null; G.pause = PAUSE[G.phase];
    if (T.art === 'pranke') { meld(s, 'hieb', { p: G.p.map(q => Math.round(q * 100) / 100) }); for (const i of da) if (weite(s.sp[i].p, G.p) < 4.3 && Math.abs(dreh(zu(G.p, s.sp[i].p) - G.p[3])) < 1.1) verletzt(s, i, 25, 'sirto'); }
    if (T.art === 'splitter') { for (const i of da) zone(s.sp[i].p[0], s.sp[i].p[2], 1.05); for (let k = 0; k < 4 + G.phase; k++) { const m = s.sp[T.i], a = k * 1.3 + Math.random(), d = 2.5 + Math.random() * 3.5; zone(m.p[0] + Math.sin(a) * d, m.p[2] + Math.cos(a) * d, 1.2 + k * 0.12); } }
    if (T.art === 'stampf') { s.wellen.push({ id: ++s.nr, p: [G.p[0], 0, G.p[2]], r: 1, traf: [] }); meld(s, 'landet', { p: [G.p[0], 0, G.p[2]] }); }
    if (T.art === 'heulen') { s.kommt.push(...Array(3 + Math.floor(n / 2)).fill('frost'), 'schatten', ...(n > 2 ? ['schatten'] : [])); s.wneu = 0.1; G.ruf = 13; }
    if (T.art === 'spiegel') { // Sirto und die Trugbilder tauchen rund um das Ziel auf
      const m = s.sp[T.i], w0 = Math.random() * 6.3, orte = []; for (let k = 0; k < 4; k++) { let p = null; for (let v = 0; v < 8 && !p; v++) { const a = w0 + k * 1.571 + v * 0.35 * (v % 2 ? 1 : -1), d = 8.5 - v * 0.4, x = m.p[0] + Math.sin(a) * d, q = m.p[2] + Math.cos(a) * d; if (Math.max(Math.abs(x), Math.abs(q)) < K.g - 1.8 && leer(K, x, q, 1)) p = [x, 0, q, 0]; } orte.push(p || platz(s, 1, (x, q) => Math.hypot(x - m.p[0], q - m.p[2]) > 6)); }
      const [ich, ...trug] = orte; meld(s, 'spiegel', { l: [[...G.p.slice(0, 3)], ...orte.map(o => o.slice(0, 3))] }); G.k.x = ich[0]; G.k.z = ich[2]; G.p = [ich[0], 0, ich[2], zu(ich, m.p)]; for (const o of trug) { o[3] = zu(o, m.p); wolf(s, 'klon', o); } G.bild = 15; }
    return;
  }
  G.ruf = (G.ruf ?? 0) - (rufe() ? 0 : dt); G.bild = (G.bild ?? 0) - (s.wolf.some(w => w.art === 'klon') ? 0 : dt);
  if (G.wund > 0) return;
  const d = weite(G.p, z.p), sieht = frei([G.p[0], 1.6, G.p[2]], [z.p[0], z.p[1] + 1.2 * hoch(z), z.p[2]], K), v = TEMPO[G.phase], wunsch = G.phase === 2 && G.schild ? 9 : 3;
  if (d > wunsch || !sieht) G.nach = d > 5 ? 0.6 : 0; else G.nach = Math.max(0, (G.nach || 0) - dt);
  if (d > wunsch || !sieht || G.nach > 0 && d > 2.4) lauf(s, G, z.p, v, dt, K, 2); else { kreise(G, z.p, v * 0.55 * dt, 0, dt, K); G.p = [G.k.x, G.k.y, G.k.z, G.p[3]]; wende(zu(G.p, z.p), 6); }
  if ((G.pause -= dt) > 0) return; G.um = Math.random() < 0.5 ? -1 : 1;
  const tu = (art, x = {}) => { G.tut = { art, t: SVOR[art] * (G.phase === 4 ? 0.85 : 1), i: G.ziel, ...x }; meld(s, 'tut', { art, i: G.ziel }); };
  if (G.phase === 2 && G.ruf <= 0) return tu('heulen'); if (G.phase === 3 && G.bild <= 0) return tu('spiegel');
  if (d < 3.7) return tu(Math.random() < 0.25 ? 'stampf' : 'pranke'); if (!sieht) return;
  const r = Math.random();
  if (G.phase === 4) return r < 0.3 ? tu('atem') : r < 0.62 ? tu('sturm', { noch: 2 }) : r < 0.82 ? tu('stampf') : tu('splitter');
  if (G.phase >= 1 && r < 0.35) return tu('splitter'); if (r < 0.52) return tu('stampf'); if (d > 4.5) tu('sturm');
}
/* Einschlagkreise und Frostwellen am Boden */
export function sirtoBoden(s, dt, { verletzt, meld, lebt }) {
  s.zonen = s.zonen.filter(q => { if ((q.t -= dt) > 0) return true; meld(s, 'zapfen', { p: q.p, r: q.r }); s.sp.forEach((m, i) => { if (lebt(m) && Math.hypot(m.p[0] - q.p[0], m.p[2] - q.p[2]) < q.r + 0.15) verletzt(s, i, 24, 'sirto'); }); return false; });
  s.wellen = s.wellen.filter(q => { q.r += 9.5 * dt; s.sp.forEach((m, i) => { if (!lebt(m) || q.traf.includes(i) || m.p[1] > 0.4) return; const d = Math.hypot(m.p[0] - q.p[0], m.p[2] - q.p[2]); if (Math.abs(d - q.r) < 0.5) { q.traf.push(i); verletzt(s, i, 20, 'sirto'); } }); return q.r < 19; });
}
