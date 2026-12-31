/* Hasen retten: Hasen einsammeln, Wölfe vertreiben. Drei Rudel, dann Gundi; Sirto klaut einen Hasen, drei stärkere Rudel, dann Sirto (sirto.js).
   Wer die meisten Hasen rettet, gewinnt. Mit Punkten kauft man Perks und Sonderwaffen (hasenextra.js). */
import { bewege, frei, strahl, weg } from './karten.js';
import { TEMPO, augenhoehe, haltung, hoch, ladeStart, ladeTick, patrone, takten } from './magazin.js';
import { ARSENAL } from './arena.js';
import { FORM, HASENKARTEN, ausweg, breitFrei, karteOhne, leer, wegpunkt } from './hasenkarten.js';
import { BOSSDAEMPFUNG, EXTRA, GABEN, KAUFWEIT, LADEN, SCHUB, preis, zuHaben } from './hasenextra.js';
import { AUFTRITT, FILM, FINISHER, FUSSBALL, PAUSE_TOT, PLANETEN, SGRENZE, SIRTO, VERWANDLUNG, neuerSirto, sirto, sirtoZuckt } from './sirto.js';
import { SARTEN, SCHNITT, rabeTrifft, raben, schnitte, sirtoBoden } from './sirtowaffen.js';
import { EP, boni, epGut, stufeVon } from './hasenstufen.js';

export const LEBEN = 100, ROLLEN = 3, FAUST = { takt: 0.42, weit: 2.9, schaden: 24 }, WOLF = { klein: { hp: 42, v: 5.1, biss: 8, m: 0.55 }, mittel: { hp: 85, v: 4.5, biss: 13, m: 0.8 }, gross: { hp: 170, v: 3.7, biss: 21, m: 1.15 },
  frost: { hp: 100, v: 5.5, biss: 11, m: 0.65 }, schatten: { hp: 190, v: 4.9, biss: 16, m: 0.9 }, alpha: { hp: 420, v: 4.1, biss: 26, m: 1.35 }, klon: { hp: 150, v: 5, biss: 13, m: 1.6 } }, ARTEN = Object.keys(WOLF), GUNDI = { mass: 2.15, r: 0.85 };
export const FLUCH = ['blind', 'langsam', 'gift'], FLUCHZEIT = 7, VORLAUF = { kratzen: 0.6, beissen: 0.75, stein: 0.75, brocken: 1.35, ak: 0.9, fluch: 1.15, sprung: 0.7 };
const RUHE = 0.72; // So schnell läuft Gundis Uhr zwischen zwei Angriffen. Früher stand er an Hindernissen die halbe Zeit starr; seit er durchläuft, hält das den Kampf im Zaum. Am 31.12.2026 auf Emres Wunsch von 0.6 erhöht
export const ZWISCHEN = 21.5; // so lange dauert die Szene zwischen Gundi und dem vierten Rudel
const DAUER = 780, DAUER2 = 900, WELLEN = [[5, 2, 0], [5, 3, 1], [4, 5, 3], [6, 2, 0], [6, 4, 1], [6, 6, 2]], LOHN = { klein: 60, mittel: 90, gross: 150, frost: 90, schatten: 130, alpha: 250, klon: 40 }, HP = [0, 1850, 3300, 5050, 6500], VORRAT = 40;
const GWUCHT = [0, 1.07, 1.1, 1.24, 1.29]; // Gundis Schaden je Spielerzahl: Faktor auf jeden seiner Angriffe
/* Gundi und Sirto wachsen mit der Stufe der Spieler ein Stück mit: so viel mehr Leben und Schaden je Stufe über 1 (Durchschnitt der Mitspieler, gilt ab dem Erscheinen). 0 = aus */
const STUFENWUCHS = { gundi: { leben: 0.022, schaden: 0.021 }, sirto: { leben: 0.01, schaden: 0.007 } };
/* Je nach Spielerzahl: zusätzliche kleine, mittlere und große Wölfe je Rudel; so viele sind höchstens gleichzeitig da (der Rest kommt nach, sobald Platz ist) */
const MEHR = [[0, 0, 0], [-1, -1, -1], [2, 1, 0], [4, 2, 1], [5, 3, 1]], GLEICHZEITIG = [0, 9, 14, 17, 19];
const rund = v => Math.round(v * 100) / 100, R = p => p.map(rund), lebt = m => m.tot <= 0, weite = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), zu = (a, b) => Math.atan2(-(b[0] - a[0]), -(b[2] - a[2]));
const karte = s => karteOhne(s.karte, s.weg), meld = (s, e, x = {}) => s.ev.push({ e, ...x });
function platz(s, r, ok = () => true) { const K = karte(s); for (let i = 0; i < 60; i++) { const x = (Math.random() * 2 - 1) * (K.g - 2), z = (Math.random() * 2 - 1) * (K.g - 2); if (leer(K, x, z, r) && ok(x, z)) return [x, 0, z, Math.random() * 6.3]; } return [0, 0, 6, 0]; }
const koerper = (p, r, h) => ({ x: p[0], y: 0, z: p[2], vy: 0, boden: true, r, h });
const hatPerk = (m, id) => m.perks.includes(id), stark = m => (1 + m.pap * 0.5) * (hatPerk(m, 'doppel') ? 1.35 : 1) * m.b.schaden;
const lohn = (s, i, n, teilen = 0) => { if (s.kraft.doppelt > 0) n *= 2; s.sp.forEach((m, k) => { m.pkt += Math.round(k === i ? n : n * teilen); }); };
/* Erfahrung für Spieler i. Steigt er auf, gelten die Vorteile sofort (Startpunkte und Startwaffen erst in der nächsten Runde) */
function lerne(s, i, n) { const m = s.sp[i]; m.ep = Math.max(m.ep, epGut(m.ep + n)); const st = stufeVon(m.ep); if (st <= m.st) return; const b = boni(st), mehr = b.leben - m.b.leben; m.st = st; m.b = b; m.max += mehr; if (lebt(m)) m.hp += mehr; meld(s, 'stufe', { i, st }); }
const alleLernen = (s, n) => s.sp.forEach((_, i) => lerne(s, i, n)), beute = (s, i, n) => s.sp.forEach((_, k) => lerne(s, k, k === i ? n : Math.ceil(n * 0.4)));
const inSzene = s => s.gundi?.art === 'sirto' && s.gundi.neu > AUFTRITT; // Film beim Erscheinen: Niemand ist verwundbar, die Zeit steht
/* Todesfilme: Wen Sirto erwischt, der sieht die kurze Szene „Kopf ab“ und ist nach PAUSE_TOT zurück; beim letzten Leben sieht er den langen Film seiner Figur.
   Computer-Helfer und wer keine Verbindung hat, sehen keinen Film. LUFT = Reserve, falls die Meldung etwas später ankommt */
const LUFT = 0.4, WARTET = 0.01, filmUhr = (m, bot, dt) => { m.film = bot ? 0 : Math.max(0, m.film - dt); };
/* Lebt niemand und sieht jemand, der wiederkommt, seinen Film länger als PAUSE_TOT, steht die Welt still. Die kurze Szene passt in die Pause; das greift nur, wenn sie je länger wird */
function steht(s, dt, bots) { if (s.sp.some(lebt) || !s.sp.some(m => m.rest > 0 && m.film > 0 && m.tot <= WARTET)) return false; s.sp.forEach((m, i) => { filmUhr(m, bots.includes(i), dt); if (m.rest > 0) m.tot = Math.max(WARTET, m.tot - dt); }); return s.sp.every(m => m.rest <= 0 || m.film > 0 || m.tot > WARTET); }
/* Sirto hat gewonnen: erst der Film des Letzten (i), dann spielt er mit Gundi Fußball, die Köpfe aller Mitspieler sind die Bälle. i = -1: Die Zeit ist um, es geht gleich zum Fußball */
function sirtoSiegt(s, i) { if (i < 0) s.sp.forEach(m => { m.film = 0; }); s.ende = 1; s.weiter = []; s.fall = { i, film: Math.max(0, ...s.sp.map(m => m.film)), fussball: FUSSBALL + LUFT }; }
/* Alle sehen dasselbe zur gleichen Zeit; weiter geht es, wenn alle weitertippen oder die Szene vorbei ist */
function gefallen(s, dt, bots) {
  const F = s.fall, da = s.sp.flatMap((_, i) => (bots.includes(i) ? [] : [i])), alle = da.length > 0 && da.every(i => s.weiter.includes(i));
  if (F.film > 0) { F.film = alle ? 0 : Math.max(0, F.film - dt); s.sp.forEach(m => { m.film = alle ? 0 : Math.max(0, m.film - dt); }); if (!F.film) s.weiter = []; return; }
  F.fussball = alle ? 0 : Math.max(0, F.fussball - dt); if (!F.fussball) s.aus = { sieger: [] };
}
const neuerWolf = (s, art, p) => s.wolf.push({ id: ++s.nr, art, p, hp: WOLF[art].hp, k: koerper(p, art === 'klon' ? 0.6 : WOLF[art].m > 1 ? 0.42 : 0.34, 1), cd: 1, zorn: 0, wer: 0 });

