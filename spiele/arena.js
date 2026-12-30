/* Arena und Endboss: Darstellung, Steuerung, eigene Bewegung. Die Regeln stehen in regeln/arena.js und regeln/boss.js. */
import * as T from '../vendor/three.js';
import { FIG, kopf } from '../figuren.js';
import { ARSENAL, GRANATE, LEBEN, ZIEL } from '../regeln/arena.js';
import { KARTEN, bewege, strahl, treffer, richtung } from '../regeln/karten.js';
import { hoch } from '../regeln/magazin.js';
import { MASS, FALL, BOSSE } from '../regeln/boss.js';
import { EGO, hutfrei, mitlaeufer } from './begleiter.js';
import { muenzen3d } from './muenzstreu.js';
import { lies } from '../regeln/shop.js';
import { mensch, haende, vogel, waffe, flattern, Bau, MUENDUNG, STOFF } from './modelle.js';
import { bossfigur, GESCHOSS, TEXT, angriffe } from './bossbild.js';
import { welt, licht } from './welt.js';
import { Effekte, stern } from './arenaeffekte.js';
import { FERNROHR, haltungZeigen, knoepfe, ladeAnzeige, ladeteil, meldText, steuerung, waffePose } from './steuerung.js';
import { konfetti } from './konfetti.js';
import * as Ton from './ton.js';
import { VOEGEL } from '../figuren.js';
if (!document.getElementById('arenacss')) { const l = document.createElement('link'); l.id = 'arenacss'; l.rel = 'stylesheet'; l.href = 'spiele/arena.css'; document.head.append(l); await new Promise(r => { l.onload = l.onerror = r; }); }

/* Namensschild über dem Kopf, mit Lebensbalken */
function schild(name) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 80; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const s = new T.Sprite(new T.SpriteMaterial({ map: t, toneMapped: false })); s.scale.set(1, 0.3125, 1); s.position.y = 2.36; let alt = null;
  s.setz = hp => {
    if (hp === alt) return; alt = hp; x.clearRect(0, 0, 256, 80); x.font = '600 34px Fredoka'; x.textAlign = 'left'; const w = Math.max(120, Math.min(244, x.measureText(name).width + 34));
    x.fillStyle = '#101b30d0'; x.beginPath(); x.roundRect(128 - w / 2, 4, w, 66, 16); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(name, 128, 39, 220);
    x.fillStyle = '#ffffff30'; x.fillRect(128 - w / 2 + 14, 50, w - 28, 10); x.fillStyle = hp > 50 ? '#4fe07a' : hp > 25 ? '#ffd33d' : '#ff5a5f'; x.fillRect(128 - w / 2 + 14, 50, (w - 28) * Math.max(0, hp) / 100, 10); t.needsUpdate = true;
  };
  s.setz(100); return s;
}
const SERIE = [null, null, ['Doppeltreffer', '#ffd33d'], ['Dreifachtreffer', '#ff9d2e'], ['Nicht zu stoppen', '#ff6a4d'], ['Unfassbar', '#ff4fa0'], ['Legende', '#b48cff']];

