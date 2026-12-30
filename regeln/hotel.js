/* Hotel Nachtruh: Ihr seid in einem alten Hotel eingeschlossen. Löst die Rätsel, versteckt euch vor Herrn Schweig und kommt durch die Haustür hinaus.
   Allein oder bis zu vier zusammen. Fundorte, Codes und Zeiten sind in jeder Runde anders. */
import { mischen } from './hilfe.js';
import * as K from './hotelkarte.js';
import { EXTRA, HEBEL, IN, MONATE } from './hoteltexte.js';

/* Schwierigkeit: Herzen, Tempo beim Gehen und Jagen, wie gut er sieht und hört, wie gern er in Verstecke schaut, Pause nach dem Erwischen, Tipps nach … Sekunden, Batterien */
export const STUFEN = {
  normal: { herzen: 4, geht: 1.45, jagt: 4, sinne: 1, suche: 0.42, pause: 18, tipp: [75, 170], batterien: 7, merkt: 0.09 },
  leicht: { herzen: 6, geht: 1.25, jagt: 3.7, sinne: 0.75, suche: 0.25, pause: 26, tipp: [45, 100], batterien: 9, merkt: 0.04 },
  albtraum: { herzen: 3, geht: 1.7, jagt: 4.35, sinne: 1.2, suche: 0.65, pause: 11, tipp: [120, 280], batterien: 5, merkt: 0.16 }
};
export const REICH = 1.3, RENNT = 4.75, GEHT = 2.75, SCHLEICHT = 1.35, ATEM = 8; // ATEM = so viele Sekunden reicht die Luft
const ENDE_NACH = 2700, rund = v => Math.round(v * 100) / 100, zf = (a, b) => a + Math.random() * (b - a), eins = l => l[Math.floor(Math.random() * l.length)], dreh = w => Math.atan2(Math.sin(w), Math.cos(w));
const melde = (s, e, x = {}) => s.ev.push({ e, ...x }), da = m => m.tot <= 0 && !m.raus && !m.ruht, L = s => STUFEN[s.karte], offen = s => i => s.tuer[i] === 1 || K.tueren[i].art === 'offen', darf = s => i => !s.zu[i];
const weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) + Math.abs(a.e - b.e) * 7;
/* Wie weit ist die Geschichte? 0 (Anfang) bis 13 (Flucht) */
export function stand(s) {
  if (s.finale) return 13; const h = s.hab;
  if (s.auf14) return 12; if (h.kurbel && h.z14) return 11; if (h.dach) return 10; if (h.spieluhr && s.notiz.taschenuhr) return 9; if (h.kind) return 8; if (s.offenB) return 7; if (h.buero) return 6; if (s.strom) return 5; if (s.drin >= 3) return 4; if (s.sich >= 3) return 3; if (s.offenK) return 2; return s.notiz.nacht || h.keller ? 1 : 0;
}
/* Nächstes Ziel: [Kennung, Satz, Tipp, Ort] */
export function ziel(s) {
  const st = stand(s), wo = (a, id) => s.fach.findIndex(f => f.a === a && f.id === id && !f.leer), fo = k => K.faecher[k], im = k => IN[fo(k)?.raum] || '', d = id => K.dinge[id], f = (a, id) => { const k = wo(a, id); return k < 0 ? null : fo(k); };
  switch (st) {
    case 0: return ['nacht', 'Sieh dir den Zettel an der Rezeption an', 'Der Zettel liegt auf der Theke in der Eingangshalle', d('zettel')];
    case 1: return s.hab.keller ? ['keller', 'Geh in den Keller', 'Die Eisentür ist im hinteren Flur, hinter der Halle', { raum: 'flur1', e: 1, x: 13.2, z: 0.9 }] : ['keller', `Such den Kellerschlüssel ${im(wo('schluessel', 'keller'))}`, 'Öffne dort Schubladen und Schränke', f('schluessel', 'keller')];
    case 2: { const k = s.fach.findIndex(q => q.a === 'sicherung' && !q.leer); return ['sicherung', `Such drei Sicherungen im Keller (${s.sich} von 3)`, `Eine Sicherung liegt ${im(k)}`, fo(k)]; }
    case 3: return ['strom', 'Setz die Sicherungen im Heizungskeller ein', 'Der graue Kasten hängt an der Wand im Heizungskeller', d('strom')];
    case 4: return s.notiz.schalter ? ['schalter', 'Leg die Hebel am Sicherungskasten in der richtigen Reihenfolge um', 'Die Reihenfolge steht auf dem Zettel vom Hausmeister. Sieh in deine Notizen', d('strom')] : ['schalter', 'Such den Zettel mit der Reihenfolge der Hebel', `Der Hausmeister hat ihn ${im(wo('notiz', 'schalter'))} gelassen`, f('notiz', 'schalter')];
    case 5: return ['aufzug', 'Der Strom ist da! Hol den Speiseaufzug in der Küche', 'Der Aufzug ist in der Küche an der Wand, neben dem Herd', d('aufzug')];
    case 6: return ['buero', 'Schließ das Büro auf', 'Das Büro ist im Erdgeschoss, neben der Bibliothek', { raum: 'flur1', e: 1, x: 8.8, z: 4 }];
    case 7: return s.notiz.karte ? ['tresor', 'Öffne den Tresor im Büro. Der Code ist Klaras Geburtstag', 'Erst der Tag, dann der Monat, immer zwei Zahlen. Sieh in deine Notizen', d('tresor')] : ['tresor', 'Finde heraus, wann Klara Geburtstag hat', `Ihre Geburtstagskarte liegt ${im(wo('notiz', 'karte'))}`, f('notiz', 'karte')];
    case 8: return !s.offenC ? ['kind', 'Geh nach oben in Klaras Zimmer', 'Klaras Zimmer ist im Obergeschoss in der Mitte des Flurs', { raum: 'flur2', e: 2, x: 13, z: 7 }] : !s.hab.spieluhr ? ['kind', 'Nimm Klaras Spieluhr mit', 'Sie steht auf dem kleinen Tisch', d('spieluhr')] : ['kind', 'Sieh dich in Klaras Zimmer um', 'Öffne die Schubladen und die Truhe', f('notiz', 'taschenuhr')];
    case 9: return ['uhr', 'Stell die große Uhr in der Halle auf die Zeit der Taschenuhr', 'Die Zeit steht in deinen Notizen. Die Uhr steht in der Eingangshalle', d('uhr')];
    case 10: { const k = s.offenD ? (!s.hab.kurbel ? f('schluessel', 'kurbel') : f('schluessel', 'z14')) : { raum: 'flur2', e: 2, x: 16.8, z: 7 }; return !s.offenD ? ['dach', 'Geh auf den Dachboden', 'Die Tür zur Dachtreppe ist oben im Flur, neben Klaras Zimmer', k] : ['dach', `Such auf dem Dachboden ${!s.hab.kurbel && !s.hab.z14 ? 'die Kurbel der Spieluhr und den Schlüssel zu Zimmer 14' : !s.hab.kurbel ? 'die Kurbel der Spieluhr' : 'den Schlüssel zu Zimmer 14'}`, 'Sieh in die Truhen, Kisten und Schubladen', k]; }
    case 11: return s.offenE ? ['z13', 'Finde Zimmer 13', 'Der große Schrank in Zimmer 14 lässt sich verschieben', d('schrank14')] : ['z13', 'Finde das Zimmer, das es nicht geben darf', 'Zimmer 14 ist oben im Flur auf der rechten Seite. Dahinter liegt Zimmer 13', { raum: 'flur2', e: 2, x: 18.5, z: 7 }];
    case 12: return ['lied', 'Stell die Spieluhr auf Klaras Tisch und dreh die Kurbel', 'Der Tisch steht in Zimmer 13, hinter dem Schrank', d('tisch13')];
    default: return ['flucht', s.tor >= 1 ? 'Die Tür ist offen. Raus hier!' : 'Raus! Lauf zur Haustür in der Halle!', 'Zurück in den Flur, die große Treppe hinunter, dann geradeaus zur Haustür', d('haus')];
  }
}

