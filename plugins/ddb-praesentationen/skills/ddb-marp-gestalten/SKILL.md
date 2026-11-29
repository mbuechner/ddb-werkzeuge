---
name: ddb-marp-gestalten
description: DDB-Marp-Folien gestalten und exportieren. Use when applying a DDB theme or editing slides. Prüft Layout, PDF und bearbeitbare PowerPoint.
metadata:
  author: DDB-Werkzeuge
  tags: [marp, foliengestaltung, powerpoint]
---

# DDB-Marp gestalten

## Purpose – DDB-Folien gestalten und exportieren

Setze eine Gliederung oder ein vorhandenes Marp-Deck im Design des gewünschten DDB-Portals um. Liefere das Markdown mit seinem Theme, eine PDF für die Ansicht und eine PowerPoint-Datei, in der sich Texte, Bilder und Tabellen einzeln bearbeiten lassen.

## Prerequisites – Theme und Exportumgebung

Arbeite in einem eigenen Ausgabeordner. Für die Exporte brauchst du Node.js ab 22.12, npm und Chrome, Chromium oder Edge. Markendateien, Beispiele und Exporthelfer sind im Plug-in enthalten.

Lies die [Layoutanleitung](../../assets/docs/layouts.md) und die [Gestaltungsgrundlage](../../assets/docs/gestaltung-und-quellen.md). Der Online-Styleguide hat Vorrang; seine Umsetzung ist im Theme enthalten. Wähle passend zur Marke: [ddb-rot](../../assets/marp/ddb-rot.css) für DDB, [ddb-blau](../../assets/marp/ddb-blau.css) für Zeitungsportal, [ddb-pro](../../assets/marp/ddb-pro.css) für DDBpro, [ddb-gruen](../../assets/marp/ddb-gruen.css) für Archivportal-D oder [ddb-aqua](../../assets/marp/ddb-aqua.css) für Sammlungsgut aus kolonialen Kontexten, sofern der Nutzer nichts anderes vorgibt. Kopiere die passende CSS in den Ausgabeordner. Alle Themes teilen Layouts; nur Farben und Logo wechseln. Das [Zeitungsportal-Beispiel](../../assets/examples/zpd/zpd.md) zeigt Blau. Lade die fast 1 MB große CSS mit eingebetteten Schriften und Logos nicht vollständig als Prompttext.

Beginne mit [start.md](../../assets/examples/start/start.md). Für komplexe Layouts übernimm die passenden HTML-Hüllen und Leerzeilen aus [beispiel.md](../../assets/examples/ddb/beispiel.md). Diese Dateien und ihre Ressourcen sind mitgeliefert; ein Klon des Theme-Projekts und dessen privater Ordner `references/` sind nicht nötig.

Die [gemeinsame Beispielpräsentation](../../assets/examples/ddb/beispiel.md) enthält auch die normalen Arbeitsfolien: `text`, `liste`, `nummeriert`, `text-bild`, `bild-text-basis`, `bild-gross`, `zwei-inhalte`, `zwei-listen`, `kompakt` und `diagramm`. Die Inhaltsfläche reicht bei Text bis 1152 × 416 px. Logo, Überschrift, Bildnachweise und Fußzeile nicht überdecken. Die Klassen und HTML-Hüllen aus der Vorlage übernehmen. Listen möglichst auf drei Ebenen begrenzen. Marp verkleinert lange Texte nicht automatisch; bei Überlauf aufteilen. Neue PowerPoint-Layoutfolien verwenden große Platzhalter mit Einpassung und neun vorbereiteten Textebenen; die ersten drei sind für Vorträge empfohlen. Das exportierte Netzwerkdiagramm besteht aus Formen und Texten; neue Folien aus dem Diagrammlayout bieten einen echten Office-Diagrammplatzhalter.

## Folien erstellen

Gestalte Berichte ausschließlich aus den übergebenen DDB-API-Ergebnissen. Als Abschluss eignet sich etwa eine Aufschlüsselung der bearbeiteten Objekte nach Datenpartner. Enthält die Vorlage eine Teilnahme- oder Kontaktfolie, lasse sie im Bericht weg.

