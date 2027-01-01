/* Golf: Geschwungen wird mit dem Handy (spiele/golfschwung.js), hier wird daraus der Flug gerechnet. Ein Schlag = Richtung w, Kraft k (0 bis 1,15), Drall c (-1 bis 1, über 0 = nach rechts), Schläger s. */
import { nein } from './hilfe.js';
import { BAHNEN, WELTEN, belag, hoehe } from './golfbahnen.js';
export const SCHLAEGER = [{ name: 'Holz', weit: 215, loft: 25 }, { name: 'Langes Eisen', weit: 165, loft: 32 }, { name: 'Kurzes Eisen', weit: 120, loft: 42 }, { name: 'Wedge', weit: 70, loft: 54 }, { name: 'Putter', weit: 0, loft: 0 }];
export const PUTTER = 4, LOCH = 0.17, BELAG = { tee: 'Abschlag', kurz: 'Kurzer Rasen', hoch: 'Hohes Gras', sand: 'Sand', strand: 'Strand', gruen: 'Grün', wasser: 'Wasser' };
const G = 9.81, LUFT = 0.022, WIND = 0.11, DT = 1 / 120, ROLL = { gruen: 1.15, kurz: 2.8, tee: 2.4, hoch: 6, strand: 9, sand: 13 }, PRALL = { gruen: [0.3, 0.42], kurz: [0.38, 0.58], tee: [0.42, 0.72], hoch: [0.26, 0.5], strand: [0.12, 0.3], sand: [0.04, 0.15] };
/* So weit kommt ein Schläger von diesem Untergrund */
export const lage = (b, s) => (s === PUTTER ? 1 : b === 'hoch' ? [0.72, 0.82, 0.88, 0.94][s] : b === 'sand' ? [0.45, 0.58, 0.72, 0.85][s] : b === 'strand' ? [0.55, 0.68, 0.8, 0.9][s] : 1);
/* Der Putter passt sich an: volle Kraft reicht so weit */
export const putterWeit = d => (d < 3 ? 5 : d < 7 ? 11 : d < 15 ? 22 : 40);
const TEMPO = SCHLAEGER.map(({ weit, loft }) => { let a = 1, b = 90; const t = loft * Math.PI / 180; for (let i = 0; i < 24 && weit; i++) { const v = (a + b) / 2; let x = 0, y = 0, vx = v * Math.cos(t), vy = v * Math.sin(t); do { const q = LUFT * 0.1 * Math.hypot(vx, vy); vx -= vx * q * DT; vy -= (G + vy * q) * DT; x += vx * DT; y += vy * DT; } while (y > 0); if (x < weit) a = v; else b = v; } return a; });
const r2 = x => Math.round(x * 100) / 100;

