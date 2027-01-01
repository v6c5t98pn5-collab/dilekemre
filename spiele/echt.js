/* Realistische Modelle und Oberflächen aus dem Ordner welt/ laden. Herkunft und Lizenz: welt/LIZENZ.txt */
import * as T from '../vendor/three.js';
const SPAR = !!globalThis.FERNSPAR, W = 'welt/', bilder = new Map(), pakete = new Map();
/* Ein Bild wird nur einmal geladen; farbe = Farbbild (sonst Oberflächenbild), kachel = wiederholt sich */
function bild(name, farbe, kachel) {
  const s = name + farbe + kachel; let e = bilder.get(s);
  if (!e) {
    const t = new T.Texture(); if (farbe) t.colorSpace = T.SRGBColorSpace; if (kachel) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = globalThis.FERNBILD ? 1 : 4;
    e = { t, fertig: new Promise(r => { const b = new Image(); b.onload = () => { t.image = b; t.needsUpdate = true; r(); }; b.onerror = () => r(); b.src = `${W}${name}.webp`; }) }; bilder.set(s, e);
  }
  return e;
}
export const bilderDa = () => Promise.all([...bilder.values()].map(q => q.fertig));
export const farbbild = (name, kachel = false) => bild(name, true, kachel).t;
/* Kachelbare Oberfläche: Farbe und Unebenheiten */
const stoffe = new Map();
export function stoff(name, { r = 0.92, m = 0, f = '#ffffff', tief = 1, ...x } = {}) {
  const s = name + JSON.stringify([r, m, f, tief, x]); if (!stoffe.has(s)) { const q = new T.MeshStandardMaterial({ map: bild('s-' + name, true, true).t, normalMap: SPAR ? null : bild('s-' + name + '-n', false, true).t, roughness: r, metalness: m, color: f, ...x }); q.normalScale.setScalar(tief); stoffe.set(s, q); }
  return stoffe.get(s);
}
/* Karte mit durchsichtigem Rand: Zweige, Gras */
export function karte(name, x = {}) { const s = 'karte' + name; if (!stoffe.has(s)) stoffe.set(s, new T.MeshStandardMaterial({ map: bild(name, true, false).t, alphaTest: 0.42, side: T.DoubleSide, roughness: 1, ...x })); return stoffe.get(s); }

