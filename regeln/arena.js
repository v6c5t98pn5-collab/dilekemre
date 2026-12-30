/* 3D-Arena: Waffen, Ablauf und Computergegner. Karte und Bewegung stehen in karten.js. */
import { nein } from './hilfe.js';
import { AUGE, KARTEN, bewege, strahl, richtung, frei, weg } from './karten.js';
import { TEMPO, augenhoehe, haltung, hoch, ladeStart, ladeTick, patrone, takten, volleMagazine } from './magazin.js';

export const LEBEN = 100, ZIEL = 10, DAUER = 300;
/* Kräfte liegen abwechselnd auf der Map; Granaten hat jeder, danach kurz warten */
export const KRAEFTE = ['schaden', 'tempo', 'schild'], KRAFT_DAUER = 9, GRANATE = { pause: 9, zuend: 1.5, weit: 4.6, schaden: 78, v: 13 };
/* Jede Figur hat drei eigene Waffen: 0 schnell, 1 nah, 2 weit. Der Schaden pro Sekunde ist ähnlich, das Gefühl verschieden. */
const w = (name, schaden, takt, magazin, laden, kugeln, streu, zoom, farbe, auto = false) => ({ name, schaden, takt, magazin, laden, kugeln, streu, zoom, farbe, auto });
export const ARSENAL = {
  dilek: [w('Federsturm', 9, 0.095, 36, 1.4, 1, 0.022, 1.25, '#ffd93b', true), w('Körnerflinte', 13, 0.8, 6, 1.9, 7, 0.075, 1.15, '#ffb84a'), w('Himmelsbogen', 62, 1.05, 6, 2, 1, 0.002, 2.8, '#6fe3ff')],
  emre: [w('Waldläufer', 13, 0.15, 28, 1.6, 1, 0.015, 1.4, '#7dff9b', true), w('Donnerbüchse', 19, 1, 4, 2.1, 6, 0.09, 1.1, '#ff9d2e'), w('Falkenauge', 80, 1.4, 5, 2.3, 1, 0.0015, 3.6, '#5dff8f')],
  mira: [w('Zuckerguss-Spritze', 6, 0.07, 50, 1.7, 1, 0.012, 1.3, '#ff9fd0', true), w('Muffin-Kanone', 9, 0.6, 8, 1.8, 8, 0.08, 1.15, '#ffc46a'), w('Pilates-Schleuder', 70, 1.2, 5, 2.1, 1, 0.002, 3.2, '#6fc0ff')],
  leon: [w('Frostgewehr', 17, 0.2, 22, 1.5, 1, 0.01, 1.5, '#8fe3ff', true), w('Schneekanone', 11, 0.7, 7, 1.9, 7, 0.07, 1.15, '#e2f8ff'), w('Eiszapfen', 88, 1.6, 4, 2.4, 1, 0.0015, 3.4, '#a8ecff')],
  aylin: [w('Zauberstab', 21, 0.26, 18, 1.3, 1, 0.006, 1.4, '#c79bff', true), w('Sternenregen', 8, 0.75, 6, 1.8, 11, 0.095, 1.1, '#ffe56b'), w('Mondstrahl', 55, 0.9, 7, 2, 1, 0.003, 2.6, '#cfd9ff')],
  kaan: [w('Turbo-Dreher', 7, 0.08, 45, 1.9, 1, 0.028, 1.2, '#5dffe6', true), w('Bassbox', 15, 0.9, 5, 2, 7, 0.085, 1.1, '#ffd33d'), w('Hai-Harpune', 75, 1.3, 5, 2.2, 1, 0.002, 3, '#7fd0ff')]
};

export const auge = s => [s.p[0], s.p[1] + augenhoehe(s), s.p[2]];
export const zahl = (x, m = 1000) => (Number.isFinite(x) && Math.abs(x) <= m ? x : nein('Ungültig.'));
export const spielfigur = (o, W) => ({ p: [...o, 0], hp: LEBEN, w: 0, k: 0, t: 0, tot: 0, schutz: 4, leben: 1, schuss: 0, ...volleMagazine(W) });
export function neuesLeben(m, o, W) { Object.assign(m, { p: [...o, 0], hp: LEBEN, tot: 0, schutz: 1.5, leben: m.leben + 1, k3: null, ...volleMagazine(W) }); }