// ---- Schaden ----
function verletzt(s, i, menge, von) {
  const m = s.sp[i]; if (!lebt(m) || m.schutz > 0 || s.ende || s.aus || s.zwischen || inSzene(s)) return;
  m.hp = Math.max(0, m.hp - menge); m.ruhe = 4; meld(s, 'aua', { i, menge, von }); if (m.hp > 0) return;
  m.rest--; m.fluch = null; const G = s.gundi, frisst = G && !G.tot && G.art === 'gundi' && von !== 'wolf', kopfab = G && !G.tot && G.art === 'sirto' && von !== 'wolf'; m.tot = m.rest > 0 ? (frisst ? 7 : kopfab ? PAUSE_TOT : 4) : 9999; s.zuletzt = i;
  const kurz = kopfab && m.rest > 0; if (kopfab) m.film = (kurz ? FINISHER : FILM[s.figs[i]]) + LUFT; // nur für ihn; die anderen spielen weiter
  if (kurz) { let q; do q = Math.floor(Math.random() * PLANETEN.length); while (q === s.planet); s.planet = m.planet = q; } // nie zweimal denselben hintereinander
  meld(s, 'tot', { i, von, frisst: !!frisst, rest: m.rest, ...(kurz ? { planet: m.planet } : kopfab ? { film: 1 } : {}) });
  if (frisst) { G.tut = { art: 'fressen', t: 5.4, i }; const w = zu(m.p, G.p), q = freiBei(karte(s), m.p[0] - Math.sin(w) * 1.5, m.p[2] - Math.cos(w) * 1.5, GUNDI.r); if (q && Math.hypot(q[0] - m.p[0], q[1] - m.p[2]) < 3) { G.k.x = q[0]; G.k.z = q[1]; } G.k.y = 0; }
}
function wolfTrifft(s, i, w, menge, art, r) {
  if (!s.wolf.includes(w)) return; if (s.kraft.sofort > 0) menge = Math.max(menge, Math.ceil(w.hp));
  lohn(s, i, Math.min(menge, w.hp) * 0.4); w.hp -= menge; w.zorn = 5; w.wer = i; meld(s, 'wtreffer', { i, id: w.id, menge }); if (w.hp > 0) return;
  s.wolf = s.wolf.filter(q => q !== w); s.sp[i].k++; lohn(s, i, LOHN[w.art], 0.4); beute(s, i, EP[w.art]); meld(s, 'wtot', { i, id: w.id, art: w.art, p: R(w.p), mit: art, r: r.map(rund) });
  if (w.art === 'klon') return; s.beute = (s.beute || 0) + 0.075; if (Math.random() < s.beute) { s.beute = -0.12; s.gabe.push({ id: ++s.nr, w: Math.floor(Math.random() * GABEN.length), p: R(w.p), t: 22 }); } // je länger nichts kam, desto eher
}
/* Ein Treffer mit Waffe A: Schaden und was die Sonderwaffen sonst noch tun */
function wirkt(s, i, slot, A, G, w, n, kopf, r) {
  const menge = Math.max(1, Math.round(A.schaden * n * (kopf ? 1.6 : 1) * stark(s.sp[i])));
  if (w && A.art === 'eis') w.eis = 2.4; if (w && A.art === 'feuer') { w.brand = 3; w.bwer = i; }
  if (G) bossTrifft(s, i, slot === SCHUB ? daempf(s, i, menge) : menge, kopf); else wolfTrifft(s, i, w, menge, slot, r);
  if (A.art !== 'kette') return; let von = (G || w).p; const l = [R(von)], schon = new Set([w]);
  for (let k = 0; k < 4; k++) { const q = s.wolf.filter(x => !schon.has(x) && weite(x.p, von) < 6.5).sort((a, b) => weite(a.p, von) - weite(b.p, von))[0]; if (!q) break; schon.add(q); von = q.p; l.push(R(von)); wolfTrifft(s, i, q, Math.round(menge * 0.75 ** (k + 1)), slot, r); }
  if (l.length > 1) meld(s, 'kette', { l });
}
/* Sonderwaffen kommen bei Bossen nur zum Teil durch */
const daempf = (s, i, menge) => Math.max(1, Math.round(menge * BOSSDAEMPFUNG[s.sp[i].extra]));
function knall(s, i, A, p) {
  meld(s, 'bumm', { p: R(p), i }); const v = stark(s.sp[i]), G = s.gundi, f = (q, h) => { const d = Math.hypot(q[0] - p[0], (h - p[1]) * 0.5, q[2] - p[2]); return d < A.weit ? 1 - 0.55 * d / A.weit : 0; };
  for (const w of [...s.wolf]) { const k = f(w.p, 0.7); if (k) { const l = weite(w.p, p) || 1; wolfTrifft(s, i, w, Math.round(A.schaden * k * v), SCHUB, [(w.p[0] - p[0]) / l, 0.3, (w.p[2] - p[2]) / l]); } } for (const r of s.raben) { const k = r.art === 'weg' ? 0 : f(r.p, r.p[1]); if (k) rabeGetroffen(s, i, r, Math.round(A.schaden * k * v)); } if (G) { const k = f(G.p, 1.6); if (k) bossTrifft(s, i, daempf(s, i, A.schaden * k * v), false); }
}
function rabeGetroffen(s, i, r, menge) { const G = s.gundi; if (!G || G.tot || G.neu > 0) return; meld(s, 'wtreffer', { i, id: r.id, menge }); if (rabeTrifft(s, r, menge, meld)) { lohn(s, i, 100, 0.4); beute(s, i, EP.rabe); } }
/* Wer den Boss besiegt, steht im Ereignis gtot und in s.letzter: Ihn zeigt danach der Film bei allen */
function bossTrifft(s, i, menge, kopf) {
  const G = s.gundi; if (!G || G.tot || G.neu > 0 || s.aus) return; if (G.tut?.art === 'fressen') menge = Math.round(menge * 0.4); if (s.kraft.sofort > 0) menge = Math.round(menge * 1.5);
  if (G.art === 'sirto') { // Eispanzer in Phase 3; benommen nimmt er mehr Schaden; keine Phase lässt sich überspringen
    if (G.tut?.art === 'wandel') return; sirtoZuckt(s, G, meld); menge = Math.max(1, Math.round(menge * (G.schild ? 0.15 : G.wund > 0 ? 1.5 : 1))); const grenze = G.max * SGRENZE[G.phase], alt = G.hp; G.hp = Math.max(grenze, G.hp - menge); s.sp[i].d += alt - G.hp; lohn(s, i, (alt - G.hp) * 0.15); meld(s, 'gtreffer', { i, menge, kopf, panzer: G.schild ? 1 : 0 });
    if (G.hp > grenze + 0.01) return; if (G.phase < 4) { G.phase++; G.tut = { art: 'wandel', t: G.phase === 4 ? VERWANDLUNG : 2.4 }; G.hops = null; G.p[1] = 0; s.wellen = []; s.zonen = []; s.schnitte = []; alleLernen(s, EP.phase[G.phase]); if (G.phase === 3 || G.phase === 4) s.wolf = s.wolf.filter(w => w.art !== 'klon'); return meld(s, 'phase', { n: G.phase }); }
    G.hp = 0; G.tot = 1; G.tut = null; s.letzter = i; s.wolf = []; s.kommt = []; s.zonen = []; s.wellen = []; s.schnitte = []; s.sieg = 1; alleLernen(s, EP.sirto); s.ende = 27; s.sp.forEach(m => { m.fluch = null; m.film = 0; }); return meld(s, 'gtot', { i, p: R(G.p) });
  }
  G.hp = Math.max(0, G.hp - menge); s.sp[i].d += menge; lohn(s, i, menge * 0.25); meld(s, 'gtreffer', { i, menge, kopf });
  if (!G.hp) { G.tot = 1; G.tut = null; s.letzter = i; s.stein = []; s.zwischen = ZWISCHEN; alleLernen(s, EP.gundi); s.sp.forEach(m => { m.fluch = null; }); meld(s, 'gtot', { i, p: R(G.p) }); return; }
  const ph = G.hp > G.max * 0.66 ? 0 : G.hp > G.max * 0.33 ? 1 : 2; if (ph > G.phase) { G.phase = ph; G.tut = { art: 'wandel', t: 2.4 }; G.pause = 0.4; meld(s, 'phase', { n: ph }); }
}

