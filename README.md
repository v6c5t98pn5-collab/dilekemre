# dilekemre – Spiele

Spieleseite für https://www.dilekemre.de: sechzehn Spiele, online mit Freunden, mit zufälligen Leuten oder gegen den Computer.

**Spiele:** Golf (1 bis 4, das Handy ist der Schläger), Federkampf (2D-Kampf, 2 bis 4), Arena 3D (1 gegen 1), Endboss (1 bis 4 zusammen, drei Level: Laida, Clown, Löwe), Die drei Wolfsburgen (3D-Jump’n’Run, 1 bis 4 zusammen), Hasen retten (1 bis 4), Laidas Wald (Horror, 1 bis 4 zusammen, drei Maps: Wald, Krankenhaus, Friedhof), Hotel Nachtruh (Horror mit Rätseln, komplett drinnen, 1 bis 4 zusammen), Hüpf rüber (über Straßen, Gleise und Flüsse, allein oder bis zu 4 um die Wette), Uno, Mensch ärgere dich nicht, Okey, 4 gewinnt, Schiffe versenken, Wellensittich-Flug, Memory, Schere-Stein-Papier, Tic-Tac-Toe

**Figuren:** Dilek (mit drei Wellensittichen), Emre, Demet, Lina, Gül, Josef

In Arena 3D, Endboss und Hasen retten ist die Bedienung gleich und wie in einem Handy-Shooter: Laufknopf (ganz nach vorn: rennen),
Umschauen, Schießen, Zielen, Ducken, Rutschen, Springen, Nachladen, Granate, Waffenleiste (`spiele/steuerung.js`). Magazine, Nachladen,
Schussfolge und Ducken prüft der Server (`regeln/magazin.js`). Tastatur: WASD, Umschalt rennen, C ducken, R nachladen, G Granate,
Leertaste springen, 1 bis 3 oder Mausrad Waffen, linke Maustaste schießen, rechte zielen.

In den 3D-Spielen hat jede Figur drei eigene Waffen (`ARSENAL` in `regeln/arena.js`). Die Maps
„Charlottenburg“, „Park“, „München“ und „Berlin“ stehen in `regeln/karten.js`, der Endboss in `regeln/boss.js`.
3D ist im Pixel-Look und entsteht im Code, ohne fremde Bilder oder Modelle. Ausnahmen sind Laidas Wald und Hotel Nachtruh: Diese Spiele sind realistisch und nutzen freie Modelle und Schreie aus `welt/` (Herkunft: `welt/LIZENZ.txt`).

**Schrecken in Laidas Wald und Hotel Nachtruh:** Alle Schrecken sind Einbildung und ändern nichts an den Regeln. Ablauf: Ruhe, Vorboten, ein Augenblick ohne jeden Ton, dann der Schreck (`regie` im jeweiligen Spiel).
Laida schreit wie eine Frau in Todesangst (fünf Varianten), Herr Schweig brüllt erst dumpf hinter seinem Gips, bis der aufreißt (drei Varianten). Neue Klänge kommen in die Liste `KLANG` in `spiele/schreckton.js`;
dort sind `LAUT` und `GRENZE` die Regler für die Lautstärke. Bitte nie mehr als drei helle Blitze pro Sekunde einbauen und kein rotes Flackern (Epilepsie).

**Federkampf** steht in `regeln/brawl.js` (Kampf, Computergegner) und `spiele/brawl*.js` (Ansicht,
gezeichnete Figuren, Bühnen, Finisher). Tastatur: WASD oder Pfeile, Leertaste springen, J leicht,
K spezial, L ausweichen, H werfen. Ein Gamepad geht auch.

Jede Figur hat eigene Spezialattacken, zwei Waffen und drei eigene Finisher (`spiele/brawlkino*.js`, Töne in `spiele/kinotoene.js`). Vögel
hat nur Dilek, Emre kämpft mit Boxhandschuhen und Zigaretten. Es gibt sechs Bühnen (`spiele/brawlwelt.js`); auf der
Bühne „Übung“ kann man in Ruhe alles ausprobieren. Töne und die Orchestermusik entstehen im Browser (`spiele/ton.js`), die Waffengeräusche der Arena in `spiele/waffenton.js`.

