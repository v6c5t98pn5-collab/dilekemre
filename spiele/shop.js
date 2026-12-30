/* Der Shop: große Figur zum Anprobieren, Teile zum Kaufen und Anziehen. Was etwas kostet und wem es gehört, entscheidet der Server. */
import { FIG, LICHT } from '../figuren.js';
import { FARBE_VON, FEST, REITER, STELLEN, STUFEN, UNTER_OUTFIT, VORRAT, ding, lies, schreib, seltenheit } from '../regeln/shop.js';
import { MUENZE, zahl } from './muenzen.js';

const TABS = [REITER[0], REITER[1], REITER[2], ['Legendär', ['*']], ...REITER.slice(3)], NURNEU = ['an', 'be'], TEUER = 5; // bei Outfits und Begleitern gibt es kein Original, nur „Ohne“
const FARBIG = ['hf', 'st', 'ha', 'au', 'fa'], HINTEN = ['ru', 'rc'], WORT = { hu: 'eine Kopfbedeckung', ja: 'eine Jacke', ru: 'etwas für den Rücken' };
const pfeil = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;

/* h: { esc, ton, hinweis, online(), stand(), senden(m), konto(), figur(), wechsel(d), halle(): lebendige Bühne oder null, zu() } */
export function shop(h) {
  const d = document.createElement('dialog'); d.id = 'shop'; d.className = 'shop'; document.body.append(d);
  let reiter = 0, probe = {}, gewaehlt = null, frage = false, bilder = null, io = null, warten = [], uhr = 0, steht = null, unterwegs = 0, hinten = false, vorher = '', letzteHalle = null;
  const $ = q => d.querySelector(q), kennung = (s, id) => `${STELLEN[s][1]}:${id}`, meins = t => !t.preis || h.stand().b.includes(`${t.v}:${t.id}`), an = () => lies(h.stand().a[h.figur()]);
  const fehlt = () => Object.keys(probe).filter(s => !meins(ding(s, probe[s])));

  d.innerHTML = `<header class="sh-oben"><button class="rund" id="shZu" aria-label="Zurück">${pfeil('M15 5l-7 7 7 7')}</button><h2>Shop</h2><button class="guthaben" id="shKonto" aria-label="Münzen und Konto"></button></header>
  <section class="sh-schau"><div class="hinten"><img alt=""></div><div class="sh-figur" id="shFigur"></div><b class="sh-name"></b><div class="sh-ehre" hidden></div>
  <button class="rund links" data-w="-1" aria-label="Vorige Figur">${pfeil('M15 5l-7 7 7 7')}</button><button class="rund rechts" data-w="1" aria-label="Nächste Figur">${pfeil('M9 5l7 7-7 7')}</button>
  <div class="sh-knoepfe"><button id="shDreh">${pfeil('M4 12a8 4 0 0 0 16 0a8 4 0 0 0-13-3M7 5v4h4')}<span>Umdrehen</span></button><button id="shAlt">${pfeil('M5 9h9a5 5 0 0 1 0 10H8M9 5L5 9l4 4')}<span>Original</span></button></div></section>
  <section class="sh-wahl"><nav class="rekspiele sh-reiter" aria-label="Was möchtest du ändern?">${TABS.map(([n], i) => `<button data-r="${i}" ${n === 'Legendär' ? 'class="legendaer"' : ''}>${n}</button>`).join('')}</nav><div class="sh-teile"></div></section>
  <footer class="sh-unten" aria-live="polite"></footer>`;
  $('#shZu').onclick = () => d.close(); $('#shKonto').onclick = () => h.konto();
  for (const b of d.querySelectorAll('[data-w]')) b.onclick = () => { h.wechsel(+b.dataset.w); neueFigur(); };
  for (const b of d.querySelectorAll('[data-r]')) b.onclick = () => { reiter = +b.dataset.r; gewaehlt = null; frage = false; drehen(HINTEN.includes(TABS[reiter][1][0])); liste(); unten(); };
  $('#shDreh').onclick = () => drehen(!hinten);
  $('#shAlt').onclick = () => { if (!Object.keys(probe).length && !Object.keys(an()).length) return h.hinweis(`${FIG[h.figur()].name} sieht schon aus wie am Anfang.`); gewaehlt = null; frage = 'original'; unten(); };
  d.addEventListener('close', () => { io?.disconnect(); warten = []; clearTimeout(uhr); bilder?.weg(); bilder = null; h.halle()?.blick(0); h.zu(); });
  d.addEventListener('cancel', e => { if (frage) { e.preventDefault(); frage = false; unten(); } });

  // ---- Die große Figur ----
  function zeige(sanft = true) {
    const id = h.figur(), aus = schreib(probe); if (id + aus === vorher && sanft && h.halle() === letzteHalle) return; vorher = id + aus;
    const l = letzteHalle = h.halle(); if (l) { steht?.remove(); steht = null; if (!$('#shFigur canvas')) l.an($('#shFigur')); l.zeige(id, aus, { schau: true, sanft }); return; }
    stillstand();
  }
  /* Fernseher und langsame Handys: ein Bild statt der bewegten Figur */
  async function stillstand() {
    const m = await holBilder(); if (!d.open || !m || h.halle()) return;
    if (!steht) { steht = document.createElement('canvas'); $('#shFigur').append(steht); }
    const c = m.standbild(h.figur(), schreib(probe), { dreh: hinten ? Math.PI : 0, ruhig: true }); steht.width = c.width; steht.height = c.height; steht.getContext('2d').drawImage(c, 0, 0);
  }
  async function holBilder() { try { return bilder ||= await import('./portrait.js'); } catch { return null; } }
  function drehen(w) { if (w === hinten) return; hinten = w; const l = h.halle(); if (l) l.blick(w ? Math.PI : 0); else stillstand(); }
  function neueFigur() {
    probe = an(); gewaehlt = null; frage = false; ehre(null); const id = h.figur(); LICHT[id].forEach((x, i) => d.style.setProperty('--l' + i, x));
    $('.hinten img').src = `bilder/halle-${id}.webp`; $('.sh-name').textContent = FIG[id].name; zeige(false); if (hinten) h.halle()?.blick(Math.PI); liste(); unten();
  }

  // ---- Die Teile ----
  const farbe = t => { const [a, b, bunt] = t.wert; if (t.v === 'hf' && bunt) return `linear-gradient(${bunt.join(',')})`; if (t.v === 'hf' || t.v === 'au') return `linear-gradient(135deg,${a} 55%,${b} 55%)`; if (t.v === 'st') return a ? (b ? `linear-gradient(#6b4a30 58%,${a} 58%)` : `repeating-linear-gradient(90deg,#6b4a30 0 9px,${a} 9px 14px)`) : '#6b4a30'; return a; };
  const preis = t => (meins(t) ? (t.preis ? 'Gehört dir' : 'Frei') : `${MUENZE}${zahl(t.preis)}`);
  function liste() {
    for (const b of d.querySelectorAll('[data-r]')) { const da = +b.dataset.r === reiter; b.setAttribute('aria-pressed', da); if (da) { const r = b.parentElement; r.scrollLeft = b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; } }
    const box = $('.sh-teile'); io?.disconnect(); warten = [];
    const knopf = (s, t) => { const farbig = FARBIG.includes(t ? t.v : STELLEN[s][1]); return `<button class="teil ${t ? 'st' + seltenheit(t.preis) : ''}" data-s="${s}" data-id="${t ? t.id : ''}">${farbig ? (t ? `<i style="background:${farbe(t)}"></i>` : '<i class="orig"></i>') : '<canvas width="144" height="144"></canvas>'}<b>${t ? t.name : NURNEU.includes(s) ? 'Ohne' : 'Original'}</b><small></small></button>`; };
    const teile = s => VORRAT[STELLEN[s][1]].filter(([id]) => !NURNEU.includes(s) || id !== 'ohne').map(([id]) => ding(s, id));
    box.innerHTML = TABS[reiter][1].map(s => (s === '*'
      ? `<div class="sh-gruppe"><h3>Legendäre Teile</h3><p>Das Schönste im ganzen Shop. Spare in Ruhe, die Preise bleiben gleich.</p><div class="sh-gitter">${Object.keys(STELLEN).filter(q => !FARBIG.includes(STELLEN[q][1])).flatMap(q => teile(q).filter(t => seltenheit(t.preis) === TEUER).map(t => [q, t])).sort((a, b) => a[1].preis - b[1].preis).map(x => knopf(...x)).join('')}</div></div>`
      : `<div class="sh-gruppe" data-g="${s}"><h3>${STELLEN[s][0]}</h3>${STELLEN[s][1] === 'fa' ? '<p></p>' : s === 'an' ? '<p>Ein Outfit liegt über Oberteil, Jacke, Hose und Schuhen.</p>' : s === 'be' ? '<p>Er kommt mit dir mit. Es ist immer einer dabei.</p>' : ''}<div class="${FARBIG.includes(STELLEN[s][1]) ? 'sh-farben' : 'sh-gitter'}">${knopf(s, null)}${teile(s).map(t => knopf(s, t)).join('')}</div></div>`)).join('');
    box.scrollTop = 0; for (const b of box.querySelectorAll('.teil')) b.onclick = e => { tippe(b.dataset.s, b.dataset.id); if (!e.detail) $('.sh-unten [data-tu=kaufen]:not(:disabled)')?.focus(); }; // Fernbedienung: gleich weiter zum Kaufen
    io = new IntersectionObserver(e => { for (const x of e) if (x.isIntersecting) { io.unobserve(x.target); warten.push(x.target); } malen(); }, { root: box, rootMargin: '120px' });
    for (const c of box.querySelectorAll('canvas')) io.observe(c); zustand();
  }
  /* Eine Kachel nach der anderen, damit nichts ruckelt */
  function malen() {
    if (uhr || !warten.length) return;
    uhr = setTimeout(async () => {
      const c = warten.shift(), m = await holBilder(); uhr = 0; if (!d.open || !m || !c) return;
      if (c.isConnected) { const { s, id } = c.parentElement.dataset, a = { ...an(), [s]: id }; if (!id) delete a[s]; if (UNTER_OUTFIT.includes(s) || s === 'ke') delete a.an; if (s === 'an') delete a.ru; if (['fr', 'oh', 'ba', 'bi', 'ge', 'br', 'sm'].includes(s)) delete a.hu; if (['ob', 'ke'].includes(s)) delete a.ja; if (['ob', 'ke', 'ja'].includes(s) && a.ba && a.ba !== 'ohne') a.ba = 'ohne'; if (s === 'fr' || s === 'hu') delete a.ru; if (s === 'oh') a.fr = 'kurz'; try { c.getContext('2d').drawImage(m.kachelbild(s, h.figur(), schreib(a)), 0, 0); c.classList.add('da'); } catch (e) { console.error(e); } }
      malen();
    }, 12);
  }
  /* Was ist an, was gehört mir, was kostet es: ohne die Bilder neu zu malen */
  function zustand() {
    const da = an();
    for (const b of d.querySelectorAll('.teil')) {
      const { s, id } = b.dataset, t = id ? ding(s, id) : null, wo = a => (NURNEU.includes(s) && a[s] === 'ohne' ? '' : a[s] || ''), traegt = wo(da) === id, zeigt = wo(probe) === id;
      b.classList.toggle('an', traegt); b.setAttribute('aria-pressed', zeigt); b.classList.toggle('fremd', !!t && !meins(t)); const x = traegt ? 'An' : t ? preis(t) : 'Frei', k = b.querySelector('small'); if (k.innerHTML !== x) k.innerHTML = x;
    }
    for (const g of d.querySelectorAll('.sh-gruppe')) { const s = g.dataset.g, von = FARBE_VON[s]; if (!von) continue; const x = probe[von], ohne = (von === 'hu' || von === 'ru' || von === 'ja' && h.figur() !== 'kaan') && !x || x === 'ohne', fest = FEST[von].includes(x); g.classList.toggle('aus', ohne || fest); g.querySelector('p').textContent = ohne ? `Such dir erst ${WORT[von]} aus.` : fest ? 'Dieses Teil hat eine feste Farbe.' : 'Eine Farbe kaufst du nur einmal, sie gilt für alle Kleidung.'; }
    $('#shKonto').innerHTML = `${MUENZE}<b>${zahl(h.stand().m)}</b>`;
  }
  function tippe(s, id) {
    const neu = { ...probe }; if (id) neu[s] = id; else delete neu[s]; if (UNTER_OUTFIT.includes(s)) delete neu.an; probe = neu; const edel = id && seltenheit(ding(s, id).preis) === TEUER; gewaehlt = { s, id }; frage = false; h.ton('chat');
    drehen(HINTEN.includes(s)); zeige(!edel); ehre(edel ? ding(s, id) : null); if (!id || meins(ding(s, id))) ziehen(); zustand(); unten();
  }
  /* Legendäres wird vorgestellt: Drehung, Schein und Name über der Bühne */
  function ehre(t) { const e = $('.sh-ehre'); e.hidden = !t; if (!t) return; e.innerHTML = `<small>Legendär</small><b>${t.name}</b>`; e.classList.remove('los'); void e.offsetWidth; e.classList.add('los'); }
  /* Der Server lässt nur stehen, was einem gehört; Anprobiertes bleibt nur hier zu sehen */
  function ziehen() { if (!h.online()) return h.hinweis('Zum Speichern brauchst du Internet.'); unterwegs++; h.senden({ t: 'zieh', fig: h.figur(), a: schreib(probe) }); }

  // ---- Unten: Preis und Kaufen ----
  /* Ein Teil lässt sich merken, dann sieht man, wie viel noch fehlt */
  const wunsch = () => { const [s, id, zuviel] = (h.lager.get('wunsch') || '').split(':'), t = !zuviel && ding(s, id); return t && !meins(t) ? { s, id, t } : null; };
  const balken = (m, t) => `<div class="sh-weg"><i style="width:${Math.min(100, Math.floor(m / t.preis * 100))}%"></i></div>`;
  function unten() {
    const f = $('.sh-unten'), t = gewaehlt?.id ? ding(gewaehlt.s, gewaehlt.id) : null, { m } = h.stand(), offen = fehlt(); let x;
    if (frage === 'original') x = `<p>Soll ${FIG[h.figur()].name} wieder aussehen wie am Anfang? Gekaufte Sachen behältst du.</p><div class="reihe"><button class="knopf" data-tu="nein">Nein</button><button class="knopf haupt" data-tu="original">Ja</button></div>`;
    else if (t && !meins(t)) {
      const st = seltenheit(t.preis), kopf = `<div class="sh-teil"><b>${t.name}</b><span class="stufe-${st}">${STUFEN[st][1]}</span></div>`;
      if (m < t.preis) x = `${kopf.replace('</b>', `</b><button class="merken" data-tu="merken" aria-pressed="${wunsch()?.t === t}">${wunsch()?.t === t ? 'Gemerkt' : 'Merken'}</button>`)}${balken(m, t)}<p>Dir fehlen noch <b>${zahl(t.preis - m)} Münzen</b>. Sammel sie in den Spielen!</p>`;
      else if (frage) x = `<p>${t.name} für <b>${zahl(t.preis)} Münzen</b> kaufen? Danach hast du noch ${zahl(m - t.preis)}.</p><div class="reihe"><button class="knopf" data-tu="nein">Nein</button><button class="knopf haupt" data-tu="ja">Ja, kaufen</button></div>`;
      else x = `${kopf}<button class="knopf haupt" data-tu="kaufen" ${h.online() ? '' : 'disabled'}>${h.online() ? `Kaufen für ${MUENZE}${zahl(t.preis)}` : 'Zum Kaufen brauchst du Internet'}</button>`;
    } else if (offen.length) x = `<p>${offen.length === 1 ? 'Eine Sache ist' : `${offen.length} Sachen sind`} nur anprobiert und noch nicht gekauft.</p><button class="knopf" data-tu="zurueck">Wieder ausziehen</button>`;
    else if (wunsch()) { const { t: w } = wunsch(); x = `<div class="sh-teil"><b>${w.name}</b><button class="merken" data-tu="wunsch">Ansehen</button></div>${balken(m, w)}<p>${m < w.preis ? `Dein Wunsch: noch <b>${zahl(w.preis - m)} Münzen</b>` : 'Du hast genug Münzen für deinen Wunsch!'}</p>`; }
    else if (!h.stand().name && (h.stand().b.length || m >= 100)) x = '<p>Mit einem Konto gehen deine Münzen und Sachen nie verloren.</p><button class="knopf gelb" data-tu="konto">Konto anlegen</button>';
    else x = '<p>Tippe etwas an und schau, wie es aussieht. Bezahlt wird mit Münzen, die du in den Spielen sammelst.</p>';
    const fokus = f.contains(document.activeElement); f.innerHTML = x; for (const b of f.querySelectorAll('[data-tu]')) b.onclick = () => tu(b.dataset.tu); if (fokus) (f.querySelector('.haupt') || gewaehlt && $(`.teil[data-s="${gewaehlt.s}"][data-id="${gewaehlt.id}"]`) || f.querySelector('button') || $('#shZu'))?.focus();
  }
  function tu(was) {
    if (was === 'kaufen') { frage = true; return unten(); }
    if (was === 'nein') { frage = false; return unten(); }
    if (was === 'merken') { const k = `${gewaehlt.s}:${gewaehlt.id}`; h.lager.set('wunsch', wunsch()?.t === ding(gewaehlt.s, gewaehlt.id) ? '' : k); return unten(); }
    if (was === 'wunsch') { const w = wunsch(); if (w) { const n = TABS.findIndex(r => r[1].includes(w.s)); d.querySelector(`[data-r="${n}"]`).click(); tippe(w.s, w.id); d.querySelector(`.teil[data-s="${w.s}"][data-id="${w.id}"]`)?.scrollIntoView({ block: 'center' }); } return; }
    if (was === 'konto') return h.konto();
    if (was === 'zurueck') { probe = an(); gewaehlt = null; ehre(null); zeige(); zustand(); return unten(); }
    if (was === 'original') { probe = {}; frage = false; ehre(null); zeige(false); ziehen(); zustand(); return unten(); }
    if (was === 'ja') { frage = false; unterwegs++; h.senden({ t: 'kauf', id: kennung(gewaehlt.s, gewaehlt.id), fig: h.figur(), a: schreib(probe) }); if ($('.sh-unten').contains(document.activeElement)) $(`.teil[data-s="${gewaehlt.s}"][data-id="${gewaehlt.id}"]`)?.focus({ preventScroll: true }); for (const b of $('.sh-unten').querySelectorAll('button')) b.disabled = true; }
  }
  return {
    get offen() { return d.open; }, buehne: () => $('#shFigur'), el: d,
    oeffne() { d.showModal(); hinten = false; vorher = ''; unterwegs = 0; neueFigur(); },
    /* Die lebendige Bühne ist da oder weg */
    halleDa() { if (d.open) { vorher = ''; zeige(false); } },
    neuerStand() { if (!d.open) return; unterwegs = Math.max(0, unterwegs - 1); if (!unterwegs) probe = { ...an(), ...Object.fromEntries(fehlt().map(s => [s, probe[s]])) }; /* der Server hat das letzte Wort, Anprobiertes bleibt */ zeige(); zustand(); if (!frage) unten(); },
    gekauft(id) { if (!d.open) return; h.ton('sieg'); const b = [...d.querySelectorAll('.teil')].find(x => x.dataset.id && kennung(x.dataset.s, x.dataset.id) === id); b?.classList.add('frisch'); setTimeout(() => b?.classList.remove('frisch'), 1400); h.hinweis('Gehört jetzt dir!'); },
    fehler() { unterwegs = 0; if (d.open) unten(); }
  };
}
