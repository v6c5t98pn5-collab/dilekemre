/* Clown und Löwe für den Endboss, im selben Pixel-Look wie die Figuren. Vorn ist -z, Fußpunkt ist der Ursprung.
   pose(o) bewegt sie: tut = Angriff, seit = Sekunden seit der Ansage, tat = Sekunden seit dem Schlag, sw = Schrittschwung, s = Uhr, dt, phase */
import * as T from '../vendor/three.js';
import { Bau, Haut, PX, STOFF, dunkel } from './modelle.js';
const teil = (h, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.add(h.netz()); g.position.set(x, y, z); return g; };
const zu = (o, ziel, k, a = 'x') => { o.rotation[a] += (ziel - o.rotation[a]) * k; };
const P = PX;

// ---- Clown ----
const ROT = '#e0263c', GELB = '#ffcf2e', BLAU = '#2f6fe0', WEISS = '#fbf6ee', LILA = '#7a35c9', GRUEN = '#2fb65a';
const GESICHT = [
  '................', '................', '..kk........kk..', '.kk..........kk.', '...bb......bb...', '..bbbb....bbbb..', '..wykw....wkyw..', '..wkkw....wkkw..',
  '..bbbb....bbbb..', '...bb......bb...', '.r............r.', '.rr..........rr.', '.rrrrrrrrrrrrrr.', '..rtktktktktkr..', '...rrkkkkkkrr...', '.....rrrrrr.....'
], FARBE = { k: '#1a1020', b: BLAU, w: '#ffffff', y: '#ffe11f', r: ROT, t: '#fff2c8' };
export function clown() {
  const h = new Haut(4242), g = new T.Group();
  // Rumpf: zwei Hälften, Punkte, dicke Knöpfe, Halskrause
  const anzug = (q, u, v) => { const links = q === 'l' || (q === 'v' ? u > 8 : q === 'h' ? u < 9 : q !== 'r' && u > 8), p = (u % 6 === 2 || u % 6 === 3) && (v % 6 === 2 || v % 6 === 3); return p ? (links ? GELB : WEISS) : links ? LILA : ROT; };
  h.q(18, 18, 11, anzug, 0, 25 * P, 0); h.q(20, 6, 13, anzug, 0, 19 * P, 0);
  for (const [y, f] of [[30, GELB], [25, GRUEN], [20, GELB]]) h.q(3, 3, 3, f, 0, y * P, -7 * P);
  h.q(22, 2, 18, (q, u) => (u % 4 < 2 ? WEISS : GELB), 0, 34.4 * P, 0); h.q(18, 2, 15, (q, u) => (u % 4 < 2 ? GELB : WEISS), 0, 36 * P, 0);
  const rumpf = h.netz();
  // Kopf: weiße Schminke, blaue Augen, breites Grinsen, rote Nase, Haarbüschel, Hut
  h.q(16, 16, 16, (q, u, v) => (q === 'v' ? FARBE[GESICHT[v][u]] || WEISS : q === 'u' ? '#e8ddd0' : WEISS), 0, 0, 0);
  h.q(4, 4, 4, (q, u, v) => (q === 'v' && u === 1 && v === 1 ? '#ffb3b8' : '#ff2438'), 0, -0.2 * P, -9.6 * P);
  const haar = (q, u, v) => ((u * 5 + v * 3) % 7 === 0 ? '#ffb02e' : (u + v * 2) % 5 === 0 ? '#c94a0a' : '#ff7414');
  for (const s of [-1, 1]) { h.q(7, 9, 12, haar, s * 11 * P, 2 * P, 1 * P); h.q(5, 6, 8, haar, s * 15.5 * P, 4 * P, 1 * P); h.q(6, 5, 9, haar, s * 10 * P, 8.5 * P, 2 * P); }
  h.q(12, 8, 4, haar, 0, 2 * P, 9.5 * P);
  h.q(13, 1, 13, dunkel(GRUEN, 0.7), 1.5 * P, 8.6 * P, 0, { quat: [0, 0, -0.14] }); h.q(8, 8, 8, (q, u, v) => (v > 5 ? GELB : (u + v) % 4 === 0 ? '#57d67e' : GRUEN), 2.2 * P, 12.8 * P, 0, { quat: [0, 0, -0.14] }); h.q(3, 3, 3, ROT, 3 * P, 18 * P, 0);
  const k = teil(h, 0, 1.6, 0);
  // Arme mit Streifen und weißen Handschuhen, die rechte Hand hält Hammer oder Torte
  const arme = [-1, 1].map(s => { h.q(7, 15, 7, (q, u, v) => (v > 12 ? WEISS : v % 4 < 2 ? (s < 0 ? ROT : LILA) : GELB), 0, -6 * P, 0); h.q(8, 5, 8, (q, u, v) => (q === 'h' && v < 3 && u % 3 === 1 ? '#c9c2d4' : '#ffffff'), 0, -15.5 * P, 0); return teil(h, s * 12.5 * P, 1.18, 0); });
  // Beine mit riesigen Schuhen
  const b = [-1, 1].map(s => { h.q(8, 13, 8, (q, u, v) => (v % 4 < 2 ? (s < 0 ? LILA : ROT) : WEISS), 0, -6.5 * P, 0); h.q(9, 4, 15, (q, u, v) => (v === 3 || q === 'u' ? '#1c1426' : s < 0 ? ROT : GELB), 0, -15 * P, -4 * P); h.q(7, 4, 6, s < 0 ? '#ff5468' : '#ffe27a', 0, -13.4 * P, -9.4 * P); return teil(h, s * 5 * P, 17 * P, 0); });
  const x = new Bau(0.02); x.b(0.07, 1.05, 0.07, '#9a5a2c', 0, -0.2, 0).b(0.36, 0.36, 0.62, '#ff3b4f', 0, -0.78, 0).b(0.4, 0.4, 0.1, '#ffe27a', 0, -0.78, 0.34).b(0.4, 0.4, 0.1, '#ffe27a', 0, -0.78, -0.34).b(0.38, 0.38, 0.08, '#ffffff', 0, -0.78, 0);
  const hammer = new T.Group().add(x.netz()); hammer.position.set(0, -0.62, -0.05); hammer.rotation.x = 0; arme[1].add(hammer);
  const kuchen = torte(); kuchen.position.set(0, -0.68, -0.08); kuchen.rotation.x = 0.3; arme[1].add(kuchen);
  g.add(rumpf, k, ...arme, ...b);
  const pose = ({ tut, seit, tat, art, sw, s, dt, phase }) => {
    const q = Math.min(1, dt * 12), lach = Math.sin(s * 17) * 0.06; hammer.visible = tut === 'hammer' || tut === 'flug' || art === 'hammer' && tat < 0.45 && tat >= 0 && !tut; kuchen.visible = tut === 'torte';
    let l = -sw * 0.9, r = sw * 0.9, ls = -0.12, rs = 0.12, kx = 0, kz = Math.sin(s * 2.4) * 0.12, nz = 0, h = Math.abs(sw) * 0.1;
    if (tut === 'baelle') { l = 2 + Math.sin(s * 15) * 0.7; r = 2 - Math.sin(s * 15) * 0.7; }
    else if (tut === 'torte') { r = -1.1 - seit * 0.6; l = 1.5; kx = 0.15; }
    else if (tut === 'ballons') { l = r = 1.3; ls = -1 - Math.sin(s * 12) * 0.25; rs = -ls; kx = -0.3; }
    else if (tut === 'hammer') { l = r = 2.9; h = -0.08; kx = 0.2; }
    else if (tut === 'flug') { l = r = 3.1; kx = 0.3; }
    else if (tut === 'kisten') { l = r = 2.6; ls = -0.5; rs = 0.5; kx = -0.35 + lach * 2; nz = lach; }
    else if (tut === 'puff') { l = r = 1.6; ls = 0.7; rs = -0.7; h = -0.12; g.rotation.y += Math.min(1, seit / 0.45) ** 2 * 9; }
    else if (tat >= 0 && tat < 0.4) { r = 0.7; l = 0.5; }
    zu(arme[0], l, q); zu(arme[1], r, tat < 0.3 ? Math.min(1, dt * 26) : q); zu(arme[0], ls, q, 'z'); zu(arme[1], rs, q, 'z'); zu(k, kx, q); k.rotation.z = kz + (phase === 2 ? lach : 0); rumpf.rotation.z = nz;
    b[0].rotation.x = tut === 'flug' ? 0.9 : sw; b[1].rotation.x = tut === 'flug' ? 0.5 : -sw; return h;
  };
  return { g, k, arme, b, hammer, kuchen, pose };
}

