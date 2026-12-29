/* Hasen retten: Erfahrung auf diesem Handy merken und Stufen anzeigen (Figurenwahl, Lobby, im Spiel, am Ende). Regeln in regeln/hasenstufen.js */
import { FIG } from '../figuren.js';
import { STUFEN, epAb, epGut, naechstes, rang, stufeVon } from '../regeln/hasenstufen.js';
const NAME = 'dilekemre.hasen-ep';
function alle() { try { const g = JSON.parse(localStorage.getItem(NAME)); return g && typeof g === 'object' && !Array.isArray(g) ? g : {}; } catch { return {}; } }
/* Kaputte oder fehlende Werte zählen als 0 */
export const erfahrung = fig => { const g = alle(); return Object.hasOwn(g, fig) ? epGut(g[fig]) : 0; };
/* Nur nach oben: Dieselbe Zahl zweimal zu melden ändert nichts */
export function merkeErfahrung(fig, ep) { if (!FIG[fig]) return; ep = epGut(ep); if (ep <= erfahrung(fig)) return; try { localStorage.setItem(NAME, JSON.stringify({ ...alle(), [fig]: ep })); } catch { /* privater Modus */ } }
export const stufe = fig => stufeVon(erfahrung(fig));
/* Anteil bis zur nächsten Stufe */
export const anteil = ep => { const n = stufeVon(ep); return n >= STUFEN ? 1 : (epGut(ep) - epAb(n)) / (epAb(n + 1) - epAb(n)); };
const farbe = n => rang(n)?.[2] || '#7fd4ff';
/* Kleines Abzeichen mit der Stufe */
export const abzeichen = n => `<span class="stufe${n >= STUFEN ? ' voll' : ''}" style="--r:${farbe(n)}">Stufe ${n}</span>`;
export const titel = n => rang(n)?.[1] || '';
export const randfarbe = n => rang(n)?.[2] || '';
/* Kasten unter der Spielbeschreibung: Stufe der gewählten Figur und was als Nächstes kommt */
export function stufenkasten(fig) { const ep = erfahrung(fig), n = stufeVon(ep), t = titel(n); return `<div class="stufenkasten" style="--r:${farbe(n)}"><div><b>${FIG[fig].name}: Stufe ${n}</b><span>${t || `von ${STUFEN}`}</span></div>${balken(anteil(ep))}<small>${vorschau(n, ep)}</small></div>`; }
const balken = (a, von = null) => `<div class="epbalken"><i style="width:${Math.round(a * 100)}%"></i>${von === null ? '' : `<u style="width:${Math.round(von * 100)}%"></u>`}</div>`;
function vorschau(n, ep) { if (n >= STUFEN) return 'Höchste Stufe erreicht!'; const [k, l] = naechstes(n) || [n + 1, []]; return `Noch ${epAb(n + 1) - epGut(ep)} Erfahrung bis Stufe ${n + 1}. Auf Stufe ${k}: ${l.join('. ')}`; }
/* Übersicht am Ende einer Runde: m = eigener Spieler aus dem Stand */
export function uebersicht(m, fig) {
  if (!m || !Number.isFinite(m.ep)) return ''; const alt = epGut(m.ep0), neu = epGut(m.ep), a = stufeVon(alt), n = stufeVon(neu), auf = n - a;
  return `<div class="stufenkasten ende${auf ? ' auf' : ''}" style="--r:${farbe(n)}"><div><b>${FIG[fig]?.name || ''}: Stufe ${n}</b><span>${neu > alt ? `+${neu - alt} Erfahrung` : 'keine neue Erfahrung'}</span></div>${balken(anteil(neu), auf ? 0 : anteil(alt))}${auf ? `<strong>${auf > 1 ? `${auf} Stufen` : 'Eine Stufe'} aufgestiegen! Jetzt mehr Leben, Schaden und Tempo</strong>` : ''}<small>${vorschau(n, neu)}</small></div>`;
}
