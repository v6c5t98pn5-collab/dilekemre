/* Die drei Wolfsburgen: Obst mit Augen, Gegenstände, Geschosse, Käfig und der schwarze Wolf Gandon. Alles selbst modelliert; vorn ist -z, ein Feld ist eine Einheit. */
import * as T from '../vendor/three.js';
import { Bau, zufall } from './modelle.js';
import { gundi, hase } from './hasenmodelle.js';
import { krieger, rabe } from './sirtofigur.js';

export const GLATT = new T.MeshLambertMaterial({ vertexColors: true }), LEUCHT = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
export const EISIG = new T.MeshLambertMaterial({ color: '#a8e4ff', emissive: '#2a7fb8', emissiveIntensity: 0.4, transparent: true, opacity: 0.55 });
/* Baukasten mit runden Formen dazu: r = Kugel (gestreckt), kg = Kegel oder Rohr, q = Quader mit runden Kanten */
export class Form extends Bau {
  constructor() { super(0.05); }
  r(r, f, x, y, z, sx = 1, sy = 1, sz = 1, fein = 14) { const g = new T.SphereGeometry(r, fein, Math.round(fein * 0.7)); g.scale(sx, sy, sz); return this.geo(g, f, x, y, z); }
  kg(r1, r2, h, f, x, y, z, rx = 0, ry = 0, rz = 0, n = 12) { return this.geo(new T.CylinderGeometry(r1, r2, h, n), f, x, y, z, rx, ry, rz); }
  q(w, h, d, f, x, y, z, e = 0.08) { return this.geo(new T.RoundedBoxGeometry(w, h, d, 2, Math.min(e, w / 2.1, h / 2.1, d / 2.1)), f, x, y, z); }
  o(r, d, f, x, y, z, rx = 0, ry = 0, rz = 0) { return this.geo(new T.TorusGeometry(r, d, 8, 20), f, x, y, z, rx, ry, rz); }
  fertig(m = GLATT) { return this.netz(m); }
}
/* Weicher runder Lichtschein */
let lichtT = null; export function weichesLicht() { return lichtT ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), v = x.createRadialGradient(64, 64, 4, 64, 64, 64); v.addColorStop(0, '#ffffff'); v.addColorStop(0.45, '#ffffff66'); v.addColorStop(1, '#ffffff00'); x.fillStyle = v; x.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })(); }
const gruppe = (...k) => { const g = new T.Group(); g.add(...k); return g; }, an = (o, x, y, z) => { o.position.set(x, y, z); return o; };
/* Freche Augen: böse = schräge Brauen */
function augen(b, x, y, z, r, brau = '#2a1420', schraeg = 0.45) { for (const s of [-1, 1]) { b.r(r, '#ffffff', s * x, y, z, 1, 1.25, 0.6).r(r * 0.52, '#1a1220', s * x * 0.86, y - r * 0.1, z - r * 0.5, 1, 1.25, 0.5).r(r * 0.18, '#ffffff', s * x * 0.86 - r * 0.15, y + r * 0.25, z - r * 0.78); if (brau) b.b(r * 1.7, r * 0.42, r * 0.5, brau, s * x, y + r * 1.32, z - r * 0.25, 0, 0, s * schraeg); } return b; }
const mund = (b, y, z, w) => b.b(w, w * 0.32, 0.04, '#4a1020', 0, y, z).b(w * 0.22, w * 0.2, 0.05, '#fffdf0', -w * 0.24, y + w * 0.07, z - 0.01).b(w * 0.22, w * 0.2, 0.05, '#fffdf0', w * 0.24, y + w * 0.07, z - 0.01);
const fuesse = (b, x, f) => { for (const s of [-1, 1]) b.r(0.12, f, s * x, 0.07, -0.04, 1, 0.6, 1.5); return b; };
const OBST = {
  erdbeere() { const b = new Form(), z = zufall(5); b.r(0.36, '#ef2f45', 0, 0.5, 0, 1, 1.05, 0.95).kg(0.3, 0.1, 0.3, '#e0263c', 0, 0.24, 0); for (let i = 0; i < 22; i++) { const a = i * 2.4, y = 0.24 + z() * 0.42, r = Math.sqrt(Math.max(0, 1 - ((y - 0.5) / 0.38) ** 2)) * 0.36; if (Math.cos(a) < -0.35 && y > 0.4) continue; b.r(0.025, '#ffe07a', Math.sin(a) * r, y, Math.cos(a) * r, 1, 1.5, 1, 6); } for (let i = 0; i < 6; i++) b.r(0.13, i % 2 ? '#3fa644' : '#58c25a', Math.sin(i * 1.05) * 0.17, 0.85, Math.cos(i * 1.05) * 0.17, 1, 0.35, 1, 8); b.kg(0.03, 0.04, 0.14, '#2f8038', 0, 0.94, 0); return fuesse(mund(augen(b, 0.13, 0.58, -0.3, 0.1), 0.4, -0.355, 0.17), 0.16, '#8c1424'); },
  zitrone() { const b = new Form(); b.r(0.36, '#ffdf2e', 0, 0.5, 0, 1, 1.12, 1).kg(0.04, 0.14, 0.14, '#f2c81a', 0, 0.94, 0).r(0.12, '#4fb04a', 0.13, 0.98, 0, 1.5, 0.35, 0.8, 8); return fuesse(mund(augen(b, 0.13, 0.6, -0.31, 0.1, '#7a5a00', 0.55), 0.38, -0.33, 0.18), 0.16, '#b98a08'); },
  melone() { const b = new Form(); b.r(0.6, '#2f9a48', 0, 0.62, 0, 1.05, 0.96, 1.02, 20); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; if (i === 5) continue; b.o(0.597, 0.035, '#125a2c', 0, 0.62, 0, 0, a, 0); if (i > 3) break; } b.kg(0.03, 0.05, 0.2, '#6b8a2a', 0.04, 1.25, 0, 0, 0, 0.4); return fuesse(mund(augen(b, 0.21, 0.76, -0.55, 0.15, '#0b3a1c', 0.5), 0.46, -0.6, 0.34), 0.28, '#0f4a26'); },
  ananas() { const b = new Form(), z = zufall(9); b.r(0.4, '#f0a020', 0, 0.55, 0, 0.98, 1.35, 0.98, 16); for (let i = 0; i < 34; i++) { const a = i * 2.4, y = 0.16 + (i / 34) * 0.8, r = Math.sqrt(Math.max(0, 1 - ((y - 0.55) / 0.54) ** 2)) * 0.39; if (Math.cos(a) < -0.45 && y > 0.4 && y < 0.88) continue; b.kg(0, 0.05, 0.09, '#b86a10', Math.sin(a) * r, y, Math.cos(a) * r, Math.cos(a) * 1.5, 0, -Math.sin(a) * 1.5, 5); } for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.05 + (i % 4) * 0.045; b.kg(0, 0.075, 0.42 + z() * 0.2, i % 2 ? '#2f8a3c' : '#46b04e', Math.sin(a) * r, 1.18, Math.cos(a) * r, Math.cos(a) * r * 3, 0, -Math.sin(a) * r * 3, 5); } return fuesse(mund(augen(b, 0.14, 0.68, -0.34, 0.11, '#5a2a00', 0.6), 0.45, -0.39, 0.2), 0.18, '#8a4c0a'); },
  kirsche() { const b = new Form(); for (const s of [-1, 1]) { b.r(0.27, s < 0 ? '#c8102e' : '#e02240', s * 0.25, 0.32, 0, 1, 1, 1).kg(0.022, 0.022, 0.6, '#4a7a2a', s * 0.13, 0.78, 0, 0, 0, s * 0.4, 6).r(0.05, '#ff9aaa', s * 0.25 - 0.1, 0.46, -0.17); augen(b, 0, 0.34, -0.24, 0.001, null); b.r(0.085, '#ffffff', s * 0.24, 0.36, -0.23, 1, 1.2, 0.6).r(0.045, '#1a1220', s * 0.22, 0.35, -0.28, 1, 1.2, 0.5).b(0.17, 0.04, 0.05, '#4a0614', s * 0.24, 0.48, -0.22, 0, 0, s * 0.5); } return b; },
  banane() { const b = new Form(); for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.225; b.r(0.19 - Math.abs(i - 4) * 0.014, i % 8 === 0 ? '#6a4a1a' : '#ffd92e', -0.55 + Math.cos(a) * 0.7, 0.56 + Math.sin(a) * 0.68, 0, 1, 1.1, 1, 10); } b.kg(0.05, 0.07, 0.16, '#7a5a20', -0.14, 1.18, 0); return mund(augen(b, 0.1, 0.68, -0.14, 0.095, '#6a4a00', 0.5).r(0.001, '#fff', 0, 0, 0), 0.48, -0.19, 0.16); },
  drache() { const b = new Form(); b.r(0.42, '#e8307a', 0, 0.52, 0, 1, 1.15, 1, 16); for (let i = 0; i < 15; i++) { const a = i * 2.4, y = 0.2 + (i / 15) * 0.72, r = Math.sqrt(Math.max(0, 1 - ((y - 0.52) / 0.5) ** 2)) * 0.42; if (Math.cos(a) < -0.4 && y > 0.36 && y < 0.8) continue; b.kg(0, 0.08, 0.3, i % 2 ? '#8fd04a' : '#c8e85a', Math.sin(a) * (r + 0.06), y + 0.09, Math.cos(a) * (r + 0.06), Math.cos(a) * 0.8, 0, -Math.sin(a) * 0.8, 5); } for (let i = 0; i < 4; i++) b.kg(0, 0.07, 0.34, '#a6e055', (i - 1.5) * 0.12, 1.1, 0, 0, 0, -(i - 1.5) * 0.3, 5); augen(b, 0.15, 0.66, -0.36, 0.11, '#5a0a30', 0.6); b.r(0.12, '#5a0a24', 0, 0.38, -0.36, 1, 0.9, 0.6).r(0.07, '#ffb52e', 0, 0.38, -0.41, 1, 0.9, 0.5); return fuesse(b, 0.19, '#a81c56'); },
  traube() { const b = new Form(); [[0, 0.16, 0], [-0.13, 0.36, 0.05], [0.13, 0.36, 0.05], [0, 0.36, -0.12], [-0.24, 0.58, 0], [0, 0.6, -0.17], [0.24, 0.58, 0], [0, 0.58, 0.17], [-0.14, 0.78, 0], [0.14, 0.78, 0]].forEach(([x, y, z], i) => b.r(0.17, i % 2 ? '#6a35b8' : '#8048d0', x, y, z, 1, 1, 1, 10)); b.kg(0.03, 0.03, 0.26, '#6a4a22', 0, 1, 0).r(0.16, '#4fae4a', 0.12, 0.98, 0, 1.3, 0.3, 1, 8); return mund(augen(b, 0.13, 0.66, -0.3, 0.095, '#2a0f50', 0.55), 0.42, -0.29, 0.15); }
};
const lager = {}; const teil = (k, bau) => (lager[k] ||= bau()).clone();
export function obst(art) {
  const g = gruppe(teil('o_' + art, () => OBST[art]().fertig())); if (art === 'kirsche') { g.fl = [-1, 1].map(s => { const w = teil('blatt', () => new Form().r(0.24, '#4fc24a', 0.24, 0, 0, 1.3, 0.12, 0.7, 10).fertig()); w.position.set(0, 1.02, 0); w.rotation.y = s < 0 ? Math.PI : 0; w.s = s; g.add(w); return w; }); }
  const e = new T.Mesh(eisform(), EISIG); e.visible = false; const [w, h] = art === 'melone' ? [1.45, 1.35] : art === 'ananas' ? [1.05, 1.5] : [1.05, 1.18]; e.scale.set(w, h, w); e.position.y = h / 2; g.add(e); g.eis = e; return g;
}
let eisG = null; const eisform = () => (eisG ||= new T.RoundedBoxGeometry(1, 1, 1, 2, 0.12));