/* Meldung der eigenen Position und Haltung */
export function position(s, i, z) {
  const m = s.sp[i], G = KARTEN[s.karte].g;
  if (m.tot > 0 || z.l !== m.leben || !Array.isArray(z.p)) return;
  const p = [0, 1, 2, 3, 4].map(k => zahl(z.p[k]));
  p[0] = Math.max(-G, Math.min(G, p[0])); p[2] = Math.max(-G, Math.min(G, p[2])); p[1] = Math.max(0, Math.min(8, p[1]));
  m.p = p; m.w = s.waffen[i][z.w] ? z.w : 0; m.hal = haltung(z.h); if (m.lad && m.lad.w !== m.w) m.lad = null; // Waffenwechsel bricht das Laden ab
}
export const lade = (s, i, z) => ladeStart(s.sp[i], s.waffen[i], z.w);
/* Schuss auf das Ziel g; mass = Größe des Ziels. Liefert den Schaden (0 = daneben). */
export function schuss(s, i, z, g, mass = 1) {
  const m = s.sp[i], w = s.waffen[i][z.w], K = KARTEN[s.karte];
  if (m.tot > 0 || !w) return 0;
  const r = [0, 1, 2].map(k => zahl(z.r?.[k], 1.01)), l = Math.hypot(...r) || 1, o = auge(m);
  if (m.schuss > w.takt * 0.35 || !patrone(m, s.waffen[i], z.w)) return 0;
  takten(m, w.takt); m.w = z.w; m.schutz = 0;
  r.forEach((v, k) => { r[k] = v / l; });
  s.ev.push({ e: 'schuss', i, w: z.w, r, d: strahl(o, r, K) });
  const n = Math.min(w.kugeln, Math.max(0, z.n | 0));
  if (!n) return 0;
  // Der Schütze meldet den Treffer; hier wird geprüft, ob er möglich war.
  const H = mass * hoch(g), mitte = [g.p[0], g.p[1] + H, g.p[2]], v = mitte.map((q, k) => q - o[k]), t = v[0] * r[0] + v[1] * r[1] + v[2] * r[2];
  if (t < -1 || Math.hypot(...v.map((q, k) => q - r[k] * t)) > 1.4 + mass) return 0;
  if (!frei(o, mitte, K) && !frei(o, [g.p[0], g.p[1] + 1.6 * H, g.p[2]], K)) return 0;
  return Math.round(w.schaden * n * (z.kopf ? 1.6 : 1));
}
export function herzen(s, m, i) {
  KARTEN[s.karte].herzen.forEach((h, k) => {
    if (s.herz[k] <= 0 && m.hp < LEBEN && Math.hypot(h[0] - m.p[0], h[1] - m.p[1], h[2] - m.p[2]) < 1.2) {
      m.hp = Math.min(LEBEN, m.hp + 40); s.herz[k] = 18; s.ev.push({ e: 'herz', i });
    }
  });
}
/* Der Computer steuert Figur i gegen das Ziel g; bei einem Treffer wird getroffen(schaden) aufgerufen. */
export function lenke(s, i, dt, g, mass, getroffen) {
  const m = s.sp[i], W = s.waffen[i], K = KARTEN[s.karte], nah = 4 * mass, H = mass * hoch(g);
  const k = (m.k3 ||= { x: m.p[0], y: m.p[1], z: m.p[2], vy: 0, boden: true, yaw: m.p[3], ziel: null, neu: 0, seit: 0, um: 1, wann: 0, wahl: 0 });
  const da = g.tot <= 0 && frei(auge(m), [g.p[0], g.p[1] + 1.4 * H, g.p[2]], K);
  const dx = g.p[0] - k.x, dz = g.p[2] - k.z, ab = Math.hypot(dx, dz) || 0.01;
  k.seit = da ? k.seit + dt : 0;
  if ((k.wann -= dt) <= 0) { k.wann = 0.6 + Math.random(); k.um = Math.random() < 0.5 ? -1 : 1; k.sprung = Math.random() < 0.25; k.duckt = !k.sprung && Math.random() < (m.lad ? 0.5 : ab > 7 ? 0.22 : 0.08); }
  if (!da && m.mag[m.w] < W[m.w].magazin * 0.5) ladeStart(m, W, m.w); // Ruhe: nachladen
  if (da && !m.lad) k.wahl = ab < 6 ? 1 : ab > 17 ? 2 : 0;
  m.w = k.wahl;
  let vx = 0, vz = 0, pitch = 0, soll = k.yaw;
  if (da) {
    const vor = ab > nah + 7 ? 0.7 : ab < nah ? -0.6 : 0.1;
    vx = (dx * vor - dz * k.um * 0.8) / ab; vz = (dz * vor + dx * k.um * 0.8) / ab;
    soll = Math.atan2(-dx, -dz); pitch = Math.atan2(g.p[1] + H - m.p[1] - augenhoehe(m), ab);
    k.ziel = [g.p[0], 0, g.p[2]];
  } else {
    if ((k.neu -= dt) <= 0) {
      k.neu = 0.25;
      if (!k.ziel || Math.hypot(k.ziel[0] - k.x, k.ziel[2] - k.z) < 1.5) {
        const h = m.hp < 50 ? [1, 2].find(q => s.herz[q] <= 0) : undefined;
        k.ziel = s.kraft && Math.random() < 0.7 ? s.kraft.p : h ? K.herzen[h] : Math.random() < 0.6 ? [g.p[0], 0, g.p[2]] : K.start[Math.floor(Math.random() * K.start.length)];
      }
      k.punkt = weg([k.x, 0, k.z], k.ziel, K);
      if (!k.punkt) k.ziel = null;
    }
    if (k.punkt) { const a = k.punkt[0] - k.x, b = k.punkt[1] - k.z, l = Math.hypot(a, b); if (l > 0.1) { vx = a / l; vz = b / l; soll = Math.atan2(-vx, -vz); } else k.neu = 0; }
  }
  const dreh = Math.atan2(Math.sin(soll - k.yaw), Math.cos(soll - k.yaw));
  k.yaw += Math.max(-5 * dt, Math.min(5 * dt, dreh));
  if (k.sprung && k.boden && da) { k.vy = 7; k.boden = false; k.sprung = false; }
  // Hängt er an einer Ecke, geht er kurz zur Seite und springt
  if (k.los > 0) { k.los -= dt; vx = Math.cos(k.weg); vz = Math.sin(k.weg); }
  const x0 = k.x, z0 = k.z;
  m.hal = k.duckt && k.boden && da ? 1 : 0; if (da && ab > 11) m.hal |= 2;
  const lauf = (m.hal & 1 ? TEMPO.ducken : 4.2) * (m.kraft?.art === 'tempo' ? 1.35 : 1); bewege(k, vx * lauf * dt, vz * lauf * dt, dt, K);
  k.fest = (!da || Math.hypot(vx, vz) > 0.3) && Math.hypot(k.x - x0, k.z - z0) < 1.2 * dt ? (k.fest || 0) + dt : 0;
  if (k.fest > 0.5) { k.fest = 0; k.los = 0.45; k.weg = Math.random() * 6.3; k.neu = 0; if (k.boden) { k.vy = 7; k.boden = false; } }
  m.p = [k.x, k.y, k.z, k.yaw, pitch];
  if (da && k.seit > 0.55 && Math.abs(dreh) < 0.25 && m.schuss <= 0 && patrone(m, W, m.w)) {
    const w = W[m.w], quote = Math.max(0.13, 0.58 - ab * 0.019) * (hoch(g) < 1 ? 0.8 : 1); // geduckt schwerer zu treffen
    m.schuss = w.takt * (w.auto ? 1.7 : 1.5); m.schutz = 0;
    const hit = Math.random() < quote, st = hit ? 0.01 : 0.07;
    const r = richtung(k.yaw + dreh + (Math.random() - 0.5) * st, pitch + (Math.random() - 0.5) * st);
    s.ev.push({ e: 'schuss', i, w: m.w, r, d: strahl(auge(m), r, K) });
    if (hit) getroffen(Math.round(w.schaden * (w.kugeln > 1 ? 1 + Math.floor(Math.random() * w.kugeln * 0.45) : m.w === 2 ? 0.6 : 0.8)));
  }
}
export const rund = p => p.map(v => Math.round(v * 1000) / 1000);
export const figurSicht = m => ({ p: rund(m.p), hp: m.hp, w: m.w, k: m.k, t: m.t, tot: Math.max(0, m.tot), sch: m.schutz > 0, l: m.leben, hal: m.hal, lad: m.lad ? 1 : 0, mag: m.mag });