// ---- Fundorte ----
function verteile(rnd) {
  const fach = K.faecher.map(() => ({ a: '', id: '', auf: 0, leer: 0 })), zone = z => mischen(K.faecher.map((f, k) => k).filter(k => K.raeume[K.faecher[k].raum].zone === z && !fach[k].a), rnd), lege = (k, a, id) => { fach[k].a = a; fach[k].id = id; return k; }, r = k => K.faecher[k].raum;
  let l = zone('frei').filter(k => r(k) !== 'flur1' && r(k) !== 'halle'); const keller = lege(l[0], 'schluessel', 'keller'), karte = lege(l.find(k => !fach[k].a && r(k) !== r(keller)), 'notiz', 'karte');
  const raus = new Set(); l = zone('keller'); let n = 0; for (const k of l) if (n < 3 && !raus.has(r(k))) { raus.add(r(k)); lege(k, 'sicherung', 's' + n++); }
  lege(zone('keller')[0], 'notiz', 'schalter'); lege(zone('kind')[0], 'notiz', 'taschenuhr'); l = zone('dach'); lege(l[0], 'schluessel', 'kurbel'); lege(l[1], 'schluessel', 'z14'); lege(l[2], 'notiz', 'schweig'); lege(zone('buero')[0], 'notiz', 'tresor');
  l = [...zone('frei'), ...zone('buero')]; const z14 = zone('z14'); lege(z14[0], 'notiz', 'lied'); mischen(EXTRA.filter(e => e !== 'lied'), rnd).forEach((e, i) => lege(l[i], 'notiz', e)); return { fach, keller, karte };
}
function gib(s, i, was, id) {
  const m = s.sp[i];
  if (was === 'batterie') { m.akku = Math.min(100, m.akku + 60); }
  else if (was === 'sicherung') s.sich++;
  else if (was === 'schluessel') s.hab[id] = 1;
  else if (was === 'notiz') s.notiz[id] = s.wert[id] || '-';
  melde(s, 'fund', { i, was, id, x: s.wert[id] || '' }); vor(s);
}
/* Es geht voran: Tipps beginnen von vorn */
function vor(s) { s.fest = 0; const st = stand(s); if (st > s.stufe) { s.stufe = st; melde(s, 'weiter', { st }); if ([5, 8, 11].includes(st)) for (const m of s.sp) if (m.hp > 0 && m.hp < L(s).herzen) m.hp++; if (st >= 1 && s.er.art === 'weg' && s.er.t > 14 && !s.finale) s.er.t = zf(6, 14); } }

