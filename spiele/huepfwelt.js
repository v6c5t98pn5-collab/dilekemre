/* Die Strecke von „Hüpf rüber“ in 3D. Reihe k liegt bei z = -k, Spalte x bei x. Alles Gleiche wird als ein Satz gezeichnet (Instanzen),
   gebaut wird nur das Stück, das man sieht; die Sätze werden dabei immer wieder benutzt. */
import * as T from '../vendor/three.js';
import { Bau, STOFF } from './modelle.js';
import { KLOTZ } from './huepffiguren.js';
import { HALB, RUNDE, ZUG, mitte, zugMitte, zugZeit } from '../regeln/huepf.js';

export const HOEHE = { wiese: 0, strasse: -0.07, gleis: -0.05, fluss: -0.06, rosen: -0.14 };
const S = '#23222c', W = '#ffffff', PI = Math.PI, neu = () => new Bau(), WASSER = -0.24;
const streu = (k, x) => { let a = Math.imul(k + 77, 374761393) ^ Math.imul(x + 991, 668265263); a = Math.imul(a ^ (a >>> 13), 1274126177); return ((a ^ (a >>> 16)) >>> 0) / 4294967296; };

// ---- Boden: die Mitte hell, die Ränder dunkler, damit man sieht, wie weit man darf ----
const M = HALB * 2 + 1, LANG = 30;
const platte = (h, f, r, tief = 0.5) => { const b = neu().b(M, tief, 1, f, 0, h - tief / 2, 0); for (const s of [-1, 1]) b.b(LANG, tief, 1, r, s * (M + LANG) / 2, h - tief / 2, 0); return b; };
const BODEN = {
  wiese0: () => platte(0, '#a0d24e', '#7fb23a'), wiese1: () => platte(0, '#95c845', '#77a834'),
  strasse: () => platte(HOEHE.strasse, '#5b6070', '#474b58'),
  gleis: () => { const b = platte(HOEHE.gleis - 0.05, '#8d8478', '#736b61'); for (let x = -HALB - 14; x <= HALB + 14; x += 0.75) b.b(0.28, 0.06, 0.86, Math.abs(x) > HALB + 0.6 ? '#54402f' : '#6e523a', x, HOEHE.gleis - 0.05, 0); for (const z of [-0.24, 0.24]) b.b(M + LANG * 2, 0.08, 0.07, '#d5dbe4', 0, HOEHE.gleis, z); return b; },
  fluss: () => platte(WASSER, '#4cc4f2', '#38a3d2')
};
// ---- Was auf der Wiese steht: 1 Tanne, 2 Laubbaum, 3 kleiner Baum, 4 Stein, 5 Busch ----
const DING = {
  z1: () => neu().b(0.2, 0.3, 0.2, '#7a5230', 0, 0.15, 0).b(0.86, 0.36, 0.86, '#2f8f4e', 0, 0.46, 0).b(0.68, 0.36, 0.68, '#38a259', 0, 0.8, 0).b(0.48, 0.36, 0.48, '#45b568', 0, 1.13, 0).b(0.24, 0.24, 0.24, '#5cc97c', 0, 1.42, 0),
  z2: () => neu().b(0.24, 0.42, 0.24, '#8a5c34', 0, 0.21, 0).b(0.88, 0.7, 0.88, '#5fb236', 0, 0.76, 0).b(0.66, 0.24, 0.66, '#74c847', 0, 1.2, 0).b(0.2, 0.2, 0.05, '#7fd353', -0.2, 0.8, 0.45).b(0.14, 0.14, 0.05, '#ff5b5b', 0.2, 0.92, 0.45).b(0.05, 0.14, 0.14, '#ff5b5b', 0.45, 0.66, -0.12).b(0.14, 0.05, 0.14, '#ff5b5b', -0.12, 1.33, 0.1),
  z3: () => neu().b(0.18, 0.26, 0.18, '#8a5c34', 0, 0.13, 0).b(0.72, 0.52, 0.72, '#ff9ec4', 0, 0.5, 0).b(0.5, 0.18, 0.5, '#ffc2da', 0, 0.84, 0).b(0.16, 0.16, 0.05, '#ffe0ec', 0.14, 0.52, 0.37),
  z4: () => neu().b(0.78, 0.36, 0.66, '#9aa3b0', 0, 0.18, 0).b(0.52, 0.24, 0.46, '#b3bcc8', -0.06, 0.44, -0.02).b(0.26, 0.12, 0.22, '#7fb850', 0.2, 0.41, 0.1),
  z5: () => neu().b(0.8, 0.4, 0.7, '#4fa63c', 0, 0.2, 0).b(0.54, 0.2, 0.48, '#63bd4a', 0, 0.46, 0).b(0.12, 0.12, 0.05, '#ffe04a', -0.2, 0.26, 0.36).b(0.12, 0.12, 0.05, W, 0.18, 0.2, 0.36).b(0.12, 0.05, 0.12, '#ffe04a', 0.12, 0.57, 0.08).b(0.12, 0.05, 0.12, W, -0.14, 0.57, -0.1),
  halm: () => neu().b(0.05, 0.14, 0.05, '#7fb733', -0.08, 0.07, 0).b(0.05, 0.2, 0.05, '#8cc63c', 0, 0.1, 0.05).b(0.05, 0.12, 0.05, '#7fb733', 0.09, 0.06, -0.02),
  blume: () => neu().b(0.04, 0.14, 0.04, '#5fa02c', 0, 0.07, 0).b(0.17, 0.05, 0.07, W, 0, 0.16, 0).b(0.07, 0.05, 0.17, W, 0, 0.16, 0).b(0.07, 0.06, 0.07, '#ffc928', 0, 0.175, 0),
  strich: () => neu().b(0.62, 0.02, 0.07, '#e9ecf2', 0, HOEHE.strasse + 0.005, 0),
  pfahl: () => neu().b(0.12, 1.1, 0.12, '#e8ebf0', 0, 0.55, 0).b(0.125, 0.18, 0.125, '#e5384a', 0, 0.42, 0).b(0.125, 0.18, 0.125, '#e5384a', 0, 0.8, 0).b(0.5, 0.24, 0.1, S, 0, 1.12, 0).b(0.6, 0.08, 0.06, W, 0, 1.36, 0, 0, 0, 0.6).b(0.6, 0.08, 0.065, '#e5384a', 0, 1.36, 0, 0, 0, -0.6)
};
/* Fahrzeuge fahren nach +x */
const raeder = (b, l, d) => { for (const x of l) for (const s of [-1, 1]) b.b(0.28, 0.28, 0.1, S, x, 0.14, s * d).b(0.12, 0.12, 0.11, '#c9ced8', x, 0.14, s * d); return b; };
const lampen = (b, l, d, y) => { for (const s of [-1, 1]) b.b(0.04, 0.1, 0.16, '#fff3b0', l, y, s * d).b(0.04, 0.1, 0.14, '#d8202f', -l, y, s * d); return b; };
function auto(f, d, dach = f, extra) {
  const b = neu().b(1.5, 0.28, 0.76, f, 0, 0.3, 0).b(1.52, 0.09, 0.78, d, 0, 0.2, 0).b(0.84, 0.26, 0.68, '#2c3a4e', -0.1, 0.56, 0).b(0.72, 0.07, 0.7, dach, -0.1, 0.71, 0); for (const s of [-1, 1]) b.b(0.07, 0.27, 0.04, dach, -0.1, 0.56, s * 0.34).b(0.05, 0.05, 0.05, '#9fd4ff', 0.2, 0.6, s * 0.345); extra?.(b); return lampen(raeder(b, [-0.46, 0.46], 0.37), 0.755, 0.24, 0.33);
}
const WAGEN = [
  () => auto('#f0384a', '#b8202f'), () => auto('#3d8bff', '#1f5fc4', W), () => auto('#ffc71f', '#d99b00', '#ffc71f', b => { b.b(0.24, 0.12, 0.34, W, -0.1, 0.8, 0).b(0.25, 0.05, 0.35, S, -0.1, 0.8, 0); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b.b(0.12, 0.06, 0.02, i % 2 ? S : W, -0.36 + i * 0.12, 0.36, s * 0.385); }),
  () => auto('#8f5bff', '#6a3ad0', '#b28fff', b => b.b(0.5, 0.05, 0.5, '#6a3ad0', -0.1, 0.77, 0)), () => auto(W, '#2a5fd0', W, b => { b.b(0.5, 0.12, 0.77, '#2a5fd0', 0, 0.36, 0).b(0.14, 0.1, 0.2, '#ff2a3f', -0.1, 0.79, -0.13).b(0.14, 0.1, 0.2, '#2f8bff', -0.1, 0.79, 0.13); }),
  () => { const b = neu().b(2.05, 0.92, 0.84, '#f4f6fa', -0.5, 0.76, 0).b(2.07, 0.14, 0.86, '#2aa876', -0.5, 0.62, 0).b(2.95, 0.14, 0.7, '#3a3f4c', 0, 0.26, 0).b(0.74, 0.7, 0.78, '#2aa876', 1.1, 0.62, 0).b(0.06, 0.3, 0.66, '#2c3a4e', 1.46, 0.76, 0).b(0.3, 0.26, 0.8, '#2c3a4e', 1.12, 0.76, 0).b(0.05, 0.5, 0.05, '#c9ced8', 0.68, 0.95, 0.42); return lampen(raeder(b, [-1.2, -0.85, 1.05], 0.38), 1.48, 0.28, 0.4); },
  () => { const b = neu().b(2.42, 0.86, 0.8, '#ff8a1f', 0, 0.62, 0).b(2.3, 0.08, 0.7, '#fff2dc', 0, 1.08, 0).b(2.44, 0.1, 0.82, '#fff2dc', 0, 0.42, 0).b(0.05, 0.42, 0.66, '#2c3a4e', 1.21, 0.8, 0).b(0.05, 0.3, 0.6, '#2c3a4e', -1.21, 0.82, 0); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.b(0.34, 0.3, 0.03, '#2c3a4e', -0.9 + i * 0.44, 0.8, s * 0.4); for (const x of [-0.6, 0.3]) b.b(0.3, 0.08, 0.4, '#e6d6b8', x, 1.14, 0); return lampen(raeder(b, [-0.78, 0.78], 0.37), 1.215, 0.27, 0.32); }
];
function zug() {
  const b = neu(), L = ZUG.l, w = 4.75; b.b(3.6, 0.95, 0.86, '#e5384a', L / 2 - 2.0, 0.72, 0).b(0.5, 0.6, 0.8, '#e5384a', L / 2 - 0.1, 0.5, 0).b(3.7, 0.12, 0.88, '#fff4e2', L / 2 - 1.95, 0.5, 0).b(0.06, 0.34, 0.66, '#24303f', L / 2 - 0.19, 0.98, 0).b(0.06, 0.14, 0.5, '#fff3a0', L / 2 + 0.16, 0.5, 0).b(0.5, 0.18, 0.4, '#b8202f', L / 2 - 2.6, 1.26, 0);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.b(0.5, 0.3, 0.03, '#24303f', L / 2 - 1 - i * 0.9, 0.92, s * 0.44);
  for (let k = 0; k < 2; k++) { const m = L / 2 - 6.5 - k * w, f = k ? '#3d8bff' : '#ffc71f'; b.b(w - 0.35, 0.95, 0.86, f, m, 0.72, 0).b(w - 0.3, 0.1, 0.88, W, m, 0.46, 0).b(w - 0.5, 0.1, 0.7, '#dfe4ee', m, 1.24, 0).b(0.5, 0.2, 0.3, S, m + w / 2, 0.36, 0); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.b(0.5, 0.34, 0.03, '#24303f', m - 1.6 + i * 0.8, 0.86, s * 0.44); }
  return b.b(L - 0.4, 0.2, 0.7, S, 0, 0.16, 0);
}
function stamm(l) {
  const b = neu().b(l - 0.12, 0.3, 0.62, '#9a6236', 0, -0.21, 0).b(l - 0.2, 0.06, 0.46, '#b0744a', 0, -0.075, 0).b(l - 0.12, 0.12, 0.74, '#7d4e2a', 0, -0.24, 0); for (const s of [-1, 1]) b.b(0.03, 0.3, 0.5, '#e8c08c', s * (l / 2 - 0.05), -0.21, 0).b(0.035, 0.16, 0.24, '#c9935e', s * (l / 2 - 0.05), -0.21, 0);
  for (let i = 0; i < l; i++) b.b(0.3, 0.03, 0.05, '#8a5630', -l / 2 + 0.5 + i, -0.045, i % 2 ? 0.13 : -0.12); return b.b(0.34, 0.06, 0.24, '#6fb543', l / 2 - 0.62, -0.05, 0.16).b(0.12, 0.16, 0.12, '#8a5630', -l / 2 + 0.4, 0.0, -0.22);
}
const blattRose = bluete => () => { const b = neu().b(0.86, 0.07, 0.56, '#3fae4a', 0, 0, 0).b(0.56, 0.072, 0.86, '#3fae4a', 0, 0, 0).b(0.6, 0.075, 0.6, '#52c45c', 0, 0.002, 0).b(0.05, 0.08, 0.7, '#349640', 0, 0.002, 0).b(0.7, 0.08, 0.05, '#349640', 0, 0.002, 0); if (bluete) b.b(0.2, 0.1, 0.2, bluete, 0.27, 0.08, -0.25, 0, 0.7).b(0.13, 0.12, 0.13, W, 0.27, 0.12, -0.25).b(0.07, 0.13, 0.07, '#ffd23a', 0.27, 0.13, -0.25); return b; };
const muenze = () => neu().b(0.36, 0.2, 0.09, '#ffc51f', 0, 0, 0).b(0.2, 0.36, 0.09, '#ffc51f', 0, 0, 0).b(0.29, 0.29, 0.088, '#ffc51f', 0, 0, 0).b(0.08, 0.2, 0.11, '#fff0a0', 0, 0, 0);

