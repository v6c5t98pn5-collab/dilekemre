/* Alles, was man im Shop anziehen kann, als Klötzchen. Kennungen wie in regeln/shop.js.
   Maße in Pixeln (PX in modelle.js). Kopfteile zählen von der Kopfmitte aus, alles andere vom Boden; vorn ist -z.
   mal(...) liefert die Farbe eines Pixels oder null für ein Loch. */
import { ding, lies } from '../regeln/shop.js';
import { PX, dunkel, hell } from './modelle.js';

const S2 = [-1, 1], mischen = (u, v, a, b, c) => ((u * 7 + v * 3) % 5 === 0 ? b : (u * 3 + v) % 7 === 0 ? c : a), mitte = (u, n) => Math.min(u, n - 1 - u);
/* Klotz mit Maßen und Ort in Pixeln */
const an = (h, y0 = 0) => (w, k, d, mal, x = 0, y = 0, z = 0, dreh, mehr) => h.q(w, k, d, mal, x * PX, (y + y0) * PX, z * PX, { ...(dreh ? { quat: dreh } : {}), ...mehr });
/* Bild aus Zeichen: Tafel nur vorn und hinten bemalt, Punkte sind Löcher */
const tafel = (bild, farben) => (s, u, v) => { const c = bild[v]?.[s === 'h' ? bild[v].length - 1 - u : u]; return s !== 'v' && s !== 'h' || !c || c === '.' ? null : farben[c]; };
const dick = (bild, farben) => (s, u, v) => { const n = bild[0].length, k = bild.length, c = s === 'v' ? bild[v][u] : s === 'h' ? bild[v][n - 1 - u] : s === 'o' ? bild[0][u] : s === 'u' ? bild[k - 1][u] : s === 'r' ? bild[v][n - 1] : bild[v][0]; return !c || c === '.' ? null : farben[c]; };

/* Aus Figur und Aussehen wird eine neue Beschreibung; ohne Änderung bleibt die alte */
const HERKUNFT = { dilek: ['jeans', 'ballerina'], emre: ['jeans', 'sneaker'], mira: ['stoff', 'turn'], leon: ['dirndl', 'haferl'], aylin: ['falten', 'turn'], kaan: ['umschlag', 'leinen'] };
export function form(f, id, text) {
  const L = lies(text); if (!HERKUNFT[id] || !Object.keys(L).length) return f;
  const w = s => (L[s] ? ding(s, L[s]).wert : null), n = { ...f, neu: L };
  if (L.ha) n.haut = w('ha')[0];
  if (L.au) [n.auge, n.auge2] = w('au');
  if (L.hf) { const [a, b, bunt] = w('hf'); Object.assign(n, { haar: a, haar2: b, bunt, brau: dunkel(a, 0.62) }); }
  if (L.st && L.st !== 'ohne') [n.straehne, n.spitzen] = w('st');
  if (L.ge) { n.gesicht = L.ge; if (L.ge === 'sanft') n.frau = true; if (L.ge === 'markant') n.frau = false; }
  if (L.br && L.br !== 'normal') n.brauen = L.br;
  if (L.sm && L.sm !== 'ohne') n.bemalt = L.sm;
  if (L.fr) n.stil = L.fr;
  if (L.ba) n.bart = L.ba === 'ohne' ? null : L.ba;
  if (L.bi) { n.brille = L.bi === 'rund'; n.brillen = L.bi === 'ohne' || L.bi === 'rund' ? null : L.bi; }
  if (L.hu && L.hu !== 'ohne') { n.hut = L.hu; n.hutfarbe = L.hc ? w('hc')[0] : null; }
  if (L.oc) n.top = w('oc')[0];
  if (L.pc) n.hose = w('pc')[0];
  if (L.sc) n.schuh = w('sc')[0];
  if (L.ob) n.ober = L.ob;
  n.jacke = L.ja ? (L.ja === 'ohne' ? null : L.ja) : id === 'kaan' ? 'puffer' : null; if (L.jc) n.jackenfarbe = w('jc')[0];
  if (id === 'kaan' && !n.ober && (L.oc || L.ja)) n.ober = 'langarm'; // unter Josefs Pufferjacke steckt ein helles Oberteil
  if (id === 'kaan' && n.ober && !L.oc) n.top = '#f1ede4';
  if (L.ho || L.su || L.pc && (id === 'leon' || id === 'aylin')) { n.beinkleid = L.ho || HERKUNFT[id][0]; n.schuhe = L.su || HERKUNFT[id][1]; if (id === 'leon' && L.ho && !L.pc) n.hose = '#8a4a26'; }
  if (id === 'aylin' && L.ho && !L.pc) n.hose = '#6a3f6b';
  if (L.oh) n.ohr = L.oh; if (L.ke && L.ke !== 'ohne') n.kette = L.ke;
  if (L.ru && L.ru !== 'ohne') { n.ruecken = L.ru; n.rueckenfarbe = L.rc ? w('rc')[0] : null; }
  return n;
}

// ---- Haare ----
/* Farbe eines Haarpixels; Y = Höhe über der Kopfmitte, damit Verläufe und Spitzen stimmen */
export function haarfarbe(f, tiefe = 12) {
  const A = f.haar, B = f.haar2, C = dunkel(A, 0.74), n = f.bunt?.length;
  return (u, v, Y = 9 - v) => {
    if (f.straehne && (f.spitzen ? Y < -tiefe * 0.35 + (u * 3 % 4) : (u * 5 + (v >> 3)) % 9 < 2)) return (u + v) % 5 ? f.straehne : dunkel(f.straehne, 0.84);
    if (n) { const c = f.bunt[((Math.floor((9 - Y + (u * 7 % 3)) / 3.4) % n) + n) % n]; return (u * 5 + v) % 6 === 0 ? dunkel(c, 0.8) : c; }
    return mischen(u, v, A, B, C);
  };
}
/* pony(m, v): m = Abstand vom Rand (0 bis 8), v = Zeile von oben; lang = so weit reicht die Schale seitlich; ab = Haare erst oben (Undercut)
   mehr(H, f, h): was über die Schale hinaus geht; hoch = so viel höher sitzen Ohren und Reifen */
const LOCKE = (H, n, r, von, bis, g0 = 3, halt = () => true) => { for (let i = 0; i < n; i++) { const y = von - (i / (n - 1)) * (von - bis), q = Math.sqrt(Math.max(0, 1 - y * y)), w = i * 2.39996, X = Math.cos(w) * q, Z = Math.sin(w) * q; if (halt(X, y, Z)) { const g = g0 + (i % 3); H(g, g, g, X * r, y * r, Z * r); } } };
const kurzPony = (m, v) => v < 3 || v < 4 && m < 5 || v < 7 && m < 1;
export const FRISUR = {
  glatze: { kahl: true },
  stoppel: { pony: (m, v) => v < 2 || m < 1 && v < 6, lang: 8, stoppel: true },
  kurz: { pony: kurzPony, lang: 9, mehr(H) { H(15, 2, 13, 0, 9.8, 0.5); H(9, 2, 2, -2, 7.8, -9.2); H(5, 3, 2, 5, 7.6, -9.1); } },
  pony: { pony: (m, v) => v < 5 || m < 2, lang: 18, mehr(H) { H(18, 9, 4, 0, -7, 7.6); for (const s of S2) { H(3, 11, 13, s * 8.7, -5, 1.5); H(2, 9, 3, s * 8.8, -4.6, -7); } } },
  seite: { pony: (m, v) => v < 3 || m < 1 && v < 7, lang: 10, mehr(H) { H(13, 3, 15, -2.6, 9.6, 0, [0, 0, 0.1]); H(12, 4, 2, -2.6, 7.2, -9.3, [0, 0, 0.16]); H(4, 5, 2, -7.4, 4.6, -9.2, [0, 0, 0.24]); H(4, 2, 13, 6.4, 9.3, 0); } },
  schwanz: { pony: (m, v) => v < 3 || v < 4 && m < 4, lang: 11, mehr(H, f, h) { H(6, 5, 4, 0, 6, 10.2); an(h, h.kopf)(7, 2, 5, '#f0385a', 0, 4, 11.4); H(6, 8, 5, 0, -0.6, 12.2, [-0.16, 0, 0]); H(5, 9, 4, 0, -8.4, 12.6); H(3, 4, 3, 0, -14.4, 12.2); } },
  zwei: { pony: (m, v) => v < 4 || v < 5 && m % 3 !== 1, lang: 11, mehr(H, f, h) { const q = an(h, h.kopf); for (const s of S2) { q(3, 4, 4, '#ffd33d', s * 9.8, 4, 1); H(5, 5, 5, s * 12.4, 4, 1); H(5, 6, 5, s * 13.4, -0.6, 1, [0, 0, s * 0.2]); H(3, 4, 3, s * 14.4, -5, 1, [0, 0, s * 0.2]); } } },
  strubbel: { pony: (m, v) => v < 4 || v < 6 && m % 4 < 2, lang: 11, hoch: 2, mehr(H) { LOCKE(H, 46, 9.6, 1, -0.05, 3, (x, y, z) => z > -0.5 || y > 0.45); for (const [x, y, z, a] of [[-5, 11.5, -4, 0.5], [0, 12.5, 0, -0.3], [5, 11.6, -2, -0.6], [2, 12, 5, 0.4], [-4, 11.8, 4, 0.2], [-3, 7, -9.6, 0.5], [3, 7.2, -9.6, -0.4]]) H(3, 5, 3, x, y, z, [0.2, 0, a]); } },
  knoten: { pony: (m, v) => v < 2 || v < 3 && m < 6, lang: 9, mehr(H, f, h) { H(6, 5, 5, 0, 7, 11); an(h, h.kopf)(5, 5, 1, dunkel(f.haar, 0.5), 0, 7, 9.2); for (const s of S2) H(2, 5, 2, s * 8.6, 1.4, -6.6); } },
  tolle: { pony: (m, v) => v < 2 || m < 2 && v < 8, lang: 12, hoch: 3, mehr(H) { H(14, 5, 6, 0, 10.6, -8); H(12, 4, 4, 0, 12.4, -9.6, [0.4, 0, 0]); H(15, 4, 9, 0, 10, -1); H(16, 2, 9, 0, 9.8, 6); for (const s of S2) H(3, 6, 10, s * 8.8, 5, 1); } },
  undercut: { pony: (m, v) => v < 2, lang: 9, stoppelAb: 4, mehr(H) { H(13, 4, 17, 0, 10, 0); H(11, 4, 3, -1.6, 8, -9.4, [0, 0, 0.2]); H(4, 7, 3, -7, 4.8, -9.2, [0, 0, 0.16]); } },
  stufen: { pony: (m, v) => v < 3 || v < 6 && m < 4 || m < 2, lang: 16, mehr(H) { H(17, 6, 4, 0, -3, 8); H(13, 6, 3, 0, -8.6, 8); H(8, 3, 2, 0, -12.6, 8); for (const s of S2) { H(3, 10, 9, s * 8.9, -1, 2.4); H(3, 6, 5, s * 9, -8, 4); H(4, 3, 2, s * 6.4, 5.2, -9.2, [0, 0, -s * 0.4]); H(3, 7, 3, s * 8.9, 0.6, -6.6); } } },
  zopf: { pony: (m, v) => v < 3 || v < 4 && m < 6, lang: 12, mehr(H, f, h) { for (let i = 0; i < 7; i++) H(i > 5 ? 4 : 6, 4, 5, i % 2 ? 0.7 : -0.7, 1 - i * 3.3, 10.4, [0, 0, i % 2 ? 0.34 : -0.34]); an(h, h.kopf)(5, 2, 5, '#3d9bff', 0, -21.4, 10.4); H(3, 4, 3, 0, -24, 10.4); } },
  vokuhila: { pony: (m, v) => v < 3 || v < 4 && m % 3, lang: 9, mehr(H) { H(15, 3, 14, 0, 10, 0); H(17, 12, 4, 0, -4, 8.2); H(13, 6, 4, 0, -12, 8.4); for (const s of S2) H(2, 4, 5, s * 8.9, -3, 6); H(6, 3, 2, -3, 7.8, -9.4); } },
  wellen: { pony: (m, v) => v < 3 || v < 5 && m < 5 || m < 1, lang: 18, hoch: 1, mehr(H) { H(16, 3, 15, 0, 10, 0.5); for (let i = 0; i < 7; i++) { const w = i % 2 ? 1 : 0; H(19 + w * 2, 4, 5, 0, 5 - i * 3.6, 8 + w); for (const s of S2) H(4 + w, 4, 8, s * (9.2 + w * 0.6), 4.4 - i * 3.6, 1.6); } for (const s of S2) for (let i = 0; i < 4; i++) H(3, 4, 4, s * (9 + (i % 2)), 1 - i * 3.6, -5.6); } },
  stachel: { pony: (m, v) => v < 3 || v < 5 && m % 3 === 0, lang: 10, hoch: 5, mehr(H) { for (let i = 0; i < 34; i++) { const y = 1 - i / 33 * 0.95, r = Math.sqrt(1 - y * y), w = i * 2.39996, X = Math.cos(w) * r, Z = Math.sin(w) * r; if (Z < -0.72 && y < 0.5) continue; for (const [g, a] of [[4, 9], [3, 11.6], [2, 13.8]]) H(g, g, g, X * a, y * a, Z * a, [Z, 0, -X]); } } },
  hasendutt: { pony: (m, v) => v < 4 || v < 6 && m < 2, lang: 13, hoch: 5, mehr(H, f, h) { const q = an(h, h.kopf); for (const s of S2) { q(6, 1, 6, '#ff5f9e', s * 6.4, 9.6, 1); H(7, 6, 7, s * 6.6, 12.6, 1); H(5, 2, 5, s * 6.6, 16, 1); H(2, 9, 2, s * 8.7, -3.4, -7.4); } } },
  rasta: { pony: (m, v) => v < 3, lang: 12, mehr(H, f, h) { const q = an(h, h.kopf); H(17, 3, 16, 0, 9.8, 0); for (let i = 0; i < 16; i++) { const w = (i / 15) * Math.PI * 1.36 - Math.PI * 0.18, x = Math.cos(w) * 9.6, z = Math.sin(w) * 9, l = 15 + (i * 5) % 5; H(3, l, 3, x, 4 - l / 2, z); q(3.4, 1, 3.4, i % 3 ? '#ffd33d' : '#35c46a', x, 6 - l, z); } for (const x of [-6, -2, 2, 6]) H(3, 5 + (x + 6) % 3, 2, x, 6, -9.4); } },
  afro: { pony: (m, v) => v < 4, lang: 14, hoch: 6, breit: 1.36, mehr(H) { H(22, 13, 18, 0, 9.4, 2.4); H(18, 3, 15, 0, 16.6, 2); H(24, 9, 12, 0, 6, 3.4); LOCKE(H, 70, 12.6, 1, -0.3, 4, (x, y, z) => (z > -0.55 || y > 0.55) && y > -0.5); } },
  iro: { pony: () => false, lang: 9, stoppelAb: 0, hoch: 0, mehr(H) { for (let i = 0; i < 8; i++) { const w = -0.5 + i * 0.42, l = 8 + Math.sin(i / 7 * Math.PI) * 3; H(3, l, 5, 0, Math.cos(w) * (8 + l / 2), Math.sin(w) * (8 + l / 2), [w, 0, 0]); } } },
  turm: { pony: (m, v) => v < 3, lang: 12, hoch: 14, mehr(H, f, h) { H(19, 5, 18, 0, 10, 1); H(17, 5, 16, 0, 14, 1); H(14, 5, 13, 0, 18, 1); H(10, 4, 9, 0, 21.6, 1); an(h, h.kopf)(18, 1, 17, '#ff7fae', 0, 12.2, 1); an(h, h.kopf)(15, 1, 14, '#ff7fae', 0, 16.4, 1); for (const s of S2) H(2, 10, 3, s * 8.8, -3, -5); } },
  schleife: { pony: (m, v) => v < 4 || m < 2, lang: 18, hoch: 6, mehr(H, f, h) { H(18, 12, 4, 0, -8, 7.6); for (const s of S2) { H(3, 14, 12, s * 8.8, -6, 1.6); H(8, 7, 5, s * 6, 12.6, 0, [0, 0, s * 0.3]); H(4, 4, 3, s * 5.6, 12.6, -1.4); } H(4, 5, 6, 0, 11, 0); } },
  superlang: { pony: (m, v) => v < 3 || v < 5 && m < 5 || m < 2, lang: 18, mehr(H) { H(18, 14, 5, 0, -10, 7.6); H(17, 12, 4, 0, -22, 8); H(14, 5, 3, 0, -30, 8); for (const s of S2) { H(4, 19, 7, s * 8.8, -7, 2); H(3, 15, 3, s * 9, -7, -5.6); } } },
  wolke: { pony: (m, v) => v < 4 || v < 6 && m % 3 === 0, lang: 13, hoch: 6, breit: 1.36, mehr(H) { for (const [x, y, z, g] of [[0, 13, 1, 11], [-8, 11, 1, 9], [8, 11, 1, 9], [0, 11, 9, 10], [-9, 5, 6, 8], [9, 5, 6, 8], [0, 3, 11, 9], [-5, 12, -6, 7], [5, 12, -6, 7], [0, 17, 2, 7], [-10, 1, 2, 5], [10, 1, 2, 5]]) { H(g, g - 2, g - 1, x, y, z); H(g - 2, g, g - 2, x, y, z); } } },
  kraken: { pony: (m, v) => v < 3, lang: 11, hoch: 5, mehr(H, f, h) { H(19, 7, 18, 0, 9, 1); H(14, 4, 14, 0, 14, 1); const q = an(h, h.kopf); for (let i = 0; i < 9; i++) { const w = (i / 8) * Math.PI * 1.3 - Math.PI * 0.15, c = Math.cos(w), s = Math.sin(w); for (const [r, y, g] of [[10, 3, 5], [11, -1.4, 4], [11.6, -5.4, 4], [12.6, -9, 3], [14.4, -11, 3], [16, -9.4, 2]]) { H(g, g + 1, g, c * r, y, s * r); if (g < 5) q(g * 0.5, 1, g * 0.5, '#ffd0e6', c * (r + g / 2), y, s * (r + g / 2)); } } } }
};

