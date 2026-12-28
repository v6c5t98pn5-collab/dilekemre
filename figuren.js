/* Die sechs Figuren und die Wellensittiche: Aussehen für 2D (SVG) und 3D (Arena) */
export const FIG = {
  dilek: { name: 'Dilek', haut: '#f6cfae', haar: '#6f4122', haar2: '#8a5530', auge: '#1f9ea3', auge2: '#3c86d6', brau: '#54301a', top: '#f27fb0', hose: '#1f2029', schuh: '#e0558f', bg: '#ffe487', stil: 'lang', frau: true },
  emre: { name: 'Emre', haut: '#eebf97', haar: '#5a3519', haar2: '#7a4b27', auge: '#2f9b4a', auge2: '#58b96a', brau: '#452711', top: '#8c1c2c', hose: '#1f2029', schuh: '#f1f1f1', bg: '#bfe8c8', stil: 'locken', bart: 'voll' },
  mira: { name: 'Ayla', haut: '#d79f74', haar: '#1d1a26', haar2: '#373146', auge: '#5b3a22', auge2: '#7a5232', brau: '#1d1a26', top: '#e5484d', hose: '#2a2a3a', schuh: '#ffd33d', bg: '#ffc9c4', stil: 'bob', frau: true },
  leon: { name: 'Leon', haut: '#fbdcc0', haar: '#e3b04b', haar2: '#f2cb74', auge: '#3a7fd0', auge2: '#6aa7ea', brau: '#b98a32', top: '#f07f2e', hose: '#4c5a70', schuh: '#2b2b38', bg: '#cde3ff', stil: 'kurz' },
  aylin: { name: 'Gül', haut: '#f9d3b7', haar: '#b5432a', haar2: '#d0603f', auge: '#7d6a28', auge2: '#a58d3c', brau: '#8c3320', top: '#1f8fb0', hose: '#6a3f6b', schuh: '#ffffff', bg: '#d8ccff', stil: 'dutt', frau: true, brille: true },
  kaan: { name: 'Mustafa', haut: '#c98d61', haar: '#17151b', haar2: '#2d2933', auge: '#4a3020', auge2: '#6b4a33', brau: '#17151b', top: '#22304a', hose: '#6b7280', schuh: '#e5484d', bg: '#a9e4de', stil: 'kappe', bart: 'kurz', kappe: '#12a594' }
};
/* Der Endboss: nicht wählbar */
export const JOSEF = { name: 'Josef', haut: '#e9b993', haar: '#3b2a20', haar2: '#523c2e', auge: '#ff3b30', auge2: '#ff8a3d', brau: '#2a1c14', top: '#23262f', hose: '#3a4256', schuh: '#e8edf3', bg: '#ffb38a', stil: 'boss', brille: true };
export const VOGEL = {
  gelb: { kopf: '#ffe14d', bauch: '#ffd21f', fluegel: '#f3b400', streif: '#c98a00', backe: '#ff9d2e', schwanz: '#e8a800' },
  weiss: { kopf: '#ffffff', bauch: '#f4f9ff', fluegel: '#dcecfb', streif: '#3d92ea', backe: '#3d92ea', schwanz: '#3d92ea' },
  hell: { kopf: '#fff6ad', bauch: '#a9defa', fluegel: '#fff1a0', streif: '#6fbfe8', backe: '#7cc8f0', schwanz: '#7cc8f0' }
};
export const VOEGEL = ['gelb', 'weiss', 'hell'];

/* Die Bilder entstehen aus den 3D-Modellen, siehe werkzeug/bilder.html */
const B = 'bilder/';
/* Rundes Porträt */
export const kopf = id => `<img class="kopf" src="${B}kopf-${id}.webp" width="200" height="200" alt="${(FIG[id] || JOSEF).name}" style="background:${(FIG[id] || JOSEF).bg}">`;
/* Nur der Kopf, ohne Hintergrund */
export const kopfFrei = id => `${B}frei-${id}.webp`;
export const vogelBild = (art, n = 0) => `${B}vogel-${art}-${n}.webp`;
export const vogel = (art, klasse = '') => `<span class="vogel ${klasse}"><img src="${vogelBild(art, 0)}" alt=""><img src="${vogelBild(art, 1)}" alt=""></span>`;
/* Ganze Figur; bei Dilek fliegen immer die drei Wellensittiche mit */
export const figur = (id, klasse = '') => `<div class="figur ${klasse}"><img src="${B}figur-${id}.webp" width="360" height="630" alt="${FIG[id].name}">${id === 'dilek' ? VOEGEL.map(a => vogel(a, 'v-' + a)).join('') : ''}</div>`;
