/* Federkampf: 2D-Plattformkampf. Schaden macht leichter, wer aus dem Bild fliegt, verliert ein Leben.
   60 feste Schritte pro Sekunde. x nach rechts, y nach unten, der Nullpunkt liegt mitten auf der Bühne. */
export const T = { links: 1, rechts: 2, hoch: 4, runter: 8, sprung: 16, leicht: 32, stark: 64, weich: 128, wurf: 256 };
export const RAUS = { x: 1000, oben: -860, unten: 620 }, LEBEN = 3, KINO = 330;
const DAUER = 300, B = 23, H = 92, G = 0.66, MAX_K = 511;
/* Bühnen: fest = massiver Block [x0, x1, y0, y1], weich = Plattformen [x0, x1, y] zum Durchspringen */
export const BUEHNEN = {
  schloss: { name: 'Schlossgarten', fest: [-400, 400, 0, 170], weich: [[-300, -130, -170], [130, 300, -170]], start: [-220, 220, -90, 90] },
  funkturm: { name: 'Funkturm', fest: [-330, 330, 0, 150], weich: [[-110, 110, -185]], start: [-200, 200, -70, 70] },
  tor: { name: 'Brandenburger Tor', fest: [-440, 440, 0, 160], weich: [[-370, -200, -150], [200, 370, -150], [-95, 95, -290]], start: [-240, 240, -90, 90] },
  spree: { name: 'Spree-Schiff', fest: [-300, 300, 0, 110], weich: [[-560, -420, -50], [420, 560, -50], [-80, 80, -180]], start: [-190, 190, -70, 70] },
  muenchen: { name: 'München', fest: [-400, 400, 0, 160], weich: [[-330, -180, -160], [180, 330, -160]], start: [-230, 230, -100, 100] },
  uebung: { name: 'Übung', fest: [-440, 440, 0, 170], weich: [[-100, 100, -170]], start: [-160, 160, 40, 280] }
};
/* tempo, sprung = Beweglichkeit; wucht = Schaden; halt = Standfestigkeit; luft = Steuerung in der Luft; dash = Tempo beim Sausen */
export const KAEMPFER = {
  dilek: { tempo: 8.1, sprung: 13.6, wucht: 1.05, halt: 1, luft: 0.62, dash: 16.5, fall: 0.94 }, // leicht, sehr flink, schwebt etwas
  emre: { tempo: 7.5, sprung: 13.9, wucht: 1.07, halt: 1.03, luft: 0.56, dash: 19, fall: 1.04, schwung: 1.3 }, // schießt wie mit Düsen: weiter Dash, langer Luftstoß
  mira: { tempo: 7.7, sprung: 13.5, wucht: 1.04, halt: 0.99, luft: 0.55, dash: 16.5, fall: 1 },
  leon: { tempo: 6.9, sprung: 13.2, wucht: 1, halt: 1.01, luft: 0.48, dash: 15.5, fall: 1.05 },
  aylin: { tempo: 7.3, sprung: 13.8, wucht: 1.09, halt: 0.99, luft: 0.6, dash: 15.5, fall: 0.92 },
  kaan: { tempo: 7.6, sprung: 13.4, wucht: 1.09, halt: 1.03, luft: 0.52, dash: 17, fall: 1 }
};
/* vor, da, nach = Bilder; b = Trefferfeld [vorn, oben, breit, hoch] ab den Füßen; k = Rückstoß [fest, je Schaden]; w = Richtung */
const a = (vor, da, nach, b, d, k, w, mehr) => ({ vor, da, nach, b, d, k, w, ...mehr });
export const ANGRIFF = {
  nl: a(3, 4, 9, [4, -82, 62, 48], 8, [5, 0.018], [0.55, -0.8]),
  sl: a(5, 6, 12, [6, -70, 84, 44], 12, [7, 0.054], [1, -0.45], { schub: 8 }),
  dl: a(4, 5, 11, [-6, -30, 88, 30], 9, [7.5, 0.016], [0.3, -1]),
  na: a(4, 6, 11, [-34, -128, 88, 70], 11, [7, 0.052], [0.2, -1]),
  sa: a(5, 7, 11, [4, -78, 82, 46], 12, [7.5, 0.057], [1, -0.35], { schub: 5 }),
  da: a(5, 12, 10, [-8, -34, 62, 62], 12, [7, 0.04], [0.6, 0.9], { sturz: [6, 13] }),
  re: a(5, 16, 8, [-36, -132, 72, 116], 14, [8.5, 0.06], [0.2, -1], { steig: 15.5 }),
  gp: a(10, 55, 14, [-36, -34, 72, 54], 17, [8.5, 0.065], [0.45, 1], { sturz: [0, 19], boden: true })
};
/* Spezialattacken je Figur. steig/schub bewegen den Kämpfer, beid trifft links und rechts, schuss wirft etwas:
   v, vy = Tempo, g = Schwerkraft, t = Dauer, b = Größe, y = Höhe, salve = [Anzahl, Abstand], streu, prall = springt, rueck = kommt zurück, beide = zwei Seiten */