// ---- Hasen ----
function neuerHase(s) { const alle = [...s.wolf, ...(s.gundi ? [s.gundi] : [])], p = platz(s, 0.5, (x, z) => alle.every(w => Math.hypot(w.p[0] - x, w.p[2] - z) > 8) && s.sp.every(m => Math.hypot(m.p[0] - x, m.p[2] - z) > 5)); s.vorrat--; s.hase.push({ id: ++s.nr, gold: s.nr % 11 === 0, p, k: koerper(p, 0.22, 0.4), t: 0, f: Math.floor(Math.random() * 4) }); }
function hasen(s, dt, K) {
  if ((s.hneu -= dt) <= 0 && s.vorrat > 0 && s.hase.length < (s.gundi ? 5 : 11 + s.sp.length)) { s.hneu = s.gundi ? 6 : 2.4; neuerHase(s); }
  const feind = [...s.wolf, ...(s.gundi && !s.gundi.tot ? [s.gundi] : [])];
  s.hase = s.hase.filter(h => {
    let n = null, d = 7.5; for (const w of feind) { const q = weite(w.p, h.p); if (q < d) { d = q; n = w; } }
    if (n) { if ((h.t -= dt) <= 0 || !h.angst) { h.t = 0.35; h.w = zu(n.p, h.p) + (Math.random() - 0.5) * 0.9; } h.angst = 1; } else if ((h.t -= dt) <= 0) { h.angst = 0; h.t = 0.8 + Math.random() * 2.4; h.steht = Math.random() < 0.45; h.w = Math.random() * 6.3; }
    const v = h.angst ? 4.35 : h.steht ? 0 : 1.7, x = h.k.x, z = h.k.z; if (v) { bewege(h.k, -Math.sin(h.w) * v * dt, -Math.cos(h.w) * v * dt, dt, K); if (Math.hypot(h.k.x - x, h.k.z - z) < v * dt * 0.4) { h.w += 1.9 + Math.random(); h.t = 0.4; } } h.p = [h.k.x, h.k.y, h.k.z, h.w ?? h.p[3]]; h.v = v;
    const i = s.sp.findIndex(m => lebt(m) && weite(m.p, h.p) < (hatPerk(m, 'magnet') ? 3.6 : 1.4) && m.p[1] < h.p[1] + 1.4); if (i >= 0) { s.sp[i].h += h.gold ? 3 : 1; lerne(s, i, h.gold ? EP.gold : EP.hase); lohn(s, i, h.gold ? 200 : 50); meld(s, 'hase', { i, p: R(h.p), gold: h.gold, f: h.f }); return false; }
    return true;
  });
}

// ---- Wölfe ----
/* Läuft mit Tempo v auf ziel zu und bleibt nah Meter davor stehen: geradeaus, wenn der ganze Körper durchpasst, sonst von Wegpunkt zu Wegpunkt.
   Ein Wegpunkt gilt, bis er erreicht ist; sonst liefe man darüber hinaus und zitterte hin und her.
   Die Uhr für den Weg heißt wegZeit und nicht neu: G.neu ist die Uhr für den Auftritt der Bosse, solange sie läuft, stehen sie still. */
function lauf(s, w, ziel, v, dt, K, nah = 0) {
  const k = w.k, d = weite(w.p, ziel) || 0.01, X = ziel[0], Z = ziel[2], f = Math.max(0, d - nah) / d; let x = (X - k.x) / d, z = (Z - k.z) / d, steht = false; w.wegZeit = (w.wegZeit || 0) - dt;
  if (breitFrei(K, k.x, k.z, k.x + (X - k.x) * f, k.z + (Z - k.z) * f, k.r, k.y)) { w.punkt = null; w.wegZeit = 0; }
  else {
    const da = () => w.punkt && Math.hypot(w.punkt[0] - k.x, w.punkt[1] - k.z) < v * dt + 0.05; if (w.wegZeit <= 0 || da()) { w.wegZeit = 0.3 + Math.random() * 0.15; w.punkt = wegpunkt(K, k.x, k.z, X, Z, k.r, k.y); }
    if (w.punkt) { const a = w.punkt[0] - k.x, b = w.punkt[1] - k.z, l = Math.hypot(a, b) || 1; x = a / l; z = b / l; } else steht = !breitFrei(K, k.x, k.z, k.x + x * 0.3, k.z + z * 0.3, k.r, k.y, 0);
  }
  const a = k.x, b = k.z; bewege(k, steht ? 0 : x * v * dt, steht ? 0 : z * v * dt, dt, K);
  // Kommt er lange nicht voran, obwohl das Ziel noch weit weg ist, hilft der Notausgang
  if (d > nah + 2 && Math.hypot(k.x - a, k.z - b) < v * dt * 0.25) { if ((w.fest = (w.fest || 0) + dt) > 0.6) { const q = ausweg(K, k.x, k.z, X, Z, k.r); if (q) { k.x = q[0]; k.z = q[1]; } w.fest = 0; w.punkt = null; } } else w.fest = 0;
  const soll = Math.atan2(-x, -z); w.p = [k.x, k.y, k.z, w.p[3] + Math.atan2(Math.sin(soll - w.p[3]), Math.cos(soll - w.p[3])) * Math.min(1, dt * 9)];
}
/* Nächster Platz bei (x, z), an dem eine Figur mit Radius r wirklich stehen kann */
function freiBei(K, x, z, r) { for (let d = 0; d < 4; d += 0.25) for (let i = 0; i < (d ? 16 : 1); i++) { const X = x + Math.sin(i * Math.PI / 8) * d, Z = z + Math.cos(i * Math.PI / 8) * d; if (leer(K, X, Z, r + 0.02)) return [X, Z]; } return null; }
/* Seitwärts um das Ziel kreisen (seit = Schritt nach links oder rechts, vor = Schritt vom Ziel weg). Steht etwas im Weg, geht es andersherum, aber nicht ständig */
function kreise(w, ziel, seit, vor, dt, K) {
  const k = w.k, d = weite(w.p, ziel), eng = d < 0.1, x = eng ? 0 : (ziel[0] - k.x) / d, z = eng ? 1 : (ziel[2] - k.z) / d, geht = (um, m) => breitFrei(K, k.x, k.z, k.x + (-z * um * seit - x * vor) / dt * m, k.z + (x * um * seit - z * vor) / dt * m, k.r, k.y);
  w.kehrt = Math.max(0, (w.kehrt || 0) - dt); let um = w.um; if (!geht(um, 0.35)) { if (w.kehrt <= 0 && geht(-um, 0.35)) { um = w.um = -um; w.kehrt = 1.2; } else if (!geht(um, dt)) um = 0; }
  if (um) bewege(k, -z * um * seit - x * vor, x * um * seit - z * vor, dt, K); else bewege(k, 0, 0, dt, K);
}
function woelfe(s, dt, K) {
  if (s.kommt.length && (s.wneu -= dt) <= 0 && s.wolf.length < GLEICHZEITIG[s.sp.length]) { s.wneu = 0.7; const art = s.kommt.shift(), S = Math.floor(Math.random() * 4), a = (Math.random() * 2 - 1) * (K.g - 3), r = K.g - 1.5; let p = [[a, 0, -r, 3.14], [a, 0, r, 0], [-r, 0, a, -1.57], [r, 0, a, 1.57]][S]; if (!leer(K, p[0], p[2], 0.7)) p = platz(s, 0.7, (x, z) => Math.max(Math.abs(x), Math.abs(z)) > K.g - 6); neuerWolf(s, art, p); }
  s.wolf.slice().forEach(w => {
    const W = WOLF[w.art]; w.eis = Math.max(0, (w.eis || 0) - dt); w.wild = Math.max(0, (w.wild || 0) - dt);
    if (w.brand > 0) { w.brand -= dt; if ((w.btick = (w.btick || 0) - dt) <= 0) { w.btick = 0.5; wolfTrifft(s, w.bwer, w, Math.round(9 * stark(s.sp[w.bwer])), SCHUB, [0, 0, 0]); if (w.hp <= 0) return; } }
    // Schattenwölfe springen einen an
    if (w.satz) { w.satz.t -= dt; bewege(w.k, w.satz.x * 12.5 * dt, w.satz.z * 12.5 * dt, dt, K); w.p = [w.k.x, w.k.y + Math.sin(Math.max(0, w.satz.t) / 0.5 * Math.PI) * 0.8, w.k.z, w.p[3]]; const i = s.sp.findIndex(m => lebt(m) && weite(m.p, w.p) < 1.25 && m.p[1] < 1.6); if (i >= 0) { meld(s, 'biss', { id: w.id }); verletzt(s, i, Math.round(W.biss * 1.2 * (s.sp.length > 1 ? 1 : 0.65)), w.art === 'klon' ? 'klon' : 'wolf'); } if (i >= 0 || w.satz.t <= 0) { w.satz = null; w.p[1] = 0; w.cd = 1.3; } return; }
    // Der Alpha heult: Alle in der Nähe werden wild
    if (w.art === 'alpha' && (w.heult = (w.heult ?? 4) - dt) <= 0) { w.heult = 11; meld(s, 'geheul', { id: w.id, p: R(w.p) }); s.wolf.forEach(q => { if (weite(q.p, w.p) < 15) q.wild = 5; }); }
    w.cd -= dt; w.zorn -= dt; w.wahl = (w.wahl || 0) - dt;
    if (w.wahl <= 0 || !w.ziel) { w.wahl = 0.6 + Math.random() * 0.5; let n = 1e9; w.ziel = null; if (w.art !== 'klon') s.hase.forEach(h => { const d = weite(h.p, w.p); if (d < n) { n = d; w.ziel = { h: h.id }; } }); s.sp.forEach((m, i) => { if (!lebt(m) || m.schutz > 0) return; const d = weite(m.p, w.p) * (w.zorn > 0 && w.wer === i ? 0.25 : W.m > 1 ? 0.75 : s.akt > 1 ? 1.2 : 1.7); if (d < n) { n = d; w.ziel = { i }; } }); }
    const z = w.ziel && ('h' in w.ziel ? s.hase.find(h => h.id === w.ziel.h) : lebt(s.sp[w.ziel.i]) ? s.sp[w.ziel.i] : null); if (!z) { w.ziel = null; return; }
    const d = weite(w.p, z.p), nah = 'h' in w.ziel ? 0.75 : 1.15 + W.m * 0.35;
    if (w.art === 'schatten' && 'i' in w.ziel && w.cd <= 0 && !w.eis && d > 3 && d < 6 && z.p[1] < 1.3 && frei([w.p[0], 0.6, w.p[2]], [z.p[0], 0.6, z.p[2]], K)) { w.satz = { t: 0.5, x: (z.p[0] - w.p[0]) / d, z: (z.p[2] - w.p[2]) / d }; w.p[3] = zu(w.p, z.p); return meld(s, 'satz', { id: w.id }); }
    if (d > nah * 0.8) lauf(s, w, z.p, W.v * (w.eis > 0 ? 0.35 : 1) * (w.wild > 0 ? 1.3 : 1) * (w.cd > 0.5 && 'i' in w.ziel ? 0.35 : 1), dt, K, nah * 0.75);
    if (d < nah && w.cd <= 0) { if ('h' in w.ziel) { s.hase = s.hase.filter(h => h !== z); s.weggefressen++; w.cd = 2.2; w.ziel = null; meld(s, 'gerissen', { p: R(z.p), id: w.id }); } else if (z.p[1] < 1.3) { w.cd = 1.15; meld(s, 'biss', { id: w.id }); const i = w.ziel.i; verletzt(s, i, Math.round(W.biss * (w.wild > 0 ? 1.2 : 1) * (s.sp.length > 1 ? 1 : 0.65)), w.art === 'klon' ? 'klon' : 'wolf'); if (w.art === 'frost' && lebt(z) && !z.fluch && z.schutz <= 0) z.fluch = { art: 'kalt', t: 1.4, tick: 1 }; } }
  });
  if (!s.gundi && !s.wolf.length && !s.kommt.length) {
    const bis = s.akt * 3; if (s.pause === null) { s.pause = s.welle < bis ? 12 : 9; if (s.welle) alleLernen(s, EP.rudel * (s.akt > 1 ? 1.6 : 1)); if (s.welle >= bis) meld(s, 'stille', { akt: s.akt }); else if (s.welle) meld(s, 'pause', { t: s.pause }); }
    if ((s.pause -= dt) > 0) return; s.pause = null;
    if (s.welle < bis) { const N = WELLEN[s.welle++].map((q, k) => Math.max(0, q + MEHR[s.sp.length][k])), T = s.akt > 1 ? ['frost', 'schatten', 'alpha'] : ['klein', 'mittel', 'gross']; s.kommt = N.flatMap((q, k) => Array(q).fill(T[k])).sort(() => Math.random() - 0.5); s.wneu = 0.3; meld(s, 'welle', { n: s.welle, von: WELLEN.length }); }
    else if (s.akt > 1) { const p = platz(s, 1.4, (x, z) => s.sp.every(m => Math.hypot(m.p[0] - x, m.p[2] - z) > 11)); s.vorrat = Math.max(s.vorrat, 10); boss(s, neuerSirto(s, p, koerper)); s.weiter = []; meld(s, 'gundi', { art: 'sirto', p: R(p) }); }
    else { const p = platz(s, 1.4, (x, z) => s.sp.every(m => Math.hypot(m.p[0] - x, m.p[2] - z) > 11)), hp = HP[s.sp.length]; s.vorrat = Math.max(s.vorrat, 8); boss(s, { art: 'gundi', p, hp, max: hp, phase: 0, k: { ...koerper(p, GUNDI.r, 3) }, neu: 5, tut: null, pause: 1, fluch: 9, ziel: 0, wechsel: 0, um: 1, tot: 0 }); meld(s, 'gundi', { art: 'gundi', p: R(p) }); }
  }
}