// ---- Herr Schweig ----
const auge = s => { const w = s.er; return { x: w.x, z: w.z, e: w.e }; };
/* Lärm an dieser Stelle; r = so weit hört man ihn */
export function laerm(s, e, x, z, r, i = -1) {
  const w = s.er; if (['weg', 'jagt', 'holt', 'steht'].includes(w.art)) return; const d = Math.hypot(w.x - x, w.z - z) + Math.abs(w.e - e) * 6; if (d > r * L(s).sinne || w.taub > 0) return;
  w.taub = 0.9; const neu = w.art !== 'prueft'; w.art = 'prueft'; w.liste = null; w.ziel = { e, x: x + zf(-0.8, 0.8), z: z + zf(-0.8, 0.8) }; w.weg = null; w.t = 25; w.laut = r; if (neu) { w.stutzt = 0.8; melde(s, 'hoert', { i }); }
}
function fort(s, t) { const w = s.er; w.art = 'weg'; w.t = t; w.weg = w.liste = null; for (const m of s.sp) m.auf = 0; }
function jage(s, i) { const w = s.er; if (w.art !== 'jagt') melde(s, 'jagd', { i }); w.art = 'jagt'; w.i = i; w.blind = 0; w.neu = 0; w.liste = null; w.weg = null; w.dauer = 0; const m = s.sp[i]; w.zuletzt = { e: m.e, x: m.p[0], z: m.p[1] }; }
/* Er taucht weit weg wieder auf, nie im Blickfeld */
function komme(s) {
  const w = s.er, l = s.sp.filter(da).map(m => ({ x: m.p[0], z: m.p[1], e: m.e })); let best = null, wert = -1;
  for (const r of Object.values(K.raeume)) { if (r.zone !== 'frei' && !s.offenZ[r.zone]) continue; const q = K.freiIn(r.id); if (!q) continue; const d = Math.min(...l.map(m => weit(m, q))); if (d < 11 || l.some(m => m.e === q.e && K.sicht(m.e, m.x, m.z, q.x, q.z, offen(s)))) continue; if (!K.weg(q, l[0], darf(s))) continue; const v = Math.random() * 10 - Math.abs(d - (s.finale ? 15 : 20)); if (!best || v > wert) { best = q; wert = v; } }
  if (!best) { w.t = 3; return; } Object.assign(w, { x: best.x, z: best.z, e: best.e, art: 'streift', weg: null, ziel: null, t: 0, bleibt: zf(55, 95) + s.stufe * 3 }); melde(s, 'kommt');
}
/* Nächster Raum auf der Runde: je weiter die Geschichte, desto öfter in der Nähe der Spieler */
function naechster(s) {
  const w = s.er, l = s.sp.filter(da), m = eins(l), nah = s.finale || Math.random() < 0.3 + s.stufe * 0.035, alle = Object.values(K.raeume).filter(r => (r.zone === 'frei' || s.offenZ[r.zone]) && r.id !== w.raum && r.id !== 'dtreppe');
  const p = m && { x: m.p[0], z: m.p[1], e: m.e }, wahl = nah && p ? alle.map(r => [r, weit(p, { x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, e: r.e })]).sort((a, b) => a[1] - b[1]).slice(0, s.finale ? 1 : 4).map(q => q[0]) : alle.filter(r => Math.abs(r.e - w.e) < 2), r = eins(wahl) || alle[0]; w.raum = r.id; w.ziel = s.finale && p ? p : K.freiIn(r.id, true) || { x: 11, z: 9, e: 1 };
}
/* Verstecke in der Nähe, in die er schauen will */
function suchliste(s, p, mehr) { const n = K.verstecke.map((v, k) => ({ v, k, d: v.e === p.e ? Math.hypot(v.x - p.x, v.z - p.z) : 99 })).filter(q => q.d < 7.5 && (q.v.raum === K.raumBei(p.e, p.x, p.z) || q.d < 3.5) && !(K.raeume[q.v.raum].zone !== 'frei' && !s.offenZ[K.raeume[q.v.raum].zone])).sort((a, b) => a.d - b.d); return n.filter(() => Math.random() < L(s).suche + mehr).slice(0, 2).map(q => q.k); }
function gehe(s, v, dt) {
  const w = s.er; if (!w.weg) { w.weg = K.weg(w, w.ziel, darf(s)); if (!w.weg) return true; }
  if (w.halt > 0) { w.halt -= dt; return false; }
  let r = v * dt; while (r > 0 && w.weg.length) {
    let n = 0; if (!K.hoehe(w.e, w.x, w.z).t) while (n + 1 < w.weg.length && n < 5 && w.weg[n + 1].e === w.e && gerade(s, w, w.weg[n + 1])) n++; if (n) w.weg.splice(0, n); // Ecken abkürzen
    const q = w.weg[0], dx = q.x - w.x, dz = q.z - w.z, d = Math.hypot(dx, dz), t = K.tueren.findIndex((t, i) => t.e === q.e && t.art !== 'offen' && !s.tuer[i] && Math.hypot(t.x - w.x, t.z - w.z) < 0.95 && Math.hypot(t.x - q.x, t.z - q.z) < 1.1 && K.quert(t, w, w.weg));
    if (t >= 0) { if (s.zu[t]) { w.weg = null; return true; } s.tuer[t] = 1; w.halt = w.art === 'jagt' ? 1 : 0.8; melde(s, 'tuer', { k: t, auf: 1, i: -1 }); return false; }
    if (d > 0.01) w.w += Math.max(-7 * dt, Math.min(7 * dt, dreh(Math.atan2(-dx, -dz) - w.w))); if (d <= r) { w.x = q.x; w.z = q.z; w.e = q.e; w.weg.shift(); r -= d; } else { w.x += dx / d * r; w.z += dz / d * r; w.e = K.hoehe(w.e, w.x, w.z).e; r = 0; }
  }
  return !w.weg.length;
}
function gerade(s, a, b) { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.2); for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (K.stoesst(a.e, x, z, offen(s), 0.24) || K.hoehe(a.e, x, z).t) return false; } return true; }
/* Sieht er diese Person? Liefert 0 (nein) bis etwa 3 (sofort) */
function sieht(s, m) {
  const w = s.er; if (!da(m) || m.vk >= 0 || m.schutz > 0) return 0; const tr = K.hoehe(m.e, m.p[0], m.p[1]).t, dx = m.p[0] - w.x, dz = m.p[1] - w.z, d = Math.hypot(dx, dz); if (m.e !== w.e && !(tr && K.hoehe(w.e, w.x, w.z).t === tr)) return 0;
  const hell = m.licht && m.akku > 0, weite = (hell ? 12.5 : s.strom === 1 ? 8.5 : 6.5) * (m.duckt ? 0.66 : 1) * L(s).sinne; if (d > weite || d > 1.7 && Math.abs(dreh(Math.atan2(-dx, -dz) - w.w)) > (hell ? 1.2 : 1.02)) return 0; if (m.e === w.e && !K.sicht(w.e, w.x, w.z, m.p[0], m.p[1], offen(s), m.duckt ? 0.8 : 1.35)) return 0; return 0.7 + (1 - d / weite) * 3;
}
function erwischt(s, i, wie) { const m = s.sp[i]; m.hp--; m.tot = m.hp > 0 ? 8 : 9999; m.vk = -1; m.haelt = false; melde(s, 'gefasst', { i, hp: m.hp, wie }); fort(s, s.finale ? 9 : L(s).pause * zf(0.85, 1.3)); }
function schweig(s, dt) {
  const w = s.er, g = L(s), v = s.sp.map((m, i) => i).filter(i => da(s.sp[i])); w.taub = Math.max(0, w.taub - dt); if (!v.length) { if (w.art !== 'weg') fort(s, 6); return; }
  if (w.art === 'weg') { if ((w.t -= dt) <= 0) komme(s); return; }
  if (w.art === 'steht') { if ((w.t -= dt) <= 0) fort(s, 11); return; } // das Lied spielt
  const eil = Math.min(0.35, s.stufe * 0.025) + (s.finale ? 0.12 : 0);
  if (w.art === 'holt') { w.t -= dt; if (w.t <= 0) { if (s.sp[w.i].vk >= 0 && da(s.sp[w.i])) erwischt(s, w.i, 'versteck'); else w.art = 'horcht', w.t = 1.5; } return; }
  // Sehen: Die Aufmerksamkeit steigt, bis er losrennt
  for (const i of v) { const m = s.sp[i], q = sieht(s, m); m.sicht = q; m.auf = q ? Math.min(1, m.auf + q * dt * g.sinne) : Math.max(0, m.auf - dt * 0.45); if (q && w.art !== 'jagt') { w.stutzt = Math.max(w.stutzt, 0); if (m.auf > 0.3 && !m.warn) { m.warn = 1; melde(s, 'stutzt', { i }); } if (m.auf >= 1) jage(s, i); } if (!q && m.auf < 0.1) m.warn = 0; }
  if (w.art === 'jagt') {
    const i = w.i, m = s.sp[i]; if (!da(m)) return void (w.art = 'horcht', w.t = 2); w.dauer += dt; const sah = sieht(s, m) > 0; w.blind = sah ? 0 : w.blind + dt;
    if (m.vk >= 0) { // hat er gesehen, wo man sich versteckt, holt er einen heraus
      const q = K.verstecke[m.vk]; if (m.gesehen) { w.ziel = zielBei(q); w.weg = w.neu > 0 ? w.weg : null; w.neu = 1; if (gehe(s, g.jagt + eil, dt) || w.e === q.e && K.abstand(q, w.x, w.z) < 0.7) { w.art = 'holt'; w.t = 1.3; w.w = Math.atan2(-(q.x - w.x), -(q.z - w.z)); melde(s, 'holt', { i, k: m.vk }); } return; }
      const p = w.zuletzt; w.art = 'prueft'; w.ziel = p; w.weg = null; w.t = 12; w.liste = null; w.wild = 0.3; return;
    }
    if (w.blind < 1.1) w.zuletzt = { e: m.e, x: m.p[0], z: m.p[1] }; const d = Math.hypot(m.p[0] - w.x, m.p[1] - w.z);
    if (d < 0.95 && Math.abs(K.hoehe(m.e, m.p[0], m.p[1]).y - K.hoehe(w.e, w.x, w.z).y) < 1.3 && (sah || d < 0.7)) return erwischt(s, i, 'lauf');
    if ((w.neu -= dt) <= 0) { w.neu = 0.28; w.ziel = w.zuletzt; const h = w.halt; w.weg = null; w.halt = h; } const an = gehe(s, g.jagt + eil + (d > 9 ? 0.5 : 0), dt);
    if (w.blind > 1.1 && (an || w.blind > 5.5)) { w.art = 'prueft'; w.ziel = w.zuletzt; w.weg = null; w.t = 8; w.liste = null; w.wild = 0.3; melde(s, 'verloren', { i }); } return;
  }
  if (w.stutzt > 0) { w.stutzt -= dt; return; }
  // Wer im Versteck atmet, während er ganz nah ist, wird irgendwann gehört
  for (const i of v) { const m = s.sp[i]; if (m.vk < 0) continue; const q = K.verstecke[m.vk]; if (q.e === w.e && w.art !== 'schaut' && K.abstand(q, w.x, w.z) < 2.3 && !m.haelt && Math.random() < g.merkt * dt * 2.2) { w.art = 'sucht'; w.liste = [m.vk]; w.weg = null; melde(s, 'hoert', { i }); } }
  if (w.art === 'prueft') { w.t -= dt; if (gehe(s, (w.wild ? 3 : 2.2) + eil, dt) || w.t <= 0) { w.liste = suchliste(s, w, w.wild || 0.06); w.wild = 0; w.art = w.liste.length ? 'sucht' : 'horcht'; w.t = zf(2.4, 4); w.weg = null; } return; }
  if (w.art === 'sucht') { const q = K.verstecke[w.liste[0]]; if (!q) return void (w.art = 'horcht', w.t = zf(1.5, 3)); if (!w.weg) w.ziel = zielBei(q); if (gehe(s, 1.7 + eil, dt)) { w.art = 'schaut'; w.t = 3.6; w.k = w.liste.shift(); w.w = Math.atan2(-(q.x - w.x), -(q.z - w.z)); melde(s, 'schaut', { k: w.k }); } return; }
  if (w.art === 'schaut') { w.t -= dt; const i = v.find(i => s.sp[i].vk === w.k); if (i !== undefined && w.t < 2.5 && w.t > 0.25 && !s.sp[i].haelt) { w.art = 'holt'; w.t = 0.9; w.i = i; melde(s, 'holt', { i, k: w.k }); return; } if (w.t <= 0) { if (i !== undefined) melde(s, 'vorbei', { i }); w.weg = null; if (w.liste?.length) w.art = 'sucht'; else { w.art = 'streift'; w.ziel = null; } } return; }
  if (w.art === 'horcht') { w.t -= dt; w.w += Math.sin(s.alter * 1.1) * dt * 0.7; if (w.t > 0) return; w.liste = suchliste(s, w, -0.16); w.weg = null; w.art = w.liste.length ? 'sucht' : 'streift'; w.ziel = null; return; }
  // Runde durchs Haus. Nach einer Weile zieht er sich zurück, dann ist es kurz ruhig
  if (!s.finale && (w.bleibt -= dt) <= 0 && v.every(i => { const m = s.sp[i]; return m.e !== w.e || Math.hypot(m.p[0] - w.x, m.p[1] - w.z) > 6 && !K.sicht(w.e, w.x, w.z, m.p[0], m.p[1], offen(s)); })) { melde(s, 'geht'); return fort(s, g.pause * zf(1, 1.8)); }
  if (!w.ziel) { naechster(s); w.weg = null; } if ((w.auffrisch = (w.auffrisch || 0) - dt) <= 0 && s.finale) { w.auffrisch = 3; naechster(s); w.weg = null; } if (gehe(s, (s.finale ? 2.6 : g.geht) + eil, dt)) { w.art = s.gram > 0 ? 'lauscht' : 'horcht'; w.t = s.finale ? 0.8 : zf(2, 4.6); w.ziel = null; }
}
const zielBei = q => { const p = K.stelle(q); return p ? { e: q.e, x: p[0], z: p[1] } : { e: q.e, x: q.x, z: q.z }; };

