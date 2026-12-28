/* Die sechs Figuren und die Wellensittiche: Aussehen für 2D (SVG) und 3D (Arena) */
export const FIG = {
  dilek: { name: 'Dilek', haut: '#f6cfae', haar: '#6f4122', haar2: '#8a5530', auge: '#1f9ea3', auge2: '#3c86d6', brau: '#54301a', top: '#7a5bd0', hose: '#2f4d86', schuh: '#ffffff', bg: '#ffe487', stil: 'lang', frau: true },
  emre: { name: 'Emre', haut: '#eebf97', haar: '#5a3519', haar2: '#7a4b27', auge: '#2f9b4a', auge2: '#58b96a', brau: '#452711', top: '#2c9a63', hose: '#33415c', schuh: '#f1f1f1', bg: '#bfe8c8', stil: 'locken' },
  mira: { name: 'Mira', haut: '#d79f74', haar: '#1d1a26', haar2: '#373146', auge: '#5b3a22', auge2: '#7a5232', brau: '#1d1a26', top: '#e5484d', hose: '#2a2a3a', schuh: '#ffd33d', bg: '#ffc9c4', stil: 'bob', frau: true },
  leon: { name: 'Leon', haut: '#fbdcc0', haar: '#e3b04b', haar2: '#f2cb74', auge: '#3a7fd0', auge2: '#6aa7ea', brau: '#b98a32', top: '#f07f2e', hose: '#4c5a70', schuh: '#2b2b38', bg: '#cde3ff', stil: 'kurz' },
  aylin: { name: 'Aylin', haut: '#f9d3b7', haar: '#b5432a', haar2: '#d0603f', auge: '#7d6a28', auge2: '#a58d3c', brau: '#8c3320', top: '#1f8fb0', hose: '#6a3f6b', schuh: '#ffffff', bg: '#d8ccff', stil: 'dutt', frau: true, brille: true },
  kaan: { name: 'Kaan', haut: '#c98d61', haar: '#17151b', haar2: '#2d2933', auge: '#4a3020', auge2: '#6b4a33', brau: '#17151b', top: '#22304a', hose: '#6b7280', schuh: '#e5484d', bg: '#a9e4de', stil: 'kappe', bart: true, kappe: '#12a594' }
};
export const VOGEL = {
  gelb: { kopf: '#ffe14d', bauch: '#ffd21f', fluegel: '#f3b400', streif: '#c98a00', backe: '#ff9d2e', schwanz: '#e8a800' },
  weiss: { kopf: '#ffffff', bauch: '#f4f9ff', fluegel: '#dcecfb', streif: '#3d92ea', backe: '#3d92ea', schwanz: '#3d92ea' },
  hell: { kopf: '#fff6ad', bauch: '#a9defa', fluegel: '#fff1a0', streif: '#6fbfe8', backe: '#7cc8f0', schwanz: '#7cc8f0' }
};
export const VOEGEL = ['gelb', 'weiss', 'hell'];

