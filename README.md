# Berlin Mobil – Die Simulation

Version 0.5 · Strecken, Fahrzeuge und Berufsrollen

[Browser-Version (GitHub Pages)](https://jasonnadler99-collab.github.io/Berlin-Mobil/)

Öffne index.html im Browser. Keine externen Bibliotheken oder API-Schlüssel erforderlich.

## Enthalten
- Acht Berufsrollen, sechs Verkehrsmittel, acht vereinfachte Testlinien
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
