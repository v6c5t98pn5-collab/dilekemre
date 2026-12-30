/* Die große Figur auf der Startseite: steht auf ihrem Podest und bewegt sich. Vorn ist -z, wie in modelle.js. */
import * as T from '../vendor/three.js';
import { LICHT } from '../figuren.js';
import { Bau, STOFF, flattern, laptop, lobbymensch } from './modelle.js';
import { loewe } from './bossmodelle.js';
import { begleiten, begleiter } from './begleiter.js';
import { falter, muffin, torte } from './backwerk.js';
import { ding, lies, seltenheit } from '../regeln/shop.js';

export const FORMAT = 10 / 11; // Breite : Höhe, genauso sind die Standbilder lobby-*.webp
const S = Math.sin, weich = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const huegel = (t, a, b) => weich((t - a) / 0.35) * weich((b - t) / 0.35); // 0 → 1 → 0
const leuchte = f => new T.MeshBasicMaterial({ color: f, toneMapped: false });

function podest(id) {
  const g = new T.Group(), scheibe = (b, r, y, h, f) => { for (let z = -r + 0.05; z < r; z += 0.1) { const w = Math.round(Math.sqrt(r * r - z * z) * 10) / 5; if (w) b.b(w, h, 0.1, f, 0, y, z); } return b; };
  g.add(scheibe(scheibe(new Bau(0.03), 0.85, -0.05, 0.1, '#4a4a60'), 0.98, -0.25, 0.16, '#2c2c3c').netz());
  const ring = scheibe(new Bau(), 0.88, -0.135, 0.07, '#ffffff').netz(leuchte(LICHT[id][0])); ring.castShadow = false; g.add(ring);
  return g;
}
const handschuh = () => new Bau(0.02).b(0.27, 0.29, 0.29, '#ff3428', 0, -0.13, 0).b(0.29, 0.14, 0.25, '#ff4a3c', 0, -0.21, -0.01).b(0.1, 0.18, 0.14, '#e0241c', 0.14, -0.08, -0.09).b(0.26, 0.09, 0.26, '#ffffff', 0, 0.06, 0).b(0.265, 0.03, 0.265, '#ffb52e', 0, 0.06, 0).netz();
const rose = () => { const b = new Bau(0.02); b.b(0.028, 0.5, 0.028, '#2f8f45', 0, 0.05, 0).b(0.11, 0.02, 0.06, '#3fae58', 0.06, 0.1, 0, 0, 0, 0.5).b(0.11, 0.02, 0.06, '#3fae58', -0.06, 0.19, 0, 0, 0, -0.5); return b.b(0.15, 0.1, 0.15, '#c4164a', 0, 0.34, 0).b(0.2, 0.08, 0.1, '#e8265e', 0, 0.37, 0).b(0.1, 0.08, 0.2, '#e8265e', 0, 0.37, 0).b(0.11, 0.07, 0.11, '#ff5a86', 0, 0.41, 0).b(0.05, 0.03, 0.05, '#8f0f3a', 0, 0.45, 0).netz(); };

