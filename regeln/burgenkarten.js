/* Die drei Wolfsburgen: neun selbst gebaute Level in drei Welten und die Geschichte dazu.
   Ein Level ist eine Liste von Stücken, von links nach rechts:
     [n, …Dinge]   n Felder Boden        [-n, …Dinge]   n Felder Abgrund        '+2' / '-1'   Boden ab hier höher oder tiefer
   Ein Ding ist [art, x, hoch, …]: x zählt ab dem Anfang des Stücks, hoch ab dem Boden (1 = steht darauf).
     o Münzen (Anzahl, Bogenhöhe) · B Ziegel (Anzahl) · G Geschenkkiste (Inhalt) · - Steg (Länge) · # Säule (Breite) · = Block in der Luft (Breite, Höhe)
     ^ Stacheln (Anzahl) · S Sprungkissen · M goldene Möhre · L Laterne (Rücksetzpunkt) · p fahrender Steg (Länge, Weg x, Weg y, Dauer) · f Steg, der abstürzt (Länge)
     K Kanal hinunter in den geheimen Raum · A Kanal, aus dem man wieder herauskommt (beide zwei Felder breit)
   Alles andere ist ein Gegner aus GEGNER. test/burgen.test.js prüft, dass jedes Level zu schaffen ist. */
export const F = 32, HOCH = 15, GRUND = 12; // Feldgröße, Höhe eines Levels in Feldern, oberste Bodenreihe

export const WELTEN = [
  { id: 'welt1', name: 'Obstgarten', burg: 'Gundis Holzburg', boss: 'gundi' },
  { id: 'welt2', name: 'Laternenbasar', burg: 'Sirtos Eispalast', boss: 'sirto' },
  { id: 'welt3', name: 'Sturmgipfel', burg: 'Gandons Schattenburg', boss: 'gandon' }
];