// ---- Löwe ----
const FELL = '#d9983f', FELL2 = '#c4822e', BAUCH = '#f0cd8a', MAEHNE = ['#7a2f12', '#5c1f0c', '#94411a', '#3f1408'], GOLD = '#ffcf2e';
const fell = (q, u, v) => ((u * 7 + v * 5) % 11 === 0 ? FELL2 : (u * 3 + v * 7) % 13 === 0 ? '#e6ab55' : FELL), maehne = (q, u, v) => MAEHNE[(u * 5 + v * 3 + (u * v) % 3) % 4];
const LOEWENGESICHT = ['................', '.kk..........kk.', '.dkkk......kkkd.', '..ddkk....kkdd..', '..krrk....krrk..', '..kryk....kyrk..', '...kk......kk...', '................', '................'];
export function loewe() {
  const h = new Haut(9191), g = new T.Group(), leib = new T.Group(); // leib kippt zum Aufbäumen um die Hinterbeine
  leib.position.set(0, 0.62, 0.72);
  h.q(18, 17, 31, (q, u, v) => (q === 'u' || (q === 'r' || q === 'l' || q === 'v') && v > 13 ? BAUCH : fell(q, u, v)), 0, 6 * P, -20 * P);
  h.q(20, 19, 9, fell, 0, 6.4 * P, -5 * P); h.q(23, 23, 11, maehne, 0, 9 * P, -33 * P); h.q(16, 11, 5, maehne, 0, 1 * P, -40 * P);
  leib.add(h.netz());
  // Kopf mit Mähne, Schnauze, Krone; der Unterkiefer klappt auf
  h.q(16, 15, 14, (q, u, v) => { if (q !== 'v') return fell(q, u, v); const c = LOEWENGESICHT[v]?.[u]; return { k: '#1a0d08', d: '#a05a1c', r: '#ff2a1a', y: '#ffe95a' }[c] || (u > 9 && u < 12 && v > 1 && v < 9 && u + v === 13 ? '#8e2f22' : fell(q, u, v)); }, 0, 0, 0);
  h.q(10, 6, 7, (q, u, v) => (q === 'v' && v < 2 && u > 2 && u < 7 ? '#2a1410' : q === 'v' && v > 1 && (u === 4 || u === 5) ? '#8a5a2a' : q === 'v' && v === 3 && (u < 3 || u > 6) && u % 2 ? '#8a5a2a' : BAUCH), 0, -2.6 * P, -10 * P);
  for (const s of [-1, 1]) { h.q(1, 4, 1, '#ffffff', s * 3.4 * P, -7.4 * P, -12.6 * P); h.q(1, 2, 1, '#ffffff', s * 1.3 * P, -6.4 * P, -12.6 * P); h.q(5, 5, 3, (q, u, v) => (q === 'v' && u > 0 && u < 4 && v > 0 ? '#e8a090' : FELL2), s * 8.5 * P, 9.5 * P, -2 * P); }
  h.q(26, 25, 8, (q, u, v) => (q === 'v' && u > 5 && u < 20 && v > 5 && v < 20 ? null : q !== 'v' && q !== 'h' ? null : (u < 2 || u > 23) && (v < 3 || v > 21) ? null : maehne(q, u, v)), 0, -1 * P, 1 * P); h.q(30, 28, 7, (q, u, v) => ((q === 'v' || q === 'h') && (u < 3 || u > 26) && (v < 4 || v > 23) || (q === 'l' || q === 'r') && (v < 4 || v > 23) || (q === 'o' || q === 'u') && (u < 3 || u > 26) ? null : maehne(q, u + 1, v + 2)), 0, -2 * P, 7.5 * P); h.q(22, 22, 6, maehne, 0, -3 * P, 13 * P);
  for (let i = 0; i < 14; i++) { const w = i / 14 * 6.283; h.q(5, 7, 5, maehne, Math.sin(w) * 14.5 * P, (-2 + Math.cos(w) * 13.5) * P, 6 * P, { quat: [0, 0, -w] }); }
  h.q(12, 3, 12, (q, u, v) => (v === 1 && u % 4 === 1 ? '#e0263c' : GOLD), 0, 12.6 * P, 0.5 * P); for (const [a, c] of [[-5, -5], [0, -5], [5, -5], [-5, 5], [5, 5], [0, 5], [-5, 0], [5, 0]]) h.q(2, 4, 2, GOLD, a * P, 15.6 * P, (c + 0.5) * P);
  const k = teil(h, 0, 0.72, -1.5); leib.add(k);
  h.q(8, 3, 7, (q, u, v) => (q === 'o' ? (u > 1 && u < 6 ? '#e2566a' : '#7a1420') : BAUCH), 0, 0, -3 * P); h.q(1, 2, 1, '#ffffff', -2.8 * P, 1.8 * P, -5.6 * P); h.q(1, 2, 1, '#ffffff', 2.8 * P, 1.8 * P, -5.6 * P); h.q(6, 5, 4, maehne, 0, -3 * P, -1 * P);
  const kiefer = teil(h, 0, -6.6 * P, -6 * P); k.add(kiefer);
  h.q(8, 5, 1, '#5a0d16', 0, -5.4 * P, -6.9 * P); k.add(h.netz());
  // Beine: 0, 1 vorn links und rechts, 2, 3 hinten; Tatzen mit Krallen
  const bein = (x, y, z, dick) => { h.q(dick, 17, dick, fell, 0, -7 * P, 0); h.q(dick + 1, 4, dick + 3, (q, u, v) => (q === 'v' && v > 1 && u % 3 === 1 ? '#fff7e0' : FELL2), 0, -15.4 * P, -1.5 * P); return teil(h, x, y, z); };
  const vorn = [-1, 1].map(s => bein(s * 7 * P, 0, -33 * P, 7)), hinten = [-1, 1].map(s => bein(s * 6.5 * P, 0.63, 0.68, 8)); leib.add(...vorn);
  for (const s of [0, 1]) for (const i of [-1, 0, 1]) { h.q(1, 1, 4, '#fff7e0', i * 2.4 * P, -16.4 * P, -7 * P); if (i === 1) vorn[s].add(h.netz()); }
  h.q(3, 3, 16, fell, 0, 0, 8 * P); const schweif = teil(h, 0, 0.42, -0.05); h.q(6, 6, 7, maehne, 0, 0, 0); const quaste = teil(h, 0, 0, 18 * P); schweif.add(quaste); leib.add(schweif);
  g.add(leib, ...hinten);
  const x = new Bau(0.02); for (let i = 0; i < 4; i++) { const w = i * 1.571; x.b(0.13, 0.13, 0.05, '#ffe14d', Math.sin(w) * 0.55, 0, Math.cos(w) * 0.55, 0, w, 0.785); } const sterne = new T.Group().add(x.netz(STOFF.licht)); sterne.position.set(0, 1.75, -0.8); sterne.visible = false; g.add(sterne);
  const f = new Bau(0.02); fels1(f); const stein = new T.Group().add(f.netz()); stein.position.set(0, -0.75, -0.3); stein.visible = false; vorn[1].add(stein);
  const pose = ({ tut, seit, tat, art, sw, s, dt, phase }) => {
    const q = Math.min(1, dt * 11), hieb = art === 'pranke' && tat >= 0 && tat < 0.35, wild = phase * 0.05;
    let l = 0, kx = Math.sin(s * 1.8) * 0.04, ky = 0, kz = 0, mund = 0.08 + Math.abs(Math.sin(s * 2)) * 0.08 + wild, v0 = sw, v1 = -sw, h0 = -sw, h1 = sw, h = Math.abs(sw) * 0.06, nz = 0; sterne.visible = tut === 'benommen'; stein.visible = tut === 'felsen' && seit > 0.25;
    if (tut === 'pranke') { l = 0.32; v1 = 2.1; ky = -0.25; mund = 0.5; }
    else if (hieb) { l = 0.05; v1 = 0.5 - tat * 3; ky = 0.4; mund = 0.6; }
    else if (tut === 'satz') { h = -0.16; l = -0.06; v0 = v1 = 0.7; h0 = h1 = -0.6; kx = -0.1; mund = 0.2; }
    else if (tut === 'flug') { l = 0.25; v0 = v1 = 1.35; h0 = h1 = -0.95; mund = 0.7; }
    else if (tut === 'sturm') { l = -0.12; kx = -0.35; v0 = Math.sin(s * 16) * 0.6; mund = 0.25; }
    else if (tut === 'rennt') { const a = Math.sin(s * 20) * 0.95; v0 = a; v1 = a * 0.8; h0 = h1 = -a; l = Math.cos(s * 20) * 0.1; h = Math.abs(Math.cos(s * 20)) * 0.12; kx = -0.25; mund = 0.6; }
    else if (tut === 'gebruell' || art === 'gebruell' && tat >= 0 && tat < 0.8) { l = 0.1; kx = 0.4; kz = Math.sin(s * 40) * 0.04; mund = 0.85; }
    else if (tut === 'felsen') { l = 0.28; v1 = 1.7 + seit; ky = -0.15; }
    else if (tut === 'feuer') { l = 0.62; v0 = 1.2 + Math.sin(s * 14) * 0.3; v1 = 1.2 - Math.sin(s * 14) * 0.3; kx = -0.3; mund = 0.8; }
    else if (tut === 'benommen') { l = -0.12; kx = -0.45; kz = Math.sin(s * 4) * 0.25; h = -0.08; v0 = 0.35; v1 = -0.2; nz = 0.06; mund = 0.4; }
    zu(leib, l, q); zu(k, kx, q); zu(k, ky, q, 'y'); zu(k, kz, q, 'z'); zu(kiefer, -mund, q); zu(vorn[0], v0 - l * 0.6, tut === 'rennt' ? 1 : q); zu(vorn[1], v1 - l * 0.6, hieb || tut === 'rennt' ? Math.min(1, dt * 30) : q); zu(hinten[0], h0, q); zu(hinten[1], h1, q);
    schweif.rotation.set(-0.55 + Math.sin(s * 3) * 0.15, Math.sin(s * (tut ? 9 : 2.6)) * 0.5, 0); quaste.rotation.y = Math.sin(s * 2.6 - 1) * 0.4; sterne.rotation.y = s * 5; leib.rotation.z = nz; return h;
  };
  return { g, k, leib, vorn, hinten, kiefer, sterne, pose };
}