// ---- Bärte: H malt Haar, m = Abstand zur Mitte ----
const kinnschale = (h, haar, bh, y, da) => { const q = an(h, h.kopf); q(18, bh, 12, (s, u, v) => { if (s === 'o' || s === 'h') return null; const Y = y + bh / 2 - v; if (s === 'u') return haar(u, v, Y); if (s !== 'v') return da(-1, v, s === 'r' ? 11 - u : u) ? haar(u, v, Y) : null; return da(Math.abs(u - 8.5) - 0.5, v, 0) ? haar(u, v, Y) : null; }, 0, y, -3.3); };
export const BART = {
  stoppel: (H, h, haar, f) => { const c = dunkel(f.haut, 0.72); an(h, h.kopf)(16.4, 7, 14, (s, u, v) => (s === 'o' || s === 'h' ? null : s !== 'v' ? ((u + v * 3) % 3 === 0 && (v > 1 || u % 2) ? c : null) : (u + v * 2) % 3 === 0 && !(v < 3 && Math.abs(u - 7.5) < 4 && v !== 0) ? c : null), 0, -4.7, -1.2); },
  schnurr: H => { for (const s of S2) { H(5, 2, 2, s * 2.6, -3, -9); H(2, 2, 2, s * 5.4, -3.8, -8.9); } },
  ziege: H => { H(5, 4, 3, 0, -8.8, -8); H(3, 4, 2, 0, -12, -8.2); },
  kinn: (H, h, haar) => kinnschale(h, haar, 4, -6.3, (m, v, t) => m >= 0 ? m < 5 : t < 3),
  koteletten: H => { for (const s of S2) { H(2, 9, 5, s * 8.6, -1.6, -3.4); H(2, 4, 7, s * 8.4, -5.4, -5); H(3, 3, 2, s * 7, -5.6, -8.8); } },
  rund: H => { H(10, 2, 2, 0, -2.6, -8.9); for (const s of S2) H(2, 6, 2, s * 4.4, -5, -8.9); H(8, 3, 3, 0, -8.4, -8.2); },
  zwirbel: H => { for (const s of S2) { H(5, 2, 2, s * 2.7, -3, -9.2); H(4, 2, 2, s * 6.4, -3.6, -9.2, [0, 0, s * 0.3]); H(2, 3, 2, s * 8.6, -2.4, -9.2); H(2, 1, 2, s * 7.6, -0.6, -9.2); } },
  kaiser: H => { H(4, 2, 2, 0, -3, -9.2); for (const s of S2) { H(5, 3, 3, s * 4.4, -3.4, -9.2); H(3, 3, 3, s * 8, -3.6, -8.4); H(3, 5, 5, s * 9.6, -2.4, -6.4); H(2, 7, 6, s * 8.7, 0, -2.4); } },
  anker: (H, h, haar) => { H(8, 2, 2, 0, -2.8, -8.9); kinnschale(h, haar, 3, -6.6, (m, v, t) => m >= 0 ? v > 0 || m < 1 : t < 6 && v > 0); H(3, 4, 3, 0, -8, -8.4); },
  lang: (H, h, haar) => { kinnschale(h, haar, 9, -4.6, (m, v, t) => m >= 0 ? v > 5 || m > 4 || v > 1 && v < 4 && m < 4 : t > 6 ? false : v > 1); H(15, 5, 6, 0, -9.6, -6.4); H(13, 5, 5, 0, -13.6, -6.8); H(10, 5, 4, 0, -17.6, -7); H(6, 3, 3, 0, -21, -7); for (const s of S2) H(5, 2, 2, s * 3, -3, -9.3); },
  wikinger: (H, h, haar) => { BART.lang((w, k, d, x, y, z) => (y > -10 && H(w, k, d, x, y, z)), h, haar); const q = an(h, h.kopf); for (const s of S2) { for (let i = 0; i < 4; i++) H(4, 3, 4, s * 4 + (i % 2 ? 0.5 : -0.5), -12.6 - i * 2.7, -7.6, [0, 0, i % 2 ? 0.3 : -0.3]); q(4.6, 2, 4.6, '#ffd33d', s * 4, -14.6, -7.6); H(3, 3, 3, s * 4, -23, -7.6); } H(4, 6, 3, 0, -13, -7); },
  zauber: (H, h, haar, f) => { const g = haarfarbe({ ...f, haar: '#e8edf4', haar2: '#ffffff', bunt: null }), W = (w, k, d, x, y, z, o) => an(h, h.kopf)(w, k, d, (s, u, v) => g(u + w, v + k), x, y, z, o); kinnschale(h, g, 9, -4.6, (m, v, t) => m >= 0 ? v > 5 || m > 4 || v > 1 && v < 4 && m < 4 : t > 6 ? false : v > 1); [[16, -10], [15, -14], [13, -18], [11, -22], [8, -26], [5, -30]].forEach(([w, y], i) => W(w, 5, 5, i % 2 ? 0.5 : -0.5, y, -7.2)); for (const s of S2) { W(6, 3, 2, s * 3.6, -3, -9.4, [0, 0, -s * 0.3]); W(2, 6, 2, s * 7, -7, -9.2); } }
};