// ---- Gegenstände ----
const DING = {
  knoedel() { const b = new Form(); b.r(0.36, '#f3dcae', 0, 0.4, 0, 1.05, 0.95, 1.05, 16); for (let i = 0; i < 12; i++) b.r(0.05, i % 2 ? '#4f9a3c' : '#c98a4a', Math.sin(i * 2.4) * 0.33, 0.24 + i * 0.035, Math.cos(i * 2.4) * 0.33, 1, 1, 1, 6); b.r(0.2, '#9a4a1c', 0, 0.68, 0, 1.3, 0.35, 1.3, 10); return augen(b, 0.11, 0.44, -0.34, 0.075, null); }, // Kraftknödel mit Soße
  chili() { const b = new Form(); for (let i = 0; i < 8; i++) b.r(0.2 - i * 0.02, i < 6 ? '#f0281e' : '#ff7a1e', Math.sin(i * 0.28) * 0.18, 0.72 - i * 0.095, 0, 1, 1, 1, 10); b.kg(0.05, 0.16, 0.12, '#3f9a3a', 0, 0.88, 0).kg(0.025, 0.04, 0.18, '#2f7a2c', 0.02, 1, 0, 0, 0, -0.3); return augen(b, 0.09, 0.62, -0.17, 0.065, null); },
  eis() { const b = new Form(); b.kg(0.25, 0.03, 0.55, '#d9964a', 0, 0.3, 0); b.r(0.27, '#bfeaff', 0, 0.66, 0).r(0.2, '#ffffff', 0, 0.9, 0).r(0.08, '#4aa8ff', 0, 1.1, 0); return augen(b, 0.1, 0.7, -0.24, 0.065, null); },
  feder() { const b = new Form(); for (let i = 0; i < 9; i++) b.r(0.12, i % 2 ? '#4fb8ff' : '#7fd8ff', Math.sin(i * 0.25) * 0.12 - 0.05, 0.15 + i * 0.1, 0, 1.5 - Math.abs(i - 4) * 0.2, 0.7, 0.3, 8); b.stab([-0.1, 0, 0], [0.12, 1.05, 0], 0.025, '#ffffff', 0.012); b.r(0.1, '#ffe04a', 0.1, 1.08, 0, 1, 1.2, 0.4, 8); return b; }, // Wellensittichfeder
  tee() { const b = new Form(); b.kg(0.24, 0.17, 0.2, '#e8562a', 0, 0.62, 0).kg(0.17, 0.23, 0.36, '#d8401c', 0, 0.34, 0).kg(0.245, 0.24, 0.04, '#ffffff', 0, 0.74, 0).kg(0.38, 0.32, 0.05, '#ffffff', 0, 0.08, 0).o(0.33, 0.02, '#ffcf33', 0, 0.11, 0, Math.PI / 2); for (let i = 0; i < 5; i++) b.r(0.035, '#fff6b0', Math.sin(i * 2.4) * 0.12, 0.95 + i * 0.07, Math.cos(i * 2.4) * 0.1, 1, 1, 1, 6); return b; }, // Glitzertee im Tulpenglas
  herz() { const b = new Form(); b.r(0.24, '#ff3d6a', -0.17, 0.62, 0, 1, 1, 0.7).r(0.24, '#ff3d6a', 0.17, 0.62, 0, 1, 1, 0.7).kg(0.37, 0.02, 0.5, '#ff3d6a', 0, 0.34, 0, 0, 0, 0, 14).r(0.07, '#ffd0dc', -0.2, 0.72, -0.13); return augen(b, 0.1, 0.52, -0.22, 0.06, null); },
  moehre() { const b = new Form(); b.kg(0.24, 0.05, 0.8, '#ffb81e', 0, 0.42, 0); for (let i = 0; i < 4; i++) b.o(0.21 - i * 0.045, 0.012, '#e08a00', 0, 0.68 - i * 0.16, 0, Math.PI / 2); for (let i = 0; i < 5; i++) b.r(0.1, i % 2 ? '#ffe98a' : '#7fd04a', Math.sin(i * 1.26) * 0.1, 0.96, Math.cos(i * 1.26) * 0.1, 0.5, 1.7, 0.5, 8); return b; }
};
export function ding(art) { const m = teil('d_' + art, () => DING[art]().fertig(art === 'moehre' ? new T.MeshLambertMaterial({ vertexColors: true, emissive: '#c87800', emissiveIntensity: 0.45 }) : GLATT)); return gruppe(m); }

