/* Die drei Wolfsburgen: Jump'n'Run für einen bis vier. Man läuft nur nach links und rechts, das Bild dazu ist 3D (spiele/burgen*.js).
   Gerechnet wird in festen Schritten, 60 je Sekunde, in Bildpunkten: 32 sind ein Feld, y zeigt nach unten, x und y einer Figur sind ihre Füße.
   Level und Texte stehen in burgenkarten.js, die Bosse in burgenboss.js. */
import { nein } from './hilfe.js';
import { F, HOCH, LEVEL, WELTEN, TEXTE, karte, steg } from './burgenkarten.js';
import { bossNeu, bossSchritt, bossTreffer } from './burgenboss.js';

export const T = { links: 1, rechts: 2, hoch: 4, runter: 8, sprung: 16, wurf: 32 };
export const LAUF = { max: 4.4, an: 0.13, luft: 0.17, brems: 0.26, sprung: 9.7, schwer: 0.43, kurz: 0.95, fall: 0.52, fallMax: 10 };
/* Zusammenbleiben: Am Boden kommt man höchstens LEINE vom Letzten weg, ein angefangener Sprung darf bis WEIT. Wer RUHE Schritte nichts drückt, während ein anderer wartet, wird getragen */
export const LEINE = 15 * F, WEIT = 23 * F, RUHE = 360;
const AKTIV = 30 * F, ZURUECK = 130, TEE = 540, EIS = 330;
export const KRAEFTE = { knoedel: 1, chili: 2, eis: 3, feder: 4 }; // Stufe der Figur; 0 = klein
/* b halbe Breite, h Höhe, hp Tritte, v Tempo, oben: von oben nicht zu treffen, pkt Punkte */
export const GEGNER = {
  erdbeere: { b: 13, h: 26, hp: 1, v: 0.6, pkt: 10 }, zitrone: { b: 13, h: 28, hp: 1, v: 1.15, pkt: 15 }, melone: { b: 20, h: 38, hp: 2, v: 0.45, pkt: 30 }, ananas: { b: 14, h: 42, hp: 1, v: 0.45, oben: true, pkt: 25 },
  kirsche: { b: 16, h: 28, hp: 1, v: 1, flug: true, pkt: 20 }, banane: { b: 13, h: 36, hp: 1, v: 0, flug: true, pkt: 20 }, drache: { b: 16, h: 36, hp: 1, v: 0, pkt: 30 }, traube: { b: 14, h: 32, hp: 1, v: 0, flug: true, pkt: 15 }
};
const FEST = '#BGgKS=', fest = c => FEST.includes(c), rund = v => Math.round(v * 10) / 10;
const feld = (s, tx, ty) => (tx < 0 ? '#' : ty < 0 || ty >= HOCH || tx >= s.K.W ? ' ' : s.g[ty * s.K.W + tx]);
export const hoehe = p => (p.kraft ? p.duck ? 30 : 50 : p.duck ? 22 : 30);
const HB = 11; // halbe Breite einer Figur
const meld = (s, e, o) => s.ev.push({ e, ...o });
const lebt = p => !p.tot && !p.korb && !p.weg;

