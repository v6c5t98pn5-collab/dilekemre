import { FELD, SICHER, sicher } from '../regeln/mensch.js';
import { bildnis } from './bildnis.js';
const gesicht = p => bildnis('frei', p.fig, p.aus || '', 'href');
const dreh = ([x, y], n) => { for (; n > 0; n--) [x, y] = [10 - y, x]; return [x, y]; };
const VIERTEL = [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0], [5, 0]];
const WEG = [0, 1, 2, 3].flatMap(f => VIERTEL.map(p => dreh(p, f)));
const HAUS = [[0, 0], [1, 0], [0, 1], [1, 1]];
const F = ['#ff4d5e', '#3d9bff', '#ffc21a', '#3fcf70'];
const ort = (f, p, k) => (p < 0 ? dreh(HAUS[k], f) : p < 40 ? WEG[FELD(f, p)] : dreh([p - 39, 5], f));
// Sicherheitsfeld i: Richtung vom Weg weg. Dorthin ist es breiter, damit zwei Figuren Platz haben.
const AUSSEN = [[-1, 0], [0, -1], [1, 0], [0, 1]];
const SCHILD = '<path d="M0-.36C.1-.27.2-.24.31-.24V.02C.31.2.17.32 0 .4-.17.32-.31.2-.31.02V-.24C-.2-.24-.1-.27 0-.36Z" fill="#fff"/><path d="M-.15.02-.04.14.16-.1" fill="none" stroke="#6a3fe0" stroke-width=".09" stroke-linecap="round" stroke-linejoin="round"/>';
const AUGEN = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
export default function (feld, api) {
  let v, nr = null, altLog = '', altDran;
  const kreis = ([x, y], f, r = 0.4, s = '#0008') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width=".05"/>`;
  let b = [0, 1, 2, 3].map(f => { const [x, y] = dreh([0.5, 0.5], f); return `<rect x="${x - 1.03}" y="${y - 1.03}" width="2.06" height="2.06" rx=".55" fill="${F[f]}38" stroke="${F[f]}" stroke-width=".07"/>`; }).join('') + '<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z" fill="#fff" transform="translate(4.65 4.66) scale(.029)"/>';
  WEG.forEach((p, i) => { if (!sicher(i)) b += kreis(p, i % 10 ? '#f1f0f8' : F[i / 10], 0.43); });
  SICHER.forEach((i, n) => {
    const [x, y] = WEG[i], [ax, ay] = AUSSEN[n], bx = ax ? 1.34 : 0.98, by = ay ? 1.34 : 0.98;
    b += `<g class="sicher" transform="translate(${x + ax * 0.18} ${y + ay * 0.18})"><rect x="${-bx / 2}" y="${-by / 2}" width="${bx}" height="${by}" rx=".32" fill="#6a3fe0" stroke="#d9ccff" stroke-width=".07"/><g class="schild">${SCHILD}</g></g>`;
  });
  for (let f = 0; f < 4; f++) { for (const h of HAUS) b += kreis(dreh(h, f), F[f] + '55', 0.43, F[f]); for (let k = 1; k < 5; k++) b += kreis(dreh([k, 5], f), F[f] + '66', 0.38, F[f]); }
  feld.innerHTML = `<div class="brettspiel mensch"><div class="ansage"></div><svg class="brett" viewBox="-.6 -.6 11.2 11.2">${b}<g id="fig"></g></svg><button class="wuerfel" aria-label="Würfeln">${'<i></i>'.repeat(9)}</button></div>`;
  const ansage = feld.querySelector('.ansage'), g = feld.querySelector('#fig'), w = feld.querySelector('.wuerfel'), svg = feld.querySelector('.brett');
  if (api.tv) w.setAttribute('tabindex', -1);
  w.onclick = () => { if (api.tv) return; if (v.dran !== api.ich) return api.hinweis('Du bist noch nicht dran.'); api.zug({ tu: 'wurf' }); };
  // Großzügig tippen: Es zählt die nächste Figur, die ziehen darf, außer eine andere steht näher am Finger.
  const orte = new Map();
  svg.onclick = e => {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const nah = [...orte].map(([f, o]) => ({ f, feld: o.feld, d: Math.hypot(o.x - q.x, o.y - q.y) })).sort((a, b) => a.d - b.d), z = nah.find(o => o.f.classList.contains('kann'));
    if (z && z.d < 0.85 && (z === nah[0] || z.feld === nah[0].feld)) api.zug({ tu: 'zieh', k: +z.f.dataset.k });
  };
  function neu(n) {
    v = n;
    if (!g.childElementCount) {
      g.innerHTML = v.fig.map((f, i) => f.map((_, k) => `<g class="fig" data-i="${i}" data-k="${k}"><circle class="ring" r=".48" fill="${F[v.farben[i]]}" stroke="#fff" stroke-width=".06"/><image ${gesicht(api.raum().plaetze[i])} x="-.47" y="-.54" width=".94" height=".94"/></g>`).join('')).join('');
    }
    const belegt = new Set(v.fig.flatMap((f, i) => f.map(p => (p >= 0 && p < 40 ? FELD(v.farben[i], p) : -1))));
    svg.querySelectorAll('.schild').forEach((s, i) => s.classList.toggle('weg', belegt.has(SICHER[i])));
    for (const f of g.children) {
      const i = +f.dataset.i, k = +f.dataset.k, p = v.fig[i][k], platz = p >= 0 && p < 40 ? FELD(v.farben[i], p) : -1;
      let [x, y] = ort(v.farben[i], p, k), gr = 1;
      if (sicher(platz)) { // zu zweit: kleiner und nebeneinander
        const paar = [...g.children].filter(h => { const j = +h.dataset.i, r = v.fig[j][h.dataset.k]; return r >= 0 && r < 40 && FELD(v.farben[j], r) === platz; });
        if (paar.length > 1) { const [ax, ay] = AUSSEN[SICHER.indexOf(platz)], a = paar.indexOf(f) ? -0.14 : 0.5; x += ax * a; y += ay * a; gr = 0.74; }
      }
      orte.set(f, { x, y, feld: `${x},${y}` });
      f.style.transform = `translate(${x}px,${y}px) scale(${gr})`; f.classList.toggle('kann', i === api.ich && v.kann.includes(k));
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
    else if (v.sicher >= 0 && v.sicher !== null) t = `${api.name(v.sicher)} ${v.sicher === api.ich ? 'stehst' : 'steht'} sicher! ${t}`;
    altLog = log; ansage.textContent = t;
  }
  return { neu, leiste: v => v.fig.map((f, i) => ({ text: `${f.filter(p => p >= 40).length}/4 im Ziel`, an: v.dran === i, farbe: F[v.farben[i]] })) };
}
