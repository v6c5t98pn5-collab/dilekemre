/* Ein Spielraum: Plätze, Computergegner, Zeitsteuerung, Chat.
   Läuft unverändert auf dem Server (online) und im Browser (gegen den Computer). */
import { SPIELE, FIGUREN } from './alle.js';
import { Regel, nein, mischen } from './hilfe.js';
import { epGut, stufeVon } from './hasenstufen.js';
import { gibtMuenzen, MUENZEN } from './muenzen.js';
import { Streu } from './streumuenzen.js';
import { ergebnis } from './rekorde.js';

const ZEIT = 60000, FEHLT = 8000, SAMMELN = 12000;
export const sauber = (t, n) => String(t ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '').trim().slice(0, n);

export class Raum {
  constructor({ code, spiel, karte, offen = false, leer = () => {}, geaendert = () => {}, rekord = () => {}, muenzen = () => {}, kleid = () => '' }) {
    Object.assign(this, { code, spiel, offen, leer, geaendert, rekord, muenzen, kleid }); // rekord(platz, spiel, karte, wert): Ergebnis für die Bestenliste; muenzen(platz, spiel, anzahl, dauer, sieg): Gesammeltes; kleid(key, fig): geprüftes Aussehen aus dem Shop, kommt nie vom Mitspieler selbst
    this.regeln = SPIELE[spiel];
    const k = this.regeln.karten; this.karte = k?.includes(karte) ? karte : k?.[0];
    this.status = 'warten'; // warten | spiel | ende
    this.plaetze = [];      // { key, name, fig, aus, bot, da, senden, siege, bereit }
    this.tv = null;         // Fernseher: { key, da, senden }, zeigt das Spiel und belegt keinen Platz
    this.s = null; this.runde = 0; this.uhren = new Map();
  }
  platz(key) { return this.plaetze.findIndex(p => p.key === key && !p.bot); }
  menschen() { return this.plaetze.filter(p => !p.bot); }
  chef() { return this.plaetze.findIndex(p => !p.bot && p.da); }
  /* Geteiltes Bild: Der Fernseher rechnet für jeden Spieler ein eigenes Bild, die Handys schicken nur ihre Finger. */
  geteilt() { return !!this.tv && !!this.regeln.geteilt; }
  platzFrei() { return this.status === 'warten' && this.plaetze.length < this.regeln.max; }

