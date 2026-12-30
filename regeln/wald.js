/* Laidas Wald: Findet acht Seiten im Wald, im Krankenhaus oder auf dem Friedhof und entkommt durch das Tor. Allein oder bis zu vier zusammen. */
import { bewege, frei, weg } from './karten.js';
import { mischen } from './hilfe.js';
import { MAPS, seitenOrt } from './waldkarte.js';

export const SEITEN = 8, HERZEN = 3, GREIF = 2.6;
const DAUER = 900, da = m => m.tot <= 0 && !m.raus && !m.fort, rund = v => Math.round(v * 100) / 100;
const abst = (m, p) => Math.hypot(m.p[0] - p[0], m.p[2] - p[2]);
const melde = (s, e, x = {}) => s.ev.push({ e, ...x });
const auge = p => [p[0], 1.5, p[2]], karte = s => MAPS[s.karte], platz = (K, x, z, r = 0.7) => Math.abs(x) < K.g - 1 && Math.abs(z) < K.g - 1 && !K.boxen.some(b => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1);
/* Sieht die Figur diesen Punkt? breit = halber Blickwinkel */
const sieht = (K, m, p, breit, weit) => { const dx = p[0] - m.p[0], dz = p[2] - m.p[2], d = Math.hypot(dx, dz), w = Math.atan2(-dx, -dz) - m.p[3]; return d < weit && Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) < breit && frei(auge(m.p), auge(p), K); };

