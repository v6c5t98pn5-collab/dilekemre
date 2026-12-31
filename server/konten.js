/* Konten, Münzen und gekaufte Sachen. Der Server entscheidet alles: Guthaben, Preise, Besitz, Aussehen.
   Gespeichert wird in einer Datei außerhalb der Webseite. Passwörter, Codes, Sitzungsmarken und die Schlüssel der Geräte stehen dort nur als Abdruck.
   Wer noch kein Konto hat, sammelt als Gast: Seine Kasse hängt am Abdruck des Geräteschlüssels und geht beim Anmelden ins Konto über. */
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { FIGUREN } from '../regeln/alle.js';
import { nein } from '../regeln/hilfe.js';
import { TAG } from '../regeln/muenzen.js';
import { erlaubt, teil } from '../regeln/shop.js';
import * as Vogel from '../regeln/vogel.js';

const TAGMS = 864e5, SITZUNG = 180 * TAGMS, GAST = 400 * TAGMS, MERKEN = 4000;
const abdruck = (art, t) => createHash('sha256').update(art + ':' + t).digest('hex'), gleich = (a, b) => typeof a === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const heute = () => Math.floor((Date.now() + 36e5) / TAGMS);
const leer = () => ({ m: 0, b: [], a: {}, tag: [heute(), 0, 0], t: Date.now() });
const NAME = /^[\p{L}\p{N}](?:[\p{L}\p{N} _.-]*[\p{L}\p{N}])?$/u, FALSCH = 'Name oder Passwort stimmt nicht.';
const GESPERRT = 'Dieses Konto ist gesperrt.';
const klein = n => n.normalize('NFKC').toLowerCase();
const ZEICHEN = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // ohne I, L, O, 0 und 1, die verwechselt man
const neuerCode = () => Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => ZEICHEN[randomInt(ZEICHEN.length)]).join('')).join('-');
const codeRein = c => String(c ?? '').slice(0, 40).toUpperCase().replace(/[^A-Z0-9]/g, '');

/* Passwörter rechnen kostet absichtlich viel Speicher: höchstens zwei gleichzeitig, wenige dürfen warten */
const HASH = { algorithm: 'argon2id', memoryCost: 19456, timeCost: 2 }; let laeuft = 0; const schlange = [];
async function rechne(fn) {
  if (laeuft >= 2) { if (schlange.length >= 16) nein('Gerade ist viel los. Versuch es gleich noch einmal.'); await new Promise(r => schlange.push(r)); } else laeuft++;
  try { return await fn(); } finally { const n = schlange.shift(); if (n) n(); else laeuft--; }
}
let attrappe = null; // gegen sie wird geprüft, wenn es den Namen nicht gibt: So dauert beides gleich lang
const stimmt = (pw, h) => rechne(async () => { attrappe ||= await Bun.password.hash('gibt es nicht', HASH); const ok = await Bun.password.verify(pw, h || attrappe); return ok && !!h; });

/* Bremse gegen Durchprobieren: gezählt wird vor dem Prüfen, damit viele Versuche auf einmal nichts bringen */
export class Bremse {
  constructor(frei = 5) { this.frei = frei; this.da = new Map(); }
  vor(wer) {
    const jetzt = Date.now(), e = this.da.get(wer), alt = e && jetzt - e.t < 36e5 ? e : { n: 0, bis: 0 };
    if (alt.bis > jetzt) { const s = Math.ceil((alt.bis - jetzt) / 1000); nein(`Zu viele Versuche. Warte noch ${s > 90 ? `${Math.ceil(s / 60)} Minuten` : `${s} Sekunden`}.`); }
    const n = alt.n + 1; this.da.delete(wer); this.da.set(wer, { n, t: jetzt, bis: n >= this.frei ? jetzt + Math.min(300, 15 * 2 ** (n - this.frei)) * 1000 : 0 });
    if (this.da.size > 5000) this.da.delete(this.da.keys().next().value);
  }
  gut(wer) { this.da.delete(wer); }
}

