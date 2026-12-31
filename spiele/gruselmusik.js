/* Musik für Laidas Wald und Hotel Nachtruh, ohne fremde Stücke. Jedes Spiel hat drei Schichten, die fertig gerechnet in welt/t-musik-*.bin liegen und als Schleife laufen
   (früher rechnete das Handy sie beim Spielstart selbst, das dauerte eine halbe Minute und ließ alle Töne stocken; neu bauen mit werkzeug/musik.html):
   ruhe (immer da, leise), druck (Streicher, die mit der Angst lauter werden) und jagd (nur solange man gejagt wird).
   Die klagenden Stimmen sind die freien Aufnahmen aus schreckton.js, vier- bis sechsmal langsamer abgespielt. */
import { entpacke, hol } from './schreckton.js';
const Z = (a, b) => a + Math.random() * (b - a), note = n => 440 * 2 ** ((n - 69) / 12), NACH = 6, fertig = new Map(), wartet = new Map();

function pult(c, da) {
  const R = c.sampleRate, aus = c.createGain(), hall = c.createGain(), v = c.createConvolver(), h = c.createBuffer(2, R * 5, R), n = c.createBuffer(1, R * 3, R), a = n.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  for (let q = 0; q < 2; q++) { const d = h.getChannelData(q); let w = 0; for (let i = 0; i < d.length; i++) { w += (Math.random() * 2 - 1 - w) * (0.5 - 0.38 * i / d.length); d[i] = w * (1 - i / d.length) ** 2.6; } } v.buffer = h; aus.connect(c.destination); hall.connect(v).connect(c.destination);
  const filter = (art, f, q = 1, g = 0) => { const b = c.createBiquadFilter(); b.type = art; b.frequency.value = f; b.Q.value = q; b.gain.value = g; return b; };
  /* Hüllkurve mit Platz im Raum: seite -1 bis 1, raum = Anteil Nachhall */
  const huelle = (t, d, l, auf, ab, seite = 0, raum = 0.5) => { const g = c.createGain(), p = c.createStereoPanner(), r = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(l, t + auf); g.gain.setValueAtTime(l, Math.max(t + auf, t + d - ab)); g.gain.linearRampToValueAtTime(0, t + d); p.pan.value = seite; r.gain.value = raum; g.connect(p).connect(aus); p.connect(r).connect(hall); return g; };
  const ton = (t, d, f, art, l, ziel, { gleit, zitter = 0, tempo = 5 } = {}) => { const o = c.createOscillator(), g = c.createGain(); o.type = art; o.frequency.setValueAtTime(f, t); if (gleit) o.frequency.exponentialRampToValueAtTime(gleit, t + d); g.gain.value = l; o.connect(g).connect(ziel); o.start(t); o.stop(t + d); if (zitter) { const w = c.createOscillator(), wg = c.createGain(); w.frequency.value = tempo * Z(0.85, 1.15); wg.gain.value = f * zitter; w.connect(wg).connect(o.frequency); w.start(t); w.stop(t + d); } };
  const klopf = (t, d, f, l, ziel) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(l, t); g.gain.exponentialRampToValueAtTime(l * 0.001, t + d); o.connect(g).connect(ziel); o.start(t); o.stop(t + d); };
  const saite = c.createPeriodicWave(new Float32Array(12), new Float32Array([0, 1, 0.62, 0.44, 0.3, 0.2, 0.17, 0.05, 0.1, 0.07, 0.05, 0.04]), { disableNormalization: true });
  const P = {
    rausche(t, d, von, bis, l, { q = 1, auf = 0.004, seite = 0, raum = 0.4 } = {}) { const s = c.createBufferSource(), b = filter('bandpass', von, q); s.buffer = n; s.loop = true; b.frequency.setValueAtTime(von, t); b.frequency.exponentialRampToValueAtTime(bis, t + d); s.connect(b).connect(huelle(t, d, l, auf, d - auf, seite, raum)); s.start(t, Z(0, 2)); s.stop(t + d); },
    /* Streicher, dicht und leicht verstimmt; nach = so viele Halbtöne rutschen sie, beben = schnelles Zittern des Bogens */
    streicher(t, d, noten, l, { hell = 900, bis = hell, auf = d * 0.4, ab = d * 0.4, nach = 0, beben = 0, raum = 0.7 } = {}) { noten.forEach((m, i) => { const g = huelle(t, d, l, auf, ab, noten.length > 1 ? (i / (noten.length - 1) - 0.5) * 1.4 : 0, raum), b = filter('lowpass', hell, 0.8), k = c.createGain(); b.frequency.setValueAtTime(hell, t); b.frequency.exponentialRampToValueAtTime(bis, t + d); b.connect(k).connect(g); if (beben) { const w = c.createOscillator(), wg = c.createGain(); w.type = 'triangle'; w.frequency.value = beben * Z(0.9, 1.1); wg.gain.value = 0.5; k.gain.value = 0.5; w.connect(wg).connect(k.gain); w.start(t); w.stop(t + d); } for (const x of [-0.09, 0.07]) ton(t, d, note(m + x + Z(-0.04, 0.04)), 'sawtooth', 0.5, b, { gleit: nach && note(m + x + nach), zitter: 0.004, tempo: 5.2 }); }); },
    /* Frauenstimme: Kehle durch drei Formanten, dazu Atem. art u = summt, a = offener Mund */
    stimme(t, d, m, l, { art = 'u', von = m, seite = 0, raum = 1 } = {}) { const g = huelle(t, d, l, Math.min(0.35, d * 0.3), Math.min(0.5, d * 0.4), seite, raum), q = c.createGain(); for (const [f, r, x] of art === 'u' ? [[360, 5, 1], [820, 7, 0.4], [2700, 9, 0.05]] : [[880, 6, 1], [1320, 8, 0.7], [2900, 10, 0.22]]) { const b = filter('bandpass', f, r), y = c.createGain(); y.gain.value = x * 2.2; q.connect(b).connect(y).connect(g); } for (const x of [0, 0.06]) { const o = c.createOscillator(), w = c.createOscillator(), wg = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(note(von + x), t); o.frequency.exponentialRampToValueAtTime(note(m + x), t + Math.min(0.3, d * 0.3)); o.frequency.setValueAtTime(note(m + x), t + d * 0.7); o.frequency.exponentialRampToValueAtTime(note(m + x - 0.35), t + d); w.frequency.value = Z(4.7, 5.6); wg.gain.setValueAtTime(0, t); wg.gain.linearRampToValueAtTime(note(m) * 0.013, t + d * 0.6); w.connect(wg).connect(o.frequency); o.connect(q); for (const z of [o, w]) { z.start(t); z.stop(t + d); } } P.rausche(t, d, 1500, 1200, l * 0.1, { auf: d * 0.3, seite, raum }); },
    /* Klage: eine echte Stimme, so langsam, dass sie nicht mehr wie ein Mensch klingt */
    klage(t, name, tempo, l, { d = 9, dumpf = 1400, seite = 0 } = {}) { const q = da[name], b = c.createBuffer(1, q.d.length, q.rate), s = c.createBufferSource(); b.copyToChannel(q.d, 0); const z = Math.min(d, b.duration / tempo); s.buffer = b; s.playbackRate.value = tempo; s.connect(filter('highpass', 110)).connect(filter('lowpass', dumpf, 0.7)).connect(huelle(t, z, l, z * 0.3, z * 0.45, seite, 1.6)); s.start(t); s.stop(t + z); },
    /* Verstimmtes altes Klavier: drei Saiten je Ton, dazu der Hammer */
    klavier(t, m, l, { d = 3.2, schief = 0.12, seite = 0, raum = 0.6 } = {}) { const g = huelle(t, d, l, 0.003, d * 0.5, seite, raum), f = note(m), dumpf = filter('lowpass', 5200, 0.5); dumpf.frequency.setValueAtTime(Math.min(R * 0.4, f * 9 + 900), t); dumpf.frequency.exponentialRampToValueAtTime(f * 1.6 + 120, t + d * 0.8); dumpf.connect(g); for (const x of [-schief, schief * 0.8]) { const o = c.createOscillator(), e = c.createGain(); o.setPeriodicWave(saite); o.frequency.value = f * 2 ** (x / 12); e.gain.setValueAtTime(1.1, t); e.gain.exponentialRampToValueAtTime(0.003, t + d); o.connect(e).connect(dumpf); o.start(t); o.stop(t + d); } P.rausche(t, 0.05, 1100, 500, l * 0.5, { seite, raum: 0.2 }); },
    /* Spieluhr mit fehlenden Zähnen */
    uhr(t, m, l, seite = 0.3) { const g = huelle(t, 2.4, l, 0.002, 1.2, seite, 1), f = note(m + Z(-0.22, 0.18)); klopf(t, 2.2, f, 1, g); klopf(t, 0.7, f * 3.01, 0.35, g); klopf(t, 0.25, f * 5.4, 0.2, g); P.rausche(t, 0.02, 5200, 4000, l * 0.5, { seite }); },
    /* Gestrichenes Metall: Obertöne, die nicht zusammenpassen und langsam wegrutschen */
    metall(t, d, f, l, seite = 0) { const g = huelle(t, d, l, d * 0.45, d * 0.5, seite, 1.4); for (const [k, y] of [[1, 0.4], [1.47, 0.5], [2.09, 0.4], [2.56, 0.35], [3.39, 0.22], [4.08, 0.12]]) ton(t, d, f * k, 'sine', y, g, { gleit: f * k * Z(0.93, 1.05), zitter: 0.006, tempo: Z(2, 7) }); },
    pauke(t, l, f = 62) { const g = huelle(t, 1.5, l, 0.003, 1.3, 0, 0.8), o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 2.4, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.09); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 1.5); o.connect(g); o.start(t); o.stop(t + 1.5); klopf(t, 0.35, f * 3.3, 0.4, g); P.rausche(t, 0.09, 900, 350, l * 0.9, { raum: 0.5 }); },
    /* Kurzer Bogenhieb nah am Steg */
    hieb(t, noten, l, d = 0.13, hell = 2600) { P.streicher(t, d, noten, l, { hell, bis: hell * 0.6, auf: 0.006, ab: d * 0.7, raum: 0.35 }); },
    /* Bogenhölzer, die wie Insekten über die Saiten laufen */
    krabbeln(t, d, l, viele = 9) { for (let i = 0; i < d * viele; i++) { const s = t + Z(0, d), k = Math.sin((s - t) / d * Math.PI); P.rausche(s, 0.03, Z(1300, 4200), 1100, l * k * Z(0.3, 1), { q: 7, seite: Z(-0.9, 0.9), raum: 0.8 }); } }
  };
  return P;
}

