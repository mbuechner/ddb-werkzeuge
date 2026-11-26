# DDB Marp-Startpaket

Ein nahezu leerer Start, fünf ausgearbeitete Beispielpräsentationen und fünf PowerPoint-Vorlagen. Die Themes: **ddb-rot** (DDB), **ddb-blau** (Zeitungsportal), **ddb-pro** (DDBpro), **ddb-gruen** (Archivportal-D), **ddb-aqua** (koloniale Kontexte).

Unter `powerpoint/` liegt je Theme eine eigenständige POTX-Datei. Jede enthält eine leere Inhaltsfolie mit echten Platzhaltern und alle 38 DDB-Layouts. Zum Arbeiten in PowerPoint genügt die gewählte POTX-Datei.

## Start in VS Code

1. Das ZIP vollständig in einen neuen Ordner entpacken, einschließlich `.vscode` und `.marprc.yml`.
2. Diesen Ordner in VS Code öffnen und die Erweiterung **Marp for VS Code** installieren, falls sie fehlt.
3. `presentation.md` öffnen, Titel und Untertitel ersetzen und die erste Inhaltsfolie ausfüllen.
4. Die Marp-Vorschau öffnen. Über **Marp: Export Slide Deck** als PDF exportieren. Für die bearbeitbare PowerPoint den unten beschriebenen DDB-Helfer im Terminal verwenden.

Für Blau in `presentation.md` den Eintrag auf `theme: ddb-blau` ändern. Die Layouts bleiben gleich; Farben und Wort-Bild-Marke wechseln. Alle fünf CSS-Dateien sind bereits registriert.

Die Startvorlage enthält zwei nahezu leere Folien und benötigt keine Fotos. Schrift und Logos sind direkt in `themes/ddb-rot.css` enthalten. Diese eine Datei genügt, um das Theme auch in einem anderen Projekt zu verwenden.

Auch `theme: ddb-pro`, `theme: ddb-gruen` und `theme: ddb-aqua` lassen sich direkt auswählen. Die drei weiteren Beispiele liegen in `examples/ddbpro/`, `examples/apd/` und `examples/ccc/`. Die Fotos im Aqua-Beispiel stehen unter **CC BY-NC-SA 4.0** und sind nur nichtkommerziell nutzbar.

## Weitere Folien

Die [Beispielpräsentation](../examples/ddb/beispiel.md) stellt die DDB und ihre Bedeutung auf 28 Folien vor. Sie vereint Text, Listen mit Hierarchien, Bilder, zwei Spalten, Schaubilder, Tabellen und Akzentfolien. Gewünschte Folien mit ihrer `<!-- _class: … -->`-Anweisung kopieren. Bilder liegen unter `examples/assets/`. Beim Kopieren einer Bildfolie in `presentation.md` den Bildpfad auf `examples/assets/...` ändern. Die Bildnachweise mitkopieren.

Die [Layout-Anleitung](layouts.md) beschreibt die Klassen und den empfohlenen Textumfang. [Einbindung in andere Projekte und über eine zentrale URL](einbinden.md) erklärt die Wiederverwendung.

Der [Wochenbericht für alle Portale](../examples/wochenbericht/bericht.pdf) zeigt denselben Berichtszeitraum als zweiseitiges PDF und als [bearbeitbare Präsentation](../examples/wochenbericht/folien.pptx). Daneben liegen die [Marp-Quelle](../examples/wochenbericht/folien.md) und die [Kennzahlen mit API-Quellen](../examples/wochenbericht/kennzahlen.csv).

Die [Zeitungsportal-Präsentation](../examples/zpd/zpd.md) zeigt 19 Folien mit `ddb-blau`: Recherchewege, zwei native Tabellen und ein Schaubild. Die vier verwendeten Bilddateien und ihr Quellenmanifest liegen unter `examples/assets/` und sind im Paket enthalten.

## Ohne VS Code: Marp CLI und beliebiger Editor

`presentation.md` mit einem beliebigen Texteditor bearbeiten. Mit Node.js ab 22.12 und npm im entpackten Ordner die Vorschau starten:

```sh
npm ci
npm run marp -- presentation.md --preview
```

