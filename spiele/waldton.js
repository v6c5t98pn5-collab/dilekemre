/* Geräusche für „Laidas Wald“, alles im Browser erzeugt. c = AudioContext; pan -1 links bis 1 rechts oder [x, z] = Stelle rund um den Kopf (x rechts, z hinten), nah 0 bis 1. */
import { rechne, variante } from './schreckton.js';
import * as Musik from './gruselmusik.js';
const HANDY = globalThis.matchMedia?.('(pointer: coarse)').matches;
let c0 = null, aus = null, bett = null, leise = null, umgeb = null, hall = null, rausch = null, grund = null, naehe = null, angst = null;
function bereit(c) {
  if (c0 === c) return; c0 = c;
  rausch = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const a = rausch.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  const k = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 7; k.attack.value = 0.002; k.release.value = 0.2; aus = c.createGain(); aus.gain.value = 0.95; // Zum Schluss eine weiche Grenze: Auch wenn alles zugleich schreit, übersteuert nichts
  const b = c.createWaveShaper(), f = new Float32Array(1025); for (let i = 0; i < 1025; i++) f[i] = Math.tanh((i / 512 - 1) * 1.6) * 0.92; b.curve = f; bett = c.createGain(); bett.gain.value = 0.85; umgeb = c.createGain(); leise = c.createGain(); /* umgeb = nur Wind und Dröhnen, leise = alles außer den Schreckklängen */ bett.connect(umgeb).connect(b); aus.connect(k).connect(b).connect(leise).connect(ausgang(c));
  const h = c.createBuffer(2, c.sampleRate * (globalThis.FERNBILD ? 0.7 : HANDY ? 1.2 : 2), c.sampleRate); /* Nachhall ist der teuerste Klang, auf dem Handy deshalb kürzer */ for (let q = 0; q < 2; q++) { const d = h.getChannelData(q); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
  const v = c.createConvolver(); v.buffer = h; hall = c.createGain(); hall.gain.value = 0.5; hall.connect(v).connect(aus);
}
/* Letzte Grenze vor dem Lautsprecher, am Fernseher eine für alle Bilder: Bis 0,9 bleibt der Klang unverändert, darüber wird er weich gebremst und kommt nie über 0,98 */
function ausgang(c) { if (!c.letzteGrenze) { const g = c.createGain(), w = c.createWaveShaper(), f = new Float32Array(4097); for (let i = 0; i < 4097; i++) { const x = (i / 2048 - 1) * 4, a = Math.abs(x); f[i] = Math.sign(x) * (a < 0.9 ? a : 0.9 + 0.08 * Math.tanh((a - 0.9) / 0.4)); } g.gain.value = 0.25; w.curve = f; g.connect(w).connect(c.destination); c.letzteGrenze = g; } return c.letzteGrenze; }
/* Jeder Klang baut eigene Bausteine auf. Sind sie verklungen, werden sie sofort abgehängt, sonst rechnet das Handy sie weiter und der Ton stockt */
let offen = [];
function merke(c, n, dazu, raum) { offen.push({ n, dazu, raum }); n.bis = c.currentTime + 30; n.neu = true; return n; }
const merkEnde = (n, t) => { n.bis = n.neu ? t : Math.max(n.bis, t); n.neu = false; };
function raeume(c) { const t = c.currentTime - 0.3; offen = offen.filter(q => { if (q.n.context === c && q.n.bis > t) return true; q.n.disconnect(); q.dazu?.disconnect(); return false; }); }
/* Echter Raumklang: Man hört, ob etwas vorne, hinten, links oder rechts ist. fahrt = [[Sekunde, x, z], …] bewegt den Klang */
function stelle(c, pan, raum = 0.3, fahrt) {
  if (!Array.isArray(pan)) return pan; raeume(c); const p = c.createPanner(), t = c.currentTime; p.panningModel = offen.filter(q => q.raum).length < (globalThis.FERNBILD ? 0 : HANDY ? 4 : 10) ? 'HRTF' : 'equalpower'; p.rolloffFactor = 0; const [x, z] = pan, l = Math.hypot(x, z) || 1;
  if (p.positionX) { p.positionX.value = x / l; p.positionZ.value = z / l; for (const [q, a, b] of fahrt || []) { p.positionX.linearRampToValueAtTime(a, t + q); p.positionZ.linearRampToValueAtTime(b, t + q); } } else p.setPosition(x / l, 0, z / l);
  p.connect(aus); let g = null; if (raum) { g = c.createGain(); g.gain.value = raum; p.connect(g).connect(hall); } return merke(c, p, g, true);
}
function weg(c, pan, raum) { if (Array.isArray(pan)) return stelle(c, pan, raum); if (typeof pan === 'object') return pan; raeume(c); const p = pan ? c.createStereoPanner() : c.createGain(); if (pan) p.pan.value = Math.max(-1, Math.min(1, pan)); else p.gain.value = Math.SQRT1_2; p.connect(aus); let g = null; if (raum) { g = c.createGain(); g.gain.value = raum; p.connect(g).connect(hall); } return merke(c, p, g); }
/* Ein Ton mit Hüllkurve; f als Liste [Zeitanteil, Höhe] */
function klang(c, t, d, f, l, { art = 'sine', auf = 0.01, pan = 0, raum = 0.3, tief = 0, wackel = 0 } = {}) {
  const o = c.createOscillator(), g = c.createGain(); o.type = art; for (const [z, h] of f) z ? o.frequency.exponentialRampToValueAtTime(Math.max(20, h), t + z * d) : o.frequency.setValueAtTime(h, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(l, t + auf); g.gain.exponentialRampToValueAtTime(0.0005, t + d); let e = o.connect(g);
  if (wackel) { const w = c.createOscillator(), wg = c.createGain(); w.frequency.value = wackel; wg.gain.value = f[0][1] * 0.06; w.connect(wg).connect(o.frequency); w.start(t); w.stop(t + d); }
  if (tief) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = tief; e = e.connect(b); } const z = weg(c, pan, raum); merkEnde(z, t + d + 0.1); e.connect(z); o.start(t); o.stop(t + d + 0.05);
}
function zisch(c, t, d, von, bis, l, { art = 'bandpass', q = 1, auf = 0.005, pan = 0, raum = 0.2 } = {}) {
  const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = rausch; s.loop = true; b.type = art; b.Q.value = q; b.frequency.setValueAtTime(von, t); b.frequency.exponentialRampToValueAtTime(bis, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(l, t + auf); g.gain.exponentialRampToValueAtTime(0.0005, t + d); const z = weg(c, pan, raum); merkEnde(z, t + d + 0.1); s.connect(b).connect(g).connect(z); s.start(t, Math.random() * 1.5); s.stop(t + d + 0.05);
}

export { bereit, klang, stelle, zisch };
/* Leiser Weg am Kompressor vorbei, für Dauerklänge */
export const unterlage = () => bett;

/* Schrei: verzerrte, gegeneinander verstimmte Stimmen mit Rauschen. art 0 = kurz, 1 = lang und voll, 2 = schrilles Kreischen, 3 = tiefes Brüllen */
export function schrei(c, art = 1, pan = 0, l = 1) {
  bereit(c); const t = c.currentTime, d = [0.75, 1.9, 1.15, 1.3][art], hoch = [1, 1, 1.55, 0.36][art], w = c.createWaveShaper(), k = new Float32Array(257); for (let i = 0; i < 257; i++) k[i] = Math.tanh((i / 128 - 1) * 5); w.curve = k;
  const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.setValueAtTime(1400 * hoch ** 0.6, t); b.frequency.linearRampToValueAtTime(2600 * hoch ** 0.6, t + d * 0.25); b.frequency.linearRampToValueAtTime(900 * hoch ** 0.6, t + d); b.Q.value = 0.8;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.7 * l, t + 0.012); g.gain.setValueAtTime(0.7 * l, t + d * 0.55); g.gain.exponentialRampToValueAtTime(0.0005, t + d); w.connect(b).connect(g).connect(weg(c, pan, 0.6));
  for (const [f, x] of [[720, 0.5], [763, 0.5], [1090, 0.35], [361, 0.5], [1530, 0.2]].map(([f, x]) => [f * hoch, x])) { const o = c.createOscillator(), q = c.createGain(), v = c.createOscillator(), vg = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.7, t); o.frequency.exponentialRampToValueAtTime(f * 1.45, t + 0.12); o.frequency.exponentialRampToValueAtTime(f * 0.8, t + d); v.frequency.value = 23 + f % 17; vg.gain.value = f * 0.09; v.connect(vg).connect(o.frequency); q.gain.value = x; o.connect(q).connect(w); o.start(t); v.start(t); o.stop(t + d); v.stop(t + d); }
  zisch(c, t, d * 0.8, 3200 * hoch, 1500 * hoch, 0.5 * l, { q: 0.6, pan }); klang(c, t, 0.9, [[0, 90], [1, 28]], 0.8 * l, { art: 'triangle' });
}
/* Kurzer Schlag aus schrägen Streichern, wenn plötzlich etwas da ist */
export function stich(c, l = 0.8, pan = 0) { bereit(c); const t = c.currentTime; for (const f of [233, 247, 466, 494, 988, 1047]) klang(c, t, 1.5, [[0, f], [0.1, f * 1.04], [1, f * 0.94]], 0.11 * l, { art: 'sawtooth', auf: 0.006, pan, raum: 0.6, tief: 4200, wackel: 7 }); klang(c, t, 1, [[0, 75], [1, 30]], 0.7 * l, { art: 'triangle' }); zisch(c, t, 0.2, 2500, 600, 0.4 * l); }
/* Aufbau: rückwärts anschwellendes Rauschen */
export function sog(c, d = 1.6) { bereit(c); const t = c.currentTime; zisch(c, t, d, 300, 4200, 0.35, { auf: d * 0.93, q: 0.7 }); klang(c, t, d, [[0, 60], [1, 190]], 0.25, { art: 'sawtooth', auf: d * 0.9, tief: 700 }); }
export function schritt(c, lauf, weich = 1) { bereit(c); const t = c.currentTime, l = lauf ? 0.17 : 0.1; zisch(c, t, 0.12, 900 + Math.random() * 500, 300, l, { q: 0.8, raum: 0.05 }); zisch(c, t + 0.03, 0.09, 3800, 2400, l * 0.35 * weich, { q: 0.7, raum: 0.05 }); klang(c, t, 0.09, [[0, 95], [1, 50]], l * 1.1, { raum: 0.03 }); }
/* Ihre Schritte: schwer, im Laub */
export function ihrSchritt(c, pan, nah) { bereit(c); pan = stelle(c, pan, 0.2); const t = c.currentTime, l = 0.12 + nah * 0.5; klang(c, t, 0.16, [[0, 82], [1, 36]], l, { art: 'triangle', pan, raum: 0.2 }); zisch(c, t, 0.13, 1500, 500, l * 0.6, { pan }); }
export function herz(c, l) { bereit(c); const t = c.currentTime; for (const [q, x] of [[0, 1], [0.17, 0.7]]) klang(c, t + q, 0.16, [[0, 68], [1, 38]], l * x, { raum: 0 }); }
export function knacks(c, pan = 0, l = 0.5) { bereit(c); pan = stelle(c, pan, 0.5); const t = c.currentTime; for (let i = 0; i < 4; i++) zisch(c, t + i * 0.035 + Math.random() * 0.02, 0.05, 2600 - i * 300, 1200, l * (1 - i * 0.18), { q: 2, pan, raum: 0.5 }); klang(c, t, 0.07, [[0, 300], [1, 90]], l * 0.5, { art: 'square', pan, tief: 1200 }); }
export function kraehen(c, pan = 0) { bereit(c); const t = c.currentTime; for (let i = 0; i < 5; i++) { const s = t + i * 0.13 + Math.random() * 0.05; klang(c, s, 0.24, [[0, 620 + Math.random() * 160], [0.3, 760], [1, 430]], 0.16, { art: 'sawtooth', pan: pan + (Math.random() - 0.5) * 0.8, raum: 0.5, tief: 2300, wackel: 38 }); } for (let i = 0; i < 14; i++) zisch(c, t + i * 0.06, 0.06, 900, 400, 0.22, { pan: (Math.random() - 0.5) }); }
/* Flüstern ohne Worte, dicht am Ohr */
export function fluestern(c, pan = 0, l = 0.5) { bereit(c); pan = stelle(c, pan, 0.25); let t = c.currentTime; for (let i = 0; i < 7; i++) { const d = 0.09 + Math.random() * 0.14, f = 1200 + Math.random() * 2800; zisch(c, t, d, f, f * (0.7 + Math.random() * 0.6), l, { q: 3.5, auf: d * 0.4, pan, raum: 0.25 }); t += d * 0.9 + (i === 3 ? 0.16 : 0.01); } }
export function kichern(c, pan = 0, l = 0.3) { bereit(c); pan = stelle(c, pan, 0.9); const t = c.currentTime; for (let i = 0; i < 7; i++) klang(c, t + i * 0.15, 0.13, [[0, 520 - i * 22], [0.3, 690 - i * 26], [1, 400 - i * 16]], l * (1 - i * 0.06), { art: 'triangle', auf: 0.02, pan, raum: 0.9, wackel: 31 }); }
/* Spieluhr: eigenes kleines Wiegenlied, leicht verstimmt */
export function spieluhr(c, pan = 0, l = 0.2) { bereit(c); const t = c.currentTime; [76, 79, 83, 82, 79, 75, 76, 0, 71, 74, 79, 77, 75, 71, 72].forEach((n, i) => { if (!n) return; const f = 440 * 2 ** ((n - 69 + (Math.random() - 0.5) * 0.35) / 12), s = t + i * 0.34 + (i > 11 ? (i - 11) * 0.12 : 0); klang(c, s, 1.1, [[0, f], [1, f]], l, { pan, raum: 0.8 }); klang(c, s, 0.4, [[0, f * 3.01], [1, f * 3]], l * 0.3, { pan, raum: 0.6 }); }); }
export function papier(c) { bereit(c); const t = c.currentTime; for (let i = 0; i < 6; i++) zisch(c, t + i * 0.05, 0.07, 5200 + Math.random() * 2000, 3000, 0.22, { q: 0.8 }); klang(c, t + 0.1, 1.6, [[0, 110], [1, 104]], 0.35, { art: 'triangle', raum: 0.9 }); klang(c, t + 0.1, 1.6, [[0, 116.5], [1, 110]], 0.25, { art: 'triangle', raum: 0.9 }); }
export function akku(c) { bereit(c); const t = c.currentTime; for (const [q, f] of [[0, 520], [0.09, 780], [0.18, 1040]]) klang(c, t + q, 0.12, [[0, f], [1, f]], 0.13, { art: 'triangle' }); }
export function klick(c) { bereit(c); const t = c.currentTime; zisch(c, t, 0.02, 4200, 3000, 0.4, { q: 2, raum: 0.05 }); klang(c, t, 0.03, [[0, 900], [1, 300]], 0.15, { art: 'square', raum: 0.05 }); }
export function tuer(c, pan = 0) { bereit(c); const t = c.currentTime; klang(c, t, 1, [[0, 190], [0.3, 260], [0.6, 210], [1, 330]], 0.13, { art: 'sawtooth', auf: 0.2, pan, tief: 1500, wackel: 19, raum: 0.7 }); klang(c, t + 1.05, 0.3, [[0, 120], [1, 40]], 0.9, { art: 'triangle', pan }); zisch(c, t + 1.05, 0.2, 1800, 400, 0.8, { pan, raum: 0.8 }); }
export function baumfall(c, pan = 0) { bereit(c); const t = c.currentTime; for (let i = 0; i < 9; i++) zisch(c, t + i * 0.1 + Math.random() * 0.05, 0.06, 1800, 900, 0.35, { q: 2, pan }); zisch(c, t + 0.5, 1, 1200, 300, 0.5, { auf: 0.8, pan, raum: 0.6 }); klang(c, t + 1.45, 0.7, [[0, 80], [1, 25]], 1, { art: 'triangle', pan }); zisch(c, t + 1.45, 0.6, 900, 200, 0.9, { pan }); }
export function platsch(c) { bereit(c); const t = c.currentTime; zisch(c, t, 0.16, 1300, 300, 0.7, { q: 0.6 }); klang(c, t, 0.14, [[0, 210], [1, 55]], 0.5, { art: 'triangle' }); }
export function torAuf(c) { bereit(c); const t = c.currentTime; for (const f of [55, 82.4, 110]) klang(c, t, 4, [[0, f], [1, f]], 0.4, { art: 'sawtooth', auf: 0.05, tief: 600, raum: 1 }); klang(c, t + 0.2, 2.4, [[0, 150], [0.5, 220], [1, 170]], 0.2, { art: 'sawtooth', auf: 0.4, tief: 1800, wackel: 14, raum: 1 }); klang(c, t, 3, [[0, 440], [1, 438]], 0.12, { raum: 1 }); }
export function frei(c) { bereit(c); Musik.aus(0.8); const t = c.currentTime; [[0, 60], [0, 64], [0, 67], [0.9, 65], [0.9, 69], [0.9, 72], [1.8, 67], [1.8, 72], [1.8, 76]].forEach(([q, n]) => klang(c, t + q, 2.4, [[0, 440 * 2 ** ((n - 69) / 12)], [1, 440 * 2 ** ((n - 69) / 12)]], 0.11, { art: 'triangle', auf: 0.3, raum: 1 })); }
/* Rollstuhl, der langsam heranrollt */
export function quietsch(c, pan = 0) { bereit(c); const t = c.currentTime; for (let i = 0; i < 8; i++) klang(c, t + i * 0.28 + Math.random() * 0.03, 0.2, [[0, 1500 + (i % 2) * 260], [0.5, 1900 + (i % 2) * 200], [1, 1350]], 0.05 + i * 0.012, { art: 'triangle', auf: 0.07, pan: pan * (1 - i / 9), wackel: 23, raum: 0.8 }); zisch(c, t, 2.3, 260, 420, 0.4, { q: 0.8, auf: 1.6, pan, raum: 0.4 }); }
/* Zuschlagende Eisentür */
export function knall(c, pan = 0) { bereit(c); const t = c.currentTime; zisch(c, t, 0.16, 2600, 200, 1.1, { q: 0.5, pan, raum: 1 }); klang(c, t, 0.7, [[0, 130], [1, 32]], 1.1, { art: 'triangle', pan, raum: 0.9 }); for (const f of [311, 467, 742]) klang(c, t, 1.5, [[0, f], [1, f * 0.98]], 0.07, { pan, raum: 1 }); }
/* Sie holt Luft, ganz nah: gleich schreit sie */
export function luftholen(c, ort = [0, 1], l = 0.4) { bereit(c); ort = stelle(c, ort, 0.12); const t = c.currentTime; zisch(c, t, 0.42, 900, 3100, l, { q: 1.3, auf: 0.34, pan: ort }); zisch(c, t + 0.03, 0.38, 2300, 5200, l * 0.4, { q: 1.6, auf: 0.3, pan: ort }); }
/* Wassertropfen im leeren Flur */
export function tropfen(c, pan = 0, l = 0.12) { bereit(c); const t = c.currentTime; for (let i = 0; i < 4; i++) klang(c, t + i * 0.9 + Math.random() * 0.3, 0.09, [[0, 1100 + Math.random() * 500], [1, 2300]], l, { pan: pan + (Math.random() - 0.5) * 0.4, auf: 0.002, raum: 1.4 }); }
/* Verfolgung: ein Takt Trommeln und Bass, wird vom Spiel immer wieder angestoßen */
export function hetze(c, k, stark = 1) { bereit(c); if (Musik.jagd(stark)) return; /* sonst der einfache Takt, bis die Musik fertig gerechnet ist */ const t = c.currentTime + 0.02, S = 0.17; for (let i = 0; i < 8; i++) { if ([1, 0, 0, 1, 0, 0, 1, 0][i]) klang(c, t + i * S, 0.24, [[0, 110], [1, 36]], 0.6 * stark, { art: 'triangle', raum: 0.15 }); zisch(c, t + i * S, 0.05, 6500, 4500, 0.09 * stark, { q: 1 }); const f = [55, 55, 58.3, 55, 51.9, 55, 61.7, 58.3][(i + k * 3) % 8]; klang(c, t + i * S, 0.15, [[0, f], [1, f]], 0.3 * stark, { art: 'sawtooth', tief: 520, raum: 0.05 }); } if (k % 2) for (const f of [622, 659, 932]) klang(c, t, 1.3, [[0, f], [1, f * 1.06]], 0.045 * stark, { art: 'sawtooth', auf: 0.6, tief: 3000, wackel: 9 }); }