  /* Der Fernseher öffnet den Raum oder kommt nach einer Unterbrechung zurück. */
  fernseher(key, senden) {
    this.tv = { key, da: true, senden };
    clearTimeout(this.tvUhr); this.allen();
  }
  rein(key, { name, fig, ep }, senden) {
    if (this.tv?.key === key) return this.fernseher(key, senden);
    let i = this.platz(key);
    if (i >= 0) { Object.assign(this.plaetze[i], { da: true, senden }); this.uhrWeg(i); if (this.status !== 'spiel') this.anziehen(this.plaetze[i]); }
    else {
      if (this.status !== 'warten') nein('Dieses Spiel läuft schon.');
      if (this.plaetze.length >= this.regeln.max) {
        const b = this.plaetze.findLastIndex(p => p.bot);
        if (b < 0) nein('Dieser Raum ist voll.');
        this.plaetze.splice(b, 1);
      }
      const basis = sauber(name, 14) || 'Gast';
      let n = basis;
      for (let k = 2; this.plaetze.some(p => p.name === n); k++) n = `${basis} ${k}`;
      this.plaetze.push({ key, name: n, fig: FIGUREN[fig] ? fig : 'emre', bot: false, da: true, senden, siege: 0, ep: epGut(ep) }); this.anziehen(this.plaetze.at(-1));
      this.sage(`${n} ist dabei.`);
    }
    clearTimeout(this.ende);
    this.allen();
    this.sammeln();
  }
  /* Aussehen aus dem Shop: während einer Runde bleibt es, wie es war */
  anziehen(p) { p.aus = p.bot ? '' : this.kleid(p.key, p.fig) || ''; }
  umgezogen(key) { const p = this.plaetze[this.platz(key)], alt = p?.aus; if (!p || this.status === 'spiel') return; this.anziehen(p); if (p.aus !== alt) this.allen(); }
  /* Verbindung verloren: Platz bleibt eine Weile frei gehalten. */
  getrennt(key) {
    if (this.zu) return;
    if (this.tv?.key === key) {
      this.tv.da = false; this.tvUhr = setTimeout(() => this.tvWeg(), 60000);
      return this.allen();
    }
    const i = this.platz(key);
    if (i < 0) return;
    if (this.status === 'warten') return this.raus(key);
    this.plaetze[i].da = false; this.uhrWeg(i);
    this.pruefeLeer(60000);
    this.allen();
  }
  tvWeg() {
    this.tv.da = false;
    this.an({ t: 'zu', text: 'Der Fernseher ist aus. Der Raum ist geschlossen.' });
    this.schliessen();
  }
  /* Alle Handys sind weg: Der Fernseher wartet in der Lobby auf neue. */
  zurLobby() {
    if (this.status === 'spiel') this.plaetze.forEach((_, i) => this.notiere(i));
    for (const i of [...this.uhren.keys()]) this.uhrWeg(i);
    clearInterval(this.takt); clearTimeout(this.autoUhr); this.autoUhr = null;
    this.plaetze = this.plaetze.filter(p => !p.bot && p.da);
    this.status = 'warten'; this.allen();
  }
  raus(key) {
    if (this.zu) return;
    if (this.tv?.key === key) return this.tvWeg();
    const i = this.platz(key);
    if (i < 0) return;
    const p = this.plaetze[i];
    if (this.status === 'spiel') {
      this.notiere(i);
      Object.assign(p, { bot: true, key: null, senden: null, da: true }); this.uhrWeg(i);
      this.sage(`${p.name} ist gegangen. Der Computer spielt weiter.`);
    } else { this.plaetze.splice(i, 1); this.sage(`${p.name} ist gegangen.`); if (this.status === 'ende') this.status = 'warten'; }
    this.pruefeLeer(0);
    this.sammeln();
    this.allen();
  }
  pruefeLeer(ms) {
    clearTimeout(this.ende);
    if (this.menschen().some(p => p.da)) return;
    if (this.tv) {
      if (this.status === 'warten') return;
      if (!ms) return this.zurLobby();
      this.ende = setTimeout(() => { if (!this.zu && !this.menschen().some(p => p.da)) this.zurLobby(); }, ms);
      return;
    }
    if (!ms) return this.schliessen();
    this.ende = setTimeout(() => { if (!this.menschen().some(p => p.da)) this.schliessen(); }, ms);
  }
  schliessen() {
    if (this.status === 'spiel') this.plaetze.forEach((_, i) => this.notiere(i));
    this.zu = true;
    for (const u of this.uhren.values()) clearTimeout(u.t);
    this.uhren.clear(); clearInterval(this.takt); clearTimeout(this.ende); clearTimeout(this.los); clearTimeout(this.autoUhr); clearTimeout(this.tvUhr);
    this.leer(this);
  }
  /* Offene Räume starten von selbst, sobald genug Leute da sind. */
  sammeln() {
    const { min, max } = this.regeln, n = this.plaetze.length;
    clearTimeout(this.los); this.losUm = 0;
    if (!this.offen || this.status !== 'warten' || this.menschen().length < 2 || n < min) return;
    const ms = n >= max ? 2500 : SAMMELN;
    this.losUm = Date.now() + ms;
    this.los = setTimeout(() => { this.losUm = 0; this.starten(); }, ms);
    this.allen();
  }
  botDazu() {
    if (this.plaetze.length >= this.regeln.max) nein('Der Raum ist voll.');
    if (this.tv && this.regeln.ohneHelfer) return;
    const da = this.plaetze.map(p => p.fig), namen = this.plaetze.map(p => p.name);
    const frei = mischen(Object.keys(FIGUREN), Math.random).filter(f => !da.includes(f) && !namen.includes(FIGUREN[f]));
    const fig = frei[0] || 'leon';
    this.plaetze.push({ key: null, name: FIGUREN[fig], fig, bot: true, da: true, senden: null, siege: 0 });
  }
  starten() {
    if (this.status === 'spiel') return;
    clearTimeout(this.los); this.losUm = 0;
    while (this.plaetze.length < this.regeln.min) this.botDazu();
    this.plaetze.forEach(p => { p.bereit = false; if (!p.bot) this.anziehen(p); });
    this.status = 'spiel'; this.runde++; this.seit = Date.now();
    this.s = this.regeln.neu(this.plaetze.length, Math.random, this.plaetze.map(p => p.name), this.plaetze.map(p => p.fig), this.karte, this.plaetze.map(p => (p.bot ? 0 : p.ep || 0)));
    this.mu = this.plaetze.map(() => 0); this.streu = MUENZEN[this.spiel]?.streu ? new Streu(this.spiel, this.s) : null;
    if (this.regeln.takt) {
      let vor = Date.now(), k = 0;
      clearInterval(this.takt);
      this.takt = setInterval(() => {
        const jetzt = Date.now(), dt = Math.min(0.2, (jetzt - vor) / 1000); vor = jetzt;
        const bots = this.plaetze.flatMap((p, i) => (p.bot || !p.da ? [i] : []));
        this.regeln.tick(this.s, dt, bots); if (this.streu?.tick(this.s, dt, bots, this.mu)) this.muenzStand();
        if (++k % (this.regeln.jede || 1) === 0 || this.regeln.ende(this.s)) this.stand();
        this.schluss();
      }, this.regeln.takt);
    }
    this.allen(); this.danach();
  }

