/* Zeichnungen für die Spielkacheln */
import { vogelBild } from '../figuren.js';
const svg = i => `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${i}</svg>`;
const karte = (x, y, w, f, t) => `<g transform="translate(${x} ${y}) rotate(${w})"><rect x="-21" y="-31" width="42" height="62" rx="7" fill="#fff"/><rect x="-18" y="-28" width="36" height="56" rx="5" fill="${f}"/><ellipse rx="13" ry="22" transform="rotate(28)" fill="#fff"/><text y="9" text-anchor="middle" font-size="25" font-weight="700" fill="${f}">${t}</text></g>`;
const tier = (art, x, y, b, n = 0) => `<image href="${vogelBild(art, n)}" x="${x}" y="${y}" width="${b}"/>`;
const stein = (x, y, w, n, f) => `<g transform="translate(${x} ${y}) rotate(${w})"><rect x="-17" y="-23" width="34" height="48" rx="6" fill="#cdbb97"/><rect x="-17" y="-25" width="34" height="47" rx="6" fill="#fffaf0"/><text y="4" text-anchor="middle" font-size="24" font-weight="700" fill="${f}">${n}</text><circle cy="13" r="3.500" fill="${f}"/></g>`;
const K = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
export const BILD = {
  uno: svg(karte(48, 60, -18, '#e5484d', '7') + karte(80, 53, 0, '#2f7de1', '+2') + karte(112, 60, 18, '#f2b100', '3')),
  mensch: svg(`<g transform="translate(80 60)">${[-54, -36, -18, 0, 18, 36, 54].map((x, i) => K(x, 22, 8, i === 3 ? '#ffd33d' : '#fff')).join('')}${[[-36, '#e5484d'], [0, '#2f7de1'], [36, '#2fa65a']].map(([x, f]) => `<g transform="translate(${x} 0)"><path d="M-14 24q3-22 7-28h14q4 6 7 28z" fill="${f}"/><circle cy="-13" r="12" fill="${f}"/><circle cx="-4" cy="-17" r="3.500" fill="#fff8"/></g>`).join('')}</g>`),
  okey: svg(stein(38, 50, -8, 5, '#cf1f2e') + stein(72, 46, 0, 6, '#cf1f2e') + stein(106, 50, 7, 7, '#cf1f2e') + '<path d="M8 76h144l6 24H2z" fill="#a5683a"/><path d="M8 76h144l1 5H7z" fill="#c98a54"/>'),
  viergewinnt: svg('<rect x="24" y="14" width="112" height="92" rx="12" fill="#1f5fc4"/>' + [0, 1, 2].flatMap(y => [0, 1, 2, 3].map(x => K(41 + x * 26, 31 + y * 26, 10, { '3,0': '#e5484d', '2,1': '#e5484d', '1,2': '#e5484d', '2,2': '#ffd33d', '3,1': '#ffd33d', '3,2': '#ffd33d', '0,2': '#ffd33d' }[x + ',' + y] || '#cfe2ff'))).join('')),
  arena: '<img src="bilder/arena.webp" width="900" height="430" alt="">',
  wald: '<img src="bilder/wald.webp" width="900" height="430" alt="">',
  hotel: '<img src="bilder/hotel.webp" width="900" height="430" alt="">',
  hasen: '<img src="bilder/hasen.webp" width="900" height="430" alt="">',
  golf: '<img src="bilder/golf.webp" width="900" height="430" alt="">',
  burgen: '<img src="bilder/burgen.webp" width="900" height="430" alt="">',
  huepf: '<img src="bilder/huepf.webp" width="900" height="430" alt="">',
  boss: '<img src="bilder/boss.webp" width="900" height="430" alt="">',
  brawl: '<img src="bilder/brawl.webp" width="900" height="430" alt="">',
  tictactoe: svg('<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M65 12v78M95 12v78M38 37h84M38 65h84"/></g><g fill="none" stroke-width="6" stroke-linecap="round"><path stroke="#e5484d" d="M43 16l14 14M57 16L43 30M73 44l14 14M87 44L73 58M103 72l14 14M117 72l-14 14"/><circle cx="110" cy="23" r="8" stroke="#17324a"/><circle cx="50" cy="79" r="8" stroke="#17324a"/></g>'),
  memory: svg([0, 1, 2].map(i => `<g transform="translate(${44 + i * 36} 56) rotate(${[-9, 0, 9][i]})"><rect x="-16" y="-24" width="32" height="48" rx="6" fill="${i === 1 ? '#7a5bd0' : '#fff'}"/>${i === 1 ? '<text y="9" text-anchor="middle" font-size="26" font-weight="700" fill="#fff">?</text>' : tier(i ? 'weiss' : 'gelb', -15, -13, 30)}</g>`).join('')),
  schiffe: svg('<path d="M0 74q10-8 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0v26H0z" fill="#1c6fb8"/><path d="M30 56h100l-14 24H46z" fill="#55657a"/><rect x="60" y="40" width="34" height="16" rx="3" fill="#76879c"/><rect x="72" y="24" width="8" height="16" fill="#e5484d"/><path d="M94 46h18" stroke="#55657a" stroke-width="5"/><g fill="#fff"><circle cx="50" cy="64" r="3"/><circle cx="64" cy="64" r="3"/><circle cx="78" cy="64" r="3"/></g><path d="M0 84q10-8 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0v16H0z" fill="#2f8bdb"/>'),
  schere: svg(`<g transform="translate(18 34) scale(.42)">${'%S'}</g><g transform="translate(59 26) scale(.42)">${'%T'}</g><g transform="translate(100 34) scale(.42)">${'%P'}</g>`),
  flug: svg(`<rect x="24" width="20" height="34" rx="4" fill="#2fa65a"/><rect x="24" y="76" width="20" height="40" rx="4" fill="#2fa65a"/><rect x="118" width="20" height="24" rx="4" fill="#2fa65a"/><rect x="118" y="66" width="20" height="40" rx="4" fill="#2fa65a"/>${tier('gelb', 48, 24, 62, 1)}${tier('hell', 14, 48, 34)}`)
};
/* Schere, Stein, Papier: je 100 × 100 */
export const HAND = [
  '<g fill="none" stroke="#e5484d" stroke-width="8"><circle cx="30" cy="78" r="13"/><circle cx="70" cy="78" r="13"/></g><path d="M38 67L68 8q6 8 2 18L48 68zM62 67L32 8q-6 8-2 18l22 42z" fill="#c9d4e0"/><circle cx="50" cy="56" r="4" fill="#55657a"/>',
  '<path d="M16 66q-6-22 14-36 22-16 42-4 20 14 14 40-6 20-36 20T16 66z" fill="#8a97a8"/><path d="M28 44q10-16 28-18-8 8-10 18-10 6-18 0z" fill="#b4bfcc"/>',
  '<path d="M20 10h44l18 18v62H20z" fill="#fff" stroke="#c3d2e2" stroke-width="3"/><path d="M64 10v18h18z" fill="#c3d2e2"/><path d="M32 42h38M32 56h38M32 70h26" stroke="#7fb2ea" stroke-width="5" stroke-linecap="round"/>'
];
BILD.schere = BILD.schere.replace('%S', HAND[0]).replace('%T', HAND[1]).replace('%P', HAND[2]);