function lies(puffer) {
  const l = new DataView(puffer).getUint32(0, true), kopf = JSON.parse(new TextDecoder().decode(new Uint8Array(puffer, 4, l))), o = 4 + l, aus = {};
  for (const [name, m] of Object.entries(kopf)) aus[name] = { knochen: m.knochen, teile: m.teile.map(t => {
    const g = new T.BufferGeometry(), a = new Int16Array(puffer, o + t.p, t.n * 4), b = new Int8Array(puffer, o + t.q, t.n * 4), p = new Float32Array(t.n * 3), q = new Float32Array(t.n * 3), u = new Float32Array(t.n * 2);
    for (let i = 0; i < t.n; i++) for (let k = 0; k < 3; k++) { p[i * 3 + k] = a[i * 4 + k] / 32767 * t.s + t.c[k]; q[i * 3 + k] = b[i * 4 + k] / 127; }
    if (t.uv) { const v = new Uint16Array(puffer, o + t.uv[0], t.n * 2); for (let i = 0; i < u.length; i++) u[i] = v[i] / 65535 * t.uv[2] + t.uv[1]; }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2));
    if (t.si !== undefined) { g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(puffer, o + t.si, t.n * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(puffer, o + t.sw, t.n * 4), 4, true)); }
    if (t.f !== undefined) g.setAttribute('color', new T.BufferAttribute(new Uint8Array(puffer, o + t.f, t.n * 4), 4, true));
    g.setIndex(new T.BufferAttribute(t.i[2] === 2 ? new Uint16Array(puffer, o + t.i[0], t.i[1]) : new Uint32Array(puffer, o + t.i[0], t.i[1]), 1));
    const w = t.mat, mat = new T.MeshStandardMaterial({ roughness: w.r ?? 0.8, color: w.f || '#ffffff', vertexColors: t.f !== undefined });
    if (w.t) mat.map = bild(w.t, true, true).t; if (w.n && !SPAR) mat.normalMap = bild(w.n, false, true).t; if (w.a) mat.alphaTest = w.a; if (w.d) mat.side = T.DoubleSide; if (w.e) { mat.emissive.set('#ffffff'); mat.emissiveMap = mat.map; mat.emissiveIntensity = w.e; }
    return { geo: g, mat, name: w.t || '', knoten: w.k, ursprung: w.o };
  }) };
  return aus;
}
/* Lädt Pakete (ohne Endung) und wartet auf alle Bilder; schritt(0 bis 1) meldet den Fortschritt */
export async function lade(namen, schritt = () => {}) {
  let da = 0; const l = namen.map(n => { if (!pakete.has(n)) pakete.set(n, fetch(`${W}${n}.bin`).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).then(b => { const m = lies(b); return m[Object.keys(m)[0]]; }).catch(e => { pakete.delete(n); throw e; })); return pakete.get(n).then(m => { schritt(++da / namen.length * 0.7); return m; }); });
  const m = await Promise.all(l), b = [...bilder.values()]; let k = 0; await Promise.all(b.map(q => q.fertig.then(() => schritt(0.7 + ++k / b.length * 0.3)))); return Object.fromEntries(namen.map((n, i) => [n, m[i]]));
}
export function netz(m) { const g = new T.Group(); for (const t of m.teile) { const q = new T.Mesh(t.geo, t.mat); q.castShadow = q.receiveShadow = true; g.add(q); } return g; }

/* Mensch mit Knochen. Blickt nach -z. */
export function mensch(m) {
  const g = new T.Group(), k = {}, l = m.knochen.map(q => { const b = new T.Bone(); b.name = q.n; k[q.n] = b; return b; });
  m.knochen.forEach((q, i) => { const e = q.e < 0 ? null : m.knochen[q.e]; l[i].position.set(...q.p.map((v, a) => v - (e ? e.p[a] : 0))); if (e) l[q.e].add(l[i]); else g.add(l[i]); });
  g.updateMatrixWorld(true); const sk = new T.Skeleton(l); for (const t of m.teile) { const q = new T.SkinnedMesh(t.geo, t.mat); q.bind(sk, g.matrixWorld); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; g.add(q); }
  return { g, k, ort: n => m.knochen.find(q => q.n === n).p };
}
const AX = new T.Vector3(), S45 = 0.707, PI = Math.PI;
/* Gelenk in Richtung Körperfront beugen; s = -1 linke Seite, 1 rechte */
const beuge = (b, s, w) => b?.quaternion.setFromAxisAngle(AX.set(S45, S45 * s, 0), w);
const SEITEN = [['L', -1], ['R', 1]];
/* Gehen oder Rennen; lauf = Schrittphase, weit = 0 (steht) bis 1 (rennt) */
export function gehe(f, lauf, weit, s = 0) {
  const { k } = f, a = Math.sin(lauf), w = Math.min(1, weit);
  for (const [q, v] of SEITEN) { const b = a * v; k['upperleg01.' + q].rotation.x = b * 0.75 * w + 0.12 * w; k['lowerleg01.' + q].rotation.x = -(0.08 + Math.max(0, -Math.cos(lauf) * v) * 1.25) * w; k['foot.' + q].rotation.x = Math.max(0, -b) * -0.4 * w; k['upperarm01.' + q].rotation.set(-b * 0.7 * w, 0, -v * 0.62); beuge(k['lowerarm01.' + q], v, 0.2 + w * 0.8); }
  k.spine03.rotation.set(-0.14 * w, a * 0.08 * w, 0); k.head.rotation.set(Math.sin(s * 1.1) * 0.02 + 0.08 * w, 0, 0); k.root.position.y = f.ort('root')[1] + Math.abs(Math.cos(lauf)) * 0.04 * w - 0.03 * w;
}
/* Laida. Stehend: 'steht' (lauert), 'verdreht' (Rücken zu dir, Kopf nach hinten gedreht), 'lausch' (ganz nah, Mund zu), 'kauert', 'zerrt'.
   Wild: 'jagt', 'schreit', 'fratze' (vor dem Gesicht), 'kriecht', 'greift' (Arme nach oben ins Bild). Besonders: 'haengt' (von oben), 'liegt', 'sitzt', 'grab' (kommt aus der Erde).
   f.wild 0 bis 1: wie sehr sie zuckt */