/* Atem dicht im Nacken: ein, aus, ein, aus; rasselt ein wenig */
export function atem(c, ort = [0.35, 1], l = 0.5, n = 2) { bereit(c); ort = stelle(c, ort, 0.06); let t = c.currentTime; for (let i = 0; i < n; i++) { zisch(c, t, 0.85, 700, 1500, l * 0.55, { q: 1.4, auf: 0.6, pan: ort }); zisch(c, t + 1, 1.25, 1000, 330, l, { q: 1.1, auf: 0.2, pan: ort }); klang(c, t + 1, 1.1, [[0, 74], [1, 52]], l * 0.22, { art: 'sawtooth', auf: 0.25, tief: 420, wackel: 27, pan: ort }); t += 2.5; } }
/* Jemand weint, weit weg */
export function weinen(c, ort = [1, -1], l = 0.16) { bereit(c); ort = stelle(c, ort, 1.2); let t = c.currentTime; for (let i = 0; i < 6; i++) { const f = 470 + Math.random() * 90, d = 0.34 + Math.random() * 0.45; klang(c, t, d, [[0, f * 0.86], [0.25, f], [1, f * 0.7]], l * (0.6 + Math.random() * 0.4), { art: 'triangle', auf: 0.09, wackel: 6.5, pan: ort }); klang(c, t, d, [[0, f * 1.75], [0.25, f * 2.02], [1, f * 1.4]], l * 0.3, { auf: 0.09, wackel: 6.5, pan: ort }); zisch(c, t + d, 0.22, 1700, 2500, l * 0.35, { auf: 0.15, q: 1.5, pan: ort }); t += d + 0.12 + (i === 2 ? 0.7 : Math.random() * 0.2); } }
/* Sie summt ihr Wiegenlied, tief und schief */
export function summen(c, ort = [-0.6, 1], l = 0.2) { bereit(c); ort = stelle(c, ort, 0.8); let t = c.currentTime; for (const [n, d] of [[57, 0.6], [60, 0.6], [64, 0.9], [63, 0.5], [60, 0.6], [56, 0.8], [57, 1.7]]) { const f = 440 * 2 ** ((n - 69 + (Math.random() - 0.5) * 0.5) / 12); klang(c, t, d * 1.15, [[0, f * 0.96], [0.2, f], [1, f * 0.97]], l, { art: 'triangle', auf: 0.14, tief: 900, wackel: 4.6, pan: ort }); klang(c, t, d * 1.1, [[0, f * 2], [1, f * 1.97]], l * 0.22, { auf: 0.16, wackel: 5.2, pan: ort }); t += d; } }
/* Kinder lachen und laufen einmal um dich herum */
export function kinder(c, l = 0.22) { bereit(c); const s = Math.random() < 0.5 ? -1 : 1, ort = stelle(c, [s, -0.4], 0.9, [[0.9, s * 0.9, 0.7], [1.8, 0, 1], [2.8, -s, 0.3], [3.6, -s * 0.8, -0.7]]), t = c.currentTime; for (let i = 0; i < 16; i++) { const q = t + i * 0.13 + (i > 8 ? 0.8 : 0), f = 830 + (i % 3) * 90 - i * 9; klang(c, q, 0.11, [[0, f], [0.35, f * 1.32], [1, f * 0.8]], l * (i % 5 ? 0.8 : 1), { art: 'triangle', auf: 0.015, wackel: 26, pan: ort }); } for (let i = 0; i < 18; i++) zisch(c, t + i * 0.2, 0.06, 900, 400, l * 0.7, { pan: ort }); }
/* Drei Schläge gegen Holz, dann Kratzen von Fingernägeln */
export function klopfen(c, ort = [0, 1], l = 0.7, dumpf = 1) { bereit(c); ort = stelle(c, ort, 0.5); const t = c.currentTime; for (const q of [0, 0.42, 0.84]) { klang(c, t + q, 0.2, [[0, 170 / dumpf], [1, 55]], l, { art: 'triangle', pan: ort }); zisch(c, t + q, 0.05, 1500 / dumpf, 500, l * 0.5, { pan: ort }); } }
export function kratzen(c, ort = [1, 0.2], l = 0.3) { bereit(c); ort = stelle(c, ort, 0.4); const t = c.currentTime; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) zisch(c, t + i * 0.62 + j * 0.025, 0.5, 2900 + j * 500, 1500 + j * 300, l * (0.5 + i * 0.16), { q: 9, auf: 0.12, pan: ort }); }
/* Totenglocke */
export function glocke(c, n = 2, l = 0.3) { bereit(c); const t = c.currentTime; for (let i = 0; i < n; i++) for (const [f, x, d] of [[98, 1, 4.2], [196.7, 0.6, 3.4], [233, 0.5, 2.8], [294, 0.32, 2.2], [392, 0.25, 1.6], [527, 0.12, 1]]) klang(c, t + i * 2.4, d, [[0, f], [1, f * 0.998]], l * x, { auf: 0.004, pan: -0.25, raum: 1 }); }
export function donner(c, l = 0.7) { bereit(c); const t = c.currentTime; zisch(c, t, 0.5, 1900, 300, l * 0.7, { q: 0.4, raum: 0.8 }); for (let i = 0; i < 5; i++) zisch(c, t + i * 0.38 + Math.random() * 0.2, 1.5, 240, 70, l * (1 - i * 0.15), { q: 0.5, auf: 0.12, pan: Math.random() - 0.5, raum: 0.6 }); klang(c, t, 2.6, [[0, 62], [1, 24]], l * 0.8, { art: 'triangle', auf: 0.05 }); }
/* Lautsprecher geht an: Knacken, Brummen, Rauschen */
export function funk(c, d = 3.6, l = 0.13) { bereit(c); const t = c.currentTime; klick(c); zisch(c, t, d, 1900, 1700, l, { q: 1.2, auf: 0.06, raum: 0.7 }); klang(c, t, d, [[0, 100], [1, 99]], l * 1.3, { art: 'sawtooth', auf: 0.1, tief: 900, raum: 0.6 }); klang(c, t + 0.1, 0.55, [[0, 587], [1, 587]], l * 1.6, { raum: 1.2 }); klang(c, t + 0.6, 0.8, [[0, 466], [1, 455]], l * 1.6, { raum: 1.2 }); }
/* Herzmonitor: piept, wird schneller und bleibt stehen */
export function piep(c, ort = [-1, -0.6], l = 0.14) { bereit(c); ort = stelle(c, ort, 0.8); const t = c.currentTime; let q = 0; for (let i = 0; i < 7; i++) { klang(c, t + q, 0.11, [[0, 980], [1, 980]], l, { pan: ort }); q += 0.85 - i * 0.09; } klang(c, t + q, 2.6, [[0, 975], [1, 960]], l * 0.9, { auf: 0.02, pan: ort }); }
/* Etwas heult im Wald, und es ist kein Wolf */
export function heulen(c, ort = [0.8, -1], l = 0.2) { bereit(c); ort = stelle(c, ort, 1.4); const t = c.currentTime; for (const [f, x] of [[1, 1], [2.01, 0.35], [1.48, 0.25]]) klang(c, t, 3.4, [[0, 210 * f], [0.22, 430 * f], [0.6, 410 * f], [0.8, 455 * f], [1, 180 * f]], l * x, { art: 'triangle', auf: 0.5, wackel: 5, pan: ort }); }
/* Streicher ziehen langsam nach oben, bis es kaum auszuhalten ist */
export function streicher(c, d = 3, l = 0.4) { bereit(c); const t = c.currentTime; [220, 233, 247, 262, 311, 330].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), b = c.createBiquadFilter(), v = c.createOscillator(), vg = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * (2.2 + i * 0.13), t + d); v.frequency.value = 9 + i; vg.gain.value = 5; v.connect(vg).connect(o.frequency); b.type = 'lowpass'; b.frequency.setValueAtTime(500, t); b.frequency.exponentialRampToValueAtTime(3800, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(l * 0.16, t + d * 0.96); g.gain.linearRampToValueAtTime(0.0001, t + d); o.connect(b).connect(g).connect(weg(c, (i - 2.5) * 0.3, 0.5)); for (const q of [o, v]) { q.start(t); q.stop(t + d + 0.05); } }); }
/* Schwerer Schalter: Eine Lampe geht aus */
export function klack(c, pan = 0, l = 0.8) { bereit(c); pan = stelle(c, pan, 0.8); const t = c.currentTime; zisch(c, t, 0.06, 2200, 500, l * 0.7, { pan }); klang(c, t, 0.35, [[0, 120], [1, 40]], l, { art: 'triangle', pan }); klang(c, t + 0.02, 0.5, [[0, 1900], [1, 1700]], l * 0.05, { pan }); }
/* Etwas verschwindet */
export function wisch(c, pan = 0) { bereit(c); const t = c.currentTime; zisch(c, t, 0.45, 500, 3200, 0.4, { q: 0.8, auf: 0.12, pan }); zisch(c, t + 0.2, 0.7, 2600, 400, 0.18, { q: 0.8, auf: 0.1, pan: -pan }); }
/* Du wirst über den Boden gezogen */
export function schleifen(c, d = 1.6) { bereit(c); const t = c.currentTime; for (let i = 0; i < d / 0.5; i++) { zisch(c, t + i * 0.5, 0.48, 380, 900, 0.5, { q: 0.6, auf: 0.22 }); zisch(c, t + i * 0.5 + 0.1, 0.3, 3600, 2400, 0.12, { q: 1.5, auf: 0.1 }); } klang(c, t, 0.4, [[0, 95], [1, 30]], 0.9, { art: 'triangle' }); }
/* Du schnappst nach Luft */
export function keuchen(c, l = 0.4) { bereit(c); const t = c.currentTime; zisch(c, t, 0.55, 900, 2600, l, { q: 0.9, auf: 0.4, raum: 0.05 }); for (let i = 0; i < 3; i++) { zisch(c, t + 0.8 + i * 1.15, 0.45, 1200, 500, l * 0.6, { q: 0.9, auf: 0.1, raum: 0.05 }); zisch(c, t + 1.35 + i * 1.15, 0.4, 800, 1700, l * 0.45, { q: 0.9, auf: 0.28, raum: 0.05 }); } }