/* Neuer Boss, an die Stufen der Spieler angepasst */
function boss(s, G) { const n = s.sp.reduce((a, m) => a + m.st - 1, 0) / s.sp.length, w = STUFENWUCHS[G.art]; G.hp = G.max = Math.round(G.max * (1 + w.leben * n)); G.wucht = 1 + w.schaden * n; s.gundi = G; }

// ---- Gundi ----
const gverletzt = (s, i, menge, von) => verletzt(s, i, Math.round(menge * GWUCHT[s.sp.length] * (s.gundi?.wucht || 1)), von);
function wirfStein(s, von, ziel, gross, art) {
  const o = [von[0], gross ? 4.6 : 3.4, von[2]], z = [ziel.p[0] + ziel.v[0] * 0.35, ziel.p[1] + 0.7, ziel.p[2] + ziel.v[1] * 0.35], t = Math.max(0.5, Math.hypot(z[0] - o[0], z[2] - o[2]) / (gross ? 13 : 19));
  s.stein.push({ id: ++s.nr, art, gross, p: o, v: [(z[0] - o[0]) / t, (z[1] - o[1]) / t + 5 * t, (z[2] - o[2]) / t], t: 0 });
}
function gundi(s, dt, K) {
  const G = s.gundi, da = s.sp.flatMap((m, i) => (lebt(m) ? [i] : [])); if (G.tot) return;
  if (G.neu > 0) { G.neu -= dt; if (da.length) G.p[3] = zu(G.p, s.sp[da[0]].p); return; }
  if (G.tut) {
    G.tut.t -= dt; const T = G.tut, z = s.sp[T.i ?? G.ziel];
    if (T.art === 'fressen') { G.p = [G.k.x, 0, G.k.z, zu([G.k.x, 0, G.k.z], z.p)]; if (T.t <= 0) { G.tut = null; G.pause = 1; } return; }
    if (T.art === 'wandel') { if (T.t <= 0) G.tut = null; return; }
    if (T.phase !== 'tut' && T.art !== 'sprung') { const soll = zu(G.p, z.p); G.p[3] += Math.atan2(Math.sin(soll - G.p[3]), Math.cos(soll - G.p[3])) * Math.min(1, dt * 6); }
    if (T.art === 'ak' && T.t <= 0) { // Feuerstoß
      T.phase = 'tut'; T.n ??= 18 + s.sp.length * 2; T.cd = (T.cd ?? 0) - dt; const soll = zu(G.p, z.p); G.p[3] += Math.max(-1.9 * dt, Math.min(1.9 * dt, Math.atan2(Math.sin(soll - G.p[3]), Math.cos(soll - G.p[3]))));
      while (T.cd <= 0 && T.n > 0) { T.cd += 0.105; T.n--; const o = [G.p[0] - Math.sin(G.p[3]) * 1.3, 2.7, G.p[2] - Math.cos(G.p[3]) * 1.3], d = weite(G.p, z.p) || 1, w = G.p[3] + (Math.random() - 0.5) * 0.11, h = (z.p[1] + 0.95 * hoch(z) - 2.7) / d + (Math.random() - 0.5) * 0.06, l = Math.hypot(1, h), r = [-Math.sin(w) / l, h / l, -Math.cos(w) / l], wand = strahl(o, r, K, 60); let t = wand, wen = -1;
        s.sp.forEach((m, i) => { if (!lebt(m)) return; const f = hoch(m), v = [m.p[0] - o[0], m.p[1] + 0.9 * f - o[1], m.p[2] - o[2]], a = v[0] * r[0] + v[1] * r[1] + v[2] * r[2]; if (a > 0 && a < t && Math.hypot(v[0] - r[0] * a, v[2] - r[2] * a) < 0.42 && Math.abs(v[1] - r[1] * a) < 0.95 * f) { t = a; wen = i; } });
        meld(s, 'ak', { o: R(o), z: R(o.map((q, k) => q + r[k] * t)), g: wen >= 0 ? 1 : 0 }); if (wen >= 0) gverletzt(s, wen, 7, 'ak'); if (G.tut !== T) return; }
      if (T.n <= 0) { G.tut = null; G.pause = 1.1; } return;
    }
    if (T.art === 'sprung') { const x = T.nach[0] - T.von[0], q = T.nach[2] - T.von[2], k = Math.min(1, 1 - T.t / VORLAUF.sprung); G.k.x = T.von[0] + x * k; G.k.z = T.von[2] + q * k; G.p = [G.k.x, Math.sin(k * Math.PI) * 2.2, G.k.z, G.p[3]]; if (T.t <= 0) { G.p[1] = 0; G.tut = null; G.pause = 0.9; meld(s, 'landet', { p: R(G.p) }); s.sp.forEach((m, i) => { if (weite(m.p, G.p) < 2.7 && m.p[1] < 1.6) gverletzt(s, i, 30, 'biss'); });
      if (!G.tut && !T.zwei && lebt(z) && weite(z.p, G.p) < 10 && Math.random() < 0.35) { G.tut = { art: 'beissen', t: VORLAUF.beissen * 0.8, i: T.i, zwei: 1 }; meld(s, 'tut', { art: 'beissen', i: T.i }); } } return; } // setzt oft gleich noch einmal nach
    if (T.t > 0) return;
    G.tut = null; G.pause = [0.75, 0.8, 0.7][G.phase]; G.um *= Math.random() < 0.5 ? -1 : 1;
    if (T.art === 'kratzen') { meld(s, 'hieb', { p: R(G.p) }); s.sp.forEach((m, i) => { const a = zu(G.p, m.p) - G.p[3]; if (weite(m.p, G.p) < 3.9 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 1.15) gverletzt(s, i, 24, 'kratzen'); }); if (!G.tut && !T.zwei && Math.random() < 0.3) { G.tut = { art: 'kratzen', t: VORLAUF.kratzen * 0.8, i: T.i, zwei: 1 }; meld(s, 'tut', { art: 'kratzen', i: T.i }); } }
    if (T.art === 'beissen') { const d = weite(G.p, z.p), f = Math.max(0, d - 1) / (d || 1); let n = [G.p[0] + (z.p[0] - G.p[0]) * f, 0, G.p[2] + (z.p[2] - G.p[2]) * f]; const q = freiBei(K, n[0], n[2], GUNDI.r); n = q && Math.hypot(q[0] - n[0], q[1] - n[2]) < 1.6 ? [q[0], 0, q[1]] : [G.k.x, 0, G.k.z]; G.tut = { art: 'sprung', t: VORLAUF.sprung, von: [...G.p], nach: n, i: T.i, zwei: T.zwei }; }
    if (T.art === 'stein') { wirfStein(s, G.p, z, false, 'stein'); if (s.sp.length > 1 && da.length > 1) wirfStein(s, G.p, s.sp[da.find(i => i !== T.i) ?? T.i], false, 'stein'); meld(s, 'wurf'); }
    if (T.art === 'brocken') { wirfStein(s, G.p, z, true, T.teil); meld(s, 'wurf', { gross: 1 }); G.pause = 1.2; }
    if (T.art === 'fluch') { const f = FLUCH[Math.floor(Math.random() * 3)]; for (const i of da) if (i === T.i || Math.random() < 0.45) { if (weite(s.sp[i].p, G.p) < 26 && s.sp[i].schutz <= 0) { s.sp[i].fluch = { art: f, t: FLUCHZEIT, tick: 1 }; meld(s, 'fluch', { i, art: f }); } } G.fluch = 15 + Math.random() * 5; }
    return;
  }
  if (!da.length) return;
  if ((G.wechsel -= dt) <= 0 || !lebt(s.sp[G.ziel])) { G.wechsel = 5; G.ziel = da[Math.floor(Math.random() * da.length)]; }
  const z = s.sp[G.ziel], d = weite(G.p, z.p), sieht = frei([G.p[0], 2.9, G.p[2]], [z.p[0], z.p[1] + 1.3 * hoch(z), z.p[2]], K), wunsch = [2.2, 11, 12][G.phase], v = [4.7, 4, 3.7][G.phase]; G.fluch -= dt;
  // Wer das Ziel verloren hat, läuft ihm kurz nach, statt an der Baumkante zwischen Laufen und Kreisen zu wechseln
  if (d > wunsch || !sieht) G.nach = G.phase ? 0.6 : 0; else G.nach = Math.max(0, (G.nach || 0) - dt);
  if (d > wunsch || !sieht || G.nach > 0) lauf(s, G, z.p, v, dt, K, 2); else { if (G.phase) kreise(G, z.p, v * 0.7 * dt, d < 6 ? v * 0.6 * dt : 0, dt, K); const soll = zu(G.p, z.p); G.p = [G.k.x, G.k.y, G.k.z, G.p[3] + Math.atan2(Math.sin(soll - G.p[3]), Math.cos(soll - G.p[3])) * Math.min(1, dt * 7)]; }
  if ((G.pause -= dt * RUHE) > 0) return; const tu = (art, x = {}) => { G.tut = { art, t: VORLAUF[art], i: G.ziel, ...x }; meld(s, 'tut', { art, i: G.ziel }); };
  if (G.fluch <= 0) return tu('fluch');
  if (d < 3.4) return tu('kratzen'); if (G.phase === 0) { if (d < 10 && sieht && Math.random() < dt * 3) tu('beissen'); return; }
  if (!sieht) return;
  if (G.phase === 1) { const teile = HASENKARTEN[s.karte].teile, j = teile.map((t, k) => [k, Math.hypot(t[1] - G.p[0], t[2] - G.p[2])]).filter(q => !s.weg.includes(q[0])).sort((a, b) => a[1] - b[1])[0]; if (j && j[1] < 13 && Math.random() < 0.5) { s.weg = [...s.weg, j[0]].sort((a, b) => a - b); meld(s, 'reisst', { k: j[0] }); return tu('brocken', { teil: teile[j[0]][0], k: j[0] }); } return tu('stein'); }
  if (Math.random() < 0.2 && d < 10) return tu('beissen'); tu('ak');
}
function steine(s, dt, K) {
  s.stein = s.stein.filter(w => {
    w.v[1] -= 10 * dt; w.t += dt; const n = w.p.map((q, k) => q + w.v[k] * dt), r = w.gross ? 1.7 : 0.75, trifft = s.sp.some(m => lebt(m) && Math.hypot(m.p[0] - n[0], m.p[1] + 0.9 - n[1], m.p[2] - n[2]) < r + 0.35);
    const wand = n[1] < (w.gross ? 0.8 : 0.3) || w.t > 0.25 && K.boxen.some(b => n[0] > b.x0 && n[0] < b.x1 && n[1] > b.y0 && n[1] < b.y1 && n[2] > b.z0 && n[2] < b.z1); w.p = n; if (!trifft && !wand && w.t < 5) return true;
    meld(s, 'kracht', { p: R(n), gross: w.gross, art: w.art }); s.sp.forEach((m, i) => { const d = Math.hypot(m.p[0] - n[0], m.p[2] - n[2]); if (d < (w.gross ? 3.2 : 1.4) && m.p[1] < 2.4) gverletzt(s, i, w.gross ? 44 - d * 5 : 24, 'stein'); }); return false;
  });
}

