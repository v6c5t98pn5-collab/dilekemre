/* Was die Startseite über den eigenen Vogel weiß: letzter Stand, weitergerechnet bis jetzt */
import { ARTEN, stufe, werte } from '../regeln/vogel.js';
export function kurzsatz(text) {
  let b = null; try { b = JSON.parse(text); } catch { /* noch keiner */ } if (!b || !Object.hasOwn(ARTEN, b.art) || !Array.isArray(b.w)) return { art: 'yumus', name: 'Mein Vogel', satz: 'Kümmere dich um Pamuk, Yumuş oder Şeker' };
  const w = werte(b, Date.now()), i = w.indexOf(Math.min(...w)), n = ARTEN[b.art][0]; return { art: b.art, name: n, satz: b.s ? (w[2] >= 98 ? 'ist ausgeschlafen' : 'schläft gerade') : w[i] < 42 ? ['hat Hunger', 'möchte spielen', 'ist müde', 'braucht ein Bad'][i] : `Level ${stufe(b.ep)} · alles gut` };
}