/* Was jede Figur bei sich hat und tut: gibt eine Funktion zurück, die sie zur Zeit t stellt */
const ART = {
  dilek(m) {
    m.v.forEach(q => q.scale.setScalar(1.25));
    return t => { // die drei Wellensittiche kreisen, ab und zu winkt sie
      flattern(m.v, t, [[0.86, 1.5 + S(t * 0.7) * 0.08, -0.25], [-0.86, 1.8, 0.05], [-0.9, 0.98 + S(t * 0.9) * 0.08, -0.25]]); m.v[0].rotation.y = -0.9; m.v[1].rotation.y = 0.8; m.v[2].rotation.y = 1.1;
      const w = huegel(t % 7, 3, 5.4); m.arme[1].rotation.z = -0.08 - w * (2.45 + S(t * 11) * 0.22); m.k.rotation.z = w * 0.09;
    };
  },
  emre(m) {
    m.arme.forEach(a => { const h = handschuh(); h.position.y = -0.5; a.add(h); }); m.arme[1].children[1].scale.x = -1;
    return (t, d) => { // Deckung und kleine Schlagfolgen
      const q = t % 5, stoss = (a, b = 0.34) => (q > a && q < a + b ? S((q - a) / b * Math.PI) : 0), l = stoss(2.6) + stoss(3.25), r = stoss(2.92) + stoss(3.55, 0.42);
      d.tanz = 1; m.leib.rotation.y = (r - l) * 0.3;
      m.arme.forEach((a, i) => { const s = i ? -1 : 1, x = i ? r : l; a.rotation.x = 1.32 + S(t * 3 + i) * 0.05 + x * 0.3; a.rotation.z = -s * (0.05 + x * 0.12); a.position.z = -x * 0.3; });
    };
  },
  mira(m, g) {
    const k = torte(0.27), h = muffin(0.085); k.position.set(0.72, 0, -0.05); g.add(k); h.position.set(0, -0.64, -0.2); m.arme[1].add(h); // Torte links, Muffin in der Hand
    const f = [['#6fc0ff', '#ff9fd0', 0.036], ['#ffb3da', '#ffffff', 0.03], ['#bfe6ff', '#4fa8ff', 0.026]].map(([a, b, p]) => { const q = falter(p, a, b); g.add(q.g); return q; });
    return t => { // Schmetterlinge flattern, sie hält den Muffin hin und dehnt sich ab und zu wie beim Pilates
      f.forEach((q, i) => { const w = t * (0.5 + i * 0.12) + i * 2.1; q.g.position.set([0.82, -0.82, 0.66][i] + S(w) * 0.1, [1.75, 1.72, 1.12][i] + S(w * 1.7) * 0.09, -0.3 + S(w * 0.8) * 0.12); q.g.rotation.set(1.05, S(w) * 0.5, S(w * 1.3) * 0.35); q.schlag(S(t * 13 + i * 2)); });
      const d = huegel(t % 9, 4, 7.4), n = S((t % 9 - 4) * 1.85) * d; m.arme[0].rotation.set(0, 0, 0.08 + d * 2.72); m.arme[1].rotation.set((1 - d) * 1.15, 0, -0.08 - d * 2.72); m.k.rotation.z = n * 0.2; h.rotation.x = -m.arme[1].rotation.x; k.rotation.y = t * 0.3;
    };
  },
  leon(m, g) {
    const l = loewe(); l.g.scale.setScalar(0.32); l.g.position.set(0.72, 0, -0.35); l.g.rotation.y = -0.28; g.add(l.g); const bauch = l.g.children[0];
    return t => { bauch.rotation.x = S(t * 1.6) * 0.02; l.g.rotation.z = S(t * 0.9) * 0.015; m.arme[0].rotation.set(0, 0, 0.12); const w = huegel(t % 7, 3, 5.5); m.arme[1].rotation.set(w * 0.25, 0, -0.08 - w * 2.5); m.leib.position.y += w * 0.02; };
  },
  aylin(m) {
    const r = rose(); r.position.set(0, -0.5, -0.06); r.rotation.x = -1.35; m.arme[0].add(r);
    return t => { const w = huegel(t % 8, 3, 5.6); m.arme[0].rotation.set(1.15 + w * 0.42 + S(t * 1.3) * 0.03, 0, 0.12 - w * 0.4); m.arme[1].rotation.set(0, 0, -0.1 - S(t * 1.3) * 0.02); m.k.rotation.x = -w * 0.14; m.k.rotation.z = -w * 0.07; };
  },
  kaan(m, g) {
    const l = laptop(); m.leib.add(l);
    return t => { // zeigt den offenen Laptop, tippt darauf und hält ihn ab und zu hoch
      const w = huegel(t % 8, 4.6, 7.2), tippt = (1 - w) * weich(S(t * 0.9) * 3 + 1.6); m.arme[0].rotation.set(0.82 + w * 0.5 + S(t * 1.3) * 0.02, 0, -0.1); l.position.set(0.33, 0.87 + w * 0.27 + S(t * 1.3) * 0.01, -0.54 - w * 0.08); l.rotation.set(0.14 - w * 0.1, 0.1, 0); l.deckel.rotation.x = 1.92 - w * 0.2;
      m.arme[1].rotation.set(tippt * (0.95 + S(t * 15) * 0.05), 0, tippt * 0.62 - 0.08 * (1 - tippt)); m.k.rotation.x = -0.04 * (1 - w); m.k.rotation.y = m.k.rotation.y * 0.5 - 0.16 * tippt;
    };
  }
};

