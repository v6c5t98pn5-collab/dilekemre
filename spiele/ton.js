/* Kurze Töne ohne Dateien */
let ctx = null, an = true;
try { an = localStorage.getItem('dilekemre.ton') !== 'aus'; } catch { /* privater Modus */ }
export const tonAn = () => an;
export const tonUm = () => { an = !an; try { localStorage.setItem('dilekemre.ton', an ? 'an' : 'aus'); } catch { /* egal */ } };
addEventListener('pointerdown', () => { try { ctx ||= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); } catch { /* kein Ton */ } }, { capture: true });
function pieps(f, t, d, art = 'sine', l = 0.12, bis = f) {
  const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t;
  o.type = art; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, bis), s + d);
  g.gain.setValueAtTime(l, s); g.gain.exponentialRampToValueAtTime(0.001, s + d);
  o.connect(g).connect(ctx.destination); o.start(s); o.stop(s + d);
}
let puffer;
function rausch(d, f, l) {
  if (!puffer) { puffer = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); const a = puffer.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const q = ctx.createBufferSource(), g = ctx.createGain(), b = ctx.createBiquadFilter(), s = ctx.currentTime;
  q.buffer = puffer; b.type = 'lowpass'; b.frequency.value = f; g.gain.setValueAtTime(l, s); g.gain.exponentialRampToValueAtTime(0.001, s + d);
  q.connect(b).connect(g).connect(ctx.destination); q.start(s); q.stop(s + d);
}
const T = {
  legen: () => pieps(330, 0, 0.09, 'triangle', 0.2, 220), zieh: () => pieps(500, 0, 0.07, 'triangle', 0.12, 640), dran: () => { pieps(660, 0, 0.1); pieps(880, 0.09, 0.14); },
  wurf: () => { for (let i = 0; i < 4; i++) pieps(200 + Math.random() * 200, i * 0.05, 0.04, 'square', 0.05); }, schlag: () => pieps(400, 0, 0.3, 'sawtooth', 0.1, 80),
  chat: () => pieps(780, 0, 0.12, 'sine', 0.1, 980), paar: () => { pieps(520, 0, 0.1); pieps(780, 0.1, 0.16); }, wasser: () => rausch(0.25, 700, 0.2), boom: () => rausch(0.4, 1800, 0.4),
  sieg: () => [523, 659, 784, 1047].forEach((f, i) => pieps(f, i * 0.12, 0.25, 'triangle', 0.18)), verloren: () => [392, 330, 262].forEach((f, i) => pieps(f, i * 0.16, 0.25, 'triangle', 0.14)),
  flatter: () => pieps(420, 0, 0.09, 'sine', 0.1, 700), tor: () => pieps(900, 0, 0.1, 'sine', 0.1, 1300),
  w0: () => { pieps(900, 0, 0.08, 'square', 0.05, 200); rausch(0.06, 3000, 0.12); }, w1: () => rausch(0.28, 1500, 0.4), w2: () => { rausch(0.35, 2600, 0.35); pieps(300, 0, 0.25, 'sawtooth', 0.1, 50); },
  tasten: () => { for (let i = 0; i < 5; i++) pieps(900 + Math.random() * 1400, i * 0.025, 0.03, 'square', 0.04); rausch(0.12, 2500, 0.16); }, schwung: () => rausch(0.22, 900, 0.25), warnung: () => { pieps(440, 0, 0.14, 'square', 0.07); pieps(330, 0.16, 0.18, 'square', 0.07); },
  klatsch: () => { rausch(0.09, 2400, 0.32); pieps(210, 0, 0.09, 'square', 0.09, 90); }, wumms: () => { rausch(0.26, 1100, 0.5); pieps(130, 0, 0.26, 'sawtooth', 0.2, 36); }, zisch: () => rausch(0.13, 5200, 0.12), hopp: () => pieps(260, 0, 0.1, 'sine', 0.09, 520),
  schrei: () => { pieps(1500, 0, 0.16, 'sawtooth', 0.05, 2300); pieps(2100, 0.1, 0.2, 'sawtooth', 0.045, 1100); }, explosion: () => { rausch(0.5, 1500, 0.6); pieps(110, 0, 0.6, 'sawtooth', 0.26, 24); pieps(900, 0, 0.4, 'square', 0.05, 80); },
  kino: () => { // passend zu den fünf Bildern des Finishers
    pieps(70, 0, 1, 'sawtooth', 0.16, 140); pieps(1800, 0.5, 0.45, 'sine', 0.09, 2600);
    for (let i = 0; i < 19; i++) setTimeout(() => { if (an) { rausch(0.08, 1500 + Math.random() * 2500, 0.32); pieps(180 + Math.random() * 160, 0, 0.08, 'square', 0.08, 80); } }, 1100 + i * 92);
    [196, 247, 294, 392, 494, 587].forEach((f, i) => pieps(f, 2.9 + i * 0.18, 0.55, 'sawtooth', 0.055)); pieps(1300, 3.3, 0.7, 'sawtooth', 0.05, 2400); pieps(1700, 4.15, 0.7, 'sawtooth', 0.1, 110);
    setTimeout(() => { if (an) { rausch(0.5, 2200, 0.75); pieps(95, 0, 0.9, 'sawtooth', 0.3, 22); } }, 4850);
  },
  fern: () => rausch(0.1, 900, 0.12), hit: () => pieps(1300, 0, 0.05, 'square', 0.06), aua: () => pieps(180, 0, 0.14, 'sawtooth', 0.12, 90), laden: () => { pieps(300, 0, 0.04, 'square', 0.05); pieps(420, 0.12, 0.04, 'square', 0.05); }, herz: () => { pieps(600, 0, 0.1); pieps(900, 0.08, 0.15); }
};
export function ton(n) { if (an && ctx?.state === 'running') T[n]?.(); }
