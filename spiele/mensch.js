import { FELD } from '../regeln/mensch.js';
import { kopfFrei } from '../figuren.js';
const dreh = ([x, y], n) => { for (; n > 0; n--) [x, y] = [10 - y, x]; return [x, y]; };
const VIERTEL = [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0], [5, 0]];
const WEG = [0, 1, 2, 3].flatMap(f => VIERTEL.map(p => dreh(p, f)));
const HAUS = [[0, 0], [1, 0], [0, 1], [1, 1]];
const F = ['#ff4d5e', '#3d9bff', '#ffc21a', '#3fcf70'];
const ort = (f, p, k) => (p < 0 ? dreh(HAUS[k], f) : p < 40 ? WEG[FELD(f, p)] : dreh([p - 39, 5], f));
const AUGEN = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
export default function (feld, api) {
  let v, nr = null, altLog = '', altDran;
  const kreis = ([x, y], f, r = 0.4, s = '#0008') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width=".05"/>`;
  let b = [0, 1, 2, 3].map(f => { const [x, y] = dreh([0.5, 0.5], f); return `<rect x="${x - 1.12}" y="${y - 1.12}" width="2.24" height="2.24" rx=".55" fill="${F[f]}38" stroke="${F[f]}" stroke-width=".07"/>`; }).join('') + '<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z" fill="#fff" transform="translate(4.65 4.66) scale(.029)"/>';
  WEG.forEach((p, i) => { b += kreis(p, i % 10 ? '#f1f0f8' : F[i / 10]); });
  for (let f = 0; f < 4; f++) { for (const h of HAUS) b += kreis(dreh(h, f), F[f] + '55', 0.42, F[f]); for (let k = 1; k < 5; k++) b += kreis(dreh([k, 5], f), F[f] + '66', 0.36, F[f]); }
  feld.innerHTML = `<div class="brettspiel mensch"><div class="ansage"></div><svg class="brett" viewBox="-.7 -.7 11.4 11.4">${b}<g id="fig"></g></svg><button class="wuerfel" aria-label="Würfeln">${'<i></i>'.repeat(9)}</button></div>`;
  const ansage = feld.querySelector('.ansage'), g = feld.querySelector('#fig'), w = feld.querySelector('.wuerfel');
  w.onclick = () => { if (v.dran !== api.ich) return api.hinweis('Du bist noch nicht dran.'); api.zug({ tu: 'wurf' }); };
  function neu(n) {
    v = n;
    if (!g.childElementCount) {
      g.innerHTML = v.fig.map((f, i) => f.map((_, k) => `<g class="fig" data-i="${i}" data-k="${k}"><circle class="ring" r=".47" fill="${F[v.farben[i]]}" stroke="#fff" stroke-width=".06"/><image href="${kopfFrei(api.raum().plaetze[i].fig)}" x="-.45" y="-.52" width=".9" height=".9"/><circle r=".62" fill="transparent"/></g>`).join('')).join('');
      g.onclick = e => { const f = e.target.closest('.kann'); if (f) api.zug({ tu: 'zieh', k: +f.dataset.k }); };
    }
    for (const f of g.children) {
      const i = +f.dataset.i, k = +f.dataset.k, [x, y] = ort(v.farben[i], v.fig[i][k], k);
      f.style.transform = `translate(${x}px,${y}px)`; f.classList.toggle('kann', i === api.ich && v.kann.includes(k));
    }
    w.querySelectorAll('i').forEach((p, i) => p.classList.toggle('p', AUGEN[v.wurf].includes(i)));
    if (nr !== null && nr !== v.nr) { w.classList.remove('rollt'); void w.offsetWidth; w.classList.add('rollt'); api.ton('wurf'); }
    nr = v.nr;
    const dran = v.dran === api.ich, log = v.log ? JSON.stringify(v.log) : '';
    if (dran && altDran !== api.ich) api.ton('dran');
    altDran = v.dran;
    w.classList.toggle('bereit', dran && v.phase === 'wurf');
    let t = v.phase === 'zeig' ? (dran ? 'Du kannst nicht ziehen' : `${api.name(v.dran)} kann nicht ziehen`) : !dran ? `${api.name(v.dran)} ist dran` : v.phase === 'wurf' ? 'Tippe auf den Würfel' : 'Tippe auf eine Figur';
    if (v.log) { t = `${api.name(v.log.i)} ${v.log.i === api.ich ? 'wirfst' : 'wirft'} ${v.log.j === api.ich ? 'dich' : api.name(v.log.j)} raus! ${t}`; if (log !== altLog) api.ton('schlag'); }
    altLog = log; ansage.textContent = t;
  }
  return { neu, leiste: v => v.fig.map((f, i) => ({ text: `${f.filter(p => p >= 40).length}/4 im Ziel`, an: v.dran === i, farbe: F[v.farben[i]] })) };
}
