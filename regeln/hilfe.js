/* Gemeinsames für alle Spielregeln */
export class Regel extends Error {}
export const nein = text => { throw new Regel(text); };
export function mischen(a, rnd) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const wahl = (a, rnd = Math.random) => a[Math.floor(rnd() * a.length)];
export const ganz = (x, von, bis) => (Number.isInteger(x) && x >= von && x <= bis ? x : nein('Das geht nicht.'));
