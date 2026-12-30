/* Dileks Film: Grillabend. Sirto grillt die Hasen und verfüttert sie an seine Raben, Dilek und ihre Vögel müssen gefesselt zusehen */
import * as T from '../vendor/three.js';
import { VOEGEL } from '../figuren.js';
import { hase } from './hasenmodelle.js';
import { vogel } from './modelle.js';
import { mond, tanne } from './sirtoszene.js';
import { Bau, Film, STOFF, an, boden, gruppe, klemm, leucht, misch, r2, seile, sterne, weich, zufall } from './sirtofilm.js';
const D = [-3.1, 0, 0.5], HX = [-0.85, 0, 0.85], SITZ = [[2.7, 0.62, 0.9], [3.7, 0.62, 0.55]];

export default class Grillabend extends Film {
  constructor(o) {
    super(o, '#0b1020'); const { sz, S, handy } = this, z = zufall(4); this.laenge = 14; sz.fog = new T.Fog('#0b1020', 13, 46);
    sz.add(boden(12, (x, y, q) => (Math.hypot(x, y) < 1.6 ? '#4a3a2e' : q > 0.75 ? '#c3d2e6' : '#d6e2f1')), sterne(handy ? 250 : 500, 200)); this.mo = mond(15); an(this.mo, 18, 46, -130); sz.add(this.mo);
    const wald = [tanne(z), tanne(z)]; for (let i = 0; i < 22; i++) { const q = wald[i % 2].clone(), a = -1.7 + z() * 3.4, d = 10 + z() * 12; an(q, Math.sin(a) * d, -0.2, -Math.cos(a) * d); q.rotation.y = z() * 6; q.scale.setScalar(0.8 + z() * 0.7); sz.add(q); }
    // Feuerstelle mit Spieß
    const f = new Bau(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; f.b(0.42, 0.3 + z() * 0.12, 0.36, i % 2 ? '#6d7480' : '#5a606c', Math.sin(a) * 1.5, 0.1, Math.cos(a) * 0.95, 0, a); } for (let i = 0; i < 5; i++) f.b(1.5, 0.18, 0.2, i % 2 ? '#3a2417' : '#4d301e', 0, 0.12 + (i % 2) * 0.1, 0, 0, i * 0.65, 0.05); for (const s of [-1, 1]) f.b(0.13, 1.35, 0.13, '#6b4527', s * 1.75, 0.65, 0).stab([s * 1.75, 1.25, 0], [s * 1.75, 1.6, 0.22], 0.05, '#6b4527').stab([s * 1.75, 1.25, 0], [s * 1.75, 1.6, -0.22], 0.05, '#6b4527'); f.b(2.6, 0.42, 0.55, '#5b3b24', 3.2, 0.32, 0.75, 0, 0.32).b(0.05, 0.4, 0.5, '#c99a62', 1.96, 0.32, 1.16, 0, 0.32); sz.add(f.netz());
    this.flammen = Array.from({ length: 9 }, (_, i) => { const m = leucht(new Bau().b(0.34, 0.6, 0.3, i % 3 ? '#ff7a1e' : '#ffd23f', 0, 0.3, 0).b(0.2, 0.4, 0.18, i % 3 ? '#ffc23f' : '#fff3b0', 0, 0.72, 0)); an(m, (i - 4) * 0.27, 0.2, ((i * 5) % 3 - 1) * 0.24); sz.add(m); return m; });
    // Hasen am Spieß: eigener Stoff, damit sie langsam braun werden
    this.gar = STOFF.matt.clone(); this.spiess = gruppe(new Bau().b(4.1, 0.05, 0.05, '#aeb7c4', 0, 0, 0).b(0.06, 0.4, 0.06, '#aeb7c4', 2.05, 0.18, 0).b(0.26, 0.07, 0.07, '#8a5a34', 2.2, 0.38, 0).netz()); an(this.spiess, 0, 1.38, 0); sz.add(this.spiess);
    this.hn = HX.map((x, i) => { const h = hase(i); h.g.traverse(q => { if (q.isMesh) q.material = this.gar; }); h.dreh = gruppe(h.g); an(h.g, 0, -0.38, 0); h.g.scale.setScalar(1.9); h.g.rotation.y = Math.PI / 2; h.x = x; this.sz.add(h.dreh); return h; });
    // Dilek am Pfahl, ihre Vögel verschnürt auf der Stange darüber
    const p = new Bau().b(0.24, 2.9, 0.24, '#5b3b24', 0, 1.4, 0).b(1.7, 0.13, 0.16, '#6b4527', 0, 2.55, 0); this.pfahl = an(p.netz(), D[0], 0, D[2] - 0.32); sz.add(this.pfahl); this.bange(this.m); this.fessel = seile(5, 0.42, 0.62, 0.17, 0.72); sz.add(this.fessel);
    this.vn = VOEGEL.map((v, i) => { const g = vogel(v); g.scale.setScalar(1.1); g.fl.forEach(w => { w.rotation.z = -w.s * 1.2; }); const r = new Bau().ring(0.115, 0.014, '#c9a06a', 0, 0.02, 0, Math.PI / 2).ring(0.11, 0.014, '#b58a52', 0, -0.035, 0, Math.PI / 2).netz(); g.add(r); an(g, D[0] + (i - 1) * 0.55, 2.78, D[2] - 0.3); sz.add(g); return g; });
    // Kochmütze, Schürze und Grillzange
    const m = new Bau(0.02).b(0.62, 0.3, 0.62, '#f5f7fb', 0, 0.62, 0.1); for (const [x, q] of [[-0.2, 0], [0.22, 0.1], [0, 0.28], [-0.05, -0.1]]) m.b(0.48, 0.36, 0.48, '#ffffff', x, 0.92, q); m.b(0.66, 0.08, 0.66, '#d9dfe8', 0, 0.5, 0.1); S.k.add(m.netz()); S.leib.add(new Bau(0.02).b(1.02, 1.05, 0.05, '#ffffff', 0, 0.62, -0.5).b(1.1, 0.75, 0.05, '#ffffff', 0, -0.2, -0.42).b(0.36, 0.3, 0.04, '#e5484d', 0, 0.62, -0.54).b(0.14, 0.14, 0.05, '#e5484d', 0, 0.42, -0.54, 0, 0, 0.78).b(1.12, 0.07, 0.06, '#e5484d', 0, -0.54, -0.42).netz());
    const zange = new Bau().stab([-0.04, 0, 0], [-0.1, 0, -1], 0.03, '#c3ccd8').stab([0.04, 0, 0], [0.1, 0, -1], 0.03, '#c3ccd8').b(0.12, 0.05, 0.16, '#8a94a5', -0.1, 0, -1).b(0.12, 0.05, 0.16, '#8a94a5', 0.1, 0, -1).netz(); an(zange, 0, -0.62, -0.05); S.arme[0].u.add(zange); this.zange = zange;
    this.akte = [[0, this.weit], [2.8, this.spiessNah], [5.7, this.weint], [8, this.fuettern], [11.3, this.nachtisch]].map(([t, f]) => [t, f.bind(this)]);
  }
  anfang() { this.hn.forEach(h => { this.sz.add(h.dreh); h.dreh.visible = true; h.weg = 0; }); this.rn.forEach(q => q.scale.setScalar(1.5)); }
  /* Was in jeder Einstellung gilt: Feuer, Spieß, Gefesselte */
  welt(k, dt, s, braun, kurbel = 1) {
    this.flammen.forEach((m, i) => { m.scale.set(1, 0.6 + Math.abs(Math.sin(s * 9 + i * 2.3)) * 0.85, 1); m.rotation.y = s * 2 + i; }); an(this.punkt, 0, 1.5, 1); this.punkt.color.set('#ff8a3c'); this.punkt.intensity = 15 + Math.sin(s * 17) * 3; this.sonne.intensity = 1.2; this.hell.intensity = 1.15; if (Math.random() < 0.6) this.fx.splitter([r2() * 1.8, 0.8, r2() * 0.6], '#ffb03a', 1, 1.6, { auf: 5, t: 0.9, gross: 0.5 });
    this.gar.color.set('#ffffff').lerp(new T.Color('#b06a30'), braun); this.dw = (this.dw || 0) + dt * 2.4 * kurbel; this.spiess.rotation.x = this.dw; this.hn.forEach((h, i) => { if (h.weg) return; an(h.dreh, h.x, 1.38, 0); h.dreh.rotation.set(this.dw, 0, 0); h.g.scale.setScalar(1.9); h.ohren.forEach((o, j) => { o.rotation.x = 0.4 + Math.sin(s * (braun > 0.8 ? 0 : 21) + i + j) * 0.3; }); h.v.rotation.x = Math.sin(s * 19 + i) * 0.5 * (1 - braun); h.h.rotation.x = Math.cos(s * 19 + i) * 0.5 * (1 - braun); });
    const w = Math.sin(s * 15) * 0.06; this.steh(this.m, ...D, this.zumFeuer ?? -1.3, { arm: [[-0.45, 0], [-0.45, 0]], kopf: [-0.05 + Math.sin(s * 5) * 0.08, Math.sin(s * 9) * 0.28, w], leib: w * 0.4 }); an(this.fessel, D[0], 0, D[2]); this.fessel.rotation.set(0, this.m.g.rotation.y, w * 0.4);
    this.vn.forEach((g, i) => { g.rotation.set(0.1, -1.1 + Math.sin(s * 8 + i * 2) * 0.35, Math.sin(s * 23 + i) * 0.12); });
  }
  koch(k, s, pose) { const c = this.dw; this.sirto(1.35, 0, -1.5, Math.PI + 0.12, { a: [[1.05 + Math.sin(s * 3) * 0.1, -0.1, 0.35, 0], [0.75 + Math.sin(c) * 0.14, 0.2, 0.45 + Math.cos(c) * 0.16, 0]], beug: -0.18, kopf: -0.25, maul: 0.45 + Math.sin(s * 7) * 0.12, knie: 0.3, ...pose }); }
  raben(s) { this.rn.forEach((q, i) => this.sitzt(q, ...SITZ[i], 0.95 - i * 0.1, i, Math.sin(s * 7 + i * 2) * 0.14)); }
  weit(k, dt, s) {
    this.welt(k, dt, s, 0.12); this.koch(k, s); this.raben(s); const f = weich(k / 2.8); this.blick([0, misch(2.2, 1.65, f), 0], misch(0.42, 0.12, f), misch(0.34, 0.1, f), this.hoch ? 7.6 : 8.6, misch(5.6, 4.3, f));
    this.einmal(1, 0.1, () => { this.text('GRILLABEND', 'Heute kocht der Chef', 'todes'); this.ton('brutzeln', 2.6); this.ton('knurren', 0.3, 0.8, 0.6); }); this.einmal(2, 1.4, () => this.ton('rabenruf', 0.6, 0.7, 2));
  }
  spiessNah(k, dt, s) {
    this.welt(k, dt, s, misch(0.12, 1, weich(k / 2.6)), 1.25); this.koch(k, s, { beug: -0.5, kopf: -0.1, maul: 0.75 }); this.raben(s); this.blick([0.2, 1.95, 0], misch(-0.5, 0.35, weich(k / 2.9)), 0.08, this.hoch ? 3.2 : 4.4, 3.3);
    this.einmal(1, 0.05, () => { this.text('Schön knusprig …', 'Sirto dreht jeden einzeln'); this.ton('brutzeln', 2.8); this.ton('quiek', -0.3, 1); }); this.einmal(2, 0.7, () => this.ton('quiek', 0.3, 0.8)); if (Math.random() < 0.5) this.fx.leuchte([r2() * 2, 1.9, 0], '#3a3f4c', 0.5, 0.9, 1.2); if (Math.random() < 0.25) this.fx.splitter([HX[Math.floor(Math.random() * 3)], 1.2, 0.2], '#ffe08a', 3, 2, { t: 0.4, gross: 0.5 });
  }
  weint(k, dt, s) {
    this.zumFeuer = -2.35; this.welt(k, dt, s, 1); this.zumFeuer = undefined; this.koch(k, s); this.raben(s); this.m.k.rotation.set(0.12, Math.sin(s * 10) * 0.5 * (k < 1.5 ? 1 : 0.3), Math.sin(s * 5) * 0.12); an(this.punkt, D[0] + 2, 1.6, D[2] + 2.2); this.punkt.intensity = 11;
    this.blick([D[0], 1.85, D[2]], 0.75 - k * 0.09, 0.02, this.hoch ? 1.9 : 3.4, 2.35); const h = this.m.k.getWorldPosition(new T.Vector3()); for (const q of [-1, 1]) if (Math.random() < 0.75) this.fx.splitter([h.x + 0.2 + q * 0.1, h.y + 0.02, h.z + 0.3 - q * 0.08], '#7fd4ff', 1, 1.5, { t: 0.8, gross: 0.75 });
    this.einmal(1, 0.05, () => { this.text('„NEIN! NICHT DIE HASEN!“', 'Ihre Vögel können nur zusehen'); this.ton('jammern'); this.ton('ruf'); }); this.einmal(2, 1, () => this.ton('winseln')); this.einmal(3, 1.6, () => this.ton('winseln', 0.3));
  }
  /* Sirto wirft, die Raben schnappen in der Luft zu, beim zweiten in Zeitlupe */
  fuettern(k, dt, s) {
    this.lupe = k > 1.25 && k < 2 ? 0.4 : 1; this.welt(k, dt, s, 1, 0.3); const W = [[0.35, 0, 0], [1.35, 1, 1], [2.35, 2, 0]], wurf = W.some(([a]) => k > a - 0.05 && k < a + 0.35), holt = W.some(([a]) => k > a - 0.35 && k <= a - 0.05); this.sirto(0.5, 0, -1.5, Math.PI + 0.75, { a: [[wurf ? 2.1 : holt ? 0.2 : 1, wurf ? -0.2 : 0.4, 0.2, 0], [0.5, 0.5, 0.9, 0]], beug: wurf ? -0.35 : 0, dreh: wurf ? -0.5 : 0.4, kopf: 0.1, maul: 0.7, tempo: 22 });
    this.raben(s); W.forEach(([a, i, r], n) => { const h = this.hn[i], q = klemm((k - a) / 0.75), R = this.rn[r], S = SITZ[r]; if (k < a) return; h.weg = 1; const x = misch(1, S[0], q), y = 1.9 + Math.sin(q * Math.PI * 0.8) * 1.9 - q * 0.4, zz = misch(-0.6, S[2], q); an(h.dreh, x, y, zz); h.dreh.rotation.set(q * 7, q * 5, 0); const auf = Math.sin(klemm((k - a - 0.25) / 0.9) * Math.PI); if (auf > 0) { this.fliegt(R, S[0], S[1] + 0.3 + auf * 1.55, S[2], 0.95, r); R.rotation.x = 0.7 * auf; }
      if (q >= 1 && h.dreh.visible) { h.dreh.visible = false; this.knall([S[0], S[1] + 1.2, S[2]], ['#a8571f', '#fff3e0', '#14131c'], 0.6); this.ton('schnapp', 0.5, 1); this.ton('schmatzen'); R.scale.setScalar(R.scale.x + 0.42 - n * 0.03); } });
    this.blick([1.9, 1.9, 0], misch(0.35, 0.1, k / 3.3), 0.1, this.hoch ? 5 : 6.2, 3.9); this.einmal(1, 0.1, () => this.text('Guten Appetit!', 'Einer für dich, einer für dich …')); this.einmal(2, 0.35, () => this.ton('schwung', 0)); this.einmal(3, 1.35, () => this.ton('schwung', 0)); this.einmal(4, 2.35, () => this.ton('schwung', 0));
  }
  /* Die vollgefressenen Raben landen auf dem Pfahl, Sirto beugt sich mit der Zange über Dilek */
  nachtisch(k, dt, s) {
    this.zumFeuer = -2.6; this.welt(k, dt, s, 1, 0); this.zumFeuer = undefined; const ran = weich((k - 0.5) / 0.9), hieb = k > 1.95; this.sirto(misch(0.2, D[0] + 1.35, ran), 0, misch(-1.8, D[2] - 1.1, ran), Math.PI + 0.35 + ran * 0.4, { a: [[hieb ? 1.5 : 1.7, hieb ? -0.2 : 0.15, hieb ? 0.1 : 0.7, 0], [2.3, 0.5, 0.9, 0]], beug: -0.55 * ran, kopf: 0.05, dreh: 0.1, maul: hieb ? 1 : 0.6 + Math.sin(s * 9) * 0.2, tempo: hieb ? 30 : 9 }); this.zange.rotation.z = Math.sin(s * 26) * 0.4;
    this.rn.forEach((q, i) => { const x = D[0] + (i ? 0.95 : -0.95), a = klemm((k - i * 0.15) / 0.5); if (a < 1) this.fliegt(q, x + (1 - a) * 4, 2.75 + (1 - a) * 1.5, D[2] - 0.3, 1.4, i); else this.sitzt(q, x, 2.72, D[2] - 0.3, Math.PI + (i ? 0.3 : -0.3), i); }); this.m.k.rotation.set(0.3, 0.1 - ran * 0.6, Math.sin(s * 30) * 0.05); an(this.punkt, D[0] + 1.6, 2.2, D[2] + 2.4); this.punkt.intensity = 13;
    this.blick([D[0] + 0.6, 2.35, D[2]], 0.12 + k * 0.05, 0.02, this.hoch ? 3.5 : 5.6, 4.7); this.einmal(1, 0.55, () => { this.ton('ruelpser'); const q = this.rn[0].position; this.fx.splitter([q.x, q.y + 0.4, q.z + 0.5], '#2b2640', 6, 2, { t: 1.2, gross: 1, auf: -1 }); this.fx.splitter([q.x, q.y + 0.4, q.z + 0.5], '#fff3e0', 2, 3, { t: 1.4, gross: 1.8 }); }); this.einmal(2, 0.95, () => { this.text('„Und du …', '… bist der Nachtisch.“'); this.ton('knurren', 0, 1, 0.45); });
    this.einmal(3, 1.95, () => { this.text('NACHTISCH!', '', 6); this.ton('bruellen', 1); this.ton('schnapp', 0, 1); this.knall([D[0], 1.5, D[2] + 0.3], ['#f27fb0', '#ffd33d', '#ff7a1e'], 1.3); }); if (k > 1.95 && Math.random() < 0.5) this.fx.splitter([D[0], 1.4, D[2] + 0.3], Math.random() < 0.5 ? '#ffd33d' : '#f27fb0', 3, 5, { t: 0.8, gross: 1 });
  }
}