- Setze `marp: true`, den gewählten Theme-Namen in `theme:`, `size: 16:9` und die Sprache im Frontmatter. Eine CSS-URL gehört nicht in `theme:`. Trenne Folien mit `---` und wähle Klassen mit `<!-- _class: ... -->`.
- Nutze die vorhandenen Layouts passend zum Inhalt: `titel`, `inhalt`, `ueberblick`, `abschnitt`, `bild-text`, `vollbild`, `kennzahlen`, `vergleich`, `prozess`, `zitat`, `tabelle`, `text`, `statement`, `schluss`, `quellen`. Varianten und Umfang stehen in der Layoutanleitung.
- Bewahre Inter, Originalmarke, Signet, Farben, Proportionen und Freiräume. Teile übervolle Inhalte auf; verkleinere nicht pauschal die Schrift und verwende die gewählte vorhandene Variante.
- Gestalte eine klare Folge aus Aussagen, Bildern und Vertiefungen. Große Bilder nur bei passender Auflösung und Motivlage; `bild-text` zeigt das ganze Bild, `vollbild` beschneidet es. Die Klassenauswahl allein ersetzt keine Sichtprüfung.
- Kopiere die vom Nutzer gewählten oder nach seinen Kriterien ausgewählten Bilder unter `assets/` neben die Präsentation. Übernimm aus `sources.json` sichtbare Credits, Lizenzlinks und direkte Portalnachweise in `div.quelle` und den Quellenanhang. Kennzeichne Ausschnitte. Medienwahl und Lizenzbedingungen stehen in `selection` und `rights`; verändere sie nicht eigenmächtig. Bei offenen Entscheidungen verwende vorerst Platzhalter. Erfinde keine Objekt-IDs, Rechteangaben oder fehlenden Quellen.
- Übernimm Objekttitel aus `sources.json.title` (Solr-Originalwerte) im Originalwortlaut auf die Folien; nicht kürzen, modernisieren oder umformulieren. Für das konkrete Digitalisat `mediaTitle` verwenden: Originalangabe aus `/binaries`, sonst dokumentierter Fallback auf den Objekttitel. Abweichende Objekt- und Medientitel klar zuordnen; bei identischem Fallback ist keine doppelte Beschriftung nötig. Mehrwertige Titel nicht automatisch auf den ersten reduzieren oder zusammenziehen; eine ungeklärte Auswahl am konkreten Objekt klären. Für lange Titel mehr Platz, passenden Umbruch oder eine zusätzliche Folie vorsehen. Eigene Vortragsüberschriften ersetzen keinen Originaltitel. Kritische Inhalte bei Bedarf mit einem klar getrennten, einordnenden Hinweis begleiten; Original und Kommentar sichtbar auseinanderhalten. Objektinhalte nicht verfälschen.
- Für ausgewählte Audio-, Video- oder 3D-Medien im PDF eine passende, ebenfalls nachgewiesene Vorschau beziehungsweise eine beschriftete Verknüpfung zum Objekt verwenden. Gib gewünschte Originalmedien gegebenenfalls separat mit. Versprich keine Wiedergabe oder interaktive 3D-Ansicht innerhalb des Marp-PDFs; den gewünschten Umgang mit solchen Medien bei Bedarf mit dem Nutzer klären.
- DDB- und Portalstatistiken auf Folien und in Diagrammen müssen aus der DDB-API stammen. Übernimm aktuelle Werte aus einer für den Auftrag ausgeführten Abfrage. Historische Werte brauchen einen nachweislich damals erstellten Originalabzug der DDB-API oder API-Daten, die den damaligen Wert ausdrücklich abbilden. Setze die Zahl mit Einheit und Zeitbezug als normalen Text ohne Fußnotenzeichen. Am unteren Rand derselben Folie stehen anklickbare Quellen in der Lesereihenfolge der Werte. Jeder Link benennt seine Bezugsgröße, etwa „Zeitungstitel mit durchsuchbaren Ausgaben“. Für Quoten belege Zähler und Nenner. Bei mehreren Links darf die Quellenzeile auf zwei gut lesbare Zeilen umbrechen. Dokumentiere Zählregel und Abrufstand. Fehlt der API-Nachweis, entfällt die Zahl.
- Eigene Vortragstexte und Kontaktdaten einsetzen. Platzhalter aus den Vorlagen entfernen. Für Titel, Kapitel und Schluss bei Bedarf `_paginate: false` und `_footer: ''` setzen.

## Export ohne das Theme-Projekt

Die folgenden Beispiele zeigen Rot. Für andere Marken in Dateipfaden, Konfiguration und Exportbefehlen `ddb-rot` durch den gewählten Theme-Namen ersetzen. Theme-Name und CSS müssen zusammenpassen.

Arbeite im **Ausgabeordner** mit `presentation.md`, dem separat referenzierten `ddb-rot.css`, `assets/` und `sources.json`. Das Markdown enthält `theme: ddb-rot`, keine inline kopierte Theme-CSS. Liefere eine `.marprc.yml` mit:

```yaml
themeSet: ./ddb-rot.css
html: true
```

