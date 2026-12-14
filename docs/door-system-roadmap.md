# Türsteuerung – spätere Spielphase

Stand: 14.12.2026. Nutzeranforderung für Berlin Mobil. **Nur Planung, keine Spielmechanik während der Grafikphase implementieren.**

## Gemeinsames Simulationsmodell

- Jede Fahrgasttür besitzt getrennte Zustände: verriegelt, freigegeben/geschlossen, öffnend, offen, schließend, gestört.
- Türfreigabe durch den Spieler im Führerstand seitenabhängig; Freigabe und zentraler Öffnungsbefehl sind getrennte Aktionen. Zentralöffnung nur für entsprechend belegte Fahrzeugvarianten.
- Türtaster innen und außen anklickbar, auf Touchscreens bedienbar. Öffnung nur auf freigegebener Bahnsteigseite bei sicherem Halt. Geschlossene freigegebene Türen können erneut geöffnet werden.
- Animierte Türflügel, baureihenspezifische Anzeigen und Töne, simulierte Fahrgastbewegung und Hinderniserkennung. Keine Abfahrt mit nicht sicher geschlossenen und verriegelten Fahrgasttüren.
- Notruf, Notbremse und Notentriegelung getrennt als spätere, rein virtuelle Szenariofunktionen planen; keine realen Kontakte oder Anleitungen zur Bedienung tatsächlicher Notfalleinrichtungen.

## BR 481/482

- Türöffner und separater Fahrgast-Schließtaster (auch bei längeren Halten/Winter); lokale Schließung ohne Aufhebung der Türfreigabe.
- Fahrer kann Türen zentral schließen und Freigabe beenden.
- Warnsignale nach Varianten-/Modernisierungsstand, genaue Zeiten und Tastergeometrie vor Implementierung anhand Referenzen verifizieren.

## BR 483/484

- Kein eigener Fahrgast-Schließtaster vorgesehen.
- Automatisches Schließen nach drei Sekunden ohne registrierte Bewegung im Türbereich, mit Warnsignal. Bei freigegebenen Türen erneute Öffnung möglich.
- Virtuelles Lichtgitter verhindert Schließung bei erkanntem Hindernis. Sicherheitssensorik und sichere Abfahrt als Spielregeln berücksichtigen.
- Öffnungswunsch vormerken; zusätzliche Türöffnungstaster im Wagen. Taster an der abgewandten Seite fordert die gegenüberliegende freigegebene Tür an.
- Grüne/rote LED-Streifen und charakteristische Türtöne passend zur Phase. Blauer Unterstützungstaster im Mehrzweckbereich verlängert Offenhaltezeit an der Zugspitze.
- BR 483 und BR 484 gleiche Grundlogik; einzelne Türen unabhängig.

## BVG H und weitere Fahrzeuge

Eigene Türprofile erst nach Prüfung der jeweiligen Baureihe; keine unbestätigten S-Bahn-Funktionen übernehmen.

## Abnahmetests für spätere Spielphase

- Freigabe ohne automatisches Öffnen, lokales Öffnen, Wiederschließen und Wiederöffnen.
- BR 481 lokaler Schließtaster; BR 483/484 automatischer Timer mit Bewegungserkennung.
- Keine Öffnung auf falscher Seite; BR 483/484 gegenüberliegende Tür korrekt adressieren.
- Warnsignale und Animationen passend; Abfahrt nur mit geschlossenen und verriegelten Türen.
- Bestehende Modelle und Grafikstil erhalten.

## Quellen

- https://sbahn.berlin/das-unternehmen/fahrzeugpark/baureihe-481/
- https://sbahn.berlin/das-unternehmen/fahrzeugpark/die-neue-s-bahn/
- https://sbahn.berlin/aktuelles/artikel/funktional-und-feinfuehlig-statt-einfach-nur-hart/
- https://sbahn.berlin/das-unternehmen/sicherheit-sauberkeit/sicherheit/nothilfemittel-im-zug/

Die Quellen bestätigen ausgewählte reale Merkmale. Zustandsmodell, Touch-Bedienung und Abnahmetests sind vorgeschlagene Spielarchitektur, keine technische Betriebsanweisung. Weitere Details vor Implementierung prüfen.