/* Bewegt ein Ding mit halber Breite b und Höhe h durchs Level. Liefert, woran es gestoßen ist. */
export function schieb(s, o, b, h) {
  const r = { wand: 0, kopf: null, boden: false }; o.x += o.vx;
  const reihen = []; for (let y = Math.floor((o.y - h) / F); y <= Math.floor((o.y - 1) / F); y++) reihen.push(y);
  if (o.vx > 0) { const tx = Math.floor((o.x + b) / F); if (reihen.some(y => fest(feld(s, tx, y)))) { o.x = tx * F - b - 0.01; r.wand = 1; } } else if (o.vx < 0) { const tx = Math.floor((o.x - b) / F); if (reihen.some(y => fest(feld(s, tx, y)))) { o.x = (tx + 1) * F + b + 0.01; r.wand = -1; } }
  const vor = o.y; o.y += o.vy; const l = Math.floor((o.x - b) / F), q = Math.floor((o.x + b) / F);
  if (o.vy >= 0) { const ty = Math.floor(o.y / F); for (let tx = l; tx <= q; tx++) { const c = feld(s, tx, ty); if (fest(c) || c === '-' && vor <= ty * F + 0.01 && !o.durch) { o.y = ty * F; r.boden = true; r.auf = r.auf === 'S' ? 'S' : c; } } }
  else { const ty = Math.floor((o.y - h) / F), da = []; for (let tx = l; tx <= q; tx++) if (fest(feld(s, tx, ty))) da.push(tx); if (da.length) { o.y = (ty + 1) * F + h; r.kopf = [da.sort((a, c) => Math.abs((a + 0.5) * F - o.x) - Math.abs((c + 0.5) * F - o.x))[0], ty]; } }
  return r;
}
/* Ein Schritt einer Figur: nur Laufen, Springen, Stege. Auch der Test sucht sich damit seinen Weg. */
export function laufe(s, p, k) {
  const neu = k & ~p.kAlt; p.kAlt = k; p.t++; const h0 = hoehe(p);
  if (neu & T.sprung) p.puffer = 7; else if (p.puffer) p.puffer--; if (p.boden) { p.koy = 6; p.flug = 80; } else if (p.koy) p.koy--;
  if (p.auf >= 0) { const P = s.K.platten[p.auf], [a, b] = steg(P, s.t), [c, d] = steg(P, s.t - 1), f = s.fall[p.auf]; p.x += a - c; if (P.faellt) p.y = P.y + (f > 40 ? (f - 40) ** 2 * 0.12 : 0); else p.y += b - d; }
  const duck = !!(k & T.runter) && p.boden; if (duck) p.duck = true; else if (p.duck) { p.duck = false; const y = Math.floor((p.y - hoehe(p)) / F); if (p.kraft && [p.x - HB, p.x + HB].some(q => fest(feld(s, Math.floor(q / F), y)))) p.duck = true; }
  const ri = (k & T.rechts ? 1 : 0) - (k & T.links ? 1 : 0);
  if (p.wandstopp) p.wandstopp--; if (ri && !(p.duck && p.boden) && !p.wandstopp) { p.r = ri; const a = p.vx * ri < 0 ? LAUF.brems * 1.3 : p.boden ? LAUF.an : LAUF.luft; p.vx = Math.max(-LAUF.max, Math.min(LAUF.max, p.vx + ri * a)); } else if (p.boden) p.vx = Math.abs(p.vx) < LAUF.brems ? 0 : p.vx - Math.sign(p.vx) * LAUF.brems * (p.duck ? 0.4 : 1); else if (!p.wandstopp) p.vx *= 0.985;
  if (p.puffer && p.koy) { p.vy = -LAUF.sprung - Math.abs(p.vx) * 0.17; p.puffer = p.koy = 0; p.boden = false; p.auf = -1; p.stampf = 0; meld(s, 'sprung', { i: p.i }); }
  else if (p.puffer && p.wand && !p.boden) { p.vy = -LAUF.sprung * 0.95; p.vx = -p.wand * 4; p.r = -p.wand; p.wandstopp = 10; p.puffer = 0; p.wand = 0; meld(s, 'sprung', { i: p.i, wand: true }); }
  if (neu & T.runter && !p.boden && !p.stampf) { p.stampf = 1; p.vx = 0; p.vy = -2; meld(s, 'dreh', { i: p.i }); }
  if (p.stampf) { p.stampf++; p.vy = p.stampf < 14 ? 0 : 11; p.vx *= 0.6; if (neu & T.hoch) p.stampf = 0; }
  else { p.vy += p.vy < 0 ? (k & T.sprung || p.feder ? LAUF.schwer : LAUF.kurz) : LAUF.fall; if (p.vy > 0) p.feder = false;
    if (p.kraft === 4 && k & T.sprung && p.vy > -1.5 && !p.boden) { if (p.flug > 0) { p.flug--; p.vy = Math.max(-2.7, p.vy - 0.95); if (p.flug % 10 === 0) meld(s, 'flatter', { i: p.i }); } else p.vy = Math.min(p.vy, 1.8); }
    if (p.wand && p.vy > 2.2 && ri === p.wand) p.vy = 2.2; p.vy = Math.min(LAUF.fallMax, p.vy); }
  p.durch = !!(k & T.runter && neu & T.sprung); const vor = p.y, vy = p.vy, war = p.boden, r = schieb(s, p, HB, hoehe(p)); p.boden = false; p.auf = -1; p.wand = 0; p.kopf = r.kopf;
  if (r.wand) { p.vx = 0; if (!r.boden && ri === r.wand && p.vy > 0) p.wand = r.wand; } if (r.kopf) p.vy = 0.5;
  if (r.boden) { p.boden = true; p.vy = 0; if (r.auf === 'S') { p.boden = false; p.vy = -14.5; p.feder = true; p.stampf = 0; meld(s, 'kissen', { i: p.i, x: p.x, y: p.y }); } }
  else if (vy >= 0) s.K.platten.forEach((P, n) => { if (p.boden) return; const f = s.fall[n], [a, b0] = steg(P, s.t), b = b0 + (f > 40 ? (f - 40) ** 2 * 0.12 : 0); if (f < 110 && p.x > a - HB && p.x < a + P.b + HB && vor <= b + 7 && p.y >= b - 0.01) { p.y = b; p.vy = 0; p.boden = true; p.auf = n; } });
  if (p.boden) { if (p.stampf > 1) { p.stampf = 0; p.bums = true; } else if (!war && vy > 7) meld(s, 'land', { i: p.i, x: p.x, y: p.y }); p.reihe = 0; }
  return h0;
}
export const figurNeu = (i, x, y) => ({ i, x, y, vx: 0, vy: 0, r: 1, k: 0, kAlt: 0, t: 0, boden: true, koy: 0, puffer: 0, auf: -1, wand: 0, wandstopp: 0, duck: false, stampf: 0, flug: 0, kraft: 0, unv: 0, tee: 0, tot: 0, korb: 0, weg: false, mu: 0, wurf: 0, reihe: 0, eile: 0, bums: false, feder: false, kopf: null, frei: true, wart: 0, rett: 0, ruhe: 0, schlaf: false });

