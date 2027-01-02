/* Startseite, Räume, Verbindung */
import { FIG, LICHT, kopf, kopfFrei, figur } from './figuren.js';
import { BILD } from './spiele/bilder.js';
import { SPIELE } from './regeln/alle.js';
import { MUENZEN } from './regeln/muenzen.js';
import { ARSENAL } from './regeln/arena.js';
import { KARTEN } from './regeln/karten.js';
import { Raum, Regel } from './regeln/raum.js';
import { MUENZE, muenzmelder, zahl } from './spiele/muenzen.js';
import { kontofenster } from './spiele/konto.js';
import { kontext, ton, tonAn, tonUm } from './spiele/ton.js';
import { IST_FERNSEHER } from './spiele/geraet.js';
import { kurzsatz } from './spiele/vogelkurz.js';
import { konfetti } from './spiele/konfetti.js';
import { qrBild } from './spiele/qr.js';
import { bestenlisten, POKAL } from './spiele/bestenliste.js';
import { abzeichen, erfahrung, merkeErfahrung, randfarbe, stufe, stufenkasten, uebersicht } from './spiele/hasenstufe.js';

const SHOOTER = 'Links laufen, ganz nach vorn ziehen heißt rennen. Rechts umschauen. Knöpfe: Schießen, Zielen (näher und genauer), Ducken (hinter Kisten bist du sicher), Springen, Nachladen. Beim Rennen ducken: rutschen. Unten wechselst du die Waffe. Mit dem Zahnrad stellst du die Empfindlichkeit ein. Am Computer: WASD und Maus, rechte Maustaste zielen, Umschalt rennen, C ducken, R nachladen, 1 bis 3 Waffen.'; // gleiche Bedienung in Arena, Endboss und Hasen retten
export const INFO = {
  arena: { name: 'Arena 3D', kurz: '1 gegen 1, wer zuerst 10 Treffer schafft', f: '#8fd0f5', hilfe: 'Wer zuerst 10 Punkte hat, gewinnt. Herzen heilen dich. Mit dem Granaten-Knopf (Taste G) wirfst du eine Granate. Auf der Map tauchen Kräfte auf: mehr Schaden, mehr Tempo oder ein Schild. Jede Figur hat eigene Waffen. ' + SHOOTER },
  wald: { name: 'Laidas Wald', kurz: 'Horror: Wald, Krankenhaus oder Friedhof. Finde acht Seiten, bevor Laida dich findet', f: '#2b3a5a', hilfe: 'Allein oder bis zu 4 zusammen. Drei Maps: Wald, verlassenes Krankenhaus und Friedhof. Sucht mit der Taschenlampe die acht Seiten aus Laidas Rezeptbuch, danach öffnet sich im Norden der Ausgang. Laida ist schnell und hört, wenn ihr rennt. Hängt sie ab oder leuchtet ihr ins Gesicht, das bremst sie. Batterien liegen herum. Du hast drei Herzen. Achtung: sehr gruselig, mit lauten Geräuschen und flackerndem Licht!', ende: s => (s.length ? 'Entkommen!' : 'Laida hat gewonnen!') },
  hotel: { name: 'Hotel Nachtruh', kurz: 'Horror im alten Hotel: Such Hinweise, knack die Rätsel und versteck dich vor Herrn Schweig', f: '#4a2a1c', hilfe: 'Allein oder bis zu 4 zusammen. Die Tür ist verriegelt, ihr müsst einen Weg hinaus finden. Durchsucht Schubladen und Truhen nach Schlüsseln und Zetteln. Oben steht immer, was als Nächstes zu tun ist, und im Notizbuch könnt ihr alles nachlesen. Jede Runde sind Codes und Fundorte anders. Herr Schweig hört Rennen, Türen und Scherben und sieht euer Licht. Sein abgerissener Arm schleift und tropft beim Gehen. Hört ihr das, versteckt euch im Schrank, unterm Bett oder unterm Tisch und haltet die Luft an, wenn er davorsteht. Sieht er euch hineinklettern, holt er euch heraus. Achtung: viel Blut und sehr gruselig, mit lauten Geräuschen und flackerndem Licht! Nichts für Kinder.', ende: s => (s.length ? 'Entkommen!' : 'Herr Schweig hat gewonnen!') },
  hasen: { name: 'Hasen retten', kurz: 'Rette mehr Hasen als die anderen, bevor die Wölfe sie holen', f: '#3a4a5e', hilfe: 'Allein oder bis zu 4 zusammen. Lauf zu den Hasen und sammel sie ein, bevor die Wölfe sie holen. Am Anfang hast du nur deine Fäuste, Waffen liegen auf der Map: Folge den gelben Punkten auf der kleinen Karte. Für Treffer und Hasen bekommst du Punkte. Damit kaufst du an den bunten Automaten Perks: mehr Leben, schneller laden, mehr Schaden, schneller laufen, heilen, Hasen anziehen. Die Glückskiste gibt dir eine Sonderwaffe, die Schmiede macht alle Waffen stärker. Manche Wölfe lassen eine Kraft fallen, zum Beispiel Sofort-K.O. Erst kommen drei Rudel, dann wird es richtig gefährlich. Und danach? Sechs Rudel sind es insgesamt … Nur wenn ihr bis zum Ende durchhaltet, gewinnt, wer die meisten Hasen gerettet hat. Jeder hat drei Leben. Deine Figur sammelt Erfahrung, auch wenn ihr verliert: Bis Stufe 20 bekommt sie mehr Leben, Schaden und Tempo, dazu Startpunkte, Titel und einen Leuchtrand. Achtung: gruselig und blutig! Mit den Fäusten gibt es kein Magazin, jede Waffe hat eins, der Rest steckt in deiner Tasche. ' + SHOOTER, ende: s => (s.length ? null : 'Das Rudel hat gewonnen!') },
  boss: { name: 'Endboss', kurz: 'Drei Level, allein oder bis zu 4 zusammen: Laida, der Clown und der Löwe', f: '#ffb38a', hilfe: 'Drei Level, jedes schwerer: Laida, der Clown und der Löwe. Lauft aus roten Feldern, bevor sie voll sind, und springt, wenn Laida stampft oder der Löwe brüllt. Wenn Laida nascht, schießt sofort, sonst heilt sie sich. Lockt den Löwen gegen eine Wand, dann ist er benommen und nimmt mehr Schaden. Jeder hat drei Leben. Treffer am Kopf zählen mehr. ' + SHOOTER, ende: s => { const n = { berlin: 'Der Clown', muenchen: 'Der Löwe' }[raum?.karte] || 'Laida'; return s.length ? `${n} ist besiegt!` : `${n} hat gewonnen!`; } },
  brawl: { name: 'Federkampf', kurz: '2D-Kampf: Schlag alle von der Plattform', f: '#ffc6dc', hilfe: 'Jeder Treffer macht dich röter, und wer rot ist, fliegt weiter. Wirf die anderen von der Plattform! Heb Waffen mit „Leicht“ auf, jede Figur hat zwei eigene. „Spezial“ sieht mit Richtung hoch, zur Seite und runter immer anders aus, und wer damit rauswirft, löst seinen Finisher aus. Zum Ausprobieren gibt es die Map „Übung“. Geht auch am Fernseher: Dann ist dein Handy der Controller.' },
  uno: { name: 'Uno', f: '#2a8f74', hilfe: 'Leg gleiche Farbe oder gleiches Zeichen. Bei deiner vorletzten Karte vorher auf „Uno!“ tippen, sonst ziehst du zwei Strafkarten. Eine +2 oder +4 kannst du kontern: auf +2 passt +2 oder +4, auf +4 nur +4. Alles zählt zusammen und geht an den Nächsten. Wer nicht kontert, nimmt alle Karten.' },
  mensch: { name: 'Mensch ärgere dich nicht', f: '#ff9f68', hilfe: 'Mit einer 6 kommt eine Figur heraus und du darfst noch einmal würfeln. Auf den lila Feldern mit Schild ist man sicher: Dort haben zwei Figuren Platz, auch von verschiedenen Spielern, und keine fliegt raus. Stehen schon zwei darauf, kannst du nur vorbeiziehen. Wer zuerst alle vier Figuren im Ziel hat, gewinnt.' },
  okey: { name: 'Okey', f: '#2a7a5c', hilfe: 'Ziehen, ordnen, ablegen. Ziel sind Reihen und Gruppen aus 14 Steinen oder sieben Paare.' },
  viergewinnt: { name: '4 gewinnt', f: '#9cc6ff', hilfe: 'Vier in einer Reihe gewinnen: waagerecht, senkrecht oder schräg.' },
  schiffe: { name: 'Schiffe versenken', f: '#c4e6ff', hilfe: 'Verschiebe deine Schiffe mit dem Finger, Antippen dreht sie. Nach einem Treffer darfst du noch einmal schießen.' },
  golf: { name: 'Golf', kurz: 'Dein Handy ist der Schläger: ausholen, durchschwingen und den Ball auf neun Bahnen ins Loch bringen', f: '#7fd06a', hilfe: 'Halt dein Handy wie einen Golfschläger, die obere Kante zeigt zum Boden. Zum Zielen ziehst du nach links oder rechts. Dann Daumen auf den großen Knopf, drauflassen, ausholen und durchschwingen: Je schneller, desto weiter fliegt der Ball. Verdrehst du das Handy dabei, fliegt er eine Kurve. Auf dem Grün reicht ein kleiner Schubs, die Pfeile zeigen das Gefälle. Mit „Probeschwung“ übst du ohne Ball. Am schönsten ist es am Fernseher. Am Computer: Knopf nach unten ziehen und loslassen, Pfeiltasten zielen. Wer am wenigsten Schläge braucht, gewinnt.' },
  burgen: { name: 'Die drei Wolfsburgen', kurz: 'Jump’n’Run in 3D: Lauft durch drei Welten, besiegt Gundi, Sirto und Gandon und rettet Hase Yusuf', f: '#7ac04a', hilfe: 'Allein oder bis zu 4 zusammen. Lauf mit den Pfeilen nach links und rechts und spring dem frechen Obst auf den Kopf. Ananas ist stachelig, die trifft man nur mit Würfen. In Geschenken stecken Knödel (groß werden), Chili (Feuer werfen), Eis (einfrieren), Federn (fliegen) und Glitzertee (unbesiegbar). Zu mehreren bleibt ihr zusammen: Weiter geht es erst, wenn alle nachkommen. Pfeil nach unten: ducken, in der Luft stampfen und auf einem Kanal hineinsteigen. In jedem Level sind drei goldene Möhren versteckt. Am Computer: Pfeiltasten oder WASD, Leertaste springt, X wirft. Ein Controller geht auch.', ende: s => (s.length ? 'Yusuf ist gerettet!' : 'Yusuf wartet noch!') },
  huepf: { name: 'Hüpf rüber', kurz: 'Straßen, Gleise, Flüsse: Such dir eine von achtzehn Figuren aus und hüpf so weit du kannst', f: '#a9dc4d', hilfe: 'Tippen hüpft nach vorn, Wischen nach links, rechts oder zurück. Am Computer: Pfeiltasten oder WASD, Leertaste hüpft vor. Pass auf Autos und Züge auf: Wenn die Lampe am Gleis blinkt, kommt gleich einer. Über den Fluss geht es nur auf Baumstämmen und Seerosen. Bleib nicht zu lange stehen, sonst holt dich der Adler. Achtzehn Figuren stehen zur Wahl, alle sind gleich gut. Zusammen hüpfen alle gleichzeitig über dieselbe Strecke: Wer am weitesten kommt, gewinnt, bei Gleichstand zählen die Münzen.', ende: () => (raum?.plaetze.length === 1 ? `${stand?.sp?.[0]?.max ?? 0} Reihen geschafft!` : null) },
  flug: { name: 'Wellensittich-Flug', f: '#a7dcf7', hilfe: 'Tippen lässt dich steigen. Flieg durch die Lücken. Wer am weitesten kommt, gewinnt.' },
  memory: { name: 'Memory', f: '#d6c8ff', hilfe: 'Finde die Paare. Wer eins findet, ist noch einmal dran.' },
  schere: { name: 'Schere, Stein, Papier', f: '#ffd98a', hilfe: 'Beide wählen gleichzeitig. Wer zuerst drei Runden gewinnt, ist Sieger.' },
  tictactoe: { name: 'Tic-Tac-Toe', f: '#8fd9b6', hilfe: 'Drei in einer Reihe. Wer zuerst drei Runden gewinnt, ist Sieger.' }
};
const EMOS = ['Hallo!', 'Gut gemacht!', 'Haha!', 'Oh nein!', 'Schneller!', 'Glück gehabt', 'Noch mal?', 'Danke!'];
const $ = id => document.getElementById(id);
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const esc = t => String(t).replace(/[&<>"']/g, x => `&#${x.charCodeAt(0)};`);
const I = { zurueck: '<path d="M15 5l-7 7 7 7"/>', chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>', hilfe: '<path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18v.01"/>' };
const rund = (id, icon, label) => `<button class="rund" id="${id}" aria-label="${label}"><svg viewBox="0 0 24 24">${I[icon]}</svg></button>`;
const lager = {
  get(k) { try { return localStorage.getItem('dilekemre.' + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('dilekemre.' + k, v); } catch { /* privater Modus */ } }
};

const profil = { name: lager.get('name') || '', fig: FIG[lager.get('fig')] ? lager.get('fig') : 'dilek' };
const ichBin = () => ({ ...profil, ep: erfahrung(profil.fig) }); // was der Server über mich wissen muss; ep = Erfahrung der Figur in „Hasen retten“
let schluessel = lager.get('key');
if (!/^[0-9a-f]{32}$/.test(schluessel || '')) lager.set('key', schluessel = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''));

/* Münzen, gekaufte Sachen und Aussehen, so wie der Server es zuletzt gesagt hat */
let konto = (() => { try { const k = JSON.parse(lager.get('konto')); return k && Number.isFinite(k.m) && Array.isArray(k.b) && k.a && typeof k.a === 'object' ? k : null; } catch { return null; } })() || { name: null, m: 0, b: [], a: {} };
let neuDa = false; // gleich nach dem Verbinden oder Anmelden gelten Name und Figur aus dem Konto
const meinAussehen = (fig = profil.fig) => (Object.hasOwn(konto.a, fig) && typeof konto.a[fig] === 'string' ? konto.a[fig] : '');
let ws = null, online = false, leute = { n: 0, wartet: {} }, lokal = null, raum = null, ansicht = null, stand = null, standRoh = null, chat = [], will = null, warte = 1000;

const istTv = () => raum?.ich === -1, geteilt = () => !!raum?.tv && !!SPIELE[raum.spiel].geteilt; // geteilt: jeder hat sein eigenes Bild am Fernseher

// ---- Hinweise und Blätter ----
let hUhr;
export function hinweis(text) { $('hinweis').textContent = text; $('hinweis').classList.add('da'); clearTimeout(hUhr); hUhr = setTimeout(() => $('hinweis').classList.remove('da'), 2600); }
const blatt = $('blatt');
function zeige(html, zu) {
  blatt.onclose = null; if (blatt.open) blatt.close();
  blatt.innerHTML = `<div class="inhalt">${html}</div>`; blatt.onclose = zu || null; blatt.showModal();
  return blatt.firstElementChild;
}
const schliess = () => { if (blatt.open) blatt.close(); };
blatt.addEventListener('click', e => { if (e.target === blatt) schliess(); });
blatt.addEventListener('close', () => halle?.weiter());

// ---- Verbindung ----
function verbinden() {
  ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/ws');
  const w = ws;
  w.onopen = () => { online = true; warte = 1000; w.send(JSON.stringify({ t: 'hallo', key: schluessel, marke: lager.get('marke') || undefined, ...ichBin() })); neuDa = true; netz(); besten.nachreichen(); muenzen.nachreichen(); vogelheim?.verbunden(); };
  w.onmessage = e => empfang(JSON.parse(e.data), false);
  w.onclose = e => {
    if (ws !== w) return;
    online = false; netz();
    if (e.code === 4001) { hinweis('Du spielst gerade in einem anderen Fenster weiter.'); if (raum && !lokal) heim(); return; }
    if (raum && !lokal) raumKopf();
    setTimeout(verbinden, warte); warte = Math.min(warte * 1.7, 20000);
  };
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && ws?.readyState === 3) { warte = 1000; } });
function sende(m) {
  if (lokal) { try { lokal.nachricht('ich', m); } catch (e) { if (!(e instanceof Regel)) throw e; hinweis(e.message); } }
  else if (ws?.readyState === 1) ws.send(JSON.stringify(m));
}
function empfang(m, vonLokal) {
  if (m.t === 'online') { leute = m; return netz(); }
  if (!vonLokal && m.t === 'gebucht') muenzen.gebucht(m.nr);
  if (!vonLokal && ['rekorde', 'rekord', 'gebucht'].includes(m.t)) return besten.empfang(m);
  if (!vonLokal && kontoEmpfang(m)) return;
  if (m.t === 'fehler') { if (!raum && will) will = null; return hinweis(m.text); }
  if (m.t === 'frei') { if (raum && !lokal) { heim(); hinweis('Der Raum ist nicht mehr da.'); } if (will) { const w = will; will = null; beitreten(w); } return; }
  if (m.t === 'zu') { if (raum && !lokal) { heim(); hinweis(m.text); } return; }
  if (vonLokal !== !!lokal) return;
  if (m.t === 'raum') { ansicht?.vorRaum?.(); const alt = raum; raum = m; will = null; if (alt?.runde !== m.runde || alt?.code !== m.code) stand = null; raumZeigen(alt); }
  if (m.t === 'stand' && raum) { stand = m.v; standRoh = m; spielZeigen(); }
  if (m.t === 'mz' && raum) muenzStand(m);
  if (m.t === 'fern') ansicht?.fern?.(m);
  if (m.t === 'pad') ansicht?.pad?.(m.d);
  if (m.t === 'chat' && raum) {
    chat.push(m); if (chat.length > 80) chat.shift();
    if ($('chatliste')) chatFuellen(); else if (m.name && m.i !== raum.ich && $('kChat')) { $('kChat')?.classList.add('neu'); blase(m.i, m.text.slice(0, 26)); ton('chat'); }
  }
  if (m.t === 'emo' && raum) { blase(m.i, EMOS[m.e]); ton('chat'); }
}
function gegenComputer(spiel, n, karte) {
  verlassen();
  const r = new Raum({ code: '', spiel, karte, rekord: (p, ...e) => besten.melden(p.fig, ...e), muenzen: (p, ...e) => muenzen.melden(...e), kleid: (key, fig) => meinAussehen(fig) });
  lokal = r; chat = [];
  r.rein('ich', { ...ichBin(), name: profil.name || FIG[profil.fig].name }, m => { const k = JSON.parse(JSON.stringify(m)); queueMicrotask(() => { if (lokal === r) empfang(k, true); }); });
  while (r.plaetze.length < Math.max(n, SPIELE[spiel].min)) r.botDazu();
  r.starten();
}
function verlassen() {
  if (lokal) { const r = lokal; lokal = null; r.raus('ich'); }
  else if (raum) sende({ t: 'raus' });
  raum = null; stand = null; chat = []; mz = null; mzRunde = '';
}
function heim() {
  verlassen(); ansicht?.weg?.(); ansicht = null; schliess();
  $('raum').hidden = true; $('raum').replaceChildren(); $('start').hidden = false;
  history.replaceState(null, '', location.pathname); startseite(); scrollTo(0, 0);
}
function beitreten(code) {
  if (!online) { will = code; hinweis('Verbinde …'); return; }
  lokal = null; chat = []; sende({ t: 'rein', code });
}

// ---- Bestenlisten ----
const besten = bestenlisten({
  info: INFO, kopf, esc, zeige, schliess, lager, reihe: ['golf', 'burgen', 'huepf', 'flug', 'hasen', 'hotel', 'wald', 'boss', 'arena', 'brawl', 'uno', 'okey', 'mensch', 'viergewinnt', 'schere', 'tictactoe', 'memory', 'schiffe'],
  mapName: (g, x) => mapName(g, x), online: () => ws?.readyState === 1, senden: m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); }
});
{ // Den bisherigen Rekord aus „Hüpf rüber“ einmal in die Bestenliste übernehmen
  const alt = +lager.get('huepf-rekord');
  if (alt > 0 && !lager.get('huepf-uebernommen')) { lager.set('huepf-uebernommen', 1); besten.melden(profil.fig, 'huepf', null, alt); besten.neueRunde(); }
}

