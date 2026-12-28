import { N, felder, gueltig, zufall } from '../regeln/schiffe.js';
export default function (feld, api) {
  let fl = zufall(), v = null, gebaut = '', altLetzt = '', gesendet = false;
  const ich = api.ich, er = 1 - ich;
  function aufstellen() {
    feld.innerHTML = `<div class="brettspiel"><div class="ansage"></div><div class="see gross" id="meer"></div><div class="reihe" style="width:min(94cqw,440px)"><button class="knopf" id="misch">Neu mischen</button><button class="knopf haupt" id="fertig">Fertig</button></div></div>`;
    const m = feld.querySelector('#meer');
    const mal = () => { m.innerHTML = [...Array(N * N)].map((_, x) => { const k = fl.findIndex(s => felder(s).includes(x)); return `<i ${k >= 0 ? `class="s" style="background:${['#3d4c63', '#6a4a7c', '#35706b', '#8a5a34', '#59657a'][k]}"` : ''}></i>`; }).join(''); };
    let z = null;
    const bei = e => { const r = m.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * N), Math.floor((e.clientY - r.top) / r.height * N)]; };
    m.onpointerdown = e => {
      if (gesendet) return;
      const [x, y] = bei(e), k = fl.findIndex(s => felder(s).includes(y * N + x));
      if (k >= 0) { z = { k, dx: x - fl[k].x, dy: y - fl[k].y, weit: false }; m.setPointerCapture(e.pointerId); }
    };
    m.onpointermove = e => {
      if (!z) return;
      const [x, y] = bei(e), s = { ...fl[z.k], x: x - z.dx, y: y - z.dy };
      if (s.x === fl[z.k].x && s.y === fl[z.k].y) return;
      z.weit = true; const f = fl.map((a, i) => (i === z.k ? s : a));
      if (gueltig(f)) { fl = f; mal(); }
    };
    m.onpointerup = () => {
      if (z && !z.weit) {
        const s = fl[z.k];
        const geht = [0, -1, -2, -3, -4].map(d => ({ ...s, q: !s.q, [s.q ? 'y' : 'x']: s[s.q ? 'y' : 'x'] + d })).find(n => gueltig(fl.map((a, i) => (i === z.k ? n : a))));
        if (geht) { fl[z.k] = geht; mal(); } else api.hinweis('Hier ist kein Platz zum Drehen.');
      }
      z = null;
    };
    m.onpointercancel = () => { z = null; };
    feld.querySelector('#misch').onclick = () => { fl = zufall(); mal(); };
    feld.querySelector('#fertig').onclick = () => { gesendet = true; api.zug({ fl: fl.map(({ x, y, q }) => ({ x, y, q })) }); };
    mal();
  }
  function kampf() {
    const f = t => [...Array(N * N)].map((_, x) => `<${t} data-x="${x}"></${t}>`).join('');
    feld.innerHTML = `<div class="brettspiel"><div class="ansage"></div><div class="seen"><div class="see gross" id="er">${f('button')}</div><div class="neben"><div class="see klein-see" id="ich">${f('i')}</div><p>Oben schießt du. Hier siehst du deine Schiffe.</p></div></div></div>`;
    feld.querySelector('#er').onclick = e => { const b = e.target.closest('button'); if (b) api.zug({ x: +b.dataset.x }); };
  }
  function male(id, g, schiffe) {
    const s = new Set((schiffe || []).flatMap(felder)), w = new Set(v.versenkt[g].flatMap(felder));
    [...feld.querySelector(id).children].forEach((z, x) => {
      const t = v.schuss[g][x]; z.className = [s.has(x) && 's', t === 1 && 'w', t === 2 && 't', w.has(x) && 'v', v.letzt?.x === x && v.letzt.i === 1 - g && 'letzt'].filter(Boolean).join(' ');
      if (id === '#er') z.setAttribute('aria-label', `Feld ${x % N + 1}/${Math.floor(x / N) + 1}${t ? (t === 2 ? ', Treffer' : ', Wasser') : ''}`);
    });
  }
  return {
    neu(n) {
      v = n;
      const phase = v.bereit.includes(false) ? 'auf' : 'kampf';
      if (phase !== gebaut) { gebaut = phase; if (v.ich) fl = v.ich; (phase === 'auf' ? aufstellen : kampf)(); }
      const a = feld.querySelector('.ansage');
      if (phase === 'auf') {
        a.textContent = v.bereit[ich] ? `${api.name(er)} stellt noch auf …` : 'Schiffe ziehen, Antippen dreht';
        feld.querySelectorAll('.knopf').forEach(b => { b.disabled = v.bereit[ich]; }); gesendet = v.bereit[ich];
        return;
      }
      male('#er', er, v.rest?.[er]); male('#ich', ich, v.ich);
      const l = JSON.stringify(v.letzt); if (l !== altLetzt && v.letzt) api.ton(v.letzt.t ? 'boom' : 'wasser'); altLetzt = l;
      a.textContent = v.dran === ich ? (v.letzt?.i === ich && v.letzt.t ? 'Treffer! Noch ein Schuss' : 'Du bist dran: Schieß!') : `${api.name(er)} zielt …`;
    },
    leiste: v => [0, 1].map(i => ({ text: v.bereit.includes(false) ? (v.bereit[i] ? 'bereit' : 'stellt auf') : `${5 - v.versenkt[i].length} Schiffe übrig`, an: v.bereit.includes(false) ? !v.bereit[i] : v.dran === i }))
  };
}
