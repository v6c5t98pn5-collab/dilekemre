/* Kleiner QR-Code: Bytes, Version 3 (bis 42 Zeichen, Fehlerschutz M) oder 5 (bis 106, L). */
const EXP = [], LOG = [];
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 285; }
const mal = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);
function schutz(daten, n) {
  let g = [1];
  for (let i = 0; i < n; i++) { const h = [...g, 0]; g.forEach((v, k) => { h[k + 1] ^= mal(v, EXP[i]); }); g = h; }
  const r = [...daten, ...Array(n).fill(0)];
  for (let i = 0; i < daten.length; i++) { const f = r[i]; g.forEach((v, k) => { r[i + k] ^= mal(v, f); }); }
  return r.slice(daten.length);
}
const MASKE = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];

/* Liefert ein Feld aus Zeilen mit true = dunkel */
export function qr(text) {
  const b = [...new TextEncoder().encode(text)], klein = b.length <= 42, [v, D, E, stufe] = klein ? [3, 44, 26, 0] : [5, 108, 26, 1], N = v * 4 + 17;
  if (b.length > 106) throw new Error('zu lang');
  let bits = '0100' + b.length.toString(2).padStart(8, '0') + b.map(x => x.toString(2).padStart(8, '0')).join('') + '0000';
  bits = bits.padEnd(Math.ceil(bits.length / 8) * 8, '0');
  const daten = bits.match(/.{8}/g).map(x => parseInt(x, 2));
  for (let i = 0; daten.length < D; i++) daten.push(i % 2 ? 17 : 236);
  const strom = [...daten, ...schutz(daten, E)].map(x => x.toString(2).padStart(8, '0')).join('');
  const m = Array.from({ length: N }, () => Array(N)), setz = (x, y, w) => { if (x >= 0 && y >= 0 && x < N && y < N) m[y][x] = !!w; };
  for (const [X, Y] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) { const r = Math.max(Math.abs(x), Math.abs(y)); setz(X + x, Y + y, r !== 2 && r !== 4); }
  for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) setz(N - 7 + x, N - 7 + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  for (let i = 8; i < N - 8; i++) { setz(i, 6, i % 2 === 0); setz(6, i, i % 2 === 0); }
  const form = (feld, k) => {
    const d = stufe << 3 | k; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537;
    const f = (d << 10 | r) ^ 0x5412, B = i => !!(f >> i & 1), s = (x, y, w) => { feld[y][x] = w; };
    for (let i = 0; i < 6; i++) s(8, i, B(i)); s(8, 7, B(6)); s(8, 8, B(7)); s(7, 8, B(8)); for (let i = 9; i < 15; i++) s(14 - i, 8, B(i));
    for (let i = 0; i < 8; i++) s(N - 1 - i, 8, B(i)); for (let i = 8; i < 15; i++) s(8, N - 15 + i, B(i)); s(8, N - 8, true);
  };
  form(m, 0);
  const frei = m.map(z => Array.from(z, w => w === undefined)); let k = 0;
  for (let r = N - 1; r > 0; r -= 2) { if (r === 6) r = 5; for (let i = 0; i < N; i++) for (const x of [r, r - 1]) { const y = (r + 1 & 2) === 0 ? N - 1 - i : i; if (frei[y][x]) m[y][x] = strom[k++] === '1'; } }
  // Von acht Masken die ruhigste nehmen
  let best = null, wert = Infinity;
  MASKE.forEach((M, n) => {
    const t = m.map((z, y) => z.map((w, x) => (frei[y][x] ? w !== (M(x, y) === 0) : w))); form(t, n);
    let p = 0;
    for (let a = 0; a < N; a++) for (const q of [i => t[a][i], i => t[i][a]]) for (let i = 1, l = 1; i <= N; i++) { if (i < N && q(i) === q(i - 1)) l++; else { if (l > 4) p += l - 2; l = 1; } }
    for (let y = 1; y < N; y++) for (let x = 1; x < N; x++) if (t[y][x] === t[y - 1][x] && t[y][x] === t[y][x - 1] && t[y][x] === t[y - 1][x - 1]) p += 3;
    if (p < wert) { wert = p; best = t; }
  });
  return best;
}
export const qrBild = text => { const f = qr(text), n = f.length + 8; return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR-Code"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#10131c" d="${f.map((z, y) => z.map((w, x) => (w ? `M${x + 4} ${y + 4}h1v1h-1z` : '')).join('')).join('')}"/></svg>`; };