/* Granate werfen: r = Blickrichtung */
function wirf(s, i, r) {
  const m = s.sp[i]; if (m.tot > 0 || m.gran > 0) return;
  const l = Math.hypot(...r) || 1; m.gran = GRANATE.pause; m.schutz = 0;
  s.gran.push({ id: ++s.nr, i, p: auge(m), v: r.map((q, k) => q / l * GRANATE.v + (k === 1 ? 3.4 : 0)), t: GRANATE.zuend }); s.ev.push({ e: 'gran', i });
}
function granaten(s, dt) {
  const K = KARTEN[s.karte];
  s.gran = s.gran.filter(g => {
    g.v[1] -= 16 * dt; const l = Math.hypot(...g.v) * dt;
    if (l > 0.001) { const r = g.v.map(q => q * dt / l), d = strahl(g.p, r, K, l + 0.12); if (d < l + 0.1) { // abprallen: die Achse suchen, die blockiert
      let frei1 = false; for (const k of [1, 0, 2]) { const e = [0, 0, 0]; e[k] = Math.sign(g.v[k]) || 1; if (strahl(g.p, e, K, 0.35) < 0.3) { g.v[k] *= -0.42; frei1 = true; } } if (!frei1) g.v = g.v.map(q => -q * 0.35); g.v[0] *= 0.7; g.v[2] *= 0.7; } else g.p = g.p.map((q, k) => q + g.v[k] * dt); }
    g.p[1] = Math.max(0.1, g.p[1]); const er = s.sp[1 - g.i], nah = er.tot <= 0 && Math.hypot(er.p[0] - g.p[0], er.p[1] + 0.9 * hoch(er) - g.p[1], er.p[2] - g.p[2]) < 0.9;
    if ((g.t -= dt) > 0 && !nah) return true;
    s.ev.push({ e: 'bumm', p: rund(g.p) });
    s.sp.forEach((m, j) => { const o = [m.p[0], m.p[1] + 0.9 * hoch(m), m.p[2]], d = Math.hypot(o[0] - g.p[0], o[1] - g.p[1], o[2] - g.p[2]); if (d < GRANATE.weit && frei([g.p[0], g.p[1] + 0.25, g.p[2]], o, K)) { const n = Math.round(GRANATE.schaden * (1 - d / GRANATE.weit * 0.75) * (j === g.i ? 0.45 : 1)); schaden(s, j === g.i ? 1 - j : g.i, j, j === g.i ? Math.min(n, Math.max(0, m.hp - 1)) : n, false, true); } });
    return false;
  });
}
function kraefte(s, dt) {
  if (!s.kraft) { if ((s.kraftT -= dt) > 0) return; const orte = KARTEN[s.karte].start.filter(o => s.sp.every(m => Math.hypot(m.p[0] - o[0], m.p[2] - o[2]) > 7)); if (!orte.length) return; const o = orte[Math.floor(Math.random() * orte.length)]; s.kraft = { art: KRAEFTE[s.kn++ % 3], p: [o[0], 0, o[2]] }; s.ev.push({ e: 'kraftda', art: s.kraft.art }); return; }
  s.sp.forEach((m, i) => { if (!s.kraft || m.tot > 0 || Math.hypot(m.p[0] - s.kraft.p[0], m.p[2] - s.kraft.p[2]) > 1.4 || m.p[1] > 1.2) return; const art = s.kraft.art; if (art === 'schild') m.schild = 60; else m.kraft = { art, t: KRAFT_DAUER }; s.ev.push({ e: 'kraft', i, art }); s.kraft = null; s.kraftT = 16; });
}