  nachricht(key, m) {
    const i = this.platz(key), p = this.plaetze[i], tv = this.tv?.key === key, chef = tv || i === this.chef();
    if (tv ? !['start', 'bot', 'karte', 'nochmal', 'lobby', 'spiel', 'zug', 'pad'].includes(m.t) : !p) return;
    switch (m.t) {
      case 'zug':
        if (this.status !== 'spiel' || !m.z || typeof m.z !== 'object') return;
        if (tv) { // zieht für den Spieler, dessen Bild er zeigt
          const q = this.plaetze[m.i];
          if (!this.geteilt() || !q || q.bot || !q.da) return;
          this.ziehe(m.i, m.z);
          if (this.regeln.takt) return;
          this.uhrWeg(m.i);
          return this.danach();
        }
        this.ziehe(i, m.z);
        if (this.regeln.takt) return;
        this.uhrWeg(i);
        return this.danach();
      case 'fern': // Finger vom Handy zum Fernseher
        if (!tv && (this.geteilt() || this.tv && this.regeln.fern) && this.tv.da && this.status === 'spiel' && Array.isArray(m.d)) this.tv.senden({ t: 'fern', i, d: m.d });
        return;
      case 'pad': { // Zustand der Knöpfe vom Fernseher zum Handy
        const q = this.plaetze[m.i];
        if (tv && this.geteilt() && q?.da && q.senden) q.senden({ t: 'pad', d: m.d });
        return;
      }
      case 'spiel': { // am Fernseher ein anderes Spiel wählen, alle Handys bleiben dabei
        if (!tv || this.status !== 'warten' || !Object.hasOwn(SPIELE, m.spiel) || m.spiel === this.spiel) return;
        const neu = SPIELE[m.spiel], leute = this.menschen();
        if (leute.length > neu.max) nein(`Dieses Spiel geht nur mit ${neu.max} Leuten.`);
        this.plaetze = neu.ohneHelfer ? leute : [...leute, ...this.plaetze.filter(x => x.bot)].slice(0, neu.max);
        Object.assign(this, { spiel: m.spiel, regeln: neu, karte: neu.karten?.[0] });
        return this.allen();
      }
      case 'start':
        if (!chef) nein('Nur wer den Raum geöffnet hat, kann starten.');
        if (tv && !this.menschen().length) nein('Erst muss ein Handy beitreten.');
        if (this.status === 'warten') this.starten();
        return;
      case 'lobby':
        if (tv && this.status === 'ende') this.zurLobby();
        return;
      case 'bot':
        if (this.status !== 'warten' || !chef) return;
        if (m.n > 0) this.botDazu();
        else { const b = this.plaetze.findLastIndex(x => x.bot); if (b >= 0) this.plaetze.splice(b, 1); }
        this.sammeln();
        return this.allen();
      case 'karte':
        if (this.status !== 'warten' || !chef || !this.regeln.karten?.includes(m.karte)) return;
        this.karte = m.karte;
        return this.allen();
      case 'fig':
        if (this.status === 'spiel' || !FIGUREN[m.fig]) return;
        p.fig = m.fig; if (m.ep !== undefined) p.ep = epGut(m.ep); this.anziehen(p); // Erfahrung in „Hasen retten“, geprüft und begrenzt
        return this.allen();
      case 'nochmal':
        if (this.status !== 'ende') return;
        if (tv) { if (!this.menschen().some(x => x.da)) return; } else p.bereit = true;
        if (tv || this.menschen().filter(x => x.da).every(x => x.bereit)) {
          this.plaetze = this.plaetze.filter(x => x.bot || x.da);
          this.starten();
        } else this.allen();
        return;
      case 'chat': {
        const text = sauber(m.text, 120);
        if (text) this.an({ t: 'chat', i, name: p.name, fig: p.fig, ...(p.aus ? { aus: p.aus } : {}), text });
        return;
      }
      case 'emo':
        if (Number.isInteger(m.e) && m.e >= 0 && m.e < 8) this.an({ t: 'emo', i, e: m.e });
    }
  }