**Mein Vogel:** Pamuk, Yumuş oder Şeker pflegen, eigener Bereich neben den Räumen (Karte auf der Startseite). Füttern, baden, schlafen legen, streicheln, drei Minispiele, Kleidung und Zimmer für
Münzen. Hunger, Laune, Energie und Sauberkeit sinken auch, wenn niemand da ist; sterben kann er nicht. Alle Regeln, Preise und Level stehen in `regeln/vogel.js` und gelten auf dem Server, der Stand liegt
als `v` beim Konto oder Gast. Neues Teil: Zeile in `LADEN` und unter derselben Kennung in `spiele/vogelkleid.js` oder `spiele/vogelzimmer.js` zeichnen; Essen in `ESSEN` und `spiele/vogelessen.js`.

**Hüpf rüber:** Achtzehn eigene Figuren zur Wahl (`HUEPFER` in `regeln/huepf.js`): Şeker, Yusuf ibn Khalid, Pamuk, Yumuş, Fips, Funkel, Lilli, Watschel, Bommel, Flämmchen, Blubbi, Quax, Knut, Mochi, Rabe Resho, Wolf Kurt, Schokolade Dilek und Cupcake Demet. Wenn Resho ausscheidet, fällt danach immer ein Klavier auf ihn; Schokolade Dilek frisst ein Bär, Kurt trifft der Blitz, unter Cupcake Demet reißt der Boden auf (`NACHSPIEL`). Die Runde wartet dafür etwas länger auf das Ende. Zu mehreren läuft die Runde, bis es auch den Letzten erwischt hat. Wer raus ist, schaut zu und blättert zwischen den Überlebenden.
Tippen hüpft vor, Wischen lenkt; Tastatur: Pfeile oder WASD. Die endlose Strecke entsteht aus einer Startzahl und ist für alle gleich, Autos, Stämme und Züge hängen nur
von der Zeit ab. Browser und Server rechnen deshalb jeden Sprung gleich, geschickt werden nur Richtung und Zeit. Figur und Rekord merkt sich der Browser (`dilekemre.huepf-figur`, `dilekemre.huepf-rekord`).

**Am Fernseher spielen:** Alle Spiele gehen am Fernseher. Die Seite im Browser des Fernsehers öffnen, „Am Fernseher spielen“ wählen,
das Spiel aussuchen und den QR-Code mit den Handys scannen. Über „Anderes Spiel“ wechselt man, ohne neu zu scannen.

- **Schwache Fernseher** (`spiele/tvguete.js`): beginnt sparsam; bis Stufe 1 ohne Unebenheiten (`FERNSPAR`), nie mit Filmkörnung, Raumklang vereinfacht. Ton läuft über einen einzigen Ausgang (`kontext()` in `spiele/ton.js`), ist er gesperrt, steht es auf dem Schirm.
  Alle 30 Sekunden schreibt der Spielserver eine Zeile `TV …` ins Protokoll (Gerät, Bilder je Sekunde, Ton; kein Name): `journalctl --user -u spielserver | grep TV`.
- Geteiltes Bild (`geteilt: true` in den Regeln: Arena, Endboss, Hasen retten, Laidas Wald, Hotel, Wellensittich-Flug, Hüpf rüber): Jeder Spieler hat am
  Fernseher einen eigenen Rahmen (`tvbild.html`), in dem das Spiel wie auf einem Handy läuft. `spiele/tvgeteilt.js` ordnet die Rahmen und
  macht aus den Fingern vom Handy Berührungen, `spiele/tvpad.js` ist der Controller auf dem Handy. Neue Knöpfe dort in `SPIELKNOEPFE` eintragen.
