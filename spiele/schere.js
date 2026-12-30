import { figur } from '../figuren.js';
import { HAND } from './bilder.js';
const N = ['Schere', 'Stein', 'Papier'], svg = i => `<svg viewBox="0 0 100 100" role="img" aria-label="${N[i]}">${HAND[i]}</svg>`;
export default function (feld, api) {
  const tv = !!api.tv, ich = tv ? 0 : api.ich, er = 1 - ich, f = i => api.raum().plaetze[i];
  feld.innerHTML = `<div class="brettspiel"><div class="ansage"></div><div class="ssp">${[ich, er].map(i => `<div><div class="hnd"></div>${figur(f(i).fig, '', f(i).aus)}</div>`).join('')}</div><div class="wahl" ${tv ? 'hidden' : ''}>${[0, 1, 2].map(i => `<button data-w="${i}" aria-pressed="false">${svg(i)}${N[i]}</button>`).join('')}</div></div>`;
  const a = feld.querySelector('.ansage'), [hi, he] = feld.querySelectorAll('.hnd'), w = feld.querySelector('.wahl');
  let runde = 0;
  w.onclick = e => { const b = e.target.closest('button'); if (b) { api.ton('zieh'); api.zug({ w: +b.dataset.w }); } };
  return {
    neu(v) {
      for (const [h, i] of [[hi, ich], [he, er]]) { h.innerHTML = v.w[i] !== null ? svg(v.w[i]) : v.fertig[i] ? '✓' : '?'; h.classList.toggle('gew', v.gew === i); }
      [...w.children].forEach((b, i) => { b.disabled = v.w[ich] !== null; b.setAttribute('aria-pressed', v.w[ich] === i); });
      if (v.zeig && runde !== v.runde) { runde = v.runde; api.ton(tv ? (v.gew === null ? 'legen' : 'paar') : v.gew === ich ? 'paar' : v.gew === er ? 'schlag' : 'legen'); }
      a.textContent = v.zeig ? (v.gew === null ? 'Unentschieden' : v.gew === ich && !tv ? 'Punkt für dich!' : `Punkt für ${api.name(v.gew)}`) : tv ? `Runde ${v.runde}: Wählt auf euren Handys` : v.w[ich] === null ? `Runde ${v.runde}: Was nimmst du?` : `${api.name(er)} überlegt …`;
    },
    leiste: v => v.pkt.map((p, i) => ({ text: `${p} von 3 Punkten`, an: !v.zeig && !v.fertig[i] }))
  };
}
