/* Hasen retten: wie Gundi sich bewegt, wie er jemanden frisst, und der Hase in den Armen dessen, der den letzten Treffer hatte (Grundlage für Raub und Finale in hasenfilm.js) */
import * as T from '../vendor/three.js';
import { FIG, VOEGEL } from '../figuren.js';
import { flattern, mensch, vogel } from './modelle.js';
import { hase, herz } from './hasenmodelle.js';
import { VORLAUF } from '../regeln/hasen.js';
const weich = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, V = new T.Vector3();

/* Zielhaltung je Angriff, weich angefahren. Winkel: Arm nach vorn = positiv um x */
export function gundiPose(G, g, { s, dt, l, seit, wurf }) {
  const zu = (o, w, k = 10) => { o.rotation.x += (w - o.rotation.x) * Math.min(1, dt * k); }, zz = (o, w, k = 10) => { o.rotation.z += (w - o.rotation.z) * Math.min(1, dt * k); }, sw = Math.sin(G.lauf) * l, tut = g.tut, d3 = g.phase === 2, k = tut && VORLAUF[tut] ? Math.min(1, seit / VORLAUF[tut]) : 0;
  let r = [-sw * 0.7 + 0.15, 0.35], q = [sw * 0.7 + 0.15, 0.35], beuge = -0.16, kopf = 0.12, maul = 0.12 + Math.sin(s * 2) * 0.05, hoehe = Math.abs(Math.cos(G.lauf)) * 0.08 * l + Math.sin(s * 1.6) * 0.02, spreiz = 0.12, tempo = 10, neig = 0; // r = rechter Arm [Schulter, Ellbogen], q = linker
  if (d3) { r = [0.5, 0.95]; q = [0.75, 0.9]; spreiz = -0.12; }
  if (tut === 'kratzen') { const a = k < 0.75; r = a ? [2.7, 0.7] : [0.2, 0.2]; q = a ? [2.4, 0.9] : [0.1, 0.3]; beuge = a ? 0.1 : -0.55; maul = 0.6; tempo = a ? 9 : 30; spreiz = a ? 0.5 : -0.35; }
  if (tut === 'beissen') { beuge = -0.75 * k; hoehe -= 0.32 * k; maul = 0.75 * k; r = [-0.6, 0.5]; q = [-0.6, 0.5]; kopf = 0.6 * k; }
  if (tut === 'sprung') { beuge = -0.95; maul = 0.95; r = [1.9, 0.3]; q = [1.9, 0.3]; kopf = 0.6; tempo = 18; }
  if (tut === 'stein' || tut === 'brocken') { r = [2.85, 0.35]; q = [2.85, 0.35]; beuge = 0.15 * k; maul = 0.4; spreiz = -0.05; } if (wurf) { r = [0.8, 0.1]; q = [0.8, 0.1]; beuge = -0.6; tempo = 28; maul = 0.7; }
  if (tut === 'ak') { r = [1.05, 0.5]; q = [1.25, 0.45]; beuge = -0.08; spreiz = -0.28; tempo = 14; }
  if (tut === 'fluch') { r = [1.5, 0.3]; q = [1.5, 0.3]; spreiz = 1.15; beuge = 0.18; kopf = 0.35; maul = 0.8; hoehe += Math.sin(s * 40) * 0.015; }
  if (tut === 'wandel' || g.neu) { r = [0.5, 0.9]; q = [0.5, 0.9]; spreiz = 0.95; beuge = 0.32; kopf = 0.55; maul = 0.95; hoehe += Math.sin(s * 47) * 0.02; }
  if (tut === 'fressen') { r = [1.75, 0.55]; q = [1.75, 0.55]; spreiz = -0.1; maul = 0.2; if (seit > 1.35 && seit < 2) { spreiz = 0.75; tempo = 24; } if (seit > 2.2 && seit < 3.05) { r = [2.9, 0.1]; q = [2.9, 0.1]; tempo = 20; } if (seit > 2.6 && seit < 3.75) { kopf = 0.85; beuge = 0.25; maul = 1.1; } if (seit >= 3.75) { r = [0.7, 1.7]; q = [0.1, 0.4]; maul = 0.35 + Math.sin(s * 16) * 0.35; kopf = 0.15; } }
  G.stoss = Math.max(0, (G.stoss || 0) - dt * 12); if (g.tot) { const f = Math.min(1, seit * 0.75); neig = weich(f) * 1.5; r = [2.2, 0.2]; q = [2, 0.4]; spreiz = 0.9; maul = 0.9; G.g.scale.setScalar(Math.max(0.01, seit > 2.6 ? 1 - (seit - 2.6) * 0.9 : 1)); }
  zu(G.arme[1], r[0] + G.stoss * 0.06, tempo); zu(G.arme[1].u, r[1], tempo); zu(G.arme[0], q[0], tempo); zu(G.arme[0].u, q[1], tempo); zz(G.arme[1], spreiz, tempo); zz(G.arme[0], -spreiz, tempo); zu(G.oben, beuge, tempo); zu(G.k, kopf - beuge * 0.7, tempo); zu(G.kiefer, -maul, 14); G.k.rotation.y = Math.sin(s * 0.8) * 0.12 * (tut ? 0 : 1);
  G.beine[0].rotation.x = sw * 0.75 + 0.12; G.beine[1].rotation.x = -sw * 0.75 + 0.12; G.beine[0].u.rotation.x = -Math.max(0, -Math.cos(G.lauf)) * l * 0.8; G.beine[1].u.rotation.x = -Math.max(0, Math.cos(G.lauf)) * l * 0.8; G.g.position.y += hoehe + (g.neu ? -3.2 * (1 - weich(seit / 2.2)) : 0); G.g.rotation.x = neig; G.schweif.rotation.y = Math.sin(s * 3) * 0.35;
  const f = 1 + (tut === 'fluch' || tut === 'wandel' || g.neu ? 0.5 + Math.sin(s * 30) * 0.3 : Math.sin(s * 3) * 0.08); G.augen.forEach(a => { a.scale.set(1, f, 1); a.visible = !g.tot; }); G.augen[1].visible &&= !d3; G.klappe.visible = G.kippe.visible = G.ak.visible = d3; G.oben.scale.setScalar(1 + (G.rot || 0) * 0.025); G.glut.scale.setScalar(1 + Math.sin(s * 5) * 0.2);
}

