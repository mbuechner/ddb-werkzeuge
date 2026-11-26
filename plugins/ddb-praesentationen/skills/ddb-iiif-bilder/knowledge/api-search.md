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

- `id` ist die 32-stellige DDB-Objekt-ID. Für diese Objekte passen `/item/{id}` und `/2/items/{id}/binaries`.
- **Zitierfähigkeit mit einer technischen Grenze:** Laut Nutzer ist die DDB-ID als stabiler, zitierfähiger Bezug vorgesehen. Ändert eine liefernde Einrichtung ihre `provider_item_id`, ändert sich jedoch auch die DDB-ID. Es gibt dafür laut Nutzer weder eine Weiterleitung noch eine technische Nachfolgeverknüpfung, Erkennung oder Verhinderung. Daraus keine pauschale Garantie für alle erneuten Datenlieferungen ableiten. Objekt-ID und Portal-Link zusammen mit Titel, Einrichtung und Abrufdatum speichern. Ist ein Objekt später nicht erreichbar, den alten Nachweis erhalten und die Lücke dokumentieren; HTTP 404 allein beweist keine Änderung der `provider_item_id`. Eine neue Recherche kann Kandidaten liefern, aber ähnliche Titel oder Bilder belegen keinen Nachfolger. Ohne eindeutigen Beleg weder die ID ersetzen noch Medienrechte auf einen neuen Treffer übertragen.
- **Medienreferenzen sind nicht dauerhaft:** Laut Nutzer vergibt die DDB bei jedem erneuten Download eines Mediums von der liefernden Einrichtung eine neue UUID, etwa bei Übernahme oder Aktualisierung. Gemeint ist dieser Download durch die DDB, nicht der normale Nutzerabruf über IIIF oder den Binärdienst. Aktuelle `ref` immer über `/2/items/{id}/binaries` ermitteln. Ein gespeicherter Medienlink dokumentiert den damaligen Abruf; er ersetzt weder die Objektkennung noch das erneute Auflösen bei späterer Nutzung. Auch für die Dauer einer Recherche keine feste Gültigkeitsfrist zusichern; die einmalige Aktualisierung nach einem Medien-404 ist im Skill beschrieben.
- **Ein Dokument im Index `search` entspricht einem DDB-Objekt.** Laut Nutzer kommen Archivhierarchien in diesem Index nicht vor; sie liegen in einem separaten Index. Die Objektzählung deshalb nicht um vermutete Hierarchieeinträge bereinigen. Diese Aussage betrifft `search`, nicht pauschal alle Solr-Indizes.
- **Unikale Objekte sind organisatorisch vorgesehen.** Laut Nutzer werden Dubletten organisatorisch verhindert; es sollte nur unikale Objekte in der DDB geben. Daraus keine technisch garantierte Dublettenfreiheit oder allgemeine Kennung zur Zusammenführung verschiedener DDB-IDs ableiten. Für abwechslungsreiche Präsentationen ähnliche Motive visuell vergleichen. Ähnliche Titel oder Bilder beweisen nicht, dass Nachweise dasselbe Original, Exemplar oder Digitalisat beschreiben. Verschiedene IDs, Einrichtungen und Medienrechte getrennt erhalten; keine Nachweise oder Credits automatisch verschmelzen. Die bestätigte Bestandszählung bleibt unverändert.
- Für die Vorauswahl `id,title,label,provider,preview` abrufen. Für den Originaltitel des Kulturobjekts ist laut Nutzer Solr-`title` maßgeblich. Der Helfer erhält `title` und `label` getrennt und unverändert; ohne `title` liefert er `null`, keinen Ersatz aus `label`. Mehrwertige Felder als Listen erhalten; nicht beliebig den ersten Wert als vollständige Beschreibung ausgeben.
- **Bestätigte Zählregel für die DDB-Gesamtzahl:** Den Index `search` ungefiltert mit `q=*:*&rows=0` abfragen und `response.numFound` verwenden. Der Nutzer hat am 23. November 2026 ausdrücklich die ungefilterte Suche bestätigt; keine zusätzlichen Ausschlüsse erfinden. [Direkte Zählabfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=*:*&rows=0). Zeitungsausgaben sind laut Nutzer in diesem Index enthalten. Titel, Ausgaben und Seiten des Zeitungsportals trotzdem über `newspaper` und `newspaper-issues` recherchieren; deren Zahlen nicht zur DDB-Gesamtzahl addieren. Für die Partnerzählung gilt die unten beschriebene Formatabfrage im Index `search`. Ob einzelne Seiten zusätzlich in `search` vertreten sein können, wurde nicht abschließend geklärt.
- **Bestätigte Zählregel für „DDB-Objekte mit Digitalisat“:** Im Index `search` mit `q=digitalisat:true&rows=0` abfragen und `response.numFound` auswerten. [Direkte Zählabfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=digitalisat:true&rows=0). Vor einer neuen Präsentation frisch abrufen; aus Vorschau, Bildlizenz oder Erreichbarkeit eines einzelnen Mediums keine andere Zählregel ableiten.
- **Bestätigte Bedeutung von `digitalisat:true`:** Laut Nutzer hat das Objekt mindestens ein Digitalisat und damit ein Vorschaubild in der DDB. Welcher Medientyp dahintersteht – etwa Bild, 3D, Video oder Audio –, ist durch diese Kennzeichnung nicht geklärt. Den Filter deshalb nicht als Bildtypfilter verwenden; für die konkrete Medienauswahl die Medienreferenzen, MIME-Typen und Inhalte prüfen. Aus einem externen Link allein nicht eigenständig den Feldwert ableiten.
- `digitalisat` ist im verlinkten Schema ein Textfeld, kein boolescher Typ; der bestätigte Suchausdruck lautet trotzdem `digitalisat:true`. Das Vorhandensein eines Digitalisats oder Vorschaubilds erteilt keine Freigabe zur Nachnutzung.
- `license` und `license_group` können die Recherche eingrenzen, ersetzen aber nicht die Rechteprüfung des konkreten Mediums. Eine Metadatenlizenz ist keine Bildlizenz.
- Nicht allein aus einem passenden Stichwort auf Portalzugehörigkeit schließen. Die bestätigten Bestandsfilter für CCC und Archivportal-D stehen unten.

#### Objekt- und Digitalisattitel

Der Nutzer hat am 23. November 2026 die Quellenzuordnung festgelegt: Kulturobjekttitel immer aus Solr-`title`, Digitalisattitel aus dem Binaries-Eintrag des ausgewählten Mediums; dort können die Angaben rudimentär sein. Fehlt eine als Titel verwendbare Medienangabe, Solr-`title` als Fallback verwenden. Rudimentäre Titel nicht ausschmücken und Credit-Angaben nicht pauschal als Titel interpretieren. Ein abweichendes `label` oder ein View-Titel ersetzt nicht den festgelegten Solr-Objekttitel. Originalwortlaut erhalten; die Quellenübergabe im Skill trennt `title`, `mediaTitle` und `mediaTitleSource`.

**Bekannte Mapping-Fehler bei Titelwerten:** Bei einer Stichprobe am 23. November 2026 enthielten fünf der ersten 200 abgefragten CCC-Objekte jeweils zwei auffällige Werte in `title`. Der Nutzer hat die vorgelegten Fälle anschließend ausdrücklich als Mapping-Fehler eingeordnet. Sie belegen daher keine beabsichtigte Modellierung gleichwertiger Titel oder Sprachfassungen. Die Reihenfolge dieser Stichprobe ist keine feste Bestandsliste und die Häufigkeit keine repräsentative Quote. Beispiele mit unverändertem Wortlaut:

| API-Nachweis | Erster Wert | Zweiter Wert |
| --- | --- | --- |
| [Kampfszene](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=id%3AJM6KF6OARBIFAH77AJAR4J6XUQRBKYE6&rows=1&fl=id,title,label) | `Fineline-Painting: Kampfszene` | `Fineline-Painting: KampfszeneFineline Painting: battle scene` |
| [Lachsfang](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=id%3AQ3MR2TIIE6AU3T67OUZ7WLXGFJXOSXDC&rows=1&fl=id,title,label) | `Lachsfang in einem Fluss Fischfang mit Fischspeer` | `Lachsfang in einem FlussFischfang mit Fischspeer` |
| [ganga](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=id%3ATMMETT4CZZHGIZC7T7Z7NSTS6A7WFOD2&rows=1&fl=id,title,label) | `ganga & huriya ganga` | `ganga & huriyaganga` |

