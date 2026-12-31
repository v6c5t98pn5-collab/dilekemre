/* „Mein Vogel“: Pamuk, Yumuş oder Şeker pflegen. Läuft auf dem Server (der entscheidet und speichert) und im Browser (der zeigt nur an und rechnet die Werte weiter).
   Stand v: { jetzt: Art oder null, ding: [gekaufte Kennungen], zimmer: { wa, bo, sz, be }, vogel: { Art: { w: [satt, laune, kraft, sauber], ep, t, s: schläft, an: { ko, br, ha, kl } } }, rek: { Spiel: Punkte }, sp: Zeit des letzten Spiels }
   Werte 0 bis 100. Sie sinken auch, wenn niemand da ist. Der Vogel wird dann traurig, krank oder tot wird er nie. */
import { nein } from './hilfe.js';
export const ARTEN = { pamuk: ['Pamuk', 'Plustert sich gern auf'], yumus: ['Yumuş', 'Tanzt für sein Leben gern'], seker: ['Şeker', 'Plappert den ganzen Tag'] };
export const WERTE = ['satt', 'laune', 'kraft', 'sauber'], WERTNAME = ['Hunger', 'Laune', 'Energie', 'Sauberkeit'];
const WACH = [-7, -6, -5, -4], SCHLAF = [-3, 0, 60, -1]; // je Stunde
/* Essen: Name, Preis, satt, laune, kraft, ab Level */
export const ESSEN = {
  koerner: ['Körner', 0, 14, 0, 0, 1], gurke: ['Gurke', 4, 10, 3, 0, 1], moehre: ['Möhre', 5, 14, 3, 0, 1], apfel: ['Apfel', 6, 16, 5, 0, 1], beeren: ['Beeren', 8, 12, 10, 0, 1], mais: ['Mais', 10, 24, 5, 0, 1], hirse: ['Kolbenhirse', 12, 20, 14, 0, 1],
  keks: ['Vogelkeks', 15, 10, 20, 0, 2], energie: ['Energiebeere', 20, 5, 4, 35, 2], melone: ['Melone', 15, 26, 10, 0, 3], mango: ['Mango', 18, 22, 16, 0, 4], torte: ['Körnertorte', 40, 45, 35, 10, 5]
};
/* Laden: Stelle → [Kennung, Name, Preis, ab Level]. Preis 0 gehört allen. Kennungen nie ändern, sie stehen in den gespeicherten Konten. Gezeichnet wird in spiele/vogelkleid.js und spiele/vogelzimmer.js */
export const STELLE = { ko: 'Kopf', br: 'Brille', ha: 'Hals', kl: 'Kleidung', wa: 'Tapete', bo: 'Boden', sz: 'Spielzeug', be: 'Bett' }, ANZIEHEN = ['ko', 'br', 'ha', 'kl'], ZIMMER = ['wa', 'bo', 'sz', 'be'];
export const LADEN = {
  ko: [['party', 'Partyhut', 120, 1], ['bommel', 'Bommelmütze', 150, 1], ['schleife', 'Schleife', 160, 1], ['kappe', 'Kappe', 180, 1], ['weihnacht', 'Weihnachtsmütze', 200, 1], ['koch', 'Kochmütze', 220, 2], ['kranz', 'Blumenkranz', 250, 2], ['propeller', 'Propellermütze', 350, 3], ['zylinder', 'Zylinder', 400, 3], ['pirat', 'Piratenhut', 500, 4], ['kopfhoerer', 'Kopfhörer', 600, 5], ['krone', 'Goldkrone', 1500, 8]],
  br: [['rund', 'Runde Brille', 120, 1], ['sonne', 'Sonnenbrille', 200, 1], ['herz', 'Herzbrille', 250, 2], ['stern', 'Sternbrille', 300, 3]],
  ha: [['fliege', 'Fliege', 100, 1], ['schal', 'Schal', 120, 1], ['tuch', 'Halstuch', 130, 1], ['krawatte', 'Krawatte', 150, 1], ['blumen', 'Blumenkette', 220, 2], ['gold', 'Goldkette', 700, 5]],
  kl: [['ringel', 'Ringelpulli', 220, 1], ['pulli', 'Roter Pulli', 250, 1], ['rolli', 'Schwarzer Rolli', 300, 1], ['trikot', 'Trikot', 300, 2], ['regen', 'Regenjacke', 350, 2], ['tutu', 'Tutu', 400, 3], ['held', 'Heldenumhang', 600, 4], ['smoking', 'Smoking', 800, 6]],
  wa: [['himmel', 'Himmel', 0, 1], ['rosa', 'Rosa Punkte', 100, 1], ['streifen', 'Streifen', 150, 1], ['herzen', 'Herzen', 250, 2], ['wald', 'Wald', 300, 3], ['sterne', 'Sternennacht', 400, 4]],
  bo: [['holz', 'Holzboden', 0, 1], ['karo', 'Karo', 150, 1], ['rasen', 'Rasen', 200, 2], ['teppich', 'Flauschteppich', 250, 3]],
  sz: [['ball', 'Ball', 0, 1], ['schaukel', 'Schaukel', 300, 1], ['xylo', 'Xylofon', 400, 2], ['baum', 'Kletterbaum', 600, 4]],
  be: [['nest', 'Nest', 0, 1], ['wolke', 'Wolkenbett', 350, 2], ['himmelbett', 'Himmelbett', 900, 5]]
};
export const ding = k => { if (typeof k !== 'string') return null; const [s, id] = k.split(':'), d = Object.hasOwn(LADEN, s) && LADEN[s].find(x => x[0] === id); return d ? { s, id, name: d[1], preis: d[2], ab: d[3] } : null; };
/* Minispiele: je Punkt so viele Münzen, höchstens so viele Punkte zählen, Sekunden je Punkt mindestens. MUEDE = so viel Energie kostet eine Runde */
export const VSPIELE = {
  koerner: { name: 'Körnerregen', text: 'Fang das Essen, weich den Chilis aus', je: 1, hoechst: 80, sek: 0.6 },
  wolken: { name: 'Wolkenhüpfer', text: 'Hüpf von Wolke zu Wolke, so hoch du kannst', je: 1, hoechst: 100, sek: 0.45 },
  lied: { name: 'Vogellied', text: 'Merk dir die Melodie und sing sie nach', je: 6, hoechst: 20, sek: 2.5 }
};
export const MUEDE = 8, HOECHST = 30;
export const epAb = n => 15 * (n - 1) * n;
export const stufe = ep => { let n = 1; while (n < HOECHST && ep >= epAb(n + 1)) n++; return n; };
export const stufenlohn = n => Math.min(200, 20 + n * 10);
const rund = x => Math.round(x * 100) / 100, klemm = x => rund(Math.max(0, Math.min(100, x)));
export const neu = () => ({ jetzt: null, ding: [], zimmer: { wa: 'himmel', bo: 'holz', sz: 'ball', be: 'nest' }, vogel: {}, rek: {}, sp: 0 });
/* Die Zeit bis jetzt nachrechnen, nur für den Vogel, um den man sich gerade kümmert; die anderen warten */
export function werte(b, jetzt) { const h = Math.max(0, jetzt - b.t) / 36e5; return b.w.map((x, i) => klemm(x + (b.s ? SCHLAF : WACH)[i] * h)); }
function laufe(v, jetzt) { const b = v.vogel[v.jetzt]; if (!b) return null; if (jetzt - b.t >= 1000) { b.w = werte(b, jetzt); b.t = jetzt; } return b; }
export const gehoert = (v, k) => { const d = ding(k); return !!d && (!d.preis || v.ding.includes(k)); };

