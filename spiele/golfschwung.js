/* Das Handy als Golfschläger: macht aus den Messwerten des Bewegungssensors einen Schwung.
   Gehalten wird es wie ein Griff, die obere Kante zeigt zum Boden. Knopf halten = Ball ansprechen, ausholen, durchschwingen. Getroffen wird, wenn das Handy wieder dort ist, wo es am Anfang war.
   Gemessen wird die Drehung. Kraft = höchstes Tempo beim Durchschwingen, Drall = wie weit das Handy beim Treffen um den Griff verdreht ist. */
const GRAD = Math.PI / 180;
/* Browser sind sich nicht einig, welcher Messwert zu welcher Achse gehört: [x, y, z] aus (alpha, beta, gamma) */
const LESART = [(a, b, c) => [b, c, a], (a, b, c) => [a, b, c]];
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lang = a => Math.hypot(...a);
/* Dreht v mit der Lage q = [w, x, y, z] */
const drehe = ([w, x, y, z], v) => { const t = kreuz([x, y, z], v).map(n => n * 2), u = kreuz([x, y, z], t); return v.map((n, i) => n + w * t[i] + u[i]); };
export const VOLL = { leicht: 300, normal: 430, stark: 620 }; // Grad je Sekunde für volle Kraft
const PUTT = 0.36; // geputtet wird viel sanfter

export class Schwung {
  constructor({ treffer, stand = () => {} }) { Object.assign(this, { treffer, stand, voll: VOLL.normal, putt: false, haelt: false, fehler: [0, 0], lesart: 0, alt: null }); }
  /* Ball ansprechen: Diese Haltung ist der Nullpunkt */
  halte() { this.haelt = true; this.nach = 0; this.null(); this.stand(0, 'bereit'); }
  null() { Object.assign(this, { q: [1, 0, 0, 0], ph: 'bereit', w: 0, oben: 0, u: null, spitze: 0, ruhe: 0, vorher: 0, runden: 0 }); }
  /* Losgelassen: Wer mitten im Durchschwingen loslässt, trifft trotzdem */
  lass() { if (this.haelt && this.ph === 'ab') { this.nach = 0.5; return; } this.haelt = false; this.stand(0, 'weg'); }
  /* Welche Lesart stimmt? Bei langsamer Bewegung muss sich die Schwerkraft im Handy genau so drehen, wie der Kreisel sagt */
  eiche(roh, g, dt) {
    const a = this.alt; this.alt = g; if (!a || dt > 0.1) return; const l = lang(g); if (l < 8 || l > 11.6) return; const d = g.map((n, i) => (n - a[i]) / dt);
    const e = LESART.map(f => { const w = f(...roh).map(n => n * GRAD); return lang(w) < 0.35 || lang(w) > 6 ? null : lang(d.map((n, i) => n + kreuz(w, g)[i])); }); if (e[0] === null) return;
    this.fehler = this.fehler.map((n, i) => n * 0.985 + e[i]); const b = this.ph === 'bereit'; if (b && this.fehler[1 - this.lesart] * 1.25 + 4 < this.fehler[this.lesart]) this.lesart = 1 - this.lesart;
  }
  /* Ein Messwert: roh = [alpha, beta, gamma] in Grad je Sekunde, g = Beschleunigung mit Schwerkraft, dt in Sekunden */
  messe(roh, g, dt) {
    if (!(dt > 0) || dt > 0.25) return; if (g) this.eiche(roh, g, dt); if (!this.haelt) return; if (this.nach && (this.nach -= dt) <= 0) { this.haelt = false; this.nach = 0; return this.stand(0, 'weg'); }
    const w = LESART[this.lesart](...roh), tempo = Math.hypot(w[0], w[2]), h = lang(w) * GRAD * dt / 2, s = h ? Math.sin(h) / lang(w) : 0, [a, b, c, d] = this.q, [x, y, z] = w.map(n => n * s), o = Math.cos(h);
    this.q = [a * o - b * x - c * y - d * z, a * x + b * o + c * z - d * y, a * y - b * z + c * o + d * x, a * z + b * y - c * x + d * o]; const n = Math.hypot(...this.q); this.q = this.q.map(v => v / n);
    const r = drehe(this.q, [0, 1, 0]), weit = Math.hypot(r[0], r[2]), mind = this.putt ? 5 : 16;
    if (!this.u || this.oben < 40 && this.ph === 'auf') { if (weit > 0.06) this.u = [r[0] / weit, r[2] / weit]; }
    let p = this.u ? Math.atan2(r[0] * this.u[0] + r[2] * this.u[1], r[1]) / GRAD : 0; p += this.runden * 360; if (p - this.vorher > 180) { p -= 360; this.runden--; } else if (p - this.vorher < -180) { p += 360; this.runden++; } const v = (p - this.vorher) / dt; this.vorher = this.w = p;
    if (this.ph === 'bereit') { this.ruhe = tempo < 14 ? this.ruhe + dt : 0; if (p > mind) { this.ph = 'auf'; this.oben = p; } else if (this.ruhe > 0.35 && p < mind * 0.7) this.null(); } // ruhig gehalten: neuer Nullpunkt, damit sich nichts aufschaukelt
    else if (this.ph === 'auf') { this.oben = Math.max(this.oben, p); if (v < 0 && this.oben - p > Math.max(2, this.oben * 0.12)) { this.ph = 'ab'; this.spitze = 0; } }
    if (this.ph === 'ab') {
      if (v < 0) this.spitze = Math.max(this.spitze, Math.min(-v, tempo * 1.15)); if (p > this.oben) { this.ph = 'auf'; this.oben = p; }
      if (p <= Math.min(this.putt ? 2 : 7, this.oben * 0.2)) {
        const voll = this.voll * (this.putt ? PUTT : 1), k = this.spitze / voll; if (this.spitze < (this.putt ? 9 : 45)) { this.null(); return this.stand(0, 'sacht'); } // nur langsam zurückgeführt, das zählt nicht
        const dreh = 2 * Math.atan2(this.q[2], this.q[0]) / GRAD, f = ((dreh + 540) % 360) - 180, zu = Math.max(0, k - 1.1) * 0.5 * (f < 0 ? -1 : 1), c = Math.abs(f) < 10 ? 0 : Math.sign(f) * Math.min(1, (Math.abs(f) - 10) / 60); this.haelt = false; this.nach = 0; this.ph = 'fertig'; this.stand(0, 'treffer');
        return this.treffer({ k: Math.min(1.15, k), c: this.putt ? 0 : Math.max(-1, Math.min(1, c + zu)), fest: k });
      }
    }
    this.stand(p, this.ph);
  }
}
/* Der Sensor selbst. Das iPhone fragt erst um Erlaubnis, und zwar nur direkt nach einem Fingertipp */
export async function frage() { const D = globalThis.DeviceMotionEvent; if (!D) return 'fehlt'; if (!D.requestPermission) return 'ja'; try { return await D.requestPermission() === 'granted' ? 'ja' : 'nein'; } catch { return 'nein'; } }
export function lausche(schwung) {
  let vor = 0, da = false; const f = e => { const r = e.rotationRate, g = e.accelerationIncludingGravity; if (!r || r.alpha === null || r.beta === null || r.gamma === null) return; da = true; const t = e.timeStamp || performance.now(), dt = vor ? (t - vor) / 1000 : 0; vor = t; schwung.messe([r.alpha, r.beta, r.gamma], g && g.x !== null ? [g.x, g.y, g.z] : null, dt); };
  addEventListener('devicemotion', f); return { da: () => da, weg: () => removeEventListener('devicemotion', f) };
}
