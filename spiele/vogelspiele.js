/* Die drei Minispiele aus „Mein Vogel“. Jedes liefert { szene, kamera, bild(dt, t), zeiger(art, x, y), weg() }; x und y laufen von -1 bis 1.
   o: { art, an, gross, ton, hud (Element für Knöpfe), punkte(n), leben(n), ende(n), seiten() = Breite durch Höhe, teilchen(szene) } */
import * as T from '../vendor/three.js';
import { freiraum, kugel, misch, netz, PI, S2, stoff, vogel } from './vogelfigur.js';
import { essen } from './vogelessen.js';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), zuf = (a, b) => a + Math.random() * (b - a);
function buehne(himmel, unten, licht = 1) {
  const s = new T.Scene(); s.background = new T.Color(himmel); const l = new T.DirectionalLight('#fffaf0', 2.3 * licht); l.position.set(-3, 7, 6); l.castShadow = true; l.shadow.mapSize.setScalar(1024); Object.assign(l.shadow.camera, { left: -5, right: 5, top: 9, bottom: -3, far: 20 }); l.shadow.normalBias = 0.03; s.add(l, l.target, new T.HemisphereLight('#ffffff', unten, 2.1 * licht)); s.licht = l; return s;
}
const wolke = (g, k = 1) => { const m = stoff('#ffffff', { roughness: 1 }); for (const [x, y, r] of [[0, 0, 0.3], [-0.34, -0.05, 0.22], [0.34, -0.04, 0.24], [0.14, 0.13, 0.2], [-0.15, 0.1, 0.18]]) kugel(r * k, r * 0.72 * k, r * 0.8 * k, m, x * k, y * k, 0, g, 14); return m; };
/* Finger oder Tasten: liefert, wohin der Vogel soll */
function steuerung(weit) { const tasten = new Set(), k = e => { if (!['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(e.key)) return; e.preventDefault(); if (e.type === 'keydown') tasten.add(e.key); else tasten.delete(e.key); }; addEventListener('keydown', k); addEventListener('keyup', k); const s = { ziel: 0, zeiger(x) { s.ziel = klemm(-weit(), weit(), x); }, schritt(dt) { const d = (tasten.has('ArrowRight') || tasten.has('d') ? 1 : 0) - (tasten.has('ArrowLeft') || tasten.has('a') ? 1 : 0); if (d) s.ziel = klemm(-weit(), weit(), s.ziel + d * dt * 6.5); }, weg() { removeEventListener('keydown', k); removeEventListener('keyup', k); } }; return s; }

/* Körnerregen: Essen fangen, Chilis ausweichen, drei Herzen */
function koerner(o) {
  const s = buehne('#9adcf7', '#cfe8a8'), kam = new T.PerspectiveCamera(30, 1, 0.1, 60), weit = () => Math.min(3.4, 4.1 * o.seiten() - 0.35), st = steuerung(weit), v = vogel(o.art, o.an); v.gross = o.gross; const halter = new T.Group(); halter.scale.setScalar(0.72); halter.add(v.g); s.add(halter);
  const wiese = netz(new T.PlaneGeometry(40, 16), stoff('#8fd268'), 0, 0, 2, s); wiese.rotation.x = -PI / 2; for (const [x, z, r, f] of [[-5, -7, 5, '#7cc558'], [5, -8, 6, '#86cf62'], [0, -10, 7, '#a3dd80']]) kugel(r, r * 0.42, 2, f, x, 0, z, s, 28); for (const [x, y, k] of [[-2.2, 6.2, 1.3], [2, 5, 1.1], [-0.4, 7.4, 0.9], [4.5, 6.8, 1.5], [-5, 4.8, 1.4]]) { const g = new T.Group(); g.position.set(x, y, -5); wolke(g, k); s.add(g); }
  for (let i = 0; i < 16; i++) { const x = zuf(-5, 5), z = zuf(0.9, 2.4); kugel(0.07, 0.07, 0.03, ['#ffffff', '#ff9fb8', '#ffe14a'][i % 3], x, 0.12, z, s, 8); kugel(0.028, 0.028, 0.03, '#ffb21a', x, 0.12, z + 0.02, s, 6); }
  const gut = ['apfel', 'beeren', 'mais', 'gurke', 'moehre', 'keks', 'melone', 'mango'], da = [], tl = o.teilchen(s); let zeit = 0, naechst = 0.6, n = 0, leben = 3, aus = 0; o.punkte(0); o.leben(3);
  return { szene: s, kamera: kam, probe: () => ({ da, halter, st, y: halter.position.y }), zeiger(a, x) { st.zeiger(x * 4.15 * o.seiten()); },
    bild(dt, t) {
      kam.aspect = o.seiten(); kam.position.set(0, 3.9, 15.4); kam.lookAt(0, 3.75, 0); kam.updateProjectionMatrix(); st.schritt(dt); const alt = halter.position.x; halter.position.x += (st.ziel - alt) * Math.min(1, dt * 13); const tempo = (halter.position.x - alt) / Math.max(0.001, dt); v.g.rotation.y = klemm(-0.7, 0.7, tempo * 0.12); v.blick = [klemm(-1, 1, tempo * 0.1), 0.8]; v.mund = da.some(d => !d.scharf && d.g.position.y < 2.6 && Math.abs(d.g.position.x - halter.position.x) < 0.8) ? 0.9 : 0; v.schritt(dt, t, { laune: aus ? 10 : 100, streich: 0 }); tl.schritt(dt);
      if (aus) { if ((aus += dt) > 1.6) { aus = -1e9; o.ende(n); } return; }
      zeit += dt; if ((naechst -= dt) <= 0) { const scharf = Math.random() < klemm(0.16, 0.5, 0.16 + zeit * 0.0055), gold = !scharf && Math.random() < 0.06, g = essen(scharf ? 'chili' : gold ? 'goldkorn' : gut[Math.floor(Math.random() * gut.length)]); g.scale.setScalar(1.25); g.position.set(zuf(-weit(), weit()), 8.4, 0); s.add(g); da.push({ g, scharf, gold, v: (2.6 + zeit * 0.045) * zuf(0.85, 1.2), d: zuf(-2, 2) }); naechst = Math.max(0.36, 0.95 - zeit * 0.011) * zuf(0.8, 1.2); }
      for (const d of [...da]) {
        d.g.position.y -= Math.min(8, d.v) * dt; d.g.rotation.z += d.d * dt; d.g.rotation.y += dt * 1.5; const nah = Math.abs(d.g.position.x - halter.position.x) < 0.62 && d.g.position.y < 1.5 && d.g.position.y > 0.2;
        if (nah) { if (d.scharf) { leben--; o.leben(leben); o.ton('vo_scharf'); v.tu('nein', 0.7); tl.los('feuer', d.g.position, 9); if (!leben) { aus = 0.001; o.ton('vo_aus'); } } else { n += d.gold ? 3 : 1; o.punkte(n); o.ton('vo_punkt'); if (v.tun?.was !== 'huepf') v.tu('huepf', 0.28); tl.los(d.gold ? 'stern' : 'kruemel', d.g.position, d.gold ? 10 : 5); } }
        if (nah || d.g.position.y < -0.4) { da.splice(da.indexOf(d), 1); freiraum(d.g); d.g.removeFromParent(); }
      }
    }, weg() { st.weg(); v.weg(); freiraum(s); } };
}

/* Wolkenhüpfer: von allein hüpfen, mit dem Finger lenken, nie nach unten fallen */
function wolken(o) {
  const s = buehne('#8fd4f8', '#ffffff'), kam = new T.PerspectiveCamera(30, 1, 0.1, 80), weit = () => Math.min(3.2, 4.1 * o.seiten() - 0.4), st = steuerung(weit), v = vogel(o.art, o.an); v.gross = o.gross; const halter = new T.Group(); halter.scale.setScalar(0.58); halter.add(v.g); s.add(halter);
  const da = [], tl = o.teilchen(s), hinten = [], H0 = new T.Color('#8fd4f8'), H1 = new T.Color('#5a6fd8'), H2 = new T.Color('#1c1f56'); for (let i = 0; i < 7; i++) { const g = new T.Group(), m = wolke(g, zuf(0.9, 1.7)); m.transparent = true; m.opacity = 0.45; g.position.set(zuf(-5, 5), i * 2.2 - 2, -6); s.add(g); hinten.push(g); }
  const stern = []; for (let i = 0; i < 26; i++) { const m = netz(new T.SphereGeometry(0.035, 6, 5), new T.MeshBasicMaterial({ color: '#fff6c8', transparent: true, opacity: 0 }), zuf(-6, 6), zuf(-5, 6), -7, s); m.castShadow = false; stern.push(m); }
  let y = 0, vy = 8.4, hoch = 0, oben = -1.1, nr = 0, n = 0, aus = 0; const neu = () => { const i = nr++, art = i < 12 ? 'fest' : Math.random() < Math.min(0.7, i * 0.011) ? 'zieht' : Math.random() < Math.min(0.6, i * 0.009) ? 'puff' : 'fest', g = new T.Group(), m = wolke(g, i ? Math.max(0.62, 1.15 - i * 0.008) : 2.1); if (art === 'puff') m.color.set('#ffd0df'); if (art === 'zieht') m.color.set('#d8f3c8'); oben += i ? Math.min(2.2, 1.15 + i * 0.016) : 1; g.position.set(i ? zuf(-weit(), weit()) : 0, oben, 0); s.add(g); da.push({ g, m, art, i, p: zuf(0, 6), breit: i ? Math.max(0.42, 0.74 - i * 0.005) : 1.3, tempo: 0.9 + Math.min(1.1, i * 0.012) }); }; for (let i = 0; i < 9; i++) neu(); o.punkte(0); o.leben(0);
  return { szene: s, kamera: kam, probe: () => ({ da, halter, st, y: halter.position.y }), zeiger(a, x) { st.zeiger(x * 4.15 * o.seiten()); },
    bild(dt, t) {
      st.schritt(dt); dt = Math.min(dt, 0.04); vy -= 13.5 * dt; y += vy * dt; const alt = halter.position.x; halter.position.x += (st.ziel - alt) * Math.min(1, dt * 9); halter.position.y = y; const tempo = (halter.position.x - alt) / Math.max(0.001, dt); v.g.rotation.y = klemm(-0.8, 0.8, tempo * 0.13); v.g.rotation.z = klemm(-0.25, 0.25, -tempo * 0.03); v.blick = [0, vy > 0 ? 0.8 : -0.6]; if (vy > 0.5 && v.tun?.was !== 'flug') v.tu('flug', 0.5); v.schritt(dt, t, { laune: aus ? 15 : 100 }); tl.schritt(dt);
      for (const d of [...da]) { if (d.art === 'zieht') d.g.position.x = Math.sin(t * d.tempo + d.p) * weit() * 0.85; d.g.scale.y += (1 - d.g.scale.y) * Math.min(1, dt * 9);
        if (!aus && vy < 0 && Math.abs(d.g.position.x - halter.position.x) < d.breit && y < d.g.position.y + 0.3 && y > d.g.position.y - 0.2 && !d.weg) { vy = 8.4; y = d.g.position.y + 0.3; d.g.scale.y = 0.55; o.ton('vo_hopp'); tl.los('wolke', { x: halter.position.x, y, z: 0.3 }, 4); if (d.art === 'puff') { d.weg = 1; o.ton('vo_puff'); } if (d.i > n) { n = d.i; o.punkte(n); } }
        if (d.weg) { d.m.transparent = true; d.m.opacity -= dt * 3; } if (d.g.position.y < hoch - 6 || d.weg && d.m.opacity <= 0) { da.splice(da.indexOf(d), 1); freiraum(d.g); d.g.removeFromParent(); } }
      if (n > 12 && !aus) hoch += Math.min(1.7, (n - 12) * 0.022) * dt; while (oben < hoch + 9) neu(); hoch += (Math.max(hoch, y) - hoch) * Math.min(1, dt * 5); const q = klemm(0, 1, hoch / 45), r = klemm(0, 1, hoch / 45 - 1); s.background.copy(H0).lerp(H1, q).lerp(H2, r); for (const m of stern) { m.material.opacity = r; } for (const g of hinten) { if (g.position.y < hoch * 0.6 - 6) g.position.y += 15.4; }
      kam.aspect = o.seiten(); kam.position.set(0, hoch + 1.6, 15.4); kam.lookAt(0, hoch + 1.6, 0); kam.updateProjectionMatrix(); s.licht.position.y = hoch + 7; s.licht.target.position.y = hoch; hinten.forEach(g => { g.parent === s && (g.position.z = -6); }); stern.forEach((m, i) => { m.position.y = hoch - 5 + ((i * 1.7) % 12); });
      if (!aus && y < hoch - 3.4) { aus = 0.001; o.ton('vo_aus'); } if (aus && (aus += dt) > 0.9) { aus = -1e9; o.ende(n); }
    }, weg() { st.weg(); v.weg(); freiraum(s); } };
}

/* Vogellied: Der Vogel singt vor, du singst nach. Jede Runde ein Ton mehr */
function lied(o) {
  const s = buehne('#3b3180', '#7a62c8', 0.95), kam = new T.PerspectiveCamera(30, 1, 0.1, 60), v = vogel(o.art, o.an); v.gross = o.gross; s.add(v.g); const boden = netz(new T.CylinderGeometry(1.5, 1.6, 0.24, 48), stoff('#ffb347'), 0, -0.12, 0, s), rand = netz(new T.TorusGeometry(1.5, 0.06, 10, 48), stoff('#ffe08a'), 0, 0, 0, s); rand.rotation.x = PI / 2; boden.castShadow = false;
  for (let i = 0; i < 22; i++) { const m = netz(new T.SphereGeometry(0.03 + (i % 3) * 0.015, 8, 6), new T.MeshBasicMaterial({ color: '#fff3c0' }), zuf(-6, 6), zuf(-1, 6), -5, s); m.castShadow = false; } for (const x of S2) for (let i = 0; i < 6; i++) { const m = kugel(0.36, 4.2, 0.2, i % 2 ? '#d6304f' : '#b51f3d', x * (1.2 + i * 0.5), 2.6, -1.4, s, 12); m.receiveShadow = true; }
  const tl = o.teilchen(s), F = ['#ff5a6e', '#ffc21a', '#35c46a', '#3d9bff'], NAME = ['Rot', 'Gelb', 'Grün', 'Blau'], folge = []; let runde = 0, dran = false, stelle = 0, vor = -1, uhr = 1, aus = 0, ruhe = 0; o.punkte(0); o.leben(0);
  const feld = document.createElement('div'); feld.className = 'vh-lied'; feld.innerHTML = `<p role="status"></p><div>${F.map((f, i) => `<button style="--f:${f}" aria-label="Ton ${NAME[i]}"><svg viewBox="0 0 24 24"><path d="M9 18.500a3 3 0 1 1-2-2.800V5l12-2.500v13a3 3 0 1 1-2-2.800V7L9 8.700z"/></svg></button>`).join('')}</div>`; o.hud.append(feld); const kn = [...feld.querySelectorAll('button')], sag = x => { feld.querySelector('p').textContent = x; };
  const klang = i => { o.ton('vo_l' + i); kn[i].classList.remove('an'); void kn[i].offsetWidth; kn[i].classList.add('an'); setTimeout(() => kn[i].classList.remove('an'), 280); v.tu('plapper', 0.32); tl.los('note', { x: (i - 1.5) * 0.35, y: 1.9, z: 0.4 }, 1, F[i]); };
  const tippe = i => { if (!dran || aus) return; ruhe = 0; if (folge[stelle] !== i) { dran = false; aus = 0.001; o.ton('vo_nein'); v.tu('nein', 0.9); kn[folge[stelle]].classList.add('an'); sag('Das war der falsche Ton'); return; } klang(i); if (++stelle === folge.length) { dran = false; runde++; o.punkte(runde); uhr = 1.25; vor = -1; sag('Super!'); setTimeout(() => { if (!aus) v.tu('huepf', 0.5); }, 330); } };
  kn.forEach((b, i) => { b.onpointerdown = e => { e.preventDefault(); tippe(i); }; b.onclick = e => { if (!e.detail) tippe(i); }; }); const taste = e => { const i = '1234'.indexOf(e.key); if (i >= 0 && e.key) tippe(i); }; addEventListener('keydown', taste); sag('Hör gut zu');
  return { szene: s, kamera: kam, zeiger() {},
    bild(dt, t) {
      const a = o.seiten(), hoch = a < 1 ? 5.4 : 4.3, d = hoch / 2 / Math.tan(15 * PI / 180); kam.aspect = a; kam.position.set(0, 1.9, d); kam.lookAt(0, a < 1 ? 0.75 : 0.35, 0); kam.updateProjectionMatrix(); v.schritt(dt, t, { laune: aus ? 12 : 100 }); tl.schritt(dt); if (aus) { if ((aus += dt) > 1.5) { aus = -1e9; o.ende(runde); } return; } if (dran) return;
      if ((uhr -= dt) > 0) return; const takt = Math.max(0.3, 0.56 - runde * 0.018); if (vor < 0) { folge.push(Math.floor(Math.random() * 4)); vor = 0; sag('Hör gut zu'); } if (vor < folge.length) { klang(folge[vor++]); uhr = takt; } else { dran = true; stelle = 0; sag('Jetzt du!'); }
    }, weg() { removeEventListener('keydown', taste); feld.remove(); v.weg(); freiraum(s); } };
}
export const SPIELART = { koerner, wolken, lied };
