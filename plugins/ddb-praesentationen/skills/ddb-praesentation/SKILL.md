---
name: ddb-praesentation
description: DDB-Vorträge von der Idee bis zur Datei. Use when creating a complete DDB presentation. Verbindet Recherche und Gestaltung zu Marp, PDF und bearbeitbarer PowerPoint.
metadata:
  author: DDB-Werkzeuge
  tags: [ddb, praesentation, marp]
---

# DDB-Präsentation erstellen

## Purpose – Vom Thema zur Präsentation

Erstelle einen DDB-Vortrag für einen konkreten Anlass. Die Standardlieferung umfasst **Marp mit referenziertem Theme, PDF und bearbeitbare PPTX**. Für eine reine Recherchefrage führt der [allgemeine DDB-Einstieg](../ddb-nutzen/SKILL.md) direkt zur gewünschten Auskunft.

Ein Beispielauftrag mit einer offenen Medienentscheidung:

```text
Stelle das Zeitungsportal in zehn Minuten einer Bibliotheksrunde vor.
Zeige mir zuerst drei mögliche Titelseiten mit ihren Lizenzen.
Verwende meine Auswahl und liefere den Vortrag als Marp, PDF und PowerPoint.
```

## Prerequisites – Angaben und Werkzeuge

Nutze Thema, Zielgruppe, Sprache, Dauer und gewünschte Ausgabe aus dem Auftrag. Frage nur nach Angaben, deren Fehlen das Ergebnis wesentlich verändert; nenne ansonsten sinnvolle Annahmen. Verwende vorhandene Inhalte und explizite Vorgaben des Nutzers.

Prüfe für neue DDB-Inhalte den Zugriff auf die DDB-API und für die Ausgabe einen beschreibbaren Ordner. Die verlinkten Fachanleitungen sind Teil des Plug-ins. Die [Exportanleitung](../ddb-marp-gestalten/SKILL.md) nennt Laufzeit, Browser und mitzuliefernde Dateien.

## Ablauf und Übergaben

Für Berichtsfolien gilt [DDB-Berichte erstellen](../ddb-berichte/SKILL.md) für die gesamte Gliederung bis zur letzten Folie. Übernimm aus Beispielpräsentationen das Layout. Fülle jede Folie mit Ergebnissen der ausgeführten DDB-API-Abfragen oder deren methodischer Einordnung.

Ermittle Statistiken zur DDB und ihren Portalen ausschließlich aus der DDB-API. Führe für aktuelle Werte die Abfrage selbst aus. Für historische Werte nutze einen nachweislich damals erstellten Originalabzug der DDB-API oder API-Daten, die den damaligen Wert ausdrücklich abbilden. Übergib Abfrage mit Filtern, Zählregel, Abrufstand und gegebenenfalls Messzeitraum. Fehlt der API-Nachweis, entfällt die Zahl.

1. Entwickle eine zum Anlass passende Gliederung mit klaren Aussagen pro Folie. Kennzeichne recherchierte Fakten, Beispiele und Annahmen unterscheidbar. Prüfe Kontaktdaten aus dem Beispieldeck vor der Übernahme.
2. Für die Recherche zu DDB-Objekten, Zeitungen, Personen, Einrichtungen oder Portal-Kennzahlen lies [ddb-iiif-bilder](../ddb-iiif-bilder/SKILL.md). Übergib Thema, gewünschte Fakten und Motive, vorhandene Portal-Links sowie Medien- und Lizenzvorgaben. Für reine Faktenfolien genügen belegte Aussagen mit Quellen, Stand und etwaigen Unsicherheiten. Werden Medien benötigt und fehlen Auswahlvorgaben, lasse den Nutzer anhand einer Kandidatenliste wählen, bevor sie übernommen werden. Das Medienergebnis sind ausgewählte lokale Dateien und `sources.json` einschließlich seiner Auswahl. Vorhandene Medien mit vollständigen Nachweisen und Nutzungsangaben kannst du übernehmen.
3. Lies [ddb-marp-gestalten](../ddb-marp-gestalten/SKILL.md). Ordne das gewünschte Portal seinem Theme zu. Das Hauptportal verwendet `ddb-rot`, DDBpro verwendet `ddb-pro`. Für die Kürzel `apd`, `ccc` und `zpd` verwende entsprechend `ddb-gruen`, `ddb-aqua` und `ddb-blau`. Übergib Theme, Gliederung, Aussagen mit Belegen, Bilddateien und `sources.json` für die bearbeitbaren Folien.
4. Prüfe das Ergebnis: Aussagen belegt, Originaltitel in Quellen und Folien unverändert, Objektinhalte nicht verfälscht und gegebenenfalls einordnende Hinweise klar vom Original getrennt. Verwendete Medien entsprechen der Auswahl und den Lizenzvorgaben des Nutzers, vorhandene Nutzungsbedingungen und offene Rechtefragen sind dokumentiert, Portal-Links anklickbar, Bilder nicht unbeabsichtigt beschnitten, Text und Nachweise lesbar. Wenn Export und Bildansicht verfügbar sind, rendere alle Folien, prüfe sie visuell und korrigiere Überläufe. Behaupte keine Sichtprüfung, wenn du nur Markdown oder HTML erzeugen konntest.