export const SPEZIAL = {
  dilek: {
    ns: a(15, 16, 18, [-80, -215, 160, 215], 22, [9.5, 0.105], [0.05, -1], { name: 'Federwirbel' }),
    ss: a(14, 3, 21, null, 21, [9.5, 0.1], [1, -0.42], { name: 'Sittich-Pfeil', schuss: { v: 18, t: 32, b: 34 } }),
    ds: a(13, 13, 20, [-150, -52, 300, 52], 21, [10, 0.095], [0.75, -0.8], { name: 'Schwingentanz', beid: true })
  },
  emre: {
    ns: a(14, 14, 20, [-24, -205, 96, 195], 24, [10, 0.106], [0.16, -1], { name: 'Raketen-Haken', steig: 9 }),
    ss: a(14, 13, 20, null, 9, [6, 0.076], [1, -0.4], { name: 'Kippen-Salve', schuss: { v: 19, t: 24, b: 20, salve: [3, 5], streu: 1.3 } }),
    ds: a(16, 10, 22, [-150, -92, 300, 92], 23, [10, 0.1], [0.65, -0.9], { name: 'Doppelhammer', beid: true })
  },
  mira: {
    ns: a(15, 15, 19, [-74, -220, 148, 220], 22, [9.6, 0.104], [0.05, -1], { name: 'Tortenturm' }),
    ss: a(15, 4, 22, null, 16, [8.5, 0.09], [1, -0.45], { name: 'Pilates-Ring', schuss: { v: 21, t: 62, b: 32, rueck: 0.72 } }),
    ds: a(14, 6, 21, null, 20, [9.5, 0.096], [0.7, -0.85], { name: 'Muffin-Rolle', schuss: { v: 13, t: 15, b: 28, y: -26, beide: true } })
  },
  leon: {
    ns: a(16, 14, 21, [-46, -190, 112, 190], 24, [10, 0.106], [0.15, -1], { name: 'Königinnensprung', steig: 10 }),
    ss: a(18, 13, 20, [4, -98, 118, 92], 24, [10, 0.108], [1, -0.36], { name: 'Löwensturm', schub: 16 }),
    ds: a(17, 10, 22, [-16, -104, 214, 104], 22, [10, 0.1], [0.45, -1], { name: 'Prankenbeben' })
  },
  aylin: {
    ns: a(14, 15, 18, [-46, -232, 118, 225], 23, [10, 0.107], [0.12, -1], { name: 'Rosensäule' }),
    ss: a(14, 13, 18, null, 9, [6.2, 0.078], [1, -0.45], { name: 'Dornensalve', schuss: { v: 17, t: 27, b: 22, salve: [3, 5], streu: 2 } }),
    ds: a(15, 13, 19, [-10, -72, 262, 72], 22, [10, 0.1], [0.4, -1], { name: 'Rankenfalle' })
  },
  kaan: {
    ns: a(14, 4, 20, null, 23, [10, 0.105], [0.1, -1], { name: 'Steil-Upload', schuss: { v: 1.6, vy: -20, g: 0.62, t: 66, b: 40, y: -92 } }),
    ss: a(14, 4, 21, null, 20, [9.4, 0.1], [1, -0.5], { name: 'Laptop-Wurf', schuss: { v: 14, vy: -5, g: 0.6, t: 66, b: 28, prall: true } }),
    ds: a(16, 10, 21, [-135, -80, 270, 80], 23, [10, 0.1], [0.6, -0.95], { name: 'Tasten-Beben', beid: true })
  }
};
/* Jeder hat zwei Waffen. Die Art verändert die leichten Attacken: Reichweite, Schaden, Rückstoß, Tempo; der Bogen schießt. */
export const WAFFEN = {
  dilek: [['bogen', 'Federbogen'], ['klinge', 'Federklingen']], emre: [['faust', 'Champion-Handschuhe'], ['lang', 'Riesen-Zigarette']],
  mira: [['lang', 'Riesen-Nudelholz'], ['klinge', 'Tortenheber']], leon: [['schwer', 'Donnerhammer'], ['faust', 'Löwenpranken']],
  aylin: [['lang', 'Dornenlanze'], ['bogen', 'Rosenbogen']], kaan: [['schwer', 'Goldschläger'], ['bogen', 'Tasten-Laptop']]
};
const ART = { faust: [16, 1.2, 1.12, 0, 0], klinge: [24, 1.04, 1, -1, -3], lang: [54, 1.08, 1, 1, 1], schwer: [32, 1.38, 1.18, 3, 4], bogen: [6, 0.82, 0.9, 1, 2] }, fertig = {};
/* Werte eines Angriffs; w = 0 ohne, 1 oder 2 mit Waffe, 3 = Bombe in der Hand */
export function angriff(fig, n, w = 0) {
  if (SPEZIAL[fig][n]) return SPEZIAL[fig][n];
  const m = ANGRIFF[n]; if (!w || w > 2 || n === 're' || n === 'gp') return m;
  return fertig[fig + n + w] ||= (() => {
    const art = WAFFEN[fig][w - 1][0], [weit, d, k, vor, nach] = ART[art], b = m.b, q = { ...m, vor: Math.max(2, m.vor + vor), nach: Math.max(5, m.nach + nach), d: m.d * d, k: [m.k[0] * k, m.k[1] * k], b: n === 'na' ? [b[0] - weit * 0.3, b[1] - weit, b[2] + weit * 0.6, b[3] + weit] : [b[0], b[1] - 8, b[2] + weit, b[3] + 12] };
    if (art === 'bogen' && n !== 'dl' && n !== 'da') Object.assign(q, { b: null, schub: 0, schuss: n === 'na' ? { v: 6, vy: -19, t: 15, b: 20, y: -90 } : { v: 22, t: 16, b: 18 } });
    return q;
  })();
}
/* Welche Spezialattacke welchen der drei Finisher auslöst; die Bilder dazu stehen in spiele/brawlkino*.js */
export const FINISHER = {
  dilek: { ns: 0, ss: 1, ds: 2 }, emre: { ns: 0, ss: 1, ds: 2 }, mira: { ns: 0, ss: 1, ds: 2 },
  leon: { ds: 0, ns: 1, ss: 2 }, aylin: { ss: 0, ns: 1, ds: 2 }, kaan: { ds: 0, ns: 1, ss: 2 }
};
const spezial = n => n === 'ns' || n === 'ss' || n === 'ds';

