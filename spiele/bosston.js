/* Geräusche von Clown und Löwe, ganz im Browser erzeugt. Die Hilfen kommen aus ton.js. */
export default ({ pieps, rausch, schlag, knall }) => {
  const z = (a = 1) => 1 + (Math.random() - 0.5) * 0.12 * a;
  const lachen = (t, n = 6, h = 1) => { for (let i = 0; i < n; i++) { const f = (430 - i * 22) * h * z(); pieps(f * 1.25, t + i * 0.13, 0.1, 'sawtooth', 0.07, f * 0.8); pieps(f * 2.5, t + i * 0.13, 0.07, 'square', 0.025, f * 1.7); rausch(0.05, 1800, 0.05, t + i * 0.13); } };
  const roar = (t, d, l = 1) => { for (const [f, a, art] of [[62, 0.2, 'sawtooth'], [93, 0.13, 'sawtooth'], [128, 0.08, 'square'], [47, 0.2, 'triangle']]) { pieps(f * 0.7, t, d * 0.22, art, a * l * 0.7, f * 1.5); pieps(f * 1.5, t + d * 0.2, d * 0.8, art, a * l, f * 0.55); } rausch(d, 420, 0.3 * l, t); rausch(d * 0.7, 1100, 0.12 * l, t + d * 0.12); };
  return {
    boss_lachen: () => lachen(0), boss_hupe: () => { for (const t of [0, 0.17]) { pieps(330, t, 0.13, 'sawtooth', 0.12, 262); pieps(494, t, 0.13, 'square', 0.05, 392); } },
    boss_ball: () => { pieps(190 * z(), 0, 0.16, 'sine', 0.24, 420); rausch(0.05, 1500, 0.08); }, boss_huepf: () => pieps(150 * z(3), 0, 0.14, 'sine', 0.2, 330),
    boss_torte: () => { rausch(0.16, 700, 0.34); rausch(0.3, 1700, 0.12, 0.04); pieps(260, 0, 0.18, 'sine', 0.2, 70); },
    boss_pumpen: () => { for (let i = 0; i < 4; i++) { rausch(0.1, 1200 + i * 350, 0.12, i * 0.17); pieps(220 + i * 70, i * 0.17, 0.11, 'triangle', 0.07, 320 + i * 90); } },
    boss_platzt: () => { knall(0); rausch(0.05, 5200, 0.34); pieps(1300, 0, 0.05, 'square', 0.1, 240); },
    boss_quietsch: () => { schlag(0, 0.5); pieps(1500, 0.02, 0.12, 'triangle', 0.16, 2600); pieps(2400, 0.15, 0.16, 'triangle', 0.11, 1100); rausch(0.4, 260, 0.34); },
    boss_kurbel: () => [523, 587, 659, 523, 659, 784].forEach((f, i) => pieps(f, i * 0.11, 0.1, 'triangle', 0.09)),
    boss_kiste: () => { for (let i = 0; i < 6; i++) pieps(180 + i * 70, i * 0.045, 0.09, 'triangle', 0.14 - i * 0.015, 520 + i * 60); schlag(0, 0.35); },
    boss_puff: () => { rausch(0.55, 900, 0.3); rausch(0.25, 3200, 0.12); for (let i = 0; i < 5; i++) pieps(1200 + i * 260, 0.05 + i * 0.04, 0.12, 'sine', 0.05); },
    boss_knurren: () => { for (let i = 0; i < 7; i++) pieps(70 * z(2), i * 0.07, 0.09, 'sawtooth', 0.16, 48); rausch(0.5, 240, 0.2); },
    boss_loewe: () => roar(0, 1.5), boss_rast: () => { roar(0, 1.9, 1.15); schlag(0, 0.5); }, boss_kurz: () => roar(0, 0.55, 0.8),
    boss_hieb: () => { rausch(0.16, 2600, 0.3); rausch(0.1, 5200, 0.16, 0.03); schlag(0.07, 0.4); pieps(140, 0.06, 0.16, 'sawtooth', 0.12, 46); },
    boss_galopp: () => { for (let i = 0; i < 9; i++) { schlag(i * 0.13 + (i % 2) * 0.03, 0.34); rausch(0.05, 320, 0.16, i * 0.13); } },
    boss_wand: () => { knall(0); schlag(0, 0.7); rausch(0.7, 300, 0.4); for (let i = 0; i < 5; i++) pieps(1500 + (i % 2) * 400, 0.4 + i * 0.14, 0.14, 'sine', 0.05, 1200); },
    boss_welle: () => { pieps(95, 0, 0.6, 'sine', 0.3, 34); rausch(0.5, 600, 0.2); },
    boss_feuer: () => { rausch(0.7, 500, 0.36); rausch(0.35, 2400, 0.14, 0.03); pieps(80, 0, 0.4, 'triangle', 0.2, 40); },
    boss_fels: () => { rausch(0.22, 480, 0.34); schlag(0, 0.4); for (let i = 0; i < 4; i++) rausch(0.05, 900 + Math.random() * 1200, 0.12, 0.08 + i * 0.05); }
  };
};