const r = (x, y, w, h, q, f, m = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${m}/>`;
const c = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const p = (d, f, m = '') => `<path d="${d}" fill="${f}" ${m}/>`;

function haarHinten(f) {
  if (f.stil === 'lang') return p('M21 46C18 14 38 6 50 6s32 8 29 40c-1 16 6 28 9 44-9 5-20 5-25 0H37c-6 5-17 5-25 0 4-16 10-28 9-44z', f.haar) + p('M20 60c-1 12-5 20-6 29 4 2 8 2 11 1-3-9-2-20-5-30zM80 60c1 12 5 20 6 29-4 2-8 2-11 1 3-9 2-20 5-30z', f.haar2);
  if (f.stil === 'bob') return p('M18 48C14 16 34 8 50 8s36 8 32 40c0 10 2 18 0 24-8 3-16 2-20-2H38c-4 4-12 5-20 2-2-6 0-14 0-24z', f.haar);
  if (f.stil === 'dutt') return c(50, 9, 11, f.haar) + c(47, 7, 4, f.haar2) + p('M23 50C18 18 36 11 50 11s32 7 27 39l-4 8H27z', f.haar);
  if (f.stil === 'locken') return [[24, 40, 9], [22, 30, 9], [76, 40, 9], [78, 30, 9], [27, 20, 10], [73, 20, 10], [38, 13, 11], [52, 11, 11], [64, 14, 10]].map(a => c(...a, f.haar)).join('');
  return p('M24 46C20 18 36 12 50 12s30 6 26 34z', f.haar);
}
function haarVorn(f) {
  if (f.stil === 'lang') return p('M24 46c0-20 10-28 24-30-4 12-13 20-24 30zM46 15c16-1 29 9 30 32-9-6-22-16-30-32z', f.haar) + p('M52 16c12 3 19 11 22 23-9-5-17-13-22-23z', f.haar2);
  if (f.stil === 'bob') return p('M25 44c0-20 10-28 25-28s25 8 25 28c-6-5-10-8-12-11-8 3-28 3-32 1-1 4-3 7-6 10z', f.haar) + p('M34 22c8-4 20-5 28-1-8 0-20 1-28 1z', f.haar2);
  if (f.stil === 'dutt') return p('M25 45c-1-20 10-29 25-29s26 9 25 29c-5-7-9-15-25-19-14 4-20 12-25 19z', f.haar);
  if (f.stil === 'locken') return [[30, 28, 8], [39, 23, 8.5], [49, 25, 8], [59, 22, 8.5], [68, 27, 8]].map(a => c(...a, f.haar)).join('') +
    [[29, 26, 3.4], [40, 20, 3.8], [51, 22, 3.4], [61, 19, 3.8], [70, 25, 3], [36, 11, 3.6], [55, 9, 3.6]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="${f.haar2}" stroke-width="2"/>`).join('');
  if (f.stil === 'kappe') return p('M23 34C23 16 36 9 50 9s27 7 27 25z', f.kappe) + p('M22 32h50c10 0 16 3 17 7-10-2-50-2-67-1z', '#0d7f72') + c(50, 10, 2.5, '#0d7f72');
  return p('M25 40c-3-18 8-29 26-28 18 0 27 10 24 28-2-6-4-9-7-11-6 2-14 0-19-4-4 5-14 7-20 6-2 3-3 5-4 9z', f.haar) + p('M40 17c8-3 18-2 25 4-8-2-17-2-25-4z', f.haar2);
}
function gesicht(f) {
  const auge = x => `<ellipse cx="${x}" cy="49" rx="6.2" ry="7" fill="#fff"/>` + c(x, 50, 4.7, f.auge2) + c(x, 50, 3.9, f.auge) + c(x, 50, 2, '#10151d') + c(x + 1.6, 48, 1.4, '#fff') +
    `<path d="M${x - 6.6} 46.5q6.6-6.5 13.2 0" fill="none" stroke="#2a1a12" stroke-width="${f.frau ? 2.3 : 1.5}" stroke-linecap="round"/>` +
    (f.frau ? `<path d="M${x + (x < 50 ? -6.6 : 6.6)} 46.5l${x < 50 ? -2.6 : 2.6}-2" stroke="#2a1a12" stroke-width="1.8" stroke-linecap="round"/>` : '') +
    `<path d="M${x - 6} 38.5q6-3.4 12 0" fill="none" stroke="${f.brau}" stroke-width="${f.frau ? 2 : 3}" stroke-linecap="round"/>`;
  return c(24, 51, 5, f.haut) + c(76, 51, 5, f.haut) + p('M25 42c0-18 10-26 25-26s25 8 25 26c0 22-11 34-25 34S25 64 25 42z', f.haut) +
    (f.bart ? p('M25 50c2 6 5 9 10 9 5-3 25-3 30 0 5 0 8-3 10-9 1 18-10 28-25 28S24 68 25 50z', f.haar) + p('M42 64q8 7 16 0z', '#fff') : `<path d="M42 64q8 7.500 16 0" fill="${f.frau ? '#d8505c' : 'none'}" stroke="${f.frau ? '#c23f4c' : '#8d4a35'}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>`) +
    `<path d="M49 55q2 2.500 3 .5" fill="none" stroke="#0003" stroke-width="1.800" stroke-linecap="round"/>` +
    `<circle cx="32" cy="60" r="4" fill="#ff6f61" opacity=".28"/><circle cx="68" cy="60" r="4" fill="#ff6f61" opacity=".28"/>` + auge(38) + auge(62) +
    (f.brille ? '<g fill="none" stroke="#2b2b38" stroke-width="2"><circle cx="38" cy="50" r="9.500"/><circle cx="62" cy="50" r="9.500"/><path d="M47.500 49q2.500-2 5 0"/></g>' : '');
}
export const kopfTeile = id => haarHinten(FIG[id]) + p('M42 70h16v14H42z', FIG[id].haut) + gesicht(FIG[id]) + haarVorn(FIG[id]);