export class Konten {
  constructor(datei) {
    this.datei = datei; this.leeren(); this.bremse = new Bremse(); this.neuBremse = 40; this.neuZeit = Date.now(); this.belegt = new Set();
    this.geraet = new Map(); // Geräteschlüssel → Konto, auch noch kurz nach dem Trennen
    if (!datei || !existsSync(datei)) return;
    try { this.lade(datei); copyFileSync(datei, datei + '.sicher'); chmodSync(datei + '.sicher', 0o600); }
    catch (e) { // nie überschreiben, was wir nicht lesen können
      renameSync(datei, `${datei}.kaputt-${Date.now()}`); console.error('Konten nicht lesbar, Datei beiseitegelegt:', e.name);
      try { this.lade(datei + '.sicher'); } catch { this.leeren(); /* dann von vorn */ }
    }
  }
  leeren() { this.konten = {}; this.gaeste = {}; this.sitzungen = {}; this.gebucht = new Set(); this.namen = new Map(); }
  lade(datei) {
    const d = JSON.parse(readFileSync(datei, 'utf8'));
    if (!d.konten || !d.gaeste || !d.sitzungen) throw new Error('unvollständig');
    const jetzt = Date.now(); this.konten = d.konten; this.gebucht = new Set(d.gebucht || []);
    this.gaeste = Object.fromEntries(Object.entries(d.gaeste).filter(([, g]) => jetzt - g.t < GAST)); this.sitzungen = Object.fromEntries(Object.entries(d.sitzungen).filter(([, s]) => s.bis > jetzt && d.konten[s.k]));
    this.namen = new Map(Object.entries(d.konten).map(([id, k]) => [klein(k.login), id]));
  }
  sichern() {
    clearTimeout(this.uhr); this.uhr = null;
    if (!this.datei || !this.neu) return;
    try {
      mkdirSync(dirname(this.datei), { recursive: true });
      writeFileSync(this.datei + '.neu', JSON.stringify({ konten: this.konten, gaeste: this.gaeste, sitzungen: this.sitzungen, gebucht: [...this.gebucht] }), { mode: 0o600 });
      renameSync(this.datei + '.neu', this.datei); this.neu = false;
    } catch (e) { console.error('Konten nicht gespeichert:', e.code || e.name); }
  }
  geaendert() { this.neu = true; this.uhr ||= setTimeout(() => this.sichern(), 1000); }

