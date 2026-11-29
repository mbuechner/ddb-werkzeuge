---
name: ddb-nutzen
description: DDB-Auskunft und Portalredaktion. Use when answering service requests or preparing editorial content. Liefert belegte Antworten und Objektvorschläge.
metadata:
  author: DDB-Werkzeuge
  tags: [ddb, auskunft, portalredaktion]
---

# Mit der Deutschen Digitalen Bibliothek arbeiten

## Purpose – Auskunft und Redaktion

Richte das Ergebnis am Auftrag aus. „Finde …“ führt zu einer belegten Auswahl, „Wie viele …?“ zu einer Zahl mit Zähleinheit und „Was zeigt diese Quelle?“ zu einer Antwort am konkreten Nachweis.

```text
Wir planen einen Beitrag über Arbeitstiere. Finde drei unterschiedliche
DDB-Objekte. Gib je Objekt Originaltitel, Einrichtung, Portal-Link und
einen Satz dazu an, welche Geschichte sich an diesem Fund erzählen lässt.
```

## Prerequisites – Einstieg in die Recherche

Beginne bei einer Einzelanfrage mit dem mitgegebenen Portal-Link oder der Kennung. Fehlt beides, nutze vorhandene bibliografische Angaben wie Titel, Jahr, Ort oder Signatur. Für aktuelle Treffer und Kennzahlen brauchst du Zugriff auf die öffentliche DDB-API v2. Die hier verwendeten Leseabfragen sind ohne API-Schlüssel zugänglich. Verwende in öffentlichen Suchabfragen nur die für die Recherche nötigen Angaben.

## Im DDB-Team arbeiten

Ordne die Kürzel in Aufträgen ihren Portalen zu: `apd` steht für Archivportal-D, `ccc` für Sammlungsgut aus kolonialen Kontexten und `zpd` für das Deutsche Zeitungsportal. Verwende für API-Abfragen die [Indexnamen und Bestandsfilter des jeweiligen Portals](../ddb-iiif-bilder/knowledge/api-search.md).

Für Wochen-, Gremien-, Tätigkeits- und Statistikberichte nutze [DDB-Berichte erstellen](../ddb-berichte/SKILL.md). Belege sämtliche Berichtsaussagen mit Daten der DDB-API. Servicefragen wie „Wie wird meine Einrichtung Datenpartner?“ gehören in eine eigene Antwort auf einen entsprechenden Auftrag. Auch einzelne Portalstatistiken beziehen ihre Zahlen ausschließlich aus der DDB-API.

- **Publikums- und Serviceanfragen beantworten.** Nutze die [Anleitung für die Auskunft](knowledge/publikumsanfragen.md). Recherchiere bis zur gesuchten Ausgabe, Datei oder zuständigen Stelle und liefere einen Antwortentwurf in der Sprache der Anfrage. Bei einer bereits beantworteten Nachricht bearbeite das noch offene Anliegen.
- **Daten auswerten.** Führe die Abfrage für aktuelle Werte selbst aus. Nenne Index, Abfrage und Filter, Zähleinheit, Auswertungsregel, Abrufstand und gegebenenfalls Messzeitraum. Für historische Werte verwende einen nachweislich damals erstellten Originalabzug der DDB-API oder API-Daten, die die Messgröße für den fraglichen Zeitraum ausdrücklich abbilden. Vergleiche nur gleich definierte Werte. Fehlt der API-Nachweis, lasse die Zahl weg. Bereite das Ergebnis je nach Auftrag als Antwort, Tabelle oder CSV-Datei auf.
- **Für das Hauptportal recherchieren und schreiben.** Liefere je nach Auftrag Objektvorschläge, einen Teaser oder einen ausformulierten Textentwurf für die Zielgruppe. Zu den Vorschlägen gehören Originaltitel in unverändertem Wortlaut, Einrichtung, Portal-Link und eine kurze Begründung der redaktionellen Auswahl. Ordne Sachbehauptungen ihren Belegen zu und halte eigene Einordnung erkennbar. Vor der Übernahme eines Mediums die konkrete Abbildung, Credits, Rechteangaben und die Auswahl der Redaktion prüfen.