/* Level aufbauen. laterne = Nummer des Rücksetzpunkts, alt = vorheriger Stand desselben Levels (Münzen und Möhren bleiben weg) */
export function levelNeu(s, lv, laterne = -1, alt = null) {
  const K = karte(lv), g = K.g.slice(); if (alt) K.g.forEach((c, i) => { if (c === 'o') g[i] = alt[i]; });
  s.rest0 = alt && s.boss ? Math.min(1, s.boss.hp / s.boss.max + 0.25) : alt ? s.rest0 ?? 1 : 1; // nach einem Fehlversuch erholt sich der Boss nur um ein Viertel
  Object.assign(s, { lv, K, g, laterne, gz: s.t, fall: K.platten.map(() => 0), it: [], sch: [], boss: null, unten: 0, kanal: null, geg: K.gegner.map(([art, x, y], id) => ({ id, art, x, y, x0: x, y0: y, vx: -GEGNER[art].v, vy: 0, hp: GEGNER[art].hp, t: id * 17 % 60, eis: 0, z: 0, wach: false })) });
  const [x, y] = laterne >= 0 ? K.laternen[laterne] : K.start; let n = 0;
  for (const p of s.sp) { Object.assign(p, figurNeu(p.i, x - n * 20, y), { kraft: p.kraft, mu: p.mu, k: p.k, kAlt: p.k, weg: p.weg, unv: 60 }); if (!p.weg) n++; }
}
const phase = (s, ph, z) => { s.ph = ph; s.uhr = z; };
const punkte = (s, n) => { s.pkt += n; };
function muenze(s, p, x, y, n = 1) { p.mu += n; s.mu += n; punkte(s, n); meld(s, 'mz', { i: p.i, x, y, n }); if (Math.floor(s.mu / 50) > Math.floor((s.mu - n) / 50)) { s.leben++; meld(s, 'leben', { i: p.i, x: p.x, y: p.y }); } }
function setz(s, tx, ty, c) { s.g[ty * s.K.W + tx] = c; s.gz = s.t; }
export function treffer(s, p) {
  if (!lebt(p) || p.unv || p.tee || s.ph !== 'los') return; if (!p.kraft) return stirb(s, p);
  p.kraft = p.kraft > 1 ? 1 : 0; p.unv = 150; meld(s, 'au', { i: p.i, x: p.x, y: p.y });
}
export function stirb(s, p) { if (!lebt(p)) return; p.tot = 1; p.kraft = 0; p.tee = 0; s.leben = Math.max(0, s.leben - 1); meld(s, 'tot', { i: p.i, x: p.x, y: Math.min(p.y, HOCH * F) }); }
function gegnerWeg(s, e, p, wie) { e.weg = true; punkte(s, GEGNER[e.art].pkt); meld(s, 'matsch', { art: e.art, x: e.x, y: e.y, i: p?.i ?? -1, wie, eis: e.eis > 0 }); if (p && (wie === 'eis' || p.reihe > 2)) muenze(s, p, e.x, e.y - 30); }
/* Von unten gegen ein Feld gesprungen oder von oben daraufgestampft */
function stoss(s, p, tx, ty, oben = false) {
  const c = feld(s, tx, ty), x = (tx + 0.5) * F, y = (ty + 0.5) * F;
  for (const e of s.geg) if (!e.weg && !oben && Math.abs(e.x - x) < 26 && Math.abs(e.y - ty * F) < 6) gegnerWeg(s, e, p, 'stoss');
  if (c === 'B' && (p.kraft || oben)) { setz(s, tx, ty, ' '); punkte(s, 2); meld(s, 'ziegel', { x, y }); return true; }
  if (c === 'G') {
    setz(s, tx, ty, 'g'); let art = s.K.inhalt[ty * s.K.W + tx]; if (art === 'm') { muenze(s, p, x, y - F, 3); meld(s, 'kiste', { x, y }); return false; }
    const da = s.sp.filter(q => !q.weg), n = art === 'herz' || art === 'tee' ? 1 : da.length; for (let i = 0; i < n; i++) s.it.push({ id: ++s.nr, art, x: x + (i - (n - 1) / 2) * 24, y: oben ? (ty + 1) * F + 30 : ty * F, vx: 0, vy: oben ? 0 : -4.5 - i * 0.5, t: 0 });
    meld(s, 'kiste', { x, y, gut: true }); return false;
  }
  meld(s, 'klopf', { x, y }); return false;
}
function nimm(s, p, art) {
  if (art === 'herz') { s.leben++; meld(s, 'leben', { i: p.i, x: p.x, y: p.y }); return; } if (art === 'tee') { p.tee = TEE; meld(s, 'tee', { i: p.i, x: p.x, y: p.y }); return; }
  const k = KRAEFTE[art]; punkte(s, 10); if (k > 1 || !p.kraft) { p.kraft = k; p.flug = 80; } p.unv = Math.max(p.unv, 30); meld(s, 'kraft', { i: p.i, art, x: p.x, y: p.y });
}
const beruehrt = (p, x, y, b, h) => Math.abs(p.x - x) < HB + b && p.y > y - h && p.y - hoehe(p) < y;