// ---- Konto, Münzen und Shop ----
const muenzen = muenzmelder({ lager, online: () => ws?.readyState === 1, senden: m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); } });
const direkt = m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
const kontoblatt = kontofenster({ zeige, schliess, esc, hinweis, online: () => ws?.readyState === 1, stand: () => konto, name: () => profil.name, marke: () => lager.get('marke'), senden: direkt });
let kopfAlt = konto.a[profil.fig];
function kontoEmpfang(m) {
  if (m.t === 'konto') {
    const alt = konto.m, wer = konto.name; konto = { name: m.name, m: m.m, b: m.b, a: m.a }; lager.set('konto', JSON.stringify(konto));
    if (neuDa && m.name) { if (m.zeige) { profil.name = m.zeige; lager.set('name', m.zeige); } if (FIG[m.fig] && m.fig !== profil.fig && !laden?.offen) { profil.fig = m.fig; lager.set('fig', m.fig); } }
    if ((neuDa || wer !== m.name) && !$('start').hidden && !blatt.open && !laden?.offen) startseite(); neuDa = false;
    guthaben(m.m > alt); laden?.neuerStand(); vogelheim?.neuerStand(); if (!laden?.offen && halle) halle.zeige(profil.fig, meinAussehen(), { sanft: true }); eigenesBild(); if (konto.a[profil.fig] !== kopfAlt) { kopfAlt = konto.a[profil.fig]; const k = $('kProfil'); if (k) k.innerHTML = kopf(profil.fig, meinAussehen()); } lokal?.umgezogen('ich'); return true;
  }
  if (m.t === 'angemeldet') {
    if (m.marke) { lager.set('marke', m.marke); neuDa = true; } else { try { localStorage.removeItem('dilekemre.marke'); } catch { /* egal */ } if (m.neu) hinweis('Bitte melde dich neu an.'); else if (!m.weg) hinweis('Du bist abgemeldet.'); }
    kontoblatt.fertig(m); return true;
  }
  if (m.t === 'muenzen') { muenzen.empfang(m); return true; }
  if (m.t === 'vogel') { vogelheim?.empfang(m); return true; }
  if (m.t === 'gekauft') { laden?.gekauft(m.id); return true; }
  if (m.t === 'fehler' && m.bei === 'konto') { if (!kontoblatt.fehler(m.text)) hinweis(m.text); return true; }
  if (m.t === 'fehler' && laden?.offen) laden.fehler();
  return false;
}
function guthaben(mehr) { const g = $('kGeld'); if (!g) return; g.innerHTML = `${MUENZE}<b>${zahl(konto.m)}</b>`; g.setAttribute('aria-label', `${zahl(konto.m)} Münzen, zum Shop`); if (mehr) { g.classList.remove('mehr'); void g.offsetWidth; g.classList.add('mehr'); } }
/* „Mein Vogel“ (spiele/vogelhaus.js): läuft neben den Räumen, der Stand liegt beim Konto */
let vogelheim = null, vogelKommt = false;
async function vogelAuf() {
  if (vogelheim || vogelKommt) return; vogelKommt = true;
  try {
    const { vogelhaus } = await import('./spiele/vogelhaus.js'); if ($('start').hidden) return; schliess(); halleWeg();
    vogelheim = vogelhaus({ ton, lager, online: () => ws?.readyState === 1, stand: () => konto, senden: direkt, konto: () => kontoblatt.oeffne(), zu() { vogelheim = null; if ($('start').hidden) return; halleAn(); vogelkarte(); $('kVogel')?.focus({ preventScroll: true }); } }); await vogelheim.oeffne();
  } catch (e) { console.error(e); vogelheim = null; document.getElementById('vogelhaus')?.remove(); halleAn(); hinweis('Dein Vogel konnte nicht geladen werden. Lade die Seite neu.'); } finally { vogelKommt = false; }
}
function vogelkarte() { const k = $('kVogel'); if (!k) return; const s = kurzsatz(lager.get('vogel')); k.innerHTML = `<img src="bilder/pflege-${s.art}.webp" width="236" height="216" alt=""><span><b>${s.name}</b><small>${s.satz}</small></span>`; }
let laden = null, ladenKommt = false;
async function shopAuf() {
  if (laden?.offen || ladenKommt) return; ladenKommt = true;
  try {
    laden ||= (await import('./spiele/shop.js')).shop({
      esc, ton, hinweis, lager, online: () => ws?.readyState === 1, stand: () => konto, senden: direkt, konto: () => kontoblatt.oeffne(), figur: () => profil.fig, halle: () => halle,
      wechsel(d) { const f = Object.keys(FIG); figurNehmen(f[(f.indexOf(profil.fig) + d + f.length) % f.length], true); },
      zu() { if ($('start').hidden) return; if (halle) { halle.an($('kFigur')); halle.zeige(profil.fig, meinAussehen()); } startbild(); eigenesBild(60); $('kShop')?.focus({ preventScroll: true }); }
    });
  } catch { return hinweis('Der Shop konnte nicht geladen werden. Lade die Seite neu.'); } finally { ladenKommt = false; }
  if ($('start').hidden) return; schliess(); laden.oeffne(); halleAn();
}
/* Standbild der eigenen Figur mit Kleidung aus dem Shop: einmal gemalt, dann gemerkt, damit die Startseite gleich richtig aussieht */
const gemerkt = fig => { try { const b = JSON.parse(lager.get('bild-' + fig)); return b?.a === meinAussehen(fig) && b.u.startsWith('data:image/') ? b.u : null; } catch { return null; } };
const standbildVon = fig => (meinAussehen(fig) ? gemerkt(fig) : `bilder/lobby-${fig}.webp`);
function startbild() { const st = $('kFigur')?.querySelector('.stand'); if (!st) return; const u = standbildVon(profil.fig); st.style.visibility = u ? '' : 'hidden'; if (u && st.getAttribute('src') !== u) st.src = u; }
const bildMerken = (fig, a, u) => { if (a && u && a === meinAussehen(fig)) { lager.set('bild-' + fig, JSON.stringify({ a, u })); if (fig === profil.fig) startbild(); } };
let bildUhr = 0;
function eigenesBild(warte = 0) {
  clearTimeout(bildUhr); if (standbildVon(profil.fig)) return startbild(); startbild();
  bildUhr = setTimeout(async () => {
    const fig = profil.fig, a = meinAussehen(); if ($('start').hidden || laden?.offen || blatt.open) return; let u = halle?.foto?.() || null;
    if (!u && halle) return eigenesBild(); // die Figur dreht sich gerade noch
    if (!u) try { const m = await import('./spiele/portrait.js'); u = m.standbild(fig, a).toDataURL('image/webp', 0.86); m.weg(); } catch { return; }
    bildMerken(fig, a, u);
  }, !halle && warte || (halle || IST_FERNSEHER || !halleGeht || RUHIG.matches ? 900 : 2500));
}

