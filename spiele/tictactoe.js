export default function (feld, api) {
  let n = 0;
  feld.innerHTML = `<div class="brettspiel"><div class="ansage"></div><div class="ttt">${[...Array(9)].map((_, x) => `<button data-x="${x}" aria-label="Feld ${x + 1}"></button>`).join('')}</div></div>`;
  const b = feld.querySelector('.ttt'), ansage = feld.querySelector('.ansage');
  b.onclick = e => { const z = e.target.closest('button'); if (z) api.zug({ x: +z.dataset.x }); };
  return {
    neu(v) {
      v.f.forEach((f, x) => {
        const z = b.children[x];
        if (z.dataset.f !== String(f)) { z.dataset.f = f; z.innerHTML = f === null ? '' : `<span class="chip" style="--sf:${api.farbe(f)}">${api.kopf(api.raum().plaetze[f].fig, api.raum().plaetze[f].aus)}</span>`; }
        z.classList.toggle('sieg', !!v.linie?.includes(x));
      });
      const m = v.f.filter(f => f !== null).length; if (m > n) api.ton('legen'); n = m;
      ansage.textContent = v.linie ? `Runde für ${api.name(v.f[v.linie[0]]).replace('Du', 'dich')}!` : v.pause ? 'Unentschieden, neue Runde' : v.dran === api.ich ? 'Du bist dran' : `${api.name(v.dran)} ist dran`;
    },
    leiste: v => v.pkt.map((p, i) => ({ text: `${p} von 3 Runden`, an: v.dran === i && !v.pause }))
  };
}