/* Sterbeszene: packen, schütteln, ein Bein ausreißen, den Rest hochwerfen und auffangen */
export class Fressen {
  constructor(sz, fx, i, fig, p, ton, fertig, aus) { Object.assign(this, { sz, fx, i, ton, fertig, t: 0, war: 0 }); this.f = FIG[fig]; this.m = mensch(fig, false, aus); this.m.v.forEach(q => { q.visible = false; }); this.m.g.position.set(p[0], p[1], p[2]); this.bein = this.m.b[0]; sz.add(this.m.g); this.v = null; this.von = [...p]; this.blick = 0; }
  weg() { this.sz.remove(this.m.g, this.bein); }
  schritt(dt, s, G) {
    const t = this.t += dt, g = this.m.g, a = G.g.rotation.y, v = [-Math.sin(a), -Math.cos(a)], o = G.g.position, griff = V.set(o.x + v[0] * 1.35, 1.35, o.z + v[1] * 1.35), einmal = (n, z, f) => { if (t >= z && this.war < n) { this.war = n; f(); } }; this.G = G; this.r = v;
    einmal(1, 0.1, () => this.ton('knurren', 0, 1, 0.55)); einmal(2, 1.35, () => { this.ton('reissen', 1); this.ton('krallen'); const p = this.bein.getWorldPosition(new T.Vector3()); this.sz.attach(this.bein); this.v = [v[1] * 5 + v[0] * 2, 6, -v[0] * 5 + v[1] * 2]; for (const f of ['#c2243c', '#e5484d', this.f.hose, '#ffffff']) this.fx.splitter(p.toArray(), f, 9, 6, { t: 0.9 }); }); einmal(3, 2.35, () => this.ton('faust')); einmal(4, 3.6, () => { this.ton('schnapp'); this.ton('hau'); const q = [o.x + v[0] * 0.7, 2.9, o.z + v[1] * 0.7]; for (const f of ['#c2243c', this.f.top, this.f.hose, this.f.haut]) this.fx.splitter(q, f, 9, 5, { t: 1 }); g.visible = false; }); einmal(5, 3.85, () => this.ton('schmatzen')); einmal(6, 5.3, () => { this.weg(); this.fertig(); });
    if (this.v) { const b = this.bein; this.v[1] -= 13 * dt; b.position.x += this.v[0] * dt; b.position.y = Math.max(0.12, b.position.y + this.v[1] * dt); b.position.z += this.v[2] * dt; if (b.position.y > 0.13) b.rotation.x += dt * 11; else this.v = [0, 0, 0]; }
    g.rotation.order = 'YXZ'; const wackel = t > 0.55 && t < 1.35 ? Math.sin(s * 42) * 0.3 : 0;
    if (t < 0.55) { const k = weich(t / 0.55); g.position.set(this.von[0] + (griff.x - this.von[0]) * k, this.von[1] + (griff.y - this.von[1]) * k, this.von[2] + (griff.z - this.von[2]) * k); g.rotation.set(0, a + Math.PI, 0); } else if (t < 2.35) { g.position.copy(griff); g.position.y += Math.sin(s * 9) * 0.03; g.rotation.set(wackel * 0.6, a + Math.PI, wackel); if (t < 1.35) this.m.b.forEach((b, i) => { b.rotation.x = Math.sin(s * 22 + i * 3) * 0.9; }); } else { const k = Math.min(1, (t - 2.35) / 1.25), e = [o.x + v[0] * 0.75, 2.75, o.z + v[1] * 0.75]; g.position.set(griff.x + (e[0] - griff.x) * k, griff.y + (e[1] - griff.y) * k + Math.sin(k * Math.PI) * 3.1, griff.z + (e[2] - griff.z) * k); g.rotation.set(k * 11, a, k * 3); g.scale.setScalar(k > 0.85 ? 1 - (k - 0.85) * 3 : 1); }
  }
  kamera(cam) { if (!this.G) return; const o = this.G.g.position, [x, z] = this.r, w = 0.75 + this.t * 0.1, c = Math.cos(w), s = Math.sin(w), hoch = this.t > 2.3 && this.t < 3.7, R = cam.aspect < 1 ? 5.4 : 4.6; cam.position.set(o.x + (x * c - z * s) * R, hoch ? 1 : 1.9, o.z + (z * c + x * s) * R); if (this.t > 1.3 && this.t < 1.6) cam.position.y += Math.sin(this.t * 90) * 0.05; cam.lookAt(o.x + x * 0.6, hoch ? 3.3 : 2, o.z + z * 0.6); }
}