// ---- Startseite ----
function netz() {
  const n = $('netz');
  if (!n) return;
  n.classList.toggle('an', online);
  n.textContent = online ? (leute.n > 1 ? `${leute.n} Leute sind gerade online` : 'Online – du bist gerade allein hier') : 'Online-Spielen ist gerade nicht erreichbar. Gegen den Computer geht alles.';
  for (const k of document.querySelectorAll('.kachel')) {
    const w = online && leute.wartet?.[k.dataset.s]; k.querySelector('em')?.remove();
    if (w) k.append(el(`<em>${w} wartet</em>`));
  }
  for (const b of blatt.querySelectorAll('[data-netz]')) b.disabled = !online;
}
const HERZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z"/></svg>';
const HELDEN = ['golf', 'burgen', 'hotel', 'huepf', 'hasen', 'wald', 'brawl', 'boss', 'arena'], ALLEIN = ['boss', 'wald', 'hotel', 'hasen', 'huepf', 'burgen', 'golf'];
const REGALE = [['Action', HELDEN], ['Karten und Brettspiele', ['uno', 'okey', 'mensch', 'viergewinnt']], ['Schnelle Runden', ['flug', 'schere', 'tictactoe', 'memory', 'schiffe']]];
const WER = { uno: 'emre', okey: 'kaan', mensch: 'aylin', viergewinnt: 'mira', flug: 'dilek', schere: 'leon', tictactoe: 'emre', memory: 'dilek', schiffe: 'kaan' };
const kachel = k => (HELDEN.includes(k) ? `<button class="kachel breit" data-s="${k}">${BILD[k]}<span>${INFO[k].name}<small>${INFO[k].kurz}</small></span></button>`
  : `<button class="kachel" data-s="${k}" style="--f:${INFO[k].f}"><img class="wer" src="${kopfFrei(WER[k])}" width="200" height="200" alt=""><div class="zeug">${BILD[k]}</div><span>${INFO[k].name}<small>${spieler(k)}</small></span></button>`);