  /* Gesperrte Konten stehen in gesperrt.json neben den Konten: { "Kennung": { ... } }. Eintrag weg = Sperre weg. Gelöscht wird dabei nichts. */
  gesperrt(id) {
    if (!this.datei) return false; const jetzt = Date.now();
    if (!(jetzt - this.sperrZeit < 3000)) { this.sperrZeit = jetzt; const f = dirname(this.datei) + '/gesperrt.json'; try { this.sperren = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) || {} : {}; } catch (e) { console.error('Sperrliste nicht lesbar:', e.name); } } // unlesbar: die alte Liste gilt weiter
    return Object.hasOwn(this.sperren || {}, id);
  }

  // ---- Wer ist das? ----
  konto(key) { const id = this.geraet.get(key); return id && this.konten[id] && !this.gesperrt(id) ? id : null; }
  merke(key, id) { this.geraet.delete(key); if (id) this.geraet.set(key, id); if (this.geraet.size > 5000) this.geraet.delete(this.geraet.keys().next().value); }
  /* Kasse des Kontos oder des Gastes; anlegen = wenn es noch keine gibt */
  kasse(key, anlegen = false) {
    const id = this.konto(key); if (id) return this.konten[id];
    const g = abdruck('gast', key), da = Object.hasOwn(this.gaeste, g) ? this.gaeste[g] : null;
    if (da || !anlegen) return da;
    if (Object.keys(this.gaeste).length >= 100000) nein('Gerade ist zu viel los. Versuch es später noch einmal.');
    return (this.gaeste[g] = leer());
  }
  /* Was der Browser über sich selbst wissen darf */
  stand(key) {
    const id = this.konto(key), k = this.kasse(key) || leer(), [d, a] = k.tag;
    return { t: 'konto', name: id ? k.login : null, ...(id ? { zeige: k.name, fig: k.fig } : {}), m: k.m, b: k.b, a: k.a, heute: d === heute() ? a : 0 };
  }
  aussehen(key, fig) { const a = this.kasse(key)?.a; return a && Object.hasOwn(a, fig) ? a[fig] : ''; }

  // ---- Münzen und Sachen ----
  verdient(key, n, computer = false) {
    if (!Number.isInteger(n) || n <= 0) return null;
    const k = this.kasse(key, true); if (k.tag[0] !== heute()) k.tag = [heute(), 0, 0];
    const plus = Math.max(0, Math.min(n, TAG.alles - k.tag[1], computer ? TAG.computer - k.tag[2] : n));
    k.m += plus; k.tag[1] += plus; if (computer) k.tag[2] += plus; k.t = Date.now(); this.geaendert();
    return { plus, voll: plus < n };
  }
  /* true, wenn diese Meldung schon gezählt wurde. Bleibt gespeichert, damit ein Neustart nichts verdoppelt. */
  schonDa(key, nr) {
    const x = abdruck('runde', key + nr).slice(0, 16); if (this.gebucht.has(x)) return true;
    this.gebucht.add(x); if (this.gebucht.size > MERKEN) this.gebucht.delete(this.gebucht.values().next().value); this.geaendert(); return false;
  }
  kaufe(key, kennung) {
    const t = teil(kennung), k = this.kasse(key); if (!t) nein('Das gibt es im Shop nicht.');
    if (!t.preis || k?.b.includes(kennung)) return false; // gehört dir schon: nichts abziehen
    if (!k || k.m < t.preis) nein(`Dir fehlen noch ${t.preis - (k?.m || 0)} Münzen.`);
    k.m -= t.preis; k.b.push(kennung); k.t = Date.now(); this.geaendert(); return true;
  }
  /* „Mein Vogel“: Regeln in regeln/vogel.js. Schlägt etwas fehl, bleibt alles, wie es war */
  vogel(key, m) {
    const k = this.kasse(key, m.tu !== 'da'), v = k?.v ? structuredClone(k.v) : Vogel.neu(), e = Vogel.tu(v, m, Date.now(), k?.m || 0); if (!k) return { v, e };
    k.v = v; k.m -= e.kostet; k.t = Date.now(); this.geaendert(); if (e.lohn) this.verdient(key, e.lohn, true); return { v, e };
  }
  /* Anziehen: Alles, was es nicht gibt oder was man nicht hat, fällt weg */
  zieh(key, fig, text) {
    if (typeof fig !== 'string' || !Object.hasOwn(FIGUREN, fig)) nein('Diese Figur gibt es nicht.');
    const neu = erlaubt(text, new Set(this.kasse(key)?.b)); if (neu === this.aussehen(key, fig)) return; const k = this.kasse(key, true);
    if (neu) k.a[fig] = neu; else delete k.a[fig]; k.t = Date.now(); this.geaendert();
  }

  // ---- Konto ----
  /* Alles vom Gast kommt ins Konto, danach gibt es den Gast nicht mehr: So kann nichts doppelt ankommen */
  uebernimm(key, id) {
    const g = abdruck('gast', key), von = Object.hasOwn(this.gaeste, g) ? this.gaeste[g] : null, k = this.konten[id]; if (!von) return;
    delete this.gaeste[g]; const h = heute(); if (k.tag[0] !== h) k.tag = [h, 0, 0]; const vt = von.tag[0] === h ? von.tag : [h, 0, 0];
    const zuviel = Math.max(0, k.tag[1] + vt[1] - TAG.alles); k.m += Math.max(0, von.m - zuviel); k.tag = [h, Math.min(TAG.alles, k.tag[1] + vt[1]), Math.min(TAG.computer, k.tag[2] + vt[2])]; // die Tagesgrenze gilt für beide zusammen
    for (const b of von.b) if (!k.b.includes(b)) k.b.push(b); else k.m += teil(b)?.preis || 0; // doppelt gekauft: Münzen zurück
    for (const [f, a] of Object.entries(von.a)) if (!Object.hasOwn(k.a, f)) k.a[f] = a;
    if (von.v) k.v = Vogel.zusammen(k.v, von.v);
    this.geaendert();
  }
  passwort(pw) { if (typeof pw !== 'string' || pw.length > 200) nein('Dieses Passwort geht nicht.'); pw = pw.normalize('NFC'); if ([...pw].length < 6) nein('Das Passwort braucht mindestens 6 Zeichen.'); return pw; }
  loginName(name) { name = typeof name === 'string' ? name.normalize('NFKC').trim().replace(/\s+/g, ' ') : ''; if (name.length < 2 || name.length > 14 || !NAME.test(name)) nein('Der Name braucht 2 bis 14 Buchstaben oder Zahlen.'); return name; }
  marke(id) {
    const m = randomBytes(32).toString('hex'), alle = Object.entries(this.sitzungen).filter(([, s]) => s.k === id).sort((a, b) => a[1].bis - b[1].bis);
    for (const [x] of alle.slice(0, Math.max(0, alle.length - 19))) delete this.sitzungen[x]; // höchstens 20 Geräte
    this.sitzungen[abdruck('marke', m)] = { k: id, bis: Date.now() + SITZUNG }; this.geaendert(); return m;
  }
  /* Marke vom Browser prüfen, gibt das Konto zurück */
  weiter(key, marke) {
    if (typeof marke !== 'string' || !/^[0-9a-f]{64}$/.test(marke)) return null;
    const s = this.sitzungen[abdruck('marke', marke)]; if (!s || s.bis < Date.now() || !this.konten[s.k] || this.gesperrt(s.k)) return null;
    if (s.bis - Date.now() < SITZUNG - TAGMS) { s.bis = Date.now() + SITZUNG; this.geaendert(); }
    this.merke(key, s.k); return s.k;
  }
  /* noch() sagt nach dem Rechnen, ob das Gerät noch da ist */
  async anlegen(key, { name, pw }, fig, noch) {
    if (this.konto(key)) nein('Du bist schon angemeldet.');
    name = this.loginName(name); pw = this.passwort(pw); const n = klein(name);
    if (this.namen.has(n) || this.belegt.has(n)) nein('Diesen Namen gibt es schon. Nimm einen anderen.');
    const jetzt = Date.now(); this.neuBremse = Math.min(40, this.neuBremse + (jetzt - this.neuZeit) / 60000); this.neuZeit = jetzt;
    if (this.neuBremse < 1 || Object.keys(this.konten).length >= 50000) nein('Gerade ist viel los. Versuch es später noch einmal.'); this.neuBremse--;
    this.belegt.add(n);
    try {
      const h = await rechne(() => Bun.password.hash(pw, HASH)); if (!noch() || this.konto(key)) return null;
      const id = randomBytes(8).toString('hex'), code = neuerCode();
      this.konten[id] = { login: name, name, fig, pw: h, code: abdruck('code', codeRein(code)), seit: Date.now(), ...leer() }; this.namen.set(n, id);
      this.uebernimm(key, id); this.merke(key, id); return { id, marke: this.marke(id), code };
    } finally { this.belegt.delete(n); }
  }
  async anmelden(key, { name, pw }, noch) {
    if (this.konto(key)) nein('Du bist schon angemeldet.');
    const n = klein(String(name ?? '').slice(0, 40).trim().replace(/\s+/g, ' ')); pw = String(pw ?? '').slice(0, 200).normalize('NFC'); if (!n || !pw) nein(FALSCH);
    this.bremse.vor(n); const id = this.namen.get(n);
    if (!await stimmt(pw, this.konten[id]?.pw)) nein(FALSCH);
    this.bremse.gut(n); if (this.gesperrt(id)) nein(GESPERRT); if (!noch() || !this.konten[id] || this.konto(key)) return null;
    this.uebernimm(key, id); this.merke(key, id); return { id, marke: this.marke(id) };
  }
  abmelden(key, marke) { if (typeof marke === 'string') delete this.sitzungen[abdruck('marke', marke)]; this.merke(key, null); this.geaendert(); }
  alleAbmelden(id) { for (const [x, s] of Object.entries(this.sitzungen)) if (s.k === id) delete this.sitzungen[x]; for (const [k, i] of this.geraet) if (i === id) this.geraet.delete(k); }
  async eigenes(key, pw) { // angemeldet und das Passwort noch einmal richtig
    const id = this.konto(key); if (!id) nein('Du bist nicht angemeldet.'); const n = klein(this.konten[id].login); this.bremse.vor(n);
    if (!await stimmt(String(pw ?? '').slice(0, 200).normalize('NFC'), this.konten[id]?.pw)) nein('Das Passwort stimmt nicht.');
    this.bremse.gut(n); if (this.konto(key) !== id) nein('Du bist nicht angemeldet.'); return id;
  }
  /* Neues Passwort: alle anderen Geräte müssen sich neu anmelden */
  async aendern(key, { alt, pw }) {
    pw = this.passwort(pw); const id = await this.eigenes(key, alt), h = await rechne(() => Bun.password.hash(pw, HASH)); if (!this.konten[id]) return null;
    this.konten[id].pw = h; this.alleAbmelden(id); this.merke(key, id); return { id, marke: this.marke(id) };
  }
  async loeschen(key, { pw }) { const id = await this.eigenes(key, pw); this.alleAbmelden(id); this.namen.delete(klein(this.konten[id].login)); delete this.konten[id]; this.geaendert(); return id; }
  /* Passwort vergessen: Der Code gilt einmal, danach gibt es einen neuen */
  async retten(key, { name, code, pw }, noch) {
    if (this.konto(key)) nein('Du bist schon angemeldet.'); pw = this.passwort(pw);
    const n = klein(String(name ?? '').slice(0, 40).trim().replace(/\s+/g, ' ')); this.bremse.vor(n); const id = this.namen.get(n), c = abdruck('code', codeRein(code));
    const h = await rechne(() => Bun.password.hash(pw, HASH)); if (!gleich(this.konten[id]?.code, c)) nein('Name oder Code stimmt nicht.');
    this.bremse.gut(n); if (this.gesperrt(id)) nein(GESPERRT); if (!noch() || this.konto(key)) return null;
    const neu = neuerCode(); Object.assign(this.konten[id], { pw: h, code: abdruck('code', codeRein(neu)) }); this.alleAbmelden(id); this.uebernimm(key, id); this.merke(key, id); return { id, marke: this.marke(id), code: neu };
  }
  profil(key, name, fig) { const id = this.konto(key), k = this.konten[id]; if (!k || !name || k.name === name && k.fig === fig) return; Object.assign(k, { name, fig }); this.geaendert(); }
}
