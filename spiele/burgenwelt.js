/* Die drei Wolfsburgen: baut aus einem Level (regeln/burgenkarten.js) die 3D-Landschaft. x nach rechts, y nach oben, ein Feld ist eine Einheit, der Boden liegt bei 0. */
import * as T from '../vendor/three.js';
import { pixelbild, zufall } from './modelle.js';
import { Form, GLATT, LEUCHT } from './burgenmodelle.js';
import { F, GRUND, HOCH, WEIT } from '../regeln/burgenkarten.js';

export const X = x => x / F, Y = y => GRUND - y / F;
const O = new T.Object3D(), STUECK = 20;
/* Farben je Welt, einmal draußen und einmal in der Burg */
export const LOOK = {
  welt1: { himmel: ['#58b8f0', '#d8f2ff'], nebel: '#cdeaf5', boden: '#a8683c', kante: '#6cc04a', kante2: '#4b9a34', block: '#d8a868', brett: '#c98a4a', licht: '#fff0cc', um: ['#e8f6ff', '#b8a888'], hell: 2.5, unten: '#4a9ad0' },
  welt2: { himmel: ['#1c1f4a', '#c0568a'], nebel: '#6a4a80', boden: '#c08a68', kante: '#d8583c', kante2: '#a83c2c', block: '#e0b080', brett: '#8a5a3c', licht: '#ffd0a0', um: ['#b8a8f0', '#a07868'], hell: 2, unten: '#3a2a5a' },
  welt3: { himmel: ['#3a4a68', '#a8b8cc'], nebel: '#8898b0', boden: '#6a7080', kante: '#e8f0f8', kante2: '#b8c8d8', block: '#8a90a4', brett: '#7a6a5a', licht: '#e8f0ff', um: ['#d0e0f8', '#808898'], hell: 2, unten: '#4a5a78' },
  gundi: { himmel: ['#4a2a18', '#8a5430'], nebel: '#6a4028', boden: '#8a5630', kante: '#b07a44', kante2: '#74451f', block: '#a06a3a', brett: '#c98a4a', licht: '#ffd9a0', um: ['#ffdcb0', '#8a6a50'], hell: 2, unten: '#b81e48', innen: true },
  sirto: { himmel: ['#1a3a68', '#6ab8e8'], nebel: '#4a88b8', boden: '#7ab8dc', kante: '#e8f8ff', kante2: '#a8dcf4', block: '#98d0ec', brett: '#d0f0ff', licht: '#e8f8ff', um: ['#d8f0ff', '#6898c0'], hell: 2, unten: '#1a5a98', innen: true },
  gandon: { himmel: ['#150a24', '#6a1c58'], nebel: '#3c1840', boden: '#4a4060', kante: '#8a60b0', kante2: '#5a3c80', block: '#584c74', brett: '#6a4a78', licht: '#e0c8ff', um: ['#b898e8', '#583c68'], hell: 1.8, unten: '#a020c0', innen: true }
};
const muster = (mal, n = 32) => { const t = pixelbild(n, n, mal, true); t.magFilter = T.LinearFilter; return t; };
let texE, texM; // Erde mit Steinchen, Mauer mit Fugen; hell, damit die Eckenfarbe bestimmt
const erde = () => (texE ||= muster((x, n) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, n, n); const z = zufall(31); for (let i = 0; i < 26; i++) { x.fillStyle = ['#e2e2e2', '#d2d2d2', '#f0f0f0'][i % 3]; x.beginPath(); x.ellipse(z() * n, z() * n, 1.5 + z() * 2.5, 1 + z() * 1.6, z() * 3, 0, 7); x.fill(); } }));
const mauer = () => (texM ||= muster((x, n) => { x.fillStyle = '#c4c4c4'; x.fillRect(0, 0, n, n); for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { x.fillStyle = (r + c) % 3 ? '#ffffff' : '#ececec'; x.fillRect(c * 16 + (r % 2) * 8 + 1, r * 8 + 1, 14, 6); } }));