## Limitations – Reichweite der Auskunft

Stelle Entwürfe der zuständigen Person zur weiteren Bearbeitung bereit. Für Versand oder Veröffentlichung im CMS ist ein eigener ausdrücklicher Auftrag erforderlich. Ein Objektnachweis belegt für sich weder die verfügbare Druckauflösung noch die Erlaubnis zur Nachnutzung. Kläre beide Fragen am konkreten Digitalisat, falls sie für das Anliegen relevant sind.

## Recherchieren

Nutze die [Fachanleitung für DDB-Recherche und Medien](../ddb-iiif-bilder/SKILL.md) für Indexwahl, Abfragen, Rechte und Nachweise. Wähle die Vertiefung passend zur Frage.

| Anliegen | Ergebnis |
| --- | --- |
| Objekte finden, eine Person identifizieren, den Zusammenhang einer Archivalie erschließen | Gib passende Nachweise mit Originaltitel oder Namen, Einrichtung und direktem Link an. Begründe die Auswahl anhand der Fundstelle. [Suchindizes und Verknüpfungen](../ddb-iiif-bilder/knowledge/api-search.md) |
| Bilder oder andere Medien zur Nachnutzung finden | Zeige Kandidaten mit Vorschau, soweit verfügbar, und dem Rechtehinweis des konkreten Mediums. Nutze die vom Nutzer akzeptierten Medien und Rechtebedingungen für die Auswahl. |
| Historische Zeitungen untersuchen | Unterscheide Titel, Ausgabe und Seite. Verlinke die untersuchte Einheit. Prüfe für eine konkrete Seite den Scan und die Verfügbarkeit von OCR. [Zeitungsmedien](../ddb-iiif-bilder/knowledge/newspaper-media.md) · [Erscheinungsorte und GND](../ddb-iiif-bilder/knowledge/zeitungsorte.md) |
| Bestände oder Datenpartner vergleichen | Bei regionalen Zahlen zählt der Sitz des Datenpartners. Für Zeitungsberichte bezeichnet `last_update` die Bearbeitung einer Ausgabe. Der [Berichts-Skill](../ddb-berichte/SKILL.md) gruppiert die Ausgaben nach Tag und Zeitungstitel. [Bundesländer](../ddb-iiif-bilder/knowledge/bundeslaender.md) · [Aktualisierungen](../ddb-iiif-bilder/knowledge/bestandsupdates.md) |

Beantworte die Recherche im Chat, etwa als kurze Antwort, kommentierte Trefferliste oder Vergleichstabelle. Liefere Dateien, wenn der Auftrag einen Export oder einen Download umfasst.

## Troubleshooting – fehlende oder mehrdeutige Nachweise

- Führt ein Objektlink zu `404 Not Found`, suche anhand der bibliografischen Angaben nach dem Stück. Gleiche Einrichtung und weitere Merkmale ab, bevor du einen Ersatzlink angibst. Ein ähnlicher Titel allein belegt die Identität nicht.
- Meldet die API `500 Internal Server Error`, prüfe dieselbe Abfrage erneut. Bleibt sie unerreichbar, benenne den offenen Teil der Auskunft. Ein fehlgeschlagener Abruf belegt weder null Treffer noch die Löschung eines Objekts.
- Passen mehrere Ausgaben oder Objekte, frage gezielt nach einem unterscheidenden Merkmal, etwa Erscheinungstag oder Signatur. Beantworte bereits belegte Teile der Anfrage.

## Eine Präsentation erstellen

Wünscht der Nutzer Folien oder einen Vortrag, übergib Thema, Zielgruppe und bereits geprüfte Quellen an [DDB-Präsentation erstellen](../ddb-praesentation/SKILL.md). Eine vereinbarte Medienauswahl gilt auch für diese Übergabe. Der Präsentations-Skill verbindet die Recherche mit der [Marp-Gestaltung und dem Export](../ddb-marp-gestalten/SKILL.md) und liefert für den Präsentationsauftrag Marp mit referenziertem Theme, PDF und bearbeitbare PowerPoint.