/* Wo der Begleiter steht: rechts neben der Figur, dort ist bei allen Platz (links sind Löwe, Mond und Laptop) */
const PLATZ = [-0.86, -0.3];
/* Funkeln um alles Legendäre: ein einziges Netz, Farben je Teil */
const GLANZ = { flammen: ['#ffe04a', '#ff5a14'], feuerdrache: ['#ffe04a', '#ff5a14'], lava: ['#ffb02a', '#ff5a14'], phoenix: ['#ffe45a', '#ff7a1c'], drache: ['#ffc93a', '#ff5a14'], drachenhelm: ['#ffc93a', '#ff5a14'], kristall: ['#ffffff', '#7fe0ff'], eiskrone: ['#ffffff', '#7fe0ff'], galaxie: ['#ff9cf0', '#7ffbff'], kristalldrache: ['#ff9cf0', '#7ffbff'], einhorn: ['#ffb3e0', '#a8e0ff'] };
function glanz(aus) {
  const l = Object.entries(lies(aus)).filter(([s, id]) => seltenheit(ding(s, id).preis) === 5).map(([, id]) => GLANZ[id] || ['#fff3b0', '#ffc928']); if (!l.length) return null;
  const n = 16 + Math.min(3, l.length) * 6, m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ toneMapped: false }), n), o = new T.Object3D(); m.frustumCulled = false; for (let i = 0; i < n; i++) m.setColorAt(i, new T.Color(l[i % l.length][(i >> 1) % 2]));
  m.bewege = t => { for (let i = 0; i < n; i++) { const z = (t * (0.16 + i % 4 * 0.03) + i * 0.618) % 1, w = i * 2.4 + t * 0.5 + z * 1.6, r = 0.52 + i % 5 * 0.07; o.position.set(Math.cos(w) * r, 0.05 + z * 2.05, S(w) * r); o.rotation.set(t * 2 + i, t + i, 0); o.scale.setScalar(S(z * Math.PI) * (0.016 + i % 3 * 0.008) * (0.75 + S(t * 9 + i) * 0.25) + 0.0001); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; };
  return m;
}