const L11 = [
  [12, ['o', 8, 2, 3]], [14, ['erdbeere', 8, 1], ['G', 3, 4, 'm'], ['G', 5, 4, 'knoedel'], ['B', 4, 4, 1], ['B', 6, 4, 1]], [-3, ['o', 0, 4, 3, 1]],
  [12, ['#', 5, 2, 2], ['erdbeere', 9, 1], ['o', 5, 4, 2]], '+1', [9, ['erdbeere', 5, 1]], '+1', [8, ['-', 2, 4, 4], ['o', 2, 5, 4], ['zitrone', 6, 1]], '-2',
  [-4, ['o', 0, 4, 4, 1]], [11, ['K', 1, 1], ['G', 4, 4, 'm'], ['G', 5, 4, 'm'], ['G', 6, 4, 'm'], ['erdbeere', 6, 1], ['erdbeere', 9, 1], ['-', 4, 7, 3], ['M', 5, 8]],
  [-9, ['p', 1, 1, 3, 3, 0, 220], ['o', 3, 3, 3, 1]], [10, ['L', 2, 1], ['#', 7, 3, 2]], [13, ['B', 3, 4, 4], ['G', 7, 4, 'chili'], ['erdbeere', 5, 1], ['zitrone', 9, 1]],
  [-3], [4, ['o', 0, 2, 4]], [-3], [4, ['erdbeere', 2, 1]], [-3], '+2', [10, ['zitrone', 6, 1], ['S', 2, 1], ['-', 4, 7, 3], ['o', 4, 8, 3], ['M', 6, 9]], '-2',
  [12, ['A', 9, 1], ['kirsche', 3, 4], ['kirsche', 8, 5], ['o', 2, 2, 6]], [-4, ['f', 1, 1, 2]], [14, ['erdbeere', 3, 1], ['erdbeere', 5, 1], ['erdbeere', 7, 1], ['#', 10, 1, 1], ['#', 11, 2, 1], ['#', 12, 3, 2], ['B', 3, 4, 3], ['M', 13, 7]],
  [18]
];
const L12 = [
  [10, ['o', 6, 2, 4]], [-3], [6, ['zitrone', 3, 1]], '+2', [6, ['o', 1, 2, 4]], '+2', [9, ['kirsche', 5, 4], ['G', 3, 4, 'knoedel'], ['G', 4, 4, 'm']],
  [-8, ['p', 2, 0, 3, 0, 3, 200], ['o', 3, 5, 2]], [7, ['ananas', 4, 1]], '-2', [12, ['K', 0, 1], ['traube', 4, 6], ['traube', 8, 6], ['o', 3, 2, 7], ['erdbeere', 9, 1]], '-2',
  [-5, ['banane', 2, -2], ['o', 1, 4, 3, 1]], [8, ['#', 3, 4, 1], ['S', 1, 1], ['M', 3, 7]], [12, ['melone', 7, 1], ['G', 3, 4, 'm'], ['B', 4, 4, 2], ['G', 6, 4, 'feder']],
  [-13, ['f', 1, 1, 2], ['f', 5, 2, 2], ['f', 9, 1, 2], ['o', 1, 3, 9, 1]], [10, ['L', 2, 1], ['zitrone', 7, 1]], '+1', [9, ['ananas', 3, 1], ['-', 2, 4, 5], ['o', 2, 5, 5]], '+1', [9, ['erdbeere', 4, 1], ['erdbeere', 6, 1], ['-', 3, 4, 3], ['-', 4, 7, 2], ['M', 4, 8]],
  '-2', [-4, ['banane', 1, -2]], [5], [-4, ['banane', 1, -2], ['o', 0, 4, 4, 1]], [13, ['A', 1, 1], ['melone', 8, 1], ['G', 3, 4, 'tee'], ['kirsche', 6, 5]], [12, ['erdbeere', 2, 1], ['erdbeere', 4, 1], ['zitrone', 6, 1], ['ananas', 9, 1], ['o', 2, 2, 8]],
  [-11, ['p', 1, 1, 3, 5, 0, 260], ['kirsche', 6, 5], ['M', 9, 5]], [18]
];
const B1 = [
  [12, ['G', 6, 4, 'knoedel'], ['G', 7, 4, 'm']], [-3], [6, ['traube', 3, 7]], [-3], [9, ['K', 0, 1], ['drache', 6, 1], ['#', 3, 1, 1]], [-7, ['p', 1, 1, 2, 3, 0, 180], ['o', 2, 4, 3]],
  [11, ['^', 4, 2], ['^', 8, 2], ['o', 4, 4, 2], ['o', 8, 4, 2], ['=', 0, 8, 11, 2]], '+2', [7, ['ananas', 4, 1], ['G', 3, 4, 'chili']], [-9, ['f', 1, 1, 2], ['f', 5, 1, 2], ['M', 5, 6]], '-2',
  [8, ['L', 3, 1], ['A', 5, 1]], [-5, ['banane', 2, -2]], [10, ['drache', 7, 1], ['traube', 3, 7], ['-', 2, 3, 3], ['M', 3, 6]], [-3], [3], [-3, ['banane', 1, -2]], [3], [-3], '+1', [10, ['melone', 6, 1], ['^', 2, 1], ['o', 4, 3, 5]], '-1',
  [-8, ['p', 1, 0, 3, 0, 4, 200], ['p', 5, 3, 2, 0, -3, 200], ['M', 6, 8]], [10, ['G', 4, 4, 'knoedel'], ['G', 5, 4, 'chili']]
];
const L21 = [
  [12, ['o', 7, 2, 4]], [-3], '+2', [7, ['kirsche', 4, 4], ['o', 2, 2, 4]], [-3], '+1', [7, ['drache', 5, 1], ['G', 2, 4, 'knoedel']], [-4, ['o', 0, 4, 4, 1]], '-2', [9, ['-', 2, 3, 3], ['-', 5, 6, 3], ['M', 6, 7], ['ananas', 5, 1]],
  [-10, ['p', 1, 1, 3, 4, 0, 200], ['kirsche', 5, 4], ['o', 3, 3, 4]], [8, ['K', 1, 1], ['melone', 5, 1]], '+2', [-5, ['f', 1, 0, 3]], [10, ['G', 3, 4, 'm'], ['G', 4, 4, 'eis'], ['G', 5, 4, 'm'], ['zitrone', 7, 1]], '-3',
  [9, ['^', 3, 2], ['drache', 7, 1], ['o', 3, 4, 2]], [-4, ['banane', 1, -2]], [4], [-4, ['banane', 2, -2]], [10, ['L', 2, 1], ['S', 7, 1], ['-', 8, 7, 2], ['M', 9, 8]], [-14, ['p', 1, 1, 2, 0, 3, 170], ['p', 5, 4, 2, 0, -3, 170], ['p', 9, 1, 3, 0, 3, 200], ['kirsche', 7, 6]],
  '+2', [9, ['ananas', 3, 1], ['ananas', 6, 1], ['-', 2, 4, 5], ['o', 2, 5, 5]], '-2', [12, ['A', 0, 1], ['melone', 5, 1], ['melone', 9, 1], ['G', 3, 4, 'tee'], ['o', 5, 2, 6]], [-5], [5, ['drache', 3, 1]], [-5, ['kirsche', 2, 4]],
  [11, ['#', 3, 2, 2], ['#', 5, 4, 2], ['#', 7, 6, 2], ['M', 8, 9], ['traube', 9, 7]], [18]
];
const L22 = [
  [10, ['zitrone', 8, 1]], [-4, ['f', 1, 1, 2]], [6, ['traube', 3, 7], ['G', 2, 4, 'eis']], [-10, ['f', 1, 1, 2], ['f', 4, 2, 2], ['f', 7, 3, 2], ['o', 4, 5, 5]], '+3', [7, ['drache', 5, 1]], [-3], '-1', [6, ['ananas', 3, 1]], [-3], '-2',
  [13, ['K', 1, 1], ['erdbeere', 5, 1], ['erdbeere', 7, 1], ['erdbeere', 9, 1], ['zitrone', 11, 1], ['-', 4, 4, 6], ['o', 4, 5, 6], ['-', 6, 7, 2], ['M', 7, 8]], [-11, ['p', 1, 0, 2, 0, 3, 160], ['p', 4, 3, 2, 3, 0, 180], ['banane', 5, -2]], [8, ['G', 3, 4, 'feder'], ['melone', 6, 1]],
  [-15, ['f', 1, 1, 2], ['p', 5, 2, 2, 3, 0, 180], ['f', 11, 2, 2], ['M', 7, 6], ['kirsche', 9, 5], ['o', 2, 4, 8]], [9, ['L', 2, 1], ['drache', 7, 1]], '+2', [8, ['^', 3, 3], ['o', 3, 4, 3], ['kirsche', 6, 5]], '+2', [6, ['ananas', 4, 1]], [-5, ['banane', 2, -2]], '-4',
  [12, ['A', 0, 1], ['traube', 3, 7], ['traube', 6, 7], ['traube', 9, 7], ['melone', 9, 1], ['o', 3, 2, 7]], [-4], [3], [-4, ['banane', 1, -2]], [3], [-4], [12, ['G', 3, 4, 'knoedel'], ['zitrone', 6, 1], ['drache', 9, 1], ['#', 10, 2, 2]], [-12, ['p', 1, 1, 3, 6, 0, 260], ['kirsche', 4, 4], ['kirsche', 8, 3], ['M', 10, 6]], [18]
];
const B2 = [
  [11, ['G', 5, 4, 'knoedel'], ['G', 6, 4, 'eis']], [-4, ['banane', 1, -2]], [5, ['drache', 3, 1]], [-4, ['banane', 2, -2]], '+2', [8, ['^', 2, 2], ['^', 5, 2], ['o', 2, 4, 5]], [-10, ['p', 1, 0, 2, 0, 3, 150], ['p', 4, 2, 2, 0, -3, 150], ['p', 7, 0, 2, 0, 3, 150]],
  [10, ['K', 0, 1], ['ananas', 4, 1], ['traube', 6, 7], ['drache', 8, 1], ['-', 2, 4, 3], ['M', 3, 8]], '-2', [-11, ['f', 1, 1, 2], ['f', 5, 1, 2], ['f', 9, 1, 1], ['kirsche', 5, 4]], [9, ['L', 3, 1], ['=', 5, 7, 4, 2]], [12, ['^', 2, 3], ['^', 7, 3], ['traube', 6, 7], ['o', 2, 4, 8], ['=', 0, 9, 12, 2]],
  [-9, ['p', 1, 1, 2, 4, 0, 150], ['banane', 4, -2], ['M', 7, 7]], [8, ['A', 0, 1], ['melone', 5, 1], ['G', 2, 4, 'eis']], [-4], [2], [-4], [2], [-4, ['banane', 1, -2]], [9, ['drache', 6, 1], ['ananas', 4, 1]], '+2', [6, ['S', 3, 1], ['-', 4, 7, 2], ['M', 4, 9]], '-2', [-5, ['f', 1, 1, 3]], [10, ['G', 4, 4, 'knoedel'], ['G', 5, 4, 'eis'], ['G', 6, 4, 'herz']]
];
const L31 = [
  [10, ['ananas', 8, 1]], [-5, ['kirsche', 2, 4]], '+2', [5, ['drache', 3, 1]], [-4], '+2', [6, ['G', 2, 4, 'knoedel'], ['zitrone', 4, 1]], [-13, ['p', 1, 1, 2, 3, 0, 140], ['f', 7, 0, 2], ['f', 10, 0, 2], ['o', 6, 3, 6]], '-3', [10, ['K', 0, 1], ['melone', 4, 1], ['melone', 7, 1], ['-', 3, 4, 4], ['-', 4, 7, 2], ['M', 4, 8]],
  [-5, ['banane', 1, -2], ['banane', 3, -2]], [4, ['^', 1, 1]], [-5, ['banane', 2, -2]], [11, ['G', 3, 4, 'feder'], ['G', 4, 4, 'm'], ['drache', 6, 1], ['drache', 9, 1]], [-16, ['p', 1, 1, 2, 0, 4, 160], ['p', 5, 4, 2, 0, -4, 160], ['p', 9, 1, 2, 4, 0, 170], ['kirsche', 6, 6], ['kirsche', 11, 5], ['M', 12, 6]],
  '+1', [8, ['L', 2, 1], ['traube', 6, 7]], '+2', [7, ['ananas', 2, 1], ['ananas', 5, 1], ['o', 2, 4, 4]], [-4], '-3', [12, ['^', 2, 2], ['^', 6, 2], ['^', 10, 1], ['kirsche', 6, 4], ['o', 2, 4, 8]], [-12, ['f', 1, 1, 2], ['f', 5, 2, 2], ['f', 9, 1, 2], ['banane', 3, -2], ['banane', 7, -2]],
  [12, ['A', 0, 1], ['G', 2, 4, 'tee'], ['erdbeere', 4, 1], ['erdbeere', 5, 1], ['melone', 7, 1], ['drache', 9, 1], ['ananas', 11, 1]], [-5], '+2', [4, ['S', 1, 1], ['M', 2, 8]], [-5, ['kirsche', 2, 3]], '-2', [18]
];
const L32 = [
  [9, ['drache', 7, 1]], [-4], [3], [-5, ['kirsche', 2, 3]], [3], [-5, ['banane', 2, -2]], '+2', [7, ['G', 2, 4, 'chili'], ['melone', 5, 1]], [-14, ['f', 1, 0, 2], ['p', 5, 1, 2, 2, 0, 130], ['f', 10, 1, 1], ['f', 12, 1, 1], ['o', 2, 4, 9]], '+1', [8, ['traube', 2, 7], ['traube', 5, 7], ['ananas', 6, 1], ['-', 2, 3, 3], ['M', 3, 6]], '-3',
  [11, ['K', 0, 1], ['^', 2, 3], ['drache', 6, 1], ['^', 8, 2], ['kirsche', 4, 5]], [-15, ['p', 1, 0, 2, 0, 4, 140], ['p', 4, 4, 2, 0, -4, 140], ['p', 8, 0, 2, 0, 4, 140], ['p', 11, 3, 2, 2, 0, 140], ['M', 9, 8]], [9, ['L', 2, 1], ['A', 3, 1], ['G', 5, 4, 'knoedel'], ['zitrone', 7, 1]], '+2', [6, ['melone', 4, 1]], '+2', [6, ['drache', 4, 1]], [-5, ['f', 1, 0, 2]], '-2',
  [10, ['ananas', 3, 1], ['ananas', 5, 1], ['ananas', 7, 1], ['-', 1, 3, 2], ['=', 3, 5, 6, 1], ['o', 3, 6, 6]], '-2', [-18, ['p', 1, 1, 2, 3, 0, 130], ['f', 7, 1, 2], ['p', 10, 1, 2, 4, 0, 140], ['kirsche', 6, 4], ['kirsche', 12, 5], ['banane', 8, -2], ['o', 6, 4, 8]], [10, ['G', 3, 4, 'feder'], ['drache', 5, 1], ['drache', 8, 1]],
  [-5], [2], [-5, ['banane', 2, -2]], [2], [-5], [10, ['melone', 4, 1], ['melone', 6, 1], ['traube', 8, 7], ['#', 8, 3, 2], ['M', 9, 7]], [18]
];
const B3 = [
  [11, ['G', 5, 4, 'knoedel'], ['G', 6, 4, 'chili'], ['ananas', 9, 1]], [-5, ['banane', 1, -2], ['banane', 3, -2]], [4, ['^', 1, 1]], [-5, ['banane', 2, -2]], [10, ['K', 0, 1], ['traube', 2, 7], ['traube', 4, 7], ['traube', 6, 7], ['drache', 8, 1]], '+2', [-13, ['p', 1, 0, 2, 0, 4, 130], ['p', 5, 3, 2, 0, -4, 130], ['p', 9, 0, 2, 0, 4, 130], ['M', 6, 8]],
  [7, ['drache', 2, 1], ['melone', 5, 1]], '-2', [12, ['^', 2, 3], ['^', 7, 3], ['=', 0, 8, 12, 2], ['drache', 5, 1], ['drache', 10, 1]], [-9, ['f', 1, 1, 1], ['f', 4, 1, 1], ['f', 7, 1, 1]], [9, ['L', 3, 1], ['G', 6, 4, 'eis']], [-16, ['p', 1, 1, 2, 3, 0, 120], ['p', 7, 1, 2, 0, 4, 120], ['p', 11, 3, 2, 3, 0, 130], ['kirsche', 6, 5], ['kirsche', 10, 4], ['M', 13, 9]],
  [10, ['A', 8, 1], ['melone', 3, 1], ['ananas', 5, 1], ['melone', 7, 1], ['-', 1, 4, 3], ['-', 5, 6, 3]], '+3', [6, ['drache', 4, 1]], [-5, ['f', 2, 0, 1]], '-3', [4, ['^', 2, 1]], [-5, ['banane', 1, -2], ['banane', 3, -2]], [9, ['traube', 2, 7], ['traube', 5, 7], ['S', 4, 1], ['-', 5, 7, 3], ['M', 6, 8]], [-4], [12, ['G', 3, 4, 'knoedel'], ['G', 4, 4, 'chili'], ['G', 5, 4, 'eis'], ['G', 6, 4, 'herz']]
];
/* burg = am Ende wartet der Boss in einem Saal, sonst läutet man die Glocke */
export const LEVEL = [
  { w: 0, name: 'Unter den Apfelbäumen', d: L11 }, { w: 0, name: 'Hügel und Hecken', d: L12 }, { w: 0, name: 'Gundis Holzburg', burg: 'gundi', d: B1 },
  { w: 1, name: 'Über den Dächern', d: L21 }, { w: 1, name: 'Tausend Laternen', d: L22 }, { w: 1, name: 'Sirtos Eispalast', burg: 'sirto', d: B2 },
  { w: 2, name: 'Der steile Weg', d: L31 }, { w: 2, name: 'Mitten im Sturm', d: L32 }, { w: 2, name: 'Gandons Schattenburg', burg: 'gandon', d: B3 }
];
/* Geheime Räume unter den Kanälen, je Welt einer: # Wand, o Münze, G Geschenkkiste, B Ziegel, - Steg, K Kanal hinaus */
export const RAUM = 22, WEIT = 44; // Breite und Abstand hinter dem Level
const RAEUME = [[
  '######################', '#                    #', '#    oooooooooo      #', '#    oooooooooo      #', '#    ----------      #', '#                    #', '#  oo    GG    oo    #', '#  oo          oo    #', '#  --  oooooo  --    #', '#      oooooo        #', '#      oooooo        #', '#                 KK #'
], [
  '######################', '#                    #', '#  o  o  o  o  o     #', '# ooooooooooooooo    #', '#  o  o  o  o  o     #', '# ---   ---   ---    #', '#    ooo   ooo       #', '#    ooo   ooo       #', '#    ---   ---       #', '#         G          #', '#                    #', '#                 KK #'
], [
  '######################', '#        oooo        #', '#        oooo        #', '#        ----        #', '#     ooo    ooo     #', '#     ooo    ooo     #', '#     ---    ---     #', '#  oooo        oooo  #', '#  oooo   GG   oooo  #', '#  ----        ----  #', '#      oooooo        #', '#      oooooo     KK #'
]];
export const SAAL = 24; // Breite des Bossraums in Feldern