export class Landschaft {
  constructor(sz, K, handy) {
    this.sz = sz; this.K = K; this.g = new T.Group(); sz.add(this.g); this.look = LOOK[K.burg || 'welt' + (K.w + 1)]; this.weg0 = []; const L = this.look, { W, g } = K, feld = (x, y) => (x < 0 || x >= W || y < 0 || y >= HOCH ? ' ' : g[y * W + x]);
    const mE = new T.MeshLambertMaterial({ vertexColors: true, map: L.innen ? mauer() : erde() }), mM = new T.MeshLambertMaterial({ vertexColors: true, map: mauer() }); this.weg0.push(mE, mM);
    const stueck = new Map(), bau = x => { const k = Math.floor(x / STUECK); if (!stueck.has(k)) stueck.set(k, { e: new Form(), m: new Form(), f: new Form(), l: new Form() }); return stueck.get(k); }, tief = 3.4, zm = -0.7, z = zufall(K.w * 97 + K.B);
    // Boden: gleich hohe Spalten werden ein Klotz mit Kante obendrauf
    for (let x = 0; x < W;) {
      let y = 0; while (y < HOCH && feld(x, y) !== '#') y++; if (y === HOCH) { x++; continue; } let e = x + 1; const oben = q => { let r = 0; while (r < HOCH && feld(q, r) !== '#') r++; return r; }; const raum = x >= K.B; if (raum) y = GRUND; while (e < W && Math.floor(e / STUECK) === Math.floor(x / STUECK) && (raum ? true : oben(e) === y)) e++;
      const n = e - x, t = GRUND - y, b = bau(x), m = x + n / 2; b.e.b(n, 9, tief, L.boden, m, t - 4.62, zm);
      b.f.q(n + 0.2, 0.34, tief + 0.24, L.kante, m, t - 0.17, zm, 0.12); if (!L.innen) for (let i = 0; i < n * 2; i++) if (K.w !== 1) b.f.kg(0.17 + z() * 0.1, 0.02, 0.3 + z() * 0.25, L[z() < 0.5 ? 'kante' : 'kante2'], x + 0.25 + i * 0.5, t - 0.42, zm + tief / 2 + 0.02, 0, 0, 0, 7); else if (i % 2 === 0) b.f.kg(0.24, 0.24, 0.3, i % 4 ? L.kante : L.kante2, x + 0.5 + i * 0.5, t - 0.3, zm + tief / 2 + 0.03, Math.PI / 2, 0, 0, 10);
      if (!raum && !L.innen) for (let i = 0; i < n; i++) if (z() < 0.4) this.deko(b, x + i + 0.3 + z() * 0.4, t, z);
      x = e;
    }
    // Einzelne feste Felder und alles, was stehen bleibt
    for (let y = 0; y < HOCH; y++) for (let x = 0; x < W; x++) {
      const c = feld(x, y), b = bau(x), Yu = GRUND - y - 1; if (x >= K.B && c === '#' && y < 12) { let e = x + 1; while (feld(e, y) === '#' && e < x + STUECK) e++; b.m.b(e - x, 1, 2.2, L.boden, (x + e) / 2, Yu + 0.5, -0.3); x = e - 1; continue; }
      if (c === '=') b.m.q(1, 1, 2, z() < 0.3 ? '#' + new T.Color(L.block).multiplyScalar(0.9).getHexString() : L.block, x + 0.5, Yu + 0.5, -0.3, 0.07);
      if (c === '-') { b.f.q(1.02, 0.24, 1.9, L.brett, x + 0.5, Yu + 0.88, -0.3, 0.05).b(0.06, 0.26, 1.92, L.kante2, x + 0.5, Yu + 0.88, -0.3); if (feld(x - 1, y) !== '-' || feld(x + 1, y) !== '-') b.f.b(0.12, 0.6, 0.12, L.kante2, x + 0.5, Yu + 0.5, -1.1); }
      if (c === '^') for (const d of [0.2, 0.5, 0.8]) for (const q of [-0.6, 0.1]) b.f.kg(0, 0.15, 0.62, K.burg === 'sirto' ? '#d8f6ff' : '#c8ccd8', x + d, Yu + 0.31, q, 0, 0, 0, 6);
      if (c === 'S') b.f.q(0.96, 0.5, 1.1, '#ff6fa8', x + 0.5, Yu + 0.3, -0.2, 0.22).q(1, 0.16, 1.15, '#ffe04a', x + 0.5, Yu + 0.3, -0.2, 0.07).r(0.09, '#ffffff', x + 0.5, Yu + 0.56, -0.2).q(0.9, 0.12, 1, '#8a3a5a', x + 0.5, Yu + 0.06, -0.2, 0.05);
      if (c === 'K' && feld(x - 1, y) !== 'K') { // Kanalschacht: gemauerter Ring mit offenem Gitterdeckel
        b.m.kg(0.98, 1, 0.86, '#9aa0a8', x + 1, Yu + 0.43, -0.3, 0, 0, 0, 20); b.f.o(0.86, 0.13, '#6c7480', x + 1, Yu + 0.88, -0.3, Math.PI / 2).kg(0.8, 0.8, 0.04, '#0c1014', x + 1, Yu + 0.9, -0.3, 0, 0, 0, 20); for (let i = -2; i < 3; i++) b.f.b(0.07, 1.3 - Math.abs(i) * 0.18, 0.06, '#8a929e', x + 1 + i * 0.27, Yu + 1.5, -1.28, -0.16); b.f.o(0.72, 0.07, '#8a929e', x + 1, Yu + 1.5, -1.28, -0.16); b.l.kg(0.62, 0.62, 0.02, K.w === 2 ? '#3a2a6a' : '#1c5a4a', x + 1, Yu + 0.93, -0.3, 0, 0, 0, 16); }
    }
    for (const [lx, ly] of K.laternen) { const b = bau(X(lx)), a = X(lx), h = Y(ly); b.f.kg(0.07, 0.1, 2.3, '#4a3a30', a, h + 1.15, -0.95).b(0.6, 0.08, 0.08, '#4a3a30', a + 0.25, h + 2.3, -0.95).kg(0.3, 0.36, 0.14, '#4a3a30', a, h + 0.07, -0.95); }
    this.grund(bau, z);
    { const a = K.B + WEIT, b = bau(a), w = ['#4a5a50', '#5a4668', '#46506a'][K.w]; b.m.b(60, 40, 0.4, w, a + 11, 5, -2.6).b(20, 40, 3, w, a - 9, 5, -1).b(20, 40, 3, w, a + 31, 5, -1); for (let i = 0; i < 5; i++) b.f.o(0.9, 0.16, '#6c7480', a + 3 + i * 4, 3 + (i % 2) * 4.6, -2.4).kg(0.8, 0.8, 0.1, '#10161a', a + 3 + i * 4, 3 + (i % 2) * 4.6, -2.4, Math.PI / 2, 0, 0, 16); for (let i = 0; i < 4; i++) b.l.r(0.16, '#ffd86a', a + 5 + i * 4, 5.6, -2.2, 1, 1.4, 1, 8); } // geheimer Raum: Kanalwand mit Rohren und Lampen
    for (const q of stueck.values()) for (const [k, m] of [['e', mE], ['m', mM], ['f', GLATT], ['l', LEUCHT]]) if (q[k].t.length) { const n = q[k].netz(m); if (k === 'l') n.castShadow = n.receiveShadow = false; this.g.add(n); this.weg0.push(n.geometry); }
    // Laternenlichter, Ziegel, Kisten, Münzen, fahrende Stege
    this.lat = K.laternen.map(([lx, ly]) => { const m = new T.Mesh(new T.SphereGeometry(0.2, 12, 8), new T.MeshBasicMaterial({ color: '#5a5048' })); m.scale.y = 1.3; m.position.set(X(lx) + 0.5, Y(ly) + 1.95, -0.95); this.g.add(m); return m; });
    const zelle = [...g.keys()].filter(i => 'BGo'.includes(g[i])); this.nr = new Map(); this.inst = {};
    const kiste = new Form().q(0.96, 0.96, 0.96, '#ff5f7a', 0, 0, 0, 0.1).q(0.24, 1, 1, '#fff0a8', 0, 0, 0, 0.04).q(1, 1, 0.24, '#fff0a8', 0, 0, 0, 0.04), leer = new Form().q(0.94, 0.94, 0.94, '#8a7a70', 0, 0, 0, 0.1), zieg = new Form(); for (const s of [-1, 1]) kiste.r(0.17, '#fff0a8', s * 0.18, 0.56, 0, 1.2, 0.8, 0.6, 8); // Geschenk mit Schleife
    zieg.q(0.98, 0.98, 0.98, L.innen ? L.kante2 : '#a84f32', 0, 0, 0, 0.05); for (const [a, h] of [[-0.24, 0.25], [0.24, 0.25], [0, -0.23]]) zieg.q(0.44, 0.42, 1.03, L.innen ? L.kante : '#d8734a', a, h, 0, 0.05); for (const a of [-0.38, 0.38]) zieg.q(0.2, 0.42, 1.03, L.innen ? L.kante : '#d8734a', a, -0.23, 0, 0.05);
    const mue = new Form().kg(0.3, 0.3, 0.1, '#ffc81e', 0, 0, 0, Math.PI / 2, 0, 0, 18).o(0.27, 0.045, '#ffe88a', 0, 0, 0).b(0.09, 0.28, 0.13, '#e08a00', 0, 0, 0);
    for (const [k, f, n, m] of [['B', zieg, zelle.length], ['G', kiste, zelle.length], ['g', leer, zelle.length], ['o', mue, zelle.length, new T.MeshLambertMaterial({ vertexColors: true, emissive: '#a86a00', emissiveIntensity: 0.4 })]]) { const q = f.netz(m || GLATT), i = new T.InstancedMesh(q.geometry, q.material, Math.max(1, n)); i.count = 0; i.frustumCulled = false; i.castShadow = k !== 'o'; i.receiveShadow = k !== 'o'; this.g.add(i); this.inst[k] = i; this.weg0.push(q.geometry); }
    this.stand = g.slice(); this.zellen = zelle; this.stoss = new Map(); this.blase = { B: [], G: [], g: [], o: [] }; this.ordnen();
    this.platten = K.platten.map(p => { const b = new Form(), n = X(p.b); if (p.faellt) { b.q(n, 0.32, 1.7, L.brett, n / 2, -0.16, -0.3, 0.06); for (let i = 0; i < n * 2; i++) b.b(0.05, 0.34, 1.72, '#3a2a20', 0.25 + i * 0.5, -0.16, -0.3); for (const a of [0.15, n - 0.15]) b.b(0.1, 0.38, 1.8, '#e8483a', a, -0.16, -0.3); } else { b.q(n, 0.36, 1.8, K.w === 1 ? '#d8486a' : K.w === 2 ? '#8898b8' : '#7ac04a', n / 2, -0.18, -0.3, 0.14); for (const a of [0.3, n - 0.3]) b.kg(0.13, 0.05, 0.3, '#ffcf33', a, -0.45, -0.3); } const m = b.netz(GLATT); this.weg0.push(m.geometry); this.g.add(m); return m; });
    if (K.ziel) this.glocke(X(K.ziel[0]), Y(K.ziel[1]));
  }
  /* Kleinkram auf dem Boden, hinter und vor der Laufbahn */
  deko(b, x, y, z) {
    const w = this.K.w, a = z(), q = z() < 0.6 ? -1.7 - z() * 0.4 : 0.62 + z() * 0.2, vorn = q > 0, f = b.f;
    if (w === 0) { if (a < 0.5) { const c = ['#ff7ab8', '#ffffff', '#ffd83a', '#a07aff'][Math.floor(z() * 4)]; f.kg(0.02, 0.02, 0.3, '#3f8a34', x, y + 0.15, q, 0, 0, 0, 5); for (let i = 0; i < 5; i++) f.r(0.07, c, x + Math.sin(i * 1.26) * 0.09, y + 0.32 + Math.cos(i * 1.26) * 0.09, q, 1, 1, 0.5, 6); f.r(0.05, '#ffb01e', x, y + 0.32, q + 0.04, 1, 1, 1, 6); } else if (a < 0.75 || vorn) for (let i = 0; i < 4; i++) f.kg(0, 0.05, 0.3 + z() * 0.2, i % 2 ? '#5ab03c' : '#7ed054', x + (i - 1.5) * 0.09, y + 0.15, q, 0, 0, (i - 1.5) * -0.2, 5); else f.r(0.45, '#4c9c38', x, y + 0.25, q - 0.2, 1.3, 0.9, 0.8, 10).r(0.32, '#62b848', x + 0.4, y + 0.2, q - 0.1, 1, 0.9, 0.8, 10); }
    else if (w === 1) { if (vorn) return; if (a < 0.4) f.kg(0.24, 0.17, 0.42, '#b8583a', x, y + 0.21, q).r(0.3, '#3f9a58', x, y + 0.6, q, 1, 1, 1, 8).r(0.08, '#ff6aa0', x + 0.15, y + 0.75, q + 0.2, 1, 1, 1, 6); else if (a < 0.7) { f.kg(0.04, 0.05, 1.5, '#5a3a2a', x, y + 0.75, q, 0, 0, 0, 6); b.l.r(0.22, ['#ffb03a', '#ff6a5a', '#7ae0c0'][Math.floor(z() * 3)], x, y + 1.65, q, 1, 1.2, 1, 10); f.kg(0.1, 0.14, 0.08, '#8a5a2a', x, y + 1.93, q); } else f.q(0.6, 0.5, 0.5, '#a8703c', x, y + 0.25, q, 0.05).r(0.14, '#ff9a2e', x - 0.12, y + 0.55, q, 1, 1, 1, 8).r(0.14, '#ff9a2e', x + 0.14, y + 0.55, q, 1, 1, 1, 8); }
    else if (a < 0.5) f.r(0.32, '#7a8294', x, y + 0.12, q, 1.2, 0.8, 0.9, 7).r(0.24, '#f0f6fc', x, y + 0.28, q, 1.1, 0.5, 0.9, 7); else if (!vorn) { f.kg(0.06, 0.09, 0.5, '#5a4636', x, y + 0.25, q, 0, 0, 0, 6); for (let i = 0; i < 3; i++) f.kg(0.02, 0.5 - i * 0.12, 0.6, i % 2 ? '#3f6a5a' : '#34584c', x, y + 0.7 + i * 0.4, q, 0, 0, 0, 8).kg(0.02, 0.3 - i * 0.07, 0.25, '#eef6fc', x, y + 0.92 + i * 0.4, q, 0, 0, 0, 8); }
  }
  /* Hintergrund: weiter weg stehende Dinge, dadurch wandern sie von allein langsamer mit */
  grund(bau, z) {
    const { K, look: L } = this, w = K.w, von = -14, bis = K.B + 14;
    if (L.innen) {
      for (let x = -12; x < K.B + 30; x += 6) { const b = bau(Math.max(0, x)), a = x + 3; b.m.b(6, 26, 0.5, '#' + new T.Color(L.boden).multiplyScalar(0.42).getHexString(), a, 4, -5.5); b.m.b(0.9, 24, 0.9, L.block, x, 4, -4.9).b(1.4, 0.5, 1.3, L.kante, x, 8.6, -4.8);
        if (K.burg === 'gundi') { for (const h of [2.2, 5.4]) b.f.b(6, 0.4, 0.4, '#5a3418', a, h, -5.1); b.f.b(1.5, 2.6, 0.1, '#a82a30', a, 6, -5.15).kg(0.76, 0, 0.8, '#a82a30', a, 4.4, -5.15, 0, 0, 0, 4).r(0.3, '#ffd33d', a, 6.2, -5.1, 1, 1, 0.3, 8); } else if (K.burg === 'sirto') { b.l.b(1.5, 4, 0.1, '#bfeaff', a, 5.4, -5.2); b.f.b(0.14, 4, 0.2, '#ffffff', a, 5.4, -5.1).b(1.5, 0.14, 0.2, '#ffffff', a, 5.4, -5.1); for (let i = 0; i < 5; i++) b.f.kg(0.2, 0, 0.8 + z() * 1.6, '#d8f6ff', x + z() * 6, 11 - z(), -3 - z() * 1.5, 0, 0, 0, 6); } else { b.l.b(1.1, 3.6, 0.1, '#e03aa8', a, 5.6, -5.2).kg(0.55, 0.55, 0.1, '#e03aa8', a, 7.4, -5.2, Math.PI / 2); b.f.b(0.12, 4.4, 0.2, '#1a1028', a, 5.8, -5.1).b(1.2, 0.12, 0.2, '#1a1028', a, 5.4, -5.1); for (let i = 0; i < 7; i++) b.f.o(0.13, 0.035, '#8a80a0', x + 1.1, 11 - i * 0.3, -3.6, 0, i % 2 ? Math.PI / 2 : 0, 0); }
        b.f.kg(0.06, 0.09, 0.7, '#3a2a20', x, 3, -4.2, 0.35); b.l.r(0.2, K.burg === 'sirto' ? '#8ae8ff' : K.burg === 'gandon' ? '#d060ff' : '#ff9a2e', x, 3.5, -4.05, 1, 1.6, 1, 8).r(0.1, '#fff6d0', x, 3.45, -3.9, 1, 1.5, 1, 6); }
      const c = L.unten; for (let x = -10; x < K.B + 10; x += 4) bau(Math.max(0, x)).l.b(4, 1, 6, c, x + 2, -3.6, -1).r(0.4, '#' + new T.Color(c).lerp(new T.Color('#fff'), 0.35).getHexString(), x + z() * 4, -3.1, 1, 1.5, 0.3, 1, 8); return;
    }
    for (let x = von; x < bis; x += 2.6 + z() * 2.4) {
      const b = bau(Math.max(0, Math.min(K.B, x))), t = -7 - z() * 9, f = b.f;
      if (w === 0) { const h = 1.8 + z() * 1.4, y = -3.5 + (-t) * 0.06; f.kg(0.22, 0.32, h + 2, '#8a5a34', x, y + h / 2, t); for (let i = 0; i < 4; i++) f.r(1.1 + z() * 0.4, ['#5cb046', '#74c850', '#4a9c3c'][i % 3], x + (i - 1.5) * 0.8, y + h + 1 + (i % 2) * 0.9, t + (z() - 0.5), 1, 0.9, 1, 10); for (let i = 0; i < 6; i++) f.r(0.15, i % 3 ? '#f0344a' : '#ffd23a', x + (z() - 0.5) * 3.2, y + h + 0.8 + z() * 1.6, t + 1.15, 1, 1, 1, 6); }
      else if (w === 1) { const h = 4 + z() * 6, br = 2.2 + z() * 1.6, c = ['#6a4a78', '#7c5470', '#54406e', '#8a5c68'][Math.floor(z() * 4)]; f.b(br, h + 4, 2, c, x, h / 2 - 5, t); if (z() < 0.4) f.r(br * 0.48, '#4fb8b0', x, h - 3, t, 1, 1.1, 0.9, 14).kg(0.03, 0.06, 0.8, '#ffd33d', x, h - 3 + br * 0.75, t, 0, 0, 0, 6); else f.kg(0.1, br * 0.8, 1.1, '#a84a48', x, h - 2.4, t, 0, Math.PI / 4, 0, 4); for (let r = 0; r < h - 1; r += 1.3) for (const s of [-0.28, 0.28]) if (z() < 0.65) b.l.b(0.42, 0.65, 0.05, ['#ffc860', '#ffdf90', '#ff9a5a'][Math.floor(z() * 3)], x + s * br, h - 4.2 - r, t + 1.02); }
      else { const h = 6 + z() * 7; f.kg(0, h * 0.62, h, ['#5a6680', '#6a7690', '#4c5870'][Math.floor(z() * 3)], x, h / 2 - 5, t * 1.4, 0, z() * 3, 0, 6).kg(0, h * 0.62 * 0.36, h * 0.36, '#f0f6ff', x, h - 5 - h * 0.18 + 0.05, t * 1.4, 0, z() * 3, 0, 6); }
    }
    if (w === 0) for (let x = von; x < bis; x += 9) bau(Math.max(0, Math.min(K.B, x))).f.r(7, x % 2 ? '#8ed060' : '#7cc456', x, -7.5, -24 - z() * 8, 1.5, 1 + z() * 0.4, 0.6, 18);
    if (w === 1) for (let x = 0; x < K.B; x += 7) { const b = bau(x); for (let i = 0; i <= 6; i++) { const q = i / 6, h = 8.6 - Math.sin(q * Math.PI) * 1.3; if (i < 6) b.f.stab([x + q * 7, h, -3.6], [x + (i + 1) / 6 * 7, 8.6 - Math.sin((i + 1) / 6 * Math.PI) * 1.3, -3.6], 0.02, '#2a1a3a', 0.02); if (i % 2) b.l.r(0.24, ['#ffb03a', '#ff5f6a', '#6ae0d0', '#ffe07a'][(i + x) % 4], x + q * 7, h - 0.35, -3.6, 1, 1.25, 1, 10); } }
    for (let x = von; x < bis; x += 11 + z() * 6) { const b = bau(Math.max(0, Math.min(K.B, x))), y = 8 + z() * 5, c = w === 0 ? '#ffffff' : w === 1 ? '#8a5a90' : '#5a6680'; for (let i = 0; i < 4; i++) (w === 0 ? b.l : b.f).r(0.9 + z() * 0.6, c, x + i * 1.1, y + Math.sin(i) * 0.35, -16, 1.2, 0.7, 0.7, 10); }
    if (w === 1) for (let x = 8; x < K.B; x += 60) bau(x).l.r(1.8, '#fff3d0', x, 11, -38, 1, 1, 0.2, 20);
  }
  /* Ziel: Torbogen mit großer Glocke, je höher man sie trifft, desto mehr Münzen */
  glocke(x, y) {
    const b = new Form(); for (const s of [-1, 1]) b.q(0.4, 7.2, 0.4, '#8a5a34', x + s * 1.5, y + 3.6, -1.5, 0.06).q(0.7, 0.4, 0.7, '#c8ccd8', x + s * 1.5, y + 0.2, -1.5, 0.06); b.q(3.8, 0.4, 0.5, '#a87040', x, y + 7.2, -1.5, 0.08).q(0.4, 0.3, 1.6, '#a87040', x, y + 7.1, -0.9, 0.06).kg(0.1, 2.5, 1.1, '#d8483c', x, y + 7.95, -1.2, 0, Math.PI / 4, 0, 4); const m = b.netz(GLATT); this.g.add(m); this.weg0.push(m.geometry);
    const g = new Form(); g.kg(0.28, 0.75, 1, '#ffc81e', 0, -0.75, 0, 0, 0, 0, 18).r(0.29, '#ffc81e', 0, -0.26, 0).o(0.74, 0.08, '#ffe88a', 0, -1.24, 0, Math.PI / 2).r(0.2, '#8a5a10', 0, -1.4, 0).kg(0.05, 0.05, 4.4, '#f6ead0', 0, -3.6, 0, 0, 0, 0, 6).r(0.14, '#ff5f7a', 0, -5.8, 0); this.gl = g.netz(new T.MeshLambertMaterial({ vertexColors: true, emissive: '#7a4a00', emissiveIntensity: 0.35 })); this.weg0.push(this.gl.geometry); this.gl.position.set(x, y + 7, -0.3); this.g.add(this.gl); this.schwung = 0;
  }
  /* Stand vom Server: Liste der geänderten Felder, negativ = leere Kiste */
  setze(l) { const g = this.K.g.slice(); for (const i of l) if (i < 0) g[-i] = 'g'; else g[i] = ' '; if (g.every((c, i) => c === this.stand[i])) return; this.stand = g; this.ordnen(); }
  ordnen() { for (const k in this.blase) this.blase[k].length = 0; for (const i of this.zellen) this.blase[this.stand[i]]?.push(i); this.neu = true; }
  klopf(x, y) { this.stoss.set(Math.floor(y / F) * this.K.W + Math.floor(x / F), 0); }
  bild(t, dt, zeit, cx) {
    for (const [i, a] of this.stoss) { if (a > 0.22) this.stoss.delete(i); else this.stoss.set(i, a + dt); this.neu = true; }
    if (this.neu) { for (const k of ['B', 'G', 'g']) { const m = this.inst[k]; this.blase[k].forEach((i, n) => { const s = this.stoss.get(i); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.position.set(i % this.K.W + 0.5, GRUND - Math.floor(i / this.K.W) - 0.5 + (s === undefined ? 0 : Math.sin(Math.min(1, s / 0.2) * Math.PI) * 0.35), 0); O.updateMatrix(); m.setMatrixAt(n, O.matrix); }); m.count = this.blase[k].length; m.instanceMatrix.needsUpdate = true; } this.neu = false; }
    { const m = this.inst.o; let n = 0; for (const i of this.blase.o) { const x = i % this.K.W + 0.5; if (Math.abs(x - cx) > 24) continue; O.position.set(x, GRUND - Math.floor(i / this.K.W) - 0.5, 0); O.rotation.set(0, zeit * 3.2 + x * 0.35, 0); O.scale.setScalar(1); O.updateMatrix(); m.setMatrixAt(n++, O.matrix); } m.count = n; m.instanceMatrix.needsUpdate = true; }
    if (this.gl) { this.schwung *= Math.pow(0.985, dt * 60); this.gl.rotation.z = Math.sin(zeit * 7) * this.schwung + Math.sin(zeit * 1.3) * 0.03; }
  }
  laterne(n) { this.lat.forEach((m, i) => m.material.color.set(i <= n ? '#ffe07a' : '#5a5048')); }
  weg() { this.sz.remove(this.g); this.weg0.forEach(q => q.dispose()); this.lat.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); Object.values(this.inst).forEach(m => m.dispose()); }
}
/* Himmel: Farbverlauf als Hintergrundbild */
export function himmel(L) { const t = pixelbild(4, 128, (x, w, h) => { const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, L.himmel[0]); v.addColorStop(0.75, L.himmel[1]); v.addColorStop(1, L.himmel[1]); x.fillStyle = v; x.fillRect(0, 0, w, h); }); t.magFilter = T.LinearFilter; return t; }