- Damit es auf schwachen Fernsehern nicht hängt, werden die Rahmen reihum gezeichnet, und `spiele/tvguete.js` senkt oder hebt Auflösung und Schatten, je nachdem, was das Gerät schafft.
- Federkampf zeigt alle in einem Bild. Bei Brett- und Kartenspielen steht der Tisch am Fernseher (`api.tv`), gespielt wird auf dem Handy.

## Shop, Münzen und Konto

Im Shop kann man jede der sechs Figuren von Grund auf ändern: Frisur, Haarfarbe, Bart, Gesicht, Kleidung, Hüte, Flügel und mehr. Bezahlt wird mit Münzen
aus den Spielen (nicht aus den Horrorspielen). Es gibt kein echtes Geld und keine Zufallskisten. Alles ist nur Aussehen und ändert nichts an den Regeln.

- **Teile und Preise** stehen an einer Stelle: `regeln/shop.js` (`VORRAT`). Neues Teil: dort eine Zeile `['kennung', 'Name', Preis]` eintragen und es in `spiele/kleider.js`
  unter derselben Kennung zeichnen (`FRISUR`, `BART`, `HUT`, `OBER` …). Farben brauchen nur die Zeile. Kennungen nie ändern, sie stehen in den Konten. Die Seltenheit ergibt sich aus dem Preis (`STUFEN`).
- **Begleiter** (`be`) stehen in `spiele/begleiter.js`, jeder mit höchstens neun Netzen. **Outfits** (`an`, `OUTFIT` in `spiele/kleider.js`) liegen über Oberteil, Jacke, Hose und Schuhen. Alles ab 15.000 Münzen ist legendär und funkelt in Shop und Startseite (`glanz` in `spiele/lobbyfigur.js`).
- **Aussehen** ist ein kurzer Text je Figur, zum Beispiel `fr:iro,hf:pink`. Leer heißt Original, dann entsteht genau das Modell von früher. `mensch`, `lobbymensch` und `haende` in `spiele/modelle.js` nehmen ihn als letzten Wert.
- **In den Spielen:** Der Server prüft das Aussehen und gibt es im Raum als `aus` je Platz weiter, mehr erfahren Mitspieler nicht. Während einer Runde bleibt es gleich. Laidas Wald, Hotel Nachtruh und Hüpf rüber zeigen immer die Originale, Computergegner auch. Im geteilten Bild am Fernseher laufen keine Begleiter mit (`AM_TV` in `spiele/begleiter.js`), das spart Rechenzeit.
  Köpfe und ganze Figuren für Listen, Lobby und Endbild malt `spiele/bildnis.js` nebenbei aus dem 3D-Modell und merkt sie sich. Im Federkampf sind die Figuren gezeichnet: Dort hat jede Kennung aus dem Shop eine vereinfachte Form in `spiele/brawlkleid.js`, neue Teile also auch dort eintragen.
- **Münzen:** Wert und Höchstzahl je Runde stehen in `regeln/muenzen.js`. Eine Tagesgrenze gibt es nicht (`TAG` könnte wieder eine setzen). Online zählt der Server selbst (`muenzen` in `regeln/raum.js`), gegen den Computer meldet der Browser das Ergebnis nach (`spiele/muenzen.js`, ohne Internet später).
- **Sammeln in den Spielen:** `MUENZEN` nennt je Spiel die Quelle. In Arena, Endboss, Hasen retten und Federkampf liegen Münzen auf der Map (`regeln/streumuenzen.js`), bei Brett- und Kartenspielen gibt es sie für gute Züge (`vor` und `nach`), Flug und Hüpf rüber zählen selbst. Das alles liegt neben dem Spielstand und ändert weder Regeln noch Sieger.
  Computergegner sammeln nicht, wer nicht selbst zieht, bekommt nichts, die Übungs-Map hat keine. Der Raum meldet `mz` nur, wenn sich etwas geändert hat. Gezeichnet wird in `spiele/muenzstreu.js` (3D: ein einziges Instanz-Netz ohne Licht).