// ---- Was Spieler tun ----
const nah = (m, d, r = REICH) => d && d.e === m.e && K.abstand(d, m.p[0], m.p[1]) <= r;
function tueren(s, i, k) {
  const m = s.sp[i], t = K.tueren[k]; if (!t || t.art === 'offen' || t.art === 'geheim' || t.art === 'haus' || t.e !== m.e && !K.hoehe(m.e, m.p[0], m.p[1]).t || Math.hypot(t.x - m.p[0], t.z - m.p[1]) > 1.9) return;
  if (s.zu[k]) { if (!s.hab[t.schloss]) { melde(s, 'zu', { i, k }); return laerm(s, t.e, t.x, t.z, 3, i); } K.tueren.forEach((q, j) => { if (q.schloss === t.schloss) s.zu[j] = 0; }); const z = { keller: 'offenK', buero: 'offenB', kind: 'offenC', dach: 'offenD', z14: 'offenE' }[t.schloss]; s[z] = 1; s.offenZ[t.schloss] = 1; melde(s, 'schloss', { i, k }); vor(s); }
  else if (s.tuer[k] && s.sp.some(q => da(q) && q.e === t.e && Math.abs((t.q === 'x' ? q.p[0] : q.p[1]) - (t.q === 'x' ? t.x : t.z)) < t.w / 2 + 0.2 && Math.abs((t.q === 'x' ? q.p[1] : q.p[0]) - (t.q === 'x' ? t.z : t.x)) < 0.36)) return; // jemand steht in der Tür
  else if (s.tuer[k] && s.er.art !== 'weg' && s.er.e === t.e && Math.hypot(t.x - s.er.x, t.z - s.er.z) < 0.8) return;
  s.tuer[k] = s.tuer[k] ? 0 : 1; melde(s, 'tuer', { k, auf: s.tuer[k], i, leise: m.duckt ? 1 : 0 }); laerm(s, t.e, t.x, t.z, m.duckt ? 2.2 : 5.5, i);
}
function ding(s, i, id) {
  const m = s.sp[i], d = K.dinge[id]; if (!nah(m, d, id === 'haus' ? 1.7 : REICH)) return;
  if (id === 'zettel' && !s.notiz.nacht) gib(s, i, 'notiz', 'nacht');
  if (id === 'klingel') { melde(s, 'klingel', { i }); laerm(s, 1, d.x, d.z, 13, i); }
  if (id === 'strom' && s.drin < 3) { const n = s.sich - s.drin; if (!n) return melde(s, 'fehlt', { i, was: 'sicherung' }); s.drin = s.sich; melde(s, 'eingesetzt', { i, n: s.drin }); laerm(s, d.e, d.x, d.z, 4, i); vor(s); }
  if (id === 'aufzug') { if (!s.strom || s.strom > 1) return melde(s, 'fehlt', { i, was: 'strom' }); if (s.aufzug) return; s.aufzug = 1; s.aufzugT = 4.5; melde(s, 'aufzug', { i }); }
  if (id === 'spieluhr' && !s.hab.spieluhr) gib(s, i, 'schluessel', 'spieluhr');
  if (id === 'grammofon') { if (s.strom !== 1) return melde(s, 'fehlt', { i, was: 'strom' }); if (s.gram > -40) return; s.gram = 18; melde(s, 'grammofon', { i }); }
  if (id === 'schrank14') { if (s.auf14) return; if (!(s.hab.kurbel && s.hab.z14)) return melde(s, 'fehlt', { i, was: 'schrank' }); s.auf14 = 1; s.tuer[K.NR.geheim] = 1; s.zu[K.NR.geheim] = 0; s.offenZ.geheim = 1; melde(s, 'schrank', { i }); laerm(s, 2, d.x, d.z, 12, i); vor(s); }
  if (id === 'tisch13' && s.auf14 && !s.finale) { s.finale = 1; s.strom = 2; s.gram = -99; s.hab.haus = 1; s.notiz.klara = '-'; Object.assign(s.er, { art: 'steht', t: 9, weg: null }); melde(s, 'lied', { i }); vor(s); }
  if (id === 'haus') { if (!s.hab.haus) { melde(s, 'zu', { i, k: K.NR.haus }); return; } if (!s.tor) { s.tor = 0.001; melde(s, 'riegel', { i }); laerm(s, 1, 11.5, 14.5, 14, i); } }
}
function verstecke(s, i, k) {
  const m = s.sp[i], v = K.verstecke[k]; if (!nah(m, v, 1.35) || s.sp.some((q, j) => j !== i && da(q) && q.vk === k)) return; const w = s.er;
  // Schaut er gerade her oder ist er einem dicht auf den Fersen, weiß er, wo man ist
  m.gesehen = w.art === 'jagt' && w.i === i && w.blind < 0.6 || sieht(s, m) > 0 && w.art !== 'weg' && Math.hypot(w.x - m.p[0], w.z - m.p[1]) < 9; m.vk = k; m.haelt = false; m.licht = false; if (m.gesehen && w.art !== 'jagt') jage(s, i); melde(s, 'rein', { i, k }); laerm(s, v.e, v.x, v.z, m.duckt ? 1 : 2.2, i);
}

