/* Sirto, der weiße Wolf: Endboss von „Hasen retten“ mit fünf Phasen. Er bleibt ständig in Bewegung: jagen, umkreisen, anspringen, ausweichen, nachsetzen.
   1 Eisjäger: Sprung, Sturmlauf und Prankenhieb. 2 Schneesturm: schlechte Sicht, Eiszapfen und Eisatem. 3 Ruf des Rudels: Solange sein Rudel lebt, schützt ihn ein Eispanzer.
   4 Spiegelbilder: drei Trugbilder jagen mit. 5 Rote Klingen: Er steht auf zwei Beinen, kämpft mit zwei Eisschwertern und schießt rote Schnitte (sirtowaffen.js).
   Jeder Angriff kündigt sich an, und zu jedem gibt es eine Antwort. */
import { bewege, frei } from './karten.js';
import { hoch } from './magazin.js';
import { neueRaben, schnitt } from './sirtowaffen.js';
export const SIRTO = { mass: 1.75, r: 0.85, hp: [0, 5900, 15600, 25000, 48500] }, SPHASEN = ['Eisjäger', 'Schneesturm', 'Ruf des Rudels', 'Spiegelbilder', 'Rote Klingen'];
/* Bei diesem Anteil seiner Leben endet die Phase; die letzte ist die längste */
export const SGRENZE = [0.83, 0.66, 0.48, 0.31, 0];
/* Szene beim Erscheinen (Sekunden), danach springt er herein. FINISHER = die kurze Szene „Kopf ab“, wenn man danach noch Leben hat; dabei zerteilt sein Schnitt einen der PLANETEN.
   FILM = so lange dauert der Todesfilm jeder Figur, er kommt nur beim letzten Leben; FUSSBALL = die Schluss-Szene, wenn er gewonnen hat.
   PAUSE_TOT = nach so vielen Sekunden darf man wieder mitspielen; auch wer die Szene überspringt */
export const SZENE = 20, AUFTRITT = 1.5, VERWANDLUNG = 4.6, PAUSE_TOT = 7.6, FINISHER = 7, PLANETEN = ['mars', 'mond', 'venus', 'pluto', 'jupiter'], FILM = { dilek: 14, emre: 16, mira: 14, leon: 14, aylin: 14, kaan: 15 }, FUSSBALL = 13;
/* Vorlauf je Angriff */
export const SVOR = { pranke: 0.5, satz: 0.65, sturm: 0.8, splitter: 0.9, heulen: 1.3, spiegel: 1.1, atem: 1, stampf: 0.7, kombo: 0.6, sprung: 0.7, steil: 0.75, tief: 0.8, hoch: 0.8, faecher: 0.95, kreuz: 0.9 };
export const FLUG = 0.6, KOMBO = 0.42; // Sekunden in der Luft; Abstand der Schwerthiebe
const ROT = ['steil', 'tief', 'hoch', 'faecher', 'kreuz'], dreh = w => Math.atan2(Math.sin(w), Math.cos(w)), TEMPO = [5.6, 5.3, 4.8, 5.7, 5.9], PAUSE = [0.72, 0.68, 0.82, 0.56, 0.45], HAERTE = [0.94, 0.94, 0.99, 1.05, 1.2], NACH = [0.28, 0.3, 0.25, 0.38, 0.42];
export const istRot = art => ROT.includes(art);
export const neuerSirto = (s, p, koerper) => { const hp = SIRTO.hp[s.sp.length]; s.raben = neueRaben(s.sp.length); s.raben.forEach(r => { r.p = [p[0], 6, p[2], 0]; }); s.rabpause = 7; return { art: 'sirto', p, hp, max: hp, phase: 0, k: koerper(p, SIRTO.r, 2.4), neu: SZENE + AUFTRITT, tut: null, pause: 0.6, ziel: 0, wechsel: 0, um: 1, tot: 0 }; };
/* Ein Treffer: Manchmal weicht er mit einem Satz zur Seite aus */
export function sirtoZuckt(s, G, meld) { if (G.hops || G.wund > 0 || G.tut || G.neu > 0 || (G.ausweich ?? 1) > 0 || Math.random() > 0.4) return; G.ausweich = 2.2 + Math.random() * 1.4; G.hops = { t: 0.3, um: Math.random() < 0.5 ? -1 : 1 }; meld(s, 'hops', {}); }

