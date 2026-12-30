/* Münzen auf der Map zeichnen. Wo sie liegen und wer sie holt, entscheidet regeln/streumuenzen.js.
   3D: EIN Instanz-Netz ohne Licht und Schatten, also ein einziger Zeichenaufruf. 2D (Federkampf): ein vorgemaltes Bild. */
import * as T from '../vendor/three.js';
const HOECHST = 16, HOLT = 0.4; // so viele auf einmal; so lange fliegt eine geholte hoch
function form() {
  const teile = [[0.4, 0.22, 0.09, '#ffc51f'], [0.22, 0.4, 0.09, '#ffc51f'], [0.32, 0.32, 0.088, '#ffc51f'], [0.09, 0.22, 0.12, '#fff3b0']].map(([b, h, t, f]) => {
    const g = new T.BoxGeometry(b, h, t), n = g.attributes.normal, c = new T.Color(f), l = []; g.deleteAttribute('uv');
    for (let i = 0; i < n.count; i++) { const s = Math.abs(n.getZ(i)) > 0.5 ? 1 : n.getY(i) > 0.5 ? 0.92 : 0.55; l.push(c.r * s, c.g * s * 0.97, c.b * s); } // Kanten dunkler, das ersetzt das Licht
    g.setAttribute('color', new T.Float32BufferAttribute(l, 3)); return g;
  });
  const g = T.mergeGeometries(teile); teile.forEach(q => q.dispose()); return g;
}
/* Liste: [[Nummer, x, z], …]; setz(m) nimmt die Meldung „mz“ vom Raum, schritt(s) dreht sie. s = Zeit in Sekunden */
export function muenzen3d(szene) {
  const netz = new T.InstancedMesh(form(), new T.MeshBasicMaterial({ vertexColors: true }), HOECHST), o = new T.Object3D(); netz.frustumCulled = netz.castShadow = netz.receiveShadow = false; netz.count = 0; szene.add(netz);
  let l = [], weg = [], jetzt = 0;
  return {
    netz,
    setz(m) { for (const [, id] of m.e) { const q = l.find(x => x[0] === id); if (q) weg.push([...q, jetzt]); } l = m.l; },
    schritt(s) {
      jetzt = s; if (weg.length) weg = weg.filter(q => s - q[3] < HOLT); let n = 0;
      const lege = (id, x, z, y, g, w) => { if (n >= HOECHST) return; o.position.set(x, y, z); o.rotation.y = w; o.scale.setScalar(g); o.updateMatrix(); netz.setMatrixAt(n++, o.matrix); };
      for (const [id, x, z] of l) lege(id, x, z, 0.75 + Math.sin(s * 2.2 + id) * 0.07, 1.35, s * 2.4 + id);
      for (const [id, x, z, ab] of weg) { const t = (s - ab) / HOLT; lege(id, x, z, 0.8 + t * 1.5, 1.35 * (1 - t * t), s * 16); }
      netz.count = n; netz.visible = n > 0; netz.instanceMatrix.needsUpdate = true;
    }
  };
}
let bild = null;
function maleBild() {
  bild = document.createElement('canvas'); bild.width = bild.height = 96; const x = bild.getContext('2d'); x.translate(48, 48); x.lineJoin = 'round';
  const k = (r, f) => { x.fillStyle = f; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); }; k(45, '#1b1226'); k(39, '#e09a00'); k(34, '#ffcf2e'); k(25, '#ffe27a');
  x.fillStyle = '#e09a00'; x.beginPath(); x.moveTo(0, 17); x.bezierCurveTo(-26, -1, -13, -20, 0, -8); x.bezierCurveTo(13, -20, 26, -1, 0, 17); x.fill();
}
export function muenzen2d() {
  let l = [], weg = [], jetzt = 0;
  return {
    setz(m) { for (const [, id] of m.e) { const q = l.find(x => x[0] === id); if (q) weg.push([...q, jetzt]); } l = m.l; },
    mal(x, s) {
      if (!bild) maleBild(); jetzt = s; if (weg.length) weg = weg.filter(q => s - q[3] < HOLT);
      const lege = (a, b, g, w) => { const br = Math.max(0.16, Math.abs(Math.cos(w))) * g; x.drawImage(bild, a - br, b - g, br * 2, g * 2); };
      for (const [id, a, b] of l) lege(a, b + Math.sin(s * 2.4 + id) * 5, 19, s * 2.2 + id);
      for (const [, a, b, ab] of weg) { const t = (s - ab) / HOLT; lege(a, b - t * 60, 19 * (1 - t * t), s * 18); }
    }
  };
}