// ---- Brillen: halbe Bilder von links bis zur Mitte (9 breit), gespiegelt ----
const halb = (q, bild, farben, y = -0.2, z = -9.6, tief = 1) => q(18, bild.length, tief, (s, u, v) => (s === 'v' || s === 'h' ? (c => (c === '.' ? null : farben[c]))(bild[v][mitte(u, 18)]) : s === 'o' && bild[0][mitte(u, 18)] !== '.' ? farben[bild[0][mitte(u, 18)]] : null), 0, y, z);
const buegel = (q, f, y = 1.4, k = 1) => { for (const s of S2) q(1, k, 10, f, s * 9.5, y, -4.8); };
export const BRILLE = {
  eckig(q) { halb(q, ['KKKKKKKKK', 'KK.....KK', 'KK.....K.', 'KK.....K.', 'KKKKKKKK.'], { K: '#17181f' }); buegel(q, '#17181f', 1.4, 2); },
  gold(q) { halb(q, ['..GGGGG..', '.G.....GG', '.G.....G.', '.G.....G.', '..GGGGG..'], { G: '#e8b52a' }); buegel(q, '#e8b52a'); },
  sonne(q) { halb(q, ['KKKKKKKKK', 'KSWSSSSKK', 'KSSWSSSK.', 'KKSSSSKK.', '..KKKK...'], { K: '#111218', S: '#23252f', W: '#6d7488' }); buegel(q, '#111218', 1.4, 2); },
  pilot(q) { halb(q, ['GGGGGGGGG', 'GBBBBBBG.', 'GBBLBBBG.', '.GBBLBG..', '..GGGG...'], { G: '#e8b52a', B: '#7a4a1c', L: '#d8903a' }); buegel(q, '#e8b52a'); },
  klappe(q) { q(7, 6, 1, (s, u, v) => ((v === 0 || v === 5) && (u === 0 || u === 6) ? null : v === 0 ? '#3a3b46' : '#14151b'), 4.4, 0, -9.7); q(19, 1, 1, '#14151b', 0, 4, -9.6, [0, 0, -0.12]); for (const s of S2) q(1, 1, 19, '#14151b', s * 9.6, 4 - s * 1.1, 0); q(19, 1, 1, '#14151b', 0, 4, 9.6); },
  dreid(q) { q(18, 6, 1, (s, u, v) => { if (s !== 'v') return '#f4f5f8'; const m = mitte(u, 18); return v === 0 || v === 5 && m > 1 && m < 8 || m < 2 && v < 5 || v < 2 && m > 6 || m === 7 && v < 5 ? '#f4f5f8' : v === 5 || m > 7 ? null : (u < 9 ? (v + u) % 5 ? '#e0263a' : '#ff7a86' : (v + u) % 5 ? '#1f7fe0' : '#7fc0ff'); }, 0, -0.4, -9.6); buegel(q, '#f4f5f8', 1.6, 2); },
  herz(q) { halb(q, ['.PP..PP..', 'PRRPPRRP.', 'PRWRRRRPP', '.PRRRRP..', '..PRRP...', '...PP....'], { P: '#c41d63', R: '#ff4f94', W: '#ffd0e4' }, -0.2); buegel(q, '#c41d63'); },
  stern(q) { halb(q, ['....Y....', '...YOY...', 'YYYOOOYYY', '.YOOWOY..', '..YOOY...', '.YOYYOY..', '.YY..YY..'], { Y: '#f2a81d', O: '#ffd94a', W: '#fff6c4' }, 0); buegel(q, '#f2a81d', 1); },
  ski(q) { halb(q, ['.WWWWWWWW', 'WABBBCCCC', 'WABWBBCCC', 'WAABBBBCC', 'WAAABBBBC', '.WWWWWWW.'], { W: '#f1f3f6', A: '#5a2ad0', B: '#e0418f', C: '#ff9a3c' }, 0.2, -9.9, 2); for (const s of S2) q(1, 3, 19, '#f1f3f6', s * 9.8, 0.6, 0); q(20, 3, 1, '#d6dbe4', 0, 0.6, 9.8); },
  klotz(q) { halb(q, ['KKKKKKKKK', 'KKWKKKKKK', 'KWKWKKK..', '.KWKKK...'], { K: '#07080c', W: '#ffffff' }, 0.4, -9.8, 2); buegel(q, '#07080c', 1.8); },
  monokel(q) { q(7, 7, 1, tafel(['..GGG..', '.G...G.', 'G.W...G', 'G.....G', 'G.....G', '.G...G.', '..GGG..'], { G: '#ffcf33', W: '#ffffff' }), 4.5, 0, -9.7); for (let i = 0; i < 6; i++) q(1, 1, 1, i % 2 ? '#ffcf33' : '#c98a00', 8 + Math.min(i, 2) * 0.6, -3 - i * 1.4, -9.5 + i * 0.3); },
  regenbogen(q) { const R = ['#ff4d4d', '#ff9a2e', '#ffe04a', '#4fd060', '#3f9bff', '#a45cff']; q(18, 6, 1, (s, u, v) => { const m = mitte(u, 18); return s === 'v' || s === 'h' ? (v === 0 || m === 0 && v < 5 || v < 2 && m > 6 ? '#ffffff' : m > 7 || v === 5 && (m < 2 || m > 6) ? null : R[(u + v) % 6]) : '#ffffff'; }, 0, -0.2, -9.7); buegel(q, '#ffffff', 1.6); },
  visier(q) { q(19, 6, 3, (s, u, v) => (v === 0 || v === 5 ? '#2a2d3a' : '#141722'), 0, 0.2, -9.2); q(17, 2, 1, (s, u) => (u % 6 === 5 ? '#c8fffb' : '#19f0dc'), 0, 0.3, -10.4, null, { licht: true }); for (const s of S2) q(2, 4, 12, '#2a2d3a', s * 9.8, 0.2, -3.6); }
};

// ---- Hüte: grenze = Haare darüber verschwinden unter dem Hut; fehlt sie, sitzt der Hut auf der Frisur (hoch) ----
const krempe = (q, r, y, mal, rand = 0) => { q(r * 2, 1, r * 1.5, mal, 0, y, 0); q(r * 1.5, 1, r * 2, mal, 0, y + 0.02, 0); if (rand) for (const s of S2) q(rand, 2, r * 1.5, mal, s * (r - 0.5), y + 1, 0, [0, 0, s * 0.3]); };
const strick = (F, D) => (s, u, v) => ((u + (v >> 1)) % 3 === 0 ? D : F);
export const HUT = {
  band: { farbe: '#e0263a', mal(q, F, D) { q(19, 3, 19, (s, u, v) => (s === 'o' || s === 'u' ? null : v === 1 ? '#ffffff' : F), 0, 4.6, 0); q(3, 3, 2, D, 5, 4.6, 10); q(2, 6, 1, F, 4, 1.4, 10.4, [0.2, 0, 0.3]); q(2, 5, 1, F, 6.6, 1.8, 10.4, [0.2, 0, -0.3]); } },
  cap: { grenze: 4.4, farbe: '#2f6fd0', mal(q, F, D, L) { q(19, 5, 19, (s, u, v) => (s === 'v' && u > 6 && u < 12 && v < 4 ? '#ffffff' : u % 6 === 0 ? D : F), 0, 6.4, 0); q(16, 2, 16, (s, u) => (u % 5 === 0 ? D : F), 0, 9.8, 0); q(2, 1, 2, L, 0, 11.2, 0); q(15, 1, 8, (s, u, v) => (s === 'u' ? D : v === 0 ? D : F), 0, 4.4, -13, [0.12, 0, 0]); } },
  capzurueck: { grenze: 4.4, farbe: '#d02f38', mal(q, F, D, L) { q(19, 5, 19, (s, u, v) => (s === 'v' && v > 2 && u > 5 && u < 13 ? (v === 4 ? D : null) : u % 6 === 0 ? D : F), 0, 6.4, 0); q(16, 2, 16, F, 0, 9.8, 0); q(2, 1, 2, L, 0, 11.2, 0); q(15, 1, 8, F, 0, 4.4, 13, [-0.16, 0, 0]); } },
  muetze: { grenze: 4, farbe: '#f0a02c', mal(q, F, D) { q(20, 4, 20, (s, u) => (u % 2 ? D : F), 0, 5, 0); q(19, 5, 19, strick(F, D), 0, 9.2, 0); q(14, 2, 14, strick(F, D), 0, 12.6, 0); } },
  bommel: { grenze: 4, farbe: '#c22b45', mal(q, F, D) { q(20, 4, 20, (s, u, v) => ((u >> 1) % 2 ? '#ffffff' : '#dfe6ee'), 0, 5, 0); q(19, 5, 19, (s, u, v) => (s !== 'o' && v > 0 && v < 4 && (u + v) % 4 < 2 ? '#ffffff' : F), 0, 9.2, 0); q(14, 2, 14, D, 0, 12.6, 0); q(6, 5, 6, (s, u, v) => ((u * 3 + v) % 4 ? '#ffffff' : '#cdd8e4'), 0, 16, 0); q(4, 7, 4, '#ffffff', 0, 16, 0); } },
  stroh: { grenze: 4.4, farbe: '#e6c268', mal(q, F, D) { const g = (s, u, v) => ((u + v) % 3 === 0 ? D : (u * 3 + v) % 5 === 0 ? hell(F, 0.3) : F); krempe(q, 16, 4.6, g); q(18.6, 6, 18.6, g, 0, 8, 0); q(19, 2, 19, '#d02f38', 0, 6.2, 0); q(15, 1, 15, g, 0, 11.4, 0); } },
  basken: { grenze: 5, farbe: '#b3203a', mal(q, F, D) { q(18.8, 5, 18.8, D, 0, 6.8, 0); q(22, 4, 21, (s, u, v) => ((u + v * 3) % 9 === 0 ? D : F), -1.6, 8.6, 0.6, [0, 0, 0.16]); q(2, 2, 2, D, -2, 12, 0.4); } },
  fischer: { grenze: 4, farbe: '#8a9a5a', mal(q, F, D) { q(18.8, 7, 18.8, F, 0, 8, 0); q(19.2, 1, 19.2, D, 0, 6, 0); for (const [w, d, x, z, a] of [[20, 5, 0, -10.6, [0.5, 0, 0]], [20, 5, 0, 10.6, [-0.5, 0, 0]], [5, 20, -10.6, 0, [0, 0, 0.5]], [5, 20, 10.6, 0, [0, 0, -0.5]]]) q(w, 1, d, (s, u, v) => ((w > d ? v : u) % 2 ? D : F), x, 3.6, z, a); } },
  kopfhoerer: { farbe: '#e0263a', mal(q, F, D, L, y) { q(19, 2, 4, '#2a2d38', 0, 10.4 + y, 0); for (const s of S2) { q(2, 9 + y, 4, '#2a2d38', s * 10, 6 + y / 2, 0); q(4, 8, 8, F, s * 10.8, 0, 0); q(1, 5, 5, L, s * 13.2, 0, 0); q(1, 2, 2, '#ffffff', s * 13.6, 0, 0, null, { licht: true }); } } },
  blumen: { mal(q) { const F = ['#ff5f9e', '#ffffff', '#ffd33d', '#a45cff', '#ff8a2a']; q(19, 2, 19, (s, u, v) => (s === 'o' || s === 'u' ? null : (u + v) % 2 ? '#3f9a45' : '#2c7a35'), 0, 6, 0); for (let i = 0; i < 14; i++) { const w = i / 14 * Math.PI * 2, x = Math.cos(w), z = Math.sin(w), m = Math.max(Math.abs(x), Math.abs(z)), X = x / m * 9.8, Z = z / m * 9.8; q(4, 4, 4, (s, u, v) => ((u === 0 || u === 3) && (v === 0 || v === 3) ? null : F[i % 5]), X, 6.4, Z, [0, -w, 0]); q(2, 2, 2, i % 5 === 2 ? '#ff8a2a' : '#ffd33d', X * 1.17, 6.4, Z * 1.17); } } },
  party: { grenze: 8, mal(q, F, D, L, y) { const R = ['#ff4f94', '#ffd33d', '#3fc8f0']; for (let i = 0; i < 5; i++) q(12 - i * 2.4, 3, 12 - i * 2.4, (s, u, v) => R[(u + v + i) % 3], 0, 10 + i * 3, 0); q(4, 4, 4, '#ffffff', 0, 25, 0); } },
  koch: { grenze: 5, mal(q) { const W = (s, u, v) => ((u * 5 + v) % 7 === 0 ? '#dfe5ec' : '#ffffff'); q(19, 5, 19, (s, u) => (u % 4 ? '#ffffff' : '#dfe5ec'), 0, 7.4, 0); q(22, 6, 21, W, 0, 13, 0); for (const [x, z] of [[-6, -5], [6, -5], [0, 6], [-6, 5], [6, 5], [0, -6]]) q(9, 5, 9, W, x, 16.6, z); } },
  katze: { farbe: '#2a2630', mal(q, F, D, L, y) { q(19, 2, 3, F, 0, 9.8 + y, 0); for (const s of S2) { q(7, 3, 4, F, s * 6, 11.8 + y, 0); q(5, 3, 3, F, s * 6.6, 14.6 + y, 0); q(2, 2, 2, F, s * 7.4, 17 + y, 0); q(4, 3, 1, '#ff8fb8', s * 6.2, 12.2 + y, -2.1); q(2, 2, 1, '#ff8fb8', s * 6.6, 14.4 + y, -1.7); } } },
  hase: { farbe: '#f4f1ee', mal(q, F, D, L, y) { q(19, 2, 3, F, 0, 9.8 + y, 0); for (const s of S2) { q(5, 12, 3, F, s * 5, 16 + y, 0, [0, 0, -s * 0.1]); q(3, 9, 1, '#ff9fc4', s * 5, 16 + y, -1.8, [0, 0, -s * 0.1]); if (s > 0) q(5, 6, 3, F, 6.4, 23.4 + y, -1.4, [0.7, 0, -0.1]); else q(4, 5, 3, F, -6, 23.6 + y, 0, [0, 0, 0.1]); } } },
  cowboy: { grenze: 4.4, farbe: '#7a4a26', mal(q, F, D, L) { krempe(q, 14, 4.8, (s, u, v) => ((u * 3 + v) % 8 === 0 ? D : F)); for (const s of S2) q(3, 1, 22, F, s * 14.4, 6.6, 0, [0, 0, s * 0.9]); q(18.6, 4, 18.6, F, 0, 7, 0); q(19, 1, 19, '#2a1a10', 0, 6, 0); q(16, 5, 17, F, 0, 11, 0); for (const s of S2) q(6, 2, 16, L, s * 5, 14, 0); q(3, 3, 1, '#ffcf33', 0, 6.4, -9.9); } },
  helm: { grenze: 4, farbe: '#ffcf1f', mal(q, F, D, L) { q(20, 5, 20, F, 0, 6.6, 0); q(17, 3, 17, F, 0, 10.4, 0); q(11, 1, 13, L, 0, 12.4, 0); q(4, 3, 20.6, L, 0, 11, 0); q(4, 8, 20.6, L, 0, 7.6, 0); q(16, 1, 5, F, 0, 4.4, -12); q(5, 4, 1, '#ffffff', 0, 7, -10.6); q(3, 3, 1, '#ff7a1c', 0, 7, -10.9); } },
  propeller: { grenze: 5, mal(q) { const R = ['#ff4d5e', '#ffd33d', '#3d9bff', '#3fcf70']; q(19, 4, 19, (s, u) => R[Math.floor(u / 5) % 4], 0, 7.2, 0); q(15, 2, 15, (s, u, v) => R[(Math.floor(u / 4) + (s === 'o' ? Math.floor(v / 4) : 0)) % 4], 0, 10.2, 0); q(1, 4, 1, '#e8edf3', 0, 13, 0); q(15, 1, 3, (s, u) => (u < 7 ? '#ff4d5e' : u > 7 ? '#3d9bff' : '#ffd33d'), 0, 15.4, 0, [0, 0.5, 0.06]); q(12, 1, 4, '#ff4d5e', 0, 5.6, -10.6, [0.12, 0, 0]); } },
  zylinder: { grenze: 5.4, farbe: '#1c1d26', mal(q, F, D, L) { krempe(q, 14, 6, F); q(18, 14, 18, (s, u, v) => (v > 9 && v < 13 ? '#b8203a' : u % 7 === 0 ? L : F), 0, 13, 0); q(19, 1, 19, F, 0, 20, 0); } },
  hoerner: { mal(q, F, D, L, y) { for (const s of S2) [[5, 5.6, 10.4, 0], [4, 8, 12.8, 0.3], [3, 9.4, 15.4, 0.1], [2, 8.8, 17.6, -0.3]].forEach(([g, x, h, a], i) => q(g, 4, g, (t, u, v) => (v === 3 ? '#7d0f1e' : i > 2 ? '#ffb08a' : '#d01f35'), s * x, h + y, -2, [0, 0, -s * a])); } },
  pirat: { grenze: 4.4, farbe: '#1c1d26', mal(q, F, D) { q(19, 4, 19, F, 0, 6.6, 0); q(16, 5, 14, F, 0, 10.6, 0); q(28, 8, 2, (s, u, v) => { const m = mitte(u, 28); if (v < 6 - m * 0.75) return null; return v === 0 || v < 7 - m * 0.75 || v === 7 ? '#ffcf33' : F; }, 0, 8.6, -10.6); q(24, 7, 2, (s, u, v) => (v < 5 - mitte(u, 24) * 0.7 ? null : F), 0, 8.2, 10.4); q(7, 6, 1, tafel(['.WWWWW.', 'WWWWWWW', 'WKKWKKW', 'WWWKWWW', '.WWWWW.', '.W.W.W.'], { W: '#ffffff', K: '#1c1d26' }), 0, 8.4, -11.9); q(3, 12, 2, (s, u, v) => (v % 3 ? '#e0263a' : '#ff7a86'), 11, 14, 4, [0.3, 0, -0.4]); } },
  wikinger: { grenze: 4, mal(q) { const M = (s, u, v) => ((u * 7 + v * 3) % 9 === 0 ? '#e4eaf2' : '#a8b3c2'); q(20, 5, 20, M, 0, 6.6, 0); q(17, 3, 17, M, 0, 10.4, 0); q(12, 2, 12, M, 0, 12.6, 0); q(20.6, 2, 20.6, (s, u) => (u % 4 === 1 ? '#fff0b0' : '#c98a00'), 0, 5, 0); q(3, 9, 20.4, '#c98a00', 0, 8.6, 0); q(3, 5, 1, '#a8b3c2', 0, 2, -10); for (const s of S2) [[5, 12, 8, 0.6], [4, 15, 11, 0.3], [3, 16, 14.6, -0.1], [2, 15.4, 17.6, -0.3]].forEach(([g, x, y, a], i) => q(g, 5, g, i ? '#fff3dc' : '#d9c39a', s * x, y, 0, [0, 0, -s * a])); } },
  zauberhut: { grenze: 4.4, farbe: '#3a2f9c', mal(q, F, D) { const P = (s, u, v) => ((u * 7 + v * 11) % 23 === 0 ? '#ffe56b' : (u + v) % 7 === 0 ? D : F); krempe(q, 15, 4.6, P); q(18.6, 5, 18.6, P, 0, 7.4, 0); q(19.2, 2, 19.2, '#ffcf33', 0, 5.8, 0); q(14, 5, 14, P, 0, 12, 0.6); q(10, 5, 10, P, 0, 16.6, 1.6, [-0.14, 0, 0]); q(6, 5, 6, P, 0, 21, 3.4, [-0.4, 0, 0]); q(4, 5, 4, P, 0.6, 24, 6.6, [-0.9, 0, 0]); q(5, 5, 1, tafel(['..Y..', 'YYYYY', '.YYY.', '.YYY.', 'Y...Y'], { Y: '#fff2a0' }), 0, 11.6, -7, null, { licht: true }); } },
  schein: { mal(q, F, D, L, y) { const G = (s, u) => (u % 4 ? '#ffe56b' : '#fff8d0'), t = { licht: true }; q(12, 1.6, 2, G, 0, 14.6 + y, -7, null, t); q(12, 1.6, 2, G, 0, 14.6 + y, 7, null, t); for (const s of S2) { q(2, 1.6, 12, G, s * 7, 14.6 + y, 0, null, t); for (const z of S2) q(2, 1.6, 2, G, s * 6, 14.6 + y, z * 6, null, t); } } },
  weltall: { grenze: -7, mal(q) { const W = '#eef2f7', G = '#b9c4d2'; q(23, 22, 23, (s, u, v) => { if (s === 'v') return u > 2 && u < 20 && v > 3 && v < 18 ? null : u === 2 || u === 20 || v === 3 || v === 18 ? '#ffb01f' : W; return s === 'u' ? null : v === 21 ? G : (s === 'r' || s === 'l') && v > 7 && v < 14 && u > 7 && u < 15 ? (v === 8 || v === 13 || u === 8 || u === 14 ? G : '#e0263a') : W; }, 0, 1, 0); q(19, 3, 19, W, 0, 13, 0); q(6, 3, 6, G, -7, 15, 3); q(1, 6, 1, G, -7, 19, 3); q(2, 2, 2, '#ff4d5e', -7, 22.4, 3, null, { licht: true }); } },
  krone: { grenze: 8, mal(q, F, D, L, y) { const G = (s, u, v) => ((u * 5 + v * 3) % 8 === 0 ? '#fff2a8' : u % 6 === 5 ? '#e0a512' : '#ffcf33'); q(19, 4, 19, (s, u, v) => (s === 'u' ? null : s === 'o' ? '#8c1022' : v === 0 || v === 3 ? '#e0a512' : G(s, u, v)), 0, 9.4, 0); for (const [x, z] of [[-8, -8], [0, -8.6], [8, -8], [-8.6, 0], [8.6, 0], [-8, 8], [0, 8.6], [8, 8]]) { q(4, 3, 2, G, x, 12.6, z); q(2, 3, 2, G, x, 15, z); q(2, 2, 2, x && z ? '#ff4d7e' : '#4fc8ff', x, 17, z, null, { licht: true }); } for (const [x, f] of [[-5, '#4fc8ff'], [0, '#ff3355'], [5, '#4fe08a']]) q(3, 2, 1, f, x, 9.4, -10, null, { licht: true }); } }
};

