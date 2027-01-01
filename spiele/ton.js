/* Kurze Töne ohne Dateien */
import * as W from './waffenton.js';
import * as G from './waldton.js';
import * as N from './hotelton.js';
import kinotoene from './kinotoene.js';
import * as H from './hasenton.js';
import bosstoene from './bosston.js';
import huepftoene from './huepfton.js';
import vogeltoene from './vogelton.js';
import { IST_FERNSEHER } from './geraet.js';
import burgentoene from './burgenton.js';
import golftoene from './golfton.js';
let ctx = null, an = true;
try { an = localStorage.getItem('dilekemre.ton') !== 'aus'; } catch { /* privater Modus */ }
export const tonAn = () => an;
export const tonUm = () => { an = !an; laut(); reicheNach(); try { localStorage.setItem('dilekemre.ton', an ? 'an' : 'aus'); } catch { /* egal */ } };
/* Ton wecken. Beim Antippen zählt für den Browser erst das Loslassen (pointerup, touchend). Nach Anruf, Sperrbildschirm oder App-Wechsel steht das iPhone auf „interrupted“,
   manchmal behauptet es auch, der Ton laufe, obwohl die Uhr steht: dann einmal aus und wieder an. „playback“ = Spieltöne kommen auch bei stummgeschaltetem iPhone, der Tonknopf der Seite gilt weiter */
