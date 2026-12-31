/* Der Wellensittich aus „Mein Vogel“: rund und weich, mit Lidern, Schnabel, Flügeln und Gefühlen. Vorn ist +z, die Füße stehen auf y = 0, ausgewachsen ist er etwa 1,9 hoch. */
import * as T from '../vendor/three.js';
import { anziehen } from './vogelkleid.js';
export const PI = Math.PI, S2 = [-1, 1], klemm = (a, b, x) => Math.max(a, Math.min(b, x)), misch = (a, b, k) => a + (b - a) * k;
/* Farben wie in „Hüpf rüber“: G Kopf, H Stirn, L Rücken, B Bauch, D Wellen, N Wachshaut, C Wangen, P Kehlpunkte, F Flügel, E Flügelspitze, U und V Schwanz */
export const FARBEN = {
  pamuk: { G: '#ffffff', H: '#ffffff', L: '#eaf4ff', B: '#cfe9ff', D: '#5fb4ee', N: '#3d92ea', C: '#63b9f2', P: '#3d92ea', F: '#a5dafa', E: '#ffffff', U: '#63b9f2', V: '#3d92ea' },
  yumus: { G: '#fff3a0', H: '#fffbd2', L: '#7fcaf8', B: '#b4e3fd', D: '#4aa9e6', N: '#5aa9f0', C: '#ff9fb4', P: '#4aa9e6', F: '#fff3a0', E: '#7fcaf8', U: '#fff08a', V: '#5fb8ee' },
  seker: { G: '#ffd92e', H: '#ffe97a', L: '#ffd425', B: '#ffec8a', N: '#ff9f2a', C: '#ffffff', F: '#fff0a0', E: '#ffc91f', U: '#ffc91f', V: '#ffe04a' }
};
export const stoff = (f, o = {}) => new T.MeshStandardMaterial({ color: f, roughness: 0.82, metalness: 0, ...o });
/* Bild als Textur: malen(x, Breite, Höhe) */
export function bildstoff(w, h, malen, o = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; malen(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (o.mal) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.mal); } const { mal, ...m } = o; return new T.MeshStandardMaterial({ map: t, roughness: 0.85, ...m }); }
export function netz(g, m, x = 0, y = 0, z = 0, wo) { const n = new T.Mesh(g, m); n.position.set(x, y, z); n.castShadow = true; n.receiveShadow = true; wo?.add(n); return n; }
export const kugel = (w, h, d, m, x, y, z, wo, a = 24) => { const n = netz(new T.SphereGeometry(1, a, Math.ceil(a * 0.66)), typeof m === 'string' ? stoff(m) : m, x, y, z, wo); n.scale.set(w, h, d); return n; };
export const freiraum = g => g.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } });

/* Rumpf als Ei, unten breiter. dick = Abstand der Kleidung vom Körper, von bis = Ausschnitt von oben (0) nach unten (1) */
export function rumpfForm(dick = 0, von = 0, bis = 1) {
  const g = new T.SphereGeometry(1, 40, 28, 0, PI * 2, von * PI, (bis - von) * PI), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), b = 1 - y * 0.12 - Math.max(0, y - 0.55) * 0.12; p.setXYZ(i, p.getX(i) * b * (0.56 + dick), y * (0.62 + dick * 0.6) + 0.66, p.getZ(i) * b * (0.52 + dick)); }
  g.computeVertexNormals(); return g;
}
/* Flügel: flaches Blatt, unten schmal und nach hinten gezogen */
export function fluegelForm(dick = 0, bis = 1) {
  const g = new T.SphereGeometry(1, 22, 18, 0, PI * 2, 0, PI * bis), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), u = (1 - y) / 2, b = Math.sin(Math.min(1, u * 1.5 + 0.12) * PI / 2) * (1 - Math.max(0, u - 0.55) * 1.25); p.setXYZ(i, p.getX(i) * (0.1 + dick) * (1 - u * 0.4), y * (0.4 + dick * 0.5) - 0.32, p.getZ(i) * (0.3 * Math.max(0.12, b) + dick * 0.8) - u * u * 0.17); }
  g.computeVertexNormals(); return g;
}
const schuppen = (x, w, h, farbe, n, reihen, l, ok = () => true) => { x.strokeStyle = farbe; x.lineWidth = l; x.lineCap = 'round'; const b = w / n, r = h / reihen; for (let q = 0; q <= reihen; q++) for (let i = -1; i <= n; i++) { const X = (i + (q % 2) / 2 + 0.5) * b, Y = q * r; if (!ok(((X / w) % 1 + 1) % 1, Y / h)) continue; x.beginPath(); x.arc(X, Y - r * 0.55, b * 0.5, 0.35, PI - 0.35); x.stroke(); } };