// ---- Computer ----
function rechner(s, i, dt, K) {
  const m = s.sp[i], k = m.bk ||= koerper(m.p, 0.35, 1.75); if (!lebt(m)) return; k.x = m.p[0]; k.z = m.p[2]; k.y = m.p[1];
  const W = s.waffen[i], A0 = m.p[1] + augenhoehe(m), hatM = q => m.mag[q] + m.mun[q] > 0, G = s.gundi && !s.gundi.tot && s.gundi.neu <= 0 ? s.gundi : null; let feind = null, n = 17; for (const w of s.wolf) { const d = weite(w.p, m.p); if (d < n && frei([m.p[0], A0, m.p[2]], [w.p[0], 0.7, w.p[2]], K)) { n = d; feind = w; } } if (G && !(G.schild && feind) && frei([m.p[0], A0, m.p[2]], [G.p[0], 2.4, G.p[2]], K)) { feind = G; n = weite(G.p, m.p); }
  const X = W[SCHUB], hat = [...(X && n < (X.art === 'feuer' ? 7 : 15) ? [SCHUB] : []), 2, 0, 1].filter(hatM), w = m.lad ? m.lad.w : hat.length ? (n < 6 && hatM(1) && hat[0] !== SCHUB ? 1 : hat.find(q => q !== 1) ?? 1) : 3; m.w = w; m.schuss -= dt; if (!feind && w !== 3 && m.mag[w] < W[w].magazin * 0.5) ladeStart(m, W, w, m.mun);
  let ziel = null, nd = 1e9; const nimm = (p, f) => { const d = weite(p, m.p) * f; if (d < nd) { nd = d; ziel = p; } };
  if (!hat.length || m.mun[0] + m.mag[0] + (m.mun[1] + m.mag[1]) * 4 + (m.mun[2] + m.mag[2]) * 5 < 25) s.boden.forEach(b => { if (!b.weg) nimm(b.p, hat.length ? 0.8 : 0.35); }); if (m.hp < 45) s.herz.forEach((h, q) => { if (h <= 0) nimm([K.herzen[q][0], 0, K.herzen[q][1]], 0.5); }); s.hase.forEach(h => nimm(h.p, G ? 1.5 : 0.9)); if (w === 3 && feind) nimm(feind.p, 0.9); s.gabe.forEach(g => nimm(g.p, 0.5)); K.stationen.forEach((q, k) => { const L = LADEN[k]; if ((k < 6 || !X || L.stufen) && zuHaben(L, m) && m.pkt >= preis(L, m)) { nimm([q[0], 0, q[1]], feind ? 1.6 : 0.4); if (Math.hypot(q[0] - m.p[0], q[1] - m.p[2]) < KAUFWEIT - 0.3) kauf(s, i, k); } });
  const gefahr = G && (G.tut && !['ak', 'atem', 'wandel'].includes(G.tut.art) && weite(G.p, m.p) < 8 || weite(G.p, m.p) < 5); const S = s.schnitte.map(q => { const x = m.p[0] - q.von[0], z = m.p[2] - q.von[1]; return { q, a: x * q.r[0] + z * q.r[2] - q.a, c: x * q.r[2] - z * q.r[0] }; }).filter(q => q.a > 0 && q.a < 9 && Math.abs(q.c) < SCHNITT[q.q.art].b + 0.7).sort((a, b) => a.a - b.a)[0]; if (S && m.sieht?.id !== S.q.id) m.sieht = { id: S.q.id, ja: Math.random() < 0.6 }; const weicht = S && m.sieht.ja ? S.q.art : null;
  m.hal = weicht === 'hoch' ? 1 : feind && !gefahr && n > 6 && w !== 3 && (m.duckt || G?.tut?.art === 'ak' && G.tut.i === i) ? 1 : 0;
  const lahm = (m.fluch?.art === 'langsam' ? 0.45 : m.fluch?.art === 'kalt' ? 0.75 : 1) * (hatPerk(m, 'lauf') ? 1.18 : 1) * m.b.tempo, kreis = s.zonen.find(q => q.t < 1 && Math.hypot(q.p[0] - m.p[0], q.p[2] - m.p[2]) < q.r + 0.4), v = (m.hal & 1 ? TEMPO.ducken : 4.6) * lahm; if ((m.um = (m.um ?? 1), (m.umt = (m.umt || 0) - dt) <= 0)) { m.umt = 0.8 + Math.random(); m.um = Math.random() < 0.5 ? -1 : 1; m.duckt = Math.random() < 0.18; }
  let a = 0, b = 0; if (s.wellen.some(q => { const d = Math.hypot(q.p[0] - m.p[0], q.p[2] - m.p[2]) - q.r; return d > 0 && d < 1.7; }) && k.boden && Math.random() < 0.25) { k.vy = 7; k.boden = false; }
  if (weicht === 'tief' && S.a < 4 && k.boden) { k.vy = 7; k.boden = false; }
  const schatten = s.raben.find(q => (q.art === 'warn' && q.t < 0.45 || q.art === 'sturz') && Math.hypot(q.ziel[0] - m.p[0], q.ziel[1] - m.p[2]) < 1.6);
  if (weicht === 'steil' || weicht === 'kreuz') { const c = Math.sign(S.c) || m.um; a = S.q.r[2] * c; b = -S.q.r[0] * c; } else if (schatten && m.um > 0) { const d = Math.hypot(schatten.ziel[0] - m.p[0], schatten.ziel[1] - m.p[2]) || 1; a = (m.p[0] - schatten.ziel[0]) / d; b = (m.p[2] - schatten.ziel[1]) / d; if (d < 0.05) a = 1; }
  else if (kreis) { const d = Math.hypot(kreis.p[0] - m.p[0], kreis.p[2] - m.p[2]) || 1; a = (m.p[0] - kreis.p[0]) / d; b = (m.p[2] - kreis.p[2]) / d; }
  else if (gefahr || feind && n < 3 && w !== 3) { const p = (gefahr ? G : feind).p, d = weite(p, m.p) || 1; a = (m.p[0] - p[0]) / d * 0.8 - (m.p[2] - p[2]) / d * m.um * 0.7; b = (m.p[2] - p[2]) / d * 0.8 + (m.p[0] - p[0]) / d * m.um * 0.7; }
  else if (ziel) { if ((m.neu = (m.neu || 0) - dt) <= 0) { m.neu = 0.3; m.punkt = frei([m.p[0], 0.4, m.p[2]], [ziel[0], 0.4, ziel[2]], K) ? [ziel[0], ziel[2]] : weg(m.p, ziel, K); } if (m.punkt) { a = m.punkt[0] - m.p[0]; b = m.punkt[1] - m.p[2]; const l = Math.hypot(a, b) || 1; a /= l; b /= l; } }
  const x0 = k.x, z0 = k.z; bewege(k, a * v * dt, b * v * dt, dt, K); if ((a || b) && Math.hypot(k.x - x0, k.z - z0) < v * dt * 0.2 && k.boden) { k.vy = 7; k.boden = false; m.neu = 0; }
  const blick = feind ? zu(m.p, feind.p) : Math.atan2(-a, -b); m.p = [k.x, k.y, k.z, blick, feind ? -0.05 : 0];
  if (!feind || m.schuss > 0) return; if (w === 3) { if (n > FAUST.weit - 0.3 + (feind === G ? 0.6 : 0)) return; m.schuss = FAUST.takt * 1.5; meld(s, 'faust', { i }); wirkt(s, i, 3, FAUST, feind === G ? G : null, feind === G ? null : feind, 1, false, [-Math.sin(blick), 0, -Math.cos(blick)]); return; }
  const A = W[w]; if (!patrone(m, W, w, m.mun)) return; m.schuss = A.takt * 1.7; const ho = feind === G ? 2.4 : 0.6, r = [feind.p[0] - m.p[0], ho - augenhoehe(m), feind.p[2] - m.p[2]], l = Math.hypot(...r); r.forEach((q, j) => { r[j] = q / l; }); meld(s, 'schuss', { i, w, r: r.map(rund), d: rund(l) });
  if (Math.random() < Math.max(0.2, 0.62 - n * 0.02)) { if (A.art === 'knall') knall(s, i, A, [feind.p[0], ho, feind.p[2]]); else wirkt(s, i, w, A, feind === G ? G : null, feind === G ? null : feind, A.kugeln > 1 && A.art !== 'feuer' ? Math.max(1, A.kugeln * (0.55 - n * 0.03)) : 0.9, false, r); }
}