// ---- Ohrringe ----
export const OHR = {
  stecker: q => { for (const s of S2) q(1, 1, 1, '#ffd33d', s * 8.6, -2.6, -2, null); }, perle: q => { for (const s of S2) { q(1, 1, 1, '#ffd33d', s * 8.7, -2.4, -2); q(2, 2, 2, '#fff8ee', s * 9.2, -4, -2); } },
  creolen: q => { for (const s of S2) q(1, 5, 5, (t, u, v) => (t === 'l' || t === 'r' ? ((u === 0 || u === 4 || v === 0 || v === 4) && !((u === 0 || u === 4) && (v === 0 || v === 4)) ? '#ffcf33' : null) : '#ffcf33'), s * 9.6, -5, -2); },
  herz: q => { for (const s of S2) q(1, 4, 5, (t, u, v) => (t === 'l' || t === 'r' ? (['R.R.R'.replace('R.R.R', '.R.R.'), 'RRRRR', '.RRR.', '..R..'][v][u] === 'R' ? '#ff3d78' : null) : null), s * 9.8, -4.6, -2); },
  stern: q => { for (const s of S2) { q(1, 2, 1, '#ffd33d', s * 9.4, -3, -2); q(1, 5, 5, (t, u, v) => (t === 'l' || t === 'r' ? (['..Y..', 'YYYYY', '.YYY.', '.YYY.', 'Y...Y'][v][u] === 'Y' ? '#ffe04a' : null) : null), s * 9.7, -6, -2); } },
  feder: q => { for (const s of S2) { q(1, 2, 1, '#ffd33d', s * 9.4, -3, -2); q(1, 8, 3, (t, u, v) => (v === 7 && u !== 1 ? null : u === 1 ? '#ffffff' : v % 3 ? '#14a5a8' : '#0c6f86'), s * 9.6, -7.6, -2, [0, 0, s * 0.08]); } },
  diamant: q => { for (const s of S2) { q(1, 1, 1, '#eef4fa', s * 8.7, -2.6, -2); q(1.6, 4, 3, (t, u, v) => (v === 3 && u !== 1 ? null : (u + v) % 2 ? '#c8f6ff' : '#ffffff'), s * 9.6, -5, -2, null, { licht: true }); } }
};