/* Ein Satz gleicher Dinge */
const O = new T.Object3D();
class Satz {
  constructor(sz, bau, n, stoff = KLOTZ, wirft = true, faengt = true) { const q = bau().netz(stoff); this.m = new T.InstancedMesh(q.geometry, stoff, n); this.m.castShadow = wirft; this.m.receiveShadow = faengt; this.m.frustumCulled = false; this.n = 0; this.max = n; sz.add(this.m); }
  auf() { this.n = 0; }
  dazu(x, y, z, ry = 0, g = 1, rx = 0) { if (this.n >= this.max) return; O.position.set(x, y, z); O.rotation.set(rx, ry, 0); O.scale.setScalar(g); O.updateMatrix(); this.m.setMatrixAt(this.n++, O.matrix); }
  zu() { this.m.count = this.n; this.m.visible = this.n > 0; this.m.instanceMatrix.needsUpdate = true; }
  weg() { this.m.geometry.dispose(); this.m.dispose(); }
}
export class Welt {
  constructor(sz, strecke) {
    this.w = strecke; this.von = this.bis = null; const f = {}, b = {}, s = (o, n, bau, max, ...r) => { o[n] = new Satz(sz, bau, max, ...r); };
    this.schaum = new T.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.55 });
    for (const [n, bau] of Object.entries(BODEN)) s(f, n, bau, 44, KLOTZ, n.startsWith('wiese')); for (const [n, bau] of Object.entries(DING)) s(f, n, bau, n === 'strich' ? 500 : 340, KLOTZ, n !== 'strich' && n !== 'halm');
    for (const i of [1, 2, 3]) s(b, 'r' + i, blattRose([null, null, '#ff8fc3', '#fff'][i]), 90); WAGEN.forEach((bau, i) => s(b, 'a' + i, bau, 60)); s(b, 'zug', zug, 12); for (const l of [2, 3, 4]) s(b, 's' + l, () => stamm(l), 70); s(b, 'mu', muenze, 40); s(b, 'rot', () => neu().b(0.17, 0.17, 0.06, '#ff2a2a', 0, 0, 0), 24, STOFF.licht, false, false); s(b, 'welle', () => neu().b(0.5, 0.012, 0.06, W, 0, WASSER + 0.008, 0), 260, this.schaum, false, false);
    this.fest = f; this.lauf = b; this.wippt = new Map();
  }
  /* feste Dinge neu setzen, wenn der Ausschnitt weiterrückt */
  setze(von, bis) {
    if (von === this.von && bis === this.bis) return; this.von = von; this.bis = bis; const F = this.fest; for (const q of Object.values(F)) q.auf();
    for (let k = von; k <= bis; k++) {
      const R = this.w.reihe(k), z = -k; F[R.art === 'wiese' ? 'wiese' + (k & 1) : R.art === 'rosen' ? 'fluss' : R.art].dazu(0, 0, z);
      if (R.art === 'wiese') {
        for (let x = -HALB; x <= HALB; x++) { const q = streu(k, x); if (R.zu[x]) F['z' + (k > -3 ? R.zu[x] : 1 + Math.floor(q * 3))].dazu(x, 0, z, Math.floor(q * 4) * PI / 2, 0.92 + q * 0.16); else if (q < 0.1) F.halm.dazu(x + q * 3 - 0.2, 0, z + 0.3, q * 9); else if (q > 0.93) F.blume.dazu(x + 0.3, 0, z - 0.28, q * 40); }
        for (const s of [-1, 1]) for (let i = 1; i < 13; i++) { const q = streu(k, s * (HALB + i)); if (q < (i < 3 ? 0.6 : 0.4)) F['z' + (q < 0.16 ? 1 : q < 0.31 ? 2 : q < 0.4 ? 3 : q < 0.5 ? 5 : 1)].dazu(s * (HALB + i), 0, z, Math.floor(q * 97) * PI / 2, 0.95 + (q * 7 % 0.3)); }
      } else if (R.art === 'strasse' && this.w.reihe(k + 1).art === 'strasse') for (let x = -18; x <= 18; x += 2) F.strich.dazu(x + 0.5, 0, z - 0.5);
      else if (R.art === 'gleis') for (const s of [-1, 1]) F.pfahl.dazu(s * (HALB + 0.75), -0.05, z + 0.42);
    }
    for (const q of Object.values(F)) q.zu();
  }
  /* alles, was sich bewegt; geholt = Reihen, deren Münze ich schon habe */
  bewege(uhr, geholt, eigen = {}) { // eigen: Reihen, in denen gerade eine andere Zeit gilt
    const L = this.lauf; for (const q of Object.values(L)) q.auf();
    for (let k = this.von; k <= this.bis; k++) {
      const R = this.w.reihe(k), z = -k, t = eigen[k] ?? uhr;
      if (R.art === 'strasse') for (const d of R.dinge) { const x = mitte(R, d, t); if (Math.abs(x) < RUNDE / 2) L['a' + d.m].dazu(x, HOEHE.strasse + Math.abs(Math.sin(t * 13 + d.o)) * 0.012, z, R.v < 0 ? PI : 0); }
      else if (R.art === 'fluss') { for (const d of R.dinge) L['s' + d.l].dazu(mitte(R, d, t), this.wipp(k, d.o, t), z); for (let i = 0; i < 9; i++) { const q = streu(k, i * 7); L.welle.dazu((((i * 4 + q * 3 + R.v * t * 0.8) % 36) + 36) % 36 - 18, 0, z + q * 0.8 - 0.4); } }
      else if (R.art === 'rosen') { for (const x of Object.keys(R.auf)) L['r' + R.auf[x]].dazu(+x, HOEHE.rosen - 0.035 + this.wipp(k, +x, t), z, streu(k, +x) * 6.28); for (let i = 0; i < 7; i++) { const q = streu(k, i * 11); L.welle.dazu((i - 3) * 4.6 + q * 2 + Math.sin(t * 0.7 + i) * 0.2, 0, z + q * 0.8 - 0.4); } }
      else if (R.art === 'gleis') {
        const p = zugZeit(R, t), x = zugMitte(R, t); if (Math.abs(x) < 34) L.zug.dazu(x, HOEHE.gleis, z, R.ri < 0 ? PI : 0);
        if (this.warnt(R, t)) for (const s of [-1, 1]) L.rot.dazu(s * (HALB + 0.75) + (Math.floor(p * 6) % 2 ? 0.12 : -0.12), 1.07, z + 0.49);
      }
      if (R.mu !== null && !geholt.includes(k)) L.mu.dazu(R.mu, HOEHE[R.art] + 0.34 + Math.sin(t * 3 + k) * 0.04, z, t * 2.6 + k);
    }
    for (const q of Object.values(L)) q.zu();
  }
  warnt(R, t) { const p = zugZeit(R, t); return p < ZUG.vor + 0.55; }
  /* Stamm oder Blatt taucht kurz ein, wenn jemand landet */
  tauche(k, x, t) { const R = this.w.reihe(k); let q = x; if (R.art === 'fluss') { let nah = 99; for (const d of R.dinge) { const a = Math.abs(mitte(R, d, t) - x); if (a < nah) { nah = a; q = d.o; } } } else q = Math.round(x); this.wippt.set(k + ',' + q, t); if (this.wippt.size > 20) this.wippt.delete(this.wippt.keys().next().value); }
  wippBei(k, x, t) { const R = this.w.reihe(k); if (R.art !== 'fluss') return this.wipp(k, Math.round(x), t); const d = R.dinge.find(d => Math.abs(mitte(R, d, t) - x) < d.l / 2 + 0.1); return d ? this.wipp(k, d.o, t) : 0; }
  wipp(k, q, t) { const a = this.wippt.get(k + ',' + q), s = a === undefined ? 9 : t - a; return Math.sin(t * 2 + k * 3 + q) * 0.012 - (s >= 0 && s < 0.6 ? Math.sin(s * 10.5) * 0.09 * (1 - s / 0.6) : 0); }
  weg() { for (const q of [...Object.values(this.fest), ...Object.values(this.lauf)]) q.weg(); this.schaum.dispose(); }
}