/* Geschichte: Texte vor einem Level, nach einem Boss und am Ende */
export const TEXTE = {
  0: ['Dilek, Emre, Demet, Lina, Gül und Josef machen Picknick im Obstgarten. Hase Yusuf bekommt die erste Möhre.', 'Da wird es dunkel: Gandon, der pechschwarze Wolf, schnappt sich Yusuf und sperrt ihn in einen Käfig mit drei Schlössern!', 'Je einen Schlüssel haben Gundi, Sirto und Gandon. Und sein Zauber macht alles Obst frech. Holt Yusuf zurück!'],
  3: ['Der erste Schlüssel ist da! Gundi ist heulend davongerannt.', 'Den zweiten bewacht Sirto in seinem Eispalast, gleich hinter dem Laternenbasar.'],
  6: ['Zwei Schlösser sind offen! Yusuf wackelt schon mit den Ohren.', 'Der letzte Schlüssel hängt um Gandons Hals, ganz oben auf dem Sturmgipfel. Passt auf: Er ist der Stärkste von allen.'],
  ende: ['Klick! Das dritte Schloss springt auf.', 'Yusuf ist frei und hüpft allen in die Arme. Das Obst ist wieder brav und kommt in Demets Kuchen.', 'Danke, dass ihr mich gerettet habt!']
};

