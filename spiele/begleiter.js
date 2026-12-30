/* Begleiter aus dem Shop: kleine Tiere und Wesen, die neben der Figur laufen oder fliegen. Kennungen wie „be“ in regeln/shop.js.
   Maße in Pixeln vom Boden aus, vorn ist -z. Jeder besteht aus höchstens neun Netzen und nur aus Aussehen: Er tut nichts im Spiel. */
import * as T from '../vendor/three.js';
import { Haut, dunkel, hell } from './modelle.js';

const P = 0.03, S = Math.sin, S2 = [-1, 1], K = '#10131c';
const welle = (t, dauer, a, b) => { const q = t % dauer; return q > a && q < b ? S((q - a) / (b - a) * Math.PI) : 0; };
const fell = (a, b = dunkel(a, 0.84), c = hell(a, 0.07)) => (s, u, v) => (s === 'u' ? b : (u * 5 + v * 3) % 7 === 0 ? b : (u * 3 + v * 5) % 11 === 0 ? c : a);
/* Zwei Augen auf der Vorderseite, ab = Abstand vom Rand, y = Zeile, g = Höhe */
const augen = (W, ab, y, iris, g = 2) => (s, u, v) => { const m = Math.min(u, W - 1 - u) - ab; return s !== 'v' || m < 0 || m > 1 || v < y || v >= y + g ? null : v === y && u % 2 === (ab + (u < W / 2 ? 0 : W - 1)) % 2 ? '#ffffff' : m === 1 || !iris ? K : iris; };
/* Bild aus Zeichen, nur vorn und hinten */
const tafel = (b, f) => (s, u, v) => { const c = s === 'v' ? b[v][u] : s === 'h' ? b[v][b[v].length - 1 - u] : '.'; return c === '.' ? null : f[c]; };

/* Sammelt Klötze zu Teilen, jedes Teil hat seinen Drehpunkt */
function werk(saat) {
  const h = new Haut(saat, 320), g = new T.Group();
  const q = (w, k, d, mal, x = 0, y = 0, z = 0, dreh, licht) => { h.q(w, k, d, mal, x * P, y * P, z * P, { px: P, ...(dreh ? { quat: dreh } : {}), ...(licht ? { licht: true } : {}) }); return q; };
  const teil = (x, y, z, wo = g) => { const t = new T.Group(); t.add(h.g.length ? h.netz() : h.leuchten()); t.position.set(x * P, y * P, z * P); wo.add(t); return t; };
  return { q, teil, g };
}
/* Lid: liegt über den Augen und ist nur beim Blinzeln zu sehen */
function lid(w, W, ab, y0, z, g, farbe, kopf) { w.q(W, g, 0.6, (s, u) => { const m = Math.min(u, W - 1 - u) - ab; return m < 0 || m > 1 ? null : farbe; }, 0, y0, z); const l = w.teil(0, 0, 0, kopf); l.visible = false; return t => { l.visible = (t + W) % 3.7 < 0.13 || t % 9.1 < 0.11; }; }