let steht = 0, stand0 = -1, warWeg = false, nachholen = [];
const reicheNach = () => { if (ctx?.state !== 'running' || !an) return; const l = nachholen; nachholen = []; for (const f of l) try { f(); } catch { /* egal */ } };
function wecke() {
  try {
    if (!ctx) { try { if (navigator.audioSession && window === top) navigator.audioSession.type = 'playback'; } catch { /* kennt nicht jeder */ } ctx = new AudioContext({ latencyHint: IST_FERNSEHER ? 'playback' : 'balanced' }); /* Fernseher sind langsam: lieber etwas später als stockend */ ctx.addEventListener('statechange', reicheNach); }
    if (ctx.state !== 'running') { if (ctx.state !== 'closed') ctx.resume()?.catch?.(() => {}); stand0 = -1; return; }
    const t = performance.now(); if (ctx.currentTime !== stand0) { stand0 = ctx.currentTime; steht = t; } else if (t - steht > 700) { steht = t; ctx.suspend().then(() => ctx.resume()).catch(() => {}); }
  } catch { /* kein Ton */ }
}
for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) addEventListener(e, wecke, { capture: true, passive: true });
/* Der eine Tonausgang der Seite, auch für das geteilte Bild: Manche Fernseher lassen nur einen zu */
export const kontext = () => { if (ctx?.state !== 'running') wecke(); return ctx; };
const zurueck = () => { if (document.hidden) { warWeg = true; return; } if (ctx && warWeg) { warWeg = false; wecke(); setTimeout(wecke, 400); setTimeout(wecke, 1300); } };
document.addEventListener('visibilitychange', zurueck); addEventListener('pageshow', e => { if (e.persisted) { warWeg = true; zurueck(); } });
/* Dauerklänge (Wind, Musik) starten nur einmal. Ist der Ton da gerade aus oder noch nicht wach, kommen sie nach, sobald er läuft */
function dauer(was, f) { if (was === 'halt' || was === 'frei') nachholen = []; else if (['grundton', 'wind'].includes(was)) nachholen = [f]; }
function pieps(f, t, d, art = 'sine', l = 0.12, bis = f) {
  const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t;
  o.type = art; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, bis), s + d);
  g.gain.setValueAtTime(l, s); g.gain.exponentialRampToValueAtTime(0.001, s + d);
  o.connect(g).connect(ctx.destination); o.start(s); o.stop(s + d);
}
let puffer;
function rausch(d, f, l, t = 0) {
  if (!puffer) { puffer = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); const a = puffer.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const q = ctx.createBufferSource(), g = ctx.createGain(), b = ctx.createBiquadFilter(), s = ctx.currentTime + t;
  q.buffer = puffer; q.loop = true; b.type = 'lowpass'; b.frequency.value = f; g.gain.setValueAtTime(l, s); g.gain.exponentialRampToValueAtTime(0.001, s + d);
  q.connect(b).connect(g).connect(ctx.destination); q.start(s); q.stop(s + d);
}
/* Vogelruf: art 0 = Triller, 1 = zwei Pfiffe, 2 = Geplapper */
function vogel(t, art = 0, l = 0.07, h = 1) {
  if (art === 0) for (let i = 0; i < 7; i++) pieps((3300 + (i % 2) * 650) * h, t + i * 0.055, 0.05, 'sine', l, (4100 - (i % 2) * 500) * h);
  else if (art === 1) { pieps(2500 * h, t, 0.13, 'sine', l, 4300 * h); pieps(4200 * h, t + 0.16, 0.17, 'sine', l, 2900 * h); }
  else for (let i = 0; i < 5; i++) pieps((2600 + Math.random() * 1900) * h, t + i * 0.075, 0.055, 'triangle', l * 0.8, (2600 + Math.random() * 2300) * h);
}
const glocke = (t = 0, l = 0.12) => { for (const [f, g] of [[1180, 1], [1770, 0.5], [2790, 0.35], [3520, 0.2]]) pieps(f, t, 0.9, 'sine', l * g); }, schlag = (t, l = 0.3) => { rausch(0.08, 2200, l, t); pieps(190, t, 0.1, 'square', l * 0.28, 70); };
const knall = t => { rausch(0.7, 2200, 0.7, t); pieps(95, t, 0.95, 'sawtooth', 0.3, 22); }, akkord = (t, f, d = 0.55, a = 'sawtooth', l = 0.045) => f.forEach(q => pieps(q, t, d, a, l)), brumm = (t, d, von, bis, l = 0.16) => pieps(von, t, d, 'sawtooth', l, bis);
const T = {
  zwitschern: () => { vogel(0, Math.floor(Math.random() * 3), 0.11, 0.9 + Math.random() * 0.25); }, glocke: () => glocke(), faust: () => { rausch(0.1, 1700, 0.42); pieps(160, 0, 0.13, 'square', 0.13, 52); }, dampf: () => { rausch(0.38, 5200, 0.12); rausch(0.3, 900, 0.12, 0.06); },
  rechner: () => { [523, 784, 1047, 1568].forEach((f, i) => pieps(f, i * 0.045, 0.09, 'square', 0.055)); rausch(0.2, 3000, 0.14, 0.12); }, klapper: () => { rausch(0.05, 2600, 0.26); pieps(240, 0, 0.07, 'square', 0.1, 120); for (let i = 0; i < 3; i++) pieps(1500 + i * 420, 0.02 + i * 0.03, 0.025, 'square', 0.05); }, gebruell: () => { for (const [f, l] of [[262, 0.13], [392, 0.08], [175, 0.12]]) { pieps(f * 0.8, 0, 0.14, 'sawtooth', l * 0.7, f * 1.35); pieps(f * 1.35, 0.13, 0.42, 'sawtooth', l, f * 0.5); } rausch(0.5, 800, 0.24); },
  backen: () => { [392, 523, 659, 784, 1047].forEach((f, i) => pieps(f, i * 0.045, 0.14, 'triangle', 0.08)); rausch(0.16, 1100, 0.2, 0.05); }, ring: () => { pieps(420, 0, 0.3, 'sine', 0.13, 1100); rausch(0.24, 1800, 0.12); }, rollen: () => { rausch(0.42, 420, 0.28); for (let i = 0; i < 4; i++) pieps(210 + i * 45, i * 0.07, 0.09, 'sine', 0.13, 110); },
  glitzer: () => [1568, 2093, 2637, 3136].forEach((f, i) => pieps(f, i * 0.05, 0.3, 'sine', 0.05)), dorn: () => { for (let i = 0; i < 3; i++) { rausch(0.04, 6500, 0.18, i * 0.045); pieps(1500 - i * 260, i * 0.045, 0.06, 'triangle', 0.09, 500); } }, schuss: () => { rausch(0.16, 3800, 0.2); pieps(980, 0, 0.16, 'triangle', 0.1, 260); }, combo: () => { pieps(700, 0, 0.07, 'square', 0.08); pieps(1050, 0.06, 0.11, 'square', 0.08); },
  // Finisher: Zeiten passend zu den Szenen in spiele/brawlkino.js (Szenengrenze mal 5,5 Sekunden)
  kino_dilek: () => { // Blick 0, Schwarm 1.1, Sonnenaufgang 2.75, Sturzflug 4.2, Einschlag 4.85
    vogel(0.05, 1, 0.11); vogel(0.4, 0, 0.1); vogel(0.8, 1, 0.12, 1.15); brumm(0, 1, 90, 150, 0.08); for (let i = 0; i < 16; i++) schlag(1.12 + i * 0.1, 0.17); for (let i = 0; i < 11; i++) vogel(1.1 + i * 0.15, i % 3, 0.075, 0.85 + (i * 0.37 % 0.45));
    [294, 370, 440, 587, 740].forEach((f, i) => pieps(f, 2.78 + i * 0.16, 0.8, 'triangle', 0.09)); akkord(3.5, [294, 440, 587, 740], 0.7); vogel(2.95, 1, 0.12, 0.8); vogel(3.4, 0, 0.12); vogel(3.8, 1, 0.13, 1.1); pieps(3900, 4.18, 0.68, 'sine', 0.09, 500); rausch(0.65, 4500, 0.16, 4.2); knall(4.85); vogel(5.3, 1, 0.13); vogel(5.65, 0, 0.11, 1.1); vogel(6.05, 1, 0.09, 1.2);
  },
  kino_emre: () => { // Zigarette 0, Ring 1.16, Rauchfaust 2.75, Schlag 4.02, Mond 4.68
    [0, 0.33, 0.66].forEach(t => pieps(73, t, 0.3, 'triangle', 0.2, 70)); pieps(2300, 0.02, 0.03, 'square', 0.07); rausch(0.1, 7000, 0.16, 0.05); rausch(0.38, 6500, 0.09, 0.3); rausch(0.42, 1500, 0.15, 0.74); glocke(1.16, 0.13); glocke(1.34, 0.13); rausch(1.5, 1100, 0.07, 1.2); for (let i = 0; i < 16; i++) schlag(1.3 + i * 0.09, 0.3);
    brumm(2.75, 1.25, 55, 220, 0.17); [147, 175, 220, 262, 294].forEach((f, i) => akkord(2.8 + i * 0.22, [f, f * 1.5], 0.3, 'sawtooth', 0.06)); rausch(1.1, 1400, 0.16, 2.85); rausch(0.4, 3600, 0.2, 4.02); knall(4.42); pieps(300, 4.7, 0.36, 'sine', 0.13, 1900); knall(5.05); glocke(5.12, 0.15); glocke(5.3, 0.15); glocke(5.48, 0.15);
  },
  kino_mira: () => { // Blick 0, Rührschüssel 1.05, Tortenschlacht 2.3, Nudelholz 3.74, Hochzeitstorte 4.62
    [523, 659, 784, 1047].forEach((f, i) => pieps(f, i * 0.16, 0.5, 'sine', 0.08)); glocke(0.72, 0.09); brumm(1.05, 1.2, 130, 190, 0.09); brumm(1.05, 1.2, 65, 95, 0.12); for (let i = 0; i < 12; i++) { rausch(0.06, 900, 0.16, 1.1 + i * 0.1); pieps(420 + (i % 3) * 60, 1.12 + i * 0.1, 0.06, 'sine', 0.07, 260); }
    for (let i = 0; i < 15; i++) { rausch(0.09, 1300 + (i % 3) * 500, 0.24, 2.3 + i * 0.094); pieps(300 + (i % 4) * 90, 2.3 + i * 0.094, 0.1, 'sine', 0.12, 110); } brumm(3.74, 0.8, 50, 85, 0.22); rausch(0.8, 420, 0.22, 3.74); schlag(4.15, 0.35); pieps(700, 4.18, 0.3, 'sine', 0.1, 120);
    pieps(1700, 4.35, 0.5, 'sine', 0.09, 200); knall(4.92); akkord(5, [262, 330, 392, 523], 0.9); glocke(5.15, 0.1);
  },
  kino_leon: () => { // Blick 0, Gebrüll 1.05, Pranken 2.3, Riesenpranke 3.5, Krater 4.62
    [0, 0.2, 0.4, 0.5, 0.7, 0.9].forEach(t => { pieps(110, t, 0.16, 'sine', 0.34, 55); rausch(0.04, 900, 0.14, t); }); for (const [f, l] of [[112, 0.17], [168, 0.1], [79, 0.17]]) { pieps(f * 0.75, 1.1, 0.25, 'sawtooth', l * 0.8, f * 1.4); pieps(f * 1.4, 1.34, 0.95, 'sawtooth', l, f * 0.45); } for (const [f, l] of [[330, 0.08], [494, 0.05]]) { pieps(f * 0.8, 1.06, 0.24, 'sawtooth', l * 0.8, f * 1.3); pieps(f * 1.3, 1.29, 0.8, 'sawtooth', l, f * 0.7); } rausch(1.1, 900, 0.32, 1.15); // Löwe tief, Lina hell darüber
    for (let i = 0; i < 9; i++) { rausch(0.12, 4200, 0.3, 2.32 + i * 0.13); schlag(2.35 + i * 0.13, 0.24); }
    [147, 196, 220, 294].forEach((f, i) => akkord(3.5 + i * 0.17, [f, f * 1.26, f * 1.5], 0.4, 'sawtooth', 0.045)); pieps(900, 4.2, 0.4, 'sawtooth', 0.11, 60); knall(4.55); knall(4.75); rausch(0.9, 380, 0.4, 4.7);
  },
  kino_aylin: () => { // Blick 0, Ranken 1.05, Dornen 2.4, Riesenrose 3.63, Blütenknall 4.62
    [784, 932, 1175, 1568].forEach((f, i) => pieps(f, i * 0.16, 0.5, 'sine', 0.07)); for (let i = 0; i < 12; i++) { rausch(0.06, 1500 + i * 220, 0.16, 1.08 + i * 0.1); pieps(140 + i * 26, 1.08 + i * 0.1, 0.12, 'sawtooth', 0.06, 200 + i * 34); } for (let i = 0; i < 16; i++) { rausch(0.04, 7000, 0.2, 2.42 + i * 0.075); pieps(1900 - (i % 4) * 280, 2.42 + i * 0.075, 0.06, 'triangle', 0.08, 500); }
    [392, 466, 587, 784, 932, 1175].forEach((f, i) => pieps(f, 3.63 + i * 0.1, 0.6, 'triangle', 0.08)); akkord(4, [196, 233, 294, 392], 0.55); pieps(1400, 4.3, 0.32, 'sine', 0.1, 200); knall(4.65); [1568, 1865, 2349, 3136].forEach((f, i) => pieps(f, 4.8 + i * 0.09, 0.6, 'sine', 0.055));
  },
  kino_kaan: () => { // Hochfahren 0, Tastenhagel 1.05, Start ins All 2.48, Sturz 3.74, Absturz 4.62
    const klick = (t, l = 0.2) => { rausch(0.025, 5200, l, t); pieps(1300 + Math.random() * 900, t, 0.03, 'square', l * 0.4, 500); }; [262, 392, 523, 784].forEach((f, i) => pieps(f, 0.04 + i * 0.12, 0.5, 'triangle', 0.1)); [0.55, 0.66, 0.74, 0.8, 0.87, 0.94].forEach(t => klick(t)); pieps(180, 0.62, 0.4, 'sawtooth', 0.09, 60);
    for (let i = 0; i < 15; i++) { const t = 1.06 + i * 0.095; klick(t, 0.24); klick(t + 0.04, 0.18); schlag(t + 0.05, 0.2); if (i % 2) { pieps(660, t, 0.05, 'square', 0.05); pieps(440, t + 0.05, 0.06, 'square', 0.05); } } brumm(1.05, 1.4, 70, 110, 0.08);
    pieps(120, 2.48, 1.2, 'sawtooth', 0.11, 1300); rausch(1.2, 2600, 0.16, 2.48); [262, 330, 392, 523, 659].forEach((f, i) => akkord(2.55 + i * 0.2, [f, f * 1.5], 0.35, 'square', 0.03)); for (let i = 0; i < 9; i++) pieps(700 + (i * 7 % 5) * 330, 2.6 + i * 0.12, 0.05, 'square', 0.035);
    pieps(2200, 3.74, 0.86, 'sawtooth', 0.1, 70); rausch(0.8, 3200, 0.2, 3.78); klick(4.58, 0.4); knall(4.62); for (let i = 0; i < 12; i++) { klick(4.7 + i * 0.055, 0.14); pieps(1800 - i * 130, 4.68 + i * 0.05, 0.05, 'square', 0.05, 200); } [330, 262, 196, 131].forEach((f, i) => pieps(f, 4.95 + i * 0.14, 0.3, 'sawtooth', 0.08)); rausch(1, 1500, 0.12, 5);
  },
  legen: () => pieps(330, 0, 0.09, 'triangle', 0.2, 220), zieh: () => pieps(500, 0, 0.07, 'triangle', 0.12, 640), dran: () => { pieps(660, 0, 0.1); pieps(880, 0.09, 0.14); },
  wurf: () => { for (let i = 0; i < 4; i++) pieps(200 + Math.random() * 200, i * 0.05, 0.04, 'square', 0.05); }, schlag: () => pieps(400, 0, 0.3, 'sawtooth', 0.1, 80),
  chat: () => pieps(780, 0, 0.12, 'sine', 0.1, 980), paar: () => { pieps(520, 0, 0.1); pieps(780, 0.1, 0.16); }, wasser: () => rausch(0.25, 700, 0.2), boom: () => rausch(0.4, 1800, 0.4),
  sieg: () => [523, 659, 784, 1047].forEach((f, i) => pieps(f, i * 0.12, 0.25, 'triangle', 0.18)), verloren: () => [392, 330, 262].forEach((f, i) => pieps(f, i * 0.16, 0.25, 'triangle', 0.14)),
  muenze: () => { pieps(988, 0, 0.07, 'square', 0.04); pieps(1319, 0.07, 0.2, 'square', 0.04); },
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
/* Waffen der Arena: was = 'schuss', 'nachladen', 'halt', 'wechsel', 'treffer', 'kopf', 'aus1', 'vorbei' */
export function waffe(was, ...a) { if ((an || was === 'halt') && ctx?.state === 'running') W[was](ctx, ...a); }
Object.assign(T, kinotoene({ pieps, rausch, schlag, knall, akkord }), bosstoene({ pieps, rausch, schlag, knall }), huepftoene({ pieps, rausch, vogel }), golftoene({ pieps, rausch, vogel }), vogeltoene({ pieps, rausch, vogel }), burgentoene({ pieps, rausch, vogel }));
/* Geräusche im Hotel Nachtruh: eigene aus spiele/hotelton.js, den Rest aus dem Wald */
export function haus(was, ...a) { const f = () => (N[was] || G[was])(ctx, ...a); if (was === 'halt') dauer(was); if ((an || was === 'halt') && ctx?.state === 'running') return f(); dauer(was, f); }
/* Töne von „Hasen retten“ */
export function tier(was, ...a) { const f = () => H[was](ctx, ...a); if (was === 'halt') dauer(was); if ((an || was === 'halt') && ctx?.state === 'running') return f(); dauer(was, f); }
/* Geräusche aus dem Wald (spiele/waldton.js) */
export function grusel(was, ...a) { const f = () => G[was](ctx, ...a); if (was === 'halt') dauer(was); if ((an || was === 'halt') && ctx?.state === 'running') return f(); dauer(was, f); }
export function ton(n) { if (an && ctx?.state === 'running') T[n]?.(); }

/* ---- Musik: eigene Stücke, die im Browser entstehen, ohne Dateien. Je Takt acht Achtel.
   Episch (ep): akk = [Halbtöne über dem Grundton, Tongeschlecht] je Takt, mel = Halbtöne über dem Grundton (null = Ton klingt weiter).
   Aufbau in vier Runden: Streicher und Pauken, dann Bläser, dann mit Chor, dann ruhiger Anlauf.
   Die Arena hat ein eigenes, düsteres Stück (du), siehe duester().
   Die Übung hat ein ruhiges Stück: akk mit MIDI-Grundton, dazu bass und trom */
const _ = null;
const STUECKE = {
  schloss: { ep: 1, bpm: 136, ton: 50, akk: [[0, 'd'], [-5, 'd'], [-3, 'm'], [5, 'd'], [0, 'd'], [5, 'd'], [7, 'd'], [0, 'd']],
    mel: [[0, _, _, 4, 7, _, _, _], [11, _, 9, _, 7, _, 2, _], [9, _, _, 7, 4, _, _, _], [5, _, 9, _, 12, _, _, _], [12, _, _, 11, 7, _, 4, _], [9, _, 7, _, 5, _, 9, _], [7, _, 11, _, 14, _, _, _], [12, _, _, _, _, _, _, _]] },
  funkturm: { ep: 1, bpm: 128, ton: 45, akk: [[0, 'm'], [8, 'd'], [3, 'd'], [10, 'd'], [5, 'm'], [0, 'm'], [8, 'd'], [7, 'd']],
    mel: [[12, _, _, 7, _, _, 3, _], [8, _, _, 7, _, _, 3, _], [10, _, _, 7, _, _, 10, _], [14, _, 12, _, 10, _, _, _], [12, _, _, 8, _, _, 5, _], [7, _, _, 3, _, _, 0, _], [8, _, 10, _, 12, _, 15, _], [14, _, _, _, 11, _, _, _]] },
  tor: { ep: 1, bpm: 148, ton: 52, akk: [[0, 'm'], [8, 'd'], [3, 'd'], [10, 'd'], [0, 'm'], [8, 'd'], [10, 'd'], [0, 'm']],
    mel: [[0, _, _, _, 7, _, _, _], [8, _, 7, _, 3, _, _, _], [10, _, _, _, 7, _, 3, _], [5, _, _, _, 2, _, 3, 5], [7, _, _, _, 12, _, _, _], [15, _, 14, _, 12, _, 8, _], [14, _, 12, _, 10, _, _, _], [12, _, _, _, _, _, _, _]] },
  spree: { ep: 1, bpm: 132, ton: 43, akk: [[0, 'm'], [10, 'd'], [0, 'm'], [7, 'm'], [3, 'd'], [10, 'd'], [5, 'd'], [0, 'm']],
    mel: [[0, _, 3, _, 7, _, _, 7], [10, _, 9, _, 5, _, 2, _], [3, _, 7, _, 12, _, _, 10], [7, _, 5, _, 2, _, _, _], [10, _, 7, _, 3, _, 7, _], [5, _, 2, _, 10, _, _, _], [9, _, 12, _, 9, _, 5, _], [7, _, _, _, 0, _, _, _]] },
  muenchen: { ep: 1, bpm: 140, ton: 53, akk: [[0, 'd'], [5, 'd'], [7, 'd'], [0, 'd'], [9, 'm'], [5, 'd'], [7, 'd'], [0, 'd']],
    mel: [[0, _, 0, 4, 7, _, _, _], [9, _, 12, _, 9, _, 5, _], [7, _, 11, _, 14, _, 11, _], [12, _, _, 7, 4, _, _, _], [12, _, _, 9, 4, _, _, _], [5, _, 9, _, 12, _, 14, _], [14, _, 12, _, 11, _, 7, _], [12, _, _, _, _, _, _, _]] },
  // Hasen retten: schleichend bei den Wölfen, dann schwer und schnell bei Gundi
  hasen: { du: 1, bpm: 104, ton: 33, akk: [0, 0, 3, 1, 0, -4, -2, -1] }, gundi: { du: 1, bpm: 148, ton: 35, akk: [0, 1, 0, -2, 0, 1, 6, 5] }, gundi3: { du: 1, bpm: 172, ton: 36, akk: [0, 0, 1, 1, 0, 0, 6, 5] }, hasen2: { du: 1, bpm: 116, ton: 31, akk: [0, 0, -2, 1, 0, 3, 1, -1] }, sirto: { du: 1, bpm: 140, ton: 34, akk: [0, 0, -4, -2, 0, 3, 1, 1] }, sirto5: { du: 1, bpm: 178, ton: 34, akk: [0, 1, 0, 3, 0, 1, 6, 5] }, sirto6: { du: 1, bpm: 192, ton: 38, akk: [0, 0, 1, 0, -2, -2, 6, 1] },
  arena: { du: 1, bpm: 140, ton: 37, akk: [0, 0, -4, -2, 0, 0, 1, -2] },
  boss: { ep: 1, bpm: 158, ton: 50, akk: [[0, 'm'], [1, 'd'], [0, 'm'], [10, 'd'], [8, 'd'], [1, 'd'], [7, 'd'], [7, 'd']],
    mel: [[0, _, 0, _, 1, _, 0, _], [8, _, _, _, 5, _, 1, _], [0, _, 0, _, 3, _, 7, _], [5, _, _, _, 2, _, -2, _], [12, _, _, 8, _, _, 3, _], [13, _, _, 8, _, _, 5, _], [11, _, _, _, 7, _, _, _], [14, _, 11, _, 7, _, 2, _]] },
  // Die drei Wolfsburgen: Garten (Dreiklänge im Walzerschritt), Basar (Moll mit großer Septime), Gipfel (weit und stürmisch), Burg und Gandon
  burgen1: { bpm: 132, ton: 67, akk: [[43, 'd'], [40, 'm'], [48, 'd'], [38, 'd'], [43, 'd'], [47, 'm'], [45, 'm'], [38, 'd']], bass: [0, _, _, 7, _, 0, 7, _], trom: 'b.hsb.sh', off: 1, art: 'triangle', laut: 0.06, zupf: 'triangle',
    mel: [[7, _, 4, 7, _, 11, 9, _], [7, _, _, 4, 2, 4, _, _], [5, _, 9, 12, _, 9, 7, _], [6, _, 9, _, 2, _, _, _], [4, _, 7, 11, _, 14, 11, _], [9, _, _, 6, 4, _, 2, _], [5, 4, 2, _, 5, _, 9, _], [7, _, 6, _, 2, _, _, _]] },
  burgen2: { bpm: 112, ton: 69, akk: [[45, 'm'], [45, 'm'], [41, 'd'], [40, 'd'], [50, 'm'], [45, 'm'], [40, 'd'], [45, 'm']], bass: [0, _, 0, 7, _, 0, 7, _], trom: 'b.hbs.hh', off: 0, art: 'triangle', laut: 0.06, zupf: 'triangle',
    mel: [[0, _, 3, 2, 0, _, -1, _], [0, _, _, 7, _, 8, 7, _], [8, _, 7, 5, 3, _, 5, _], [7, _, 11, _, 8, 7, 5, _], [5, _, 8, _, 12, _, 11, 8], [7, _, 3, _, 0, _, _, _], [-1, _, 2, 5, _, 4, 2, _], [0, _, _, _, 7, _, _, _]] },
  burgen3: { ep: 1, bpm: 138, ton: 48, akk: [[0, 'm'], [3, 'd'], [10, 'd'], [5, 'm'], [8, 'd'], [3, 'd'], [2, 'm'], [7, 'd']],
    mel: [[0, _, 7, _, _, 5, 3, _], [7, _, _, _, 10, _, 7, _], [5, _, 2, _, _, 5, 10, _], [8, _, _, 7, 5, _, _, _], [12, _, _, 8, _, 7, 8, _], [10, _, 7, _, 3, _, _, _], [5, _, 9, _, _, 5, 2, _], [7, _, _, _, 11, _, _, _]] },
  burgen_burg: { du: 1, bpm: 124, ton: 36, akk: [0, 0, 3, -2, 0, 5, 1, -1] }, gandon: { du: 1, bpm: 164, ton: 32, akk: [0, 1, 0, 6, 3, 0, 1, 7] },
  // Hüpf rüber: fröhlich und leicht, damit man die Hupen noch hört
  huepf: { bpm: 118, ton: 72, akk: [[48, 'd'], [45, 'm'], [41, 'd'], [43, 'd'], [48, 'd'], [40, 'm'], [41, 'd'], [43, 'd']], bass: [0, _, 7, _, 0, _, 7, _], trom: 'b.h.s.h.', off: 1, art: 'triangle', laut: 0.055, zupf: 'triangle',
    mel: [[0, _, 4, _, 7, _, 4, _], [9, _, 7, _, 4, _, _, _], [5, _, 9, _, 12, _, 9, _], [7, _, _, 5, 2, _, _, _], [0, _, 4, _, 7, _, 12, _], [11, _, 7, _, 4, _, _, _], [5, 7, 9, _, 5, _, 2, _], [7, _, 11, _, 14, _, _, _]] },
  uebung: { bpm: 84, ton: 77, akk: [[41, 'd7'], [38, 'm7'], [43, 'm7'], [36, 'd']], bass: [0, _, _, 0, _, 7, _, _], trom: 'b.h.s.hb', art: 'sine', laut: 0.06, zupf: 'sine',
    mel: [[4, _, 7, _, _, 11, _, 9], [_, _, 4, _, 0, _, _, _], [5, _, 9, _, _, 5, 2, _], [_, -1, _, 2, _, 7, _, _]] }
};
const KLANG = { d: [0, 4, 7], m: [0, 3, 7], d7: [0, 4, 7, 11], m7: [0, 3, 7, 10] }, hz = n => 440 * 2 ** ((n - 69) / 12);
let stueck = null, uhr = 0, spur = null, hall = null, naechste = 0, stelle = 0, leise = false;
function laut() { if (spur) { const z = !an ? 0.0001 : leise ? 0.12 : 0.5, t = ctx.currentTime; spur.gain.cancelScheduledValues(t); spur.gain.setTargetAtTime(z, t, 0.08); } }
function note(f, t, d, art, l, filter) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = art; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(l, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + d); if (filter) { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = filter; o.connect(b).connect(g); } else o.connect(g); g.connect(spur); o.start(t); o.stop(t + d + 0.02); }
function tupf(t, d, f, l, hoch) { const q = ctx.createBufferSource(), g = ctx.createGain(), b = ctx.createBiquadFilter(); q.buffer = puffer; b.type = hoch ? 'highpass' : 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(l, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); q.connect(b).connect(g).connect(spur); q.start(t, Math.random() * 0.3); q.stop(t + d); }
function achtel(m, n, t, d) {
  const takt = Math.floor(n / 8), i = n % 8, [g, k] = m.akk[takt % m.akk.length], runde = Math.floor(takt / m.akk.length), z = m.trom[i];
  if (m.bass[i] != null) note(hz(g - (g > 45 ? 12 : 0) + m.bass[i]), t, d * 1.5, 'triangle', 0.17, 900);
  const kl = KLANG[k]; if (m.off ? i % 2 : i === 0 || i === 3 || i === 6) for (const q of kl) note(hz(g + 12 + q), t, m.off ? d * 0.7 : d * 2.4, m.zupf, 0.026, 1700); if (runde % 2) note(hz(g + 24 + kl[i % kl.length]), t, d * 0.9, m.zupf, 0.02, 2600);
  const v = m.mel[takt % m.mel.length][i]; if (v != null && runde % 4 !== 3) { const h = runde % 4 === 2 ? -12 : 0; note(hz(m.ton + v + h), t, d * 1.9, m.art, m.laut * (h ? 1.25 : 1), 3600); note(hz(m.ton + v + h), t + d * 1.5, d * 1.4, m.art, m.laut * 0.22, 2200); }
  if ('bB'.includes(z)) { const o = ctx.createOscillator(), q = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); q.gain.setValueAtTime(0.3, t); q.gain.exponentialRampToValueAtTime(0.0008, t + 0.16); o.connect(q).connect(spur); o.start(t); o.stop(t + 0.17); } if ('sS'.includes(z)) tupf(t, 0.13, 1900, 0.2); if ('hBS'.includes(z)) tupf(t, 0.045, 7500, 0.07, true);
}
/* ---- Orchester ---- */
function saal() { // Nachhall wie in einer großen Halle
  const n = ctx.sampleRate * 2.2, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let k = 0; k < 2; k++) { const a = b.getChannelData(k); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
  const c = ctx.createConvolver(), g = ctx.createGain(); c.buffer = b; g.gain.value = 0.5; c.connect(g).connect(spur); return c;
}
/* Mehrere leicht verstimmte Sägezähne; an = Einschwingen, weich = Filter von, bis */
function gruppe(f, t, d, l, { an: auf = 0.01, von = 600, bis = 2200, breit = 7, art = 'sawtooth', n = 2, wo = 0, raum = 0.35 }) {
  const g = ctx.createGain(), b = ctx.createBiquadFilter(), p = ctx.createStereoPanner(), r = ctx.createGain(); b.type = 'lowpass'; b.Q.value = 0.6; b.frequency.setValueAtTime(von, t); b.frequency.linearRampToValueAtTime(bis, t + auf + d * 0.25); b.frequency.linearRampToValueAtTime(von, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(l, t + auf); g.gain.setValueAtTime(l, t + Math.max(auf, d * 0.65)); g.gain.linearRampToValueAtTime(0.0001, t + d); p.pan.value = wo; r.gain.value = raum;
  for (let i = 0; i < n; i++) { const o = ctx.createOscillator(); o.type = art; o.frequency.value = f; o.detune.value = n > 1 ? (i / (n - 1) - 0.5) * 2 * breit : 0; o.connect(b); o.start(t); o.stop(t + d + 0.02); } b.connect(g).connect(p); p.connect(spur); p.connect(r).connect(hall);
}
function pauke(t, l, f = 105) { const o = ctx.createOscillator(), g = ctx.createGain(), r = ctx.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.42, t + 0.28); g.gain.setValueAtTime(l, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.5); r.gain.value = 0.4; o.connect(g); g.connect(spur); g.connect(r).connect(hall); o.start(t); o.stop(t + 0.52); tupf(t, 0.07, 420, l * 0.5); }
function becken(t, d, l, rueck) { const q = ctx.createBufferSource(), g = ctx.createGain(), b = ctx.createBiquadFilter(); q.buffer = puffer; q.loop = true; b.type = 'highpass'; b.frequency.value = 5200; if (rueck) { g.gain.setValueAtTime(0.0006, t); g.gain.exponentialRampToValueAtTime(l, t + d); } else { g.gain.setValueAtTime(l, t); g.gain.exponentialRampToValueAtTime(0.0006, t + d); } q.connect(b).connect(g).connect(spur); q.start(t); q.stop(t + d); }
const TROMMEL = [[1, 0, 0, 0.55, 0, 0, 0.8, 0.5], [1, 0, 0.5, 0.7, 0, 0.6, 0.9, 0.6], [1, 0.4, 0.6, 0.9, 0.4, 0.7, 1, 0.7], [1, 0, 0, 0, 0.6, 0, 0, 0]];
function episch(m, n, t, d) {
  const takt = Math.floor(n / 8), i = n % 8, L = m.akk.length, T = takt % L, runde = Math.floor(takt / L) % 4, [g, k] = m.akk[T], kl = KLANG[k], G = m.ton + g - (g > 6 ? 12 : 0), ruhig = runde === 3, voll = runde === 2;
  // Streicher: laufende Sechzehntel
  const muster = [0, 7, 12, 7, 12 + kl[1], 12, 7, 12]; for (const h of [0, 1]) { const q = muster[(i * 2 + h) % 8]; gruppe(hz(G + 12 + q), t + h * d / 2, d * 0.42, (h ? 0.032 : i % 4 ? 0.042 : 0.058) * (ruhig ? 0.7 : 1), { von: 900, bis: voll ? 3400 : 2300, wo: -0.35, raum: 0.2 }); }
  // Tiefe Streicher und Blechstoß
  if (i === 0) { gruppe(hz(G - 12), t, d * 7.8, 0.12, { an: 0.03, von: 240, bis: 520, raum: 0.15 }); note(hz(G - 12), t, d * 7.6, 'sine', 0.16); if (!ruhig && T % 2 === 0) for (const q of [0, 7, 12]) gruppe(hz(G + q), t, d * 3.6, 0.05, { an: 0.05, von: 260, bis: 2100, n: 3, breit: 11, wo: 0.25, raum: 0.6 }); }
  // Melodie: Hörner, in der vollen Runde auch Trompeten eine Oktave höher
  const v = m.mel[T][i]; if (v != null && runde) { let x = i + 1; while (x < 8 && m.mel[T][x] == null) x++; const D = d * (x - i) * 0.98, f = hz(m.ton + 12 + v); if (ruhig) gruppe(f, t, D, 0.06, { an: 0.07, von: 700, bis: 1300, art: 'triangle', raum: 0.9 }); else { gruppe(f, t, D, 0.085, { an: 0.035, von: 700, bis: 2300, n: 3, breit: 9, wo: 0.12, raum: 0.6 }); if (voll) gruppe(f * 2, t, D, 0.036, { an: 0.025, von: 1400, bis: 4600, breit: 6, wo: -0.15, raum: 0.6 }); } }
  // Chor
  if (i === 0 && (voll || ruhig)) for (const [j, q] of kl.entries()) gruppe(hz(G + 24 + q), t, d * 8.2, 0.03, { an: d * 1.4, von: 700, bis: 1250, n: 3, breit: 16, wo: j * 0.5 - 0.5, raum: 1 });
  // Schlagwerk
  const l = TROMMEL[runde][i]; if (l) pauke(t, 0.34 * l, i % 3 ? 120 : 92); if (!ruhig && runde && (i === 2 || i === 6)) tupf(t, 0.16, 1700, 0.13); if (!ruhig && i % 2) tupf(t, 0.04, 8000, 0.035, true);
  if (n % (L * 8) === 0 && takt) becken(t, 2.2, 0.13); if (T === L - 1 && i === 0) becken(t, d * 8, ruhig ? 0.1 : 0.05, true);
  if (T === L - 1 && i >= 4) for (const h of [0, 0.5]) pauke(t + h * d, 0.1 + (i - 4 + h) * 0.055, 135); // Wirbel in die nächste Runde
}
/* ---- Arena: düster und treibend, wie in modernen Shootern. Verzerrter Bass in Sechzehnteln, der sich bei jeder Bassdrum duckt,
   schwere Schläge im halben Tempo, tiefe Gitarren, Alarmton, Metall. Vier Runden zu acht Takten: Anspannung, Angriff, volle Kraft, Stille vor dem Sturm ---- */