Für VS Code außerdem `.vscode/settings.json` mit `markdown.marp.themes: ["./ddb-rot.css"]` und `markdown.marp.html: "all"` liefern; vorhandene Einstellungen ergänzen und erhalten. Damit ist das Theme in beiden Umgebungen tatsächlich registriert. Für zentrale Nutzung kann die VS-Code-Themereferenz auf `https://mbuechner.github.io/ddb-werkzeuge/ddb-rot.css` zeigen. CLI-Exporte verwenden die lokale CSS-Kopie desselben Standes. Eine URL allein in `theme:` funktioniert nicht.

**Immer Marp, PDF und bearbeitbare PPTX erstellen**, sofern der Nutzer nicht ausdrücklich weniger verlangt. Für beide Exporte den vollständigen Ordner `../../assets/export/` relativ zu dieser Skill-Datei nach `export/` im Ausgabeordner kopieren. Seine [Paketdefinition](../../assets/export/package.json) und Sperrdatei legen die geprüften Abhängigkeiten fest. Die folgenden Befehle im Ausgabeordner ausführen. Die Marp-Pfade sind relativ zum Unterordner `export/`.

```sh
npm ci --prefix export
npm --prefix export run marp -- ../presentation.md --no-config-file --theme ../ddb-rot.css --html --allow-local-files --pdf -o ../presentation.pdf
node export/scripts/export-pptx.mjs presentation.md --theme ./ddb-rot.css --output presentation.pptx
```

`--html` aktiviert die DDB-Layouts. Nutze `--allow-local-files` nur für die zugehörigen, geprüften Bilder. Übernimm keine fremden HTML-Skripte oder externen Hintergrunddienste in Folien. [VS Code und andere Marp-Umgebungen](../../assets/docs/einbinden.md)

Der Helfer erzeugt echte Textfelder, Linien, Farbflächen und Verläufe aus dem Marp-Layout. Fotos sind einzelne Bildobjekte; wiederkehrende Markenbestandteile liegen überwiegend im Master und den Layouts. Jede PPTX enthält einen DDB-Folienmaster mit 38 wiederverwendbaren Layouts und nativen Text-, Bild- beziehungsweise Tabellenplatzhaltern. Neue Folien lassen sich über **Start → Neue Folie → DDB · …** einfügen. Inter wird vollständig eingebettet. Quellenlinks bleiben anklickbar, Kommentare werden als Sprechernotizen übernommen. Zusammengehörige Absätze, Listen und Spalten stehen in gemeinsamen Textfeldern mit unterschiedlich formatierten Textabschnitten und automatischem Umbruch; exportierte Markdown-Tabellen sind native Office-Tabellen mit bearbeitbaren Zellen, Zeilen und Spalten. Formatierung und Links innerhalb der Zellen bleiben erhalten. Verbundene HTML-Zellen vor dem Export aufteilen; keine Tabellen aus einzelnen Textformen nachbauen. Neue Layoutfolien verwenden zusammenhängende Platzhalter. Ein Layoutwechsel formatiert exportierte Marp-Textfelder nicht automatisch neu. Änderungen in PowerPoint werden nicht ins Markdown zurückgeführt. [PowerPoint-Anleitung](../../assets/docs/powerpoint.md).

## Limitations – Layouttreue und Bearbeitbarkeit

Marps gewöhnlicher `--pptx`-Export und der VS-Code-Export liefern Folienbilder. Mit `--pptx-editable` können im DDB-Theme Layoutfehler entstehen. Verwende für die bearbeitbare Datei den DDB-Helfer. Er unterstützt die vorgesehenen DDB-Layouts. Prüfe zusätzliche HTML- oder CSS-Effekte am Export, bevor du sie im ganzen Deck verwendest.

## Troubleshooting – Exportfehler beheben

| Meldung oder Symptom | Nächster Schritt |
| --- | --- |
| `Error: Chrome oder Edge wird benötigt.` | Setze `CHROME_PATH` auf die ausführbare Datei des installierten Browsers und starte den PPTX-Export erneut. |
| Die PowerPoint-Tabelle meldet verbundene Zellen oder unterschiedlich viele Zellen pro Zeile. | Löse `rowspan` und `colspan` im Quelltext auf. Prüfe jede Zeile auf die Spaltenzahl der Kopfzeile und exportiere erneut. |
| Das PDF zeigt das falsche Logo oder die Standardschrift. | Gleiche den Theme-Namen im Frontmatter mit der ausgewählten CSS-Datei und dem Pfad im Exportbefehl ab. Rendere erneut und vergleiche die Titelfolie mit dem Markenbeispiel. |

## Prüfen und liefern

