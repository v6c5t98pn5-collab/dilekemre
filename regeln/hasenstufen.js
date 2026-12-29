/* Hasen retten: Erfahrung und Stufen der Spielfiguren. Gilt auf dem Server und im Browser.
   Das Handy merkt sich die Erfahrung je Figur (spiele/hasenstufe.js) und meldet sie beim Beitreten; hier wird sie geprüft und begrenzt. */
export const STUFEN = 20;
/* Erfahrung, die man für Stufe n insgesamt braucht */
export const epAb = n => { n = Math.max(1, Math.min(STUFEN, n)) - 1; return 130 * n + 38 * n * (n - 1); };
export const EPMAX = epAb(STUFEN);
/* Macht aus jeder Eingabe eine gültige Erfahrung */
export const epGut = x => (Number.isFinite(x) && x > 0 ? Math.min(EPMAX, Math.floor(x)) : 0);
export function stufeVon(ep) { ep = epGut(ep); let n = 1; while (n < STUFEN && ep >= epAb(n + 1)) n++; return n; }
/* Vorteile einer Stufe: jede bringt etwas mehr von allem */
export const boni = n => ({ leben: 3 * (n - 1), schaden: 1 + 0.02 * (n - 1), tempo: 1 + 0.005 * (n - 1), laden: 1 + 0.015 * (n - 1), punkte: n >= 17 ? 900 : n >= 13 ? 600 : n >= 7 ? 350 : n >= 3 ? 150 : 0, waffe: n >= 10, extra: n >= 20 });
/* Besondere Belohnungen. rand = Leuchtrand um die Figur */
export const EXTRAS = {
  3: ['150 Punkte zum Start'], 5: ['Titel „Hasenhüter“ und Leuchtrand in Bronze'], 7: ['350 Punkte zum Start'], 10: ['Titel „Wolfsjäger“, silberner Rand', 'Du startest mit deiner ersten Waffe'], 13: ['600 Punkte zum Start'],
  15: ['Titel „Rudelschreck“, goldener Rand'], 17: ['900 Punkte zum Start'], 20: ['Titel „Legende“, roter Flammenrand', 'Du startest mit einer Sonderwaffe']
};
export const RANG = [[20, 'Legende', '#ff3b4e'], [15, 'Rudelschreck', '#ffc933'], [10, 'Wolfsjäger', '#d5e4f5'], [5, 'Hasenhüter', '#e0915a']];
export const rang = n => RANG.find(q => n >= q[0]) || null;
/* Was die nächste besondere Stufe bringt: [Stufe, Texte] */
export const naechstes = n => { for (let k = n + 1; k <= STUFEN; k++) if (EXTRAS[k]) return [k, EXTRAS[k]]; return null; };

/* Wofür es Erfahrung gibt */
export const EP = { hase: 4, gold: 12, klein: 5, mittel: 7, gross: 12, frost: 8, schatten: 11, alpha: 22, klon: 5, rabe: 12, rudel: 25, gundi: 180, phase: [0, 90, 120, 150, 200], sirto: 600 };
