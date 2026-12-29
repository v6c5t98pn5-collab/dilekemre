/* Endboss-Level im Bild: Texte, Geschosse, rote Felder, Schallwellen und Ansagen. Die Regeln stehen in regeln/boss.js. */
import * as T from '../vendor/three.js';
import { laida, schokolade } from './modelle.js';
import { clown, loewe, ball, torte, ballon, fels, kiste, flamme } from './bossmodelle.js';
export const TEXT = {
  laida: { level: 'Charlottenburg', los: 'Besiegt Laida!', name: 'Endboss Laida', waffe: 'Schokolade', wut: [['Laida wird wütend!', 'Sie wirft jetzt schneller'], ['Laida rast!', 'Sie wirft jetzt schneller']], verloren: 'Laida war stärker …', erwischt: 'Laida hat dich erwischt', sieg: ['Laida ist besiegt!', 'Charlottenburg ist gerettet'] },
  clown: { level: 'Level 2', los: 'Besiegt den Clown!', name: 'Endboss Clown', waffe: 'Quatsch', wut: [['Der Clown wird fies!', 'Jetzt verschwindet er im Rauch'], ['Der Clown dreht durch!', 'Alles kommt schneller']], wutTon: 'boss_lachen', verloren: 'Der Clown lacht zuletzt …', erwischt: 'Der Clown hat dich erwischt', sieg: ['Der Clown ist besiegt!', 'Berlin kann wieder lachen'] },
  loewe: { level: 'Level 3', los: 'Besiegt den Löwen!', name: 'Endboss Löwe', waffe: 'Pranke', wut: [['Der Löwe ist gereizt!', 'Doppeltes Gebrüll, mehr Feuer'], ['Der Löwe rast!', 'Jetzt gibt er alles']], wutTon: 'boss_rast', verloren: 'Der Löwe war stärker …', erwischt: 'Der Löwe hat dich erwischt', sieg: ['Der Löwe ist besiegt!', 'Ihr seid die Größten'] }
};
export function bossfigur(id) {
  const m = { laida, clown, loewe }[id](); m.haut = new Set();
  if (id !== 'laida') m.g.traverse(o => { if (o.material?.emissive && !o.material.vertexColors) m.haut.add(o.material); }); return m;
}
const rollt = (m, dt) => { m.rotation.x += dt * 9; m.rotation.y += dt * 5; }, gross = (m, k) => { m.scale.setScalar(k); return m; };
/* Nach der Nummer aus den Regeln: 0 Schokolade, 1 Hüpfball, 2 Torte, 3 Luftballon, 4 Felsbrocken. reste = Farbe, Anzahl, Wucht, Größe */
export const GESCHOSS = [
  { neu: () => gross(schokolade(), 1.35), dreh: rollt, reste: [['#6d3a1e', 8, 5, 1.4], ['#4a2413', 5, 4, 1.2], ['#ffd76a', 2, 5, 1]], licht: '#ffb35c', ton: 'tasten' },
  { neu: () => gross(ball(), 2), dreh: rollt, reste: [['#e0263c', 5, 5, 1.2], ['#ffcf2e', 5, 5, 1.2], ['#2f6fe0', 5, 5, 1.2]], licht: '#ffcf2e', ton: 'boss_huepf' },
  { neu: () => gross(torte(), 1.9), dreh: (m, dt) => { m.rotation.x = -1.1; m.rotation.z += dt * 6; }, reste: [['#fff6ea', 14, 5, 1.6], ['#ff9fc0', 6, 5, 1.3], ['#d99a52', 5, 4, 1.2]], licht: '#ffe1ec', ton: 'boss_torte' },
  { neu: id => gross(ballon(id), 1.25), dreh: (m, dt, s, cam) => { m.rotation.y = Math.atan2(m.position.x - cam.position.x, m.position.z - cam.position.z); m.rotation.z = Math.sin(s * 3 + m.id) * 0.15; }, reste: [['#ff3b57', 7, 7, 1.2], ['#ffcf2e', 7, 7, 1.2], ['#3f8bff', 7, 7, 1.2]], licht: '#ffffff', ton: 'boss_platzt' },
  { neu: () => gross(fels(), 2), dreh: (m, dt) => { m.rotation.x += dt * 6; m.rotation.z += dt * 3; }, reste: [['#8b8f96', 10, 6, 1.7], ['#6a6e76', 8, 5, 1.5], ['#c9c2b0', 4, 4, 2]], licht: '#d8c8a8', ton: 'boss_fels' }
];
const ANSAGE = {
  ballons: ['Luftballons!', 'Lauf weg, sie platzen bei dir', '#ff8fb8', 'boss_pumpen'], hammer: ['Hammer!', 'Raus aus dem roten Kreis', '#ffd33d', 'boss_hupe'], kisten: ['Überraschung!', 'Weg von den Kisten', '#c79bff', 'boss_kurbel'], puff: null, baelle: null, torte: null,
  pranke: ['Pranke!', 'Weg oder hinter ihn', '#ffd33d', 'boss_knurren'], satz: ['Er springt!', 'Raus aus dem roten Kreis', '#ffd33d', 'boss_kurz'], sturm: ['Sturmangriff!', 'Zur Seite, lock ihn gegen die Wand', '#ff9d5c', 'boss_knurren'], gebruell: ['Gebrüll!', 'Spring über die Wellen', '#8fe3ff', 'boss_loewe'], felsen: null, feuer: ['Feuer!', 'Nicht stehen bleiben', '#ff6a4d', 'boss_kurz']
};
export function angriffe({ sz, fx, B, api, ansage, ringe, ringForm, beben, nah, box }) {
  const scheibe = new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2), rand = new T.TorusGeometry(0.97, 0.03, 4, 40).rotateX(-Math.PI / 2).scale(1, 0.2, 1), felder = new Map(), wellen = new Map(), reste = [];
  const stoff = (color, opacity, mehr) => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false, ...mehr }), S = [stoff('#ff2a2a', 0.24), stoff('#ff2a2a', 0.42), stoff('#ffe0d0', 0.95)], wand = new T.CylinderGeometry(1, 1, 1, 48, 1, true).translate(0, 0.5, 0), Sw = [stoff('#8fe3ff', 0.75, { side: T.DoubleSide }), stoff('#ffffff', 0.9, { side: T.DoubleSide })], fl = flamme();
  const ring = (o, farbe) => { const m = new T.Mesh(ringForm, new T.MeshBasicMaterial({ color: farbe, transparent: true })); m.position.set(o[0], Math.max(0.05, o[1]), o[2]); sz.add(m); ringe.push({ m, t: 0 }); };
  const rest = (g, d, f) => { sz.add(g); reste.push({ g, d, t: 0, f }); };
  const wolke = o => { fx.leuchte([o[0], 2, o[2]], '#d9b8ff', 2.4, 0.3, 6); for (const [f, n] of [['#8d6fb0', 16], ['#d9c8ee', 18], ['#ffffff', 8]]) fx.splitter([o[0], 1.8, o[2]], f, n, 5, { gross: 2.6, auf: 1.5, t: 0.9 }); };
  return {
    stand(v) {
      let da = new Set();
      for (const [id, x, y, z, r, t, max, art] of v.zonen) {
        da.add(id); let f = felder.get(id);
        if (!f) { const g = new T.Group(), h = 0.05 + (id % 5) * 0.004, a = new T.Mesh(scheibe, S[0]), b = new T.Mesh(scheibe, S[1]), c = new T.Mesh(rand, S[2]); a.scale.setScalar(r); c.scale.setScalar(r); b.position.y = 0.006; c.position.y = 0.012; g.add(a, b, c); g.position.set(x, h, z); sz.add(g); f = { g, b, r, max, art }; if (art === 'kiste') { f.k = kiste(); f.k.g.position.y = -h; g.add(f.k.g); } felder.set(id, f); }
        f.t = t;
      }
      for (const [id, f] of felder) if (!da.has(id)) { felder.delete(id); sz.remove(f.g); if (f.k) { const k = f.k; k.g.position.copy(f.g.position); k.g.rotation.y = f.g.children[3].rotation.y; k.feder.visible = true; rest(k.g, 0.9, (g, q) => { k.deckel.rotation.x = Math.min(1, q * 7) * 2.1; k.feder.position.y = Math.min(1, q * 7) * 0.9 + Math.sin(q * 30) * 0.25 * (1 - q); g.scale.setScalar(q > 0.75 ? (1 - q) * 3.2 : 0.8); }); } }
      da = new Set(); for (const [id, x, z, r] of v.wellen) { da.add(id); let w = wellen.get(id); if (!w) { w = { g: new T.Group().add(new T.Mesh(wand, Sw[0]), new T.Mesh(wand, Sw[1])), r }; w.g.position.set(x, 0.04, z); sz.add(w.g); wellen.set(id, w); } w.soll = r; }
      for (const [id, w] of wellen) if (!da.has(id)) { wellen.delete(id); sz.remove(w.g); }
    },
    bild(s, dt, b) {
      for (const f of felder.values()) { f.t -= dt; const q = Math.max(0.02, Math.min(1, 1 - f.t / f.max)); f.b.scale.setScalar(f.r * q); if (f.k) { f.k.g.rotation.y = 0.4 + Math.sin(s * 30) * 0.07 * q; f.k.g.scale.setScalar(Math.min(1, q * 4) * 0.8); } }
      for (const w of wellen.values()) { w.soll += 11 * dt; w.r += (w.soll - w.r) * Math.min(1, dt * 16); w.g.children[0].scale.set(w.r, 0.42, w.r); w.g.children[1].scale.set(w.r + 0.06, 0.1, w.r + 0.06); }
      for (let i = reste.length; i--;) { const q = reste[i]; q.t += dt; if (q.t >= q.d) { sz.remove(q.g); reste.splice(i, 1); } else q.f(q.g, q.t / q.d); }
      const o = B.g.position; if (b.tut === 'rennt') fx.splitter([o.x, 0.3, o.z], '#c9b48a', 3, 4, { gross: 1.8 }); if (b.tut === 'feuer' && Math.random() < 0.6) fx.splitter([o.x, o.y + 3, o.z], Math.random() < 0.5 ? '#ff6a1a' : '#ffd34d', 2, 4, { auf: 3 });
    },
    ereignis(e, ich) {
      if (e.e === 'clown' || e.e === 'loewe') { B.seit = 0; B.art = e.art; const a = ANSAGE[e.art], vor = { baelle: 0.55, torte: 0.6, felsen: 0.6, ballons: 0.8 }[e.art]; if (a) { ansage(a[0], a[1], a[2]); api.ton(a[3]); } else if (e.art === 'puff') api.ton('boss_lachen'); if (vor) setTimeout(() => { B.tat = performance.now() / 1000; api.ton(e.art === 'baelle' ? 'boss_ball' : 'schwung'); }, vor * 1000); if (e.art === 'sturm') setTimeout(() => api.ton('boss_galopp'), 850); }
      if (e.e === 'hieb') { B.tat = performance.now() / 1000; api.ton('boss_hieb'); const w = e.p[3]; for (let i = -3; i <= 3; i++) { const a = w + i * 0.3, o = [e.p[0] - Math.sin(a) * 4.6, 1.3, e.p[2] - Math.cos(a) * 4.6]; fx.splitter(o, '#fff3d0', 2, 3); if (i % 2) for (const y of [0.8, 1.4, 2]) { const c = a + 0.6; fx.strahl([o[0], y, o[2]], [e.p[0] - Math.sin(c) * 4.6, y + 0.3, e.p[2] - Math.cos(c) * 4.6], '#fff3d0', 0.09, 0.2); } } if (nah(e.p) < 9) beben(0.8); }
      if (e.e === 'stampf') { B.tat = performance.now() / 1000; if (B.hammer) api.ton('boss_quietsch'); }
      if (e.e === 'welle') { B.tat = performance.now() / 1000; api.ton('boss_welle'); ring(e.p, '#8fe3ff'); beben(0.9); }
      if (e.e === 'puff') { wolke(e.p); wolke(e.nach); B.puffer.length = 0; api.ton('boss_puff'); }
      if (e.e === 'platzt') { ring([e.p[0], e.p[1], e.p[2]], '#ff8fb8'); if (nah(e.p) < 5) beben(0.7); }
      if (e.e === 'benommen') { api.ton('boss_wand'); beben(1.6); ansage('Benommen!', 'Jetzt alles drauf, mehr Schaden', '#7dff9b'); fx.splitter([e.p[0], 2, e.p[2]], '#c9c2b0', 26, 8, { gross: 1.8, t: 0.9 }); }
      if (e.e === 'zone') {
        const o = [e.p[0], 0.3, e.p[2]];
        if (e.art === 'feuer') { const g = fl.clone(), tief = nah(o) < 3 ? 0.4 : 1; g.position.set(e.p[0], 0, e.p[2]); rest(g, 0.55, (m, q) => { const k = Math.sin(Math.min(1, q * 1.1) * Math.PI); m.scale.set(1.1, (0.2 + k * 1.3) * tief, 1.1); m.rotation.y += 0.3; }); fx.leuchte([o[0], 1.2, o[2]], '#ff7a2a', 2, 0.4, 7); fx.splitter(o, '#ff9d2e', 9, 5, { auf: 5 }); if (nah(o) < 16) api.ton('boss_feuer'); }
        if (e.art === 'kiste') { for (const f of ['#e0263c', '#ffcf2e', '#7a35c9']) fx.splitter([o[0], 1.3, o[2]], f, 5, 6, { auf: 3 }); if (nah(o) < 18) api.ton('boss_kiste'); }
        if (nah(o) < 5) beben(0.7);
      }
      if (e.e === 'treffer' && e.an === ich && e.art === 'torte') { const d = document.createElement('div'); d.className = 'sahne'; d.innerHTML = Array.from({ length: 9 }, (_, i) => `<i style="left:${8 + (i % 3) * 32 + Math.random() * 10}%;top:${8 + Math.floor(i / 3) * 30 + Math.random() * 10}%;--g:${0.7 + Math.random() * 0.8}"></i>`).join(''); box.querySelector('.sahne')?.remove(); box.append(d); setTimeout(() => d.remove(), 1700); }
    }
  };
}
