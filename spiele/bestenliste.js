/* Bestenlisten im Browser: anzeigen, eigene Ergebnisse gegen den Computer nachmelden, Rekord am Spielende */
import { SPIELE } from '../regeln/alle.js';
import { listen, wertText, zaehlt } from '../regeln/rekorde.js';
export const POKAL = '<svg class="pokal" viewBox="0 0 48 40" aria-hidden="true"><path d="M12 7H5c0 8 3 12 9 13M36 7h7c0 8-3 12-9 13" fill="none" stroke="#ffb01f" stroke-width="3.500" stroke-linecap="round"/><path d="M11 3h26v10c0 9-6 14-13 14S11 22 11 13z" fill="#ffd33d"/><path d="M21 26h6v6h-6z" fill="#ffb01f"/><rect x="14" y="31" width="20" height="6" rx="2" fill="#ffd33d"/><path d="M17 7v6c0 4 1 6 3 8" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".8"/></svg>';

/* h: { info, reihe, kopf, esc, zeige, schliess, mapName, online(), senden(m), lager } */
export function bestenlisten(h) {
  let offen = null, meldung = null; // offen: { i, spiel, karte, zurueck }
  const wartend = () => { try { const l = JSON.parse(h.lager.get('offen')); return Array.isArray(l) ? l : []; } catch { return []; } };
  const merke = l => h.lager.set('offen', JSON.stringify(l.slice(-40)));

  /* Liegt noch etwas vom Spielen ohne Internet herum? */
  function nachreichen() { if (h.online()) for (const e of wartend()) h.senden({ t: 'ergebnis', ...e }); }
  function melden(fig, spiel, karte, w) {
    merke([...wartend(), { nr: Math.random().toString(36).slice(2, 12).padEnd(8, '0'), fig, spiel, karte, w }]);
    if (h.online()) nachreichen(); else { meldung = { offline: true }; amEnde(); }
  }

  const titel = (spiel, karte) => h.info[spiel].name + (karte ? ` · ${h.mapName(SPIELE[spiel], karte)}` : '');
  const zeile = z => `<li class="${z.ich ? 'ich' : ''}"><b class="p p${z.p}">${z.p}</b>${h.kopf(z.fig, z.aus)}<span>${h.esc(z.name)}${z.ich ? ' <i>Du</i>' : ''}</span><strong>${wertText(offen.spiel, z.w)}</strong></li>`;
  function oeffne(spiel = null, karte = null, zurueck = null) {
    const i = h.zeige('<h2>Bestenlisten</h2><div class="rekspiele" role="group" aria-label="Spiel"></div><div class="rekliste" aria-live="polite"></div><button class="knopf" id="rZu"></button>', () => { if (!document.getElementById('blatt').open) offen = null; }); // das Schließen-Ereignis des vorigen Blatts kommt verspätet
    offen = { i, spiel, karte, zurueck };
    i.querySelector('.rekspiele').innerHTML = `<button data-s="">Alle Spiele</button>${h.reihe.map(k => `<button data-s="${k}">${h.info[k].name}</button>`).join('')}`;
    for (const b of i.querySelectorAll('[data-s]')) b.onclick = () => waehle(b.dataset.s || null);
    const zu = i.querySelector('#rZu'); zu.textContent = zurueck ? 'Zurück' : 'Schließen'; zu.onclick = () => { h.schliess(); zurueck?.(); };
    waehle(spiel, karte);
  }
  function waehle(spiel, karte) {
    Object.assign(offen, { spiel, karte: spiel ? (listen(spiel).includes(karte) ? karte : listen(spiel)[0]) : null });
    for (const b of offen.i.querySelectorAll('[data-s]')) { const an = b.dataset.s === (spiel || ''); b.setAttribute('aria-pressed', an); if (an) { const r = b.parentElement; r.scrollLeft = b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; } }
    offen.i.querySelector('.rekliste').innerHTML = `<p>${h.online() ? 'Wird geladen …' : 'Die Bestenlisten brauchen Internet. Gerade ist keine Verbindung da.'}</p>`;
    h.senden(spiel ? { t: 'rekorde', spiel, karte: offen.karte } : { t: 'rekorde' });
  }
  function zeigen(m) {
    if (!offen) return;
    const box = offen.i.querySelector('.rekliste');
    if (m.alle) {
      if (offen.spiel) return;
      const nach = new Map(m.alle.map(z => [z.spiel + z.karte, z]));
      box.innerHTML = `<ul class="rekalle">${h.reihe.flatMap(k => listen(k).map(x => nach.get(k + x)).filter(Boolean)).map(z => `<li><button data-l="${z.spiel}" data-m="${z.karte || ''}"><span><b>${titel(z.spiel, z.karte)}</b><small>${z.erster ? `${h.esc(z.erster.name)}: ${wertText(z.spiel, z.erster.w)}` : 'Noch kein Rekord'}${z.ich && z.ich.p > 1 ? `<br>Du: ${wertText(z.spiel, z.ich.w)}, Platz ${z.ich.p}` : ''}</small></span>${z.erster ? h.kopf(z.erster.fig, z.erster.aus) : ''}</button></li>`).join('')}</ul>`;
      for (const b of box.querySelectorAll('[data-l]')) b.onclick = () => waehle(b.dataset.l, b.dataset.m);
      return;
    }
    if (m.spiel !== offen.spiel || m.karte !== offen.karte) return; // inzwischen etwas anderes gewählt
    const { art } = zaehlt(m.spiel), l = listen(m.spiel);
    box.innerHTML = `${l.length > 1 ? `<div class="rekspiele karten">${l.map(k => `<button data-m="${k}" aria-pressed="${k === m.karte}">${h.mapName(SPIELE[m.spiel], k)}</button>`).join('')}</div>` : ''}
    <p>${art === 'zeit' ? (m.spiel === 'boss' ? 'Am schnellsten besiegt' : 'Am schnellsten entkommen') : art === 'siege' ? 'Die meisten Siege' : art === 'tief' ? 'Mit den wenigsten Schlägen' : m.spiel === 'hasen' ? 'Die meisten Hasen in einem Spiel' : 'Am weitesten gekommen'}</p>
    ${m.l.length ? `<ol class="rekplaetze">${m.l.map(zeile).join('')}${m.ich && m.ich.p > m.l.length ? zeile(m.ich) : ''}</ol>` : '<p class="leer">Noch kein Rekord. Hol dir den ersten!</p>'}`;
    for (const b of box.querySelectorAll('[data-m]')) b.onclick = () => waehle(m.spiel, b.dataset.m);
  }

  /* Knopf auf dem Schlussbild; die Meldung vom Server kann davor oder danach kommen */
  const text = () => (!meldung ? 'Bestenliste' : meldung.offline ? 'Wird eingetragen, sobald du online bist' : zaehlt(meldung.spiel).art === 'siege' ? `${wertText(meldung.spiel, meldung.best)}, Platz ${meldung.platz}`
    : meldung.neu ? `${meldung.platz === 1 ? 'Neuer Rekord' : 'Deine Bestleistung'}: ${wertText(meldung.spiel, meldung.best)}, Platz ${meldung.platz}` : `Dein Rekord: ${wertText(meldung.spiel, meldung.best)}, Platz ${meldung.platz}`);
  function amEnde() { const b = document.getElementById('eRek'); if (!b) return; b.classList.toggle('neu', !!meldung?.neu); b.querySelector('span').textContent = text(); }
  return {
    oeffne, melden, nachreichen, amEnde,
    neueRunde() { meldung = null; },
    empfang(m) {
      if (m.t === 'rekorde') zeigen(m);
      if (m.t === 'gebucht') merke(wartend().filter(e => e.nr !== m.nr));
      if (m.t === 'rekord') { meldung = m; amEnde(); }
    }
  };
}