export function vogel(art, an = {}, klein = 0) {
  const F = FARBEN[art], g = new T.Group(), k = new T.Group(), kopf = new T.Group(); g.add(k);
  // ---- Rumpf ----
  const rumpf = netz(rumpfForm(), bildstoff(512, 512, (x, w, h) => {
    x.fillStyle = F.L; x.fillRect(0, 0, w, h); const v = x.createRadialGradient(w * 0.25, h * 0.58, 20, w * 0.25, h * 0.58, w * 0.25); v.addColorStop(0, F.B); v.addColorStop(0.62, F.B); v.addColorStop(1, F.L); x.fillStyle = v; x.fillRect(0, 0, w * 0.52, h);
    x.globalAlpha = 0.35; schuppen(x, w, h, '#ffffff', 26, 22, 2.4); x.globalAlpha = 0.09; x.translate(0, 3); schuppen(x, w, h, '#30405a', 26, 22, 2); x.translate(0, -3); x.globalAlpha = 0.8; if (F.D) schuppen(x, w, h, F.D, 20, 17, 5, (a, b) => a > 0.54 && a < 0.96 && b < 0.6);
  }), 0, 0, 0, k);
  // ---- Kopf ----
  kopf.position.set(0, 1.02, 0.02); k.add(kopf);
  const schaedel = kugel(0.5, 0.47, 0.47, bildstoff(512, 256, (x, w, h) => {
    x.fillStyle = F.G; x.fillRect(0, 0, w, h); const v = x.createRadialGradient(w * 0.25, h * 0.2, 5, w * 0.25, h * 0.2, h * 0.5); v.addColorStop(0, F.H); v.addColorStop(1, F.G + '00'); x.fillStyle = v; x.fillRect(0, 0, w, h); x.globalAlpha = 0.07; schuppen(x, w, h, '#30405a', 30, 15, 2);
    if (F.D) { x.globalAlpha = 0.85; schuppen(x, w, h, F.D, 26, 13, 4.5, (a, b) => (a > 0.49 || a < 0.01) && b > 0.16 && b < 0.95); }
  }), 0, 0.32, 0, kopf, 36);
  const augen = S2.map(s => {
    const a = new T.Group(); a.position.set(s * 0.2, 0.37, 0.375); a.rotation.y = s * 0.36; kopf.add(a); kugel(0.106, 0.118, 0.07, new T.MeshStandardMaterial({ color: '#17131f', roughness: 0.16 }), 0, 0, 0, a);
    const weiss = new T.MeshBasicMaterial({ color: '#ffffff' }); kugel(0.034, 0.038, 0.02, weiss, -0.032, 0.045, 0.057, a, 12); kugel(0.016, 0.016, 0.012, weiss, 0.036, -0.04, 0.058, a, 10); kugel(0.05, 0.028, 0.012, new T.MeshBasicMaterial({ color: '#4c3a6b' }), 0.004, -0.062, 0.043, a, 12);
    const huelle = new T.Group(); huelle.scale.set(0.12, 0.132, 0.112); a.add(huelle); const lid = netz(new T.SphereGeometry(1, 22, 12, 0, PI * 2, 0, PI / 2), stoff(new T.Color(F.G).multiplyScalar(0.94), { roughness: 1 }), 0, 0, 0, huelle); lid.castShadow = false;
    const strich = [0, PI].map(d => { const m = netz(new T.TorusGeometry(0.062, 0.0125, 8, 18, PI * 0.86), new T.MeshBasicMaterial({ color: '#2b2333' }), 0, d ? 0.03 : -0.025, 0.106, a); m.rotation.z = d + PI * 0.07; m.castShadow = false; m.visible = false; return m; }); return { s, lid, strich, zu: 0 };
  });
  // Schnabel
  const HORN = stoff('#f7a637', { roughness: 0.42 }), oben = netz(new T.SphereGeometry(1, 20, 16), HORN, 0, 0.255, 0.455, kopf); { const p = oben.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = Math.max(0, -y); p.setXYZ(i, p.getX(i) * (1 - t * 0.62), y * (y < 0 ? 1.35 : 0.75), p.getZ(i) * (1 - t * 0.35) + t * t * -0.1 + 0.05); } oben.geometry.computeVertexNormals(); } oben.scale.set(0.098, 0.105, 0.135);
  const unten = new T.Group(); unten.position.set(0, 0.2, 0.42); kopf.add(unten); kugel(0.062, 0.04, 0.075, stoff('#e58c22', { roughness: 0.5 }), 0, -0.02, 0.045, unten, 16); kugel(0.04, 0.02, 0.05, '#e8506a', 0, 0.008, 0.045, unten, 12); kugel(0.068, 0.055, 0.03, '#7a1f35', 0, 0.2, 0.428, kopf, 14);
  for (const s of S2) { kugel(0.055, 0.042, 0.04, stoff(F.N, { roughness: 0.5 }), s * 0.042, 0.337, 0.478, kopf, 14); const c = kugel(0.088, 0.062, 0.03, F.C, s * 0.292, 0.215, 0.352, kopf, 18); c.rotation.set(0.15, s * 0.72, 0); if (F.P) for (const q of [0.07, 0.17]) kugel(0.03, 0.034, 0.016, F.P, s * q, 0.035, 0.36 - q * 0.22, kopf, 12); }
  // Federschopf, verschwindet unter Hüten
  const schopf = new T.Group(); schopf.position.set(0, 0.76, 0.02); kopf.add(schopf); if (art === 'pamuk') for (const [x, y, z, r, f] of [[0, 0.05, 0, 0.14, F.G], [0.1, 0.03, -0.04, 0.1, '#dff1ff'], [-0.1, 0.02, 0.02, 0.1, F.G], [0.03, 0.14, -0.03, 0.09, '#e8f5ff'], [-0.04, 0.05, -0.12, 0.1, F.G], [0.02, 0.02, 0.1, 0.09, F.G]]) kugel(r, r * 0.92, r, f, x, y, z, schopf, 16); else for (const [x, z, h, d] of [[0, 0.02, 0.13, 0.5], [0.05, -0.05, 0.1, 0.8], [-0.05, -0.04, 0.1, 0.35]]) { const m = kugel(0.034, h, 0.05, F.H, x, 0.05, z, schopf, 14); m.rotation.set(-d, 0, -x * 6); }
  // ---- Flügel, Schwanz, Füße ----
  const fluegel = S2.map(s => { const f = new T.Group(); f.position.set(s * 0.5, 0.98, -0.02); k.add(f); const m = bildstoff(256, 256, (x, w, h) => { x.fillStyle = F.F; x.fillRect(0, 0, w, h); const v = x.createLinearGradient(0, h * 0.55, 0, h); v.addColorStop(0, F.E + '00'); v.addColorStop(0.5, F.E); x.fillStyle = v; x.fillRect(0, 0, w, h); x.globalAlpha = F.D ? 0.85 : 0.22; schuppen(x, w, h * 0.8, F.D || '#c98a00', 9, 8, F.D ? 5 : 3.4); x.globalAlpha = 0.35; x.strokeStyle = F.D || '#c98a00'; x.lineWidth = 3; for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(w * i / 14, h * 0.78); x.lineTo(w * i / 14, h); x.stroke(); } }); netz(fluegelForm(), m, 0, 0, 0, f); return f; });
  const schwanz = new T.Group(); schwanz.position.set(0, 0.32, -0.4); k.add(schwanz); for (const [x, l, f, y] of [[0, 0.44, F.V, 0], [0.07, 0.34, F.U, 0.025], [-0.07, 0.34, F.U, 0.025]]) { const m = kugel(0.075, 0.03, l, f, x, y, -l * 0.8, schwanz, 16); m.rotation.y = -x * 1.6; }
  const fuesse = S2.map(s => { const f = new T.Group(); f.position.set(s * 0.2, 0, 0.1); g.add(f); const m = stoff('#f0a0a8', { roughness: 0.6 }); for (const d of [-0.45, 0, 0.45]) { const z = kugel(0.042, 0.036, 0.115, m, Math.sin(d) * 0.085, 0.036, 0.05 + Math.cos(d) * 0.07, f, 14); z.rotation.y = d; } kugel(0.05, 0.08, 0.05, m, 0, 0.08, 0, f, 12); return f; });
  // ---- Schmutz und Schaum ----
  const dreck = [[0.3, 0.75, 0.43, 0.1], [-0.24, 0.5, 0.47, 0.12], [0.08, 0.36, 0.47, 0.09], [-0.42, 0.85, 0.3, 0.08], [0.45, 0.45, 0.22, 0.1]].map(([x, y, z, r], i) => { const m = kugel(r, r * 0.7, 0.03, stoff(i % 2 ? '#8a6a3c' : '#75562e', { transparent: true, opacity: 0.8 }), x, y, z, k, 14); m.rotation.set(-(y - 0.66) * 0.8, x * 1.6, i); m.castShadow = false; return m; });
  const kopfdreck = [[0.3, 0.52, 0.3, 0.075], [-0.33, 0.1, 0.33, 0.07]].map(([x, y, z, r], i) => { const m = kugel(r, r * 0.7, 0.025, stoff('#7d5c33', { transparent: true, opacity: 0.8 }), x, y, z, kopf, 12); m.rotation.set(-(y - 0.32) * 1.4, x * 2, i); m.castShadow = false; return m; }); dreck.push(...kopfdreck);
  const schaum = []; const SCHAUM = stoff('#ffffff', { roughness: 0.25, transparent: true, opacity: 0.92 });
  const o = { art, g, k, kopf, augen, fluegel, schwanz, fuesse, rumpf, schopf, tun: null, blick: [0, 0], b: [0, 0], mund: 0, m: 0, zu: 0, freude: 0, F,
    kleid: null, an: '',
    zieh(a) { const s = JSON.stringify(a || {}); if (s === o.an) return; o.an = s; if (o.kleid) { for (const q of o.kleid) { freiraum(q); q.removeFromParent(); } } o.kleid = anziehen(o, a || {}); schopf.visible = !a?.ko || ['kopfhoerer', 'schleife', 'kranz'].includes(a.ko); },
    schmutz(x) { dreck.forEach((m, i) => { const a = klemm(0, 1, (62 - x) / 45 * 1.6 - i * 0.1); m.visible = a > 0.03; m.material.opacity = a * 0.85; }); },
    /* Schaumblase dort, wo der Schwamm ist: Winkel und Höhe von 0 bis 1 */
    seife(x, y) { if (schaum.length > 46) return; const h = klemm(0.05, 0.98, y), am = h > 0.58, w = klemm(-1.2, 1.2, x * 1.3), r = 0.05 + Math.random() * 0.075, m = netz(new T.SphereGeometry(r, 12, 9), SCHAUM, 0, 0, 0, am ? kopf : k); if (am) { const q = (h - 0.58) / 0.42 * 1.7 - 0.55, c = Math.cos(q); m.position.set(Math.sin(w) * 0.5 * c, 0.32 + Math.sin(q) * 0.47, Math.cos(w) * 0.47 * c); } else { const q = h / 0.58 * 2 - 1, c = Math.sqrt(1 - q * q * 0.8); m.position.set(Math.sin(w) * 0.58 * c, 0.66 + q * 0.55, Math.cos(w) * 0.54 * c); } m.wuchs = 0; schaum.push(m); },
    schaum: () => schaum.length, spuelen(n = 1) { while (n-- > 0 && schaum.length) { const m = schaum.splice(Math.floor(Math.random() * schaum.length), 1)[0]; m.geometry.dispose(); m.removeFromParent(); } },
    tu(was, d = 1) { o.tun = { was, t: 0, d }; }, groesse(st) { o.gross = klemm(0, 1, (st - 1) / 9); }, gross: klein ? 0 : 1, weg() { freiraum(g); SCHAUM.dispose(); g.removeFromParent(); } };
  o.schmutz(100); o.zieh(an);

  /* s: { laune, kraft, satt (0 bis 100), schlaf, streich 0 bis 1 }. Wird in jedem Bild aufgerufen */
  o.schritt = (dt, t, s = {}) => {
    const n = o.tun, q = n ? Math.min(1, (n.t += dt) / n.d) : 0; if (n && q >= 1) o.tun = null; const was = n?.was, bogen = Math.sin(q * PI), schlaf = s.schlaf ? 1 : 0, trist = klemm(0, 1, (38 - Math.min(s.laune ?? 100, (s.satt ?? 100) + 8)) / 38) * (1 - schlaf), muede = klemm(0, 1, (30 - (s.kraft ?? 100)) / 30) * (1 - schlaf), fein = x => Math.min(1, dt * x);
    o.b[0] += ((schlaf ? 0 : o.blick[0]) - o.b[0]) * fein(7); o.b[1] += ((schlaf ? 0 : o.blick[1]) - o.b[1]) * fein(7); o.freude += ((s.streich || (was === 'freu' ? 1 : 0)) - o.freude) * fein(8);
    // Größe: als Küken klein mit großem Kopf
    const G = misch(0.66, 1, o.gross); g.scale.setScalar(G); const atem = Math.sin(t * (schlaf ? 1.5 : 2.6)), hoch = was === 'freu' ? Math.abs(Math.sin(q * PI * 3)) * 0.34 : was === 'huepf' ? bogen * 0.42 : was === 'tanz' ? Math.abs(Math.sin(t * 7)) * 0.09 : 0;
    const druck = was === 'huepf' || was === 'freu' ? (hoch < 0.05 ? -0.08 : 0.05) : 0, bausch = art === 'pamuk' && !schlaf ? Math.max(0, Math.sin(t * 0.7)) ** 12 * 0.09 : 0, y = 1 + atem * 0.012 + druck - schlaf * 0.1 - trist * 0.04;
    k.position.y = hoch - schlaf * 0.06; k.scale.set((1 + bausch + schlaf * 0.05) / Math.sqrt(y), y, (1 + bausch + schlaf * 0.05) / Math.sqrt(y)); k.rotation.z = was === 'tanz' ? Math.sin(t * 7) * 0.16 : was === 'nein' ? Math.sin(q * PI * 6) * 0.05 : (art === 'yumus' && !schlaf ? Math.sin(t * 2.6) * 0.045 * (1 - trist) : 0) + o.freude * Math.sin(t * 5) * 0.03; k.rotation.x = schlaf * 0.08 + trist * 0.07;
    fuesse.forEach((f, i) => { f.position.y = hoch * 0.9; f.rotation.x = hoch ? 0.7 : was === 'tanz' ? Math.max(0, Math.sin(t * 7 + i * PI)) * 0.5 : 0; });
    const plapper = was === 'plapper' ? Math.max(0, Math.sin(t * 24)) * (0.5 + 0.5 * Math.sin(t * 7)) : 0, kau = was === 'kau' ? Math.max(0, Math.sin(q * PI * 9)) * 0.7 : 0;
    kopf.scale.setScalar(misch(1.14, 1, o.gross)); kopf.rotation.set(-o.b[1] * 0.32 + schlaf * 0.32 + trist * 0.24 + muede * 0.1 * (1 + Math.sin(t * 1.3)) + (was === 'kau' ? Math.sin(q * PI * 9) * 0.06 : 0) + (was === 'pick' ? bogen * 0.7 : 0), o.b[0] * 0.55 + (was === 'nein' ? Math.sin(q * PI * 6) * 0.5 : 0), Math.sin(t * 0.8) * 0.035 + o.freude * 0.14 * Math.sin(t * 2.4) + (was === 'plapper' ? Math.sin(t * 9) * 0.08 : 0) + schlaf * 0.12); kopf.position.y = 1.02 - schlaf * 0.1 - trist * 0.03;
    // Lider: blinzeln, schlafen, genießen, traurig
    const blinzel = (t % 4.3 < 0.13 || t % 9.7 < 0.11) ? 1 : 0, zu = Math.max(blinzel, schlaf, o.freude > 0.55 ? 1 : 0), halb = Math.max(trist * 0.62, muede * 0.7); for (const a of augen) { a.zu += (Math.max(zu, halb) - a.zu) * fein(blinzel ? 40 : 14); a.lid.rotation.set(misch(-1.4, 1.2, a.zu), 0, -a.s * trist * 0.42 * (1 - zu)); a.strich[0].visible = a.zu > 0.85 && !schlaf; a.strich[1].visible = a.zu > 0.85 && !!schlaf; }
    o.m += (Math.max(o.mund, plapper, kau, was === 'freu' ? 0.55 : 0) - o.m) * fein(26); unten.rotation.x = o.m * 0.75; unten.position.y = 0.2 - o.m * 0.045;
    const flatter = hoch > 0.02 || was === 'flug' ? 0.9 + Math.sin(t * 38) * 0.7 : was === 'tanz' ? 0.5 + Math.sin(t * 14) * 0.35 : was === 'schuettel' ? 0.4 + Math.sin(t * 50) * 0.3 : 0.08 + Math.max(0, Math.sin(t * 0.9)) ** 20 * Math.abs(Math.sin(t * 20)) * 0.5 * (1 - schlaf); fluegel.forEach((f, i) => { const r = S2[i]; f.rotation.z += (r * (flatter + o.freude * 0.12) - f.rotation.z) * fein(30); f.rotation.x = -0.05; });
    if (was === 'schuettel') { k.rotation.y = Math.sin(q * PI * 12) * 0.35 * (1 - q); } else k.rotation.y *= 0.8; schwanz.rotation.x = -0.35 + Math.sin(t * 2.6) * 0.05 + hoch * 0.8 + trist * -0.2; schwanz.rotation.y = Math.sin(t * (o.freude > 0.3 ? 11 : 1.7)) * (0.08 + o.freude * 0.2);
    for (const m of schaum) if (m.wuchs < 1) { m.wuchs = Math.min(1, m.wuchs + dt * 5); m.scale.setScalar(m.wuchs); } o.kleid?.forEach(q2 => q2.dreht?.(t, dt));
  };
  return o;
}
