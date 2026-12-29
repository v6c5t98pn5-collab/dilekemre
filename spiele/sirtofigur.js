/* Sirto in der letzten Phase: auf zwei Beinen, in jeder Hand ein Eisschwert. Dazu seine zwei Raben und die roten Schnitte. Vorn ist -z. */
import * as T from '../vendor/three.js';
import { Bau, STOFF, zufall } from './modelle.js';
import { sirto } from './hasentiere.js';
import { schein } from './welt.js';
import { KOMBO, SVOR } from '../regeln/sirto.js';
const gruppe = (...k) => { const g = new T.Group(); g.add(...k); return g; }, an = (g, x, y, z) => { g.position.set(x, y, z); return g; }, leucht = (b, m = STOFF.licht) => { const n = b.netz(m); n.castShadow = n.receiveShadow = false; return n; };
const weich = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, licht = (f, o = 1) => new T.MeshBasicMaterial({ color: f, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
const fell = new T.MeshLambertMaterial({ vertexColors: true, map: STOFF.matt.map, emissive: '#d3e2f0', emissiveIntensity: 0.14 }), eis = new T.MeshLambertMaterial({ vertexColors: true, emissive: '#3f9fd8', emissiveIntensity: 0.6 });

/* Eisschwert: gezackte Klinge entlang -z, Griff am Nullpunkt. aura = leuchtender Rand, wird vor roten Schnitten rot */
export function eisschwert() {
  const b = new Bau(0.02), k = new Bau(), a = new Bau();
  b.b(0.09, 0.09, 0.46, '#1c2a44', 0, 0, 0.06).b(0.11, 0.11, 0.06, '#8fb3cc', 0, 0, -0.04).b(0.11, 0.11, 0.06, '#8fb3cc', 0, 0, 0.14).b(0.17, 0.17, 0.14, '#5f9fc8', 0, 0, 0.33, 0, 0, 0.78).b(0.12, 0.56, 0.13, '#26406a', 0, 0, -0.22).b(0.15, 0.18, 0.17, '#9fe2ff', 0, 0, -0.22);
  for (const s of [-1, 1]) b.stab([0, s * 0.24, -0.22], [0, s * 0.42, -0.4], 0.055, '#9fe2ff', 0.02);
  const st = [[0.3, 0.34], [0.32, 0.3], [0.3, 0.32], [0.26, 0.28], [0.22, 0.26], [0.16, 0.2], [0.09, 0.18]]; let z = -0.3;
  st.forEach(([h, l], i) => { z -= l / 2; b.b(0.075, h * 0.78, l + 0.01, i % 2 ? '#8fdcff' : '#b4ebff', 0, 0, z); k.b(0.085, h * 0.26, l + 0.01, '#ffffff', 0, i % 2 ? 0.01 : -0.01, z); a.b(0.12, h * 1.12, l + 0.02, '#ffffff', 0, 0, z); if (i % 2 && i < 6) for (const s of [-1, 1]) b.stab([0, s * h * 0.36, z + 0.08], [0, s * (h * 0.36 + 0.13), z - 0.12], 0.035, '#d4f6ff', 0.012); z -= l / 2; });
  const aura = new T.Mesh(leucht(a).geometry, licht('#3aa8f0', 0.5)), g = gruppe(b.netz(eis), leucht(k), aura), spitze = an(new T.Object3D(), 0, 0, z); g.add(spitze); return Object.assign(g, { aura, spitze });
}

export function krieger() {
  const F = '#f7fafc', G = '#dbe6ef', D = '#a9bccd', N = '#22304f', R = '#8c1626', z = zufall(77), M = fell;
  // Rumpf: breite Brust, schmale Hüfte, dicke Halskrause, Narben
  const r = new Bau(0.024).b(0.82, 0.42, 0.58, F, 0, 0.16, 0).b(0.94, 0.4, 0.62, F, 0, 0.5, -0.01).b(1.24, 0.66, 0.78, F, 0, 0.94, -0.03).b(0.5, 0.36, 0.08, G, -0.27, 0.98, -0.43).b(0.5, 0.36, 0.08, G, 0.27, 0.98, -0.43).b(1.02, 0.2, 0.7, D, 0, 1.3, 0);
  for (const y of [0.32, 0.48, 0.64]) for (const s of [-1, 1]) r.b(0.2, 0.12, 0.05, G, s * 0.13, y, -0.32);
  for (const [x, y, w, a] of [[0.1, 1.02, 0.62, 0.7], [0.18, 0.92, 0.5, 0.7], [-0.2, 0.55, 0.36, -0.5]]) r.b(w, 0.045, 0.03, '#b0485a', x, y, -0.485 + (y < 0.7 ? 0.13 : 0), 0, 0, a);
  for (let i = 0; i < 64; i++) { const a = z() * 6.28, h = 0.24 + z() * 0.2; r.b(0.15, h, 0.15, i % 4 ? i % 2 ? F : G : D, Math.sin(a) * (0.4 + z() * 0.24), 1.28 + z() * 0.22, Math.cos(a) * 0.36 + 0.02, Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.9); }
  // Gürtel, Lendentuch, Riemen und Schulterplatten aus Eis
  const st = new Bau(0.02); st.b(0.9, 0.16, 0.66, N, 0, 0.02, 0).b(0.24, 0.22, 0.08, '#9fe2ff', 0, 0.02, -0.35).b(0.4, 0.5, 0.06, R, 0, -0.3, -0.34, 0.06).b(0.3, 0.2, 0.06, '#6d0f1c', 0.03, -0.6, -0.31, 0.1).b(0.62, 0.62, 0.06, R, 0, -0.34, 0.34, -0.08); for (let i = 0; i < 5; i++) st.b(0.1, 0.16 + z() * 0.16, 0.05, '#6d0f1c', -0.26 + i * 0.13, -0.7, 0.36, -0.1, 0, (z() - 0.5) * 0.4);
  for (const s of [-1, 1]) st.b(0.12, 1.36, 0.06, N, s * 0.24, 0.7, -0.44, 0.04, 0, s * 0.42);
  const zack = new Bau(0.03); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) zack.stab([s * (0.5 + i * 0.06), 1.28, 0.2 - i * 0.11], [s * (0.78 + i * 0.05), 1.72 + (i % 2) * 0.26, 0.34 - i * 0.12], 0.1, i % 2 ? '#7fd4ff' : '#c9f1ff', 0.02); for (let i = 0; i < 6; i++) zack.stab([(z() - 0.5) * 0.4, 0.5 + i * 0.14, 0.34], [(z() - 0.5) * 0.7, 0.8 + i * 0.15, 0.78], 0.09, i % 2 ? '#7fd4ff' : '#c9f1ff', 0.02);
  const leib = an(gruppe(r.netz(M), st.netz(), zack.netz(eis)), 0, 1.52, 0);
  // Kopf wie bei Sirto auf vier Beinen, aber mit roten Augen
  const q = sirto(), k = an(q.k, 0, 1.62, -0.36); q.augen.forEach(a => k.remove(a)); k.scale.setScalar(0.9);
  const augen = [-1, 1].map(s => leucht(new Bau().b(0.21, 0.12, 0.06, '#ff1420', s * 0.265, 0.17, -0.36, 0, 0, s * 0.3).b(0.06, 0.1, 0.07, '#ffe0c0', s * 0.24, 0.165, -0.365))), glut = [-1, 1].map(s => an(new T.Mesh(new T.PlaneGeometry(1, 0.7), Object.assign(licht('#ff2030', 0.3), { map: schein('#ffffff') })), s * 0.27, 0.17, -0.42)); glut.forEach(m => { m.rotation.y = Math.PI; }); const zug = new Bau(0.02).b(0.26, 0.17, 0.14, '#0d1119', 0, 0.11, -0.985).b(0.32, 0.04, 0.6, '#3a0d14', 0, -0.225, -0.6); for (const s of [-1, 1]) zug.b(0.36, 0.09, 0.13, '#5d7389', s * 0.24, 0.27, -0.38, 0, 0, s * 0.42).b(0.05, 0.3, 0.04, '#7a1420', s * 0.36, -0.02, -0.355, 0, 0, s * 0.25); k.add(zug.netz(), ...augen, ...glut); leib.add(k);
  const arme = [-1, 1].map(s => {
    const o = new Bau(0.022).b(0.4, 0.42, 0.44, G, 0, 0, 0).b(0.32, 0.56, 0.36, F, 0, -0.32, 0).netz(M), ub = new Bau(0.022).b(0.29, 0.54, 0.32, F, 0, -0.22, 0).b(0.38, 0.05, 0.4, '#9fe2ff', 0, -0.17, 0).b(0.3, 0.24, 0.3, G, 0, -0.58, -0.02), dk = new Bau(0.022).b(0.36, 0.26, 0.38, N, 0, -0.28, 0); for (let i = 0; i < 4; i++) dk.b(0.07, 0.09, 0.16, '#4d6076', (i - 1.5) * 0.075, -0.64, -0.19);
    for (let i = 0; i < 5; i++) ub.b(0.1, 0.24, 0.1, i % 2 ? F : D, (z() - 0.5) * 0.2, -0.06 - i * 0.02, 0.18, 0.5); const schwert = an(eisschwert(), 0, -0.6, -0.02), u = an(gruppe(ub.netz(M), dk.netz(), schwert), 0, -0.58, 0), g = an(gruppe(o, u), s * 0.8, 1.12, 0); g.u = u; g.schwert = schwert; return g;
  }); leib.add(...arme);
  const beine = [-1, 1].map(s => { const o = new Bau(0.022).b(0.46, 0.7, 0.56, F, 0, -0.24, 0).b(0.3, 0.3, 0.46, G, 0, -0.6, -0.04).netz(M), ub = new Bau(0.022).b(0.28, 0.5, 0.3, F, 0, -0.18, 0.14, -0.55).b(0.24, 0.5, 0.24, G, 0, -0.48, 0.18, 0.35).b(0.38, 0.18, 0.62, F, 0, -0.76, -0.04), dk = new Bau(0.022).b(0.34, 0.16, 0.3, N, 0, -0.44, 0.2, 0.35); for (let i = 0; i < 3; i++) dk.b(0.08, 0.1, 0.18, '#4d6076', (i - 1) * 0.13, -0.8, -0.42); const u = an(gruppe(ub.netz(M), dk.netz()), 0, -0.68, 0), g = an(gruppe(o, u), s * 0.3, 1.52, 0); g.u = u; return g; });
  q.schweif.position.set(0, 0.06, 0.34); q.schweif.rotation.x = 0.6; leib.add(q.schweif);
  q.kaefig.position.set(0, 0.62, 0.86); q.kaefig.scale.setScalar(0.8); leib.add(q.kaefig);
  const g = gruppe(leib, ...beine);
  /* Bahnen am Boden: hier fliegt gleich ein Schnitt */
  const bahn = new T.Group(), flaeche = new T.PlaneGeometry(1, 28).rotateX(-Math.PI / 2).translate(0, 0, -15), bs = new T.MeshBasicMaterial({ color: '#ff2a35', transparent: true, opacity: 0.3, depthWrite: false }); for (let i = 0; i < 5; i++) { const m = new T.Mesh(flaeche, bs); m.position.y = 0.07 + i * 0.002; m.rotation.y = (i - 2) * 0.22; bahn.add(m); } bahn.visible = false; g.add(bahn);
  return { g, leib, k, kiefer: q.kiefer, maul: q.maul, arme, beine, schweif: q.schweif, augen, schein: glut, bahn, kaefig: q.kaefig, hasi: q.hasi, zwei: true, lauf: 0 };
}
const BLAU = new T.Color('#3aa8f0'), ROT = new T.Color('#ff1428');
/* Haltung je Angriff: a = [Schulter vor, Schulter seitlich, Ellbogen, Handgelenk] für links (0) und rechts (1); g.pose überschreibt alles (für Szenen) */
const RUHE = [[0.45, 0.62, 0.8, 0.2], [0.3, 0.58, 1, 0.15]];
export function kriegerPose(S, g, { s, dt, l, seit }) {
  const tut = g.tut, v = SVOR[tut] || 1, k = tut ? Math.min(1, seit / v) : 0, p = S.lauf, sw = Math.sin(p) * l; let a = RUHE.map(q => [...q]), beug = -0.12 - l * 0.22, dreh = 0, kopf = -0.14, maul = 0.16 + Math.sin(s * 2.2) * 0.05, tempo = 10, hoch = Math.abs(Math.cos(p)) * 0.1 * l + Math.sin(s * 1.8) * 0.02, knie = 0.25, rot = 0, b = [sw * 0.95, -sw * 0.95], u = [-Math.max(0, -Math.cos(p)) * 0.9 * l, -Math.max(0, Math.cos(p)) * 0.9 * l];
  a[0][0] += sw * 0.3; a[1][0] -= sw * 0.3; a.forEach((q, i) => { q[2] += Math.sin(s * 1.8 + i) * 0.05; });
  if (tut === 'wandel') { // Verwandlung: aus der Hocke hoch, Schwerter wachsen, Gebrüll
    const f = weich((seit - 1.7) / 1.3), f2 = weich((seit - 3) / 0.7), q = [0.3 + f2 * 0.2, 0.25 + f2 * 1.05, 0.9 - f2 * 0.6, 0.2 + f2 * 0.8]; beug = -1.1 * (1 - f) + 0.22 * f2; hoch -= 0.75 * (1 - f); knie = 1.5 * (1 - f) + 0.15; a = [q, q]; kopf = 0.2 + f2 * 0.55; maul = 0.2 + f2 * 0.8; if (f2) hoch += Math.sin(s * 47) * 0.014; rot = f2; tempo = 12; b = [0, 0]; u = [0, 0];
  }
  if (tut === 'kombo') { // rechts, links, dann beide Klingen zugleich
    const n = g.an || 0, hau = n && seit < KOMBO * 0.4; maul = 0.7; beug = -0.35; tempo = 22; rot = 0.35;
    if (n < 1) { a = [[0.3, 0.5, 0.8, 0.2], [2.7 * k, 0.3, 0.7, 0.2]]; dreh = -0.45 * k; } else if (n === 1) { a = hau ? [[1.4, 1, 0.6, 0.2], [0.5, -0.5, 0.1, 1.2]] : [[2.7, 0.3, 0.7, 0.2], [0.3, 0.2, 0.5, 0.6]]; dreh = hau ? 0.6 : 0.4; } else { a = hau ? [[0.5, -0.5, 0.1, 1.2], [1.4, 1, 0.6, 0.2]] : [[2.6, 0.5, 0.6, 0.2], [2.6, 0.5, 0.6, 0.2]]; dreh = hau ? -0.6 : 0; }
  }
  if (tut === 'steil' || tut === 'faecher') { const zwei = tut === 'faecher', q = [2.9 * weich(k * 1.5), 0.15, 0.35, -0.2]; a = [zwei ? q : [0.7, 0.5, 1.1, 0.1], q]; beug = 0.16 * k; dreh = zwei ? 0 : -0.3 * k; rot = k; maul = 0.6; }
  if (tut === 'tief') { a = [[0.8, 0.4, 1.2, 0.1], [0.35, 0.95 * k, 0.15, 0.9]]; dreh = -1.05 * k; hoch -= 0.4 * k; knie = 0.95 * k + 0.2; beug = -0.55 * k; rot = k; maul = 0.6; }
  if (tut === 'hoch') { a = [[1.1, 0.3, 1.2, 0.1], [1.55, 1.2 * k, 0.2, 0.5]]; dreh = -1.05 * k; rot = k; maul = 0.6; }
  if (tut === 'kreuz') { const q = [2.1 * k, -0.62 * k, 0.75, 0.25]; a = [q, q]; beug = 0.1 * k; rot = k; maul = 0.75; }
  if (g.schlag > 0) { // gerade eben geschlagen: Schwung nach vorn
    const e = g.schlagart; tempo = 34; beug = g.schlag < 0.3 ? -0.2 : -0.5; rot = 1; const vor = [0.55, 0.1, 0.05, 1.1];
    if (e === 'kreuz') a = [[1.1, 1.1, 0.1, 0.9], [1.1, 1.1, 0.1, 0.9]]; else if (e === 'steil') a[1] = vor; else if (e === 'faecher') a = [vor, vor]; else { a[1] = [e === 'tief' ? 0.7 : 1.5, -0.95, 0.1, 0.9]; dreh = 0.8; if (e === 'tief') { hoch -= 0.35; knie = 0.9; } }
  }
  if (tut === 'sprung' || tut === 'satz') { const q = [-0.5, 0.5, 0.4, 0.4]; hoch -= 0.5 * k; knie = 1.2 * k + 0.2; beug = -0.5 * k; a = [q, q]; rot = k * 0.5; }
  if (tut === 'flug') { const q = seit < 0.45 ? [2.8, 0.25, 0.5, -0.3] : [0.6, 0.2, 0.05, 1]; a = [q, q]; beug = seit < 0.45 ? 0.25 : -0.7; b = [0.7, -0.5]; u = [-1.2, -0.9]; maul = 0.95; tempo = 26; rot = 0.6; knie = 0; }
  if (tut === 'sturm') { const q = [-0.75, 0.55, 0.15, 0.3]; beug = g.an ? -0.72 : -0.45 * k; a = [q, q]; maul = 0.8; kopf = 0.5; if (g.an) { b = [Math.sin(s * 17) * 1.15, -Math.sin(s * 17) * 1.15]; u = [-0.5, -0.5]; } else hoch -= 0.25 * k; tempo = 18; }
  if (tut === 'splitter') { const q = [2.2 - k * 1.7, 0.2, 0.2, 1.2]; a = [q, q]; beug = -0.55 * k; kopf = 0.5; maul = 0.7; }
  if (g.wund && !tut) { beug = -0.6; kopf = -0.45 + Math.sin(s * 5) * 0.12; a = [[0.4, 0.2, 0.2, 1], [0.25, 0.2, 0.2, 1]]; hoch -= 0.22; knie = 0.7; maul = 0.4; }
  if (g.pose) ({ a = a, beug = beug, dreh = dreh, kopf = kopf, maul = maul, hoch = hoch, knie = knie, rot = rot, b = b, tempo = tempo } = g.pose);
  let kipp = 0; if (g.tot) { const f = weich(seit / 1.6); kipp = f * 1.45; hoch = f * 0.35; a = [[-0.4, 1, 0.3, 0.5], [0.8, 0.9, 0.2, 0.5]]; b = [0.3, -0.25]; u = [-0.5, -0.2]; maul = 0.6; S.g.scale.setScalar(Math.max(0.01, seit > 2.9 ? 1 - (seit - 2.9) : 1)); if (seit > 1.5) S.kaefig.visible = false; rot = 0; }
  const nah = (o, ax, w, t = tempo) => { o.rotation[ax] += (w - o.rotation[ax]) * Math.min(1, dt * t); };
  S.arme.forEach((o, i) => { const q = a[i], se = i ? 1 : -1; o.rotation.order = 'ZXY'; nah(o, 'x', q[0]); nah(o, 'z', se * q[1]); nah(o.u, 'x', q[2]); nah(o.schwert, 'x', -q[3]); });
  S.beine.forEach((o, i) => { nah(o, 'x', b[i] + knie * 0.75, tempo + 6); nah(o.u, 'x', u[i] - knie * 0.95, tempo + 6); nah(o, 'z', (i ? 1 : -1) * (0.1 + knie * 0.12)); });
  nah(S.leib, 'x', beug); nah(S.leib, 'y', dreh + sw * 0.12); nah(S.k, 'x', kopf - beug * 0.75); nah(S.k, 'y', -dreh * 0.8); nah(S.kiefer, 'x', -maul, 16); S.schweif.rotation.y = Math.sin(s * 2.4) * 0.35; S.schweif.u.rotation.y = Math.sin(s * 2.4 - 0.9) * 0.4;
  S.g.position.y += hoch - knie * 0.16; S.g.rotation.x = kipp; const wuchs = tut === 'wandel' ? weich((seit - 2.7) / 0.7) : g.tot ? 1 - seit * 0.8 : 1;
  S.rot0 = (S.rot0 || 0) + (rot - (S.rot0 || 0)) * Math.min(1, dt * 12); for (const o of S.arme) { o.schwert.scale.setScalar(Math.max(0.01, wuchs)); const m = o.schwert.aura.material; m.color.copy(BLAU).lerp(ROT, S.rot0); m.opacity = 0.42 + S.rot0 * 0.45 + Math.sin(s * 13) * 0.07; }
  S.augen.forEach(q => { q.visible = !g.tot; }); S.schein.forEach((q, i) => { q.visible = !g.tot; q.material.opacity = 0.5 + Math.sin(s * 9 + i) * 0.12 + S.rot0 * 0.25; }); S.hasi.g.rotation.y = Math.sin(s * 1.4) * 1.1;
  const zeigt = !(g.schlag > 0) && ['steil', 'faecher', 'tief', 'hoch', 'kreuz', 'sturm'].includes(tut) && !g.an && k < 1; S.bahn.visible = zeigt; if (zeigt) { S.bahn.children.forEach((m, i) => { m.visible = tut === 'faecher' || i === 2; m.scale.x = tut === 'faecher' || tut === 'steil' ? 0.85 : tut === 'sturm' || tut === 'kreuz' ? 2.3 : 5.4; }); S.bahn.children[0].material.opacity = 0.12 + k * 0.3 + (k > 0.65 ? 0.12 * (Math.floor(s * 16) % 2) : 0); }
}

/* Unheimliche Raben: schwarz mit violettem Glanz, rote Augen, ausgefranste Schwingen */
let rabenTeile = null;
export function rabe(gross = 1.25) {
  const q = rabenTeile ||= (() => {
    const S = '#14131c', V = '#2b2640', B = '#3c3562', b = new Bau(0.012).b(0.2, 0.2, 0.42, S, 0, 0, 0.02).b(0.17, 0.16, 0.2, V, 0, -0.05, -0.16).b(0.19, 0.18, 0.2, S, 0, 0.13, -0.27).b(0.1, 0.06, 0.12, V, 0, 0.23, -0.24, 0.4).b(0.075, 0.07, 0.17, '#4a4a55', 0, 0.12, -0.43).b(0.06, 0.05, 0.1, '#2c2c34', 0, 0.09, -0.53, -0.4), a = new Bau(); for (const s of [-1, 1]) { a.b(0.025, 0.05, 0.06, '#ff2433', s * 0.096, 0.155, -0.31).b(0.03, 0.02, 0.02, '#ffd0c0', s * 0.097, 0.17, -0.33); b.stab([s * 0.06, -0.1, 0.05], [s * 0.07, -0.2, -0.02], 0.018, '#55555f'); for (let i = 0; i < 3; i++) b.b(0.02, 0.025, 0.08, '#8a8a96', s * 0.07 + (i - 1) * 0.03, -0.21, -0.05); }
    for (let i = 0; i < 5; i++) b.b(0.07, 0.02, 0.36 - Math.abs(i - 2) * 0.05, i % 2 ? V : S, (i - 2) * 0.055, 0.02, 0.38, -0.08, (i - 2) * -0.14); for (let i = 0; i < 6; i++) b.b(0.05, 0.1, 0.05, i % 2 ? B : S, ((i * 37) % 10 - 5) * 0.015, 0.04 - i * 0.02, -0.24 + i * 0.03, 0.7);
    const fl = [-1, 1].map(s => [new Bau(0.012), new Bau(0.012)].map((w, t) => { for (let i = 0; i < 6; i++) w.b(0.13, 0.025, t ? 0.52 - i * 0.055 : 0.4, i % 3 === 1 ? B : i % 2 ? V : S, s * (0.06 + i * 0.075), -i * 0.004, t ? 0.09 + (i % 2) * 0.04 : 0.06, 0, t ? s * -0.1 * i : 0); w.b(0.44, 0.045, 0.07, V, s * 0.23, 0.012, -0.13); return w.netz().geometry; })); return { b: b.netz().geometry, a: leucht(a).geometry, fl };
  })(), N = g => { const m = new T.Mesh(g, STOFF.matt); m.castShadow = true; return m; }, g = gruppe(N(q.b), new T.Mesh(q.a, STOFF.licht));
  g.fl = q.fl.map(([i, a], n) => { const s = n ? 1 : -1, sp = an(gruppe(N(a)), s * 0.44, 0, 0), w = an(gruppe(N(i), sp), s * 0.08, 0.06, -0.04); w.s = s; w.sp = sp; g.add(w); return w; }); g.scale.setScalar(gross); return g;
}
/* art: kreis = gleiten und schlagen, warn = rütteln, sturz = Flügel angelegt */
export function rabePose(g, s, i, art = 'kreis') { const st = art === 'sturz', t = s * (art === 'warn' ? 15 : 8.5) + i * 2; g.fl.forEach(w => { w.rotation.z = w.s * (st ? 0.75 : Math.sin(t) * 0.62 + 0.12); w.rotation.y = st ? w.s * -0.85 : 0; w.sp.rotation.z = w.s * (st ? -0.4 : Math.sin(t - 0.9) * 0.55 - 0.05); }); g.rotation.x = st ? -0.95 : Math.sin(t) * 0.05; g.rotation.z = art === 'kreis' ? 0.3 : 0; }

/* Roter Schnitt: Sichel aus Klötzchen, u von -1 bis 1, die Spitzen hängen nach hinten. Weißer Kern, roter Rand, Schein */
let form = null; const SICHEL = { steil: [[1.35, Math.PI / 2, 1.35]], tief: [[0.32, 0, 2.75]], hoch: [[1.5, 0, 2.75]], kreuz: [[1.35, 0.85, 1.75], [1.35, -0.85, 1.75]] };
export function roterSchnitt(art) {
  form ||= { g: [[0.055, 1], [0.15, 1.02], [0.34, 1.06]].map(([d, l]) => { const b = new Bau(); for (let i = -8; i <= 8; i++) { const u = i / 8, h = d * (1 - u * u) ** 0.7 + 0.012; b.b(0.128 * l, h, h * 2.1 + 0.05, '#ffffff', u * 0.98 * l, 0, u * u * 0.42 + h * 0.4); } return leucht(b).geometry; }), s: [new T.MeshBasicMaterial({ color: '#fff0ee', toneMapped: false }), licht('#ff1a2c', 0.95), licht('#ff0a20', 0.4)] };
  const g = new T.Group(); for (const [y, w, l] of SICHEL[art]) { const q = new T.Group(); form.g.forEach((m, i) => q.add(new T.Mesh(m, form.s[i]))); q.position.set(0, y, 0); q.rotation.z = w; q.scale.set(l, 1.25, 1.25); g.add(q); } return g;
}
