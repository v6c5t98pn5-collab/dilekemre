/* Sirtos Waffen neben den Pfoten: rote fliegende Schnitte, zwei Raben, Eiszapfen und Frostwellen */
import { frei, strahl } from './karten.js';
import { hoch } from './magazin.js';

/* Rote Schnitte. b = halbe Breite, y0 bis y1 = Höhe; jeder hat eine eigene Antwort:
   steil und kreuz: zur Seite laufen, tief: springen, hoch: ducken */
export const SCHNITT = { steil: { b: 0.4, y0: 0, y1: 2.6 }, kreuz: { b: 1.15, y0: 0, y1: 2.6 }, tief: { b: 2.7, y0: 0, y1: 0.5 }, hoch: { b: 2.7, y0: 1.22, y1: 1.85 } }, SARTEN = Object.keys(SCHNITT);
export const SCHNITTV = 16.5, SCHNITTWEIT = 32, SCHNITTSCHADEN = 38;
export function schnitt(s, G, art, w, K) {
  const r = [-Math.sin(w), 0, -Math.cos(w)], von = [G.p[0] + r[0] * 1.3, G.p[2] + r[2] * 1.3], y = art === 'tief' ? 0.45 : art === 'hoch' ? 1.5 : 1;
  s.schnitte.push({ id: ++s.nr, art, von, r, w, a: 0, bis: strahl([von[0], y, von[1]], r, K, SCHNITTWEIT), y, traf: [] });
}
export function schnitte(s, dt, K, { verletzt, meld, lebt }) {
  if (!s.schnitte.length) return;
  s.schnitte = s.schnitte.filter(q => {
    const alt = q.a, S = SCHNITT[q.art]; q.a = Math.min(q.bis, q.a + SCHNITTV * dt);
    s.sp.forEach((m, i) => {
      if (!lebt(m) || q.traf.includes(i)) return; const x = m.p[0] - q.von[0], z = m.p[2] - q.von[1], a = x * q.r[0] + z * q.r[2], c = Math.abs(x * q.r[2] - z * q.r[0]);
      if (a < alt - 0.35 || a > q.a + 0.35 || c > S.b + 0.22 || m.p[1] > S.y1 - 0.05 || m.p[1] + 1.75 * hoch(m) < S.y0) return;
      if (!frei([q.von[0] + q.r[0] * Math.max(0, a - 3), q.y, q.von[1] + q.r[2] * Math.max(0, a - 3)], [m.p[0], q.y + (q.art === 'tief' ? 0 : m.p[1]), m.p[2]], K)) return; // Deckung hilft
      q.traf.push(i); verletzt(s, i, SCHNITTSCHADEN, 'schnitt');
    });
    if (q.a < q.bis - 0.001) return true;
    if (q.bis < SCHNITTWEIT - 0.01) meld(s, 'schnittwand', { p: [q.von[0] + q.r[0] * q.bis, q.y, q.von[1] + q.r[2] * q.bis].map(v => Math.round(v * 100) / 100), art: q.art });
    return false;
  });
}

