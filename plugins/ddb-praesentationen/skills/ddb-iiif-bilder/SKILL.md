---
name: ddb-iiif-bilder
description: DDB-Recherche und Medienabruf. Use when finding cultural objects, newspaper scans or OCR. Liefert Digitalisate mit Originaltitel, Portalnachweis und Rechten.
metadata:
  author: DDB-Werkzeuge
  tags: [ddb, recherche, iiif, zeitungsportal]
---

# DDB recherchieren und Digitalisate nachnutzen

## Purpose – Rechercheergebnis

Beginne mit dem gewünschten Ergebnis. Für eine Themenrecherche liefere passende Objekte mit Originaltitel, Einrichtung und Portal-Link. Für eine Kennzahl liefere Wert, Zähleinheit, Abrufstand und die ausführbare Abfrage. Soll jemand eine Datei nutzen, prüfe zusätzlich das konkrete Medium und seinen Rechtehinweis.

## Prerequisites – Zugang und Werkzeuge

Die öffentlichen Lese-Endpunkte der DDB-API v2 lassen sich ohne API-Key per HTTPS abfragen. Die folgenden Aufrufe verwenden den Skill-Ordner als Arbeitsverzeichnis. Nutze für die JavaScript-Helfer Node.js, für den METS-Helfer Python 3. Bietet der Host ein Werkzeug namens `run_script` an, übergib ihm den angegebenen Aufruf nach seiner dokumentierten Signatur. Im Terminal führe denselben Befehl direkt aus.

| Script | Wofür? | Aufruf oder Argumente |
| --- | --- | --- |
| [ddb.mjs](scripts/ddb.mjs) | Objekte suchen, einen Nachweis prüfen, Medien auflösen | `node scripts/ddb.mjs record DDB-ID` |
| [updates.mjs](scripts/updates.mjs) | Bearbeitete Objekte und Datenpakete in einem Zeitfenster ermitteln | `--from JJJJ-MM-TT --until JJJJ-MM-TT`, Ende exklusiv |
| [dataset-context.mjs](scripts/dataset-context.mjs) | Den Beitrag eines Datenpartners zu einem Datenpaket untersuchen | `--dataset PAKET-ID --provider DDB-PARTNER-ID` |
| [federal-states.mjs](scripts/federal-states.mjs) | Einrichtungen und Objektzuordnungen nach Bundesland zählen | `--state Sachsen` oder ohne Filter für alle Länder |
| [newspaper-places.mjs](scripts/newspaper-places.mjs) | Erscheinungsorte eines Titels prüfen oder GND-Daten abrufen | ZDB-ID als Argument oder `--gnd GND-ID` |
| [issue-pages.py](scripts/issue-pages.py) | Bild und OCR einer physischen Seite im METS einer Ausgabe zuordnen | `python scripts/issue-pages.py AUSGABEN-ID --page 1` |

## Passenden Rechercheweg wählen

