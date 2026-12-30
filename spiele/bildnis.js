/* Kleine Bilder von Figuren mit Kleidung aus dem Shop: runder Kopf (kopf), Kopf ohne Hintergrund (frei), ganze Figur (figur), Begleiter von der Seite (tier).
   Ohne Kleidung gibt es fertige Bilder im Ordner bilder/. Mit Kleidung malt portrait.js sie einmal aus dem 3D-Modell, danach sind sie gemerkt.
   Im geteilten Bild am Fernseher malt nur die Hauptseite, die Rahmen fragen dort nach. */
import { lies, schreib } from '../regeln/shop.js';

const LEER = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==', FACH = 'dilekemre.bildnis', STAND = 1, HOECHSTENS = 40, BEHALTEN = 6;
const imNetz = typeof document !== 'undefined', original = (art, id) => (art === 'tier' ? LEER : `bilder/${art}-${id}.webp`);
const oben = (() => { try { return imNetz && window.frameElement && window.parent.BILDNIS || null; } catch { return null; } })();

const da = new Map(), offen = new Map(), seiten = new Set(imNetz ? [document] : []); // da: „figur|aussehen“ → Bilder; offen: was noch gemalt werden muss, mit Rückrufen
let uhr = 0, malt = false, fehler = 0, ruhe = 0;
if (imNetz && !oben) {
  try { const s = JSON.parse(localStorage.getItem(FACH)); if (s?.v === STAND) for (const [k, b] of s.l) da.set(k, b); } catch { /* leer oder privater Modus */ }
  window.BILDNIS = { hole, warte, seite: d => seiten.add(d) };
} else if (oben) oben.seite(document);

const geprueft = new Map(), rein = aus => { let r = geprueft.get(aus); if (r === undefined) { r = schreib(lies(aus)); if (geprueft.size > 200) geprueft.clear(); geprueft.set(aus, r); } return r; }; // nur bekannte Kennungen, in fester Reihenfolge
const nummer = (id, aus) => id + '|' + aus;
function bestelle(k, ruf) { if (!offen.has(k)) offen.set(k, []); if (ruf) offen.get(k).push(ruf); plane(60); }
function plane(ms) { if (!uhr && !malt) uhr = setTimeout(male, ms); }
/* Adresse des fertigen Bildes oder null, dann wird es bestellt */
function hole(art, id, aus) { const k = nummer(id, aus), b = da.get(k); if (b) { da.delete(k); da.set(k, b); return b[art] || original(art, id); } bestelle(k); return null; }
function warte(art, id, aus, ruf) { const u = hole(art, id, aus); if (u) ruf(u); else bestelle(nummer(id, aus), b => ruf(b?.[art] || original(art, id))); }

const stellen = k => { const l = []; for (const d of seiten) { if (!d.defaultView) { seiten.delete(d); continue; } for (const e of d.querySelectorAll('[data-bildnis]')) if (e.dataset.bildnis.endsWith(k) && e.dataset.bildnis.length === k.length + e.dataset.bildnis.indexOf('|') + 1) l.push(e); } return l; };
const zuSehen = e => { const r = e.getBoundingClientRect(), w = e.ownerDocument.defaultView; return r.bottom > -80 && r.top < w.innerHeight + 200 && r.width > 0; };
function setze(e, u) { e.removeAttribute('data-bildnis'); e.setAttribute(e.namespaceURI.endsWith('svg') ? 'href' : 'src', u); }
/* Malt ein Bild nach dem anderen, immer nur, was gerade zu sehen ist oder worauf jemand wartet */
async function male() {
  uhr = 0; if (malt || !offen.size) return; malt = true; clearTimeout(ruhe); let k = null, warten = false;
  for (const [q, rufe] of offen) { const l = stellen(q); if (rufe.length || l.some(zuSehen)) { k = q; break; } if (l.length) warten = true; else offen.delete(q); }
  if (k) {
    const i = k.indexOf('|'), id = k.slice(0, i), aus = k.slice(i + 1); let b = da.get(k) || null;
    if (!b && fehler < 3) try { b = (await import('./portrait.js')).bildnisse(id, aus); fehler = 0; } catch (e) { fehler++; console.warn('Bild geht gerade nicht:', e?.message); }
    if (b) { da.set(k, b); if (da.size > HOECHSTENS) da.delete(da.keys().next().value); }
    const rufe = offen.get(k) || []; offen.delete(k); for (const r of rufe) try { r(b); } catch (e) { console.error(e); }
    const fuelle = () => { for (const e of stellen(k)) { const art = e.dataset.bildnis.slice(0, e.dataset.bildnis.indexOf('|')); setze(e, b?.[art] || original(art, id)); } }; fuelle(); setTimeout(fuelle, 400);
  }
  malt = false; if (offen.size) return plane(k ? 30 : warten ? 400 : 60);
  ruhe = setTimeout(async () => { if (malt || offen.size) return; try { (await import('./portrait.js')).fertig(); localStorage.setItem(FACH, JSON.stringify({ v: STAND, l: [...da].slice(-BEHALTEN) })); } catch { /* voll oder privat: dann wird es nächstes Mal neu gemalt */ } }, 1500);
}

/* Für <img …>: gleich das Bild oder erst einmal nichts, das Bild kommt dann von selbst */
export function bildnis(art, id, aus, wo = 'src') { aus = rein(aus); if (!aus) return `${wo}="${original(art, id)}"`; const u = (oben || { hole }).hole(art, id, aus); return u ? `${wo}="${u}"` : `${wo}="${LEER}" data-bildnis="${art}|${id}|${aus}"`; }
/* Für gemalte Spiele und SVG: ruft ruf(Adresse), sobald das Bild da ist */
export function bildnisDann(art, id, aus, ruf) { aus = rein(aus); if (!aus) return ruf(original(art, id)); (oben || { warte }).warte(art, id, aus, ruf); }