/* Figur mit Podest, Beiwerk und Funken */
/* aus = Aussehen aus dem Shop, schau = ruhig stehen, damit man die Kleidung sieht */
export function auftritt(id, aus = '', schau = false) {
  const g = new T.Group(), dreh = new T.Group(), m = lobbymensch(id, aus), d = {}; dreh.add(m.g); g.add(podest(id), dreh); const tu = schau ? t => { m.arme.forEach((a, i) => { const s = i ? -1 : 1; a.rotation.set(S(t * 1.2 + i) * 0.03, 0, s * (0.07 + S(t * 1.5) * 0.015)); }); if (m.v.length) flattern(m.v, t, [[0.98, 1.72, 0], [-0.98, 1.9, 0], [-1, 1.35, 0]]); } : ART[id](m, dreh);
  const n = 22, funken = new T.InstancedMesh(new T.BoxGeometry(1, 1, id === 'aylin' ? 0.3 : 1), new T.MeshBasicMaterial({ transparent: true, opacity: 0.85, toneMapped: false }), n), o = new T.Object3D(), farbe = LICHT[id].map(f => new T.Color(f));
  const tier = begleiter(lies(aus).be), schimmer = glanz(aus), glut = new Set(); if (tier) { tier.halter = new T.Group(); tier.halter.add(tier.g); dreh.add(tier.halter); } if (schimmer) g.add(schimmer);
  if (schimmer) dreh.traverse(q => { if (q.material?.isMeshBasicMaterial && q.material.map) glut.add(q.material); });
  for (let i = 0; i < n; i++) funken.setColorAt(i, farbe[id === 'aylin' ? 0 : i % 2]); funken.frustumCulled = false; g.add(funken);
  return {
    g, dreh, m,
    bewege(t) {
      m.leib.position.y = S(t * 2) * 0.008; m.leib.scale.y = 1 + S(t * 2) * 0.006; m.k.rotation.set(S(t * 0.9) * 0.025, S(t * 0.55) * 0.12, 0); tu(t, d); if (tier) begleiten(tier, t, PLATZ, id === 'dilek' ? 0.12 : 0.62); schimmer?.bewege(t); for (const q of glut) q.color.setScalar(0.9 + S(t * 3.4) * 0.1);
      if (d.tanz) { m.g.position.y = Math.abs(S(t * 5)) * 0.035; m.g.position.x = S(t * 2.5) * 0.03; m.b[0].rotation.x = 0.22; m.b[1].rotation.x = -0.18; }
      for (let i = 0; i < n; i++) { const z = (t * (0.05 + i % 5 * 0.014) + i * 0.377) % 1, w = i * 2.4 + t * 0.12, r = 0.75 + i % 4 * 0.14; o.position.set(Math.cos(w) * r, -0.1 + (id === 'aylin' ? 1 - z : z) * 2.4, S(w) * r); o.rotation.set(t + i, t * 0.7 + i, 0); o.scale.setScalar(S(z * Math.PI) * (0.02 + i % 3 * 0.009) + 0.0001); o.updateMatrix(); funken.setMatrixAt(i, o.matrix); } funken.instanceMatrix.needsUpdate = true;
    }
  };
}
export function kulisse(s) {
  s.add(new T.HemisphereLight('#eef4ff', '#8a7a86', 1.75)); const l = new T.DirectionalLight('#fff1da', 2.6); l.position.set(3, 5, -6); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; Object.assign(l.shadow.camera, { left: -1.6, right: 1.6, top: 2.4, bottom: -1.4 }); s.add(l);
  const rand = [[-4, 2.4, 4], [4, 2.8, 4.5]].map((p, i) => { const q = new T.DirectionalLight('#fff', i ? 1.6 : 2.8); q.position.set(...p); s.add(q); return q; });
  return id => rand.forEach((q, i) => q.color.set(LICHT[id][i]));
}
export function kamera() { const k = new T.PerspectiveCamera(15.9, FORMAT, 0.5, 30); k.position.set(0, 1.35, -9.6); k.lookAt(new T.Vector3(0, 0.91, 0)); return k; }
export function maler(canvas, mehr) { const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, ...mehr }); r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; return r; }
const LANGSAM = 17; // Bilder je Sekunde; darunter erst gröber zeichnen, dann beim Standbild bleiben
export const VORN = 0.16; // so weit ist die Figur im Stand gedreht