const neuer = (fig, x) => ({ fig, x, y: 0, vx: 0, vy: 0, r: x < 0 ? 1 : -1, k: 0, neu: 0, puf: {}, boden: true, spr: 2, rec: 1, a: null, af: 0, lade: 0, traf: [], stun: 0, stopp: 0, aus: 0, ausZu: 0, ausR: 0, luftAus: 1, dash: 0, wand: 0, wandN: 3, dmg: 0, leben: LEBEN, tot: 0, schutz: 60, waffe: 0, durch: 0, letzt: null, kos: 0, bot: { w: 0, plan: 0 } });

function ko(s, i) {
  const f = s.sp[i], von = f.letzt && f.letzt.i;
  if (s.karte !== 'uebung') f.leben--;
  f.tot = f.leben > 0 ? 75 : 1e9; f.waffe = 0; f.a = null; f.stun = 0;
  if (von != null) s.sp[von].kos++;
  s.ev.push({ e: 'ko', i, von: von ?? -1, x: Math.round(Math.max(-RAUS.x, Math.min(RAUS.x, f.x))), y: Math.round(Math.max(RAUS.oben, Math.min(RAUS.unten, f.y))) });
  const da = s.sp.flatMap((q, k) => (q.leben > 0 ? [k] : []));
  if (da.length < 2) { s.schluss = 70; s.sieger = da; }
}
function kino(s, von, an, art) {
  if (s.kino) return;
  const nr = FINISHER[s.sp[von].fig][art] ?? 0; s.kino = { von, an, art, nr, t: KINO }; s.wurf = [];
  s.ev.push({ e: 'kino', von, an, art, nr, letzter: s.sp[an].leben === 1 });
}
/* Fliegt die Figur mit diesem Stoß sicher aus dem Bild? */
function toedlich(f, vx, vy, stun, K) {
  let { x, y } = f;
  for (let t = 0; t < stun; t++) {
    x += vx; y += vy; vx *= 0.978; vy = vy * 0.978 + G * 0.5;
    if (Math.abs(x) < K.fest[1] + B && y > K.fest[2] && vy > 0) return false;
    if (Math.abs(x) > RAUS.x || y < RAUS.oben || y > RAUS.unten) return true;
  }
  return false;
}
function treffer(s, i, j, m, art, r, faktor) {
  { const g = s.sp[j]; g.kette = g.stun > 0 && g.letzt?.i === i ? (g.kette || 1) + 1 : 1; }
  const f = s.sp[i], g = s.sp[j], F = KAEMPFER[f.fig], K = BUEHNEN[s.karte], d = Math.round(m.d * F.wucht * faktor);
  g.dmg = Math.min(400, g.dmg + d);
  const v = (m.k[0] + g.dmg * m.k[1] * 1.45) * (0.75 + faktor * 0.25) / KAEMPFER[g.fig].halt, l = Math.hypot(...m.w);
  let wx = m.w[0] / l * r, wy = m.w[1] / l;
  if (wy > 0 && g.boden) wy = -0.75; // vom Boden abprallen
  const stun = Math.round(9 + v * 1.55), stopp = Math.min(13, Math.round(3 + v * 0.35));
  Object.assign(g, { vx: wx * v, vy: wy * v, stun, stopp, a: null, dash: 0, aus: 0, r: -Math.sign(wx) || g.r, boden: false, letzt: { i, art, t: 0 } });
  f.stopp = Math.max(f.stopp, stopp - 1);
  s.ev.push({ e: 'hit', i, j, x: Math.round(g.x), y: Math.round(g.y - 50), v: Math.round(v), d, art, c: g.kette });
  if (spezial(art) && toedlich(g, g.vx, g.vy, stun, K)) kino(s, i, j, art);
}
const trifftFeld = (g, x0, y0, x1, y1) => g.x + B > x0 && g.x - B < x1 && g.y > y0 && g.y - H < y1;
const offen = (s, i, j) => i !== j && s.sp[j].tot <= 0 && s.sp[j].leben > 0 && s.sp[j].schutz <= 0 && s.sp[j].aus <= 0;

