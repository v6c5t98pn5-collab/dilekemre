/* Die drei Bosse der Wolfsburgen. Ein Tritt von oben zählt vier, ein Wurf eins. Gundi ist zum Üben, Sirto schneller, Gandon der stärkste.
   Jeder Angriff kündigt sich an (tut endet auf „vor“), danach gibt es eine Pause, in der man ihn trifft. */
const BOSS = { gundi: { hp: 12, b: 38, h: 94, v: 1 }, sirto: { hp: 16, b: 36, h: 98, v: 1.3 }, gandon: { hp: 20, b: 42, h: 104, v: 1.3 } };
export const TRITT = 4;
export function bossNeu(art, [x0, x1, y], n, rest = 1) { const B = BOSS[art], hp = Math.round(B.hp * (1 + (n - 1) * 0.15)); return { art, b: B.b, h: B.h, x: x1 - 130, y, vx: 0, vy: 0, r: -1, hp: Math.max(TRITT, Math.round(hp * rest)), max: hp, tut: 'auftritt', t: 0, unv: 0, ph: 1, nr: 0, li: x0 + 46, re: x1 - 46, boden: y, tot: 0, letzt: '' }; }
const tu = (b, was) => { b.tut = was; b.t = 0; };
export function bossTreffer(s, n, p, meld) {
  const b = s.boss; if (b.tot || b.tut === 'auftritt' || b.weg || n > 1 && b.unv) return false; b.hp = Math.max(0, b.hp - n); meld(s, 'btreffer', { x: b.x, y: b.y - b.h, n, i: p?.i ?? -1 }); s.pkt += n * 3;
  if (!b.hp) { b.tot = 1; tu(b, 'tot'); b.vx = 0; s.sch = []; meld(s, 'btot', { art: b.art, i: p?.i ?? -1, x: b.x, y: b.y }); return true; }
  const teil = b.hp / b.max, ph = b.art === 'gandon' ? teil < 0.34 ? 3 : teil < 0.67 ? 2 : 1 : teil < 0.5 ? 2 : 1; if (ph > b.ph) { b.ph = ph; b.unv = 110; tu(b, 'wut'); b.vx = 0; meld(s, 'bwut', { ph }); return true; }
  if (n > 1) { b.unv = 75; tu(b, 'au'); b.vx = 0; } return true;
}
const MUSTER = { gundi: [['rennvor', 'springvor'], ['rennvor', 'springvor', 'rennvor']], sirto: [['hiebvor', 'eisvor', 'rabevor'], ['hiebvor', 'schnittvor', 'eisvor', 'rabevor']], gandon: [['tauchvor', 'kugelvor', 'rennvor'], ['tauchvor', 'kugelvor', 'heulvor', 'springvor'], ['tauchvor', 'regenvor', 'kugelvor', 'rennvor', 'springvor']] };
const PAUSE = { gundi: [120, 95], sirto: [100, 78], gandon: [95, 80, 66] };
/* Liefert true, wenn der besiegte Boss liegen bleibt und der Schlüssel fällt */
export function bossSchritt(s, { lebt, treffer, beruehrt, meld }) {
  const b = s.boss, da = s.sp.filter(lebt), z = da.slice().sort((p, q) => Math.abs(p.x - b.x) - Math.abs(q.x - b.x))[0], ri = z ? Math.sign(z.x - b.x) || 1 : b.r, wut = b.ph - 1; b.t++; if (b.unv) b.unv--;
  const wurf = (art, x, y, vx, vy, o) => s.sch.push({ id: ++s.nr, i: -1, art, x, y, vx, vy, t: 0, ...o }), welle = v => { for (const r of [-1, 1]) wurf('welle', b.x + r * 30, b.boden, r * v, 0, { mass: [13, 24], halt: 170 }); meld(s, 'beben', { x: b.x, y: b.boden }); };
  if (b.tut === 'tot') return b.t === 130;
  if (b.tut === 'auftritt') { if (b.t > 110) tu(b, 'geh'); return false; }
  if (b.tut === 'geh') { b.r = ri; b.vx = z && Math.abs(z.x - b.x) > 60 ? ri * BOSS[b.art].v : 0; if (b.t > PAUSE[b.art][wut] && da.length) { const l = MUSTER[b.art][wut].filter(q => q !== b.letzt); b.letzt = l[b.nr++ % l.length]; tu(b, b.letzt); b.vx = 0; meld(s, 'bvor', { was: b.letzt }); } }
  else if (b.tut === 'au' || b.tut === 'wut') { if (b.t > (b.tut === 'wut' ? 90 : 34)) { if (b.tut === 'wut' && b.art === 'gandon') { b.letzt = 'tauchvor'; tu(b, 'tauchvor'); } else { b.vy = -9; b.vx = (b.x > (b.li + b.re) / 2 ? -1 : 1) * 3.4; tu(b, 'weghops'); } } }
  else if (b.tut === 'weghops') { if (b.y >= b.boden && b.t > 5) tu(b, 'geh'); }
  else if (b.tut === 'rennvor') { b.r = ri; if (b.t > 44 - wut * 8) tu(b, 'renn'); }
  else if (b.tut === 'renn') { b.vx = b.r * (4.4 + wut * 0.7 + (b.art === 'gandon' ? 0.8 : 0)); if (b.x + b.vx <= b.li || b.x + b.vx >= b.re) { b.vx = 0; meld(s, 'beben', { x: b.x, y: b.boden }); if (wut && b.art === 'gandon' && !b.zweit) { b.zweit = true; b.r = -b.r; b.x = Math.max(b.li + 1, Math.min(b.re - 1, b.x)); } else { b.zweit = false; tu(b, 'benommen'); } } }
  else if (b.tut === 'benommen') { b.vx = 0; if (b.t > (b.art === 'gundi' ? 110 : b.art === 'sirto' ? 95 : 90)) tu(b, 'geh'); }
  else if (b.tut === 'springvor') { b.r = ri; if (b.t > 30) { b.vy = -12.5; b.vx = z ? Math.max(-6, Math.min(6, (z.x - b.x) / 48)) : 0; tu(b, 'spring'); } }
  else if (b.tut === 'spring') { if (b.y >= b.boden && b.t > 5) { b.vx = 0; welle(b.art === 'gandon' ? 3.8 : 3); tu(b, 'benommen'); } }
  else if (b.tut === 'hiebvor') { b.r = ri; if (b.t > 34 - wut * 6) { tu(b, 'hieb'); meld(s, 'hieb', {}); } }
  else if (b.tut === 'hieb') { b.vx = b.t < 24 ? b.r * 8.5 : 0; if (b.t > 30) tu(b, 'benommen'); }
  else if (b.tut === 'eisvor') { b.r = ri; if (b.t > 34) { const n = 3 + wut; for (let i = 0; i < n; i++) wurf('zapfen', b.x + b.r * 34, b.y - 50, b.r * (2.6 + i * 1.1), -7.2 + i * 0.7, { g: 0.24, mass: [8, 16] }); meld(s, 'klirr', { x: b.x, y: b.y }); tu(b, 'benommen'); } }
  else if (b.tut === 'rabevor') { if (b.t > 30) { for (const r of wut ? [-1, 1] : [ri]) wurf('rabe', r > 0 ? b.li - 30 : b.re + 30, b.boden - (r > 0 ? 34 : 74), r * 3.6, 0, { mass: [14, 20], wand: false, halt: 230 }); meld(s, 'raben', {}); tu(b, 'geh'); } }
  else if (b.tut === 'schnittvor') { if (b.t === 1) b.zx = z ? z.x : b.x; if (b.t > 40) { for (const d of [-110, 0, 110]) wurf('schnitt', b.zx + d, b.boden, 0, 0, { mass: [10, 190], wand: false, warte: 6 + Math.abs(d) / 6, halt: 44 }); meld(s, 'schnitt', { x: b.zx }); tu(b, 'geh'); } }
  else if (b.tut === 'tauchvor') { if (b.t > 28) { b.weg = true; tu(b, 'tauch'); meld(s, 'tauch', { x: b.x, y: b.y }); } }
  else if (b.tut === 'tauch') { if (z && b.t < 66 - wut * 8) b.x += Math.max(-5, Math.min(5, z.x - b.x)); b.x = Math.max(b.li, Math.min(b.re, b.x)); if (b.t > 112 - wut * 12) { b.weg = false; b.vy = -11; b.y = b.boden - 1; tu(b, 'spring'); meld(s, 'auf', { x: b.x, y: b.boden }); } }
  else if (b.tut === 'kugelvor') { b.r = ri; if (b.t > 38) { const n = 3 + wut; for (let i = 0; i < n; i++) { const a = Math.PI * (0.02 + i * 0.13); wurf('kugel', b.x + b.r * 36, b.y - 34, b.r * Math.cos(a) * (3.4 + wut * 0.4), -Math.sin(a) * 3.4, { mass: [10, 20], halt: 260 }); } meld(s, 'kugeln', { x: b.x, y: b.y }); tu(b, 'geh'); } }
  else if (b.tut === 'heulvor') { if (b.t === 34) { meld(s, 'heul', {}); if (s.geg.length < 4) for (const [r, art] of [[-1, 'erdbeere'], [1, 'zitrone']]) s.geg.push({ id: ++s.nr, art, x: r < 0 ? b.li : b.re, y: b.boden - 250, x0: 0, y0: 0, vx: -r * 0.9, vy: 0, hp: 1, t: 0, eis: 0, z: 0, wach: true }); } if (b.t > 80) tu(b, 'geh'); }
  else if (b.tut === 'regenvor') { if (b.t === 30) { const luecke = 1 + (b.nr * 3) % 5; for (let i = 0; i < 7; i++) if (i !== luecke) wurf('kugel', b.li + 20 + i * (b.re - b.li - 40) / 6, b.boden - 390, 0, 2.6, { mass: [12, 22], warte: 26 + (i * 5 % 7) * 11, halt: 330 }); meld(s, 'heul', {}); } if (b.t > 105) tu(b, 'geh'); }
  b.x = Math.max(b.li, Math.min(b.re, b.x + b.vx)); if (b.y < b.boden || b.vy < 0) { b.vy += 0.48; b.y = Math.min(b.boden, b.y + b.vy); if (b.y >= b.boden) b.vy = 0; }
  if (!b.weg) for (const p of da) { if (!lebt(p) || !beruehrt(p, b.x, b.y, b.b - 5, b.h - 5)) continue; const oben = p.vy > 0.5 && p.y - p.vy < b.y - b.h * 0.6;
    if (oben) { p.vy = -10; p.feder = true; p.vx = (p.x < b.x ? -1 : 1) * 3.6; p.stampf = 0; p.unv = Math.max(p.unv, 24); if (!b.unv) bossTreffer(s, TRITT, p, meld); if (b.tut === 'tot') return false; } else if (p.tee) { if (!b.unv) bossTreffer(s, TRITT, p, meld); } else if (b.tut !== 'au') treffer(s, p); }
  return false;
}
