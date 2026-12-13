# Referenzen und Grenzen – 0.9.2

Ziel: sichtbare und funktionale Annäherung an moderne Führerstandssimulatoren, nicht Kopie von Train Sim World. Keine fremden Texturen, Modelle, Handbuchgrafiken oder Software übernommen.

## Öffentlich belegte Referenzen
- S-Bahn Berlin BR 480: https://sbahn.berlin/das-unternehmen/fahrzeugpark/baureihe-480/ – kantige Front, Führerstände an beiden Viertelzugenden.
- S-Bahn Berlin BR 481: https://sbahn.berlin/das-unternehmen/fahrzeugpark/baureihe-481/ – stahlblaue Konsole im Gegensatz zum Ocker der BR 480; 481/482 Viertelzugbildung.
- BR 483/484: https://sbahn.berlin/das-unternehmen/fahrzeugpark/die-neue-s-bahn/ – digital modernisierte Bedienung, 36,8/73,6 m Zuglänge und 3,14 m Breite.
- ICE 3 Bedienkonzept: https://support.dovetailgames.com/hc/en-us/articles/28572761020562-Manuals-for-Train-Sim-World-Games und https://support.dovetailgames.com/hc/en-us/articles/28572792326290-Kassel-W%C3%BCrzburg-Gameplay-Guide – getrennte Zugkraft/Bremsbedienung, Mehrfunktionsanzeigen. Keine Simulator-Assets übernommen.
- ICE 4: https://www.deutschebahn.com/de/ICE-4-7033056 – 12-teilige 346 m Ausführung und Führerraum-Referenz.
- BVG U-Bahn-Fuhrpark: https://www.bvg.de/de/unternehmen/nachhaltige-mobilitaet/flotte/u-bahn – Baureihenübersicht, keine vollständigen Pultmaße.
- Berliner Hauptbahnhof: https://www.deutschebahn.com/de/presse/presse-regional/pr-berlin-de/hintergrund/Berlin-Hauptbahnhof-Markantes-Eingangstor-zur-Stadt-8860186 – getrennte Stadtbahn-Glashalle und Nord-Süd-Ebene; Fernverkehr-Teststrecke erhält eine vereinfachte untere Bahnhofshalle, nicht die oberirdische Stadtbahnhalle.

## Modellierungsstatus
Alle 20 vorhandenen Schienenfahrzeugbaureihen haben explizite Geometrieparameter für Pult, Anzeigen, Hebel, Front und Fenster. Die konkreten Instrumentpositionen, Maße, Funktionalität und Innenverkleidungen sind Annäherungen, auch für die referenzierten Baureihen. U-Bahn, Straßenbahn und Regionalverkehr benötigen weitere frei lizenzierte maßstäbliche Referenzen. Die ICE-Brems-/Zugkraftbedienflächen nutzen das bestehende sichere Fahr-/Bremsmodell, keine nachgebildete Originalsoftware. Zugbildungen außer ICE und den genannten S-Bahn-Abmessungen sind Spielkonfigurationen, keine Echtzeit-Flotten- oder Zugbildungsdaten. Umgebung und Bahnhöfe bleiben prozedural und geografisch angenähert.

0.9.2a: Der unterirdische Abschnitt ist ein vereinfachtes, anhand des Haltepunkts ausgelöstes Szenenmodell. Ausdehnung und Tunnelverlauf sind keine vermessenen Daten. Renderer-Screenshots werden in Chromium erzeugt, beide Browser prüfen alle Pulte.