const gespielt = () => { try { const g = JSON.parse(lager.get('gespielt')) || {}; return Object.fromEntries(Object.entries(g).filter(([k, v]) => INFO[k] && v?.n)); } catch { return {}; } };
function merken(k) { const g = gespielt(); g[k] = { n: (g[k]?.n || 0) + 1, t: Date.now() }; lager.set('gespielt', JSON.stringify(g)); }
let heldUhr, heldNr = 1;
function startseite() {
  const siege = +(lager.get('siege') || 0), g = gespielt(), alle = Object.keys(g), zuletzt = alle.slice().sort((a, b) => g[b].t - g[a].t).slice(0, 6), top = alle.length > 4 ? alle.slice().sort((a, b) => g[b].n - g[a].n).slice(0, 5) : [];
  const regal = (t, l, f = kachel) => `<section class="regal"><h2>${t}</h2><div class="band">${l.map(f).join('')}</div></section>`;
  $('start').innerHTML = `<header class="oben-leiste"><div><span class="marke">dilek${HERZ}emre</span><button class="guthaben" id="kGeld"></button><button class="rund" id="kTon"></button><button id="kProfil" aria-label="Name und Figur ändern">${kopf(profil.fig, meinAussehen())}</button></div></header>
  <section class="vorn"><div class="halle"><div class="hinten"><img src="bilder/halle-${profil.fig}.webp" alt=""></div><div class="steht"><button id="kFigur"><img class="stand" ${standbildVon(profil.fig) ? `src="${standbildVon(profil.fig)}"` : 'style="visibility:hidden"'} width="800" height="880" alt="" fetchpriority="high"></button><button class="rund" data-w="-1" aria-label="Vorige Figur"><svg viewBox="0 0 24 24">${I.zurueck}</svg></button><button class="rund" data-w="1" aria-label="Nächste Figur"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div></div>
  <div class="werda"><div><h1></h1><p></p></div><div class="wknoepfe"><button class="knopf gelb" id="kShop"><svg viewBox="0 0 24 24"><path d="M7 8V7a5 5 0 0 1 10 0v1h3l1 13H3L4 8zm2.500 0h5V7a2.500 2.500 0 0 0-5 0z"/></svg>Shop</button><button class="knopf" id="kWechsel" aria-label="Figur wechseln">Figur<span class="lang"> wechseln</span></button></div></div>
  <div class="held">${HELDEN.map(k => `<div class="bild"><img src="bilder/${k}.webp" alt=""></div>`).join('')}<div><h2></h2><p></p><div class="reihe"><button class="knopf gelb" id="hSpiel"><svg viewBox="0 0 24 24"><path d="M6 3.500v17l14-8.500z"/></svg>Spielen</button><button class="knopf" id="hFreund">Mit Freunden</button></div><div class="punkte">${HELDEN.map((k, i) => `<button data-h="${i}" aria-label="${INFO[k].name} zeigen"></button>`).join('')}</div></div></div></section>
  <button class="vkarte" id="kVogel"></button>
  ${zuletzt.length ? regal(`Weiterspielen${profil.name ? `, ${esc(profil.name)}` : ''}`, zuletzt) : regal(...REGALE[0])}
  <div class="zusammen"><form class="code"><input id="codefeld" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Raumcode eingeben" aria-label="Raumcode"><button class="knopf">Beitreten</button></form>
  <button class="tvknopf" id="kTv"><svg viewBox="0 0 48 40" aria-hidden="true"><rect x="2" y="2" width="44" height="29" rx="5" fill="#fff"/><rect x="6" y="6" width="36" height="21" rx="2" fill="#f0183f"/><path d="M20 11l10 5.500-10 5.500z" fill="#fff"/><path d="M14 37h20" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg><span>Am Fernseher spielen<small>Euer Handy ist der Controller</small></span></button><button class="tvknopf" id="kRek">${POKAL}<span>Bestenlisten<small>Die Rekorde aller Spiele</small></span></button><p id="netz"></p></div>
  ${REGALE.slice(zuletzt.length ? 0 : 1).map(([t, l]) => regal(t, l)).join('')}
  ${top.length ? regal('Deine Top 5', top, (k, i) => `<div class="platz"><b aria-hidden="true">${i + 1}</b>${kachel(k)}</div>`) : ''}
  <div class="fuss"><span>${siege ? `${siege} ${siege === 1 ? 'Sieg' : 'Siege'} bisher` : ''}</span><span>dilekemre.de</span></div>`;
  const t = () => { $('kTon').setAttribute('aria-label', tonAn() ? 'Ton ausschalten' : 'Ton einschalten'); $('kTon').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h4l5 4v-13l-5 4z"/><path d="${tonAn() ? 'M16.500 9a4.200 4.200 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11' : 'M16.500 9.500l5 5M21.500 9.500l-5 5'}"/></svg>`; };
  t(); $('kTon').onclick = () => { tonUm(); t(); };
  $('kProfil').onclick = $('kFigur').onclick = $('kWechsel').onclick = () => profilWahl();
  for (const b of $('start').querySelectorAll('[data-w]')) b.onclick = () => { const f = Object.keys(FIG); figurNehmen(f[(f.indexOf(profil.fig) + +b.dataset.w + f.length) % f.length]); };
  $('kShop').onclick = $('kGeld').onclick = shopAuf; guthaben();
  halleText(); halleAn(); eigenesBild();
  $('kTv').onclick = () => tvWahl(); $('kRek').onclick = () => besten.oeffne(); $('kVogel').onclick = vogelAuf; vogelkarte();
  const held = n => {
    heldNr = (n + HELDEN.length) % HELDEN.length; const k = HELDEN[heldNr], h = $('start').querySelector('.held');
    h.querySelectorAll('.bild').forEach((b, i) => b.classList.toggle('da', i === heldNr)); h.querySelectorAll('[data-h]').forEach((b, i) => b.setAttribute('aria-current', i === heldNr));
    h.querySelector('h2').textContent = INFO[k].name; h.querySelector('p').textContent = INFO[k].kurz;
    $('hSpiel').onclick = () => spielWahl(k); $('hFreund').onclick = () => (online ? mitName(() => { lokal = null; chat = []; sende({ t: 'neu', spiel: k, karte: SPIELE[k].karten?.[0] }); }) : hinweis('Online-Spielen ist gerade nicht erreichbar.'));
  };
  const lauf = () => { clearInterval(heldUhr); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) heldUhr = setInterval(() => { if (!$('start').hidden && !blatt.open && !document.hidden && scrollY < 300) held(heldNr + 1); }, 7000); };
  held(heldNr); lauf();
  for (const b of $('start').querySelectorAll('[data-h]')) b.onclick = () => { held(+b.dataset.h); lauf(); };
  const hd = $('start').querySelector('.held'); let wisch = null; hd.onpointerdown = e => { wisch = e.clientX; }; hd.onpointerup = hd.onpointercancel = e => { const d = e.clientX - (wisch ?? e.clientX); wisch = null; if (Math.abs(d) > 45) { held(heldNr + (d < 0 ? 1 : -1)); lauf(); } }; hd.style.touchAction = 'pan-y';
  $('start').querySelector('form').onsubmit = e => {
    e.preventDefault();
    const c = $('codefeld').value.trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(c)) return hinweis('Der Code hat vier Buchstaben.');
    if (!online) return hinweis('Online-Spielen ist gerade nicht erreichbar.');
    mitName(() => beitreten(c));
  };
  for (const k of $('start').querySelectorAll('.kachel')) k.onclick = () => spielWahl(k.dataset.s);
  netz();
}
/* Die große Figur vorn: erst ein Standbild, dann nachgeladen in echtem 3D (spiele/lobbyfigur.js) */
let halle = null, halleGeht = !IST_FERNSEHER && !navigator.connection?.saveData, halleUhr = 0;
const RUHIG = matchMedia('(prefers-reduced-motion:reduce)');
function halleText() {
  const f = FIG[profil.fig], w = $('start').querySelector('.werda'), v = $('start').querySelector('.vorn');
  w.querySelector('h1').textContent = profil.name || f.name; w.querySelector('p').textContent = !profil.name ? 'Such dir deine Figur aus' : profil.name === f.name ? '' : `spielt als ${f.name}`;
  $('kFigur').setAttribute('aria-label', `${f.name}, Figur wechseln`); LICHT[profil.fig].forEach((x, i) => v.style.setProperty('--l' + i, x));
}
function halleAn() {
  if (laden?.offen && halle) return laden.halleDa();
  if (halle) { halle.an($('kFigur')); return halle.zeige(profil.fig, meinAussehen()); }
  if (!halleGeht || RUHIG.matches || halleUhr) return;
  halleUhr = setTimeout(async () => {
    try {
      const m = await import('./spiele/lobbyfigur.js'); if ($('start').hidden) return;
      halle = m.halle(profil.fig, () => !$('start').hidden && !blatt.open, () => { halleGeht = false; if (!laden?.offen) bildMerken(profil.fig, meinAussehen(), halle?.foto(true)); halleWeg(); laden?.halleDa(); startbild(); eigenesBild(); }, meinAussehen()); if (laden?.offen) laden.halleDa(); else halle.an($('kFigur'));
    } catch { halleGeht = false; halleWeg(); } finally { halleUhr = 0; } // dann bleibt das Standbild
  }, 300);
}
function halleWeg() { halle?.weg(); halle = null; }
/* Figur wechseln, während die Startseite zu sehen ist */
function figurNehmen(id, still = false) {
  if (id === profil.fig) return;
  profil.fig = id; lager.set('fig', id); if (ws?.readyState === 1) ws.send(JSON.stringify({ t: 'profil', ...ichBin() }));
  halleText(); $('kProfil').innerHTML = kopf(id, meinAussehen(id)); ton('flatter'); if (!still) halle?.zeige(id, meinAussehen(id));
  const st = $('kFigur').querySelector('.stand'), neu = st.cloneNode(), nu = standbildVon(id); neu.style.visibility = nu ? '' : 'hidden'; if (nu) neu.src = nu; neu.classList.add('neu'); st.replaceWith(neu);
  const h = $('start').querySelector('.hinten'), b = el(`<img src="bilder/halle-${id}.webp" alt="" style="opacity:0">`); h.append(b);
  eigenesBild();
  b.decode().catch(() => {}).then(() => { b.style.opacity = 1; setTimeout(() => { while (h.firstElementChild !== b && b.isConnected) h.firstElementChild.remove(); }, 500); });
}
addEventListener('scroll', () => $('start').querySelector('.oben-leiste')?.classList.toggle('zu', scrollY > 60), { passive: true });
$('herzen').innerHTML = Array.from({ length: 16 }, (_, i) => HERZ.replace('<svg', `<svg style="--x:${(i * 37 + 4) % 97}%;--g:${14 + (i * 29) % 46}px;--o:${(0.09 + (i * 7 % 10) / 55).toFixed(2)};--d:${15 + (i * 11) % 17}s;--v:-${(i * 13) % 31}s"`)).join('');
const muenzHilfe = k => (MUENZEN[k] ? `<p class="mzhilfe">${MUENZE}<span>${MUENZEN[k].text}</span></p>` : '');
const spieler = k => { const { min, max } = SPIELE[k]; return min === max ? `${max} Spieler` : `${min} bis ${max} Spieler`; };
function mitName(weiter) { if (profil.name) weiter(); else profilWahl(weiter); }
function profilWahl(danach, inHasen = raum?.spiel === 'hasen') {
  const i = zeige(`<h2>Wer bist du?</h2><input type="text" id="pname" maxlength="14" placeholder="Dein Name" autocomplete="nickname" aria-label="Dein Name" value="${esc(profil.name)}">
  <div class="auswahl">${Object.keys(FIG).map(k => `<button data-f="${k}" aria-pressed="${k === profil.fig}">${figur(k, '', meinAussehen(k))}${FIG[k].name}${inHasen || stufe(k) > 1 ? abzeichen(stufe(k)) : ''}</button>`).join('')}</div>${inHasen ? '<p style="font-size:14px;color:var(--leise)">Die Stufen gelten in „Hasen retten“.</p>' : ''}${raum ? '' : `<button class="kreihe" id="pKonto">${MUENZE}<span><b>${konto.name ? esc(konto.name) : 'Konto'}</b><small>${konto.name ? 'Angemeldet, alles ist gespeichert' : 'Münzen und Sachen für immer speichern'}</small></span></button>`}<button class="knopf haupt" id="pok">Fertig</button>`);
  if ($('pKonto')) $('pKonto').onclick = () => kontoblatt.oeffne(() => profilWahl(danach, inHasen));
  for (const b of i.querySelectorAll('[data-f]')) b.onclick = () => { if (raum) profil.fig = b.dataset.f; else figurNehmen(b.dataset.f); for (const x of i.querySelectorAll('[data-f]')) x.setAttribute('aria-pressed', x === b); };
  $('pok').onclick = () => {
    const alt = FIG[profil.fig].name;
    profil.name = $('pname').value.trim() || profil.name || alt;
    lager.set('name', profil.name); lager.set('fig', profil.fig);
    if (raum) sende({ t: 'fig', fig: profil.fig, ep: erfahrung(profil.fig) });
    if (ws?.readyState === 1) ws.send(JSON.stringify({ t: 'profil', ...ichBin() }));
    schliess(); if (!raum) startseite(); danach?.();
  };
}
/* Am Fernseher das Spiel aussuchen oder wechseln; die Handys bleiben verbunden */
let tvFragt = false;
function tvSpielwahl() {
  const n = raum.plaetze.filter(p => !p.bot).length;
  const i = zeige(`<h2>Was spielt ihr?</h2><div class="tvwahl">${REGALE.flatMap(([, l]) => l).map(k => `<button data-s="${k}" style="--f:${INFO[k].f}" ${n > SPIELE[k].max ? 'disabled' : ''}>${BILD[k]}<b>${INFO[k].name}</b><small>${tvArt(k)}${n > SPIELE[k].max ? `, höchstens ${SPIELE[k].max}` : ''}</small></button>`).join('')}</div>`);
  blatt.classList.add('breitblatt'); blatt.onclose = () => blatt.classList.remove('breitblatt');
  for (const b of i.querySelectorAll('[data-s]')) b.onclick = () => { lager.set('tvspiel', b.dataset.s); const k = b.dataset.s; schliess(); if (k !== raum?.spiel) sende({ t: 'spiel', spiel: k }); };
  i.querySelector(`[data-s="${raum.spiel}"]:not(:disabled)`)?.focus();
}
const tvArt = k => (SPIELE[k].geteilt ? 'Geteiltes Bild' : ['brawl', 'burgen', 'golf'].includes(k) ? 'Alle in einem Bild' : ['uno', 'okey', 'schiffe', 'schere'].includes(k) ? 'Geheimes auf dem Handy' : 'Gemeinsames Brett');
/* Diese Seite wird zum Bildschirm; die Spieler kommen mit ihren Handys dazu. */
function tvWahl(k) {
  zeige(`<h2>Am Fernseher spielen</h2><p>Öffne <b>dilekemre.de</b> im Browser deines Fernsehers und drück dort diesen Knopf. Dann erscheint ein Code, mit dem eure Handys zu Controllern werden.</p>
  <button class="knopf haupt" data-netz id="tvJa">Das hier ist der Fernseher</button><button class="knopf" id="tvNein">Zurück</button>`);
  $('tvNein').onclick = schliess;
  $('tvJa').onclick = () => { document.documentElement.requestFullscreen?.().catch(() => {}); schliess(); lokal = null; chat = []; tvFragt = !k; sende({ t: 'neu', spiel: k || lager.get('tvspiel') || 'brawl', tv: true }); };
  netz(); $('tvJa').focus();
}
const mapName = (g, x) => g.kartenNamen?.[x] ?? KARTEN[x]?.name ?? x;
const kartenWahl = (g, jetzt) => (g.karten?.length > 1 ? `<div class="anzahl karten"><span>${g.wahlName || (g.id === 'boss' ? 'Level' : 'Map')}</span>${g.karten.map(x => `<button data-k="${x}" aria-pressed="${x === jetzt}">${mapName(g, x)}</button>`).join('')}</div>` : '');
function spielWahl(k) {
  const g = SPIELE[k], wahl = g.max > g.min && g.max > 2 && !g.ohneHelfer, ab = ALLEIN.includes(k) ? 1 : Math.max(2, g.min);
  let n = g.id === 'flug' ? 3 : ALLEIN.includes(k) ? 1 : g.max, karte = g.karten?.[0];
  const zahlen = Array.from({ length: g.max - ab + 1 }, (_, i) => ab + i);
  const i = zeige(`${HELDEN.includes(k) ? `<div class="banner">${BILD[k]}</div>` : kachel(k).replace('<button class="kachel"', '<div class="kachel schau"').replace('</button>', '</div>').replace(/data-s="\w+"/, '')}<h2>${INFO[k].name}</h2><p>${INFO[k].hilfe}</p>${muenzHilfe(k)}
  ${k === 'arena' || k === 'boss' ? `<div class="waffenreihe">${ARSENAL[profil.fig].map((w, i) => `<div><img src="bilder/waffe-${profil.fig}-${i}.webp" width="260" height="130" alt="">${w.name}</div>`).join('')}</div>` : ''}
  ${k === 'hasen' ? stufenkasten(profil.fig) : ''}
  ${kartenWahl(g, karte)}
  <button class="knopf haupt" data-netz id="wZufall">${ALLEIN.includes(k) && !['huepf', 'golf'].includes(k) ? 'Online mit anderen' : 'Online gegen irgendwen'}</button>
  <button class="knopf gelb" data-netz id="wFreund">Raum für Freunde öffnen</button>
  <button class="knopf" id="wPc">${['wald', 'hotel', 'hasen', 'huepf', 'burgen', 'golf'].includes(k) ? 'Allein spielen' : k === 'boss' ? 'Ohne Internet spielen' : 'Gegen den Computer'}</button>
  ${wahl ? `<div class="anzahl"><span>${['huepf', 'golf'].includes(k) ? 'Du und Computergegner' : ALLEIN.includes(k) ? 'Du und Computer-Helfer' : 'Spieler am Tisch'}</span>${zahlen.map(z => `<button data-n="${z}" aria-pressed="${z === n}">${z}</button>`).join('')}</div>` : ''}
  <button class="knopf" id="wRek">Bestenliste</button>
  <button class="knopf" id="wTv">Am Fernseher spielen</button>
  <button class="knopf" id="wFig">Figur wechseln: ${FIG[profil.fig].name}</button>`);
  for (const b of i.querySelectorAll('[data-n]')) b.onclick = () => { n = +b.dataset.n; for (const x of i.querySelectorAll('[data-n]')) x.setAttribute('aria-pressed', x === b); };
  $('wPc').onclick = () => { schliess(); gegenComputer(k, n, karte); };
  for (const b of i.querySelectorAll('[data-k]')) b.onclick = () => { karte = b.dataset.k; for (const x of i.querySelectorAll('[data-k]')) x.setAttribute('aria-pressed', x === b); if (karte === 'uebung') i.querySelector('[data-n="2"]')?.click(); };
  $('wZufall').onclick = () => mitName(() => { schliess(); lokal = null; chat = []; sende({ t: 'schnell', spiel: k, karte: karte === 'uebung' ? 'schloss' : karte }); }); // geübt wird nicht mit Fremden
  $('wFreund').onclick = () => mitName(() => { schliess(); lokal = null; chat = []; sende({ t: 'neu', spiel: k, karte }); });
  $('wTv').onclick = () => tvWahl(k); $('wRek').onclick = () => besten.oeffne(k, karte, () => spielWahl(k));
  $('wFig').onclick = () => profilWahl(() => spielWahl(k), k === 'hasen');
  netz();
}

