/* Einzelne Bilder aus den 3D-Modellen: für die Kacheln im Shop und als Standbild. Ein Zeichner für alle, damit nicht jedes Bild eine eigene 3D-Fläche braucht. */
import * as T from '../vendor/three.js';
import { auftritt, kamera, kulisse, maler, VORN } from './lobbyfigur.js';
import { begleiter, scheitel } from './begleiter.js';
import { lies } from '../regeln/shop.js';
import { STOFF, lobbymensch, mensch } from './modelle.js';

/* Worauf die Kachel schaut: Höhe der Mitte, Höhe des Ausschnitts, Drehung */
const BLICK = { an: [0.94, 1.95, 0.35], be: [0.3, 0.84, 0.5], fr: [1.5, 1.22, 0.45], hf: [1.5, 1.2, 0.45], st: [1.45, 1.3, 0.45], ba: [1.36, 0.98, 0.3], ge: [1.52, 0.8, 0.12], br: [1.6, 0.62, 0.1], sm: [1.5, 0.76, -0.2], bi: [1.52, 0.8, 0.2], hu: [1.68, 1.35, 0.35], ob: [0.92, 0.92, 0.3], ja: [0.86, 1.16, 0.4], ho: [0.42, 0.95, 0.35], su: [0.2, 0.62, 0.55], oh: [1.4, 0.6, 0.75], ke: [1.08, 0.72, 0.15], ru: [1, 1.75, 2.75] };
let kacheln = false, atelier = null, r = null, s = null, faerben = null, k = null, schau = null;
function bereit() {
  if (r) return; r = maler(document.createElement('canvas'), { preserveDrawingBuffer: true }); s = new T.Scene(); faerben = kulisse(s); k = kamera(); schau = new T.PerspectiveCamera(12, 1, 0.5, 30);
}
function wegwerfen(g) { g.traverse(o => { o.geometry?.dispose(); if (o.material && !Object.values(STOFF).includes(o.material)) { o.material.map?.dispose(); o.material.dispose(); } }); }
/* Ganze Figur auf dem Podest wie auf der Startseite */
export function standbild(id, aus, { b = 600, h = 660, dreh = 0, ruhig = false } = {}) {
  bereit(); r.setSize(b, h, false); faerben(id); const a = auftritt(id, aus, ruhig); a.dreh.rotation.y = VORN + dreh; a.bewege(0); s.add(a.g); k.aspect = b / h; k.updateProjectionMatrix(); r.render(s, k); s.remove(a.g); wegwerfen(a.g); return r.domElement;
}
/* Ausschnitt für eine Kachel */
export function kachelbild(stelle, id, aus, g = 144) {
  kacheln = true; bereit(); r.setSize(g, g, false); faerben(id); const [y, f, w] = BLICK[stelle] || BLICK.fr, tier = stelle === 'be' && begleiter(lies(aus).be), m = tier ? { g: tier.g, v: [], arme: [] } : lobbymensch(id, aus); if (tier) { tier.bewege(0.5, 0); const h = new T.Group(); h.add(tier.g); m.g = h; } m.v.forEach(v => { v.visible = false; }); m.arme.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * 0.06; }); m.g.rotation.y = w; s.add(m.g);
  const d = f / 2 / Math.tan(6 * Math.PI / 180); schau.position.set(0, y + d * 0.07, -d); schau.lookAt(new T.Vector3(0, y, 0)); r.render(s, schau); s.remove(m.g); wegwerfen(m.g); return r.domElement;
}
/* Köpfe und ganze Figuren für Lobby, Chat und Listen: Licht und Ausschnitt genau wie in werkzeug/bilder.html, damit sie zu den fertigen Bildern passen */
const kam = (f, p, z) => { const q = new T.PerspectiveCamera(f, 1, 0.05, 120); q.position.set(...p); q.lookAt(new T.Vector3(...z)); return q; };
function buehne() {
  const b = new T.Scene(), l = new T.DirectionalLight('#fff1da', 2.4), g = new T.DirectionalLight('#9fd0ff', 1.5); l.position.set(-3, 5, -6); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; Object.assign(l.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -1 }); g.position.set(4, 3, 5); b.add(new T.HemisphereLight('#f2f9ff', '#c2ada0', 2.1), l, g); return b;
}
function foto(q, w, h, kante) {
  r.setSize(w * 2, h * 2, false); q.aspect = w / h; q.updateProjectionMatrix(); r.render(atelier.b, q); const c = atelier.c, x = c.getContext('2d'); c.width = w; c.height = h; x.imageSmoothingQuality = 'high'; x.drawImage(r.domElement, 0, 0, w, h);
  if (kante) { const k = document.createElement('canvas'); k.width = w; k.height = h; const y = k.getContext('2d'); y.imageSmoothingEnabled = true; for (let i = 0; i < 12; i++) y.drawImage(c, Math.cos(i * 0.524) * kante, Math.sin(i * 0.524) * kante); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#1a1226'; y.fillRect(0, 0, w, h); y.globalCompositeOperation = 'source-over'; y.drawImage(c, 0, 0); return k.toDataURL('image/webp', 0.86); }
  return c.toDataURL('image/webp', 0.86);
}
/* Wie weit Flügel und Begleiter seitlich hinausragen */
function halbbreit(g) { let n = 0; const e = new T.Vector3(); g.updateMatrixWorld(true); g.traverse(o => { if (!o.geometry || !o.visible) return; o.geometry.computeBoundingBox(); const { min, max } = o.geometry.boundingBox; for (let i = 0; i < 8; i++) n = Math.max(n, Math.abs(e.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(o.matrixWorld).x)); }); return n; }
export function bildnisse(id, aus) {
  bereit(); atelier ||= { b: buehne(), c: document.createElement('canvas') }; const { b } = atelier, B = {}, belichtung = r.toneMappingExposure, schatten = r.shadowMap.enabled; r.toneMappingExposure = 1; r.shadowMap.enabled = true;
  const m = mensch(id, false, aus), art = lies(aus).be, tier = begleiter(art); m.v.forEach(v => { v.visible = false; }); m.g.rotation.y = 0.22; b.add(m.g);
  const hut = Math.max(0, scheitel(m) - 2.06); // hohe Hüte und Frisuren: etwas weiter weg, damit oben nichts fehlt
  try {
    B.kopf = foto(kam(8 + Math.min(2.4, hut * 4), [0, 1.6, -8], [0, 1.53 + Math.min(0.17, hut * 0.28), 0]), 200, 200); if (tier) { tier.bewege(0.5, 0); tier.g.position.set(...(tier.luft ? [-0.36, 1.28, -0.1] : [-0.3, 0, -0.42])); tier.g.scale.setScalar(tier.luft ? 0.62 : 0.72); tier.g.rotation.y = 0.3; b.add(tier.g); } const breit = Math.max(halbbreit(m.g), tier ? halbbreit(tier.g) : 0); B.figur = foto(kam(Math.min(21, Math.max(15.8 + hut * 7.2, breit * 25.6)), [0, 1.25, -8], [0, 1.05 + hut / 2, 0]), 360, 630);
    if (tier) { m.g.visible = false; tier.g.position.set(0, 0, 0); tier.g.scale.setScalar(1); tier.g.rotation.y = -1.1; B.tier = foto(kam(7.5, [0, 0.9, -8], [0, 0.4, 0]), 150, 150, 2.4); b.remove(tier.g); m.g.visible = true; }
    m.g.rotation.y = 0; m.g.children.forEach(c => { c.visible = c === m.k; }); m.k.rotation.y = 0.15; B.frei = foto(kam(7.6 + hut * 7.2, [0, 1.6, -8], [0, 1.58 + hut / 2, 0]), 200, 200);
  } finally { b.remove(m.g); wegwerfen(m.g); if (tier) { b.remove(tier.g); wegwerfen(tier.g); } r.toneMappingExposure = belichtung; r.shadowMap.enabled = schatten; }
  return B;
}
/* Fertig mit allen Bildern: Speicher freigeben, außer der Shop malt gerade noch Kacheln */
export function fertig() { if (!kacheln) weg(); }
export function weg() { r?.dispose(); r?.forceContextLoss(); r = s = atelier = null; kacheln = false; }
