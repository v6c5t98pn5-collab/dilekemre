import { FIG, kopf, vogel, VOEGEL } from '../figuren.js';
const S = (f, d) => `<svg viewBox="0 0 24 24"><path d="${d}" fill="${f}"/></svg>`;
const MOTIV = [...Object.keys(FIG).map(kopf), ...VOEGEL.map(a => `<span style="background:#5aa6dd;border-radius:22%;padding:8%;display:block">${vogel(a)}</span>`),
  S('#e5484d', 'M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z'), S('#f2b100', 'M12 1l3.300 7 7.700.9-5.700 5.200L18.900 22 12 18.200 5.100 22l1.600-7.900L1 8.900 8.700 8z'), S('#2fa65a', 'M12 23v-9C5 15 2 11 2 4c7 0 10 3 10 8 0-6 4-9 10-9 0 8-4 12-9 12v8z')];
const RUECK = '<svg class="rueckherz" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z"/></svg>';
export default function (feld, api) {
  let weg = 0;
  feld.innerHTML = `<div class="brettspiel"><div class="ansage"></div><div class="mem">${[...Array(24)].map((_, x) => `<button data-x="${x}" aria-label="Karte ${x + 1}">${RUECK}</button>`).join('')}</div></div>`;
  const b = feld.querySelector('.mem'), ansage = feld.querySelector('.ansage');
  b.onclick = e => { const z = e.target.closest('button'); if (z) api.zug({ x: +z.dataset.x }); };
  return {
    neu(v) {
      v.karten.forEach((k, x) => {
        const z = b.children[x], s = String(k);
        if ((z.dataset.k ?? 'null') !== s) { z.dataset.k = s; z.innerHTML = k === null ? RUECK : MOTIV[k]; z.className = k === null ? '' : 'auf'; if (k !== null) api.ton('zieh'); }
        if (v.weg[x] !== null) { z.classList.add('weg'); z.style.setProperty('--sf', api.farbe(v.weg[x])); }
      });
      const w = v.weg.filter(x => x !== null).length; if (w > weg) api.ton('paar'); weg = w;
      ansage.textContent = v.zeig ? 'Kein Paar' : v.dran === api.ich ? (v.auf.length ? 'Und die zweite Karte?' : 'Du bist dran: Deck zwei Karten auf') : `${api.name(v.dran)} ist dran`;
    },
    leiste: v => v.pkt.map((p, i) => ({ text: p === 1 ? '1 Paar' : `${p} Paare`, an: v.dran === i }))
  };
}
