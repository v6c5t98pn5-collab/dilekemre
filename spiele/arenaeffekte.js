/* Effekte der 3D-Spiele: Funken, Leuchtspuren, Glanz und Einschusslöcher. Jede Sorte ist ein einziges Netz mit vielen Kopien. */
import * as T from '../vendor/three.js';
import { pixelbild } from './modelle.js';
import { schein } from './welt.js';
import { gymnastikball, klecks, muffin } from './backwerk.js';

/* Gezackter Stern für das Mündungsfeuer */
export const stern = () => pixelbild(16, 16, x => { for (let i = 0; i < 256; i++) { const a = Math.abs(i % 16 - 7.5), b = Math.abs(Math.floor(i / 16) - 7.5), k = Math.min(a, b) * 2.6 + Math.max(a, b), r = a + b; if (k > 9.5 && r > 6) continue; x.globalAlpha = r < 4 ? 1 : k < 7 ? 0.8 : 0.4; x.fillStyle = r < 4 ? '#ffffff' : '#ffe9b0'; x.fillRect(i % 16, Math.floor(i / 16), 1, 1); } });

/* Was aus Demets Waffen fliegt, erkannt an der Farbe des Schusses (WAFFEN.mira in regeln/arena.js): [Tempo in m/s, Netz] */
const BACK = { '#ff9fd0': [45, () => klecks(0.045)], '#ffc46a': [34, () => muffin(0.1)], '#6fc0ff': [60, () => gymnastikball(0.1)] };