Auf einer Folie zu Bestandsänderungen benenne die betrachtete Größe. Für Zeitungen lautet sie beispielsweise **„Zuletzt bearbeitete Ausgaben“**. Gliedere nach Tag und verlinke die zugehörigen Zeitungstitel mit ZDB-ID. Ein Satz auf der Folie erläutert, dass der Bearbeitungszeitpunkt einer Ausgabe den Vorgang am Titel offenlässt. Für eine Aufschlüsselung nach Medientypen gilt dieselbe Auswahl von Zeitraum, Paket und Partner wie für den gezeigten Gesamtwert. [Berichts-Skill](../ddb-berichte/SKILL.md) · [Zählregeln](../ddb-iiif-bilder/knowledge/bestandsupdates.md)

Rendere die PDF und sieh jede Folie an, wenn Bildansicht verfügbar ist. Prüfe Überläufe, Logoabstände, Textkontrast, Bildausschnitte, Quellenpositionen und Links. Vergleiche Objekttitel mit den Originalangaben; prüfe die Trennung von Original und einordnenden Hinweisen. Kontrolliere bei PPTX Folienzahl und -reihenfolge, native Textfelder und Tabellen, getrennte Bildobjekte, eingebettete Schriften, aktive Quellenlinks, Sprechernotizen sowie den DDB-Master und seine 38 Layouts; öffne die Datei nach Möglichkeit in einem kompatiblen Viewer. Exportfehler beheben, bevor die Lieferung als vollständig bezeichnet wird. Ohne Browser oder Ausführungsmöglichkeiten liefere den bearbeitbaren Vortrag samt Theme, Bildern und Exportanleitung und benenne jeden fehlenden PDF-/PPTX-Export ausdrücklich.

Gib `presentation.md`, `presentation.pdf` und `presentation.pptx` als anklickbare Dateien oder Anhänge mit den benötigten Begleitdateien aus. Ergänze ein ZIP mit der vollständigen bearbeitbaren Marp-Quelle, Theme, Konfiguration, Medien und Quellenmanifest. Prüfe, dass Downloadlinks auf vorhandene Dateien zeigen. PDF und PPTX sind eigenständig; Markdown und optionales HTML brauchen ihre lokalen Bilddateien. Theme und Schriftlizenz sind im CSS enthalten. Ändere keine Plug-in-Dateien und veröffentliche nichts im Rahmen des Exports.

## Markenvarianten

Kombiniere `titel`, `abschnitt`, `statement` oder `schluss` mit `positiv` (farbige Bildmarke auf Weiß) oder `negativ` (weiße Bildmarke auf Verlauf). Für Fototitel die bisherigen Bildlayouts nutzen. Die Textzone der Negativvarianten ist für Kontrast bewusst dunkel.

Weitere Beispiele: [DDBpro](../../assets/examples/ddbpro/ddbpro.md), [Archivportal-D](../../assets/examples/apd/apd.md), [koloniale Kontexte](../../assets/examples/ccc/ccc.md). Die beiden Fotos im Aqua-Beispiel haben **CC BY-NC-SA 4.0**; ihre frühere Auswahl gilt nicht als Zustimmung eines neuen Nutzers. Seine Medien- und Lizenzentscheidung abwarten. Bei kolonialen Kontexten Herkunftsangaben und Lücken genau belegen, Beobachtung von Deutung trennen und keine Erwerbungsgeschichte erfinden.

Bei DDBpro den Schwerpunkt auf Datenpartner und B2B-Kommunikation legen: technische und organisatorische Zusammenarbeit, Datenlieferung, Metadaten, Qualität und Schnittstellen. Konkrete Formate, APIs und Abläufe aktuell belegen; vereinfachte Schaubilder als solche kennzeichnen.

Für vier Kennzahlen die Klasse `fakten` mit dem `fakten-raster` aus der Layoutanleitung verwenden. Quelle, Bezugsgröße und Stand sichtbar angeben und gerundete Werte kennzeichnen. Registrierte Einrichtungen, Datenpartner, Objekte und Digitalisate sind unterschiedliche Größen. DDBpro beschreibt das DDB-Netzwerk.

Für Oberflächen-Demos die Klasse `demo` verwenden: breite Aufnahme links, drei kurze Erläuterungen rechts, Quelle und Aufnahmedatum darunter. Aktuelle öffentliche Ansichten bevorzugen; veraltete Screenshots nicht als heutige Funktion oder Bestandszahl darstellen. Private Referenzdateien nicht in Ausgaben oder Pakete kopieren. Oberfläche als Bild belassen, Erläuterungen als native Textformen exportieren; Screenshots nicht mit einer unbelegten CC-Lizenz versehen.