function geboren(s, i) {
  const m = s.sp[i], g = s.sp[1 - i], ab = v => Math.hypot(v[0] - g.p[0], v[2] - g.p[2]);
  const orte = KARTEN[s.karte].start.slice().sort((a, b) => ab(b) - ab(a)).slice(0, 3);
  neuesLeben(m, orte[Math.floor(Math.random() * orte.length)], s.waffen[i]); m.kraft = null; m.schild = 0; m.gran = Math.min(m.gran, 1);
}
function schaden(s, von, an, menge, kopf, gran = false) {
  const g = s.sp[an];
  if (!menge || g.tot > 0 || g.schutz > 0 || s.aus) return;
  if (s.sp[von].kraft?.art === 'schaden') menge = Math.round(menge * 1.6);
  const ab = Math.min(g.schild, menge); g.schild -= ab;
  g.hp = Math.max(0, g.hp - menge + ab);
  s.ev.push({ e: 'treffer', von, an, menge, kopf });
  if (g.hp > 0) return;
  g.tot = 3; g.t++; s.sp[von].k++;
  s.ev.push({ e: 'tot', von, an, kopf, gran });
  if (s.sp[von].k >= ZIEL) s.aus = { sieger: [von] };
}

export default {
  id: 'arena', geteilt: true, min: 2, max: 2, takt: 50, karten: ['charlottenburg', 'muenchen', 'berlin', 'park'],
  neu(n, rnd, namen, figs = ['dilek', 'emre'], karte = 'charlottenburg') {
    const K = KARTEN[karte], waffen = figs.map(f => ARSENAL[f] || ARSENAL.emre);
    return { karte, waffen, zeit: DAUER, sp: [0, 1].map(i => ({ ...spielfigur(K.start[i], waffen[i]), gran: 3, schild: 0, kraft: null })), gran: [], kraft: null, kraftT: 12, kn: Math.floor(rnd() * 3), nr: 0, ev: [], herz: K.herzen.map(() => 0), aus: null };
  },
  dran: () => [],
  pause: () => 0,
  zug(s, i, z) {
    if (s.aus) return;
    if (z.tu === 'pos') position(s, i, z);
    if (z.tu === 'lad') lade(s, i, z);
    if (z.tu === 'gran' && Array.isArray(z.r)) wirf(s, i, [0, 1, 2].map(k => zahl(z.r[k], 1.01)));
    if (z.tu === 'schuss') schaden(s, i, 1 - i, schuss(s, i, z, s.sp[1 - i]), !!z.kopf);
  },
  /* 20-mal pro Sekunde; bots = Plätze, die der Computer steuert */
  tick(s, dt, bots) {
    if (s.aus) return;
    s.zeit = Math.max(0, s.zeit - dt);
    if (!s.zeit) {
      const [a, b] = s.sp;
      s.aus = { sieger: a.k === b.k ? [] : [a.k > b.k ? 0 : 1] };
      return;
    }
    s.sp.forEach((m, i) => {
      m.schuss -= dt; ladeTick(m, s.waffen[i], dt); m.schutz = Math.max(0, m.schutz - dt); m.gran = Math.max(0, m.gran - dt); if (m.kraft && (m.kraft.t -= dt) <= 0) m.kraft = null;
      if (m.tot > 0) { m.tot -= dt; if (m.tot <= 0) geboren(s, i); return; }
      herzen(s, m, i);
      if (bots.includes(i)) {
        const g = s.sp[1 - i]; lenke(s, i, dt, g, 1, n => schaden(s, i, 1 - i, n, false));
        const x = g.p[0] - m.p[0], z = g.p[2] - m.p[2], d = Math.hypot(x, z); if (!m.gran && g.tot <= 0 && d > 6 && d < 15 && Math.random() < dt * 0.35) wirf(s, i, [x / d * 0.9 + (Math.random() - 0.5) * 0.2, 0.05 + d * 0.012, z / d * 0.9 + (Math.random() - 0.5) * 0.2]);
      }
    });
    s.herz.forEach((h, k) => { if (h > 0) s.herz[k] = h - dt; }); granaten(s, dt); kraefte(s, dt);
  },
  ende: s => s.aus,
  sicht: s => ({ zeit: Math.ceil(s.zeit), herz: s.herz.map(h => h <= 0), ev: s.ev, gran: s.gran.map(g => [g.id, ...rund(g.p), ...rund(g.v)]), kraft: s.kraft, sp: s.sp.map(m => ({ ...figurSicht(m), schild: m.schild, kraft: m.kraft?.art || null, kt: m.kraft ? Math.ceil(m.kraft.t) : 0, gran: Math.round(m.gran * 10) / 10 })) })
};