// ---- Geschosse ----
const SCHUSS = {
  chili: b => b.r(0.15, '#ff5a1e', 0, 0, 0).r(0.09, '#ffe04a', 0, 0.03, -0.07), eis: b => b.r(0.16, '#e8f8ff', 0, 0, 0).r(0.06, '#7fd0ff', 0.08, 0.08, -0.06), glut: b => b.r(0.22, '#ff3d8a', 0, 0, 0).r(0.13, '#ffe0a0', 0, 0, -0.1),
  welle: b => { for (let i = 0; i < 4; i++) b.kg(0, 0.17, 0.5 + (i % 2) * 0.3, i % 2 ? '#ffd9a0' : '#d8a060', (i - 1.5) * 0.2, 0.05, 0, 0, 0, (i - 1.5) * -0.15, 5); return b; }, zapfen: b => b.kg(0.16, 0, 0.6, '#aee8ff', 0, 0, 0, 0, 0, 0, 6).r(0.08, '#ffffff', 0, 0.2, 0),
  schnitt: b => b.b(0.1, 6, 0.1, '#ff2036', 0, 2.7, 0).b(0.04, 6.4, 0.14, '#ffffff', 0, 2.7, 0), kugel: b => b.r(0.32, '#7a2aff', 0, 0, 0).r(0.24, '#12081f', 0, 0, 0, 1.15, 1.15, 1.15).r(0.12, '#ff5ae0', 0, 0.02, -0.24)
};
export function schuss(art) { if (art === 'rabe') { const r = rabe(1.5); r.rabe = true; return r; } return gruppe(teil('s_' + art, () => SCHUSS[art](new Form()).fertig(LEUCHT))); }