/* Das Bild nimmt alle mit: Wer zu weit vorn oder hinten ist, kommt nicht weiter, bis die anderen nachkommen */
function leine(s, p, x0) {
  if (p.wart) p.wart--; if (p.rett) p.rett--; if (s.boss || s.unten) return; const an = s.sp.filter(q => q !== p && lebt(q)); if (!an.length) { p.frei = true; return; }
  const r = Math.sign(p.x - x0), xs = an.map(q => q.x), fern = r < 0 ? Math.max(...xs) : Math.min(...xs), d = Math.abs(p.x - fern); if (p.boden) p.frei = p.auf >= 0 || Math.max(p.x - Math.min(...xs), Math.max(...xs) - p.x) <= LEINE;
  const grenze = p.frei ? WEIT : LEINE; if (!r || Math.sign(p.x - fern) !== r || d <= grenze) return;
  p.x = r > 0 ? Math.max(x0, fern + grenze) : Math.min(x0, fern - grenze); p.vx = 0; p.rett = 150; if (r > 0) { p.wart = 40; const q = an.find(q => q.x === fern); if (q.ruhe > RUHE) { q.korb = 1; q.schlaf = true; q.kAlt = q.k; meld(s, 'korb', { i: q.i }); } }
}
function figurSchritt(s, p) {
  if (p.weg) return; p.ruhe = p.k ? 0 : p.ruhe + 1; if (p.k) p.schlaf = false; if (p.unv) p.unv--; if (p.tee) p.tee--; if (p.wurf) p.wurf--;
  if (p.tot) { p.tot++; if (p.tot > ZURUECK && s.leben > 0 && s.sp.some(lebt)) { p.tot = 0; p.korb = 1; p.kAlt = p.k; } return; }
  if (p.korb) { // Wellensittiche tragen die Figur im Korb hinterher, Springen lässt sie herunter
    const a = s.sp.filter(lebt), q = a.sort((u, v) => v.x - u.x)[0]; if (!q) return; const neu = p.k & ~p.kAlt; p.kAlt = p.k; p.korb++; const zx = Math.max(60, q.x - 40 - p.i * 34), zy = Math.max(70, q.y - 170); p.x += (zx - p.x) * 0.06; p.y += (zy - p.y) * 0.06; p.vx = p.vy = 0;
    if (p.korb > 45 && (neu & T.sprung || p.korb > 420 && !p.schlaf) && Math.abs(p.x - zx) < 200) { const h = hoehe(p); if ([p.x - HB, p.x + HB].every(x => [p.y - h, p.y - 1].every(y => !fest(feld(s, Math.floor(x / F), Math.floor(y / F)))))) { p.korb = 0; p.boden = false; p.unv = 110; p.koy = 6; meld(s, 'raus', { i: p.i }); } } return;
  }
  const K = s.K, x0 = p.x; laufe(s, p, p.k); leine(s, p, x0); const [li, re] = s.boss ? [K.saal[0] + 14, K.saal[1] - 14] : s.unten ? [K.raum[0] + F, K.raum[1] - F] : [12, K.breite - 12]; if (p.x < li) { p.x = li; p.vx = Math.max(0, p.vx); } if (p.x > re) { p.x = re; p.vx = Math.min(0, p.vx); }
  if (p.kopf) stoss(s, p, ...p.kopf);
  if (p.bums) { p.bums = false; const ty = Math.floor((p.y + 2) / F); let durch = false; for (const tx of new Set([Math.floor((p.x - HB) / F), Math.floor((p.x + HB) / F)])) { const c = feld(s, tx, ty); if (c === 'B' || c === 'G') durch = stoss(s, p, tx, ty, true) || durch; } meld(s, 'bums', { i: p.i, x: p.x, y: p.y }); for (const e of s.geg) if (!e.weg && !GEGNER[e.art].flug && Math.abs(e.x - p.x) < 60 && Math.abs(e.y - p.y) < 12) gegnerWeg(s, e, p, 'bums'); }
  const h = hoehe(p); for (let tx = Math.floor((p.x - HB) / F); tx <= Math.floor((p.x + HB) / F); tx++) for (let ty = Math.floor((p.y - h) / F); ty <= Math.floor((p.y - 1) / F); ty++) { const c = feld(s, tx, ty); if (c === 'o') { setz(s, tx, ty, ' '); muenze(s, p, (tx + 0.5) * F, (ty + 0.5) * F); } else if (c === '^' && p.y > ty * F + 12) treffer(s, p); }
  K.moehren.forEach(([x, y], n) => { if (!s.mk[s.lv * 3 + n] && beruehrt(p, x, y + 16, 14, 32)) { s.mk[s.lv * 3 + n] = 1; punkte(s, 50); meld(s, 'moehre', { i: p.i, x, y, n }); } });
  K.laternen.forEach(([x, y], n) => { if (n > s.laterne && Math.abs(p.x - x) < 24 && Math.abs(p.y - y) < 120) { s.laterne = n; meld(s, 'laterne', { x, y }); } });
  if (p.auf >= 0 && K.platten[p.auf].faellt && !s.fall[p.auf]) s.fall[p.auf] = 1;
  for (const it of s.it) if (!it.weg && it.t > 14 && beruehrt(p, it.x, it.y, 13, 28)) { it.weg = true; nimm(s, p, it.art); }
  if (p.k & T.wurf && !p.wAlt && (p.kraft === 2 || p.kraft === 3) && s.sch.filter(q => q.i === p.i).length < 3) { p.wurf = 14; s.sch.push({ id: ++s.nr, i: p.i, art: p.kraft === 2 ? 'chili' : 'eis', x: p.x + p.r * 16, y: p.y - h * 0.55, vx: p.r * (6.4 + Math.abs(p.vx) * 0.3), vy: 1, t: 0 }); meld(s, 'wurf', { i: p.i, art: p.kraft }); } p.wAlt = !!(p.k & T.wurf);
  if (p.y > HOCH * F + 40) { if (p.rett && s.sp.some(q => q !== p && lebt(q))) { p.korb = 1; p.kAlt = p.k; p.rett = p.wart = 0; meld(s, 'korb', { i: p.i }); return; } p.kraft = 0; // wen das Warten in die Grube gebracht hat, den holen die Vögel heraus
    return stirb(s, p); }
  // Freunde sind Trampoline
  for (const q of s.sp) if (q !== p && lebt(q) && p.vy > 1 && Math.abs(p.x - q.x) < 20 && Math.abs(p.y - (q.y - hoehe(q))) < 10) { p.vy = p.k & T.sprung ? -11 : -7.5; p.feder = true; p.stampf = 0; meld(s, 'kissen', { i: p.i, x: p.x, y: p.y }); }
  // Kanal: draufstellen und runter
  const zu = s.unten ? K.raum[2] : K.kanal; if (zu && p.boden && p.k & T.runter && Math.abs(p.x - zu[0]) < 24 && Math.abs(p.y - zu[1]) < 3) { s.kanal = { t: 0, i: p.i, x: zu[0] }; meld(s, 'kanal', { x: zu[0], y: zu[1] }); }
  if (K.ziel && !s.unten && p.x > K.ziel[0]) { const n = Math.max(1, Math.min(10, Math.round((K.ziel[1] - p.y) / 14))); muenze(s, p, p.x, p.y - 40, n); punkte(s, 100); phase(s, 'ziel', 210); meld(s, 'glocke', { i: p.i, n }); }
  if (K.saal && !s.boss && p.x > K.saal[0] + 60) { for (const q of s.sp) if (!q.weg && q !== p && !(q.tot && s.leben <= 0)) { Object.assign(q, { x: K.saal[0] + 40 + q.i * 8, y: K.saal[2] - 2, vx: 0, vy: 0, tot: 0, korb: 0, unv: 90, auf: -1 }); } s.boss = bossNeu(K.burg, K.saal, s.sp.filter(q => !q.weg).length, s.rest0 ?? 1); meld(s, 'boss', { art: K.burg }); }
}
function gegnerSchritt(s, e) {
  const G = GEGNER[e.art]; if (!e.wach) { if (!s.sp.some(p => lebt(p) && Math.abs(p.x - e.x) < 20 * F)) return; e.wach = true; } if (e.y > HOCH * F + 220) { e.weg = true; return; }
  if (e.eis) { e.eis--; if (!G.flug || e.art !== 'banane') { e.vx = 0; e.vy = Math.min(8, e.vy + 0.5); schieb(s, e, G.b, G.h); } if (!e.eis) { e.vx = -G.v; if (G.flug) { e.y0 = e.y; e.x0 = e.x; } } return; }
  e.t++; const ziel = s.sp.filter(lebt).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0], d = ziel ? ziel.x - e.x : 0;
  if (e.art === 'kirsche') { e.x = e.x0 + Math.sin(e.t * 0.018) * 62; e.y = e.y0 + Math.sin(e.t * 0.05) * 26; e.vx = Math.cos(e.t * 0.018); }
  else if (e.art === 'banane') { const q = e.t % 150; e.y = q < 90 ? e.y0 + 40 - Math.sin(q / 90 * Math.PI) * 235 : e.y0 + 40; e.z = q < 90 ? q / 90 : 0; }
  else if (e.art === 'traube') { if (!e.z) { if (ziel && Math.abs(d) < 44 && ziel.y > e.y) { e.z = 1; e.t = 0; } } else if (e.t > 16) { e.vy = Math.min(9, e.vy + 0.5); e.vx = 0; if (schieb(s, e, G.b, G.h).boden) { e.weg = true; meld(s, 'matsch', { art: e.art, x: e.x, y: e.y, i: -1, wie: 'fall' }); } } }
  else {
    if (e.art === 'drache') { e.vx = 0; e.r = Math.sign(d) || 1; if (e.t % 175 === 0 && Math.abs(d) < 15 * F) { s.sch.push({ id: ++s.nr, i: -1, art: 'glut', x: e.x + e.r * 16, y: e.y - 22, vx: e.r * 2.4, vy: 0, t: 0 }); meld(s, 'glut', { x: e.x, y: e.y }); } }
    if (e.art === 'zitrone' && e.boden) { e.vx = 0; if (e.t > 62) { e.t = 0; e.vy = -8.4; e.vx = Math.sign(d) * G.v; } }
    if (e.art === 'melone') { if (e.z > 0) { e.z--; if (e.z > 90) e.vx = 0; else if (e.z === 90) e.vx = Math.sign(d || 1) * 2.4; else if (!e.z) e.vx = Math.sign(e.vx || 1) * G.v; } else if (ziel && Math.abs(d) < 210 && Math.abs(ziel.y - e.y) < 50 && e.t > 120) { e.z = 125; e.t = 0; } }
    if (e.boden && e.vx) { const c = feld(s, Math.floor((e.x + Math.sign(e.vx) * (G.b + 3)) / F), Math.floor((e.y + 4) / F)); if (!fest(c) && c !== '-') e.vx = -e.vx; } // an der Kante umdrehen
    e.vy = Math.min(9, e.vy + 0.45); const vx = e.vx, r = schieb(s, e, G.b, G.h); if (r.wand) e.vx = -vx; if (r.kopf) e.vy = 0; e.boden = r.boden; if (r.boden) e.vy = 0;
  }
}
function beruehren(s, e) {
  const G = GEGNER[e.art]; for (const p of s.sp) {
    if (e.weg || !lebt(p) || !beruehrt(p, e.x, e.y, G.b - 2, G.h - 3)) continue; const oben = p.vy > 0.5 && p.y - p.vy <= e.y - G.h * 0.45;
    if (p.tee) { gegnerWeg(s, e, p, 'tee'); continue; }
    if (e.eis) { if (p.stampf) gegnerWeg(s, e, p, 'eis'); else if (oben) { p.y = e.y - G.h; p.vy = 0; p.boden = true; p.koy = 6; } else { p.x += Math.sign(p.x - e.x) * 2; } continue; }
    if (oben && !G.oben) { p.reihe++; const hart = p.stampf > 0; e.hp -= hart ? 2 : 1; p.vy = p.k & T.sprung ? -10.5 : -7; p.feder = true; p.stampf = 0; if (e.hp <= 0) gegnerWeg(s, e, p, 'tritt'); else { e.z = 90; e.vx = Math.sign(e.x - p.x || 1) * 3; meld(s, 'klopf', { x: e.x, y: e.y - G.h }); } } else treffer(s, p);
  }
}
function geschosse(s) {
  for (const q of s.sch) {
    q.t++; if (q.t > (q.halt || 200)) q.weg = true; if (q.warte > 0) { q.warte--; continue; }
    if (q.i >= 0) { q.vy = Math.min(7, q.vy + 0.5); const vx = q.vx, r = schieb(s, q, 6, 12); q.vx = vx; if (r.wand) q.weg = true; if (r.boden) q.vy = -5; if (r.kopf) q.vy = 1;
      for (const e of s.geg) if (!e.weg && !q.weg && Math.abs(q.x - e.x) < GEGNER[e.art].b + 8 && q.y > e.y - GEGNER[e.art].h - 4 && q.y - 12 < e.y) { q.weg = true; if (q.art === 'eis') { if (e.eis) gegnerWeg(s, e, s.sp[q.i], 'eis'); else { e.eis = EIS; meld(s, 'frost', { x: e.x, y: e.y }); } } else gegnerWeg(s, e, s.sp[q.i], 'chili'); }
      if (s.boss && !q.weg) { const b = s.boss; if (Math.abs(q.x - b.x) < b.b + 6 && q.y > b.y - b.h && q.y - 12 < b.y && !b.weg) { q.weg = true; bossTreffer(s, 1, s.sp[q.i], meld); } }
      if (q.weg) meld(s, 'puff', { x: q.x, y: q.y, art: q.art }); }
    else { q.x += q.vx; q.y += q.vy; q.vy += q.g || 0; const [b, h] = q.mass || [9, 18]; if (q.wand !== false && fest(feld(s, Math.floor(q.x / F), Math.floor((q.y - h / 2) / F)))) { q.weg = true; meld(s, 'puff', { x: q.x, y: q.y, art: q.art }); }
      for (const p of s.sp) if (lebt(p) && beruehrt(p, q.x, q.y, b - 2, h)) { if (p.tee) q.weg = q.wand !== false; else treffer(s, p); } }
  }
  s.sch = s.sch.filter(q => !q.weg);
}
function schritt(s) {
  s.t++; const alle = s.sp.filter(p => !p.weg); if (!alle.length) return;
  if (s.ph === 'text') { if (alle.some(p => p.k & T.sprung && !(p.kAlt & T.sprung)) && s.uhr < s.lang - 40) s.uhr = Math.min(s.uhr, 1); for (const p of s.sp) p.kAlt = p.k; if (--s.uhr <= 0) phase(s, 'los', 0); return; }
  if (s.ph === 'ziel' || s.ph === 'sieg') { // läutet die Glocke oder hat den Schlüssel: läuft von allein aus dem Bild
    for (const p of s.sp) if (lebt(p)) { const k = p.k; laufe(s, p, s.ph === 'ziel' ? s.uhr < 150 ? T.rechts : 0 : 0); p.kAlt = k; p.x = Math.min(p.x, s.K.breite - 12); }
    if (--s.uhr <= 0) { if (s.lv === LEVEL.length - 1) { let n = 0; for (const p of s.sp) if (!p.weg) Object.assign(p, { x: s.K.saal[1] - 185 - n++ * 42, y: s.K.saal[2], vx: 0, vy: 0, boden: true, tot: 0, korb: 0, unv: 0, tee: 0 }); phase(s, 'ende', 900); punkte(s, 1000 + s.leben * 20); meld(s, 'gerettet', {}); return; } levelNeu(s, s.lv + 1); textPhase(s); } return;
  }
  if (s.ph === 'ende') { if (--s.uhr <= 0) s.aus = { sieger: s.sp.map((_, i) => i) }; return; }
  if (s.ph === 'over') { if (--s.uhr <= 0) s.aus = { sieger: [] }; return; }
  if (s.kanal) { if (++s.kanal.t === 42) { const runter = !s.unten, [x, y] = runter ? [s.K.raum[0] + 3 * F, 5 * F] : s.K.aus; s.unten = runter ? 1 : 0; if (runter) s.warUnten = true; s.it = []; s.sch = []; let n = 0; for (const p of s.sp) if (!p.weg && !(p.tot && s.leben <= 0)) Object.assign(p, { x: x + (runter ? n++ * 22 : n++ * 8), y: runter ? y : y - 1, vx: 0, vy: runter ? 0 : -8, boden: false, tot: 0, korb: 0, auf: -1, unv: 50, stampf: 0, feder: true }); } if (s.kanal.t > 60) s.kanal = null; return; }
  for (const p of s.sp) figurSchritt(s, p); if (s.ph !== 'los') return;
  s.fall.forEach((f, n) => { if (f) s.fall[n] = f > 330 ? 0 : f + 1; });
  for (const e of s.geg) if (!e.weg) { gegnerSchritt(s, e); if (!e.weg) beruehren(s, e); } s.geg = s.geg.filter(e => !e.weg);
  for (const it of s.it) { it.t++; it.vy = Math.min(it.art === 'feder' ? 1.2 : 8, it.vy + 0.32); if (it.art === 'knoedel' && it.t > 30 && !it.vx) it.vx = it.id % 2 ? 0.9 : -0.9; const vx = it.vx, r = schieb(s, it, 11, 24); if (r.wand) it.vx = -vx; if (r.boden) it.vy = 0; if (it.y > HOCH * F + 60 || it.t > 1500) it.weg = true; } s.it = s.it.filter(q => !q.weg);
  geschosse(s);
  if (s.boss && bossSchritt(s, { lebt, treffer, beruehrt, meld, schieb, feld, T })) { for (const p of s.sp) if (!p.weg && s.leben > 0) { if (p.tot || p.korb) Object.assign(p, { tot: 0, korb: 0, x: (s.K.saal[0] + s.K.saal[1]) / 2 + p.i * 20, y: s.K.saal[2] - 60, unv: 60 }); } punkte(s, 300); s.sch = []; s.geg = []; phase(s, 'sieg', 330); meld(s, 'schluessel', { x: s.boss.x, y: s.boss.y }); return; }
  // Kommt sonst nicht vor: Wer trotzdem viel zu weit weg ist, wird getragen
  const da = s.sp.filter(lebt); if (da.length > 1 && !s.boss) { const vorn = Math.max(...da.map(p => p.x)); for (const p of da) if (p.x < vorn - WEIT - 4 * F) { p.korb = 1; p.kAlt = p.k; meld(s, 'korb', { i: p.i }); } }
  if (!da.length && !s.sp.some(p => p.korb && !p.weg && s.sp.some(lebt)) && alle.every(p => p.tot > 90 || p.korb)) { if (s.leben > 0) { const l = s.laterne, g = s.g; levelNeu(s, s.lv, l, g); phase(s, 'text', s.lang = 70); s.kurz = true; } else phase(s, 'over', 200); }
}
/* Tafel vor einem Level; vor jeder Welt mit Geschichte */
function textPhase(s) { const g = TEXTE[s.lv]; s.kurz = false; phase(s, 'text', s.lang = g ? 380 * g.length : 170); }