/* Laidas Wiegenlied (dasselbe wie auf der Spieluhr im Wald) und Klaras Lied aus dem Hotel, nach Moll verbogen */
const WIEGE = [76, 79, 83, 82, 79, 75, 76, 0, 71, 74, 79, 77, 75, 71, 72], KLARA = [[69, 1], [72, 1], [76, 2], [75, 1], [72, 1], [74, 2], [72, 1], [68, 1], [69, 3], [0, 1], [69, 1], [72, 1], [77, 2], [76, 1], [71, 1], [70, 4]];
/* Name → [Länge in Sekunden, Rate, Lautheit, Bauplan] */
const STUECK = {
  // Wald: Laida summt ihr Lied irgendwo zwischen den Bäumen, die Spieluhr antwortet falsch
  'wald-ruhe': [64, 24000, 0.085, P => {
    for (const [t, l] of [[0, [28, 35, 40]], [15, [28, 34, 40]], [30, [29, 35, 41]], [46, [27, 34, 40]]]) P.streicher(t, 19, l, 0.16, { hell: 420, bis: 300, auf: 6, ab: 7 });
    P.metall(1, 9, 311, 0.07, -0.6); P.metall(24, 8, 415, 0.05, 0.7); P.metall(44, 11, 277, 0.08, 0.2); P.klage(4, 'frau1', 0.2, 0.34, { seite: 0.7, dumpf: 900 }); P.klage(37, 'frau3', 0.17, 0.32, { seite: -0.8, dumpf: 800 }); P.klage(54, 'frau4', 0.22, 0.3, { seite: 0.4, dumpf: 1000 });
    let t = 10; WIEGE.forEach((m, i) => { const d = [1.1, 1.1, 1.7, 0.9, 1.1, 1.3, 2.2, 0.8, 1.1, 1.1, 1.7, 0.9, 1.1, 1.3, 3][i]; if (m) P.stimme(t, d * 1.12, m - 12 - i * 0.03, 0.4, { von: m - 12.8, seite: -0.35 + i * 0.05, raum: 1.3 }); t += d; });
    let u = 39; WIEGE.slice(0, 11).forEach((m, i) => { if (m && i !== 4) P.uhr(u, m + (i > 7 ? -1 : 0), 0.3); u += 0.5 + i * 0.07 + (i > 8 ? 0.5 : 0); });
    for (const q of [9, 31, 52]) { P.klavier(q, 28, 0.3, { d: 6, raum: 1.2 }); P.klavier(q, 29, 0.22, { d: 6, raum: 1.2 }); } P.krabbeln(20, 9, 0.14); P.krabbeln(50, 11, 0.18); P.streicher(53, 10.5, [71, 72, 77, 78], 0.09, { hell: 1500, bis: 2600, auf: 8.5, ab: 1.5, beben: 9 });
  }],
  // Hotel: ein betrunkener Walzer auf einem Klavier, das seit Jahren keiner gestimmt hat, und ein Kind, das mitsingt
  'hotel-ruhe': [66, 24000, 0.085, P => {
    for (const [t, l] of [[0, [33, 40]], [16, [33, 39]], [33, [32, 38]], [49, [33, 39]]]) P.streicher(t, 19.5, l, 0.15, { hell: 460, bis: 320, auf: 6, ab: 7 });
    const S = 0.62, lied = (t0, l, lahm, sing) => { let t = t0, k = 0; for (const [m, d] of KLARA) { const x = S * (1 + lahm * k / 24); if (m) { P.klavier(t, m + Z(-0.12, 0.12), l, { schief: 0.16, seite: -0.3 }); if (sing) P.stimme(t + 0.05, d * x * 1.05, m + 0.18, 0.13, { art: 'a', seite: 0.55, raum: 1.6 }); } for (let q = 0; q < d; q++) { const z = (k + q) % 3, a = [[45, 60, 64], [45, 60, 63], [44, 59, 62], [41, 57, 63]][Math.floor((k + q) / 6) % 4]; if (!z) P.klavier(t + q * x, a[0] + Z(-0.08, 0.08), l * 0.9, { seite: -0.4 }); else for (const y of a.slice(1)) P.klavier(t + q * x + Z(0, 0.03), y + Z(-0.1, 0.1), l * 0.34, { d: 1.1, seite: -0.4 }); } t += d * x; k += d; } };
    lied(3, 0.3, 0.12, false); lied(35, 0.26, 0.5, true);
    P.metall(21, 10, 233, 0.08, 0.6); P.metall(56, 9, 349, 0.05, -0.6); P.klage(22, 'frau2', 0.17, 0.32, { seite: -0.7, dumpf: 850 }); P.klage(27, 'tier1', 0.3, 0.26, { seite: 0.6, dumpf: 420 }); P.klage(57, 'frau3', 0.15, 0.3, { seite: 0.5, dumpf: 800 }); P.krabbeln(24, 9, 0.16); P.streicher(25, 9.5, [68, 69, 74, 75], 0.08, { hell: 1300, bis: 2500, auf: 8, ab: 1.4, beben: 8 });
    for (const q of [20, 34, 63]) { P.klavier(q, 21, 0.3, { d: 6, raum: 1.2 }); P.klavier(q + 0.02, 22, 0.2, { d: 6, raum: 1.2 }); }
  }],
  // Beide: Streicher schieben sich nach oben, immer neue Wellen, darunter ein Puls. Es löst sich nie auf
  'wald-druck': [24, 24000, 0.15, P => druck(P, 64, 'frau4')], 'hotel-druck': [24, 24000, 0.15, P => druck(P, 61, 'frau1')],
  // Jagd im Wald: Trommeln und hetzende Bässe, 8 Takte
  'wald-jagd': [10.88, 32000, 0.2, P => { const S = 0.17; for (let i = 0; i < 64; i++) { const t = i * S, k = Math.floor(i / 8), b = [28, 28, 29, 28, 34, 28, 29, 33][i % 8] + [0, 0, 1, 1, 3, 3, 6, 5][k]; P.hieb(t, [b + 12, b + 24, b + 36], i % 8 ? 0.26 : 0.42, 0.15, 3600); if ([1, 0, 0, 1, 0, 0, 1, 0][i % 8]) P.pauke(t, 0.5, 58); if (k > 5 && i % 2) P.pauke(t, 0.3, 92); if (i % 8 === 4) P.rausche(t, 0.12, 2400, 1200, 0.4); } for (const k of [1, 3, 5]) for (const q of [0, 3, 6]) P.hieb((k * 8 + q) * S, [76, 77, 82, 83], 0.36, 0.22, 4200); for (const [k, m] of [[0, 40], [2, 41], [4, 43], [6, 46]]) P.streicher(k * 8 * S, 2.6, [m + 12, m + 18, m + 24], 0.2, { hell: 1100, bis: 3200, auf: 0.05, ab: 0.8 }); P.streicher(48 * S, 16 * S, [70, 71, 75, 76, 81], 0.2, { hell: 2400, bis: 5000, auf: 2.3, ab: 0.1, nach: 9, beben: 13 }); P.klage(0.1, 'frau2', 0.5, 0.35, { dumpf: 2600 }); P.klage(5.5, 'frau3', 0.42, 0.35, { dumpf: 2600 }); }],
  // Jagd im Hotel: derselbe Walzer, viel zu schnell, mit Fäusten auf die Tasten
  'hotel-jagd': [12.24, 32000, 0.2, P => { const S = 0.17; for (let i = 0; i < 72; i++) { const t = i * S, k = Math.floor(i / 6), g = [33, 33, 34, 34, 32, 32, 33, 33, 36, 36, 39, 38][k]; if (i % 3 === 0) { for (const m of [g - 12, g - 11, g]) P.klavier(t, m, i % 6 ? 0.2 : 0.3, { d: 0.9, raum: 0.4 }); for (const m of [g + 24, g + 25, g + 30]) P.klavier(t, m, 0.3, { d: 0.7, raum: 0.4 }); P.pauke(t, i % 6 ? 0.24 : 0.46, 55); } else P.hieb(t, [g + 24, g + 27, g + 30], 0.26, 0.12, 3400); if (i % 6 === 5) { P.metall(t, 0.5, 620, 0.12, 0.5); P.rausche(t, 0.06, 3600, 2200, 0.35, { q: 3 }); } } let q = 0; for (const [m, d] of KLARA) { if (m) P.hieb(q * S * 3, [m + 12, m + 13], 0.36, d * S * 3 * 0.9, 4200); q += d; } P.streicher(48 * S, 24 * S, [69, 70, 75, 76], 0.18, { hell: 2200, bis: 5000, auf: 3.6, ab: 0.1, nach: 11, beben: 12 }); P.klage(0.1, 'tier2', 0.5, 0.4, { dumpf: 1500 }); P.klage(6, 'frau4', 0.4, 0.35, { dumpf: 2400 }); }]
};
function druck(P, m, wer) { for (let i = 0; i < 6; i++) P.streicher(i * 4, 8.2, [m + i % 2, m + 1 + i % 2, m + 6, m + 7 + i % 2], 0.26, { hell: 1300, bis: 4600, auf: 6, ab: 2, nach: 5, beben: i % 2 ? 11 : 0 }); for (let i = 0; i < 24; i++) { P.pauke(i, i % 2 ? 0.2 : 0.34, 46); if (i % 4 === 3) P.pauke(i + 0.5, 0.16, 46); } P.krabbeln(0, 12, 0.3, 14); P.krabbeln(12, 12, 0.3, 14); P.klage(2, wer, 0.28, 0.26, { dumpf: 1700, seite: -0.6 }); P.klage(13, wer, 0.24, 0.26, { dumpf: 1700, seite: 0.6 }); P.metall(6, 8, 523, 0.07, 0.4); P.metall(16, 8, 587, 0.07, -0.4); }

