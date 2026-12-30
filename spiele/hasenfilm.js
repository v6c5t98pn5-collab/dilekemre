/* Hasen retten, zweiter Teil: Sirtos Bewegungen, der Raub des Hasen vor dem vierten Rudel und das große Ende */
import * as T from '../vendor/three.js';
import { VOEGEL } from '../figuren.js';
import { vogel } from './modelle.js';
import { Gluecklich } from './hasenszenen.js';
import { hase, herz } from './hasenmodelle.js';
import { reh, rehPose, sirto } from './hasentiere.js';
import { SVOR } from '../regeln/sirto.js';
const weich = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, V = new T.Vector3(), misch = (a, b, k) => a + (b - a) * k;

/* g = Zustand vom Spiel (oder ausgedacht für Szenen und Trugbilder), l = 0 steht bis 1 rennt */
export function sirtoPose(S, g, { s, dt, l, seit }) {
  const nah = (o, a, w, t = 10) => { o.rotation[a] += (w - o.rotation[a]) * Math.min(1, dt * t); }, tut = g.tut, v = SVOR[tut] || 1, k = tut ? Math.min(1, seit / v) : 0, renn = tut === 'sturm' && g.an, p = S.lauf * 1.05;
  let hoch = Math.abs(Math.sin(p)) * 0.12 * l + Math.sin(s * 1.7) * 0.025, neig = 0, kopf = -0.05 + Math.sin(s * 1.1) * 0.05, kz = 0, maul = 0.14 + Math.sin(s * 2.2) * 0.05, tempo = 10, b = [0, 2.2, 3.5, 5.7].map(a => Math.sin(p + a) * 0.75 * l), u = [0, 2.2, 3.5, 5.7].map(a => -Math.max(0, Math.cos(p + a)) * 0.8 * l), sch = -0.35 + l * 0.35;
  if (g.fang) { kopf = 0.05; maul = 0.55; }
  if (tut === 'pranke') { neig = k < 0.75 ? 0.32 * k : -0.12; b[1] = k < 0.75 ? 1.9 * k : -0.5; u[1] = -0.3; maul = 0.7; tempo = k < 0.75 ? 10 : 30; }
  if (tut === 'sturm') { if (renn) { neig = -0.06; kopf = 0.3; maul = 0.85; kz = -0.15; b = b.map((_, i) => Math.sin(s * 19 + (i > 1 ? 2.4 : 0)) * 1); u = u.map(() => -0.3); hoch = Math.abs(Math.sin(s * 9.5)) * 0.25; tempo = 24; } else { neig = -0.14; hoch -= 0.3 * k; kopf = -0.28; maul = 0.4; b[0] = Math.sin(s * 15) * 0.55; b[2] = b[3] = -0.35; sch = 0.3; } }
  if (tut === 'splitter' || tut === 'stampf') { neig = k < 0.8 ? 0.75 * weich(k * 1.4) : -0.1; b[0] = b[1] = k < 0.8 ? 1.35 : 0; u[0] = u[1] = k < 0.8 ? -0.9 : 0; kopf = 0.2; maul = 0.8; tempo = k < 0.8 ? 8 : 34; }
  if (tut === 'satz') { neig = -0.16 * k; hoch -= 0.42 * k; kopf = 0.1; maul = 0.6; b = [0.7 * k, 0.6 * k, -0.6 * k, -0.7 * k]; u = b.map(() => -0.7 * k); sch = 0.4; }
  if (tut === 'flug') { neig = seit < 0.35 ? 0.3 : -0.25; b = [1.5, 1.4, -1.1, -1.2]; u = [-0.3, -0.3, 0, 0]; kopf = 0.35; maul = 1; tempo = 22; }
  if (tut === 'heulen' || tut === 'wandel') { kopf = 0.95; maul = 0.75; neig = 0.12; hoch += Math.sin(s * 43) * 0.015; }
  if (tut === 'spiegel') { hoch += k * 0.5; kopf = 0.3; maul = 0.2; }
  if (tut === 'atem') { kopf = g.an ? -0.12 : 0.5; maul = g.an ? 1.05 : 0.3; neig = g.an ? -0.05 : 0.15; hoch += g.an ? Math.sin(s * 50) * 0.012 : 0; }
  if (g.wund && !tut) { kopf = -0.5 + Math.sin(s * 5) * 0.12; hoch -= 0.32; maul = 0.4; b = [0.3, -0.3, -0.35, 0.3]; }
  if (g.neu) { const f = seit < 1 ? 1 - seit : 0; hoch += f * f * 13; if (seit > 1.3 && seit < 3.6) { kopf = 1; maul = 0.8; neig = 0.1; } else if (seit < 1) { b = [0.9, 0.7, -0.9, -0.7]; maul = 0.9; } else hoch -= 0.3; tempo = 14; }
  let kipp = 0; if (g.tot) { const f = weich(seit / 1.5); kipp = f * 1.5; hoch = f * 0.55 - 0.1 * f; b = [0.4, -0.2, -0.3, 0.35]; maul = 0.6; kopf = -0.2; S.g.scale.setScalar(Math.max(0.01, seit > 2.9 ? 1 - (seit - 2.9) : 1)); if (seit > 1.5) S.kaefig.visible = false; }
  S.b.forEach((o, i) => { nah(o, 'x', b[i], tempo + 6); nah(o.u, 'x', u[i], tempo + 6); }); nah(S.k, 'x', kopf - neig * 0.6, tempo); nah(S.kiefer, 'x', -maul, 16); S.k.rotation.y = tut || g.neu || g.fang ? 0 : Math.sin(s * 0.7) * 0.16; S.k.position.z = -1.5 + kz; nah(S.schweif, 'x', sch, 6); S.schweif.rotation.y = Math.sin(s * 2.6) * 0.3; S.schweif.u.rotation.y = Math.sin(s * 2.6 - 0.9) * 0.35;
  S.neig = (S.neig || 0) + (neig - (S.neig || 0)) * Math.min(1, dt * tempo); S.g.rotation.x = S.neig; S.g.rotation.z = kipp; S.g.position.y += hoch + Math.max(0, S.neig) * 0.75;
  S.augen.forEach(a => { a.visible = !g.tot; a.scale.set(1, tut === 'wandel' || g.phase === 4 ? 1.6 + Math.sin(s * 24) * 0.4 : 1, 1); }); S.kristalle.forEach((q, i) => { q.visible = i <= g.phase; });
  if (S.panzer) { S.panzer.visible = !!g.schild; S.panzer.rotation.y = s * 0.5; S.panzer.scale.setScalar(1 + Math.sin(s * 4) * 0.02 + (S.rot || 0) * 0.05); S.bahn.visible = tut === 'sturm' && !g.an && seit < v; S.bahn.material.opacity = 0.16 + k * 0.3; S.hasi.g.rotation.y = Math.sin(s * 1.4) * 1.1; S.hasi.g.position.y = 0.05 + Math.abs(Math.sin(s * 3.3)) * 0.05; }
}
/* Alle Vögel gleichzeitig */
const schlag = (g, s, i, k = 1) => g.fl.forEach(w => { w.rotation.z = w.s * (k ? Math.sin(s * 22 + i) * 0.75 + 0.15 : -1.15); });
const hoppel = (h, w, l) => { const sp = l ? Math.abs(Math.sin(w * 4.4)) : 0; h.g.rotation.x = l ? Math.cos(w * 4.4) * 0.25 : 0; h.v.rotation.x = -sp * 0.9; h.h.rotation.x = sp * 1.1; return sp * 0.26; };

