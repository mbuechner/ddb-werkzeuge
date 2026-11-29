# DDB-Suche: API, Indizes und belastbare Ergebnisse

Die Felddefinitionen und Suchkonfigurationen aller sechs Indizes wurden am **25. November 2026** aus dem Repository `ddb-backend-solr` gelesen. Die Beispiele nennen, soweit relevant, den Prüfstand der öffentlichen DDB-API. Bestandszahlen und Medienreferenzen bei Verwendung neu abrufen.

## Dokumentationshierarchie

1. [API 2: OpenAPI](https://api.deutsche-digitale-bibliothek.de/2/q/openapi) beschreibt den aktuellen Einstieg. Die Suchroute lautet `/search/index/{collection}/{requestHandler}`. Für diese Recherche ausschließlich den lesenden Handler `select` verwenden.
2. Die unten verlinkten Schemas beschreiben Felder und Typen; die Konfigurationen unter anderem Suchparser, Standardfelder und Handler. Es sind nicht auf einen Commit festgelegte Repository-Dateien. Sie können vom produktiven Index abweichen. Neue Felder und Filter mit einer kleinen Produktionsabfrage prüfen; Abweichungen dokumentieren.
3. [API 1: ältere OpenAPI-Dokumentation](https://api.deutsche-digitale-bibliothek.de/OpenAPI) ist nach Angabe des Projektauftrags veraltet. Sie kann weiterhin gemeinsame Konzepte und Parameter erklären. Basis-URLs, Authentifizierung, Pfade und Antwortformen nicht ungeprüft übernehmen. API-2-Verhalten hat Vorrang.

Die hier geprüften öffentlichen Such- und Medienabfragen funktionieren ohne API-Key. Daraus keine Aussage über Konto-, Favoriten- oder andere Endpunkte ableiten. Bei 401/403 aktuellen Pfad und Dokumentation prüfen.

## Index auswählen und Schema nachschlagen

Alle sechs Indizes sind über diesen Einstieg erreichbar:

```text
GET https://api.deutsche-digitale-bibliothek.de/2/search/index/{index}/select?q=*:*&rows=1&wt=json
Accept: application/json
```

| Index | Inhalt | Felddefinitionen | Suchkonfiguration |
| --- | --- | --- | --- |
| `search` | DDB-Objekte | [Schema](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/search/conf/schema.xml) | [Konfiguration](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/search/conf/solrconfig.xml) |
| `newspaper` | Zeitungstitel einschließlich Titeln ohne geladene Ausgaben | [Schema](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/newspaper/conf/schema.xml) | [Konfiguration](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/newspaper/conf/solrconfig.xml) |
| `newspaper-issues` | Zeitungsausgaben und für die Volltextsuche erfasste Seiten | [Schema](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/newspaper-issues/conf/schema.xml) | [Konfiguration](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/newspaper-issues/conf/solrconfig.xml) |
| `organization` | DDB-Einrichtungen und weitere Körperschaftsnormdaten | [Schema](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/organization/conf/schema.xml) | [Konfiguration](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/organization/conf/solrconfig.xml) |
| `person` | Personennormdaten | [Schema](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/person/conf/schema.xml) | [Konfiguration](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/person/conf/solrconfig.xml) |
| `nodes` | Hierarchieknoten, unter anderem für archivischen Kontext | [Schema](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/nodes/conf/schema.xml) | [Konfiguration](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/nodes/conf/solrconfig.xml) |

## Felder und Kennungen richtig interpretieren

### DDB-Objekte (`search`)

[DDB-IDs, Digitalisate und Zähleinheiten](api-objekte.md#ddb-objekte-search).

#### Objekt- und Digitalisattitel

[Originaltitel für Objekt und Medium übernehmen](api-objekte.md#objekt--und-digitalisattitel).

### Sammlungsgut aus kolonialen Kontexten (CCC)

[Bestand des CCC-Portals abgrenzen](api-objekte.md#sammlungsgut-aus-kolonialen-kontexten-ccc).

### Archivportal-D

[Archivobjekte zählen](api-objekte.md#archivportal-d).

### Hierarchieknoten (`nodes`)

[Eltern, Kinder und Aggregationsknoten finden](api-hierarchien.md#hierarchieknoten-nodes).

### Zeitungstitel (`newspaper`)

[Titelkennungen und geladene Ausgaben prüfen](api-zeitungen.md#zeitungstitel-newspaper).

### Ausgaben und Seiten (`newspaper-issues`)

[Ausgaben und indexierte Seiten unterscheiden](api-zeitungen.md#ausgaben-und-seiten-newspaper-issues).

#### Ausgaben mit durchsuchbarem Text

[Ausgaben mit mindestens einer wortdurchsuchbaren Seite zählen](api-zeitungen.md#ausgaben-mit-durchsuchbarem-text).

#### Volltextsuche mit Trefferstellen

[Im OCR-Text suchen und Fundstellen ausgeben](api-zeitungen.md#volltextsuche-mit-trefferstellen).

#### Eine konkrete Zeitungsseite verlinken

[Ausgaben-ID und Seitenposition im Portal verlinken](api-zeitungen.md#eine-konkrete-zeitungsseite-verlinken).

### Einrichtungen und Körperschaften (`organization`)

[Registrierte Einrichtungen identifizieren](api-beteiligte.md#einrichtungen-und-körperschaften-organization).

### Datenpartner (Facette im Index `search`)

[Liefernde Einrichtungen über die vollständige Facette zählen](api-beteiligte.md#datenpartner-facette-im-index-search).

### Personen (`person`)

[GND-URI und Rolle mit einem Objekt verknüpfen](api-beteiligte.md#personen-person).

## Freitextsuche und Facetten

[Thematische Recherche und Objektfacetten einsetzen](api-suchfilter.md#freitextsuche-und-facetten).

## Zeitangaben: `begin_time` und `end_time`

[Datumsfelder und ihre Bedeutung prüfen](api-suchfilter.md#zeitangaben-begin_time-und-end_time).

### Tageszahlen berechnen

[Gregorianische Datumsangaben für die Suche umrechnen](api-suchfilter.md#tageszahlen-berechnen).

### Zeitraum passend zum Suchziel filtern

[Beginn, Ende oder Überlappung filtern](api-suchfilter.md#zeitraum-passend-zum-suchziel-filtern).

## Kleine, reproduzierbare Abfragen

Der Helfer liegt relativ zu dieser Datei unter `../scripts/ddb.mjs`. `PFAD_ZUM_SKILL` ist das Verzeichnis der zugehörigen `SKILL.md`.

```sh
# DDB-Gesamtzahl (fachlich bestätigte ungefilterte Zählregel)
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query search "*:*" --rows 0

# DDB-Objekte mit Digitalisat zählen (fachlich bestätigte Zählregel)
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query search "digitalisat:true" --rows 0

# Bestand für Sammlungsgut aus kolonialen Kontexten (CCC)
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query search "md_format:ccc-lido" --rows 0

# CCC-Objekte mit Digitalisat
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query search "md_format:ccc-lido AND digitalisat:true" --rows 0

# Archivobjekte; kein zusätzlicher Hierarchieausschluss im Index search nötig
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query search "sector_fct:sec_01" --rows 0

# Archivobjekte mit Digitalisat
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query search "sector_fct:sec_01 AND digitalisat:true" --rows 0

# Titel mit geladenen Ausgaben zählen
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query newspaper "hasLoadedIssues:true" --rows 0

# Ausgaben eines gewählten Zeitungstitels zählen
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query newspaper-issues "zdb_id:3173001-2 AND type:issue" --rows 0

# Alle Ausgaben zählen
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query newspaper-issues "*:*" --fq "type:issue" --rows 0

# Für die Volltextsuche erfasste Seiteneinträge zählen
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query newspaper-issues "type:page" --rows 0

# Nur Seiten mit indexiertem Worttext zählen
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query newspaper-issues "type:page AND plainpagefulltext:*" --rows 0

# Registrierte Einrichtungen (bestätigte vereinfachte Zählregel)
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query organization "type:ddb-institution" --rows 0

# Einen Hierarchieknoten samt ursprünglichen Feldern ansehen
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query nodes "*:*" --rows 1

# Person über ein explizites Namensfeld suchen
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query person 'preferredName:"Emmy Noether"' --fields "id,preferredName,variantName" --rows 3
```

Die Beispiele zeigen die erwartete Zähleinheit und den Typ der Kennung. Für aktuelle Zahlen die betreffende Abfrage ausführen.

- `q` enthält die Suchabfrage, `fq` zusätzliche Filter. Mehrere Filter als wiederholten Parameter senden; der Helfer erlaubt mehrfach `--fq`.
- `fl` begrenzt die Rückgabefelder (`--fields` im Helfer). Ein Suchfeld muss nicht ausgebbar sein; fehlende Werte und mehrwertige Felder ausdrücklich berücksichtigen.
- `rows=0` liefert nur die Zählantwort; `rows` und `start` steuern Treffer und Offset. Der Helfer erlaubt höchstens 50 Treffer pro Anfrage; dies ist **keine Aussage über ein API-Limit**.
- `sort` nur mit einem dafür geeigneten, im konkreten Index geprüften Feld verwenden. Für Folgeseiten einen eindeutigen Sortierschlüssel vorsehen. Eine laufend aktualisierte Suche ist auch dann kein unveränderlicher Snapshot.
- `URLSearchParams` oder einen gleichwertigen Encoder verwenden. URL-Kodierung und Solr-Abfragesyntax sind zwei verschiedene Ebenen: kodierte Anführungszeichen erzeugen weiterhin eine Phrase, kein automatisch wörtlich gesuchtes Sonderzeichen. Bei unklaren Parserregeln kleine feldbezogene Abfragen prüfen, statt Portal-Suchsyntax zu erraten.

## Kennzahlen und Fakten weitergeben

Für regionale Kennzahlen verknüpft die [Bundeslandauswertung](bundeslaender.md) die Objektfacette `dataprovider_id` mit `organization.id`. Die regionale Zuordnung stammt aus `organization.state_de_fct` der liefernden Einrichtung.

Für Fragen zu jüngsten Aktualisierungen nach Datenpaket oder Einrichtung gibt es eine [eigene Auswertung mit UTC-Zeitfenster und Lieferantenauflösung](bestandsupdates.md). Das technische Feld `last_update` erfasst einen anderen Zeitpunkt als die inhaltlichen Datierungen `begin_time` und `end_time`.

Für jede Zahl festhalten: fachliche Bedeutung und Zähleinheit, Index, vollständige Abfrage einschließlich Filter, Ergebnis und Auswertungsregel, Abrufzeit, Quellen-URL und bekannte Einschränkungen. Bei Dokumentzählungen `response.numFound` verwenden, bei der Datenpartnerzahl die unterschiedlichen IDs der vollständigen Facette zählen. Der `query`-Modus erhält für Dokumentabfragen Originalantwort, `responseHeader`, `requestUrl` und `retrievedAt`; die direkte Facettenabfrage gesondert dokumentieren.

Veröffentliche DDB- und Portalstatistiken ausschließlich auf Basis dokumentierter DDB-API-Antworten. Für aktuelle Zahlen die jeweilige Abfrage neu ausführen. Historische Werte brauchen einen zeitgenössischen API-Abzug oder API-Daten, die den betreffenden Zeitraum ausdrücklich abbilden. Ist `numFoundExact` ausdrücklich `false` oder meldet die Antwort Teilergebnisse, die Zahl nicht als exakte Gesamtzahl veröffentlichen. Fehlt der Nachweis, die Kennzahl offenlassen. Abweichende Portalzähler oder redaktionelle Angaben können Anlass zur Prüfung der Zählregel sein.

Bei Fakten ohne Medien die belegten Aussagen, Links, Stände und Unsicherheiten direkt an den Präsentations-Skill übergeben; keinen künstlichen Medieneintrag in `sources.json` erzeugen. Auf der Faktenfolie den Stand und in Folie oder Notizen den Nachweis festhalten.

## Schonend recherchieren und Fehler behandeln

**Nutzungsgrenzen, Auskunft vom 23. November 2026:** Laut Nutzer gibt es aktuell keine Rate-Limits. Die passende Seitengröße hängt von Suchanfrage und Antwortumfang ab; dafür gibt es keine allgemeine Empfehlung. Keine Anfragen-pro-Sekunde-Zahl, Parallelitätsgrenze oder allgemeine API-Seitengröße erfinden. Die Grenze von 50 Treffern im mitgelieferten Helfer ist dessen eigene Einstellung. Diese Auskunft zu Anfrageraten hebt keine Bildgrößen- oder Formatgrenzen des IIIF-Dienstes auf.

Mit wenigen Treffern beginnen, Felder begrenzen und die Suche verfeinern. Kein vollständiges Index- oder Volltextdump für eine Präsentationsrecherche. Der Helfer nutzt ausschließlich GET; Schema- oder Konfigurationsdateien sind keine Aufforderung, dort erwähnte Verwaltungs- oder Schreibendpunkte aufzurufen.

Bei HTTP 400 Syntax und Felder prüfen. Die API kann einen solchen Solr-Fehler auch in HTTP 500 verpacken. Werte den Fehlertext aus. Bei einem tatsächlich auftretenden 429 oder vorübergehenden Serverfehler gegebenenfalls `Retry-After` beachten und nur begrenzt später erneut versuchen. Der Helfer beendet solche Suchanfragen mit einer Fehlermeldung. Bei der Zeitungsrecherche wurde `cursorMark` mit `sort=id asc` in `search` und `newspaper-issues` geprüft. Aktualisierungsintervalle der Indizes sind unbekannt.

Sind Schema oder Konfiguration nicht erreichbar, nur bereits belegte Felder verwenden und neue Annahmen kennzeichnen. Leere Treffer sind kein Beweis für fehlendes Material: Schreibvarianten, OCR-Fehler, falsche Dokumentart und zu enge Filter prüfen.
