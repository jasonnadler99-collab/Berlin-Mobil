# Berlin Mobil 2.0 Graphics Lab — Quellen und Status
- Three.js r180 (MIT), pinned CDN module: https://github.com/mrdoob/three.js/tree/r180 ; https://threejs.org/docs/pages/WebGLRenderer.html .
- Bestehende echte Poly Haven 2K/4K-Diffuse und 2K-Normalmaps, CC0; siehe ../assets/textures/CREDITS-081.json und ../assets/textures/hd/CREDITS.json.
- HDRI Bloem Train Track Cloudy: https://polyhaven.com/a/bloem_train_track_cloudy (CC0), externe 2K-HDR-Datei. Aufnahme nicht in Berlin; dient ausschließlich als Lichtumgebung und Hintergrund im Teststudio. Bei Netzwerkfehler neutraler Studio-Hintergrund.
- Neue Teststation: eigene vereinfachte Geometrie, keine vermessene Berliner Station. Schotter nutzt vorläufig eine Asphalt-Fototextur. Kein Fotorealismus-Nachweis.
- Berliner 3D-Mesh 2025: https://daten.berlin.de/datensaetze/3d-meshmodell-berlin ; OBJ mit Texturen, gesonderte Lizenzbedingungen. Noch nicht importiert.
- BR 481: https://3dmodels.org/3d-models/db-class-481-berlin-s-bahn-train/ ; BR 483/484: https://www.turbosquid.com/3d-models/3d-berlin-sbahn-station-iii-3d-model-2307075 ; hochwertige kommerzielle Kandidaten, keine Freigabe zur öffentlichen Weitergabe nachgewiesen. Nicht importiert und nicht gekauft.
- Detaillierter DSB Vectron von Darren Wilden: https://dwinnovation.dk/dsb/docs/vectron/README.html (CC BY-NC 4.0, kein Berliner Fahrzeug; nicht Teil des Projekts). Nur Referenz für Asset-Qualität.
- Lokaler GLB-Import: keine Übertragung auf Server. Nur Dateien mit passenden Nutzungsrechten verwenden. Alte Modelle werden nicht geladen. Keine Fahrmechanik. Originale Fahrzeuge/Führerstände und Stadtmesh fehlen.

## Materialpaket 2.0a
- https://polyhaven.com/a/gravel_stones (Amal Kumar, CC0)
- https://polyhaven.com/a/concrete_pavement_02 (CC0)
- https://polyhaven.com/a/sparse_grass (Amal Kumar, CC0)
Die JPEG-Maps (Diffuse 2K/4K, Normal/Roughness 2K) und HDRI werden durch `scripts/import-graphics-lab.cjs` mit Dateitypprüfung und SHA-256-Manifest lokal gespiegelt; bis dahin versucht die neue Szene den direkten Download, ohne eine falsche Erfolgsmeldung. Das Gelände ist keine vermessene Berlin-Topografie. Das offizielle Berlin-Mesh wurde nicht importiert: die verlinkte Lizenzseite meldet Wartungsarbeiten.

## 2.1 – Renderpipeline und Stadtimport
- GTAO/EffectComposer/OutputPass: Three.js r180, MIT. Optional; direkter WebGL-Fallback. Screenshot nutzt dieselbe Pipeline.
- Lokaler GLB-Stadt-/Bahnhofsimport: blendet die vereinfachte Testszene aus; Geometrie bleibt maßstabsgetreu, wird nur ins lokale Koordinatensystem verschoben. Keine Berliner Stadtdatei mitgeliefert.
- Optionale CC0-Vegetation: https://polyhaven.com/a/pine_tree_01 und https://polyhaven.com/a/shrub_03; Live-API https://polyhaven.com/our-api, sichtbarer Quellenhinweis, Download- und Dreiecksbudget. Nur bei erfolgreichem Modellimport sichtbar; keine Ersatzobjekte. Nicht vermessen, keine Aussage über Berliner Baumstandorte.
- Offizielles Berlin-Mesh: https://download-berlin3d.virtualcitymap.de/ ; Nutzungsbedingungen müssen vor einer öffentlichen Weitergabe geklärt werden. Kommerzielle Fahrzeugmodelle nicht erworben oder veröffentlicht.

## 2.2 – Texturierte Stadtkacheln
- Amtlicher Datensatz: https://daten.berlin.de/datensaetze/3d-meshmodell-berlin ; Luftbildflug 2025, OBJ mit Texturen. Anbieter: Berlin Partner für Wirtschaft und Technologie GmbH. Lizenz auf Open Data als other-closed bezeichnet; keine öffentliche Weiterverbreitung ohne Klärung. Downloadportal meldet am 14.12.2026 Wartungsarbeiten.
- Lokaler OBJ/MTL-Import ohne Upload, mehrere Kacheln in einem gemeinsamen Koordinatensystem, Z-/Y-Höhenachse, Verschiebung großer Weltkoordinaten vor Float32-Geometrie-Erstellung. Fehlende Texturen führen zu einem sichtbaren Fehler; keine Ersatzgebäude. Gleichnamige Dateien müssen vor Import getrennt werden. 240 MB / 4 Mio. Dreiecke sind Obergrenzen, nicht eine iPad-Leistungsgarantie.

## 2.3 – Fahrzeugprüfung und Nachtbeleuchtung
- Importierte Fahrzeuggeometrie und PBR-Materialien bleiben erhalten. Kameras werden an die Modellabmessungen angepasst; Vorder-/Rückseite sind geometrische Z-Enden, keine automatische Führerstanderkennung. Materialdiagnose zählt Meshes, Dreiecke, PBR-Materialien, transparente Materialien und Texturauflösungen, ohne Fotorealismus zu behaupten.
- Nachtmodus: eigene generische Bahnsteigbeleuchtung, keine vermessene Berliner Lichtanlage; Tages-HDRI bleibt stark reduziert als Reflexionsumgebung. Keine neuen Berliner Fahrzeuge mitgeliefert. Weitere Modellkandidaten (nicht importiert): https://www.veb-verkehr.de/ (Loksim3D, projektspezifische Freigaben ungeklärt), https://www.turbosquid.com/3d-models/3d-berlin-sbahn-train-exterior-model-1963868 (kommerziell).
