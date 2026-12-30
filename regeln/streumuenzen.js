/* Münzen, die auf der Map liegen: Arena, Endboss, Hasen retten, Federkampf. Sie liegen neben dem Spielstand, die Regeln der Spiele wissen nichts von ihnen.
   Computergegner lassen sie liegen. Orte: 3D in Metern [x, z], Federkampf in Bildpunkten [x, y]. */
import { BUEHNEN } from './brawl.js';
import { HASENKARTEN, leer } from './hasenkarten.js';
import { KARTEN, weg } from './karten.js';
const NACH = 5; // Sekunden, bis die nächste kommt
const da3 = m => m.tot <= 0, ab = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), zwischen = (a, b) => a + Math.random() * (b - a);
/* Freier Platz am Boden, den man zu Fuß erreicht, nicht direkt neben jemandem */
function ort3(K, s, l) {
  for (let i = 0; i < 80; i++) {
    const p = [zwischen(-K.g + 2, K.g - 2), zwischen(-K.g + 2, K.g - 2)], st = K.start[0];
    if (leer(K, p[0], p[1], 0.6) && l.every(m => ab(m.p, p) > 5) && s.sp.every(m => ab([m.p[0], m.p[2]], p) > 5) && K.herzen.every(h => ab([h[0], h[2] ?? h[1]], p) > 1.5) && weg([p[0], 0, p[1]], [st[0], 0, st[2]], K)) return p.map(v => Math.round(v * 100) / 100);
  }
  return null;
}
function ort2(K, s, l) {
  for (let i = 0; i < 40; i++) {
    const [a, b, y] = Math.random() < 0.65 ? K.fest : K.weich[Math.floor(Math.random() * K.weich.length)], p = [Math.round(zwischen(a + 45, b - 45)), y - (Math.random() < 0.4 ? 150 : 48)];
    if (l.every(m => ab(m.p, p) > 110) && s.sp.every(f => ab([f.x, f.y - 45], p) > 120)) return p;
  }
  return null;
}
const nah3 = (m, p) => ab([m.p[0], m.p[2]], p) < 1.3 && m.p[1] < 1.6;
const ART = {
  arena: { zahl: 6, ort: (s, l) => ort3(KARTEN[s.karte], s, l), laeuft: () => true, da: da3, nah: nah3 },
  boss: { zahl: 7, ort: (s, l) => ort3(KARTEN[s.karte], s, l), laeuft: s => !s.boss.tot, da: da3, nah: nah3 },
  hasen: { zahl: 8, ort: (s, l) => ort3(HASENKARTEN[s.karte], s, l), laeuft: s => !s.zwischen && !s.ende && !s.fall, da: da3, nah: nah3 },
  brawl: { zahl: 4, ort: (s, l) => ort2(BUEHNEN[s.karte], s, l), laeuft: s => !s.kino && !s.schluss && !s.warte, da: f => f.tot <= 0 && f.leben > 0, nah: (f, p) => Math.abs(f.x - p[0]) < 44 && p[1] < f.y + 14 && p[1] > f.y - 112 }
};
export class Streu {
  constructor(spiel, s) { this.a = ART[spiel]; this.l = []; this.nr = 0; this.uhr = NACH; this.e = []; if (s.karte !== 'uebung') while (this.l.length < this.a.zahl && this.leg(s)); }
  leg(s) { const p = this.a.ort(s, this.l); if (p) this.l.push({ id: ++this.nr, p }); return !!p; }
  /* Wer hat eine geholt? mu = Zähler je Platz. true = es hat sich etwas geändert */
  tick(s, dt, bots, mu) {
    this.e = []; if (s.aus || s.karte === 'uebung' || !this.a.laeuft(s)) return false; let neu = false;
    s.sp.forEach((m, i) => { if (bots.includes(i) || !this.a.da(m)) return; this.l = this.l.filter(q => { if (!this.a.nah(m, q.p)) return true; mu[i]++; this.e.push([i, q.id]); return false; }); });
    if (this.l.length < this.a.zahl && (this.uhr -= dt) <= 0) { this.uhr = NACH; neu = this.leg(s); }
    return neu || this.e.length > 0;
  }
  sicht() { return this.l.map(q => [q.id, ...q.p]); }
}
