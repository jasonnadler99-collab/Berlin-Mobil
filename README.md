# Berlin Mobil 2.0 – Graphics Lab

Grafikprototyp als neue Startseite. Alte Simulation unter `legacy.html` und `archive/pre-photorealistic-094`. Neue Three.js/WebGL2-Pipeline, bestehende 2K/4K-Fototexturen, HDR-Lichtumgebung, frei bewegliche Kamera, lokale GLB-Importe und echte QHD/UHD-Bildausgabe. Keine alten Fahrzeugmodelle, kein Fahrbetrieb in diesem Prototyp. Originalgetreue Fahrzeug- und Stadtmodelle sind noch nicht integriert; Teststation ist eine freie Nachbildung. Siehe [Quellen](graphics/SOURCES.md).

---

# Berlin Mobil – Die Simulation

Version 0.7.1 · Steuerung und Betriebsfunk

[Browser-Version (GitHub Pages)](https://jasonnadler99-collab.github.io/Berlin-Mobil/)

Öffne index.html im Browser. Keine externen Bibliotheken oder API-Schlüssel erforderlich.

## Enthalten
- Acht Berufsrollen, sechs Verkehrsmittel, 14 vereinfachte Testlinien
- Fahrphysik, Türbedienung, Halte, Wetter, Tageszeit, Ereignisse
- Tutorial, Karriere, Freies Spiel, Schicht- und Szenariomodus, Fahrgastmodus
- Lokales Speichern, Backup, vereinfachte Wirtschaft, Alltag, Smartphone und Admin-Werkzeuge
- Tastatur, Touch und grundlegende Gamepad-Steuerung

## Steuerung
W/S Leistung, A/D Bremse, T Türen, H Horn, Leertaste Notbremse, C Kamera.

## Grenzen
Eigenständige WebGL-3D-Engine mit prozeduraler Testumgebung und perspektivischem Canvas-2D-Fallback. Keine originalgetreue 1:1-Welt. Testdaten statt amtlicher Fahrpläne, keine vollständigen Linien oder Originalfahrzeugmodelle. Berufsrollen und Apps sind unterschiedlich detailliert, einige Funktionen noch Platzhalter. Kein Online-Multiplayer, keine vollständige Unterstützung für Lenkräder und Pedale. Ein lokaler Spielstand pro Browser; Backup empfohlen. Admin verändert den aktiven Spielstand. Keine echte Berufsqualifikation oder Verbindung zu Verkehrsunternehmen.

## Ausbauziele
Modulare 3D-Welt im Maßstab 1:1, vollständige Berliner und Brandenburger Netze, realistische Fahrzeuge, vertiefte Berufssysteme, private Online-Spielräume.

## Änderungen in 0.2
- Unterschiedliche Fahrzeugphysik und Wettereinfluss auf Bremswege.
- Generierte Soll-/Ist-Fahrpläne, Bremsweghinweise und Pünktlichkeitsbonus.
- Türsperre, Signalsperre und erneutes Anfahren verpasster Halte.
- Geordnete Dienstaufgaben, Tutorialabschluss und Spielstandvalidierung.
- Neustart und Rollen-/Linienwechsel nur im Stillstand nach dem Fahrgastwechsel.
- 21 simulierte JavaScript-Funktionsprüfungen erfolgreich (kein vollständiger Browser- oder Gerätetest).

## Änderungen in 0.3
- Eigenständige WebGL-Engine (`engine3d.js`), ohne externe Bibliotheken.
- 3D-Geometrie für alle sechs Verkehrsmittel, Straßen, Gleise, Bahnsteige, Tunnel und Gebäude. Historische und individuelle Varianten unterscheiden sich zunächst in der Farbgebung.
- Führerstand, Außen- und Übersichtskamera; Maus/Touch zum Umsehen, Mausrad zum Zoomen, Blick zurücksetzen. Tunnel-Außenansicht als Schnittmodell.
- Tag/Nacht, Nebel, Niederschlag und vereinfachte Beleuchtung; illustrative Verkehrsmodelle, kein vollständiger KI-Verkehr.
- Umschaltbarer 2D-Modus und automatischer Fallback, wenn WebGL fehlt oder der Kontext verloren geht. Grafikstufen beeinflussen Sichtweite und Renderauflösung.
- Bestehende Spielstände und Grundmechaniken bleiben erhalten.
- 14 Engine-Prüfungen (Geometrie, Matrizen, Mock-WebGL, Kontextwechsel) und 8 Integrationstests mit simulierten Browserobjekten bestanden. Kein realer GPU-/Safari-/iPad-Browsertest; visuelle Qualität und Leistung müssen noch praktisch geprüft werden.

## Änderungen in 0.4
- 14 vereinfachte Testlinien, inklusive S7-, S8-, U8-, U5-, M1- und M29-Testabschnitten.
- Prozedurale Kurven und Höhenprofile, Abschnittslimits und angepasste Spielfahrpläne.
- Detailliertere 3D-Fahrzeuge und Bahnsteigausstattung; keine Originalmodelle.
- Führerstand-Bedienpanel mit Fahr-/Bremshebel, Licht, Wischer, Zielanzeige und Haltestellenansagen.

## Änderungen in 0.5
- Dienstvorbereitung und Fahrtdienststatistik für die drei Fahrberufe.
- Interaktive Aufgabenrunden mit Folgen für Ruf, XP, Geld, Fahrzeugzustand und Störungen; Fundbuch, Ersatzteile und Betriebsmeldungen.
- Fahrgastrolle mit Ticketkauf und sichtbarer Mitfahrt über die Teststrecken.
- Karrierepfad mit Bewerbung, Gespräch, Theorie- und vereinfachter praktischer Entscheidungsprüfung, optional überspringbar.
- Sichtbare einfache Zustände für Licht, Wischer und Zielanzeige im 3D-Modell.
- Lokale Speicherung neuer Fortschritte und Migration älterer Spielstände.
- 48 zusätzliche automatisierte Prüfungen (Geometrie, simulierte Browserobjekte und Spielzustand) bestanden. Keine reale GPU-, Safari- oder iPad-Prüfung.

Die 1:1-Spielwelt, originalgetreue Fahrzeugmodelle, vollständige Fahrpläne, echte begehbare Innenräume und Multiplayer bleiben Ausbauziele. Alle Prüfungen und Betriebsverfahren sind fiktive Spielmechaniken.

## Änderungen in 0.6 – Realismus
- Neues Hauptmenü mit einer statischen WebGL-Testwelt-Vorschau (wenn verfügbar), dezenter Farbgebung und überarbeitetem Simulatorlayout.
- Digitaler Tachometer mit Zeiger, Geschwindigkeitslimit, Betriebszustand, Kraft, Masse, Steigung und geschätztem Energiebedarf. Fokusansicht für Fahrten.
- Detailreichere prozedurale Fassaden, Dächer, Fenster, Figuren, Streckenränder und Führerstände.
- Näherungsmodell mit sechs unterschiedlichen Fahrzeugparametern: Masse, Fahrgastlast, Antriebskraft, Leistung, Widerstände, Neigung, Bremsansprechzeit und Wettereinfluss. Alle Werte sind fiktive Simulationsparameter, keine validierten Herstellerdaten.
- Verriegelte Notbremse mit Rückstellung im Stillstand; variable Haltezeit und Ein-/Aussteiger, einstellbare Haltegenauigkeit über den Schwierigkeitsgrad.
- Bestehende Spielstände bleiben kompatibel; 18 Szenengeometrieprüfungen, 21 Spielzustands-/Physikprüfungen und 2 Menü-/Integrationsprüfungen mit Mock-Objekten bestanden.
- Kein tatsächlicher GPU-, Browser- oder iPad-Test. Keine Fotorealistik, keine originalgetreuen Strecken, Fahrzeuge, Sounds oder Signalsysteme. Die für 0.6 ursprünglich geplante Vernetzung weiterer Spielsysteme ist nicht vollständig umgesetzt; dieser Versionsschritt priorisiert Realismus und Design.

## Änderungen in 0.6.1
- Bahnhofsservice: Abfahrtstafeln mit bearbeitbaren Gleisen und Verspätungen, Bahnsteigbetreuung, Fundsachenregister mit Beschreibung, Fahrgastmeldungen.
- Zugservice: einzelne virtuelle Tickets kontrollieren, Anschlussauskünfte erteilen, Informationen und Fundsachen dokumentieren.
- Werkstatt: Komponenten prüfen, Ersatzteile verwenden, Zustand verbessern, reinigen und freigeben.
- Leitstelle: Lage dokumentieren, Maßnahmen disponieren, Prognosen und Schichtübergaben speichern.
- Berufsspezifische Arbeitsoberflächen statt Quiz im Dienst, Tablet-Aufgaben zuerst, unnötige Fahrzeuganzeigen ausgeblendet. Alte Bus-Spielstände in Bahnhofs-/Zugservice wechseln auf S41-Testlinie. Neue Aufgabenstände lokal gespeichert.
- 23 simulierte Funktionstests erfolgreich; Syntax und DOM-Zielbereiche geprüft. Kein realer Browsertest dieser Änderung. Schematische Arbeitsplatzansichten, keine frei begehbaren 3D-Innenräume. Abfahrten und Meldungen bleiben Spieldaten.

## Änderungen in 0.6.2 – Verkehr und Arbeitswelt
- Entfernt: vom Spieler abhängige, sich wiederholende Dekofahrzeuge. KI besitzt eigene absolute Streckenpositionen, Geschwindigkeiten, Fahrtrichtungen und Haltezeiten. Fahrzeuge starten am Streckenende neu, nicht am Kamerabildrand.
- Lokale Verkehrssimulation für alle sechs Verkehrsmittel: Gegenverkehr, geschwindigkeitsabhängige Abstände, Abschnittslimits, Pkw maximal 50 km/h auf den aktuellen Straßenteststrecken, Ampelphasen und Halte. Spielerfahrzeuge erhalten eine vereinfachte Abstandsbremse und Ampelsicherung. Keine validierte reale Sicherungslogik, kein vollständiges Stellwerk, kein allgemeines Kollisions- oder Kreuzungsmodell.
- 3D-Darstellung nutzt die simulierten Fahrzeugpositionen. Verfeinerte Schienenprofile, Fahrbahnmarkierungen, Ampeln, Oberleitungen und Kameraperspektiven.
- Vier prozedurale, begehbare 3D-Arbeitsbereiche mit Bewegungssteuerung, markierten Auftragspunkten, direktem Zugang zum Auftrag und Interaktionen. Aufgaben bleiben teilweise menügestützt; kein vollständiger Nachbau realer Innenräume.
- Live-Ankunftsprognosen im Bahnhofs- und Leitstellenbereich aus lokalen KI-Positionen. Prognosen sind Schätzungen, keine realen Fahrplandaten. Schematisches Netz gemeinsamer Testhaltestellen; Linien sind noch getrennte Korridore, keine durchgehende geografische Welt.
- Verkehr und Arbeitsplatzposition werden lokal gespeichert. Alte Spielstände werden ergänzt. Automatisierte Modell-/Integrationsprüfungen und sechs jeweils 600 simulierte Sekunden lange Verkehrstests erfolgreich; kein echter Browser- oder GPU-Test.
- Reale Datenquelle für künftigen Ausbau: VBB Open Data, https://unternehmen.vbb.de/digitale-services/datensaetze/ (GTFS, CC BY 4.0). Der Datensatz konnte in der Arbeitsumgebung nicht heruntergeladen werden und ist noch nicht integriert. Für geografisch genaue Gleise und Weichen werden zusätzliche Infrastrukturdaten benötigt.

## Änderungen in 0.6.3 – Bahnhofsleben
- Der Bahnhofsmitarbeiter beginnt im eigenen Dienstbüro. Büro, Halle, Vorplatz und Bahnsteig bilden einen begehbaren, prozeduralen Arbeitsbereich mit Türdurchgängen, Wandkollision und Positionsspeicherung. Keine originalgetreue Nachbildung eines realen Bahnhofs.
- Eigenständig laufende Fahrgäste, lokale Wegfindung, Wartezeiten, sichtbare Personen, Begleitung zum Bahnsteig und wiederkehrende Anliegen (Anschluss, Verspätung, Ticket, Fundsachen, Mobilität, Orientierung und Beschwerden).
- Freitextgespräche mit mehreren Gesprächsschritten und regelbasierten Antworten. Gleis und Ankunftsprognose aus dem lokalen Verkehrsmodell werden berücksichtigt; mobiles Dienstgerät zum Nachsehen. Keine frei generierende KI-Unterhaltung. Optionale Browser-Sprachausgabe sowie Diktierfunktion, wenn vom Browser unterstützt; Sprachdienste können browserabhängig sein.
- Räumliche Dienstanmeldung, Abfahrtsmonitor, Bahnsteigkontrolle, Fundbüro und Dienstabschluss. Keine Multiple-Choice-Dienste. Einige Geräte bleiben über Bedienmasken nutzbar. Andere Berufsrollen behalten ihren bisherigen Umfang.
- Touchbewegung durch gedrückte Tasten, Blickrichtung durch Wischen, Interaktion mit erreichbaren Personen und Geräten, Tastatursteuerung und schematischer Lageplan.
- 23 automatisierte Ablaufprüfungen und 9 weitere Prüfungen zu Sicht, Gesprächslogik, Begleitung und Spielständen erfolgreich. WebGL-Rendering nur mit Mock-Schnittstelle geprüft; öffentliche GitHub-Pages-Adresse ließ sich in der Arbeitsumgebung nicht per DNS auflösen, daher kein realer Safari-/iPad-Browsertest. Modelle bleiben stilisiert, vollständige Möbel-/Personenkollision und reale Betriebsabläufe sind nicht umgesetzt.

## Version 0.7 – Betrieb, Netz und Berufsalltag
- 22 spielbare Linienkorridore (14 bestehende, 8 neue), 150 unterschiedliche Haltestellennamen im gemeinsamen Planungsgraphen. S41/S42 als vollständiger Ring mit 27 Stationen und 37 km Spielstrecke; erweiterte S3-, S7-, S2-Nord-, U2-, U5- und Flughafen-Korridore. Die Karte nutzt handgeschätzte Koordinaten und geglättete Fahrtrichtungen; kein vermessenes Gleisnetz, keine exakten Abzweige, keine vollständigen realen Fahrpläne. Umstiegsplanung ist schematisch und noch keine nahtlose Fahrt über mehrere Strecken.
- Quellen für reale Linienverläufe: https://sbahn.berlin/fahren/fahrplanauskunft/linienfahrplaene/ und https://www.bvg.de/de/verbindungen/netzplaene-und-linien/u-bahn. Spielparameter und Koordinaten sind nicht amtlich validiert.
- Sechs generische Depottypen mit eigener persistenter Flotte, begehbarer Halle und Außenbereich, Gleisen bzw. Stellflächen, Dienstbüro, Fahrzeugübernahme, zeitbasierten Prüf-/Reparatur-/Reinigungsvorgängen und Fahrzeugfreigabe. Die Fahrdienste übernehmen den Zustand des gewählten Fahrzeugs; Werkstatt kann Fahrzeuge instand setzen. Ausfahrt zur Linie ist noch ein Szenenwechsel, keine durchgehende Rangierfahrt. Modelle bilden keine realen Betriebshöfe originalgetreu nach.
- Zugbegleitung und Fahrgastrolle steigen in tatsächlich simulierte KI-Fahrzeuge ein, folgen deren Bewegung und steigen am Halt aus. Zugbegleitung mit begehbarem Wagen und sechs einzelnen Fahrgästen, Ticketkontrollen und regelbasierten Freitextauskünften. Leitstelle verfügt vorübergehende Limits, Halt und Freigabe auf konkrete lokale KI-Fahrten. Bahnhofsservice: wählbare Dienststellen, Architekturprofile und Namensschilder. Die Fahrberufe erhalten Depotübernahme als zusätzlichen Ablauf; die ursprüngliche Fahrphysik bleibt erhalten.
- Abgerundete Fahrzeugkörper, Verglasung, Drehgestell-Details, Zielanzeigen, zusätzliche Stationsarchitektur und prozedurale Materialstruktur. Keine lizenzierten Originalmodelle oder Fototexturen. KI-Fahrzeuge verteilen sich auf längere Korridore; wiederkehrende Bus-/Tramdienste.
- 30 Ablaufprüfungen für Netz/Depot und neue Berufsrollen, abschließend 19 gemeinsame Start-/Speicher-/Mock-Render-Prüfungen, plus separate Geometrie- und Verkehrsmodelltests. Öffentliche Pages-Adresse aus der Arbeitsumgebung weiterhin nicht per DNS erreichbar. Kein echter End-to-End-Browser-, Safari- oder GPU-Test. Dies ist ein Ausbauprototyp, keine fertige Vollversion; Online-Multiplayer, reale Infrastruktur, vollständige Fahrzeug-/Personenphysik und originalgetreue Bahnhöfe/Betriebshöfe fehlen weiterhin.

## 0.7.1 – Steuerung und Betriebsfunk
- Einheitliche Eingabelogik: analoger Touch-Joystick, seitliche und diagonale Bewegung, unabhängige Blicksteuerung per Wischen/Maus, WASD, Pfeiltasten zum Umsehen. Vertikaler Blick auch in begehbaren Bereichen. Konfigurierbare Empfindlichkeit, Gehgeschwindigkeit und Blickumkehr. Eingaben werden bei Pause, Dialog, Fokusverlust und Rollenwechsel zurückgesetzt.
- Kombinierter Fahr-/Bremshebel mit 5-%-Schritten, Neutralstellung, unmittelbarer Anzeige von Geschwindigkeit, Limit und nächstem Halt; wichtige Bedientasten neben der Spielansicht. Große Spielansicht ohne die Verwaltungsbereiche. Optionaler Standard-Gamepad-Support (nicht mit echter Hardware geprüft).
- FDL/Leitstelle öffnet sichtbaren Funkdialog und antwortet auf die lokale Betriebslage. Weiterfahrt, Verspätung, Fahrzeugstörung und Betriebslage als Funkmeldungen; Funkverlauf gespeichert. Freigabe einer simulierten Signalstörung nur im Stillstand und bei ausreichendem Abstand. Kein echter Betriebsfunk, keine validierte Stellwerkslogik. Dialog pausiert die Simulation.
- Sichtbare Rückmeldungen zu Türsperren, Fahrgastwechsel, Horn, Notbremse, Ansage, Kamera und Meldungsbestätigung.
- 32 automatisierte Ablaufprüfungen mit DOM-Mocks erfolgreich. Drei Kamerafunktionen separat geprüft. Kein realer iPad-/Safari-, Touch-Multitouch- oder Hardware-Gamepad-Test; Bediengefühl und Framerate sind daher noch nicht praktisch bestätigt.

## Version 0.7.3 – Geodaten, Grafik und Klang
- Lokale OSM-Daten: 261 Linienfeatures (95 S-Bahn, 18 U-Bahn, 148 Tram); 199/214 Abschnitte über 13 Linienvarianten erfolgreich an bestehende Haltestellen zugeordnet. 15 Abschnitte bleiben Näherungen. Geometrie in Fahransicht und Karte, bisherige Simulationsdistanzen für alte Spielstände erhalten. Keine amtliche Vermessung oder vollständige Weichen-/Stellwerkslogik.
- Lokale Infrastrukturkarte: Geofabrik/OSM-Einzelgleise (2.575 + 518 Quell-Wegdatensätze vor Deduplizierung) und 181 City-West-Straßenwege. Goldene Abzweigkandidaten aus Geometrie; optionaler, manuell ausgelöster Overpass-Abruf explizit getaggter Weichen im 1-km-Umkreis (nicht live getestet). Straßen und Einzelgleise sind vorerst Kartenebenen; keine vollständige befahrbare 1:1-Welt. Gzip-Dekompression im Browser erforderlich.
- Drei lokal gespeicherte CC0-Fototexturen (Asphalt, Ziegel, Beton) werden im WebGL-Shader auf ausgewählte Flächen angewendet. Sechs CC0-GLB-Außenmodelle nach Vorbildern (S-Bahn 483, U-Bahn IK, Flexity, BVG-Solobus, Talent 2 und ICE 3), vereinfacht; je ein Leitwagen für die vorhandenen Schienenfahrzeugverbände, bestehende Längen teilweise angepasst. Vorbildmodelle wählbar, keine transparenten Innenräume in diesen externen Modellen; transparenter bisheriger Führerstand und abschaltbare Vorbildmodelle bleiben erhalten. Kontakt-Schatten und Lichtanpassung, keine echte Schattenkarte oder PBR-Reflexionen.
- Dynamische synthetische Antriebs-, Roll-, Brems-, Wind-, Regen- und Türgeräusche, unterschiedliche Fahrzeugprofile. Lizenzierte Lok-Hornaufnahme (nicht Berlin-spezifisch), optionale Browser-Sprachausgabe für Funk und Haltestellen. Sound erst nach Nutzerinteraktion; Lautstärke, Stimmen, Texturen und Modelle einstellbar. Quellen und Lizenzen in assets/LICENSES.txt.
- Prüfungen: 36 gemeinsame Modell-/Integrationsprüfungen (alle 8 Rollen, 13 Linienvarianten, Speichern, Grafik-/Audioeinstellungen, Mock-WebGL), 9.733 finite Streckenpositions-Stichproben; 6 echte GLB-Dateien dekodiert, 6 Audio-Parameterprofile geprüft und 2 Infrastruktur-Algorithmusprüfungen. Kein End-to-End-Browsertest: öffentliche Pages-Adresse nicht erreichbar, lokaler Chromium-Grafiktest lief ins Zeitlimit. Klang, tatsächliche Textur-/GLB-Darstellung, Performance und Live-Overpass-Abfrage auf iPad/Safari nicht praktisch bestätigt.

## Version 0.7.4 – Bahnhöfe, Betriebshöfe und Stellwerk
- 8 Architekturprofile (Hauptbahnhof, Ostkreuz, Alexanderplatz U/S, weitere U-Bahn, historische Stadtbahn, Standard-/Straßenstation je nach Typ). Glasbogen, Satteldach und historische Hallen, charakteristische Fliesen, Stationsschilder, Ladenpassagen und Zugangsbauten in Arbeits- und teilweise Fahransicht. Kiosk/Bäckerei mit Spielkauf; Laufwegkollisionen. Treppen verbinden zwei Spielhöhen, Aufzüge fahren zeitbasiert und Kamera folgt der Kabine. NPC- und Dienstaufgaben bleiben auf der unteren Ebene. Architektur maßstäblich vereinfacht und aus Vorbildern entwickelt, nicht real vermessen. Läden sind generisch, nicht echte Mietergeschäfte.
- Alle sechs Depottypen erhalten lokales Rangiergleis bzw. Fahrbahn mit Werkstatt, Diagnose, Waschanlage, Ausfahrsignal und Abzweig. Diagnose verlangt passende simulierte Baugruppe (falsche Auswahl verbraucht kein Ersatzteil); Reparaturzeit, Zustand und Teile wirken weiter. 128 m vom Abstellplatz bis zur Übergabe, kombinierter Fahr-/Bremshebel, 5/15 km/h, Rückwärtsfahrt, Notbremse, Waschfortschritt und abgesicherte Ausfahrt. Bei verschmutztem Fahrzeug zuerst waschen; besetzter Linieneinfahrbereich verhindert Freigabe. Die eigentliche Übergabe zur öffentlichen Linie ist weiterhin ein Szenenwechsel am Endpunkt, kein vermessener durchgehender Anschluss. Kein reales Rangierregelwerk.
- Lokal simulierte richtungsgetrennte Eisenbahn-/U-Bahn-Blöcke mit Halt, Vorsicht, Fahrt; belegte Folgeblöcke und gesperrte Fahrstraßen halten KI und Spieler vor dem Signal. Leitstelle kann Signale auf Halt setzen und Sperren aufheben, ohne Blockschutz zu umgehen. Weichenstellung Nebengleis sperrt die Hauptfahrstraße; sichtbares Nebengleis ist nicht als befahrbare Umleitung implementiert. Weichen verriegeln bei bewegter Annäherung oder Fahrzeug auf dem Bereich. Tram/Bus behalten Straßenampeln, Fahrabstände und lokale Rangierausfahrt. Keine realen Stellwerksdaten, Signalbegriffe oder sicherheitszertifizierte Logik.
- Fahrplanbasierte KI-Starts in beiden Richtungen mit 4–30 min Spieltakt je Fahrzeugtyp, Abfahrtsverspätung bei Belegung, Bahnhofsanzeigen aus Fahrzeugpositionen, geplanten Halten und Fahrtprognose. Keine echten VBB-Fahrplandaten. Vorausschauendes Bremsen vor Abschnittslimits und Schutz gegen rückwärts springende Halte.
- Architekturvorbilder: https://www.sbp.de/projekt/hauptbahnhof-berlin/ ; https://www.hillmerundrichter.de/projekte/hauptbahnhof-berlin/ ; https://www.gbp-architekten.de/projekte/projekt/bahnhof-ostkreuz.html ; https://denkmaldatenbank.berlin.de/daobj.php?obj_dok_nr=09011324 ; https://www.bvg.de/de/unternehmen/herzensprojekte/strassenbahn-betriebshof-adlershof . Eigene vereinfachte Geometrie, keine übernommenen Fotos oder Baupläne.
- Prüfungen: 51 abschließende DOM-/WebGL-Mock- und Ablaufchecks (alle acht Rollen, Treppen/Aufzug, Einkauf und Kollision, Depotdiagnose/Reparatur, komplette lokale Rangierfahrt mit Wäsche, Speichern, Stellwerksfreigabe). Zusätzliche 11 Stations-/Depot-Geometrieprüfungen, 5 Fahransicht-Geometrieprüfungen und 800 s Eisenbahn-KI + 400 s Tram-KI-Test. Keine beobachteten Geschwindigkeitsüberschreitungen in diesen Läufen; keine Fahrzeugüberlappungen im Eisenbahn-Testlauf. Kein echter Safari-/GPU-/Multitouch-Test; Performance und tatsächliche grafische Darstellung auf Endgeräten bleiben unbestätigt.

## Version 0.7.5 – Licht, Führerstände, Menschen und Klang
- WebGL-1-Sonnenschatten über optionalen 1024er Schattenpuffer und vier Abtastungen, CC0-Normalmaps für Asphalt, Ziegel und Beton, vereinfachte blickabhängige Glas-/Metall- und Nassreflexe, Lichtkegel im Tunnel bzw. bei Nacht, detailliertere Bäume mit Ästen und Blattkronen. Niedrige Grafikstufe und Shader-Fallback bleiben verfügbar. Reflexionen sind angenähertes Himmelslicht, keine vollständigen Umgebungsspiegelungen. Kein Raytracing.
- Sechs fahrzeugtypische, selbst modellierte 3D-Pulte (483/484, IK, Flexity, Bus, Talent 2, ICE 3), je elf anklickbare Bedienpositionen. Fahr-/Bremshebel, Geschwindigkeit, Limit, Signalbild, Licht, Wischer, Anzeige, Pultlicht, Türen, Funk, Horn und Notbremse mit Spielzustand verbunden. Pultblick über Schaltfläche, Tap und Wischen getrennt. Keine originalen Herstellerpulte oder vollständige Fahrzeugsicherungssysteme.
- Gegliederte Personenmodelle mit unterschiedlichen Größen, Kleidung, Armen, Beinen, Gepäck und Laufanimationen. Zeitlich verteilter Fahrgastwechsel, offene Türbereiche, Türschließanimation und Anfahrsperre während der Schließung, gespeicherter Wechselstand. Sichtbare Personen sind repräsentative Teilmenge, keine vollständige individuelle Verkehrs- oder Menschen-KI.
- Vier lokal importierte OpenSFX-WAVs (zwei Bus-Aufnahmen, bearbeitete Zugvorbeifahrt, Wind), entfernungs-/richtungsabhängige Lautstärke, Stereo-Pan und angenäherter Doppler, synthetische Fahrgeräusche bleiben. Kontextbezogene deutsche Browseransagen und optionaler externer historischer Berliner U-Bahn-Ton von 2004 (standardmäßig deaktiviert; Abruf nicht bestätigt, Sprachfallback). Quellen in assets/LICENSES.txt. Kein vollständiger Berliner Originaltonbestand, keine exakten Motor-/Bremsaufnahmen aller Baureihen.
- 44 gemeinsame DOM-/WebGL-Mock- und Logikprüfungen erfolgreich (alle acht Berufsrollen, sechs Geometrieprofile, Schalter-Tap versus Wischen, Pultwerte, Funkdialog, Fahrgastwechsel/Save, Türschließsperre, Akustikparameter). Zwei Schattenpass-Aufrufe im Mock bestätigt. Die lokale Chromium-Prüfung konnte wegen EGL/GPU-Initialisierungsfehler und Zeitlimit nicht ausgeführt werden; die öffentliche Pages-Adresse war aus der Arbeitsumgebung nicht per DNS erreichbar. Shader, visuelles Ergebnis, Audioausgabe und Multitouch auf echter Hardware nicht praktisch bestätigt.

## Version 0.7.5 – Licht, Führerstände, Menschen und Klang
- WebGL-1-Erweiterung mit optionaler dynamischer Sonnen-Schattenkarte (1024², separater Tiefenpass, 4 Abtastungen), drei lokalen CC0-Normalentexturen, angenäherten Himmelsreflexen auf Glas/Metall/nassen Straßen, nächtlicher Lichtkegel im Fahrmodus und detaillierter prozeduraler Vegetation. Effekte abschaltbar; bei inkompatiblem Shader alter Renderer, bei fehlendem Schatten-FBO ohne dynamische Schatten. Keine vollständigen Spiegelungen der Stadt, kein PBR- oder Raytracing-Renderer.
- Sechs an Fahrzeugtypen orientierte 3D-Pulte (483/484, IK, Flexity, Solobus, Talent 2, ICE 3) mit 11 projizierten Interaktionspunkten: Licht, Wischer, Anzeigen, Türen, Funk, Horn, Fahrhebel vor/zurück/neutral, Notbremse und Pultlicht. Pultblick-Taste, kurzer Tap bzw. Wischgeste getrennt, Anzeigen aus Spielzustand; auch beim Rangieren. Nicht originalgetreue OEM-CAD-Modelle oder vollständige Fahrzeugsicherungssysteme. Vorbildquellen: https://sbahn.berlin/das-unternehmen/presse/pressebilder/ und https://www.deutschebahn.com/de/ICE-3-7033052 ; keine Pressebilder übernommen.
- Gerundete gegliederte Menschen, Gesichter, verschiedene Größen/Kleidung und Gepäck, animierte Knie-/Armbewegungen, Detailstufen. Zeitbasierter Fahrgastwechsel des Spielers und der KI mit Belegung und Kapazitätsgrenzen, repräsentative sichtbare Ein-/Aussteiger, animierte Türflügel und Sperre bis zum Schließende. In prozeduralen Fahrzeugen repräsentative sitzende Personen sichtbar; externe GLB-Modelle bleiben vereinfachte Außenmodelle. Kein vollständiges individuelles Reiseziel-/Crowd-System.
- Räumliche Verkehrsaudioquellen mit Entfernung, Stereoposition und angenähertem Doppler, maximal fünf nahe Fahrzeuge; vier zusätzliche lokale Aufnahmen (moderner und älterer Bus, bearbeitete Zugvorbeifahrt, Wind). Keine typgenauen Berliner Originalmotoraufnahmen. Kontextabhängige deutsche Browser-Sprachdurchsagen. Optionale externe historische U-Bahn-Ansage von 2004 (standardmäßig aus); nicht lokal importiert, Abruf nicht bestätigt. Quellen und Lizenzen in assets/LICENSES.txt. Synthetische Motoren, Bremsen und Türen bleiben erhalten.
- Prüfungen: 46 gemeinsame DOM-/WebGL-Mock- und Ablaufchecks (alle acht Rollen, Pultschalter, Funk, Tap/Wischen, Türverriegelung, Fahrgastzählung/Speichern, Rangieren, Einstellungen); 28 separate Geometrie-, Treffflächen-, Shaderquelltext-, KI- und Akustikparameterchecks. Beide Gruppen ohne Fehler. Shader-Kompilierung und tatsächliche Grafik-/Tonwiedergabe nicht praktisch bestätigt: lokaler Chromium-Test scheiterte bei EGL/GPU-Initialisierung, GLESv2-Bibliothek für direkten Test fehlte. Kein Safari/iPad-Test. Zwischenstände derselben Version zusammengeführt; nur betrieb075.js wird als Integrationsmodul geladen.

## Version 0.7.6 – Stadt, Reisen, Fahrzeuge und Ton
- 593 lokale Gebäudedatensätze (427 LoD2, 166 OSM), Grundrisse und Höhen als vereinfachte 3D-Körper. 93 Sehenswürdigkeiten-Positionen, 10 amtliche Lampenstandorte und 5 OSM-Ortsteilgrenzen. Nur ausgewählte Gebiete, übrige Szenerie prozedural; keine vollständige 1:1-Stadt oder vollständigen Sehenswürdigkeitenmodelle.
- 14 Fahrzeugvarianten insgesamt, davon 8 neue CC0-Außenmodelle. Baureihenwahl, vereinfachte Fahrprofile, Pultfarben und teilweise Analoginstrumente. U-Bahn-Klein-/Großprofil berücksichtigt. Keine Hersteller-CAD-Pulte.
- Individuelle Fahrgastziele, zielbezogener Ausstieg, persistente Umsteiger und Reiseplanung innerhalb des vorhandenen Spielnetzes. Nachfrage nach Tageszeit und Ereignissen, regelbasierte zielbezogene Gespräche. Andere Linien werden nicht gleichzeitig simuliert.
- Berliner Tonbibliothek mit 5 nachgewiesenen Originaltonquellen (3 extern abspielbare Quellen, 2 Freesound-Links mit Download-Login), lokalen Aufnahmeslots pro Fahrzeugtyp/Baureihe. Externe Wiedergabe nicht praktisch bestätigt, keine vollständigen baureihenspezifischen Originalaufnahmen. Weiterhin synthetische Ersatzgeräusche. Lizenzangaben siehe assets/LICENSES.txt.
- Tests: 36 gemeinsame Abläufe mit simulierten DOM-/Audio-/Rendering-Abhängigkeiten (alle 8 Berufsrollen, Fahrzeugwahl, Fahrgastzählung, Dialoge, Nachfrage, Reiseplanung, Speichern und Menüs); 25 zusätzliche Datensatz-, Geometrie-, Reise-/Umstiegs- und Pultprüfungen. Kein End-to-End-Safari-/GPU-/Ton-Test. Zwischenstände derselben Version zusammengeführt.

### Ergänzende Abnahme 0.7.6
33 Daten-/Modelltests und 25 gemeinsame Ablaufprüfungen (58 gesamt) bestanden: 593 Gebäudeobjekte, 10 Lampenpositionen, 93 Ortsmarken, fünf Ortsteilpolygone, 14 Fahrzeugprofile, Zielausstieg und Umstieg, alle acht Rollen, Fahrzeugwechsel, Fahrgastbelegung, Speicherung und Menüs. DOM-/Audio-Mocks, kein tatsächlicher Safari-/GPU-/Tonwiedergabetest. Fünf externe Tonquellen dokumentiert, keine neuen Berliner Originaltondateien lokal importiert. Nur aktive Linie physisch simuliert. Quellen in assets/LICENSES.txt.

### Konsolidierter Stand 0.7.6
- 88 bestandene Prüfungen in fünf Gruppen: 35 gemeinsame DOM-/Audio-Mock-Abläufe (acht Rollen, Fahrzeugwahl, Fahrgastzählung, Dialogdaten, Nachfrage, Reiseplanung und Speicherung), 26 Daten-/Geometrie-/Pult-/Umstiegsprüfungen, 9 GLB-/Kartenprüfungen (alle acht neu importierten GLBs tatsächlich dekodiert), 7 Ablaufprüfungen für den Umstieg Bus 200 Alexanderplatz – Potsdamer Platz / U2 – Mendelssohn-Bartholdy-Park (Halte im Test gesetzt, keine vollständige Echtzeitfahrt), 11 weitere Geometrie-, Nachfrage-, Ortsteil- und Audio-Mock-Prüfungen. Kein End-to-End-Browser-, GPU-, IndexedDB- oder Tonwiedergabetest. Die Gruppen enthalten teilweise überlappende Funktionen.
- Stadtkarte mit echten Gebäudeumrissen, fünf OSM-Ortsteilpolygonen, zehn amtlichen Lampen und 93 Ortsmarken. Gebäudedaten auf ausgewählte Gebiete begrenzt; 1928 Stelen des separaten Gedenkstätten-Teildatensatzes aus Performancegründen nicht übernommen, kein vollständiges Modell der Gedenkstätte. Gebäude vereinfachte Extrusionen, Dächer/Höfe unvollständig, keine Vermessung der Spielstrecken. Geografische Namen außerhalb der fünf Polygone sind Näherungen anhand der verfügbaren Gebäudegebiete.
- Originaltonquellen: historische BR-485-Türwarnung, U-Bahn-Ansage 2004 und RE1-Ansage Berlin Hbf 2007 als optionale externe Vorschau; zwei frei lizenzierte Freesound-Aufnahmen als Quellenlinks, offizieller S-Bahn-Türton nur als Downloadhinweis (keine freie Weiterverwendung bestätigt). Kein weiterer Originalton lokal gebündelt. Baureihen-Slots bis 40 MB für eigene rechtmäßig nutzbare Aufnahmen; Speichern in IndexedDB vorgesehen, echter Browser-Speichertest ausstehend. Die BR 485 selbst ist nicht als Fahrzeugmodell enthalten.
- Zwischenstände auf main wurden anhand der aktuellen Blob-SHAs zusammengeführt, eine doppelte Ortsteil-Datensatz-Einbindung entfernt. Betrieb076.js ist das einzige neue Laufzeit-Integrationsmodul. Letzte Cache-Versionen der geänderten Module aktualisiert.


## 0.7.7 – Vernetzter Betrieb

- Aktive Linie plus bis zu zwölf gleichzeitig fortgeschriebene Nebenlinien; Monitor über Streckendetails und Verkehrsmonitor.
- Gemeinsame Korridore anhand Verkehrsart, Haltestellenfolge und naher Stationskoordinaten angenähert; zusätzliche Fahrzeuge in Fahransicht und Abstandssicherung.
- Anschlussfahrten an gemeinsamen End-/Anfangshalten bei Stillstand und geeignetem Fahrzeug.
- Optionale generische Sifa, Quittierung mit Q oder Schaltfläche, Zwangsbremsung, modellierter Bremsleitungsdruck und Geschwindigkeitsüberwachung.
- Grenzen: keine durchgehende physische Welt, keine vermessenen Depotverbindungen, keine echte netzweite Fahrstraßensicherung. Nebenlinien sind laufzeitbezogen, nicht dauerhaft gespeichert. Die Sifa ist kein reales fahrzeugspezifisches System.


## 0.7.8 – Betrieb & Erkundung

- Separate 2D-Freifahrt auf vorhandenen OSM-Straßen und Schienen im lokalen Ausschnitt, Verzweigungen und markierte Nebengleise; Open-World-Anschlusswahl an gemeinsamen Halten ohne Fahrgäste.
- Lokale Reservierung von bis zu drei Blöcken, Weichensperre und automatische Freigabe nach Zugschluss bzw. Fahrtende.
- Lokale Ereignislimits und Dauer, Sonderfahrtversuch und Alternativverbindung ohne betroffene Linie.
- Optionale modellierte Türseitenwahl, adaptive Qualitätsstufen, größere Touchziele, Pausieren bei App-Wechsel, vereinfachte Nässe-Lichtflächen.
- Zwei externe CC BY-SA 4.0 Berliner Straßenaufnahmen. Kein bestätigter Originaldownload oder Playback.
- Grenzen: keine durchgängige 3D-Stadt, keine bestätigten realen Depotanschlüsse, kein netzweites Stellwerk, keine neuen fotorealistischen Fahrzeugmodelle oder neuen begehbaren Gebäude. Straßenabdeckung City West, Gleise lokal; 2D-Erkundung ist ein separater Modus.
- Test: node tests/078.cjs.

0.7.8 Ergänzung: sieben zusätzliche geografische Orientierungspunkte aus Wikidata (CC0), insgesamt 100; drei zusätzliche vereinfachte Bahnhofsgestaltungen (Zoo, Gesundbrunnen, Pankow U-Bahn). Die bestehenden begehbaren Bahnhofsszenen verwenden diese Profile; keine neuen real vermessenen Innenräume oder Grundrisse.


## 0.7.9 – 3D-Freifahrt und Qualitätsprüfung
- Open World: 3D-Geodatenfahrt für stehende, leere Fahrdienstfahrzeuge über Spielwelt; Graphposition, Abzweigwahl, Fahrregler, Kamera, Rückkehr zur unveränderten regulären Fahrt. Kein echter nahtloser Übergang zwischen Fahrdienst und physischem Netz: Start auf nahem Knoten, Rückkehr zur bisherigen Position. Kein KI-Verkehr in dieser Freifahrt.
- Detailliertere prozedurale Außen- und Innenraumteile, korrekte Türseite bei Modellfreigabe, GLB-Validierung; keine neuen photorealistischen 3D-Assets.
- Fünf lizenzierte Quellen, optionaler browserlokaler Cache öffentlicher Dateien und Import; keine neuen Audiodateien im Repository.
- Spielstandprüfung eigener Routen, U-Bahn-Profilkorrektur, Rollengrenzen und Rückkehrschutz. Tests: node tests/078.cjs; node tests/079.cjs. Vollständiger Browser-/iPad-Praxistest weiterhin erforderlich.

0.7.9b: Konflikt zwischen regulärem Tastaturhandler und 3D-Erkundung beseitigt; reguläre Fahrsteuerung während Erkundung gesperrt; Innenraumdetails und Pultfarben ergänzt. Tests: node tests/079-roles.cjs (Basis-Migration aller acht Rollen), node tests/079-browser.cjs (Playwright, lokal laufender HTTP-Server erforderlich). Browserprüfung nicht mit den reinen Logiktests gleichzusetzen.


## 0.8.0 – Geografische Anschlüsse
- Open-World-Freifahrt startet an einem gleichgerichteten OSM-Abschnitt innerhalb 45 m; Anschlusswahl an kompatiblen Halten innerhalb 45 m, mit lokalem Belegungscheck. Bahnhofsszene und bedingter Hofzugang (Nebengleis nahe Linienbeginn) sind vereinfachte Szenenübergänge, keine real vermessenen Depotverbindungen. Rückkehr zum Fahrzeug am Halt nur ohne laufenden Bahnhofsdienst.
- Graphbereich erweitert; Pfadgeometrie je Abzweig gecacht, sichtbare Gleisäste, adaptive Auflösung mit Pixelbudget, anisotrope Filterung vorhandener Texturen. Keine neuen fotorealistischen Modelle oder höher aufgelösten Fotoassets.
- Fünf neue CC0 Quellenlinks, zwei bestehende Commons-Originale im optionalen Downloadskript mit lokal bevorzugter Wiedergabe. Medienbytes nicht im Commit. `node scripts/import-media080.cjs`.
- Logiktests `node tests/080.cjs`; Browser-Tests `node tests/080-browser.cjs` (Playwright, Chromium/WebKit, HTTP-Server). Workflow prüft bei Push; echte iPad-Hardware bleibt separat.

0.8.0b: CI auf Ubuntu 24.04 festgesetzt (erste Browserinstallation auf Ubuntu 26.04 nicht unterstützt). Separater Medienjob speichert ausschließlich die zwei überprüften Ogg-Originale und CREDITS.json im Hauptzweig; keine erzwungenen Pushes.

0.8.0c: optionale 2K-Fototexturen und Normalmaps (Hoch, Standard-Fallback); verstärkte nasse Asphaltreflexion; historische U-Bahn-Ansage lokal bevorzugt. Medienjob versucht die verifizierten HD-Downloads und übernimmt diese nur bei Erfolg. Kein neues fotorealistisches Fahrzeugmodell.

0.8.0d: HD-Import unterstützt offizielle direkte Poly-Haven-Downloadpfade als Rückfall, überprüft JPEG-Signatur und vorhandene Prüfsumme. Fehlende HD-Dateien werden nie als erfolgreich installiert gemeldet.


## 0.8.1 – Design & Detailmodelle
- 14 baureihenspezifische prozedurale Profile, gerundete Dach- und Frontpartien, animierte Türen, Fahrgastraum- und Dachdetails. Kein fotorealistisches Hersteller-CAD. Schaltbar; vorhandene GLB und einfache Modelle bleiben Fallback.
- Neues Hauptmenü, dreiteiliges animiertes Intro, Ladeanzeige, Fahrzeuggalerie und kompakter Live-HUD.
- Optionale 4K-Fototexturen (nur Hoch, GPU-Grenze 4096), weichere Schattenabtastung, animierte Wetterpartikel und zusätzliche Vegetation. Neue Dateien werden nur bei erfolgreichem validiertem Import übernommen.
- Tests/081: 17 Modell-/Grafiktests; Browserregression prüft Intro, HUD, Haltabschluss, zehn Minuten KI-Simulationszeit, Anschlusslogik, lokale Ogg-Dateien, optional Dekodierung, Speichern und Renderer. Keine vollständige Missionsabdeckung oder reale iPad-Messung.

0.8.1b: zusätzliche Browserprüfungen für den Tutorial-Endpunkt, Dienstvorbereitung, blockierten und erlaubten geografischen Übergang, Bahnhofsszene und Rückkehr sowie tatsächlichen generierten 3D-Mesh. Testpositionen werden gezielt gesetzt; kein vollständiger menschlicher Missionsdurchlauf. Zusätzliche Führerstanddetails ohne Änderung der vorhandenen Bedienpunkte. Neue Texturen sind gespeichert; automatischer Import nur bei gezieltem Texturimport-Commit oder manuellem Workflow.

## 0.8.2 – Betrieb & Atmosphäre
- Acht rollenbezogene Dienstpläne mit Fortschritt aus vorhandenen Bedienfunktionen, Spielstand und einmaliger Vergütung.
- 12 zusätzliche Modellvarianten aus CC0-BVG-Viewer (Medienimport nur bei validiertem Download); vereinfachte Modelle, keine Hersteller-CAD. U-Bahn-Profilgrenzen angepasst.
- Optionale typbezogene Fahrzeugüberwachung, Wärme/Defekt und Quittierung; nicht mit realen Zulassungssystemen gleichzusetzen.
- Freifahrt nutzt vollständiges vorhandenes OSM-Teilnetz; Position beim Speichern und Wiederöffnen wiederherstellbar. Keine vollständige Stadt und keine nahtlosen Innenräume.
- Personenprofile, Tageszeit und Reiseziele, saisonale Vegetationsfarben, einfache Wolken/Sterne und gerenderte Intro-Kamerafahrten.
- Weitere lokale Audio-Assets per validiertem Import, sofern verfügbar. Tests/082 ergänzen Rollen-, Technik-, Positions- und Atmosphärenlogik.

0.8.2b: 12 unveränderte GLBs per GitHub-Dateischnittstelle übernommen (identische Blob-SHA zur CC0-Quelle). Drei weitere Commons-Originalaufnahmen lokal vorhanden. BR-H-Türsignal-Download nicht erfolgreich. Kompatibilitätstests um BR J ergänzt. Dienstplanabschluss und doppelte Vergütung, Modell-Decoder, Audio und Tablet-Touchtests als Browserregression ergänzt. Intro-Sound ist eine eigene synthetische Tonfolge, kein Originalfahrzeugton.

0.8.2c: räumlicher 100-m-Index für sichtbare Streckenäste (kein vollständiger Netzdurchlauf pro Frame), zusätzliche Straßenäste in der Bus-Freifahrt, zurücksetzbare Freifahrtposition, differenzierte optionale Fahrzeugtechnikprofile (Spielwerte), Intro-Logo und sofortige Speicherung der Auftragszähler.

## 0.8.3 – Netz und Führerstände
- 6280 zusätzliche OSM-Straßenwege aus Alt-Mitte/Boulevard, insgesamt 6461 Wege im lokalen Straßenbestand. Wege werden über gemeinsame Knoten und Ebenen verbunden; keine vollständige Berlin-Abdeckung, keine Abbiegerelationen.
- Gemeinsame, angenäherte richtungsgetrennte Haltestellenkorridore mit Belegungs-/Einfahrtsteuerung für aktive und parallel simulierte Linien; bestehende Belegungen dürfen räumen. Kein vermessenes Gleisregister oder vollständiges Stellwerk. Zusatzbusse nur auf vorhandenen Buslinien bei übereinstimmenden Halten und freiem Startplatz.
- 12 Netzlogiktests; CI führt sämtliche bestehenden Tests aus.

0.8.3b: 26 Pultprofile, zusätzliche bedienbare Quittierung/Türseite, dynamische Rundinstrumente, echte veröffentlichte Breiten/Höhen für S-Bahn und U-Bahn-Profile; Zuglängen bleiben im Simulationsmodell repräsentativ. Dämmerungsfarben, feinere Reflexionen und zusätzliche Blattgeometrie auf Hoch. Fünf lizenzierte Aufnahmequellen mit optionalem Import öffentlicher MP3-Vorschauen; die Original-WAV/FLAC-Dateien benötigen ggf. Anbieteranmeldung. 19 neue Logikprüfungen.

0.8.3c: gerichtete Wegsuche mit lokaler Zielführung, zusätzlicher SEV-Route auf tatsächlich verbundenen OSM-Straßen (max. 20 km, beide Halte max. 120 m vom Anschluss, keine Abbiegerelationen); Route im Spielstand, kein vermessener Ersatzfahrplan. 23 Logiktests und neuer Browser-Test für OSM-Laden, gerichteten Graph, Einfahrtsperre, 30 Minuten simulierte Verkehrszeit, Pult-Mesh und Touch. Keine vollständige physische Berlin-Welt.

0.8.3d: Fünf neue Berliner MP3-Dateien lokal verfügbar (vier öffentliche Freesound-Vorschauen und H-Türwarnsignal im Originalformat; Brückenaufnahme-Download fehlgeschlagen). Optionale Fahratmosphäre in S-/U-Bahn, eigene Motoraufnahme hat Vorrang. Freifahrt schreibt KI-Verkehr und Uhrzeit fort; nahe, gleichgerichtete Modellfahrzeuge werden auf den aktuellen Pfad projiziert und lösen eine angenäherte Abstandsbegrenzung aus. Kein physisches netzweites Kollisionsmodell. 25 neue Logikprüfungen, Browserprüfungen für lokale MP3-Dateien und Dekodierung.

0.8.3e: Browser-Fahrreglertest isoliert das Eingabeereignis von automatischer Verkehrs-/Signalsicherung zwischen zwei Browserabfragen. Zwei weitere Tests für Freifahrt-Abstand und Zielhalt. Keine automatische Sicherung für die Prüfung ausgeschaltet.

0.8.3f: Einfahrtreservierung bleibt bei wartender Linie erhalten, statt zwischen Annäherungen zu wechseln. Auch gerichtete Straßen-Endknoten sind als Ziel wählbar. Disponierte Zusatzbusse erhalten einen gespeicherten Fahrzeugzustand; Wiederherstellung nur an freiem Startbereich, bereits abgeschlossene Fahrten werden nicht erneut eingesetzt. Zwei zusätzliche Logiktests. Die Wiederherstellung ist noch nicht durch einen eigenen Browser-Test bestätigt.

0.8.3g: Wiederherstellung disponierter Busse wird bei belegtem Abschnitt erneut versucht; erst tatsächlich eingesetzte und verschwundene Fahrzeuge gelten als beendet. Browser-Test für belegte Stelle, einmalige Wiederherstellung und Vermeidung doppelter Fahrten ergänzt.

## 0.8.4 – Stadtleben
Datengrundlage: 1853 zusätzliche Fuß-/Radweg-Geometrien und 2246 OSM-Ampel-/Querungspunkte. Vier real verortete Betriebshofanker. 12 Logiktests für Kartenkoordinaten, Fußwege, Räume, Straßenampeln und Ereignisse.

0.8.4 integration: interaktive Canvas-Karte, Standort/Typfilter, Fahrzeugmarkierungen, Fußweg-Erkundung, generische Raum-Modelle und Depotstandorte, Projektion von OSM-Signalen auf bestehende Bus-/Tram-Linien, manuelle Sonderlagen. Karte ist eine Momentaufnahme bei geöffnetem Menü; keine echten Signalphasen, keine vermessenen Innenräume oder lückenlose Welt.

0.8.4b: 1008 zusätzliche OSM-Gebäudeeinträge (öffentliche Einrichtungen, Gastronomie, BER), Höhen teilweise geschätzt. Geografischer Gebäudeindex, sieben reale Depotanker, modellierte zusätzliche Abstell- und Servicebereiche, animierte Querungsfiguren und automatische Spiel-Sonderlagen. Keine reale Ampelschaltung oder vermessene Innenräume.

0.8.4c: Instrumentenlicht und Lüftung als bedienbare 3D-Pultschalter (Spielmodell), Zugkraft-/Bremsanzeige, lokale Nachtlicht- und Nassreflex-Annäherung, KI-Sonderlagen, Hofanfahrt auf vorhandenen Netzknoten, zusätzliche lizenzierte Aufnahmequellen. Neue Medien nur bei erfolgreichem Import.

0.8.4d: Ampelprojektion auf vorhandene matched OSM-Geometrie, räumlicher Signalindex, beide Richtungen warten bei Querungsphase, Raumkollision und Rückkehr nur am Einstieg (expliziter Reset verfügbar). Karten-Pointerupdate auf Animation Frame begrenzt. 16 Logikprüfungen, zusätzlicher Browser-Test für Karten-Touchzoom, Filter, Fußweg, Innenraum, Ereignisse und Pultschalter.

0.8.4e – Korrekturen: sichtbare Kartenlinien auch bei außerhalb liegenden Endpunkten, Mausradzoom und Touch-Abbruch, korrigiertes Rückwärtsgehen, eigene Spielmodelle für Bahnhofshalle und öffentliche Gebäude, gespeicherte kompatible Depotanker, Renderpause bei verborgenem Tab, zusätzliche optionale Tram-Außenaufnahme beim Anfahren und lokaler Bremsaudio-Slot. Zusätzliche Regression und beschleunigter 1-Stunden-Simulationstest. Keine neu vermessenen Original-Innenräume, kein neues vollständiges Geodatenpaket und keine neu heruntergeladenen Tondateien; bestehende lizenzierte Aufnahme wird wiederverwendet.

## 0.8.5 – Realismus
Geodatenimport über drei begrenzte OSM-Regionen (Pankow, Spandau, Köpenick), validierte Wege/Schienen/Gebäude mit Quellenzeitpunkt und ODbL; vorhandene Daten bleiben bei Ausfällen erhalten. Keine behauptete vollständige 1:1-Welt, keine vermessenen Höhen oder Innenräume. Zusätzliche modellierte Fahrzeugdetails (Drehgestellbereich, Dachaufbauten, Spiegel), angenäherte Pfützenreflexionen und Schneelicht, Touch-Texturgrenze 2K und adaptive Renderauflösung. Vier mögliche CC0-Tonaufnahmen, tatsächliche Verfügbarkeit erst nach Download und Lizenzprüfung. Automatisierte Tests für Import, Geometrie, Qualitätsbudget und Audioindex. © OpenStreetMap-Mitwirkende, https://www.openstreetmap.org/copyright.

## 0.8.6 – Fahrzeuge & Stadt
26 modellierte Baureihenprofile (keine neuen vermessenen GLB-Dateien), zusätzliche Innenraumdetails, sieben individuelle Depot-Ausstattungsprofile (Spielmodelle), neunpunktige Schattenfilterung, 2K Desktop-Schatten und 1K Touch-Schatten, zusätzliche Nahvegetation, Karten-Vorselektion nach Bounding Box, Mesh-Speicherreduktion und Audio-Limit. Neue optionale OSM-Importbereiche Wedding, Neukölln, Lichtenberg; Geodatenabdeckung im Weltmenü prüfbar. Vier weitere lizenzierte Aufnahmequellen; tatsächliche Verfügbarkeit erst nach Download. Keine vollständige 1:1-Welt, keine echten Hallenpläne oder neue isolierte Motor-/Bremsaufnahmen. Weitere Logiktests und beschleunigte 36.000-Iterationsprüfung; kein physisches iPad getestet.

## 0.8.7 – Fahrbetrieb
Eigene Bus-Pedalphysik, Automatik D/N, Feststellbremse, separate Diesel-/Elektroverbrauchsrechnung, sechs angenäherte Busmaße, unterschiedliche Schienenbremsprofile, Stop-/Vorfahrt-Spielregeln, Abzweigrichtung in Busfreifahrt, zusätzliche Pultschalter, Funk-Audioslot, Importbereiche Charlottenburg, Tempelhof, Weißensee. Bus bleibt auf Linie streckengeführt; freie Fahrt folgt Straßenkanten, kein freies Lenkrad/Spurwechsel/Rückwärtsgang. Keine vermessenen Modelle oder Hersteller-Fahrphysik. Neue Medien abhängig vom erfolgreichen Import. 36.000 simulierte Bus-Zeitschritte, kein physischer iPad-Test.

0.8.7a: alter Schienenfahrhebel und alte Pultregler im Bus ausgeblendet, Anhalte-Abstand bei Straßenverkehr korrigiert, Gebäude-Farbvarianten und Materialkorn in der Shaderdarstellung. Zusätzlicher Browsertest für Bus-Pultschalter.

0.8.7b: Straßen-Freifahrt mit separaten Haltepedalen, Ausrollen, eigener Beschleunigung/Bremsung, Wetterhaftung und Tastatur-Abzweigwahl im Stand. Keine freie Spur- oder Lenkradphysik.

## 0.8.8 – Straßenfahrt
Freie Buslenkung im Open-World-Modus mit geografischer XY-Position, Rückwärtsgang, geschätztem Straßenkorridor, Lenkwinkel und Kurvenneigung, Gas/Bremse, Blinkerstatus, Feststellbremse und Türen im Stillstand. Straßen- und Gebäudegeometrie aus vorhandenen OSM-Daten, neue optionale Importgebiete Moabit, Steglitz, Reinickendorf. Linienbetrieb bleibt streckengebunden, freie Zielführung/Depotübergänge nicht integriert. Modellierte Spiegel ohne Live-Rücksicht, keine vollständigen realen Fahrspuren oder Kollisionsmodelle. Unterschiedliche Bahn-Bedienprofile, einfache KI-Spurwechsel, priorisierte wartende Umsteiger, zusätzliche Ereignisse und 36.000 Simulationsschritte. Kein physischer iPad-Test.

0.8.8a: Lenkrad-Tastaturkonflikt korrigiert, Halt und Fokusverlust sichern freie Busfahrt, Startposition rechts versetzt, vorhandene lizenzierte M100-Aufnahme über das freie HUD abrufbar, zusätzliches Wohnungsmobiliar mit Kollisionszone und Browserprüfung der Rückwärtsbewegung.

0.8.8b: sichtbare Blinker in der freien Außenansicht, schematische Rücksicht im HUD, weitere Werkstatt- und Fahrzeuginnendetails; drei lizenzgeprüfte optionale Aufnahmequellen (Berlin U5, Berliner Haltestelle, generischer Stadtbus mit Druckluft-/Türgeräuschen). Originaldateien erst nach erfolgreichem Import. Kein live gerenderter Spiegel.

0.8.8c: erweiterte Chromium-/WebKit-Prüfung für tatsächliches Bus-HUD, Tastatur-Lenkwinkel, Rückwärtsfahrstufe, Türschalter, Blinker, Halt und endliche Geometrie in zwei Perspektiven.

## 0.8.9 – Fahrzeugtechnik
Gerenderte Rücksicht aus dem aktuellen Straßen-Szenenrenderer (HUD, einzeln wählbar, 4 Hz), animierte Pedale, vereinfachte gedämpfte Federung, Reibkreis, Gelenkbewegung und längsorientierte Kollisionszone. Baureihenabhängige Fahr-/Bremsstufen, zusätzliche Quittiertaste; Tank-/Ladeplatz mit persistentem Werkstattbestand (nicht mit Streckenverbrauch gekoppelt), weiteres Wohnungsmobiliar und Menügestaltung. Neue OSM-Importbereiche Schöneberg, Friedrichshain, Tegel. Zwei neue Aufnahmequellen und zwei Importwiederholungen, nur nach Lizenzprüfung. Keine Original-Fahrerdisplay-Firmware, keine vermessenen Modelle, kein vollwertiger Reifen- oder Mehrkörper-Simulator, keine physische iPad-Prüfung.

0.8.9a: M43-Lizenz auf CC0 laut Dateiseite korrigiert (zusätzliche Attribution), Rücksicht ohne zweimaligen Wechsel der Canvas-Auflösung, zusätzliche Fenstergeometrie in der freien Straßenszene und Browsertest für tatsächlich gerenderte Spiegelpixel.

## 0.9.0 – Fahrzeugauswahl
Baureihe im Spielstart nach Linie und Rolle filterbar; ICE 3 (8 Wagen, ca. 200 m) und ICE 4 (12 Wagen, 346 m) als vereinfachte Zugverbände mit zwei Endwagen und Mittelwagen. Referenz: https://www.deutschebahn.com/de/technische_innovationen_ice4-6876798 und https://www.deutschebahn.com/de/ice4_technische_daten-6876756. Außenkamera angepasst, Gebäude nach gematchter Streckenposition und ergänzende fiktive Bebauung in Datenlücken. Touch-Navigation ohne überlagernden Fußbereich, adaptive Geometrie- und Schattenbudgets. Zwei wechselweise gerenderte Spiegel in der freien Busfahrt und baureihenabhängige Displaytitel. Zwei CC0-Audioquellen optional. Keine vermessenen Modelle, keine zusätzlichen Fototexturen oder vollständige Spiegelreflexion, kein physischer iPad-Test.

0.9.0a: verlängertes Gleisbett, Oberleitung und Boden unter dem gesamten ICE-Zugverband, Fernkamera-Sichtweite und Renderer-Wiederherstellung bei Spiegelproblemen.

## 0.9.1 – Fahrzeugstudio
Dreh- und zoombare WebGL-Fahrzeugvorschau (Einzelwagen bei Zügen), Lackierungs- und Türvorschau, Modellmaße aller 26 Profile, wiederverwendeter Canvas-Kontext. Mehr Bahnsteigausstattung, Drehgestelldetails, Straßenmaterialien und Nahvegetation. Bus-Freifahrt mit vereinfachter Kollisionsschadensanzeige; Linienverbrauch reduziert Tank-/Akkubestand, Versorgung am bisherigen Serviceplatz. Drei zusätzliche OSM-Bereiche entlang ICE-Teststrecke (Hauptbahnhof, Gesundbrunnen, Südkreuz), vier CC0-Aufnahmequellen, echte S-Bahn-Tür-/Abfahrtsereignisse optional bei Berliner Originalton. Keine neuen Hersteller-CAD-Modelle, keine komplette 1:1-Stadt, keine neuen Foto- oder Funkaufnahmen, kein physischer iPad-Test. Schaden und Verbrauch noch nicht durchgängig in allen Modi gekoppelt.

0.9.1a: einheitliche Modellmaße für Vorschau und detaillierte Spielmodelle, Wagenabstand angepasst, begrenzte Fensterdetails, zusätzlicher Himmel in Straßenfreifahrt, Tank-/Akku-Leerzustand verhindert Linienbus-Antrieb, synchronisierte Serviceanzeige und zusätzliche Szenengeometrie-Prüfung aller sechs Fahrzeugkategorien in drei Kameras.

## 0.9.2 – Realismus
20 baureihenabhängige Schienenfahrzeug-Pultgeometrien, analog/hybrid/digital, separate Zugkraft- und Bremsbedienflächen im ICE, neue Frontgeometrie, S-Bahn-Farbflächen, ICE-Seitenband, zusätzliche Zugverbände, starre Wagenkästen auf OSM-Kurven, verlängerte Bahnsteige und vereinfachte untere Hauptbahnhofshalle, bessere Fassadenmaterialien und Dämmerung. Referenzen und Grenzen: REALISMUS-092.md. Keine TSW-Assets und keine Original-Firmware. Physik der Zugkraft/Bremse bleibt gemeinsame Simulation; keine garantierte FPS-Zahl auf dem iPad.

0.9.2a: innere Stirnflächen segmentierter langer Quader entfallen, starre Wagenkästen zusätzlich auf angenäherten Geokurven, Untergeschossszene Hauptbahnhof mit eigener Beleuchtung und Betonwänden, WebGL-Screenshotprüfungen für alle 20 Schienenfahrzeug-Pulte in Chromium und WebKit, Außenansichten und Hauptbahnhof. Die Screenshotdateien werden als GitHub-Actions-Artefakt gespeichert.

0.9.2b: Referenzfotos ausgewertet; helles gekrümmtes ICE-Pult mit vier/fünf Anzeigemodulen, gesonderte Windschutzscheiben, Stahlblau BR481 und blaue BR483-Konsole, Talent 2 mit drei Anzeigen, helles F-Pult. Räumlich indexierte OSM-Nebenstraßen/Nebengleise für Schienenansicht mit Asphalt, Gehwegen und Gleisdetails. Keine fremden Assets kopiert; siehe REALISMUS-092.md.

0.9.2c: Nach Prüfung der tatsächlichen WebGL-Bilder wurden Instrumente und Schalter verkleinert und tiefer in das Pult integriert, Schriftüberlagerungen verringert, die Fahrerperspektive zurückgesetzt und die Zug-Nahaufnahme angepasst. In ausreichend kartierten Stadtbereichen entfallen fiktive Gebäudereihen; die Screenshotprüfung lädt die OSM-Daten vor dem Rendern. Weiterhin vereinfachte 3D-Modelle, nicht fotorealistisch.

## 0.9.3 – Sichtqualität
Sichtprüfung 0.9.2c: OSM-Gebäude verdeckten Außenkameras. Korridorprüfung entlang des gematchten Gleisverlaufs blendet konfliktierende Gebäudegrundrisse im Schienenmodus aus (nicht als Geodatenänderung); Außenkamera an transformierten Wagenkästen ausgerichtet, prüft sichtbehindernde Gebäude und rückt heran/hoch. Zusätzliche Stationsausstattung, Unterboden-/Dachdetails und modellierte Stromabnehmer bei geeigneten Fahrzeugkategorien. Automatisierte Pixelprüfung der Zugfarben zusätzlich zur bisherigen Screenshot-Prüfung. Vereinfachte Geometrie, keine vermessene Infrastruktur.

0.9.3a: ICE 3 anhand der Pultansicht im TSW3-Handbuch (S. 25) weiter angenähert: Funk links, mittlere getrennte Geschwindigkeits- und Zugkraftanzeigen, Türbedienung und Wischer rechts, gekrümmte Instrumentenblende. Analoge Skalen für ältere Baureihen. Gesundbrunnen und Südkreuz differenzierte Dachkonstruktionen, U Gesundbrunnen türkisfarbene Fliesen. Referenzen: https://support.dovetailgames.com/hc/en-us/articles/28572761020562-Manuals-for-Train-Sim-World-Games ; https://www.schuessler-plan.de/de/projekte/bahnhof-gesundbrunnen-berlin.html ; https://www.baunetz.de/meldungen/Meldungen-Berliner_Bahnhof_-Suedkreuz-_in_Betrieb_genommen_23916.html ; https://denkmaldatenbank.berlin.de/daobj.php?obj_dok_nr=09030345 . Keine fremden Assets, weiterhin angenäherte Geometrie.

0.9.3b: Fensterrahmen und dunkle Fensterflächen, zusätzliche Faltenbalg-/Kupplungsdetails, ICE-Frontfarbband, modellierte Lüftungsöffnungen und Kabinenleisten. Stromabnehmer nur an ausgewählten Wagen des ICE-Spielzugverbands statt an jedem detaillierten Wagen. Optimierte Korridorprüfung. Eigene geometrische Annäherung, keine originalen Herstellerdaten.

0.9.3c: Nach Sichtkontrolle der 0.9.3a-Bilder wurden dunkle, reflexionsfähige Frontscheiben direkt in die Außenhaut integriert, ICE-Nasen mit zusätzlichen Querschnitten modelliert, Scheinwerfer eingefasst und die Nahkamera unter die Oberleitung verlegt. Bäume in hoher Qualität erhalten feinere Rundungen. Weiterhin vereinfachte, selbst modellierte Fahrzeuge.

## 0.9.4 – Grafikengine
WebGL1-kompatibler, PBR-orientierter Metallic/Roughness-Lichtpfad mit GGX-Mikrofacetten, Schlick-Fresnel, approximierter hemisphärischer Umgebung, linearem Licht und Gammaausgabe. 11 Materialklassen, uPbr-Abschaltung und niedrige Qualität mit einfacherer Beleuchtung, weichere gefilterte Sonnenschatten mit stabilisierter Position, prozedurales Schotterbett, Schienenbefestigungen, flache Geländemodulation, feinere Räder und Drehgestelldetails, Bahnsteigfugen und taktile Streifen. Referenz: https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html und https://support.dovetailgames.com/hc/en-us/articles/28572764655122-Train-Sim-World-Settings-Explained . Kein HDR-Environment-Cubemap, keine Raytracing-Reflexionen, keine originalen Hersteller-CAD-Modelle oder vermessenen Höhenmodelle, kein vollständiger Engine-Wechsel. PBR-Parameter angenähert; keine TSW-Assets.

0.9.4a: überlappende Pultoberflächen entfernt, neue vektorbasierte Geschwindigkeitsziffern und eigene Routendarstellung/Funk-/Statusanzeigen, PBR-Shader bei niedriger Qualität wirklich übersprungen; Gelände in kartierten Gebieten unter Straßenniveau begrenzt. Browserprüfung verlangt aktiven PBR-Shader für alle 20 Führerstände und vergleicht Legacy, PBR, Schatten, Regen und Nachtbilder. Geometrie und Betriebsanzeigen weiterhin angenäherte Nachbildung, keine Original-Firmware.
