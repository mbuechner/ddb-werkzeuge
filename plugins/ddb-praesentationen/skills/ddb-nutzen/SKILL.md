---
name: ddb-nutzen
description: Einstieg für Mitarbeitende der Deutschen Digitalen Bibliothek. Recherchiere und entwirf Antworten auf Publikums- und Serviceanfragen zu Digitalisaten, Reproduktionen, Datenkorrekturen und Portalzugang. Untersuche Bestände, erstelle Statistiken und bereite redaktionelle Inhalte oder Präsentationen vor.
---

# Mit der Deutschen Digitalen Bibliothek arbeiten

Richte das Ergebnis am Auftrag aus. „Finde …“ führt zu einer belegten Auswahl, „Wie viele …?“ zu einer Zahl mit Zähleinheit und „Was zeigt diese Quelle?“ zu einer Antwort am konkreten Nachweis. Ein angegebener Portal-Link oder eine Kennung ist ein guter Ausgangspunkt für eine Einzelprüfung.

## Im DDB-Team arbeiten

Ordne die Kürzel in Aufträgen ihren Portalen zu: `apd` steht für Archivportal-D, `ccc` für Sammlungsgut aus kolonialen Kontexten und `zpd` für das Deutsche Zeitungsportal. Verwende für API-Abfragen die [Indexnamen und Bestandsfilter des jeweiligen Portals](../ddb-iiif-bilder/knowledge/api-search.md).

Für Wochen-, Gremien-, Tätigkeits- und Statistikberichte nutze [DDB-Berichte erstellen](../ddb-berichte/SKILL.md). Belege sämtliche Berichtsaussagen mit Daten der DDB-API. Servicefragen wie „Wie wird meine Einrichtung Datenpartner?“ gehören in eine eigene Antwort auf einen entsprechenden Auftrag. Auch einzelne Portalstatistiken beziehen ihre Zahlen ausschließlich aus der DDB-API.

- **Publikums- und Serviceanfragen beantworten.** Nutze die [Anleitung für die Auskunft](knowledge/publikumsanfragen.md). Recherchiere bis zur gesuchten Ausgabe, Datei oder zuständigen Stelle und liefere einen Antwortentwurf in der Sprache der Anfrage. Bei einer bereits beantworteten Nachricht bearbeite das noch offene Anliegen.
- **Daten auswerten.** Führe die Abfrage für aktuelle Werte selbst aus. Nenne Index, Abfrage und Filter, Zähleinheit, Auswertungsregel, Abrufstand und gegebenenfalls Messzeitraum. Für historische Werte verwende einen nachweislich damals erstellten Originalabzug der DDB-API oder API-Daten, die die Messgröße für den fraglichen Zeitraum ausdrücklich abbilden. Vergleiche nur gleich definierte Werte. Fehlt der API-Nachweis, lasse die Zahl weg. Bereite das Ergebnis je nach Auftrag als Antwort, Tabelle oder CSV-Datei auf.
- **Für das Hauptportal recherchieren und schreiben.** Liefere je nach Auftrag Objektvorschläge, einen Teaser oder einen ausformulierten Textentwurf für die Zielgruppe. Zu den Vorschlägen gehören Originaltitel in unverändertem Wortlaut, Einrichtung, Portal-Link und eine kurze Begründung der redaktionellen Auswahl. Ordne Sachbehauptungen ihren Belegen zu und halte eigene Einordnung erkennbar. Vor der Übernahme eines Mediums die konkrete Abbildung, Credits, Rechteangaben und die Auswahl der Redaktion prüfen.

Stelle Entwürfe der zuständigen Person zur weiteren Bearbeitung bereit. Für Versand oder Veröffentlichung im CMS ist ein eigener ausdrücklicher Auftrag erforderlich.

## Recherchieren

Nutze die [Fachanleitung für DDB-Recherche und Medien](../ddb-iiif-bilder/SKILL.md) für Indexwahl, Abfragen, Rechte und Nachweise. Wähle die Vertiefung passend zur Frage.

| Anliegen | Ergebnis |
| --- | --- |
| Objekte finden, eine Person identifizieren, den Zusammenhang einer Archivalie erschließen | Gib passende Nachweise mit Originaltitel oder Namen, Einrichtung und direktem Link an. Begründe die Auswahl anhand der Fundstelle. [Suchindizes und Verknüpfungen](../ddb-iiif-bilder/knowledge/api-search.md) |
| Bilder oder andere Medien zur Nachnutzung finden | Zeige Kandidaten mit Vorschau, soweit verfügbar, und dem Rechtehinweis des konkreten Mediums. Nutze die vom Nutzer akzeptierten Medien und Rechtebedingungen für die Auswahl. |
| Historische Zeitungen untersuchen | Unterscheide Titel, Ausgabe und Seite. Verlinke die untersuchte Einheit. Prüfe für eine konkrete Seite den Scan und die Verfügbarkeit von OCR. [Zeitungsmedien](../ddb-iiif-bilder/knowledge/newspaper-media.md) · [Erscheinungsorte und GND](../ddb-iiif-bilder/knowledge/zeitungsorte.md) |
| Bestände oder Datenpartner vergleichen | Bei regionalen Zahlen zählt der Sitz des Datenpartners. Für Zeitungsberichte bezeichnet `last_update` die Bearbeitung einer Ausgabe. Der [Berichts-Skill](../ddb-berichte/SKILL.md) gruppiert die Ausgaben nach Tag und Zeitungstitel. [Bundesländer](../ddb-iiif-bilder/knowledge/bundeslaender.md) · [Aktualisierungen](../ddb-iiif-bilder/knowledge/bestandsupdates.md) |

Beantworte die Recherche im Chat, etwa als kurze Antwort, kommentierte Trefferliste oder Vergleichstabelle. Liefere Dateien, wenn der Auftrag einen Export oder einen Download umfasst. Kennzeichne Lücken am konkreten Beleg. Stelle eine Rückfrage, wenn unterschiedliche fachliche Deutungen die Antwort wesentlich verändern.

## Eine Präsentation erstellen

Wünscht der Nutzer Folien oder einen Vortrag, übergib Thema, Zielgruppe und bereits geprüfte Quellen an [DDB-Präsentation erstellen](../ddb-praesentation/SKILL.md). Eine vereinbarte Medienauswahl gilt auch für diese Übergabe. Der Präsentations-Skill verbindet die Recherche mit der [Marp-Gestaltung und dem Export](../ddb-marp-gestalten/SKILL.md) und liefert für den Präsentationsauftrag Marp mit referenziertem Theme, PDF und bearbeitbare PowerPoint.