  // ---- Ablauf ----
  /* Ein Zug; für gute Züge gibt es Münzen, aber nur, wenn der Mensch selbst gezogen hat */
  ziehe(i, z, selbst = true) {
    const M = MUENZEN[this.spiel]; if (!M?.nach) return this.regeln.zug(this.s, i, z);
    const vor = M.vor?.(this.s, i); this.regeln.zug(this.s, i, z); let neu = false;
    for (const [j, n] of M.nach(this.s, i, z, vor)) { const p = this.plaetze[j]; if (n > 0 && !p.bot && p.da && (selbst || j !== i)) { this.mu[j] += n; neu = true; } }
    if (neu) this.muenzStand();
  }
  danach() {
    this.stand();
    if (this.schluss()) return;
    const dran = this.regeln.dran(this.s), mehrere = this.menschen().filter(p => p.da).length > 1;
    for (const i of [...this.uhren.keys()]) if (!dran.includes(i)) this.uhrWeg(i);
    for (const i of dran) {
      if (this.uhren.has(i)) continue;
      const p = this.plaetze[i];
      const ms = p.bot ? this.regeln.pause(this.s) : !p.da ? FEHLT : mehrere ? ZEIT : 0;
      if (ms) this.uhren.set(i, { um: Date.now() + ms, t: setTimeout(() => this.computer(i), ms) });
    }
    const a = this.regeln.auto?.(this.s) || 0;
    if (!a) { clearTimeout(this.autoUhr); this.autoUhr = null; }
    else if (!this.autoUhr) this.autoUhr = setTimeout(() => { this.autoUhr = null; this.regeln.weiter(this.s); this.danach(); }, a);
  }
  computer(i) {
    this.uhren.delete(i);
    if (this.status !== 'spiel' || !this.regeln.dran(this.s).includes(i)) return;
    this.ziehe(i, this.regeln.bot(this.s, i), false);
    this.danach();
  }
  uhrWeg(i) { clearTimeout(this.uhren.get(i)?.t); this.uhren.delete(i); }
  schluss() {
    const e = this.regeln.ende(this.s);
    if (!e || this.status !== 'spiel') return !!e;
    this.status = 'ende'; this.sieger = e.sieger;
    clearInterval(this.takt); clearTimeout(this.autoUhr); this.autoUhr = null;
    for (const i of [...this.uhren.keys()]) this.uhrWeg(i);
    e.sieger.forEach(i => { this.plaetze[i].siege++; });
    this.allen();
    this.plaetze.forEach((_, i) => this.notiere(i, e.sieger));
    return true;
  }
  /* Ergebnis eines Menschen für die Bestenliste melden */
  notiere(i, sieger) {
    const p = this.plaetze[i], w = p.bot ? null : ergebnis(this.spiel, this.karte, this.s, i, sieger);
    if (w !== null) this.rekord(p, this.spiel, this.karte, w);
    if (p.bot || !gibtMuenzen(this.spiel) || this.karte === 'uebung') return;
    const M = MUENZEN[this.spiel], n = (M.anzahl ? M.anzahl(this.s, i) : this.mu[i]) || 0, sieg = this.plaetze.length > 1 && sieger?.length === 1 && sieger[0] === i;
    if (n || sieg) this.muenzen(p, this.spiel, n, Math.round((Date.now() - this.seit) / 1000), sieg);
  }