// ---- Geschosse und Felder ----
const lager = {}, einmal = (n, f) => () => { lager[n] ||= f(); return new T.Group().add(...lager[n].map(m => m.clone())); };
export const ball = einmal('ball', () => { const b = new Bau(0.02), F = [ROT, GELB, BLAU, WEISS]; for (let i = 0; i < 4; i++) b.b(0.13, 0.36, 0.36, F[i], (i - 1.5) * 0.12, 0, 0); b.b(0.36, 0.5, 0.28, ROT, 0, 0, 0).b(0.36, 0.28, 0.5, BLAU, 0, 0, 0); return [b.netz()]; });
export const torte = einmal('torte', () => { const b = new Bau(0.02); b.b(0.56, 0.04, 0.56, '#dfe6ee', 0, -0.1, 0).b(0.46, 0.12, 0.46, '#d99a52', 0, -0.03, 0).b(0.5, 0.07, 0.5, '#fff6ea', 0, 0.06, 0).b(0.3, 0.07, 0.3, '#ffe1ec', 0, 0.12, 0).b(0.12, 0.12, 0.12, ROT, 0, 0.2, 0); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) b.b(0.1, 0.07, 0.1, '#ff9fc0', x * 0.19, 0.12, z * 0.19); return [b.netz()]; });
const luft = f => einmal('luft' + f, () => { const b = new Bau(0.02); b.b(0.62, 0.62, 0.62, f, 0, 0.1, 0).b(0.46, 0.78, 0.46, f, 0, 0.1, 0).b(0.72, 0.42, 0.42, f, 0, 0.12, 0).b(0.42, 0.42, 0.72, f, 0, 0.12, 0).b(0.12, 0.1, 0.12, dunkel(f, 0.7), 0, -0.33, 0).b(0.02, 0.8, 0.02, '#ffffff', 0, -0.75, 0).b(0.12, 0.16, 0.02, '#ffffff', -0.18, 0.24, -0.365).b(0.08, 0.14, 0.03, '#1a1020', -0.1, 0.12, -0.37).b(0.08, 0.14, 0.03, '#1a1020', 0.12, 0.12, -0.37).b(0.3, 0.05, 0.03, '#1a1020', 0, -0.06, -0.37); return [b.netz()]; });
const LUFT = ['#ff3b57', '#ffcf2e', '#3f8bff', '#3fd273'].map(luft);
export const ballon = id => LUFT[id % 4]();
function fels1(b) { b.b(0.5, 0.42, 0.46, '#8b8f96', 0, 0, 0).b(0.36, 0.54, 0.36, '#767a82', 0.05, 0.02, 0.03).b(0.6, 0.24, 0.3, '#9ba0a8', -0.02, 0.04, 0).b(0.3, 0.26, 0.58, '#6a6e76', 0.02, -0.05, 0); }
export const fels = einmal('fels', () => { const b = new Bau(0.02); fels1(b); return [b.netz()]; });
/* Überraschungskiste: deckel klappt auf, feder schießt heraus */
export function kiste() {
  const b = new Bau(0.03), g = new T.Group(); b.b(1.5, 1.1, 1.5, LILA, 0, 0.55, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) b.b(0.2, 1.14, 0.2, GELB, x * 0.68, 0.56, z * 0.68); b.b(1.56, 0.16, 1.56, GELB, 0, 0.1, 0); for (const w of [0, 1.571, 3.142, 4.712]) b.b(0.16, 0.34, 0.06, '#ffffff', Math.sin(w) * 0.76, 0.68, Math.cos(w) * 0.76, 0, w).b(0.16, 0.14, 0.06, '#ffffff', Math.sin(w) * 0.76, 0.36, Math.cos(w) * 0.76, 0, w);
  g.add(b.netz()); b.b(1.62, 0.18, 1.62, ROT, 0, 0.09, -0.81); const deckel = new T.Group().add(b.netz()); deckel.position.set(0, 1.1, 0.81); g.add(deckel);
  for (let i = 0; i < 6; i++) b.b(0.5, 0.08, 0.5, i % 2 ? '#c9d2dc' : '#8d98a6', 0, i * 0.22, 0); b.b(1, 0.9, 0.9, WEISS, 0, 1.75, 0).b(0.26, 0.26, 0.26, ROT, 0, 1.75, -0.52).b(0.62, 0.12, 0.06, ROT, 0, 1.5, -0.46).b(0.14, 0.2, 0.06, '#1a1020', -0.22, 1.95, -0.46).b(0.14, 0.2, 0.06, '#1a1020', 0.22, 1.95, -0.46).b(0.3, 0.5, 0.6, '#ff7414', -0.6, 1.85, 0).b(0.3, 0.5, 0.6, '#ff7414', 0.6, 1.85, 0).b(0.5, 0.4, 0.5, GRUEN, 0, 2.35, 0);
  const feder = new T.Group().add(b.netz()); feder.visible = false; g.add(feder); return { g, deckel, feder };
}
/* Feuersäulen, im Kreis verteilt */
export const flamme = () => { const b = new Bau(0.05), z = [[0, 0, 1.3], [1.1, 0.2, 0.8], [-0.9, 0.7, 0.9], [0.3, -1.2, 0.75], [-0.6, -0.9, 0.95], [0.8, 1.1, 0.7], [-1.5, -0.2, 0.55], [1.5, -0.9, 0.5]]; for (const [x, y, h] of z) for (const [r, k, f] of [[0.52, 0.3, '#ff3b14'], [0.42, 0.95, '#ff6a1a'], [0.3, 1.6, '#ff9d2e'], [0.17, 2.2, '#ffd34d']]) b.b(r, 0.75 * h, r, f, x, k * h, y, 0, k * 1.3 + x, 0); const m = b.netz(STOFF.licht); m.castShadow = false; return new T.Group().add(m); };
