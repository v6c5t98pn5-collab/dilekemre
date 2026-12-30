/* Herr Schweig, der Nachtportier, und Klara: Haltungen, abgerissener Arm, Laterne und Schlüsselbund */
import * as T from '../vendor/three.js';
import { gehe, mensch, netz } from './echt.js';
import { glueh } from './waldwelt.js';
const PI = Math.PI, SEITEN = [['L', -1], ['R', 1]], AX = new T.Vector3(), V = new T.Vector3(), beuge = (b, s, w) => b?.quaternion.setFromAxisAngle(AX.set(0.707, 0.707 * s, 0), w);
function schluesselbund() { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#8c7038', metalness: 0.8, roughness: 0.4 }), n = (geo, x, y, z, r) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(...r); g.add(q); }; n(new T.TorusGeometry(0.045, 0.004, 6, 22), 0, 0, 0, [0, 0.4, 0]); for (let i = 0; i < 6; i++) { const w = (i - 2.5) * 0.22; n(new T.CylinderGeometry(0.0035, 0.0035, 0.09, 6), Math.sin(w) * 0.09, -0.045 - Math.cos(w) * 0.045, i * 0.004 - 0.01, [0, 0, w]); n(new T.BoxGeometry(0.016, 0.014, 0.003), Math.sin(w) * 0.125 + 0.006, -0.045 - Math.cos(w) * 0.08, i * 0.004 - 0.01, [0, 0, w]); n(new T.TorusGeometry(0.011, 0.003, 5, 12), Math.sin(w) * 0.05, -0.045 + 0.0, i * 0.004 - 0.01, [0, 0, w]); } return g; }

/* m = Paket aus echt.lade, lampe = Paket der Öllampe. Kopf allein (für Schreckbilder): lampe weglassen */
export function schweig(m, lampe) {
  const f = mensch(m), h = f.ort('head'); f.arm = { x: 0, z: 0, vx: 0, vz: 0, s: 0 }; { const i = m.teile.findIndex(t => t.geo.attributes.position.count === 360); f.gips = f.g.children.filter(o => o.isSkinnedMesh)[i] || {}; } // Gips vor dem Mund, reißt beim Schreien auf
  for (const t of m.teile) if (t.name === 'schweig-hemd') t.mat.color.set('#a5a198');
  // Statt Augen schwarze Höhlen, tief drin ein kleiner heller Punkt
  const hohl = new T.MeshBasicMaterial({ color: '#020102' }), punkt = new T.MeshBasicMaterial({ color: '#ffe9c0', toneMapped: false }); for (const q of ['L', 'R']) { const e = f.ort('eye.' + q), g = new T.Group(); g.position.set(e[0] - h[0], e[1] - h[1], e[2] - h[2]); const k1 = new T.Mesh(new T.SphereGeometry(0.0165, 14, 10), hohl), k2 = new T.Mesh(new T.SphereGeometry(0.0022, 8, 6), punkt); k1.position.z = -0.004; k1.scale.set(1.15, 0.92, 1); k2.position.z = -0.021; g.add(k1, k2); f.k.head.add(g); }
  if (lampe) {
    const g = f.lampe = new T.Group(), l = netz(lampe); l.scale.setScalar(0.42); l.position.y = -0.36; l.traverse(o => { o.castShadow = false; if (o.material?.emissiveMap || /2$/.test(o.material?.name || '')) o.material.emissiveIntensity = 2; }); g.add(l); const b = new T.Mesh(new T.TorusGeometry(0.075, 0.004, 5, 18, PI), new T.MeshStandardMaterial({ color: '#7a5c28', metalness: 0.7, roughness: 0.4 })); b.position.y = -0.07; g.add(b);
    const s = f.schein = new T.Sprite(new T.SpriteMaterial({ map: glueh(), color: '#ffb050', blending: T.AdditiveBlending, transparent: true, opacity: 0.75, depthWrite: false })); s.position.y = -0.2; s.scale.setScalar(0.95); g.add(s); f.licht = new T.PointLight('#ffab58', 0, 9, 1.25); f.licht.position.y = -0.18; g.add(f.licht); f.g.add(g); f.bund = schluesselbund(); f.g.add(f.bund);
  }
  return f;
}
/* Haltungen: steht, geht, horcht, pst (hebt die Laterne vor sein Gesicht), jagt, schaut (beugt sich vor), holt (greift zu), greift (Hand von unten ins Bild).
   Links ist der gesunde Arm mit der Laterne. Der rechte hängt nur noch an Sehnen und schwingt als Pendel hinterher */
export function pose(f, art, s, lauf, dt = 0.016) {
  const { k } = f, W = f.ort('root'), r = k.root, jg = art === 'jagt', los = jg || art === 'holt', geht = art === 'geht', a = Math.sin(lauf), zuck = Math.sin(Math.floor(s * 9) * 12.99) * (los ? 1 : Math.sin(s * 0.7) > 0.8 ? 0.6 : 0), Z = (n, x, y, z) => { const b = k[n]; if (!b) return; const w = f.weich ? Math.min(1, dt * (los ? 16 : 8)) : 1; b.rotation.x += (x - b.rotation.x) * w; b.rotation.y += (y - b.rotation.y) * w; b.rotation.z += (z - b.rotation.z) * w; };
  r.position.set(W[0], W[1], W[2]); r.rotation.set(0, 0, 0);
  for (const [q, v] of SEITEN) { const w = jg ? 0.6 : geht ? 0.36 : 0, b = a * v * (v > 0 && geht ? 0.6 : 1); k['upperleg01.' + q].rotation.set(b * 0.62 * w + (jg ? 0.1 : 0), 0, 0); k['lowerleg01.' + q].rotation.x = -(Math.max(0, -Math.cos(lauf) * v) * (jg ? 1.1 : 0.95)) * w - (jg ? 0.1 : 0); k['foot.' + q].rotation.x = Math.max(0, -b) * -0.35 * w; }
  r.position.y += Math.abs(Math.cos(lauf)) * (jg ? 0.035 : geht ? 0.014 : 0) - (jg ? 0.03 : 0);
  // Rumpf und Kopf: Die verletzte Seite hängt, beim Jagen weit nach vorn
  const vor = { jagt: -0.3, holt: -0.38, schaut: -0.62 }[art] || -0.05; Z('spine01', vor * 0.6, geht ? a * 0.07 : 0, -0.05); Z('spine03', vor * 0.5, geht ? -a * 0.05 : 0, -0.07 + (geht ? a * 0.03 : 0)); Z('neck01', los ? 0.2 : art === 'schaut' ? 0.32 : 0.04, 0, 0.05);
  if (art === 'horcht') Z('head', 0.06, Math.sin(s * 0.9) * 0.5, 0.36 + zuck * 0.05); else if (art === 'pst') Z('head', -0.04, 0.05, 0.27 + zuck * 0.06); else if (art === 'schaut') Z('head', 0.18, Math.sin(s * 1.6) * 0.32, 0.3); else if (los) Z('head', 0.3, zuck * 0.08, Math.sin(s * 13) * 0.08 + 0.1); else Z('head', 0.03, Math.sin(s * 0.8) * (geht ? 0.35 : 0.14), 0.14 + zuck * 0.08);
  const arm = (x, y, z, b, hand = [0, 0, 0]) => { const w = f.weich ? Math.min(1, dt * 10) : 1, o = k['upperarm01.L']; o.rotation.x += (x - o.rotation.x) * w; o.rotation.y += (y - o.rotation.y) * w; o.rotation.z += (z - o.rotation.z) * w; f.beuge = (f.beuge ?? b) + (b - (f.beuge ?? b)) * w; beuge(k['lowerarm01.L'], -1, f.beuge); k['wrist.L'].rotation.set(...hand); };
  if (art === 'greift') arm(2.2 + Math.sin(s * 9) * 0.08, -0.2, 0.9, 0.3, [-0.4, 0, 0]); else if (jg) arm(1.32 + a * 0.12, -0.1, 0.42, 0.32, [-0.3, 0, 0]); else if (art === 'holt') arm(1.2, -0.35, 0.95, 0.5, [-0.4, 0, 0]); else if (art === 'pst') arm(1.02, 0, 0.36, 1.3); else arm(art === 'schaut' ? 1.15 : 0.62 + (geht ? a * 0.05 : 0), 0, 0.5, art === 'schaut' ? 0.55 : 0.85);
  { const auf = jg || f.schreit; f.gips.visible = !auf; k.jaw.rotation.x = auf ? -0.52 - Math.sin(s * 23) * 0.07 : 0; }
  // Der abgerissene Arm: Schulter und Ellbogen schwingen träge hinter dem Körper her
  { const p = f.arm, n = Math.max(1, Math.min(6, Math.round(dt / 0.016))), h = Math.min(0.02, dt / n || 0.016), zx = (jg ? -0.62 : geht ? -0.16 : 0) - vor * 0.9 - r.rotation.x, w = jg ? 0.9 : geht ? 0.5 : 0; for (let i = 0; i < n; i++) { p.vx += ((zx + Math.sin(lauf - 1.2) * w * 0.55 - p.x) * 46 - p.vx * 3.4) * h; p.vz += ((Math.sin(lauf * 0.5 + 0.8) * w * 0.12 + (jg ? 0.12 : 0) - p.z) * 38 - p.vz * 3) * h; p.x += p.vx * h; p.z += p.vz * h; } if (dt === 0 || !f.weich) { p.x = zx + Math.sin(lauf - 1.2) * w * 0.55; p.z = 0; }
    const o = k['upperarm01.R'], W1 = f.ort('upperarm01.R'), W0 = f.ort('clavicle.R'); o.position.set(W1[0] - W0[0] + 0.045, W1[1] - W0[1] - 0.15 - Math.abs(p.vx) * 0.006, W1[2] - W0[2]); o.rotation.set(p.x, 0.25, -0.53 + p.z); beuge(k['lowerarm01.R'], 1, 0.1 + Math.max(0, p.vx) * 0.05); k['lowerarm01.R'].rotateX(-0.42 - Math.max(-0.35, Math.min(0.35, p.vx * 0.09))); k['wrist.R'].rotation.set(-0.12 - p.vx * 0.05, 0, 0.25); }
  for (const [q, v] of SEITEN) for (let i = 1; i < 6; i++) for (let j = 1; j < 4; j++) { const b = q === 'R' ? 0.34 + i * 0.05 : los ? (j === 1 ? -0.1 : 0.5 + Math.sin(s * 7 + i) * 0.1) : 0.75; beuge(k[`finger${i}-${j}.${q}`], v, b * (i === 1 ? 0.6 : 1)); }
  if (f.lampe) { f.g.updateMatrixWorld(true); const h = k['wrist.L'].getWorldPosition(V); f.g.worldToLocal(h); f.lampe.position.set(h.x, h.y + 0.02, h.z - 0.1); f.lampe.rotation.set(Math.sin(s * 2.2) * 0.05 + (jg ? Math.sin(lauf * 2) * 0.35 : geht ? Math.sin(lauf) * 0.12 : 0), 0, Math.cos(s * 1.7) * 0.04 + (jg ? Math.cos(lauf) * 0.2 : 0)); f.bund.position.set(-0.2, W[1] + 0.06, -0.1); f.bund.rotation.set(Math.sin(lauf * 2) * (jg ? 0.7 : geht ? 0.25 : 0.02), 0.3, Math.cos(lauf) * (jg ? 0.5 : geht ? 0.16 : 0)); f.licht.intensity = 7.5 * (0.92 + Math.sin(s * 8.3) * 0.05 + Math.sin(s * 13.7) * 0.03); }
}
/* Klara: barfuß im Nachthemd, still. art: steht, geht, sitzt, winkt, liegt */
export function klara(f, art, s, lauf = 0) {
  const { k } = f, W = f.ort('root'); gehe(f, lauf, art === 'geht' ? 0.5 : 0, s); k.root.rotation.set(0, 0, 0); k.root.position.x = W[0]; k.root.position.z = W[2]; for (const [q, v] of SEITEN) { k['upperarm01.' + q].rotation.set(0.04, 0, -v * 0.74); beuge(k['lowerarm01.' + q], v, 0.14); } k.head.rotation.set(0.16, Math.sin(s * 0.6) * 0.06, 0.1 + Math.sin(s * 0.5) * 0.04);
  if (art === 'winkt') { k['upperarm01.R'].rotation.set(1.9, 0, -0.1); beuge(k['lowerarm01.R'], 1, 0.6 + Math.sin(s * 4) * 0.25); k.head.rotation.x = -0.05; }
  if (art === 'sitzt') { k.root.position.y = 0.62; for (const [q] of SEITEN) { k['upperleg01.' + q].rotation.set(1.45, 0, 0); k['lowerleg01.' + q].rotation.x = -1.4; k['upperarm01.' + q].rotation.x = 0.5; } }
}