export default function (feld, api) {
  const ich = api.ich, er = 1 - ich, pl = api.raum().plaetze, mitBoss = api.raum().spiel === 'boss', K = KARTEN[api.raum().karte] || KARTEN.park, handy = matchMedia('(pointer:coarse)').matches, bid = mitBoss ? BOSSE[K.id].id : null, X = TEXT[bid];
  const WA = pl.map(q => ARSENAL[q.fig]), WAFFEN = WA[ich];
  feld.innerHTML = `<div class="arena ${handy ? '' : 'maus'} ${mitBoss ? 'mitboss' : ''}"><canvas></canvas><div class="hud rot"></div><div class="hud frisch"></div>${FERNROHR}
  <div class="hud richtungen">${'<i></i>'.repeat(3)}</div><div class="hud kreuz"><i></i><i></i><i></i><i></i><b></b></div><div class="hud tref"><i></i><i></i><i></i><i></i></div><div class="hud laedt" hidden><i></i></div>
  ${mitBoss ? `<div class="hud punkte solo">${kopf(pl[ich].fig, pl[ich].aus)}<b id="p0"></b><time></time></div><div class="hud bossbalken">${kopf(bid)}<div><b>${X.name}<em></em></b><span><u></u><i></i></span></div></div><div class="hud team">${pl.map((q, i) => (i === ich ? '' : `<div data-t="${i}">${kopf(q.fig, q.aus)}<span><i></i></span></div>`)).join('')}</div>`
    : `<div class="hud punkte"><div class="ich">${kopf(pl[ich].fig, pl[ich].aus)}<b id="p0">0</b></div><time></time><div class="er"><b id="p1">0</b>${kopf(pl[er].fig, pl[er].aus)}</div><s><i id="z0"></i></s><s><i id="z1"></i></s></div>`}
  <div class="hud verlauf"></div><div class="hud ansage"></div><div class="hud meldung"></div>
  <div class="hud leben"><span class="lp"></span><b>100</b><div><u></u><i></i></div></div><div class="hud muni"><small></small><b></b><span></span></div>
  <div class="waffen">${WAFFEN.map((w, i) => `<button data-w="${i}" aria-pressed="${!i}" aria-label="${w.name}"><img src="bilder/waffe-${pl[ich].fig}-${i}.webp" alt=""><em></em><i></i></button>`).join('')}</div>
  ${knoepfe(!mitBoss)}${mitBoss ? '' : '<div class="hud kraefte"></div>'}<div class="hud mitte" hidden></div></div>`;
  const box = feld.firstElementChild, $ = q => box.querySelector(q);
  let r;
  try { r = new T.WebGLRenderer({ canvas: $('canvas'), antialias: !handy, powerPreference: 'high-performance' }); }
  catch { feld.innerHTML = '<div class="brettspiel"><p style="padding:20px;text-align:center">Dein Browser kann gerade kein 3D anzeigen. Schließ andere Apps oder probier einen anderen Browser.</p></div>'; return { neu() {}, weg() {} }; }
  let guete = Math.min(devicePixelRatio || 1, handy ? 1.6 : 2), schattenAn = true;
  r.setPixelRatio(guete); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = T.NeutralToneMapping;
  const sz = new T.Scene(); licht(sz, handy, K, mitBoss);
  const cam = new T.PerspectiveCamera(75, 1, 0.05, 160); cam.rotation.order = 'YXZ'; sz.add(cam);
  const park = welt(sz, handy, K, mitBoss), herzen = park.herzen;
  // Alle anderen Figuren; puffer = die letzten Stände, damit sie flüssig laufen
  const andere = pl.map((q, i) => { if (i === ich) return null; const m = mensch(q.fig, true, q.aus); const s = schild(q.name); hutfrei(s, m, q.aus); m.g.add(s); sz.add(m.g); const haut = new Set(); m.g.traverse(o => { if (o.material?.emissive && o.material !== STOFF.matt) haut.add(o.material); }); return { ...m, tier: mitlaeufer(lies(q.aus).be, sz), schild: s, haut, rot: 0, l: 0, puffer: [], alt: [0, 0], lauf: 0, fallen: 0, blitzBis: 0, senkt: 0 }; });
  const gegner = mitBoss ? null : andere[er];
  const B = mitBoss ? { ...bossfigur(bid), puffer: [], alt: [0, 0], lauf: 0, fallen: 0, tut: null, seit: 0, wurf: 0, rot: 0, stufe: 0, tat: -9, art: null } : null, fliegt = new Map(), ringe = [];
  if (B) { B.g.scale.setScalar(MASS); sz.add(B.g); }
  /* Der Löwe ist länger als hoch: Kopf vorn, Körper bis nach hinten */
  const trifft = (o, ri, geg, Z) => { if (!Z.tier) return treffer(o, ri, geg, Z.m, Z.f); const x = -Math.sin(B.g.rotation.y), z = -Math.cos(B.g.rotation.y); let best = null; for (const d of [1.7, 0.7, -0.5, -1.5]) { const h = treffer(o, ri, [geg[0] + x * d, geg[1], geg[2] + z * d], Z.m); if (!h || h.kopf && d < 0.7) continue; if (!best || h.t < best.t) best = h; } return best; };
  const ziel = () => (B ? (v.boss.tot ? null : { p: B.g.position, m: MASS, tier: bid === 'loewe' }) : gegner.g.visible ? { p: gegner.g.position.clone().setY(gegner.g.position.y + gegner.senkt), m: 1, f: hoch(v.sp[er]) } : null); // f < 1 = geduckt
  // Eigene Hände mit Waffe; bei Dilek fliegen die Vögel links und rechts im Bild mit
  const hand = new T.Group(), waffen = WAFFEN.map((_, i) => waffe(pl[ich].fig, i));
  const arme = haende(pl[ich].fig, pl[ich].aus), teile = WAFFEN.map((x, i) => ladeteil(x.farbe, i)); hand.add(arme, ...waffen, ...teile); hand.scale.setScalar(0.64); cam.add(hand);
  const streu = muenzen3d(sz), meinTier = mitlaeufer(lies(pl[ich].aus).be, sz), meineV = pl[ich].fig === 'dilek' ? VOEGEL.map(vogel) : []; meineV.forEach(v => { v.scale.setScalar(0.5); cam.add(v); });
  const HOLT = new T.Vector3(-0.2, -0.2, -0.75), feuerBild = stern(), glanz = (farbe, g) => { const q = new T.Sprite(new T.SpriteMaterial({ map: feuerBild, color: farbe, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); q.scale.setScalar(g); return q; };
  const blitz = glanz('#fff2a8', 0.42); blitz.visible = false; hand.add(blitz); andere.forEach(g => { if (g) { g.blitz = glanz('#fff2a8', 0.9); g.blitz.visible = false; g.hand.add(g.blitz); } });
  cam.traverse(o => { o.castShadow = o.receiveShadow = false; });
  const fx = new Effekte(sz, K, handy); if (pl.some(q => q.fig === 'mira')) fx.backen(); // Demets Muffins

  const p = { x: 0, y: 0, z: 0, vy: 0, boden: true }; let leben = 0, w = 0, bereitAb = 0, ladenBis = 0, letzte = 0, hal = 0, schritt = 0, rueck = 0, v = null, tot = false, hp = LEBEN, gesendet = 0, blitzBis = 0, meldBis = 0;
  let zieh = 0, wippe = [0, 0], wAlt = [0, 0], bebt = 0, bilder = 0, summe = 0; let muni = WAFFEN.map(x => x.magazin);
  let warFeuer = false, rf, vor = 0, serie = 0, taucht = 0, fiel = 0, luecke = -1, aufZiel = false, musik, warZoom = null, letzteZeit = null, matchball = false;
  const schaeden = []; // Richtungen, aus denen Schaden kam

  const meld = (t, d = 2200) => { $('.meldung').textContent = t; meldBis = performance.now() + d; };
  /* Große Ansage in der Mitte */
  function ansage(t, unter = '', farbe = '#ffffff') { const d = document.createElement('div'); d.innerHTML = '<b></b><span></span>'; d.firstChild.textContent = t; d.lastChild.textContent = unter; d.style.setProperty('--f', farbe); $('.ansage').replaceChildren(d); setTimeout(() => d.remove(), 1900); }
  /* Abschussmeldung: wer, womit, wen */
  function eintrag(von, an, waffe, kopfT, gran) { const d = document.createElement('div'), bild = i => kopf(i < 0 ? bid : pl[i].fig); d.className = von === ich ? 'gut' : an === ich ? 'schlecht' : ''; d.innerHTML = `${bild(von)}${gran ? '<em>Granate</em>' : waffe == null ? `<em>${X?.waffe}</em>` : `<img src="bilder/waffe-${pl[von].fig}-${waffe}.webp" alt="">`}${kopfT ? '<em>Kopf</em>' : ''}${bild(an)}`; const l = $('.verlauf'); l.append(d); while (l.children.length > 3) l.firstChild.remove(); setTimeout(() => d.remove(), 5000); }
  const nimm = i => { if (i === w || !WAFFEN[i]) return; w = i; if (ladenBis) Ton.waffe('halt'); ladenBis = 0; letzte = performance.now(); Ton.waffe('wechsel'); S.zielen(false); zieh = 1; bereitAb = Math.max(bereitAb, letzte + 250); if (handy) meld(WAFFEN[i].name, 1100); hud(); };
  const lade = () => { if (!tot && !ladenBis && muni[w] < WAFFEN[w].magazin) { api.zug({ tu: 'lad', w }); ladenBis = performance.now() + WAFFEN[w].laden * 1000; Ton.waffe('nachladen', pl[ich].fig, w, WAFFEN[w].laden); hud(); } };
  const karten = [...box.querySelectorAll('[data-w]')];
  function hud() {
    const m = $('.muni'), a = WAFFEN[w], f = hp > 50 ? '#4fe07a' : hp > 25 ? '#ffd33d' : '#ff5a5f'; m.children[0].textContent = a.name; m.children[1].textContent = ladenBis ? 'lädt' : muni[w]; m.children[2].textContent = ladenBis ? '' : '/' + a.magazin; m.classList.toggle('knapp', !ladenBis && muni[w] <= a.magazin * 0.25);
    const l = $('.leben'); l.style.setProperty('--l', hp + '%'); l.style.setProperty('--f', f); l.children[1].textContent = Math.ceil(hp); l.classList.toggle('knapp', hp <= 30 && !tot); $('.rot').classList.toggle('wenig', hp <= 30 && !tot);
    karten.forEach((b, i) => { b.setAttribute('aria-pressed', i === w); b.classList.toggle('knapp', muni[i] <= WAFFEN[i].magazin * 0.25); b.querySelector('em').textContent = i === w && ladenBis ? '…' : muni[i]; b.querySelector('i').style.width = muni[i] / WAFFEN[i].magazin * 100 + '%'; }); waffen.forEach((g, i) => { g.visible = i === w; }); blitz.position.set(0, 0.03, MUENDUNG[pl[ich].fig][w] - 0.03); blitz.material.color.set(a.farbe);
  }
  /* Schadenszahl, die am Treffer aufsteigt */
  function zahlZeigen(e) { const d = document.createElement('div'); d.className = 'hud schaden' + (e.kopf ? ' kopfschuss' : ''); d.textContent = e.menge; d.style.left = 50 + (Math.random() - 0.5) * 14 + '%'; box.append(d); setTimeout(() => d.remove(), 650); }
  /* Trefferkreuz: weiß, rot beim Kopf, groß beim Abschuss */
  let trefUhr = 0; function trefferkreuz(art) { const t = $('.tref'); clearTimeout(trefUhr); t.className = 'hud tref'; void t.offsetWidth; t.classList.add('da', art); trefUhr = setTimeout(() => { t.className = 'hud tref'; }, art === 'aus' ? 420 : 200); }

  /* Fremder Schuss: von welcher Seite, wie weit weg, und ob die Kugel knapp vorbeizischt */
  function hoere(e, von, r) {
    const dx = von[0] - p.x, dz = von[2] - p.z, weit = Math.max(1, Math.hypot(dx, dz)), pan = Math.max(-0.85, Math.min(0.85, (dx * Math.cos(S.yaw) - dz * Math.sin(S.yaw)) / weit));
    Ton.waffe('schuss', pl[e.i].fig, e.w, pan, weit);
    const l = Math.hypot(...r) || 1, t = -(dx * r[0] + dz * r[2]) / l; if (e.i !== ich && t > 2 && t < e.d) { const q = Math.hypot(von[0] + r[0] / l * t - p.x, von[1] + r[1] / l * t - p.y - S.auge, von[2] + r[2] / l * t - p.z); if (q < 1.6) Ton.waffe('vorbei', pan || 0.4); }
  }
  function schiess(jetzt) {
    const a = WAFFEN[w];
    if (ladenBis && !warFeuer) Ton.waffe('leer');
    if (jetzt < bereitAb || ladenBis) return;
    if (!muni[w]) return lade();
    muni[w]--; letzte = jetzt; bereitAb = jetzt + a.takt * 1000; rueck = 1; blitzBis = jetzt + 50; Ton.waffe('schuss', pl[ich].fig, w); blitz.material.rotation = Math.random() * 6; blitz.scale.setScalar([0.34, 0.62, 0.55][w] * (0.8 + Math.random() * 0.4));
    const o = [p.x, p.y + S.auge, p.z], Z = ziel(), geg = Z && Z.p.toArray(), ruhig = S.streu(p.boden);
    let ry = S.yaw, rp = S.pitch;
    if (handy && !tot && Z) { // kleine Zielhilfe auf dem Handy
      const d = [geg[0] - o[0], geg[1] + Z.m * (Z.f || 1) - o[1], geg[2] - o[2]], ab = Math.hypot(...d), ty = Math.atan2(-d[0], -d[2]), tp = Math.asin(d[1] / ab), dy = Math.atan2(Math.sin(ty - S.yaw), Math.cos(ty - S.yaw)), dp = tp - S.pitch;
      if (Math.hypot(dy, dp) < 0.09 && strahl(o, d.map(q => q / ab), K, ab) >= ab - 0.1) { ry += dy * 0.75; rp += dp * 0.75; }
    }
    let n = 0, kopfT = false; const start = blitz.getWorldPosition(new T.Vector3()).toArray();
    for (let i = 0; i < a.kugeln; i++) {
      const st = a.streu * ruhig, ri = richtung(ry + (Math.random() - 0.5) * 2 * st, rp + (Math.random() - 0.5) * 2 * st), wand = strahl(o, ri, K), h = Z && trifft(o, ri, geg, Z), t = h && h.t < wand;
      if (t) { n++; kopfT ||= h.kopf; }
      const e = o.map((q, k) => q + ri[k] * (t ? h.t : wand)); fx.strahl(start, e, a.farbe, w === 2 ? 0.07 : 0.026, w === 2 ? 0.22 : 0.09); if (t) { fx.leuchte(e, a.farbe, h.kopf ? 0.8 : 0.5); fx.splitter(e, a.farbe, a.kugeln > 1 ? 2 : 4, 4); fx.splitter(e, '#ffffff', h.kopf ? 5 : 1, 5, { t: 0.35, gross: 0.7 }); } else fx.einschlag(e, a.farbe, w === 2 ? 2 : a.kugeln > 1 ? 0.6 : 1);
    }
    api.zug({ tu: 'schuss', w, r: richtung(ry, rp).map(q => +q.toFixed(4)), n, kopf: kopfT && a.kugeln === 1 });
    if (w === 1) fx.splitter(start, '#c9ccd4', 5, 1.4, { auf: 1.6, t: 0.45, gross: 0.3 });
    S.stoss(w, a.auto);
    if (!muni[w]) lade(); hud();
  }

  // ---- Eingabe: alles in steuerung.js ----
  const S = steuerung(box, { handy, zoom: () => WAFFEN[w].zoom, aufZiel: () => aufZiel, tu: { sprung: () => { if (p.boden && !tot) { p.vy = 7.2; p.boden = false; } }, laden: () => lade(), granate: werfen, wechsel: nimm, rad: d => nimm((w + d + WAFFEN.length) % WAFFEN.length), rutschen: () => Ton.ton('schwung') } });
  function werfen() { if (mitBoss || tot || v?.sp[ich].gran > 0) return; zieh = 0.7; Ton.ton('schwung'); api.zug({ tu: 'gran', r: richtung(S.yaw, S.pitch).map(q => +q.toFixed(3)) }); }

  function groesse() { const q = box.getBoundingClientRect(); if (!q.width) return; r.setSize(q.width, q.height, false); cam.aspect = q.width / q.height; cam.updateProjectionMatrix(); hand.scale.setScalar(cam.aspect < 1 ? 0.55 : 0.64); }
  const beob = new ResizeObserver(groesse); beob.observe(box); groesse(); globalThis.FERN?.({ r, sz, groesse }); r.shadowMap.needsUpdate = true; hud();
  /* Leicht verzögert zeichnen, damit alles flüssig läuft: Stand zwischen zwei Meldungen */
  function mische(g, t, dt) {
    const f = g.puffer, z = t - 110; while (f.length > 2 && f[1].t < z) f.shift();
    if (!f.length) return null;
    const a = f[0], b = f[1] || a, k = b.t > a.t ? Math.max(0, Math.min(1, (z - a.t) / (b.t - a.t))) : 1, q = a.l === b.l ? k : 1, m = i => a.p[i] + (b.p[i] - a.p[i]) * q;
    const x = m(0), y = m(2); g.g.position.set(x, m(1), y); g.g.rotation.order = 'YXZ'; g.g.rotation.y = a.p[3] + Math.atan2(Math.sin(b.p[3] - a.p[3]), Math.cos(b.p[3] - a.p[3])) * q;
    const v1 = Math.hypot(x - g.alt[0], y - g.alt[1]); g.alt = [x, y]; return { b, weg: v1 < 1 ? v1 : 0, laeuft: v1 < 1 && v1 / (dt || 1) > 0.4, neigung: m(4) };
  }
  function zeichne(g, i, t, s, dt) {
    const q = mische(g, t, dt); if (!q) return;
    const { b, neigung } = q; g.lauf += q.weg * 3.2; const sw = q.laeuft ? Math.sin(g.lauf) * 0.75 : 0; g.b[0].rotation.x = sw; g.b[1].rotation.x = -sw; g.k.rotation.x = neigung * 0.7;
    g.oben.rotation.x = neigung; g.oben.position.y = 1.2 + Math.abs(sw) * 0.02; g.hand.children.forEach((c, k) => { if (k < 3) c.visible = k === b.w; }); g.blitz.visible = t < g.blitzBis; g.blitz.position.set(0, 0.03, MUENDUNG[pl[i].fig][b.w] || -0.4); g.blitz.material.color.set(WA[i][b.w].farbe);
    g.rot = Math.max(0, g.rot - dt * 9); for (const m of g.haut) m.emissive.setRGB(g.rot * 0.9, g.rot * 0.45, g.rot * 0.35); g.g.rotation.x = 0; haltungZeigen(g, b, dt, s); g.schild.visible = mitBoss || !(b.hal & 1); // Name verrät niemanden hinter der Deckung
    g.fallen = b.tot ? Math.min(1, g.fallen + dt * 3.2) : 0; g.g.rotation.x = g.fallen * 1.5; g.g.visible = g.fallen < 1 && (!b.sch || Math.floor(s * 8) % 2 === 0); flattern(g.v, s, [[0.72, 1.55, -0.05], [-0.75, 1.85, 0.1], [-0.62, 1.2, 0.3]]); g.tier?.folge(s, dt, g.g, !b.tot && g.g.visible && !(b.hal & 1), cam); // wer sich duckt, wird nicht vom Begleiter verraten
  }
  function boss(t, s, dt) {
    const q = mische(B, t, dt); if (!q) return;
    B.lauf += q.weg * 1.3; B.seit += dt; const sw = q.laeuft ? Math.sin(B.lauf) * 0.6 : 0, zu = (o, w, k) => { o.rotation.x += (w - o.rotation.x) * Math.min(1, dt * k); };
    if (!B.pose) { B.b[0].rotation.x = sw; B.b[1].rotation.x = -sw; } B.g.position.y += Math.abs(sw) * 0.08;
    if (B.pose) {
      B.g.position.y += B.pose({ tut: v.boss.tut, seit: B.seit, tat: s - B.tat, art: B.art, sw: v.boss.tut && v.boss.tut !== 'rennt' ? 0 : sw, s, dt, phase: v.boss.phase }) * MASS - Math.abs(sw) * 0.08;
      B.rot = Math.max(0, B.rot - dt * 6); for (const m of B.haut) m.emissive.setRGB(B.rot * 0.45 + (v.boss.phase === 2 ? 0.08 + Math.sin(s * 9) * 0.06 : 0), 0, 0); An.bild(s, dt, v.boss);
    } else { // Laida
    // Arme: ausholen, werfen, beide Hände hoch für Regen und Stampfen
    const tut = v.boss.tut, hoch = tut === 'regen' || tut === 'stampf' || tut === 'kreis', nascht = tut === 'naschen', wirft = t < B.wurf;
    zu(B.arme[1], hoch ? 2.9 : nascht ? 2.05 + Math.sin(s * 14) * 0.16 : tut ? -2.4 + 5.1 : wirft ? 0.9 : -sw * 0.8, wirft ? 26 : 9); zu(B.arme[0], hoch ? 2.9 : tut ? 0.7 : sw * 0.8, 9); B.tafel.visible = !wirft;
    if (tut === 'kreis') B.g.rotation.y += Math.min(1, B.seit / 0.95) ** 2 * Math.PI * 4; if (nascht && Math.random() < 0.5) fx.splitter([B.alt[0], B.g.position.y + 3.1, B.alt[1]], Math.random() < 0.5 ? '#6d3a1e' : '#7dff9b', 1, 2, { auf: 3, t: 0.8 });
    if (tut === 'stampf') B.g.position.y += Math.sin(Math.min(1, B.seit / 0.85) * Math.PI) * 1.6;
    B.k.rotation.set(tut ? 0.25 : 0, 0, Math.sin(s * 2) * 0.05); B.rot = Math.max(0, B.rot - dt * 6); B.g.traverse(o => { if (o.material?.emissive && o.material !== B.tafel.children[0].material) o.material.emissive.setRGB(B.rot * 0.45 + (v.boss.phase === 2 ? 0.08 + Math.sin(s * 9) * 0.06 : 0), 0, 0); });
    }
    if (v.boss.tot) { B.fallen = Math.min(1, B.fallen + dt * 0.9); B.g.rotation.x = -B.fallen * B.fallen * 1.5; if (Math.random() < 0.4) fx.splitter([B.alt[0] + (Math.random() - 0.5) * 3, 1 + Math.random() * 3, B.alt[1] + (Math.random() - 0.5) * 3], ['#ffd33d', '#ffffff', '#ff3b30'][Math.floor(Math.random() * 3)], 2, 6); }
    for (const w of fliegt.values()) { if (w.art !== 3) w.v[1] -= FALL * dt; ['x', 'y', 'z'].forEach((a, i) => { w.p[i] += w.v[i] * dt; w.m.position[a] += (w.p[i] - w.m.position[a]) * Math.min(1, dt * 18); }); w.m.position.y = Math.max(0.1, w.m.position.y); GESCHOSS[w.art].dreh(w.m, dt, s, cam); if (w.kreis) w.kreis.scale.setScalar(Math.max(0.3, 1.25 - w.p[1] / 22)); }
    ringeZeichnen(dt);
  }
  function ringeZeichnen(dt) {
    for (let i = ringe.length; i--;) { const q = ringe[i]; q.t += dt; q.m.scale.set(1 + q.t * 13, 1, 1 + q.t * 13); q.m.material.opacity = Math.max(0, 0.8 - q.t * 1.7); if (q.t > 0.5) { sz.remove(q.m); q.m.material.dispose(); ringe.splice(i, 1); } }
  }
  const kreisForm = new T.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), kreisStoff = new T.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: 0.45, depthWrite: false }), ringForm = T.mergeGeometries([[0, 1, 1], [0, -1, 1], [1, 0, 0], [-1, 0, 0]].map(([x, z, q]) => new T.BoxGeometry(q ? 0.86 : 0.14, 0.25, q ? 0.14 : 0.86).translate(x * 0.43, 0.1, z * 0.43)));
  function wuerfe(liste) {
    const da = new Set();
    for (const [id, x, y, z, a, b, c, regen, art = 0] of liste) {
      da.add(id); let w = fliegt.get(id);
      if (!w) { const m = GESCHOSS[art].neu(id); m.position.set(x, y, z); sz.add(m); w = { m, art }; if (regen) { w.kreis = new T.Mesh(kreisForm, kreisStoff); w.kreis.position.set(x, boden(x, z) + 0.04, z); sz.add(w.kreis); } fliegt.set(id, w); }
      if (art === 1 && w.v && w.v[1] < -1 && b > 1 && Math.hypot(x - p.x, z - p.z) < 14) api.ton('boss_huepf'); w.p = [x, y, z]; w.v = [a, b, c];
    }
    for (const [id, w] of fliegt) if (!da.has(id)) { fliegt.delete(id); sz.remove(w.m); if (w.kreis) sz.remove(w.kreis); const o = w.m.position.toArray(), G = GESCHOSS[w.art]; for (const [f, n, k, g] of G.reste) fx.splitter(o, f, n, k, { gross: g }); fx.leuchte(o, G.licht, 0.6, 0.15, 2); const n = Math.hypot(o[0] - p.x, o[2] - p.z); if (n < 14 && G.ton) api.ton(G.ton); }
  }
  const An = B && bid !== 'laida' ? angriffe({ sz, fx, B, api, ansage, ringe, ringForm, beben: x => { bebt = Math.max(bebt, x); }, nah: q => Math.hypot(q[0] - p.x, q[2] - p.z), box }) : null;
  // Granaten und Kräfte
  const KRAFT = { schaden: ['Mehr Schaden', '#ff5a3d'], tempo: ['Mehr Tempo', '#3dd2ff'], schild: ['Schild', '#7dff9b'] }, kugeln = new Map(); let kameraTod = 0, kraftM = null, kraftArt = null;
  const granate = () => new Bau(0.01).b(0.17, 0.2, 0.17, '#3f5a34', 0, 0, 0).b(0.19, 0.04, 0.19, '#2b3f25', 0, 0.02, 0).b(0.07, 0.08, 0.07, '#c9ccd4', 0, 0.14, 0).b(0.04, 0.14, 0.03, '#ffd33d', 0.06, 0.1, 0).netz();
  function kraftBild(art) { // schwebender Würfel mit Zeichen
    const f = KRAFT[art][1], b = new Bau(0.02), Z = { schaden: ['...#', '..#.', '.###', '..#.', '.#..', '#...'], tempo: ['#..#..', '.#..#.', '..#..#', '.#..#.', '#..#..'], schild: ['#####', '#####', '#####', '.###.', '..#..'] }[art];
    Z.forEach((z, j) => [...z].forEach((c, i) => { if (c === '#') b.b(0.11, 0.11, 0.14, f, (i - z.length / 2 + 0.5) * 0.11, (Z.length / 2 - j) * 0.11, 0); })); const g = new T.Group(), n = b.netz(new T.MeshLambertMaterial({ vertexColors: true, emissive: f, emissiveIntensity: 0.55 })), s = glanz(f, 1.9); s.material.map = feuerBild; s.material.opacity = 0.35; n.position.y = 1.1; s.position.y = 1.1; g.add(n, s, new Bau(0.02).b(1.3, 0.06, 1.3, f, 0, 0.03, 0).b(1, 0.08, 1, '#1a1d26', 0, 0.04, 0).netz()); g.dreh = n; return g;
  }
  function beiwerk(dt, s) {
    for (const g of kugeln.values()) { g.v[1] -= 16 * dt; g.p = g.p.map((q, k) => q + g.v[k] * dt); g.p[1] = Math.max(0.1, g.p[1]); ['x', 'y', 'z'].forEach((a, k) => { g.m.position[a] += (g.p[k] - g.m.position[a]) * Math.min(1, dt * 20); }); g.m.rotation.x += dt * 9; g.m.rotation.z += dt * 6; if (Math.random() < 0.5) fx.splitter(g.m.position.toArray(), '#d9d2c0', 1, 0.4, { auf: 1.2, t: 0.35, gross: 0.5 }); }
    if (kraftM) { kraftM.dreh.rotation.y = s * 1.8; kraftM.dreh.position.y = 1.1 + Math.sin(s * 2.4) * 0.12; }
    andere.forEach((g, i) => { const a = v.sp[i].kraft || v.sp[i].schild > 0 && 'schild'; if (g?.g.visible && a && Math.random() < 0.3) fx.splitter([g.g.position.x, g.g.position.y + 0.4 + Math.random(), g.g.position.z], KRAFT[a][1], 1, 1.2, { auf: 2.4, t: 0.5, gross: 0.7 }); });
  }
  function beiwerkStand(m) {
    const da = new Set(); for (const [id, x, y, z, a, b, c] of v.gran) { da.add(id); let g = kugeln.get(id); if (!g) { g = { m: granate() }; g.m.position.set(x, y, z); sz.add(g.m); kugeln.set(id, g); } g.p = [x, y, z]; g.v = [a, b, c]; } for (const [id, g] of kugeln) if (!da.has(id)) { sz.remove(g.m); g.m.geometry.dispose(); kugeln.delete(id); }
    const art = v.kraft?.art || null; if (art !== kraftArt) { kraftArt = art; if (kraftM) { sz.remove(kraftM); kraftM = null; } if (art) { kraftM = kraftBild(art); kraftM.position.set(...v.kraft.p); sz.add(kraftM); } }
    const kn = $('.granate'), z = m.gran / GRANATE.pause; kn.style.setProperty('--z', z * 360 + 'deg'); kn.classList.toggle('leer', z > 0);
    const h = (m.schild > 0 ? `<i style="--f:${KRAFT.schild[1]}">Schild ${m.schild}</i>` : '') + (m.kraft ? `<i style="--f:${KRAFT[m.kraft][1]}">${KRAFT[m.kraft][0]} ${m.kt}</i>` : ''), k = $('.kraefte'); if (k.dataset.h !== h) { k.dataset.h = h; k.innerHTML = h; }
  }
  function beiwerkEreignis(e, jetzt) {
    if (e.e === 'bumm') { const w = Math.hypot(e.p[0] - p.x, e.p[2] - p.z), o = [e.p[0], e.p[1] + 0.2, e.p[2]]; fx.leuchte(o, '#ffd9a0', 2.2, 0.22, 16); fx.leuchte(o, '#ff7a2a', 1.6, 0.4, 9); fx.splitter(o, '#ff9d2e', 22, 10, { t: 0.7, gross: 1.5 }); fx.splitter(o, '#3a3a40', 16, 7, { t: 1, gross: 1.8 }); fx.splitter(o, '#77777c', 10, 2, { auf: 3, t: 1.2, gross: 2.2 }); const r1 = new T.Mesh(ringForm, new T.MeshBasicMaterial({ color: '#ffb35c', transparent: true })); r1.position.set(o[0], Math.max(0.05, e.p[1] - 0.05), o[2]); sz.add(r1); ringe.push({ m: r1, t: 0.15 }); bebt = Math.max(bebt, Math.max(0, 1.5 - w * 0.09)); if (w < 40) Ton.ton('boom'); }
    if (e.e === 'kraftda') { ansage(KRAFT[e.art][0], 'liegt auf der Map', KRAFT[e.art][1]); api.ton('glitzer'); }
    if (e.e === 'kraft') { if (e.i === ich) { ansage(KRAFT[e.art][0] + '!', '', KRAFT[e.art][1]); api.ton('herz'); } else meld(`${pl[e.i].name} hat: ${KRAFT[e.art][0]}`); }
  }
  /* Fadenkreuz weitet sich beim Laufen und Schießen; Zielfernrohr; Pfeile zeigen, woher der Schaden kam */
  function zielen(t) {
    const a = WAFFEN[w], H = box.clientHeight / 2 / Math.tan(cam.fov * Math.PI / 360), n = Math.round(Math.max(4, a.streu * S.streu(p.boden) * H + S.r * 14 + rueck * 7));
    if (n !== luecke) { luecke = n; $('.kreuz').style.setProperty('--g', n + 'px'); }
    const Z = tot ? null : ziel(); aufZiel = false;
    if (Z) { const d = [Z.p.x - p.x, Z.p.y + Z.m * (Z.f || 1) - p.y - S.auge, Z.p.z - p.z], ab = Math.hypot(...d), r = richtung(S.yaw, S.pitch), k = (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / ab; if (k > 0 && Math.acos(Math.min(1, k)) < 0.03 + 0.6 * Z.m / ab) aufZiel = strahl([p.x, p.y + S.auge, p.z], d.map(q => q / ab), K, ab) >= ab - 0.1; }
    $('.kreuz').classList.toggle('ziel', aufZiel);
    const rohr = S.z > 0.75 && w === 2 && !tot; if (rohr !== warZoom) { warZoom = rohr; $('.rohr').hidden = !rohr; $('.kreuz').hidden = rohr; }
    [...$('.richtungen').children].forEach((el, i) => { const q = schaeden[i]; if (!q || t > q.bis) { if (el.style.opacity !== '0') el.style.opacity = 0; return; } el.style.opacity = Math.min(1, (q.bis - t) / 500); el.style.transform = `rotate(${S.yaw - Math.atan2(p.x - q.p[0], p.z - q.p[2])}rad)`; });
  }
  const boden = (x, z) => K.boxen.reduce((h, b) => (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 < 4.5 ? Math.max(h, b.y1) : h), 0);
  function bild(t) {
    rf = requestAnimationFrame(bild);
    const dt = Math.min(0.05, (t - vor) / 1000 || 0), s = t / 1000; vor = t;
    if (!v) return;
    const spielt = api.raum().status === 'spiel';
    if (!tot && spielt) {
      const [a, b] = S.lauf(dt, { boden: p.boden, schnell: v.sp[ich].kraft === 'tempo' ? 1.35 : 1 }), luft = !p.boden, vy = p.vy; bewege(p, a, b, dt, K);
      if (luft && p.boden && vy < -4) { fiel = Math.min(1, -vy / 12); fx.splitter([p.x, p.y + 0.05, p.z], '#d9d2c0', 4, 2, { t: 0.35, gross: 0.7 }); }
      if (p.boden) schritt += Math.min(1.35, Math.hypot(a, b) / dt / 5.6 || 0) * dt * 10;
      if (ladenBis && t > ladenBis) { muni[w] = WAFFEN[w].magazin; ladenBis = 0; letzte = t; hud(); }
      if (!muni[w] && !ladenBis && t > bereitAb) lade();
      const f = S.feuer || S.tipp, h = S.hal(); if (t - gesendet > 50 || h !== hal) { gesendet = t; hal = h; api.zug({ tu: 'pos', l: leben, w, h, p: [p.x, p.y, p.z, S.yaw, S.pitch].map(q => +q.toFixed(3)) }); }
      if (f && (WAFFEN[w].auto || !warFeuer || t > bereitAb + 60)) schiess(t); warFeuer = f; S.tipp = false;
    }
    S.laedt = !!ladenBis; S.schritt(dt); bebt = Math.max(0, bebt - dt * 1.6); fiel = Math.max(0, fiel - dt * 5); cam.position.set(p.x + (Math.random() - 0.5) * bebt * 0.2, p.y + (tot ? 0.4 : S.auge) + Math.sin(schritt * 1.6) * 0.03 - Math.sin(fiel * Math.PI) * 0.09 + (Math.random() - 0.5) * bebt * 0.25, p.z); taucht += ((tot ? 0 : -S.quer * 0.012) - taucht) * Math.min(1, dt * 8); cam.rotation.set(S.pitch + rueck * [0.003, 0.012, 0.014][w], S.yaw, tot ? 0.5 : taucht);
    if (tot && gegner?.g.visible) { const k = kameraTod = Math.min(1, kameraTod + dt * 0.9), g = gegner.g.position; cam.position.set(p.x, p.y + 0.6 + k * 1.5, p.z); cam.lookAt(g.x, g.y + 1.2, g.z); cam.fov = (cam.aspect < 1 ? 88 : 72) - k * Math.min(48, Math.hypot(g.x - p.x, g.z - p.z) * 2.6); cam.updateProjectionMatrix(); } else kameraTod = 0; if (!mitBoss) beiwerk(dt, s);
    zielen(t);
    const fov = (cam.aspect < 1 ? 88 : 72) / (1 + (WAFFEN[w].zoom - 1) * S.z) + S.r * 5; if (!tot && Math.abs(cam.fov - fov) > 0.05) { cam.fov = fov; cam.updateProjectionMatrix(); }
    rueck = Math.max(0, rueck - dt * 7);
    const schmal = Math.min(1, cam.aspect * 0.75); hand.visible = !tot && !(S.z > 0.75 && w === 2);
    zieh = Math.max(0, zieh - dt * 5); wippe[0] += ((S.yaw - wAlt[0]) * 0.9 - wippe[0]) * Math.min(1, dt * 9); wippe[1] += ((S.pitch - wAlt[1]) * 0.9 - wippe[1]) * Math.min(1, dt * 9); wAlt = [S.yaw, S.pitch]; const q0 = Math.max(-0.12, Math.min(0.12, wippe[0])), q1 = Math.max(-0.1, Math.min(0.1, wippe[1])), k = ladenBis ? Math.min(1, Math.max(0, 1 - (ladenBis - t) / (WAFFEN[w].laden * 1000))) : null;
    waffePose({ hand, arm: arme.links, teile }, S, { w, k, zieh, rueck, wippe: [q0, q1], schritt, schmal }); ladeAnzeige(box, tot ? null : k, muni[w] >= WAFFEN[w].magazin, !tot && muni[w] <= WAFFEN[w].magazin * 0.25); blitz.visible = t < blitzBis;
    meinTier?.folge(s, dt, { position: p, rotation: { y: S.yaw } }, !tot && S.z < 0.3, null, EGO(cam.aspect > 1)); flattern(meineV, s, [[-0.68 * schmal, 0.32, -1.3], [0.7 * schmal, 0.43, -1.4], [-0.74 * schmal, -0.1, -1.25]]); meineV.forEach((q, i) => { q.visible = !tot && (S.z < 0.3 || !i && k !== null); if (!i && k !== null) q.position.lerp(HOLT, Math.sin(k * Math.PI)); }); // ein Vogel hilft beim Nachladen
    andere.forEach((g, i) => { if (g) zeichne(g, i, t, s, dt); }); if (B) boss(t, s, dt); else ringeZeichnen(dt);
    herzen.forEach((h, i) => { h.visible = v.herz[i]; h.rotation.y = s * 1.6; }); streu.schritt(s); park.beweg(s, cam); fx.schritt(dt, cam);
    if (meldBis && t > meldBis) { meldBis = 0; $('.meldung').textContent = ''; }
    // Läuft es nicht flüssig, wird die Auflösung von selbst kleiner
    bilder++; summe += dt; if (summe > 2) { const fps = bilder / summe; bilder = summe = 0; if (fps < 38 && !document.hidden && !globalThis.FERN) { if (guete > 0.8) { guete = Math.max(0.75, guete * 0.82); r.setPixelRatio(guete); groesse(); } else schattenAn = false; } }
    if (schattenAn && bilder % (globalThis.FERNSCHATTEN || (handy ? 2 : 1)) === 0) r.shadowMap.needsUpdate = true;
    r.render(sz, cam);
  }
  rf = requestAnimationFrame(bild);
  ansage(mitBoss ? X.level : K.name, mitBoss ? X.los : 'Wer zuerst 10 Punkte hat, gewinnt', '#ffd33d'); meld(meldText(handy), 5500);
  return {
    ohneLeiste: true, muenz: m => streu.setz(m),
    neu(n) {
      v = n; const m = v.sp[ich], jetzt = performance.now(), soll = api.raum().status === 'ende' ? null : mitBoss ? 'boss' : 'arena';
      if (soll !== musik) { musik = soll; Ton.musik?.(soll); }
      if (m.l !== leben) { leben = m.l; [p.x, p.y, p.z] = m.p; S.neu(m.p[3]); p.vy = 0; p.boden = true; WAFFEN.forEach((x, i) => { muni[i] = x.magazin; }); ladenBis = 0; letzte = jetzt; const f = $('.frisch'); f.classList.remove('da'); void f.offsetWidth; f.classList.add('da'); schaeden.length = 0; fx.splitter([p.x, p.y + 0.2, p.z], WAFFEN[0].farbe, 12, 3.4, { auf: 4, t: 0.8, gross: 0.5 }); }
      andere.forEach((o, i) => { if (!o) return; const g = v.sp[i]; if (o.l !== g.l) { o.l = g.l; fx.saeule(g.p, WA[i][0].farbe); } o.schild.setz(g.hp); o.puffer.push({ t: jetzt, p: g.p, l: g.l, w: g.w, tot: g.tot > 0, sch: g.sch, hal: g.hal, lad: g.lad }); if (o.puffer.length > 30) o.puffer.shift(); });
      if (B) { B.puffer.push({ t: jetzt, p: v.boss.p, l: 0 }); if (B.puffer.length > 30) B.puffer.shift(); wuerfe(v.wurf); An?.stand(v); $('.bossbalken').style.setProperty('--l', v.boss.hp / v.boss.max * 100 + '%'); if (v.boss.phase > B.stufe) { B.stufe = v.boss.phase; $('.bossbalken em').textContent = B.stufe > 1 ? 'rast vor Wut' : 'wird wütend'; ansage(...X.wut[B.stufe - 1], '#ff6a4d'); if (X.wutTon) api.ton(X.wutTon); fx.saeule(v.boss.p, '#ff3b30', 1); bebt = 1; } box.querySelectorAll('[data-t]').forEach(d => { const q = v.sp[d.dataset.t]; d.querySelector('i').style.width = (q.tot > 0 ? 0 : q.hp) + '%'; d.classList.toggle('raus', q.tot > 0); }); }
      if (m.mag && !m.lad && !ladenBis && jetzt - letzte > 900) muni = [...m.mag]; // Der Server hat recht
      if (!tot && m.tot > 0) { ladenBis = 0; Ton.waffe('halt'); S.zielen(false); }
      tot = m.tot > 0; hp = m.hp;
      const mi = $('.mitte'), sek = Math.ceil(m.tot); if (mi.hidden === tot) mi.hidden = !tot;
      if (!tot) mi.innerHTML = ''; else { const t = m.tot > 99 ? (pl.length > 1 ? 'Die anderen kämpfen weiter!' : X.verloren) : `Weiter in ${sek}`; if (!mi.firstChild) mi.innerHTML = `<div>${kopf(mitBoss ? bid : pl[er].fig)}<b></b><span></span></div>`; mi.querySelector('b').textContent = m.tot > 99 ? 'Keine Leben mehr' : mitBoss ? X.erwischt : `${pl[er].name} hat dich erwischt`; const z = mi.querySelector('span'); if (z.textContent !== t) z.textContent = t; }
      const zeit = $('time'), uhr = `${Math.floor(v.zeit / 60)}:${String(v.zeit % 60).padStart(2, '0')}`; if (zeit.textContent !== uhr) zeit.textContent = uhr; zeit.classList.toggle('knapp', v.zeit <= 15);
      if (letzteZeit > 60 && v.zeit <= 60) ansage('Noch eine Minute', '', '#8fe3ff'); letzteZeit = v.zeit;
      if (B) { if ($('#p0').dataset.n !== '' + m.rest) { $('#p0').dataset.n = m.rest; $('#p0').innerHTML = [0, 1, 2].map(i => `<span class="lp ${i < m.rest ? '' : 'leer'}"></span>`).join(''); } }
      else { const k = [m.k, v.sp[er].k]; k.forEach((q, i) => { const el = $('#p' + i); if (el.textContent !== '' + q) { el.textContent = q; $('#z' + i).style.width = q / ZIEL * 100 + '%'; el.classList.remove('neu'); void el.offsetWidth; if (q) el.classList.add('neu'); } }); if (!matchball && Math.max(...k) === ZIEL - 1) { matchball = true; setTimeout(() => { if (musik) ansage('Matchball', k[0] === k[1] ? 'Der nächste Punkt gewinnt' : k[0] > k[1] ? 'Dir fehlt noch ein Punkt' : `${pl[er].name} fehlt noch ein Punkt`, '#ffd33d'); }, 1500); } }
      if (!B) beiwerkStand(m);
      for (const e of v.ev) {
        if (!B) beiwerkEreignis(e, jetzt);
        if (e.e === 'schuss' && e.i !== ich) { const q = v.sp[e.i].p, x = [q[0], q[1] + 1.1, q[2]], G = WA[e.i][e.w]; for (let k = 0; k < Math.min(4, G.kugeln); k++) { const r = k ? e.r.map(q => q + (Math.random() - 0.5) * G.streu * 2) : e.r, z = x.map((q, j) => q + r[j] * e.d); fx.strahl(x, z, G.farbe, e.w === 2 ? 0.08 : 0.034, e.w === 2 ? 0.22 : 0.1); fx.einschlag(z, G.farbe, 0.6); } andere[e.i].blitzBis = jetzt + 50; hoere(e, x, e.r); }
        if (e.e === 'treffer' && e.von === ich) { trefferkreuz(e.kopf ? 'kopf' : 'hit'); Ton.waffe(e.kopf ? 'kopf' : 'treffer'); zahlZeigen(e); }
        if (e.e === 'treffer' && e.an >= 0 && andere[e.an]) andere[e.an].rot = 1;
        if (e.e === 'treffer' && e.an === -1) B.rot = 1;
        if (e.e === 'treffer' && e.an === ich) { $('.rot').classList.add('da'); setTimeout(() => $('.rot')?.classList.remove('da'), 90); schaeden.unshift({ p: e.von < 0 ? v.boss.p : v.sp[e.von].p, bis: jetzt + 1300 }); schaeden.length = Math.min(3, schaeden.length); api.ton('aua'); navigator.vibrate?.(40); if (B) bebt = 1; }
        An?.ereignis(e, ich);
        if (e.e === 'laida') { B.seit = 0; if (e.art === 'regen') { ansage('Schokoladen-Regen!', 'Weg von den roten Feldern', '#ff6a4d'); api.ton('warnung'); } if (e.art === 'stampf') { ansage('Spring!', 'Laida stampft', '#ffd33d'); api.ton('warnung'); } if (e.art === 'kreis') { ansage('Schoko-Sturm!', 'Weg von Laida oder in Deckung', '#ff9d5c'); api.ton('warnung'); } if (e.art === 'naschen') { ansage('Laida nascht!', 'Schieß, sonst heilt sie sich', '#ff8fb8'); api.ton('warnung'); } if (e.art === 'wurf' || e.art === 'faecher') setTimeout(() => { if (B) { B.wurf = performance.now() + 260; api.ton('schwung'); } }, e.art === 'wurf' ? 500 : 650); }
        if (e.e === 'stampf') { const r1 = new T.Mesh(ringForm, new T.MeshBasicMaterial({ color: '#ffd33d', transparent: true })); r1.position.set(...e.p); sz.add(r1); ringe.push({ m: r1, t: 0 }); bebt = 1.6; api.ton('boom'); fx.splitter([e.p[0], 0.3, e.p[2]], '#a7a9ae', 24, 9, { gross: 1.6, t: 0.8 }); fx.leuchte([e.p[0], 0.5, e.p[2]], '#ffd33d', 2, 0.3, 12); }
        if (e.e === 'tot') {
          const wo = e.an === -1 ? v.boss.p : v.sp[e.an].p;
          eintrag(e.von, e.an, e.von < 0 ? null : v.sp[e.von].w, e.kopf, e.gran);
          if (e.an === -1) { ansage(...X.sieg, '#ffd33d'); konfetti($('.mitte').parentElement, 9); api.ton('boom'); bebt = 1.4; }
          else if (e.an === ich) serie = 0;
          else if (e.von === ich) { serie++; trefferkreuz('aus'); Ton.waffe('aus1'); const q = SERIE[Math.min(serie, SERIE.length - 1)]; if (q) ansage(q[0], `${serie} Punkte am Stück`, q[1]); else ansage(e.kopf ? 'Kopftreffer' : 'Treffer', '+1 Punkt', '#7dff9b'); }
          else if (B) meld(`${pl[e.an].name} ist umgefallen`);
          if (e.an !== ich) fx.abschuss(wo, e.an === -1 ? ['#ffd33d', '#ff3b30', '#ffffff'] : [e.von < 0 ? '#eef2f7' : WA[e.von][0].farbe, FIG[pl[e.an].fig].top, FIG[pl[e.an].fig].hose]);
        }
        if (e.e === 'herz' && e.i === ich) { api.ton('herz'); ansage('+40 Leben', '', '#ff8fa6'); }
        if (e.e === 'herz') { const q = v.sp[e.i].p; fx.splitter([q[0], q[1] + 0.6, q[2]], '#ff2f4d', 12, 2, { auf: 4, t: 0.9 }); }
      }
      if (api.raum().status === 'ende' || !B && v.sp.some(q => q.k >= ZIEL)) { if (document.pointerLockElement === box) document.exitPointerLock(); }
      hud();
    },
    weg() {
      S.weg(); cancelAnimationFrame(rf); musik = null; Ton.musik?.(null); Ton.waffe('halt'); beob.disconnect(); if (document.pointerLockElement === box) document.exitPointerLock();
      sz.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); } }); r.dispose(); r.forceContextLoss();
    }
  };
}