export class Effekte {
  constructor(sz, K, handy) {
    this.K = K; this.sz = sz; this.handy = handy; this.o = new T.Object3D(); this.f = new T.Color(); this.weg = new T.Matrix4().makeScale(0, 0, 0); this.sorten = [];
    const licht = m => new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, ...m });
    this.krumen = this.sorte(sz, handy ? 150 : 300, new T.BoxGeometry(0.08, 0.08, 0.08), new T.MeshLambertMaterial({ emissive: '#555555' }));
    this.spuren = this.sorte(sz, handy ? 48 : 90, new T.BoxGeometry(1, 1, 1), licht({ opacity: 0.9 }));
    this.glanz = this.sorte(sz, handy ? 40 : 70, new T.PlaneGeometry(1, 1), licht({ map: schein('#ffffff') }));
    this.loecher = this.sorte(sz, handy ? 30 : 60, new T.PlaneGeometry(0.13, 0.13), new T.MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false }));
  }
  /* Netze für Demets Geschosse; vorab aufrufen, wenn sie mitspielt, sonst ruckelt der erste Schuss */
  backen() { if (!this.back) { this.back = {}; for (const [f, [v, netz]] of Object.entries(BACK)) { const m = netz(), q = this.sorte(this.sz, this.handy ? 16 : 30, m.geometry, m.material); q.flug = v; this.back[f] = q; } } }
  sorte(sz, n, geo, stoff) {
    const m = new T.InstancedMesh(geo, stoff, n); m.frustumCulled = false; m.castShadow = m.receiveShadow = false;
    for (let i = 0; i < n; i++) { m.setMatrixAt(i, this.weg); m.setColorAt(i, this.f.set('#ffffff')); }
    sz.add(m); const s = { m, n, i: 0, da: new Array(n).fill(null) }; this.sorten.push(s); return s;
  }
  neu(s, e, farbe) { const i = s.i; s.i = (i + 1) % s.n; e.max = e.t; s.da[i] = e; e.farbe = farbe; s.m.setColorAt(i, this.f.set(s.flug ? '#ffffff' : farbe)); s.m.instanceColor.needsUpdate = true; return i; }
  /* n Klötzchen fliegen auseinander; auf = Auftrieb statt Schwerkraft */
  splitter(o, farbe, n, wucht = 4, { t = 0.6, gross = 1, auf = 0, n0 = null } = {}) {
    for (let i = 0; i < n; i++) { const v = [0, 1, 2].map(k => (Math.random() - 0.5) * wucht + (n0 ? n0[k] * wucht * 0.5 : k === 1 ? wucht * 0.5 : 0)); this.neu(this.krumen, { p: [...o], v, t: t * (0.7 + Math.random() * 0.6), g: gross * (0.5 + Math.random()), auf, d: Math.random() * 6 }, farbe); }
  }
  strahl(von, nach, farbe, dick, t = 0.09) {
    const o = this.o, d = Math.hypot(nach[0] - von[0], nach[1] - von[1], nach[2] - von[2]) || 0.01; o.position.set(...von); o.lookAt(...nach); o.position.set(...von.map((q, k) => (q + nach[k]) / 2));
    this.neu(this.spuren, { p: o.position.toArray(), q: o.quaternion.clone(), d, dick, t }, farbe);
    if (BACK[farbe] && d > 0.6) { this.backen(); const q = this.back[farbe], r = nach.map((x, k) => (x - von[k]) / d), z = d / q.flug; this.neu(q, { p: von.map((x, k) => x + r[k] * 0.3), v: r.map(x => x * q.flug), t: Math.min(z, 0.7), d: Math.random() * 6 }, farbe); }
  }
  leuchte(o, farbe, g, t = 0.12, wachs = 0) { this.neu(this.glanz, { p: [...o], g, wachs, t, w: Math.random() * 1.6 }, farbe); }
  /* Richtung der getroffenen Fläche */
  flaeche([x, y, z]) {
    if (y < 0.03) return [0, 1, 0];
    for (const b of this.K.boxen) { if (b.m === 'rand' && this.K.id !== 'park' || x < b.x0 - 0.02 || x > b.x1 + 0.02 || y < b.y0 - 0.02 || y > b.y1 + 0.02 || z < b.z0 - 0.02 || z > b.z1 + 0.02) continue; for (const [d, n] of [[x - b.x0, [-1, 0, 0]], [b.x1 - x, [1, 0, 0]], [z - b.z0, [0, 0, -1]], [b.z1 - z, [0, 0, 1]], [b.y1 - y, [0, 1, 0]], [y - b.y0, [0, -1, 0]]]) if (Math.abs(d) < 0.025) return n; }
    return null;
  }
  einschlag(e, farbe, stark = 1) {
    const n = this.flaeche(e); this.leuchte(e, farbe, 0.4 * stark); if (!n) return;
    this.splitter(e, '#d9d2c0', Math.round(3 * stark), 2.6, { n0: n, t: 0.45, gross: 0.8 }); this.splitter(e, farbe, Math.round(2 * stark), 3.4, { n0: n, t: 0.3, gross: 0.5 });
    const o = this.o; o.position.set(0, 0, 0); o.up.set(0, 1, 0); if (n[1]) o.rotation.set(-n[1] * Math.PI / 2, 0, 0); else o.lookAt(...n);
    this.neu(this.loecher, { p: e.map((q, k) => q + n[k] * 0.012), q: o.quaternion.clone(), g: 0.7 + Math.random() * 0.6, t: 9 }, '#1d2128');
  }
  /* Lichtsäule beim Wiedereinstieg und Abschuss */
  saeule([x, y, z], farbe, t = 0.7) { this.strahl([x, y, z], [x, y + 5, z], farbe, 0.6, t); this.strahl([x, y, z], [x, y + 7, z], '#ffffff', 0.16, t * 0.8); this.leuchte([x, y + 1, z], farbe, 1.6, t * 0.6, 5); this.splitter([x, y + 0.3, z], farbe, 14, 1.8, { t: 0.9, auf: 5, gross: 1.1 }); }
  abschuss([x, y, z], farben) { this.leuchte([x, y + 1.1, z], '#ffffff', 1, 0.16, 9); this.leuchte([x, y + 1.1, z], farben[0], 0.8, 0.4, 7); farben.forEach((f, i) => this.splitter([x, y + 0.7 + i * 0.3, z], f, 10, 7.5, { t: 0.95, gross: 1.5 })); this.strahl([x, y, z], [x, y + 6, z], farben[0], 0.5, 0.5); }
  schritt(dt, cam) {
    const o = this.o, f = this.f;
    this.sorten.forEach(s => {
      let etwas = false;
      for (let i = 0; i < s.n; i++) {
        const e = s.da[i]; if (!e) continue; etwas = true;
        if ((e.t -= dt) <= 0) { s.da[i] = null; s.m.setMatrixAt(i, this.weg); continue; }
        const r = e.t / e.max; o.rotation.set(0, 0, 0);
        if (s === this.krumen) { e.v[1] += (e.auf || -13) * dt * (e.auf ? 0.6 : 1); for (let k = 0; k < 3; k++) e.p[k] += e.v[k] * dt; if (e.p[1] < 0.03) { e.p[1] = 0.03; e.v = [e.v[0] * 0.5, -e.v[1] * 0.35, e.v[2] * 0.5]; } o.rotation.set(e.d + e.t * 8, e.d + e.t * 6, 0); o.scale.setScalar(e.g * Math.min(1, r * 2.2)); }
        else if (s.flug) { for (let k = 0; k < 3; k++) e.p[k] += e.v[k] * dt; o.rotation.set(e.d + e.t * 16, e.d, e.t * 9); o.scale.setScalar(Math.min(1, 0.35 + (e.max - e.t) * 9)); }
        else if (s === this.spuren) { o.quaternion.copy(e.q); o.scale.set(e.dick * r, e.dick * r, e.d); }
        else if (s === this.glanz) { o.quaternion.copy(cam.quaternion); o.rotateZ(e.w); o.scale.setScalar(e.g + e.wachs * (1 - r)); s.m.setColorAt(i, f.set(e.farbe).multiplyScalar(r)); s.m.instanceColor.needsUpdate = true; }
        else { o.quaternion.copy(e.q); o.scale.setScalar(e.g * Math.min(1, r * 6)); }
        o.position.set(...e.p); o.updateMatrix(); s.m.setMatrixAt(i, o.matrix);
      }
      s.m.visible = etwas; if (etwas) s.m.instanceMatrix.needsUpdate = true;
    });
  }
}