// ---- Automaten und Kräfte ----
function sonder(s, i, art) { const m = s.sp[i], A = EXTRA[art]; s.waffen[i][SCHUB] = A; m.extra = art; m.mag[SCHUB] = A.magazin; m.mun[SCHUB] = A.magazin * (A.magazin < 6 ? 6 : 3); if (m.lad?.w === SCHUB) m.lad = null; }
function kauf(s, i, k) {
  const m = s.sp[i], L = LADEN[k], q = HASENKARTEN[s.karte].stationen[k]; if (!L || !q || s.zwischen || s.ende || Math.hypot(q[0] - m.p[0], q[1] - m.p[2]) > KAUFWEIT || !zuHaben(L, m) || m.pkt < preis(L, m)) return;
  m.pkt -= preis(L, m); let art; if (L.id === 'kiste') { do art = Math.floor(Math.random() * EXTRA.length); while (art === m.extra); sonder(s, i, art); } else if (L.stufen) m.pap++; else { m.perks.push(L.id); if (L.id === 'herz') { m.max += 60; m.hp = Math.min(m.max, m.hp + 60); } } meld(s, 'kauf', { i, k, art });
}
function gaben(s, dt) {
  for (const k of ['sofort', 'doppelt']) s.kraft[k] = Math.max(0, s.kraft[k] - dt);
  s.gabe = s.gabe.filter(g => { if ((g.t -= dt) <= 0) return false; const i = s.sp.findIndex(m => lebt(m) && weite(m.p, g.p) < 1.6); if (i < 0) return true; const G = GABEN[g.w]; meld(s, 'gabe', { i, w: g.w, p: g.p });
    if (G.id === 'sofort') s.kraft.sofort = 15; if (G.id === 'doppelt') s.kraft.doppelt = 25; if (G.id === 'muni') s.sp.forEach((m, k) => s.waffen[k].forEach((A, w) => { if (A && m.mag[w] + m.mun[w] > 0) m.mun[w] = Math.max(m.mun[w], A.magazin * (A.magazin < 6 ? 6 : 4)); })); if (G.id === 'atom') for (const w of [...s.wolf]) wolfTrifft(s, i, w, Math.ceil(w.hp), SCHUB, [Math.random() - 0.5, 0.5, Math.random() - 0.5]); return false; });
}
/* Nach der Szene: neue Kraft, ein Leben dazu, das vierte Rudel ist unterwegs */
function zweiterAkt(s) { s.zwischen = 0; s.akt = 2; s.gundi = null; s.letzter = -1; s.stein = []; s.zeit = DAUER2; s.pause = 8; s.vorrat = 26 + s.sp.length * 4; s.sp.forEach(m => { m.rest = Math.min(ROLLEN, m.rest + 1); m.fluch = null; if (m.tot > 0) m.tot = 0.01; else { m.hp = m.max; m.schutz = 3; } }); meld(s, 'akt2'); }
const HILFEN = { verletzt: (s, i, menge, von) => verletzt(s, i, Math.round(menge * [1, 0.8, 0.93, 1.14, 1.2][s.sp.length] * (s.gundi?.wucht || 1)), von), meld, lauf, kreise, weite, zu, lebt, leer, platz, freiBei, wolf: neuerWolf };

