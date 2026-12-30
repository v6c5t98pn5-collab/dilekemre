/* Grundlage für Sirtos Filme (sirtofilm-*.js): eigene kleine Welt mit eigener Kamera, das Spiel und seine Steuerung bleiben davon unberührt.
   Ein Film besteht aus Einstellungen: this.akte = [[Beginn, (k, dt, s) => …], …]; k = Sekunden seit dem Schnitt, dt läuft bei Zeitlupe (this.lupe) langsamer. */
import * as T from '../vendor/three.js';
import { FIG } from '../figuren.js';
import { form } from './kleider.js';
import { Bau, STOFF, lobbymensch, zufall } from './modelle.js';
import { krieger, kriegerPose, rabe, rabePose } from './sirtofigur.js';
import { glut, sterne, weich } from './sirtoszene.js';
import { Effekte } from './arenaeffekte.js';
export { Bau, STOFF, glut, rabe, rabePose, sterne, weich, zufall };
export const an = (g, x, y, z) => { g.position.set(x, y, z); return g; }, gruppe = (...k) => { const g = new T.Group(); g.add(...k); return g; }, misch = (a, b, k) => a + (b - a) * k, klemm = k => Math.max(0, Math.min(1, k)), r2 = () => Math.random() - 0.5;
/* Leuchtendes Netz ohne Schatten */
export const leucht = b => { const n = b.netz(STOFF.licht); n.castShadow = n.receiveShadow = false; return n; };
/* Leinwand als Bild; mal(x, breite, hoehe) malt */
export function leinwand(w, h, mal) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; mal(x, w, h); return Object.assign(t, { x, neu: f => { f(x, w, h); t.needsUpdate = true; } }); }
export const tafel = (t, b, h) => new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true, side: T.DoubleSide }));
/* Boden aus Platten: farbe(x, y) je Platte */
export function boden(n, farbe, g = 2, saat = 12, wild = 0.1) { const b = new Bau(), z = zufall(saat); for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) b.b(g + 0.02, 1, g + 0.02, farbe(x, y, z()), x * g, z() * wild - 0.5 - wild, y * g); const m = b.netz(); m.castShadow = false; return m; }
/* Lichtkegel eines Scheinwerfers, Spitze oben am Nullpunkt */
export function kegel(farbe, h, r, o = 0.13) { const m = new T.Mesh(new T.CylinderGeometry(0.12, r, h, 10, 1, true).translate(0, -h / 2, 0), new T.MeshBasicMaterial({ color: farbe, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false })); return m; }
/* Publikum: Wölfe mit leuchtenden Augen, die mitgehen */
export class Publikum {
  constructor(sz, plaetze) {
    const b = new Bau(0.03).b(0.9, 0.9, 0.6, '#4b5675', 0, 0.45, 0).b(0.66, 0.56, 0.6, '#5a668a', 0, 1.15, -0.06).b(0.34, 0.24, 0.36, '#6d7aa0', 0, 1.02, -0.46).b(0.12, 0.09, 0.06, '#11141f', 0, 1.1, -0.65); for (const s of [-1, 1]) b.b(0.18, 0.3, 0.12, '#4b5675', s * 0.22, 1.55, 0, 0, 0, s * -0.15).b(0.2, 0.62, 0.2, '#5a668a', s * 0.5, 0.95, -0.2, 0.5);
    const a = new Bau(); for (const s of [-1, 1]) a.b(0.14, 0.08, 0.04, '#ffd23f', s * 0.17, 1.24, -0.38, 0, 0, s * 0.25); this.p = plaetze; this.netze = [b.netz().geometry, a.netz().geometry].map((g, i) => { const m = new T.InstancedMesh(g, i ? STOFF.licht : STOFF.matt, plaetze.length); m.frustumCulled = false; sz.add(m); return m; }); this.o = new T.Object3D(); const z = zufall(5), c = new T.Color(); plaetze.forEach((_, i) => this.netze[0].setColorAt(i, c.set(['#ffffff', '#b9a4a0', '#9fb6d8', '#d8c9a8'][Math.floor(z() * 4)])));
  }
  /* wild = 0 ruhig bis 1 springen */
  schritt(s, wild) { const o = this.o; this.p.forEach(([x, y, z, w, g = 1], i) => { o.position.set(x, y + Math.abs(Math.sin(s * (5 + i % 3) + i * 1.7)) * 0.35 * wild, z); o.rotation.set(0, w + Math.sin(s * 2 + i) * 0.12, Math.sin(s * 6 + i) * 0.08 * wild); o.scale.setScalar(g); o.updateMatrix(); this.netze.forEach(m => m.setMatrixAt(i, o.matrix)); }); this.netze.forEach(m => { m.instanceMatrix.needsUpdate = true; }); }
}
/* Fesseln: Seile um eine Figur (oder etwas anderes) */
export function seile(n = 4, r = 0.37, y0 = 0.75, ab = 0.16, tief = 0.6) { const b = new Bau(); for (let i = 0; i < n; i++) b.ring(r, 0.032, i % 2 ? '#c9a06a' : '#b58a52', 0, 0, 0, Math.PI / 2, 0, 0); const g = b.t; g.forEach((q, i) => { q.scale(1, 1, tief); q.rotateX(((i * 7) % 5 - 2) * 0.05); q.translate(0, y0 + i * ab, 0); }); return b.netz(); }

