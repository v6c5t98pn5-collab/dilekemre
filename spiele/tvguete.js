/* Sparsteuerung für das geteilte Bild am Fernseher. Fernseher haben schwache Prozessoren und Grafikchips, deshalb:
   - gezeichnet wird reihum, nicht alle Bilder auf einmal
   - Auflösung und Schatten richten sich danach, was das Gerät schafft; es beginnt sparsam, wird schärfer, wenn Luft ist, und merkt sich das Ergebnis */
const ORT = 'dilekemre.tvguete';
/* f = Anteil der vollen Auflösung (höchstens Full HD für den ganzen Schirm), schatten = bei jedem wievielten Bild neu (0 = keine), alle = jedes Bild jedes Mal zeichnen */
export const STUFEN = [{ f: 0.42, schatten: 0 }, { f: 0.5, schatten: 8 }, { f: 0.62, schatten: 4 }, { f: 0.8, schatten: 3 }, { f: 1, schatten: 2 }, { f: 1, schatten: 2, alle: true }];
export const START = 1; // sparsam anfangen: Herunterschalten lässt das Bild kurz stehen
const RUHE = 900, FENSTER = 800;

/* Reine Rechnung, damit sie sich testen lässt: gibt nach jedem Bild die Stufe zurück */
export class Guete {
  constructor(alt) { const a = alt && Number.isInteger(alt.s) ? alt : null; this.s = a ? Math.max(0, Math.min(STUFEN.length - 1, a.s)) : START; this.deckel = a && Number.isInteger(a.d) ? a.d : STUFEN.length - 1; this.ab = 0; this.n = 0; this.zeit = 0; this.gut = 0; this.hoch = -1e9; this.schlecht = 0; this.lahm = 0; }
  bild(t, dt) {
    if (!(dt > 0) || t < this.ab) { this.n = this.zeit = this.lahm = 0; return this.s; } // kurz nach dem Umschalten zählt nichts
    if (dt > 500) { // einmal: Es wird gerade geladen. Dreimal hintereinander: Das Gerät schafft es nicht, gleich ganz nach unten
      this.n = this.zeit = 0; if (++this.lahm >= 3 && this.s) { this.lahm = 0; this.deckel = Math.max(0, this.s - 1); this.setze(0, t); } return this.s;
    }
    this.lahm = 0;
    this.n++; this.zeit += dt; if (this.zeit < FENSTER) return this.s;
    const fps = this.n * 1000 / this.zeit; this.n = this.zeit = 0;
    if (fps < 44) { this.gut = 0; if (++this.schlecht >= 2 || fps < 25) this.runter(t, fps); } // ein einzelner Ruckler ändert noch nichts
    else { this.schlecht = 0; if (fps >= 48 && ++this.gut >= 8 && this.s < this.deckel) { this.setze(this.s + 1, t); this.hoch = t; } }
    return this.s;
  }
  runter(t, fps) {
    if (t - this.hoch < 15000) this.deckel = Math.max(0, this.s - 1); // eben erst erhöht und gleich zu viel: hier ist Schluss
    this.schlecht = 0; if (this.s) this.setze(Math.max(0, this.s - (fps < 25 ? 2 : 1)), t);
  }
  setze(s, t) { this.s = s; this.gut = 0; this.ab = t + RUHE; }
}
export function gemerkt() { try { return JSON.parse(localStorage[ORT]); } catch { return null; } }
export function merke(g) { try { localStorage[ORT] = JSON.stringify({ s: g.s, d: g.deckel }); } catch { /* privater Modus */ } }

/* Zwei Meldungen vom Server, bevor eine gezeichnet wurde: Es gilt der neue Stand, aber kein Ereignis geht verloren */
export const zusammen = (alt, neu) => (alt && Array.isArray(alt.ev) && alt.ev.length && Array.isArray(neu.ev) ? { ...neu, ev: [...alt.ev, ...neu.ev].slice(-200) } : neu);
