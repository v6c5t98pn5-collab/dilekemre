/* Spielserver: verteilt Leute auf Räume. Start: bun server/server.js */
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { Raum, Regel, sauber } from '../regeln/raum.js';
import { SPIELE, FIGUREN } from '../regeln/alle.js';
import { Rekorde } from './rekorde.js';

const PORT = +(process.env.PORT || 8787), ERLAUBT = /^https:\/\/(www\.)?dilekemre\.de$/;
const raeume = new Map(), leute = new Map(); // leute: key → ws
// Bestenlisten: nur der echte Dienst schreibt in die echte Datei, Testserver merken sich alles nur bis zum Ende
const rekorde = new Rekorde(process.env.REKORD_DATEI || (process.env.VERSION_DATEI ? homedir() + '/.local/share/spielserver/rekorde.json' : null));
const gebucht = new Set(); // Ergebnisse vom Handy, die schon gezählt sind (falls sie doppelt ankommen)
const ZEICHEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

function neuerCode() {
  let c;
  do c = Array.from({ length: 4 }, () => ZEICHEN[Math.floor(Math.random() * ZEICHEN.length)]).join(''); while (raeume.has(c));
  return c;
}
const figurVon = f => (Object.hasOwn(FIGUREN, f) ? f : 'emre');
function eintragen(key, name, fig, spiel, karte, w) {
  const ws = leute.get(key), m = rekorde.trage(key, ws?.data.name || name, figurVon(fig), spiel, karte, w);
  if (m) ws?.send(JSON.stringify(m));
}
function oeffnen(spiel, offen, karte) {
  if (raeume.size >= 400) throw new Regel('Gerade ist zu viel los. Versuch es gleich noch einmal.');
  const r = new Raum({ code: neuerCode(), spiel, karte, offen, leer: x => { raeume.delete(x.code); melden(); }, geaendert: melden, rekord: (p, ...e) => eintragen(p.key, p.name, p.fig, ...e) });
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
    rekorde.profil(d.key, d.name, figurVon(d.fig)); leute.set(d.key, ws); ws.subscribe('alle'); melden();
    // Nach einer Unterbrechung zurück in den laufenden Raum
    const r = d.raum || [...raeume.values()].find(x => x.platz(d.key) >= 0 || x.tv?.key === d.key);
    if (r && !r.zu) betreten(ws, r); else { d.raum = null; ws.send('{"t":"frei"}'); }
    return;
  }
  if (!d.key) return;
  if (m.t === 'profil') { d.name = sauber(m.name, 14); d.fig = String(m.fig); d.ep = m.ep; rekorde.profil(d.key, d.name, figurVon(d.fig)); if (d.raum) d.raum.nachricht(d.key, { t: 'fig', fig: d.fig, ep: d.ep }); return; }
  if (m.t === 'rekorde') { const a = m.spiel ? rekorde.liste(d.key, String(m.spiel), m.karte) : rekorde.alle(d.key); if (a) ws.send(JSON.stringify(a)); return; }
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

for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { rekorde.sichern(); process.exit(0); });

/* Neue Version online? Dann neu starten (macht systemd), sobald niemand spielt, spätestens nach 15 Minuten. */
const V = process.env.VERSION_DATEI;
if (V && existsSync(V)) {
  const lies = () => { try { return readFileSync(V, 'utf8'); } catch { return start; } };
  const start = lies();
  let seit = 0;
  setInterval(() => {
    if (lies() === start) { seit = 0; return; }
    seit ||= Date.now();
    if (![...raeume.values()].some(r => r.status === 'spiel') || Date.now() - seit > 900000) { rekorde.sichern(); process.exit(0); }
  }, 5000);
}