/* Den Nachklang vorn wieder anlegen, damit die Schleife keine Naht hat, und auf die gewünschte Lautheit bringen */
function schleife(b, laut) {
  const R = b.sampleRate, n = b.length - NACH * R, aus = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: R }), f = Math.floor(R * 0.4), k = [0, 1].map(q => { const a = b.getChannelData(q), d = a.slice(0, n); for (let i = 0; i < NACH * R; i++) d[i] += a[n + i]; return d; }), s = [];
  for (let i = 0; i + f < n; i += f) { let z = 0; for (let j = i; j < i + f; j += 4) z += k[0][j] ** 2 + k[1][j] ** 2; s.push(Math.sqrt(z / (f / 2))); } s.sort((x, y) => x - y); const g = laut / (s[Math.floor(s.length * 0.85)] || 1); k.forEach((d, q) => { for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] * g * 1.4) / 1.4; aus.copyToChannel(d, q); }); return aus;
}
export const NAMEN = () => Object.keys(STUECK);
/* Nur für werkzeug/musik.html: ein Stück bauen */
export async function baue(name) {
  const [d, rate, laut, bau] = STUECK[name], da = Object.fromEntries(await Promise.all(['frau1', 'frau2', 'frau3', 'frau4', 'tier1', 'tier2'].map(async n => [n, await hol(n)]))); let c; try { c = new OfflineAudioContext(2, (d + NACH) * rate, rate); } catch { c = new OfflineAudioContext(2, (d + NACH) * 44100, 44100); /* ältere iPhones können nur diese Rate */ } bau(pult(c, da)); return schleife(await c.startRendering(), laut);
}
async function lade(name) {
  const [l, r] = await Promise.all(['l', 'r'].map(async s => { const a = await fetch(`welt/t-musik-${name}-${s}.bin`); if (!a.ok) throw new Error(name); return a.arrayBuffer(); }));
  const pause = () => new Promise(z => setTimeout(z, 30)), L = entpacke(l); await pause(); const R = entpacke(r); await pause(); const b = new AudioBuffer({ length: L.d.length, numberOfChannels: 2, sampleRate: L.rate }); b.copyToChannel(L.d, 0); b.copyToChannel(R.d, 1); fertig.set(name, b); await pause();
}
/* Beim Laden aufrufen, stueck = 'wald' oder 'hotel'. Eins nach dem anderen, damit das Spiel nicht stockt. Am Fernseher kommt die Musik nur aus dem ersten Bild */
export function komponiere(stueck) { if (globalThis.FERNBILD > 1) return null; if (!wartet.has(stueck)) wartet.set(stueck, (async () => { for (const s of ['ruhe', 'jagd', 'druck']) try { await lade(`${stueck}-${s}`); } catch (e) { console.warn(e); } })()); return wartet.get(stueck); }