Die Vorschau aktualisiert sich beim Speichern. Für die Vorschau, PDF und PPTX wird ein installierter Chrome-, Chromium- oder Edge-Browser benötigt. Vorschau mit `Strg+C` beenden. PDF und PPTX exportieren:

```sh
npm run marp -- presentation.md --pdf -o presentation.pdf
npm run pptx -- presentation.md --theme themes/ddb-rot.css --output presentation.pptx
```

Für den Beispielvortrag mit lokalen Fotos:

```sh
npm run marp -- examples/ddb/beispiel.md --allow-local-files --pdf -o beispiel.pdf
npm run pptx -- examples/ddb/beispiel.md --theme themes/ddb-rot.css --output beispiel.pptx
```

Die mitgelieferte `.marprc.yml` registriert alle fünf Themes und aktiviert HTML. Der DDB-PPTX-Helfer und seine festgelegten Abhängigkeiten sind enthalten. `npm ci` ist nur einmal nötig; spätere Exporte mit lokalen Medien funktionieren offline. Bei einem direkten HTML-Export der Beispielpräsentation müssen die Bilder zusammen mit der HTML-Datei weitergegeben werden. Die bildfreie Startvorlage ist auch als einzelne HTML-Datei nutzbar.

`presentation.md` bleibt die bearbeitbare Marp-Datei mit separat referenziertem Theme. PDF und PPTX sind eigenständige Ausgaben. Die DDB-PPTX enthält bearbeitbare Textfelder, native Tabellen, Formen, einzelne Bilder, eingebettete Inter-Schriften und aktive Quellenlinks. Details zu Textblöcken, Tabellen und Weiterbearbeitung stehen in der [PowerPoint-Anleitung](powerpoint.md). Änderungen in PowerPoint werden nicht ins Markdown zurückübertragen.

Jede erzeugte PPTX enthält außerdem einen DDB-Folienmaster mit 38 wiederverwendbaren Layouts. In PowerPoint **Start → Neue Folie** aufklappen, **DDB · Basis · …**, **DDB · Bilder · …** oder eine andere Gruppe wählen und die Platzhalter ausfüllen. Die großen Textflächen haben vorbereitete Listenebenen und automatische Einpassung bei Überlauf. Unter **Ansicht → Folienmaster** die gemeinsame Gestaltung anpassen. Exportierte Marp-Texte bleiben freie Textfelder; neue Folien verwenden zusammenhängende Platzhalter.

Alternativ zur ZIP-Datei kann nach der Veröffentlichung auch nur die zentrale CSS-Datei verwendet werden. Die [Einbindungsanleitung](einbinden.md) dokumentiert die URL-Registrierung in VS Code und den direkten Download für die CLI. Ein Klon des Template-Projekts ist für beide Varianten nicht nötig.

## Gestaltung und Rechte

Die Vorlage orientiert sich am DDB-Online-Styleguide von cosmoblonde, Dezember 2021. Sie ist ein Gestaltungsentwurf und keine offizielle DDB-Freigabe. Die DDB-Logos bleiben Markenmaterial der Deutschen Digitalen Bibliothek. Für Inter liegt die SIL Open Font License in `LICENSE-Inter.txt` bei und ist zusätzlich in die CSS-Datei aufgenommen.

Die sechs Bilder im roten Beispiel sind laut den DDB-Bilddaten mit Public Domain Mark 1.0 ausgezeichnet. Alle direkten Objektlinks, Downloadadressen und Rechteangaben stehen in `examples/assets/sources.json` und auf den Bildfolien. Das blaue Beispiel ergänzt vier Motive: drei mit Public Domain Mark 1.0 sowie die beschnittene Druckereiaufnahme unter CC BY-SA 4.0. Nachweise und Auswahl stehen in `examples/assets/zpd-sources.json` und auf den Folien. Kennzahlen und Datumsangaben vor einem eigenen Vortrag aktualisieren.

Das blaue Beispiel exportieren:

```sh
npm run marp -- examples/zpd/zpd.md --allow-local-files --pdf -o zpd.pdf
npm run pptx -- examples/zpd/zpd.md --theme themes/ddb-blau.css --output zpd.pptx
```