function beginne(s, i, n) {
  const f = s.sp[i];
  Object.assign(f, { a: n, af: 0, lade: 0, schuss: -1, traf: [] }); f.puf = {}; f.dash = 0;
  if (n === 're') f.rec--;
  s.ev.push({ e: 'a', i, n });
}
/* Eine Bewegungsphase: Schwerkraft, Bühne, Plattformen, Wände */
function bewege(s, f, K, g) {
  const alt = f.y, [x0, x1, y0, y1] = K.fest;
  f.vy = Math.min(f.vy + g, f.stun > 0 ? 40 : f.schnell ? 19 : 12.5);
  f.x += f.vx; f.y += f.vy; f.wand = 0;
  const war = f.boden; f.boden = false;
  if (f.y > y0 && f.y - H < y1 && f.x + B > x0 && f.x - B < x1) {
    if (alt <= y0 + 0.01) { if (f.stun > 0 && f.vy > 9) { f.y = y0; f.vy *= -0.55; } else { f.y = y0; f.vy = 0; f.boden = true; } }
    else if (alt - H >= y1 - 0.01) { f.y = y1 + H; f.vy = Math.max(1, -f.vy * 0.4); }
    else { const s1 = f.x < (x0 + x1) / 2 ? -1 : 1; f.x = s1 < 0 ? x0 - B : x1 + B; if (f.stun > 0) f.vx *= -0.6; else { f.vx = 0; f.wand = -s1; } }
  }
  if (!f.boden && f.vy >= 0 && f.durch <= 0 && !f.stun) for (const [a0, a1, y] of K.weich) if (alt <= y + 0.01 && f.y >= y && f.x > a0 - 10 && f.x < a1 + 10) { f.y = y; f.vy = 0; f.boden = true; f.aufWeich = true; }
  if (f.boden) { if (f.y === y0) f.aufWeich = false; f.spr = 2; f.rec = 1; f.luftAus = 1; f.wandN = 3; f.schnell = false; if (!war && f.stun <= 0) s.ev.push({ e: 'land', x: Math.round(f.x), y: Math.round(f.y) }); }
}
function schritt(s, i) {
  const f = s.sp[i], F = KAEMPFER[f.fig], K = BUEHNEN[s.karte], P = f.puf;
  for (const n of ['sprung', 'leicht', 'stark', 'weich', 'wurf']) { if (f.neu & T[n]) P[n] = 8; else if (P[n] > 0) P[n]--; }
  if (f.neu & T.runter) f.tief = 1;
  f.neu = 0;
  if (f.leben <= 0) return;
  if (f.tot > 0) { if (--f.tot <= 0) Object.assign(f, neuer(f.fig, 0), { x: K.start[i] * 0.6, y: -430, r: K.start[i] < 0 ? 1 : -1, boden: false, dmg: 0, leben: f.leben, kos: f.kos, schutz: 130, k: f.k, bot: f.bot, zuletzt: f.zuletzt }); return; }
  if (f.schutz > 0) f.schutz--;
  if (f.stopp > 0) { f.stopp--; return; }
  if (f.letzt && ++f.letzt.t > 240) { f.letzt = null; if (s.karte === 'uebung') f.dmg = 0; }
  const dir = (f.k & T.rechts ? 1 : 0) - (f.k & T.links ? 1 : 0), runter = !!(f.k & T.runter), hoch = !!(f.k & T.hoch);
  for (const n of ['ausZu', 'durch']) if (f[n] > 0) f[n]--;

  if (f.stun > 0) {
    f.stun--; f.vx = f.vx * 0.978 + dir * 0.14; f.vy *= 0.978; bewege(s, f, K, G * 0.5);
    if (f.boden) f.stun = Math.min(f.stun, 8);
  } else if (f.a) {
    const m = angriff(f.fig, f.a, f.waffe), sp = spezial(f.a);
    if (sp && f.af === m.vor - 3 && f.k & T.stark && f.lade < 38) f.lade++; // gedrückt halten lädt auf
    else f.af++;
    const da = f.af >= m.vor && f.af < m.vor + m.da, faktor = 1 + f.lade / 38 * 0.35;
    if (m.steig && f.af >= m.vor && f.af < m.vor + 9) f.vy = -m.steig * F.sprung / 13.6;
    if (m.sturz && da) { f.vx = m.sturz[0] * f.r; f.vy = m.sturz[1]; f.schnell = true; }
    if (m.schub && f.af >= m.vor - 2 && f.af < m.vor + m.da) f.vx = m.schub * f.r * (sp ? 1 + f.lade / 90 : 1);
    if (m.schuss && f.af >= m.vor && f.af !== f.schuss) {
      const c = m.schuss, [n, ab] = c.salve || [1, 1], k = (f.af - m.vor) / ab;
      if (k < n && Number.isInteger(k)) { f.schuss = f.af; for (const r of c.beide ? [1, -1] : [f.r]) s.wurf.push({ id: ++s.nr, i, art: f.a, w: f.waffe, x: f.x + r * 40, y: f.y + (c.y ?? -54), vx: c.v * r, vy: (c.vy || 0) + (k - (n - 1) / 2) * (c.streu || 0), g: c.g || 0, prall: c.prall, rueck: (c.rueck || 0) * r, t: c.t + Math.round(f.lade * 0.4), b: c.b, faktor, traf: [] }); }
    }
    if (da && m.b) {
      const x0 = f.x + (f.r > 0 ? m.b[0] : -m.b[0] - m.b[2]), y0 = f.y + m.b[1];
      s.sp.forEach((g, j) => { if (offen(s, i, j) && !f.traf.includes(j) && trifftFeld(g, x0, y0, x0 + m.b[2], y0 + m.b[3])) { f.traf.push(j); treffer(s, i, j, m, f.a, m.beid ? Math.sign(g.x - f.x) || f.r : f.r, faktor); } });
    }
    if (!m.schub && !m.sturz) f.vx = f.boden || f.gc ? f.vx * 0.8 : f.vx * 0.985 + dir * F.luft * 0.5; else if (!da) f.vx *= 0.86;
    if (f.gc) { f.vy = 0; f.gc--; }
    bewege(s, f, K, f.gc || sp && !f.boden && f.af < m.vor + m.da ? 0.02 : G * F.fall);
    if (m.boden && f.boden && f.af >= m.vor && f.af < m.vor + m.da) { f.af = m.vor + m.da; s.ev.push({ e: 'beben', x: Math.round(f.x), y: Math.round(f.y) }); }
    if (f.af >= m.vor + m.da + m.nach) { f.a = null; f.gc = 0; }
  } else {
    if (f.aus > 0) f.aus--;
    // Ausweichen: am Boden mit Richtung = Dash, sonst unverwundbar; in der Luft einmal je Flug, auch in eine Richtung
    if (P.weich && f.ausZu <= 0 && (f.boden || f.luftAus > 0)) {
      P.weich = 0;
      if (f.boden && dir) { f.dash = 13; f.r = dir; f.ausZu = 20; f.vx = dir * F.dash; s.ev.push({ e: 'dash', x: Math.round(f.x), y: Math.round(f.y), r: dir }); }
      else { f.aus = 17; f.ausZu = f.boden ? 45 : 60; if (!f.boden) { f.luftAus--; const l = Math.hypot(dir, hoch - runter) || 1; const st = 14 * (F.schwung || 1); f.vx = dir / l * st; f.vy = (runter - hoch) / l * st; f.schwebt = 13; } else f.vx = 0; s.ev.push({ e: 'aus', i }); }
    }
    // Angriffe; Ausweichen auf der Stelle in der Luft und dann angreifen zählt wie am Boden
    const gc = !f.boden && f.aus > 0 && Math.abs(f.vx) + Math.abs(f.vy) < 4, erde = f.boden || gc;
    if (f.waffe && (P.wurf || f.waffe === 3 && P.leicht)) { const bo = f.waffe === 3, w = f.waffe; P.wurf = P.leicht = 0; f.waffe = 0; if (dir) f.r = dir; const l = Math.hypot(dir || f.r, runter - hoch); s.wurf.push({ id: ++s.nr, i, art: bo ? 'bo' : 'wf', w, g: bo ? 0.5 : 0.28, prall: bo, x: f.x + f.r * 30, y: f.y - 56, vx: (dir || (hoch || runter ? 0 : f.r)) / l * (bo ? 13 : 19), vy: (runter - hoch) / l * 19 - (bo ? 7 : 1), t: bo ? 80 : 60, b: 24, faktor: 1, traf: [] }); s.ev.push({ e: 'wurf', i }); }
    else if (P.leicht) {
      const w = f.waffe ? -1 : s.waffen.findIndex(q => Math.abs(q.x - f.x) < 62 && Math.abs(q.y - f.y + 30) < 80);
      if (w >= 0) { const [q] = s.waffen.splice(w, 1); f.waffe = q.typ ? 3 : (f.zuletzt = f.zuletzt === 1 ? 2 : 1); P.leicht = 0; s.ev.push({ e: 'nimm', i, w: f.waffe }); }
      else { if (dir) f.r = dir; if (gc) f.gc = 22; beginne(s, i, erde ? (runter ? 'dl' : dir ? 'sl' : 'nl') : runter ? 'da' : dir ? 'sa' : 'na'); return; }
    } else if (P.stark) {
      if (dir) f.r = dir;
      if (erde) { if (gc) f.gc = 40; beginne(s, i, runter ? 'ds' : dir ? 'ss' : 'ns'); return; }
      if (runter) { beginne(s, i, 'gp'); return; }
      if (f.rec > 0) { beginne(s, i, 're'); return; }
      P.stark = 0;
    }
    if (P.sprung && f.aus < 8) {
      if (f.boden && runter && f.aufWeich) { f.durch = 14; P.sprung = 0; f.boden = false; }
      else if (f.boden) { f.vy = -F.sprung * (f.dash > 0 ? 0.8 : 1); P.sprung = 0; f.boden = false; s.ev.push({ e: 'sprung', x: Math.round(f.x), y: Math.round(f.y) }); }
      else if (f.wand && f.wandN > 0) { f.vy = -F.sprung * 0.95; f.vx = -f.wand * 9; f.r = -f.wand; f.wandN--; f.spr = Math.max(f.spr, 1); P.sprung = 0; s.ev.push({ e: 'sprung', x: Math.round(f.x), y: Math.round(f.y) }); }
      else if (f.spr > 0) { f.vy = -F.sprung * 0.92; if (dir) f.vx = dir * F.tempo; f.spr--; f.schnell = false; P.sprung = 0; s.ev.push({ e: 'sprung', x: Math.round(f.x), y: Math.round(f.y), luft: 1 }); }
    }
    if (f.tief && !f.boden && f.vy > -6) { f.schnell = true; f.vy = Math.max(f.vy, 9); } else if (f.tief && f.boden && f.aufWeich) f.durch = 14;
    f.tief = 0;
    if (f.dash > 0) { f.dash--; f.vx = Math.sign(f.vx || f.r) * Math.max(Math.abs(f.vx) * (f.boden ? 0.965 : 0.985), F.tempo); if (dir && dir !== Math.sign(f.vx)) f.dash = 0; }
    else if (f.aus > 0 && f.boden) f.vx *= 0.7;
    else if (f.boden) { f.vx += (dir * F.tempo - f.vx) * 0.32; if (dir) f.r = dir; }
    else if (!(f.schwebt > 0)) { if (dir) { f.vx += dir * F.luft; const m = Math.max(F.tempo, Math.abs(f.vx) * 0.97); f.vx = Math.max(-m, Math.min(m, f.vx)); f.r = dir; } else f.vx *= 0.96; }
    if (f.schwebt > 0) { f.schwebt--; f.vx *= 0.93; f.vy *= 0.93; }
    bewege(s, f, K, f.schwebt > 0 ? 0 : G * F.fall);
    if (f.wand && f.vy > 3 && dir === f.wand) f.vy = 3; // an der Wand rutschen
  }
  if (Math.abs(f.x) > RAUS.x || f.y < RAUS.oben - (f.stun > 0 ? 0 : 400) || f.y > RAUS.unten) {
    if (f.letzt && spezial(f.letzt.art) && f.letzt.t < 90) kino(s, f.letzt.i, i, f.letzt.art); else ko(s, i);
  }
}
function fliegen(s) {
  const K = BUEHNEN[s.karte];
  s.wurf = s.wurf.filter(w => {
    if (w.rueck) { const vor = w.vx; w.vx -= w.rueck; if (Math.sign(vor) !== Math.sign(w.vx)) w.traf = []; if (w.vx * w.rueck < 0) { const f = s.sp[w.i]; w.vy = (f.y - 54 - w.y) * 0.08; if ((w.x - f.x) * w.rueck < 0) return false; } }
    w.x += w.vx; w.y += w.vy; w.vy += w.g || 0;
    if (w.prall && w.vy > 0 && Math.abs(w.x) < K.fest[1] && w.y > K.fest[2] - w.b * 0.7 && w.y < K.fest[2] + 40) { w.y = K.fest[2] - w.b * 0.7; w.vy *= w.art === 'bo' ? -0.5 : -0.85; if (w.art === 'bo') w.vx *= 0.7; else s.ev.push({ e: 'prall', x: Math.round(w.x), y: 0 }); }
    if (w.art === 'bo' && (w.t <= 1 || s.sp.some((g, j) => offen(s, w.i, j) && trifftFeld(g, w.x - w.b, w.y - w.b, w.x + w.b, w.y + w.b)))) {
      s.ev.push({ e: 'bumm', x: Math.round(w.x), y: Math.round(w.y) }); s.sp.forEach((g, j) => { if (offen(s, w.i, j) && Math.hypot(g.x - w.x, g.y - 46 - w.y) < 135) { const f = s.sp[w.i], st = f.stopp; treffer(s, w.i, j, { d: 24, k: [10, 0.075], w: [0.8, -0.9] }, 'bo', Math.sign(g.x - w.x) || 1, 1); f.stopp = st; } }); return false;
    }
    if (--w.t <= 0 || w.y > K.fest[2] && w.y < K.fest[3] && Math.abs(w.x) < K.fest[1]) return false;
    let weg = false;
    s.sp.forEach((g, j) => {
      if (weg || !offen(s, w.i, j) || w.traf.includes(j) || !trifftFeld(g, w.x - w.b, w.y - w.b, w.x + w.b, w.y + w.b)) return;
      const f = s.sp[w.i], m = w.art === 'wf' ? { d: 10, k: [8, 0.03], w: [1, -0.5] } : angriff(f.fig, w.art, w.w), stopp = f.stopp; w.traf.push(j);
      treffer(s, w.i, j, m, w.art, Math.sign(w.vx) || f.r, w.faktor); f.stopp = stopp; if (w.art === 'wf' || !spezial(w.art)) weg = true;
    });
    return !weg;
  });
  if (--s.nachschub <= 0 && s.waffen.length < 2) { s.nachschub = s.karte === 'uebung' ? 200 : 360 + Math.random() * 260; s.waffen.push({ id: ++s.nr, typ: Math.random() < 0.28 ? 1 : 0, x: (Math.random() - 0.5) * 620 * K.fest[1] / 400, y: -640, t: 900 }); }
  s.waffen = s.waffen.filter(w => {
    const vor = w.y; w.y += 5;
    for (const [a0, a1, y] of [[K.fest[0], K.fest[1], K.fest[2]], ...K.weich]) if (vor <= y && w.y >= y && w.x > a0 && w.x < a1) w.y = y;
    return --w.t > 0 && w.y < RAUS.unten;
  });
}

