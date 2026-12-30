import { bildnis } from './spiele/bildnis.js';
/* Die sechs Figuren und die Wellensittiche: Aussehen für 2D (SVG) und 3D (Arena) */
export const FIG = {
  dilek: { name: 'Dilek', haut: '#f6cfae', haar: '#6f4122', haar2: '#8a5530', auge: '#1f9ea3', auge2: '#3c86d6', brau: '#54301a', top: '#f27fb0', hose: '#1f2029', schuh: '#e0558f', bg: '#ffe487', stil: 'lang', frau: true },
  emre: { name: 'Emre', haut: '#eebf97', haar: '#5a3519', haar2: '#7a4b27', auge: '#2f9b4a', auge2: '#58b96a', brau: '#452711', top: '#8c1c2c', hose: '#1f2029', schuh: '#f1f1f1', bg: '#bfe8c8', stil: 'locken', bart: 'voll' },
  mira: { name: 'Demet', haut: '#f6cfae', haar: '#6f4122', haar2: '#8a5530', auge: '#1f9ea3', auge2: '#3c86d6', brau: '#54301a', top: '#3f8fe8', hose: '#27498c', schuh: '#8fd0ff', bg: '#c4e1ff', stil: 'kinn', frau: true },
  leon: { name: 'Lina', haut: '#fbdcc0', haar: '#ecbb52', haar2: '#f9d987', auge: '#3a7fd0', auge2: '#6aa7ea', brau: '#b98a32', top: '#f07f2e', hose: '#c2491c', schuh: '#6b3f22', bg: '#cde3ff', stil: 'zoepfe', frau: true },
  aylin: { name: 'Gül', haut: '#f9d3b7', haar: '#b5432a', haar2: '#d0603f', auge: '#7d6a28', auge2: '#a58d3c', brau: '#8c3320', top: '#1f8fb0', hose: '#6a3f6b', schuh: '#ffffff', bg: '#d8ccff', stil: 'dutt', frau: true, brille: true },
  kaan: { name: 'Josef', haut: '#f2cbaa', haar: '#231b1a', haar2: '#41322d', auge: '#4a3020', auge2: '#7a5638', brau: '#231b1a', top: '#23252e', hose: '#3d6db3', schuh: '#1d1d24', bg: '#a9e4de', stil: 'scheitel', bund: '#14151b' }
};
/* Licht der Figur auf der Startseite: Hauptfarbe und zweite Farbe */
export const LICHT = { dilek: ['#ff7fc0', '#ffe56b'], emre: ['#ff3a34', '#ffb52e'], mira: ['#4fa8ff', '#ffb3da'], leon: ['#ff9a1f', '#fff0a0'], aylin: ['#ff3f7f', '#a6f27a'], kaan: ['#14e0c8', '#7fb8ff'] };
/* Der Endboss: nicht wählbar */
export const LAIDA = { name: 'Laida', haut: '#f6efec', haar: '#8f8894', haar2: '#c9c3cc', auge: '#ff3b30', auge2: '#ff8a3d', brau: '#5a5260', top: '#7a1f3d', hose: '#2c2233', schuh: '#1b151f', bg: '#c98aa0', stil: 'laida', frau: true, brille: true };
export const VOGEL = {
  gelb: { kopf: '#ffe14d', bauch: '#ffd21f', fluegel: '#f3b400', streif: '#c98a00', backe: '#ff9d2e', schwanz: '#e8a800' },
  weiss: { kopf: '#ffffff', bauch: '#f4f9ff', fluegel: '#dcecfb', streif: '#3d92ea', backe: '#3d92ea', schwanz: '#3d92ea' },
  hell: { kopf: '#fff6ad', bauch: '#a9defa', fluegel: '#fff1a0', streif: '#6fbfe8', backe: '#7cc8f0', schwanz: '#7cc8f0' }
};
export const VOEGEL = ['gelb', 'weiss', 'hell'];

/* Die Bilder entstehen aus den 3D-Modellen, siehe werkzeug/bilder.html */
const B = 'bilder/';
/* Rundes Porträt */
const BOSS = { clown: { name: 'Clown', bg: '#8fc7f0' }, loewe: { name: 'Löwe', bg: '#f0c878' } };
/* aus = Aussehen aus dem Shop; dann kommt das Bild aus spiele/bildnis.js */
export const kopf = (id, aus) => { const f = FIG[id] || BOSS[id] || LAIDA; return `<img class="kopf" ${aus ? bildnis('kopf', id, aus) : `src="${B}kopf-${id}.webp"`} width="200" height="200" alt="${f.name}" style="background:${f.bg}">`; };
/* Nur der Kopf, ohne Hintergrund */
export const kopfFrei = id => `${B}frei-${id}.webp`;
export const vogelBild = (art, n = 0) => `${B}vogel-${art}-${n}.webp`;
export const vogel = (art, klasse = '') => `<span class="vogel ${klasse}"><img src="${vogelBild(art, 0)}" alt=""><img src="${vogelBild(art, 1)}" alt=""></span>`;
/* Ganze Figur; bei Dilek fliegen immer die drei Wellensittiche mit */
export const figur = (id, klasse = '', aus = '') => `<div class="figur ${klasse}"><img ${aus ? bildnis('figur', id, aus) : `src="${B}figur-${id}.webp"`} width="360" height="630" alt="${FIG[id].name}">${id === 'dilek' ? VOEGEL.map(a => vogel(a, 'v-' + a)).join('') : ''}</div>`;
