/* Spielserver: verteilt Leute auf Räume. Start: bun server/server.js */
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { Raum, Regel, sauber } from '../regeln/raum.js';
import { SPIELE, FIGUREN } from '../regeln/alle.js';
import { lohn, gibtMuenzen, SIEG } from '../regeln/muenzen.js';
import { Bremse, Konten } from './konten.js';
import { Rekorde } from './rekorde.js';

const PORT = +(process.env.PORT || 8787), ERLAUBT = /^https:\/\/(www\.)?dilekemre\.de$/;
const raeume = new Map(), leute = new Map(); // leute: key → ws
// Bestenlisten: nur der echte Dienst schreibt in die echte Datei, Testserver merken sich alles nur bis zum Ende
const rekorde = new Rekorde(process.env.REKORD_DATEI || (process.env.VERSION_DATEI ? homedir() + '/.local/share/spielserver/rekorde.json' : null));
// Konten, Münzen und gekaufte Sachen, genauso
const konten = new Konten(process.env.KONTEN_DATEI || (process.env.VERSION_DATEI ? homedir() + '/.local/share/spielserver/konten.json' : null));
const wer = key => { const id = konten.konto(key); return id ? 'konto:' + id : key; }; // unter diesem Namen laufen die Rekorde: mit Konto auf allen Geräten derselbe
const gebucht = new Set(); // Ergebnisse vom Handy, die schon gezählt sind (falls sie doppelt ankommen)
const ZEICHEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