/* Rundes Porträt */
export const kopf = id => `<svg class="kopf" viewBox="0 0 100 100" role="img" aria-label="${FIG[id].name}">${`<rect width="100" height="100" fill="${FIG[id].bg}"/>`}${haarHinten(FIG[id])}${p('M18 104c0-18 14-24 32-24s32 6 32 24z', FIG[id].top)}${p('M42 70h16v12q-8 6-16 0z', FIG[id].haut)}${gesicht(FIG[id])}${haarVorn(FIG[id])}</svg>`;
/* Nur der Kopf, ohne Hintergrund */
export const kopfFrei = id => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 -4 84 84" width="168" height="168">${haarHinten(FIG[id])}${gesicht(FIG[id])}${haarVorn(FIG[id])}</svg>`;

export function vogel(art, klasse = '') {
  const v = VOGEL[art];
  return `<svg xmlns="http://www.w3.org/2000/svg" class="vogel ${klasse}" viewBox="0 0 64 56" aria-hidden="true">${p('M20 34L2 50q10 1 24-8z', v.schwanz)}${p('M14 34c4-16 16-26 30-26 9 0 14 6 14 13 0 16-14 27-28 27-10 0-17-5-16-14z', v.bauch)}${p('M34 11c4-3 7-4 11-4 9 0 14 6 14 13 0 5-4 9-10 9-9 0-16-8-15-18z', v.kopf)}${p('M58 18q6 2 2 9-5-1-5-6z', '#e8963a')}${c(49, 16, 2.6, '#15202b')}${c(50, 15, 0.9, '#fff')}${c(50, 24, 2.7, v.backe)}<g class="fl">${p('M36 24C26 20 14 22 6 32c10 8 26 6 30-8z', v.fluegel)}<path d="M12 31q8 3 14-1M18 27q7 3 12-1M15 35q8 2 14-2" fill="none" stroke="${v.streif}" stroke-width="2" stroke-linecap="round"/></g></svg>`;
}
/* Ganze Figur; bei Dilek fliegen immer die drei Wellensittiche mit */
export function figur(id, klasse = '') {
  const f = FIG[id];
  return `<div class="figur ${klasse}"><svg viewBox="0 0 120 210" role="img" aria-label="${f.name}">
  <ellipse cx="60" cy="204" rx="34" ry="5" fill="#0b2a4022"/>
  <g class="atmen">${f.stil === 'lang' ? p('M28 60h64q8 34 2 66-34 10-68 0-6-32 2-66z', f.haar) : ''}
  ${r(40, 146, 17, 50, 7, f.hose)}${r(63, 146, 17, 50, 7, f.hose)}${r(35, 190, 23, 13, 6, f.schuh, 'stroke="#0002"')}${r(62, 190, 23, 13, 6, f.schuh, 'stroke="#0002"')}
  ${r(21, 100, 15, 52, 7.5, f.haut)}${r(84, 100, 15, 52, 7.5, f.haut)}${r(20, 96, 18, 28, 9, f.top)}${r(82, 96, 18, 28, 9, f.top)}
  ${p('M34 94q26-8 52 0l-2 62H36z', f.top)}${p('M34 94q26-8 52 0l-.6 18q-26 6-50.800 0z', '#ffffff', 'opacity=".14"')}
  ${f.stil === 'locken' ? p('M46 92q14 16 28 0l3 4q-17 20-34 0z', '#00000022') : ''}
  <g transform="translate(5 -2) scale(1.1)">${f.stil === 'lang' ? p('M21 46C18 14 38 6 50 6s32 8 29 40l4 30H17z', f.haar) : haarHinten(f)}${p('M42 70h16v16q-8 6-16 0z', f.haut)}${gesicht(f)}${haarVorn(f)}</g>
  ${f.stil === 'lang' ? p('M27 62q-6 30 2 58 9-2 9-8-5-24-5-46zM93 62q6 30-2 58-9-2-9-8 5-24 5-46z', f.haar2) : ''}</g></svg>${id === 'dilek' ? VOEGEL.map(a => vogel(a, 'v-' + a)).join('') : ''}</div>`;
}