| Auftrag | Weg |
| --- | --- |
| Ein Thema, eine Person oder ein Objekt recherchieren | Suche Objekte in `search`. Für [Personen, Einrichtungen und Datenpartner](knowledge/api-beteiligte.md) die passenden Kennungen und Rollen prüfen. Für den [Hierarchiekontext eines Objekts](knowledge/api-hierarchien.md) den Index `nodes` oder `/2/items/{id}/parents` nutzen. Die [Indexreferenz](knowledge/api-search.md) verlinkt Schema und Konfiguration aller sechs Indizes. |
| Zeitungstitel, Ausgaben oder Wörter auf Seiten finden | Für Titel mit verfügbaren Ausgaben im Index `newspaper` nach `hasLoadedIssues:true` filtern. Im Index `newspaper-issues` zwischen `type:issue` und `type:page` unterscheiden. Für die [Wortsuche auf Seiten](knowledge/api-zeitungen.md#volltextsuche-mit-trefferstellen) ausdrücklich `df=plainpagefulltext` und `fq=type:page` setzen. Der Standard sucht im Zeitungstitel. |
| Scan oder OCR einer bestimmten Zeitungsseite finden | Ausgehend von ZDB-ID und Ausgaben-ID [Seitenbilder und OCR über METS/MODS auflösen](knowledge/newspaper-media.md). Seitenposition und Bild prüfen. Scans können auch ohne OCR vorliegen. OCR-Zitate vor der Übernahme am Seitenbild abgleichen. |
| Erscheinungsorte von Zeitungen kartieren oder eine GND-ID auflösen | [Erscheinungsorte und Entity Facts](knowledge/zeitungsorte.md) für Normdaten und Koordinaten heranziehen. Die Ortsfacette liefert Titelzahlen auch dann, wenn Koordinaten fehlen. |
| Datenpartner nach Bundesland auswerten | Die [Bundeslandauswertung](knowledge/bundeslaender.md) ordnet Einrichtungen ihrem Standort zu. Geht es um dargestellte Orte oder Entstehungsorte, den Bezug am einzelnen Objekt prüfen. |
| Bearbeitungen, Wochenvergleiche oder Titel eines Zeitraums ermitteln | [Aktualisierungen nach Datenpaket und Einrichtung](knowledge/bestandsupdates.md) auswerten. Für Zeitungstitel [Ausgaben und Titel aller betroffenen Pakete zuordnen](knowledge/bestandsupdates.md#zeitungstitel-im-berichtszeitraum). `last_update` lässt offen, ob ein Titel erstmals aufgenommen oder aktualisiert wurde. |
| Bilder, Ton, Video oder 3D-Dateien auswählen und übernehmen | Kandidaten recherchieren und das konkrete Medium über `/binaries` prüfen. Die [Anleitung für Dateien, Rechte und Quellenübergabe](knowledge/mediennachweise.md) enthält IIIF-Größen, Abrufbefehle, Credit-Felder und das Format für `sources.json`. |

## Ein Objekt finden und prüfen

1. Liegt eine DDB-ID oder ein Portal-Link vor, öffne den bezeichneten Nachweis direkt. Für eine thematische Suche verwende freies `q` mit den Servervorgaben unter `/2/search/index/search/select` (eDisMax) und beginne mit wenigen Treffern. Prüfe nach Bedarf weitere Ergebnisse mit `start`. Übergib Suchbegriffe und Filter als kodierte URL-Parameter.
2. Lies `response.docs` für die Treffer und `response.numFound` für die Gesamtzahl. `id`, `title`, `label`, `provider` und `preview` helfen bei der Vorauswahl. Für den Originaltitel des Kulturobjekts ist Solr-`title` maßgeblich. Mehrere Werte getrennt und unverändert behalten. Bei auffälligen Zuordnungen den Titel klären. [Originaltitel und Mapping-Fehler](knowledge/api-objekte.md#objekt--und-digitalisattitel)
3. Grenze nach tatsächlich vorkommenden Werten ein. `type_fct` beschreibt den Medientyp des Originals, `objecttype_fct` den Objekttyp. Auch ein als „Text“ eingeordnetes Buch kann Bilddateien enthalten. Schlagwörter (`keywords_fct`) sind uneinheitlich, Ortsbezüge (`place_fct`) gemischt und unvollständig. Für Datierungen die Tageszahlen in `begin_time` und `end_time` und den Bereichsoperator `TO` verwenden. Unterscheide Entstehung, Veröffentlichung und dargestellte Zeit. [Facetten und Datumsfilter](knowledge/api-suchfilter.md#freitextsuche-und-facetten)
4. Prüfe Motiv und Aussage am Objekt. Trenne bei Personen die GND-basierten Bezüge `involved` (beteiligt) und `subject` (thematisiert). Für die konkrete Rolle den View lesen. Ähnliche Motive können unterschiedliche Originale oder Aufnahmen zeigen. Eine technische Dublettengarantie besteht nicht.

Beispiel für die Suche und Einzelprüfung aus dem Skill-Ordner mit [scripts/ddb.mjs](scripts/ddb.mjs):

```sh
node scripts/ddb.mjs search "Karl Blossfeldt" --rows 6
node scripts/ddb.mjs record CRHMM44XWLG7ZNH55BQ5GSAHTYLXJ7Z4
```

`record` akzeptiert auch einen `/item/`-Link des Hauptportals oder Archivportals-D. `viewTitle` ist der Anzeigetitel aus dem View. Für den Originaltitel gilt Solr-`title`. Bei Bestell- und Downloadfragen öffne den Einzelnachweis und prüfe den tatsächlichen Umfang der Datei. `displayFields` können Signatur und Benutzungsbedingungen enthalten. Der Nachweis beim Datenpartner ist unter `providerRecordUrl` erreichbar, wenn geliefert. `institutionUrl` führt zur Einrichtung. Eine leere DDB-Medienliste lässt offen, welche Dateien deren Viewer bereithält. Für den Antwortentwurf nutze bei Bedarf die [Anleitung für Publikumsanfragen](../ddb-nutzen/knowledge/publikumsanfragen.md).

## Limitations – Was ein Nachweis belegt

API 1 dient als historische Ergänzung. Prüfe Notebook-Beispiele anhand aktueller API-Antworten und bestätigter Zählregeln. Eine Vorschau belegt weder die Druckauflösung noch die Nutzungsrechte. Fehlt ein OCR-Treffer, kann im METS der Ausgabe trotzdem ein Seitenscan vorliegen. Ändert eine ungeklärte fachliche Deutung das Ergebnis, zeige den Unterschied und frage gezielt nach.

## Troubleshooting – Such- und Abruffehler

- **HTTP 400 bei der Suche.** Prüfe im Schema des gewählten Index Feldname und Typ. Vereinfache die Abfrage auf ein Feld und übergib Suchtext und Filter als getrennte, korrekt kodierte Parameter.
- **HTTP 500 Internal Server Error oder Zeitüberschreitung.** Prüfe den Endpunkt mit einer kleinen Abfrage erneut. Bleibt der Fehler bestehen, dokumentiere die fehlende Antwort. Für eine Nullmeldung braucht es eine erfolgreiche Abfrage mit `response.numFound: 0`.
- **HTTP 404 am Medium.** Frage `/binaries` einmal neu ab und gleiche den konkreten Eintrag anhand der Metadaten ab. Fehlt er weiterhin, nenne die DDB-Objektseite und dokumentiere, welches Medium beim Abruf fehlte.

## Kennzahlen belegen

Ermittle jede DDB- und Portalstatistik direkt aus der DDB-API. Für historische Vergleiche sind datierte, vollständig dokumentierte Ergebnisse früherer DDB-API-Abfragen geeignet. Im [Bericht](../ddb-berichte/SKILL.md) gilt die Quellenregel auch für Beispiele und Begleittexte. Die redaktionelle Neuzugangsliste des Zeitungsportals ist als Quelle ausgeschlossen. Lasse eine unbelegbare Kennzahl im Bericht weg. Bei einer direkten Frage erkläre, was sich aus den verfügbaren Daten ermitteln lässt.

- **DDB-Objekte:** Im Index `search` zählt `q=*:*` alle Objekte. `q=digitalisat:true` zählt Objekte mit mindestens einem Digitalisat samt Vorschaubild. Dateityp und Rechte am ausgewählten Medium prüfen.
- **Datenpartner:** Zähle unterschiedliche 32-stellige Werte der vollständigen Facette `dataprovider_id` im Index `search`. Für das Zeitungsportal gilt `q=md_format:newspaper-mets` ohne OCR-Filter. `provider_id` kann übergeordnete Einrichtungen und Aggregatoren einschließen. Archivhierarchien liegen separat im Index `nodes`.
- **Zeitungsausgaben:** Verwende `newspaper-issues`, `q=type:issue`, `rows=0` und `response.numFound`. Ergebnisse für `md_format:newspaper-mets` in `search` können aufgrund unabhängiger Indexierung abweichen. `type:page` erfasst Seiteneinträge für die Volltextsuche. Für [Ausgaben mit durchsuchbarem Text](knowledge/api-zeitungen.md#ausgaben-mit-durchsuchbarem-text) muss mindestens eine verknüpfte Seite indexierten Worttext in `plainpagefulltext` enthalten.

## Medien übernehmen und nachweisen

Ermittle für jede DDB-Objekt-ID die aktuellen Medienreferenzen über `/2/items/{id}/binaries`. Eine Medien-UUID kann sich bei einer erneuten Übernahme durch die DDB ändern. Verwende für den Bildabruf IIIF und für andere Medien den Binärendpunkt. Für eine konkrete Zeitungsseite verfolge die Bildreferenz der physischen Seite im METS der Ausgabe.

Zeige bei offenen Kriterien Kandidaten mit Originaltitel, Einrichtung, Portal-Link, Objekt-ID, ausgewähltem Medium und dessen konkretem, verlinktem Rechtehinweis. Der Nutzer bestimmt Motive und akzeptable Bedingungen. Liegen bereits eindeutige Auswahlkriterien vor, wende sie an. Bei einer reinen Recherche genügt die Kandidatenliste. Für die Übernahme benötigte Credits und Bedingungen am einzelnen Medium prüfen. Fehlende Rechte oder widersprüchliche Angaben benennen und die Verwendung offenlassen.

Erhalte Objekt- und Medientitel unverändert. Für das Digitalisat gilt die titelgebende Angabe des ausgewählten Binaries-Eintrags, ersatzweise Solr-`title`. Kennzeichne redaktionelle Hinweise zu kritischen Inhalten gesondert. Belege Werkurheber und Fotograf jeweils in ihrer konkreten Rolle.

Für eine Präsentation übergib [das Quellenmanifest](knowledge/mediennachweise.md#quellenmanifest-für-eine-präsentation) mit Auswahlgrundlage, Datei, Credits, Rechten und dauerhaft nutzbarem Portalbezug, soweit belegt. Bei Zeitungsseiten führt der Nachweis direkt zur Ausgaben-ID und Seitenposition. Halte Unsicherheiten im Manifest fest.