export default {
  id: 'burgen', min: 1, max: 4, takt: 16, jede: 2, ohneHelfer: true, wahlName: 'Start', karten: WELTEN.map(w => w.id), kartenNamen: Object.fromEntries(WELTEN.map((w, i) => [w.id, `Welt ${i + 1}: ${w.name}`])),
  neu(n, rnd, namen, figs, start = 'welt1') {
    const s = { t: 0, rest: 0, nr: 1000, ev: [], pkt: 0, mu: 0, leben: 8 + (n - 1) * 3, mk: Array(LEVEL.length * 3).fill(0), aus: null, kurz: false, lang: 0, sp: Array.from({ length: n }, (_, i) => figurNeu(i, 0, 0)) };
    levelNeu(s, Math.max(0, WELTEN.findIndex(w => w.id === start)) * 3); textPhase(s); return s;
  },
  dran: () => [], pause: () => 0, bot: () => null,
  zug(s, i, z) { if (z.tu !== 'k' || !Number.isInteger(z.k) || z.k < 0 || z.k > 63) nein('Das geht nicht.'); s.sp[i].k = z.k; },
  tick(s, dt, bots) {
    s.sp.forEach((p, i) => { const w = bots.includes(i); if (w !== p.weg) { p.weg = w; if (!w) { p.korb = 1; p.tot = 0; } p.k = 0; } }); // wer weg ist, wartet draußen und kommt im Korb zurück
    s.rest = Math.min(s.rest + dt * 60, 12); while (s.rest >= 1 && !s.aus) { s.rest--; schritt(s); }
  },
  schritt, ende: s => s.aus,
  /* Figur: x, y, vx, vy, Blick, Kraft, Bits, Münzen, Steg. g = geänderte Felder, kommt nur kurz nach einer Änderung und jede Sekunde */
  sicht(s) {
    const nah = o => s.sp.some(p => !p.weg && Math.abs(p.x - o.x) < AKTIV);
    return { lv: s.lv, t: s.t, ph: s.ph, uhr: s.uhr, lang: s.lang, kurz: s.kurz, leben: s.leben, mk: s.mk.join(''), pkt: s.pkt, mu: s.mu, lat: s.laterne, unten: s.unten, ka: s.kanal && [s.kanal.t, s.kanal.i, s.kanal.x], ev: s.ev,
      sp: s.sp.map(p => [rund(p.x), rund(p.y), rund(p.vx), rund(p.vy), p.r, p.kraft, (p.boden ? 1 : 0) | (p.duck ? 2 : 0) | (p.stampf ? 4 : 0) | (p.wand ? 8 : 0) | (p.unv ? 16 : 0) | (p.tee ? 32 : 0) | (p.tot ? 64 : 0) | (p.korb ? 128 : 0) | (p.weg ? 256 : 0) | (p.wurf ? 512 : 0) | (p.kraft === 4 && p.k & T.sprung && !p.boden && p.vy > -4 ? 1024 : 0) | (p.k & T.hoch ? 2048 : 0) | (p.wart && lebt(p) ? 4096 : 0), p.mu, p.auf]),
      geg: s.geg.filter(e => e.wach && nah(e)).map(e => [e.id, e.art, rund(e.x), rund(e.y), e.r || Math.sign(e.vx) || -1, e.eis ? 1 : 0, e.hp, rund(e.z)]),
      it: s.it.map(q => [q.id, q.art, rund(q.x), rund(q.y)]), sch: s.sch.map(q => [q.id, q.art, rund(q.x), rund(q.y), rund(q.vx), rund(q.vy), q.warte || 0]), fall: s.fall.flatMap((f, n) => (f ? [[n, f]] : [])),
      boss: s.boss && { art: s.boss.art, x: rund(s.boss.x), y: rund(s.boss.y), r: s.boss.r, hp: s.boss.hp, max: s.boss.max, tut: s.boss.tut, t: s.boss.t, unv: s.boss.unv ? 1 : 0, ph: s.boss.ph, weg: s.boss.weg ? 1 : 0, zx: rund(s.boss.zx || 0) },
      ...(s.t - s.gz < 20 || s.t % 60 < 5 ? { g: s.g.flatMap((c, i) => (c !== s.K.g[i] ? [c === 'g' ? -i : i] : [])) } : {}) };
  }
};
