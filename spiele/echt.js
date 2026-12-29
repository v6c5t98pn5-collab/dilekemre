/* Realistische Modelle und Oberflächen aus dem Ordner welt/ laden. Herkunft und Lizenz: welt/LIZENZ.txt */
import * as T from '../vendor/three.js';
const W = 'welt/', bilder = new Map(), pakete = new Map();
/* Ein Bild wird nur einmal geladen; farbe = Farbbild (sonst Oberflächenbild), kachel = wiederholt sich */
function bild(name, farbe, kachel) {
  const s = name + farbe + kachel; let e = bilder.get(s);
  if (!e) {
    const t = new T.Texture(); if (farbe) t.colorSpace = T.SRGBColorSpace; if (kachel) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
    e = { t, fertig: new Promise(r => { const b = new Image(); b.onload = () => { t.image = b; t.needsUpdate = true; r(); }; b.onerror = () => r(); b.src = `${W}${name}.webp`; }) }; bilder.set(s, e);
  }
  return e;
}
export const bilderDa = () => Promise.all([...bilder.values()].map(q => q.fertig));
export const farbbild = (name, kachel = false) => bild(name, true, kachel).t;
/* Kachelbare Oberfläche: Farbe und Unebenheiten */
const stoffe = new Map();
export function stoff(name, { r = 0.92, m = 0, f = '#ffffff', tief = 1, ...x } = {}) {
  const s = name + JSON.stringify([r, m, f, tief, x]); if (!stoffe.has(s)) { const q = new T.MeshStandardMaterial({ map: bild('s-' + name, true, true).t, normalMap: bild('s-' + name + '-n', false, true).t, roughness: r, metalness: m, color: f, ...x }); q.normalScale.setScalar(tief); stoffe.set(s, q); }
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
    if (w.t) mat.map = bild(w.t, true, true).t; if (w.n) mat.normalMap = bild(w.n, false, true).t; if (w.a) mat.alphaTest = w.a; if (w.d) mat.side = T.DoubleSide; if (w.e) { mat.emissive.set('#ffffff'); mat.emissiveMap = mat.map; mat.emissiveIntensity = w.e; }
    return { geo: g, mat, name: w.t || '' };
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
const AX = new T.Vector3(), S45 = 0.707;
/* Gelenk in Richtung Körperfront beugen; s = -1 linke Seite, 1 rechte */
const beuge = (b, s, w) => b?.quaternion.setFromAxisAngle(AX.set(S45, S45 * s, 0), w);
const SEITEN = [['L', -1], ['R', 1]];
/* Gehen oder Rennen; lauf = Schrittphase, weit = 0 (steht) bis 1 (rennt) */
export function gehe(f, lauf, weit, s = 0) {
  const { k } = f, a = Math.sin(lauf), w = Math.min(1, weit);
  for (const [q, v] of SEITEN) { const b = a * v; k['upperleg01.' + q].rotation.x = b * 0.75 * w + 0.12 * w; k['lowerleg01.' + q].rotation.x = -(0.08 + Math.max(0, -Math.cos(lauf) * v) * 1.25) * w; k['foot.' + q].rotation.x = Math.max(0, -b) * -0.4 * w; k['upperarm01.' + q].rotation.set(-b * 0.7 * w, 0, -v * 0.62); beuge(k['lowerarm01.' + q], v, 0.2 + w * 0.8); }
  k.spine03.rotation.set(-0.14 * w, a * 0.08 * w, 0); k.head.rotation.set(Math.sin(s * 1.1) * 0.02 + 0.08 * w, 0, 0); k.root.position.y = f.ort('root')[1] + Math.abs(Math.cos(lauf)) * 0.04 * w - 0.03 * w;
}
/* Laida: art 'steht' (lauert), 'jagt' oder 'fratze' (ganz nah vor dem Gesicht) */
export function laidaPose(f, art, s, lauf) {
  const { k } = f, jg = art !== 'steht', z = Math.sin(s * 2.3) > 0.92 ? Math.sin(s * 47) * 0.22 : 0;
  gehe(f, lauf, jg ? 1 : 0, s);
  if (jg) for (const [q] of SEITEN) { k['upperleg01.' + q].rotation.x *= 0.72; k['lowerleg01.' + q].rotation.x *= 0.8; }
  k.spine01.rotation.x = jg ? -0.3 : -0.1; k.spine03.rotation.x = jg ? -0.28 : -0.12; k.neck01.rotation.x = jg ? 0.34 : -0.12; k.head.rotation.set((jg ? 0.36 : 0.16) + z * 0.5, z * 0.6 + (jg ? Math.sin(s * 23) * 0.07 : 0), jg ? Math.sin(s * 17) * 0.13 + 0.12 : 0.34 + Math.sin(s * 0.7) * 0.1 + z);
  k.jaw.rotation.x = art === 'fratze' ? -0.62 - Math.sin(s * 21) * 0.08 : jg ? -0.52 - Math.sin(s * 21) * 0.06 : -0.05 - Math.max(0, Math.sin(s * 0.9)) * 0.08;
  for (const [q, v] of SEITEN) { const a = k['upperarm01.' + q]; if (jg) { a.rotation.set(1.35 + Math.sin(s * 9 + v) * 0.14, v * 0.12, -v * 0.5); beuge(k['lowerarm01.' + q], v, 0.3 + Math.sin(s * 11 + v * 2) * 0.12); k['wrist.' + q].rotation.set(-0.35, 0, 0); } else { a.rotation.set(0.05, 0, -v * 0.68); beuge(k['lowerarm01.' + q], v, 0.12 + (v > 0 ? 0.1 : 0)); k['wrist.' + q].rotation.set(0, 0, 0); }
    for (let i = 1; i < 6; i++) for (let j = 1; j < 4; j++) beuge(k[`finger${i}-${j}.${q}`], v, (jg ? (j === 1 ? -0.12 : 0.42) : 0.16) + Math.sin(s * 5 + i) * 0.05); }
}
