/* Bestenlisten: liegen in einer Datei außerhalb der Webseite und überstehen so jede neue Version.
   Der Schlüssel eines Spielers ist geheim, gespeichert und verschickt wird davon höchstens ein Abdruck. */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SPIELE } from '../regeln/alle.js';
import { gueltig, listen, listeVon, wenigerBesser, zaehlt } from '../regeln/rekorde.js';

const ZEIGEN = 50, HOECHSTENS = 1000; // Zeilen je Anfrage, Einträge je Liste
const abdruck = key => createHash('sha256').update('rekord' + key).digest('hex').slice(0, 20);

export class Rekorde {
  constructor(datei) {
    this.datei = datei; this.leute = {}; this.listen = {}; // leute: abdruck → { name, fig, aus }, listen: id → { abdruck: [wert, wann] }
    if (!datei || !existsSync(datei)) return;
    try {
      const d = JSON.parse(readFileSync(datei, 'utf8'));
      if (!d.leute || !d.listen) throw new Error('unvollständig');
      this.leute = d.leute; this.listen = d.listen; copyFileSync(datei, datei + '.sicher');
    } catch (e) { // nie überschreiben, was wir nicht lesen können
      renameSync(datei, `${datei}.kaputt-${Date.now()}`); console.error('Bestenlisten nicht lesbar, Datei beiseitegelegt:', e.message);
      try { const d = JSON.parse(readFileSync(datei + '.sicher', 'utf8')); this.leute = d.leute; this.listen = d.listen; } catch { /* dann von vorn */ }
    }
  }
  sichern() {
    clearTimeout(this.uhr); this.uhr = null;
    if (!this.datei || !this.neu) return;
    try {
      mkdirSync(dirname(this.datei), { recursive: true });
      writeFileSync(this.datei + '.neu', JSON.stringify({ leute: this.leute, listen: this.listen }), { mode: 0o600 });
      renameSync(this.datei + '.neu', this.datei); this.neu = false;
    } catch (e) { console.error('Bestenlisten nicht gespeichert:', e.message); }
  }
  geaendert() { this.neu = true; this.uhr ||= setTimeout(() => this.sichern(), 1000); }
  /* Neuer Name oder neue Figur: gilt gleich in allen Listen */
  profil(key, name, fig, aus = '') {
    const p = this.leute[abdruck(key)];
    if (!p || !name || p.name === name && p.fig === fig && (p.aus || '') === aus) return;
    Object.assign(p, { name, fig, aus: aus || undefined }); this.geaendert();
  }
  /* Anmelden: Einträge des Geräts und des Kontos werden einer, der bessere Wert bleibt, Siege zählen zusammen */
  zusammen(von, nach, name, fig) {
    const a = abdruck(von), b = abdruck(nach); if (a === b || !this.leute[a]) return;
    for (const [id, L] of Object.entries(this.listen)) {
      if (!L[a]) continue; const { art } = zaehlt(id.split(':')[0]), x = L[a], y = L[b]; delete L[a];
      L[b] = !y ? x : art === 'siege' ? [x[0] + y[0], Math.min(x[1], y[1])] : (wenigerBesser(art) ? x[0] < y[0] : x[0] > y[0]) ? x : y;
    }
    delete this.leute[a]; this.leute[b] = { name, fig }; this.geaendert();
  }
  loesche(key) { const a = abdruck(key); for (const L of Object.values(this.listen)) delete L[a]; delete this.leute[a]; this.geaendert(); }
  sortiert(id) {
    const auf = wenigerBesser(zaehlt(id.split(':')[0]).art) ? 1 : -1;
    return Object.entries(this.listen[id] || {}).sort(([, a], [, b]) => auf * (a[0] - b[0]) || a[1] - b[1]);
  }
  trage(key, name, fig, spiel, karte, w, aus = '') {
    if (!gueltig(spiel, karte, w)) return null;
    const id = listeVon(spiel, karte), wer = abdruck(key), L = this.listen[id] ||= {}, alt = L[wer]?.[0] ?? null, { art } = zaehlt(spiel);
    const neu = alt === null || art === 'siege' || (wenigerBesser(art) ? w < alt : w > alt);
    if (neu) {
      L[wer] = [art === 'siege' ? (alt || 0) + 1 : w, Date.now()]; this.leute[wer] = { name, fig, ...(aus ? { aus } : {}) };
      const zuviel = this.sortiert(id).slice(HOECHSTENS); for (const [k] of zuviel) delete L[k];
      if (zuviel.length) for (const [k] of zuviel) if (!Object.values(this.listen).some(l => l[k])) delete this.leute[k];
      this.geaendert();
    }
    const l = this.sortiert(id), platz = l.findIndex(([k]) => k === wer) + 1;
    return { t: 'rekord', spiel, karte, w, best: L[wer]?.[0] ?? w, alt, neu, platz, von: l.length };
  }
  zeilen(id, key, n) {
    const ich = abdruck(key), alle = this.sortiert(id).map(([k, [w]], i) => ({ p: i + 1, name: this.leute[k]?.name || 'Gast', fig: this.leute[k]?.fig || 'emre', ...(this.leute[k]?.aus ? { aus: this.leute[k].aus } : {}), w, ...(k === ich ? { ich: true } : {}) }));
    return { l: alle.slice(0, n), ich: alle.find(z => z.ich) || null, von: alle.length };
  }
  liste(key, spiel, karte) {
    if (!Object.hasOwn(SPIELE, spiel)) return null;
    const k = listen(spiel).includes(karte) ? karte : listen(spiel)[0];
    return { t: 'rekorde', spiel, karte: k, ...this.zeilen(listeVon(spiel, k), key, ZEIGEN) };
  }
  /* Bester und eigener Wert in jeder Liste */
  alle(key) { return { t: 'rekorde', alle: Object.keys(SPIELE).flatMap(spiel => listen(spiel).map(karte => { const z = this.zeilen(listeVon(spiel, karte), key, 1); return { spiel, karte, erster: z.l[0] || null, ich: z.ich, von: z.von }; })) }; }
}