// ---- Computergegner: drückt dieselben Tasten wie ein Mensch ----
function denke(s, i) {
  const f = s.sp[i], K = BUEHNEN[s.karte], b = f.bot;
  if (f.leben <= 0 || f.tot > 0) return;
  let k = 0;
  const g = s.sp.filter((q, j) => j !== i && q.leben > 0 && q.tot <= 0).sort((p, q) => Math.hypot(p.x - f.x, p.y - f.y) - Math.hypot(q.x - f.x, q.y - f.y))[0];
  const druck = n => { if (!(b.alt & T[n])) k |= T[n]; };
  const rand = K.fest[1] - 20, draussen = Math.abs(f.x) > K.fest[1] + 8;
  if (draussen && !f.boden) { // zurück zur Bühne
    k |= f.x > 0 ? T.links : T.rechts;
    if (f.y > -20 && f.vy > 1) { if (f.wand || f.spr > 0) druck('sprung'); else if (f.rec > 0) druck('stark'); else if (f.luftAus > 0) { k |= T.hoch; druck('weich'); } }
  } else if (g) {
    const dx = g.x - f.x, dy = g.y - f.y, ab = Math.abs(dx), zu = dx > 0 ? T.rechts : T.links;
    if (--b.w <= 0) { b.w = 16 + Math.random() * 40; b.plan = Math.random(); }
    const raus = Math.abs(f.x + Math.sign(dx) * 60) > rand && f.boden && Math.abs(g.x) > rand;
    if (ab > 70 && !raus) k |= zu;
    const fern = f.waffe === 3 || f.waffe && WAFFEN[f.fig][f.waffe - 1][0] === 'bogen';
    if (g.a && ab < 130 && b.plan > 0.72) druck('weich');
    else if (fern && ab > 90 && ab < 330 && Math.abs(dy) < 70 && b.w < 3 && b.plan < 0.7) { k |= zu; druck('leicht'); }
    else if (ab < 95 && Math.abs(dy) < 75 && b.w < 4) {
      k |= zu;
      if (b.plan < 0.2) { k &= ~3; druck('leicht'); } else if (b.plan < 0.42) druck('leicht'); else if (b.plan < 0.55) { k |= T.runter; druck('leicht'); }
      else if (b.plan < 0.66 || g.dmg > 110 && b.plan < 0.85) { if (f.boden) { const wie = b.plan * 97 % 1; if (dy < -40 || wie < 0.25) k = k & ~3; else if (wie > 0.65) k |= T.runter; druck('stark'); } else if (b.plan < 0.6) druck('stark'); }
    } else if (f.boden && ab > 150 && ab < 420 && Math.abs(dy) < 50 && b.plan > 0.93) { k |= zu; druck('stark'); }
    else if (dy < -90 && b.plan < 0.5 && (f.boden || f.vy > 2)) druck('sprung');
    else if (dy > 100 && f.aufWeich && b.plan < 0.4) k |= T.runter;
    else if (ab > 260 && f.boden && b.plan > 0.8) druck('weich');
    if (!f.waffe) { const w = s.waffen.find(q => Math.abs(q.x - f.x) < 55 && Math.abs(q.y - f.y + 30) < 70); if (w) druck('leicht'); }
  }
  tasten(f, k); b.alt = k;
}
function tasten(f, k) { f.neu |= k & ~f.k; f.k = k; }