  // ---- Senden ----
  an(m) { if (this.tv?.da) this.tv.senden(m); for (const p of this.plaetze) if (p.da && p.senden) p.senden(m); }
  /* Gesammelte Münzen: geht nur hinaus, wenn sich etwas geändert hat. mu = Zahl je Platz, l = was liegt [Nummer, Ort], e = wer hat gerade welche geholt */
  muenzStand() { this.an({ t: 'mz', mu: this.mu, l: this.streu?.sicht() || [], e: this.streu?.e || [] }); }
  sage(text) { this.an({ t: 'chat', text }); }
  stand() {
    const teilt = this.geteilt(), knapp = teilt && this.status === 'spiel' && !this.regeln.ende(this.s) && (this.nr = (this.nr || 0) + 1) % 20; // Handys brauchen dann nur ab und zu den Stand
    if (!knapp) this.plaetze.forEach((p, i) => { if (p.da && p.senden) p.senden({ t: 'stand', runde: this.runde, v: this.regeln.sicht(this.s, i) }); });
    if (this.tv?.da) this.tv.senden({ t: 'stand', runde: this.runde, v: this.regeln.sicht(this.s, -1), ...(teilt && this.regeln.sicht.length > 1 ? { vs: this.plaetze.map((p, i) => (p.bot ? null : this.regeln.sicht(this.s, i))) } : {}) });
    if (this.regeln.takt) this.s.ev = []; // jedes Ereignis geht genau einmal hinaus
  }
  allen() {
    if (this.zu) return;
    const liste = this.plaetze.map(p => ({ name: p.name, fig: p.fig, bot: p.bot, da: p.da, siege: p.siege, bereit: !!p.bereit, ...(p.aus ? { aus: p.aus } : {}), ...(this.spiel === 'hasen' && !p.bot ? { st: stufeVon(p.ep) } : {}) }));
    const an = (p, i) => {
      if (p.da && p.senden) p.senden({
        t: 'raum', tv: !!this.tv, tvDa: !!this.tv?.da, code: this.code, spiel: this.spiel, karte: this.karte, offen: this.offen, status: this.status, runde: this.runde, plaetze: liste, ich: i, chef: this.chef(),
        min: this.regeln.min, max: this.regeln.max, sieger: this.status === 'ende' ? this.sieger : null, los: this.losUm ? this.losUm - Date.now() : 0
      });
    };
    this.plaetze.forEach(an);
    if (this.tv) an(this.tv, -1);
    if (this.status === 'spiel') { if (!MUENZEN[this.spiel]?.anzahl && gibtMuenzen(this.spiel)) { if (this.streu) this.streu.e = []; this.muenzStand(); } this.stand(); if (!this.regeln.takt) this.planen(); }
    this.geaendert(this);
  }
  planen() { clearTimeout(this.plan); this.plan = setTimeout(() => { if (this.status === 'spiel' && !this.zu) this.danach(); }, 0); }
}
export { Regel };