/* Nach Gundi: Der Hase springt dem in die Arme, der den letzten Treffer hatte (fig). Dann erlischt das Licht, und Sirto holt sich den Hasen */
export class Raub extends Gluecklich {
  constructor(sz, fx, K, ton, ansage, fig, aus) { super(sz, fx, K, () => ton('lied'), fig, aus); Object.assign(this, { ton, ansage, froh: true, st: 0, bis: 7.2 }); this.S = Object.assign(sirto(), { lauf: 0 }); this.S.kaefig.visible = false; this.S.g.visible = false; this.S.g.rotation.order = 'YXZ'; this.g.add(this.S.g); this.blau = new T.PointLight('#6fc4ff', 0, 14, 1.3); this.g.add(this.blau); }
  weg() { this.sz.remove(this.g); this.an = false; }
  schritt(dt, s) {
    const t = this.t + dt, S = this.S, h = this.h, d = this.d, einmal = (n, z, f) => { if (t >= z && this.st < n) { this.st = n; f(); } }, welt = (x, y, z) => [x + this.o[0], y, z + this.o[2]];
    super.schritt(dt, s, t < this.bis);
    einmal(1, 7.2, () => { this.ton('halt'); this.ton('heulen', -0.3, 0.8, 0.62); this.froh = false; }); einmal(2, 8.5, () => { S.g.visible = true; this.ton('knurren', -0.4, 1, 0.5); }); einmal(3, 9.75, () => { this.ton('bruellen', 1); }); einmal(4, 10.15, () => { this.ton('krach', 0, 1, true); this.ton('quiek'); this.fx.splitter(welt(0, 1, -0.3), '#f4faff', 34, 8, { t: 1, gross: 1.6 }); this.fx.leuchte(welt(0, 1.2, -0.4), '#bfe6ff', 1.4, 0.4, 7); }); einmal(5, 11, () => { this.ton('knurren', 0.2, 1, 0.42); this.ansage('SIRTO', 'hat den Hasen geklaut!', '#9fe2ff', 3000); }); einmal(6, 13, () => this.ton('schritt')); einmal(7, 13.7, () => this.ton('heulen', 0.6, 0.6, 0.7)); einmal(8, 14.9, () => this.ansage('Holt den Hasen zurück!', 'Sein Rudel ist schon unterwegs', '#ffd33d', 2600));
    if (t < this.bis) return; this.licht.intensity = 14 * Math.max(0.12, 1 - (t - this.bis) * 0.9); this.blau.intensity = 9 * weich((t - 8.4) / 1.2);
    // Vögel erschrecken und fliegen davon
    this.v.forEach((q, i) => { const k = Math.max(0, t - 8.7 - i * 0.12); if (k > 0) { schlag(q, s, i); q.position.set([-0.17, 0.06, 0.26][i] + (i - 1) * k * 2.6, 1.35 + k * k * 1.7 + k, -0.45 - k * 1.5); q.rotation.y = (1 - i) * 0.9; } });
    // Sirto: Augen im Dunkeln, Satz über die Figur, steht mit dem Hasen im Maul, rennt weg
    const A = [-3.6, 0, 7.4], B = [2.1, 0, -0.9], C = [9.5, 0, 1.6]; let p = A, w = Math.atan2(-(B[0] - A[0]), -(B[2] - A[2])), l = 0, y = 0, z = { phase: 1, neu: false, tut: null, fang: t > 9.7 };
    if (t < 9.6) { const k = weich((t - 8.4) / 1.2); p = [misch(A[0] - 1.2, A[0], k), 0, misch(A[2] + 2.6, A[2], k)]; l = 0.5; } else if (t < 10.3) { const k = (t - 9.6) / 0.7; p = [misch(A[0], B[0], k), 0, misch(A[2], B[2], k)]; y = Math.sin(k * Math.PI) * 1.5; l = 1; } else if (t < 12.8) { p = B; w = misch(w, 0.42, weich((t - 10.3) / 0.6)); } else { const k = (t - 12.8) / 1.5; w = misch(0.42, Math.atan2(-(C[0] - B[0]), -(C[2] - B[2])), weich(k * 2.4)); const q = Math.max(0, k - 0.18) / 0.82; p = [misch(B[0], C[0], q * q * 1.6), 0, misch(B[2], C[2], q * q * 1.6)]; l = k > 0.15 ? 1 : 0; if (k > 1.3) S.g.visible = false; if (q > 0.55) y = Math.sin(Math.min(1, (q - 0.55) / 0.6) * Math.PI) * 1.4; }
    S.lauf += dt * 9 * l; S.g.position.set(p[0], y, p[2]); S.g.rotation.y = w; sirtoPose(S, z, { s, dt, l, seit: 1 }); if (S.g.visible) this.blau.position.set(p[0] - Math.sin(w) * 2.6, 3.2, p[2] - Math.cos(w) * 2.6 - 0.5); if (S.g.visible && l && t > 12.8 && Math.random() < 0.6) this.fx.splitter(welt(p[0], 0.2, p[2]), '#e8f4ff', 2, 3, { t: 0.7 });
    if (t > 9.98 && t < 15) { this.g.updateMatrixWorld(true); S.maul.getWorldPosition(V); this.g.worldToLocal(V); h.g.position.set(V.x, V.y - 0.68, V.z); h.g.scale.setScalar(1.35); h.g.rotation.set(0.5 + Math.sin(s * 14) * 0.18, S.g.rotation.y + 1.2, Math.sin(s * 11) * 0.25); h.h.rotation.x = Math.sin(s * 17) * 0.8; h.v.rotation.x = Math.sin(s * 15) * 0.7; h.g.visible = S.g.visible; h.ohren.forEach(o => { o.rotation.x = 0.9; }); }
    // Die Figur dreht sich um, fällt hin und streckt die Hand nach dem Hasen aus
    d.g.rotation.z = 0; if (t < 9.9) { d.k.rotation.set(0, misch(0, 1.1, weich((t - 7.9) / 0.6)), 0); } else { const f = weich((t - 9.95) / 0.45), a = weich((t - 11.6) / 1.1); d.g.position.set(-0.35 * f, misch(0, 0.12, f) - 0.42 * a, 0.3 * f); d.g.rotation.x = 1.25 * f * (1 - a) - 0.08 * a; d.g.rotation.y = misch(0.12, -0.75, a); d.b.forEach(b => { b.rotation.x = 1.45 * a; }); d.oben.rotation.x = -0.2 * a; d.k.rotation.set(misch(0, 0.25, a) - (t > 14.6 ? 0.55 * weich((t - 14.6) / 0.8) : 0), 0.1, 0); }
  }
  kamera(cam) {
    const t = this.t, o = this.o, h = cam.aspect < 1 ? 1.15 : 1, setz = (x, y, z, a, b, c) => { cam.position.set(o[0] + x, y, o[2] + z); cam.lookAt(o[0] + a, b, o[2] + c); }; if (t < 7.6) return super.kamera(cam);
    if (t < 10.3) { const k = weich((t - 7.6) / 1.4); return setz(misch(0.9, 1.5, k) * h, misch(1.55, 0.95, k), misch(-3, -4.3, k) * h, misch(0, -0.8, k), misch(1.12, 1.55, k), misch(-0.35, 1.6, k)); }
    if (t < 12.9) { const k = weich((t - 10.3) / 0.5), w = t < 10.6 ? Math.sin(t * 70) * 0.05 : 0; return setz(misch(1.5, 0.6, k) * h + w, misch(0.95, 1.7, k), misch(-4.3, -5.9, k) * h, misch(-0.8, 1.1, k), misch(1.55, 1.75, k), -0.9); }
    if (t < 14.5) { const k = weich((t - 12.9) / 0.9); return setz(misch(0.6, -2.6, k) * h, misch(1.7, 1.3, k), misch(-5.9, -3.2, k) * h, misch(1.2, 2.6, k), misch(1.75, 1.2, k), misch(-0.9, 0.6, k)); }
    const k = weich((t - 14.5) / 2.6); setz(misch(2.1, 1.5, k) * h, misch(1, 0.85, k), misch(-2.5, -1.8, k) * h, -0.3, 0.8, 0.2);
  }
}