// ---- Oberteile: 16 × 17 × 8. mal(c) mit c = { s, u, v, m, vorn, t, d, l, haut } ----
const BILD = {
  herz: ['.RR.RR.', 'RRRRRRR', 'RWRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'], stern: ['...Y...', '...Y...', 'YYYYYYY', '.YYYYY.', '.YYYYY.', '.YY.YY.', 'YY...YY'], blitz: ['...YYY', '..YYY.', '.YYY..', 'YYYYYY', '..YYY.', '..YY..', '.YY...', '.Y....'],
  lachen: ['.YYYYYY.', 'YYYYYYYY', 'YYKYYKYY', 'YYYYYYYY', 'YKYYYYKY', 'YYKKKKYY', '.YYYYYY.'], pizza: ['BBBBBBBB', 'OYYRRYYO', '.YRRRYY.', '.YYRYGY.', '..YYYY..', '..YRRY..', '...YY...', '...Y....'], katze: ['K.....K.', 'KK...KK.', 'KKKKKKK.', 'KGKKKGK.', 'KKKPKKK.', '.KKKKK..', '.KKKKK.K', '.KKKKKKK']
};
const druck = (b, f) => (c, y = 4) => { const B = BILD[b], x = 8 - B[0].length / 2, z = c.vorn && B[c.v - y]?.[c.u - Math.ceil(x)]; return z && z !== '.' ? f[z] : c.t; };
const knochen = c => { const W = '#f4f1e8'; if (!c.vorn && c.s !== 'h') return c.v % 3 === 1 && c.v < 11 ? W : c.t; return c.m === 7 && c.v > 1 && c.v < 14 ? W : c.v > 2 && c.v < 11 && c.v % 2 && c.m > 2 ? W : c.v === 12 && c.m > 3 ? W : c.v === 13 && c.m > 2 && c.m < 6 ? W : c.t; };
const fleck = (u, v, l) => l[(Math.floor(Math.sin(u * 0.9 + v * 0.35) * 2 + Math.cos(v * 0.85 - u * 0.4) * 2) + 8) % l.length];
const sterne = (u, v) => { const k = (u * 13 + v * 29) % 31; return k === 0 ? '#ffffff' : k === 7 ? '#ffe9a0' : fleck(u, v, ['#120f38', '#1c1552', '#3b2288', '#6a2fa0', '#1c1552']); };
const flamme = (u, v, h, t) => { const k = v + ((u * 5) % 4) - (u % 3); return k > h + 5 ? '#ffe25a' : k > h + 3 ? '#ffa02a' : k > h ? '#f04a1c' : t; };
const schuppe = (u, v, t, d, l) => { const x = (u + (v >> 1) % 2 * 2) % 4; return v % 2 ? (x === 0 ? d : x === 2 ? l : t) : x === 0 || x === 3 ? d : t; };
export const OBER = {
  shirt: { arm: 'kurz' }, langarm: { arm: 'lang' }, traeger: { arm: 'ohne', mal: c => (c.v < 3 && (c.m < 3 || c.m > 5) || c.v < 4 && c.vorn && c.m > 4 ? c.haut : c.v === 3 ? c.l : c.t) },
  streifen: { arm: 'lang', mal: c => (c.v % 4 < 2 ? c.t : '#f6f7fa'), ae: (c, v) => (v % 4 < 2 ? c.t : '#f6f7fa') },
  polo: { arm: 'kurz', mal: c => (c.v === 0 ? '#ffffff' : c.vorn && c.m === 7 && c.v < 6 ? (c.v % 2 ? '#ffffff' : c.d) : c.vorn && c.v === 5 && c.u === 11 ? '#ffffff' : c.t), mehr(q, c) { q(11, 2, 9, (s, u) => (s === 'v' && u > 3 && u < 7 ? null : c.t), 0, 34.4, 0); } },
  bauchfrei: { arm: 'kurz', mal: c => (c.v > 9 ? (c.v === 12 && c.vorn && c.u === 7 ? dunkel(c.haut, 0.75) : c.haut) : c.v === 9 ? c.d : c.t), guertel: true },
  punkte: { arm: 'puff', mal: c => (c.v === 0 ? '#ffffff' : (c.u + (c.v >> 2) * 2) % 4 === 0 && c.v % 4 === 2 ? '#ffffff' : c.t) },
  herz: { arm: 'kurz', mal: druck('herz', { R: '#ff3d6e', W: '#ffd0de' }) }, stern: { arm: 'kurz', mal: druck('stern', { Y: '#ffd33d' }) }, blitz: { arm: 'kurz', mal: druck('blitz', { Y: '#ffe23d' }) }, lachen: { arm: 'kurz', mal: druck('lachen', { Y: '#ffd93b', K: '#2a2118' }) },
  pizza: { arm: 'kurz', mal: druck('pizza', { B: '#c4793a', O: '#c4793a', Y: '#ffd45a', R: '#d8342a', G: '#3f9a45' }) }, katze: { arm: 'kurz', mal: druck('katze', { K: '#f7f3ee', G: '#3fcf70', P: '#ff8fb8' }) },
  sittich: { arm: 'kurz', mal: c => { const b = ['..yyy...', '.yyky...', 'oyyyy...', '.yyyyyg.', '..yyygg.', '..yyyggg', '...yy..g'], z = c.vorn && b[c.v - 4]?.[c.u - 4]; return z && z !== '.' ? { y: '#ffd93b', k: '#10131c', o: '#e8963a', g: '#c98a00' }[z] : c.t; } },
  rolli: { arm: 'lang', hoch: true, mal: c => (c.u % 3 === 0 ? c.d : c.t), mehr(q, c) { q(11, 3, 9, (s, u) => (u % 2 ? c.t : c.d), 0, 34.6, 0); } },
  hemd: { arm: 'lang', mal: c => (c.vorn && c.m === 7 ? (c.v % 3 === 1 ? '#8b95a5' : c.l) : c.vorn && c.v > 4 && c.v < 9 && c.u > 9 && c.u < 13 ? (c.v === 5 ? c.d : c.l) : c.t), mehr: kragen },
  karo: { arm: 'lang', mal: c => (c.vorn && c.m === 7 && c.v % 3 === 1 ? '#ffffff' : c.u % 4 === 1 && c.v % 4 === 1 ? '#f3ead0' : c.u % 4 < 2 ? (c.v % 4 < 2 ? c.d : dunkel(c.t, 0.86)) : c.v % 4 < 2 ? dunkel(c.t, 0.86) : c.t), ae: (c, v, u) => (v % 4 < 2 ? c.d : u % 4 < 2 ? dunkel(c.t, 0.86) : c.t), mehr: kragen },
  kapuze: { arm: 'lang', mal: c => (c.vorn && c.m === 6 && c.v > 0 && c.v < 6 ? '#ffffff' : c.vorn && c.v > 8 && c.v < 14 && c.m > 2 ? (c.v === 9 || c.m === 3 ? dunkel(c.t, 0.6) : c.d) : c.t), mehr(q, c) { q(12, 5, 4, (s, u, v) => (v === 0 ? c.l : c.d), 0, 33, 5.4); q(13, 2, 9, (s, u) => (s === 'v' && u > 3 && u < 9 ? null : c.d), 0, 34.2, 0.4); } },
  trikot: { arm: 'kurz', mal: c => { const z = (c.vorn || c.s === 'h') && ['WWWWW', '....W', '...WW', '...W.', '..WW.', '..W..'][c.v - 4]?.[c.u - 5]; return z === 'W' ? '#ffffff' : c.s === 'r' || c.s === 'l' ? (c.u > 2 && c.u < 5 ? '#ffffff' : c.t) : c.v === 0 ? '#ffffff' : c.t; } },
  norweger: { arm: 'lang', mal: muster, ae: (c, v, u) => muster({ ...c, u, v: v + 2 }) },
  blumen: { arm: 'kurz', mal: c => { const x = (c.u + (c.v >> 2) * 3) % 6, y = c.v % 4; return x === 1 && y === 1 ? '#ffd33d' : x < 3 && y < 3 && (x === 1 || y === 1) ? '#ffffff' : x === 4 && y < 2 ? '#3f9a45' : c.vorn && c.m === 7 ? c.d : c.t; }, mehr: kragen },
  krawatte: { arm: 'lang', weiss: true, mal: c => (c.vorn && c.m > 6 && c.v < 12 || c.vorn && c.m === 6 && c.v > 6 && c.v < 11 ? (c.v === 0 ? dunkel(c.t, 0.7) : (c.u + c.v) % 4 === 0 ? c.l : c.t) : '#f6f7fa'), mehr: kragen },
  tarn: { arm: 'kurz', mal: c => fleck(c.u, c.v, [c.t, c.d, dunkel(c.t, 0.5), c.l]), ae: (c, v, u) => fleck(u + 5, v, [c.t, c.d, dunkel(c.t, 0.5), c.l]) },
  ruesche: { arm: 'puff', hoch: true, mal: c => (c.vorn && c.m > 4 ? ((c.u + c.v) % 2 ? '#ffffff' : c.l) : c.t), mehr(q, c) { for (let i = 0; i < 3; i++) q(7 - i, 2, 1, (s, u) => (u % 2 ? '#ffffff' : c.l), 0, 32.4 - i * 2.6, -4.6); q(12, 2, 9, (s, u) => (u % 2 ? '#ffffff' : c.l), 0, 34.4, 0); } },
  batik: { arm: 'kurz', mal: c => { const r = Math.hypot(c.u - 7.5, c.v - 7), w = Math.atan2(c.v - 7, c.u - 7.5); return ['#ff5f9e', '#ffd33d', '#4fd0c0', '#8a5cff', '#ff8a2a'][Math.floor(r * 0.9 + w * 0.8 + 10) % 5]; }, ae: (c, v) => ['#ff5f9e', '#ffd33d', '#4fd0c0'][v % 3] },
  mieder: { arm: 'puff', weiss: true, mal: c => (c.vorn && c.v === 1 && c.m > 5 ? c.haut : c.v < (c.vorn ? 4 : 2) && !(c.m === 2 || c.m === 3) ? '#fffaf2' : c.vorn && c.m > 5 ? (c.v % 2 ? '#ffcf33' : '#fff1d8') : c.v === 14 || c.m === 5 && c.vorn ? c.d : (c.u * 3 + c.v * 5) % 11 === 0 ? c.l : c.t) },
  knochen: { arm: 'lang', mal: c => knochen({ ...c, t: '#17181f' }), ae: (c, v, u) => (u > 1 && u < 4 && v % 6 !== 5 ? '#f4f1e8' : '#17181f') },
  frack: { arm: 'lang', hoch: true, mal: c => { const W = 7 - c.v * 0.62; if (c.vorn && c.m > 7 - Math.max(1, W)) return c.v > 2 && c.v % 3 === 0 && c.m === 7 ? '#23242c' : '#ffffff'; return c.vorn && c.m > 6 - Math.max(1, W) ? c.l : c.v === 14 ? c.d : c.t; }, mehr(q, c) { for (const s of S2) q(3, 3, 1, '#c21f35', s * 2.2, 32.6, -4.6); q(1.6, 1.6, 1.4, '#7d0f1e', 0, 32.6, -4.8); q(12, 2, 9, (s, u) => (s === 'v' ? '#ffffff' : c.t), 0, 34.2, 0); for (const s of S2) q(5, 9, 1, c.t, s * 4, 14, 4.6, [0.1, 0, 0]); } },
  feuer: { arm: 'lang', mal: c => flamme(c.u, c.v, 6, c.t), ae: (c, v, u) => flamme(u, v, 5, c.t) },
  weltall: { arm: 'lang', mal: c => { const r = c.vorn && Math.hypot(c.u - 7.5, c.v - 7); return c.vorn && r < 3 ? (c.v < 6 ? '#ffc27a' : c.v < 8 ? '#f08a4a' : '#c45a3a') : c.vorn && c.v === 7 && c.m > 1 && c.m < 5 ? '#fff0c0' : sterne(c.u + (c.s === 'h' ? 9 : 0), c.v); }, ae: (c, v, u) => sterne(u + 3, v) },
  ritter: { arm: 'lang', hoch: true, mal: c => (c.vorn && (c.m === 7 || c.v > 5 && c.v < 8) && c.m > 3 && c.v > 1 && c.v < 13 ? '#c22b3a' : c.v % 5 === 4 ? '#6f7c8c' : (c.u * 5 + c.v * 3) % 11 === 0 ? '#f2f6fb' : c.m < 2 && c.vorn ? '#8b98a8' : '#b4c0cf'), ae: (c, v, u) => (v % 4 === 3 ? '#6f7c8c' : (u + v) % 5 ? '#b4c0cf' : '#eef3f9'), mehr(q) { for (const s of S2) { q(9, 5, 10, (t, u, v) => (v === 4 ? '#c98a00' : v === 0 ? '#eef3f9' : '#b4c0cf'), s * 10.6, 33.6, 0, [0, 0, -s * 0.2]); } q(13, 2, 10, '#8b98a8', 0, 34.2, 0); } },
  drache: { arm: 'lang', hoch: true, mal: c => (c.vorn && c.m > 4 && c.v > 1 ? (c.v % 3 === 0 ? '#c98a00' : '#ffd86b') : schuppe(c.u, c.v, c.t, c.d, c.l)), ae: (c, v, u) => schuppe(u, v, c.t, c.d, c.l), mehr(q, c) { for (const s of S2) { q(8, 4, 9, (t, u, v) => schuppe(u, v, c.t, c.d, c.l), s * 10.6, 34, 0, [0, 0, -s * 0.2]); for (const z of [-2.4, 2.4]) q(2, 4, 2, '#fff0c8', s * 13, 37, z, [0, 0, -s * 0.5]); } for (let i = 0; i < 4; i++) q(2, 3, 3, '#ffd86b', 0, 32 - i * 4, 5.2, [0.5, 0, 0]); q(13, 2, 9, c.d, 0, 34.4, 0); } }
};
function kragen(q, c) { for (const s of S2) q(4, 2, 2, c.weiss ? '#ffffff' : c.l, s * 3, 33.6, -4.2, [0, 0, s * 0.5]); q(11, 2, 7, (s, u) => (s === 'v' && u > 2 && u < 8 ? null : c.weiss ? '#ffffff' : c.l), 0, 34.5, 0.8); }
function muster(c) { const W = '#ffffff', x = c.u % 8, y = c.v; if (y === 3 || y === 11) return c.u % 2 ? W : c.t; if (y === 1 || y === 13) return c.u % 4 === 0 ? W : c.t; if (y > 4 && y < 10) { const k = y - 7, m = Math.abs(x - 3.5) - 0.5; return Math.abs(k) === m || k === 0 && m < 3 ? W : c.t; } return c.t; }