let M = null;
export function an(c, stueck, ziel) { if (M || globalThis.FERNBILD > 1) return; komponiere(stueck); const g = c.createGain(); g.connect(ziel); M = { c, stueck, g, l: {}, jagdBis: 0 }; }
function schicht(name, neu) { const { c, stueck, g, l } = M; if (l[name] && !neu) return l[name]; const b = fertig.get(`${stueck}-${name}`); if (!b) return null; l[name]?.s.stop(c.currentTime + 1.5); const s = c.createBufferSource(), q = c.createGain(); s.buffer = b; s.loop = true; q.gain.value = 0; s.connect(q).connect(g); s.onended = () => q.disconnect(); s.start(); return l[name] = { s, q }; }
/* Viermal je Sekunde: x = Angst von 0 bis 1. Ist sie nah, tritt das Lied zurück, damit man die Schritte hört */
export function stimmung(x) { if (!M) return; const t = M.c.currentTime, jagt = t < M.jagdBis, zu = (n, v, z) => { const s = schicht(n); if (s) s.q.gain.setTargetAtTime(v, t, z); }; zu('ruhe', jagt ? 0 : 1 - x * 0.55, jagt ? 0.3 : 2.2); zu('druck', jagt ? 0.25 : Math.max(0, x - 0.12) ** 1.4, 0.9); if (!jagt && M.l.jagd) { zu('jagd', 0, 0.7); M.jagdAn = false; } }
/* Kommt bei einer Jagd in jedem Takt. false = noch nicht fertig, dann spielt das Spiel den einfachen Takt */
export function jagd(stark) { if (!M) return globalThis.FERNBILD > 1; const t = M.c.currentTime, s = schicht('jagd', !M.jagdAn); if (!s) return false; M.jagdAn = true; M.jagdBis = t + 1.8; s.q.gain.setTargetAtTime(Math.min(1.1, 0.35 + stark * 0.65), t, 0.08); return true; }
export function aus(z = 0.3) { if (!M) return; const { c, g, l } = M; M = null; g.gain.setTargetAtTime(0, c.currentTime, z); for (const q of Object.values(l)) try { q.s.stop(c.currentTime + z * 6); } catch { /* schon aus */ } setTimeout(() => g.disconnect(), z * 7000); }
export const laeuft = () => !!M && fertig.has(M.stueck + '-druck');
