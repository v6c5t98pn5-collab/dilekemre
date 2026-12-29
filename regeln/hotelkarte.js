/* Hotel Nachtruh: Grundriss mit Keller, Erdgeschoss, Obergeschoss und Dachboden. Aus denselben Listen entstehen Hindernisse, Wege und Bild.
   Meter, x nach Osten, z nach Süden, Blickrichtung bei yaw 0 ist -z. e = Etage (0 Keller bis 3 Dachboden). */
export const STOCK = 3.2, HOCH = 3, TUERH = 2.2, R = 0.27;
const PI = Math.PI;
/* Maße der Modelle: [x von, x bis, Höhe, z hinten, z vorn]. Vorn (+z) sind Schubladen und Türen */
export const MASS = {
  uhr: [-0.31, 0.31, 2.19, -0.19, 0.24], hbett: [-0.75, 0.78, 1.5, -1.05, 1], schrank: [-0.86, 0.86, 2.36, -0.46, 0.5], kommode: [-0.6, 0.6, 1.21, -0.29, 0.29], buffet: [-1.01, 1.01, 2.23, -0.28, 0.38], nacht: [-0.25, 0.25, 0.62, -0.25, 0.26], kartei: [-0.86, 0.86, 1.09, -0.44, 0.5],
  kueche: [-0.59, 0.6, 1.18, -0.28, 0.33], anrichte: [-0.5, 0.5, 2.57, -0.32, 0.4], sessel: [-0.42, 0.42, 1.06, -0.42, 0.35], couch: [-0.78, 0.79, 0.8, -0.36, 0.3], buecherregal: [-0.69, 0.69, 2.06, -0.29, 0.29], esstisch: [-1.13, 1.12, 0.87, -0.68, 0.71], stuhl2: [-0.22, 0.21, 0.96, -0.3, 0.24],
  ofen: [-0.29, 0.29, 0.86, -0.29, 0.29], kessel: [-0.71, 0.45, 2.36, -0.48, 0.86], truhe: [-0.48, 0.47, 0.62, -0.26, 0.26], kiste: [-0.41, 0.41, 0.34, -0.2, 0.21], weinfass: [-0.37, 0.37, 0.87, -0.37, 0.39], schaukel: [-0.35, 0.35, 1.1, -0.35, 0.48], spinnrad: [-0.22, 0.27, 0.97, -0.47, 0.55], rundtisch: [-0.7, 0.7, 1, -0.69, 0.7],
  schirm: [-0.62, 0.67, 1.6, -0.31, 0.07], konsole: [-0.77, 0.77, 0.95, -0.34, 0.25], herd: [-0.25, 0.25, 0.86, -0.3, 0.35], leiter: [-0.48, 0.47, 1.33, -0.25, 0.25], nachtbox: [-0.28, 0.28, 0.7, -0.21, 0.21], regal: [-0.47, 0.47, 1.9, -0.3, 0.3], bett: [-0.47, 0.47, 1.1, -1, 1], hocker: [-0.17, 0.17, 0.88, -0.17, 0.17], fass: [-0.31, 0.31, 0.95, -0.31, 0.31], statue: [-0.6, 0.6, 1.8, -0.6, 0.6],
  wanne: [-0.42, 0.42, 0.6, -0.85, 0.85], becken: [-0.3, 0.3, 0.9, -0.22, 0.25], toilette: [-0.22, 0.22, 0.8, -0.32, 0.32], waschtrog: [-0.6, 0.6, 0.9, -0.32, 0.32], kohle: [-0.9, 0.9, 0.5, -0.6, 0.6], puppenhaus: [-0.4, 0.4, 1.1, -0.22, 0.22], kinderbett: [-0.45, 0.45, 1, -0.9, 0.9],
  theke: [-1.25, 1.25, 1.12, -0.36, 0.36], tresor: [-0.36, 0.36, 0.95, -0.34, 0.34], aufzug: [-0.5, 0.5, 2.1, -0.05, 0.2], strom: [-0.29, 0.17, 0.25, -0.05, 0.1], haus: [-0.8, 0.8, 2.2, 0, 0.1], zettel: [-0.1, 0.1, 1.2, 0, 0.3], klingel: [-0.1, 0.1, 1.2, 0, 0.3]
};
/* Räume: id: [Name, Etage, x0, x1, z0, z1, Wand, Farbe, Boden, Decke, Sockel, Zone]. Eine Zone ist frei oder braucht einen Schlüssel */
const RAEUME = {
  halle: ['Eingangshalle', 1, 8, 14, 6, 15, 'tapete', '#7c4640', 'parkett', 'decke', 'panel', 'frei'], flur1: ['Hinterer Flur', 1, 8, 14, 0, 6, 'tapete', '#7c4640', 'parkett', 'decke', 'panel', 'frei'],
  bib: ['Bibliothek', 1, 0, 8, 6, 15, 'tapete', '#566657', 'parkett', 'decke', 'panel', 'frei'], buero: ['Büro', 1, 0, 8, 0, 6, 'tapete', '#6f6750', 'parkett', 'decke', 'panel', 'buero'],
  speise: ['Speisesaal', 1, 14, 22, 6, 15, 'tapete', '#8a7859', 'parkett', 'decke', 'panel', 'frei'], kueche: ['Küche', 1, 14, 22, 0, 6, 'putz', '#b4aea2', 'schach', 'decke', 'kacheln', 'frei'],
  flur2: ['Flur im Obergeschoss', 2, 0, 22, 6, 8, 'tapete', '#744640', 'dielen', 'decke', 'panel', 'frei'], z10: ['Zimmer 10', 2, 0, 6, 0, 6, 'tapete', '#66727d', 'dielen', 'decke', '', 'frei'], bad: ['Badezimmer', 2, 6, 10, 0, 6, 'tuerkis', '#9db5ab', 'fliesen', 'decke', 'kacheln', 'frei'],
  kind: ['Klaras Zimmer', 2, 10, 16, 0, 6, 'sterne', '#a8b4cc', 'dielen', 'decke', '', 'kind'], dtreppe: ['Dachtreppe', 2, 16, 17.6, 0, 6, 'bretter', '#a8998a', 'dielen', 'bretter', '', 'dach'], z11: ['Zimmer 11', 2, 17.6, 22, 0, 6, 'tapete', '#786c7e', 'dielen', 'decke', '', 'frei'],
  z12: ['Zimmer 12', 2, 0, 8, 8, 15, 'tapete', '#6f765a', 'dielen', 'decke', '', 'frei'], z13: ['Zimmer 13', 2, 9.6, 14.2, 8, 15, 'sterne', '#bcae9f', 'dielen', 'decke', '', 'geheim'], z14: ['Zimmer 14', 2, 14.2, 22, 8, 15, 'tapete', '#83645a', 'dielen', 'decke', '', 'z14'],
  dach: ['Dachboden', 3, 10, 22, 0, 12, 'bretter', '#a8998a', 'dielen', '', '', 'dach'],
  kflur: ['Kellerflur', 0, 5.5, 8, 0, 13, 'backstein', '#a89a90', 'beton', 'beton', '', 'keller'], heiz: ['Heizungskeller', 0, 0, 5.5, 0, 6.5, 'backstein', '#a89a90', 'beton', 'beton', '', 'keller'], wasch: ['Waschküche', 0, 0, 5.5, 6.5, 13, 'putz', '#a9a69a', 'fliesen', 'beton', 'kacheln', 'keller'],
  wein: ['Weinkeller', 0, 8, 16, 1.6, 7.5, 'moosstein', '#a9aaa4', 'erde', 'beton', '', 'keller'], vorrat: ['Vorratskeller', 0, 8, 16, 7.5, 13, 'backstein', '#a89a90', 'beton', 'beton', '', 'keller']
};
export const raeume = Object.fromEntries(Object.entries(RAEUME).map(([id, [name, e, x0, x1, z0, z1, wand, farbe, boden, decke, sockel, zone]]) => [id, { id, name, e, x0, x1, z0, z1, wand, farbe, boden, decke, sockel, zone }]));
/* Türen: q = 'x' (Wand läuft in x-Richtung) oder 'z'. art: holz, eisen, haus, offen (Durchgang), geheim (hinter dem Schrank) */
const T = (id, e, q, x, z, a, b, { schloss = '', art = 'holz', w = 1.16 } = {}) => ({ id, e, q, x, z, a, b, schloss, art, w });
export const tueren = [
  T('haus', 1, 'x', 11.5, 15, 'halle', '', { schloss: 'haus', art: 'haus', w: 1.7 }), T('bogen1', 1, 'x', 12.4, 6, 'halle', 'flur1', { art: 'offen', w: 2.2 }), T('bogen2', 1, 'z', 14, 10, 'halle', 'speise', { art: 'offen', w: 1.9 }),
  T('bib', 1, 'z', 8, 14.1, 'halle', 'bib'), T('kueche1', 1, 'x', 18.5, 6, 'speise', 'kueche'), T('kueche2', 1, 'z', 14, 3.6, 'kueche', 'flur1'), T('buero1', 1, 'z', 8, 4, 'flur1', 'buero', { schloss: 'buero' }), T('buero2', 1, 'x', 3, 6, 'bib', 'buero', { schloss: 'buero' }),
  T('keller', 1, 'z', 12.6, 0.75, 'flur1', 'kflur', { schloss: 'keller', art: 'eisen', w: 1.1 }),
  T('z10', 2, 'x', 3, 6, 'flur2', 'z10'), T('bad', 2, 'x', 8, 6, 'flur2', 'bad'), T('kind', 2, 'x', 13, 6, 'flur2', 'kind', { schloss: 'kind' }), T('dach', 2, 'x', 16.8, 6, 'flur2', 'dtreppe', { schloss: 'dach' }), T('z11', 2, 'x', 20, 6, 'flur2', 'z11'),
  T('z12', 2, 'x', 4, 8, 'flur2', 'z12'), T('z14', 2, 'x', 18.5, 8, 'flur2', 'z14', { schloss: 'z14' }), T('bad2', 2, 'z', 6, 2.5, 'bad', 'z10'), T('kind2', 2, 'z', 10, 2.5, 'bad', 'kind', { schloss: 'kind' }), T('geheim', 2, 'z', 14.2, 12, 'z14', 'z13', { schloss: 'geheim', art: 'geheim', w: 1.2 }),
  T('auf1', 2, 'x', 8.8, 8, 'flur2', '', { art: 'offen', w: 1.4 }), T('auf0', 0, 'z', 8, 0.75, 'kflur', '', { art: 'offen', w: 1.3 }),
  T('heiz', 0, 'z', 5.5, 3, 'kflur', 'heiz', { art: 'eisen' }), T('wasch', 0, 'z', 5.5, 10, 'kflur', 'wasch'), T('heiz2', 0, 'x', 2.5, 6.5, 'heiz', 'wasch', { art: 'eisen' }), T('wein', 0, 'z', 8, 4.5, 'kflur', 'wein'), T('vorrat', 0, 'z', 8, 10.5, 'kflur', 'vorrat'), T('wein2', 0, 'x', 13, 7.5, 'wein', 'vorrat', { art: 'offen', w: 1.3 })
];
export const NR = Object.fromEntries(tueren.map((t, i) => [t.id, i]));
/* Treppen: von Etage nach Etage + 1, a = unteres Ende, b = oberes Ende entlang q */
export const treppen = [
  { id: 'haupt', von: 1, q: 'z', x0: 8.1, x1: 9.5, z0: 8, z1: 13.2, a: 13.2, b: 8 }, { id: 'keller', von: 0, q: 'x', x0: 8, x1: 12.6, z0: 0.1, z1: 1.4, a: 8, b: 12.6 }, { id: 'dach', von: 2, q: 'z', x0: 16.1, x1: 17.5, z0: 1.2, z1: 5.3, a: 5.3, b: 1.2 }
];
/* Etage und Höhe an dieser Stelle; e = bisherige Etage */
export function hoehe(e, x, z) { for (const t of treppen) if ((e === t.von || e === t.von + 1) && x > t.x0 - 0.05 && x < t.x1 + 0.05 && z >= t.z0 && z <= t.z1) { const k = ((t.q === 'x' ? x : z) - t.a) / (t.b - t.a), u = Math.max(0, Math.min(1, k)); return { e: t.von + (u < 0.5 ? 0 : 1), y: (t.von + u) * STOCK, t }; } return { e, y: e * STOCK, t: null }; }