export default {
  id: 'hotel', geteilt: true, min: 1, max: 4, takt: 50, ohneHelfer: true, karten: Object.keys(STUFEN), kartenNamen: { normal: 'Normal', leicht: 'Leicht', albtraum: 'Albtraum' }, wahlName: 'Schwierigkeit',
  neu(n, rnd, namen, figs, id = 'normal') {
    const karte = STUFEN[id] ? id : 'normal', { fach, keller, karte: kk } = verteile(rnd), g = STUFEN[karte], frei = mischen(fach.map((f, k) => k).filter(k => !fach[k].a), rnd); for (const k of frei.slice(0, g.batterien)) { fach[k].a = 'batterie'; }
    const tag = 1 + Math.floor(rnd() * 28), monat = 1 + Math.floor(rnd() * 12), std = 1 + Math.floor(rnd() * 11), min = 5 * Math.floor(rnd() * 12), folge = mischen([0, 1, 2, 3], rnd), raum = k => IN[K.faecher[k].raum];
    return {
      karte, alter: 0, ev: [], aus: null, ende: 0, fach, tuer: K.tueren.map(t => (t.art === 'offen' ? 1 : 0)), zu: K.tueren.map(t => (t.schloss ? 1 : 0)), offenZ: {}, hab: {}, notiz: {}, sich: 0, drin: 0, folge, hebel: [], strom: 0, aufzug: 0, aufzugT: 0, gram: -99, tor: 0, finale: 0, stufe: 0, fest: 0, falsch: 0,
      code: String(tag).padStart(2, '0') + String(monat).padStart(2, '0'), zeit: [std, min], wert: { nacht: raum(keller), karte: `${tag}. ${MONATE[monat - 1]}`, tresor: raum(kk), schalter: folge.map((h, i) => `${i + 1}. ${HEBEL[h]}`).join('\n'), taschenuhr: `${std}:${String(min).padStart(2, '0')}` },
      stolper: K.stolper.map(() => (rnd() < 0.5 ? 1 : 0)),
      sp: Array.from({ length: n }, (_, i) => { const p = K.START[i]; return { p: [p.x, p.z, 0, 0], e: 1, l: 1, hp: g.herzen, tot: 0, schutz: 5, licht: true, akku: 100, raus: false, ruht: false, duckt: false, vk: -1, gesehen: false, luft: 1, haelt: false, zug: 6, tempo: 0, auf: 0, sicht: 0, warn: 0, schr: 0 }; }),
      er: { x: 11, z: 3, e: 0, w: 0, art: 'weg', t: 70, weg: null, ziel: null, liste: null, blind: 0, taub: 0, stutzt: 0, halt: 0, neu: 0, dauer: 0, raum: '', i: 0, k: -1, bleibt: 60 }
    };
  },
  dran: () => [], pause: () => 0,
  zug(s, i, z) {
    const m = s.sp[i]; if (!m || s.aus || s.ende || !da(m) || !z || typeof z !== 'object') return;
    if (z.tu === 'pos') {
      if (m.vk >= 0 || z.l !== m.l || !Array.isArray(z.p) || z.p.length !== 5 || !z.p.every(Number.isFinite)) return; const [x, y, w, n, e] = z.p, d = Math.hypot(x - m.p[0], y - m.p[1]); const nein = () => { if (++m.falsch > 14) { m.falsch = 0; m.l++; } }; // Handy und Server sind sich uneins: zurück auf den Platz vom Server
      if (d > m.zug + 0.5 || x < -1 || x > 23 || y < -1 || y > 16) return nein();
      const h = K.hoehe(m.e, x, y), wand = !K.sicht(m.e, m.p[0], m.p[1], x, y, () => true, 2.9), fremd = h.e !== e && !(h.t && Math.abs(e - h.e) === 1), gesperrt = K.tueren.some((t, k) => s.zu[k] && t.e === m.e && (t.q === 'x' ? (m.p[1] - t.z) * (y - t.z) < 0 && Math.abs(x - t.x) < t.w / 2 + 0.3 : (m.p[0] - t.x) * (x - t.x) < 0 && Math.abs(y - t.z) < t.w / 2 + 0.3));
      if (fremd || gesperrt || wand) return nein(); m.falsch = 0;
      m.zug -= d; m.strecke = (m.strecke || 0) + d; m.p = [x, y, w, Math.max(-1.5, Math.min(1.5, n))]; m.e = h.e; m.licht = !!z.licht; m.duckt = !!z.d; return;
    }
    if (z.tu === 'luft') { if (m.vk >= 0) m.haelt = !!z.an && m.luft > 0.05; return; }
    if (z.tu === 'raus') { if (m.vk >= 0 && !(s.er.art === 'holt' && s.er.i === i)) { melde(s, 'raus2', { i, k: m.vk }); m.vk = -1; m.haelt = false; } return; }
    if (m.vk >= 0 || !Number.isInteger(z.k ?? 0)) return;
    if (z.tu === 'tuer') return tueren(s, i, z.k);
    if (z.tu === 'fach') { const f = s.fach[z.k], q = K.faecher[z.k]; if (!f || f.auf || !nah(m, q)) return; f.auf = 1; melde(s, 'fach', { i, k: z.k, leer: f.a ? 0 : 1 }); laerm(s, q.e, q.x, q.z, m.duckt ? 1.5 : 3.5, i); if (f.a) { f.leer = 1; gib(s, i, f.a, f.id); } return; }
    if (z.tu === 'rein') return verstecke(s, i, z.k);
    if (z.tu === 'ding' && typeof z.id === 'string' && Object.hasOwn(K.dinge, z.id)) return ding(s, i, z.id);
    if (z.tu === 'code' && nah(m, K.dinge.tresor) && !s.hab.kind) { if (String(z.v) === s.code) { melde(s, 'tresor', { i, ok: 1 }); gib(s, i, 'notiz', 'winter'); gib(s, i, 'schluessel', 'kind'); } else { melde(s, 'tresor', { i, ok: 0 }); laerm(s, 1, m.p[0], m.p[1], 4, i); } return; }
    if (z.tu === 'zeit' && nah(m, K.dinge.uhr) && !s.hab.dach && Number.isInteger(z.h) && Number.isInteger(z.m)) { const ok = z.h % 12 === s.zeit[0] % 12 && z.m === s.zeit[1] && !!s.notiz.taschenuhr; melde(s, 'uhr', { i, ok: ok ? 1 : 0, h: ((z.h % 12) + 12) % 12, m: ((z.m % 60) + 60) % 60 }); laerm(s, 1, m.p[0], m.p[1], ok ? 16 : 6, i); if (ok) gib(s, i, 'schluessel', 'dach'); return; }
    if (z.tu === 'hebel' && nah(m, K.dinge.strom) && s.drin >= 3 && !s.strom && z.k >= 0 && z.k < 4 && !s.hebel.includes(z.k)) {
      if (s.folge[s.hebel.length] !== z.k) { s.hebel = []; melde(s, 'knall', { i }); return laerm(s, 0, m.p[0], m.p[1], 30, i); }
      s.hebel.push(z.k); melde(s, 'hebel', { i, k: z.k }); if (s.hebel.length === 4) { s.strom = 1; melde(s, 'strom', { i }); laerm(s, 0, m.p[0], m.p[1], 9, i); vor(s); }
    }
  },
  tick(s, dt, bots) {
    if (s.aus) return; if (s.ende) { if ((s.ende -= dt) <= 0) s.aus = { sieger: s.sp.flatMap((m, i) => (m.raus ? [i] : [])) }; return; }
    s.alter += dt; s.fest += dt; s.sp.forEach((m, i) => { m.ruht = bots.includes(i); }); if (s.alter > ENDE_NACH) { s.ende = 0.01; return; }
    s.sp.forEach((m, i) => {
      m.zug = Math.min(6, m.zug + 6.3 * dt); m.tempo += ((m.strecke || 0) / dt - m.tempo) * Math.min(1, dt * 4); m.strecke = 0; m.schutz = Math.max(0, m.schutz - dt);
      if (m.tot > 0) { if (m.hp > 0 && (m.tot -= dt) <= 0) { const l = K.WACH.filter(o => s.er.art === 'weg' || weit(o, auge(s)) > 14), o = eins(l.length ? l : K.WACH); Object.assign(m, { p: [o.x, o.z, o.w, 0], e: o.e, tot: 0, schutz: 7, akku: Math.max(m.akku, 35), l: m.l + 1, zug: 6, auf: 0, luft: 1, duckt: false }); } return; }
      if (!da(m)) return; if (m.licht) m.akku = Math.max(0, m.akku - 0.3 * dt);
      if (m.haelt) { m.luft -= dt / ATEM; if (m.luft <= 0) { m.luft = 0; m.haelt = false; melde(s, 'japst', { i }); const v = K.verstecke[m.vk]; if (v) laerm(s, v.e, v.x, v.z, 3.5, i); } } else m.luft = Math.min(1, m.luft + dt / 5);
      if (m.vk < 0) { if ((m.schr -= dt) <= 0) { m.schr = 0.45; if (!m.duckt && m.tempo > 1.8) laerm(s, m.e, m.p[0], m.p[1], m.tempo > 3.5 ? 9 : 2.8, i); }
        if (!m.duckt && m.tempo > 1.8) s.stolper.forEach((q, k) => { const o = K.stolper[k]; if (q && o.e === m.e && Math.hypot(o.x - m.p[0], o.z - m.p[1]) < 0.4) { s.stolper[k] = 0; melde(s, 'klirr', { i, k }); laerm(s, o.e, o.x, o.z, 12, i); } }); }
      if (s.tor >= 1 && m.e === 1 && m.vk < 0 && Math.hypot(m.p[0] - 11.5, m.p[1] - 15) < 1.5) { m.raus = true; m.rausZeit = s.alter; melde(s, 'draussen', { i }); }
    });
    if (s.aufzugT > 0 && (s.aufzugT -= dt) <= 0) { const m = K.dinge.aufzug; melde(s, 'aufzugda'); laerm(s, 1, m.x, m.z, 11); const j = s.sp.findIndex(da); gib(s, Math.max(0, j), 'schluessel', 'buero'); }
    if (s.gram > -99) { s.gram = Math.max(-99, s.gram - dt); if (s.gram > 0) { const g = K.dinge.grammofon; if (s.er.art !== 'lauscht') laerm(s, 1, g.x - 1, g.z, 45); } }
    if (s.tor > 0 && s.tor < 1) { const vorher = Math.floor(s.tor * 3); s.tor = s.sp.some(m => da(m) && m.vk < 0 && m.e === 1 && Math.hypot(m.p[0] - 11.5, m.p[1] - 15) < 2.6) ? s.tor + dt / 4.5 : s.tor; if (Math.floor(s.tor * 3) > vorher && s.tor < 1) melde(s, 'riegel', { i: -1 }); if (s.tor >= 1) { s.tuer[K.NR.haus] = 1; s.zu[K.NR.haus] = 0; melde(s, 'torauf'); s.fest = 0; } }
    const w = s.er; if (w.art === 'prueft' && s.gram > 0 && K.raumBei(w.e, w.x, w.z) === 'bib' && Math.hypot(w.x - K.dinge.grammofon.x, w.z - K.dinge.grammofon.z) < 3) { w.art = 'lauscht'; w.weg = null; } if (w.art === 'lauscht') { if (s.gram <= 0) { w.art = 'horcht'; w.t = 2; } else for (const [i, m] of s.sp.entries()) { const q = sieht(s, m); m.auf = Math.max(0, Math.min(1, m.auf + (q ? q * dt * 0.8 : -dt * 0.5))); if (m.auf >= 1) jage(s, i); } } else schweig(s, dt);
    if (!s.sp.some(m => !m.raus && m.hp > 0)) s.ende = s.sp.some(m => m.raus) ? 11 : 6.5; // Schlussszene
  },
  ende: s => s.aus,
  sicht(s, i) {
    const w = s.er, z = ziel(s), t = L(s).tipp, du = s.sp[i];
    return {
      ev: s.ev, schluss: s.ende > 0 ? 1 : 0, st: stand(s), ziel: z[1], tipp: s.fest > t[0] ? z[2] : '', licht: s.fest > t[1] && z[3] ? [z[3].e, rund(z[3].x), rund(z[3].z)] : null, tuer: s.tuer.join(''), zu: s.zu.join(''), fach: s.fach.map(f => f.auf).join(''), stolper: s.stolper.join(''),
      hab: Object.keys(s.hab), sich: s.sich, drin: s.drin, hebel: s.hebel, notiz: Object.entries(s.notiz), strom: s.strom, aufzug: s.aufzug ? (s.aufzugT > 0 ? 1 : 2) : 0, gram: s.gram > 0 ? 1 : 0, auf14: s.auf14 || 0, finale: s.finale, tor: rund(s.tor), max: L(s).herzen,
      sp: s.sp.map(m => ({ p: m.p.map(rund), e: m.e, l: m.l, hp: m.hp, tot: m.tot > 0 ? Math.max(0.01, rund(m.tot)) : 0, licht: m.licht && m.akku > 0 ? 1 : 0, d: m.duckt ? 1 : 0, vk: m.vk, raus: m.raus ? 1 : 0 })), akku: du ? Math.round(du.akku) : 0, luft: du ? rund(du.luft) : 1, haelt: du?.haelt ? 1 : 0, auf: du ? rund(du.auf) : 0,
      er: w.art === 'weg' ? null : { p: [rund(w.x), rund(w.z), rund(w.w)], e: w.e, art: w.art, i: w.art === 'jagt' || w.art === 'holt' ? w.i : -1, k: w.art === 'schaut' ? w.k : -1 }
    };
  }
};
