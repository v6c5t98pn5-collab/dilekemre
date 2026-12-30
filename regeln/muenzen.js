/* Münzen: wie viele es wofür gibt. Läuft auf dem Server; der Browser zeigt damit nur an.
   je = so viel ist eine Münze aus dem Spiel wert, hoechst = höchstens so viele zählen je Runde, sek = Sekunden, die eine Münze mindestens dauert. */
export const MUENZEN = {
  huepf: { je: 4, hoechst: 30, sek: 1.5, anzahl: (s, i) => s.sp[i].mu },
  flug: { je: 2, hoechst: 50, sek: 1, anzahl: (s, i) => s.mu[i] }
};
export const SIEG = { menschen: 10, computer: 3 }; // kleiner Bonus für den Sieg
export const TAG = { alles: 1500, computer: 800 }; // so viel zählt höchstens an einem Tag, davon gegen den Computer
export const gibtMuenzen = spiel => typeof spiel === 'string' && Object.hasOwn(MUENZEN, spiel);
/* n gesammelte Münzen in dauer Sekunden: so viel kommt aufs Konto */
export function lohn(spiel, n, dauer, sieg = 0) {
  if (!gibtMuenzen(spiel) || !Number.isInteger(n) || n < 0 || !(dauer >= 0)) return 0;
  const m = MUENZEN[spiel], zahl = Math.min(n, m.hoechst, Math.floor(dauer / m.sek));
  return zahl * m.je + (sieg && dauer >= 20 ? sieg : 0);
}