/* ---- Möbel ----  an(Raum, Wand, Stelle, Modell): n, s, w, o; frei(Raum, Modell, x, z, Drehung in Vierteln) */
export const moebel = []; const V = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // Viertel: vorn zeigt nach
function setz(raum, art, x, z, v, o = {}) { const m = { raum, art, x, z, v: ((v % 4) + 4) % 4, e: raeume[raum].e, ...o }; moebel.push(m); return m; }
const an = (raum, wand, t, art, o) => { const r = raeume[raum], h = -MASS[art][3] * (o?.klein || 1) + 0.11, [x, z, v] = { n: [t, r.z0 + h, 0], w: [r.x0 + h, t, 1], s: [t, r.z1 - h, 2], o: [r.x1 - h, t, 3] }[wand]; return setz(raum, art, x, z, v, o); };
const F = (name, o) => ({ fach: 1, name, ...o }), SCHUB = F('Schublade'), TUER = F('Schrank'), TRUHE = F('Truhe'), KISTE = F('Kiste'), V1 = { versteck: 'schrank', name: 'Schrank' }, V2 = { versteck: 'bett', name: 'Bett' }, V3 = { versteck: 'tisch', name: 'Tisch' };
// Halle
an('halle', 'n', 10.25, 'uhr', { ding: 'uhr' }); an('halle', 'o', 8, 'kommode', SCHUB); an('halle', 's', 9.6, 'nacht', SCHUB); an('halle', 'o', 7, 'sessel'); setz('halle', 'theke', 12.5, 13.1, 3, { versteck: 'theke', name: 'Rezeption' });
// Hinterer Flur
an('flur1', 'w', 2.5, 'kommode', SCHUB); an('flur1', 's', 9.6, 'schrank', V1); an('flur1', 'o', 5.3, 'nacht', SCHUB); 
// Bibliothek
for (const z of [7.2, 8.7, 10.2, 11.7]) an('bib', 'w', z, 'buecherregal', { buecher: 1 }); for (const x of [4.8, 6.3]) an('bib', 'n', x, 'buecherregal', { buecher: 1 }); an('bib', 's', 6, 'kommode', SCHUB); an('bib', 'o', 9.5, 'kartei', SCHUB); an('bib', 's', 1.2, 'schrank', V1);
setz('bib', 'couch', 3.6, 12.6, 2); setz('bib', 'sessel', 2.4, 10.6, 1); setz('bib', 'rundtisch', 4, 10.6, 0, { klein: 0.75 }); an('bib', 'o', 12, 'konsole', { ding: 'grammofon' }); an('bib', 'o', 7.4, 'statue', { klein: 0.8 });
// Büro
an('buero', 'n', 4, 'buecherregal', { buecher: 1 }); an('buero', 'n', 5.6, 'kartei', SCHUB); setz('buero', 'esstisch', 3.6, 2.9, 0, { ...V3, name: 'Schreibtisch' }); setz('buero', 'sessel', 3.6, 1.7, 0); an('buero', 'w', 1.5, 'kommode', SCHUB); an('buero', 'w', 4.6, 'schrank', V1); an('buero', 's', 6, 'tresor', { ding: 'tresor' });
// Speisesaal
setz('speise', 'esstisch', 17, 10.3, 0, V3); setz('speise', 'esstisch', 19.3, 10.3, 0, V3); for (const x of [16.4, 17.6, 18.8, 20]) { if (x < 17 || x === 20) setz('speise', 'stuhl2', x, 11.5, 2); if (x !== 17.6) setz('speise', 'stuhl2', x, 9.1, 0); } an('speise', 'o', 13, 'buffet', TUER); an('speise', 's', 16, 'kommode', SCHUB); an('speise', 'o', 8, 'anrichte', TUER); an('speise', 'n', 15.3, 'schrank', V1); setz('speise', 'rundtisch', 19, 13.6, 0, { klein: 0.75 });
// Küche
an('kueche', 'n', 15.2, 'kueche', TUER); an('kueche', 'n', 16.6, 'herd'); an('kueche', 'n', 17.3, 'herd'); an('kueche', 'n', 18.8, 'aufzug', { ding: 'aufzug' }); an('kueche', 'n', 20.4, 'kueche', TUER); an('kueche', 'o', 2.4, 'anrichte', TUER); an('kueche', 'o', 4.6, 'schrank', { ...V1, name: 'Speiseschrank' }); setz('kueche', 'esstisch', 17.6, 3.2, 0, V3); an('kueche', 's', 15.4, 'kartei', SCHUB);
// Flur oben
an('flur2', 'n', 5.2, 'kommode', SCHUB); an('flur2', 's', 11.9, 'schrank', { ...V1, name: 'Wäscheschrank', klein: 0.8 }); an('flur2', 's', 21.3, 'nacht', SCHUB); an('flur2', 'w', 7, 'statue', { klein: 0.75 }); an('flur2', 's', 15.6, 'sessel');
// Zimmer 10
an('z10', 'n', 1.7, 'hbett', { ...V2 }); an('z10', 'n', 3, 'nacht', SCHUB); an('z10', 'n', 4.8, 'kommode', SCHUB); an('z10', 'w', 4.3, 'schrank', V1); an('z10', 'o', 4.6, 'nacht', SCHUB);
// Bad
setz('bad', 'wanne', 6.75, 4.6, 0); an('bad', 'n', 7.2, 'becken'); an('bad', 'n', 8.4, 'toilette'); an('bad', 'o', 4.6, 'kueche', TUER); an('bad', 'n', 9.55, 'nacht', SCHUB); setz('bad', 'schirm', 8, 1.9, 0, { klein: 0.9, versteck: 'schirm', name: 'Wandschirm' });
// Klaras Zimmer
an('kind', 'n', 11, 'kinderbett', V2); an('kind', 'n', 12.1, 'nacht', SCHUB); an('kind', 'n', 13.6, 'kommode', SCHUB); an('kind', 'o', 1.6, 'puppenhaus'); an('kind', 'o', 4.4, 'schrank', V1); setz('kind', 'schaukel', 11.2, 4.7, 1); setz('kind', 'rundtisch', 13.4, 3.4, 0, { klein: 0.62, ding: 'spieluhr' }); an('kind', 'o', 2.8, 'truhe', TRUHE);
// Zimmer 11
an('z11', 'o', 2, 'bett', V2); an('z11', 'n', 20, 'kommode', SCHUB); an('z11', 'w', 2.4, 'schrank', V1); an('z11', 'o', 4.2, 'nacht', SCHUB); an('z11', 'w', 4.7, 'truhe', TRUHE);
// Zimmer 12
an('z12', 'w', 11.5, 'hbett', { ...V2 }); an('z12', 'w', 10, 'nacht', SCHUB); an('z12', 's', 4, 'kommode', SCHUB); an('z12', 'o', 13.4, 'schrank', V1); setz('z12', 'sessel', 5.2, 11, 3); setz('z12', 'rundtisch', 4.4, 12.2, 0, { klein: 0.7 }); an('z12', 'o', 9.6, 'buffet', TUER); an('z12', 'w', 13.6, 'nacht', SCHUB);
// Zimmer 14 mit dem Schrank vor der geheimen Tür
setz('z14', 'schrank', 14.86, 12, 1, { ding: 'schrank14' }); an('z14', 'o', 11, 'hbett', V2); an('z14', 'o', 12.5, 'nacht', SCHUB); an('z14', 's', 18, 'kommode', SCHUB); an('z14', 's', 20.6, 'schrank', V1); setz('z14', 'couch', 17.4, 11.2, 1); an('z14', 'w', 9, 'nacht', SCHUB);
// Zimmer 13
an('z13', 'n', 11.6, 'kinderbett', {}); an('z13', 'n', 12.7, 'nacht'); setz('z13', 'rundtisch', 11.7, 11.8, 0, { klein: 0.7, ding: 'tisch13' }); an('z13', 'w', 13.4, 'puppenhaus'); setz('z13', 'schaukel', 10.6, 10.9, 1); an('z13', 's', 12.4, 'kommode');
// Dachboden
setz('dach', 'truhe', 12.6, 3, 1, TRUHE); setz('dach', 'truhe', 19.6, 8.6, 3, TRUHE); setz('dach', 'kiste', 18.9, 2.6, 3, KISTE); setz('dach', 'kiste', 13, 9.4, 1, KISTE); setz('dach', 'kommode', 16, 11.4, 2, SCHUB); setz('dach', 'spinnrad', 14.2, 6.6, 1); setz('dach', 'schaukel', 18.2, 10.2, 3); setz('dach', 'schrank', 14, 1, 0, { ...V1, klein: 0.9 }); setz('dach', 'bett', 19.4, 5.6, 0, V2); setz('dach', 'leiter', 13.4, 11.2, 0); setz('dach', 'fass', 12.4, 7.2, 0); setz('dach', 'schirm', 17, 8.2, 1, { versteck: 'schirm', name: 'Wandschirm' });
// Heizungskeller
an('heiz', 'w', 2.2, 'kessel'); an('heiz', 'n', 3.6, 'strom', { ding: 'strom', hoch: 1.5 }); setz('heiz', 'kohle', 1.2, 5.4, 0); an('heiz', 's', 4.4, 'schrank', { ...V1, name: 'Werkzeugschrank' }); an('heiz', 'n', 2, 'kiste', KISTE); an('heiz', 'o', 5, 'kiste', { ...KISTE });
// Waschküche
an('wasch', 'w', 8, 'waschtrog'); an('wasch', 'w', 9.6, 'waschtrog'); an('wasch', 's', 1.4, 'kueche', TUER); an('wasch', 's', 3.2, 'schrank', V1); an('wasch', 'o', 11.8, 'kommode', SCHUB); an('wasch', 'n', 4.4, 'regal'); setz('wasch', 'schirm', 3.4, 9.2, 0, { versteck: 'schirm', name: 'Wäsche' });
// Kellerflur
an('kflur', 's', 6.8, 'kartei', SCHUB); an('kflur', 'w', 6.4, 'regal'); an('kflur', 'o', 7.6, 'fass');
// Weinkeller
for (const x of [9.2, 10.1, 11, 11.9]) an('wein', 'n', x, 'weinfass'); an('wein', 'o', 3, 'weinfass'); an('wein', 'o', 4, 'weinfass'); setz('wein', 'regal', 10.4, 5.2, 0, { flaschen: 1 }); setz('wein', 'regal', 11.4, 5.2, 0, { flaschen: 1 }); an('wein', 's', 9.4, 'regal', { flaschen: 1 }); an('wein', 'o', 5.8, 'truhe', TRUHE); an('wein', 's', 10.8, 'kiste', KISTE); an('wein', 'n', 13.6, 'schrank', V1);
// Vorratskeller
an('vorrat', 'o', 8.6, 'regal'); an('vorrat', 'o', 9.7, 'regal'); an('vorrat', 's', 14.4, 'anrichte', TUER); setz('vorrat', 'esstisch', 11.4, 10.4, 0, V3); an('vorrat', 's', 9.4, 'kiste', KISTE); an('vorrat', 'n', 10, 'kueche', TUER); an('vorrat', 's', 12.2, 'weinfass'); an('vorrat', 'o', 11.6, 'kiste', KISTE);
// Stellfläche jedes Möbels
for (const m of moebel) { const g = MASS[m.art], k = m.klein || 1, w = m.v % 2, s = m.v < 2 ? 1 : -1; m.i = moebel.indexOf(m); const l = [g[0] * k, g[1] * k, g[3] * k, g[4] * k], x = w ? [l[2] * s, l[3] * s] : [l[0] * s, l[1] * s], z = w ? [-l[0] * s, -l[1] * s] : [l[2] * s, l[3] * s]; m.kasten = { x0: m.x + Math.min(...x), x1: m.x + Math.max(...x), z0: m.z + Math.min(...z), z1: m.z + Math.max(...z), h: (m.hoch || 0) + g[2] * k, u: m.hoch || 0 }; }
export const vorn = (m, d = 0.75) => { const g = MASS[m.art], [a, b] = V[m.v], t = g[4] * (m.klein || 1) + d; return [m.x + a * t, m.z + b * t]; };
export const faecher = moebel.filter(m => m.fach), verstecke = moebel.filter(m => m.versteck), dinge = Object.fromEntries(moebel.filter(m => m.ding).map(m => [m.ding, m]));
dinge.haus = { ding: 'haus', raum: 'halle', e: 1, x: 11.5, z: 15, v: 2, art: 'haus' }; dinge.zettel = { ding: 'zettel', raum: 'halle', e: 1, x: 12.4, z: 12.7, v: 3, art: 'zettel' }; dinge.klingel = { ding: 'klingel', raum: 'halle', e: 1, x: 12.4, z: 13.7, v: 3, art: 'klingel' };
/* Fenster: Raum, Wand, Stelle */
export const fenster = [['halle', 's', 9.2], ['halle', 's', 13.2], ['bib', 'w', 13.2], ['bib', 's', 3.6], ['buero', 'w', 3], ['buero', 'n', 2.2], ['speise', 'o', 10.6], ['speise', 's', 18.4], ['speise', 's', 20.4], ['kueche', 'o', 3.6], ['z10', 'n', 3.8], ['z10', 'w', 2.4], ['bad', 'n', 7.8], ['kind', 'n', 14.9], ['z11', 'n', 21], ['z11', 'o', 5.2], ['z12', 's', 2.2], ['z12', 's', 5.8], ['z14', 's', 16.4], ['z14', 'o', 9], ['z13', 's', 10.8], ['flur2', 'o', 7], ['dach', 's', 14.9]];
/* Flaschen und Vasen am Boden: Wer hineinläuft, macht Lärm. Jede Runde stehen nur einige davon da */
export const stolper = [['halle', 10.6, 9.6], ['halle', 13.2, 9.2], ['flur1', 11, 3.4], ['bib', 6.4, 10.8], ['bib', 5.6, 13.4], ['buero', 5.6, 3.6], ['speise', 15.2, 12.6], ['speise', 18.2, 7.6], ['kueche', 19.8, 4.4], ['kueche', 16.2, 4.8], ['flur2', 6.4, 7.3], ['flur2', 14.8, 6.8], ['flur2', 1.6, 7], ['z10', 3.4, 3.4], ['z11', 19.9, 3.6], ['z12', 2.9, 9], ['z12', 6, 12.4], ['z14', 16.6, 9.6], ['z14', 19, 12.8], ['kflur', 6.6, 5.2], ['kflur', 7.2, 9.2], ['heiz', 3.4, 4], ['wein', 12.8, 5.9], ['wein', 9.4, 4.2], ['vorrat', 13.4, 9.6], ['wasch', 2.6, 11], ['dach', 15.2, 9.2], ['dach', 18.8, 4]].map(([raum, x, z]) => ({ raum, x, z, e: raeume[raum].e }));
export const START = [[11.5, 12.6], [10.6, 13.6], [11, 11.4], [10.4, 12]].map(([x, z]) => ({ x, z, e: 1, w: 0 }));
/* Hier wacht man auf, wenn er einen erwischt hat */
export const WACH = [['z10', 3.6, 2.6], ['z11', 19.2, 4.6], ['z12', 3.2, 12.9], ['bib', 3.4, 9.2], ['kueche', 16.4, 1.6], ['speise', 20.6, 12]].map(([raum, x, z]) => ({ raum, x, z, e: raeume[raum].e, w: PI }));

