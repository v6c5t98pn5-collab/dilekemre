/* Magazin, Nachladen und Haltung für alle Spiele mit Waffen in Ich-Sicht. Gilt verbindlich auf dem Server;
   das Handy rechnet dasselbe voraus und gleicht sich danach ab.
   m.mag = Schuss im Magazin je Waffe, m.lad = { w, t } während des Nachladens, m.hal = Haltung (Summe aus HALTUNG) */
import { AUGE } from './karten.js';
export const HALTUNG = { duckt: 1, zielt: 2, rennt: 4 };
/* geduckt: Augen in 95 cm, Figur nur noch 64 % so hoch und damit ganz hinter Hecken und Kisten */
export const AUGE_DUCK = 0.95, DUCK = 0.64;
export const TEMPO = { gehen: 5.6, rennen: 7, zielen: 3, ducken: 2.9, beides: 2.3, rutschen: 8.6, rutschzeit: 0.6 };
export const augenhoehe = m => (m.hal & 1 ? AUGE_DUCK : AUGE), hoch = m => (m.hal & 1 ? DUCK : 1);
export const haltung = h => (Number.isInteger(h) && h >= 0 && h < 8 ? h : 0);
/* So viel früher darf ein Schuss ankommen, als der Server mit dem Nachladen fertig ist (schwankende Leitung) */
const SPIELRAUM = 0.25;
export const volleMagazine = W => ({ mag: W.map(w => w.magazin), lad: null, hal: 0 });

/* vorrat = Munition in der Tasche je Waffe; fehlt er, ist sie unbegrenzt */
export function ladeStart(m, W, w, vorrat) {
  if (!W[w] || m.tot > 0 || m.lad?.w === w || m.mag[w] >= W[w].magazin || vorrat && !vorrat[w]) return false;
  m.w = w; m.lad = { w, t: W[w].laden }; return true;
}
function fertig(m, W, vorrat) {
  const w = m.lad.w, n = Math.min(W[w].magazin - m.mag[w], vorrat ? vorrat[w] : 1e9);
  m.mag[w] += n; if (vorrat) vorrat[w] -= n; m.lad = null;
}
export function ladeTick(m, W, dt, vorrat) { if (m.lad && (m.lad.t -= dt) <= 0) fertig(m, W, vorrat); }
/* Nimmt eine Patrone aus dem Magazin. false = es wird noch geladen oder ist leer; das letzte Mal lädt von selbst nach. */
export function patrone(m, W, w, vorrat) {
  if (m.lad && m.lad.w !== w) m.lad = null;
  if (m.lad) { if (m.lad.t > SPIELRAUM) return false; fertig(m, W, vorrat); }
  if (m.mag[w] <= 0) { ladeStart(m, W, w, vorrat); return false; }
  if (!--m.mag[w]) ladeStart(m, W, w, vorrat);
  return true;
}
/* Schussfolge: kommen Schüsse gebündelt an, zählt eine kurze Pause davor mit; auf Dauer geht es nie schneller als die Waffe */
export function takten(m, takt) { if (m.schuss > takt * 0.35) return false; m.schuss = Math.max(-0.15, m.schuss) + takt * 0.9; return true; }
