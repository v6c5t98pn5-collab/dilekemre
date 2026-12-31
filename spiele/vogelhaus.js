/* Mein Vogel: Pamuk, Yumuş oder Şeker pflegen. Zimmer, Füttern, Baden, Schlafen, Spielen, Schrank. Was gilt, entscheidet der Server (regeln/vogel.js); hier wird gezeigt und vorab geprüft. */
import * as T from '../vendor/three.js';
import * as V from '../regeln/vogel.js';
import { Regel } from '../regeln/hilfe.js';
import { MUENZE, zahl } from './muenzen.js';
import { freiraum, klemm, kugel, netz, PI, S2, stoff, vogel } from './vogelfigur.js';
import { BODEN, moebel, TAPETE, zimmer } from './vogelzimmer.js';
import { essen } from './vogelessen.js';
import { SPIELART } from './vogelspiele.js';

const css = document.getElementById('vogelcss') || Object.assign(document.createElement('link'), { id: 'vogelcss', rel: 'stylesheet', href: 'spiele/vogel.css' });
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, HERZ = '<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z"/>';
const BILD = { satt: '<path d="M12 7c-2-2-8-2-8 5 0 5 3 9 5.500 9 1 0 1.500-.5 2.500-.5s1.500.5 2.500.5c2.500 0 5.500-4 5.500-9 0-7-6-7-8-5zM12 6c0-3 2-4.500 4-4.500 0 3-2 4.500-4 4.500z"/>', laune: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8.500 7.500a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400zm7 0a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400zM6.800 13.500h10.400a5.300 5.300 0 0 1-10.400 0z"/>', kraft: '<path d="M13.500 1.500L4 14h6.500L9 22.500 20 9.500h-7z"/>', sauber: '<path d="M12 2s-7 8-7 13a7 7 0 0 0 14 0c0-5-7-13-7-13z"/>',
  bad: '<path d="M2 12h20v2a7 7 0 0 1-3.500 6l.8 2h-2.300l-.6-1.300H7.600L7 22H4.700l.8-2A7 7 0 0 1 2 14zM5 11V6a3.500 3.500 0 0 1 6.600-1.600L13 6l-4 2.500-.5-1.700A1.300 1.300 0 0 0 7 6v5z"/>', schlaf: '<path d="M20.500 14.500A9 9 0 0 1 9.500 3.500a9 9 0 1 0 11 11z"/>', wach: '<path d="M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM3.500 5L5 3.500 7.800 6.300 6.300 7.800zM16.200 17.700l1.500-1.500 2.800 2.800-1.500 1.500zM16.200 6.300L19 3.500 20.500 5l-2.800 2.800zM3.500 19l2.800-2.800 1.500 1.500L5 20.500z"/>', spiel: '<path fill-rule="evenodd" d="M7 6h10a6 6 0 0 1 5.800 7.600l-1 3.600a3 3 0 0 1-5.300 1L14.800 16H9.200l-1.700 2.200a3 3 0 0 1-5.300-1l-1-3.600A6 6 0 0 1 7 6zm-.5 3v1.500H5v2h1.500V14h2v-1.500H10v-2H8.500V9zm9.500.5a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600zm2.200 3a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z"/>', schrank: '<path d="M8.500 2.500L2 6l2 5 2.500-1v11h11V10l2.500 1 2-5-6.500-3.500a3.600 3.600 0 0 1-7 0z"/>',
  koerner: '<path d="M12 3s-5 4-5 9 2.500 9 5 9 5-4 5-9-5-9-5-9zM3 4c3 0 4 2 4 4-3 0-4-2-4-4zM21 4c-3 0-4 2-4 4 3 0 4-2 4-4z"/>', wolken: '<path d="M7 19a5 5 0 0 1-.5-10 6.500 6.500 0 0 1 12.300 1.500A4.300 4.300 0 0 1 18 19z"/>', lied: '<path d="M9 18.500a3 3 0 1 1-2-2.800V5l12-2.500v13a3 3 0 1 1-2-2.800V7L9 8.700z"/>' };
const SPIELFARBE = { koerner: '#f29a1f', wolken: '#3d9bff', lied: '#c04fd6' }, WFARBE = x => (x < 25 ? '#f0344f' : x < 50 ? '#ffb01f' : '#35c46a'), ORDNUNG = ['pamuk', 'yumus', 'seker'];
const NOT = [['Ich hab Hunger!', 'Gibt es bald was zu essen?'], ['Spielst du mit mir?', 'Mir ist langweilig'], ['Ich bin so müde …', 'Gähn …'], ['Ich brauch ein Bad', 'Alles klebt!']], FROH = ['Schön, dass du da bist!', 'Streichel mich mal', 'Ich mag dich', 'Piep!', 'Was machen wir heute?'];

/* Kurzer Satz für die Startseite, aus dem zuletzt gesehenen Stand */
export { kurzsatz } from './vogelkurz.js';