Diese Beispiele zeigen aneinanderhängende Sprachfassungen beziehungsweise Unterschiede bei Leerzeichen. Die Einordnung als Mapping-Fehler stammt vom Nutzer; der konkrete fehlerhafte Mapping-Schritt wurde nicht untersucht. Bei einem zusätzlich gelesenen Relief-Objekt `MAMGQZBEXLQWHE4OZFU7M7NVS7D2O65B` übernahm auch der View den zusammenhängenden zweiten Wert; ein Wechsel zum View behebt den Fehler daher nicht automatisch. Alle Solr-Werte samt Reihenfolge als Quellendaten erhalten und die bekannte Auffälligkeit getrennt dokumentieren. Weder automatisch den ersten wählen noch Werte zusammenziehen oder stillschweigend reparieren. Für die Verwendung eines betroffenen Objekts den korrekten Titel konkret klären. Aus diesen Fehlerfällen keine allgemeine Rangfolge und auch keine Regel ableiten, dass jeder mehrwertige Titel fehlerhaft sei.

### Sammlungsgut aus kolonialen Kontexten (CCC)

Für Provenienzfragen können `change_of_ownership` (Angaben zum Erwerb oder Besitzwechsel) und `current_location` (heutiger Standort) getrennt gelesen werden. `fq=change_of_ownership:*` findet Datensätze mit Angaben in diesem Feld. Übernimm Bezeichnungen und Unsicherheiten der Einrichtung. Eine einzelne Erwerbsangabe belegt noch keine lückenlose Besitzgeschichte. [API-Beispiel mit Erwerbsangabe und Standort](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=md_format%3Accc-lido&fq=change_of_ownership%3A%2A&rows=1&fl=id%2Ctitle%2Cchange_of_ownership%2Ccurrent_location&wt=json)

- **Vom Nutzer bestätigter Bestandsfilter:** Index `search`, `q=md_format:ccc-lido`. [Direkte Abfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=md_format:ccc-lido&rows=0). Für eine Zählantwort `rows=0` ergänzen und `response.numFound` auswerten; für eine Recherche wenige Treffer und gezielte Felder abrufen. Am 23. November 2026 live geprüft.
- **Bestätigte CCC-Objekte mit Digitalisat:** `q=md_format:ccc-lido AND digitalisat:true`, für die Zählantwort mit `rows=0`; maßgeblich ist `response.numFound`. [Direkte Abfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=md_format%3Accc-lido%20AND%20digitalisat%3Atrue&rows=0).
- **Bestätigte CCC-Datenpartner:** Die unten beschriebene vollständige Facette `dataprovider_id` verwenden, dabei ausschließlich `q=*:*` durch `q=md_format:ccc-lido` ersetzen. `facet=on`, `facet.field=dataprovider_id`, `f.dataprovider_id.facet.matches=.{32}`, `facet.limit=-1` und `facet.mincount=1` beibehalten. Unterschiedliche IDs zählen, nicht die Facettenhäufigkeiten summieren. Diese beiden Ableitungen hat der Nutzer am 23. November 2026 ausdrücklich bestätigt; beide Abfragen wurden live geprüft.

### Archivportal-D

Bei einer bekannten Archivsignatur im Index `search` mit `q=sector_fct:sec_01` und `fq=apd_reference_number_fct:"SIGNATUR"` nach dem genauen Wert suchen. Für die Anzeige `fl=id,title,apd_reference_number` anfordern. Das Facettenfeld ist suchbar, seine Anzeigefassung kann mehrere Signaturen je Nachweis enthalten. Bei gleichlautenden Signaturen zusätzlich die liefernde Einrichtung prüfen. [Geprüfte Signatur aus dem Bayerischen Hauptstaatsarchiv](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=sector_fct%3Asec_01&fq=apd_reference_number_fct%3A%22Kloster+St.+Emmeram+Regensburg+Urkunden%2C+BayHStA%2C+Kloster+St.+Emmeram+Regensburg+Urkunden+2347%22&rows=1&fl=id%2Ctitle%2Capd_reference_number%2Capd_level_of_description&wt=json)

- **Bestätigter Bestandsfilter:** Index `search`, `q=sector_fct:sec_01`. [Direkte Abfrage des Ausgangsbestands](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=sector_fct:sec_01&rows=0). Der Nutzer hat damit die vorher offene Abgrenzung geklärt. Keine vermuteten Metadatenformat-Filter einsetzen. Für Titel, Ausgaben und Volltexte des Zeitungsportals weiterhin die beiden Zeitungsindizes verwenden.
- **Bevorzugte Bezeichnung: „Archivobjekte“.** Die Abfrage `sector_fct:sec_01` benötigt keinen zusätzlichen Hierarchieausschluss: Der Nutzer hat klargestellt, dass Archivhierarchien nicht im Index `search` vorkommen. Keine Erschließungsstufen oder Dokumenttypen ohne belegten Anlass ausschließen; auch nicht allein aus vorhandenen Kindobjekten auf einen auszuschließenden Eintrag schließen. `response.numFound` ist die gesuchte Objektzahl.
- **Ableitungen fachlich bestätigt:** Für „davon mit Digitalisat“ `q=sector_fct:sec_01 AND digitalisat:true` verwenden. Für Datenpartner dieselbe vollständige `dataprovider_id`-Facette wie bei der DDB verwenden, mit `q=sector_fct:sec_01`. Die bestätigten Facettenparameter beibehalten und unterschiedliche IDs zählen. Beide Abfragen wurden am 23. November 2026 live geprüft.
- Archivischer Hierarchiekontext liegt im separaten Index `nodes`. Die vom Nutzer bereitgestellte Node-Store-Dokumentation erklärt die Zuordnung von Objekt- und Aggregationsknoten; siehe unten. Das ändert die bestätigte Objektzählung im Index `search` nicht.

### Hierarchieknoten (`nodes`)

Der Node Store enthält laut der am 23. November 2026 vom Nutzer bereitgestellten Dokumentation Hierarchieinformationen zwischen DDB-Objekten. Die Route `/2/search/index/nodes/select` und der Eltern-Endpunkt wurden ohne Zugangsdaten geprüft. Knoten nicht zur DDB-Objektzahl aus `search` addieren. Eine DDB-ID allein belegt weder einen suchbaren Objektnachweis noch vorhandene Medien oder Nutzungsrechte.

| Feld | Bedeutung laut Node-Store-Dokumentation | Hinweise aus Schema und Abruf |
| --- | --- | --- |
| `id` | DDB-ID | Pflichtfeld und eindeutiger Schlüssel; Einstieg über `id:OBJEKT_ID` |
| `parent` | ID des Elternobjekts | `parent:KNOTEN_ID` findet direkte Kinder; im geprüften Elternpfad hatte der Wurzelknoten `parent: null` |
| `hierarchy_id` | Veraltet (`deprecated`) | Nicht als notwendige Verknüpfung verwenden; kann fehlen |
| `label` | Beispielsweise Titel, sofern vorhanden | Fehlendes Label nicht erfinden |
| `type` | Knotentyp, etwa Archivale, Gliederung, Bestand oder Monografie | Codes anhand der Konkordanz zuordnen; `htype_021` bedeutet laut Doku Monografie |
| `position` | Reihenfolge von Geschwisterknoten, lexikografisch sortierbar | String; nicht eigenmächtig als Zahl sortieren. Die Sonderbedeutung von `"-1"` ist nicht erklärt |
| `aggregationEntity` | `false`: informationstragendes, suchbares Objekt; `true`: reines, nicht suchbares Aggregationsobjekt | Boolean erhalten; fehlend ist nicht gleich `false`. Keine Aussage über Bildverfügbarkeit oder Rechte |
| `provider_id` | Mehrwertig, suchbar und gespeichert | Kein Ersatz für die `dataprovider_id`-Partnerzählung im Objektindex |

Für Typlabels nennt die bereitgestellte Doku [hierarchy-type.xml](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-mapping/browse/conf/concordance/ead/hierarchy-type.xml) und [hierarchy-label.xml](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-mapping/browse/conf/concordance/ead/hierarchy-label.xml). Im Xtree-Vokabular „DDB Hierarchie Typ“ steht laut Doku beispielsweise `htype021`, im Index `htype_021`. Rohwerte erhalten und beim Nachschlagen beide Schreibweisen beachten; keine weiteren Typbedeutungen aus dem Code erraten. Die Mapping-Links sind Quellenverweise aus der bereitgestellten Doku, keine hier vollständig ausgewertete Typenliste.

