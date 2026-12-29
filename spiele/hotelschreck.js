/* Hotel Nachtruh: alle Schreckmomente. „laut“ = Schreck, sonst Vorbote. geht() prüft, ob es gerade passt, und liefert, was tu() braucht. */
import * as K from '../regeln/hotelkarte.js';
const eins = l => l[Math.floor(Math.random() * l.length)], Z = (a, b) => a + Math.random() * (b - a), dreh = w => Math.atan2(Math.sin(w), Math.cos(w));
export function schrecken(H) {
  const { p, G, W, spaeter } = H, offen = k => H.offen(k), sieht = (x, z, h = 1.4) => K.sicht(p.e, p.x, p.z, x, z, offen, h), winkel = (x, z) => dreh(Math.atan2(-(x - p.x), -(z - p.z)) - H.yaw);
  /* Freier Platz in der Nähe; vorn = im Blickfeld, sonst hinter dem Rücken; frei = man könnte ihn sehen */
  const platz = (d0, d1, { vorn = true, frei = true, von = 0, bis = 0.4 } = {}) => { for (let i = 0; i < 40; i++) { const a = H.yaw + (vorn ? 0 : Math.PI) + (Math.random() < 0.5 ? -1 : 1) * Z(von, bis), d = Z(d0, d1), x = p.x - Math.sin(a) * d, z = p.z - Math.cos(a) * d; if (K.stoesst(p.e, x, z, offen, 0.33) || !K.raumBei(p.e, x, z) || K.hoehe(p.e, x, z).t) continue; if (sieht(x, z) !== frei) continue; return { x, z, e: p.e }; } return null; };
  const raum = () => K.raumBei(p.e, p.x, p.z), hier = (m, d) => m.e === p.e && Math.hypot(m.x - p.x, m.z - p.z) < d, weg = (d = 220) => { H.geist = null; H.dunkel(d); G('gips', 0, 0.35); }, zu = (x, z) => Math.atan2(-(p.x - x), -(p.z - z)), geist = q => { H.geist = { start: performance.now(), ...q }; };
  /* Er steht hinter dir. Erst hört man ihn, dann dreht man sich um */
  function hinten(ms = 5200) { const o = platz(1.15, 1.7, { vorn: false }); if (!o) return false; G('pst', H.ohr(o.x, o.z), 0.5); geist({ wer: 's', art: 'pst', ...o, folgt: 1, bis: performance.now() + ms, blick: g => { G('stich', 0.95); H.beben(0.7); navigator.vibrate?.(110); g.bis = performance.now() + 520; g.ende = () => H.dunkel(260); } }); return true; }
  const liste = {
    // ================ Schreckmomente ================
    gesicht: { laut: 1, tu() { H.gesicht(0.6, { wie: eins(['sprung', 'seite']) }); } },
    unten: { laut: 1, ab: 3, tu() { G('stille', 1.2); spaeter(700, () => H.gesicht(0.6, { wie: 'unten' })); } },
    decke: { laut: 1, ab: 5, tu() { G('knarr', [0, -0.2], 0.3); spaeter(900, () => H.gesicht(0.65, { wie: 'kopfueber' })); } },
    hinten: { laut: 1, geht: () => platz(1.15, 1.7, { vorn: false }) && [], tu: () => { G('stille', 1.6); hinten(); } },
    ausUndDa: { laut: 1, ab: 2, geht: () => { const o = platz(1.5, 2.4, { bis: 0.25 }); return o && [o]; }, tu([o]) { G('klack', 0, 0.7); H.dunkel(1500); spaeter(600, () => G('sein', [0, -1], 0.6)); spaeter(1100, () => G('sein', [0, -1], 0.9)); spaeter(1480, () => { geist({ wer: 's', art: 'pst', ...o, w: zu(o.x, o.z), bis: performance.now() + 750, ende: () => H.dunkel(350) }); G('stich', 1); H.beben(0.8); }); } },
    schrank: { laut: 1, geht: () => { const v = W.versteck.find(q => q.m.art === 'schrank' && hier(q.m, 4.5) && Math.abs(winkel(q.m.x, q.m.z)) < 0.7 && sieht(...K.vorn(q.m, 0.3), 1.4)); return v && [v]; }, tu([v]) { const t = performance.now(), [x, z] = K.vorn(v.m, 0.42), wer = Math.random() < 0.5 ? 'k' : 's'; G('auf', H.ohr(x, z), 0.8); v.will = 1; spaeter(650, () => { geist({ wer, art: wer === 'k' ? 'steht' : 'pst', x, z, e: v.m.e, folgt: 1, bis: t + 2500, ende: () => { v.will = 0; H.dunkel(240); G('zuTuer', H.ohr(x, z), 0.8); } }); G('stich', 0.95); H.beben(0.6); }); } },
    klaraNah: { laut: 1, geht: () => { const o = platz(4, 8, { bis: 0.3 }), n = platz(0.95, 1.35, { bis: 0.12 }); return o && n && [o, n]; }, tu([o, n]) { G('kichern', H.ohr(o.x, o.z), 0.3); geist({ wer: 'k', art: 'steht', ...o, folgt: 1, bis: performance.now() + 2300, ende: () => { H.dunkel(420); spaeter(400, () => { geist({ wer: 'k', art: 'steht', ...n, folgt: 1, hoch: 0.4, bis: performance.now() + 620, ende: () => H.dunkel(300) }); G('stich', 0.9); G('kichern', [0, -1], 0.5); H.beben(0.5); }); } }); } },
    blitz: { laut: 1, geht: () => { if (p.e === 0) return null; const o = platz(2.6, 6, { bis: 0.45 }); return o && [o]; }, tu([o]) { H.dunkel(1900); spaeter(500, () => { W.blitz(1); geist({ wer: 's', art: 'steht', ...o, folgt: 1, dunkel: 1, bis: performance.now() + 560 }); G('donner', 0.8); G('stich', 0.6); }); spaeter(1500, () => W.blitz(0.8)); } },
    faust: { laut: 1, geht: () => { const k = naheTuer(3.4, true); return k !== null && [k]; }, tu([k]) { const t = K.tueren[k], o = H.ohr(t.x, t.z); for (const q of [0, 380, 760, 1000, 1200]) spaeter(q, () => { G('klopfen', o, 1, 1.6); W.tueren[k].ruettel = 0.3; H.beben(0.35); }); spaeter(1700, () => G('stille', 1.5)); spaeter(2600, () => G('pst', o, 0.4)); } },
    bild: { laut: 1, geht: () => { const b = (W.bilder || []).find(b => !b.faellt && b.raum === raum() && Math.hypot(b.g.position.x - p.x, b.g.position.z - p.z) < 4); return b && [b]; }, tu([b]) { b.faellt = performance.now(); spaeter(420, () => { G('klirr', H.ohr(b.g.position.x, b.g.position.z), 0.7); G('stich', 0.55); H.beben(0.4); }); } },
    mitversteckt: { versteckt: 1, laut: 1, tu() { G('atem', [0.9, 0.1], 0.5, 1); G('stille', 2); spaeter(1700, () => { H.nebenan(1); G('stich', 0.7); G('fluestern', [0.9, 0], 0.7); }); } },
    // ================ Vorboten ================
    klaraRennt: { geht: () => { const a = platz(3.5, 8, { von: 0.25, bis: 0.75 }); if (!a) return null; for (let i = 0; i < 20; i++) { const b = platz(3.5, 8, { bis: 0.8 }); if (b && Math.hypot(a.x - b.x, a.z - b.z) > 2.6 && K.sicht(p.e, a.x, a.z, b.x, b.z, offen, 0.3)) return [a, b]; } return null; }, tu([a, b]) { const t = performance.now(), d = Math.hypot(a.x - b.x, a.z - b.z) / 4.4 * 1000; G('fuesse', H.ohr(a.x, a.z), H.ohr(b.x, b.z), d / 1000 + 0.4); geist({ wer: 'k', art: 'geht', von: a, nach: b, e: p.e, bis: t + d, ende: () => { if (Math.random() < 0.5) G('kichern', H.ohr(b.x, b.z), 0.2); } }); } },
    amEnde: { ab: 1, geht: () => { const o = platz(7, 13, { bis: 0.3 }); return o && [o]; }, tu([o]) { G('schluessel', H.ohr(o.x, o.z), 0.1); geist({ wer: 's', art: 'steht', ...o, folgt: 1, licht: 0.6, bis: performance.now() + 5200, ende: () => { H.flacker(0.8); G('gips', H.ohr(o.x, o.z), 0.25); } }); } },
    schaukel: { geht: () => { const e = Object.values(W.extra).find(q => q?.m?.art === 'schaukel' && hier(q.m, 7) && sieht(q.m.x, q.m.z, 1.2)); return e && [e]; }, tu([e]) { e.wippt = performance.now() + 9000; for (let i = 0; i < 6; i++) spaeter(i * 1250, () => G('knarr', H.ohr(e.m.x, e.m.z), 0.1)); if (Math.random() < 0.6) geist({ wer: 'k', art: 'sitzt', x: e.m.x, z: e.m.z, e: e.m.e, w: [Math.PI, -Math.PI / 2, 0, Math.PI / 2][e.m.v], bis: performance.now() + 3200, ende: () => H.flacker(0.6) }); } },
    statue: { geht: () => { const e = Object.values(W.extra).find(q => q?.m?.art === 'statue' && hier(q.m, 9) && Math.abs(winkel(q.m.x, q.m.z)) > 1.1); return e && [e]; }, tu([e]) { e.g.rotation.y = Math.atan2(p.x - e.m.x, p.z - e.m.z); G('gips', H.ohr(e.m.x, e.m.z), 0.35); } },
    oben: { geht: () => p.e < 3 && [], tu() { let x = Z(-1, 1); for (let i = 0; i < 6; i++) spaeter(i * 620, () => { G('sein', [x, -0.4 + i * 0.2], 0.28); x *= 0.6; }); spaeter(3900, () => G('knarr', [0, 0.1], 0.14)); } },
    pst: { ab: 1, tu: () => G('pst', [Math.random() < 0.5 ? -0.8 : 0.8, 0.8], 0.3) },
    fluestern: { tu: () => G('fluestern', [Z(-1, 1), 1], 0.4) },
    summen: { tu: () => G('summen', [Z(-1, 1), -1], 0.13) },
    spieluhr: { ab: 2, tu: () => G('lied', [Z(-1, 1), -0.8], 0.05, 1, 9) },
    fuesse: { tu() { const s = Math.random() < 0.5 ? -1 : 1; G('fuesse', [s, 0.8], [-s, 0.9], 2, 0.2); } },
    ball: { geht: () => p.e > 0 && [], tu: () => G('ball', [Z(-1, 1), Z(-1, 1)]) },
    telefon: { geht: () => p.e === 1 && [], tu() { G('telefon', [Z(-1, 1), -1], 2); if (Math.random() < 0.5) spaeter(5200, () => { G('atem', [0.6, 0.6], 0.35, 1); }); } },
    klopfen: { geht: () => { const v = W.versteck.find(q => q.m.art === 'schrank' && hier(q.m, 6)); return v && [v]; }, tu: ([v]) => G('klopfen', H.ohr(v.m.x, v.m.z), 0.5, 1.4) },
    klinke: { geht: () => { const k = naheTuer(5.5, false); return k !== null && [k]; }, tu([k]) { const t = K.tueren[k], o = H.ohr(t.x, t.z); G('ruettel', o, 0.4); W.tueren[k].ruettel = 0.5; spaeter(1500, () => { G('ruettel', o, 0.55); W.tueren[k].ruettel = 0.5; }); } },
    kerze: { geht: () => { const k = W.kerzen.find(q => q.st && q.raum === raum()); return k && [k]; }, tu([k]) { const st = k.st; k.st = 0; k.sp.visible = false; G('wisch'); spaeter(14000, () => { k.st = st; k.sp.visible = true; }); } },
    lampen: { geht: () => H.strom && [], tu() { G('klack', 0, 0.5); H.lampenAus(2600); spaeter(1200, () => G('sein', [0, 1], 0.35)); } },
    grammofon: { ab: 6, geht: () => H.strom && p.e === 1 && [], tu: () => G('grammofon', H.ohr(K.dinge.grammofon.x, K.dinge.grammofon.z), 4, 0.06) },
    uhr: { geht: () => p.e === 1 && [], tu: () => G('schlagUhr', eins([1, 3, 13].slice(0, 2)), H.ohr(K.dinge.uhr.x, K.dinge.uhr.z), 0.22) },
    donner: { geht: () => p.e > 0 && [], tu() { W.blitz(0.9); spaeter(500, () => G('donner', 0.5)); } },
    weinen: { ab: 4, tu: () => G('weinen', [Z(-1, 1), -1], 0.1) },
    kratzen: { tu: () => G('kratzen', [Math.random() < 0.5 ? -1 : 1, 0.2], 0.2) },
    tropfen: { geht: () => (p.e === 0 || raum() === 'bad') && [], tu: () => G('tropfen', Z(-0.8, 0.8), 0.12) },
    klavier: { ab: 3, tu: () => G('klavier', [Z(-1, 1), -1], 0.16) },
    knarren: { tu() { G('knarr', [0.2, 1], 0.2); spaeter(900, () => G('knarr', [-0.2, 1], 0.28)); } },
    schluessel: { ab: 1, tu: () => G('schluessel', [Z(-1, 1), -1], 0.07) }
  };
  function naheTuer(d, blick) { let b = null, n = d; K.tueren.forEach((t, k) => { if (t.e !== p.e || ['offen', 'geheim', 'haus'].includes(t.art) || H.offen(k)) return; const q = Math.hypot(t.x - p.x, t.z - p.z); if (q < n && q > 0.9 && (!blick || Math.abs(winkel(t.x, t.z)) < 1)) { n = q; b = k; } }); return b; }
  return { liste, hinten, ruhe() { H.geist = null; },
    schritt(t) {
      for (const b of W.bilder || []) if (b.faellt) { const s = Math.min(1, (t - b.faellt) / 430); b.g.position.y = b.y - s * s * 1.45; b.g.rotation.x = -0.25 * s; }
      for (const e of Object.values(W.extra)) if (e?.m?.art === 'schaukel' && e.wippt) { const r = Math.max(0, Math.min(1, (e.wippt - t) / 3000)); e.g.children.forEach(c => { c.rotation.x = Math.sin(t / 400) * 0.17 * r; }); if (!r) e.wippt = 0; }
    } };
}
