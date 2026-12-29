/* Geräusche für „Laidas Wald“, alles im Browser erzeugt. c = AudioContext; pan -1 links bis 1 rechts, nah 0 bis 1. */
let c0 = null, aus = null, hall = null, rausch = null, grund = null, naehe = null;
function bereit(c) {
  if (c0 === c) return; c0 = c;
  rausch = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const a = rausch.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  const k = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 7; k.attack.value = 0.002; k.release.value = 0.2; aus = c.createGain(); aus.gain.value = 0.95; aus.connect(k).connect(c.destination);
  const h = c.createBuffer(2, c.sampleRate * 2.6, c.sampleRate); for (let q = 0; q < 2; q++) { const d = h.getChannelData(q); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
  const v = c.createConvolver(); v.buffer = h; hall = c.createGain(); hall.gain.value = 0.5; hall.connect(v).connect(aus);
}
function weg(c, pan, raum) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(aus); if (raum) { const g = c.createGain(); g.gain.value = raum; p.connect(g).connect(hall); } return p; }
/* Ein Ton mit Hüllkurve; f als Liste [Zeitanteil, Höhe] */
function klang(c, t, d, f, l, { art = 'sine', auf = 0.01, pan = 0, raum = 0.3, tief = 0, wackel = 0 } = {}) {
  const o = c.createOscillator(), g = c.createGain(); o.type = art; for (const [z, h] of f) z ? o.frequency.exponentialRampToValueAtTime(Math.max(20, h), t + z * d) : o.frequency.setValueAtTime(h, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(l, t + auf); g.gain.exponentialRampToValueAtTime(0.0005, t + d); let e = o.connect(g);
  if (wackel) { const w = c.createOscillator(), wg = c.createGain(); w.frequency.value = wackel; wg.gain.value = f[0][1] * 0.06; w.connect(wg).connect(o.frequency); w.start(t); w.stop(t + d); }
  if (tief) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = tief; e = e.connect(b); } e.connect(weg(c, pan, raum)); o.start(t); o.stop(t + d + 0.05);
}
function zisch(c, t, d, von, bis, l, { art = 'bandpass', q = 1, auf = 0.005, pan = 0, raum = 0.2 } = {}) {
  const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = rausch; s.loop = true; b.type = art; b.Q.value = q; b.frequency.setValueAtTime(von, t); b.frequency.exponentialRampToValueAtTime(bis, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(l, t + auf); g.gain.exponentialRampToValueAtTime(0.0005, t + d); s.connect(b).connect(g).connect(weg(c, pan, raum)); s.start(t, Math.random() * 1.5); s.stop(t + d + 0.05);
}

export { bereit, klang, zisch };

/* Schrei: verzerrte, gegeneinander verstimmte Stimmen mit Rauschen. art 0 = kurz, 1 = lang und voll */
export function schrei(c, art = 1, pan = 0, l = 1) {
  bereit(c); const t = c.currentTime, d = art ? 1.9 : 0.75, w = c.createWaveShaper(), k = new Float32Array(257); for (let i = 0; i < 257; i++) k[i] = Math.tanh((i / 128 - 1) * 5); w.curve = k;
  const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.setValueAtTime(1400, t); b.frequency.linearRampToValueAtTime(2600, t + d * 0.25); b.frequency.linearRampToValueAtTime(900, t + d); b.Q.value = 0.8;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5 * l, t + 0.012); g.gain.setValueAtTime(0.5 * l, t + d * 0.55); g.gain.exponentialRampToValueAtTime(0.0005, t + d); w.connect(b).connect(g).connect(weg(c, pan, 0.6));
  for (const [f, x] of [[720, 0.5], [763, 0.5], [1090, 0.35], [361, 0.5], [1530, 0.2]]) { const o = c.createOscillator(), q = c.createGain(), v = c.createOscillator(), vg = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.7, t); o.frequency.exponentialRampToValueAtTime(f * 1.45, t + 0.12); o.frequency.exponentialRampToValueAtTime(f * 0.8, t + d); v.frequency.value = 23 + f % 17; vg.gain.value = f * 0.09; v.connect(vg).connect(o.frequency); q.gain.value = x; o.connect(q).connect(w); o.start(t); v.start(t); o.stop(t + d); v.stop(t + d); }
  zisch(c, t, d * 0.8, 3200, 1500, 0.5 * l, { q: 0.6, pan }); klang(c, t, 0.9, [[0, 90], [1, 28]], 0.8 * l, { art: 'triangle' });
}
/* Kurzer Schlag aus schrägen Streichern, wenn plötzlich etwas da ist */
export function stich(c, l = 0.8, pan = 0) { bereit(c); const t = c.currentTime; for (const f of [233, 247, 466, 494, 988, 1047]) klang(c, t, 1.5, [[0, f], [0.1, f * 1.04], [1, f * 0.94]], 0.11 * l, { art: 'sawtooth', auf: 0.006, pan, raum: 0.6, tief: 4200, wackel: 7 }); klang(c, t, 1, [[0, 75], [1, 30]], 0.7 * l, { art: 'triangle' }); zisch(c, t, 0.2, 2500, 600, 0.4 * l); }
/* Aufbau: rückwärts anschwellendes Rauschen */
export function sog(c, d = 1.6) { bereit(c); const t = c.currentTime; zisch(c, t, d, 300, 4200, 0.35, { auf: d * 0.93, q: 0.7 }); klang(c, t, d, [[0, 60], [1, 190]], 0.25, { art: 'sawtooth', auf: d * 0.9, tief: 700 }); }
export function schritt(c, lauf, weich = 1) { bereit(c); const t = c.currentTime, l = lauf ? 0.17 : 0.1; zisch(c, t, 0.12, 900 + Math.random() * 500, 300, l, { q: 0.8, raum: 0.05 }); zisch(c, t + 0.03, 0.09, 3800, 2400, l * 0.35 * weich, { q: 0.7, raum: 0.05 }); klang(c, t, 0.09, [[0, 95], [1, 50]], l * 1.1, { raum: 0.03 }); }
/* Ihre Schritte: schwer, im Laub */
export function ihrSchritt(c, pan, nah) { bereit(c); const t = c.currentTime, l = 0.12 + nah * 0.5; klang(c, t, 0.16, [[0, 82], [1, 36]], l, { art: 'triangle', pan, raum: 0.2 }); zisch(c, t, 0.13, 1500, 500, l * 0.6, { pan }); }
export function herz(c, l) { bereit(c); const t = c.currentTime; for (const [q, x] of [[0, 1], [0.17, 0.7]]) klang(c, t + q, 0.16, [[0, 68], [1, 38]], l * x, { raum: 0 }); }
export function knacks(c, pan = 0, l = 0.5) { bereit(c); const t = c.currentTime; for (let i = 0; i < 4; i++) zisch(c, t + i * 0.035 + Math.random() * 0.02, 0.05, 2600 - i * 300, 1200, l * (1 - i * 0.18), { q: 2, pan, raum: 0.5 }); klang(c, t, 0.07, [[0, 300], [1, 90]], l * 0.5, { art: 'square', pan, tief: 1200 }); }
export function kraehen(c, pan = 0) { bereit(c); const t = c.currentTime; for (let i = 0; i < 5; i++) { const s = t + i * 0.13 + Math.random() * 0.05; klang(c, s, 0.24, [[0, 620 + Math.random() * 160], [0.3, 760], [1, 430]], 0.16, { art: 'sawtooth', pan: pan + (Math.random() - 0.5) * 0.8, raum: 0.5, tief: 2300, wackel: 38 }); } for (let i = 0; i < 14; i++) zisch(c, t + i * 0.06, 0.06, 900, 400, 0.22, { pan: (Math.random() - 0.5) }); }
/* Flüstern ohne Worte, dicht am Ohr */
export function fluestern(c, pan = 0, l = 0.5) { bereit(c); let t = c.currentTime; for (let i = 0; i < 7; i++) { const d = 0.09 + Math.random() * 0.14, f = 1200 + Math.random() * 2800; zisch(c, t, d, f, f * (0.7 + Math.random() * 0.6), l, { q: 3.5, auf: d * 0.4, pan, raum: 0.25 }); t += d * 0.9 + (i === 3 ? 0.16 : 0.01); } }
export function kichern(c, pan = 0, l = 0.3) { bereit(c); const t = c.currentTime; for (let i = 0; i < 7; i++) klang(c, t + i * 0.15, 0.13, [[0, 520 - i * 22], [0.3, 690 - i * 26], [1, 400 - i * 16]], l * (1 - i * 0.06), { art: 'triangle', auf: 0.02, pan, raum: 0.9, wackel: 31 }); }
/* Spieluhr: eigenes kleines Wiegenlied, leicht verstimmt */
export function spieluhr(c, pan = 0, l = 0.2) { bereit(c); const t = c.currentTime; [76, 79, 83, 82, 79, 75, 76, 0, 71, 74, 79, 77, 75, 71, 72].forEach((n, i) => { if (!n) return; const f = 440 * 2 ** ((n - 69 + (Math.random() - 0.5) * 0.35) / 12), s = t + i * 0.34 + (i > 11 ? (i - 11) * 0.12 : 0); klang(c, s, 1.1, [[0, f], [1, f]], l, { pan, raum: 0.8 }); klang(c, s, 0.4, [[0, f * 3.01], [1, f * 3]], l * 0.3, { pan, raum: 0.6 }); }); }
export function papier(c) { bereit(c); const t = c.currentTime; for (let i = 0; i < 6; i++) zisch(c, t + i * 0.05, 0.07, 5200 + Math.random() * 2000, 3000, 0.22, { q: 0.8 }); klang(c, t + 0.1, 1.6, [[0, 110], [1, 104]], 0.35, { art: 'triangle', raum: 0.9 }); klang(c, t + 0.1, 1.6, [[0, 116.5], [1, 110]], 0.25, { art: 'triangle', raum: 0.9 }); }
export function akku(c) { bereit(c); const t = c.currentTime; for (const [q, f] of [[0, 520], [0.09, 780], [0.18, 1040]]) klang(c, t + q, 0.12, [[0, f], [1, f]], 0.13, { art: 'triangle' }); }
export function klick(c) { bereit(c); const t = c.currentTime; zisch(c, t, 0.02, 4200, 3000, 0.4, { q: 2, raum: 0.05 }); klang(c, t, 0.03, [[0, 900], [1, 300]], 0.15, { art: 'square', raum: 0.05 }); }
export function tuer(c, pan = 0) { bereit(c); const t = c.currentTime; klang(c, t, 1, [[0, 190], [0.3, 260], [0.6, 210], [1, 330]], 0.13, { art: 'sawtooth', auf: 0.2, pan, tief: 1500, wackel: 19, raum: 0.7 }); klang(c, t + 1.05, 0.3, [[0, 120], [1, 40]], 0.9, { art: 'triangle', pan }); zisch(c, t + 1.05, 0.2, 1800, 400, 0.8, { pan, raum: 0.8 }); }
export function baumfall(c, pan = 0) { bereit(c); const t = c.currentTime; for (let i = 0; i < 9; i++) zisch(c, t + i * 0.1 + Math.random() * 0.05, 0.06, 1800, 900, 0.35, { q: 2, pan }); zisch(c, t + 0.5, 1, 1200, 300, 0.5, { auf: 0.8, pan, raum: 0.6 }); klang(c, t + 1.45, 0.7, [[0, 80], [1, 25]], 1, { art: 'triangle', pan }); zisch(c, t + 1.45, 0.6, 900, 200, 0.9, { pan }); }
export function platsch(c) { bereit(c); const t = c.currentTime; zisch(c, t, 0.16, 1300, 300, 0.7, { q: 0.6 }); klang(c, t, 0.14, [[0, 210], [1, 55]], 0.5, { art: 'triangle' }); }
export function torAuf(c) { bereit(c); const t = c.currentTime; for (const f of [55, 82.4, 110]) klang(c, t, 4, [[0, f], [1, f]], 0.4, { art: 'sawtooth', auf: 0.05, tief: 600, raum: 1 }); klang(c, t + 0.2, 2.4, [[0, 150], [0.5, 220], [1, 170]], 0.2, { art: 'sawtooth', auf: 0.4, tief: 1800, wackel: 14, raum: 1 }); klang(c, t, 3, [[0, 440], [1, 438]], 0.12, { raum: 1 }); }
export function frei(c) { bereit(c); const t = c.currentTime; [[0, 60], [0, 64], [0, 67], [0.9, 65], [0.9, 69], [0.9, 72], [1.8, 67], [1.8, 72], [1.8, 76]].forEach(([q, n]) => klang(c, t + q, 2.4, [[0, 440 * 2 ** ((n - 69) / 12)], [1, 440 * 2 ** ((n - 69) / 12)]], 0.11, { art: 'triangle', auf: 0.3, raum: 1 })); }
/* Rollstuhl, der langsam heranrollt */
export function quietsch(c, pan = 0) { bereit(c); const t = c.currentTime; for (let i = 0; i < 8; i++) klang(c, t + i * 0.28 + Math.random() * 0.03, 0.2, [[0, 1500 + (i % 2) * 260], [0.5, 1900 + (i % 2) * 200], [1, 1350]], 0.05 + i * 0.012, { art: 'triangle', auf: 0.07, pan: pan * (1 - i / 9), wackel: 23, raum: 0.8 }); zisch(c, t, 2.3, 260, 420, 0.4, { q: 0.8, auf: 1.6, pan, raum: 0.4 }); }
/* Zuschlagende Eisentür */
export function knall(c, pan = 0) { bereit(c); const t = c.currentTime; zisch(c, t, 0.16, 2600, 200, 1.1, { q: 0.5, pan, raum: 1 }); klang(c, t, 0.7, [[0, 130], [1, 32]], 1.1, { art: 'triangle', pan, raum: 0.9 }); for (const f of [311, 467, 742]) klang(c, t, 1.5, [[0, f], [1, f * 0.98]], 0.07, { pan, raum: 1 }); }
/* Wassertropfen im leeren Flur */
export function tropfen(c, pan = 0, l = 0.12) { bereit(c); const t = c.currentTime; for (let i = 0; i < 4; i++) klang(c, t + i * 0.9 + Math.random() * 0.3, 0.09, [[0, 1100 + Math.random() * 500], [1, 2300]], l, { pan: pan + (Math.random() - 0.5) * 0.4, auf: 0.002, raum: 1.4 }); }
/* Verfolgung: ein Takt Trommeln und Bass, wird vom Spiel immer wieder angestoßen */
export function hetze(c, k, stark = 1) { bereit(c); const t = c.currentTime + 0.02, S = 0.17; for (let i = 0; i < 8; i++) { if ([1, 0, 0, 1, 0, 0, 1, 0][i]) klang(c, t + i * S, 0.24, [[0, 110], [1, 36]], 0.6 * stark, { art: 'triangle', raum: 0.15 }); zisch(c, t + i * S, 0.05, 6500, 4500, 0.09 * stark, { q: 1 }); const f = [55, 55, 58.3, 55, 51.9, 55, 61.7, 58.3][(i + k * 3) % 8]; klang(c, t + i * S, 0.15, [[0, f], [1, f]], 0.3 * stark, { art: 'sawtooth', tief: 520, raum: 0.05 }); } if (k % 2) for (const f of [622, 659, 932]) klang(c, t, 1.3, [[0, f], [1, f * 1.06]], 0.045 * stark, { art: 'sawtooth', auf: 0.6, tief: 3000, wackel: 9 }); }

