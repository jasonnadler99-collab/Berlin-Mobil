# Berlin Mobil 2.0 – Streckennetzmodell (Schema 2)

## Zweck

`graphics/berlin-network.mjs` stellt eine gemeinsame, verkehrsmittelübergreifende Datenbasis für S-Bahn, U-Bahn, Straßenbahn und Bus bereit. Sie ist bewusst von Fahrzeugmodellen, Bahnhofsvisualisierung und Fahrplanlogik getrennt.

## Datenquellen

- Liniengeometrien und Stationspunkte: vorhandener OSM-Routenkatalog `assets/osm/city-tiles/routes.json` (Schema 1, ODbL-1.0).
- Bestehender S41-Detailabschnitt: `assets/osm/s41-gesundbrunnen.json`.
- Weitere bestehende Liniengeometrien: `assets/osm/sbahn.geojson`, `ubahn.geojson` und `tram.geojson`.
- Busse werden als Straßennetz modelliert. Ein Bus-Linienpfad wird nur als verfügbar gemeldet, wenn er im OSM-Routenkatalog vorliegt; es wird kein Ersatzpfad über eine andere Verkehrsart konstruiert.

Die Dateien bleiben im Repository und sind nicht Bestandteil des Codepakets. Fehlende Geometrie wird als `geometry-not-in-repository` ausgewiesen, nicht durch erfundene Koordinaten ersetzt.

## Kernkorridore

Die inkrementelle Startliste umfasst S41, S42, S7, U8, M5 und M27. `CORE_LINES` legt Netztyp, Priorität und Fahrzeugzuordnung fest. Ob eine Linie im aktuellen Datenstand tatsächlich fahrbar ist, entscheidet ausschließlich die vorhandene OSM-Geometrie.

## Modellstruktur

Ein aus `buildNetworkModel()` erzeugtes Modell enthält:

- `lines[]`: Linienkennung, Netztyp, Priorität, zugeordnete Fahrzeuge und Verfügbarkeitsstatus.
- `geometry`: OSM-Relation, Quellpfad, Koordinaten, Länge und drei LOD-Stufen.
- `stationSequence[]`: aus OSM-Haltepunkten auf die Liniengeometrie projizierte Stationsfolge und Position in Metern.
- `elevationProfile[]`: nur dann Höhenwerte, wenn die Quelle tatsächlich dritte Koordinatenwerte liefert; sonst leeres Array.
- `switches[]` und `signals[]`: nur aus expliziten OSM-Punktobjekten. Nicht bestätigte Graph-Verzweigungen werden separat als `topology-junction-candidate` geführt.
- `topology`: gemeinsame Knoten und Kanten der verfügbaren Kernlinien sowie Verzweigungskandidaten.
- `operationalFeatures`: explizit erkannte OSM-Signale und OSM-Weichen.

## Infrastrukturprofile

- S-Bahn: Regelspur 1435 mm, 750 V DC, seitliche Stromschiene.
- U-Bahn: Regelspur 1435 mm, 750 V DC, seitliche Stromschiene; Tunnel-, Hochbahn- und oberirdische Abschnitte sind als mögliche Umgebungen vorgesehen.
- Straßenbahn: Regelspur 1435 mm, 600 V DC, Oberleitung; straßenbündige und besondere Bahnkörper.
- Bus: Straßennetz, keine Schienen- oder Oberleitungsgeometrie.

Die Profile beschreiben die Simulations- und Visualisierungsgrundlage. Sie sind kein Ersatz für vermessene Bestandspläne oder betriebliche Signal-/Stromlaufpläne.

## Weichen, Signale und Höhen

Ein Knoten mit mindestens drei anschließenden Graphkanten wird als Verzweigungskandidat markiert. Er wird nicht automatisch als reale Weiche behandelt. Bestätigte Weichen und Signale benötigen explizite OSM-Objekte oder später ergänzte, geprüfte Bestandsdaten. Die im bestehenden Linienpreview erzeugten Festabstandssignale bleiben als Trainings-/Simulationssignale gekennzeichnet und werden nicht als reale Berliner Signalstandorte ausgegeben.

Höhenprofile werden übernommen, wenn die Geometriedaten sie tatsächlich enthalten. Das Modell erfindet keine Steigungen oder Tunnelhöhen.

## Performance

`buildTrackLods()` erzeugt High-, Medium- und Low-LOD-Polylinien mit Douglas-Peucker-Vereinfachung in Metern. Die bestehende Linienvorschau nutzt Instancing für Schienen, Schwellen, Stromschiene beziehungsweise Oberleitung und Tunnelbauteile. Die Instanzen werden nur im aktiven Streckenfenster aktualisiert.

## Anschluss an weitere Phasen

- Phase 3: Stationsknoten und `stationSequence` liefern Anker für Bahnsteige, Zugänge und Stationsobjekte.
- Phase 5: Linienrelation, Stationsfolge und kumulierte Streckenposition bilden die Grundlage für Fahrplanhalte und Szenarioziele.
- Phase 6: dasselbe Strecken-/Knotenmodell kann für Depot- und Testgleise verwendet werden.
- Phase 7: Streckenlänge, Fahrzeugtyp und Fahrzeugverbände können über gemeinsame Streckenreferenzen angebunden werden.
