import { passt } from '../regeln/uno.js';
const Z = {
  aus: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M6 18L18 6"/></svg>',
  dreh: '<svg viewBox="0 0 24 24"><path d="M7 20V6M3 10l4-5 4 5M17 4v14M13 14l4 5 4-5"/></svg>', wahl: '<svg viewBox="0 0 24 24"><path d="M12 3l2.700 5.800 6.300.7-4.700 4.300 1.300 6.200-5.600-3.200L6.400 20l1.300-6.200L3 9.500l6.300-.7z"/></svg>'
};
const FARBEN = ['Rot', 'Blau', 'Gelb', 'Grün'];
const name = k => (k.f < 4 ? FARBEN[k.f] + ' ' : '') + ({ aus: 'Aussetzen', dreh: 'Richtungswechsel', wahl: 'Farbwahl', '+4': 'Farbwahl plus 4', '+2': 'plus 2' }[k.w] || k.w);
const innen = k => `<u>${/^[\d+]/.test(k.w) ? k.w : ''}</u><b>${Z[k.w] || k.w}</b>`;
export default function (feld, api) {
  let v, uno = false, altOben = null, altDran = null, vorher = null, jetzt = null;
  feld.innerHTML = '<div class="uno"><div class="ansage" style="padding-top:10px"></div><div class="mitte"></div><div class="tasten"></div><div class="hand"></div></div>';
  const [ansage, mitte, tasten, hand] = feld.firstElementChild.children;
  const lege = (k, farbe) => { api.zug({ tu: 'legen', id: k.id, farbe, uno }); uno = false; };
  function spiele(k) {
    if (v.dran !== api.ich) return api.hinweis('Du bist noch nicht dran.');
    if (v.gezogen !== null && v.gezogen !== k.id) return api.hinweis('Leg die gezogene Karte oder tippe auf „Weiter“.');
    if (!passt(k, v)) return api.hinweis('Diese Karte passt nicht.');
    if (k.f < 4) return lege(k);
    const b = api.zeige(`<h2>Welche Farbe?</h2><div class="farbwahl">${FARBEN.map((f, i) => `<button class="k${i}" data-f="${i}">${f}</button>`).join('')}</div>`);
    for (const x of b.querySelectorAll('[data-f]')) x.onclick = () => { api.schliess(); lege(k, +x.dataset.f); };
  }
  function neu(n) {
    v = n;
    const dran = v.dran === api.ich, l = v.log;
    if (v.oben.id !== altOben) { if (altOben !== null) api.ton('legen'); }
    if (dran && altDran !== api.ich) api.ton('dran');
    altDran = v.dran;
    let t = dran ? (v.gezogen !== null ? 'Karte legen oder weiter?' : 'Du bist dran') : `${api.name(v.dran)} ist dran`;
    if (l) {
      const w = api.name(l.i), du = l.i === api.ich;
      if (l.tu === 'vergessen') t = `${w} ${du ? 'hast' : 'hat'} „Uno!“ vergessen: 2 Strafkarten. ${t}`;
      else if (l.uno) t = `${w}: Uno! ${t}`;
      else if (l.tu === 'zieht' && !du) t = `${w} zieht. ${t}`;
    }
    ansage.textContent = t;
    const passtWas = v.hand.some(k => passt(k, v)); feld.firstElementChild.className = `uno k${v.farbe}`; if (v.oben.id !== altOben) { vorher = jetzt; jetzt = v.oben; }
    mitte.innerHTML = `<button class="stapel ${dran && v.gezogen === null && !passtWas ? 'ruf' : ''}" aria-label="Karte ziehen"><div class="karte rueck"><b>Uno</b></div>Ziehen</button><div><div class="wurf">${vorher ? `<div class="karte alt k${vorher.f}">${innen(vorher)}</div>` : ''}<div class="karte k${v.oben.f} ${v.oben.id !== altOben ? 'oben' : ''}" role="img" aria-label="${name(v.oben)}">${innen(v.oben)}</div></div><div class="farbe k${v.farbe}">${FARBEN[v.farbe]}</div></div>`;
    altOben = v.oben.id;
    mitte.firstElementChild.onclick = () => { api.ton('zieh'); api.zug({ tu: 'ziehen' }); };
    const h = v.hand.slice().sort((a, b) => a.f - b.f || a.w.localeCompare(b.w));
    hand.className = `hand ${dran ? 'dran' : ''} ${h.length > 12 ? 'klein' : ''}`;
    hand.replaceChildren(...h.map(k => {
      const b = document.createElement('button');
      b.className = `karte k${k.f} ${passt(k, v) && (v.gezogen === null || v.gezogen === k.id) ? 'geht' : ''}`; b.innerHTML = innen(k); b.setAttribute('aria-label', name(k)); b.onclick = () => spiele(k);
      return b;
    }));
    if (h.length !== 2) uno = false;
    tasten.innerHTML = (h.length === 2 && dran ? `<button class="knopf gelb ${uno ? 'an' : ''}" id="uUno">${uno ? 'Uno gerufen!' : 'Uno!'}</button>` : '') + (dran && v.gezogen !== null ? '<button class="knopf" id="uWeiter">Weiter</button>' : '');
    const a = tasten.querySelector('#uUno'), w = tasten.querySelector('#uWeiter');
    if (a) a.onclick = () => { uno = !uno; a.classList.toggle('an', uno); a.textContent = uno ? 'Uno gerufen!' : 'Uno!'; };
    if (w) w.onclick = () => api.zug({ tu: 'weiter' });
  }
  return { neu, leiste: v => v.zahl.map((z, i) => ({ text: z === 1 ? '1 Karte!' : `${z} Karten`, an: v.dran === i })) };
}