/* h = Hilfen aus hasen.js */
export function sirto(s, dt, K, h) {
  const { meld, lauf, kreise, weite, zu, lebt, leer, platz, wolf, freiBei } = h, G = s.gundi, da = s.sp.flatMap((m, i) => (lebt(m) ? [i] : [])), n = s.sp.length, verletzt = (s, i, menge, von) => h.verletzt(s, i, Math.round(menge * HAERTE[G.phase]), von), eile = [1, 1, 1.12, 1.3, 1.5][n];
  if (G.tot) return; G.wund = Math.max(0, (G.wund || 0) - dt); G.ausweich = (G.ausweich ?? 1) - dt;
  const zone = (x, z, t, r = 2.1, art = 0) => s.zonen.push({ id: ++s.nr, p: [x, 0, z], r, t, max: t, art }), rufe = () => s.wolf.some(w => w.art !== 'klon') || s.kommt.length > 0;
  G.schild = G.phase === 2 && rufe();
  if (G.neu > 0) { G.neu -= dt; if (da.length) G.p[3] = zu(G.p, s.sp[da[0]].p); return; }
  if (!da.length) { if (G.tut?.art !== 'wandel') G.tut = null; if (!G.streif || weite(G.p, G.streif) < 2.5) G.streif = platz(s, 1.2); lauf(s, G, G.streif, TEMPO[G.phase] * 0.6, dt, K, 1); return; } // alle umgefallen: Er streift umher
  if ((G.wechsel -= dt) <= 0 || !lebt(s.sp[G.ziel])) { G.wechsel = 5; G.ziel = da[Math.floor(Math.random() * da.length)]; }
  // Im Schneesturm und in der letzten Phase fallen ständig Eiszapfen
  if ((G.phase === 1 || G.phase === 4) && G.tut?.art !== 'wandel' && (G.hagel = (G.hagel ?? 1.5) - dt) <= 0) { G.hagel = G.phase === 1 ? 0.85 : 2.2; const m = s.sp[da[Math.floor(Math.random() * da.length)]], a = Math.random() * 6.3, d = Math.random() * 3.6; zone(m.p[0] + Math.sin(a) * d, m.p[2] + Math.cos(a) * d, 1.3, 1.8); }
  const T = G.tut, z = s.sp[T?.i ?? G.ziel], v0 = TEMPO[G.phase];
  const wende = (soll, v) => { const a = dreh(soll - G.p[3]); G.p[3] += Math.max(-v * dt, Math.min(v * dt, a)); };
  const steh = () => { G.p = [G.k.x, 0, G.k.z, G.p[3]]; }, schieb = (w, v) => { bewege(G.k, -Math.sin(w) * v * dt, -Math.cos(w) * v * dt, dt, K); steh(); };
  const hieb = (weit, breit, menge) => { meld(s, 'hieb', { p: G.p.map(q => Math.round(q * 100) / 100), stark: menge > 25 ? 1 : 0 }); for (const i of da) if (weite(s.sp[i].p, G.p) < weit && s.sp[i].p[1] < 2.2 && Math.abs(dreh(zu(G.p, s.sp[i].p) - G.p[3])) < breit) { verletzt(s, i, menge, 'sirto'); if (G.tut !== T) return false; } return true; };
  if (T) {
    T.t -= dt; if (T.art === 'wandel') { if (T.t <= 0) { G.tut = null; G.pause = 0.3; if (G.phase === 2) G.ruf = 0; if (G.phase === 3) G.bild = 0; } return; }
    if (T.art === 'flug') { // Sprung auf die Stelle mit dem roten Kreis
      const f = Math.min(1, 1 - T.t / FLUG); G.k.x = T.von[0] + (T.nach[0] - T.von[0]) * f; G.k.z = T.von[2] + (T.nach[2] - T.von[2]) * f; G.k.y = 0; G.p = [G.k.x, Math.sin(f * Math.PI) * (T.schwert ? 3 : 2.1), G.k.z, G.p[3]]; if (T.t > 0) return;
      G.p[1] = 0; G.tut = null; G.pause = PAUSE[G.phase]; meld(s, 'landet', { p: [G.p[0], 0, G.p[2]], schwert: T.schwert ? 1 : 0 }); if (T.schwert) s.wellen.push({ id: ++s.nr, p: [G.p[0], 0, G.p[2]], r: 1, traf: [] });
      for (const i of da) if (weite(s.sp[i].p, G.p) < T.r && s.sp[i].p[1] < 1.8) verletzt(s, i, T.schwert ? 36 : 28, 'sirto'); return;
    }
    if (T.t > 0) {
      const fest = T.art === 'sturm' ? 0.3 : istRot(T.art) ? 0.32 : 0; if (T.t >= fest) wende(zu(G.p, z.p), T.art === 'sturm' ? 7 : istRot(T.art) ? 6 : 5); // kurz vorher steht die Richtung fest
      const d = weite(G.p, z.p); // Auch beim Ausholen bleibt er in Bewegung
      if ((T.art === 'pranke' || T.art === 'kombo') && d > 2.2) schieb(G.p[3], v0 * 0.9); else if (istRot(T.art) && T.t > fest) { kreise(G, z.p, v0 * 0.6 * dt, d < 6 ? v0 * 0.5 * dt : 0, dt, K); steh(); } else if (T.art === 'splitter' || T.art === 'satz' && d < 4) { kreise(G, z.p, v0 * 0.5 * dt, v0 * 0.4 * dt, dt, K); steh(); }
      return;
    }
    if (T.art === 'sturm') {
      if (!T.an) { T.an = true; T.rest = 17; T.traf = []; meld(s, 'losturm', {}); }
      const r = [-Math.sin(G.p[3]), -Math.cos(G.p[3])], v = 19, x = G.k.x, q = G.k.z; bewege(G.k, r[0] * v * dt, r[1] * v * dt, dt, K); const weg = Math.hypot(G.k.x - x, G.k.z - q); steh(); T.rest -= v * dt;
      for (const i of da) if (!T.traf.includes(i) && weite(s.sp[i].p, G.p) < 1.75 && s.sp[i].p[1] < 1.7) { T.traf.push(i); verletzt(s, i, 32, 'sirto'); if (G.tut !== T) return; }
      const wand = weg < v * dt * 0.35; if (!wand && T.rest > 0) return;
      if (wand) { G.wund = 1.9; meld(s, 'prallt', { p: [G.p[0] + r[0] * 1.6, 1, G.p[2] + r[1] * 1.6] }); G.tut = null; G.pause = 1.9; return; }
      G.tut = T.noch > 0 ? { art: 'sturm', t: 0.5, i: da[Math.floor(Math.random() * da.length)], noch: T.noch - 1 } : null; if (G.tut) meld(s, 'tut', { art: 'sturm', i: G.tut.i }); G.pause = PAUSE[G.phase]; return;
    }
    if (T.art === 'atem') {
      if (!T.an) { T.an = true; T.rest = 2.4; T.cd = 0; } T.rest -= dt; T.cd -= dt; wende(zu(G.p, z.p), 0.85); schieb(G.p[3] + Math.PI / 2 * G.um, v0 * 0.22);
      if (T.cd <= 0) { T.cd = 0.16; const o = [G.p[0] - Math.sin(G.p[3]) * 1.9, 1.5, G.p[2] - Math.cos(G.p[3]) * 1.9]; for (const i of da) { const m = s.sp[i], d = weite(m.p, G.p); if (d < 19 && Math.abs(dreh(zu(G.p, m.p) - G.p[3])) < 0.1 + 0.55 / Math.max(1, d) && frei(o, [m.p[0], m.p[1] + 1.1 * hoch(m), m.p[2]], K)) { verletzt(s, i, 6, 'sirto'); if (lebt(m) && !m.fluch) m.fluch = { art: 'kalt', t: 1.2, tick: 1 }; if (G.tut !== T) return; } } }
      if (T.rest <= 0) { G.tut = null; G.pause = PAUSE[G.phase]; } return;
    }
    if (T.art === 'kombo') { // drei Schwerthiebe, nach dem dritten fliegt ein roter Schnitt
      T.n = (T.n || 0) + 1; T.an = T.n; if (!hieb(4.3, T.n === 3 ? 1.5 : 1.15, T.n === 3 ? 28 : 19)) return; if (T.n < 3) { T.t = KOMBO; return; }
      schnitt(s, G, 'steil', G.p[3], K); meld(s, 'schnitt', { art: 'steil' }); G.tut = null; G.pause = PAUSE[4] + 0.35; return;
    }
    if (istRot(T.art)) {
      const w = G.p[3], rot = art => { meld(s, 'schnitt', { art }); }; if (T.art === 'faecher') { for (const a of [-0.44, -0.22, 0, 0.22, 0.44]) schnitt(s, G, 'steil', w + a, K); rot('faecher'); } else { schnitt(s, G, T.art, w, K); rot(T.art); }
      if (T.noch > 0) { const art = ['steil', 'tief', 'hoch', 'kreuz'][Math.floor(Math.random() * 4)]; G.tut = { art, t: SVOR[art] * 0.85, i: G.ziel, noch: T.noch - 1 }; meld(s, 'tut', { art, i: G.ziel }); } else G.tut = null; G.pause = PAUSE[4]; return;
    }
    if (T.art === 'satz' || T.art === 'sprung') { // ab jetzt steht die Landestelle fest
      const d = weite(G.p, z.p), f = Math.min(1, 13 / (d || 1)), sw = T.art === 'sprung', x = G.p[0] + (z.p[0] - G.p[0]) * f, y = G.p[2] + (z.p[2] - G.p[2]) * f, q = freiBei(K, x, y, SIRTO.r), nach = q && Math.hypot(q[0] - x, q[1] - y) < 2.2 ? [q[0], 0, q[1]] : [G.k.x, 0, G.k.z], r = sw ? 2.9 : 2.3;
      G.tut = { art: 'flug', t: FLUG, von: [...G.p], nach, r, schwert: sw, i: T.i }; zone(nach[0], nach[2], FLUG, r, 1); meld(s, 'springt', { p: nach }); return;
    }
    G.tut = null; G.pause = PAUSE[G.phase];
    if (T.art === 'pranke') hieb(4.3, 1.1, 24);
    if (T.art === 'splitter') { for (const i of da) zone(s.sp[i].p[0], s.sp[i].p[2], 1.05); for (let k = 0; k < 4 + G.phase; k++) { const m = s.sp[T.i], a = k * 1.3 + Math.random(), d = 2.5 + Math.random() * 3.5; zone(m.p[0] + Math.sin(a) * d, m.p[2] + Math.cos(a) * d, 1.2 + k * 0.12); } }
    if (T.art === 'stampf') { s.wellen.push({ id: ++s.nr, p: [G.p[0], 0, G.p[2]], r: 1, traf: [] }); meld(s, 'landet', { p: [G.p[0], 0, G.p[2]] }); }
    if (T.art === 'heulen') { s.kommt.push(...Array(n > 1 ? 3 + Math.floor(n / 2) : 2).fill('frost'), 'schatten', ...(n > 2 ? ['schatten'] : [])); s.wneu = 0.1; G.ruf = n > 1 ? 13 : 20; }
    if (T.art === 'spiegel') { // Sirto und die Trugbilder tauchen rund um das Ziel auf
      const m = s.sp[T.i], w0 = Math.random() * 6.3, orte = []; for (let k = 0; k < 4; k++) { let p = null; for (let v = 0; v < 8 && !p; v++) { const a = w0 + k * 1.571 + v * 0.35 * (v % 2 ? 1 : -1), d = 8.5 - v * 0.4, x = m.p[0] + Math.sin(a) * d, q = m.p[2] + Math.cos(a) * d; if (Math.max(Math.abs(x), Math.abs(q)) < K.g - 1.8 && leer(K, x, q, 1)) p = [x, 0, q, 0]; } orte.push(p || platz(s, 1, (x, q) => Math.hypot(x - m.p[0], q - m.p[2]) > 6)); }
      const [ich, ...trug] = orte; meld(s, 'spiegel', { l: [[...G.p.slice(0, 3)], ...orte.map(o => o.slice(0, 3))] }); G.k.x = ich[0]; G.k.z = ich[2]; G.p = [ich[0], 0, ich[2], zu(ich, m.p)]; for (const o of trug) { o[3] = zu(o, m.p); wolf(s, 'klon', o); } G.bild = 15; if (n < 2) { const w = s.wolf.findIndex(w => w.art === 'klon'); if (w >= 0) s.wolf.splice(w, 1); } }
    return;
  }
  G.ruf = (G.ruf ?? 0) - (rufe() ? 0 : dt); G.bild = (G.bild ?? 0) - (s.wolf.some(w => w.art === 'klon') ? 0 : dt);
  if (G.hops) { const w = zu(G.p, z.p) + Math.PI / 2 * G.hops.um; schieb(w, 12); G.hops.t -= dt; if (G.hops.t <= 0) G.hops = null; return; } // Ausweichsprung
  if (G.wund > 0) return;
  // Bewegung: Abstand wechselt ständig, mal pirscht er sich heran, mal kreist er weit außen
  const d = weite(G.p, z.p), sieht = frei([G.p[0], 1.6, G.p[2]], [z.p[0], z.p[1] + 1.2 * hoch(z), z.p[2]], K);
  if ((G.takt = (G.takt || 0) - dt) <= 0) { G.takt = 1.2 + Math.random() * 1.5; G.abstand = G.schild ? 8 + Math.random() * 3 : Math.random() < 0.4 ? 3 : 4.5 + Math.random() * (G.phase === 4 ? 6 : 4); }
  // Kommt er kaum vom Fleck (Spieler steht in der Ecke, ringsum eng), wechselt er kurz den Platz
  const ruck = Math.hypot(G.p[0] - (G.war?.[0] ?? 99), G.p[2] - (G.war?.[1] ?? 99)); G.war = [G.p[0], G.p[2]]; G.lahm = ruck < v0 * dt * 0.3 ? (G.lahm || 0) + dt : 0; if (G.lahm > 0.35) { G.lahm = 0; G.platz = { p: platz(s, 1.2), t: 0.9 }; }
  if (G.platz) { lauf(s, G, G.platz.p, v0 * 1.1, dt, K, 1); if ((G.platz.t -= dt) <= 0 || weite(G.p, G.platz.p) < 1.5) G.platz = null; }
  else if (d > G.abstand + 1.5 || !sieht) G.nach = d > 5 ? 0.6 : 0; else G.nach = Math.max(0, (G.nach || 0) - dt);
  if (G.platz) steh(); else if (d > G.abstand + 1.5 || !sieht || G.nach > 0 && d > 2.4) lauf(s, G, z.p, v0 * (d > 9 ? 1.35 : 1.1), dt, K, 2); else { kreise(G, z.p, v0 * 0.92 * dt, d < G.abstand - 0.8 ? v0 * 0.45 * dt : d > G.abstand + 0.4 ? -v0 * 0.35 * dt : 0, dt, K); steh(); wende(zu(G.p, z.p), 6); }
  if ((G.pause -= dt * (G.schild ? 0.55 : 1) * eile) > 0) return; G.um = Math.random() < 0.7 ? G.um : -G.um; const nachsetzen = Math.random() < NACH[G.phase];
  const tu = (art, x = {}) => { G.tut = { art, t: SVOR[art], i: G.ziel, ...x }; meld(s, 'tut', { art, i: G.ziel }); };
  if (G.phase === 2 && G.ruf <= 0) return tu('heulen'); if (G.phase === 3 && G.bild <= 0) return tu('spiegel');
  const r = Math.random();
  if (G.phase === 4) {
    if (d < 4.2) return r < 0.62 ? tu('kombo') : r < 0.8 ? tu('sprung') : tu('kreuz'); if (!sieht) return;
    const noch = nachsetzen ? 1 : 0; return r < 0.15 ? tu('steil', { noch: 1 }) : r < 0.29 ? tu('tief', { noch }) : r < 0.42 ? tu('hoch', { noch }) : r < 0.55 ? tu('faecher') : r < 0.66 ? tu('kreuz', { noch }) : r < 0.82 ? tu('sprung') : r < 0.93 ? tu('sturm', { noch: 1 }) : tu('splitter');
  }
  if (d < 3.9) return r < 0.62 ? tu('pranke') : r < 0.8 ? tu('stampf') : tu('satz'); if (!sieht) return;
  if (G.phase === 0) return r < 0.42 ? tu('satz') : r < 0.8 ? tu('sturm', { noch: nachsetzen ? 1 : 0 }) : tu('stampf');
  if (G.phase === 1) return r < 0.28 ? tu('splitter') : r < 0.5 ? tu('atem') : r < 0.75 ? tu('satz') : tu('sturm', { noch: nachsetzen ? 1 : 0 });
  if (G.phase === 2) return r < 0.3 ? tu('splitter') : r < 0.58 ? tu('satz') : r < 0.84 ? tu('sturm', { noch: nachsetzen ? 1 : 0 }) : tu('stampf');
  return r < 0.24 ? tu('splitter') : r < 0.42 ? tu('atem') : r < 0.7 ? tu('satz') : tu('sturm', { noch: nachsetzen ? 2 : 1 });
}