// ---- Jacken: offene Schale über dem Oberteil. offen = so viele Pixel sind in der Mitte frei (halbe Breite) ----
export const JACKE = {
  weste: { arm: null, farbe: '#5a4632', offen: 4, mal: c => (c.vorn && c.v % 4 === 2 && c.m === 4 ? '#ffd33d' : c.u % 4 === 0 ? c.d : c.t) },
  strick: { farbe: '#c58a4a', offen: 3, mal: c => (c.v > 13 ? c.d : (c.u + (c.v % 2)) % 3 === 0 ? c.d : c.t) },
  regen: { farbe: '#ffcf1f', offen: 0, mal: c => (c.vorn && c.m === 8 ? (c.v % 3 === 1 ? '#e8edf3' : c.d) : c.v === 11 && c.vorn && c.m > 1 && c.m < 6 ? c.d : c.t), mehr(q, c) { q(13, 6, 4, c.t, 0, 33, 6.4); q(13, 2, 10, (s, u) => (s === 'v' && u > 3 && u < 9 ? null : c.d), 0, 35, 0); } },
  jeans: { farbe: '#44719f', offen: 3, mal: c => (c.v === 14 ? c.d : c.vorn && c.m === 5 && c.v % 4 === 1 ? '#ffd9a0' : c.v === 4 || c.m === 2 && c.v > 4 ? hell(c.t, 0.22) : c.vorn && c.v === 5 && c.m < 5 ? c.d : c.t), mehr: jackenkragen },
  sport: { farbe: '#1c5fc4', offen: 0, mal: c => (c.vorn && c.m === 8 ? '#dfe6ee' : c.v === 5 || c.v === 7 ? '#ffffff' : c.v > 13 ? c.d : c.t), ae: (c, v, u) => (u === 2 || u === 4 ? '#ffffff' : c.t), mehr(q, c) { q(12, 3, 9, (s, u) => (s === 'v' && u > 4 && u < 7 ? '#dfe6ee' : c.d), 0, 35, 0); } },
  college: { farbe: '#a11d33', offen: 3, mal: c => (c.v > 13 ? (c.v === 14 ? '#ffffff' : c.d) : c.vorn && c.u > 2 && c.u < 6 && c.v > 3 && c.v < 9 ? (c.u === 3 || c.v === 4 || c.v === 8 || c.v === 6 ? '#ffd33d' : c.t) : c.vorn && c.m === 5 && c.v % 3 === 1 ? '#ffffff' : c.t), ae: (c, v) => '#f3ead6' },
  leder: { farbe: '#1c1b22', offen: 3, mal: c => (c.vorn && c.m === 5 ? (c.v % 2 ? '#d9dee6' : '#6b6f7a') : (c.u * 5 + c.v) % 9 === 0 ? c.l : c.v === 13 ? c.d : c.t), mehr(q, c) { jackenkragen(q, c); for (const s of S2) q(3, 5, 1, c.l, s * 5, 31, -5.6, [0, 0, -s * 0.3]); } },
  mantel: { farbe: '#b08a58', offen: 2, lang: 13, mal: c => (c.vorn && c.m === 5 && c.v % 5 === 2 ? '#4a3320' : c.v === 13 ? c.d : c.t), mehr: jackenkragen },
  fell: { farbe: '#e8dccb', offen: 2, lang: 9, mal: c => ((c.u * 7 + c.v * 5) % 4 === 0 ? c.d : (c.u * 3 + c.v) % 5 === 0 ? c.l : c.t), mehr(q, c) { const P = (s, u, v) => ((u * 7 + v * 5) % 4 === 0 ? c.d : c.l); q(16, 4, 5, P, 0, 34.4, 5); for (const s of S2) q(5, 4, 10, P, s * 7.6, 34.4, 0); } },
  zirkus: { farbe: '#c21f2e', offen: 3, lang: 7, mal: c => (c.vorn && c.m > 2 && c.m < 6 && c.v % 3 === 1 ? '#ffd33d' : c.m === 6 && c.vorn || c.v === 15 ? '#ffd33d' : c.t), mehr(q) { for (const s of S2) { q(8, 2, 9, '#ffd33d', s * 10.6, 35, 0); q(1, 3, 9, (t, u) => (u % 2 ? '#ffd33d' : '#c98a00'), s * 14.2, 33.4, 0); } } },
  sterne: { farbe: '#231a5c', offen: 2, lang: 15, mal: c => sterne(c.u, c.v), ae: (c, v, u) => sterne(u, v + 4), mehr(q) { q(13, 4, 10, (s, u, v) => (s === 'v' && u > 3 && u < 9 ? null : v === 0 ? '#ffd86b' : '#3b2288'), 0, 35.4, 0.4); for (const [x, y] of [[-6, 28], [6, 22], [-7, 14], [7, 9]]) q(3, 3, 1, tafel(['.Y.', 'YYY', '.Y.'], { Y: '#fff2a0' }), x, y, -5.9, null, { licht: true }); } }
};
function jackenkragen(q, c) { for (const s of S2) q(5, 2, 9, c.l, s * 5.4, 34.8, 0, [0, 0, -s * 0.2]); q(12, 3, 2, c.l, 0, 34.6, 5); }
const saum = (F, D) => (s, u, v) => (s === 'o' || s === 'u' ? D : u % 5 === 0 ? D : F);

// ---- Hosen und Röcke: bis = so viele Zeilen des Beins (von 17) sind bedeckt; rock(q, c) hängt an der Hüfte ----
const rockreihe = (q, reihen, mal) => reihen.forEach(([w, d, y, k = 4], i) => q(w, k, d, (s, u, v) => mal(s, u, v + i * k, i), 0, y, 0));
export const HOSE = {
  jeans: { bis: 13, mal: c => (c.q === 'v' && c.v === 6 && c.u > 1 && c.u < 6 ? hell(c.t, 0.1) : (c.q === 'r' || c.q === 'l') && c.u === 4 ? hell(c.t, 0.12) : c.v === 12 ? c.d : c.t) },
  stoff: { bis: 13, mal: c => (c.q === 'v' && c.u === 4 ? c.l2 : c.v === 12 ? c.d : c.t) }, leggings: { bis: 15, mal: c => ((c.q === 'r' || c.q === 'l') && c.u > 2 && c.u < 5 ? '#ffffff' : c.t) },
  shorts: { bis: 6, mal: c => (c.v === 5 ? c.d : c.t) }, jogging: { bis: 14, mal: c => ((c.q === 'r' || c.q === 'l') && (c.u === 3 || c.u === 5) ? '#ffffff' : c.v > 11 ? c.d : c.t) },
  umschlag: { bis: 12, mal: c => (c.v > 9 ? (c.v === 10 ? hell(c.t, 0.5) : hell(c.t, 0.35)) : (c.q === 'r' || c.q === 'l') && c.u === 4 ? c.d : c.t) }, jeansshorts: { bis: 5, mal: c => (c.v === 4 ? ((c.u * 3) % 4 ? hell(c.t, 0.6) : null) : c.v === 3 ? hell(c.t, 0.25) : c.t) },
  risse: { bis: 13, mal: c => (c.q === 'v' && (c.v > 5 && c.v < 9 && c.u > 1 && c.u < 7 || c.v === 3 && c.u > 3 && c.u < 7) ? (c.v % 2 ? c.haut : hell(c.t, 0.6)) : c.v === 12 ? hell(c.t, 0.3) : c.t) },
  cargo: { bis: 14, mal: c => (c.v === 13 ? c.d : c.t), bein(q, c, x) { q(2, 5, 5, (s, u, v) => (v === 0 ? c.d : v === 1 && u === 2 ? '#d9dee6' : c.l2), x * 4.6, 8.4, 0); } },
  karo: { bis: 13, mal: c => (c.u % 4 === 0 ? (c.v % 4 === 0 ? '#ffd33d' : c.d) : c.v % 4 === 0 ? c.d : c.t) },
  schlag: { bis: 12, mal: c => ((c.q === 'r' || c.q === 'l') && c.u === 4 ? c.l : c.t), bein(q, c) { q(9, 3, 9, c.t, 0, 6.6, 0); q(10, 4, 11, (s, u, v) => (v === 3 ? c.d : v === 0 ? c.l2 : c.t), 0, 3.4, -0.4); } },
  latz: { bis: 13, mal: c => (c.v === 12 ? c.l : c.t), rock(q, c) { q(17, 5, 9, c.t, 0, 19, 0); q(10, 8, 1, (s, u, v) => (v > 2 && v < 7 && u > 2 && u < 7 ? (v === 3 ? c.d : c.l2) : c.t), 0, 25, -4.8); for (const s of S2) { q(2, 9, 1, c.t, s * 4, 30, -4.7); q(2, 1, 10, c.t, s * 4, 34.4, 0); q(2, 14, 1, c.t, s * 4, 28, 4.7); q(2, 2, 1, '#ffd33d', s * 4, 28.4, -5.3); } } },
  tarn: { bis: 13, mal: c => fleck(c.u, c.v, [c.t, c.d, dunkel(c.t, 0.5), c.l]) }, leder: { bis: 14, mal: c => ((c.u * 5 + c.v) % 9 === 0 ? c.l : (c.q === 'r' || c.q === 'l') && c.u === 4 ? c.d : c.t) },
  mini: { bis: 0, rock: (q, c) => rockreihe(q, [[17, 9, 17], [19, 11, 13.4]], (s, u, v) => (v > 6 ? c.d : c.t)) }, falten: { bis: 0, rock: (q, c) => rockreihe(q, [[17, 9, 17], [20, 12, 13.6]], (s, u) => (u % 4 ? c.t : c.d)) },
  schotten: { bis: 0, rock: (q, c) => { rockreihe(q, [[17, 9, 17], [19, 11, 13.4, 4], [20, 12, 10.4, 3]], (s, u, v) => (u % 5 === 0 ? (v % 4 === 0 ? '#ffd33d' : c.d) : v % 4 === 0 ? c.d : u % 5 === 2 ? c.l2 : c.t)); q(4, 5, 1, (s, u, v) => (v > 2 ? '#ffffff' : '#4a3320'), 0, 14, -6.2); } },
  langrock: { bis: 0, rock: (q, c) => rockreihe(q, [[17, 9, 17], [18, 10, 13], [19, 11, 9], [20, 12, 5]], (s, u, v) => (v > 14 ? c.d : u % 5 === 0 ? c.d : c.t)) },
  dirndl: { bis: 0, rock(q, c) { [[17, 9, 16.6], [19, 12, 14.2], [21, 15, 11.8]].forEach(([w, d, y], i) => { q(w, 3, d, (s, u, v) => (v === 2 && i > 1 ? '#ffcf33' : u % 4 === 0 ? c.d : c.t), 0, y, 0); q(9 + i, 3, 1, (s, u, v) => (i > 1 && v === 2 ? '#fff6e0' : (u + i) % 3 === 1 ? '#f2bf62' : '#ffd98a'), 0, y, -d / 2 - 0.4); }); } },
  tutu: { bis: 0, rock(q, c) { q(17, 3, 9, c.t, 0, 17, 0); for (const [w, y] of [[24, 16], [28, 14.6], [25, 13.2]]) { const F = (s, u, v) => ((u + v) % 3 === 0 ? c.l : (u + v) % 3 === 1 ? '#ffffff' : hell(c.t, 0.25)); q(w, 1, w * 0.62, F, 0, y, 0); q(w * 0.72, 1, w * 0.84, F, 0, y + 0.1, 0); } } },
  ball: { bis: 0, rock(q, c) { rockreihe(q, [[17, 10, 17.4, 3], [20, 13, 14.6, 3], [23, 17, 11.6, 3], [26, 20, 8.6, 3], [28, 22, 5.6, 3], [29, 24, 2.4, 3]], (s, u, v, i) => (v % 3 === 2 ? c.l : (u * 5 + v * 3) % 13 === 0 ? '#ffffff' : u % 6 === 0 ? c.d : c.t)); for (const s of S2) q(3, 2, 1, '#ffd33d', s * 2, 18, -5.4); } },
  weltall: { bis: 15, mal: c => sterne(c.u + 4, c.v) }, ritter: { bis: 15, mal: c => (c.v % 5 === 4 ? '#6f7c8c' : (c.u * 5 + c.v * 3) % 11 === 0 ? '#f2f6fb' : '#b4c0cf'), bein(q) { q(6, 4, 2, (s, u, v) => (v === 1 ? '#ffcf33' : '#dfe7f0'), 0, 9, -4.6); } }
};