export class Film {
  constructor({ handy, ton, text, fig = 'emre', aus = '', schwerter = false }, himmel = '#0a0c18') {
    Object.assign(this, { handy, aus, ton: (...a) => { if (!this.stumm) ton(...a); }, text: (t, unter = '', art = '') => text(t, unter, `${art === 6 ? 'titel' : art === 3 ? 'riesig' : art} film`), fig, t: 0, uhr: 0, laeuft: false, stumm: false, akt: -1, eins: 0, lupe: 1, ruck: 0, laenge: 14 });
    const sz = this.sz = new T.Scene(); this.cam = new T.PerspectiveCamera(42, 1, 0.1, 500); sz.background = new T.Color(himmel); this.fx = new Effekte(sz, { boxen: [] }, handy); this.fx.krumen.m.material.emissive.set('#221816');
    this.hell = new T.HemisphereLight('#c4d2f4', '#4a4252', 1.5); const l = this.sonne = new T.DirectionalLight('#ffeedd', 2.4); l.position.set(-6, 10, 8); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -7, right: 7, top: 8, bottom: -5, near: 1, far: 34 }); l.shadow.bias = -0.002; this.punkt = new T.PointLight('#ff8a3c', 0, 16, 1.2); sz.add(this.hell, l, l.target, this.punkt);
    this.S = krieger(); this.S.lauf = 0; this.S.kaefig.visible = false; this.S.arme.forEach(a => { a.schwert.visible = schwerter; }); this.rn = [rabe(1.5), rabe(1.5)]; sz.add(this.S.g, ...this.rn);
    if (fig) { this.m = this.figur(fig); sz.add(this.m.g); }
  }
  /* Figur ohne eigene Vögel; auf = Gruppe mit dem Drehpunkt auf Hüfthöhe, für Würfe und Saltos */
  figur(fig, aus = this.aus) { const m = lobbymensch(fig, aus); m.v.forEach(q => m.g.remove(q)); m.v = []; m.k0 = m.k.position.clone(); m.g.rotation.order = 'YXZ'; return m; }
  /* Trauriges Gesicht: schräge Brauen, offener Mund */
  bange(m, fig = this.fig, aus = this.aus) { const f = form(FIG[fig], fig, aus), b = new Bau(), v = f.brille || f.brillen ? -0.37 : -0.308; for (const s of [-1, 1]) b.b(0.16, 0.042, 0.04, f.brau, s * 0.13, 0.125, v, 0, 0, s * -0.42); if (!f.bart) b.b(0.25, 0.13, 0.03, f.haut, 0, -0.155, -0.298); b.b(0.13, 0.1, 0.035, '#5c0f1a', 0, f.bart ? -0.17 : -0.165, f.bart ? -0.36 : -0.302).b(0.08, 0.035, 0.036, '#e0607a', 0, f.bart ? -0.195 : -0.19, f.bart ? -0.361 : -0.303); m.k.add(b.netz()); return m; }
  vorab(r) { const aus = []; this.sz.traverse(o => { if (!o.visible) { aus.push(o); o.visible = true; } }); r.compile(this.sz, this.cam); aus.forEach(o => { o.visible = false; }); }
  weg() { this.sz.traverse(o => { if (o.isInstancedMesh) o.dispose(); o.geometry?.dispose(); if (o.material?.map?.isCanvasTexture && o.userData.eigen) o.material.map.dispose(); }); this.sz.clear(); this.laeuft = false; }
  /* ab = Sekunden, die schon vorbei sind (Seite neu geladen): wird stumm vorgespult */
  start(name, ab = 0) { Object.assign(this, { name, t: 0, uhr: 0, akt: -1, eins: 0, lupe: 1, ruck: 0, laeuft: true }); this.anfang?.(); this.text('', ''); if (ab > 0.7) { this.stumm = true; for (let q = 0; q < ab && this.laeuft; q += 0.05) this.schritt(0.05); this.stumm = false; } }
  einmal(n, z, f) { if (this.eins < n && this.k >= z) { this.eins = n; f(); } }
  schritt(echt) {
    if (!this.laeuft) return; this.t += echt; const a = this.akte.findLastIndex(q => this.t >= q[0]); if (a !== this.akt) { this.akt = a; this.eins = 0; this.lupe = 1; this.ruck = 0; this.neu = true; } this.k = this.t - this.akte[a][0]; const dt = echt * this.lupe, hoch = this.hoch = this.cam.aspect < 1; this.uhr += dt; if (this.cam.fov !== (hoch ? 58 : 42)) this.cam.fov = hoch ? 58 : 42;
    this.dt = dt; this.akte[a][1](this.k, dt, this.uhr); this.neu = false; this.ruck = Math.max(0, this.ruck - echt * 1.9); this.fx.schritt(dt, this.cam); this.cam.updateProjectionMatrix(); if (this.t > this.laenge && !this.bleibt) this.laeuft = false;
  }
  /* Kamera sieht auf ziel: aus Richtung w (0 = von +z), n = Neigung nach oben, so weit weg, dass b × h Meter ins Bild passen */
  blick(ziel, w, n, b, h, roll = 0) {
    const { cam } = this, q = 2 * Math.tan(cam.fov * Math.PI / 360), d = Math.max(h / q, b / q / cam.aspect), u = this.ruck * this.ruck * 0.35, [x, y0, z] = ziel, y = y0 - h * (this.hoch ? 0.04 : 0.085); // unten ist Platz für den Text
    cam.position.set(x + Math.sin(w) * Math.cos(n) * d + r2() * u, y + Math.sin(n) * d + r2() * u, z + Math.cos(w) * Math.cos(n) * d + r2() * u); cam.lookAt(x + r2() * u * 0.5, y + r2() * u * 0.5, z); if (roll) cam.rotateZ(roll);
  }
  /* Sirto hinstellen: a = Arme links und rechts [vor, zur Seite, Ellbogen, Hand] */
  sirto(x, y, z, w, pose = {}) { const { S, dt, uhr: s } = this; an(S.g, x, y, z); S.g.rotation.set(0, w, 0); kriegerPose(S, { pose: { a: [[0.35, 0.35, 0.7, 0.2], [0.35, 0.35, 0.7, 0.2]], beug: -0.1, dreh: 0, kopf: -0.12, maul: 0.2 + Math.sin(s * 3) * 0.05, hoch: Math.sin(s * 2) * 0.02, knie: 0.2, rot: 0, b: [0.08, -0.08], tempo: 12, ...pose } }, { s, dt: this.neu ? 1 : dt, l: 0, seit: 0 }); }
  /* Figur hinstellen: arm = [links, rechts] je [vor, zur Seite], bein = [links, rechts], kopf = [nicken, drehen, neigen] */
  steh(m, x, y, z, w, { arm = [[0.1, 0.08], [0.1, 0.08]], bein = [0, 0], kopf = [0, 0, 0], leib = 0, kipp = 0, roll = 0 } = {}) { an(m.g, x, y, z); m.g.rotation.set(kipp, w, roll); m.leib.rotation.x = leib; m.k.rotation.set(...kopf); m.b.forEach((q, i) => { q.rotation.x = bein[i]; }); m.arme.forEach((q, i) => q.rotation.set(arm[i][0], 0, (i ? -1 : 1) * arm[i][1])); }
  /* Rabe sitzt mit angelegten Flügeln; hackt ab und zu */
  sitzt(q, x, y, z, w, i = 0, nick = 0) { an(q, x, y + 0.3, z); q.rotation.set(0.25 + nick, w, 0); const s = this.uhr; q.fl.forEach(f => { f.rotation.set(0, f.s * -1.15, f.s * (-0.25 + Math.max(0, Math.sin(s * 9 + i * 2)) * 0.1)); f.sp.rotation.z = 0; }); }
  fliegt(q, x, y, z, w, i = 0, roll = 0) { an(q, x, y, z); q.rotation.set(0, w, 0); rabePose(q, this.uhr, i); q.rotation.z = roll; }
  knall(o, farben, stark = 1) { const { fx } = this; fx.leuchte(o, '#ffffff', 2 * stark, 0.22, 9 * stark); fx.leuchte(o, farben[0], 1.6 * stark, 0.45, 8 * stark); farben.forEach(f => fx.splitter(o, f, Math.round(14 * stark), 7 * stark, { t: 1, gross: 1.3 * stark })); this.ruck = Math.max(this.ruck, Math.min(1.6, stark)); }
}
/* Welche Datei gehört zu welcher Figur; geladen wird erst, wenn Sirto näher kommt */
export const lade = async fig => { await Promise.all(['600', '700'].map(g => document.fonts?.load(`${g} 40px Fredoka`))).catch(() => {}); return (await import(`./sirtofilm-${fig}.js`)).default; };