/* Vierbeiner: Katze, Hund, Fuchs, Einhorn */
function vierbeiner(saat, o) {
  const w = werk(saat), { q, teil, g } = w, F = fell(o.fell), B = o.bauch || hell(o.fell, 0.5), hoch = o.bein || 4, y0 = hoch + 3;
  q(7, 6, 11, (s, u, v) => (s === 'u' || v === 5 && s !== 'o' ? B : F(s, u, v)), 0, y0, 0); if (o.brust) q(5, 5, 2, o.brust, 0, y0 + 0.4, -5.8); o.rumpf?.(q, y0); teil(0, 0, 0);
  const beine = [-1, 1].map(p => { for (const [s, z] of [[p, -3.8], [-p, 3.8]]) q(2.4, hoch, 2.4, (a, u, v) => (v >= hoch - (o.socken || 1) || a === 'u' ? o.pfote : F(a, u, v)), s * 2.2, hoch / 2, z); return teil(0, 0, 0); });
  const auge = augen(9, 1, 2, o.auge); q(9, 7, 7, (s, u, v) => auge(s, u, v) || (o.gesicht?.(s, u, v)) || F(s, u, v), 0, 2.5, -2); o.kopf(q, F); const kopf = teil(0, y0 + 2.6, -5), blinzeln = lid(w, 9, 1, 3, -5.35, 2, dunkel(o.fell, 0.9), kopf);
  o.schwanz(q, F); const schwanz = teil(0, y0 + 2, 5);
  return { g, bewege(t, geht) { const l = S(t * 11) * geht; beine.forEach((b, i) => { b.position.z = (i ? l : -l) * 1.6 * P; b.position.y = Math.max(0, i ? l : -l) * 1.2 * P; }); kopf.rotation.set(S(t * 1.3) * 0.05 - welle(t, 7, 3, 4.4) * 0.25, S(t * 0.7) * 0.35, welle(t, 8, 5, 6.4) * 0.28); schwanz.rotation.set(o.steil || 0, S(t * (o.wedelt || 3)) * 0.5, 0); blinzeln(t); } };
}
/* Affen: hocken, winken und kratzen sich */
function affe(saat, o) {
  const w = werk(saat), { q, teil, g } = w, F = fell(o.fell), H = o.haut, b = o.breit || 0;
  q(7 + b, 8, 6 + b / 2, (s, u, v) => (s === 'v' && u > 1 && u < 5 + b && v > 1 ? o.bauch || H : F(s, u, v)), 0, 6.6, 0); for (const s of S2) { q(3.4, 3.4, 6, F, s * (3.4 + b / 2), 2.6, -1.6); q(3, 1.6, 4, H, s * (3.6 + b / 2), 0.8, -4); } o.rumpf?.(q); teil(0, 0, 0);
  const auge = augen(9, 1, 3, o.auge); q(9, 8, 7, (s, u, v) => { const m = Math.min(u, 8 - u); return auge(s, u, v) || (s === 'v' && (v > 1 && v < 6 && m > 0 && !(v === 2 && m === 4) || v > 5 && m > 1) ? H : F(s, u, v)); }, 0, 4, 0);
  q(5, 3, 2, (s, u, v) => (s === 'v' && v === 0 && (u === 1 || u === 3) || s === 'v' && v === 2 && u > 0 && u < 4 ? dunkel(H, 0.45) : hell(H, 0.12)), 0, 1.6, -4.2); for (const s of S2) { q(2, 4, 2, F, s * 5.3, 4.4, 0.4); q(1.2, 2, 1, H, s * 5.4, 4.4, -0.8); } o.kopf?.(q, F);
  const kopf = teil(0, 10.4, -0.4), blinzeln = lid(w, 9, 1, 4, -3.35, 2, dunkel(H, 0.86), kopf), lang = o.arm || 8;
  const arme = S2.map(s => { q(2.6, lang, 2.6, (a, u, v) => (a === 'u' || v >= lang - 2 ? H : F(a, u, v)), s * 0.8, -lang / 2 + 1, 0); return teil(s * (4 + b / 2), 9.4, 0); });
  let schwanz = null; if (!o.ohneSchwanz) { q(1.6, 1.6, 6, F, 0, 0, 3); q(1.6, 7, 1.6, F, 0, 3, 6); q(1.6, 1.6, 4, F, 0, 6.6, 4.6); q(1.6, 3, 1.6, o.spitze || F, 0, 5.6, 2.8); schwanz = teil(0, 3.4, 2.6); }
  return { g, bewege(t, geht) { const wink = welle(t, 6, 2.4, 4.6), kratz = welle(t, 9, 6, 7.8); arme.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set((i ? 1 : -1) * S(t * 11) * geht * 0.5, 0, s * (0.12 + (i ? kratz * 2.3 + kratz * S(t * 16) * 0.16 : wink * 2.5 + wink * S(t * 12) * 0.3))); }); kopf.rotation.set(S(t * 1.6) * 0.05, S(t * 0.8) * 0.3, kratz * 0.25 - wink * 0.15); if (schwanz) schwanz.rotation.set(S(t * 1.2) * 0.1, S(t * 2) * 0.4, 0); blinzeln(t); } };
}
const SCHWINGE = ['....KK...', '..KKFFK..', '.KFFFFFK.', 'KFFLFFLFK', 'KFLFKFLKK', 'KLFK.KK.K', '.KK......'], GEFIEDER = ['..FFFF...', '.FFLLFFF.', 'FFLLFFFFF', 'FLLFFFFKF', '.FFFKFKFK', '..FKFKFK.', '...KFK...'];
/* Zwei Flügel mit Drehpunkt am Rücken */
function schwingen({ q, teil }, bild, f, y, z, licht) { return S2.map(s => { const b = s > 0 ? bild : bild.map(r => [...r].reverse().join('')); q(9, 7, 1, tafel(b.map(r => [...r].reverse().join('')), f), s * 4.6, 2, 0, null, licht); const t = teil(s * 3, y, z); t.s = s; return t; }); }
const schlagen = (fl, t, tempo = 9, k = 0.6) => fl.forEach(w => { w.rotation.set(0, -w.s * 0.45, w.s * (S(t * tempo) * k + 0.25)); });
/* Kleine Drachen: schweben, der Feuerdrache spuckt ab und zu Feuer */
function drache(saat, o) {
  const w = werk(saat), { q, teil, g } = w, D = dunkel(o.fell, 0.7), L = hell(o.fell, 0.3), F = (s, u, v) => ((u + (v % 2) * 2) % 4 === 0 ? D : (u * 3 + v) % 7 === 0 ? L : o.fell), Z = o.zacken;
  q(7, 8, 7, (s, u, v) => (s === 'v' && u > 1 && u < 5 ? (v % 2 ? o.bauch : dunkel(o.bauch, 0.84)) : F(s, u, v)), 0, 7, 0); for (const s of S2) { q(3, 4, 4, F, s * 2.8, 2.8, -0.6); q(3, 1, 2, '#fff0c8', s * 2.8, 1, -2.8); q(2, 4, 2, F, s * 4, 7.6, -3, [0.7, 0, 0]); } for (let i = 0; i < 3; i++) q(1, 2, 2, Z, 0, 10 - i * 2.6, 4.2, [0.5, 0, 0], o.glut); teil(0, 0, 0);
  const auge = augen(9, 1, 2, o.auge); q(9, 7, 7, (s, u, v) => auge(s, u, v) || F(s, u, v), 0, 3.4, -1); q(6, 3, 4, (s, u, v) => (s === 'v' && v === 0 && (u === 1 || u === 4) ? K : s !== 'o' && v === 2 ? o.bauch : F(s, u, v)), 0, 1.9, -6); for (const s of S2) { q(1.6, 4, 1.6, '#fff0c8', s * 3, 8, 1.4, [0.5, 0, -s * 0.2]); q(3, 2, 1, D, s * 5.4, 4.4, 1, [0, 0, s * 0.5]); } q(1, 2, 2, Z, 0, 7.4, -2, null, o.glut); q(1, 2, 2, Z, 0, 7.2, 1, null, o.glut);
  const kopf = teil(0, 10.4, -1), blinzeln = lid(w, 9, 1, 3.9, -4.35, 2, D, kopf), fl = schwingen(w, SCHWINGE, { K: D, F: o.haut, L: hell(o.haut, 0.35) }, 8.6, 3, o.glas);
  q(3, 3, 5, F, 0, 0, 2); q(2, 2, 5, F, 0, 1, 6, [-0.3, 0, 0]); q(3.4, 3.4, 1.4, Z, 0, 2.6, 9, [0.4, 0, 0.78], o.glut); const schwanz = teil(0, 4.6, 3); let feuer = null;
  if (o.feuer) { [[1.6, 2, '#fff6b0'], [2.6, 4, '#ffe04a'], [3.6, 6.4, '#ffa01c'], [4.4, 9, '#ff5a14'], [3, 11.6, '#d8200c']].forEach(([b, z, f], i) => q(b, b, 2.4, f, S(i * 2.1) * 0.4, S(i * 3) * 0.4, -z, [0, 0, i * 0.4], true)); for (let i = 0; i < 6; i++) q(1, 1, 1, i % 2 ? '#ffd23a' : '#ff7a1c', S(i * 2.4) * 2.6, Math.cos(i * 2.4) * 2.6, -5 - i * 1.5, null, true); feuer = teil(0, 1.4, -8, kopf); feuer.visible = false; }
  return { g, luft: true, bewege(t) { const f = feuer ? welle(t, 6, 2, 3.8) : 0; schlagen(fl, t); kopf.rotation.set(S(t * 1.2) * 0.07 - f * 0.05, S(t * 0.8) * 0.3 * (1 - f), welle(t, 8, 5, 6.5) * 0.25); schwanz.rotation.set(S(t * 2) * 0.2, S(t * 1.7) * 0.45, 0); if (feuer) { feuer.visible = f > 0.05; feuer.scale.set(0.7 + f * 0.4 + S(t * 31) * 0.1, 0.7 + f * 0.4 + S(t * 27) * 0.1, f * (1 + S(t * 23) * 0.12) + 0.001); feuer.rotation.z = t * 4; } g.rotation.y = f * 0.6; blinzeln(t); } };
}
/* Vögel: Eule und Phönix fliegen */
function vogelart(saat, o) {
  const w = werk(saat), { q, teil, g } = w, F = fell(o.fell);
  q(7, 8, 7, (s, u, v) => (s === 'v' && u > 0 && u < 6 && v > 1 ? ((u + v) % 3 === 0 ? dunkel(o.bauch, 0.8) : o.bauch) : F(s, u, v)), 0, 6, 0); for (const s of S2) q(2, 1.4, 3, o.fuss, s * 1.8, 1.3, -1); o.rumpf?.(q); teil(0, 0, 0);
  const W = 9, auge = augen(W, 1, 2, o.auge, o.gross || 2); q(W, 7, 7, (s, u, v) => auge(s, u, v) || (s === 'v' && o.brille && v > 0 && v < 6 && Math.min(u, 8 - u) < 4 ? o.brille : F(s, u, v)), 0, 3, 0); q(2, 2.4, 2, o.schnabel, 0, 1.8, -4.2); o.kopf(q, F);
  const kopf = teil(0, 9.6, -0.6), blinzeln = lid(w, W, 1, o.gross ? 3 : 3.5, -3.35, o.gross || 2, dunkel(o.fell, 0.85), kopf), fl = schwingen(w, GEFIEDER, { K: dunkel(o.fluegel, 0.7), F: o.fluegel, L: o.fluegel2 }, 7, 1, o.glut); o.schwanz?.(q); const schwanz = o.schwanz ? teil(0, 4, 3) : null;
  return { g, luft: true, bewege(t) { schlagen(fl, t, 8, 0.7); kopf.rotation.set(0, S(t * 0.7) * (o.dreht || 0.35), welle(t, 7, 4, 5.6) * 0.4); if (schwanz) schwanz.rotation.set(-0.5 + S(t * 3) * 0.12, S(t * 2.1) * 0.2, 0); blinzeln(t); } };
}
function pinguin() {
  const w = werk(41), { q, teil, g } = w, F = fell('#2a3550'); q(8, 10, 7, (s, u, v) => (s === 'v' && u > 0 && u < 7 && v > 0 ? '#f6f8fb' : F(s, u, v)), 0, 6.4, 0); for (const s of S2) q(3, 1.4, 4, '#ff9a2a', s * 2.2, 0.8, -1.4); q(9, 2, 8, (s, u) => (u % 3 ? '#e0344a' : '#ffffff'), 0, 11, 0); q(2, 5, 1, '#e0344a', 2.6, 8.4, -4.2); teil(0, 0, 0);
  const a = augen(9, 1, 2, ''); q(9, 7, 7, (s, u, v) => a(s, u, v) || (s === 'v' && v > 1 && Math.abs(u - 4) > 0 ? '#f6f8fb' : F(s, u, v)), 0, 3.4, 0); q(3, 1.6, 2.4, '#ff9a2a', 0, 2.2, -4.4); const kopf = teil(0, 11.6, 0), bl = lid(w, 9, 1, 3.9, -3.35, 2, '#cfd6e2', kopf); const fl = S2.map(s => { q(1.4, 7, 4, F, s * 0.6, -3, 0); const t = teil(s * 4.2, 10, 0); t.s = s; return t; });
  return { g, bewege(t, geht) { g.rotation.z = S(t * 9) * 0.12 * geht + S(t * 1.4) * 0.03; const k = welle(t, 5, 2, 3.4); fl.forEach(f => { f.rotation.z = f.s * (0.2 + k * (0.9 + S(t * 20) * 0.4)); }); kopf.rotation.set(-k * 0.2, S(t * 0.8) * 0.4, 0); bl(t); } };
}
function geist() {
  const w = werk(43), { q, teil, g } = w, a = augen(10, 2, 4, '', 3), F = (s, u, v) => ((u * 3 + v * 5) % 9 === 0 ? '#c9dcff' : v > 9 ? '#d9e6ff' : '#f4f8ff');
  q(10, 12, 8, (s, u, v) => a(s, u, v) || (s === 'v' && v === 8 && u > 3 && u < 6 ? '#5a4a8a' : s === 'v' && v === 7 && (u === 1 || u === 8) ? '#ffb3d0' : s !== 'o' && v === 11 && u % 3 === 1 ? null : F(s, u, v)), 0, 9, 0, null, true); q(8, 2, 6, F, 0, 15.6, 0, null, true); const leib = teil(0, 0, 0); const arme = S2.map(s => { q(3, 2.4, 2.4, '#e6efff', s * 1.6, 0, 0, null, true); return teil(s * 5, 8.6, -1); });
  return { g, luft: true, bewege(t) { leib.scale.set(1 + S(t * 2.4) * 0.03, 1 - S(t * 2.4) * 0.05, 1); g.rotation.y = S(t * 0.6) * 0.4; arme.forEach((x, i) => { x.rotation.z = (i ? 1 : -1) * (0.3 + welle(t, 6, 2, 4) * 1.1 + S(t * 3) * 0.1); }); } };
}
function roboter() {
  const w = werk(47), { q, teil, g } = w, M = (s, u, v) => ((u + v * 3) % 8 === 0 ? '#f4f8fc' : v === 0 ? '#e2e9f1' : '#aab6c6'); q(8, 6, 6, M, 0, 6, 0); q(4, 3, 1, (s, u, v) => ['#ff4d5e', '#ffd33d', '#3fe08a', '#3fc8ff'][(u + v) % 4], 0, 6.4, -3.3, null, true); q(5, 2, 4, '#4a5568', 0, 2.4, 0); q(3, 2, 3, '#4fd8ff', 0, 0.8, 0, null, true); teil(0, 0, 0);
  q(11, 8, 8, M, 0, 4.6, 0); q(9, 6, 1, '#101c30', 0, 4.6, -4); q(9, 6, 0.6, (s, u, v) => (s !== 'v' ? null : (v === 1 || v === 2) && (u === 1 || u === 2 || u === 6 || u === 7) || v === 4 && u > 2 && u < 6 || v === 3 && (u === 2 || u === 6) ? '#5ffbe0' : null), 0, 4.6, -4.7, null, true); for (const s of S2) q(1.6, 3, 3, '#ff9a2a', s * 6, 4.6, 0); q(1, 4, 1, '#4a5568', 0, 10, 0); q(2, 2, 2, '#ff4d5e', 0, 12.6, 0, null, true); const kopf = teil(0, 9, 0);
  const arme = S2.map(s => { q(2, 5, 2, (a, u, v) => (v > 3 ? '#ff9a2a' : '#8693a6'), s * 0.8, -2, 0); return teil(s * 4.6, 7.4, 0); });
  return { g, luft: true, bewege(t) { kopf.rotation.set(0, S(t * 0.9) * 0.5, welle(t, 6, 3, 4) * 0.3); arme.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.15 + (i ? welle(t, 7, 4, 6) * 2.4 : 0)); }); } };
}
const spitz = (f, innen) => q => { for (const s of S2) { q(3, 3, 1.6, f, s * 3, 7, -1); q(1.4, 2, 1.6, f, s * 3.6, 9, -1); q(1.4, 1.6, 0.6, innen, s * 3, 6.9, -2); } }, schnauze = (f, nase = K) => q => { q(4, 3, 2, (s, u, v) => (s === 'v' && v === 0 && u > 0 && u < 3 ? nase : f), 0, 1, -6.2); };
const BUNT = ['#ff5a7a', '#ffa03a', '#ffe04a', '#5fd870', '#4fb4ff', '#a86aff'];
const ARTEN = {
  katze: () => vierbeiner(11, { fell: '#e8963a', pfote: '#fff6ea', brust: '#fff6ea', auge: '#4fd06a', wedelt: 2, steil: -0.2, gesicht: (s, u, v) => (s === 'o' && u % 3 === 1 || s === 'v' && v === 0 && u % 2 === 0 ? '#b8661c' : null), kopf(q) { spitz('#e8963a', '#ffb3c4')(q); q(4, 2, 1, '#fff6ea', 0, 0.6, -5.8); q(1.4, 1, 0.8, '#ff7f9a', 0, 1.6, -6.2); for (const s of S2) q(3, 0.5, 0.5, '#ffffff', s * 4.6, 0.8, -5.8); }, schwanz(q, F) { q(1.8, 1.8, 4, F, 0, 0, 1.6); q(1.8, 8, 1.8, (s, u, v) => (v < 2 ? '#fff6ea' : v % 3 === 0 ? '#b8661c' : '#e8963a'), 0, 3.6, 4.2); } }),
  hund: () => vierbeiner(12, { fell: '#b9793f', bauch: '#f4e6cf', pfote: '#f4e6cf', brust: '#f4e6cf', auge: '', wedelt: 13, gesicht: (s, u, v) => (s === 'v' && u > 2 && u < 6 ? '#f4e6cf' : null), kopf(q) { schnauze('#f4e6cf')(q); for (const s of S2) q(2, 6, 4, '#7a4a26', s * 5.2, 2.6, -1.6, [0, 0, s * 0.16]); q(2, 2, 1, '#ff6f86', 0, -0.9, -6.4); }, rumpf(q, y) { q(8, 2, 1.6, '#d8283c', 0, y + 2.6, -5.8); q(1.6, 1.6, 1, '#ffd33d', 0, y + 1, -7); }, schwanz(q, F) { q(2, 2, 3, F, 0, 0, 1); q(2, 5, 2, (s, u, v) => (v < 2 ? '#f4e6cf' : '#b9793f'), 0, 2, 2.8); } }),
  fuchs: () => vierbeiner(13, { fell: '#e0601c', bauch: '#fff4e6', pfote: '#33211c', socken: 3, brust: '#fff4e6', auge: '#ffb02a', wedelt: 2.4, steil: 0.35, gesicht: (s, u, v) => (s === 'v' && v > 3 && Math.abs(u - 4) > 1 ? '#fff4e6' : null), kopf(q) { spitz((s, u, v) => (v === 0 ? '#33211c' : '#e0601c'), '#fff4e6')(q); schnauze('#fff4e6')(q); }, schwanz(q, F) { q(3, 3, 3, F, 0, 0, 1); q(5, 5, 6, F, 0, 0, 5); q(4, 4, 3, '#fff4e6', 0, 0, 9); } }),
  einhorn: () => vierbeiner(14, { fell: '#fbf6ff', bauch: '#e9ddff', pfote: '#ffcf4a', bein: 6, auge: '#a45cff', wedelt: 2, steil: 0.5, gesicht: (s, u, v) => (s === 'v' && v === 4 && (u === 0 || u === 8) ? '#ffb3d8' : null), kopf(q) { schnauze('#ffdff0', '#c78ab0')(q); for (const s of S2) q(2, 3, 1.6, '#fbf6ff', s * 3.4, 7.2, 0); for (let i = 0; i < 4; i++) q(2.4 - i * 0.5, 2.4, 2.4 - i * 0.5, i % 2 ? '#fff3b0' : '#ffd23a', 0, 7 + i * 2.2, -3 - i * 0.7, null, true); for (let i = 0; i < 6; i++) q(3, 3, 3, BUNT[i], (i % 2 - 0.5) * 1.2, 7 - i * 1.7, 1 + Math.min(i, 3) * 0.9); }, rumpf(q, y) { for (const s of S2) q(0.6, 3, 3, (a, u, v) => (u === 1 || v === 1 ? '#ffb3e0' : null), s * 3.8, y, 2); }, schwanz(q) { BUNT.forEach((f, i) => q(2.6, 2.6, 2.6, f, S(i) * 0.5, -i * 0.9, 1 + i * 1.3)); } }),
  affe: () => affe(21, { fell: '#7a4a28', haut: '#e8b98c', auge: '', kopf(q) { q(3, 2, 2, '#5c3519', 0, 8.6, -1); } }),
  kapuziner: () => affe(22, { fell: '#d8a03c', haut: '#fff2dc', auge: '', bauch: '#fff2dc', spitze: '#2a2024', kopf(q) { q(9.4, 2, 7.4, '#2a2024', 0, 8, 0); q(7, 1.4, 5, '#2a2024', 0, 9.4, 0); } }),
  gorilla: () => affe(23, { fell: '#3a3d4a', haut: '#6e6a78', bauch: '#7d7a88', auge: '#ffb02a', breit: 3, arm: 10, ohneSchwanz: true, kopf(q, F) { q(6, 2, 5, F, 0, 8.8, 0.6); q(8, 1.2, 1.2, '#2a2c36', 0, 6, -3.8); } }),
  goldaffe: () => affe(24, { fell: '#f2b81c', haut: '#fff0c0', auge: '#e0263a', spitze: '#ffffff', rumpf(q) { q(8, 1.6, 7, '#d0203c', 0, 3.6, 0); q(3, 3, 1, (s, u, v) => (u === 1 || v === 1 ? '#ff4d6a' : null), 0, 7.4, -3.5, null, true); }, kopf(q) { q(8, 1.6, 7, '#ffcf33', 0, 8.6, 0); for (const [x, z] of [[-3.4, -3], [0, -3.2], [3.4, -3], [-3.4, 3], [0, 3.2], [3.4, 3]]) { q(1.6, 2.6, 1.2, '#ffe56b', x, 10.4, z, null, true); q(1, 1, 1, x ? '#4fd8ff' : '#ff4d6a', x, 12, z, null, true); } } }),
  gruendrache: () => drache(31, { fell: '#3faa4c', bauch: '#ffe9a0', haut: '#8fdc6a', zacken: '#ffb02a', auge: '#ffd33d' }),
  eisdrache: () => drache(32, { fell: '#4a9fe0', bauch: '#eaf8ff', haut: '#a9e6ff', zacken: '#e6fbff', auge: '#ffffff', glut: true }),
  feuerdrache: () => drache(33, { fell: '#b81c1c', bauch: '#ffb63a', haut: '#ff7a1c', zacken: '#ffd23a', auge: '#ffe04a', glut: true, feuer: true }),
  kristalldrache: () => drache(34, { fell: '#7a4fe0', bauch: '#ffd6ff', haut: '#c9a6ff', zacken: '#ff9cf0', auge: '#7ffbff', glut: true, glas: true }),
  eule: () => vogelart(51, { fell: '#8a6240', bauch: '#f0dcb8', fuss: '#ffb02a', auge: '#ffb02a', gross: 3, brille: '#fff2d8', schnabel: '#ffb02a', fluegel: '#74502f', fluegel2: '#c79a66', dreht: 0.9, kopf(q, F) { for (const s of S2) q(2.4, 3, 2, F, s * 3.6, 7.2, -1, [0, 0, -s * 0.4]); } }),
  phoenix: () => vogelart(52, { fell: '#f0541c', bauch: '#ffc93a', fuss: '#ffcf33', auge: '#7ffbff', schnabel: '#ffe56b', fluegel: '#ff8a1c', fluegel2: '#ffe45a', glut: true, kopf(q) { [[-1.6, 9, '#ff7a1c'], [0, 10, '#ffe04a'], [1.6, 9, '#ff7a1c']].forEach(([x, y, f]) => q(1.4, 5, 1.4, f, x, y, 1, [0.35, 0, -x * 0.16], true)); }, schwanz(q) { [[-3, 12, '#ff5a14'], [0, 16, '#ffd23a'], [3, 12, '#ff5a14']].forEach(([x, l, f]) => { q(2, 1, l, (s, u, v) => ((v + u) % 4 === 0 ? '#ffe98a' : f), x, 0, l / 2, [0, x * 0.09, 0], true); q(3, 1.4, 3, '#fff0a0', x * 1.9, 0, l + 0.6, null, true); }); } }),
  pinguin, geist, roboter,
  panda: () => affe(61, { fell: '#f7f7f4', haut: '#f7f7f4', bauch: '#ffffff', auge: '', breit: 2, arm: 7, ohneSchwanz: true, rumpf(q) { for (const s of S2) q(3.8, 3.8, 6.4, '#23242c', s * 4.4, 2.6, -1.6); q(9.4, 2.4, 7.4, '#23242c', 0, 9.6, 0); }, kopf(q) { for (const s of S2) { q(3, 3, 2.4, '#23242c', s * 4, 8.6, 0); q(3, 3.6, 0.4, (a, u, v) => (v > 0 && v < 3 && u > 0 && u < 2 ? null : '#23242c'), s * 2.6, 4.4, -3.6); } q(2, 1.2, 1, K, 0, 2.6, -5.2); q(1, 8, 1, '#5fae3a', 3.4, 1.4, -5, [0, 0, 1.1]); q(3, 1.4, 1, '#7fd04f', 6.6, 3.2, -5); } })
};
/* Neuer Begleiter: { g, luft, bewege(t, geht) }; null, wenn es ihn nicht gibt */
export function begleiter(art) { return Object.hasOwn(ARTEN, art) ? ARTEN[art]() : null; }
/* Stellt ihn neben die Figur: am Boden mit kleinen Runden, in der Luft schwebend. ort = [x, z], hoehe nur für fliegende */
export function begleiten(b, t, [x, z], hoehe = 0.9) {
  const r = b.luft ? 0 : welle(t, 11, 7, 10.2), w = (t % 11 - 7) / 3.2 * Math.PI * 2, wo = b.halter; wo.position.set(x + (r ? S(w) * 0.1 : 0), b.luft ? hoehe + S(t * 1.9) * 0.05 : Math.abs(S(t * 11)) * 0.02 * r + welle(t, 5.3, 1, 1.5) * 0.09, z + (r ? (Math.cos(w) - 1) * 0.08 : 0)); wo.rotation.y = 0.18 + (r ? w : 0); b.bewege(t, r ? 1 : 0);
}
/* Begleiter im Spiel: läuft oder fliegt schräg hinter seiner Figur her. Reiner Schmuck, für Treffer zählt er nicht.
   art = Kennung, eltern = Szene. folge(t, dt, figur, sichtbar, kamera): figur ist die Group mit Ort und Drehung; weit weg wird er nicht gezeichnet.
   wo = [rechts, hinten, Flughöhe]; EGO = der eigene in der Ich-Sicht: läuft links unten voraus, weit unter dem Fadenkreuz. */