/* Sie zieht ab. Nicht im gleichen Takt: Manchmal ist lange Ruhe, manchmal ist sie nach wenigen Sekunden doch wieder da. */
function fort(s, t, ab) { const L = s.laida; L.art = 'weg'; L.doch = !!ab && s.n > 1 && !L.doch && Math.random() < 0.3; L.t = L.doch ? 3.5 + Math.random() * 2.5 : t ?? Math.max(5.5, 14 - s.n * 1.2) * (0.75 + Math.random() * 0.5) + (++L.runde % 3 ? 0 : 9); }
/* Stelle rund um eine Person: w = Richtung (yaw), d = Abstand */
function stelle(s, m, w, d) { const K = karte(s); for (let i = 0; i < 18; i++) { const a = w + (i % 2 ? 1 : -1) * i * 0.17, q = i > 10 ? d * 0.75 : d, x = m.p[0] - Math.sin(a) * q, z = m.p[2] - Math.cos(a) * q; if (platz(K, x, z)) return [x, 0, z, 0]; } return null; }
/* Laida jagt: meistens von hinten, manchmal schneidet sie den Weg ab */
function jage(s, i, von) {
  const L = s.laida, m = s.sp[i], vorn = s.n > 1 && Math.random() < 0.35, p = von || stelle(s, m, m.p[3] + (vorn ? 0 : Math.PI) + (Math.random() - 0.5) * 2, (vorn ? 16 : 12) + Math.random() * 4) || stelle(s, m, Math.random() * 6.3, 12);
  if (!p) return fort(s, 2);
  // Steht sie schon da, schreit sie erst: Zeit zum Weglaufen. Später kriecht sie manchmal auf allen vieren
  L.anlauf = von ? 0.9 : 0; L.wie = s.n > 1 && Math.random() < 0.32 ? 'kriecht' : 'rennt'; L.p = p; L.k = { x: p[0], y: 0, z: p[2], vy: 0, boden: true, r: 0.34 }; L.art = 'jagt'; L.ziel = i; L.t = s.n >= SEITEN ? 1e9 : 15 + s.n * 1.5; L.neu = 0; L.blind = 0; melde(s, 'jagd', { i, wie: L.wie });
}
function erscheine(s, i) {
  const L = s.laida, m = s.sp[i], K = karte(s), hinten = L.doch || Math.random() < 0.4, d = Math.max(6, 12.5 - s.n * 0.8) * (0.85 + Math.random() * 0.3);
  const p = stelle(s, m, m.p[3] + (hinten ? Math.PI : (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.5)), hinten ? Math.max(5.6, d * 0.6) : d);
  if (!p || !frei(auge(p), auge(m.p), K)) return fort(s, 1.2);
  Object.assign(L, { p, art: 'steht', ziel: i, t: 7 + Math.random() * 4, blick: 0, blind: 0, wie: Math.random() < 0.3 ? 'verdreht' : Math.random() < 0.3 ? 'kauert' : 'steht' }); melde(s, 'da', { i, hinten });
}
function erwischt(s, i) {
  const m = s.sp[i]; m.hp--; m.tot = m.hp > 0 ? 6 : 9999; melde(s, 'gefasst', { i, hp: m.hp });
  fort(s, s.n >= SEITEN ? 7 : 12);
}
function laida(s, dt) {
  const L = s.laida, K = karte(s), frisch = s.sp.flatMap((m, i) => (da(m) && m.wach && m.schutz <= 0 ? [i] : []));
  if (!frisch.length) { if (L.art !== 'weg') fort(s); return; }
  if (L.art === 'weg') {
    // Wer rennt, ist laut: Dann kommt sie früher
    if (s.n < 1 && s.alter < 30 || (L.t -= dt * (frisch.some(i => s.sp[i].tempo > 4) ? 1.9 : 1)) > 0) return;
    const laut = frisch.filter(i => s.sp[i].tempo > 4), wahl = laut.length ? laut : frisch, i = wahl[Math.floor(Math.random() * wahl.length)];
    return s.n >= SEITEN || !L.doch && s.n > 0 && Math.random() < Math.min(0.85, 0.35 + s.n * 0.08) ? jage(s, i) : erscheine(s, i);
  }
  if (!frisch.includes(L.ziel)) return fort(s, 6);
  const m = s.sp[L.ziel], dx = m.p[0] - L.p[0], dz = m.p[2] - L.p[2], d = Math.hypot(dx, dz) || 0.01;
  L.p[3] = Math.atan2(-dx, -dz);
  if (L.art === 'steht') {
    if (sieht(K, m, L.p, 0.42, 20)) L.blick += dt;
    // Sieht gerade niemand hin, rückt sie lautlos näher
    if (s.sp.some(q => da(q) && sieht(K, q, L.p, 1.15, 40))) L.blind = 0;
    else if ((L.blind += dt) > 1.1 && d > 6.9) { const x = L.p[0] + dx / d * 1.5, z = L.p[2] + dz / d * 1.5; L.blind = 0.3; if (platz(K, x, z, 0.4) && frei(auge([x, 0, z]), auge(m.p), K) && !s.sp.some(q => da(q) && sieht(K, q, [x, 0, z], 1.15, 40))) { L.p[0] = x; L.p[2] = z; melde(s, 'naeher', { i: L.ziel }); } }
    if (d < 5) return jage(s, L.ziel, L.p);
    if (L.blick > 1) { if (Math.random() < (s.n > 0 ? 0.75 : 0.4)) return jage(s, L.ziel, L.p); melde(s, 'weg', { i: L.ziel }); return fort(s, undefined, true); }
    if ((L.t -= dt) <= 0) return s.n > 2 && Math.random() < 0.5 ? jage(s, L.ziel, L.p) : fort(s);
    return;
  }
  // Jagd: Licht ins Gesicht macht sie langsamer, kostet aber viel Akku
  const da0 = frei(auge(L.p), auge(m.p), K); L.blind = da0 || d < 9 ? 0 : (L.blind || 0) + dt; // wer lange außer Sicht ist, hat sie abgehängt
  if ((L.t -= dt) <= 0 || s.n < SEITEN && (d > 32 || L.blind > 6)) { melde(s, 'weg', { i: L.ziel }); return fort(s, undefined, true); }
  if (L.anlauf > 0) { L.anlauf -= dt; return; }
  L.licht = m.licht && m.akku > 0 && sieht(K, m, L.p, 0.3, 9); if (L.licht) m.akku = Math.max(0, m.akku - 7 * dt);
  const v = Math.min(4.9, 3.85 + s.n * 0.15) * (L.licht ? 0.6 : 1) * (L.wie === 'kriecht' ? 0.93 : 1) * (d > 16 ? 1.35 : 1); let zx = dx / d, zz = dz / d;
  if (!frei([L.p[0], 0.6, L.p[2]], [m.p[0], 0.6, m.p[2]], K)) {
    if ((L.neu -= dt) <= 0) { L.neu = 0.3; L.punkt = weg(L.p, m.p, K, 0.36); }
    if (L.punkt) { const a = L.punkt[0] - L.p[0], b = L.punkt[1] - L.p[2], l = Math.hypot(a, b) || 1; zx = a / l; zz = b / l; }
  }
  const x = L.k.x, z = L.k.z; bewege(L.k, zx * v * dt, zz * v * dt, dt, K);
  L.fest = Math.hypot(L.k.x - x, L.k.z - z) < v * dt * 0.2 ? (L.fest || 0) + dt : 0;
  if (L.fest > 0.7) { const q = weg(L.p, m.p, K, 0.36); if (q) { L.k.x = q[0]; L.k.z = q[1]; } L.fest = 0; } // hängt sie fest, rutscht sie frei
  L.p = [L.k.x, 0, L.k.z, L.p[3]];
  if (d < 1.15) erwischt(s, L.ziel);
}
function nimm(s, i, k) {
  const m = s.sp[i]; if (!da(m) || s.seiten[k] !== false || abst(m, seitenOrt(karte(s), s.wo[k])) > GREIF) return;
  s.seiten[k] = i; s.n++; m.f++; melde(s, 'seite', { i, k, n: s.n });
  if (s.n >= SEITEN) { melde(s, 'tor'); s.laida.art = 'weg'; s.laida.t = 3; } else if (s.laida.art === 'weg' && Math.random() < 0.7) s.laida.t = Math.min(s.laida.t, 3 + Math.random() * 7);
}
/* Computer: läuft einem Menschen hinterher; ist keiner da, sucht er selbst */
function lauf(s, i, dt, menschen) {
  const m = s.sp[i], L = s.laida, K = karte(s), k = m.k ||= { x: m.p[0], y: 0, z: m.p[2], vy: 0, boden: true }; k.x = m.p[0]; k.z = m.p[2]; m.licht = m.wach = true;
  const flieht = L.art === 'jagt' && abst(m, L.p) < 11, chef = menschen.find(j => da(s.sp[j]));
  let ziel = null;
  if (s.n >= SEITEN) ziel = [K.tor[0], 0, K.tor[1]];
  else if (chef !== undefined) ziel = abst(m, s.sp[chef].p) > 2.6 + i * 0.5 ? s.sp[chef].p : null;
  else { let n = 1e9; s.seiten.forEach((q, j) => { if (q !== false) return; const o = seitenOrt(K, s.wo[j]), d = abst(m, o); if (d < n) { n = d; ziel = o; } if (d < GREIF - 0.3) nimm(s, i, j); }); }
  m.ruhe = Math.max(0, Math.min(6, (m.ruhe ?? 6) + (flieht ? -dt : dt * 0.5)));
  if (!ziel) return;
  if ((m.neu = (m.neu || 0) - dt) <= 0 || !m.punkt || Math.hypot(m.punkt[0] - k.x, m.punkt[1] - k.z) < 0.25) { m.neu = 0.4; m.punkt = weg([k.x, 0, k.z], ziel, K, 0.42); }
  const q = m.punkt || [ziel[0], ziel[2]], a = q[0] - k.x, b = q[1] - k.z, l = Math.hypot(a, b) || 1, v = flieht && m.ruhe > 0.2 ? 5 : 3.1;
  bewege(k, a / l * v * dt, b / l * v * dt, dt, K); m.p = [k.x, k.y, k.z, Math.atan2(-a, -b), 0];
}

