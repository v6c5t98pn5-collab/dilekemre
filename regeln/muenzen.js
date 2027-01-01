/* Münzen: wie viele es wofür gibt. Läuft auf dem Server; der Browser zeigt damit nur an.
   je = so viel ist eine Münze aus dem Spiel wert, hoechst = höchstens so viele zählen je Runde, sek = Sekunden, die eine Münze mindestens dauert, text = steht in der Hilfe.
   Woher die Zahl kommt: anzahl (Spiel zählt selbst) | streu (liegen auf der Map, streumuenzen.js) | vor und nach (für gute Züge).
   vor(s, i) schaut vor dem Zug hin, nach(s, i, z, vor) danach und liefert [[Platz, Münzen], …]. Beide lesen nur, Regeln und Sieger bleiben davon unberührt. */
const drei = (f, i) => { let n = 0; for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [a, b] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { if (r + a * 3 > 5 || c + b * 3 > 6 || c + b * 3 < 0) continue; const l = [0, 1, 2, 3].map(k => f[(r + a * k) * 7 + c + b * k]); if (l.filter(x => x === i).length === 3 && l.includes(null)) n++; } return n; }; // offene Dreier von i
const MAP = 'Auf der Map liegen Münzen. Lauf darüber, dann gehören sie dir.', feld = (s, i, p) => (s.farben[i] * 10 + p) % 40, zu = s => s.schuss.map((q, i) => (s.fl[i] || []).filter(b => Array.from({ length: b.l }, (_, k) => q[(b.y + (b.q ? 0 : k)) * 9 + b.x + (b.q ? k : 0)]).every(Boolean)).length);
export const MUENZEN = {
  golf: { je: 3, hoechst: 40, sek: 5, anzahl: (s, i) => s.sp[i].mu, text: 'Jede Bahn bringt Münzen, ein Birdie mehr und ein Hole-in-One am meisten.' },
  burgen: { je: 1, hoechst: 100, sek: 3, anzahl: (s, i) => s.sp[i].mu, text: 'Überall liegen Münzen, viele in den Kanälen.' },
  huepf: { je: 4, hoechst: 30, sek: 1.5, anzahl: (s, i) => s.sp[i].mu, text: 'Unterwegs liegen Münzen.' },
  flug: { je: 2, hoechst: 50, sek: 1, anzahl: (s, i) => s.mu[i], text: 'In vielen Lücken schwebt eine Münze.' },
  arena: { je: 2, hoechst: 25, sek: 4, streu: true, text: MAP },
  boss: { je: 2, hoechst: 25, sek: 4, streu: true, text: MAP },
  hasen: { je: 2, hoechst: 30, sek: 6, streu: true, text: MAP },
  brawl: { je: 2, hoechst: 25, sek: 4, streu: true, text: 'Über der Plattform schweben Münzen. Spring hindurch, dann gehören sie dir.' },
  uno: { je: 2, hoechst: 25, sek: 4, text: 'Münzen gibt es für jede gelegte Karte, extra fürs Kontern und für „Uno!“.', nach: (s, i, z) => (s.log?.i === i && s.log.tu === 'legt' ? [[i, 1 + (s.log.kontert ? 1 : 0) + (s.log.uno ? 2 : 0)]] : []) },
  mensch: { je: 1, hoechst: 60, sek: 5, text: 'Münzen gibt es fürs Herauskommen, Rauswerfen, für Schildfelder und für jede Figur im Ziel.', vor: (s, i) => [...s.fig[i]],
    nach(s, i, z, vor) { const k = vor.findIndex((p, q) => s.fig[i][q] !== p); if (k < 0) return []; const a = vor[k], b = s.fig[i][k]; return [[i, (a < 0 ? 1 : 0) + (a < 40 && b >= 40 ? 3 : 0) + (b < 40 && feld(s, i, b) % 10 === 5 ? 1 : 0) + (s.log?.i === i ? 2 : 0)]]; } },
  okey: { je: 2, hoechst: 30, sek: 12, text: 'Münzen gibt es für jede gespielte Runde, viel mehr für eine gewonnene, und fürs Zeigen der Gösterge.', vor: g => !!g.result,
    nach: (g, i, z, vor) => (z.do === 'show' ? [[i, 2]] : g.result && !vor ? g.seats.map((_, k) => [k, g.result.winner === k ? 6 : 2]) : []) },
  viergewinnt: { je: 4, hoechst: 10, sek: 5, text: 'Münzen gibt es für drei in einer Reihe und wenn du den anderen aufhältst.', vor: (s, i) => [drei(s.f, i), drei(s.f, 1 - i)],
    nach: (s, i, z, vor) => (s.linie ? [[i, 1]] : [[i, (drei(s.f, i) > vor[0] ? 1 : 0) + (drei(s.f, 1 - i) < vor[1] ? 1 : 0)]]) },
  tictactoe: { je: 3, hoechst: 10, sek: 4, text: 'Jede gewonnene Runde bringt zwei Münzen, ein Unentschieden jedem eine.', nach: (s, i) => (s.linie ? [[i, 2]] : s.pause ? [[0, 1], [1, 1]] : []) },
  memory: { je: 5, hoechst: 12, sek: 4, text: 'Jedes Paar bringt eine Münze.', vor: (s, i) => s.pkt[i], nach: (s, i, z, vor) => [[i, s.pkt[i] - vor]] },
  schiffe: { je: 2, hoechst: 22, sek: 2, text: 'Jeder Treffer bringt eine Münze, ein versenktes Schiff noch eine dazu.', vor: (s, i) => zu(s)[1 - i], nach: (s, i, z, vor) => (z.fl || !s.letzt?.t ? [] : [[i, 1 + zu(s)[1 - i] - vor]]) },
  schere: { je: 4, hoechst: 3, sek: 4, text: 'Jede gewonnene Runde bringt eine Münze.', nach: s => (s.zeig && s.gew !== null ? [[s.gew, 1]] : []) }
};
export const SIEG = { menschen: 10, computer: 3 }; // kleiner Bonus für den Sieg
export const TAG = { alles: Infinity, computer: Infinity }; // so viel zählt höchstens an einem Tag, davon gegen den Computer. Seit 31.12.2026 auf Emres Wunsch ohne Grenze; je Runde gilt weiter hoechst
export const gibtMuenzen = spiel => typeof spiel === 'string' && Object.hasOwn(MUENZEN, spiel);
/* n gesammelte Münzen in dauer Sekunden: so viel kommt aufs Konto */
export function lohn(spiel, n, dauer, sieg = 0) {
  if (!gibtMuenzen(spiel) || !Number.isInteger(n) || n < 0 || !(dauer >= 0)) return 0;
  const m = MUENZEN[spiel], zahl = Math.min(n, m.hoechst, Math.floor(dauer / m.sek));
  return zahl * m.je + (sieg && dauer >= 20 ? sieg : 0);
}
