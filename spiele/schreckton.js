/* Schreckklänge für Laidas Wald und Hotel Nachtruh. Jeder besteht aus Schichten: harter Schlag, Schrei, kreischende Streicher, Nachhall.
   Die Stimmen sind freie Aufnahmen (welt/t-*.bin, Herkunft in welt/LIZENZ.txt), der Rest entsteht hier. Beim Laden wird jeder Klang einmal fertig gerechnet
   und auf dieselbe Lautheit gebracht. Im Spiel wird nur noch abgespielt: Das ruckelt nicht und übersteuert nie. */
const RATE = 44100, LAUT = 0.55, GRENZE = 0.94, Z = (a, b) => a + Math.random() * (b - a), fertig = new Map(), stimmen = new Map();

/* Aufnahme laden: Anzahl, Rate, dann je Wert 4 Bit Unterschied zum vorigen (klein und in jedem Browser lesbar) */
const SCHRITT = Array.from({ length: 89 }, (_, i) => Math.round(7 * 1.1 ** i)), GEH = [-1, -1, -1, -1, 2, 4, 6, 8];
export function entpacke(puffer) { const d = new DataView(puffer), n = d.getUint32(0, true), rate = d.getUint32(4, true), aus = new Float32Array(n); let w = 0, k = 0; for (let i = 0; i < n; i++) { const b = d.getUint8(8 + (i >> 1)), q = i & 1 ? b >> 4 : b & 15, s = SCHRITT[k], a = (s >> 3) + (q & 4 ? s : 0) + (q & 2 ? s >> 1 : 0) + (q & 1 ? s >> 2 : 0); w = Math.max(-32768, Math.min(32767, w + (q & 8 ? -a : a))); k = Math.max(0, Math.min(88, k + GEH[q & 7])); aus[i] = w / 32768; } return { rate, d: aus }; }
const hol = n => { if (!stimmen.has(n)) stimmen.set(n, fetch(`welt/t-${n}.bin`).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).then(entpacke).catch(e => { stimmen.delete(n); throw e; })); return stimmen.get(n); };