/* Ein Schlag vom Ort o = {x, z}. p = Flugbahn [x, y, z, …] 20-mal je Sekunde, ev = [[Zeit, was, x, z], …], art = liegt | loch | wasser */
export function fliege(B, o, { w, k, c = 0, s }, wind = [0, 0]) {
  const [lx, lz] = B.loch, d0 = Math.hypot(lx - o.x, lz - o.z), b0 = belag(B, o.x, o.z), putt = s === PUTTER, p = [], ev = []; let x = o.x, z = o.z, y = hoehe(B, x, z), t = 0, n = 0, rollt = putt, vx, vy = 0, vz, trocken = [x, z], ast = new Set(), art = 'liegt', still = 0;
  if (putt) { const v = Math.sqrt(2 * ROLL.gruen * putterWeit(d0) * k); vx = Math.sin(w) * v; vz = Math.cos(w) * v; }
  else { const v = TEMPO[s] * Math.sqrt(k * lage(b0, s)), l = SCHLAEGER[s].loft * Math.PI / 180, q = w - c * 0.07; vx = Math.sin(q) * v * Math.cos(l); vz = Math.cos(q) * v * Math.cos(l); vy = v * Math.sin(l); y += 0.03; }
  const qx = -Math.cos(w), qz = Math.sin(w), nah = B.baeume.filter(b => Math.hypot(b[0] - x, b[1] - z) > 1.2);
  while (t < 32) {
    if (n++ % 6 === 0) p.push(r2(x), r2(y), r2(z)); t += DT; const ax = x, az = z;
    if (!rollt) {
      const q = LUFT * 0.1 * Math.hypot(vx, vy, vz), a = c * 4.6 * Math.min(1, t); vx += (-vx * q + wind[0] * WIND + qx * a) * DT; vz += (-vz * q + wind[1] * WIND + qz * a) * DT; vy -= (G + vy * q) * DT; x += vx * DT; y += vy * DT; z += vz * DT;
      for (const b of nah) { const e = Math.hypot(x - b[0], z - b[1]), hh = y - b[4]; if (e > 3 || ast.has(b)) continue; if (hh < b[2] && hh > b[2] * 0.45 ? e < 2.3 * (b[2] / 8) : hh <= b[2] * 0.45 && e < 0.35) { ast.add(b); ev.push([r2(t), 'baum', r2(x), r2(z)]); const m = e < 0.35 ? -0.3 : 0.3; vx *= m; vz *= m; vy = Math.min(vy, 0) * 0.5; } }
      const h = hoehe(B, x, z); if (y > h && y > 0) continue;
      const u = belag(B, x, z, h); if (u === 'wasser') { art = 'wasser'; y = 0; ev.push([r2(t), 'wasser', r2(x), r2(z)]); break; }
      trocken = [x, z]; y = h; const e = 0.25, nx = (hoehe(B, x - e, z) - hoehe(B, x + e, z)) / (2 * e), nz = (hoehe(B, x, z - e) - hoehe(B, x, z + e)) / (2 * e), nl = Math.hypot(nx, 1, nz), vn = (vx * nx + vy + vz * nz) / nl, [hoch, weiter] = PRALL[u];
      ev.push([r2(t), 'auf', r2(x), r2(z), u]); vx = (vx - vn * nx / nl) * weiter; vy = (vy - vn / nl) * weiter; vz = (vz - vn * nz / nl) * weiter; const ab = -vn * hoch; vx += ab * nx / nl; vy += ab / nl; vz += ab * nz / nl; c *= 0.2; if (ab < 1.1) { rollt = true; vy = 0; }
      if (Math.hypot(x - lx, z - lz) < LOCH * 0.8) { art = 'loch'; break; } continue;
    }
    const h = hoehe(B, x, z), u = belag(B, x, z, h); if (u === 'wasser') { art = 'wasser'; ev.push([r2(t), 'wasser', r2(x), r2(z)]); break; } trocken = [x, z];
    const e = 0.2, gx = (hoehe(B, x + e, z) - hoehe(B, x - e, z)) / (2 * e), gz = (hoehe(B, x, z + e) - hoehe(B, x, z - e)) / (2 * e), v = Math.hypot(vx, vz), br = Math.min(v, ROLL[u] * DT); if (v > 0) { vx -= vx / v * br; vz -= vz / v * br; }
    const hang = Math.hypot(gx, gz) * G * 0.714; if (v > 0.06 || hang > ROLL[u] * 1.3) { vx -= gx * G * 0.714 * DT; vz -= gz * G * 0.714 * DT; still = 0; } else if (++still > 12) break;
    x += vx * DT; z += vz * DT; y = hoehe(B, x, z);
    const ux = x - ax, uz = z - az, f = Math.max(0, Math.min(1, ((lx - ax) * ux + (lz - az) * uz) / (ux * ux + uz * uz || 1))), nahe = Math.hypot(ax + ux * f - lx, az + uz * f - lz), tempo = Math.hypot(vx, vz); // schnelle Bälle springen über das Loch
    if (nahe < LOCH * Math.min(1, 1.6 - tempo / 2.6)) { art = 'loch'; break; } if (nahe < LOCH * 1.25 && !ev.some(q => q[1] === 'rand')) ev.push([r2(t), 'rand', r2(x), r2(z)]);
  }
  if (art === 'loch') { x = lx; z = lz; y = hoehe(B, lx, lz); ev.push([r2(t), 'loch', lx, lz]); } p.push(r2(x), r2(y), r2(z));
  return { p, ev, art, dauer: r2(t), x: r2(art === 'wasser' ? trocken[0] : x), z: r2(art === 'wasser' ? trocken[1] : z) };
}
/* Nach dem Wasser wird da weitergespielt, wo der Ball zuletzt über Land war, aber nicht am steilen Ufer */
function ablage(B, x, z, von) {
  const d = Math.hypot(von.x - x, von.z - z); for (let i = 0; i < d; i++) { const a = x + (von.x - x) * i / d, b = z + (von.z - z) * i / d, h = hoehe(B, a, b), s = Math.hypot(hoehe(B, a + 1, b) - h, hoehe(B, a, b + 1) - h), u = belag(B, a, b, h); if (h > 1.4 && s < 0.22 && u !== 'sand' && u !== 'wasser') return { x: r2(a), z: r2(b) }; } return von;
}
export const abstand = (B, q) => Math.hypot(B.loch[0] - q.x, B.loch[1] - q.z);
/* Wohin man von hier aus am besten zielt: zum Loch oder, wenn es zu weit oder um die Ecke ist, zum nächsten Stück der Bahn */
export function ziel(B, q) {
  const d = abstand(B, q); if (d < 150 || B.weg.length < 3) return B.loch; let best = null;
  for (let i = 1; i < B.weg.length; i++) for (let k = 0; k <= 10; k++) { const [a, b] = B.weg[i - 1], [e, f] = B.weg[i], x = a + (e - a) * k / 10, z = b + (f - b) * k / 10, w = Math.hypot(x - q.x, z - q.z), r = Math.hypot(B.loch[0] - x, B.loch[1] - z); if (w > 212 || w < 40 || r > d || belag(B, x, z) === 'wasser') continue; if (!best || r < best[2]) best = [x, z, r]; }
  return best && best[2] > 8 ? best : B.loch;
}
/* Passender Schläger für die Entfernung */
export function vorschlag(B, q) { const b = belag(B, q.x, q.z), t = ziel(B, q), d = Math.hypot(t[0] - q.x, t[1] - q.z); if (b === 'gruen' || b === 'kurz' && d < 14) return PUTTER; for (let s = 3; s > 0; s--) if (SCHLAEGER[s].weit * lage(b, s) * 0.98 >= d) return s; return b === 'sand' || b === 'strand' ? 1 : 0; }
export const richtung = (B, q) => { const t = ziel(B, q); return Math.atan2(t[0] - q.x, t[1] - q.z); };
export const NAME = (n, par) => (n === 1 ? 'Hole-in-One!' : { [-3]: 'Albatros!', [-2]: 'Eagle!', [-1]: 'Birdie!', 0: 'Par', 1: 'Bogey', 2: 'Doppel-Bogey' }[n - par] || `${n} Schläge`);
export const VOR = 0.9; // Sekunden zwischen Schwung und Flug: Zeit, das Handy wieder anzusehen
const summe = q => q.karte.reduce((a, b) => a + b, 0), hoechst = B => B.par + 5;
function bahn(s, rnd = Math.random) { s.nr = s.liste[s.li]; const w = rnd() * 6.283, v = s.li === 0 && s.karte !== 'alle' ? rnd() * 2.5 : rnd() * 7; s.wind = [r2(Math.sin(w) * v), r2(Math.cos(w) * v)]; for (const q of s.sp) Object.assign(q, { x: 0, z: 0, n: 0, fertig: false }); s.ph = 'vor'; s.schuss = null; }
/* Am Abschlag der Reihe nach, der Beste der letzten Bahn zuerst; danach schlägt, wer am weitesten weg liegt */
function naechster(s) {
  const B = BAHNEN[s.nr], offen = s.sp.map((q, i) => i).filter(i => !s.sp[i].fertig); if (!offen.length) { s.sp.forEach(q => q.karte.push(q.n)); s.ph = 'karte'; s.dran = -1; return; }
  const tee = offen.filter(i => !s.sp[i].n); s.dran = tee.length ? tee.sort((a, b) => (s.sp[a].karte.at(-1) || 0) - (s.sp[b].karte.at(-1) || 0) || a - b)[0] : offen.sort((a, b) => abstand(B, s.sp[b]) - abstand(B, s.sp[a]))[0]; s.ph = 'ziel';
}
export default {
  id: 'golf', min: 1, max: 4, fern: true, karten: [...WELTEN.map(w => w.id), 'alle'], kartenNamen: { ...Object.fromEntries(WELTEN.map(w => [w.id, w.name])), alle: 'Alle neun Bahnen' }, wahlName: 'Platz',
  neu(n, rnd, namen, figs, karte) { const w = WELTEN.findIndex(q => q.id === karte), s = { karte, liste: BAHNEN.map((_, i) => i).filter(i => w < 0 || BAHNEN[i].welt === w), li: 0, zahl: 0, sp: Array.from({ length: n }, () => ({ x: 0, z: 0, n: 0, fertig: false, karte: [], mu: 0 })), aus: null, dran: -1 }; bahn(s, rnd); return s; },
  dran: s => (s.ph === 'ziel' ? [s.dran] : []),
  pause: s => (s.zahl ? 2600 : 3200),
  auto: s => (s.aus ? 0 : s.ph === 'vor' ? 6500 : s.ph === 'flug' ? Math.round((VOR + s.schuss.dauer) * 1000 + (s.schuss.art === 'liegt' ? 1300 : 2600)) : s.ph === 'karte' ? 6000 : 0),
  weiter(s) {
    if (s.ph === 'flug') { const q = s.sp[s.dran], B = BAHNEN[s.nr]; if (s.schuss.art === 'loch' || q.n >= hoechst(B)) { q.fertig = true; if (s.schuss.art === 'loch') q.mu += q.n === 1 ? 15 : Math.max(1, 2 + (B.par - q.n) * 2); } return naechster(s); }
    if (s.ph === 'karte') { if (++s.li < s.liste.length) return bahn(s); s.li--; const l = s.sp.map(summe), m = Math.min(...l); s.ph = 'ende'; s.aus = { sieger: l.flatMap((x, i) => (x === m ? [i] : [])) }; return; }
    if (s.ph === 'vor') naechster(s);
  },
  zug(s, i, z) {
    if (s.aus) nein('Das Spiel ist vorbei.'); if (z.tu === 'weiter') { if (s.ph === 'vor' || s.ph === 'karte') this.weiter(s); return; }
    if (s.ph !== 'ziel' || i !== s.dran) nein('Du bist noch nicht dran.');
    if (![z.w, z.k, z.c].every(Number.isFinite) || !SCHLAEGER[z.s]) nein('Das geht nicht.');
    const q = s.sp[i], B = BAHNEN[s.nr], d = abstand(B, q), tief = z.s === PUTTER && d < 0.6 ? (d + 0.25) / putterWeit(d) : 0.03, k = Math.max(tief, Math.min(1.15, z.k)) /* dicht am Loch reicht jeder Schubs */, c = z.s === PUTTER ? 0 : Math.max(-1, Math.min(1, z.c)), von = { x: q.x, z: q.z }, f = fliege(B, von, { w: z.w, k, c, s: z.s }, s.wind);
    q.n++; s.schuss = { nr: ++s.zahl, i, von, w: r2(z.w * 100) / 100, k: r2(k), c: r2(c), s: z.s, ...f }; Object.assign(q, f.art === 'wasser' ? ablage(B, f.x, f.z, von) : { x: f.x, z: f.z }); if (f.art === 'wasser') q.n++; q.n = Math.min(q.n, hoechst(B)); s.ph = 'flug';
  },
  /* Der Computer probiert ein paar Schläge aus und trifft dann nicht ganz genau */
  bot(s, i) {
    const B = BAHNEN[s.nr], q = s.sp[i], t = ziel(B, q), r = vorschlag(B, q), w0 = richtung(B, q), d = Math.hypot(t[0] - q.x, t[1] - q.z), voll = r === PUTTER ? putterWeit(d) : SCHLAEGER[r].weit * lage(belag(B, q.x, q.z), r); q.bot = true; let best = null;
    for (const a of [-0.035, 0, 0.035]) for (const b of r === PUTTER ? [1, 1.12, 1.3] : [0.8, 0.9, 1]) { const k = Math.min(1.05, d / voll * b), z = { w: w0 + a, k, c: 0, s: r }, f = fliege(B, q, z, s.wind), e = f.art === 'loch' ? -9 : Math.hypot(f.x - t[0], f.z - t[1]) + (f.art === 'wasser' ? 90 : 0) + ({ sand: 14, hoch: 7, strand: 16 }[belag(B, f.x, f.z)] || 0); if (!best || e < best.e) best = { e, z }; }
    const g = () => Math.random() + Math.random() - 1, z = best.z; return r === PUTTER ? { ...z, w: z.w + g() * 0.06, k: z.k * (1 + g() * 0.3) } : { ...z, w: z.w + g() * 0.08, k: z.k * (1 + g() * 0.18), c: g() * 0.4 };
  },
  ende: s => s.aus,
  sicht: s => s
};
/* Gesamte Schläge für die Bestenliste, nur wenn alle Bahnen selbst gespielt sind */
export const schlaege = (s, i) => (s.sp[i].karte.length === s.liste.length && !s.sp[i].bot ? summe(s.sp[i]) : null);