/* Eine Handlung ausführen. geld = Münzen in der Kasse. Ergebnis: { kostet, lohn, ... }, bei Unerlaubtem fliegt eine Regel */
export function tu(v, m, jetzt, geld) {
  let b = laufe(v, jetzt); const e = { kostet: 0, lohn: 0 };
  if (m.tu === 'da') return e;
  if (m.tu === 'waehle') {
    if (typeof m.art !== 'string' || !Object.hasOwn(ARTEN, m.art)) nein('Diesen Vogel gibt es nicht.');
    v.vogel[m.art] ||= { w: [70, 80, 90, 85], ep: 0, t: jetzt, s: 0, an: {} }; v.vogel[m.art].t = jetzt; v.jetzt = m.art; return e;
  }
  if (!b) nein('Such dir zuerst einen Vogel aus.'); const vorher = stufe(b.ep), wach = () => { if (b.s) nein('Pssst, dein Vogel schläft gerade.'); };
  const plus = (i, n) => { const a = b.w[i]; b.w[i] = klemm(a + n); return Math.max(0, b.w[i] - a); }, zahle = n => { if (geld < n) nein(`Dir fehlen noch ${n - geld} Münzen.`); e.kostet = n; };
  if (m.tu === 'futter') {
    wach(); const f = typeof m.id === 'string' && Object.hasOwn(ESSEN, m.id) ? ESSEN[m.id] : nein('Das gibt es nicht zu essen.'); if (vorher < f[5]) nein(`Das gibt es ab Level ${f[5]}.`);
    if (b.w[0] >= 97 && !(f[4] && b.w[2] < 90)) nein('Er ist pappsatt.'); zahle(f[1]); b.ep += (plus(0, f[2]) + plus(1, f[3])) * 0.3; plus(2, f[4]); plus(3, -2);
  } else if (m.tu === 'streicheln') {
    wach(); if (jetzt - (b.st || 0) < 1500) return e; b.st = jetzt; b.ep += plus(1, 4) * 0.2;
  } else if (m.tu === 'bad') { wach(); b.ep += plus(3, 100) * 0.2; }
  else if (m.tu === 'schlaf') { if (!b.s && b.w[2] >= 98) nein('Er ist gar nicht müde.'); b.s = b.s ? 0 : 1; }
  else if (m.tu === 'spiel') {
    wach(); const g = typeof m.spiel === 'string' && Object.hasOwn(VSPIELE, m.spiel) ? VSPIELE[m.spiel] : nein('Dieses Spiel gibt es nicht.');
    if (!Number.isInteger(m.n) || m.n < 0 || !Number.isFinite(m.dauer) || m.dauer < 0) nein('Das hat nicht geklappt.'); if (b.w[2] < 5) nein('Er ist zu müde zum Spielen.');
    const zeit = Math.min(m.dauer, (jetzt - (v.sp || 0)) / 1000), n = Math.min(m.n, g.hoechst, Math.floor(zeit / g.sek)); v.sp = jetzt;
    plus(2, -MUEDE); plus(0, -3); plus(3, -3); plus(1, 14); b.ep += 3 + Math.min(12, n * g.je * 0.15); e.lohn = n * g.je; if (n > (v.rek[m.spiel] || 0)) { v.rek[m.spiel] = n; e.rekord = 1; }
  } else if (m.tu === 'kauf') {
    const d = ding(m.id) || nein('Das gibt es nicht.'); if (gehoert(v, m.id)) return e; if (vorher < d.ab) nein(`Das gibt es ab Level ${d.ab}.`); zahle(d.preis); v.ding.push(m.id); e.gekauft = m.id;
    if (ANZIEHEN.includes(d.s)) b.an[d.s] = d.id; else v.zimmer[d.s] = d.id;
  } else if (m.tu === 'an') { // id leer = ausziehen
    if (!Object.hasOwn(STELLE, m.s)) nein('Das geht nicht.'); if (!m.id) { if (ANZIEHEN.includes(m.s)) delete b.an[m.s]; return e; }
    const k = `${m.s}:${m.id}`; if (!gehoert(v, k)) nein('Das gehört dir noch nicht.'); if (ANZIEHEN.includes(m.s)) b.an[m.s] = m.id; else v.zimmer[m.s] = m.id;
  } else nein('Das geht nicht.');
  b.ep = rund(b.ep); const st = stufe(b.ep); if (st > vorher) { e.stufe = st; for (let i = vorher + 1; i <= st; i++) e.lohn += stufenlohn(i); } return e;
}
/* Vom Gast ins Konto: Gekauftes kommt dazu, Vögel nur, wenn das Konto diese Art noch nicht hat */
export function zusammen(alt, gast) {
  if (!gast) return alt; if (!alt) return gast; for (const d of gast.ding) if (!alt.ding.includes(d)) alt.ding.push(d);
  for (const [a, b] of Object.entries(gast.vogel)) if (!Object.hasOwn(alt.vogel, a)) alt.vogel[a] = b; alt.jetzt ||= gast.jetzt; for (const [s, n] of Object.entries(gast.rek)) alt.rek[s] = Math.max(alt.rek[s] || 0, n); return alt;
}
