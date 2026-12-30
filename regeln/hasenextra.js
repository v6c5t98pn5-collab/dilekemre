/* Hasen retten: Sonderwaffen, Perks, Automaten und Kräfte, die Wölfe fallen lassen. Gilt auf dem Server und im Browser. */
const w = (name, kurz, typ, schaden, takt, magazin, laden, kugeln, streu, zoom, farbe, x = {}) => ({ name, kurz, typ, schaden, takt, magazin, laden, kugeln, streu, zoom, farbe, auto: false, ...x });
/* Jeder trägt höchstens eine Sonderwaffe (Platz 4). typ = Haltung wie bei den eigenen Waffen: 0 schnell, 1 nah, 2 weit.
   art: knall = Explosion (weit = Umkreis), feuer = brennt nach (weit = Reichweite), kette = springt auf andere Wölfe über, eis = bremst */
export const EXTRA = [
  w('Möhrenwerfer', 'Explodiert', 1, 125, 1, 5, 2.3, 1, 0.004, 1.3, '#ff8a2a', { art: 'knall', weit: 3.6 }),
  w('Wirbelwind', 'Hört nicht auf zu schießen', 0, 9, 0.06, 120, 3.2, 1, 0.032, 1.15, '#ffd33d', { auto: true }),
  w('Flammenspucker', 'Wölfe brennen weiter', 0, 9, 0.1, 80, 2.2, 6, 0.03, 1.1, '#ff6a1e', { auto: true, art: 'feuer', weit: 8.5 }),
  w('Blitzfänger', 'Springt von Wolf zu Wolf', 2, 80, 0.55, 12, 2, 1, 0.004, 1.8, '#7fd8ff', { art: 'kette' }),
  w('Eishauch', 'Friert Wölfe ein', 0, 26, 0.2, 30, 1.7, 1, 0.01, 1.5, '#a8f0ff', { auto: true, art: 'eis' }),
  w('Doppelrohr', 'Zwei Schuss, riesiger Wumms', 1, 17, 0.32, 2, 1.25, 14, 0.1, 1.1, '#ff5a5f')
];
/* So viel vom Schaden einer Sonderwaffe kommt bei Gundi und Sirto an, Reihenfolge wie in EXTRA; bei Wölfen und Raben immer alles.
   Gemessen im Dauerfeuer: Damit sind sie gegen Bosse etwa 10 bis 35 % besser als die eigene Waffe derselben Art. Ungedämpft waren Flammenspucker und Doppelrohr vier- bis sechsmal so stark */
export const BOSSDAEMPFUNG = [0.9, 0.85, 0.27, 0.75, 0.85, 0.3];
export const SCHUB = 4; // Platz der Sonderwaffe; 3 sind die Fäuste

/* Was man an den Automaten kaufen kann. Perks bleiben die ganze Runde. */
export const LADEN = [
  { id: 'herz', name: 'Eisenherz', kurz: '60 Leben mehr', preis: 900, farbe: '#ff3b4e' },
  { id: 'laden', name: 'Blitzlader', kurz: 'Doppelt so schnell nachladen', preis: 700, farbe: '#4fe07a' },
  { id: 'doppel', name: 'Doppelschuss', kurz: 'Ein Drittel mehr Schaden', preis: 900, farbe: '#ffb52e' },
  { id: 'lauf', name: 'Windläufer', kurz: 'Schneller laufen', preis: 600, farbe: '#ffe14d' },
  { id: 'heil', name: 'Heilkraft', kurz: 'Leben kommt von selbst zurück', preis: 700, farbe: '#5dc8ff' },
  { id: 'magnet', name: 'Hasenmagnet', kurz: 'Hasen von weiter weg holen', preis: 500, farbe: '#ff8fd0' },
  { id: 'kiste', name: 'Glückskiste', kurz: 'Eine zufällige Sonderwaffe', preis: 600, farbe: '#ffd33d' },
  { id: 'schmiede', name: 'Waffenschmiede', kurz: 'Alle Waffen werden stärker', preis: 1500, farbe: '#b98af0', stufen: 2 }
];
export const PERKS = LADEN.slice(0, 6), KAUFWEIT = 2.5;
export const preis = (L, m) => L.preis * (L.stufen ? m.pap + 1 : 1);
/* Kann m das hier noch kaufen? Kiste immer, Schmiede zweimal, Perks einmal */
export const zuHaben = (L, m) => (L.stufen ? m.pap < L.stufen : L.id === 'kiste' || !m.perks.includes(L.id));

/* Lassen besiegte Wölfe fallen */
export const GABEN = [
  { id: 'muni', name: 'Volle Munition', kurz: 'für alle', farbe: '#4fe07a' },
  { id: 'sofort', name: 'Sofort-K.O.', kurz: '15 Sekunden: Jeder Treffer reicht', farbe: '#ff5a5f' },
  { id: 'doppelt', name: 'Doppelte Punkte', kurz: '25 Sekunden lang', farbe: '#ffd33d' },
  { id: 'atom', name: 'Donnerschlag', kurz: 'Alle Wölfe sind weg', farbe: '#b98af0' }
];