/* ---- Hindernisse je Etage: { x0, x1, z0, z1, h (Höhe), t (Türnummer) } ---- */
export const boxen = [[], [], [], []]; const zu = (e, x0, x1, z0, z1, h = HOCH, x = {}) => boxen[e].push({ x0, x1, z0, z1, h, u: 0, ...x }), D = 0.1;
export const waende = []; // sichtbare Wandstücke: { raum, wand, a, b, u, o } (von a bis b, Höhe u bis o)
for (const r of Object.values(raeume)) for (const w of ['n', 's', 'w', 'o']) {
  const quer = w === 'n' || w === 's', wo = { n: r.z0, s: r.z1, w: r.x0, o: r.x1 }[w], [a, b] = quer ? [r.x0, r.x1] : [r.z0, r.z1], l = tueren.filter(t => t.e === r.e && t.q === (quer ? 'x' : 'z') && Math.abs((quer ? t.z : t.x) - wo) < 0.01 && (quer ? t.x : t.z) > a && (quer ? t.x : t.z) < b).map(t => [(quer ? t.x : t.z) - t.w / 2, (quer ? t.x : t.z) + t.w / 2, t.art === 'offen' && !t.b ? HOCH - 0.35 : t.art === 'offen' ? 2.5 : TUERH]).sort((p, q) => p[0] - q[0]);
  let p = a; const st = (x, y) => { if (y - x < 0.01) return; waende.push({ raum: r.id, wand: w, a: x, b: y, u: 0, o: HOCH }); const i = wo + (w === 'n' || w === 'w' ? D : -D); if (quer) zu(r.e, x, y, Math.min(wo, i), Math.max(wo, i)); else zu(r.e, Math.min(wo, i), Math.max(wo, i), x, y); };
  for (const [x, y, h] of l) { st(p, x); waende.push({ raum: r.id, wand: w, a: x, b: y, u: h, o: HOCH }); p = y; } st(p, b);
}
for (const t of treppen) for (const e of [t.von, t.von + 1]) { const laengs = t.q === 'z', ende = e === t.von ? t.b : t.a, s = Math.sign(t.b - t.a) * (e === t.von ? 1 : -1), voll = t.id === 'keller' || e === t.von || t.id === 'haupt' && e === 2 ? HOCH : 1.05; // Geländer oder Wand
  if (laengs) { zu(e, t.x0 - 0.1, t.x0, t.z0, t.z1, voll); zu(e, t.x1, t.x1 + 0.1, t.z0, t.z1, voll); zu(e, t.x0, t.x1, Math.min(ende, ende + s * 0.1), Math.max(ende, ende + s * 0.1), voll); } else { zu(e, t.x0, t.x1, t.z0 - 0.1, t.z0, voll); zu(e, t.x0, t.x1, t.z1, t.z1 + 0.1, voll); zu(e, Math.min(ende, ende + s * 0.1), Math.max(ende, ende + s * 0.1), t.z0, t.z1, voll); } }
