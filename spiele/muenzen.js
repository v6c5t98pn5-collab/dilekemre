/* Münzen im Browser: Gesammeltes gegen den Computer nachmelden und auf dem Schlussbild zeigen. Gezählt wird nur auf dem Server. */
import { MUENZEN, gibtMuenzen } from '../regeln/muenzen.js';
export const MUENZE = '<svg class="muenze" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#e09a00"/><circle cx="12" cy="11" r="9.500" fill="#ffcf2e"/><circle cx="12" cy="11" r="6.500" fill="#ffe27a"/><path d="M12 15.500c-3-2.300-4.300-3.600-4.300-5.300a2.200 2.200 0 0 1 4.300-.9 2.200 2.200 0 0 1 4.300.9c0 1.700-1.300 3-4.300 5.300z" fill="#e09a00"/></svg>';
export const zahl = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');

/* h: { lager, online(), senden(m) } */
export function muenzmelder(h) {
  let meldung = null, runde = 0;
  const wartend = () => { try { const l = JSON.parse(h.lager.get('muenzen-offen')); return Array.isArray(l) ? l : []; } catch { return []; } }, merke = l => h.lager.set('muenzen-offen', JSON.stringify(l.slice(-60)));
  const nachreichen = () => { if (h.online()) for (const e of wartend()) h.senden({ t: 'runde', ...e }); };
  const text = m => {
    const je = MUENZEN[m.spiel]?.je || 1, wert = m.n * je, dazu = (m.plus ?? 0) - wert;
    if (m.plus === undefined) return `${m.n} ${m.n === 1 ? 'Münze' : 'Münzen'} gesammelt. Du bekommst sie, sobald du online bist.`;
    if (m.voll && !m.plus) return 'Für heute hast du alle Münzen geholt. Morgen geht es weiter!';
    const woher = m.voll || dazu < 0 ? '' : [m.n && (je > 1 ? `${m.n} mal ${je}` : `${m.n} gesammelt`), dazu > 0 && `Sieg ${dazu}`].filter(Boolean).join(', ');
    return `<b>+${zahl(m.plus)}</b>Münzen${woher ? `<small>${woher}</small>` : ''}`;
  };
  function amEnde() { const p = document.getElementById('eMuenz'); if (!p) return; p.hidden = !meldung; if (meldung) p.innerHTML = `${MUENZE}<span>${text(meldung)}</span>`; }
  return {
    nachreichen, amEnde, offen: () => wartend().length,
    neueRunde() { meldung = null; runde++; },
    melden(spiel, n, dauer, sieg) {
      if (!gibtMuenzen(spiel)) return; const nr = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(36).padStart(2, '0')).join('');
      merke([...wartend(), { nr, spiel, n, dauer, sieg }]); nachreichen(); const wo = runde;
      setTimeout(() => { if (wo === runde && !meldung && (n || sieg)) { meldung = { spiel, n, sieg }; amEnde(); } }, h.online() ? 2500 : 0); // auch wenn die Leitung nur scheinbar steht
    },
    gebucht(nr) { merke(wartend().filter(e => e.nr !== nr)); },
    empfang(m) { if (m.plus || m.voll) { meldung = m; amEnde(); } }
  };
}