/* h: { esc, ton, lager, online(), stand(), senden(m), konto(), zu() } */
export function vogelhaus(h) {
  if (!css.isConnected) document.head.append(css); const d = document.createElement('dialog'); d.id = 'vogelhaus'; d.className = 'vh'; d.setAttribute('aria-label', 'Mein Vogel'); document.body.append(d);
  const $ = q => d.querySelector(q), aus = document.createElement('div'); let v = null, versatz = 0, r = null, raf = 0, letzt = 0, z = null, zv = null, szene = null, kam = null, wahl = null, modus = '', reiter = 'ko', spiel = null, zieht = null, werkzeug = null, blase = 0, meldUhr = 0, dpr = 1, lahm = 0, tl = null, streich = 0, weg = 0, letzterStrich = 0, blaseWeg = 0, uhr = 0, sicht = { s: 100, x: 0, y: 0 }, bilder = new Map(), offen = [], modell = null;
  const jetzt = () => Date.now() + versatz, b = () => v?.vogel[v.jetzt], st = () => V.stufe(b()?.ep || 0), w = () => (b() ? V.werte(b(), jetzt()) : [100, 100, 100, 100]), quer = () => innerWidth >= innerHeight, ton = x => h.ton(x);

  // ---- Oberfläche ----
  d.innerHTML = '<canvas aria-label="Zimmer"></canvas><div class="vh-ui"></div>'; const ui = $('.vh-ui'), lw = $('canvas');
  const oben = () => `<header class="vh-oben"><button class="rund" data-tu="zu" aria-label="Zurück">${svg('<path d="M15 5l-7 7 7 7"/>')}</button><button class="vh-pille vh-name" data-tu="wechsel" aria-label="Vogel wechseln"><i></i><span><b></b><u></u></span></button><button class="vh-pille" data-tu="konto" id="vhGeld" aria-label="Münzen"></button></header>`;
  function haus() {
    ui.innerHTML = `${oben()}<div class="vh-werte">${V.WERTE.map((k, i) => `<button class="vh-wert" data-wert="${i}"><span>${svg(BILD[k])}</span></button>`).join('')}</div><div class="vh-mitte"></div><nav class="vh-leiste">${[['essen', 'Essen', 'satt', '#f0344f'], ['bad', 'Baden', 'bad', '#3d9bff'], ['schlaf', 'Schlafen', 'schlaf', '#7a4fd6'], ['spiel', 'Spielen', 'spiel', '#35c46a'], ['schrank', 'Schrank', 'schrank', '#f29a1f']].map(([k, n, i, f]) => `<button data-modus="${k}" style="--f:${f}">${svg(BILD[i])}<span>${n}</span></button>`).join('')}</nav>`;
    for (const x of ui.querySelectorAll('[data-modus]')) x.onclick = () => { ton('vo_tipp'); if (x.dataset.modus === 'schlaf') return schlafen(); if (b().s) return melde('Pssst, er schläft. Tippe auf „Wecken“.'); setze(modus === x.dataset.modus ? '' : x.dataset.modus); };
    for (const x of ui.querySelectorAll('[data-wert]')) x.onclick = () => { const i = +x.dataset.wert; melde(`${V.WERTNAME[i]}: ${i ? '' : 'zu '}${Math.round(w()[i])} %${i ? '' : ' satt'}`); }; knoepfe(); anzeige(); setze(modus, true);
  }
  function knoepfe() { for (const x of ui.querySelectorAll('[data-tu]')) x.onclick = () => ({ zu: () => (spiel ? spielEnde() : d.close()), wechsel: () => auswahl(), konto: () => h.konto() })[x.dataset.tu](); }
  function anzeige() {
    const g = $('#vhGeld'); if (g) g.innerHTML = `${MUENZE}${zahl(h.stand().m)}`; if (!b() || !$('.vh-name')) return; const n = st(), a = V.epAb(n), e = V.epAb(n + 1); $('.vh-name i').textContent = n; $('.vh-name b').textContent = V.ARTEN[v.jetzt][0]; $('.vh-name').style.setProperty('--w', `${n >= V.HOECHST ? 100 : klemm(0, 100, (b().ep - a) / (e - a) * 100)}%`);
    w().forEach((x, i) => { const k = ui.querySelector(`[data-wert="${i}"]`); if (!k) return; k.style.setProperty('--p', x + '%'); k.style.setProperty('--f', WFARBE(x)); k.classList.toggle('not', x < 25); k.setAttribute('aria-label', `${i ? V.WERTNAME[i] : 'Satt'} ${Math.round(x)} Prozent`); });
    const s = ui.querySelector('[data-modus=schlaf]'); if (s) { s.innerHTML = `${svg(BILD[b().s ? 'wach' : 'schlaf'])}<span>${b().s ? 'Wecken' : 'Schlafen'}</span>`; } d.classList.toggle('nacht', !!b().s);
  }
  function melde(t) { clearTimeout(meldUhr); $('.vh-meld')?.remove(); const m = document.createElement('div'); m.className = 'vh-meld'; m.setAttribute('role', 'status'); m.textContent = t; d.append(m); meldUhr = setTimeout(() => m.remove(), 2400); }
  function sage(t, dauer = 2.6) { $('.vh-blase')?.remove(); if (!t) return; const m = document.createElement('div'); m.className = 'vh-blase'; m.textContent = t; ui.append(m); blaseWeg = dauer; }
  const trenn = n => n.replace(/(mütze|beere|hirse|torte|umhang|brille|kette)$/, '\u00ad$1'), satz = t => `<div class="vh-satz"><span>${t}</span></div>`;

  // ---- Bescheid geben und Antwort ----
  function tue(m, vorab = true) {
    if (!h.online()) { melde('Keine Verbindung. Gleich geht es weiter.'); return false; }
    if (vorab) try { V.tu(structuredClone(v), m, jetzt(), h.stand().m); } catch (e) { if (!(e instanceof Regel)) throw e; melde(e.message); ton('vo_nein'); return false; } h.senden({ t: 'vogel', ...m }); return true;
  }
  function empfang(m) {
    const erst = !v, altArt = v?.jetzt; v = m.v; versatz = m.zeit - Date.now(); if (m.nr) offen = offen.filter(x => x.nr !== m.nr); h.lager.set('vogel', JSON.stringify(v.jetzt ? { art: v.jetzt, ...b() } : null)); if (!d.open) return; const e = m.e || {};
    if (m.fehler) { melde(m.fehler); ton('vo_nein'); }
    if (erst || altArt !== v.jetzt) { if (v.jetzt) baue(); else auswahl(true); } else if (!spiel && !wahl) { kleide(); z.setze(v.zimmer); z.schlaf = b().s; if (modus === 'schrank') schrankListe(); }
    if (e.gekauft) { ton('vo_kauf'); zv?.tu('freu', 1); tl?.los('stern', new T.Vector3(0, 1.4, 0.7), 12); } if (m.tu === 'spiel' && !m.fehler) ergebnis(e); else if (e.stufe) aufstieg(e.stufe); anzeige();
  }
  function kleide(probe) { zv?.zieh({ ...b().an, ...(probe || {}) }); zv?.groesse(st()); }
  function karte(html) { $('.vh-blatt')?.remove(); const k = document.createElement('div'); k.className = 'vh-blatt'; k.innerHTML = `<div class="vh-karte" role="dialog">${html}</div>`; d.append(k); k.querySelector('.haupt')?.focus({ preventScroll: true }); return { k, zu: () => k.remove() }; }
  function aufstieg(n) {
    ton('vo_level'); zv?.tu('freu', 1.4); tl?.los('stern', new T.Vector3(0, 1.4, 0.7), 26); const neu = [...Object.values(V.ESSEN).filter(x => x[5] === n).map(x => x[0]), ...Object.values(V.LADEN).flat().filter(x => x[3] === n).map(x => x[1])];
    const k = karte(`<h2>Level ${n}!</h2><p>${V.ARTEN[v.jetzt][0]} ist gewachsen.</p><p class="geld">${MUENZE}+${V.stufenlohn(n)}</p>${neu.length ? `<p>Neu für dich: ${neu.join(', ')}</p>` : ''}<button class="knopf haupt">Weiter</button>`); k.k.querySelector('.haupt').onclick = k.zu;
  }

  // ---- Vogel aussuchen ----
  function auswahl(erste = false) {
    if (spiel) return; aufraeumen(); setze('', true); ui.innerHTML = `<header class="vh-oben"><button class="rund" id="vwZu" aria-label="Zurück">${svg('<path d="M15 5l-7 7 7 7"/>')}</button></header><section class="vh-wahl"><h2>${erste ? 'Um wen möchtest du dich kümmern?' : 'Wer soll bei dir sein?'}</h2><div><p></p><div class="drei">${ORDNUNG.map(a => `<button data-a="${a}">${V.ARTEN[a][0]}</button>`).join('')}</div><button class="knopf haupt" id="vwJa"></button></div></section>`;
    if (zv) { zv.weg(); zv = null; } wahl = { l: ORDNUNG.map((a, i) => { const x = vogel(a, v?.vogel[a]?.an); x.groesse(v?.vogel[a] ? V.stufe(v.vogel[a].ep) : 4); const g = new T.Group(); g.add(x.g); g.position.x = (i - 1) * 1.32; szene.add(g); return { x, g, a }; }), an: v?.jetzt || 'yumus' }; z.sz && (z.sz.visible = false); z.be && (z.be.visible = false); if (!v?.jetzt) z.setze(V.neu().zimmer); z.sz.visible = z.be.visible = false; z.schlaf = 0;
    const zeig = tanz => { for (const q of ui.querySelectorAll('[data-a]')) q.setAttribute('aria-pressed', q.dataset.a === wahl.an); const da = v?.vogel[wahl.an]; ui.querySelector('p').textContent = da ? `${V.ARTEN[wahl.an][1]} · Level ${V.stufe(da.ep)}` : V.ARTEN[wahl.an][1]; $('#vwJa').textContent = `${V.ARTEN[wahl.an][0]} ${da ? 'holen' : 'aussuchen'}`; if (tanz) { wahl.l.find(q => q.a === wahl.an).x.tu('freu', 0.9); ton('vo_' + wahl.an); } }; wahl.zeig = zeig; zeig();
    for (const q of ui.querySelectorAll('[data-a]')) q.onclick = () => { wahl.an = q.dataset.a; zeig(true); }; $('#vwZu').onclick = () => (v?.jetzt ? baue() : d.close()); $('#vwJa').onclick = () => { if (wahl.an === v?.jetzt) return baue(); if (tue({ tu: 'waehle', art: wahl.an }, false)) $('#vwJa').disabled = true; };
  }
  function wahlWeg() { if (!wahl) return; for (const q of wahl.l) { q.x.weg(); q.g.removeFromParent(); } wahl = null; }
  /* Zimmer mit dem eigenen Vogel zeigen */
  function baue() { wahlWeg(); z.setze(v.zimmer); z.sz.visible = z.be.visible = true; z.schlaf = b().s; if (zv?.art !== v.jetzt) { zv?.weg(); zv = vogel(v.jetzt, b().an); szene.add(zv.g); bilder.clear(); } kleide(); modus = ''; haus(); if (!b().s) { zv.tu('freu', 1); ton('vo_' + v.jetzt); setTimeout(() => d.open && !spiel && zv && !$('.vh-blase') && sprich(), 900); } }
  function sprich() { const x = w(), i = x.indexOf(Math.min(...x)), l = x[i] < 42 ? NOT[i] : FROH; if (!b().s) { sage(l[Math.floor(Math.random() * l.length)]); zv.tu('plapper', 0.9); ton('vo_' + v.jetzt); } blase = 9 + Math.random() * 9; }

  // ---- Was gerade unten offen ist ----
  function aufraeumen() { if (zieht?.g) { freiraum(zieht.g); zieht.g.removeFromParent(); } zieht = null; if (werkzeug) { freiraum(werkzeug.g); werkzeug.g.removeFromParent(); werkzeug = null; } if (z) z.bad = 0; }
  function setze(m, still) {
    if (modus === 'schrank' && m !== modus && zv && b()) kleide(); if (modus === 'schrank' && m !== modus && v?.jetzt) z?.setze(v.zimmer); aufraeumen(); modus = m; for (const x of ui.querySelectorAll('[data-modus]')) x.setAttribute('aria-pressed', x.dataset.modus === m); const o = $('.vh-mitte'); if (!o) return; o.innerHTML = '';
    if (m === 'essen') { o.innerHTML = `<div class="vh-tafel"><div class="vh-band">${Object.entries(V.ESSEN).map(([k, f]) => `<button class="vh-ding ${st() < f[5] ? 'zu' : ''}" data-e="${k}"><canvas width="144" height="132"></canvas>${trenn(f[0])}<small>${st() < f[5] ? `ab Level ${f[5]}` : f[1] ? MUENZE + f[1] : 'gratis'}</small></button>`).join('')}</div></div>`; for (const x of o.querySelectorAll('[data-e]')) { male(x.querySelector('canvas'), 'essen:' + x.dataset.e); greif(x); } }
    if (m === 'bad') { z.bad = 1; ton('vo_platsch'); schwamm(); o.innerHTML = satz('Reib ihn mit dem Schwamm ein'); }
    if (m === 'spiel') { o.innerHTML = `<div class="vh-tafel"><div class="vh-spiele">${Object.entries(V.VSPIELE).map(([k, g]) => `<button data-s="${k}" style="--f:${SPIELFARBE[k]}"><i>${svg(BILD[k])}</i><span><b>${g.name}</b><small>${g.text}</small></span><em>${v.rek[k] ? `Rekord<br>${v.rek[k]}` : 'Neu'}</em></button>`).join('')}</div></div>`; for (const x of o.querySelectorAll('[data-s]')) x.onclick = () => los(x.dataset.s); }
    if (m === 'schrank') { o.innerHTML = `<div class="vh-tafel"><div class="vh-schrank"><div class="vh-kopf"><div class="vh-reiter">${Object.entries(V.STELLE).map(([k, n]) => `<button data-r="${k}">${n}</button>`).join('')}</div><button class="rund" id="vsZu" aria-label="Schrank schließen">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div><div class="vh-dinge"></div></div></div>`; $('#vsZu').onclick = () => setze(''); for (const x of o.querySelectorAll('[data-r]')) x.onclick = () => { reiter = x.dataset.r; probe = null; kleide(); z.setze(v.zimmer); schrankListe(true); }; probe = null; schrankListe(true); }
    if (!still && !m && !b()?.s) blase = Math.min(blase, 3);
  }
  /* Schrank: antippen zieht an, Fremdes erst anprobieren, dann kaufen */
  let probe = null;
  function schrankListe(neu) {
    const o = $('.vh-dinge'); if (!o) return; for (const x of ui.querySelectorAll('[data-r]')) x.setAttribute('aria-pressed', x.dataset.r === reiter); const an = V.ANZIEHEN.includes(reiter), traegt = an ? b().an[reiter] : v.zimmer[reiter], l = V.LADEN[reiter];
    if (!neu && o.dataset.r === reiter) { for (const x of o.children) zeichne(x); return; } o.dataset.r = reiter; o.innerHTML = l.map(([id, n]) => `<button class="vh-ding" data-k="${id}"><canvas width="168" height="154"></canvas>${trenn(n)}<small></small></button>`).join(''); o.scrollTop = 0;
    for (const x of o.children) { zeichne(x); male(x.querySelector('canvas'), `${reiter}:${x.dataset.k}`); x.onclick = () => nimm(x.dataset.k); }
    function zeichne(x) { const [id, , p, ab] = l.find(q => q[0] === x.dataset.k), k = `${reiter}:${id}`, mein = V.gehoert(v, k), zu = !mein && st() < ab, trag = (V.ANZIEHEN.includes(reiter) ? b().an[reiter] : v.zimmer[reiter]) === id; x.classList.toggle('zu', zu); x.setAttribute('aria-pressed', probe ? probe === id : trag); x.querySelector('small').innerHTML = mein ? (trag ? (an ? 'angezogen' : 'im Zimmer') : 'gehört dir') : zu ? `ab Level ${ab}` : MUENZE + p; }
  }
  function nimm(id) {
    const s = reiter, k = `${s}:${id}`, x = V.ding(k), an = V.ANZIEHEN.includes(s); ton('vo_tipp');
    if (V.gehoert(v, k)) { probe = null; const trag = an ? b().an[s] === id : v.zimmer[s] === id; if (trag && !an) return; if (tue({ tu: 'an', s, id: trag ? '' : id })) zv.tu('huepf', 0.4); return; }
    probe = id; if (an) kleide({ [s]: id }); else z.setze({ ...v.zimmer, [s]: id }); schrankListe(); if (st() < x.ab) return melde(`${x.name} gibt es ab Level ${x.ab}.`); $('.vh-kauf')?.remove(); const fehlt = x.preis - h.stand().m, kn = document.createElement('button'); kn.className = 'knopf haupt vh-kauf'; kn.innerHTML = fehlt > 0 ? `Dir fehlen noch ${zahl(fehlt)} Münzen` : `${x.name} kaufen ${MUENZE}${zahl(x.preis)}`; kn.disabled = fehlt > 0; $('.vh-schrank').append(kn); kn.onclick = () => { if (tue({ tu: 'kauf', id: k })) { probe = null; kn.remove(); } };
  }
  /* Kleine Bilder: eins je Bilddurchlauf, damit nichts ruckelt */
  const warte = []; function male(c, k) { if (bilder.has(k)) c.getContext('2d').drawImage(bilder.get(k), 0, 0, c.width, c.height); else warte.push([c, k]); }
  let kleinS = null, kleinV = null;
  function malen() {
    const [c, k] = warte.shift() || []; if (!c || !c.isConnected) return; const [s, id] = k.split(':'), m = document.createElement('canvas'); m.width = 168; m.height = 154; const x = m.getContext('2d');
    if (s === 'wa' || s === 'bo') { x.save(); x.beginPath(); x.roundRect(14, 10, 140, 134, 22); x.clip(); x.translate(14, 10); x.scale(0.55, 0.55); (s === 'wa' ? TAPETE : BODEN)[id](x, 256, 256); x.restore(); }
    else {
      if (!kleinS) { kleinS = new T.Scene(); const l = new T.DirectionalLight('#fffaf2', 2.4); l.position.set(-2, 4, 5); kleinS.add(l, new T.HemisphereLight('#ffffff', '#f3dcc4', 2.2)); } const kleid = V.ANZIEHEN.includes(s); let g;
      if (kleid) { if (kleinV?.art !== v.jetzt) { kleinV?.weg(); kleinV = vogel(v.jetzt); } kleinV.zieh({ [s]: id }); kleinV.schritt(0.02, 1, {}); kleinV.b = [0, 0]; g = kleinV.g; g.rotation.y = id === 'held' ? 2.5 : 0.25; } else { g = s === 'essen' ? essen(id) : moebel(s, id); g.rotation.set(0.15, s === 'essen' ? 0 : -0.4, 0); }
      kleinS.add(g); const f = { ko: [1.62, 1.75], br: [1.4, 1.3], ha: [1.0, 1.35], kl: [0.72, 1.75], essen: [0.02, 0.66], sz: [id === 'ball' ? 0.33 : id === 'xylo' ? 0.2 : 1, id === 'ball' ? 0.95 : id === 'xylo' ? 1.15 : 2.5], be: [id === 'himmelbett' ? 1.2 : 0.3, id === 'himmelbett' ? 3.1 : 1.9] }[s], kk = new T.PerspectiveCamera(22, 168 / 154, 0.1, 40), dd = f[1] / 2 / Math.tan(11 * PI / 180); kk.position.set(0, f[0] + dd * 0.12, dd); kk.lookAt(0, f[0], 0);
      const ziel = r.getSize(new T.Vector3()), p = r.getPixelRatio(); r.setPixelRatio(1); r.setSize(168, 154, false); r.setClearColor('#000000', 0); r.shadowMap.enabled = false; r.render(kleinS, kk); x.drawImage(lw, 0, 0); r.shadowMap.enabled = true; r.setPixelRatio(p); r.setSize(ziel.x, ziel.y, false); g.removeFromParent(); if (!kleid) freiraum(g);
    }
    bilder.set(k, m); c.getContext('2d').drawImage(m, 0, 0, c.width, c.height);
  }

  // ---- Füttern ----
  const punkt = (px, py, tiefe) => { const p = new T.Vector3(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, 0.5).unproject(kam).sub(kam.position); return p.multiplyScalar((tiefe - kam.position.z) / p.z).add(kam.position); };
  const aufSchirm = p => { const q = p.clone().project(kam); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight]; }, G = () => zv.g.scale.x, schnabel = () => new T.Vector3(0, 0, 0.62).applyMatrix4(zv.kopf.matrixWorld).add(new T.Vector3(0, 0.22 * G(), 0));
  const kopfOben = () => new T.Vector3(0, 0.95, 0).applyMatrix4(zv.kopf.matrixWorld);
  function greif(x) {
    let start = null; const id = x.dataset.e; x.style.touchAction = quer() ? 'pan-y' : 'pan-x';
    x.onpointerdown = e => { start = [e.clientX, e.clientY]; }; x.onpointermove = e => { if (!start || zieht) return; const dx = start[0] - e.clientX, dy = start[1] - e.clientY; if (quer() ? dx > 14 && dx > Math.abs(dy) : dy > 14 && dy > Math.abs(dx)) { x.setPointerCapture(e.pointerId); start = null; if (darf(id)) nimmEssen(id, e.clientX, e.clientY, e.pointerId); } };
    x.onpointercancel = () => { start = null; }; x.onclick = () => { start = null; if (zieht || Date.now() - weg < 300 || !darf(id)) return; const p = x.getBoundingClientRect(); nimmEssen(id, p.left + p.width / 2, p.top, null); zieht.frei = 'mund'; };
  }
  function darf(id) { if (zieht) return false; try { V.tu(structuredClone(v), { tu: 'futter', id }, jetzt(), h.stand().m); return true; } catch (e) { if (!(e instanceof Regel)) throw e; melde(e.message); ton('vo_nein'); zv.tu('nein', 0.7); return false; } }
  function nimmEssen(id, x, y, zeiger) { const g = essen(id); szene.add(g); zieht = { g, id, x, y, zeiger, frei: null, von: [x, y] }; g.position.copy(punkt(x, y, 1)); ton('vo_tipp'); }
  function gefuettert() { const { id, g } = zieht; zieht = null; freiraum(g); g.removeFromParent(); if (!tue({ tu: 'futter', id })) return; zv.tu('kau', 1.1); ton('vo_kau'); tl.los('kruemel', schnabel(), 8); if (Math.random() < 0.4) sage(['Lecker!', 'Mmmh!', 'Mehr davon!'][Math.floor(Math.random() * 3)], 1.6); }

  // ---- Baden ----
  function schwamm() { const g = new T.Group(); netz(new T.RoundedBoxGeometry(0.5, 0.3, 0.26, 4, 0.09), stoff('#ffd84a', { roughness: 1 }), 0, 0, 0, g); for (let i = 0; i < 9; i++) kugel(0.028, 0.028, 0.012, '#e0b21f', (i % 5 - 2) * 0.09, (i % 3 - 1) * 0.08, 0.13, g, 8); netz(new T.RoundedBoxGeometry(0.5, 0.08, 0.26, 3, 0.03), stoff('#5fc27a', { roughness: 1 }), 0, -0.17, 0, g); szene.add(g); werkzeug = { g, art: 'schwamm', x: innerWidth * (quer() ? 0.3 : 0.8), y: innerHeight * 0.45, weg: 0 }; }
  function brause() { freiraum(werkzeug.g); werkzeug.g.removeFromParent(); const g = new T.Group(), m = stoff('#dfe6ee', { metalness: 0.7, roughness: 0.25 }), k = netz(new T.CylinderGeometry(0.13, 0.27, 0.13, 28), m, 0, 0, 0, g), s = netz(new T.CylinderGeometry(0.045, 0.045, 0.6, 14), stoff('#ff9fb8'), 0.18, 0.27, 0, g); s.rotation.z = -0.7; k.rotation.z = 0; szene.add(g); Object.assign(werkzeug, { g, art: 'brause', weg: 0 }); ton('vo_fertig'); $('.vh-mitte').innerHTML = satz('Jetzt mit der Brause abspülen'); }
  function wasche(dt) {
    const wz = werkzeug, p = punkt(wz.x, wz.y, 0.95); wz.g.position.lerp(p, Math.min(1, dt * 20)); if (!wz.unten) return; const hoch = 1.8 * G(), y = (p.y - zv.g.position.y) / hoch, x = p.x / (0.75 * G());
    if (wz.art === 'schwamm') { wz.g.rotation.z = Math.sin(performance.now() / 70) * 0.2; if (Math.abs(x) < 1.15 && y > 0 && y < 1.1 && wz.weg > 16) { wz.weg = 0; zv.seife(x + (Math.random() - 0.5) * 0.35, y + (Math.random() - 0.5) * 0.16); ton('vo_schrubb'); tl.los('blase', p, 1); if (zv.schaum() >= 34) brause(); } }
    else { wz.g.rotation.z = 0; if ((wz.takt = (wz.takt || 0) - dt) < 0) { wz.takt = 0.07; tl.los('tropfen', p, 3); if (wz.n = (wz.n || 0) + 1, wz.n % 2) ton('vo_wasser'); if (Math.abs(x) < 1.25 && y > 0.3) zv.spuelen(1); if (!zv.schaum()) { setTimeout(() => { if (modus === 'bad') setze(''); }, 700); werkzeug.unten = 0; if (tue({ tu: 'bad' })) { zv.tu('schuettel', 1); ton('vo_fertig'); tl.los('tropfen', new T.Vector3(0, 1.4, 0.5), 22); tl.los('stern', new T.Vector3(0, 1.3, 0.7), 10); sage('Ganz sauber!'); } } } }
  }

  // ---- Schlafen ----
  function schlafen() { if (modus) setze('', true); const s = b().s; if (!tue({ tu: 'schlaf' })) return; sage(''); if (s) { ton('vo_wach'); } else { ton('vo_schlaf'); melde('Gute Nacht! Beim Schlafen kommt die Energie zurück.'); } }

  // ---- Minispiele ----
  function los(id) {
    if (!h.online()) return melde('Keine Verbindung. Gleich geht es weiter.'); if (w()[2] < 5) { melde('Er ist zu müde zum Spielen. Leg ihn schlafen oder gib ihm eine Energiebeere.'); ton('vo_nein'); return; } setze('', true); sage(''); ton('vo_tipp');
    ui.innerHTML = `<header class="vh-oben"><button class="rund" data-tu="zu" aria-label="Spiel beenden">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button><div class="vh-pille vh-leben" hidden></div><div class="vh-pille vh-punkte" role="status">0</div></header>${id === 'lied' ? '' : satz(id === 'koerner' ? 'Zieh ihn mit dem Finger hin und her' : 'Lenk ihn mit dem Finger von Wolke zu Wolke')}`; knoepfe(); setTimeout(() => ui.querySelector('.vh-satz')?.remove(), 3200);
    const von = performance.now(); spiel = { id, von, ...SPIELART[id]({ art: v.jetzt, an: b().an, gross: zv.gross, ton, hud: ui, seiten: () => innerWidth / innerHeight, teilchen, punkte: n => { spiel && (spiel.n = n); const p = $('.vh-punkte'); if (p) p.textContent = n; }, leben: n => { const p = $('.vh-leben'); if (!p) return; p.hidden = id !== 'koerner'; p.innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < n ? '' : 'weg'}">${HERZ}</svg>`).join(''); }, ende: n => fertig(n) }), n: 0 };
  }
  function fertig(n) { if (!spiel) return; spiel.fertig = n; const nr = Array.from(crypto.getRandomValues(new Uint8Array(8)), x => x.toString(36).padStart(2, '0')).join(''), m = { t: 'vogel', tu: 'spiel', nr, spiel: spiel.id, n, dauer: (performance.now() - spiel.von) / 1000 }; offen.push(m); if (h.online()) h.senden(m); else { melde('Keine Verbindung. Die Münzen kommen, sobald du wieder online bist.'); spielEnde(); } }
  function ergebnis(e) { if (!spiel || spiel.fertig === undefined) return; const id = spiel.id, n = spiel.fertig, müde = w()[2] < 5; if (e.rekord) ton('vo_level'); else ton('vo_fertig'); const k = karte(`<h2>${e.rekord ? 'Neuer Rekord!' : V.VSPIELE[id].name}</h2><p class="vh-zahl">${n}</p><p class="geld">${MUENZE}+${zahl(e.lohn || 0)}</p>${e.stufe ? `<p><b>${V.ARTEN[v.jetzt][0]} ist jetzt Level ${e.stufe}!</b></p>` : `<p>Dein Rekord: ${v.rek[id] || 0}</p>`}${müde ? '<p>Er ist jetzt müde.</p>' : ''}<button class="knopf haupt">${müde ? 'Ins Zimmer' : 'Nochmal'}</button>${müde ? '' : '<button class="knopf">Ins Zimmer</button>'}`), [a, c] = k.k.querySelectorAll('button'); const heim = () => { k.zu(); spielEnde(); }; if (müde) a.onclick = heim; else { a.onclick = () => { k.zu(); spiel.weg(); spiel = null; los(id); }; c.onclick = heim; } }
  function spielEnde() { if (!spiel) return; $('.vh-blatt')?.remove(); spiel.weg(); spiel = null; z.setze(v.zimmer); kleide(); modus = ''; haus(); zv.tu('huepf', 0.5); blase = 5; }

  // ---- Teilchen ----
  function teilchen(wo) {
    const l = [], geo = new T.SphereGeometry(1, 10, 8), mat = {}, stoffe = (k, o = {}) => (mat[k + (o.f || '')] ||= new T.MeshStandardMaterial({ color: o.f || k, roughness: 0.4, transparent: true, ...(o.m || {}) }));
    const neu = (art, p, i, f) => { const g = new T.Group(), kk = (sx, sy, sz, m, x = 0, y = 0, z2 = 0) => { const q = new T.Mesh(geo, m); q.scale.set(sx, sy, sz); q.position.set(x, y, z2); g.add(q); return q; }, z1 = () => Math.random() * 2 - 1; g.position.set(p.x + z1() * 0.12, p.y + z1() * 0.1, p.z); let e = { g, art, t: 0, d: 0.8, v: [z1() * 1.4, 1 + Math.random() * 2, z1() * 0.4], fall: 6 };
      if (art === 'herz') { const m = stoffe('#ff3f6e', { m: { emissive: '#ff3f6e', emissiveIntensity: 0.25 } }); for (const s of S2) kk(0.062, 0.095, 0.05, m, s * 0.043, 0.02).rotation.z = s * -0.62; e = { ...e, d: 1.3, v: [z1() * 0.4, 0.9, 0.1], fall: 0 }; g.position.x += z1() * 0.5; }
      else if (art === 'stern') { const m = stoffe('#ffd23a', { m: { emissive: '#ffb000', emissiveIntensity: 0.6 } }); for (let q = 0; q < 3; q++) kk(0.02, 0.085, 0.02, m).rotation.z = q * PI / 3; e.v = [z1() * 2.4, 1 + Math.random() * 2.4, z1()]; e.fall = 3.5; e.d = 1.1; }
      else if (art === 'tropfen') { kk(0.022, 0.055, 0.022, stoffe('#7fd6ff')); g.position.x += z1() * 0.16; e.v = [z1() * 0.3, -2.6, z1() * 0.2]; e.d = 0.6; } else if (art === 'blase') { const q = 0.04 + Math.random() * 0.05; kk(q, q, q, stoffe('#ffffff', { m: { opacity: 0.6 } })); e.v = [z1() * 0.6, 0.8, 0.3]; e.fall = -0.4; e.d = 1.2; }
      else if (art === 'wolke') { kk(0.07, 0.06, 0.06, stoffe('#ffffff')); e.v = [z1() * 1.6, 0.4, 0]; e.fall = 2; e.d = 0.5; } else if (art === 'feuer') { kk(0.07, 0.09, 0.07, stoffe(i % 2 ? '#ff5a1f' : '#ffc21a')); e.fall = 1; } else if (art === 'note') { const m = stoffe('note', { f }); kk(0.085, 0.062, 0.05, m); kk(0.016, 0.16, 0.016, m, 0.07, 0.15); kk(0.055, 0.035, 0.016, m, 0.115, 0.27); e.v = [z1() * 0.5, 1.1, 0.3]; e.fall = 0; e.d = 1.4; } else if (art === 'zzz') { const m = stoffe('#ffffff'); for (const [x, y, q] of [[0, 0.07, 0], [0, -0.07, 0], [0, 0, 0.75]]) kk(q ? 0.09 : 0.065, 0.017, 0.017, m, x, y).rotation.z = q; e.v = [0.25, 0.5, 0]; e.fall = 0; e.d = 2.4; g.position.x += 0.35; } else kk(0.03, 0.025, 0.03, stoffe(i % 2 ? '#e9c777' : '#d99a4e')); return e; };
    return { los(art, p, n = 1, f) { for (let i = 0; i < n && l.length < 90; i++) { const e = neu(art, p, i, f); wo.add(e.g); l.push(e); } }, schritt(dt) { for (const e of [...l]) { e.t += dt; e.v[1] -= e.fall * dt; e.g.position.x += (e.v[0] + (e.art === 'herz' || e.art === 'zzz' ? Math.sin(e.t * 5) * 0.4 : 0)) * dt; e.g.position.y += e.v[1] * dt; e.g.position.z += e.v[2] * dt; const q = e.t / e.d; e.g.scale.setScalar(Math.min(1, q * 7) * (q > 0.65 ? Math.max(0.01, (1 - q) / 0.35) : 1) * (e.art === 'zzz' ? 0.7 + q : 1)); if (q >= 1) { l.splice(l.indexOf(e), 1); e.g.removeFromParent(); } } } };
  }

  // ---- Finger im Zimmer ----
  const beim = (x, y) => { if (!zv) return false; const [cx, cy] = aufSchirm(new T.Vector3(0, zv.g.position.y + 0.92 * G(), 0)), s = sicht.s * G(); return Math.abs(x - cx) < s * 0.75 && Math.abs(y - cy) < s * 1.08; };
  lw.onpointerdown = e => { try { lw.setPointerCapture(e.pointerId); } catch { /* egal */ } if (spiel) return spiel.zeiger('an', e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (wahl) { const p = punkt(e.clientX, e.clientY, 0), n = Math.round(klemm(-1, 1, p.x / 1.32)) + 1; wahl.an = ORDNUNG[n]; wahl.zeig(true); return; } if (werkzeug) { Object.assign(werkzeug, { unten: 1, x: e.clientX, y: e.clientY }); return; }
    zeiger = { x: e.clientX, y: e.clientY, d: 0, am: beim(e.clientX, e.clientY), t: performance.now() }; };
  let zeiger = null;
  lw.onpointermove = e => { if (spiel) return spiel.zeiger('zu', e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (werkzeug) { if (werkzeug.unten) { werkzeug.weg += Math.hypot(e.clientX - werkzeug.x, e.clientY - werkzeug.y); werkzeug.x = e.clientX; werkzeug.y = e.clientY; } return; } schau(e.clientX, e.clientY); if (!zeiger || !b()) return; const q = Math.hypot(e.clientX - zeiger.x, e.clientY - zeiger.y); zeiger.d += q; zeiger.x = e.clientX; zeiger.y = e.clientY; if (!b().s && beim(e.clientX, e.clientY)) { streich = Math.min(1.2, streich + q / 160); if (streich > 0.5 && performance.now() - letzterStrich > 1700) { letzterStrich = performance.now(); if (h.online()) h.senden({ t: 'vogel', tu: 'streicheln' }); tl.los('herz', kopfOben(), 2); ton('vo_herz'); } } };
  lw.onpointerup = lw.onpointercancel = e => { if (spiel) return; if (werkzeug) { werkzeug.unten = 0; return; } const q = zeiger; zeiger = null; if (!q || !b() || e.type === 'pointercancel' || q.d > 12 || wahl) return; if (b().s) return melde('Pssst, er schläft.'); if (modus && modus !== 'essen') return setze('');
    if (q.am) { zv.tu('huepf', 0.45); ton('vo_' + v.jetzt); return; } const p = z.platz.sz, [x, y] = aufSchirm(new T.Vector3(p[0], 0.7 * p[2], p[1])); if (z.spielt === null && Math.hypot(x - e.clientX, y - e.clientY) < sicht.s * 0.8) { z.spielt = 0; zv.tu('tanz', 1.8); zv.blick = [-0.9, 0]; if (h.online()) h.senden({ t: 'vogel', tu: 'streicheln' }); if (v.zimmer.sz === 'xylo') [0, 1, 2, 3, 2, 1, 0, 2, 3].forEach((n, i) => setTimeout(() => d.open && ton('vo_l' + n), i * 150)); else ton('vo_boing'); } };
  const schau = (x, y) => { if (!zv) return; const [cx, cy] = aufSchirm(new T.Vector3(0, 1.35 * G(), 0)); zv.blick = [klemm(-1, 1, (x - cx) / 220), klemm(-1, 1, (cy - y) / 260)]; };
  const beimZug = e => { if (zieht?.zeiger === e.pointerId) { zieht.x = e.clientX; zieht.y = e.clientY; } }, zugAus = e => { if (zieht?.zeiger !== e.pointerId) return; weg = Date.now(); zieht.zeiger = null; const [x, y] = aufSchirm(schnabel()); zieht.frei = Math.hypot(x - e.clientX, y - e.clientY) < Math.max(80, sicht.s * 0.6) ? 'mund' : 'heim'; };
  addEventListener('pointermove', beimZug); addEventListener('pointerup', zugAus); addEventListener('pointercancel', zugAus);

  // ---- Jedes Bild ----
  function rahmen(dt, sofort) {
    const W = innerWidth, H = innerHeight, q = quer(), tafel = ui.querySelector('.vh-tafel')?.getBoundingClientRect(), l = q && W <= 1000 ? 66 : 0, o = q ? 66 : 128; let re = W, un = H - (H <= 500 ? 66 : 88); if (tafel) { if (q) re = tafel.left; else un = tafel.top; } if (wahl) { un = H - (H <= 500 ? 150 : 190); }
    const breit = wahl ? 4.9 : modus === 'bad' ? 2.4 : 2.05, hoch = wahl ? 2.2 : 2.55, s = Math.min((un - o) / hoch, (re - l) / breit, 330), x = (l + re) / 2, y = o + (un - o) * 0.54, f = sofort ? 1 : Math.min(1, dt * 7); sicht.s += (s - sicht.s) * f; sicht.x += (x - sicht.x) * f; sicht.y += (y - sicht.y) * f;
    const e = H / sicht.s / 2 / Math.tan(16 * PI / 180); kam.aspect = W / H; kam.position.set(0, 1.05 + e * 0.13, e); kam.lookAt(0, 1.02, 0); kam.setViewOffset(W, H, W / 2 - sicht.x, H / 2 - sicht.y, W, H); kam.updateMatrixWorld(); z.stelle(q ? 2.5 : 1);
  }
  function groesse() { r.setPixelRatio(dpr); r.setSize(innerWidth, innerHeight, false); }
  function bild(t) {
    raf = requestAnimationFrame(bild); if (document.hidden) { letzt = t; return; } const roh = (t - letzt) / 1000, dt = klemm(0, 0.05, roh); letzt = t; const s = t / 1000; if (innerWidth !== alt[0] || innerHeight !== alt[1]) { alt = [innerWidth, innerHeight]; groesse(); }
    if (roh > 0.03 && roh < 0.5) { if (++lahm > 45 && dpr > 0.8) { dpr = Math.max(0.8, dpr * 0.8); lahm = 0; groesse(); } } else lahm = Math.max(0, lahm - 1);
    if (spiel) { if (!$('.vh-blatt') || spiel.fertig !== undefined) spiel.bild(dt, s); if (spiel) r.render(spiel.szene, spiel.kamera); return; }
    rahmen(dt); z.schritt(dt, s); tl.schritt(dt); if (warte.length) malen();
    if (wahl) for (const q of wahl.l) { const an = q.a === wahl.an; q.g.scale.setScalar(q.g.scale.x + ((an ? 1 : 0.8) - q.g.scale.x) * Math.min(1, dt * 8)); q.g.position.z = an ? 0.3 : 0; q.x.schritt(dt, s + ORDNUNG.indexOf(q.a), {}); }
    if (zv && b()) {
      const x = w(), auf = z.be?.sitz || 0; zv.g.position.y += (Math.max(z.gleit * auf, z.wannig * 0.16) - zv.g.position.y) * Math.min(1, dt * 12); if (streich > 0) streich = Math.max(0, streich - dt * 0.8); zv.schmutz(x[3] + zv.schaum() * 2.5); if (zieht) { const [cx, cy] = aufSchirm(schnabel()), dd = Math.hypot(zieht.x - cx, zieht.y - cy); zv.mund = zieht.frei === 'heim' ? 0 : klemm(0, 1, 1.6 - dd / (sicht.s * 1.1)); schau(zieht.x, zieht.y); } else zv.mund = 0;
      zv.schritt(dt, s, { satt: x[0], laune: x[1], kraft: x[2], schlaf: b().s, streich: klemm(0, 1, streich) }); if (werkzeug) wasche(dt);
      if (zieht) { const q = zieht; if (q.frei) { const [zx, zy] = q.frei === 'mund' ? aufSchirm(schnabel()) : q.von, f = Math.min(1, dt * 9); q.x += (zx - q.x) * f; q.y += (zy - q.y) * f; q.t = (q.t || 0) + dt; } q.g.position.copy(punkt(q.x, q.y, q.frei === 'mund' ? 0.85 : 1)); q.g.rotation.z = Math.sin(s * 5) * 0.12; if (q.frei && q.t > 0.42) { if (q.frei === 'mund') gefuettert(); else { freiraum(q.g); q.g.removeFromParent(); zieht = null; } } }
      if (b().s && (blase -= dt) < 0) { blase = 1.5; tl.los('zzz', kopfOben(), 1); } if (!b().s && !modus && !$('.vh-blatt') && (blase -= dt) < 0) sprich();
    }
    const bl = $('.vh-blase'); if (bl) { if ((blaseWeg -= dt) < 0) bl.remove(); else { const [x, y] = aufSchirm(kopfOben()); bl.style.left = klemm(90, innerWidth - 90, x) + 'px'; bl.style.top = Math.max(quer() ? 60 : 172, y - 4) + 'px'; } }
    if ((uhr += dt) > 4) { uhr = 0; if (!wahl) anzeige(); } r.render(szene, kam);
  }
  let alt = [0, 0];
  const taste = e => { if (d.open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if ($('.vh-blatt') && !spiel) $('.vh-blatt').remove(); else if (spiel) spielEnde(); else if (modus) setze(''); else d.close(); } };
  d.addEventListener('cancel', e => { e.preventDefault(); taste({ key: 'Escape', preventDefault() {}, stopPropagation() {} }); });
  const frisch = () => { if (d.open && !document.hidden && h.online()) h.senden({ t: 'vogel', tu: 'da' }); }; document.addEventListener('visibilitychange', frisch);
  d.addEventListener('close', () => {
    cancelAnimationFrame(raf); if (spiel) { spiel.weg(); spiel = null; } aufraeumen(); wahlWeg(); zv?.weg(); zv = null; kleinV?.weg(); kleinV = null; kleinS = null; if (z) freiraum(z.g); z = null; r?.dispose(); r?.forceContextLoss?.(); r = null; bilder.clear(); warte.length = 0; const neu = lw.cloneNode(); ui.innerHTML = ''; $('.vh-blatt')?.remove(); $('.vh-meld')?.remove(); v = null; removeEventListener('pointermove', beimZug); removeEventListener('pointerup', zugAus); removeEventListener('pointercancel', zugAus); document.removeEventListener('visibilitychange', frisch); void neu; d.remove(); h.zu();
  });
  return {
    get offen() { return d.open; }, empfang, neuerStand() { if (d.open) { anzeige(); if (modus === 'schrank') schrankListe(); } }, verbunden() { for (const m of offen) h.senden(m); frisch(); },
    async oeffne() {
      d.showModal(); ui.innerHTML = `<header class="vh-oben"><button class="rund" data-tu="zu" aria-label="Zurück">${svg('<path d="M15 5l-7 7 7 7"/>')}</button></header>${satz(h.online() ? 'Dein Vogel kommt gleich …' : 'Warte auf die Verbindung …')}`; knoepfe();
      try { r = new T.WebGLRenderer({ canvas: lw, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { melde('Dein Gerät kann das 3D-Zimmer leider nicht zeigen.'); return; } r.shadowMap.enabled = true; r.toneMapping = T.NeutralToneMapping; dpr = Math.min(2, devicePixelRatio || 1); szene = new T.Scene(); szene.background = new T.Color('#bfe5fb'); kam = new T.PerspectiveCamera(32, 1, 0.1, 60); z = zimmer(); szene.add(z.g); tl = teilchen(szene); z.setze(V.neu().zimmer); z.sz.visible = z.be.visible = false; alt = [innerWidth, innerHeight]; groesse(); rahmen(0, true); letzt = performance.now(); raf = requestAnimationFrame(bild); frisch();
    },
    /* Nur für Tests */
    probe: () => ({ v, zv, z, spiel, modus, sicht, werkzeug, zieht, aufSchirm, schnabel, r })
  };
}