function bauen(L) {
  const B = L.d.reduce((a, q) => a + (Array.isArray(q) ? Math.abs(q[0]) : 0), 0) + (L.burg ? SAAL : 0), W = B + WEIT + RAUM, g = Array(W * HOCH).fill(' '), K = { ...L, B, W, g, kanal: null, aus: null, raum: null, inhalt: {}, gegner: [], platten: [], moehren: [], laternen: [], saal: null, ziel: null, breite: B * F };
  const setz = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < HOCH) g[y * W + x] = c; }; let x0 = 0, bo = GRUND;
  const dinge = l => { for (const [a, dx, up, ...r] of l) {
    const x = x0 + dx, y = bo - up;
    if (a === 'o') { const [n, bogen = 0] = r; for (let i = 0; i < n; i++) setz(x + i, y - (bogen ? Math.round(Math.sin((i + 0.5) / n * Math.PI) * bogen) : 0), 'o'); }
    else if (a === 'B' || a === '-') for (let i = 0; i < (r[0] || 1); i++) setz(x + i, y, a);
    else if (a === 'G') { setz(x, y, 'G'); K.inhalt[y * W + x] = r[0]; }
    else if (a === '#') for (let i = 0; i < r[0]; i++) for (let k = 1; k <= up; k++) setz(x + i, bo - k, '=');
    else if (a === '=') for (let i = 0; i < r[0]; i++) for (let k = 0; k < r[1]; k++) setz(x + i, y - k, '=');
    else if (a === '^') for (let i = 0; i < up; i++) setz(x + i, bo - 1, '^');
    else if (a === 'K' || a === 'A') { setz(x, y, 'K'); setz(x + 1, y, 'K'); K[a === 'K' ? 'kanal' : 'aus'] = [(x + 1) * F, y * F]; }
    else if (a === 'S') setz(x, y, 'S');
    else if (a === 'M') K.moehren.push([(x + 0.5) * F, (y + 0.5) * F]);
    else if (a === 'L') K.laternen.push([(x + 0.5) * F, (y + 1) * F]);
    else if (a === 'p') K.platten.push({ x: x * F, y: y * F, b: r[0] * F, mx: r[1] * F, my: -r[2] * F, per: r[3] });
    else if (a === 'f') K.platten.push({ x: x * F, y: y * F, b: r[0] * F, mx: 0, my: 0, per: 1, faellt: true });
    else K.gegner.push([a, (x + 0.5) * F, (y + 1) * F]);
  } };
  for (const q of L.d) { if (typeof q === 'string') { bo -= +q; continue; } const [n, ...l] = q; if (n > 0) for (let i = 0; i < n; i++) for (let y = bo; y < HOCH; y++) setz(x0 + i, y, '#'); dinge(l); x0 += Math.abs(n); }
  if (L.burg) { for (let i = 0; i < SAAL; i++) for (let y = bo; y < HOCH; y++) setz(x0 + i, y, '#'); for (const [a, n] of [[3, 4], [SAAL - 7, 4]]) for (let i = 0; i < n; i++) setz(x0 + a + i, bo - 4, '-'); K.saal = [x0 * F, (x0 + SAAL) * F, bo * F]; }
  else K.ziel = [(x0 - 7) * F, bo * F];
  const r0 = B + WEIT; RAEUME[L.w].forEach((q, y) => [...q].forEach((c, x) => { if (c === ' ') return; setz(r0 + x, y, c); if (c === 'G') K.inhalt[y * W + r0 + x] = x === 10 ? ['herz', 'tee', 'herz'][L.w] : 'm'; })); for (let i = 0; i < RAUM; i++) for (let y = 12; y < HOCH; y++) setz(r0 + i, y, '#');
  K.raum = [r0 * F, (r0 + RAUM) * F, [(r0 + 19) * F, 11 * F]];
  K.start = [3 * F, GRUND * F]; return K;
}
const fertig = []; export const karte = n => (fertig[n] ||= bauen(LEVEL[n]));
/* Wo ein fahrender Steg zur Zeit t (Bilder) ist: Browser und Server rechnen gleich */
export function steg(p, t) { const w = p.per > 1 ? (1 - Math.cos(t / p.per * Math.PI * 2)) / 2 : 0; return [p.x + p.mx * w, p.y + p.my * w]; }