// ---- Raum ----
function raumZeigen(alt) {
  const neu = $('raum').hidden || alt?.spiel !== raum.spiel;
  if (neu) {
    ansicht?.weg?.(); ansicht = null;
    halleWeg(); $('start').hidden = true; $('raum').hidden = false; schliess(); scrollTo(0, 0);
    if (!lokal && !istTv()) history.replaceState(null, '', '?raum=' + raum.code);
    $('raum').innerHTML = `<div id="getrennt" hidden>Verbindung weg. Ich verbinde neu …</div><header class="kopfzeile">${rund('kRaus', 'zurueck', 'Verlassen')}<h2></h2>${rund('kHilfe', 'hilfe', 'So geht es')}${lokal || istTv() ? '' : rund('kChat', 'chat', 'Chat')}</header><div id="koerper" style="display:contents"></div>`;
    $('kRaus').onclick = () => {
      if (raum.status !== 'spiel') return heim();
      zeige('<h2>Spiel verlassen?</h2><button class="knopf haupt" id="jaRaus">Ja, verlassen</button><button class="knopf" id="neinRaus">Weiterspielen</button>');
      $('jaRaus').onclick = heim; $('neinRaus').onclick = schliess;
    };
    $('kHilfe').onclick = () => { zeige(`<h2>${INFO[raum.spiel].name}</h2><p>${INFO[raum.spiel].hilfe}</p>${muenzHilfe(raum.spiel)}<button class="knopf haupt" id="okH">Alles klar</button>`); $('okH').onclick = schliess; };
    if ($('kChat')) $('kChat').onclick = chatAuf;
    $('raum').classList.toggle('tv', istTv()); if (istTv()) wachBleiben();
  }
  raumKopf();
  if (raum.status === 'warten') { ansicht?.weg?.(); ansicht = null; lobby(); return; }
  if (!ansicht || ansicht.runde !== raum.runde) { if (alt && alt.runde !== raum.runde) schliess(); spielStart(); }
  $('ende')?.remove(); ansicht?.raumNeu?.();
  leiste();
  if (raum.status === 'ende') ende(alt);
}
function raumKopf() {
  $('raum').querySelector('h2').innerHTML = `${INFO[raum.spiel].name}${lokal ? '' : `<small>${raum.code}</small>`}`;
  const tvFehlt = raum.tv && !raum.tvDa && !istTv();
  $('getrennt').textContent = online && tvFehlt ? 'Der Fernseher ist kurz weg. Ich warte …' : 'Verbindung weg. Ich verbinde neu …'; $('getrennt').hidden = !!lokal || online && !tvFehlt;
}
let losUhr;
/* Lobby am Fernseher: groß genug für die Couch, bedienbar mit der Fernbedienung */
function tvLobby() {
  const g = SPIELE[raum.spiel], voll = raum.plaetze.length >= raum.max, bots = raum.plaetze.some(p => p.bot), da = raum.plaetze.some(p => !p.bot), fokus = document.activeElement?.id || document.activeElement?.dataset?.k;
  $('koerper').innerHTML = `<div class="tvlobby"><section>${qrBild(`${location.origin}/?raum=${raum.code}`)}<p>Raumcode</p><b class="tvcode">${raum.code}</b></section>
  <section><h1>${INFO[raum.spiel].name}</h1><ol><li>Kamera am Handy öffnen und den Code scannen</li><li>Name und Figur aussuchen</li><li>${g.geteilt ? 'Jeder hat am Fernseher sein eigenes Bild, das Handy ist der Controller' : raum.spiel === 'golf' ? 'Handy gut festhalten: Es ist jetzt dein Golfschläger' : ['brawl', 'burgen'].includes(raum.spiel) ? 'Handy quer halten: Es ist jetzt dein Controller' : 'Der Tisch steht am Fernseher, gespielt wird auf dem Handy'}</li></ol>
  <div class="tvbuehne">${Array.from({ length: raum.max }, (_, i) => { const p = raum.plaetze[i]; return p ? `<div class="sitz" style="--sf:var(--s${i})">${figur(p.fig, '', p.aus)}<b>${esc(p.name)}</b><small>${p.bot ? 'Computer' : 'Bereit'}</small></div>` : '<div class="sitz frei"><div class="platzhalter">+</div><b>Frei</b><small>&nbsp;</small></div>'; }).join('')}</div>
  ${kartenWahl(g, raum.karte)}
  <div class="reihe"><button class="knopf" id="tvAnders">Anderes Spiel</button>${g.ohneHelfer ? '' : `<button class="knopf" id="botWeg" ${bots ? '' : 'disabled'}>Computer weg</button><button class="knopf" id="botDazu" ${voll ? 'disabled' : ''}>Computer dazu</button>`}<button class="knopf haupt" id="lStart" ${da ? '' : 'disabled'}>${da ? 'Spiel starten' : 'Warte auf Handys …'}</button></div></section></div>`;
  for (const b of $('koerper').querySelectorAll('[data-k]')) b.onclick = () => sende({ t: 'karte', karte: b.dataset.k });
  if (!g.ohneHelfer) { $('botDazu').onclick = () => sende({ t: 'bot', n: 1 }); $('botWeg').onclick = () => sende({ t: 'bot', n: -1 }); }
  $('tvAnders').onclick = tvSpielwahl; $('lStart').onclick = () => sende({ t: 'start' });
  const alt = fokus && ($(fokus) || $('koerper').querySelector(`[data-k="${fokus}"]`));
  if (!blatt.open) (alt && !alt.disabled && fokus !== 'kRaus' && !(da && fokus === 'tvAnders') ? alt : da ? $('lStart') : $('tvAnders')).focus();
  if (tvFragt) { tvFragt = false; tvSpielwahl(); }
}
let wach = null;
/* Der Fernseher soll beim Spielen nicht in den Bildschirmschoner gehen. */
async function wachBleiben() { try { if (!wach || wach.released) wach = await navigator.wakeLock?.request('screen'); } catch { /* geht nicht überall */ } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && istTv()) wachBleiben(); });
/* Browser geben Ton erst nach einem Tastendruck frei. Nach einem Neuladen fehlt der am Fernseher, deshalb sagt er es selbst */
let tonSteht = 0;
setInterval(() => {
  const aus = istTv() && tonAn() && kontext()?.state !== 'running'; tonSteht = aus ? tonSteht + 1 : 0; let k = $('tvTon'); if (!aus) return k?.remove();
  if (tonSteht < 2 || k || blatt.open) return; k = el('<button class="knopf haupt" id="tvTon">Ton an: Drück OK auf der Fernbedienung</button>'); k.onclick = () => { kontext(); k.remove(); }; document.body.append(k); if (raum.status === 'spiel' || !document.activeElement || document.activeElement === document.body) k.focus();
}, 1000);
/* Fernbedienung: Pfeiltasten springen zum nächsten Knopf in dieser Richtung. */
addEventListener('keydown', e => {
  const r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!r || !(istTv() || IST_FERNSEHER) || raum && raum.status === 'spiel' && !blatt.open || document.activeElement?.tagName === 'INPUT' && r[0]) return;
  const bereich = blatt.open ? blatt : laden?.offen ? laden.el : $('ende') || ($('raum').hidden ? $('start') : $('raum')), alle = [...bereich.querySelectorAll('button:not(:disabled),input')].filter(x => x.offsetWidth), jetzt = document.activeElement;
  e.preventDefault();
  if (!alle.includes(jetzt)) return alle[0]?.focus();
  const m = x => { const q = x.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, a = m(jetzt); let best = null, wert = Infinity;
  for (const x of alle) { const b = m(x), d = [b[0] - a[0], b[1] - a[1]], vor = d[0] * r[0] + d[1] * r[1], quer = Math.abs(d[0] * r[1]) + Math.abs(d[1] * r[0]); if (x !== jetzt && vor > 4 && vor + quer * 2 < wert) { wert = vor + quer * 2; best = x; } }
  best?.focus(); best?.scrollIntoView({ block: 'nearest' });
});
function lobby() {
  if (istTv()) return tvLobby();
  const chef = raum.ich === raum.chef, voll = raum.plaetze.length >= raum.max, bots = raum.plaetze.some(p => p.bot), fehlen = raum.min - raum.plaetze.length;
  $('koerper').innerHTML = `<div class="lobby"><div class="buehne">${raum.plaetze.map((p, i) => `<div class="sitz${randfarbe(p.st) ? ' rand' : ''}"${randfarbe(p.st) ? ` style="--r:${randfarbe(p.st)}"` : ''}>${figur(p.fig, '', p.aus)}${esc(p.name)}${p.st ? `<br>${abzeichen(p.st)}` : ''}<small>${i === raum.ich ? 'Du' : p.bot ? 'Computer' : 'Bereit'}</small></div>`).join('')}${voll ? '' : `<div class="sitz frei"><div class="platzhalter">+</div>${raum.offen ? 'Suche …' : 'Frei'}<small>&nbsp;</small></div>`}</div>
  ${raum.offen ? '<h3 id="los" style="text-align:center">Wir suchen jemanden für dich …</h3>' : `${raum.tv ? `<p style="text-align:center;font-weight:600">Du bist dabei! Schau auf den Fernseher. ${raum.spiel === 'golf' ? 'Dein Handy ist gleich der Golfschläger.' : geteilt() || ['brawl', 'burgen'].includes(raum.spiel) ? 'Dein Handy ist gleich der Controller.' : 'Gespielt wird gleich hier auf dem Handy.'}</p>` : ''}<div class="codebox"><span>Raumcode</span><b>${raum.code}</b></div><button class="knopf gelb" id="teilen">Freunde einladen</button>`}
  ${raum.max > 2 && chef && !raum.offen && !SPIELE[raum.spiel].ohneHelfer ? `<div class="reihe"><button class="knopf" id="botWeg" ${bots ? '' : 'disabled'}>Computer weg</button><button class="knopf" id="botDazu" ${voll ? 'disabled' : ''}>Computer dazu</button></div>` : ''}
  ${raum.offen ? '' : chef ? kartenWahl(SPIELE[raum.spiel], raum.karte) : SPIELE[raum.spiel].karten?.length > 1 ? `<p style="text-align:center">${raum.spiel === 'boss' ? '' : `${SPIELE[raum.spiel].wahlName || 'Map'}: `}${mapName(SPIELE[raum.spiel], raum.karte)}</p>` : ''}
  <div class="reihe"><button class="knopf" id="lFig">Figur wechseln</button>${chef ? `<button class="knopf haupt" id="lStart">${fehlen > 0 ? 'Mit Computer starten' : 'Spiel starten'}</button>` : ''}</div>
  ${chef ? '' : '<p style="text-align:center;color:var(--leise)">Gleich geht es los. Wer den Raum geöffnet hat, startet das Spiel.</p>'}</div>`;
  for (const b of $('koerper').querySelectorAll('[data-k]')) b.onclick = () => sende({ t: 'karte', karte: b.dataset.k });
  $('lFig').onclick = () => profilWahl();
  if ($('lStart')) $('lStart').onclick = () => sende({ t: 'start' });
  if ($('botDazu')) { $('botDazu').onclick = () => sende({ t: 'bot', n: 1 }); $('botWeg').onclick = () => sende({ t: 'bot', n: -1 }); }
  if ($('teilen')) $('teilen').onclick = teilen;
  clearInterval(losUhr);
  if (raum.los) {
    const um = Date.now() + raum.los, z = () => { if ($('los')) $('los').textContent = `Es geht los in ${Math.max(0, Math.ceil((um - Date.now()) / 1000))} …`; else clearInterval(losUhr); };
    z(); losUhr = setInterval(z, 300); ton('chat');
  }
}
async function teilen() {
  const url = `${location.origin}/?raum=${raum.code}`, text = `Spiel mit mir ${INFO[raum.spiel].name}! Raumcode: ${raum.code}`;
  try {
    if (navigator.share) return await navigator.share({ title: 'dilekemre', text, url });
    await navigator.clipboard.writeText(url); hinweis('Link kopiert');
  } catch (e) { if (e.name !== 'AbortError') hinweis(url); }
}
const LADEN = {
  uno: () => import('./spiele/uno.js'), mensch: () => import('./spiele/mensch.js'), okey: () => import('./spiele/okey.js'), viergewinnt: () => import('./spiele/viergewinnt.js'), arena: () => import('./spiele/arena.js'), boss: () => import('./spiele/arena.js'), wald: () => import('./spiele/wald.js'), hotel: () => import('./spiele/hotel.js'), hasen: () => import('./spiele/hasen.js'), brawl: () => import('./spiele/brawl.js'),
  tictactoe: () => import('./spiele/tictactoe.js'), memory: () => import('./spiele/memory.js'), schiffe: () => import('./spiele/schiffe.js'), schere: () => import('./spiele/schere.js'), flug: () => import('./spiele/flug.js'), huepf: () => import('./spiele/huepf.js'), burgen: () => import('./spiele/burgen.js'), golf: () => import('./spiele/golf.js')
};
async function spielStart() {
  ansicht?.weg?.();
  const meins = ansicht = { runde: raum.runde, bereit: false };
  if (!istTv()) merken(raum.spiel); besten.neueRunde(); muenzen.neueRunde(); if (mzRunde !== raum.runde + raum.code) mz = null; leisteAlt = '';
  $('koerper').innerHTML = '<div class="leiste"></div><div id="feld"></div>';
  $('raum').classList.toggle('dunkel', !!SPIELE[raum.spiel].karten || raum.spiel === 'huepf' || geteilt());
  let modul;
  try { modul = await (!geteilt() ? LADEN[raum.spiel]() : istTv() ? import('./spiele/tvgeteilt.js') : import('./spiele/tvpad.js')); } catch { return hinweis('Das Spiel konnte nicht geladen werden. Lade die Seite neu.'); }
  if (ansicht !== meins) return;
  const a = await modul.default($('feld'), {
    ich: raum.ich, tv: istTv(), controller: !!raum.tv && !istTv(), raum: () => raum, zug: z => { if (!istTv()) sende({ t: 'zug', z }); }, sende, hinweis, ton, zeige, schliess, el, esc, kopf,
    farbe: i => `var(--s${i})`, name: i => (i === raum.ich ? 'Du' : raum.plaetze[i].name)
  });
  if (ansicht !== meins) return a.weg?.();
  Object.assign(meins, a, { bereit: true });
  if (a.ohneLeiste) $('koerper').querySelector('.leiste').hidden = true;
  if (mz) ansicht.muenz?.({ ...mz, e: [] }); muenzZahl(); if (stand) spielZeigen();
}
function spielZeigen() {
  if (!ansicht?.bereit) return;
  ansicht.neu(stand, standRoh); leiste();
}
let leisteAlt = '';
/* Gesammelte Münzen dieser Runde: kommt nur, wenn sich etwas geändert hat. Steht in der Leiste bei jedem Namen, ohne Leiste als kleine Marke am Rand */
let mz = null, mzRunde = '', mzNeu = [], mzUhr;
function muenzStand(m) {
  const da = raum.runde + raum.code, alt = mzRunde === da ? mz?.mu : null; mz = m; mzRunde = da; mzNeu = m.mu.map((n, i) => (alt && n > alt[i] ? n - alt[i] : 0));
  if (mzNeu.some((n, i) => n && (istTv() || i === raum.ich)) && ansicht?.bereit) ton('muenze');
  if (ansicht?.bereit) { ansicht.muenz?.(m); leiste(); muenzZahl(); } clearTimeout(mzUhr); if (mzNeu.some(Boolean)) mzUhr = setTimeout(() => { mzNeu = []; if (raum && ansicht?.bereit) leiste(); }, 1100);
}
function muenzZahl() {
  const l = $('koerper')?.querySelector('.leiste'), n = mz?.mu[raum.ich]; let q = $('mzahl'); if (!l?.hidden || n === undefined || raum.tv && geteilt() || raum.karte === 'uebung') return q?.remove();
  if (!q) { q = el(`<div id="mzahl" aria-label="Münzen">${MUENZE}<b></b></div>`); $('raum').append(q); } q.className = `mz-${raum.spiel}`;
  q.lastChild.textContent = n; if (mzNeu[raum.ich]) { void q.offsetWidth; q.classList.add('hopp'); }
}
const mzMarke = i => (mz && !SPIELE[raum.spiel].geteilt ? `<em class="mz ${mzNeu[i] ? 'hopp' : ''}">${mzNeu[i] ? `<s>+${mzNeu[i]}</s>` : ''}${MUENZE}${mz.mu[i] || 0}</em>` : '');
function leiste() {
  const l = $('koerper')?.querySelector('.leiste');
  if (!l || !raum || l.hidden) return;
  const t = stand && ansicht?.leiste ? ansicht.leiste(stand) : [];
  l.classList.toggle('vier', raum.plaetze.length > 2);
  const h = raum.plaetze.map((p, i) => `<div class="${t[i]?.an && raum.status === 'spiel' ? 'an' : ''} ${p.da ? '' : 'weg'}" style="--sf:${t[i]?.farbe || `var(--s${i})`}">${kopf(p.fig, p.aus)}<span><b>${esc(i === raum.ich ? 'Du' : p.name)}</b><i>${p.da ? t[i]?.text ?? '' : 'getrennt'}</i></span>${p.bot ? '' : mzMarke(i)}</div>`).join('');
  if (h === leisteAlt && l.childElementCount) return;
  const blasen = [...l.children].map(c => c.querySelector('.blase'));
  leisteAlt = h; l.innerHTML = h;
  blasen.forEach((b, i) => { if (b && l.children[i]) l.children[i].append(b); });
}
function blase(i, text) {
  const z = $('koerper')?.querySelector('.leiste')?.children[i];
  if (!z || z.parentElement.hidden || raum.status === 'warten') { if (i !== raum.ich) hinweis(`${raum.plaetze[i]?.name}: ${text}`); return; }
  z.querySelector('.blase')?.remove();
  const b = el('<div class="blase"></div>'); b.textContent = text; z.append(b); setTimeout(() => b.remove(), 3200);
}
function ende(alt) {
  const s = raum.sieger, schirm = istTv(), ich = s.includes(raum.ich), menschen = raum.plaetze.filter(p => !p.bot && p.da), allein = raum.plaetze.length === 1 && (!ALLEIN.includes(raum.spiel) || ['huepf', 'golf'].includes(raum.spiel));
  if (alt?.status === 'spiel') { if (ich && !allein) lager.set('siege', +(lager.get('siege') || 0) + 1); ton(ich || schirm ? 'sieg' : 'verloren'); if (s.length && !allein && (ich || schirm)) konfetti($('raum'), 7); }
  const text = raum.spiel === 'hasen' && !s.length && stand?.gundi?.art === 'sirto' ? 'Sirto hat gewonnen!' : ansicht?.endText?.() ?? INFO[raum.spiel].ende?.(s) ?? (allein ? `${stand?.pkt?.[0] ?? 0} Tore geschafft` : !s.length ? 'Unentschieden' : s.length > 1 ? 'Gleichstand!' : ich ? 'Du hast gewonnen!' : `${esc(raum.plaetze[s[0]].name)} gewinnt`);
  const bereit = !!raum.plaetze[raum.ich]?.bereit, kompakt = raum.tv && !schirm, over = raum.spiel === 'hasen' && (schirm ? !s.length : !ich); if (raum.spiel === 'hasen' && !schirm) merkeErfahrung(raum.plaetze[raum.ich]?.fig, stand?.sp?.[raum.ich]?.ep);
  const e = el(`<div id="ende" class="${schirm ? 'schirm' : kompakt ? 'klein' : over ? 'over' : ''}">${over ? '<div class="gameover"><b>GAME OVER</b><span>du Flüchtling</span></div>' : ''}<div class="sieger">${(s.length ? s : raum.plaetze.map((_, i) => i)).map(i => (raum.spiel === 'hotel' ? `<img class="echt" src="bilder/echt-${raum.plaetze[i].fig}.webp" alt="">` : ansicht?.bildVon?.(i) ? `<img class="echt huepfer" src="${ansicht.bildVon(i)}" alt="">` : figur(raum.plaetze[i].fig, s.length ? 'jubel' : '', raum.plaetze[i].aus))).join('')}</div><h2>${text}</h2>
  ${raum.spiel === 'hasen' && !schirm ? uebersicht(stand?.sp?.[raum.ich], raum.plaetze[raum.ich]?.fig) : ''}
  ${allein ? '' : `<p class="stand">Siege: ${raum.plaetze.map(p => `${esc(p.name)} ${p.siege}`).join(' · ')}</p>`}
  <p class="muenzzeile" id="eMuenz" hidden></p>
  <button class="rekknopf" id="eRek">${POKAL}<span></span></button>
  <div class="reihe"><button class="knopf" id="eHeim">${schirm ? 'Zur Lobby' : 'Andere Spiele'}</button><button class="knopf haupt" id="eNoch" ${bereit ? 'disabled' : ''}>${bereit ? 'Warte auf die anderen …' : 'Noch einmal'}</button></div>
  ${!schirm && menschen.length > 1 && !bereit && raum.plaetze.some(p => p.bereit) ? '<p>Die andere Person will noch einmal spielen!</p>' : ''}</div>`);
  if (alt?.status === 'ende') { e.style.animation = 'none'; e.classList.add('schonda'); }
  $('feld').append(e); if (raum.spiel === 'hasen' && !schirm && alt?.status === 'spiel') sende({ t: 'fig', fig: raum.plaetze[raum.ich].fig, ep: erfahrung(raum.plaetze[raum.ich].fig) }); // neue Erfahrung gleich melden, damit sie in der nächsten Runde zählt

  besten.amEnde(); muenzen.amEnde(); $('eRek').onclick = () => besten.oeffne(raum.spiel, raum.karte);
  $('eHeim').onclick = schirm ? () => sende({ t: 'lobby' }) : heim; if (schirm) $('eNoch').focus(); $('eNoch').onclick = () => sende({ t: 'nochmal' });
}