// ---- Käfig mit Hase Yusuf, Schlüssel, Korb mit Wellensittichen ----
export function kaefig() {
  const b = new Form(); for (const y of [0.05, 1.65]) b.kg(0.85, 0.9, 0.12, '#4a4458', 0, y, 0, 0, 0, 0, 16); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; if (i === 9 || i === 10) continue; b.kg(0.035, 0.035, 1.6, '#8a84a0', Math.sin(a) * 0.78, 0.85, Math.cos(a) * 0.78, 0, 0, 0, 6); } b.o(0.16, 0.04, '#8a84a0', 0, 1.86, 0);
  const t = new Form(); for (const x of [-0.18, 0, 0.18]) t.kg(0.035, 0.035, 1.55, '#b8b2d0', x, 0, 0, 0, 0, 0, 6); for (const y of [-0.4, 0, 0.4]) t.q(0.26, 0.2, 0.12, '#ffcf33', 0, y, 0.08, 0.04); const tuer = an(t.fertig(), 0, 0.85, 0.78), h = hase(3); h.g.scale.setScalar(1.7); h.g.position.y = 0.1; h.g.rotation.y = Math.PI * 0.85; const g = gruppe(b.fertig(), tuer, h.g); return { g, tuer, h };
}
export function schluessel() { return new Form().o(0.2, 0.06, '#ffcf33', 0, 0.5, 0).kg(0.05, 0.05, 0.6, '#ffcf33', 0, 0.05, 0).b(0.2, 0.08, 0.08, '#ffcf33', 0.1, -0.18, 0).b(0.14, 0.08, 0.08, '#ffcf33', 0.08, -0.04, 0).fertig(new T.MeshLambertMaterial({ vertexColors: true, emissive: '#a87000', emissiveIntensity: 0.5 })); }
export function korb(voegel) { const b = new Form(); b.kg(0.52, 0.38, 0.5, '#b9793a', 0, 0.1, 0, 0, 0, 0, 14).o(0.52, 0.06, '#8a5522', 0, 0.35, 0, Math.PI / 2); for (const [x, z] of [[-0.4, 0], [0.4, 0]]) b.stab([x, 0.35, z], [x * 1.5, 1.9, z], 0.015, '#fff3d8', 0.015); const g = gruppe(b.fertig(), ...voegel); voegel.forEach((v, i) => { v.position.set(i ? 0.6 : -0.6, 1.95, 0); v.scale.setScalar(1.5); v.rotation.y = -Math.PI / 2 - 0.3; }); return g; }