## Übergaben für Karten und Statistikfolien

Bei einer Karte zum Zeitungsportal die Titel mit ihren Erscheinungsorten verknüpfen. Zur Karte gehören die räumliche und zeitliche Auswahl, die Zahl der Titel mit nutzbarem Punkt und der Abrufstand. Titel mit mehreren Orten können auf mehreren Punkten erscheinen. Als Nachweis pro Titel den Link ins Zeitungsportal und pro Ort den Normdatensatz mitgeben. [Erscheinungsorte und Entity Facts](../ddb-iiif-bilder/knowledge/zeitungsorte.md)

Für regionale Faktenfolien übergib Bundesland, registrierte Einrichtungen, tatsächlich liefernde Datenpartner und deren Objektzuordnungen samt Abrufstand und Quellen. Beschrifte die Folie beispielsweise mit „Beiträge von Datenpartnern mit Sitz in Sachsen“. Bei einem Ländervergleich passen die Zahl der Organisationen und die Zahl der Objektzuordnungen auf getrennte Skalen. [Bundeslandauswertung und Zählregeln](../ddb-iiif-bilder/knowledge/bundeslaender.md)

Bei einem Wochenrückblick übergib Zeitraum, Objektzahl, beteiligte Datenpartner und konkrete Abfragen. Im Zeitungsportal-Bericht zählt die DDB-API die im Zeitraum zuletzt bearbeiteten Ausgaben. Zeige die zugehörigen Titel mit Portallink und ZDB-ID in einer gemeinsamen Rubrik. Erläutere auf der Folie, warum der Bearbeitungstag einer Ausgabe offenlässt, ob ihr Titel neu aufgenommen oder geändert wurde. Verlinke die API-Nachweise in einer unnummerierten Quellenzeile am Folienende. Benenne die Bezugsgröße jedes Links in den Worten der Folie. [Berichts-Skill](../ddb-berichte/SKILL.md) · [Aktualisierungen ermitteln](../ddb-iiif-bilder/knowledge/bestandsupdates.md)

## Lieferung

Lege neue Dateien im vereinbarten Ausgabeordner an; ändere nicht die installierte Plug-in-Kopie. Liefere `presentation.md` mit dem gewählten Theme-Namen im Frontmatter, die passende separat referenzierte CSS-Datei, `.marprc.yml` und VS-Code-Einstellungen, verwendete Medien unter `assets/`, `sources.json`, **`presentation.pdf` und `presentation.pptx`**. HTML ist eine optionale Zusatzlieferung. CSS nicht in den Markdown-Quelltext einkopieren. PDF und PPTX sind eigenständig; Marp benötigt die mitgelieferten Bilder und das registrierte Theme.

Nutze für PowerPoint den im Gestaltungsskill beschriebenen DDB-Helfer. Die PPTX muss native, bearbeitbare Textfelder, Tabellen und Formen, separate Bilder, eingebettete Inter-Schriften und aktive Quellenlinks enthalten. Zusammengehörige Texte und Listen sind als gemeinsame Textfelder mit gemischter Formatierung und automatischem Umbruch bearbeitbar; keine automatische Rückübertragung von PowerPoint nach Marp versprechen. Ein Export aus Folienbildern erfüllt die Standardlieferung nicht. Wichtige URLs zusätzlich in den Sprechernotizen dokumentieren.

Stelle die tatsächlich erzeugten Marp-, PDF- und PPTX-Dateien als anklickbare Downloads beziehungsweise Dateianhänge des Hosts bereit. Biete zusätzlich ein ZIP mit Markdown, Theme, Konfiguration, Bildern und Quellen an, damit der Nutzer die Marp-Präsentation vollständig weiterbearbeiten kann. Prüfe, dass jeder Download auf eine vorhandene Datei zeigt.

## Limitations – Grenzen der Lieferung

Wenn der Host keine Downloads unterstützt, nenne den konkreten lokalen Ablageort. Bezeichne die Lieferung erst als vollständig, wenn alle angeforderten Formate vorliegen.

Die Gestaltungsgrundlage ist im Plug-in enthalten. Private Original-Styleguides aus dem lokalen Projektordner `references/` werden weder benötigt noch kopiert. Der Auftrag zum Erstellen einer Präsentation umfasst keine Veröffentlichung und keinen Git-Push.

## Troubleshooting – Fehler eingrenzen

- **Im PDF ist das Foto sichtbar, im Marp-Download fehlt es.** Entpacke das Quellen-ZIP in einen neuen Ordner. Prüfe den relativen Bildpfad aus dem Markdown und die zugehörige Datei unter `assets/`. Ergänze das fehlende Bild aus der bestätigten Auswahl und packe das ZIP erneut.
- **Der PPTX-Helfer meldet `Error: Chrome oder Edge wird benötigt.`** Prüfe den Browserpfad nach der [Exportanleitung](../ddb-marp-gestalten/SKILL.md) und wiederhole den fehlgeschlagenen Export. Bleibt der Browser auf dem Host unerreichbar, liefere die erzeugten Dateien und nenne das fehlende Format sowie den Befehl zum Nachholen.