export const EGO = breit => [breit ? -1.25 : -0.72, -2.7, 0.55];
const AM_TV = !!globalThis.frameElement; // geteiltes Bild am Fernseher: Dort rechnet ein Gerät bis zu vier Bilder, deshalb ohne Begleiter
export function mitlaeufer(art, eltern) {
  const b = AM_TV ? null : begleiter(art); if (!b) return null; const g = new T.Group(); g.add(b.g); g.scale.setScalar(0.82); g.traverse(o => { o.castShadow = false; }); eltern.add(g); let da = false, lauf = 0;
  return { g, folge(t, dt, f, sichtbar, kamera, [re, hi, hoch] = [0.62, 0.5, 1.12]) {
    const p = f.position, w = f.rotation.y, c = Math.cos(w), s = S(w), x = p.x + c * re + s * hi, z = p.z - s * re + c * hi, o = g.position, weit = kamera && Math.hypot(kamera.position.x - p.x, kamera.position.z - p.z) > 32;
    g.visible = sichtbar && !weit; if (!g.visible) { da = false; return; }
    const y = p.y + (b.luft ? hoch + S(t * 1.9) * 0.05 : 0); if (!da || Math.hypot(x - o.x, z - o.z) > 4) { o.set(x, y, z); da = true; }
    const k = 1 - Math.exp(-dt * 9), dx = (x - o.x) * k, dz = (z - o.z) * k, tempo = Math.hypot(dx, dz) / (dt || 1); o.x += dx; o.z += dz; o.y += (y - o.y) * (1 - Math.exp(-dt * 14)); lauf += ((tempo > 0.5 ? 1 : 0) - lauf) * Math.min(1, dt * 8);
    const zu = tempo > 0.5 ? Math.atan2(-dx, -dz) : w, d = Math.atan2(S(zu - g.rotation.y), Math.cos(zu - g.rotation.y)); g.rotation.y += d * Math.min(1, dt * 8); b.bewege(t, lauf); b.g.position.y = b.luft ? 0 : Math.abs(S(t * 11)) * 0.05 * lauf;
  } };
}
/* Höchster Punkt des Kopfes mit Frisur und Hut */
export function scheitel(m) { let y = 0; m.g.updateMatrixWorld(true); m.k.traverse(o => { if (!o.geometry) return; o.geometry.computeBoundingBox(); y = Math.max(y, o.geometry.boundingBox.max.y + o.matrixWorld.elements[13]); }); return y - m.g.position.y; }
/* Namensschild höher hängen, wenn Hut oder Frisur hineinragen */
export function hutfrei(schild, m, aus) { if (!aus) return; schild.position.y = Math.max(schild.position.y, scheitel(m) + 0.24); }