export default {
  id: 'hasen', geteilt: true, min: 1, max: 4, takt: 50, karten: ['lager', 'feld', 'spielplatz'], kartenNamen: Object.fromEntries(Object.values(HASENKARTEN).map(k => [k.id, k.name])),
  neu(n, rnd, namen, figs = [], id = 'lager', eps = []) {
    const K = HASENKARTEN[id], s = { karte: id, zeit: DAUER, ev: [], aus: null, ende: 0, nr: 0, weg: [], hase: [], vorrat: VORRAT + n * 6, hneu: 0, weggefressen: 0, wolf: [], kommt: [], wneu: 0, welle: 0, akt: 1, zwischen: 0, sieg: 0, letzter: -1, pause: 14, gundi: null, stein: [], zonen: [], wellen: [], schnitte: [], raben: [], weiter: [], fall: null, zuletzt: -1, planet: -1, figs: Array.from({ length: n }, (_, i) => (FILM[figs[i]] ? figs[i] : 'emre')), gabe: [], kraft: { sofort: 0, doppelt: 0 }, herz: K.herzen.map(() => 0), waffen: Array.from({ length: n }, (_, i) => [...(ARSENAL[figs[i]] || ARSENAL.emre), null, null]),
      boden: K.waffen.map(([x, z], i) => ({ p: [x, 0, z], w: i % 3, weg: 0 })), sp: Array.from({ length: n }, (_, i) => ({ p: [...K.start[i], 0], l: 1, hp: LEBEN, tot: 0, rest: ROLLEN, schutz: 3, h: 0, k: 0, d: 0, w: 3, mun: [0, 0, 0, 0, 0], mag: [0, 0, 0, 0, 0], extra: -1, max: LEBEN, pkt: 0, perks: [], pap: 0, ruhe: 0, lad: null, hal: 0, schuss: 0, fluch: null, film: 0, planet: 0, v: [0, 0], alt: null })) };
    s.sp.forEach((m, i) => { m.ep0 = m.ep = epGut(eps?.[i]); m.st = stufeVon(m.ep); const b = m.b = boni(m.st); m.max += b.leben; m.hp = m.max; m.pkt = b.punkte; if (b.waffe) { m.mag[0] = s.waffen[i][0].magazin; m.mun[0] = m.mag[0] * 2; } if (b.extra) sonder(s, i, Math.floor(Math.random() * EXTRA.length)); });
    for (let i = 0; i < 9 + n; i++) neuerHase(s); return s;
  },
  dran: () => [], pause: () => 0,
  zug(s, i, z) {
    const m = s.sp[i]; if (z.tu === 'weiter') { if (!inSzene(s) && !s.fall) m.film = 0; else if (!s.weiter.includes(i)) s.weiter.push(i); return; } if (inSzene(s)) return; if (s.aus || s.zwischen || !lebt(m)) return;
    if (z.tu === 'pos' && z.l === m.l && Array.isArray(z.p) && z.p.length === 5 && z.p.every(Number.isFinite)) { const g = HASENKARTEN[s.karte].g; m.p = [Math.max(-g, Math.min(g, z.p[0])), Math.max(0, Math.min(8, z.p[1])), Math.max(-g, Math.min(g, z.p[2])), z.p[3], Math.max(-1.5, Math.min(1.5, z.p[4]))]; if ([0, 1, 2, 3, 4].includes(z.w)) m.w = z.w; m.hal = haltung(z.h); if (m.lad && m.lad.w !== m.w) m.lad = null; }
    if (z.tu === 'lad' && [0, 1, 2, 4].includes(z.w)) ladeStart(m, s.waffen[i], z.w, m.mun);
    if (z.tu === 'kauf' && Number.isInteger(z.k)) return kauf(s, i, z.k);
    if (z.tu !== 'schuss' || !Array.isArray(z.r) || z.r.length !== 3 || !z.r.every(Number.isFinite)) return;
    const faust = z.w === 3, A = faust ? FAUST : [0, 1, 2, 4].includes(z.w) ? s.waffen[i][z.w] : null; if (!A || m.schuss > A.takt * 0.35 || !faust && !patrone(m, s.waffen[i], z.w, m.mun)) return; takten(m, A.takt); m.w = z.w; m.schutz = 0; if (faust) m.lad = null; const K = karte(s), l = Math.hypot(...z.r) || 1, r = z.r.map(q => q / l), o = [m.p[0], m.p[1] + augenhoehe(m), m.p[2]];
    if (faust) meld(s, 'faust', { i }); else { meld(s, 'schuss', { i, w: z.w, r: r.map(rund), d: rund(strahl(o, r, K)) }); }
    let traf = false; const treffer = Array.isArray(z.t) ? z.t.slice(0, 8) : []; let rest = faust ? 1 : A.kugeln;
    for (const t of treffer) { // der Schütze meldet, hier wird geprüft
      if (!t || rest <= 0) break; const n = Math.min(rest, Math.max(0, t.n | 0)); if (!n) continue; const rabe = typeof t.id === 'string' && t.id !== 'g' ? s.raben.find(q => q.id === t.id && q.art !== 'weg') : null; if (rabe) { const v = [rabe.p[0] - o[0], rabe.p[1] - o[1], rabe.p[2] - o[2]], a = v[0] * r[0] + v[1] * r[1] + v[2] * r[2]; if (a < 0 || Math.hypot(...v.map((x, k) => x - r[k] * a)) > 2.4 || faust && a > 3.5 || A.art === 'feuer' && a > A.weit + 1 || !frei(o, rabe.p.slice(0, 3), K)) continue; rest -= n; traf = true; if (A.art === 'knall') { knall(s, i, A, rabe.p.slice(0, 3)); break; } rabeGetroffen(s, i, rabe, Math.round(A.schaden * n * stark(m))); continue; }
      const G = t.id === 'g' ? s.gundi : null, w = G ? null : s.wolf.find(q => q.id === t.id); if (!G && !w) continue; if (!G && !s.wolf.includes(w)) continue; const ma = G ? (G.art === 'sirto' ? SIRTO.mass : GUNDI.mass) : WOLF[w.art].m, q = (G || w).p, mitte = [q[0], q[1] + ma, q[2]], v = mitte.map((x, k) => x - o[k]), a = v[0] * r[0] + v[1] * r[1] + v[2] * r[2];
      if (a < -1 || Math.hypot(...v.map((x, k) => x - r[k] * a)) > 1.6 + ma || faust && Math.hypot(v[0], v[2]) > FAUST.weit + ma * 0.5 + 0.6 || A.art === 'feuer' && a > A.weit + 1.5) continue; if (!frei(o, mitte, K) && !frei(o, [q[0], q[1] + ma * 1.6, q[2]], K)) continue; rest -= n;
      traf = true; if (A.art === 'knall') { knall(s, i, A, o.map((q, k) => q + r[k] * Math.max(0, a - 0.5))); break; } wirkt(s, i, z.w, A, G, w, n, !!t.kopf, r);
    }
    if (A.art === 'knall' && !traf) { const d = Math.min(45, strahl(o, r, K)) - 0.2; knall(s, i, A, o.map((q, k) => q + r[k] * d)); }
  },
  tick(s, dt, bots) {
    if (s.aus) return; const K = karte(s);
    if (s.fall) return gefallen(s, dt, bots); if (s.ende) { if ((s.ende -= dt) <= 0) { const m = Math.max(...s.sp.map(q => q.h)); s.aus = { sieger: s.sieg ? s.sp.flatMap((q, i) => (q.h === m ? [i] : [])) : [] }; } return; }
    if (s.zwischen) { if ((s.zwischen -= dt) <= 0) zweiterAkt(s); return; }
    if (inSzene(s)) { // endet von selbst oder wenn alle lebenden Mitspieler weitertippen
      const G = s.gundi, da = s.sp.flatMap((m, i) => (bots.includes(i) ? [] : [i])), wer = da.some(i => lebt(s.sp[i])) ? da.filter(i => lebt(s.sp[i])) : da; G.neu = Math.max(AUFTRITT, G.neu - dt); if (wer.length && wer.every(i => s.weiter.includes(i))) G.neu = AUFTRITT; if (G.neu <= AUFTRITT) { s.sp.forEach(m => { m.schutz = Math.max(m.schutz, AUFTRITT + 0.5); }); meld(s, 'los', { p: R(G.p) }); } return;
    }
    if (steht(s, dt, bots)) return; if ((s.zeit -= dt) <= 0) { s.zeit = 0; if (s.gundi?.art === 'sirto') return sirtoSiegt(s, -1); s.aus = { sieger: [] }; return; }
    s.sp.forEach((m, i) => {
      m.schutz = Math.max(0, m.schutz - dt); ladeTick(m, s.waffen[i], dt * (hatPerk(m, 'laden') ? 2 : 1) * m.b.laden, m.mun); if (lebt(m) && hatPerk(m, 'heil') && (m.ruhe -= dt) <= 0 && m.hp < m.max) m.hp = Math.min(m.max, m.hp + 9 * dt); if (!bots.includes(i)) m.schuss -= dt;
      if (m.tot > 0) { filmUhr(m, bots.includes(i), dt); if (m.rest > 0 && (m.tot -= dt) <= 0) { if (m.film > 0) { m.tot = WARTET; return; } const p = platz(s, 0.6, (x, z) => [...s.wolf, ...(s.gundi ? [s.gundi] : [])].every(w => Math.hypot(w.p[0] - x, w.p[2] - z) > 9)); Object.assign(m, { p: [...p, 0], hp: m.max, tot: 0, schutz: 3, l: m.l + 1, alt: null, punkt: null, lad: null, hal: 0 }); } return; }
      if (m.fluch) { const f = m.fluch; if (f.art === 'gift' && (f.tick -= dt) <= 0) { f.tick = 1; if (m.hp > 4) verletzt(s, i, 4, 'gift'); } if ((f.t -= dt) <= 0) m.fluch = null; }
      if (bots.includes(i)) rechner(s, i, dt, K); if (s.ende || !lebt(m)) return;
      if (m.alt) m.v = [0, 2].map((a, k) => m.v[k] * 0.7 + Math.max(-7, Math.min(7, (m.p[a] - m.alt[a]) / dt)) * 0.3); m.alt = m.p;
      s.boden.forEach((b, k) => { if (!b.weg && weite(b.p, m.p) < 1.5 && m.p[1] < 1.2) { b.weg = 13; if (b.w === SCHUB) { sonder(s, i, b.x); return meld(s, 'waffe', { i, w: SCHUB, k, art: b.x, menge: 1 }); } const A = s.waffen[i][b.w]; let n = A.magazin * 3; if (!m.mag[b.w] && !m.lad) { m.mag[b.w] = A.magazin; n -= A.magazin; } m.mun[b.w] = Math.min(A.magazin * 5 - m.mag[b.w], m.mun[b.w] + n); meld(s, 'waffe', { i, w: b.w, k, menge: m.mag[b.w] + m.mun[b.w] }); } });
      s.herz.forEach((h, k) => { if (h <= 0 && m.hp < m.max && Math.hypot(K.herzen[k][0] - m.p[0], K.herzen[k][1] - m.p[2]) < 1.3) { m.hp = Math.min(m.max, m.hp + 45); s.herz[k] = 17; if (m.fluch?.art === 'gift') m.fluch = null; meld(s, 'herz', { i }); } });
    });
    s.boden.forEach(b => { if (b.weg && (b.weg -= dt) <= 0) { b.weg = 0; b.w = Math.floor(Math.random() * 3); if (Math.random() < (s.akt > 1 ? 0.3 : 0.16)) { b.w = SCHUB; b.x = Math.floor(Math.random() * EXTRA.length); } } }); s.herz.forEach((h, k) => { if (h > 0) s.herz[k] = h - dt; });
    if (s.zwischen) return; hasen(s, dt, K); woelfe(s, dt, K); gaben(s, dt); if (s.gundi && !s.ende && !s.zwischen) { if (s.gundi.art === 'sirto') { sirto(s, dt, K, HILFEN); if (!s.gundi.tot && s.gundi.neu <= 0) { sirtoBoden(s, dt, HILFEN); schnitte(s, dt, K, HILFEN); raben(s, dt, HILFEN); } } else { gundi(s, dt, karte(s)); steine(s, dt, karte(s)); } }
    if (!s.ende && !s.zwischen && s.sp.every(m => m.rest <= 0)) { if (s.gundi?.art === 'sirto') sirtoSiegt(s, s.zuletzt); else s.ende = 5.5; }
  },
  ende: s => s.aus,
  sicht: s => ({
    zeit: Math.ceil(s.zeit), ev: s.ev, welle: s.welle, offen: s.wolf.length + s.kommt.length, weg: s.weg, tot: s.weggefressen, herz: s.herz.map(h => h <= 0), boden: s.boden.map(b => (b.weg ? -1 : b.w === SCHUB ? 10 + b.x : b.w)), schluss: s.ende > 0, akt: s.akt, zwischen: s.zwischen > 0 ? 1 : 0, letzter: s.letzter, pause: s.pause > 0 && !s.gundi ? Math.ceil(s.pause) : 0,
    gabe: s.gabe.map(g => [g.id, g.w, g.p[0], g.p[2], rund(g.t)]), kraft: [Math.ceil(s.kraft.sofort), Math.ceil(s.kraft.doppelt)], zonen: s.zonen.map(q => [q.id, rund(q.p[0]), rund(q.p[2]), q.r, rund(q.t / q.max), q.art || 0]), wellen: s.wellen.map(q => [q.id, rund(q.p[0]), rund(q.p[2]), rund(q.r)]), szene: inSzene(s) ? rund(s.gundi.neu - AUFTRITT) : 0, weiter: s.weiter.length, fall: s.fall && [s.fall.i, rund(s.fall.film), rund(s.fall.fussball)], schnitte: s.schnitte.map(q => [q.id, SARTEN.indexOf(q.art), rund(q.von[0] + q.r[0] * q.a), rund(q.von[1] + q.r[2] * q.a), rund(q.w)]), raben: s.raben.map(r => [r.k, ...R(r.p), r.art, ...r.ziel.map(rund)]),
    hase: s.hase.map(h => [h.id, ...R(h.p), h.v || 0, h.gold ? 1 : 0, h.f]), wolf: s.wolf.map(w => [w.id, ARTEN.indexOf(w.art), ...R(w.p), Math.round(w.hp / WOLF[w.art].hp * 100), (w.eis > 0 ? 1 : 0) + (w.brand > 0 ? 2 : 0) + (w.wild > 0 ? 4 : 0) + (w.satz ? 8 : 0)]), stein: s.stein.map(w => [w.id, w.art, w.gross ? 1 : 0, ...R(w.p), ...R(w.v)]),
    gundi: s.gundi && { art: s.gundi.art, schild: s.gundi.schild ? 1 : 0, an: Number(s.gundi.tut?.an) || 0, wund: s.gundi.wund > 0 ? 1 : 0, p: R(s.gundi.p), hp: Math.ceil(s.gundi.hp), max: s.gundi.max, phase: s.gundi.phase, neu: s.gundi.neu > 0, tut: s.gundi.tut?.art || null, t: rund(s.gundi.tut?.t || 0), teil: s.gundi.tut?.teil || null, wen: s.gundi.tut?.i ?? s.gundi.ziel, tot: !!s.gundi.tot },
    sp: s.sp.map(m => ({ p: R(m.p), l: m.l, hp: Math.round(m.hp), tot: m.tot > 0 ? Math.max(0.01, rund(m.tot)) : 0, rest: m.rest, sch: m.schutz > 0, h: m.h, k: m.k, d: m.d, w: m.w, mun: m.mun, mag: m.mag, x: m.extra, max: m.max, pkt: m.pkt, perks: m.perks, pap: m.pap, hal: m.hal, lad: m.lad ? 1 : 0, fluch: m.fluch?.art || null, film: rund(m.film), planet: m.planet, ep: m.ep, ep0: m.ep0, st: m.st }))
  })
};
export { FORM };