const WILD = new Set(['jagt', 'schreit', 'fratze', 'greift', 'kriecht', 'grab', 'haengt']);
export function laidaPose(f, art, s, lauf) {
  const { k } = f, w = f.wild || 0, ruck = (n, t = 11) => Math.sin(Math.floor(s * t) * 12.9898 + n * 78.233), krabbelt = art === 'kriecht', jg = WILD.has(art), still = art === 'fratze' || art === 'greift' || art === 'schreit';
  if (krabbelt) s = Math.floor(s * 14) / 14; // abgehackt wie in einem alten Film
  const z = Math.sin(s * 2.3) > 0.92 - w * 0.5 ? Math.sin(s * 47) * 0.22 : 0, zu = w && Math.sin(s * 1.7 + 1) > 1 - w * 0.75 ? w : 0, W = f.ort('root'), r = k.root;
  gehe(f, lauf, art === 'jagt' ? 1 : 0, s); r.rotation.set(0, 0, 0); r.position.x = W[0]; r.position.z = W[2];
  const bein = (o, u, aus = 0, tritt = 0) => { for (const [q, v] of SEITEN) { k['upperleg01.' + q].rotation.set(o + Math.sin(lauf) * v * tritt, 0, v * aus); k['lowerleg01.' + q].rotation.x = u - Math.max(0, Math.cos(lauf) * v) * tritt; k['foot.' + q].rotation.x = 0; } };
  if (art === 'jagt') for (const [q] of SEITEN) { k['upperleg01.' + q].rotation.x *= 0.72; k['lowerleg01.' + q].rotation.x *= 0.8; }
  else bein(0, 0);
  k.spine01.rotation.set(jg ? -0.3 : -0.1, zu * ruck(1) * 0.25, zu * ruck(2) * 0.3); k.spine03.rotation.x = jg ? -0.28 : -0.12; k.neck01.rotation.set(jg ? 0.34 : -0.12, 0, 0); k.head.rotation.set((jg ? 0.36 : 0.16) + z * 0.5, z * 0.6 + (jg ? Math.sin(s * 23) * 0.07 : 0) + zu * ruck(3) * 0.5, jg ? Math.sin(s * 17) * 0.13 + 0.12 : 0.34 + Math.sin(s * 0.7) * 0.1 + z + zu * ruck(4) * 0.6);
  k.jaw.rotation.x = still ? -0.62 - Math.sin(s * 21) * 0.08 : jg ? -0.52 - Math.sin(s * 21) * 0.06 : -0.05 - Math.max(0, Math.sin(s * 0.9)) * 0.08;
  for (const [q, v] of SEITEN) { const a = k['upperarm01.' + q]; if (jg) { a.rotation.set(1.35 + Math.sin(s * 9 + v) * 0.14, v * 0.12, -v * 0.5); beuge(k['lowerarm01.' + q], v, 0.3 + Math.sin(s * 11 + v * 2) * 0.12); k['wrist.' + q].rotation.set(-0.35, 0, 0); } else { a.rotation.set(0.05, 0, -v * 0.68); beuge(k['lowerarm01.' + q], v, 0.12 + (v > 0 ? 0.1 : 0)); k['wrist.' + q].rotation.set(0, 0, 0); }
    for (let i = 1; i < 6; i++) for (let j = 1; j < 4; j++) beuge(k[`finger${i}-${j}.${q}`], v, (jg ? (j === 1 ? -0.12 : 0.42) : 0.16) + Math.sin(s * 5 + i) * 0.05); }
  const arm = (x, zz, b, g = 0) => { for (const [q, v] of SEITEN) { k['upperarm01.' + q].rotation.set(x + Math.sin(lauf) * -v * g, 0, v * zz); beuge(k['lowerarm01.' + q], v, b + Math.max(0, Math.cos(lauf) * -v) * g); } };
  if (art === 'verdreht') { k.neck01.rotation.y = 1.25; k.head.rotation.y = 1.5 + z; k.spine01.rotation.y += 0.35; k.head.rotation.z = 0.5 + zu * ruck(5) * 0.4; k.jaw.rotation.x = -0.18; }
  else if (art === 'lausch') { k.spine01.rotation.x = k.spine03.rotation.x = k.neck01.rotation.x = 0; k.head.rotation.set(0.04, Math.sin(s * 0.8) * 0.06, 0.12); k.jaw.rotation.x = -0.03; }
  else if (art === 'greift') arm(2.4 + Math.sin(s * 9) * 0.08, -0.02, 0.3);
  else if (art === 'schreit') { k.spine01.rotation.x = 0.12; k.spine03.rotation.x = 0.1; k.neck01.rotation.x = -0.1; k.head.rotation.set(0.1 + Math.sin(s * 41) * 0.05, Math.sin(s * 33) * 0.08, 0.22 + ruck(6) * 0.12); arm(0.75, 0.1, 1.15); bein(0.1, -0.15); }
  else if (krabbelt) { r.rotation.x = -1.42; r.rotation.z = Math.sin(lauf) * 0.09; r.position.y = 0.58; bein(1.25, -1.75, 0.55, 0.5); arm(1.25, 0.28, 0.35, 0.45); k.spine01.rotation.set(0.12, 0, Math.sin(lauf) * 0.16); k.spine03.rotation.x = 0.1; k.neck01.rotation.x = 0.65; k.head.rotation.set(0.62 + z, Math.sin(s * 7) * 0.12, 0.45 + ruck(7, 5) * 0.25); }
  else if (art === 'kauert' || art === 'zerrt') { r.position.y = 0.5; bein(1.85, -2.1, 0.28, art === 'zerrt' ? 0.25 : 0); r.rotation.x = -0.25; k.spine01.rotation.x = -0.35; k.neck01.rotation.x = 0.25; k.head.rotation.x = 0.35 + z * 0.4; arm(art === 'zerrt' ? 1.1 : 0.8, -0.1, 0.35); if (art === 'zerrt') k.jaw.rotation.x = -0.3; }
  else if (art === 'haengt') { r.rotation.z = PI; r.position.y = 2.36; k.spine01.rotation.x = -0.12; k.spine03.rotation.x = 0; k.neck01.rotation.x = 0; k.head.rotation.set(0.05, ruck(8, 6) * 0.15, ruck(9, 6) * 0.2); arm(2.55, -0.25, 0.35); bein(0.1, -0.1); }
  else if (art === 'liegt') { r.rotation.x = PI / 2; r.position.y = 0.72; k.spine01.rotation.x = k.spine03.rotation.x = k.neck01.rotation.x = 0; k.head.rotation.set(0, 0, 0); k.jaw.rotation.x = -0.05; arm(0.05, -0.72, -0.5); }
  else if (art === 'sitzt') { r.position.y = 0.72; bein(1.5, 0); k.spine01.rotation.x = -0.12; k.head.rotation.set(0.12, zu * ruck(3) * 0.4, 0.42); arm(0.25, -0.6, 0.15); k.jaw.rotation.x = -0.4; }
  else if (art === 'grab') { arm(1.5 + Math.sin(s * 6) * 0.25, -0.2, 0.5); k.head.rotation.z = 0.3 + ruck(5, 7) * 0.2; }
}
