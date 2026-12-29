/* Ein Testspieler für Hotel Nachtruh: läuft wirklich durchs Haus, liest seine Notizen und löst alles nur mit dem, was auch der Bildschirm zeigt */
import hotel from '../regeln/hotel.js';
import * as K from '../regeln/hotelkarte.js';
import { HEBEL, IN, MONATE } from '../regeln/hoteltexte.js';
const DT = 0.05, SCHLOSS = t => t.schloss, raumAus = x => Object.keys(IN).find(r => IN[r] === x);
export class Spieler {
  constructor(i, { mutig = false } = {}) { this.i = i; this.mutig = mutig; this.weg = null; this.wohin = ''; this.warte = 0; this.p = null; this.l = -1; this.zu = 0; }
  schritt(s) {
    const i = this.i, v = JSON.parse(JSON.stringify(hotel.sicht(s, i))), m = v.sp[i]; this.v = v; if (m.raus || m.tot || v.schluss) { this.l = -1; return; }
    if (this.l !== m.l) { this.l = m.l; this.p = { x: m.p[0], z: m.p[1], e: m.e, y: 0 }; this.weg = null; }
    const er = v.er, d = er && er.e === m.e ? Math.hypot(er.p[0] - this.p.x, er.p[1] - this.p.z) : 99, z = x => hotel.zug(s, i, x);
    if (m.vk >= 0) { const nah = er && ['schaut', 'sucht', 'jagt', 'prueft'].includes(er.art) && d < 5 || d < 3; z({ tu: 'luft', an: nah && (d < 2.6 || er.art === 'schaut') }); this.zu = nah || d < 9 ? 1.5 : this.zu - DT; if (this.zu <= 0) z({ tu: 'raus' }); return; }
    const offen = k => v.tuer[k] === '1', hat = k => v.hab.includes(SCHLOSS(K.tueren[k])), darf = k => v.zu[k] === '0' || hat(k); let flucht = false;
    if (!this.mutig && er && !v.finale && (d < 9 || er.art === 'jagt' && er.i === i)) { // Versteck suchen, wenn er kommt
      const l = K.verstecke.map((q, k) => [q, k]).filter(([q, k]) => q.e === m.e && !v.sp.some(o => o.vk === k)).map(([q, k]) => { const o = K.stelle(q), w = o && K.weg(this.p, { e: q.e, x: o[0], z: o[1] }, k => v.zu[k] === '0'); return [q, k, w ? K.laenge(this.p, w) : 99]; }).sort((a, b) => a[2] - b[2])[0];
      if (l && l[2] < 12) { if (K.abstand(l[0], this.p.x, this.p.z) < 1.1) return z({ tu: 'rein', k: l[1] }); this.geh(s, l[0], darf, offen, er.art === 'jagt' || d < 6 ? 4.6 : 1.3); return; }
      flucht = true;
    }
    if (this.warte > 0) { this.warte -= DT; return; }
    const q = this.ziel(v); if (!q) return; if (q.da !== 0 && K.abstand(q.ort, this.p.x, this.p.z) < (q.nah || 1) && q.ort.e === this.p.e) { if (q.tu) { z(q.tu); this.warte = 0.7; } return; }
    this.geh(s, q.ort, darf, offen, v.finale || flucht ? 4.6 : this.mutig ? 4.4 : d < 14 ? 1.3 : 2.6);
  }
  geh(s, ort, darf, offen, tempo) {
    const p = this.p, st = ort.art ? K.stelle(ort) : [ort.x, ort.z], key = `${ort.e} ${st[0]} ${st[1]}`; if (key !== this.wohin || !this.weg) { this.wohin = key; this.weg = K.weg(p, { e: ort.e, x: st[0], z: st[1] }, darf); this.fest = 0; if (!this.weg) throw new Error(`Kein Weg nach ${ort.raum} ${ort.art || ''} von ${JSON.stringify(p)} Ziel ${this.v.ziel}`); }
    if (this.haenger > 60) throw new Error(`Hängt bei ${JSON.stringify(p)} nächstes ${JSON.stringify(this.weg.slice(0, 3))} Ziel ${this.v.ziel}`);
    if (!this.weg.length) { this.weg = null; return; }
    const k = K.tueren.findIndex((t, k) => t.e === p.e && !offen(k) && t.art !== 'geheim' && t.art !== 'haus' && Math.hypot(t.x - p.x, t.z - p.z) < 1.2 && K.quert(t, p, this.weg)); if (k >= 0) { hotel.zug(s, this.i, { tu: 'tuer', k }); return; }
    const q = this.weg[0], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), r = Math.min(d, tempo * DT), vor = { ...p }; if (d > 1e-6) K.gehe(p, dx / d * r, dz / d * r, offen); if (Math.hypot(q.x - p.x, q.z - p.z) < 0.08) this.weg.shift(); else if (Math.hypot(p.x - vor.x, p.z - vor.z) < 0.001 && ++this.fest > 20) { this.weg = null; this.fest = 0; this.haenger = (this.haenger || 0) + 1; }
    hotel.zug(s, this.i, { tu: 'pos', l: this.l, p: [p.x, p.z, Math.atan2(-dx, -dz), 0, p.e], licht: true, d: tempo < 2 });
  }
  ziel(v) {
    const n = Object.fromEntries(v.notiz), hat = k => v.hab.includes(k), ding = (id, tu = { tu: 'ding', id }) => ({ ort: K.dinge[id], tu }), such = f => { const l = K.faecher.map((q, k) => [q, k]).filter(([q, k]) => v.fach[k] === '0' && f(q)); if (!l.length) return null; const p = this.p; l.sort((a, b) => Math.hypot(a[0].x - p.x, a[0].z - p.z) + Math.abs(a[0].e - p.e) * 9 - Math.hypot(b[0].x - p.x, b[0].z - p.z) - Math.abs(b[0].e - p.e) * 9); const j = l.length > 1 ? this.i % 2 : 0; return { ort: l[j][0], tu: { tu: 'fach', k: l[j][1] } }; }, zone = z => q => K.raeume[q.raum].zone === z, raum = r => q => q.raum === r;
    if (v.finale) return v.tor >= 1 ? { ort: { e: 1, x: 11.5, z: 14.6 }, nah: 0.2, tu: null } : v.tor > 0 ? null : ding('haus');
    if (v.auf14) return ding('tisch13'); if (hat('kurbel') && hat('z14')) return ding('schrank14');
    if (hat('dach')) return such(zone('dach')); if (hat('kind')) { if (!hat('spieluhr')) return ding('spieluhr'); if (!n.taschenuhr) return such(zone('kind')); const [h, m] = n.taschenuhr.split(':').map(Number); return ding('uhr', { tu: 'zeit', h, m }); }
    if (hat('buero')) { if (n.karte) { const [t, m] = n.karte.split('. '); return ding('tresor', { tu: 'code', v: t.padStart(2, '0') + String(MONATE.indexOf(m) + 1).padStart(2, '0') }); } return n.tresor ? such(raum(raumAus(n.tresor))) : such(zone('buero')); }
    if (v.strom) return v.aufzug ? null : ding('aufzug'); if (!n.nacht) return ding('zettel'); if (!hat('keller')) return such(raum(raumAus(n.nacht)));
    if (v.sich < 3) return such(zone('keller')); if (v.drin < 3) return ding('strom'); if (!n.schalter) return such(zone('keller'));
    return ding('strom', { tu: 'hebel', k: HEBEL.indexOf(n.schalter.split('\n')[v.hebel.length].slice(3)) });
  }
}
export function runde(n, rnd, karte, { ohneIhn = false, mutig = false, max = 2700, jeder } = {}) {
  const s = hotel.neu(n, rnd, [], [], karte), l = Array.from({ length: n }, (_, i) => new Spieler(i, { mutig })), art = {};
  while (!hotel.ende(s) && s.alter < max) { if (ohneIhn) { s.er.t = 99; if (s.er.art !== 'weg') s.er.art = 'weg'; } for (const q of l) q.schritt(s); hotel.tick(s, DT, []); for (const e of s.ev) art[e.e] = (art[e.e] || 0) + 1; jeder?.(s); s.ev = []; }
  return { s, art, l, zeit: Math.round(s.alter) };
}