// ---- Chat ----
function chatFuellen() {
  const l = $('chatliste');
  l.innerHTML = chat.map(m => (m.name ? `<p>${kopf(m.fig, m.aus)}<span><b>${esc(m.name)}:</b> ${esc(m.text)}</span></p>` : `<p class="sys">${esc(m.text)}</p>`)).join('') || '<p class="sys">Noch keine Nachrichten.</p>';
  l.scrollTop = l.scrollHeight;
}
function chatAuf() {
  $('kChat').classList.remove('neu');
  const i = zeige(`<h2>Chat</h2><div id="chatliste"></div><div class="emos">${EMOS.map((e, k) => `<button data-e="${k}">${e}</button>`).join('')}</div><form class="senden"><input type="text" id="ctext" maxlength="120" placeholder="Nachricht" aria-label="Nachricht" autocomplete="off"><button class="knopf haupt">Senden</button></form>`, () => { blatt.innerHTML = ''; });
  chatFuellen();
  for (const b of i.querySelectorAll('[data-e]')) b.onclick = () => { sende({ t: 'emo', e: +b.dataset.e }); schliess(); };
  i.querySelector('form').onsubmit = e => { e.preventDefault(); const t = $('ctext').value.trim(); if (t) sende({ t: 'chat', text: t }); $('ctext').value = ''; };
}

startseite(); verbinden(); if (IST_FERNSEHER) $('kTv')?.focus();
const link = new URLSearchParams(location.search).get('raum');
if (link && /^[a-z]{4}$/i.test(link)) { will = null; const c = link.toUpperCase(); mitName(() => { if (raum?.code === c) return; if (online) beitreten(c); else will = c; }); }