- **Konto:** nur Name und Passwort, keine E-Mail. Beim Anlegen erscheint einmal ein Code für den Fall, dass man das Passwort vergisst. Ohne Konto hängen Münzen und Sachen am Gerät und gehen beim Anmelden genau einmal ins Konto über, die Rekorde auch.
- **Sperren:** Steht die Kennung eines Kontos in `gesperrt.json` neben den Konten (außerhalb des Projekts), ist es abgemeldet und lässt keine Anmeldung zu. Münzen und Sachen bleiben erhalten; Eintrag weg, Sperre weg.
- **Speicher:** `~/.local/share/spielserver/konten.json` (nur beim echten Dienst, sonst `KONTEN_DATEI` oder nur im Speicher), daneben die Sicherungskopie `konten.json.sicher`. Passwörter liegen dort nur als argon2id-Hash,
  Codes, Sitzungen und Geräteschlüssel nur als Abdruck. Guthaben, Preise und Besitz entscheidet allein `server/konten.js`.

## Aufbau

| Ordner / Datei | Inhalt |
| --- | --- |
| `index.html`, `app.js`, `app.css` | Startseite, Räume, Chat |
| `figuren.js` | Aussehen der Figuren und Vögel |
| `regeln/` | Spielregeln, Computergegner, Räume. Läuft auf dem Server und im Browser |
| `spiele/` | Darstellung der einzelnen Spiele |
| `spiele/modelle.js`, `spiele/welt.js` | 3D-Figuren, Endboss, Waffen und die Welten |
| `spiele/arenawelt-*.js`, `spiele/arenaeffekte.js` | Arena-Maps München und Berlin, Effekte |
| `spiele/schlossgarten.js`, `spiele/buehnendeko.js`, `spiele/buehne-muenchen.js` | Ausstattung der Federkampf-Bühnen |
| `bilder/`, `werkzeug/bilder.html` | Bilder der Figuren und Waffen, aus den 3D-Modellen gerendert |
| `spiele/lobbyfigur.js`, `werkzeug/lobby.html` | Große, bewegte Figur auf der Startseite; das Werkzeug rendert ihr Standbild (`lobby-*.webp`) und den Hintergrund (`halle-*.webp`) |
| `server/` | Spielserver (WebSocket) und sein Dienst |
| `regeln/waldkarte.js`, `spiele/wald*.js` | Laidas Wald: Karten, Darstellung, Geräusche (`waldton.js`) und alle Schreckmomente (`waldschreck.js`, neue einfach in die Liste eintragen) |
| `regeln/hotelkarte.js`, `regeln/hoteltexte.js`, `regeln/hotel.js` | Hotel Nachtruh: Grundriss mit Möbeln und Wegen, Fundstücke und Tipps, Ablauf der Rätsel (Codes und Fundorte jedes Mal neu) und der Verfolger |
| `spiele/hotel*.js` | Hotel Nachtruh: Ansicht, Haus (`hotelwelt.js`), Blut (`hotelblut.js`), Figuren (`hotelfigur.js`), Geräusche (`hotelton.js`) und alle Schreckmomente (`hotelschreck.js`, neue einfach in die Liste eintragen) |
| `spiele/gruselmusik.js` | Musik der Horrorspiele: je Spiel drei Schichten (ruhe, druck, jagd), die fertig in `welt/t-musik-*.bin` liegen und sich nach der Angst mischen. Noten und Lautheit stehen in `STUECK`; nach einer Änderung mit `werkzeug/musik.html` neu bauen |
| `spiele/schreckton.js`, `spiele/schreckbild.js` | Für beide Horrorspiele: Schreie und Schreckklänge (Schichten aus freien Aufnahmen `welt/t-*.bin` und eigenen Klängen, beim Laden auf gleiche Lautheit gebracht), blutige Gesichter, Weg des Gesichts in die Kamera, Blut auf dem Glas, Ruck durchs Bild |
| `spiele/echt.js`, `welt/` | Realistische Figuren, Modelle und Oberflächen für Laidas Wald und Hotel Nachtruh |
| `spiele/boss*.js` | Endboss: Clown und Löwe, Angriffe, Effekte und Geräusche |
| `spiele/finger.js` | Sorgt dafür, dass beim Steuern kein Finger hängen bleibt |
| `spiele/steuerung.js`, `regeln/magazin.js` | Shooter-Bedienung und Nachladebewegung; Magazine und Haltung für Arena, Endboss und Hasen retten |
| `regeln/hasen*.js`, `regeln/sirto.js`, `spiele/hasen*.js` | Hasen retten: Regeln, drei Maps, sechs Rudel, die Bosse Gundi und Sirto, Perks und Sonderwaffen (`hasenextra.js`), Szenen und Geräusche. Der Film nach einem besiegten Boss (`hasenfilm.js`) zeigt bei allen die Figur, die den letzten Treffer hatte (Ereignis `gtot`, im Stand `letzter`) |
| `regeln/sirto.js`, `regeln/sirtowaffen.js` | Sirto, der Endboss: fünf Phasen, Eisschwerter, rote Schnitte, zwei Raben. Stärke einstellen: `SIRTO.hp`, `TEMPO`, `PAUSE`, `HAERTE`. Gundi, Rudel und was für beide Bosse gilt, steht in `regeln/hasen.js`: `HP`, `GWUCHT`, `WELLEN`, `MEHR`, `GLEICHZEITIG` und `STUFENWUCHS` (Bosse wachsen mit der Stufe der Spieler); `BOSSDAEMPFUNG` in `hasenextra.js` schwächt Sonderwaffen gegen Bosse. Nachmessen: `bun test/hasen-spieler.js voll 1 100` |
| `spiele/sirto*.js` | Sirtos Figur auf zwei Beinen, die Szene beim Erscheinen, seine Töne |
| `spiele/backwerk.js` | Demets Torten, Muffins und Schmetterlinge in 3D. Demet heißt im Code `mira`, damit Rekorde und Käufe erhalten bleiben |
| `spiele/brawlkino-demet.js` | Demets drei Finisher im Federkampf: Hochzeitstorte, Pilates, Muffin-Lawine |
| `spiele/sirtofilm*.js` | Todesfilme: Wen Sirto erwischt, der verliert den Kopf (`sirtofilm-kopfab.js`): Der rote Schnitt fliegt weiter ins All und zerteilt einen von fünf Planeten, danach geht es weiter. Erst beim letzten Leben kommt der lange Film seiner Figur (Dilek Grillabend, Emre Boxring und Haibecken, Josef Suplex und Browserverlauf, Demet Tortenrakete zum Mond, Lina Eisstockschießen, Gül Zaubershow). Verliert der Letzte sein letztes Leben, spielt Sirto mit Gundi Fußball, die Köpfe aller Mitspieler sind die Bälle (`sirtofilm-fussball.js`; Gundi humpelt nach seiner Niederlage auf Krücken). Längen: `FINISHER`, `FILM` und `FUSSBALL` in `regeln/sirto.js`, Töne: `sirtofilmton.js`, Grundlage: `sirtofilm.js` |
| `regeln/hasenstufen.js`, `spiele/hasenstufe.js` | Stufen 1 bis 20 je Figur in Hasen retten. Die Erfahrung liegt im Browser (`dilekemre.hasen-ep`), der Server prüft und begrenzt sie |
| `regeln/rekorde.js`, `server/rekorde.js`, `spiele/bestenliste.js` | Bestenlisten: was in welchem Spiel zählt, Speicher auf dem Server (`~/.local/share/spielserver/rekorde.json`, überlebt neue Versionen), Anzeige. Ergebnisse ohne Internet reicht der Browser später nach (`dilekemre.offen`) |
| `regeln/shop.js`, `spiele/kleider.js`, `spiele/shop.js` | Shop: Teile und Preise, ihre Klötzchen, die Ansicht zum Anprobieren und Kaufen |
| `server/konten.js`, `spiele/konto.js` | Konten, Guthaben und Besitz auf dem Server; Fenster zum Anmelden |
| `regeln/muenzen.js`, `spiele/muenzen.js` | Wie viele Münzen es wofür gibt; Nachmelden und Anzeige am Spielende |
| `regeln/streumuenzen.js`, `spiele/muenzstreu.js` | Münzen auf der Map: wo sie liegen, wer sie holt; Zeichnen in 3D und 2D |
| `spiele/portrait.js` | Malt einzelne Bilder aus den 3D-Modellen (Kacheln im Shop, eigenes Standbild, Köpfe und Figuren für `spiele/bildnis.js`) |
| `spiele/begleiter.js` | Begleiter und wie sie in 3D-Spielen mitlaufen (`mitlaeufer`) |
| `spiele/brawlkleid.js` | Kleidung, Frisuren und Hüte für die gezeichneten Kämpfer im Federkampf |
| `regeln/vogel.js`, `spiele/vogel*.js`, `spiele/vogel.css` | Mein Vogel: Regeln; Ansicht (`vogelhaus.js`), Figur, Kleidung, Zimmer, Essen, Minispiele, Töne; `vogelkurz.js` für die Startseite |
| `regeln/huepf.js` | Hüpf rüber: Strecke (immer schaffbar, siehe `test/huepf.test.js`), Sprünge, Zusammenstöße, Adler, Computergegner |
| `spiele/huepf*.js`, `spiele/huepf.css` | Hüpf rüber: Ansicht und Steuerung, die achtzehn Figuren (`huepffiguren.js`), Straßen und Fahrzeuge (`huepfwelt.js`), Töne (`huepfton.js`) |
| `regeln/golf.js`, `regeln/golfbahnen.js` | Golf: Ballflug, Schläger, Zählen, Computergegner; die neun Bahnen und ihr Gelände |
| `spiele/golf*.js`, `spiele/golf.css` | Golf: Ansicht (`golf.js`), Handy als Schläger (`golfpad.js`), Schwungerkennung aus dem Bewegungssensor (`golfschwung.js`, geprüft in `test/golf.test.js`), Landschaft (`golfwelt.js`), Töne (`golfton.js`) |
| `regeln/burgen.js`, `regeln/burgenboss.js`, `regeln/burgenkarten.js` | Die drei Wolfsburgen, ein eigenes Jump'n'Run: Laufen und Springen, Obst, Kräfte, Kanäle; die Bosse Gundi, Sirto und Gandon (Stärke in `BOSS`, `PAUSE`, `MUSTER`), Zusammenbleiben zu mehreren (`LEINE`, `WEIT`, `RUHE`); neun Level als Listen von Stücken und die Geschichte |
| `spiele/knete.js` | Weiche, runde 3D-Formen: Kugeln und Rohre verschmelzen zu einer glatten Haut, dazu Lichtkante, Glanz und gemalte Muster |
| `spiele/burgen*.js`, `spiele/burgen.css` | Die drei Wolfsburgen: Ansicht und Steuerung, unsere Figuren samt Shop-Kleidung (`burgenfiguren.js`), Landschaften (`burgenwelt.js`), Obst, Gegenstände und Bosse (`burgenmodelle.js`), Töne (`burgenton.js`) |
| `vendor/`, `schrift/` | three.js (MIT) und die Schrift Fredoka (OFL) |

Es gibt keinen Bauschritt und keine Pakete zu installieren.

## Server

`server/spielserver.service` läuft als Dienst des Benutzers, ohne Root, auf Port 8787.
Nginx leitet `/ws` dorthin weiter. Nach einer neuen Version startet er sich selbst neu,
sobald niemand spielt. Ohne Server funktioniert alles gegen den Computer.

## Testen

`bun test` lässt den Computer alle Spiele gegen sich selbst durchspielen.
`bun test/burgen-spieler.js` sucht durch jedes Level der Wolfsburgen einen Weg, `bun test/burgen-spieler.js boss 0.9` misst die Bosse.
`bun test/hasen-spieler.js voll 1 40` misst, wie oft der Computer Hasen retten gewinnt (Spielerzahl, Runden, dahinter auf Wunsch die Stufe).