// ---- Bosse ----
function schwaerzen(o) { // pechschwarz, nur ein Hauch Violett an den hellen Stellen
  const d = new T.Color('#050409'), h = new T.Color('#2a2140'), f = new T.Color(), m = new T.MeshLambertMaterial({ vertexColors: true, emissive: '#140c2c', emissiveIntensity: 0.9 });
  o.traverse(q => { if (!q.isMesh || !q.geometry.attributes.color) return; q.geometry = q.geometry.clone(); const c = q.geometry.attributes.color; for (let i = 0; i < c.count; i++) { const l = c.getX(i) * 0.3 + c.getY(i) * 0.6 + c.getZ(i) * 0.1; if (l > 0.82) f.set('#d8d0ea'); else f.copy(d).lerp(h, Math.min(1, l * 1.4)); c.setXYZ(i, f.r, f.g, f.b); } q.material = m; });
}
export function boss(art) {
  if (art === 'sirto') { const k = krieger(); k.kaefig.visible = false; k.bahn.visible = false; k.g.scale.setScalar(0.95); return { ...k, art, rumpf: k.leib, basis: k.leib.position.y }; }
  const q = gundi(); q.ak.visible = false; q.kippe.visible = false; q.g.scale.setScalar(1.12); if (art === 'gundi') return { ...q, art, rumpf: q.oben, basis: q.oben.position.y };
  q.klappe.visible = false; schwaerzen(q.g); q.g.scale.setScalar(1.36); const b = new Form(), z = zufall(13);
  for (let i = 0; i < 30; i++) { const a = z() * 6.28; b.kg(0, 0.11, 0.5 + z() * 0.35, i % 3 ? '#0a0712' : '#241a3c', Math.sin(a) * 0.55, 1.2 + z() * 0.3, 0.12 + Math.cos(a) * 0.35, Math.cos(a) * 0.9, 0, -Math.sin(a) * 1.1, 5); } for (let i = 0; i < 6; i++) b.kg(0, 0.12, 0.6, '#1a1230', 0, 1.1 - i * 0.18, 0.42, 1.9, 0, 0, 5); q.oben.add(b.fertig());
  const l = new Form(); for (const s of [-1, 1]) l.b(0.24, 0.13, 0.12, '#ffe9ff', s * 0.17, 0.2, -0.3, 0, 0, s * 0.35).b(0.32, 0.22, 0.1, '#e020ff', s * 0.17, 0.2, -0.268, 0, 0, s * 0.35); q.k.add(l.fertig(LEUCHT)); q.augen.forEach(a => { a.visible = false; });
  const s = schluessel(); s.scale.setScalar(0.8); s.position.set(0, 0.62, -0.52); q.oben.add(s); q.schluessel = s; const gl = new T.Mesh(new T.PlaneGeometry(5.4, 5.4), new T.MeshBasicMaterial({ map: weichesLicht(), color: '#a03cff', transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false })); gl.position.set(0, 1.6, 0); q.g.add(gl); q.schein = gl; return { ...q, art, rumpf: q.oben, basis: q.oben.position.y };
}
/* Haltung eines Bosses: w = Stand vom Server, l = Lauf 0…1 */
export function bossPose(B, w, zeit, dt, l) {
  const nah = (o, a, z, t = 12) => { o.rotation[a] += (z - o.rotation[a]) * Math.min(1, dt * t); }, t = w.tut, vor = t.endsWith('vor'), k = Math.min(1, w.t / 32); B.lauf = (B.lauf || 0) + dt * (t === 'renn' || t === 'hieb' ? 19 : 8) * l; const s = Math.sin(B.lauf); let a = [0.35 + s * 0.5 * l, 0.35 - s * 0.5 * l], ell = 0.5, beug = -0.12 - 0.12 * l, kopf = 0.05, maul = 0.12 + Math.sin(zeit * 2.2) * 0.05, seit = 0.12, duck = 0;
  if (t === 'rennvor') { a = [-0.9 * k, -0.9 * k]; beug = -0.75 * k; kopf = 0.6 * k; maul = 0.5; duck = 0.2; } else if (t === 'renn') { a = [1.4, 1.2]; beug = -0.8; kopf = 0.65; maul = 0.7; } else if (t === 'springvor' || t === 'tauchvor') { a = [-0.7, -0.7]; beug = -0.5; duck = 0.45 * k; } else if (t === 'spring' || t === 'weghops') { a = [2.7, 2.7]; ell = 0.3; beug = 0.1; maul = 0.7; }
  else if (t === 'hiebvor' || t === 'schnittvor') { a = [0.4, 2.8 * k]; beug = 0.18; maul = 0.5; } else if (t === 'hieb') { a = [-0.5, 0.7]; beug = -0.6; maul = 0.8; } else if (t === 'eisvor' || t === 'kugelvor') { a = [2.3 * k, 2.3 * k]; ell = 0.7; beug = 0.2 * k; maul = 0.6; } else if (['heulvor', 'regenvor', 'wut', 'auftritt', 'rabevor'].includes(t)) { a = [0.7, 0.7]; seit = 0.95; beug = 0.3; kopf = 0.75; maul = 0.85 + Math.sin(zeit * 40) * 0.06; } else if (t === 'benommen') { a = [0.2, 0.2]; ell = 0.2; beug = -0.5 + Math.sin(zeit * 5) * 0.08; kopf = -0.3; maul = 0.35; } else if (t === 'au') { a = [1.8, 1.8]; beug = -0.3; kopf = -0.5; duck = 0.35; } else if (t === 'tot') { a = [2.2, 2.2]; beug = 0.3; maul = 0.7; }
  B.arme.forEach((o, i) => { o.rotation.order = 'ZXY'; nah(o, 'x', a[i], vor ? 9 : 18); nah(o, 'z', (i ? 1 : -1) * seit); nah(o.u, 'x', ell); }); B.beine.forEach((o, i) => { nah(o, 'x', (i ? -1 : 1) * s * 0.85 * l + duck * 0.9, 20); nah(o.u, 'x', -duck * 1.5 - Math.max(0, (i ? 1 : -1) * Math.cos(B.lauf)) * 0.7 * l, 20); });
  nah(B.rumpf, 'x', beug); nah(B.k, 'x', kopf); nah(B.kiefer, 'x', -maul, 16); B.rumpf.position.y = B.basis - duck * 0.55 + Math.sin(zeit * 2.4) * 0.02; if (B.schweif) B.schweif.rotation.y = Math.sin(zeit * 3) * 0.4;
}