Im Schema verwendet `label` einen Keyword-Tokenizer. Eine Suche nach einem einzelnen Wort in einem mehrteiligen Knotentitel kann dadurch leer bleiben. Für eine thematische Recherche zuerst das Objekt in `search` identifizieren, danach in `nodes` mit `id` und `parent` navigieren. Das Feld `nodes.last_update` datiert den Hierarchieknoten. Für die Bearbeitungszeit des Objekts ist `search.last_update` maßgeblich.

**Elternpfad abrufen:**

```text
GET https://api.deutsche-digitale-bibliothek.de/2/items/{DDB-ID}/parents
Accept: application/json
```

[Geprüftes Beispiel](https://api.deutsche-digitale-bibliothek.de/2/items/GWWJ2PBI2PQ23F6X37Y2SXT74HOGIN34/parents): HTTP 200 am 23. November 2026, mit `numberOfResults` und einer Liste `hierarchy`. **Die Liste enthielt auch das Ausgangsobjekt.** Zur Darstellung nur seiner Vorfahren dieses anhand der ID unterscheiden; `numberOfResults` nicht ungeprüft als Anzahl der Eltern ausgeben. Beziehungen anhand von `id` und `parent` rekonstruieren, nicht allein aus der Listenposition. Der Endpunkt kann zusätzliche Felder wie `leaf` und andere Schreibweisen wie `providerId` liefern; diese nicht mit den Solr-Feldnamen verwechseln. Eltern-/Kindbeziehungen liefern keine Nutzungsfreigabe für Medien.

**Knoten und direkte Kinder abfragen:**

```sh
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query nodes "id:GWWJ2PBI2PQ23F6X37Y2SXT74HOGIN34" --rows 1
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query nodes "parent:2Q37XY5KXJNJE5MV6SWP3UKKZ6RSBLK5" --rows 3 --sort "position asc,id asc"
```

Beide Muster wurden live geprüft. `position` bestimmt die lexikografische Geschwisterreihenfolge; `id` dient hier als eindeutiger zweiter Sortierschlüssel. Dieser zweite Schlüssel ist eine technische Stabilisierung, keine fachlich begründete Reihenfolge bei gleichen Positionen. Ein Elternknoten kann Millionen Kinder haben: wenige Treffer laden, den Elternpfad für Kontext bevorzugen und keinen vollständigen Teilbaum ohne konkreten Bedarf durchlaufen. `query` unterstützt diese Indexabfragen; den `/parents`-Endpunkt direkt per HTTP abrufen. Für eigene Navigation besuchte IDs erfassen und Zyklen oder fehlende Eltern als Datenlücke kennzeichnen.

**Mit dem aktuellen Bestand arbeiten:** Der Nutzer hat klargestellt, dass interne Aktualisierungsabläufe für die Präsentationsrecherche nicht geklärt werden müssen. Maßgeblich sind die beim Abruf verfügbaren DDB-Daten. Der bereitgestellte Text enthält widersprüchliche Aussagen zum Re-Indexieren; daraus keine Aktualitätsgarantie oder Synchronisationsregel zwischen `nodes` und `search` ableiten. Fehlende Beziehungen als aktuellen Befund dokumentieren, ohne auf eine vermeintliche Synchronisation zu warten. Die Bedeutung des Positionswerts `-1` bleibt unbekannt; keine besondere Reihenfolge daraus erfinden. Verwaltungsfelder wie `revision_id` und `ingest_id` sind kein Anlass für Änderungen oder Löschungen; die Recherche bleibt lesend.

### Zeitungstitel (`newspaper`)

Bei Wochen- oder Monatsrückblicken führen die aktualisierten Objekte im Index `search` zu den Datenpaketen. Deren Ausgaben können mehrere ZDB-IDs enthalten. Für die vollständige Titelfacette, zeitgenaue Zuordnung und den Vergleich früherer API-Stände gilt die [Anleitung für Zeitungstitel im Berichtszeitraum](bestandsupdates.md#zeitungstitel-im-berichtszeitraum).

Für Erscheinungsorte liefert `locationUri` die Verbindung zur GND. Die Anleitung zu [Zeitungsorten und Entity Facts](zeitungsorte.md) zeigt eine schnelle Ortsfacette, mehrörtige Titel und den Abruf eines Orts- oder Personendatenblatts.

- `id` ist eine **ZDB-ID**, keine DDB-Objekt-ID. Titel stehen in `title`, Orte in `location`; beide können mehrwertig sein.
- **Bestätigte Zählregel für vorhandene Zeitungstitel:** Im Index `newspaper` mit `q=hasLoadedIssues:true&rows=0` abfragen und `response.numFound` auswerten. [Direkte Zählabfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper/select?q=hasLoadedIssues:true&rows=0). Für eine weitere Titelsuche kann dieselbe Bedingung als `fq=hasLoadedIssues:true` angewendet werden. Ein ungefiltertes `*:*` zählt auch zahlreiche andere Titel.
- `hasFulltext:true` kennzeichnet laut Titelschema einen Titel mit mindestens einer geladenen Volltextausgabe. Für Berichte über diese Markierung „Titel mit Volltext-Kennzeichnung“ schreiben. Ob eine bestimmte Ausgabe tatsächlich nach Wörtern durchsuchbar ist, über ihre Seiten im Index `newspaper-issues` prüfen. Bei der Auswertung je ZDB-ID können Titelkennzeichnung und nachgewiesener Seitentext voneinander abweichen. [Ausgaben mit durchsuchbarem Text](#ausgaben-mit-durchsuchbarem-text)
- Titel, Laufzeit (`progress`) und Ort gemeinsam prüfen. Ähnliche Namen oder Titelwechsel sind keine sicheren Identitätsbelege. Einen Portal-Link vor der Übergabe prüfen, statt die ZDB-ID in einen DDB-Objekt-Link einzusetzen.

### Ausgaben und Seiten (`newspaper-issues`)

| Fragestellung | Abfrage und Verwendung |
| --- | --- |
| Wie viele Ausgaben weist das Zeitungsportal nach? | Im Index `newspaper-issues` mit `q=type:issue&rows=0` den Wert `response.numFound` lesen. Diese Zahl ist für Statistiken und Auskünfte zu den indexierten Ausgaben maßgeblich. Für eine Ausgabenliste im selben Index die passenden Treffer abrufen. [Ausgaben zählen](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=type:issue&rows=0) |
| Welche Zeitungsportal-Datensätze findet die allgemeine DDB-Suche? | Im Index `search` mit `q=md_format:newspaper-mets` selektieren. Dessen Trefferzahl beschreibt die Objekte mit diesem Metadatenformat. Für die Datenpartnerzählung auf dieser Auswahl die Facette `dataprovider_id` auswerten. [Formatselektion im Objektindex](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=md_format:newspaper-mets&rows=0) |

Im Idealfall stimmen die beiden Trefferzahlen überein. Die Indizes werden unabhängig voneinander aufgebaut. Bei der Verarbeitung für `newspaper-issues` kann der Ausgabeneintrag fehlen, etwa wenn eine im METS referenzierte ALTO-Datei mit OCR-Text falsch verlinkt, fehlerhaft oder nicht abrufbar ist. Das ist eine plausible Erklärung für Abweichungen. Die Differenz allein belegt weder die Ursache bei einer bestimmten Ausgabe noch die Anzahl defekter ALTO-Dateien. Ausgaben ohne mitgelieferte OCR können als `type:issue` vorhanden sein.

Für Ausgabenlisten eines Titels den Zeitraum über `publication_date` filtern und mit `sort=sort.publication_date asc,id asc` chronologisch sortieren. Das [Beispiel zur Leipziger Frauen-Beilage](newspaper-media.md) führt vom geprüften Datumsfilter zum Bild- und OCR-Verzeichnis einer einzelnen Ausgabe.

- **Seiten zählen.** `q=type:page&rows=0` zählt alle für die Volltextsuche erfassten Seiteneinträge. Einige haben keinen indexierten Worttext. Für Seiten mit durchsuchbarem Text gilt `q=type:page AND plainpagefulltext:*`. Beide Zählungen lassen Seiten ohne Indexeintrag aus. Eine Quote für sämtliche digitalisierten Seiten setzt eine unabhängig belegte Gesamtseitenzahl voraus.
- **Bestätigte Suche nach Ausgaben eines Titels:** `q=zdb_id:3173001-2 AND type:issue` im Index `newspaper-issues`. Die ZDB-ID durch die des gewählten Titels ersetzen; mit `rows=0` nur zählen, mit einer kleinen Trefferzahl die Ausgaben abrufen. [Beispielabfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=zdb_id%3A3173001-2%20AND%20type%3Aissue&rows=0). Der Nutzer verlangt für Zeitungsportal-Recherchen ausdrücklich die beiden Zeitungsindizes, obwohl Ausgaben auch in `search` enthalten sind.
- Nützliche Ausgabefelder: `id,zdb_id,paper_title,publication_date,provider`. Seiten können zusätzlich `pagename,pagenumber,plainpagefulltext` liefern. Volltext nur bei Bedarf abrufen, nicht pauschal mit `fl=*`.
- `type` und `issue_id` sind im verlinkten Schema suchbar, aber nicht gespeichert. Sie können in der Antwort fehlen, obwohl ein Filter funktioniert. Gleiches gilt für weitere Felder mit `indexed="true"` und `stored="false"`.
- Ein bestätigter Ausgabentreffer kann eine DDB-Objekt-ID tragen. Seiten-IDs können dagegen Zusätze wie `-ocr_1_DDB_FULLTEXT` enthalten. Nicht durch blindes Abschneiden eine Objekt-ID erzeugen; die Zugehörigkeit zu einer Ausgabe über Metadaten beziehungsweise eine passende Indexabfrage belegen.
- `plainpagefulltext` enthält einfachen OCR-Text; `pagefulltext` kann eine externe OCR-Referenz enthalten. Einen Pfad nicht als Transkription ausgeben. OCR-Treffer am Seitenbild prüfen, besonders Namen, Daten und historische Schreibweisen.
- Für den öffentlichen OCR-Download `preview_reference` aus dem aktuellen Seitentreffer verwenden; dieses Feld kann eine ALTO-XML statt eines Bilds bezeichnen. `pagefulltext` enthielt in einem geprüften Beispiel nur einen internen `/data/altos/…`-Pfad. Die eigentlichen Seitenbilder über METS/MODS der Ausgabe auflösen, nicht über eine vermeintlich vollständige `/binaries`-Seitenliste. Das Vorgehen mit physischen Seitenknoten, OCR- und Bildverweisen steht in [Zeitungsmedien aus METS/MODS](newspaper-media.md).
- Spezielle Portal-Handler und `select` können unterschiedliche Parser und Standardfelder verwenden. Verhalten der Portaloberfläche nicht ungeprüft auf diese API-Abfragen übertragen.

#### Ausgaben mit durchsuchbarem Text

Für „In wie vielen Ausgaben kann man nach Wörtern suchen?“ verknüpfe im Index `newspaper-issues` die `issue_id` der passenden Seiten mit der `id` ihrer Ausgabe. Die Seitenbedingung `plainpagefulltext:*` verlangt indexierten Suchtext. Schon eine passende Seite genügt, jede Ausgabe zählt einmal. Ein Join allein auf `type:page` zählt auch Ausgaben, bei denen keine der verknüpften Seiten indexierten Suchtext enthält.

```text
q=type:issue
rows=0
seiten=type:page AND filter(plainpagefulltext:*)
facet=true
facet.query={!key=mitSuchtext join from=issue_id to=id v=$seiten}
```

Die Facette liefert beide Werte in derselben Antwort. Lies die durchsuchbaren Ausgaben aus `facet_counts.facet_queries.mitSuchtext` und alle Ausgaben aus `response.numFound`. Bei einem positiven Nenner ist der Anteil Zähler / Nenner × 100. Für eine bestimmte Ausgabenmenge begrenze die äußere Ausgabensuche auf diese Menge. Soll `response.numFound` unmittelbar den Zähler liefern, verwende dieselbe Seitenbedingung mit `fq={!join from=issue_id to=id v=$seiten}` anstelle der Facette. [Anteil im gesamten Portal](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=type%3Aissue&rows=0&facet=true&seiten=type%3Apage+AND+filter%28plainpagefulltext%3A%2A%29&facet.query=%7B%21key%3DmitSuchtext+join+from%3Dissue_id+to%3Did+v%3D%24seiten%7D&wt=json&omitHeader=false) · [Ausgaben mit durchsuchbarem Seitentext](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=type%3Aissue&rows=0&seiten=type%3Apage%20AND%20filter%28plainpagefulltext%3A%2A%29&fq=%7B%21join%20from%3Dissue_id%20to%3Did%20v%3D%24seiten%7D&wt=json&omitHeader=false)

#### Volltextsuche mit Trefferstellen

Bei `/newspaper-issues/select` ist das Standardfeld `paper_title`. Für eine Wortsuche im Zeitungsinhalt ausdrücklich `df=plainpagefulltext` und `fq=type:page` setzen. Bei identischem Suchbegriff, Jahr und Seitentyp lieferte nur die zweite der beiden geprüften Abfragen Treffer. [„Inflation“ im Standardfeld, 1923](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=Inflation&fq=type%3Apage%20AND%20publication_year%3A1923&rows=0&wt=json) · [„Inflation“ im Seitentext, 1923](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=Inflation&df=plainpagefulltext&fq=type%3Apage%20AND%20publication_year%3A1923&rows=0&wt=json)

Für eine inhaltliche Zeitungssuche empfiehlt der Nutzer `/newspaper-issues/select` mit **`df=plainpagefulltext`**. Der Volltext wird normalisiert, damit unterschiedliche Schreibweisen mit einer normalen Suche gefunden werden können. Zunächst damit beginnen; nur bei unplausiblen oder unzureichenden Ergebnissen gezielt Varianten ausprobieren. Normalisierung ist kein Nachweis, dass beliebige OCR-Fehler oder alle historischen Schreibweisen vollständig ausgeglichen werden.

Das verlinkte Schema beschreibt für den Feldtyp `text` unter anderem Zeichenmapping, Wortzerlegung, Kleinschreibung und eine Synonymdatei. Die Dateien dokumentieren einen Ansatz, nicht die vollständige produktive Abdeckung aller Schreibvarianten. Für die normale Suche keine unbekannten Regeln nachimplementieren oder automatisch große Mengen unscharfer Varianten erzeugen.

**Geprüftes Beispiel: Inflation im Jahr 1923.** Die vom Nutzer gelieferte Abfrage mit `q="Inflation"` funktioniert. Für den konkreten Auftrag zusätzlich Seitentyp und Erscheinungsjahr eingrenzen; ohne Jahresfilter sucht sie in allen Jahrgängen:

```text
GET https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select
df=plainpagefulltext
q="Inflation"
fq=type:page
fq=publication_year:1923
fl=id,pagenumber,paper_title,publication_date
rows=2
wt=json
echoParams=none
omitHeader=false
hl=On
hl.bs.type=SENTENCE
hl.fl=plainpagefulltext
hl.method=unified
hl.simple.pre=<Hit>
hl.simple.post=</Hit>
```

Parameter mit einem URL-Encoder zusammensetzen, beide `fq`-Werte erhalten. Die Anführungszeichen in `q` gehören zur Suchsyntax. Bei `hl.simple.pre` und `hl.simple.post` dagegen keine zusätzlichen wörtlichen Anführungszeichen mitsenden: Sie erscheinen sonst im zurückgegebenen Text. Genau das wurde mit der Originalabfrage beobachtet; die Fassung oben liefert `<Hit>Inflation</Hit>` ohne solche Zusatzzeichen.

Die Originalabfrage und die Ergänzung mit `type:page` sowie `publication_year:1923` wurden am 23. November 2026 mit jeweils zwei Treffern live geprüft. Der Jahresfilter funktioniert im Zeitungsindex; ihn nicht auf den DDB-Objektindex oder dessen nicht verfügbare Zeitfacetten übertragen. `publication_year` steht im verlinkten Schema als suchbares, nicht gespeichertes Feld. Den konkreten Erscheinungstag für die Quellenangabe aus `publication_date` lesen und prüfen.

**Antwort auswerten:** Dokumente stehen unter `response.docs`. Die Textausschnitte werden separat als `highlighting[doc.id].plainpagefulltext` geliefert, jeweils als Liste. Über die vollständige OCR-Seiten-ID zuordnen, nicht über die Reihenfolge oder eine verkürzte Ausgaben-ID. `fl` darf klein bleiben; für Trefferstellen muss nicht der ganze Volltext in den Dokumenten angefordert werden. Fehlende oder leere Hervorhebungen sind kein vollständiger Seitentext und allein kein Beleg gegen einen Treffer. `hl.bs.type=SENTENCE` fordert eine Satzgrenze für Ausschnitte an; fehlerhafte OCR-Satzzeichen können deren Qualität beeinträchtigen.

Trefferstellen dienen zur Vorauswahl. Vor einem historischen Zitat Wortlaut und Kontext am Seitenbild kontrollieren; die Hervorhebungsmarkierungen sind keine Bestandteile des Originals. Bei fehlender Bildprüfung den Text als ungeprüften OCR-Auszug kennzeichnen. Ein Suchtreffer belegt weder eine bestimmte Bildlizenz noch die gesamte Aussage einer Seite.

Diese Abfrage **direkt per HTTP** ausführen. Der aktuelle CLI-Helfer unterstützt keine `df`-/Highlighting-Optionen und gibt den zusätzlichen Block `highlighting` nicht aus. Die mit ihm verfügbare Feldsuche ist kein Ersatz für die hier dokumentierte Antwort mit Trefferstellen.

#### Eine konkrete Zeitungsseite verlinken

Vom Nutzer bestätigtes Muster für den Portalnachweis:

```text
https://www.deutsche-digitale-bibliothek.de/newspaper/item/{AUSGABEN-ID}?issuepage={pagenumber}
```

`pagenumber` bezeichnet die Seite beziehungsweise Position im Digitalisat und ist **nicht zwingend die gedruckte Seitenzahl**. Den gelieferten Wert unverändert als `issuepage` einsetzen, nicht um eins verschieben. Eine gedruckte Seitenangabe nur anhand des Bildes oder expliziter Metadaten ergänzen. Auch `pagename` nicht automatisch dafür verwenden: Es enthielt im geprüften Beispiel einen technischen ALTO-Namen.

Für einen Seitentreffer die Ausgaben-ID getrennt von der vollständigen OCR-Seiten-ID erhalten. Ein 32-stelliger Präfix vor dem OCR-Suffix ist bei dem bestätigten Beispiel die Ausgaben-ID; dieses Muster bei anderen IDs zunächst als Zuordnungskandidat behandeln. Die Beziehung lässt sich über `issue_id` prüfen, auch wenn dieses Feld in der Antwort fehlt. Dazu die Seitenabfrage mit `fq=issue_id:AUSGABEN-ID` eingrenzen und den konkreten Treffer über seine vollständige ID beziehungsweise `pagenumber` wiederfinden. Zusätzlich die Ausgabe mit `q=id:AUSGABEN-ID` und `fq=type:issue` prüfen; Titel und Datum abgleichen.

Geprüftes Beispiel, 23. November 2026:

```sh
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query newspaper-issues "type:page" --fq "issue_id:2AU5PMM66LWSDB4IHJNF4OR5MNPKCVQM" --fq "pagenumber:4" --fields "id,pagenumber,pagename,paper_title,publication_date" --rows 1
```

Die zugrunde liegende Seitenabfrage über `issue_id` lieferte vier OCR-Seiten mit `pagenumber` 1 bis 4. Die vierte trug beim Abruf die ID `2AU5PMM66LWSDB4IHJNF4OR5MNPKCVQM-ALTO1512392_DDB_FULLTEXT`. Der vom Nutzer genannte Suffix `ALTO2937817_DDB_FULLTEXT` wurde bei der aktuellen Suche nicht gefunden; daraus keine unbekannte Ursache oder allgemeine Regel für die Lebensdauer solcher IDs ableiten. Ausgabe und Seitenposition waren nachvollziehbar. Der separate Ausgabentreffer nennt die Karlsruher Zeitung, den 25. Februar 1836 und die ZDB-ID `2767301-7`.

Der vom Nutzer bestätigte [Portal-Link zu Seite 4](https://www.deutsche-digitale-bibliothek.de/newspaper/item/2AU5PMM66LWSDB4IHJNF4OR5MNPKCVQM?issuepage=4) verwendet die Ausgaben-ID und die Seitenposition, keinen OCR-Suffix. Der direkte HTML-Abruf lieferte eine Bot-Prüfseite; eine visuelle Kontrolle des Viewers wurde deshalb nicht durchgeführt. HTTP 200 allein nicht als erfolgreiche Sichtprüfung ausgeben. Bei der Quellenübergabe diesen Seitenlink als `portalUrl` erhalten; vollständige OCR-ID und Abrufstand zusätzlich dokumentieren. Die Zuordnung des passenden Bildmediums und dessen Rechte bleiben separat zu prüfen.

### Einrichtungen und Körperschaften (`organization`)

- **Bestätigte vereinfachte Zählregel für registrierte Einrichtungen:** Im Index `organization` mit `q=type:ddb-institution&rows=0` abfragen und `response.numFound` auswerten. Es gibt dabei keine zusätzliche Mindestanforderung an `count`. Der Gesamtindex enthält auch andere Körperschaftsdaten und ist deshalb ungefiltert nicht die gesuchte Zahl. [Direkte Zählabfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/organization/select?q=type%3Addb-institution&rows=0).
- `id`, `ddb_organization_id` und gegebenenfalls Normdaten-URIs sind unterschiedliche Kennungen. Eine Organisationskennung nicht an den Objekt-Medienendpunkt übergeben.
- Für Einrichtungen mit Sitz in einer Stadt den Typ `ddb-institution` und den konkreten Ortswert kombinieren, z. B. `q=type:ddb-institution&fq=city_de_fct:"Leipzig"`. `city_de_fct` ist ein gespeichertes, mehrwertiges Facettenfeld; mit `fl=id,preferredName,city_de_fct` ausgeben. Die Freitextsuche gewichtet bevorzugten Namen, Namensvarianten und Stadt. Bei der Zuordnung zum Datenpartner die ID prüfen. [Einrichtungen in Leipzig](https://api.deutsche-digitale-bibliothek.de/2/search/index/organization/select?q=type%3Addb-institution&fq=city_de_fct%3A%22Leipzig%22&fl=id%2CpreferredName%2Ccity_de_fct&rows=1&wt=json)
- `preferredName`, `label`, `hasItems` und `count` können helfen, sind aber nicht in jedem Dokument belegt. Fehlendes `hasItems` nicht als `false` lesen.
- Die zwischenzeitlich vorgeschlagene Datenpartner-Zählung über `type:ddb-institution AND count:[1 TO *]` wurde vom Nutzer korrigiert. Dafür stattdessen die folgende Facettenabfrage im Objektindex verwenden. Auch `hasItems:true` ist kein bestätigter Ersatz.

### Datenpartner (Facette im Index `search`)

**Maßgeblich sind die unterschiedlichen `dataprovider_id`-Werte im Objektbestand.** Laut Nutzer enthält dieses Feld die DDB-ID der tatsächlich liefernden Einrichtung. In Präsentationen bevorzugt **„Datenpartner“** schreiben. Übergeordnete Einrichtungen ohne eigene Lieferung nicht ergänzen und IDs nicht eigenständig nach Verbünden zusammenführen. Diese Regel ersetzt ausdrücklich die ältere Organisationsabfrage mit `count`.

**`provider_id` und `dataprovider_id` nicht verwechseln:** Die Facette `provider_id` kann laut Nutzer neben dem Datenpartner auch übergeordnete Einrichtungen und/oder Aggregatoren enthalten. Sie ist deshalb kein Ersatz für die Partnerzählung. `dataprovider_id` hat diese übergeordneten Einträge nicht und bezeichnet die tatsächlich liefernde Einrichtung. Diese Beziehung zwischen Einrichtungen ist von archivischen Objekthierarchien zu unterscheiden.

[Bestätigte Facettenabfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=*:*&rows=0&facet=on&facet.field=dataprovider_id&f.dataprovider_id.facet.matches=.%7B32%7D&facet.limit=-1&facet.mincount=1), am 23. November 2026 live geprüft:

```text
GET https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select
q=*:*                         # gesamter Objektbestand
rows=0                        # keine Objektdokumente ausgeben
wt=json
facet=on
facet.field=dataprovider_id
f.dataprovider_id.facet.matches=.{32}
facet.limit=-1                # alle passenden Facettenwerte
facet.mincount=1              # nur IDs mit mindestens einem Treffer
```

Die Parameter mit einem URL-Encoder zusammensetzen; die Kommentare gehören nicht zur Anfrage. Das bestätigte Muster `.{32}` unverändert übernehmen. Es begrenzt die Facettenwerte auf 32 Zeichen; nicht ungeprüft weitere Kriterien hinzufügen.

**Auswertung:** `facet_counts.facet_fields.dataprovider_id` lesen. In der geprüften JSON-Standardantwort ist das eine abwechselnde Liste aus ID und Trefferzahl: `["ID_A", 123, "ID_B", 456, ...]`. Die unterschiedlichen IDs an den Positionen 0, 2, 4 usw. zählen. Weder die Trefferzahlen summieren noch `response.numFound` als Datenpartnerzahl verwenden; Letzteres zählt Objekte. Die gesamte Listenlänge würde IDs und Zahlen doppelt zählen. Bei anderer JSON-Darstellung die Struktur zuerst prüfen.

Fehlende Facettendaten, ungerade Listenlänge oder unvollständige Antworten nicht als Null Datenpartner behandeln. Für eine Gesamtzahl dürfen die Facettenwerte nicht durch ein kleineres `facet.limit` abgeschnitten sein. Die Abfrage-URL, Parameter, Zahl unterschiedlicher IDs, Abrufzeit und Antwortmetadaten als Nachweis festhalten. `numFoundExact` bezieht sich auf die Objekttreffer und ist allein kein Vollständigkeitsnachweis für Facetten.

Diese spezielle Abfrage direkt per HTTP abrufen: Der aktuelle `query`-Helfer unterstützt keine Facettenparameter und gibt `facet_counts` nicht aus. Die `rows=0`-Facettenabfrage lädt keine Millionen Objektdokumente. Aus der Kennzahl keine Aussage über Vertragsstatus oder Zeitpunkt der letzten Lieferung ableiten.

**Zeitungsportal-Datenpartner:** Laut Nutzer dieselbe Facettenzählung im Index `search` verwenden, mit `q=md_format:newspaper-mets` statt `q=*:*`. Alle übrigen Parameter einschließlich `facet.limit=-1`, `facet.mincount=1` und `f.dataprovider_id.facet.matches=.{32}` beibehalten. [Bestätigte Abfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=md_format:newspaper-mets&rows=0&facet=on&facet.field=dataprovider_id&f.dataprovider_id.facet.matches=.%7B32%7D&facet.limit=-1&facet.mincount=1).

Die Partnerzählung umfasst auch Einrichtungen, deren Ausgaben ohne Volltext vorliegen. Deshalb die Facette ohne OCR-Filter auswerten. Für die [Zahl der indexierten Ausgaben](#ausgaben-und-seiten-newspaper-issues) gilt die eigene Abfrage im Index `newspaper-issues`.

### Personen (`person`)

- IDs können GND-URIs sein, beispielsweise `http://d-nb.info/gnd/118588443` für Emmy Noether. Diese als Normdatenkennung erhalten.
- `preferredName`, `variantName`, Lebensdaten und gegebenenfalls Orte für die Identifikation nutzen. Gleichnamige Personen nicht zusammenführen; Zeichenketten mit Lebensdaten nicht ohne Prüfung als ISO-Datum interpretieren.
- Für die Disambiguierung gezielt nach einem Wirkungsort (`fq=placeOfActivity:Göttingen`) und einem gelieferten Geburtsjahr (`fq=dateOfBirth_de:1882`) filtern. Die freie Personensuche gewichtet Namen und durchsucht u. a. Geburts- und Sterbeort; der Wirkungsort steht außerhalb ihrer `qf`-Liste. `dateOfBirth_de` ist ein Anzeigetext. Für eine Zeitspanne definiert das Schema `dateOfBirth` und `dateOfDeath` als `DateRangeField`. Bei der API-Prüfung waren diese Felder und `variant_id` unbelegt. Vor einer Auswertung ihre aktuelle Belegung prüfen. [Emmy Noether über Namen, Wirkungsort und Jahr](https://api.deutsche-digitale-bibliothek.de/2/search/index/person/select?q=preferredName%3ANoether&fq=placeOfActivity%3AG%C3%B6ttingen&fq=dateOfBirth_de%3A1882&fl=id%2CpreferredName%2CdateOfBirth_de%2CplaceOfActivity&rows=1&wt=json) · [Belegung der strukturierten Felder](https://api.deutsche-digitale-bibliothek.de/2/search/index/person/select?q=%2A%3A%2A&rows=0&facet=true&facet.query=dateOfBirth%3A%5B%2A%20TO%20%2A%5D&facet.query=dateOfDeath%3A%5B%2A%20TO%20%2A%5D&facet.query=variant_id%3A%5B%2A%20TO%20%2A%5D&wt=json)
- Ein Personentreffer zählt einen Normdatensatz, nicht dessen Erwähnungen in DDB-Objekten. Zugehörige Objekte über eine gesonderte Abfrage im Index `search` recherchieren; die bestätigte Verknüpfung verwendet `affiliate_fct_role_normdata`.

**GND-Personenbezüge im Objektindex:** Der Nutzer nennt für Johann Wolfgang von Goethe die GND-URI `http://d-nb.info/gnd/118540238` und unterscheidet folgende Abfragen:

| Suchziel im bestätigten Beispiel | Ausdruck für `q` im Index `search` |
| --- | --- |
| Goethe als Beteiligter, beispielsweise als Verfasser seiner Werke | `affiliate_fct_role_normdata:("http://d-nb.info/gnd/118540238_1_affiliate_fct_involved")` |
| Goethe wird thematisiert | `affiliate_fct_role_normdata:("http://d-nb.info/gnd/118540238_1_affiliate_fct_subject")` |

Beide Abfragen wurden am 23. November 2026 mit jeweils zwei Treffern live geprüft. Die [Beteiligungsabfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=affiliate_fct_role_normdata%3A%28%22http%3A%2F%2Fd-nb.info%2Fgnd%2F118540238_1_affiliate_fct_involved%22%29&rows=2&fl=id,label,affiliate) lieferte unter anderem Bände von Goethes Werken; die [Themenabfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=affiliate_fct_role_normdata%3A%28%22http%3A%2F%2Fd-nb.info%2Fgnd%2F118540238_1_affiliate_fct_subject%22%29&rows=2&fl=id,label,affiliate) unter anderem Literatur über Goethe. Das belegt den Suchweg, nicht die Vollständigkeit eines Werkverzeichnisses oder die Eignung jedes Treffers für eine Illustration.

Mit dem bestehenden Helfer sind diese Feldabfragen möglich:

```sh
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query search 'affiliate_fct_role_normdata:("http://d-nb.info/gnd/118540238_1_affiliate_fct_involved")' --fields "id,label,affiliate" --rows 2
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query search 'affiliate_fct_role_normdata:("http://d-nb.info/gnd/118540238_1_affiliate_fct_subject")' --fields "id,label,affiliate" --rows 2
```

Die GND-URI ist Teil eines zusammengesetzten Facettenwerts. Für eine andere Person deren eindeutig identifizierte URI verwenden und das Muster mit wenigen Treffern prüfen. Die belegte URI-Schreibweise einschließlich `http://`, die Anführungszeichen und die Suffixe erhalten; den gesamten Parameter anschließend URL-kodieren. Ein HTTP-/HTTPS-Redirect beim Öffnen eines Normdatensatzes ist kein Beleg für austauschbare Indexwerte. Laut Nutzer ist die `1` stets vorhanden; andere Werte wie `2` sind ihm nicht bekannt. Ihre genaue Bedeutung ist weiterhin ungeklärt. `_1_` im bestätigten Suchmuster unverändert lassen, daraus aber keine allgemeine Schemagarantie oder Rollenkennung ableiten.

**Konkrete Rolle im View prüfen:** Laut Nutzer umfasst `involved` neben Urheberschaft auch Herausgeber, Übersetzer, Fotografen und weitere Beteiligungsrollen. Der Filter allein belegt deshalb weder Autorenschaft noch die Urheberschaft des konkreten Fotos. Für die genauere Rolle `GET /2/items/{objekt_id}/view` mit `Accept: application/json` abrufen und die beschrifteten Objektmetadaten lesen. `subject` bestätigt den thematischen Suchbezug, unterscheidet für sich genommen aber nicht zwischen einer Darstellung und einer Erwähnung der Person.

Am 23. November 2026 lieferte der [View von Goethes Werken, Band 40](https://api.deutsche-digitale-bibliothek.de/2/items/236MDWOO75ORCPAEJ6IPJN7YBOUEWMT2/view) HTTP 200. Unter `item.fields[]` mit `usage: "display"` enthielt `field[]` einen Eintrag mit `name: "Urheber"`; dessen `value[]` verband `content: "Goethe, Johann Wolfgang von (Verfasser)"` mit `resource: "http://d-nb.info/gnd/118540238"`. Das belegt für diesen Treffer die Rolle Verfasser. Feldbezeichnungen, Inhalte und vorhandene Normdaten-URIs gemeinsam auswerten; weder die Feld-ID dieses Beispiels noch die Klammernotation als universelles Rollenschema voraussetzen. Kontext zusammengehörender Ereignisfelder erhalten. Fehlt eine spezifische Rolle, nur die belegte Beteiligung nennen oder die Zuschreibung offenlassen. Ein belegter Werkurheber ist nicht automatisch der Fotograf des Digitalisats; dessen Credits weiterhin am ausgewählten Binaries-Eintrag prüfen.

In der Live-Antwort wurde `affiliate_fct_role_normdata` trotz Anforderung in `fl` nicht ausgegeben; die Suche funktionierte dennoch. Den Suchbezug deshalb über die vollständige Abfrage dokumentieren. `affiliate` enthielt mehrere Namen, einschließlich Verlagen, ohne eine Zuordnung zu konkreten Rollen. Weder Listenpositionen noch Namensähnlichkeit als Rollenbeleg verwenden. Medien und ihre Rechte unabhängig vom Personenbezug prüfen.

## Freitextsuche und Facetten

Für eine thematische Suche empfiehlt der Nutzer den Default-SearchHandler mit freiem `q`. Die API-Route bleibt `/2/search/index/search/select`: Sie verwendete bei der Prüfung am 23. November 2026 bereits eDisMax. Ein probeweiser Wechsel auf `/search` lieferte 404. Den Solr-Handlernamen nicht ungeprüft als anderen API-Pfad verwenden.

**Servervorgaben beibehalten.** Beim Vergleich am 25. November 2026 stimmte die `qf`-Liste von `search/select` in Konfiguration und öffentlicher API überein. Die eDisMax-Suche gewichtet `label` und Titel höher als z. B. `view`, Material/Technik und Besitzwechsel. Titel-, Ansichts- und weitere Fachfelder werden auch in englischen und französischen Fassungen berücksichtigt. Die serverseitigen Gewichte übernehmen. Für einen vorgeschriebenen Feldwert `fq` verwenden. Aus `q.op=AND` allein folgt bei `mm=1` keine Garantie, dass jeder eingegebene Begriff enthalten ist. [Wirksame Suchparameter prüfen](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=Goethe&fl=id&rows=1&wt=json&echoParams=all&omitHeader=false)

| Facette | Verwendung bei der Vorauswahl |
| --- | --- |
| `objecttype_fct` | Objekttypen anhand tatsächlich vorkommender Werte eingrenzen, etwa `Fotografie` |
| `type_fct` | Laut Nutzer Medientyp des Originalobjekts, nicht Dateiformat des Digitalisats; belegte Codes und URIs siehe unten |
| `mimetype_fct` | Liefert MIME-Typen zum Objektbestand. Für die Vorauswahl z. B. auf `mimetype_fct:"image/jpeg"` filtern. Das tatsächlich verwendete Bild, seinen MIME-Typ und die Rechte im `/binaries`-Eintrag prüfen. |
| `keywords_fct` | Schlagwörter als zusätzliche Suchhinweise; laut Nutzer uneinheitlich belegt, kein verlässlich geordneter Thesaurus |
| `place_fct` | Mischung verschiedener Ortsbezüge und unvollständig; nur als optionale Eingrenzung verwenden, nicht als alleinigen Suchweg |

**Originalobjekt und Digitalisat unterscheiden:** `type_fct` bezieht sich nach der ausdrücklichen Klarstellung des Nutzers auf das Original. Ein Buch kann deshalb den Typ „Text“ haben, obwohl seine digitalisierten Seiten als JPEG vorliegen. Das [Vokabular für Bild](http://ddb.vocnet.org/medientyp/mt002) und [Text](http://ddb.vocnet.org/medientyp/mt003) bestätigt diese Einordnung auch für Faksimiles und Bilder von Texten. Für visuell geeignete Abbildungen daher nicht pauschal auf `type_fct:mediatype_002` beschränken. Den Dateityp des ausgewählten Mediums anhand seiner Medienmetadaten und des gelieferten Content-Type bestimmen.

Die [ältere OpenAPI-Dokumentation](https://api.deutsche-digitale-bibliothek.de/OpenAPI) enthält unter `search_type_fct` eine Code-/URI-Tabelle. Die folgenden deutschen Bezeichnungen und Statuswerte wurden am 23. November 2026 zusätzlich direkt aus den RDF-Antworten des Vokabulars gelesen:

| Code | Bezeichnung | Begriffs-URI | Vokabularstatus |
| --- | --- | --- | --- |
| `mediatype_001` | Audio | [mt001](http://ddb.vocnet.org/medientyp/mt001) | `approved` |
| `mediatype_002` | Bild | [mt002](http://ddb.vocnet.org/medientyp/mt002) | `approved` |
| `mediatype_003` | Text | [mt003](http://ddb.vocnet.org/medientyp/mt003) | `approved` |
| `mediatype_004` | Volltext | [mt004](http://ddb.vocnet.org/medientyp/mt004) | `deprecated` |
| `mediatype_005` | Video | [mt005](http://ddb.vocnet.org/medientyp/mt005) | `approved` |
| `mediatype_006` | Sonstiges | [mt006](http://ddb.vocnet.org/medientyp/mt006) | `deprecated` |
| `mediatype_007` | Ohne Digitalisat | [mt007](http://ddb.vocnet.org/medientyp/mt007) | `approved` |
| `mediatype_008` | Institution | [mt008](http://ddb.vocnet.org/medientyp/mt008) | `deprecated` |
| `mediatype_010` | 3D-Modell | [mt010](http://ddb.vocnet.org/medientyp/mt010) | `approved` |

Vokabularstatus ist keine Aussage über Nutzungsrechte. Veraltete Codes beim Lesen von Quelldaten erhalten; keine eigene Ersetzung erfinden. Die ältere API-Tabelle nennt `mediatype_007` noch „No media type“ und enthält `mediatype_010` nicht. Die aktuelle Facettenprobe lieferte dagegen auch `mediatype_010`; seine Bedeutung wurde anschließend am Begriff selbst geprüft. Die Tabelle ist eine geprüfte Zuordnung, keine Garantie, dass künftig keine weiteren Codes vorkommen. Den bestätigten Filter `digitalisat:true` für die entsprechende Kennzahl beibehalten; aus einem Typcode keine neue Zählregel ableiten.

Für maschinenlesbare Begriffe war ein Abruf der angegebenen HTTP-URI mit `Accept: application/rdf+xml` erfolgreich; er führte zu `/rdf/medientyp/mt…`. `skos:notation`, sprachspezifisches `skos:prefLabel` und den Status auswerten. Den Begriffs-URI unverändert erhalten, nicht mit der technischen RDF-Abrufadresse ersetzen. Alte Enum-Kurzwerte wie `002` aus der OpenAPI-Datei nicht ungeprüft als Solr-Filter übernehmen: Die aktuelle Facette liefert vollständige Codes wie `mediatype_002`.

**Ortsbezogen recherchieren:** Laut Nutzer vermischt `place_fct` unterschiedliche Ortsrollen und ist nicht vollständig. Bei einem Thema wie „Industrialisierung in Sachsen“ zunächst breit mit Themenbegriff und Ortsnamen recherchieren; Treffer ohne einen passenden Facettenwert nicht pauschal ausschließen. Die normale Freitextsuche durchsucht ihre konfigurierten Suchfelder, nicht nachweislich jedes gespeicherte Feld. Aus dieser breiten Suche deshalb ebenfalls keine Vollständigkeitsgarantie ableiten. Am einzelnen Objekt den tatsächlichen Ortsbezug prüfen: dargestellter Ort, Entstehungsort oder thematischer Bezug können auseinanderfallen. Den Standort der bereitstellenden Einrichtung nicht ohne Beleg als Ort des Motivs verwenden. Eine zusätzliche Facetteneingrenzung ist möglich, sollte aber durch eine breitere Suche ergänzt werden.

Zuerst passende Facettenwerte aus der eigenen Treffermenge ermitteln. Für eine kleine Übersicht beispielsweise direkt per HTTP:

```text
GET https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select
q=Industrialisierung
rows=0
wt=json
facet=true
facet.field=objecttype_fct
facet.field=type_fct
facet.field=keywords_fct
facet.limit=5
facet.mincount=1
```

Die wiederholten Parameter mit einem URL-Encoder erhalten. Werte und Häufigkeiten stehen unter `facet_counts.facet_fields`; die Standardantwort enthält abwechselnd Wert und Anzahl. `facet.limit=5` liefert nur eine Auswahl, keinen vollständigen Wertebestand. Der aktuelle CLI-Helfer unterstützt diese Facettenparameter und die Ausgabe von `facet_counts` nicht; `--fields` ist dafür kein Ersatz.

Die Abfrage lieferte am 23. November 2026 unter anderem `Fotografie` als Objekttyp. Eine anschließende Suche mit `q=Industrialisierung` und `fq=objecttype_fct:"Fotografie"` funktionierte. Das ist eine mögliche Eingrenzung, keine allgemeine Bildsuchregel: Druckgrafiken, Karten und andere geeignete Medien würden dabei ausgeschlossen. Freitextrelevanz und Trefferzahl belegen weder Motivpassung noch Zeitraum oder Nachnutzbarkeit. `digitalisat:true` ist ebenfalls kein Bildfilter. Nach der Vorauswahl das konkrete Medium und seine Metadaten prüfen; akzeptierte Medien und Lizenzen bestimmt der Nutzer.

Schlagwortvarianten und zusammengesetzte Werte unverändert als Quelldaten erhalten. Falls eine direkte Antwort Rechtschreibvorschläge liefert, diese als Vorschläge behandeln und Suchbegriffe nicht unbemerkt ersetzen. Vorhandene Spellcheck-Vorgaben garantieren keine Vorschläge in jeder Antwort; der CLI-Helfer gibt einen zusätzlichen `spellcheck`-Block derzeit nicht weiter.

## Zeitangaben: `begin_time` und `end_time`

**Historische Datierung im Objektindex.** `begin_time` und `end_time` sind im aktuellen Schema mehrwertige numerische Felder vom Typ `timeInDays` (`LongPointField`). Die API-Probe lieferte Tageszahlen als Listen. Für eine Datierung die unten beschriebenen Grenzen verwenden. `last_update` ist dagegen ein einzelner Zeitstempel als Zeichenkette und beschreibt die Bearbeitung des Datensatzes. Ähnlich benannte `time_*_fct` aus älteren Hinweisen sind keine deklarierten Felder dieses Schemas. [Datierung und Bearbeitungszeit am selben Objekt](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=id%3A236MDWOO75ORCPAEJ6IPJN7YBOUEWMT2&fl=id%2Cbegin_time%2Cend_time%2Clast_update&rows=1&wt=json)

**`TO` großschreiben.** Die Variante mit kleinem `to` aus dem gelieferten Link lieferte ebenfalls HTTP 200, aber eine andere Treffermenge, darunter einen Treffer ohne die angeforderten Zeitfelder. Ein erfolgreicher HTTP-Status allein bestätigt deshalb nicht die beabsichtigte Bereichssuche. [Geprüfte Anfrage mit `TO`](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=begin_time%3A%5B738887%20TO%20800000%5D&rows=2&fl=id,label,begin_time,end_time). Eckige Klammern schließen die Grenzen ein. Für eine thematische Suche den Zeitfilter als `fq` ergänzen; `q` bleibt für die Suchbegriffe verfügbar.

### Tageszahlen berechnen

Der bereits genannte [TimeParser.java](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-spark/raw/src/main/java/de/fiz/ddb/spark/transformation/util/timeparser/TimeParser.java) berechnet in `getCalendarAsIndexDays` aus Jahr, Monat und Tag eines UTC-`GregorianCalendar`:

```text
Indextag = getTimeInMillis() / 86400000L + 719164
```

Das sind Tageszahlen, keine Jahreszahlen oder Unix-Sekunden. Die Java-Kalenderrechnung einschließlich Ganzzahldivision erhalten; insbesondere vor dem Kalenderwechsel oder bei Angaben vor Christus nicht ungeprüft durch einen anderen Kalenderalgorithmus ersetzen. Für die folgenden Daten wurde die UTC-Tagesrechnung nachvollzogen:

| Datum | Indextag |
| --- | ---: |
| 1. Januar 1801 | 657438 |
| 31. Dezember 1900 | 693961 |
| 1. Januar 2024 | 738887 |

Der [TimeSpanParser.java](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-spark/raw/src/main/java/de/fiz/ddb/spark/transformation/util/timeparser/timespanning/TimeSpanParser.java) interpretiert normalisierte Angaben wie `um 1850` als 1848–1852 und `19. Jahrhundert` als 1801–1900. Diese Beispiele sind aus dem Code abgeleitet; der vollständige produktive Ingest wurde dafür nicht ausgeführt. Originalangaben wie „um“ oder „vermutlich“ trotz numerischer Grenzen erhalten. Leere oder nicht interpretierbare Eingaben können ohne verwertbare Zeitwerte bleiben.

### Zeitraum passend zum Suchziel filtern

Für einen Zielzeitraum mit Anfang `A` und Ende `B` sind folgende Abfragen möglich. `A` und `B` vor dem Abruf durch berechnete Tageszahlen ersetzen:

| Vorauswahl | Filterausdruck |
| --- | --- |
| Anfang liegt im Zielzeitraum | `begin_time:[A TO B]` |
| Ende liegt im Zielzeitraum | `end_time:[A TO B]` |
| Mögliche Überlappung | `begin_time:[* TO B] AND end_time:[A TO *]` |
| Anfang und Ende liegen im Zielzeitraum | `begin_time:[A TO B] AND end_time:[A TO B]` |

Die Interpretation als überlappende beziehungsweise vollständig enthaltene Spanne setzt zusammengehörende, gültige Werte mit Anfang ≤ Ende voraus. Die Suche prüft Feldbedingungen, nicht diese fachliche Zuordnung. In einer Live-Stichprobe kamen auch offensichtlich unplausible oder umgekehrte Grenzen vor. Mehrwertige Listen nicht ohne Beleg positionsweise zu Spannen verbinden. Zeitwerte am Treffer plausibilisieren; fehlende Grenzen und Filterausschlüsse bedeuten nicht automatisch, dass das Objekt zeitlich unpassend ist. Der Filter auf den Anfang allein findet keine Spanne, die früher beginnt und in den Zielzeitraum hineinreicht.

Beispiel für das 19. Jahrhundert mit dem vorhandenen Helfer:

```sh
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query search "Industrialisierung" --fq "begin_time:[* TO 693961]" --fq "end_time:[657438 TO *]" --fields "id,label,begin_time,end_time" --rows 5
```

Die kombinierte Filterung wurde zusätzlich am bekannten Objekt `236MDWOO75ORCPAEJ6IPJN7YBOUEWMT2` geprüft: Mit beiden Grenzen innerhalb `[657438 TO 693961]` blieb der Treffer erhalten; er lieferte `begin_time: [668030]` und `end_time: [668394]`. Der View nennt dazu Veröffentlichung 1830. Das bestätigt diesen Prüffall, keine vollständige oder fehlerfreie Zeiterschließung aller DDB-Objekte.

**Fachliche Bedeutung am Objekt lesen:** Aus dem Parser und den Feldnamen folgt nicht, ob ein Wert Werkentstehung, dargestelltes Ereignis, Veröffentlichung oder Digitalisierung meint. Datierung, ursprüngliche Formulierung und Rolle getrennt festhalten. Bei „Bildern aus dem 19. Jahrhundert“ Entstehungszeit und dargestellte Epoche unterscheiden; ein späteres Bild über ein historisches Ereignis nicht als zeitgenössisch ausgeben. Eine ergänzende Suche ohne Zeitfilter kann Treffer mit fehlenden oder ungeeigneten Zeitwerten erschließen, liefert aber ebenfalls keine Vollständigkeitsgarantie.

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
