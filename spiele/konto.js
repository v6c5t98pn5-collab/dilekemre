/* Konto: anlegen, anmelden, Passwort vergessen oder ändern, abmelden, löschen. Nur Name und Passwort, sonst nichts. */
import { MUENZE, zahl } from './muenzen.js';

/* h: { zeige, schliess, esc, senden(m), online(), stand(), marke(), hinweis } */
export function kontofenster(h) {
  let wartet = null, zurueck = null; // wartet: das Formular, das gerade auf Antwort vom Server wartet
  const feld = (id, name, art, mehr = '') => `<label class="kfeld"><span>${name}</span><input type="${art}" id="${id}" ${mehr}></label>`;
  const pw = (id, name, neu) => feld(id, name, 'password', `minlength="${neu ? 6 : 1}" maxlength="100" autocomplete="${neu ? 'new-password' : 'current-password'}" required`);
  const $ = id => document.getElementById(id);
  function form(titel, text, felder, knopf, bauen, unten = '', rot = false) {
    const i = h.zeige(`<h2>${titel}</h2>${text ? `<p>${text}</p>` : ''}<form class="kform">${felder}<label class="kzeig"><input type="checkbox" id="kSicht"> Passwort anzeigen</label><p class="kfehler" role="alert" hidden></p><button class="knopf haupt">${knopf}</button></form>${unten}<button class="knopf" id="kZu">Zurück</button>`, () => { wartet = null; }), f = i.querySelector('form');
    $('kSicht').onchange = e => { for (const x of f.querySelectorAll('input[autocomplete$=password]')) x.type = e.target.checked ? 'text' : 'password'; };
    f.onsubmit = e => {
      e.preventDefault(); if (wartet) return; if (!h.online()) return fehler('Dafür brauchst du Internet. Gerade ist keine Verbindung da.', f);
      wartet = f; f.querySelector('.knopf').disabled = true; f.querySelector('.kfehler').hidden = true; h.senden({ t: 'konto', ...bauen() });
    };
    $('kZu').onclick = () => (h.stand().name || titel === 'Neues Konto' ? oeffne(zurueck) : oeffne(zurueck)); return i;
  }
  function fehler(text, f = wartet) { wartet = null; if (!f?.isConnected) return false; const p = f.querySelector('.kfehler'); p.textContent = text; p.hidden = false; f.querySelector('.knopf').disabled = false; return true; }
  const NAME = wert => feld('kName', 'Name', 'text', `maxlength="14" minlength="2" autocomplete="username" autocapitalize="off" spellcheck="false" required value="${h.esc(wert || '')}"`);

  function oeffne(danach = null) {
    zurueck = danach; const s = h.stand(), sachen = s.b.length;
    if (s.name) {
      h.zeige(`<h2>Dein Konto</h2><div class="kkarte"><b>${h.esc(s.name)}</b><span>${MUENZE}${zahl(s.m)}</span><small>${sachen === 1 ? '1 gekaufte Sache' : `${sachen} gekaufte Sachen`}, alles gespeichert</small></div>
      <p>Mit Name und Passwort kannst du dich auch auf anderen Geräten anmelden.</p><button class="knopf" id="kPw">Passwort ändern</button><button class="knopf" id="kAb">Abmelden</button><button class="knopf leise" id="kWeg">Konto löschen</button><button class="knopf haupt" id="kZu">Fertig</button>`);
      $('kPw').onclick = () => form('Passwort ändern', 'Danach musst du dich auf deinen anderen Geräten neu anmelden.', pw('kAlt', 'Altes Passwort') + pw('kNeu', 'Neues Passwort, mindestens 6 Zeichen', true), 'Ändern', () => ({ tu: 'pw', alt: $('kAlt').value, pw: $('kNeu').value }));
      $('kAb').onclick = () => { h.senden({ t: 'konto', tu: 'ab', marke: h.marke() }); h.schliess(); };
      $('kWeg').onclick = () => form('Konto löschen?', `Dann sind ${zahl(s.m)} Münzen, alle gekauften Sachen und deine Rekorde für immer weg.`, pw('kAlt', 'Dein Passwort'), 'Für immer löschen', () => ({ tu: 'weg', pw: $('kAlt').value }));
    } else {
      h.zeige(`<h2>Konto</h2><p>${s.m || sachen ? `Du hast ${zahl(s.m)} Münzen${sachen ? ` und ${sachen} gekaufte ${sachen === 1 ? 'Sache' : 'Sachen'}` : ''}. Die gibt es bisher nur auf diesem Gerät. Mit einem Konto gehen sie nicht verloren.` : 'Mit einem Konto bleiben deine Münzen und Sachen gespeichert, auf jedem Gerät.'}</p>
      <p>Du brauchst nur einen Namen und ein Passwort, keine E-Mail.</p><button class="knopf haupt" id="kNeu">Neues Konto</button><button class="knopf" id="kAn">Ich habe schon eins</button><button class="knopf leise" id="kZu">Später</button>`);
      $('kNeu').onclick = neu; $('kAn').onclick = () => anmelden();
    }
    $('kZu').onclick = () => { h.schliess(); zurueck?.(); };
  }
  const neu = () => form('Neues Konto', 'Nimm ein Passwort, das du sonst nirgends benutzt.', NAME(h.name()) + pw('kPw1', 'Passwort, mindestens 6 Zeichen', true), 'Konto anlegen', () => ({ tu: 'neu', name: $('kName').value, pw: $('kPw1').value }));
  function anmelden() {
    form('Anmelden', h.stand().m || h.stand().b.length ? 'Was du auf diesem Gerät gesammelt hast, kommt in dein Konto.' : '', NAME('') + pw('kPw1', 'Passwort'), 'Anmelden', () => ({ tu: 'an', name: $('kName').value, pw: $('kPw1').value }), '<button class="knopf leise" id="kVergessen">Passwort vergessen?</button>');
    $('kVergessen').onclick = () => form('Passwort vergessen', 'Du brauchst den Code, den du beim Anlegen aufgeschrieben hast.', NAME('') + feld('kCode', 'Code', 'text', 'maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKMN-PQRS" required') + pw('kPw1', 'Neues Passwort, mindestens 6 Zeichen', true), 'Neues Passwort speichern', () => ({ tu: 'code', name: $('kName').value, code: $('kCode').value, pw: $('kPw1').value }));
  }
  function code(c, neues) {
    h.zeige(`<h2>${neues ? 'Dein Konto ist fertig!' : 'Neues Passwort gespeichert'}</h2><p>Schreib dir diesen Code auf. Nur damit kommst du wieder hinein, wenn du dein Passwort vergisst. Er wird nur jetzt gezeigt.</p><b class="kcode">${h.esc(c)}</b><button class="knopf" id="kKopie">Code kopieren</button><button class="knopf haupt" id="kOk">Ich habe ihn aufgeschrieben</button>`);
    $('kKopie').onclick = async () => { try { await navigator.clipboard.writeText(c); $('kKopie').textContent = 'Kopiert'; } catch { h.hinweis('Kopieren geht hier nicht. Schreib ihn bitte ab.'); } };
    $('kOk').onclick = () => { h.schliess(); zurueck?.(); };
  }
  return {
    oeffne, fehler,
    /* Antwort auf ein Formular */
    fertig(m) {
      wartet = null;
      if (m.code) return code(m.code, m.tu === 'neu');
      if (m.tu === 'an') { h.schliess(); h.hinweis('Willkommen zurück!'); zurueck?.(); }
      if (m.tu === 'pw') { h.schliess(); h.hinweis('Neues Passwort gespeichert.'); }
      if (m.weg) { h.schliess(); h.hinweis('Das Konto ist gelöscht.'); }
    }
  };
}