// ---- Schuhe: ab = erste Zeile des Beins, die zum Schuh gehört; mehr(q, c, x) malt Kappe und Beiwerk ----
const SOHLE = '#f4f4f4', kappe = (q, k, d, mal) => q(8, k, d, mal, 0, k / 2, -4 - d / 2 + 0.02);
export const SCHUH = {
  turn: { ab: 14, socke: '#ffffff', mal: c => (c.v === 16 ? (c.t === '#ffffff' || c.t === '#f1f3f6' ? '#aebccb' : SOHLE) : c.q === 'v' && c.u > 2 && c.u < 5 ? c.d : c.t), mehr: (q, c) => kappe(q, 3, 3, (s, u, v) => (s !== 'o' && v === 2 ? (c.t === '#ffffff' || c.t === '#f1f3f6' ? '#aebccb' : SOHLE) : c.t)) },
  barfuss: { ab: 17, mal: c => c.haut, mehr: (q, c) => kappe(q, 2, 3, (s, u) => (s === 'v' && u % 2 ? dunkel(c.haut, 0.8) : c.haut)) },
  latschen: { ab: 16, mal: c => c.d, mehr(q, c) { q(8, 1, 12, c.d, 0, 0.5, -2); kappe(q, 2, 3, (s, u, v) => (s !== 'o' && v === 1 ? c.d : s === 'v' && u % 2 ? dunkel(c.haut, 0.8) : c.haut)); q(8.6, 2, 3, (s, u) => (u === 3 || u === 5 ? '#ffffff' : c.t), 0, 2.4, -4.6); } },
  sandalen: { ab: 16, mal: () => '#6b4426', mehr(q, c) { q(8, 1, 12, '#6b4426', 0, 0.5, -2); kappe(q, 2, 3, (s, u, v) => (s !== 'o' && v === 1 ? '#6b4426' : s === 'v' && u % 2 ? dunkel(c.haut, 0.8) : c.haut)); q(8.5, 1, 1.4, c.t, 0, 1.8, -5); q(8.5, 1.4, 8.5, c.t, 0, 3.4, 0); q(1.6, 1, 4, c.t, 0, 2.4, -4.6); } },
  sneaker: { ab: 12, mal: c => (c.v === 16 ? '#c4a77d' : c.v === 15 ? '#ffffff' : (c.q === 'r' || c.q === 'l') && (c.u + c.v) % 3 === 0 ? c.akzent : c.q === 'h' && c.v === 12 ? c.akzent : c.t), mehr: (q, c) => kappe(q, 4, 4, (s, u, v) => (s === 'u' || s !== 'o' && v === 3 ? '#c4a77d' : s === 'o' ? (u > 2 && u < 5 ? (v % 2 ? c.akzent : '#ffffff') : c.t) : v === 2 ? '#ffffff' : c.t)) },
  ballerina: { ab: 15, mal: c => (c.v === 16 ? c.d : c.t), mehr(q, c) { kappe(q, 2, 4, (s, u, v) => (s === 'o' && v > 1 && u > 1 && u < 6 ? c.haut : s !== 'o' && v === 1 ? c.d : c.t)); q(4, 1, 1, c.l, 0, 2.4, -7); } },
  leinen: { ab: 11, mal: c => (c.v === 16 || c.v === 15 ? '#f6f4ee' : c.q === 'v' && c.u > 1 && c.u < 6 ? (c.v % 2 ? '#f6f4ee' : c.d) : (c.q === 'r' || c.q === 'l') && c.v === 12 && c.u === 4 ? '#ffffff' : c.t), mehr: (q, c) => kappe(q, 3, 5, (s, u, v) => (s === 'o' ? (v > 2 ? (u > 1 && u < 6 && v % 2 ? '#f6f4ee' : c.t) : '#f6f4ee') : v === 2 ? '#f6f4ee' : v === 1 ? c.d : s === 'v' ? '#f6f4ee' : c.t)) },
  gummi: { ab: 9, mal: c => (c.v === 16 ? c.d : c.v === 9 ? c.l : c.q === 'v' && c.v === 11 && c.u === 2 ? c.l : c.t), mehr(q, c) { q(9, 2, 9, c.l, 0, 8, 0); kappe(q, 4, 4, (s, u, v) => (s !== 'o' && v === 3 ? c.d : u === 2 ? c.l : c.t)); } },
  haferl: { ab: 13, socke: '#fffaf2', mal: c => (c.v === 16 ? '#2b1a10' : c.t), mehr(q, c) { kappe(q, 4, 3, (s, u, v) => (s !== 'o' && v === 3 ? '#2b1a10' : c.t)); q(4, 2, 1, '#dfe4ea', 0, 3.2, -7); } },
  stiefel: { ab: 8, mal: c => (c.v === 16 ? '#1a1510' : c.q === 'v' && c.u > 2 && c.u < 5 ? (c.v % 2 ? '#d9c08a' : c.d) : c.v === 8 ? c.l : c.t), mehr: (q, c) => kappe(q, 4, 4, (s, u, v) => (s !== 'o' && v === 3 ? '#1a1510' : v === 0 && u === 2 ? c.l : c.t)) },
  plateau: { ab: 11, mal: c => (c.v > 13 ? (c.v % 2 ? '#1c1d26' : '#34363f') : c.t), mehr(q, c) { kappe(q, 5, 4, (s, u, v) => (s !== 'o' && v > 2 ? (v % 2 ? '#1c1d26' : '#34363f') : c.t)); q(8.6, 1, 8.6, '#ffd33d', 0, 4.4, 0); } },
  hase: { ab: 12, mal: c => ((c.u + c.v) % 4 ? '#f7f3ee' : '#e3dcd4'), mehr(q) { const W = (s, u, v) => ((u + v) % 4 ? '#f7f3ee' : '#e3dcd4'); q(9, 4, 10, W, 0, 2, -3); for (const s of S2) { q(2, 5, 1, W, s * 2, 6, -5.4, [0.5, 0, -s * 0.2]); q(1, 3, 1, '#ff9fc4', s * 2, 6, -5.9, [0.5, 0, -s * 0.2]); q(1, 1, 1, '#1c1d26', s * 2, 2.8, -8.2); } q(2, 1, 1, '#ff7fa8', 0, 1.8, -8.3); } },
  cowboy: { ab: 7, mal: c => (c.v === 16 ? '#2a1a10' : (c.q === 'v' || c.q === 'h') && (c.u + c.v) % 4 === 0 && c.v < 13 ? c.l : c.t), mehr(q, c) { q(8.8, 2, 8.8, (s, u) => (s === 'v' && u > 2 && u < 5 ? null : c.t), 0, 10.4, 0); kappe(q, 3, 4, (s, u, v) => (s !== 'o' && v === 2 ? '#2a1a10' : c.t)); q(4, 2, 2, c.t, 0, 1.2, -8.6); q(3, 3, 1, tafel(['.Y.', 'YYY', '.Y.'], { Y: '#ffcf33' }), 0, 4, 4.6); } },
  roll: { ab: 10, hoch: 3, mal: c => (c.v > 13 ? null : c.v === 13 ? '#e8edf3' : c.q === 'v' && c.u > 2 && c.u < 5 ? (c.v % 2 ? '#ffffff' : c.d) : c.t), mehr(q, c) { q(8, 3, 4, (s, u, v) => (v === 2 ? '#e8edf3' : c.t), 0, 4.6, -6); for (const z of [-6, 2.4]) for (const s of S2) { q(3, 3, 3, (t, u, v) => (u === 1 && v === 1 ? '#ffffff' : '#ff5fae'), s * 2.8, 1.5, z); } q(4, 1.4, 11, '#8b98a8', 0, 2.8, -2); } },
  leucht: { ab: 12, mal: c => (c.v > 14 ? null : c.v === 12 ? c.l : c.t), mehr(q, c) { const G = (s, u, v) => ['#19f0dc', '#a45cff', '#ff4fae'][Math.floor((u + (s === 'r' || s === 'l' ? 0 : 3)) / 3) % 3]; kappe(q, 4, 4, (s, u, v) => (v > 2 && s !== 'o' ? null : u > 2 && u < 5 && s === 'o' ? '#ffffff' : c.t)); q(8.6, 1.8, 8.6, G, 0, 1, 0, null, { licht: true }); q(8.6, 1.8, 4.6, G, 0, 1, -6, null, { licht: true }); } },
  fluegel: { ab: 12, mal: c => (c.v === 16 ? '#c98a00' : c.v === 12 ? '#fff2a8' : '#ffcf33'), mehr(q, c, x) { kappe(q, 3, 3, (s, u, v) => (v === 2 && s !== 'o' ? '#c98a00' : '#ffcf33')); const F = { W: '#ffffff', G: '#cfe0f0' }; for (const s of S2) q(1, 7, 8, (t, u, v) => (t === 'l' || t === 'r' ? (b => (b && b !== '.' ? F[b] : null))(['......WW', '...WWWWG', '.WWWWWG.', 'WWWWWG..', '.WWWWG..', '..WWG...', '...G....'][v][t === 'r' ? 7 - u : u]) : null), s * 5, 7, 3.4, [0, s * 0.3, 0]); } },
  rakete: { ab: 7, mal: c => (c.v === 7 || c.v === 12 ? '#e0263a' : c.v === 16 ? '#5a6474' : (c.u + c.v) % 6 === 0 ? '#ffffff' : '#c9d2de'), mehr(q, c, x) { kappe(q, 4, 4, (s, u, v) => (v === 3 && s !== 'o' ? '#5a6474' : u > 2 && u < 5 ? '#e0263a' : '#c9d2de')); q(9, 2, 9, '#e0263a', 0, 10, 0); q(4, 6, 3, '#5a6474', 0, 4.4, 5.4); q(3, 3, 2, '#ffb02a', 0, 1, 5.6, null, { licht: true }); q(1.6, 2, 1.6, '#fff2a0', 0, 0, 5.8, null, { licht: true }); for (const s of S2) q(1, 5, 4, '#e0263a', s * 4.6, 3, 3.4); } }
};

// ---- Hals: z = vorderste Fläche der Kleidung ----
export const HALS = {
  tuch(q, z) { const R = (s, u, v) => ((u + v) % 4 === 0 ? '#ffffff' : '#d02f38'); q(13, 3, 10, (s, u) => (s === 'o' || s === 'u' ? null : R(s, u, 1)), 0, 34.4, 0); for (let i = 0; i < 4; i++) q(9 - i * 2.4, 2, 1, R, 0, 32.6 - i * 1.8, z - 0.3); },
  schal(q, z) { const R = (s, u, v) => (s === 'o' || s === 'u' ? '#2f7a55' : Math.floor((u + v) / 2) % 3 ? '#2f9a4c' : '#f3ead6'); q(15, 4, 12, R, 0, 34.8, 0); q(5, 12, 2, (s, u, v) => (v > 10 ? (u % 2 ? '#f3ead6' : null) : Math.floor(v / 2) % 3 ? '#2f9a4c' : '#f3ead6'), 3.6, 28, z - 1); },
  fliege(q, z) { for (const s of S2) q(4, 4, 2, (t, u, v) => ((s > 0 ? u < 1 : u > 2) && (v === 0 || v === 3) ? null : (u + v) % 3 ? '#e0263a' : '#ff6a7a'), s * 2.8, 32.8, z - 0.6); q(2, 2, 2.4, '#8c1022', 0, 32.8, z - 0.8); },
  perlen(q, z) { for (let i = 0; i < 9; i++) { const w = (i - 4) / 4; q(1.7, 1.7, 1.7, i % 2 ? '#ffffff' : '#f3e6e0', w * 5.6, 32.6 - (1 - w * w) * 3.4, z - 0.4); } },
  herz(q, z) { for (let i = 0; i < 9; i++) { const w = (i - 4) / 4; q(1, 1, 1, '#ffd33d', w * 5, 33 - (1 - Math.abs(w)) * 4, z - 0.2); } q(5, 4, 1, tafel(['.R.R.', 'RWRRR', '.RRR.', '..R..'], { R: '#ff3d78', W: '#ffc0d4' }), 0, 27.4, z - 0.5); },
  blumen(q, z) { const F = ['#ff5f9e', '#ffd33d', '#ff8a2a', '#ffffff', '#a45cff']; for (let i = 0; i < 13; i++) { const w = (i - 6) / 6; q(3, 3, 2, (s, u, v) => (s === 'v' && u === 1 && v === 1 ? '#fff2a0' : F[i % 5]), w * 6.6, 33.4 - (1 - w * w) * 7.4, z - 0.8); } for (let i = 0; i < 6; i++) q(3, 3, 3, F[i % 5], (i - 2.5) * 2.4, 34.8, 4.4); },
  medaille(q, z) { for (const s of S2) q(2, 9, 1, (t, u) => (u ? '#e0263a' : '#ffffff'), s * 2.6, 30.4, z - 0.2, [0, 0, s * 0.34]); q(6, 6, 1, tafel(['.GGGG.', 'GYYYYG', 'GYWWYG', 'GYYWYG', 'GYYYYG', '.GGGG.'], { G: '#c98a00', Y: '#ffcf33', W: '#fff6c0' }), 0, 24, z - 0.6); },
  gold(q, z) { for (let i = 0; i < 9; i++) { const w = (i - 4) / 4; q(2.6, 2.2, 1.6, i % 2 ? '#ffcf33' : '#e0a512', w * 5.4, 33 - (1 - w * w) * 6, z - 0.6, [0, 0, w * 1.1]); } q(4, 4, 1.4, (s, u, v) => ((u + v) % 3 ? '#ffcf33' : '#fff2a8'), 0, 24.6, z - 0.7); },
  diamant(q, z) { for (let i = 0; i < 11; i++) { const w = (i - 5) / 5; q(1.8, 1.8, 1.4, i % 2 ? '#dffaff' : '#9fe8ff', w * 5.8, 33 - (1 - w * w) * 5, z - 0.5, null, { licht: true }); } q(4, 5, 1.4, (s, u, v) => (v > 3 && (u === 0 || u === 3) ? null : (u + v) % 2 ? '#7fe0ff' : '#ffffff'), 0, 25.6, z - 0.7, null, { licht: true }); }
};