export default {
  id: 'wald', geteilt: true, min: 1, max: 4, takt: 50, karten: Object.keys(MAPS), kartenNamen: { wald: 'Wald', krankenhaus: 'Krankenhaus', friedhof: 'Friedhof' },
  neu(n, rnd, namen, figs, id = 'wald') {
    const K = MAPS[id] || MAPS.wald, orte = mischen(K.orte.map((_, i) => i), rnd).slice(0, SEITEN);
    return {
      karte: K.id, zeit: DAUER, alter: 0, ev: [], aus: null, ende: 0, n: 0, wo: orte, seiten: Array(SEITEN).fill(false), akkus: K.akkus.map(() => 0),
      sp: Array.from({ length: n }, (_, i) => ({ p: [...K.start[i], 0], l: 1, hp: HERZEN, tot: 0, schutz: 4, licht: true, akku: 100, raus: false, fort: false, f: 0, zug: 8, tempo: 0 })),
      laida: { p: [0, 0, 6 - K.g, 0], art: 'weg', t: 6, ziel: 0, blick: 0, runde: 0, doch: false, anlauf: 0, wie: 'steht' }
    };
  },
  dran: () => [],
  pause: () => 0,
  zug(s, i, z) {
    const m = s.sp[i], K = karte(s); if (s.aus || !da(m)) return;
    if (z.tu === 'pos' && z.l === m.l && Array.isArray(z.p) && z.p.length === 5 && z.p.every(Number.isFinite)) {
      const d = Math.hypot(z.p[0] - m.p[0], z.p[2] - m.p[2]); if (d > m.zug + 0.6 || Math.abs(z.p[0]) > K.g || Math.abs(z.p[2]) > K.g) return;
      m.zug -= d; m.strecke = (m.strecke || 0) + d; m.p = [z.p[0], Math.max(0, Math.min(6, z.p[1])), z.p[2], z.p[3], Math.max(-1.5, Math.min(1.5, z.p[4]))]; m.licht = !!z.licht; m.wach = true;
    }
    if (z.tu === 'seite' && Number.isInteger(z.k) && z.k >= 0 && z.k < SEITEN) nimm(s, i, z.k);
  },
  tick(s, dt, bots) {
    if (s.aus) return;
    if (s.ende) { if ((s.ende -= dt) <= 0) s.aus = { sieger: s.sp.flatMap((m, i) => (m.raus ? [i] : [])) }; return; }
    s.alter += dt; if ((s.zeit -= dt) <= 0) { s.zeit = 0; s.aus = { sieger: s.sp.flatMap((m, i) => (m.raus ? [i] : [])) }; return; }
    const K = karte(s), menschen = s.sp.flatMap((_, i) => (bots.includes(i) ? [] : [i]));
    s.sp.forEach((m, i) => {
      m.zug = Math.min(8, m.zug + 7 * dt); m.tempo += ((m.strecke || 0) / dt - m.tempo) * Math.min(1, dt * 3); m.strecke = 0; m.schutz = Math.max(0, m.schutz - dt);
      if (m.tot > 0) { if (m.hp > 0 && (m.tot -= dt) <= 0) { const o = K.wach.slice().sort((a, b) => Math.hypot(b[0] - s.laida.p[0], b[2] - s.laida.p[2]) - Math.hypot(a[0] - s.laida.p[0], a[2] - s.laida.p[2]))[Math.floor(Math.random() * 3)]; Object.assign(m, { p: [...o, 0], tot: 0, schutz: 6, akku: Math.max(m.akku, 40), l: m.l + 1, zug: 8, punkt: null }); } return; }
      if (!da(m)) return;
      if (bots.includes(i)) lauf(s, i, dt, menschen);
      if (m.licht) m.akku = Math.max(0, m.akku - 0.62 * dt);
      s.akkus.forEach((t, k) => { if (!t && m.akku < 92 && Math.hypot(K.akkus[k][0] - m.p[0], K.akkus[k][1] - m.p[2]) < 1.5) { s.akkus[k] = 1; m.akku = Math.min(100, m.akku + 55); melde(s, 'akku', { i }); } });
      if (s.n >= SEITEN && Math.hypot(m.p[0] - K.tor[0], m.p[2] - K.tor[1]) < 2.6) { m.raus = true; m.rausZeit = s.alter; melde(s, 'raus', { i }); }
    });
    laida(s, dt);
    if (!s.sp.some(m => !m.raus && !m.fort && m.hp > 0)) s.ende = 6.5; // Schlussszene
  },
  ende: s => s.aus,
  sicht: s => ({
    zeit: Math.ceil(s.zeit), n: s.n, wo: s.wo, seiten: s.seiten.map(q => q !== false), akkus: s.akkus.map(q => !q), ev: s.ev, schluss: s.ende > 0,
    sp: s.sp.map(m => ({ p: m.p.map(rund), l: m.l, hp: m.hp, tot: m.tot > 0 ? Math.max(0.01, rund(m.tot)) : 0, licht: m.licht && m.akku > 0, akku: Math.round(m.akku), raus: m.raus, sch: m.schutz > 0 })),
    laida: s.laida.art === 'weg' ? null : { p: s.laida.p.map(rund), art: s.laida.art, wie: s.laida.art === 'jagt' && s.laida.anlauf > 0 ? 'schreit' : s.laida.wie, ziel: s.laida.ziel, licht: !!s.laida.licht }
  })
};