/* Dauerklang: Wind, tiefes Dröhnen und ein Rauschen, das stärker wird, je näher Laida ist */
export function grundton(c, innen = false, stueck = 'wald') {
  bereit(c); if (grund) return; Musik.an(c, stueck, bett); const t = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + 3); g.connect(bett); /* am Kompressor vorbei, sonst drückt das Dröhnen die Schreie leiser */ const l = [];
  const w = c.createBufferSource(), wb = c.createBiquadFilter(), wg = c.createGain(), lf = c.createOscillator(), lg = c.createGain(); w.buffer = rausch; w.loop = true; wb.type = 'bandpass'; wb.frequency.value = 420; wb.Q.value = 0.8; wg.gain.value = innen ? 0.03 : 0.085; lf.frequency.value = 0.09; lg.gain.value = 220; lf.connect(lg).connect(wb.frequency); w.connect(wb).connect(wg).connect(g); l.push(w, lf);
  for (const [f, x] of innen ? [[41, 0.14], [43.6, 0.13], [100, 0.028], [200.5, 0.012]] : [[41, 0.17], [43.6, 0.15], [61.5, 0.06], [82.2, 0.035]]) { const o = c.createOscillator(), q = c.createGain(); o.type = 'triangle'; o.frequency.value = f; q.gain.value = x; o.connect(q).connect(g); l.push(o); }
  const n = c.createBufferSource(), nb = c.createBiquadFilter(); naehe = c.createGain(); n.buffer = rausch; n.loop = true; nb.type = 'highpass'; nb.frequency.value = 1700; naehe.gain.value = 0; n.connect(nb).connect(naehe).connect(g); l.push(n);
  l.forEach(o => o.start()); grund = { g, l };
}
/* Spannung: schräge Streicher und ein sehr tiefes Dröhnen unter allem, x = 0 (Ruhe) bis 1 */
export function spannung(c, x) {
  if (!grund) return; const t = c.currentTime; Musik.stimmung(x);
  if (!angst) { const g = c.createGain(), b = c.createBiquadFilter(), u = c.createGain(), l = []; g.gain.value = u.gain.value = 0; b.type = 'lowpass'; b.frequency.value = 200; b.Q.value = 2; [110, 116.8, 123.1, 164.2, 174.9, 233.4].forEach((f, i) => { const o = c.createOscillator(), v = c.createOscillator(), h = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; v.frequency.value = 0.13 + i * 0.07; h.gain.value = f * 0.012; v.connect(h).connect(o.frequency); o.connect(b); l.push(o, v); }); const s = c.createOscillator(), puls = c.createOscillator(), pg = c.createGain(); s.frequency.value = 34; puls.frequency.value = 0.8; pg.gain.value = 0.35; const sg = c.createGain(); sg.gain.value = 0.65; puls.connect(pg).connect(sg.gain); s.connect(sg).connect(u).connect(grund.g); l.push(s, puls); b.connect(g).connect(grund.g); l.forEach(o => o.start(t)); grund.l.push(...l); angst = { g, b, u }; }
  angst.g.gain.setTargetAtTime(x * x * (Musik.laeuft() ? 0.03 : 0.075), t, 0.9); angst.b.frequency.setTargetAtTime(180 + x * x * 1100, t, 1.2); angst.u.gain.setTargetAtTime(x * 0.32, t, 0.8);
}
/* Plötzlich völlige Stille: Wind, Regen, Dröhnen und Grillen setzen aus */
export function stille(c, d = 2) { if (!umgeb || c0 !== c) return; const g = umgeb.gain, t = c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0.0001, t, 0.05); g.setTargetAtTime(1, t + d, 0.5); }
/* Für einen Augenblick gar nichts mehr, auch keine Schritte und keine Musik: der Moment vor dem Schreck. laut() hebt das sofort auf */
export function leere(c, d = 0.6, rest = 0.0005) { bereit(c); const g = leise.gain, t = c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(rest, t, 0.03); g.setTargetAtTime(1, t + d, 0.3); }
export function laut(c) { if (c0 !== c) return; for (const { gain: g } of [leise, umgeb]) { g.cancelScheduledValues(c.currentTime); g.setTargetAtTime(1, c.currentTime, 0.12); } }
/* Schreckklang aus spiele/schreckton.js. Alles andere tritt zurück, damit er allein im Raum steht. fern 0 bis 1 = aus der Entfernung, dumpf und hallig */
export const bereite = (...namen) => rechne(...namen); const laeuft = new Set();
export function schreck(c, was, l = 1, pan = 0, fern = 0) {
  bereit(c); const b = variante(was), t = c.currentTime; if (!b) return /stich|packt/.test(was) ? stich(c, l, pan) : schrei(c, /^b/.test(was) ? 3 : 2, pan, l); // noch nicht fertig: die einfachen Töne
  const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = b; s.playbackRate.value = 0.97 + Math.random() * 0.06; p.pan.value = Math.max(-0.7, Math.min(0.7, pan));
  if (fern) { const f = c.createBiquadFilter(), h = c.createGain(); f.type = 'lowpass'; f.frequency.value = 6500 - fern * 4300; h.gain.value = 0.7; g.gain.value = l * (1 - fern * 0.8); s.connect(f).connect(g).connect(p).connect(leise); p.connect(h).connect(hall); }
  else {
    for (const q of laeuft) q.g.gain.setTargetAtTime(0.0001, t, 0.03); /* der vorige macht Platz */ g.gain.value = l * (c.schreckBis > t ? 0.6 : 1); if (l > 0.5) c.schreckBis = t + 1; /* zwei Spieler am Fernseher zugleich */ s.connect(g).connect(p).connect(ausgang(c));
    const x = leise.gain; x.cancelScheduledValues(t); x.setTargetAtTime(0.07, t, 0.012); x.setTargetAtTime(1, t + Math.min(1.5, b.duration * 0.6) * Math.min(1, l + 0.2), 0.55); const e = { s, g }; laeuft.add(e); s.onended = () => laeuft.delete(e);
  }
  s.start(t);
}
export function schreckAus(c) { if (c) for (const q of laeuft) q.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.05); }
export function nahe(c, x) { if (naehe) naehe.gain.setTargetAtTime(x * 0.2, c.currentTime, 0.12); }
export function halt(c) { if (!c) return; if (c0 === c) { schreckAus(c); laut(c); Musik.aus(0.15); } if (!grund) return; const { g, l } = grund; grund = naehe = angst = null; g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0.0001, c.currentTime, 0.15); setTimeout(() => { l.forEach(o => { try { o.stop(); } catch { /* schon aus */ } }); g.disconnect(); }, 900); }
