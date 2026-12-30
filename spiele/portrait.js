/* Einzelne Bilder aus den 3D-Modellen: für die Kacheln im Shop und als Standbild. Ein Zeichner für alle, damit nicht jedes Bild eine eigene 3D-Fläche braucht. */
import * as T from '../vendor/three.js';
import { auftritt, kamera, kulisse, maler, VORN } from './lobbyfigur.js';
import { begleiter } from './begleiter.js';
import { lies } from '../regeln/shop.js';
import { STOFF, lobbymensch } from './modelle.js';

/* Worauf die Kachel schaut: Höhe der Mitte, Höhe des Ausschnitts, Drehung */
const BLICK = { an: [0.94, 1.95, 0.35], be: [0.3, 0.84, 0.5], fr: [1.5, 1.22, 0.45], hf: [1.5, 1.2, 0.45], st: [1.45, 1.3, 0.45], ba: [1.36, 0.98, 0.3], ge: [1.52, 0.8, 0.12], br: [1.6, 0.62, 0.1], sm: [1.5, 0.76, -0.2], bi: [1.52, 0.8, 0.2], hu: [1.68, 1.35, 0.35], ob: [0.92, 0.92, 0.3], ja: [0.86, 1.16, 0.4], ho: [0.42, 0.95, 0.35], su: [0.2, 0.62, 0.55], oh: [1.4, 0.6, 0.75], ke: [1.08, 0.72, 0.15], ru: [1, 1.75, 2.75] };
let r = null, s = null, faerben = null, k = null, schau = null;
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
  bereit(); r.setSize(g, g, false); faerben(id); const [y, f, w] = BLICK[stelle] || BLICK.fr, tier = stelle === 'be' && begleiter(lies(aus).be), m = tier ? { g: tier.g, v: [], arme: [] } : lobbymensch(id, aus); if (tier) { tier.bewege(0.5, 0); const h = new T.Group(); h.add(tier.g); m.g = h; } m.v.forEach(v => { v.visible = false; }); m.arme.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * 0.06; }); m.g.rotation.y = w; s.add(m.g);
  const d = f / 2 / Math.tan(6 * Math.PI / 180); schau.position.set(0, y + d * 0.07, -d); schau.lookAt(new T.Vector3(0, y, 0)); r.render(s, schau); s.remove(m.g); wegwerfen(m.g); return r.domElement;
}
export function weg() { r?.dispose(); r?.forceContextLoss(); r = s = null; }