/* Dauerklang: Wind, tiefes Dröhnen und ein Rauschen, das stärker wird, je näher Laida ist */
export function grundton(c, innen = false) {
  bereit(c); if (grund) return; const t = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + 3); g.connect(aus); const l = [];
  const w = c.createBufferSource(), wb = c.createBiquadFilter(), wg = c.createGain(), lf = c.createOscillator(), lg = c.createGain(); w.buffer = rausch; w.loop = true; wb.type = 'bandpass'; wb.frequency.value = 420; wb.Q.value = 0.8; wg.gain.value = innen ? 0.03 : 0.085; lf.frequency.value = 0.09; lg.gain.value = 220; lf.connect(lg).connect(wb.frequency); w.connect(wb).connect(wg).connect(g); l.push(w, lf);
  for (const [f, x] of innen ? [[41, 0.14], [43.6, 0.13], [100, 0.028], [200.5, 0.012]] : [[41, 0.17], [43.6, 0.15], [61.5, 0.06], [82.2, 0.035]]) { const o = c.createOscillator(), q = c.createGain(); o.type = 'triangle'; o.frequency.value = f; q.gain.value = x; o.connect(q).connect(g); l.push(o); }
  const n = c.createBufferSource(), nb = c.createBiquadFilter(); naehe = c.createGain(); n.buffer = rausch; n.loop = true; nb.type = 'highpass'; nb.frequency.value = 1700; naehe.gain.value = 0; n.connect(nb).connect(naehe).connect(g); l.push(n);
  l.forEach(o => o.start()); grund = { g, l };
}
export function nahe(c, x) { if (naehe) naehe.gain.setTargetAtTime(x * 0.2, c.currentTime, 0.12); }
export function halt(c) { if (!c || !grund) return; const { g, l } = grund; grund = naehe = null; g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0.0001, c.currentTime, 0.15); setTimeout(() => { l.forEach(o => { try { o.stop(); } catch { /* schon aus */ } }); g.disconnect(); }, 900); }