/* Werkzeug: baut Schichten in einen OfflineAudioContext. Die Mitten sind kräftig, damit auch kleine Handylautsprecher erschrecken */
function werk(c, da) {
  const aus = c.createGain(), hall = c.createGain(), v = c.createConvolver(), n = c.createBuffer(1, RATE * 2, RATE), h = c.createBuffer(2, RATE * 1.9, RATE), a = n.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  for (let q = 0; q < 2; q++) { const d = h.getChannelData(q); let w = 0; for (let i = 0; i < d.length; i++) { w += ((Math.random() * 2 - 1) - w) * 0.55; d[i] = w * (1 - i / d.length) ** 3.4; } } v.buffer = h; hall.gain.value = 0.45; aus.connect(c.destination); aus.connect(hall).connect(v).connect(c.destination);
  const huelle = (t, d, l, auf = 0.003, halt = 0.5) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(l, t + auf); g.gain.setValueAtTime(l, t + Math.max(auf, d * halt)); g.gain.exponentialRampToValueAtTime(0.0004, t + d); return g; };
  const filter = (art, f, q = 1, g = 0) => { const b = c.createBiquadFilter(); b.type = art; b.frequency.value = f; b.Q.value = q; b.gain.value = g; return b; }, zerre = k => { const w = c.createWaveShaper(), f = new Float32Array(1025); for (let i = 0; i < 1025; i++) f[i] = Math.tanh((i / 512 - 1) * k); w.curve = f; return w; };
  const rausche = (t, d, von, bis, l, { q = 0.8, auf = 0.002, halt = 0, nach = aus } = {}) => { const s = c.createBufferSource(), b = filter('bandpass', von, q), g = huelle(t, d, l, auf, halt); s.buffer = n; s.loop = true; b.frequency.setValueAtTime(von, t); b.frequency.exponentialRampToValueAtTime(bis, t + d); s.connect(b).connect(g).connect(nach); s.start(t, Math.random()); s.stop(t + d); };
  return {
    rausche,
    /* Aufnahme abspielen. tempo ändert auch die Tonhöhe, gips = so lange klingt es dumpf wie hinter Gips, bevor es durchbricht, zerr = raue Kehle, rauh = Rasseln in Hz */
    stimme(name, t, { l = 1, tempo = 1, ab = 0, d = 9, gips = 0, zerr = 0, rauh = 0, hell = 4 } = {}) {
      const q = da[name], b = c.createBuffer(1, q.d.length, q.rate); b.copyToChannel(q.d, 0); const s = c.createBufferSource(), tief = filter('lowpass', gips ? 520 : 15000, gips ? 1.6 : 0.5), dauer = Math.min(d, (b.duration - ab) / tempo), g = huelle(t, dauer, l * (zerr ? 0.6 : 1), 0.002, 0.86); s.buffer = b; s.playbackRate.value = tempo;
      if (gips) { tief.frequency.setValueAtTime(520, t + gips - 0.03); tief.frequency.exponentialRampToValueAtTime(13000, t + gips + 0.02); }
      let e = s.connect(filter('highpass', 130, 0.7)).connect(filter('peaking', 3100, 0.8, hell)); if (zerr) e = e.connect(zerre(zerr)); if (rauh) { const m = c.createGain(), o = c.createOscillator(), w = c.createGain(); m.gain.value = 0.7; w.gain.value = 0.32; o.type = 'sawtooth'; o.frequency.setValueAtTime(rauh * 0.7, t); o.frequency.linearRampToValueAtTime(rauh * 1.25, t + dauer); o.connect(w).connect(m.gain); o.start(t); o.stop(t + dauer); e = e.connect(m); } e.connect(tief).connect(g).connect(aus); s.start(t, ab); s.stop(t + dauer + 0.02);
    },
    /* Harter Anschlag: Knall, tiefer Schlag mit Obertönen, Blech */
    schlag(t, l = 1) { const o = c.createOscillator(), g = huelle(t, 0.7, 1.1 * l, 0.001, 0.04); o.type = 'triangle'; o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(95, t + 0.08); o.frequency.exponentialRampToValueAtTime(34, t + 0.7); o.connect(zerre(3.5)).connect(g).connect(aus); o.start(t); o.stop(t + 0.7); rausche(t, 0.08, 3200, 900, 2.2 * l, { q: 0.4 }); rausche(t, 0.3, 1500, 420, 1.1 * l, { q: 0.7 }); for (const f of [317, 523, 781, 1174]) { const p = c.createOscillator(), e = huelle(t, 0.8, 0.1 * l, 0.001, 0.02); p.type = 'square'; p.frequency.value = f * Z(0.98, 1.02); p.connect(e).connect(aus); p.start(t); p.stop(t + 0.8); } },
    /* Streicher, dicht nebeneinander und schief: kurze Hiebe, jeder rutscht nach oben */
    streicher(t, n = 3, l = 1, takt = 0.21, hoch = 1) { for (let i = 0; i < n; i++) { const s = t + i * takt, d = i === n - 1 ? 0.8 : takt * 0.95, b = filter('highpass', 420, 0.7), g = huelle(s, d, 0.5 * l * (1 - i * 0.07), 0.004, i === n - 1 ? 0.12 : 0.6); b.connect(filter('peaking', 2500, 0.8, 7)).connect(zerre(2.4)).connect(g).connect(aus); for (const f of [622, 659, 1245, 1319, 1480, 1976, 2093]) { const o = c.createOscillator(), e = c.createGain(), v = c.createOscillator(), vg = c.createGain(); o.type = 'sawtooth'; e.gain.value = 0.17; o.frequency.setValueAtTime(f * hoch * 0.93, s); o.frequency.exponentialRampToValueAtTime(f * hoch * Z(1.02, 1.07), s + 0.05); o.frequency.exponentialRampToValueAtTime(f * hoch * Z(0.95, 1.1), s + d); v.frequency.value = Z(8, 14); vg.gain.value = f * 0.014; v.connect(vg).connect(o.frequency); o.connect(e).connect(b); for (const q of [o, v]) { q.start(s); q.stop(s + d); } } } },
    /* Trockenes Reißen und Knacken: Knochen, Gips */
    riss(t, d, n, l = 1) { for (let i = 0; i < n; i++) rausche(t + d * (i / n) + Z(0, d / n), Z(0.02, 0.06), Z(900, 4200), 700, l * Z(0.5, 1.2), { q: 1.6 }); },
    /* Nasses Röcheln: einzelne Stöße in der Kehle, immer schneller */
    kehle(t, d, l = 1) { let q = 0; while (q < d) { const k = q / d, f = Z(520, 760); rausche(t + q, 0.045, f, f * 0.6, l * (0.7 + k), { q: 3.2 }); rausche(t + q, 0.035, f * 3.1, f * 2, l * 0.5 * (0.7 + k), { q: 3 }); q += 0.062 - k * 0.036 + Z(0, 0.012); } }
  };
}
/* Laida: Angstschrei einer Frau. Die Stimme steht vorn, Schlag und Streicher geben nur den Anschlag */
const angst = (n, tempo, x) => [[n], 2.6, w => { w.schlag(0, 0.7); w.stimme(n, 0.008, { l: 2, tempo, ...x }); w.streicher(0, 1, 0.22); }];
/* Herr Schweig: erst dumpf hinter dem Gips, dann reißt er auf und das Brüllen kippt in ein Kreischen (tief abgespielte Menschenstimme) */
const bricht = (tier, a, frau, b, wann) => [[tier, frau, 'nass'], 2.8, w => { w.schlag(0, 1); w.riss(0, wann + 0.12, 16, 1.5); w.stimme(tier, 0.004, { l: 1.7, tempo: a, gips: wann, zerr: 2.2, rauh: 31 }); w.schlag(wann, 0.5); w.stimme(frau, wann + 0.04, { l: 1.35, tempo: b, zerr: 2, rauh: 44, hell: 7 }); w.stimme(frau, wann + 0.5, { l: 1.1, tempo: b * 1.75, zerr: 3, rauh: 57, hell: 7 }); w.stimme('nass', wann + 0.5, { l: 0.7, tempo: 0.75 }); w.streicher(0, 1, 0.25, 0.2, 0.5); }];
/* Name → [Aufnahmen, Dauer, Bauplan]. Gleicher Name mit anderer Zahl = Varianten */
const KLANG = {
  angst0: angst('frau1', 1.02), angst1: angst('frau2', 0.92), angst2: angst('frau3', 1), angst3: angst('frau4', 0.95), angst4: [['frau1', 'frau4'], 2.6, w => { w.schlag(0, 0.7); w.stimme('frau1', 0.008, { l: 2, tempo: 1.13, d: 0.42 }); w.stimme('frau4', 0.36, { l: 1.7, tempo: 1.06 }); w.streicher(0, 1, 0.22); }],
  // Erwischt: ein Schrei, ein kurzer Atemzug, dann noch einer, der sich überschlägt
  fang0: [['frau1', 'frau3', 'luft'], 3.6, w => { w.schlag(0, 0.9); w.stimme('frau1', 0.008, { l: 2, tempo: 0.97 }); w.stimme('luft', 0.8, { l: 0.5 }); w.schlag(1.02, 0.6); w.stimme('frau3', 1.02, { l: 1.9, tempo: 1.04, rauh: 52 }); w.streicher(0, 1, 0.25); w.streicher(1.02, 4, 0.4, 0.26); }],
  fang1: [['frau2', 'frau4', 'luft'], 3.6, w => { w.schlag(0, 0.9); w.stimme('frau4', 0.008, { l: 1.9, tempo: 0.9 }); w.stimme('luft', 0.92, { l: 0.5, tempo: 1.1 }); w.schlag(1.1, 0.6); w.stimme('frau2', 1.1, { l: 2, tempo: 0.98, rauh: 61 }); w.streicher(0, 1, 0.25); w.streicher(1.1, 4, 0.4, 0.26); }],
  bricht0: bricht('tier1', 0.92, 'frau4', 0.52, 0.2), bricht1: bricht('tier2', 0.8, 'frau3', 0.46, 0.26), bricht2: bricht('tier3', 0.62, 'frau2', 0.5, 0.16),
  bfang0: [['tier1', 'tier2', 'frau3', 'nass'], 3.7, w => { w.schlag(0, 1); w.stimme('tier1', 0.004, { l: 1.6, tempo: 0.8, gips: 0.5, zerr: 2.4, rauh: 27 }); w.riss(0.2, 0.5, 26, 1.7); w.schlag(0.5, 0.9); w.stimme('frau3', 0.54, { l: 1.5, tempo: 0.5, zerr: 2, rauh: 38, hell: 7 }); w.stimme('tier2', 0.6, { l: 1, tempo: 0.7, zerr: 2 }); w.stimme('nass', 1.9, { l: 1.1, tempo: 0.6 }); w.streicher(0, 1, 0.3, 0.2, 0.5); w.streicher(0.52, 5, 0.4, 0.27); }],
  // Klara schreit nur in Gedanken: hell und kurz
  kind0: [['frau2'], 2.2, w => { w.schlag(0, 0.6); w.stimme('frau2', 0.006, { l: 1.8, tempo: 1.32, rauh: 78 }); w.streicher(0, 2, 0.35, 0.24, 1.2); }],
  // Beide: etwas steht plötzlich da, etwas packt zu
  stich0: [[], 2, w => { w.schlag(0, 0.6); w.streicher(0, 4, 1.5, 0.19); w.rausche(0, 0.5, 5200, 1400, 0.9, { q: 0.5 }); }],
  packt0: [[], 1.6, w => { w.schlag(0, 0.8); w.riss(0.01, 0.3, 12, 1.9); w.rausche(0.005, 0.4, 900, 2300, 1.8, { q: 0.6 }); w.streicher(0.02, 1, 1.3, 0.2, 1.12); }]
};
/* Auf gleiche Lautheit bringen: weich verdichten, bis die lautesten 300 ms sitzen; die Spitze bleibt sicher unter Vollpegel */
function dichte(b) {
  const k = [b.getChannelData(0), b.getChannelData(1)], n = b.length, f = Math.floor(RATE * 0.3), mess = g => { let m = 0; for (let i = 0; i + f < Math.min(n, RATE * 1.8); i += 2205) { let s = 0, z = 0; for (let j = i; j < i + f; j += 5) { s += Math.tanh(k[0][j] * g) ** 2 + Math.tanh(k[1][j] * g) ** 2; z += 2; } m = Math.max(m, Math.sqrt(s / z)); } return m * GRENZE; };
  let u = 0.02, o = 30; for (let i = 0; i < 11; i++) { const m = Math.sqrt(u * o); if (mess(m) < LAUT) u = m; else o = m; } const aus = Math.floor(RATE * 0.25); for (const d of k) for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] * u) * GRENZE * Math.min(1, (n - i) / aus); return b;
}
/* Beim Laden aufrufen, namen = Klangfamilien. Geht etwas schief, fehlt der Klang und das Spiel nimmt die einfachen Töne */
export async function rechne(...namen) {
  for (const q of Object.keys(KLANG)) if (!fertig.has(q) && namen.includes(q.replace(/\d$/, ''))) try { const [wer, d, bau] = KLANG[q], da = Object.fromEntries(await Promise.all(wer.map(async n => [n, await hol(n)]))), c = new OfflineAudioContext(2, Math.floor(RATE * d), RATE); bau(werk(c, da)); fertig.set(q, dichte(await c.startRendering())); await new Promise(r => setTimeout(r)); } catch (e) { console.warn(e); }
}
/* Eine Variante, nicht zweimal hintereinander dieselbe */
const zuletzt = {}; export function variante(fam) { const l = [...fertig.keys()].filter(q => q.replace(/\d$/, '') === fam), f = l.length > 1 ? l.filter(q => q !== zuletzt[fam]) : l; return fertig.get(zuletzt[fam] = f[Math.floor(Math.random() * f.length)]); }
export const klangVon = q => fertig.get(q); // zum Messen
