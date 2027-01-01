/* Waffengeräusche der Arena, ganz im Browser erzeugt. Jeder Schuss besteht aus Schichten:
   Knall (hell, sehr kurz), Körper (verzerrtes Rauschen), Druck (tiefer Schlag), Mechanik (Metall) und Nachhall über den Platz.
   Jede Waffe hat eigene Werte und dazu einen eigenen Zusatzklang (z) passend zur Figur. */
let ctx = null, aus, hall, kurve, puffer, laedt = [];
/* k Knall, f Klangfarbe des Körpers in Hz, d Länge, t Druck (Startton), l Lautheit, n Nachhall, m Mechanik */
const WAFFE = {
  dilek: [{ k: 0.5, f: 2600, d: 0.09, t: 190, l: 0.5, n: 0.16, m: 3400, z: 'feder' }, { k: 0.9, f: 1500, d: 0.24, t: 125, l: 0.95, n: 0.5, m: 1300, z: 'koerner' }, { k: 0.7, f: 2100, d: 0.3, t: 140, l: 0.9, n: 0.75, m: 2100, z: 'bogen' }],
  emre: [{ k: 0.75, f: 1900, d: 0.13, t: 150, l: 0.62, n: 0.26, m: 2500 }, { k: 1, f: 950, d: 0.36, t: 98, l: 1.08, n: 0.7, m: 950, z: 'donner' }, { k: 1, f: 1700, d: 0.34, t: 112, l: 1.08, n: 1, m: 1700 }],
  mira: [{ k: 0.35, f: 3200, d: 0.07, t: 210, l: 0.42, n: 0.14, m: 4200, z: 'feder' }, { k: 0.95, f: 1350, d: 0.22, t: 135, l: 0.9, n: 0.42, m: 1500, z: 'koerner' }, { k: 0.95, f: 2300, d: 0.28, t: 128, l: 1, n: 0.9, m: 2300, z: 'bogen' }],
  leon: [{ k: 0.7, f: 2300, d: 0.13, t: 160, l: 0.62, n: 0.28, m: 3000, z: 'frost' }, { k: 0.6, f: 800, d: 0.28, t: 115, l: 0.95, n: 0.45, m: 1100, z: 'schnee' }, { k: 1, f: 2600, d: 0.32, t: 108, l: 1.08, n: 1, m: 2700, z: 'eis' }],
  aylin: [{ k: 0.35, f: 2000, d: 0.14, t: 180, l: 0.5, n: 0.35, m: 3600, z: 'zauber' }, { k: 0.75, f: 1700, d: 0.24, t: 130, l: 0.9, n: 0.6, m: 1900, z: 'sterne' }, { k: 0.6, f: 1500, d: 0.3, t: 135, l: 0.92, n: 0.85, m: 2000, z: 'mond' }],
  kaan: [{ k: 0.6, f: 1600, d: 0.075, t: 170, l: 0.5, n: 0.15, m: 2000, z: 'dreher' }, { k: 0.7, f: 700, d: 0.3, t: 88, l: 1.05, n: 0.5, m: 800, z: 'bass' }, { k: 0.8, f: 1200, d: 0.26, t: 120, l: 0.98, n: 0.8, m: 1500, z: 'harpune' }],
  // Sonderwaffen aus „Hasen retten“, Reihenfolge wie EXTRA in regeln/hasenextra.js
  extra: [{ k: 0.5, f: 620, d: 0.3, t: 84, l: 1.05, n: 0.5, m: 900 }, { k: 0.7, f: 2100, d: 0.07, t: 165, l: 0.44, n: 0.14, m: 2800, z: 'dreher' }, { k: 0.1, f: 700, d: 0.2, t: 70, l: 0.5, n: 0.2, m: 700, z: 'schnee' }, { k: 0.8, f: 2900, d: 0.2, t: 150, l: 0.85, n: 0.8, m: 2600, z: 'knister' }, { k: 0.4, f: 2600, d: 0.12, t: 170, l: 0.55, n: 0.35, m: 3200, z: 'frost' }, { k: 1, f: 820, d: 0.42, t: 80, l: 1.15, n: 0.85, m: 900, z: 'donner' }]
};
function bereit(c) {
  if (ctx === c) return; ctx = c; const n = Math.floor(c.sampleRate * (globalThis.FERNBILD ? 0.8 : 1.6));
  puffer = c.createBuffer(1, c.sampleRate, c.sampleRate); { const a = puffer.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  aus = c.createDynamicsCompressor(); aus.threshold.value = -9; aus.ratio.value = 8; aus.attack.value = 0.002; aus.release.value = 0.12; const g = c.createGain(); g.gain.value = 0.76; aus.connect(g).connect(c.destination);
  // Platz zwischen Häusern: erst einzelne Echos, dann Ausklang
  const b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const a = b.getChannelData(k); let v = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate; v += ((Math.random() * 2 - 1) - v) * (0.5 - 0.42 * i / n); a[i] = v * Math.exp(-t * 4.2) * 0.8; } for (const [t, l] of [[0.055, 0.7], [0.09, 0.5], [0.15, 0.4], [0.24, 0.25]]) { const s = Math.floor((t + k * 0.011) * c.sampleRate); for (let i = 0; i < 260; i++) a[s + i] += (Math.random() * 2 - 1) * l * (1 - i / 260); } }
  hall = c.createConvolver(); hall.buffer = b; hall.connect(aus);
  kurve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; kurve[i] = Math.tanh(x * 4.5); }
}
/* Rauschen durch ein Filter, das von f nach f2 fährt */
function r(z, t, d, l, f, f2, art = 'bandpass', q = 0.8, hart = false) {
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = puffer; s.loop = true; b.type = art; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d); g.gain.setValueAtTime(l, t); g.gain.exponentialRampToValueAtTime(0.0006, t + d);
  if (hart) { const w = ctx.createWaveShaper(); w.curve = kurve; s.connect(b).connect(w).connect(g).connect(z); } else s.connect(b).connect(g).connect(z); s.start(t, Math.random() * 0.9); s.stop(t + d); return s;
}
function o(z, t, d, l, f, f2, art = 'sine') { const s = ctx.createOscillator(), g = ctx.createGain(); s.type = art; s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(l, t); g.gain.exponentialRampToValueAtTime(0.0006, t + d); s.connect(g).connect(z); s.start(t); s.stop(t + d); return s; }
/* Metallisches Klicken aus zwei engen Filtern */
const metall = (z, t, f, l = 0.3) => [r(z, t, 0.035, l, f, f * 0.9, 'bandpass', 9), r(z, t + 0.004, 0.05, l * 0.7, f * 1.73, f * 1.6, 'bandpass', 14), o(z, t, 0.03, l * 0.25, f * 0.5, f * 0.35, 'square')];
const zz = () => Math.random();
const ZUSATZ = {
  feder: (z, t) => { r(z, t + 0.01, 0.07, 0.16, 6500, 2600, 'highpass'); if (zz() < 0.3) o(z, t + 0.02, 0.06, 0.07, 3400, 4400); },
  koerner: (z, t) => { for (let i = 0; i < 6; i++) r(z, t + 0.05 + i * 0.022 + zz() * 0.012, 0.02, 0.16, 4200 + zz() * 2500, 3500, 'bandpass', 6); },
  bogen: (z, t) => { o(z, t, 0.42, 0.24, 310, 150, 'triangle'); o(z, t, 0.3, 0.1, 622, 300, 'sawtooth'); r(z, t + 0.02, 0.4, 0.22, 5200, 900); },
  donner: (z, t) => { r(z, t + 0.06, 0.8, 0.5, 260, 60, 'lowpass'); for (let i = 0; i < 4; i++) r(z, t + 0.1 + i * 0.09 + zz() * 0.05, 0.14, 0.22, 420, 90, 'lowpass'); },
  laser: (z, t) => { o(z, t, 0.09, 0.2, 2900, 420, 'sawtooth'); o(z, t, 0.07, 0.13, 1450, 260, 'square'); },
  knister: (z, t) => { for (let i = 0; i < 8; i++) r(z, t + 0.05 + zz() * 0.28, 0.014, 0.2, 5200 + zz() * 3500, 5000, 'highpass'); },
  stachel: (z, t) => { o(z, t, 0.22, 0.2, 1900, 180, 'sawtooth'); r(z, t + 0.05, 0.35, 0.14, 7500, 3000, 'highpass'); },
  frost: (z, t) => { for (const f of [3100, 4650, 6200]) o(z, t + 0.012, 0.16, 0.045, f * (0.97 + zz() * 0.06), f); },
  schnee: (z, t) => { r(z, t, 0.3, 0.5, 900, 180, 'lowpass'); r(z, t + 0.05, 0.25, 0.12, 5200, 2600, 'highpass'); },
  eis: (z, t) => { for (let i = 0; i < 9; i++) { const f = 2400 + zz() * 4200; o(z, t + 0.05 + i * 0.03 + zz() * 0.02, 0.18, 0.05, f, f * 0.98); } r(z, t + 0.03, 0.3, 0.16, 8000, 5000, 'highpass'); },
  zauber: (z, t) => { [880, 1318, 1760].forEach((f, i) => o(z, t + i * 0.022, 0.24, 0.09, f, f * 1.5, 'triangle')); r(z, t, 0.2, 0.14, 6200, 9000, 'highpass'); },
  sterne: (z, t) => { [2093, 2637, 3136, 4186, 3520].forEach((f, i) => o(z, t + 0.04 + i * 0.032, 0.26, 0.055, f, f)); },
  mond: (z, t) => { o(z, t, 0.55, 0.2, 180, 720, 'triangle'); o(z, t, 0.6, 0.13, 1080, 540); r(z, t, 0.5, 0.12, 900, 5200); },
  dreher: (z, t) => { o(z, t, 0.06, 0.12, 520 + zz() * 60, 380, 'sawtooth'); r(z, t + 0.03, 0.03, 0.14, 3300, 3000, 'bandpass', 7); },
  bass: (z, t) => { o(z, t, 0.62, 0.85, 72, 34); o(z, t, 0.3, 0.2, 144, 60, 'square'); },
  harpune: (z, t) => { o(z, t, 0.2, 0.17, 240, 900, 'sawtooth'); r(z, t + 0.02, 0.5, 0.26, 2600, 500); for (let i = 0; i < 6; i++) metall(z, t + 0.12 + i * 0.04, 2600 + zz() * 500, 0.09); }
};
/* Schuss; pan −1 links bis 1 rechts, weit = Entfernung in Metern (0 = eigene Waffe) */
const ART = [1, 0, 0, 2, 0, 1]; // Sonderwaffen klingen wie nah (1), schnell (0) oder weit (2)
export function schuss(c, fig, w, pan = 0, weit = 0) {
  bereit(c); const q = (WAFFE[fig] || WAFFE.emre)[w] || WAFFE.emre[0], t = c.currentTime + 0.002, v = 0.95 + zz() * 0.1, nah = 1 / (1 + weit * 0.07); if (fig === 'extra') w = ART[w];
  const z = c.createGain(), p = c.createStereoPanner(), tief = c.createBiquadFilter(), h = c.createGain(); z.gain.value = q.l * (weit ? nah * 1.9 : w ? 2 : 3.2); tief.type = 'lowpass'; tief.frequency.value = weit ? Math.max(900, 13000 * nah * nah) : 18000; p.pan.value = pan; h.gain.value = q.n * (weit ? 0.9 : 0.55);
  z.connect(tief).connect(p); p.connect(aus); p.connect(h).connect(hall);
  r(z, t, 0.028, q.k, 5200 * v, 3200, 'highpass'); r(z, t, 0.012, q.k * 0.7, 2600, 1800, 'bandpass', 1.5);
  r(z, t, q.d * 2, 0.7, q.f * 1.7 * v, q.f * 0.16, 'lowpass', 1.1, true); o(z, t, Math.max(0.16, q.d * 1.3), 0.9, q.t * v, q.t * 0.3);
  if (w) r(z, t + 0.03, q.d * 2.4, 0.16, q.f * 0.7, 110, 'lowpass');
  if (q.z) ZUSATZ[q.z](z, t);
  if (!weit) { metall(z, t + (w ? 0.13 : 0.035), q.m, w ? 0.1 : 0.06); if (w === 1) { metall(z, t + 0.3, q.m * 0.8, 0.28); metall(z, t + 0.41, q.m * 1.1, 0.34); } if (w === 2) { metall(z, t + 0.42, q.m, 0.22); r(z, t + 0.46, 0.09, 0.1, 2400, 3400, 'bandpass', 3); metall(z, t + 0.66, q.m * 0.85, 0.3); } }
  setTimeout(() => { z.disconnect(); p.disconnect(); h.disconnect(); }, 2200);
}
/* Kugel zischt knapp vorbei */
export function vorbei(c, pan = 0) { bereit(c); const t = c.currentTime, p = c.createStereoPanner(); p.pan.setValueAtTime(pan, t); p.pan.linearRampToValueAtTime(-pan, t + 0.16); p.connect(aus); r(p, t, 0.05, 1.6, 6500, 5000, 'highpass'); r(p, t + 0.01, 0.24, 1.8, 4200, 700, 'bandpass', 3); setTimeout(() => p.disconnect(), 500); }
/* Nachladen in Schritten: Magazin raus, Magazin rein, Verschluss. Dauer in Sekunden */
export function nachladen(c, fig, w, dauer) {
  bereit(c); halt(); const q = (WAFFE[fig] || WAFFE.emre)[w], z = c.createGain(), t = c.currentTime; if (fig === 'extra') w = ART[w]; z.gain.value = 1; z.connect(aus); laedt = []; const m = (u, f, l) => laedt.push(...metall(z, t + u * dauer, f, l)), s = (u, d, l, a, b) => laedt.push(r(z, t + u * dauer, d, l, a, b, 'bandpass', 2));
  m(0.06, q.m * 0.9, 0.34); s(0.09, 0.12, 0.2, 1500, 3200); if (w === 1) for (let i = 0; i < 4; i++) m(0.26 + i * 0.12, q.m * (1 + i * 0.05), 0.3); else { s(0.42, 0.1, 0.2, 3000, 1300); m(0.5, q.m * 0.65, 0.5); laedt.push(o(z, t + 0.5 * dauer, 0.08, 0.35, 150, 70)); }
  s(0.76, 0.09, 0.22, 1700, 3600); m(0.8, q.m, 0.42); m(0.89, q.m * 1.25, 0.5); laedt.push(o(z, t + 0.89 * dauer, 0.06, 0.3, 190, 90)); laedt.z = z;
}
/* Abgebrochen, zum Beispiel durch Waffenwechsel */
export function halt() { for (const s of laedt) try { s.stop(); } catch { /* schon vorbei */ } laedt.z?.disconnect(); laedt = []; }
const kurz = (c, l, f) => { bereit(c); const z = c.createGain(), t = c.currentTime; z.gain.value = l; z.connect(aus); f(z, t); setTimeout(() => z.disconnect(), 1400); };
export const wechsel = c => kurz(c, 1.3, (z, t) => { r(z, t, 0.13, 0.22, 900, 2600, 'bandpass', 1.4); metall(z, t + 0.13, 2100, 0.34); });
export const leer = c => kurz(c, 0.5, (z, t) => { metall(z, t, 2900, 0.4); });
export const treffer = c => kurz(c, 2.4, (z, t) => { r(z, t, 0.022, 0.6, 4800, 3600, 'bandpass', 4); o(z, t, 0.04, 0.3, 1900, 1200, 'triangle'); });
export const kopf = c => kurz(c, 1.1, (z, t) => { r(z, t, 0.03, 0.6, 6200, 4200, 'bandpass', 4); for (const [f, l] of [[2350, 0.3], [3720, 0.2], [5290, 0.1]]) o(z, t, 0.3, l, f, f * 0.995); });
export const aus1 = c => kurz(c, 1.1, (z, t) => { o(z, t, 0.2, 0.7, 150, 44); r(z, t, 0.05, 0.6, 3800, 2000, 'bandpass', 3); for (const [f, d] of [[1240, 0.05], [1860, 0.11]]) { o(z, t + d, 0.26, 0.24, f, f, 'triangle'); r(z, t + d, 0.02, 0.3, 5200, 4200, 'bandpass', 5); } });
