/* Simulierter Mensch für den Endboss: sieht Angriffe erst nach seiner Reaktionszeit, übersieht manche ganz, weicht aus, springt und schießt.
   Läuft so schnell und springt so hoch wie ein echter Spieler (spiele/arena.js). */
import { KARTEN, bewege, frei } from '../regeln/karten.js';
import { FALL } from '../regeln/boss.js';
export const STUFEN = {
  anfaenger: { treffer: 0.28, kopf: 0.05, reaktion: 0.5, uebersieht: 0.5 },
  gut: { treffer: 0.42, kopf: 0.12, reaktion: 0.32, uebersieht: 0.2 },
  profi: { treffer: 0.55, kopf: 0.22, reaktion: 0.24, uebersieht: 0.06 }
};
const RI = [[0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos(i * 0.7854), Math.sin(i * 0.7854)])], SCHRITT = 0.1, WEIT = 11;
export class Spieler {
  constructor(i, stufe) { Object.assign(this, STUFEN[stufe] || stufe); this.i = i; this.leben = 0; this.gesehen = new Map(); this.muni = 28; this.denk = 0; this.wahl = [0, 0]; this.um = 1; this.umT = 0; }
  /* Kennt er die Gefahr schon? */
  weiss(id, dt) { let q = this.gesehen.get(id); if (!q) this.gesehen.set(id, q = { t: 0, blind: Math.random() < this.uebersieht }); q.t += dt; return !q.blind && q.t >= this.reaktion; }
  gefahren(s, dt) {
    const l = [], b = s.boss;
    for (const w of s.wurf) if (this.weiss(w.id, dt)) l.push({ a: 'geschoss', w });
    for (const q of s.zonen) if (this.weiss(q.id, dt)) l.push({ a: 'zone', q });
    for (const w of s.wellen) if (!w.weg.includes(this.i) && this.weiss(w.id, dt)) l.push({ a: 'welle', w });
    if (b.tut) { b.tut.nr ||= 'tut' + Math.random(); if (this.weiss(b.tut.nr, dt)) l.push({ a: b.tut.art, t: b.tut.t }); }
    if (b.akt?.art === 'rennt') l.push({ a: 'rennt' });
    return l;
  }
  kosten(s, l, p, t) {
    const b = s.boss, d = Math.hypot(p.x - b.p[0], p.z - b.p[2]); let k = 0;
    for (const g of l) {
      if (g.a === 'geschoss') {
        const w = g.w; let x, y, z;
        if (w.art === 3) { x = w.p[0] + w.v[0] * t; y = p.y + 1; z = w.p[2] + w.v[2] * t; const e = Math.hypot(p.x - x, p.z - z); if (e < 2.6) k += (2.6 - e) * 0.6; continue; }
        x = w.p[0] + w.v[0] * t; y = w.p[1] + w.v[1] * t - FALL * t * t / 2; z = w.p[2] + w.v[2] * t;
        if (w.art === 1 && y < 0.3) { y = Math.abs(y) * 0.6; }
        if (y > p.y - 0.5 && y < p.y + 2.2) { const e = Math.hypot(p.x - x, p.z - z); if (e < 1.25) k += e < 0.85 ? 3 : 1; }
      } else if (g.a === 'zone') {
        const e = Math.hypot(p.x - g.q.p[0], p.z - g.q.p[2]), r = g.q.r + 0.25; if (e < r) k += Math.abs(g.q.t - t) < 0.09 ? (p.y < 0.6 ? 8 : 0) : 0.12 * (r - e);
      } else if (g.a === 'welle') { const e = Math.hypot(p.x - g.w.p[0], p.z - g.w.p[1]), r = g.w.r + g.w.v * t; if (Math.abs(r - e) < 1.1 && p.y < 0.55) k += 4; }
      else if (g.a === 'pranke') { if (d < 6.9) k += Math.abs(g.t - t) < 0.15 ? 6 : 0.3; }
      else if (g.a === 'stampf') { if (d < 6.6 && Math.abs(g.t - t) < 0.12 && p.y < b.p[1] + 0.5) k += 6; }
      else if (g.a === 'kreis') { if (d < 7) k += 0.12; }
      else if (g.a === 'sturm' || g.a === 'rennt') { const x = -Math.sin(b.p[3]), z = -Math.cos(b.p[3]), v = (p.x - b.p[0]) * x + (p.z - b.p[2]) * z, q = Math.abs((p.x - b.p[0]) * z - (p.z - b.p[2]) * x); if (v > -1 && q < 2.6) k += (2.6 - q) * (g.a === 'rennt' ? 1 : g.t < 0.4 ? 0.7 : 0.2); }
    }
    return k;
  }
  zug(g, s, dt) {
    const i = this.i, m = s.sp[i], K = KARTEN[s.karte], b = s.boss;
    if (m.tot > 0 || b.tot || s.aus) return;
    if (m.leben !== this.leben) { this.leben = m.leben; this.k = { x: m.p[0], y: m.p[1], z: m.p[2], vy: 0, boden: true }; this.gesehen.clear(); this.muni = s.waffen[i][0].magazin; }
    const k = this.k, l = this.gefahren(s, dt), da = frei([k.x, k.y + 1.55, k.z], [b.p[0], b.p[1] + 2.4, b.p[2]], K), dx = b.p[0] - k.x, dz = b.p[2] - k.z, ab = Math.hypot(dx, dz) || 1;
    if ((this.umT -= dt) < 0) { this.umT = 1 + Math.random() * 2; this.um = -this.um; }
    if ((this.denk -= dt) <= 0) {
      this.denk = 0.1; let best = 1e9; const herz = m.hp < 65 ? K.herzen.filter((h, n) => s.herz[n] <= 0 && !h[1]).sort((a, c) => Math.hypot(a[0] - k.x, a[2] - k.z) - Math.hypot(c[0] - k.x, c[2] - k.z))[0] : null;
      for (const [x, z] of RI) for (const hoch of k.boden ? [0, 1] : [0]) {
        const p = { ...k }; let c = hoch * 0.25; if (hoch) { p.vy = 7.2; p.boden = false; }
        for (let n = 1; n <= 9; n++) { bewege(p, x * 5.6 * SCHRITT, z * 5.6 * SCHRITT, SCHRITT, K); c += this.kosten(s, l, p, n * SCHRITT); }
        const nx = b.p[0] - p.x, nz = b.p[2] - p.z, nd = Math.hypot(nx, nz), sieht = frei([p.x, 1.55, p.z], [b.p[0], 2.4, b.p[2]], K);
        c += herz ? Math.hypot(p.x - herz[0], p.z - herz[2]) * 0.09 : Math.abs(nd - WEIT) * 0.05 + (sieht ? 0 : 0.5);
        c -= (x * -dz + z * dx) / ab * this.um * 0.12; if (Math.hypot(p.x - k.x, p.z - k.z) < 2) c += 0.35;
        if (c < best) { best = c; this.wahl = [x, z, hoch]; }
      }
      if (this.wahl[2] && k.boden) { k.vy = 7.2; k.boden = false; }
    }
    bewege(k, this.wahl[0] * 5.6 * dt, this.wahl[1] * 5.6 * dt, dt, K); m.p = [k.x, k.y, k.z, Math.atan2(-dx, -dz), Math.atan2(b.p[1] + 2 - k.y - 1.55, ab)];
    if (this.laden > 0) { if ((this.laden -= dt) <= 0) this.muni = s.waffen[i][0].magazin; return; }
    const w = s.waffen[i][0]; if (!da || !this.schiesst || m.schuss > 0) return;
    this.muni--; m.schuss = w.takt; if (this.muni <= 0) this.laden = w.laden;
    if (Math.random() < this.treffer * Math.min(1, 14 / ab)) { const o = [k.x, k.y + 1.55, k.z], r = [b.p[0] - o[0], b.p[1] + 2.2 - o[1], b.p[2] - o[2]], q = Math.hypot(...r); m.schuss = 0; g.zug(s, i, { tu: 'schuss', w: 0, r: r.map(v => v / q), n: 1, kopf: Math.random() < this.kopf }); m.schuss = w.takt; }
  }
  schiesst = true; laden = 0;
}
/* Eine ganze Partie; statistik zählt Schaden je Angriff */
export function partie(g, karte, stufen, figs = ['emre', 'dilek', 'mira', 'kaan'], jeTakt) {
  const s = g.neu(stufen.length, Math.random, [], figs, karte), sp = stufen.map((q, i) => new Spieler(i, q)), z = { schaden: 0, arten: {} };
  while (!g.ende(s)) { g.tick(s, 0.05, []); for (const q of sp) q.zug(g, s, 0.05); for (const e of s.ev) if (e.e === 'treffer' && e.an >= 0) z.schaden += e.menge; jeTakt?.(s); s.ev = []; }
  return { s, sieg: s.aus.sieger.length > 0, rest: s.boss.hp / s.boss.max, tode: s.sp.reduce((a, m) => a + m.t, 0), ...z };
}
