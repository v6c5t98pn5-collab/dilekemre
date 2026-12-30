/* Laidas Wald: die Sammlung aller Schreckmomente. Alles hier ist Einbildung und passiert nur auf dem eigenen Gerät.
   Jeder Eintrag: laut = echter Schreck (sonst leiser Vorbote), nur = auf welchen Maps, ab = ab so vielen Seiten,
   geht() liefert Angaben zum Ort oder etwas Falsches, wenn es hier nicht passt, tu(angaben) startet ihn. h = Zugriff auf das Spiel (spiele/wald.js). */
import * as T from '../vendor/three.js';
import { frei, richtung, strahl } from '../regeln/karten.js';
import { leinwand } from './waldwelt.js';
const PI = Math.PI, dreh = w => Math.atan2(Math.sin(w), Math.cos(w)), zf = (a, b) => a + Math.random() * (b - a), eins = l => l[Math.floor(Math.random() * l.length)], seite = () => (Math.random() < 0.5 ? -1 : 1);
const SPRUECHE = ['Möchtest du Schokolade?', 'Ich sehe dich.', 'Bleib doch zum Essen.', 'Nur ein kleines Stück.', 'Hinter dir.', 'Lauf nicht weg, mein Schatz.', 'Du riechst so süß.', 'Mach das Licht aus.', 'Ich bin schon ganz nah.', 'Warum zitterst du?', 'Komm nach Hause.'];