// ---- Rücken: z = hinterste Fläche der Kleidung ----
const gurte = (q, z, f) => { for (const s of S2) { q(2, 14, 1, f, s * 5, 27.6, -z - 0.2); q(2, 1, z * 2, f, s * 5, 34.7, 0); } };
/* Flügel aus Zeichen: innen links, einmal je Seite */
/* Flügelbilder sind klein gezeichnet und werden hier größer gemacht: erst doppelt mit weichen Kanten, dann auf das Maß */
const FLUEGEL = 1.6;
const gross = (b, k = FLUEGEL) => {
  const c = (x, y) => b[y]?.[x] ?? '.', fein = (X, Y) => { const x = X >> 1, y = Y >> 1, m = c(x, y), s = c(x + (X % 2 ? 1 : -1), y), t = c(x, y + (Y % 2 ? 1 : -1)); return s === t && s !== c(x + (X % 2 ? -1 : 1), y) && t !== c(x, y + (Y % 2 ? -1 : 1)) ? s : m; };
  return Array.from({ length: Math.round(b.length * k) }, (_, y) => Array.from({ length: Math.round(b[0].length * k) }, (_, x) => fein(Math.floor((x + 0.5) * 2 / k), Math.floor((y + 0.5) * 2 / k))).join(''));
};
const fluegel = (q, z, klein, farben, { y = 28, winkel = 0.35, licht = false, neig = 0 } = {}) => { const bild = gross(klein), n = bild[0].length, k = bild.length; for (const s of S2) q(n, k, 1, (t, u, v) => { if (t !== 'v' && t !== 'h') return null; const x = t === 'v' ? (s > 0 ? n - 1 - u : u) : s > 0 ? u : n - 1 - u, c = bild[v][n - 1 - x]; return c === '.' ? null : farben[c]; }, s * (2 + Math.cos(winkel) * n / 2), y, z + 1 + Math.sin(winkel) * n / 2, [neig, -s * winkel, 0], licht ? { licht: true } : undefined); };
/* Stoff, der hinten herunterhängt und unten weiter wird */
const stoff = (q, z, reihen, mal) => { let y = 34.6, t = z + 0.6; reihen.forEach(([w, k], i) => { q(w, k, 1, (s, u, v) => mal(s, u, v + reihen.slice(0, i).reduce((a, b) => a + b[1], 0), w, i), 0, y - k / 2, t + i * 0.75, [-0.09, 0, 0]); y -= k - 0.3; }); };
export const RUECKEN = {
  rucksack: { farbe: '#e0503a', mal(q, z, F, D, L) { gurte(q, z, D); q(12, 13, 6, (s, u, v) => (v === 12 ? D : F), 0, 26, z + 3); q(12.6, 4, 6.6, (s, u, v) => (v === 3 ? D : L), 0, 31.6, z + 3); q(8, 6, 2, (s, u, v) => (v === 1 ? '#ffd33d' : D), 0, 23, z + 6.6); q(4, 2, 2, D, 0, 34.2, z + 2); } },
  ranzen: { farbe: '#1c5fc4', mal(q, z, F, D, L) { gurte(q, z, D); q(14, 13, 6, F, 0, 26, z + 3); q(14.6, 8, 1, (s, u, v) => (v === 7 ? '#ffffff' : (u + v) % 7 === 0 ? L : F), 0, 28.4, z + 6.4); for (const s of S2) q(3, 3, 1, '#ffe04a', s * 4, 23.6, z + 7, null, { licht: true }); q(14.8, 2, 6.4, D, 0, 32.8, z + 3); } },
  baer: { farbe: '#9a6236', mal(q, z, F, D, L) { gurte(q, z, D); q(12, 12, 6, F, 0, 24, z + 3); q(7, 7, 1, L, 0, 23.4, z + 6.4); q(11, 9, 6, F, 0, 33.6, z + 4.4); q(5, 4, 2, L, 0, 32, z + 8); q(2, 1, 1, '#1c1d26', 0, 33, z + 9.2); for (const s of S2) { q(4, 4, 2, F, s * 5, 38.6, z + 4.4); q(2, 2, 1, L, s * 5, 38.6, z + 5.8); q(1, 2, 1, '#1c1d26', s * 2.8, 35.4, z + 7.6); q(4, 4, 4, D, s * 6.6, 26.6, z + 5); q(4, 4, 4, D, s * 4, 18.4, z + 6); } } },
  gitarre: { farbe: '#c4622a', mal(q, z, F, D, L) { q(2, 24, 1, '#3a2418', 0, 27, -z - 0.3, [0, 0, 0.62]); const w = [0, 0, 0.6], o = (r, a) => [Math.sin(-0.6) * -r * -1 + a * Math.cos(0.6), 26 + Math.cos(0.6) * r + a * Math.sin(0.6)]; const e = (W, H, T, f, r, zz) => { const [x, y] = o(r, 0); q(W, H, T, f, x, y, z + zz, w); }; e(13, 8, 3, F, -9, 2.2); e(9, 4, 3, F, -3.6, 2.2); e(11, 5, 3, F, 0, 2.2); e(4, 4, 1, '#241410', -2.6, 4); e(7, 1, 1, D, -9, 4); e(2, 18, 2, '#4a2c1a', 9, 2.6); e(4, 5, 2, D, 20, 2.6); for (const s of S2) e(0.5, 24, 0.6, '#f3ead6', 4, 4.2); } },
  umhang: { farbe: '#d02f38', mal(q, z, F, D, L) { stoff(q, z, [[16, 7], [18, 8], [20, 8], [22, 7]], (s, u, v, w) => (v > 28 ? '#ffcf33' : u % 5 === 2 ? D : F)); q(17, 2, 11, (s, u) => (s === 'v' && u > 5 && u < 11 ? null : D), 0, 35, 0.4); for (const s of S2) q(3, 3, 1.4, '#ffcf33', s * 5.4, 34, -5.8); } },
  panzer: { farbe: '#4f9a3a', mal(q, z, F, D, L) { const P = (s, u, v) => ((u + (v >> 2) * 3) % 6 === 0 || v % 4 === 0 ? D : (u + v) % 5 === 0 ? L : F); q(17, 17, 2, '#d8b46a', 0, 26, z + 1); q(15, 15, 3, P, 0, 26, z + 3); q(11, 11, 3, P, 0, 26, z + 5); q(6, 6, 2, P, 0, 26, z + 7); gurte(q, z, '#7a5a2c'); } },
  feen: { mal(q, z) { fluegel(q, z, ['........PPPP..', '.....PPPWWWP..', '...PPWWWWWP...', '..PWWWBWWP....', '.PWWBWWWP.....', 'PWWWWWPP......', 'PWWWPP........', 'PWWWWPP.......', '.PWWBWWP......', '..PWWWWWP.....', '...PPWWWP.....', '.....PPPP.....'], { P: '#ff9fe0', W: '#dff4ff', B: '#b9a6ff' }, { y: 29, winkel: 0.4 }); } },
  falter: { mal(q, z) { fluegel(q, z, ['......KKKKKK..', '....KKOOOOOOK.', '..KKOOYYOOWOK.', '.KOOOYYYOOOOK.', 'KOOOOOYOOOWK..', 'KOOKOOOOOOK...', 'KKKKKOOOKK....', 'KBBKKKKK......', 'KBBBBWBBK.....', '.KBBBBBBK.....', '..KKBBWK......', '....KKK.......'], { K: '#1c1626', O: '#ff8a1c', Y: '#ffe04a', W: '#ffffff', B: '#3f8bff' }, { y: 28, winkel: 0.45 }); } },
  fleder: { mal(q, z) { fluegel(q, z, ['..........K.....', '.......KKKKKK...', '.....KKPPKPPPKK.', '...KKPPPPKPPPPPK', '.KKPPPPPKPPPPPPK', 'KPPPPPPPKPPPPPPK', 'KPPPPPPKPPPPKPPK', 'KPPPPPPKPPPK.KPK', '.KPPKPPKPPK...KK', '..KK.KPKPK.....K', '......KKK.......', '.......K........'], { K: '#17121f', P: '#4a2c68' }, { y: 29, winkel: 0.42 }); } },
  koenig: { farbe: '#b0142e', mal(q, z, F, D) { const H = (s, u, v) => ((u * 5 + v * 3) % 11 === 0 ? '#1c1d26' : '#fffaf2'); stoff(q, z, [[17, 7], [20, 8], [23, 9], [26, 9]], (s, u, v, w) => (v > 28 || u < 1 || u > w - 2 ? H(s, u, v) : (u % 6 === 3 && v % 5 === 2 ? '#ffcf33' : u % 5 === 0 ? D : F))); q(18, 4, 12, (s, u, v) => (s === 'v' && u > 6 && u < 11 ? null : H(s, u, v)), 0, 35, 0.6); for (const s of S2) q(5, 5, 2, H, s * 6, 32.4, -5.6); q(9, 1, 1, '#ffcf33', 0, 32, -5.8); } },
  engel: { mal(q, z) { const B = ['.............WWW.', '..........WWWWWWW', '.......WWWWWWWWWW', '....WWWWWWWWGWWGW', '..WWWWWWWGWWWGWG.', '.WWWWWGWWWGWWGWG.', 'WWWWWWWGWWGWGWG..', 'WWWGWWWGWGWGWG...', 'WWWWGWWGWGWGG....', '.WWWGWGWGWG......', '..WWGWGWGG.......', '...WGWGW.........', '....GWG..........', '.....G...........']; fluegel(q, z, B, { W: '#ffffff', G: '#c4d6ea' }, { y: 30, winkel: 0.4 }); fluegel(q, z + 0.8, B.slice(1, 9), { W: '#f4f8ff', G: '#dbe7f4' }, { y: 32, winkel: 0.55 }); } },
  duese: { mal(q, z, F, D, L) { gurte(q, z, '#2a2d38'); for (const s of S2) { q(6, 14, 6, (t, u, v) => (v === 3 || v === 11 ? '#e0263a' : (u + v) % 6 === 0 ? '#ffffff' : '#c9d2de'), s * 4, 26, z + 3.4); q(4, 3, 4, '#e0263a', s * 4, 34.4, z + 3.4); q(5, 2, 5, '#4a5262', s * 4, 18.2, z + 3.4); q(4, 3, 4, '#ff8a1c', s * 4, 15.8, z + 3.4, null, { licht: true }); q(2, 4, 2, '#fff2a0', s * 4, 14, z + 3.4, null, { licht: true }); q(1, 7, 5, '#e0263a', s * 7.6, 21.6, z + 4); } q(3, 6, 3, '#4a5262', 0, 27, z + 2.6); } },
  drache: { farbe: '#c22a1d', mal(q, z, F, D, L) { fluegel(q, z, ['.............D....', '..........DDDDDD..', '.......DDDFFDLLLD.', '.....DDFFFFDLLLLLD', '...DDFFFFFDLLLLLLD', '..DLLFFFFDLLLLLLLD', '.DLLLLFFDLLLLLDLLD', 'DLLLLLLDLLLLLD.DLD', 'DLLLLLDLLLLLD...DD', 'DLLDLLDLLLLD.....D', '.DD.DDDLLLD.......', '......DLLD........', '......DDD.........', '.......D..........'], { D: dunkel(F, 0.45), F, L: hell(F, 0.4) }, { y: 30, winkel: 0.42 }); } }
};
export { an, saum };