function neuerCode() {
  let c;
  do c = Array.from({ length: 4 }, () => ZEICHEN[Math.floor(Math.random() * ZEICHEN.length)]).join(''); while (raeume.has(c));
  return c;
}
const figurVon = f => (Object.hasOwn(FIGUREN, f) ? f : 'emre');
function eintragen(key, name, fig, spiel, karte, w) {
  const ws = leute.get(key), m = rekorde.trage(wer(key), ws?.data.name || name, figurVon(fig), spiel, karte, w, konten.aussehen(key, figurVon(fig)));
  if (m) ws?.send(JSON.stringify(m));
}
/* Name, Figur und Aussehen für die Bestenlisten */
const zeigen = d => rekorde.profil(wer(d.key), d.name, figurVon(d.fig), konten.aussehen(d.key, figurVon(d.fig)));
/* Was sich am Aussehen geändert hat, sehen auch die Leute im selben Raum */
const stand = ws => { ws.send(JSON.stringify(konten.stand(ws.data.key))); ws.data.raum?.umgezogen(ws.data.key); };
/* Neuer Stand für alle Geräte desselben Kontos */
function standAlle(ws) { const id = konten.konto(ws.data.key); if (!id) return stand(ws); for (const [k, w] of leute) if (konten.konto(k) === id) stand(w); }
function muenzen(key, spiel, n, dauer, sieg, computer) {
  const e = konten.verdient(key, lohn(spiel, n, dauer, sieg), computer), ws = leute.get(key); if (!e || !ws) return;
  ws.send(JSON.stringify({ t: 'muenzen', spiel, n, sieg: !!sieg, ...e })); standAlle(ws);
}
/* Ergebnis eines Raums: Bonus für den Sieg nur, wenn nicht jemand gegen sein eigenes Konto spielt */
function raumMuenzen(r, p, spiel, n, dauer, sieg) {
  const ich = wer(p.key), andere = r.menschen().filter(q => q !== p); if (andere.some(q => wer(q.key) === ich && q.name < p.name)) return; // zweimal dasselbe Konto im Raum zählt einmal
  muenzen(p.key, spiel, n, dauer, !sieg ? 0 : andere.some(q => wer(q.key) !== ich) ? SIEG.menschen : SIEG.computer, false);
}
/* Wer während des Besuchs gesperrt wird, ist gleich abgemeldet */
setInterval(() => { for (const w of leute.values()) if (w.data.id && konten.gesperrt(w.data.id)) { w.data.id = null; w.send('{"t":"angemeldet","marke":null,"neu":true}'); stand(w); } }, 5000);
/* Anmelden und alles rund ums Konto. Das Rechnen dauert, deshalb eigene Fehlermeldung. */
async function kontoTun(ws, m) {
  const d = ws.data, noch = () => leute.get(d.key) === ws;
  if (d.rechnet) return; d.rechnet = true;
  try {
    if (m.tu === 'ab') { konten.abmelden(d.key, m.marke); ws.send('{"t":"angemeldet","marke":null}'); return stand(ws); }
    if (!['neu', 'an', 'code', 'pw', 'weg'].includes(m.tu)) return;
    (d.bremse ||= new Bremse(8)).vor('x'); // je Verbindung
    if (m.tu === 'weg') { const id = await konten.loeschen(d.key, m); rekorde.loesche('konto:' + id); for (const [k, w] of leute) if (w.data.id === id) { w.data.id = null; w.send('{"t":"angemeldet","marke":null,"weg":true}'); stand(w); } return; }
    const e = m.tu === 'neu' ? await konten.anlegen(d.key, m, figurVon(d.fig), noch) : m.tu === 'an' ? await konten.anmelden(d.key, m, noch) : m.tu === 'code' ? await konten.retten(d.key, m, noch) : await konten.aendern(d.key, m);
    if (!e) return; d.bremse.gut('x');
    if (m.tu !== 'neu' && m.tu !== 'an') for (const [k, w] of leute) if (w !== ws && w.data.id === e.id) { w.data.id = null; w.send('{"t":"angemeldet","marke":null,"neu":true}'); stand(w); } // die anderen Geräte sind jetzt abgemeldet
    d.id = e.id; const k = konten.konten[e.id]; rekorde.zusammen(d.key, 'konto:' + e.id, k.name, k.fig); d.name = k.name; d.fig = k.fig; zeigen(d);
    ws.send(JSON.stringify({ t: 'angemeldet', tu: m.tu, marke: e.marke, ...(e.code ? { code: e.code } : {}) })); stand(ws);
  } catch (e) { if (e instanceof Regel) ws.send(JSON.stringify({ t: 'fehler', bei: 'konto', text: e.message })); else console.error('Konto:', e?.name); }
  finally { d.rechnet = false; }
}
function oeffnen(spiel, offen, karte) {
  if (raeume.size >= 400) throw new Regel('Gerade ist zu viel los. Versuch es gleich noch einmal.');
  const r = new Raum({ code: neuerCode(), spiel, karte, offen, leer: x => { raeume.delete(x.code); melden(); }, geaendert: melden, rekord: (p, ...e) => eintragen(p.key, p.name, p.fig, ...e), muenzen: (p, ...e) => raumMuenzen(r, p, ...e), kleid: (key, fig) => konten.aussehen(key, fig) });
  raeume.set(r.code, r);
  return r;
}
let bald = null;
function melden() {
  bald ||= setTimeout(() => {
    bald = null;
    const wartet = {};
    for (const r of raeume.values()) if (r.offen && r.platzFrei() && r.menschen().length) wartet[r.spiel] = (wartet[r.spiel] || 0) + r.menschen().length;
    server.publish('alle', JSON.stringify({ t: 'online', n: leute.size, wartet }));
  }, 300);
}
function verlassen(ws) {
  const r = ws.data.raum;
  ws.data.raum = null;
  if (r) r.raus(ws.data.key);
}
function betreten(ws, r) {
  if (ws.data.raum && ws.data.raum !== r) verlassen(ws);
  ws.data.raum = r;
  try { r.rein(ws.data.key, ws.data, m => ws.send(JSON.stringify(m))); }
  catch (e) { ws.data.raum = null; throw e; }
}
function bearbeiten(ws, m) {
  const d = ws.data;
  if (m.t === 'hallo') {
    if (d.key || !/^[0-9a-f]{32}$/.test(m.key)) return;
    Object.assign(d, { key: m.key, name: sauber(m.name, 14), fig: String(m.fig), ep: m.ep });
    const alt = leute.get(d.key);
    if (alt) { d.raum = alt.data.raum; alt.data.raum = null; alt.data.ersetzt = true; alt.close(4001, 'ersetzt'); }
    konten.merke(d.key, null); d.id = konten.weiter(d.key, m.marke); if (m.marke && !d.id) ws.send('{"t":"angemeldet","marke":null,"neu":true}');
    if (d.id) { const k = konten.konten[d.id]; d.name = k.name; d.fig = k.fig; } // Name und Figur kommen aus dem Konto
    zeigen(d); leute.set(d.key, ws); stand(ws); ws.subscribe('alle'); melden();
    // Nach einer Unterbrechung zurück in den laufenden Raum
    const r = d.raum || [...raeume.values()].find(x => x.platz(d.key) >= 0 || x.tv?.key === d.key);
    if (r && !r.zu) betreten(ws, r); else { d.raum = null; ws.send('{"t":"frei"}'); }
    return;
  }
  if (!d.key) return;
  if (m.t === 'profil') { d.name = sauber(m.name, 14); d.fig = String(m.fig); d.ep = m.ep; konten.profil(d.key, d.name, figurVon(d.fig)); zeigen(d); if (d.raum) d.raum.nachricht(d.key, { t: 'fig', fig: d.fig, ep: d.ep }); return; }
  if (m.t === 'rekorde') { const a = m.spiel ? rekorde.liste(wer(d.key), String(m.spiel), m.karte) : rekorde.alle(wer(d.key)); if (a) ws.send(JSON.stringify(a)); return; }
  if (m.t === 'konto') { kontoTun(ws, m); return; }
  if (m.t === 'kauf') { const neu = konten.kaufe(d.key, m.id); if (m.fig !== undefined) konten.zieh(d.key, m.fig, m.a); if (neu) ws.send(JSON.stringify({ t: 'gekauft', id: m.id })); zeigen(d); return standAlle(ws); }
  if (m.t === 'vogel') { // „Mein Vogel“: Antwort mit dem ganzen Stand, auch wenn etwas nicht ging
    if (m.tu === 'spiel' && (typeof m.nr !== 'string' || !/^[0-9a-z]{6,20}$/.test(m.nr))) return;
    if (m.tu === 'spiel' && konten.schonDa(d.key, m.nr)) return ws.send(JSON.stringify({ t: 'vogel', tu: 'spiel', nr: m.nr, zeit: Date.now(), ...konten.vogel(d.key, { tu: 'da' }) }));
    try { const r = konten.vogel(d.key, m); ws.send(JSON.stringify({ t: 'vogel', tu: m.tu, nr: m.nr, zeit: Date.now(), ...r })); if (r.e.kostet || r.e.lohn) standAlle(ws); }
    catch (e) { if (!(e instanceof Regel)) throw e; ws.send(JSON.stringify({ t: 'vogel', tu: m.tu, nr: m.nr, zeit: Date.now(), fehler: e.message, ...konten.vogel(d.key, { tu: 'da' }) })); }
    return;
  }
  if (m.t === 'tvmeld') { // Bericht vom Fernseher (spiele/tvgeteilt.js): nur Gerät, Bilder je Sekunde und Ton, kein Name und kein Schlüssel
    if (!SPIELE[m.s] || (d.tvMeld = (d.tvMeld || 0) + 1) > 200) return; const z = x => (Number.isFinite(x) ? x : 0), s = (x, n) => String(x ?? '').replace(/[^\w .,;:()/+-]/g, '').slice(0, n);
    console.log(`TV ${m.s} bilder=${z(m.b)} haenger=${z(m.h)} stufe=${z(m.q)} spieler=${z(m.n)} schirm=${z(m.w)}x${z(m.ho)} ton=${s(m.k, 12)} ${z(m.z)} geraet=${s(m.g, 200)}`); return;
  }
  if (m.t === 'zieh') { konten.zieh(d.key, m.fig, m.a); zeigen(d); return standAlle(ws); }
  if (m.t === 'runde') { // Münzen aus einem Spiel gegen den Computer, das im Browser lief
    if (typeof m.nr !== 'string' || !/^[0-9a-z]{6,20}$/.test(m.nr) || !gibtMuenzen(m.spiel) || !Number.isInteger(m.n) || !Number.isFinite(m.dauer)) return;
    ws.send(JSON.stringify({ t: 'gebucht', nr: m.nr })); if (!konten.schonDa(d.key, m.nr)) muenzen(d.key, m.spiel, m.n, m.dauer, m.sieg === true ? SIEG.computer : 0, true);
    return;
  }
  if (m.t === 'ergebnis') { // gegen den Computer gespielt: Das Spiel lief im Browser, hier wird nur geprüft, ob es sein kann
    if (typeof m.nr !== 'string' || !/^[0-9a-z]{6,20}$/.test(m.nr)) return;
    const nr = d.key + m.nr, jetzt = Date.now();
    if (!gebucht.has(nr)) {
      d.buchbar = Math.min(10, (d.buchbar ?? 10) + (jetzt - (d.gebucht ?? jetzt)) / 15000); d.gebucht = jetzt; // auf Dauer höchstens vier pro Minute
      if (d.buchbar < 1) return; // das Handy schickt es später noch einmal
      d.buchbar--; gebucht.add(nr); if (gebucht.size > 5000) gebucht.delete(gebucht.values().next().value);
      eintragen(d.key, FIGUREN[figurVon(m.fig)], figurVon(m.fig), m.spiel, m.karte, m.w);
    }
    ws.send(JSON.stringify({ t: 'gebucht', nr: m.nr })); return;
  }
  if (m.t === 'neu' || m.t === 'schnell') {
    if (!Object.hasOwn(SPIELE, m.spiel)) return;
    if (m.tv === true) { // Fernseher: nur Bildschirm, kein Platz
      verlassen(ws);
      d.raum = oeffnen(m.spiel, false, m.karte);
      return d.raum.fernseher(d.key, x => ws.send(JSON.stringify(x)));
    }
    const r = m.t === 'schnell' && [...raeume.values()].find(x => x.offen && x.spiel === m.spiel && x.platzFrei() && x !== d.raum);
    return betreten(ws, r || oeffnen(m.spiel, m.t === 'schnell', m.karte));
  }
  if (m.t === 'rein') {
    const r = raeume.get(sauber(m.code, 4).toUpperCase());
    if (!r) throw new Regel('Diesen Raum gibt es nicht (mehr).');
    return betreten(ws, r);
  }
  if (m.t === 'raus') return verlassen(ws);
  d.raum?.nachricht(d.key, m);
}