function maschine() {
  const w = ctx.createWaveShaper(), k = new Float32Array(1024), f = ctx.createBiquadFilter(), p = ctx.createGain(), e = ctx.createGain(), l = ctx.createGain(); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; k[i] = Math.tanh(x * 7) * 0.9; }
  w.curve = k; f.type = 'lowpass'; f.frequency.value = 420; f.Q.value = 5; e.gain.value = 0.34; e.connect(w).connect(f).connect(p).connect(l).connect(spur); l.gain.value = 0.26; return { rein: e, filter: f, pump: p };
}
const BASS = ['x..x..x.x..x..xx', 'x.x..xx.x.x..x.x', 'xx.xx.xxx.xx.x.x', 'x...............'], KICK = ['x.........x.....', 'x......x..x.....', 'x..x..x...x..x..', 'x...............'], HUT = ['..x...x...x...x.', 'x.x.x.x.x.x.x.xx', 'xxx.xxx.xxx.xxxx', '................'];
function duester(m, n, t, d) {
  const takt = Math.floor(n / 8), T = takt % 8, runde = Math.floor(takt / 8) % 4, G = m.ton + m.akk[T], M = hall.m ||= maschine(), still = runde === 3, voll = runde === 2, d2 = d / 2;
  for (const h of [0, 1]) { const s = (n % 8) * 2 + h, z = t + h * d2;
    if (KICK[runde][s] === 'x') { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(165, z); o.frequency.exponentialRampToValueAtTime(38, z + 0.11); g.gain.setValueAtTime(0.4, z); g.gain.exponentialRampToValueAtTime(0.0008, z + 0.36); o.connect(g).connect(spur); o.start(z); o.stop(z + 0.37); tupf(z, 0.02, 3200, 0.22); M.pump.gain.cancelScheduledValues(z); M.pump.gain.setValueAtTime(0.12, z); M.pump.gain.linearRampToValueAtTime(1, z + 0.17); }
    if (BASS[runde][s] === 'x') { const hoch = s % 8 === 6 ? 12 : s === 15 ? 7 : 0, dauer = still ? d * 7.5 : d2 * 0.92; for (const v of [-9, 9]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = hz(G + hoch); o.detune.value = v; g.gain.setValueAtTime(0.5, z); g.gain.setValueAtTime(0.5, z + dauer * 0.8); g.gain.linearRampToValueAtTime(0.0001, z + dauer); o.connect(g).connect(M.rein); o.start(z); o.stop(z + dauer + 0.01); } note(hz(G), z, dauer, 'sine', still ? 0.09 : 0.06); M.filter.frequency.setValueAtTime(still ? 200 : [340, 620, 900][runde] * (1 + (s % 4) * 0.22 + T * 0.05), z); if (still) M.filter.frequency.linearRampToValueAtTime(1500, z + dauer); }
    if (HUT[runde][s] === 'x') tupf(z, s % 4 === 2 ? 0.09 : 0.025, 9000, s % 4 === 2 ? 0.05 : 0.032, true);
    if (runde && !still && s === 8) { tupf(z, 0.24, 1500, 0.34); tupf(z, 0.09, 4200, 0.2, true); note(182, z, 0.13, 'triangle', 0.26); note(118, z, 0.18, 'sine', 0.2); const q = ctx.createBufferSource(), g = ctx.createGain(); q.buffer = puffer; g.gain.setValueAtTime(0.1, z); g.gain.exponentialRampToValueAtTime(0.0008, z + 0.08); q.connect(g).connect(hall); q.start(z); q.stop(z + 0.08); }
    if (voll && (s === 7 || s === 11) && T % 2) tupf(z, 0.07, 2100, 0.12); // Geisterschläge
    if (!still && (s === 5 || s === 13) && T % 2 === runde % 2) for (const f of [2310, 3470, 5120]) gruppe(f, z, 0.07, 0.012, { von: 6000, bis: 6000, art: 'square', n: 1, wo: s === 5 ? 0.6 : -0.6, raum: 0.9 }); // Metall
    if (runde === 1 && s % 4 === 0 || voll && 'x..x..x...x.x...'[s] === 'x') for (const q of [12, 19]) gruppe(hz(G + q), z, voll ? d2 * 2.2 : d * 1.6, 0.05, { an: 0.004, von: 420, bis: 2000, n: 2, breit: 14, wo: q === 19 ? 0.45 : -0.45, raum: 0.12 }); // tiefe Gitarren
    if (still && s % 4 === 0) { const f = [12, 24, 27, 31, 24, 32, 31, 27][(T * 4 + s / 4) % 8]; note(hz(m.ton + f + 12), z, d * 3, 'triangle', 0.075); note(hz(m.ton + f + 24), z, d * 1.6, 'sine', 0.03); } // einsames Klavier
    if (!still && 'x.x.xx.x'[s % 8] === 'x') gruppe(hz(m.ton + 36 + [0, 0, 1, 0, 3, 0, 1, -2][(s + T) % 8]), z, d2 * 0.7, runde ? 0.018 : 0.026, { von: 700 + T * 160, bis: 1500 + T * 260, art: 'square', n: 1, wo: s % 2 ? 0.5 : -0.5, raum: 0.35 }); // tickende Spannung
  }
  const i = n % 8;
  if (i === 0 && T % 4 === 0) { for (const q of [0, 12, 13]) gruppe(hz(G + q), t, d * 7, q === 13 ? 0.03 : 0.085, { an: 0.03, von: 130, bis: 1100, n: 3, breit: 24, raum: 0.9 }); } // Donnerhorn
  if (voll && i === 0) gruppe(hz(m.ton + 36 + [0, 3, 1, -2, 0, 7, 8, 6][T]), t, d * 7.6, 0.05, { an: 0.05, von: 900, bis: 3000, n: 3, breit: 18, wo: 0.1, raum: 0.8 }); // Alarm-Melodie
  if (runde && i === 0) for (const q of [24, 27, 31]) gruppe(hz(G + q), t, d * 8.1, 0.016, { an: d * 2, von: 500, bis: 950, n: 2, breit: 15, raum: 1 });
  if (T === 0 && i === 0 && takt) { becken(t, 1.8, 0.12); pauke(t, 0.5, 80); } if (T === 7 && i === 0) becken(t, d * 8, still ? 0.16 : 0.07, true);
  if (T === 7 && i >= 4 && still) for (const h of [0, 0.5]) tupf(t + h * d, 0.08, 1700, 0.06 + (i - 4 + h) * 0.05);
}
function weiter() { // plant immer ein kurzes Stück voraus
  if (!stueck || !ctx || ctx.state !== 'running') return; if (!spur) { if (!puffer) rausch(0.01, 100, 0.0001); spur = ctx.createGain(); spur.gain.value = 0.0001; const k = ctx.createDynamicsCompressor(); k.threshold.value = -20; k.ratio.value = 5; k.attack.value = 0.006; k.release.value = 0.2; spur.connect(k).connect(ctx.destination); hall = STUECKE[stueck].ep || STUECKE[stueck].du ? saal() : null; laut(); }
  const m = STUECKE[stueck], d = 30 / m.bpm; if (naechste < ctx.currentTime) naechste = ctx.currentTime + 0.05; if (document.hidden || !an) return;
  while (naechste < ctx.currentTime + 0.6) { (m.du ? duester : m.ep ? episch : achtel)(m, stelle++, naechste, d); naechste += d; }
}
/* Startet das Stück der Bühne, wechselt es oder stoppt mit null. Ohne Fingertipp wartet es, bis der Browser Ton erlaubt */
export function musik(id) {
  if (globalThis.FERNBILD > 1) return; // geteiltes Bild am Fernseher: Musik kommt nur aus dem ersten
  const neu = STUECKE[id] ? id : null; if (neu === stueck) return; clearInterval(uhr); uhr = 0; stueck = neu; stelle = 0; naechste = 0; leise = false;
  if (spur) { const g = spur, t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.0001, t, 0.1); spur = hall = null; const o = ctx.createOscillator(); o.onended = () => g.disconnect(); o.start(t); o.stop(t + 0.8); }
  if (stueck) { uhr = setInterval(weiter, 90); weiter(); }
}
export const musikLeise = x => { leise = !!x; laut(); };
