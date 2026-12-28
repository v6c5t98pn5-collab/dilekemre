/* Konfettiregen über einem Element, dauer in Sekunden. Läuft nur einmal gleichzeitig. */
let laeuft = null;
export function konfetti(wo, dauer = 7) {
  if (laeuft?.isConnected || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c = laeuft = document.createElement('canvas'), x = c.getContext('2d'); c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:95'; (document.getElementById('raum') || wo).append(c);
  const W = c.width = innerWidth, H = c.height = innerHeight, F = ['#ff4d6d', '#ffd33d', '#4fd06e', '#3d9bff', '#c79bff', '#ffffff', '#ff9d2e'], g = Math.max(1, Math.min(W, H) / 420);
  const T = Array.from({ length: Math.min(260, Math.round(W * H / 2600)) }, (_, i) => ({ x: Math.random() * W, y: -Math.random() * H * 1.1, v: (90 + Math.random() * 130) * g, b: (5 + Math.random() * 6) * g, h: (8 + Math.random() * 8) * g, w: Math.random() * 7, d: 2 + Math.random() * 6, s: Math.random() * 7, f: F[i % F.length], a: i % 5 }));
  let vor = performance.now(); const start = vor;
  requestAnimationFrame(function mal(t) {
    if (!c.isConnected) return; const dt = Math.min(0.05, (t - vor) / 1000), alt = (t - start) / 1000; vor = t; x.clearRect(0, 0, W, H); let da = false;
    for (const p of T) { p.y += p.v * dt; p.s += dt * 2; p.x += Math.sin(p.s) * 40 * g * dt; p.w += p.d * dt; if (p.y > H + 20) { if (alt > dauer - 2) continue; p.y = -20; p.x = Math.random() * W; } da = true; x.save(); x.translate(p.x, p.y); x.rotate(p.w * 0.6); x.scale(1, Math.cos(p.w)); x.fillStyle = p.f; if (p.a === 0) { x.beginPath(); x.arc(0, 0, p.b * 0.7, 0, 7); x.fill(); } else if (p.a === 1) { const s = p.b / 9; x.beginPath(); x.moveTo(0, 9 * s); x.bezierCurveTo(-18 * s, -3 * s, -8 * s, -17 * s, 0, -8 * s); x.bezierCurveTo(8 * s, -17 * s, 18 * s, -3 * s, 0, 9 * s); x.fill(); } else x.fillRect(-p.b / 2, -p.h / 2, p.b, p.h); x.restore(); }
    if (da && alt < dauer + 6) requestAnimationFrame(mal); else c.remove();
  });
}