/* Großes Ende: Der befreite Hase springt dem in die Arme, der Sirto besiegt hat (fig), und der ganze Wald kommt: Rehe, Bambis, Hasen, ein Schwarm Vögel und viele Herzen */
export class Finale extends Gluecklich {
  constructor(sz, fx, K, ton, handy, fig, aus) {
    super(sz, fx, K, () => ton('festlied'), fig, aus); this.froh = true; this.licht.intensity = 20; this.licht.distance = 16; this.handy = handy; this.schar = []; this.viele = []; this.hz2 = 0;
    const frei = (x, z, r) => !K.boxen.some(b => b.y0 < 1.2 && x + this.o[0] > b.x0 - r && x + this.o[0] < b.x1 + r && z + this.o[2] > b.z0 - r && z + this.o[2] < b.z1 + r), belegt = [];
    // Winkel 0 = hinter der Figur; vor der Kamera bleibt Platz, dort sitzen nur kleine Tiere
    const stell = (art, w0, R0, r) => { for (let v = 0; v < 46; v++) { const w = w0 + (v % 2 ? 1 : -1) * Math.floor(v / 2) * 0.13, R = R0 + (v % 5) * 0.22, x = Math.sin(w) * R, z = Math.cos(w) * R - 0.2; if (!frei(x, z, r) || belegt.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r)) continue; belegt.push([x, z, r]); let u = w, L = 6.5; for (let k = 0; k < 14; k++) { const a = w + (k % 2 ? 1 : -1) * k * 0.08; if ([0.3, 0.55, 0.8, 1].every(f => frei(x + Math.sin(a) * L * f, z + Math.cos(a) * L * f, r * 0.8))) { u = a; break; } if (k === 13) L = 3; } this.schar.push({ art, m: art === 'hase' ? hase(this.schar.length % 4) : reh(art), x, z, u, L, t0: 5.2 + this.schar.length * 0.17, w: 0 }); return; } };
    for (const [a, w, R, r] of [['hirsch', 0.25, 2.9, 0.55], ['reh', -0.75, 2.4, 0.5], ['reh', 1.15, 2.35, 0.5], ['bambi', -1.55, 1.7, 0.36], ['bambi', 1.75, 1.65, 0.36], ['bambi', -0.2, 1.65, 0.36], ['reh', -1.35, 3.4, 0.5], ['bambi', 2.3, 2.5, 0.34], ['reh', 1.9, 3.5, 0.5]]) stell(a, w, R, r); for (let i = 0; i < 12; i++) stell('hase', i * 0.53, i % 3 ? 1.25 : 2.1, 0.2);
    for (const q of this.schar) { q.m.g.visible = false; q.m.g.rotation.order = 'YXZ'; if (q.art === 'hase') q.m.g.scale.setScalar(1.15); this.g.add(q.m.g); }
    for (let i = 0; i < (handy ? 20 : 34); i++) { const g = vogel(VOEGEL[i % 3]); g.scale.setScalar(0.7 + (i % 4) * 0.08); if (handy) g.traverse(o => { o.castShadow = false; }); g.visible = false; this.g.add(g); this.viele.push({ g, a: i * 2.4, r: 1.5 + (i % 7) * 0.42, h: 2 + (i % 5) * 0.34, v: 0.5 + (i % 3) * 0.16, sitzt: i % 5 === 0 }); }
  }
  weg() { this.sz.remove(this.g); this.an = false; }
  schritt(dt, s) {
    super.schritt(dt, s, this.t < 7); const t = this.t;
    this.schar.forEach((q, i) => { const k = Math.max(0, Math.min(1, (t - q.t0) / 3.4)), r = q.L * (1 - (1 - (1 - k) ** 1.6)), lauf = k > 0 && k < 1 ? 1 : 0, m = q.m; m.g.visible = k > 0; if (!k) return; q.w += dt * lauf * (q.art === 'hase' ? 2.6 : 2.1); const x = q.x + Math.sin(q.u) * r, z = q.z + Math.cos(q.u) * r, zu = Math.atan2(x, z + 0.2); m.g.position.set(x, 0, z); m.g.rotation.y = lauf ? misch(q.u, zu, k ** 4) : zu; if (q.art === 'hase') { const freu = !lauf && Math.sin(s * 1.3 + i * 2.1) > 0.75 ? 1 : 0; m.g.position.y = hoppel(m, lauf ? q.w : s * 0.9, lauf || freu); m.ohren.forEach((o, j) => { o.rotation.x = 0.15 + Math.max(0, Math.sin(s * 3 + i + j * 2)) * 0.25; }); } else rehPose(m, s, q.w, lauf * (1 - k ** 6), i); });
    this.viele.forEach((q, i) => { const k = weich((t - 6 - i * 0.09) / 2.6); q.g.visible = k > 0; if (!k) return; const a = q.a + s * q.v, sitz = q.sitzt && this.schar[(i / 5) % Math.max(1, this.schar.length) | 0], ls = sitz && sitz.art !== 'hase' ? weich((t - 11.5 - i * 0.1) / 1.6) : 0; q.g.position.set(Math.sin(a) * q.r, q.h + (1 - k) * 6 + Math.sin(s * 2 + i) * 0.16, Math.cos(a) * q.r); q.g.rotation.y = a - Math.PI / 2; if (ls) { const f = sitz.m.g; V.set(f.position.x, (sitz.art === 'bambi' ? 0.76 : sitz.art === 'hirsch' ? 1.42 : 1.24) + 0.08, f.position.z); q.g.position.lerp(V, ls); q.g.rotation.y = misch(q.g.rotation.y, f.rotation.y, ls); } schlag(q.g, s, i, ls < 1 ? 1 : 0); });
    if (t > 5 && (this.hz2 -= dt) < 0 && this.herzen.length < (this.handy ? 55 : 95)) { this.hz2 = t > 9 ? 0.045 : 0.11; const m = herz(0.35 + Math.random() * 0.75); m.t = 0; m.a = Math.random() * 6.28; m.r = 1.5 + Math.random() * 2.6; m.gr = m.scale.x; this.g.add(m); this.herzen.push(m); }
  }
  kamera(cam) { if (this.t < 5.4) return super.kamera(cam); const k = weich((this.t - 5.4) / 4.6), h = cam.aspect < 1 ? 1.12 : 1, w = Math.sin((this.t - 5.4) * 0.16) * 0.42 * k, R = misch(3, 5.7, k) * h; cam.position.set(this.o[0] + misch(0.9 * h, Math.sin(w) * R, k), misch(1.55, 2.7, k), this.o[2] - Math.cos(w) * R); cam.lookAt(this.o[0], misch(1.12, 1.15, k), this.o[2] - 0.2); }
}
