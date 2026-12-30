export default function (feld, api) {
  let alt = -1, dranAlt;
  feld.innerHTML = `<div class="brettspiel"><div class="ansage"></div><div class="v4">${[0, 1, 2, 3, 4, 5, 6].map(c => `<button data-c="${c}" aria-label="Spalte ${c + 1}">${'<div class="loch"></div>'.repeat(6)}</button>`).join('')}</div></div>`;
  const brett = feld.querySelector('.v4'), ansage = feld.querySelector('.ansage');
  brett.onclick = e => { const s = e.target.closest('button'); if (s) api.zug({ c: +s.dataset.c }); };
  return {
    neu(v) {
      v.f.forEach((f, x) => {
        const z = brett.children[x % 7].children[Math.floor(x / 7)];
        if ((f === null) === !z.childElementCount && z.dataset.f === String(f)) { z.classList.toggle('sieg', !!v.linie?.includes(x)); return; }
        z.dataset.f = f; z.className = 'loch' + (x === v.letzt ? ' neu' : ''); z.innerHTML = f === null ? '' : `<span class="chip" style="--sf:${api.farbe(f)}">${api.kopf(api.raum().plaetze[f].fig, api.raum().plaetze[f].aus)}</span>`;
        z.classList.toggle('sieg', !!v.linie?.includes(x));
      });
      if (v.letzt !== null && v.letzt !== alt) api.ton('legen');
      alt = v.letzt; if (v.dran === api.ich && dranAlt !== api.ich) api.ton('dran'); dranAlt = v.dran;
      ansage.textContent = v.aus ? '' : v.dran === api.ich ? 'Du bist dran: Tippe auf eine Spalte' : `${api.name(v.dran)} überlegt …`;
    },
    leiste: v => [0, 1].map(i => ({ text: v.dran === i && !v.aus ? 'ist dran' : '', an: v.dran === i }))
  };
}