const server = Bun.serve({
  hostname: '127.0.0.1', port: PORT,
  fetch(req, srv) {
    if (new URL(req.url).pathname !== '/ws') return new Response('ok');
    const o = req.headers.get('origin');
    if (o && !ERLAUBT.test(o) && !process.env.TEST) return new Response('nein', { status: 403 });
    return srv.upgrade(req, { data: { marken: 60, zuletzt: Date.now() } }) ? undefined : new Response('nur WebSocket', { status: 426 });
  },
  websocket: {
    maxPayloadLength: 4096, idleTimeout: 60, sendPings: true, backpressureLimit: 256 * 1024,
    message(ws, roh) {
      const d = ws.data, jetzt = Date.now();
      const viel = d.raum?.tv?.key === d.key ? 5 : 1; // ein Fernseher spricht für bis zu vier Leute
      d.marken = Math.min(90 * viel, d.marken + (jetzt - d.zuletzt) * 0.06 * viel); d.zuletzt = jetzt; // höchstens 60 pro Sekunde
      if (--d.marken < 0) return;
      try { const m = JSON.parse(roh); if (m && typeof m === 'object') bearbeiten(ws, m); }
      catch (e) {
        if (e instanceof Regel) ws.send(JSON.stringify({ t: 'fehler', text: e.message }));
        else if (!(e instanceof SyntaxError)) console.error(e);
      }
    },
    close(ws) {
      const d = ws.data;
      if (d.ersetzt || !d.key) return;
      leute.delete(d.key); d.raum?.getrennt(d.key); melden();
    }
  }
});
console.log('Spielserver läuft auf Port ' + PORT);

for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { rekorde.sichern(); konten.sichern(); process.exit(0); });

/* Neue Version online? Dann neu starten (macht systemd), sobald niemand spielt, spätestens nach 15 Minuten. */
const V = process.env.VERSION_DATEI;
if (V && existsSync(V)) {
  const lies = () => { try { return readFileSync(V, 'utf8'); } catch { return start; } };
  const start = lies();
  let seit = 0;
  setInterval(() => {
    if (lies() === start) { seit = 0; return; }
    seit ||= Date.now();
    if (![...raeume.values()].some(r => r.status === 'spiel') || Date.now() - seit > 900000) { rekorde.sichern(); konten.sichern(); process.exit(0); }
  }, 5000);
}