zu(1, 12.5, 12.7, 0, 0.2); zu(1, 12.5, 12.7, 1.3, 1.5); // Wand um die Kellertür
zu(3, 10, 11.7, 0, 12); zu(3, 20.3, 22, 0, 12); // Dachschräge
for (const m of moebel) { const k = m.kasten; if (m.art === 'strom') continue; zu(m.e, k.x0, k.x1, k.z0, k.z1, k.h, { m: m.i }); }
tueren.forEach((t, i) => { if (t.art === 'offen') return; const b = t.w / 2; if (t.q === 'x') zu(t.e, t.x - b, t.x + b, t.z - 0.06, t.z + 0.06, HOCH, { t: i }); else zu(t.e, t.x - 0.06, t.x + 0.06, t.z - b, t.z + b, HOCH, { t: i }); });
{ const b = boxen[2].find(b => b.m === dinge.schrank14.i); zu(2, b.x0, b.x1, b.z0 - 1.72, b.z1 - 1.72, b.h, { nach: 1 }); } // hierhin wird der Schrank geschoben
/* offen(i): Ist Tür i offen? schrank = steht der Schrank vor der geheimen Tür noch? */
const gilt = (b, offen) => (b.nach ? offen(NR.geheim) : b.t === undefined ? b.m === undefined || b.m !== dinge.schrank14.i || !offen(NR.geheim) : !offen(b.t));
export const stoesst = (e, x, z, offen, r = R) => boxen[e].some(b => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1 && gilt(b, offen));
/* Geht mit Rutschen an den Wänden; p = { x, z, e, y } */
export function gehe(p, dx, dz, offen, r = R) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.12)); for (let i = 0; i < n; i++) for (const [a, b] of [[dx / n, 0], [0, dz / n]]) { if (!a && !b) continue; if (!stoesst(p.e, p.x + a, p.z + b, offen, r) || stoesst(p.e, p.x, p.z, offen, r) && !stoesst(p.e, p.x + a, p.z + b, offen, r * 0.5)) { p.x += a; p.z += b; const h = hoehe(p.e, p.x, p.z); p.e = h.e; p.y = h.y; } } return p; }
/* Freie Sicht auf einer Etage; hoch = Augenhöhe: Niedrige Möbel stören nur Geduckte */
export function sicht(e, x, z, u, w, offen, hoch = 1.4) { const dx = u - x, dz = w - z; for (const b of boxen[e]) { if (b.h < hoch || b.u > hoch || !gilt(b, offen)) continue; let a = 0, c = 1; for (const [q, d, l, h] of [[x, dx, b.x0, b.x1], [z, dz, b.z0, b.z1]]) { if (Math.abs(d) < 1e-9) { if (q < l || q > h) { a = 2; } continue; } const s = (l - q) / d, t = (h - q) / d; a = Math.max(a, Math.min(s, t)); c = Math.min(c, Math.max(s, t)); } if (a <= c) return false; } return true; }
/* Strahl bis zum ersten Hindernis, für Licht und Schrift an der Wand */
export function strahl(e, x, z, w, offen, max = 14, hoch = 1.4) { const dx = -Math.sin(w), dz = -Math.cos(w); let t = max; for (const b of boxen[e]) { if (b.h < hoch || b.u > hoch || !gilt(b, offen)) continue; let a = 0, c = t; for (const [q, d, l, h] of [[x, dx, b.x0, b.x1], [z, dz, b.z0, b.z1]]) { if (Math.abs(d) < 1e-9) { if (q < l || q > h) a = 99; continue; } const s = (l - q) / d, k = (h - q) / d; a = Math.max(a, Math.min(s, k)); c = Math.min(c, Math.max(s, k)); } if (a <= c) t = a; } return t; }
export const raumBei = (e, x, z) => { for (const r of Object.values(raeume)) if (r.e === e && x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return r.id; for (const t of treppen) if ((e === t.von || e === t.von + 1) && x >= t.x0 - 0.2 && x <= t.x1 + 0.2 && z >= t.z0 - 0.2 && z <= t.z1 + 0.2) return { haupt: 'flur2', keller: 'kflur', dach: 'dach' }[t.id]; return ''; };

/* ---- Wege über alle Etagen: Raster mit halben Metern ---- */
const B = 44, H = 30, F4 = B * H; let netz = null; // Feld = e * F4 + zeile * B + spalte
export const mitte = i => { const q = i % F4; return { e: Math.floor(i / F4), x: (q % B) / 2 + 0.25, z: Math.floor(q / B) / 2 + 0.25 }; }, feld = (e, x, z) => e * F4 + Math.max(0, Math.min(H - 1, Math.floor(z * 2))) * B + Math.max(0, Math.min(B - 1, Math.floor(x * 2)));
const N = R + 0.015; // etwas Luft, damit man nirgends hängen bleibt
function baue() { // 0 = frei, 1 = Wand, 2 + i = Tür i
  const n = new Int16Array(F4 * 4).fill(1); for (let i = 0; i < n.length; i++) { const { e, x, z } = mitte(i), tr = hoehe(e, x, z).t; if (!raumBei(e, x, z) && !tr) continue; if (tr && hoehe(e, x, z).e !== e) continue; if (boxen[e].some(b => b.t === undefined && x + N > b.x0 && x - N < b.x1 && z + N > b.z0 && z - N < b.z1 && b.m !== dinge.schrank14.i)) continue; n[i] = 0; const s = boxen[e].find(b => b.m === dinge.schrank14.i && x + R > b.x0 && x - R < b.x1 && z + R > b.z0 && z - R < b.z1); if (s) { n[i] = 2 + NR.geheim; continue; } const t = boxen[e].find(b => b.t !== undefined && x + 0.24 > b.x0 && x - 0.24 < b.x1 && z + 0.24 > b.z0 && z - 0.24 < b.z1); if (t) n[i] = 2 + t.t; } return n;
}
/* Nächstes begehbares Feld */
function nahe(i) { if (netz[i] !== 1) return i; const { e, x, z } = mitte(i); let b = -1, d = 9; for (let k = e * F4; k < (e + 1) * F4; k++) if (netz[k] === 0) { const m = mitte(k), q = (m.x - x) ** 2 + (m.z - z) ** 2; if (q < d) { d = q; b = k; } } return b; }
/* Weg als Liste von Feldmitten; darf(i) = darf durch Tür i gehen. Liefert null, wenn es keinen gibt */
export function weg(von, nach, darf) {
  netz ||= baue(); const a = nahe(feld(von.e, von.x, von.z)), z = nahe(feld(nach.e, nach.x, nach.z)); if (a < 0 || z < 0) return null; if (a === z) return [];
  const vor = new Int32Array(netz.length).fill(-1), kosten = new Float32Array(netz.length).fill(1e9), offen = [[0, a]]; kosten[a] = 0; const geht = i => netz[i] === 0 || netz[i] > 1 && darf(netz[i] - 2), rein = (k, i) => { let j = offen.push([k, i]) - 1; while (j) { const q = (j - 1) >> 1; if (offen[q][0] <= offen[j][0]) break; [offen[q], offen[j]] = [offen[j], offen[q]]; j = q; } }, raus = () => { const o = offen[0], l = offen.pop(); if (offen.length) { offen[0] = l; let j = 0; for (;;) { let q = j * 2 + 1; if (q >= offen.length) break; if (q + 1 < offen.length && offen[q + 1][0] < offen[q][0]) q++; if (offen[j][0] <= offen[q][0]) break; [offen[q], offen[j]] = [offen[j], offen[q]]; j = q; } } return o; }, zm = mitte(z);
  while (offen.length) { const [, i] = raus(); if (i === z) break; const q = i % F4, c = q % B, r = Math.floor(q / B), e = Math.floor(i / F4);
    const pruef = (j, k) => { if (k < kosten[j] - 1e-6) { kosten[j] = k; vor[j] = i; const m = mitte(j); rein(k + Math.hypot(m.x - zm.x, m.z - zm.z) + Math.abs(m.e - zm.e) * 3, j); } };
    for (let dr = -1; dr < 2; dr++) for (let dc = -1; dc < 2; dc++) { if (!dr && !dc || c + dc < 0 || c + dc >= B || r + dr < 0 || r + dr >= H) continue; const j = i + dr * B + dc; let ziel = j; if (!geht(j)) { // auf der Treppe geht es in der anderen Etage weiter
          const m = mitte(j), h = hoehe(e, m.x, m.z); const v = mitte(i); if (h.e === e || !h.t || hoehe(e, v.x, v.z).t !== h.t) continue; ziel = h.e * F4 + (j % F4); if (!geht(ziel) || dr && dc) continue; } else if (dr && dc && !(geht(i + dr * B) && geht(i + dc))) continue; pruef(ziel, kosten[i] + (dr && dc ? 0.71 : 0.5) + (netz[ziel] > 1 ? 0.4 : 0)); } }
  if (vor[z] < 0) return null; const l = []; for (let i = z; i !== a; i = vor[i]) l.push(mitte(i)); return l.reverse();
}
/* Abstand bis zum Möbel (nicht bis zur Mitte) */
export const abstand = (m, x, z) => { const k = m.kasten; return k ? Math.hypot(Math.max(k.x0 - x, 0, x - k.x1), Math.max(k.z0 - z, 0, z - k.z1)) : Math.hypot(m.x - x, m.z - z); };
/* Freies Feld, von dem aus man das Möbel erreicht, am liebsten davor */
export function stelle(m) { netz ||= baue(); const [vx, vz] = vorn(m, 0.5); let b = null, d = 1e9; for (let i = m.e * F4; i < (m.e + 1) * F4; i++) { if (netz[i]) continue; const q = mitte(i); if (raumBei(m.e, q.x, q.z) !== m.raum) continue; const a = abstand(m, q.x, q.z), w = Math.hypot(q.x - vx, q.z - vz) + (a > 0.8 ? 50 : 0); if (w < d) { d = w; b = [q.x, q.z]; } } return b; }
/* Freier Platz in einem Raum; zufall = irgendeiner, sonst nahe der Mitte */
const plaetze = {}; export function freiIn(raum, zufall = false) { netz ||= baue(); const r = raeume[raum]; const l = (plaetze[raum] ||= Array.from({ length: F4 }, (_, k) => r.e * F4 + k).filter(i => { if (netz[i]) return false; const q = mitte(i); return raumBei(r.e, q.x, q.z) === raum && !hoehe(r.e, q.x, q.z).t; }).map(mitte).sort((a, b) => Math.hypot(a.x - (r.x0 + r.x1) / 2, a.z - (r.z0 + r.z1) / 2) - Math.hypot(b.x - (r.x0 + r.x1) / 2, b.z - (r.z0 + r.z1) / 2))); return l.length ? { ...l[zufall ? Math.floor(Math.random() * l.length) : 0] } : null; }
export const laenge = (p, l) => { let s = 0, a = p; for (const q of l) { s += Math.hypot(q.x - a.x, q.z - a.z); a = q; } return s; };
/* Führt der Weg l gleich durch diese Tür? */
export const quert = (t, w, l) => { let a = w; for (const q of l.slice(0, 5)) { if (t.q === 'x' ? (a.z - t.z) * (q.z - t.z) <= 0 && Math.abs(q.x - t.x) < t.w / 2 : (a.x - t.x) * (q.x - t.x) <= 0 && Math.abs(q.z - t.z) < t.w / 2) return true; a = q; } return false; };