export default {
  id: 'brawl', min: 2, max: 4, takt: 16, jede: 2, karten: Object.keys(BUEHNEN), kartenNamen: Object.fromEntries(Object.entries(BUEHNEN).map(([k, b]) => [k, b.name])),
  neu(n, rnd, namen, figs, karte = 'schloss') {
    const K = BUEHNEN[karte];
    return { karte, zeit: DAUER * 60, warte: 200, rest: 0, nr: 0, ev: [], wurf: [], waffen: [], nachschub: 240, kino: null, schluss: 0, sieger: null, aus: null, sp: Array.from({ length: n }, (_, i) => neuer(KAEMPFER[figs?.[i]] ? figs[i] : ['dilek', 'emre', 'mira', 'kaan'][i], K.start[i])) };
  },
  dran: () => [],
  pause: () => 0,
  zug(s, i, z) { if (z.tu === 'k' && Number.isInteger(z.k) && z.k >= 0 && z.k <= MAX_K) tasten(s.sp[i], z.k); },
  tick(s, dt, bots) {
    s.rest = Math.min(s.rest + dt * 60, 12);
    while (s.rest >= 1 && !s.aus) { s.rest--; this.schritt(s, bots); }
  },
  schritt(s, bots) {
    if (s.kino) { if (--s.kino.t <= 0) { const { an, von, art } = s.kino; s.kino = null; s.sp[an].letzt = { i: von, art, t: 0 }; ko(s, an); } for (const f of s.sp) f.neu = 0; return; }
    if (s.schluss) { if (--s.schluss <= 0) s.aus = { sieger: s.sieger }; return; }
    if (s.warte > 0) { s.warte--; for (const f of s.sp) f.neu = 0; return; }
    if (s.karte === 'uebung') s.zeit = DAUER * 60;
    else if (--s.zeit <= 0) { const wert = f => f.leben * 1000 - f.dmg, m = Math.max(...s.sp.map(wert)); s.aus = { sieger: s.sp.flatMap((f, i) => (wert(f) === m ? [i] : [])) }; return; }
    if (s.karte !== 'uebung') for (const i of bots) denke(s, i);
    for (let i = 0; i < s.sp.length && !s.kino && !s.schluss; i++) schritt(s, i);
    // Wer genau ineinander steht, wird sanft auseinandergeschoben
    s.sp.forEach((f, i) => s.sp.forEach((g, j) => { if (j <= i || !f.boden || !g.boden || f.tot > 0 || g.tot > 0 || f.leben <= 0 || g.leben <= 0) return; const d = g.x - f.x; if (Math.abs(d) < 34 && Math.abs(f.y - g.y) < 20) { const r = (d || j - i) > 0 ? 0.9 : -0.9; f.x -= r; g.x += r; } }));
    if (!s.kino) fliegen(s);
  },
  ende: s => s.aus,
  /* Je Figur: x, y, vx, vy, Blick, Angriff, Bild, Schaden, Leben, Zustand (Bits), Aufladung, KOs */
  sicht: s => ({
    zeit: Math.ceil(s.zeit / 60), warte: s.warte, ev: s.ev, kino: s.kino, karte: s.karte,
    sp: s.sp.map(f => [Math.round(f.x * 10) / 10, Math.round(f.y * 10) / 10, Math.round(f.vx * 10) / 10, Math.round(f.vy * 10) / 10, f.r, f.a, f.af, f.dmg, f.leben, (f.boden ? 1 : 0) | (f.stun > 0 ? 2 : 0) | (f.aus > 0 ? 4 : 0) | (f.dash > 0 ? 8 : 0) | (f.wand ? 16 : 0) | (f.schutz > 0 ? 32 : 0) | (f.waffe & 1 ? 64 : 0) | (f.waffe & 2 ? 1024 : 0) | (f.tot > 0 || f.leben <= 0 ? 128 : 0) | (f.stopp > 0 ? 256 : 0) | (f.schnell ? 512 : 0), f.lade, f.kos]),
    wurf: s.wurf.map(w => [w.id, Math.round(w.x), Math.round(w.y), Math.round(w.vx), Math.round(w.vy * 10) / 10, w.i, w.art, w.w || 0]), waffen: s.waffen.map(w => [w.id, Math.round(w.x), Math.round(w.y), w.typ])
  })
};