/* Lebendige Bühne. darf() sagt, ob gerade gezeichnet werden soll; kaputt() wird gerufen, wenn das Gerät es nicht schafft. */
export function halle(id, darf, kaputt, aus0 = '') {
  const canvas = document.createElement('canvas'), r = maler(canvas, { powerPreference: 'low-power' }), s = new T.Scene(), faerben = kulisse(s), k = kamera(), da = new Map();
  let jetzt, alt = null, wechsel = 9, box = null, sicht = true, lauf = 0, vorher = 0, zeit = 0, dreh = 0, ziel = 0, finger = null, ruhe = 0, gezogen = false, guete = Math.min(devicePixelRatio || 1, 2), bilder = 0, summe = 0, lahm = 0, aus = false, grund = 0;
  const eigen = m => !Object.values(STOFF).includes(m);
  function wegwerfen(a) { s.remove(a.g); a.g.traverse(o => { if (!o.geometry || !eigen(o.material)) { if (a.m.g.getObjectById(o.id)) o.geometry?.dispose(); return; } o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); }); }
  const hol = (q, a = '', schau = false) => {
    const n = [q, a, schau].join('|'); if (!da.has(n)) da.set(n, auftritt(q, a, schau)); const f = da.get(n); da.delete(n); da.set(n, f);
    for (const [k, x] of da) { if (da.size <= 7) break; if (x !== jetzt && x !== alt && x !== f) { wegwerfen(x); da.delete(k); } } // beim Anprobieren kommen viele zusammen
    return f;
  };
  const messen = () => { if (box?.clientWidth) { r.setPixelRatio(guete); r.setSize(box.clientWidth, box.clientHeight, false); male(0); } };
  const ro = new ResizeObserver(messen), io = new IntersectionObserver(e => { sicht = e.at(-1).isIntersecting; weiter(); });
  function male(dt) {
    zeit += dt; wechsel += dt; ruhe += dt; if (!finger && ruhe > 1.6) ziel += (Math.round((ziel - grund) / 6.2832) * 6.2832 + grund - ziel) * Math.min(1, dt * 3); dreh += (ziel - dreh) * Math.min(1, dt * 12);
    const raus = alt && wechsel < 0.16, p = weich((wechsel - 0.16) / 0.5), hops = S(Math.min(1, Math.max(0, wechsel - 0.16) / 0.5) * Math.PI);
    for (const a of da.values()) a.g.visible = a === (raus ? alt : jetzt);
    const a = raus ? alt : jetzt; if (!raus && alt) { alt = null; }
    a.dreh.rotation.y = VORN + dreh + (raus ? wechsel * 9 : (p - 1) * 3.4); a.dreh.scale.setScalar(raus ? 1 - wechsel * 3 : 0.5 + p * 0.5 + hops * 0.05); a.dreh.position.y = raus ? 0 : hops * 0.16;
    a.bewege(zeit); r.render(s, k);
  }
  function bild(n) {
    lauf = 0; if (aus || !sicht || document.hidden || !darf()) { vorher = 0; return; }
    lauf = requestAnimationFrame(bild); const dt = (n - vorher) / 1000; if (vorher && dt < 0.03) return; // 30 Bilder je Sekunde reichen und schonen den Akku
    male(vorher ? Math.min(dt, 0.1) : 0); if (vorher && dt < 0.5) { summe += dt; if (++bilder > 45) { const f = bilder / summe; bilder = summe = 0; if (f >= LANGSAM) lahm = 0; else if (guete > 1) { guete = Math.max(1, guete * 0.7); messen(); } else if (++lahm > 1) return kaputt(); } } vorher = n;
  }
  function weiter() { if (!lauf && !aus) lauf = requestAnimationFrame(bild); }
  jetzt = hol(id, aus0); faerben(id); // zu langsam: erst gröber zeichnen, dann beim Standbild bleiben
  s.add(jetzt.g); canvas.addEventListener('webglcontextlost', () => { if (!aus) kaputt(); });
  document.addEventListener('visibilitychange', weiter);
  return {
    weiter,
    an(b) { // in die (neu gebaute) Startseite einhängen; Ziehen dreht die Figur, Antippen bleibt ein Klick
      ro.disconnect(); io.disconnect(); if (box !== b) box?.classList.remove('echt'); box = b; b.append(canvas); messen(); b.classList.add('echt'); ro.observe(b); io.observe(b); weiter();
      b.onpointerdown = e => { finger = [e.clientX, ziel]; gezogen = false; };
      b.onpointermove = e => { if (!finger) return; const d = e.clientX - finger[0]; if (Math.abs(d) > 8 && !gezogen) { gezogen = true; b.setPointerCapture(e.pointerId); } if (gezogen) ziel = finger[1] + d * 0.012; };
      b.onpointerup = b.onpointercancel = () => { finger = null; ruhe = 0; };
      b.addEventListener('click', e => { if (gezogen) { e.stopImmediatePropagation(); gezogen = false; } }, true);
    },
    /* sanft = nur umziehen, ohne Drehung */
    zeige(q, a = '', { schau = false, sanft = false } = {}) { const n = hol(q, a, schau); if (n === jetzt) return; if (sanft) s.remove(jetzt.g); alt = sanft ? null : jetzt; jetzt = n; s.add(n.g); faerben(q); if (sanft) wechsel = 0.42; else { wechsel = 0; ziel = dreh = grund; } weiter(); },
    /* Von welcher Seite man sie sieht, 0 = vorn */
    blick(w) { ziel += w - grund; grund = w; ruhe = 2; weiter(); },
    /* Standbild von jetzt, als Daten-URL */
    foto(gleich = false) { if (gleich) { alt = null; wechsel = Math.max(wechsel, 0.8); } if (alt || wechsel < 0.7 || !canvas.width || r.getContext().isContextLost()) return null; const g = dreh, w = wechsel; dreh = 0; ziel = 0; const z = zeit; zeit = 0; male(0); const u = canvas.toDataURL('image/webp', 0.86); dreh = g; ziel = g; zeit = z; wechsel = w; male(0); return u; },
    weg() { aus = true; box?.classList.remove('echt'); cancelAnimationFrame(lauf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', weiter); s.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); } }); r.dispose(); r.forceContextLoss(); canvas.remove(); }
  };
}