/* Ende: Ein Hase läuft zu der Figur, die den Boss besiegt hat (fig), und springt ihr in die Arme. Bei Dilek landen ihre drei Vögel auf ihm */
export class Gluecklich {
  constructor(sz, fx, K, lied, fig, aus) {
    Object.assign(this, { sz, fx, t: 0, an: true, herzen: [], hz: 0, war: 0 }); this.o = [0, 0, 8.6]; const g = this.g = new T.Group(); g.position.set(...this.o); this.d = mensch(fig, true, aus); this.d.hand.visible = false; this.d.v.forEach(q => { q.visible = false; }); this.d.g.rotation.y = 0.12; this.h = hase(0); this.h.g.scale.setScalar(1.2); this.v = fig === 'dilek' ? VOEGEL.map(vogel) : []; g.add(this.d.g, this.h.g, ...this.v); sz.add(g); lied();
    const l = this.licht = new T.PointLight('#ffd9a0', 14, 11, 1.4); l.position.set(-1.6, 3, -2.6); g.add(l);
  }
  schritt(dt, s, froh = true) {
    const t = this.t += dt, h = this.h, arm = [0.03, 0.82, -0.47], start = [5.2, 0, -3.4], vor = [0.55, 0, -1.7]; let p, dreh;
    if (t < 3) { const k = weich(t / 3) * 0.5 + t / 6, sp = Math.abs(Math.sin(t * 8.5)); p = [start[0] + (vor[0] - start[0]) * k, sp * 0.36, start[2] + (vor[2] - start[2]) * k]; dreh = Math.atan2(-(vor[0] - start[0]), -(vor[2] - start[2])); h.g.rotation.x = Math.cos(t * 8.5) * 0.28; h.v.rotation.x = -sp * 0.9; h.h.rotation.x = sp * 1.1; h.ohren.forEach(o => { o.rotation.x = 0.7; }); this.d.g.position.y = 0; this.d.k.rotation.set(-0.18, Math.sin(t) * 0.12 - 0.25, 0); }
    else if (t < 3.85) { const k = (t - 3) / 0.85; p = vor.map((q, i) => q + (arm[i] - q) * k); p[1] += Math.sin(k * Math.PI) * 0.75; dreh = 2.1 - 0.75 * k; h.g.rotation.x = 0.5 - k; h.h.rotation.x = 1.2 * (1 - k); }
    else { if (this.war < 1) { this.war = 1; const w = this.g.position; this.fx.splitter([w.x, 1.4, w.z - 0.4], '#ff8fb8', 26, 4, { auf: 4, t: 1.2 }); this.fx.leuchte([w.x, 1.2, w.z - 0.5], '#ffd0e0', 1.6, 0.5, 5); } p = [arm[0], arm[1] + Math.sin(s * 2.4) * 0.02, arm[2]]; dreh = 1.35 + Math.sin(s * 0.9) * 0.08; h.g.rotation.x = 0.05; h.h.rotation.x = 0.4; h.ohren.forEach((o, i) => { o.rotation.x = 0.15 + Math.max(0, Math.sin(s * 3 + i * 2)) * 0.2; }); h.k.rotation.set(0.1, -0.5 + Math.sin(s * 1.2) * 0.25, 0); this.d.g.rotation.z = Math.sin(s * 1.6) * 0.045; this.d.k.rotation.set(-0.32, Math.sin(s * 0.8) * 0.12, 0.1); }
    h.g.position.set(...p); h.g.rotation.order = 'YXZ'; h.g.rotation.y = dreh;
    const k = weich((t - 4.3) / 1.5), sitz = [[-0.17, 1.42, -0.5], [0.06, 1.28, -0.46], [0.26, 1.28, -0.43]], um = [[0.85, 1.9, -0.2], [-0.9, 2.1, 0], [-0.7, 1.6, -0.5]]; flattern(this.v, s, um); this.v.forEach((q, i) => { q.scale.setScalar(0.72); const z = sitz[i]; q.position.lerp(V.set(z[0], z[1] + Math.sin(s * 5 + i) * 0.012, z[2]), k); q.rotation.y = i * 0.7 * k + (1 - k) * Math.sin(s + i) * 0.6; if (k >= 1) q.fl.forEach(w => { w.rotation.z = w.s * (-1.15 + Math.max(0, Math.sin(s * 2.1 + i * 2)) * 0.12); }); });
    if (froh && t > 4 && (this.hz -= dt) < 0) { this.hz = 0.2; const m = herz(0.32 + Math.random() * 0.45), a = Math.random() * 6.28; m.t = 0; m.a = a; m.r = 0.55 + Math.random() * 0.65; m.gr = m.scale.x; this.g.add(m); this.herzen.push(m); }
    for (let i = this.herzen.length; i--;) { const m = this.herzen[i]; m.t += dt; const a = m.a + m.t * 0.9; m.position.set(Math.sin(a) * m.r, 0.95 + m.t * 0.6, -0.35 + Math.cos(a) * m.r * 0.8); m.rotation.y = s * 2 + m.a; m.scale.setScalar(m.gr * Math.min(1, m.t * 4) * Math.max(0.01, Math.min(1, (2.3 - m.t) * 2))); if (m.t > 2.3) { this.g.remove(m); this.herzen.splice(i, 1); } }
  }
  kamera(cam) { const k = weich((this.t - 1.6) / 4.2), h = cam.aspect < 1 ? 1.12 : 1, x = this.o[0] + (2.9 - k * 2) * h, z = this.o[2] - (5.4 - k * 2.4) * h; cam.position.set(x, 1.55 + (1 - k) * 0.3, z); cam.lookAt(this.o[0] + (1 - k) * 0.7, 1.12, this.o[2] - 0.35); }
}
