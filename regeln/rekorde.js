/* Was in den Bestenlisten zählt. Läuft auf dem Server (online) und im Browser (gegen den Computer).
   art: hoch = mehr ist besser, zeit = schneller ist besser (Sekunden), tief = weniger ist besser, siege = jeder Sieg zählt dazu.
   jeKarte: eigene Liste für jede Map oder Schwierigkeit. von/bis: Was darüber oder darunter liegt, kann nicht stimmen. */
import { SPIELE } from './alle.js';
import { schlaege } from './golf.js';
const zeit = wert => ({ art: 'zeit', jeKarte: true, von: 20, bis: 2700, wert });
export const REKORD = {
  golf: { art: 'tief', jeKarte: true, von: 3, bis: 120, wort: ['Schlag', 'Schläge'], wert: (s, i) => schlaege(s, i) },
  burgen: { art: 'hoch', von: 1, bis: 20000, wort: ['Punkt', 'Punkte'], wert: s => s.pkt },
  huepf: { art: 'hoch', von: 1, bis: 5000, wort: ['Reihe', 'Reihen'], wert: (s, i) => s.sp[i].max },
  flug: { art: 'hoch', von: 1, bis: 5000, wort: ['Tor', 'Tore'], wert: (s, i) => s.pkt[i] },
  hasen: { art: 'hoch', von: 1, bis: 500, wort: ['Hase', 'Hasen'], wert: (s, i) => s.sp[i].h },
  wald: zeit((s, i) => s.sp[i].rausZeit),
  hotel: zeit((s, i) => s.sp[i].rausZeit),
  boss: { ...zeit((s, i, sieger) => (sieger?.includes(i) ? s.dauer - s.zeit : null)), von: 5 }
};
const SIEGE = { art: 'siege', von: 1, bis: 1, wort: ['Sieg', 'Siege'], wert: (s, i, sieger) => (sieger?.length === 1 && sieger[0] === i ? 1 : null) };
export const wenigerBesser = art => art === 'zeit' || art === 'tief';
export const zaehlt = spiel => REKORD[spiel] || SIEGE;

/* Alle Listen eines Spiels: [null] oder eine je Map */
export const listen = spiel => (zaehlt(spiel).jeKarte ? SPIELE[spiel].karten : [null]);
export const listeVon = (spiel, karte) => (zaehlt(spiel).jeKarte ? `${spiel}:${karte}` : spiel);
export const gueltig = (spiel, karte, w) => {
  if (typeof spiel !== 'string' || !Object.hasOwn(SPIELE, spiel) || karte === 'uebung') return false;
  const r = zaehlt(spiel);
  return (!r.jeKarte || SPIELE[spiel].karten.includes(karte)) && Number.isFinite(w) && w >= r.von && w <= r.bis && (r.art === 'zeit' || Number.isInteger(w));
};
/* Ergebnis von Platz i oder null. sieger fehlt, wenn jemand mitten im Spiel geht: Dann zählt nur, was er schon geschafft hat. */
export function ergebnis(spiel, karte, s, i, sieger) {
  let w = zaehlt(spiel).wert(s, i, sieger);
  if (zaehlt(spiel).art === 'zeit' && Number.isFinite(w)) w = Math.round(w * 10) / 10;
  return gueltig(spiel, karte, w) ? w : null;
}
export function wertText(spiel, w) {
  const r = zaehlt(spiel);
  if (r.art !== 'zeit') return `${w} ${r.wort[w === 1 ? 0 : 1]}`;
  const z = Math.round(w * 10);
  return `${Math.floor(z / 600)}:${String(Math.floor(z / 10) % 60).padStart(2, '0')},${z % 10}`;
}
