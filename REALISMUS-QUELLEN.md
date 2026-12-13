# Berlin Mobil – Realismus: Quellen und Abnahmekriterien

Stand 13.12.2026. Die folgenden Links sind recherchierte Quellen, keine bereits importierten Assets.

## Bildreferenzen und Materialien
- [BVG Flexity Außenansichten](https://commons.wikimedia.org/wiki/Category:Bombardier_Flexity_Berlin_of_BVG)
- [Flexity Innenansichten](https://commons.wikimedia.org/wiki/Category:Tram_interiors_of_Bombardier_Flexity_Berlin_of_BVG)
- [BVG Betriebshof Lichtenberg, Fahrzeugübersicht](https://commons.wikimedia.org/wiki/File:BVG-Stra%C3%9Fenbahn-Fahrzeuge_(2009).jpg)
- [Straßenbahnen am Alexanderplatz](https://commons.wikimedia.org/wiki/Category:Trams_at_Alexanderplatz)
- [Poly Haven: Asphalt](https://polyhaven.com/a/asphalt_01), [Beton](https://polyhaven.com/a/concrete), [Stahlblech](https://polyhaven.com/a/rusty_metal_sheet) – CC0 gemäß [Lizenz](https://polyhaven.com/license).

Wikimedia-Dateilizenzen, Urheber, Attribution und mögliche Share-Alike-Bedingungen vor Übernahme je Datei prüfen. Fotos zunächst als Modellierungsreferenz verwenden, nicht als pauschal frei verfügbare Texturen behandeln. Fahrzeugmarken und Logos separat prüfen.

## Geodaten
- [VBB GTFS](https://unternehmen.vbb.de/digitale-services/datensaetze/) – Haltestellen, Fahrplandaten, Linienverläufe je nach Feed; keine vollständige Gleisinfrastruktur.
- [OSM Berlin](https://daten.berlin.de/datensaetze/openstreetmap-daten-f-r-berlin), [Lizenz](https://www.openstreetmap.org/copyright) – Gleise, Weichen soweit vorhanden, Straßen und Wege; ODbL beachten, Attribution und Datenherkunft dokumentieren.
- [Offizielle Berliner LoD2-Gebäude](https://daten.berlin.de/datensaetze/3d-gebaudemodelle-im-level-of-detail-2-lod-2-3c7c49af) – Gebäudegeometrie, keine vollständigen Innenräume.
- [3D-Meshmodell Berlin](https://daten.berlin.de/datensaetze/3d-meshmodell-berlin) – Lizenz, Umfang und Performance prüfen.

Keine dieser externen Texturen oder Geodaten wurde in Version 0.7.2 importiert. Der aktuelle Renderer bleibt prozedural. Die Zielarchitektur soll einen gemeinsamen befahrbaren Graphen und daraus abgeleitete sichtbare Gleise verwenden; reale Trassen dürfen nicht als fertig ausgegeben werden, solange sie angenähert sind.

## Abnahme 0.7.2
- Scheiben: getrennte Geometrie, transparente zweite Renderpassage, keine geschlossene Fläche vor Fahrerauge.
- Fahransicht nach Depotübernahme zurücksetzen; Führerstand nicht mit Streckenkrümmung verformen.
- Gleise: kleinere geometrische Segmente, zweites Tramgleis, Depotübergang.
- Fahrzeugprüfung: Heck, Seitenwand/Türen, Front an drei tatsächlichen Interaktionsorten; keine Fernprüfung und keine doppelte Wertung.
- Automatische Prüfungen: Geometrie aller 6 Fahrzeugtypen × 3 Kameras; simulierte WebGL-Aufrufe derselben Kombinationen; 4 Depot-Ablaufprüfungen. Kein echter Safari-/GPU-Test.
- Offen: Fahrzeugmaße/Modelle nach Vorbild, echte Texturen, LOD/Streaming, reale Strecken und Bahnhöfe, physische Türen und Werkstattaktionen, Aufgaben aller Rollen, vollständig befahrbare Depotausfahrt, reale Steuerungs-/Multitouch-Tests.
