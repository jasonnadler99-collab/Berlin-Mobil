# Berlin Mobil – Die Simulation

Version 0.2 · Grundfunktionen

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
Perspektivische Canvas-2D-Darstellung, keine echte 3D-Engine. Testdaten statt amtlicher Fahrpläne, keine vollständigen Linien oder Originalfahrzeugmodelle. Berufsrollen und Apps sind unterschiedlich detailliert, einige Funktionen noch Platzhalter. Kein Online-Multiplayer, keine vollständige Unterstützung für Lenkräder und Pedale. Ein lokaler Spielstand pro Browser; Backup empfohlen. Admin verändert den aktiven Spielstand. Keine echte Berufsqualifikation oder Verbindung zu Verkehrsunternehmen.

## Ausbauziele
Modulare 3D-Welt im Maßstab 1:1, vollständige Berliner und Brandenburger Netze, realistische Fahrzeuge, vertiefte Berufssysteme, private Online-Spielräume.

## Änderungen in 0.2
- Unterschiedliche Fahrzeugphysik und Wettereinfluss auf Bremswege.
- Generierte Soll-/Ist-Fahrpläne, Bremsweghinweise und Pünktlichkeitsbonus.
- Türsperre, Signalsperre und erneutes Anfahren verpasster Halte.
- Geordnete Dienstaufgaben, Tutorialabschluss und Spielstandvalidierung.
- Neustart und Rollen-/Linienwechsel nur im Stillstand nach dem Fahrgastwechsel.
- 21 simulierte JavaScript-Funktionsprüfungen erfolgreich (kein vollständiger Browser- oder Gerätetest).