/* Kleine Würfel für Platscher, Federn, Staub und Funken */
export class Kruemel {
  constructor(sz, n = 130) { this.m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ emissive: '#ffffff', emissiveIntensity: 0.12 }), n); this.m.frustumCulled = false; this.l = Array.from({ length: n }, () => ({ t: 9, d: 1 })); this.i = 0; this.f = new T.Color(); for (let i = 0; i < n; i++) this.m.setColorAt(i, this.f); sz.add(this.m); }
  /* Ort, Farben, Anzahl, Schwung, dazu Größe, Dauer, Schwere, hoch */
  los(p, farben, n, v, { g = 0.1, d = 0.7, schwer = 9, hoch = 1, breit = 0.2 } = {}) {
    for (let i = 0; i < n; i++) { const q = this.l[this.i], a = Math.random() * 6.28, s = v * (0.35 + Math.random() * 0.65); Object.assign(q, { t: 0, d: d * (0.7 + Math.random() * 0.5), g: g * (0.6 + Math.random() * 0.8), schwer, p: [p[0] + (Math.random() - 0.5) * breit, p[1], p[2] + (Math.random() - 0.5) * breit], v: [Math.cos(a) * s * 0.6, s * hoch * (0.7 + Math.random() * 0.6), Math.sin(a) * s * 0.6], w: Math.random() * 9 }); this.m.setColorAt(this.i, this.f.set(farben[i % farben.length])); this.i = (this.i + 1) % this.l.length; }
    this.m.instanceColor.needsUpdate = true;
  }
  schritt(dt) { this.l.forEach((q, i) => { q.t += dt; if (q.t < q.d) { q.v[1] -= q.schwer * dt; for (let k = 0; k < 3; k++) q.p[k] += q.v[k] * dt; O.position.set(...q.p); O.rotation.set(q.w + q.t * 5, q.w, 0); O.scale.setScalar(q.g * Math.min(1, (q.d - q.t) / q.d * 2)); } else O.scale.setScalar(0); O.updateMatrix(); this.m.setMatrixAt(i, O.matrix); }); this.m.instanceMatrix.needsUpdate = true; }
  weg() { this.m.geometry.dispose(); this.m.material.dispose(); this.m.dispose(); }
}
export function adler() {
  const B = '#6b4526', D = '#4f311a', k = neu().b(0.6, 0.5, 1.0, B, 0, 0, 0).b(0.46, 0.42, 0.42, W, 0, 0.18, -0.62).b(0.2, 0.18, 0.26, '#ffb21f', 0, 0.12, -0.92).b(0.16, 0.12, 0.12, '#e5930c', 0, 0.0, -0.98).b(0.6, 0.08, 0.5, W, 0, 0, 0.72).b(0.5, 0.06, 0.2, D, 0, 0.02, 0.5); for (const s of [-1, 1]) { k.b(0.05, 0.1, 0.1, S, s * 0.225, 0.24, -0.72).b(0.06, 0.05, 0.18, D, s * 0.225, 0.32, -0.72).b(0.12, 0.26, 0.12, '#ffb21f', s * 0.17, -0.34, 0.05).b(0.18, 0.08, 0.26, '#ffb21f', s * 0.17, -0.48, -0.02); }
  const fl = s => neu().b(1.0, 0.1, 0.72, B, s * 0.5, 0, 0).b(0.7, 0.08, 0.6, D, s * 1.25, 0, 0.05).b(0.4, 0.07, 0.16, W, s * 1.7, 0, -0.12).b(0.36, 0.07, 0.14, W, s * 1.66, 0, 0.08).b(0.3, 0.07, 0.14, W, s * 1.6, 0, 0.26);
  const g = new T.Group(), K = k.netz(KLOTZ), f = [-1, 1].map(s => { const n = fl(s).netz(KLOTZ); n.position.set(s * 0.26, 0.14, -0.05); n.s = s; return n; }); g.add(K, ...f); g.visible = false; return { g, schlag(t, q = 1) { f.forEach(n => { n.rotation.z = n.s * (0.15 + Math.sin(t * 13) * 0.65 * q); }); }, weg() { for (const n of [K, ...f]) n.geometry.dispose(); } };
}
export function reifen() { const b = neu(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.b(0.26, 0.17, 0.2, i % 2 ? '#ff4a5a' : W, Math.sin(a) * 0.42, 0, Math.cos(a) * 0.42, 0, a); } const n = b.netz(KLOTZ); n.visible = false; return n; }
