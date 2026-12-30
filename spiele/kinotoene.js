/* Töne der Finisher 1 und 2 im Federkampf. Zeiten in Sekunden ab Beginn, passend zu den Szenengrenzen (Anteil x 5,5) in brawlkino-1.js und brawlkino-2.js.
   Die Hilfen kommen aus ton.js: pieps(f, t, d, art, l, bis), rausch(d, f, l, t), schlag(t, l), knall(t), akkord(t, noten, d, art, l) */
export default ({ pieps, rausch, schlag, knall, akkord }) => {
  const mal = (n, f) => { for (let i = 0; i < n; i++) f(i); };
  const triller = (t, h = 1, l = 0.05) => mal(7, i => pieps((3300 + (i % 2) * 650) * h, t + i * 0.055, 0.05, 'sine', l, (4100 - (i % 2) * 500) * h));
  const pfiff = (t, h = 1, l = 0.07) => { pieps(2500 * h, t, 0.13, 'sine', l, 4300 * h); pieps(4200 * h, t + 0.16, 0.17, 'sine', l, 2900 * h); };
  const wusch = (t, d = 0.4, f = 1400, l = 0.14) => rausch(d, f, l, t);
  const lauf = (t, noten, s = 0.08, art = 'triangle', l = 0.08) => noten.forEach((f, i) => pieps(f, t + i * s, s * 1.8, art, l));
  const bumm = (t, l = 0.4) => { schlag(t, l); pieps(120, t, 0.35, 'sine', 0.2, 38); };
  const gebruell = (t, d = 0.8, l = 0.14) => { pieps(420, t, d, 'sawtooth', l * 0.75, 210); pieps(315, t, d, 'square', l * 0.4, 158); pieps(143, t, d, 'sawtooth', l * 0.4, 60); rausch(d, 900, l, t); }; // Linas helle Stimme, darunter der Löwe
  const glocke = (t, f = 1050, l = 0.12) => [1, 2.01, 2.76, 4.1].forEach((m, i) => pieps(f * m, t, 0.85 / (i + 1), 'sine', l / (i + 1)));
  const blitz = (t, l = 0.16) => { rausch(0.12, 5200, l, t); pieps(1900, t, 0.14, 'sawtooth', 0.06, 180); };
  const schluss = (t, noten, art) => { knall(t); akkord(t + 0.05, noten, 0.9, art, 0.05); };
  const jubel = t => mal(3, i => rausch(0.5, 1500 + i * 500, 0.06, t + i * 0.28));
  return {
    kino_dilek_1: () => { // Pfiff 0, Tiefflug 1.1, Volleyball 2.48, Uhr 3.63, Kuckuck 4.51
      pfiff(0.05); pfiff(0.45, 1.1); wusch(0.55, 0.5, 700, 0.16); bumm(0.8, 0.25);
      lauf(1.15, [523, 659, 784, 1047, 784, 988, 1175, 1319], 0.13, 'triangle', 0.09); triller(1.4); triller(1.95, 1.15); wusch(1.1, 1.2, 1100, 0.07);
      mal(9, i => { schlag(2.5 + i * 0.128, 0.2); pieps(700 + i * 90, 2.5 + i * 0.128, 0.09, 'square', 0.05, 1200 + i * 90); }); triller(2.9, 1.2);
      pieps(1400, 3.63, 0.85, 'sine', 0.09, 260); mal(6, i => pieps(i % 2 ? 900 : 1200, 3.66 + i * 0.14, 0.03, 'square', 0.06)); pfiff(3.8, 0.9);
      schluss(4.51, [262, 330, 392, 523], 'triangle'); mal(3, i => { pieps(784, 4.6 + i * 0.3, 0.11, 'sine', 0.13); pieps(622, 4.73 + i * 0.3, 0.14, 'sine', 0.13); }); triller(4.95, 1.1);
    },
    kino_dilek_2: () => { // Feder 0, Mandala 1.21, Phönix 2.53, Flügelschlag 3.96, Regenbogen 4.73
      lauf(0.05, [1568, 1319, 1175, 988, 784, 659], 0.17, 'sine', 0.07); pfiff(0.5, 1.2, 0.04);
      mal(12, i => pieps([523, 659, 784, 988][i % 4] * (1 + (i / 4 | 0) * 0.5), 1.22 + i * 0.1, 0.2, 'sine', 0.06)); triller(1.6, 1.1); triller(2.1, 1.3);
      akkord(2.55, [220, 330, 440, 554], 1.3, 'sawtooth', 0.05); pieps(900, 2.6, 0.9, 'triangle', 0.11, 2600); pieps(2600, 3.3, 0.5, 'triangle', 0.09, 1300); mal(3, i => wusch(2.7 + i * 0.4, 0.3, 600, 0.12)); triller(3.2);
      wusch(3.96, 0.7, 900, 0.26); bumm(4.25, 0.45); mal(4, i => triller(4 + i * 0.16, 0.9 + i * 0.12, 0.035));
      schluss(4.73, [330, 415, 494, 659], 'triangle'); lauf(4.8, [659, 831, 988, 1319, 1661, 1976], 0.07, 'sine', 0.07); pfiff(5.1);
    },
    kino_emre_1: () => { // Schwarzweiß 0, Kippenregen 1.1, Countdown 2.31, Flug 3.52, Feuerwerk 4.57
      rausch(0.9, 3500, 0.03, 0); pieps(110, 0.05, 0.4, 'triangle', 0.13); pieps(98, 0.3, 0.3, 'triangle', 0.13); pieps(2600, 0.5, 0.03, 'square', 0.09); wusch(0.52, 0.4, 2200, 0.1);
      mal(9, i => { wusch(1.1 + i * 0.13, 0.12, 1800, 0.12); schlag(1.17 + i * 0.13, 0.26); });
      mal(3, i => pieps(660, 2.34 + i * 0.28, 0.12, 'square', 0.09)); bumm(3.18, 0.5); rausch(0.4, 500, 0.25, 3.2);
      rausch(1, 800, 0.2, 3.52); pieps(180, 3.52, 1, 'sawtooth', 0.08, 1100); pieps(900, 3.7, 0.8, 'sine', 0.06, 2300);
      schluss(4.57, [196, 247, 294, 392]); [4.75, 4.86, 5].forEach(t => { schlag(t, 0.3); mal(5, i => rausch(0.04, 6000, 0.07, t + 0.08 + i * 0.05)); });
    },
    kino_emre_2: () => { // Handschuhe 0, Klatschen 1.1, Ausholen 2.31, Skala 3.52, Glocke 4.57
      wusch(0.05, 0.45, 700, 0.12); knall(0.5); glocke(0.52, 700, 0.07);
      mal(7, i => { schlag(1.13 + i * 0.173, 0.36); rausch(0.07, 2600, 0.18, 1.17 + i * 0.173); }); mal(8, i => pieps([523, 659, 784, 659][i % 4], 1.12 + i * 0.15, 0.11, 'square', 0.03));
      pieps(110, 2.33, 0.85, 'sawtooth', 0.08, 330); mal(7, i => schlag(2.4 + i * 0.1, 0.08 + i * 0.02)); wusch(3.18, 0.3, 1200, 0.25); bumm(3.45, 0.6);
      mal(12, i => pieps(330 * 2 ** (i / 6), 3.54 + i * 0.08, 0.08, 'square', 0.07)); pieps(300, 3.52, 1, 'sine', 0.08, 2400);
      knall(4.57); mal(3, i => glocke(4.58 + i * 0.26, 1050, 0.13)); jubel(4.7); akkord(4.62, [262, 330, 392, 523], 0.8, 'square', 0.025);
    },
    kino_mira_1: () => { // Balance 0, Ringe 1.16, Bälle 2.37, Gummiband 3.47, Stille und Knall 4.57/4.77
      lauf(0.05, [523, 659, 784], 0.22, 'sine', 0.07); rausch(0.5, 1800, 0.06, 0.05); rausch(0.35, 900, 0.07, 0.62); pieps(300, 0.7, 0.3, 'sine', 0.08, 420);
      mal(6, i => { wusch(1.18 + i * 0.133, 0.16, 1500, 0.1); pieps(500 + i * 90, 1.3 + i * 0.133, 0.12, 'square', 0.05, 260); schlag(1.32 + i * 0.133, 0.22); });
      mal(11, i => { pieps(150 + (i % 2) * 40, 2.38 + i * 0.1, 0.13, 'sine', 0.2, 420); schlag(2.4 + i * 0.1, 0.16); });
      pieps(110, 3.47, 1.05, 'sawtooth', 0.07, 520); pieps(220, 3.47, 1.05, 'sine', 0.1, 1040); mal(7, i => rausch(0.05, 2600, 0.07, 3.55 + i * 0.14 - i * i * 0.004));
      pieps(1319, 4.6, 0.14, 'sine', 0.05); pieps(900, 4.76, 0.3, 'square', 0.09, 90); schluss(4.78, [262, 330, 392, 523]); lauf(4.95, [784, 988, 1175, 1568], 0.08, 'sine', 0.06);
    },
    kino_mira_2: () => { // Gipfel 0, Lawine 1.16, Ofen 2.48, Zuckerguss 3.58 (Platsch 4.19), Riesenmuffin 4.57
      lauf(0.05, [784, 988, 1175, 988], 0.13, 'triangle', 0.07); pieps(1500, 0.55, 0.5, 'sine', 0.09, 300);
      rausch(1.3, 380, 0.32, 1.16); pieps(55, 1.2, 1.2, 'sine', 0.24, 90); mal(13, i => { schlag(1.2 + i * 0.095, 0.18); pieps(260 + (i * 137 % 300), 1.2 + i * 0.095, 0.09, 'sine', 0.09, 130); });
      rausch(1.05, 700, 0.18, 2.48); pieps(120, 2.48, 1, 'sawtooth', 0.05, 380); mal(9, i => pieps(1900, 2.5 + i * 0.11, 0.03, 'square', 0.05)); glocke(3.44, 1568, 0.12);
      pieps(700, 3.58, 0.6, 'sine', 0.1, 160); rausch(0.6, 600, 0.17, 3.58); bumm(4.19, 0.4); rausch(0.25, 1100, 0.22, 4.19); mal(7, i => pieps(2400 + i * 260, 4.25 + i * 0.045, 0.06, 'triangle', 0.05));
      schluss(4.57, [294, 370, 440, 587], 'triangle'); mal(9, i => pieps(1800 + (i * 733 % 2200), 4.6 + i * 0.055, 0.07, 'triangle', 0.05)); jubel(4.7);
    },
    kino_leon_1: () => { // Stampfen 0 (0.38), Augenstrahlen 1.16, Königinnensprung 2.42, Goldbiss 3.47 (4.05), Statue 4.46
      pieps(82, 0, 0.4, 'triangle', 0.15); bumm(0.38, 0.5); gebruell(0.45, 0.65, 0.12); pieps(1320, 0.55, 0.15, 'sine', 0.06); pieps(1568, 0.75, 0.15, 'sine', 0.06);
      mal(6, i => { pieps(i % 2 ? 1500 : 1150, 1.17 + i * 0.208, 0.16, 'sawtooth', 0.07, 320); schlag(1.18 + i * 0.208, 0.25); });
      wusch(2.42, 0.6, 800, 0.2); akkord(2.5, [196, 294, 392, 494], 0.9, 'sawtooth', 0.05); gebruell(2.7, 0.7, 0.13);
      pieps(300, 3.47, 0.55, 'sawtooth', 0.07, 900); knall(4.05); glocke(4.06, 620, 0.15);
      wusch(4.46, 0.25, 900, 0.1); schluss(4.62, [196, 247, 294, 392]); lauf(4.8, [1568, 1976, 2349, 3136], 0.09, 'sine', 0.06);
    },
    kino_leon_2: () => { // Mikro 0, Schrei 1.05, Trampolin 2.31, Stagediving 3.41, Zugabe 4.51
      pieps(2300, 0.1, 0.25, 'sine', 0.04, 2700); schlag(0.12, 0.12); schlag(0.27, 0.12); rausch(0.5, 1700, 0.08, 0.5);
      gebruell(1.05, 1.15, 0.17); mal(6, i => schlag(1.06 + i * 0.2, 0.28)); akkord(1.05, [98, 147, 196], 1.1, 'sawtooth', 0.055);
      mal(6, i => { const t = 2.31 + i * 0.183; if (i % 3 === 1) rausch(0.11, 3200, 0.22, t); else bumm(t, 0.4); pieps([392, 494, 587, 784, 587, 988][i], t, 0.13, 'square', 0.055); });
      mal(8, i => { schlag(3.42 + i * 0.135, 0.18); pieps([196, 196, 233, 262][i % 4], 3.42 + i * 0.135, 0.11, 'sawtooth', 0.06); }); jubel(3.5);
      schluss(4.51, [196, 294, 392, 588]); schlag(4.66, 0.4); gebruell(4.75, 0.5, 0.08); jubel(4.7);
    },
    kino_aylin_1: () => { // Vorhang 0, Tango 1.1, Rosensäule 2.37, Fenster 3.58, Splitter 4.51
      rausch(0.6, 700, 0.08, 0); pieps(440, 0.15, 0.3, 'triangle', 0.09); pieps(415, 0.45, 0.2, 'triangle', 0.09); pieps(440, 0.65, 0.35, 'triangle', 0.1);
      [220, 220, 220, 208, 220].forEach((f, i) => akkord(1.12 + i * 0.24, [f, f * 1.2, f * 1.5], 0.13, 'sawtooth', 0.05)); lauf(1.15, [880, 831, 880, 1047, 988, 880, 831, 659], 0.14, 'triangle', 0.07);
      pieps(110, 2.37, 1.1, 'sawtooth', 0.09, 440); rausch(1.1, 900, 0.12, 2.37); lauf(2.45, [440, 523, 659, 880, 1047, 1319], 0.16, 'triangle', 0.07);
      pieps(1700, 3.58, 0.85, 'sine', 0.08, 300); mal(5, i => schlag(3.62 + i * 0.16, 0.12 + i * 0.03)); rausch(0.1, 5000, 0.16, 4.38);
      schluss(4.51, [220, 262, 330, 440]); mal(12, i => pieps(2600 + (i * 811 % 2600), 4.54 + i * 0.05, 0.08, 'triangle', 0.045)); jubel(4.85);
    },
    kino_aylin_2: () => { // Gießen 0, Happs 1.21 (1.92), Kauen 2.42, Ausspucken 3.58, Topf 4.51
      lauf(0.02, [784, 659, 784, 1047], 0.13, 'sine', 0.07); rausch(0.6, 4200, 0.04, 0.05); pieps(70, 0.6, 0.55, 'sawtooth', 0.12, 130); pieps(300, 0.7, 0.4, 'sine', 0.08, 900);
      pieps(90, 1.21, 0.7, 'sawtooth', 0.1, 260); wusch(1.6, 0.3, 1000, 0.16); knall(1.92); pieps(500, 1.93, 0.12, 'square', 0.08, 120);
      mal(7, i => { rausch(0.07, 1500, 0.16, 2.44 + i * 0.145); pieps(150 + (i % 2) * 50, 2.44 + i * 0.145, 0.08, 'square', 0.07, 90); }); pieps(330, 3.4, 0.18, 'sawtooth', 0.07, 140);
      schlag(3.58, 0.3); rausch(0.2, 2600, 0.2, 3.58); pieps(500, 3.6, 0.42, 'sine', 0.1, 1700); pieps(1700, 4.02, 0.45, 'sine', 0.1, 350);
      schluss(4.62, [262, 330, 392, 523], 'triangle'); lauf(4.8, [523, 659, 784, 1047, 1319], 0.09, 'sine', 0.08);
    },
    kino_kaan_1: () => { // Akku leer 0, Aufladen 0.58, Steilflug 1.16, Laptophagel 2.26, Käfig 3.41, Bluescreen 4.51
      pieps(880, 0.02, 0.1, 'square', 0.06); pieps(660, 0.16, 0.1, 'square', 0.06); pieps(440, 0.3, 0.16, 'square', 0.06); rausch(0.6, 400, 0.07, 0); blitz(0.58, 0.28); knall(0.6); lauf(0.64, [262, 392, 523, 784, 1047, 1568], 0.07, 'square', 0.05); mal(4, i => blitz(0.75 + i * 0.1, 0.07));
      wusch(1.16, 0.8, 1300, 0.2); pieps(200, 1.16, 1, 'sawtooth', 0.08, 1500); blitz(1.6, 0.14); blitz(1.95, 0.14); mal(8, i => pieps(900 + (i * 3 % 5) * 280, 1.25 + i * 0.11, 0.05, 'square', 0.035));
      mal(10, i => { schlag(2.28 + i * 0.112, 0.3); rausch(0.03, 5600, 0.16, 2.31 + i * 0.112); if (i % 2) blitz(2.3 + i * 0.112, 0.1); else pieps(1400 - i * 60, 2.3 + i * 0.112, 0.06, 'square', 0.05, 500); });
      pieps(700, 3.41, 1.05, 'sawtooth', 0.08, 60); mal(8, i => { rausch(0.05, 5500, 0.09, 3.43 + i * 0.13); pieps(988, 3.43 + i * 0.13, 0.05, 'square', 0.045); }); pieps(50, 3.45, 1, 'sine', 0.2, 90);
      blitz(4.51, 0.3); schluss(4.51, [147, 175, 208, 294]); mal(9, i => pieps(1900 - i * 170, 4.58 + i * 0.045, 0.045, 'square', 0.05, 300)); rausch(0.9, 260, 0.22, 4.55); [392, 311, 233].forEach((f, i) => pieps(f, 5 + i * 0.13, 0.22, 'triangle', 0.12)); schlag(5, 0.2);
    },
    kino_kaan_2: () => { // Tippen 0, Kopieren und Einfügen 1.1, Wurf 2.2, Ladekreis 3.36, Fertig 4.51
      const klick = (t, l = 0.18) => { rausch(0.025, 5200, l, t); pieps(1500 + (t * 977 % 1) * 900, t, 0.025, 'square', l * 0.35, 600); };
      mal(17, i => klick(0.03 + i * 0.062)); mal(3, i => pieps(990, 0.05 + i * 0.36, 0.08, 'sine', 0.1)); pieps(330, 0.42, 0.13, 'square', 0.06); pieps(330, 0.6, 0.13, 'square', 0.06);
      mal(7, i => { const t = 1.11 + i * 0.157; klick(t, 0.26); wusch(t, 0.13, 1500 + (i % 2) * 900, 0.15); pieps(i % 2 ? 1175 : 784, t + 0.05, 0.07, 'triangle', 0.1, i % 2 ? 1568 : 988); });
      wusch(2.2, 0.3, 1600, 0.15); pieps(392, 2.25, 0.95, 'sine', 0.12, 784); pieps(196, 2.25, 0.95, 'triangle', 0.08, 294); mal(10, i => pieps(523 + i * 52, 2.28 + i * 0.1, 0.04, 'square', 0.035));
      mal(9, i => pieps(620 + (i % 2) * 70, 3.38 + i * 0.118, 0.06, 'triangle', 0.09)); mal(4, i => { pieps(247, 3.45 + i * 0.27, 0.12, 'square', 0.055); }); pieps(80, 3.4, 1.05, 'sine', 0.14, 170);
      rausch(0.3, 3600, 0.24, 4.51); bumm(4.51, 0.45); lauf(4.56, [523, 659, 784, 1047, 1319], 0.085, 'triangle', 0.12); akkord(4.98, [262, 392, 523, 659, 784], 0.9, 'triangle', 0.07); rausch(0.18, 2400, 0.16, 4.8); jubel(4.65); mal(3, i => pieps(1568 + i * 262, 5.05 + i * 0.09, 0.2, 'sine', 0.06));
    }
  };
};