/* Zwei Raben kreisen um Sirto. Ab und zu stürzt sich einer auf einen Spieler: erst krächzt er über ihm (Schatten am Boden), kurz vor dem Sturz steht die Stelle fest. */
export const RABE = { hp: 80, weg: 15, warn: 1.3, sturz: 0.5, zurueck: 1.2, r: 1.25, schaden: 17, pause: [11, 9.5, 8, 7, 5] };
export const neueRaben = n => [0, 1].map(k => ({ id: 'r' + k, k, hp: RABE.hp * (0.7 + 0.3 * n), art: 'kreis', t: 0, p: [0, 5, 0, 0], ziel: [0, 0], i: 0 }));
const kreisort = (G, k, uhr) => { const a = uhr * 1.7 + k * Math.PI, r = 2.3 + Math.sin(uhr * 0.9 + k) * 0.4; return [G.p[0] + Math.sin(a) * r, 3.7 + Math.sin(uhr * 1.3 + k * 2) * 0.45, G.p[2] + Math.cos(a) * r, a + Math.PI / 2]; };
export function raben(s, dt, { verletzt, meld, lebt }) {
  const G = s.gundi, uhr = s.rabuhr = (s.rabuhr || 0) + dt, da = s.sp.flatMap((m, i) => (lebt(m) ? [i] : [])), ruhe = G.tut?.art === 'wandel';
  s.rabpause = (s.rabpause ?? 7) - (ruhe ? 0 : dt);
  for (const r of s.raben) {
    r.t -= dt; const heim = kreisort(G, r.k, uhr), schwebt = q => { const f = Math.min(1, dt * 4.5); r.p = [0, 1, 2].map(j => r.p[j] + (q[j] - r.p[j]) * f).concat(q[3]); };
    if (r.art === 'weg') { if (r.t <= 0) { r.art = 'kreis'; r.hp = RABE.hp * (0.7 + 0.3 * s.sp.length); r.p = [heim[0], 9, heim[2], heim[3]]; } continue; }
    if (r.art === 'kreis') {
      schwebt(heim); if (s.rabpause > 0 || ruhe || !da.length || s.raben.some(q => q !== r && q.art !== 'kreis' && q.art !== 'weg') && G.phase < 4) continue;
      s.rabpause = RABE.pause[G.phase] * (0.8 + Math.random() * 0.4); r.art = 'warn'; r.t = RABE.warn; r.i = da[Math.floor(Math.random() * da.length)]; r.seite = Math.random() * 6.28; meld(s, 'rabe', { was: 'warn', k: r.k, i: r.i }); continue;
    }
    if (r.art === 'warn') { // hoch über dem Ziel, der Schatten folgt bis kurz vor dem Sturz
      const m = s.sp[r.i]; if (!lebt(m)) { r.art = 'kreis'; continue; } if (r.t > 0.4) r.ziel = [m.p[0] + m.v[0] * 0.15, m.p[2] + m.v[1] * 0.15];
      const x = r.ziel[0] + Math.sin(r.seite) * 4, z = r.ziel[1] + Math.cos(r.seite) * 4; schwebt([x, 6.2, z, Math.atan2(x - r.ziel[0], z - r.ziel[1])]);
      if (r.t <= 0) { r.art = 'sturz'; r.t = RABE.sturz; r.von = [...r.p]; meld(s, 'rabe', { was: 'sturz', k: r.k, i: r.i }); } continue;
    }
    if (r.art === 'sturz') {
      const f = Math.min(1, 1 - r.t / RABE.sturz), e = [r.ziel[0], 0.9, r.ziel[1]]; r.p = [0, 1, 2].map(j => r.von[j] + (e[j] - r.von[j]) * f * f).concat(r.p[3]);
      if (r.t > 0) continue; r.art = 'zurueck'; r.t = RABE.zurueck; let traf = false; s.sp.forEach((m, i) => { if (lebt(m) && m.p[1] < 1.9 && Math.hypot(m.p[0] - e[0], m.p[2] - e[2]) < RABE.r) { traf = true; verletzt(s, i, RABE.schaden, 'rabe'); } }); meld(s, 'rabe', { was: traf ? 'trifft' : 'daneben', k: r.k, p: e }); continue;
    }
    schwebt([heim[0], heim[1] + 1, heim[2], heim[3]]); if (r.t <= 0) r.art = 'kreis';
  }
}
/* Ein Spieler trifft einen Raben; liefert, ob er gefallen ist */
export function rabeTrifft(s, r, menge, meld) { if (r.art === 'weg') return false; r.hp -= menge; if (r.hp > 0) return false; meld(s, 'rabe', { was: 'tot', k: r.k, p: r.p.slice(0, 3).map(v => Math.round(v * 100) / 100) }); r.art = 'weg'; r.t = RABE.weg; return true; }

/* Einschlagkreise und Frostwellen am Boden. art 1 = hier landet Sirto selbst, das rechnet sirto.js */
export function sirtoBoden(s, dt, { verletzt, meld, lebt }) {
  s.zonen = s.zonen.filter(q => { if ((q.t -= dt) > 0) return true; if (q.art) return false; meld(s, 'zapfen', { p: q.p, r: q.r }); s.sp.forEach((m, i) => { if (lebt(m) && Math.hypot(m.p[0] - q.p[0], m.p[2] - q.p[2]) < q.r + 0.15) verletzt(s, i, 24, 'sirto'); }); return false; });
  s.wellen = s.wellen.filter(q => { q.r += 9.5 * dt; s.sp.forEach((m, i) => { if (!lebt(m) || q.traf.includes(i) || m.p[1] > 0.4) return; const d = Math.hypot(m.p[0] - q.p[0], m.p[2] - q.p[2]); if (Math.abs(d - q.r) < 0.5) { q.traf.push(i); verletzt(s, i, 20, 'sirto'); } }); return q.r < 19; });
}