export function schrecken(h) {
  const { K, p, G, sz, vorn, pan, ohr, freiHier, gesicht, sprich, name, schock } = h, uhr = () => performance.now(), innen = !!K.innen;
  // Kommt die echte Laida, bricht jede Einbildung sofort ab: Dann zählt nur noch Weglaufen
  let welle = 0; const spaeter = (ms, f) => { const w = welle; h.spaeter(ms, () => { if (w === welle && !h.ernst) f(); }); };
  // ---- Requisiten: vorher gebaut und versteckt, damit im Spiel nichts ruckelt ----
  const flach = (bild, b, ho, x = {}) => { const m = new T.Mesh(new T.PlaneGeometry(b, ho), new T.MeshStandardMaterial({ map: bild, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, ...x })); m.rotation.order = 'YXZ'; m.visible = false; sz.add(m); return m; };
  const schrift = flach(leinwand(1024, 288, () => {}), 2.5, 0.7), schreib = (t, farbe = K.id === 'wald' ? '#a89a80' : '#220803') => { const c = schrift.material.map.image, x = c.getContext('2d'); x.clearRect(0, 0, 1024, 288); x.textAlign = 'center'; let g = 230; do { g -= 10; x.font = `${g}px Kritzel, Fredoka`; } while (g > 60 && x.measureText(t).width > 940); x.fillStyle = farbe + 'd0'; for (let i = 0; i < 4; i++) x.fillText(t, 512 + zf(-5, 5), 165 + zf(-5, 5)); x.fillStyle = farbe + 'a0'; for (let i = 0; i < 18; i++) x.fillRect(zf(130, 890), 150, zf(3, 7), zf(20, 120)); schrift.material.map.needsUpdate = true; };
  // Nackte Fußabdrücke aus Schokolade
  const fuss = leinwand(128, 256, x => { x.fillStyle = '#1d0c06e0'; for (const [a, b, c, d] of [[62, 200, 30, 40], [66, 145, 22, 46], [62, 92, 36, 34], [36, 44, 14, 18], [60, 34, 9, 13], [79, 38, 8, 12], [95, 48, 7, 10], [107, 62, 6, 9]]) { x.beginPath(); x.ellipse(a, b, c, d, 0, 0, 7); x.fill(); } x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(0,0,0,${zf(0.1, 0.6)})`; x.beginPath(); x.arc(zf(0, 128), zf(0, 256), zf(1, 5), 0, 7); x.fill(); } });
  const spur = new T.InstancedMesh(new T.PlaneGeometry(0.16, 0.32).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: fuss, transparent: true, roughness: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 }), 26), hilf = new T.Object3D(); spur.count = 0; spur.frustumCulled = false; sz.add(spur);
  // Augenpaare im Dunkeln
  const AUGEN = 18, augen = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ map: h.glueh, size: 0.4, color: '#ffd9a0', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false })); augen.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(AUGEN * 6), 3)); augen.frustumCulled = false; augen.visible = false; sz.add(augen);
  // Krankenhausfenster: Mondlicht hinter schmutzigem Glas, davor ihr Umriss
  const scheibe = innen && flach(leinwand(384, 336, (x, b, g) => {
    const v = x.createRadialGradient(240, 110, 10, 200, 150, 260); v.addColorStop(0, '#b9cbe6'); v.addColorStop(1, '#26324a'); x.fillStyle = v; x.fillRect(0, 0, b, g); x.fillStyle = '#05060a'; x.filter = 'blur(5px)';
    x.beginPath(); x.ellipse(196, 120, 38, 52, 0.16, 0, 7); x.fill(); x.beginPath(); x.moveTo(150, 96); x.quadraticCurveTo(196, 38, 244, 100); x.lineTo(262, 250); x.lineTo(136, 250); x.fill(); x.beginPath(); x.ellipse(196, 330, 104, 130, 0, 0, 7); x.fill();
    x.filter = 'blur(2px)'; x.lineCap = 'round'; x.strokeStyle = '#05060a'; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { x.lineWidth = 9; x.beginPath(); x.moveTo(196 + s * 128, 190); x.lineTo(196 + s * (92 + i * 19), 132 + Math.abs(i - 2.4) * 13); x.stroke(); x.lineWidth = 34; x.beginPath(); x.moveTo(196 + s * 130, 200); x.lineTo(196 + s * 104, 330); x.stroke(); }
    x.filter = 'none'; for (const s of [-1, 1]) { const q = x.createRadialGradient(196 + s * 16, 116, 0, 196 + s * 16, 116, 9); q.addColorStop(0, '#fff3da'); q.addColorStop(0.4, '#ffd9a0a0'); q.addColorStop(1, '#ffd9a000'); x.fillStyle = q; x.fillRect(180 + s * 16, 100, 32, 32); }
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${eins(['8,10,14', '120,130,140'])},${zf(0.02, 0.12)})`; x.beginPath(); x.ellipse(zf(0, b), zf(0, g), zf(1, 14), zf(1, 5), zf(0, 3), 0, 7); x.fill(); } x.fillStyle = '#060607'; x.fillRect(0, 0, b, 12); x.fillRect(0, g - 12, b, 12); x.fillRect(0, 0, 14, g); x.fillRect(b - 14, 0, 14, g); x.fillRect(b - 96, 0, 8, g);
    for (const [y, w, ho] of [[34, 0.03, 34], [214, -0.05, 36], [286, 0.02, 34]]) { x.save(); x.translate(b / 2, y); x.rotate(w); x.fillStyle = '#0d0a08'; x.fillRect(-b, -ho / 2, b * 2, ho); x.fillStyle = '#4a5468'; x.fillRect(-b, -ho / 2, b * 2, 2); x.restore(); }
  }), 2.1, 1.65, { roughness: 1 }); if (scheibe) { scheibe.material.dispose(); scheibe.material = new T.MeshBasicMaterial({ map: scheibe.material.map, fog: false, color: '#9fb2cf' }); }

  // ---- Hilfen ----
  const sieht = (x, z, hoehe = 1.4) => frei([p.x, 1.45, p.z], [x, hoehe, z], K), seitlich = (x, z) => Math.abs(dreh(Math.atan2(-(x - p.x), -(z - p.z)) - h.yaw)), weit = (x, z) => Math.hypot(x - p.x, z - p.z);
  /* Erster freier, sichtbarer Platz geradeaus in einem dieser Abstände */
  const vor = (...l) => { for (const d of l) for (const s of [0, 0.35, -0.35]) { const q = vorn(d, s * d * 0.4); if (freiHier(...q) && sieht(...q)) return q; } return null; };
  const zeig = (q, dauer, art, x = {}) => { h.geist = { x: q[0], z: q[1], start: uhr(), bis: uhr() + dauer, art, ...x }; }, fort = (aus = 350) => { h.geist = null; h.dunkel(aus); };
  let warte = []; const sobald = (sek, wenn, dann) => warte.push({ bis: uhr() + sek * 1000, wenn, dann });
  const tritte = (n, takt, ort, l = 0.7) => { for (let i = 0; i < n; i++) spaeter(i * takt, () => G('ihrSchritt', ort(i / n), l * (0.35 + 0.65 * i / n))); };
  /* Steht hinter dir und wartet, bis du dich umdrehst */
  const wartetHinten = (d = 1.5) => { const q = [d, 1.9, 1.2].map(e => vorn(-e)).find(q => freiHier(...q, 0.3)); if (!q) return gesicht(0.5); zeig(q, 7000, eins(['steht', 'schreit', 'verdreht']), { blick(g) { if (Math.random() < 0.45) { h.geist = null; return gesicht(0.6); } schock('angst'); g.art = 'schreit'; g.bis = uhr() + 620; g.ende = () => h.dunkel(700); } }); };
  /* Verstecke, aus denen sie herausschaut: Türrahmen, Bäume, Grabsteine */
  const verstecke = () => (innen ? K.tueren.map(([x, z]) => ({ x, z, art: eins(['steht', 'verdreht', 'steht']) })) : [...K.graeber.filter(g => g[3] < 9 && g[5] !== 'offen').map(g => [g[0], g[1], 0]), ...K.baeume.map(b => [b[0], b[1], 1])].filter(b => { const d = weit(b[0], b[1]); return d > 3.5 && d < 12; }).map(([x, z, baum]) => { const d = weit(x, z), a = (x - p.x) / d, b = (z - p.z) / d, s = seite() * 0.42; return baum ? { x: x + a * 0.4 - b * s, z: z + b * 0.4 + a * s, art: 'steht' } : { x: x + a * 0.55, z: z + b * 0.55, art: 'kauert', y: 0.3 }; })).filter(q => { const d = weit(q.x, q.z); return d > 3.5 && d < 13 && seitlich(q.x, q.z) < 0.6 && sieht(q.x, q.z, q.art === 'kauert' ? 1.3 : 1.9); });
  /* Freie Wand im Blick: Punkt und Drehung für eine Schrift */
  const wand = () => { for (const w of [0, 0.25, -0.25, 0.5, -0.5]) { const r = richtung(h.yaw + w, 0), d = strahl([p.x, 1.6, p.z], r, K, 8); if (d < 1.4 || d > 7.5) continue; const x = p.x + r[0] * d, z = p.z + r[2] * d, b = K.boxen.find(b => b.y1 > 1.9 && x > b.x0 - 0.05 && x < b.x1 + 0.05 && z > b.z0 - 0.05 && z < b.z1 + 0.05); if (!b) continue; const quer = Math.min(Math.abs(x - b.x0), Math.abs(x - b.x1)) > Math.min(Math.abs(z - b.z0), Math.abs(z - b.z1)), [u, o] = quer ? [b.x0, b.x1] : [b.z0, b.z1]; if (o - u < 2.7) continue; const m = Math.max(u + 1.35, Math.min(o - 1.35, quer ? x : z)); return quer ? [m, z + (r[2] > 0 ? -0.02 : 0.02), r[2] > 0 ? PI : 0] : [x + (r[0] > 0 ? -0.02 : 0.02), m, r[0] > 0 ? -PI / 2 : PI / 2]; } return null; };
  let textBis = 0; const zeigSchrift = (t, x, y, z, a, w, gr = 1) => { schreib(t); schrift.position.set(x, y, z); schrift.rotation.set(a, w, 0); schrift.scale.setScalar(gr); schrift.material.opacity = 0; schrift.visible = true; textBis = uhr() + 16000; };
  const naheLampen = () => h.lampen.filter(l => weit(l.x, l.z) < 24 && !(l.bis > uhr() / 1000)).sort((a, b) => weit(b.x, b.z) - weit(a.x, a.z));

  const SCHRECK = { kraehen() { const q = vorn(5, (Math.random() - 0.5) * 5); h.kraehen.forEach(k => { k.m.visible = true; k.t = 2.6; k.m.position.set(q[0] + Math.random() * 2, 0.5 + Math.random(), q[1] + Math.random() * 2); const a = Math.random() * 6.3; k.v = [(p.x - q[0]) * 0.5 + Math.cos(a) * 3, 2.2 + Math.random() * 2, (p.z - q[1]) * 0.5 + Math.sin(a) * 3]; }); G('kraehen', pan(...q)); G('stich', 0.35); h.beben(0.5); } };
  const liste = {
    // ================ Schrecken ================
    gesicht: { laut: 1, tu() { G('sog', 0.9); h.flacker(0.9); spaeter(900, () => gesicht(0.55, { wie: eins(['sprung', 'seite', 'unten', 'oben', 'quer']) })); } },
    kopfueber: { laut: 1, tu() { G('knacks', [0, 0], 0.5); spaeter(700, () => gesicht(0.75, { wie: 'kopfueber' })); } },
    // Ganz ohne Vorwarnung
    ausdemnichts: { laut: 1, ab: 2, tu() { gesicht(0.42, { wie: 'sprung' }); } },
    // Sie schiebt sich langsam von der Seite ins Bild. Dreht man sich hastig um, schreit sie
    schulter: { laut: 1, ab: 1, tu() { const w = h.yaw; G('stille', 3.4); G('atem', [0.8, 0.3], 0.5, 1); h.schulter(3.6); sobald(3.4, () => Math.abs(dreh(h.yaw - w)) > 0.8, () => { if (h.schulterDa) gesicht(0.6, { wie: 'seite' }); }); } },
    vormir: { laut: 1, geht: () => vor(3.4, 2.6), tu(q) { h.dunkel(700); G('klick'); spaeter(700, () => { zeig(q, 650, 'schreit', { ende: () => h.dunkel(450) }); schock('angst'); }); } },
    // Licht aus, Licht an, und jedes Mal steht sie näher
    naeher: { laut: 1, geht: () => vor(9, 7.5, 6), tu(q) {
      const d0 = weit(...q), stufen = [d0, d0 * 0.64, d0 * 0.38, 1.35]; G('stich', 0.25); G('spieluhr', 0, 0.05);
      stufen.forEach((d, i) => spaeter(i * 1350, () => { const o = i ? vor(d, d * 0.8) : q; if (i && (!h.geist || !o)) return void (h.geist = null); zeig(o, i === 3 ? 560 : 1500, i === 3 ? 'schreit' : i === 2 ? 'verdreht' : 'steht', i === 3 ? { ende: () => h.dunkel(900) } : {}); if (i === 3) { schock('angst'); } else if (i) G('ihrSchritt', 0, 0.5 + i * 0.2); spaeter(880, () => { if (i < 3 && h.geist) { h.dunkel(480); G('klick'); } }); }));
    } },
    huscht: { laut: 1, geht: () => { const s = seite(), a = vorn(7, s * 5.5), b = vorn(6.2, -s * 5.5); return sieht(...vorn(6.6)) && [a, b]; }, tu([a, b]) { zeig(a, 1000, eins(['jagt', 'kriecht']), { von: a, nach: b }); schock('stich', 0.75, pan(...a)); tritte(6, 160, k => ohr(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k), 0.9); } },
    // Schritte kommen von hinten näher; sie wartet, bis man sich umdreht
    hinterdir: { laut: 1, tu() { tritte(8, 290, k => [Math.sin(k * 20) * 0.15, 1], 1); spaeter(2300, () => { G('atem', [0.25, 1], 0.6, 1); wartetHinten(); }); } },
    // Dreht man sich um, ist da nichts. Dreht man sich zurück, steht sie vor einem
    umdrehen: { laut: 1, tu() { const w = h.yaw; G('fluestern', [0, 1], 0.8); spaeter(450, () => sprich('Hinter dir.')); sobald(9, () => Math.abs(dreh(h.yaw - w)) > 1.9, () => { const q = [1.7, 1.3, 2.2].map(d => [p.x - Math.sin(w) * d, p.z - Math.cos(w) * d]).find(q => freiHier(...q, 0.3)); if (!q) return; G('stille', 2.5); zeig(q, 6000, 'steht', { blick(g) { schock('angst'); g.art = 'schreit'; g.bis = uhr() + 650; g.ende = () => h.dunkel(600); } }); }); } },
    // Auf allen vieren direkt auf einen zu
    kriecht: { laut: 1, geht: () => { const q = vor(10, 8, 6.5); return q && sieht(...q, 0.4) && q; }, tu(q) { G('stich', 0.6); G('knacks', ohr(...q), 0.7); let l = 0; zeig(q, 5200, 'kriecht', { tu(g, t, dt) { const d = weit(g.x, g.z), a = t - g.start < 700 ? 0 : 4.1; if (d < 1.15) { fort(500); if (Math.random() < 0.6) gesicht(0.6, { wie: 'greift' }); else { G('stille', 2); spaeter(1100, () => G('atem', [0.2, 1], 0.6, 1)); } return; } g.x += (p.x - g.x) / d * a * dt; g.z += (p.z - g.z) / d * a * dt; if (a && t > l) { l = t + 130; G('ihrSchritt', ohr(g.x, g.z), 0.8 - d * 0.05); } } }); } },
    // Fällt kopfüber von der Decke oder vom Baum
    haengt: { laut: 1, geht: () => vor(1.9, 1.6, 2.3), tu(q) { G('knacks', ohr(...q), 0.4); G('knacks', [0, 0], 0.3); spaeter(1000, () => { schock('angst'); zeig(q, 1050, 'haengt', { y: 1.9, tu(g, t) { const k = Math.min(1, (t - g.start) / 170); g.y = 1.9 * (1 - k) + Math.sin((t - g.start) / 60) * 0.03; }, ende: () => h.dunkel(500) }); }); } },
    // Nasse Fußspuren entstehen und kommen auf einen zu
    spuren: { laut: 1, geht: () => vor(7, 6, 5), tu(q) { spur.count = 0; spur.userData.bis = uhr() + 15000; const d = weit(...q), a = (p.x - q[0]) / d, b = (p.z - q[1]) / d, n = Math.floor((d - 0.6) / 0.42); G('stille', n * 0.36 + 1.5); for (let i = 0; i < Math.min(26, n); i++) spaeter(i * 360, () => { const s = i % 2 ? 0.12 : -0.12, x = q[0] + a * i * 0.42 - b * s, z = q[1] + b * i * 0.42 + a * s; hilf.position.set(x, 0.026, z); hilf.rotation.set(0, Math.atan2(-a, -b), 0); hilf.scale.set(i % 2 ? 1 : -1, 1, 1); hilf.updateMatrix(); spur.setMatrixAt(i, hilf.matrix); spur.count = i + 1; spur.instanceMatrix.needsUpdate = true; G('ihrSchritt', ohr(x, z), 0.35 + i / n * 0.4); }); spaeter(n * 360 + 900, () => { G('atem', [0.1, 1], 0.7, 1); h.hauch(); spaeter(900, () => wartetHinten(1.3)); }); } },
    // Schaut hinter etwas hervor; leuchtet man sie an, ist sie weg
    versteck: { laut: 1, geht: () => { const l = verstecke(); return l.length ? eins(l) : null; }, tu(q) { if (Math.random() < 0.5) G('knacks', ohr(q.x, q.z), 0.35); zeig([q.x, q.z], 9000, q.art, { licht: 0.75, y: q.y || 0 }); } },
    // Eine Lampe nach der anderen geht aus, bis man selbst im Dunkeln steht
    lampenaus: { laut: 1, geht: () => naheLampen().length > 2 && naheLampen().slice(-7), tu(l) { const s = uhr() / 1000; G('stille', l.length * 0.5 + 2); l.forEach((q, i) => spaeter(300 + i * 480, () => { q.bis = s + l.length * 0.48 + 6 + i * 0.3; G('klack', ohr(q.x, q.z), 0.4 + i * 0.09); })); spaeter(500 + l.length * 480, () => { G('klack', 0, 1); h.dunkel(1700); G('atem', [0, 1], 0.6, 1); }); spaeter(2200 + l.length * 480, () => { const q = vor(1.8, 1.4, 2.6); if (q && Math.random() < 0.75) { zeig(q, 600, 'schreit', { ende: () => h.dunkel(400) }); schock('angst'); } }); } },
    blutshand: { laut: 1, tu() { h.wucht.hand(zf(4, 20), zf(8, 34)); G('platsch'); schock('packt', 0.8); spaeter(260, () => { h.wucht.hand(zf(45, 62), zf(12, 40)); G('platsch'); }); if (Math.random() < 0.5) spaeter(420, () => gesicht(0.45, { wie: 'greift' })); } },
    // Zwei Hände greifen von unten ins Bild, dann zieht sie sich daran hoch
    griff: { laut: 1, tu() { G('kratzen', [0, -1], 0.35); spaeter(1500, () => { G('leere', 0.5); spaeter(420, () => gesicht(0.75, { wie: 'greift' })); }); } },
    // Rennt aufrecht aus dem Dunkel genau auf einen zu; im letzten Moment ist sie weg
    ansturm: { laut: 1, geht: () => vor(13, 11, 9, 7.5), tu(q) { const l = weit(...q), t0 = uhr() + 1150; G('luftholen', ohr(...q), 0.5); let tritt = 0, schrie = false; zeig(q, 1150 + l / 8.5 * 1000 + 900, 'steht', { tu(g, t, dt) { if (t < t0) return; const d = weit(g.x, g.z); if (!schrie) { schrie = true; g.art = 'jagt'; schock('stich', 0.75); } if (d < 1.25) { h.geist = null; h.dunkel(500); schock('angst', 1, 0, 1.4); G('wisch', seite() * 0.6); return; } g.x += (p.x - g.x) / d * 8.5 * dt; g.z += (p.z - g.z) / d * 8.5 * dt; if (t > tritt) { tritt = t + 135; G('ihrSchritt', ohr(g.x, g.z), 1 - d * 0.05); } } }); } },
    // Wohin man auch schaut, da steht sie, und jedes Mal näher
    ueberall: { laut: 1, ab: 1, geht: () => vor(8, 6.5), tu() { let s = seite(), n = 0; const weiter = () => { const d = [8, 5.5, 3.4][n], o = [0.95, 0.75, 1.15].map(w => { const a = h.yaw + s * w; return [p.x - Math.sin(a) * d, p.z - Math.cos(a) * d]; }).find(o => freiHier(...o, 0.35) && sieht(...o)) || vor(d, d * 0.8); if (!o) return void (h.geist = null); G('knacks', ohr(...o), 0.5 + n * 0.2); zeig(o, 4200, n === 1 ? 'verdreht' : 'steht', { blick() { spaeter(330, () => { if (!h.geist) return; h.geist = null; h.dunkel(260); G('klick'); s = -s; if (++n < 3) return spaeter(420, weiter); spaeter(300, () => G('leere', 0.7)); spaeter(900, () => gesicht(0.6, { wie: s < 0 ? 'quer' : 'seite' })); }); } }); }; weiter(); } },
    // Erst ein harmloser Schreck zum Aufatmen, dann der echte
    fehlalarm: { laut: 1, tu() { const s = seite(); if (innen) { G('knall', s * 0.7); h.beben(0.5); spaeter(900, () => G('tropfen', s * 0.5)); } else { SCHRECK.kraehen(); } h.meld(innen ? 'Nur eine Tür …' : 'Nur Krähen …', 1500); spaeter(zf(1700, 2900), () => { G('leere', 0.6); spaeter(480, () => gesicht(0.65, { wie: eins(['oben', 'quer', 'sprung', 'unten']) })); }); } },
    // ---- nur draußen ----
    // Zwei Blitze: Beim ersten steht sie weit weg, beim zweiten ganz nah
    blitz: { laut: 1, nur: ['wald', 'friedhof'], geht: () => vor(12, 10, 8), tu(q) { h.dunkel(2300); G('klick'); spaeter(700, () => { h.blitz(1); zeig(q, 3000, 'steht'); spaeter(350, () => G('donner', 0.5)); }); spaeter(1750, () => { const n = vor(2.6, 3.4, 2); if (n) { zeig(n, 520, 'schreit', { ende: () => { h.geist = null; } }); schock('angst'); } h.blitz(1); spaeter(150, () => G('donner', 0.9)); }); } },
    kraehen: { laut: 1, nur: ['wald', 'friedhof'], geht: () => [], tu: () => SCHRECK.kraehen() },
    grab: { laut: 1, nur: ['wald', 'friedhof'], geht: () => eins(K.graeber.filter(([x, z, , t]) => t < 9 && weit(x, z + 1.1) > 2.4 && weit(x, z + 1.1) < 8.5 && seitlich(x, z + 1.1) < 0.45 && sieht(x, z + 1.1, 1.1))) || null, tu([x, z]) { const o = ohr(x, z + 1.1); G('klopfen', o, 0.6, 2); G('kratzen', o, 0.35); spaeter(900, () => { let schrie = false; zeig([x, z + 1.1], 3300, 'grab', { y: -2, tu(g, t) { const s = (t - g.start) / 1000; g.y = s < 1.9 ? -2 + 1.12 * Math.min(1, s / 1.7) + Math.sin(s * 14) * 0.03 : -0.88 - Math.max(0, s - 2.75) * 3; if (s > 1.7 && !schrie) { schrie = true; schock('angst', 1, pan(x, z)); h.flacker(0.8); } } }); }); } },
    // ---- Wald ----
    baum: { laut: 1, nur: ['wald', 'friedhof'], geht: () => [], tu() { G('baumfall', seite() * 0.8); spaeter(1450, () => { h.beben(1.3); h.wucht.los(0.7, 0.4); h.brumm(120); }); } },
    augen: { laut: 1, nur: ['wald', 'friedhof'], geht: () => [], tu() { const a = augen.geometry.attributes.position, w = Math.random; for (let i = 0; i < AUGEN; i++) { const r = h.yaw + (i / AUGEN - 0.5) * 2.6 + zf(-0.06, 0.06), d = zf(6.5, 13), x = p.x - Math.sin(r) * d, z = p.z - Math.cos(r) * d, y = zf(0.5, 2.6), b = 0.075; a.setXYZ(i * 2, x + Math.cos(r) * b, y, z - Math.sin(r) * b); a.setXYZ(i * 2 + 1, x - Math.cos(r) * b, y + (w() - 0.5) * 0.02, z + Math.sin(r) * b); } a.needsUpdate = true; h.dunkel(3600); G('klick'); G('stille', 3); augen.userData = { an: uhr() + 900, bis: uhr() + 3700 }; spaeter(1600, () => G('fluestern', [-1, 0], 0.5)); spaeter(2300, () => G('fluestern', [1, 0.3], 0.6)); spaeter(3700, () => { G('kichern', [0, 1], 0.35); G('stich', 0.5); }); } },
    // ---- Krankenhaus ----
    rollstuhl: { laut: 1, nur: ['krankenhaus'], geht: () => { const q = vorn(7), e = vorn(1.6); return h.stuhl && freiHier(...q, 0.6) && frei([p.x, 0.6, p.z], [q[0], 0.6, q[1]], K) && [q, e]; }, tu([a, e]) { Object.assign(h.stuhl, { t: 1, a, e, start: uhr() }); G('quietsch', pan(...a)); spaeter(2300, () => { schock('stich', 0.9); }); } },
    tuerknall: { laut: 1, nur: ['krankenhaus'], tu() { G('tuer', (Math.random() - 0.5) * 1.6); spaeter(1900, () => { schock('packt', 0.9, (Math.random() - 0.5) * 1.2); G('knall', (Math.random() - 0.5) * 1.6); h.flacker(0.8); }); spaeter(2500, () => h.dunkel(420)); } },
    // Liegt still im Bett und setzt sich plötzlich auf
    bett: { laut: 1, nur: ['krankenhaus'], geht: () => { const l = (K.modelle.bett || []).filter(([x, , z]) => weit(x, z) > 1.7 && weit(x, z) < 8 && seitlich(x, z) < 0.55 && sieht(x, z, 1.25)); return l.length ? eins(l) : null; }, tu([x, , z, d]) { const zu = Math.atan2(-(p.x - x), -(p.z - z)), w = [d, d + PI].sort((a, b) => Math.abs(dreh(a - zu)) - Math.abs(dreh(b - zu)))[0]; G('stille', 2.6); zeig([x, z], 4200, 'liegt', { w }); spaeter(2300, () => { const g = h.geist; if (g?.art !== 'liegt') return; g.art = 'sitzt'; schock('stich', 1); G('knacks', ohr(x, z), 0.7); spaeter(900, () => { if (h.geist !== g) return; schock('angst', 0.9, pan(x, z)); fort(700); }); }); } },
    // ---- Fenster: Krankenhaus und Kapelle ----
    fenster: { laut: 1, nur: ['krankenhaus', 'friedhof'], geht() {
      if (!innen) { if (Math.abs(p.x) > 3.7 || p.z > -17.6 || p.z < -27.6) return null; const l = [[-1, -24.4], [-1, -20.4], [1, -24.4], [1, -20.4]].filter(([s, z]) => seitlich(s * 4, z) < 0.55).sort((a, b) => seitlich(a[0] * 4, a[1]) - seitlich(b[0] * 4, b[1])); return l.length ? { kap: l[0] } : null; }
      const l = [-1, 1].flatMap(s => [-18, -8, 7, 17].flatMap(q => [[q, s * 23.255, s > 0 ? PI : 0], [s * 23.255, q, s > 0 ? -PI / 2 : PI / 2]])).filter(([x, z]) => weit(x, z) < 9 && weit(x, z) > 1.5 && seitlich(x, z) < 0.65 && sieht(x - Math.sign(x) * (Math.abs(x) > 23 ? 0.3 : 0), z - Math.sign(z) * (Math.abs(z) > 23 ? 0.3 : 0), 1.7)); return l.length ? { glas: eins(l) } : null;
    }, tu({ kap, glas }) {
      if (kap) { const [s, z] = kap; G('kratzen', ohr(s * 4, z), 0.4); return zeig([s * 4.55, z], 7000, 'steht', { licht: 1.3 }); }
      const [x, z, w] = glas; scheibe.position.set(x, 1.8, z); scheibe.rotation.set(0, w, 0); G('klopfen', ohr(x, z), 0.8); spaeter(1500, () => { G('donner', 0.6); schock('stich', 1); scheibe.visible = true; scheibe.userData.start = uhr(); }); h.spaeter(3600, () => { scheibe.visible = false; });
    } },

    // ================ Vorboten: leise, bauen Spannung auf ================
    fluestern: { tu() { G('fluestern', [seite(), 0.4], 0.65); spaeter(500, () => sprich(eins(SPRUECHE))); } },
    knacks: { tu() { const s = seite(); G('knacks', [s, 0.6], 0.6); spaeter(900, () => G('knacks', [s * 0.6, 1], 0.8)); } },
    kichern: { tu() { G('kichern', [seite(), zf(-1, 1)], 0.32); } },
    spieluhr: { tu() { G('spieluhr', (Math.random() - 0.5) * 1.6, 0.17); } },
    lichtaus: { tu() { h.flacker(0.8); spaeter(700, () => { G('klick'); h.dunkel(zf(900, 1900)); }); } },
    tuer: { nur: ['wald', 'krankenhaus'], tu() { G('tuer', (Math.random() - 0.5) * 1.6); } },
    nacken: { tu() { G('stille', 3); spaeter(500, () => { G('atem', [seite() * 0.3, 1], 0.6, 1); h.hauch(); }); } },
    schritte: { tu() { const s = seite(); tritte(7, 520, k => [s * (1 - k * 1.6), 1], 0.5); } },
    weinen: { tu() { G('weinen', [zf(-1, 1), -1], 0.15); } },
    summen: { tu() { G('summen', [seite(), 0.6], 0.2); } },
    kinder: { tu() { G('kinder', 0.2); } },
    kratzen: { tu() { G('kratzen', [seite(), 0.3], 0.3); } },
    totenstille: { tu() { G('stille', 5); spaeter(3600, () => G('klopfen', [0, 1], 0.35)); } },
    // Die Anzeige oben lügt
    anzeige: { ab: 1, tu() { h.trug(eins(['HINTER DIR', 'LAUF', 'SIE IST DA', name.toUpperCase().slice(0, 14), 'ZU SPÄT', '0 / 0']), 1700); G('klick'); h.flacker(0.5); } },
    // Ein dunkler Umriss geht in der Ferne vorbei
    schatten: { geht: () => { const s = seite(), a = vorn(12, s * 5), b = vorn(11, -s * 4), m = vorn(11.5); return sieht(...m) && [a, b]; }, tu([a, b]) { zeig(a, 3400, 'steht', { von: a, nach: b, schwarz: 1 }); } },
    // Schrift erscheint an der Wand oder auf dem Boden
    schrift: { geht: () => { if (innen) { const q = wand(); return q && [q[0], 1.62, q[1], 0, q[2]]; } const q = vor(3.2, 2.7); return q && Math.abs(K.amWeg(...q)) < 3 && [q[0], 0.034, q[1], -PI / 2, h.yaw, 1.25]; }, tu(o) { zeigSchrift(eins(['Hinter dir', 'Du gehörst mir', `${name}`, 'Bleib hier', 'Sie steht da', 'Nicht atmen', 'Lauf nicht', `Süß, ${name}`]), ...o); G('kratzen', 0, 0.35); } },
    klopfen: { nur: ['krankenhaus', 'friedhof'], tu() { G('klopfen', [zf(-1, 1), zf(-1, 1)], 0.6, innen ? 1 : 2.2); } },
    heulen: { nur: ['wald', 'friedhof'], tu() { G('heulen', [seite(), -0.6], 0.2); } },
    donner: { nur: ['wald', 'friedhof'], tu() { h.blitz(0.55); spaeter(900, () => G('donner', 0.55)); } },
    tropfen: { nur: ['krankenhaus'], tu() { G('tropfen', (Math.random() - 0.5) * 1.6); } },
    monitor: { nur: ['krankenhaus'], tu() { G('piep', [seite(), zf(-1, 0.5)], 0.13); } },
    durchsage: { nur: ['krankenhaus'], tu() { G('funk', 5.5); spaeter(1500, () => sprich(eins([`${name}, bitte in den Operationssaal.`, `Besuch für ${name}. Sie wartet schon.`, 'Die Besuchszeit ist vorbei. Niemand verlässt das Haus.', `${name}. Ihr Bett ist jetzt frei.`]))); } },
    glocke: { nur: ['friedhof'], tu() { G('glocke', 2 + Math.floor(Math.random() * 2), 0.26); } },
    // Auf einem Grabstein steht der eigene Name
    grabname: { nur: ['friedhof'], geht: () => K.graeber.filter(([x, z, , t]) => t % 5 < 3 && t < 9 && p.z - z > 1.2 && weit(x, z) < 6.5 && seitlich(x, z) < 0.75 && sieht(x, z + 0.4, 0.7))[0] || null, tu([x, z, k, , g]) { zeigSchrift(name, x + Math.sin(k * 0.4) * 0.12, 0.6 * g, z + 0.125, 0, k * 0.4, 0.3); G('kratzen', ohr(x, z), 0.4); } }
  };
  /* Jedes Bild: Requisiten bewegen und auf Umdrehen warten */
  function schritt(t, dt) {
    if (warte.length) { const da = warte; warte = []; if (h.ernst) return; for (const w of da) { if (t > w.bis) continue; if (w.wenn()) w.dann(); else warte.push(w); } }
    if (schrift.visible) { const o = schrift.material; o.opacity = Math.max(0, Math.min(0.95, t < textBis - 1500 ? o.opacity + dt * 0.55 : (textBis - t) / 1500)); if (t > textBis) schrift.visible = false; }
    if (spur.count) { const o = spur.material, r = (spur.userData.bis - t) / 1500; o.opacity = Math.max(0, Math.min(1, r)); if (r <= 0) spur.count = 0; }
    if (augen.userData.bis) { const u = augen.userData, zu = Math.sin(t / 310) > 0.96 ? 0.1 : 1; augen.visible = t > u.an; augen.material.opacity = Math.min(1, (t - u.an) / 500) * zu * 0.95; if (t > u.bis) { u.bis = 0; augen.visible = false; } }
    if (scheibe?.visible) { const s = (t - scheibe.userData.start) / 1000, a = s < 0.32 ? 1 : s < 0.75 ? 0.05 : Math.max(0, 1.15 - (s - 0.75) * 0.8); scheibe.material.color.set('#9fb2cf').multiplyScalar(a * 0.8); }
  }
  /* Vor dem Start einmal alles sichtbar zeichnen, damit nichts ruckelt */
  const probe = an => { if (an) schreib(name); schrift.visible = augen.visible = an; if (scheibe) scheibe.visible = an; spur.count = an ? 1 : 0; if (an) for (const m of [schrift, augen, ...(scheibe ? [scheibe] : [])]) m.position.set(p.x, 1.5, p.z - 2.5); else augen.position.set(0, 0, 0); };
  return { liste, schritt, probe, hinten: wartetHinten, ruhe: () => { warte = []; welle++; } };
}
export { SPRUECHE };
