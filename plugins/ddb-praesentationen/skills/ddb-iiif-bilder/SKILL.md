---
name: ddb-iiif-bilder
description: Recherchiere DDB-Objekte, Zeitungen, Organisationen, Personen und Hierarchien. Ermittle Erscheinungsorte und GND-Normdaten mit Entity Facts, regionale Bestände und Aktualisierungen je Datenpaket. Rufe Medien über DDB-API und IIIF mit Portalnachweis und Rechteangaben ab.
---

# DDB recherchieren und Medien über REST und IIIF abrufen

Beantworte Recherchefragen direkt mit passenden Nachweisen. Für eine Objektauswahl eignen sich Originaltitel, Einrichtung und Portal-Link, für eine statistische Frage die belegte Zahl samt Zählregel und Stand. Beim Wunsch nach nutzbaren Medien kommen die Prüfung der tatsächlichen Datei und ihrer Rechte hinzu.

**Verbindliche Quellenregel für Statistiken:** Ermittle jede DDB- und Portalstatistik direkt aus der DDB-API. Belege jede Zahl mit Abfrage, Zähleinheit und Abrufstand. Für historische Vergleiche sind datierte, vollständig dokumentierte Ergebnisse früherer DDB-API-Abfragen zulässig. Fehlt ein belastbarer API-Nachweis, lasse die Kennzahl im Bericht weg oder erkläre bei einer direkten Frage die Datenlücke. Portaltexte, Notebook-Ausgaben, frühere Folien und Schätzungen dürfen keine Statistik liefern.

## Suchindex auswählen

Für Zeitungskarten, Erscheinungsorte oder Hintergrundangaben zu einer bekannten GND-ID nutze [Erscheinungsorte und Entity Facts](knowledge/zeitungsorte.md). Eine Ortsfacette liefert Titelzahlen auch ohne Kartenkoordinaten. Für einzelne Titel und Normdatensätze gibt es einen gezielten Abruf.

Für „Welche Einrichtungen aus Sachsen liefern an die DDB?“ oder einen Ländervergleich nutze die [Bundeslandauswertung nach Standort der Datenpartner](knowledge/bundeslaender.md). Geht es um Darstellungen von Sachsen oder dort entstandene Werke, prüfe den Ortsbezug am Objekt.

DDB-Labs-Notebooks liefern Abfragebeispiele. Gleiche ihre Filter, Zähleinheiten und Beschriftungen mit den vereinbarten Zählregeln und aktuellen API-Antworten ab. Wenn eine fachliche Deutung offenbleibt und das Ergebnis verändert, beschreibe den Unterschied anhand eines Treffers oder einer Zahl und frage nach.

Für „Was ist neu?“, Wochenberichte oder Änderungen je Datenpartner nutze [Aktualisierungen nach Datenpaket und Einrichtung](knowledge/bestandsupdates.md). Der mitgelieferte Helfer zählt Objekte nach ihrer letzten Aktualisierung. Gib die Bezugsgröße und den Abrufstand mit dem Ergebnis weiter. Für [Berichte](../ddb-berichte/SKILL.md) gilt die DDB-API als einzige inhaltliche Quelle, auch für Beispiele und Begleittexte.

Ermittle die Zeitungstitel für einen Berichtszeitraum ausschließlich über die DDB-API. Die redaktionelle Neuzugangsliste des Zeitungsportals ist als Quelle ausgeschlossen. Wähle die Zeitungspakete im Index `search`, löse alle zugehörigen ZDB-IDs in `newspaper-issues` auf und gleiche die Ausgabenkennungen ab. Ein Paket kann viele Titel, ein Titel mehrere Pakete umfassen. Der Zeitstempel einer Ausgabe lässt offen, ob ihr Titel erstmals aufgenommen oder geändert wurde. [Abfragen und Zuordnung](knowledge/bestandsupdates.md#zeitungstitel-im-berichtszeitraum) · [Berichts-Skill](../ddb-berichte/SKILL.md)

Für andere Indexabfragen ziehe den passenden Abschnitt der [API- und Indexreferenz](knowledge/api-search.md) heran. Sie enthält die Dokumentation für API 1 und 2, alle sechs Schema-/Konfigurationspaare, Feld- und ID-Unterschiede sowie geprüfte Abfragen. API 1 dient als historische Ergänzung; übertrage Hinweise nur nach Prüfung auf API 2.

Verwende `search` für DDB-Objekte, `newspaper` für Zeitungstitel, `newspaper-issues` für Ausgaben oder Seiten, `organization` für Einrichtungen und Körperschaften sowie `person` für Personennormdaten. Zeitungstitel im Portal benötigen den Filter `hasLoadedIssues:true`; Ausgaben und Seiten werden mit `type:issue` beziehungsweise `type:page` getrennt. Im Index `search` ist die ungefilterte Abfrage `q=*:*` die bestätigte Zählregel für die DDB-Gesamtzahl; `q=digitalisat:true` zählt Objekte mit Digitalisat. Diese Regeln nicht auf andere Indizes übertragen. Für Kennzahlen zusätzlich Zähleinheit, Filter, Abrufzeit und Einschränkungen dokumentieren.

`digitalisat:true` bedeutet laut Nutzer mindestens ein Digitalisat samt Vorschaubild in der DDB. Der Medientyp ist dadurch nicht bestimmt. Für eine konkrete Bild-, Audio-, Video- oder 3D-Auswahl die tatsächlichen Medien prüfen; aus dem Flag allein weder einen bestimmten Dateityp noch Nutzungsrechte ableiten.

ZDB-IDs, GND-URIs und Seiten-IDs unverändert erhalten und für die jeweilige Einheit den belegten Link verwenden. Eine Fakten- oder Normdatenrecherche mit Quellen und erkennbaren Unsicherheiten beantworten. Die Medienauswahl wird bei der Nachnutzung konkreter Medien relevant.

Personen nach der Identifikation über ihre GND-URI mit `search` verknüpfen: Die [API- und Indexreferenz](knowledge/api-search.md) enthält geprüfte Goethe-Abfragen über `affiliate_fct_role_normdata` für `involved` und `subject`. Beteiligungs- und Themenbezug getrennt recherchieren. `involved` umfasst auch Herausgeber, Übersetzer und Fotografen. Konkrete Rollen im View (`/2/items/{objekt_id}/view`) prüfen; eine Namensliste oder der Suchfilter allein reicht für die Zuschreibung nicht. Werkurheber und Fotograf des ausgewählten Digitalisats unterscheiden.

Für Statistiken und Anfragen zu **Zeitungsausgaben** ist `newspaper-issues` mit `q=type:issue` maßgeblich. Für die Anzahl `rows=0` setzen und `response.numFound` auswerten. Im allgemeinen Index `search` selektiert `md_format:newspaper-mets` ebenfalls Zeitungsportal-Datensätze. Die unabhängige Indexierung kann zu abweichenden Trefferzahlen führen. Für Titel gilt der Index `newspaper`. `type:page` zählt die für die Volltextsuche erfassten Seiten. Für durchsuchbare Ausgaben muss mindestens eine verknüpfte Seite indexierten Worttext in `plainpagefulltext` enthalten. [Abfragen zu Ausgaben und Seiten](knowledge/api-search.md#ausgaben-und-seiten-newspaper-issues) · [Ausgaben mit durchsuchbarem Text zählen](knowledge/api-search.md#ausgaben-mit-durchsuchbarem-text)

Datenpartner über die unterschiedlichen 32-stelligen `dataprovider_id`-Werte der vollständigen Facette im Index `search` zählen. Für Zeitungsportal-Datenpartner gilt dabei `q=md_format:newspaper-mets` ohne OCR-Filter. `provider_id` kann auch übergeordnete Einrichtungen und Aggregatoren enthalten. Die ältere Zählung über das Organisationsfeld `count` ist ebenfalls abgelöst. Archivhierarchien liegen separat und erfordern keinen Ausschlussfilter bei der Objektzählung in `search`.

Für eine Wortsuche auf Zeitungsseiten im Index `newspaper-issues` ausdrücklich `df=plainpagefulltext` und `fq=type:page` setzen. Das Standardfeld von `/select` ist der Zeitungstitel (`paper_title`). Für Originalzitate die OCR-Treffer am Seitenbild prüfen. Die [API- und Indexreferenz](knowledge/api-search.md#volltextsuche-mit-trefferstellen) zeigt den direkten Abruf mit Jahresfilter und hervorgehobenen Fundstellen.

Für Hierarchiekontext `nodes` beziehungsweise `/2/items/{DDB-ID}/parents` verwenden. `id` ist die DDB-ID, `parent` die Eltern-ID; `hierarchy_id` ist veraltet. `aggregationEntity:true` kennzeichnet ein reines, nicht suchbares Aggregationsobjekt, `false` ein informationstragendes, suchbares Objekt. Elternantworten können das Ausgangsobjekt enthalten. Mit den aktuell verfügbaren DDB-Daten arbeiten und erkennbare Lücken festhalten; die Recherche hängt nicht von der Klärung interner Aktualisierungsabläufe ab. Details und lexikografische Sortierung stehen in der Referenz; Medien und Rechte separat prüfen.

## DDB-Objekte suchen

Thematisch mit freiem `q` und den Servervorgaben des eDisMax-Default-Handlers beginnen; die geprüfte API-Route bleibt `/select`. Bei Bedarf die tatsächlichen Werte von `objecttype_fct`, `type_fct` und `keywords_fct` zur Eingrenzung nutzen. `type_fct` beschreibt das Originalobjekt: Ein Buch kann „Text“ sein, obwohl sein Digitalisat aus JPEG-Bildern besteht. Die Bildauswahl deshalb nicht pauschal auf den Originaltyp „Bild“ beschränken. Schlagwörter sind uneinheitlich; keine universelle Filterkombination oder Bedeutungen unbekannter Codes erfinden. Die [API- und Indexreferenz](knowledge/api-search.md) enthält geprüfte Medientypen mit Vokabular-URIs sowie die Grenzen des Abrufhelfers.

`place_fct` enthält laut Nutzer eine unvollständige Mischung unterschiedlicher Ortsbezüge. Ortsbezogene Themen zunächst breit mit Ortsnamen recherchieren und die Bedeutung am einzelnen Treffer prüfen. Die Ortsfacette nur ergänzend einsetzen; der Standort einer Einrichtung belegt nicht automatisch den Entstehungsort oder dargestellten Ort des Objekts.

Unikale DDB-Objekte sind organisatorisch vorgesehen; eine technische Dublettengarantie ist damit nicht belegt. Für abwechslungsreiche Folien die Motive vergleichen, aber unterschiedliche DDB-IDs oder Mediennachweise nicht allein wegen ähnlicher Titel oder Bilder zusammenführen.

Zeiträume im Index `search` über die bestätigten Felder `begin_time` und `end_time` eingrenzen. Bereichsoperator `TO` großschreiben; die Werte sind berechnete Tageszahlen. Die [API- und Indexreferenz](knowledge/api-search.md) enthält den bereits genannten TimeParser-Algorithmus, ein Beispiel für das 19. Jahrhundert und Filter für Beginn, Ende oder mögliche Überlappung. Die früher genannten `time_fct`, `time_begin_fct` und `time_end_fct` sind dafür nicht verwendbar. Grenzen auf Plausibilität prüfen und mehrwertige Datierungen nicht ohne Beleg paaren. Entstehung, dargestellte Zeit, Veröffentlichung und Digitalisierung am Objekt unterscheiden; unsichere oder fehlende Datierungen erhalten und bei Bedarf ergänzend ohne Zeitfilter suchen.

Liegt ein Portal-Link oder eine Objekt-ID vor, prüfe den bezeichneten Datensatz direkt. Für Fragen zur Beschreibung nutze die Objektansicht, für Mediendateien und ihre Credits den Medienabruf. Für eine thematische Suche bilde Suchbegriffe aus Thema, Person, Ort und Zeitraum und rufe zunächst wenige Treffer ab.

```text
GET https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=Karl%20Blossfeldt&rows=6&start=0&wt=json
Accept: application/json
```

`q` mit einem URL-Parameter-Encoder kodieren, nicht ungeschützt zusammensetzen. Ergebnisse stehen in `response.docs`, die Gesamtzahl in `response.numFound`. `id`, `title`, `label`, `provider` und `preview` helfen bei der Vorauswahl. Für den Originaltitel des Kulturobjekts ist Solr-`title` maßgeblich; `label` nicht als Ersatz ausgeben. Der Helfer erhält `title` und `label` getrennt in ihrer gelieferten Form, einschließlich Listen; fehlt `title`, bleibt es `null`. Eine Suchübereinstimmung allein beweist weder die Motivzuordnung noch eine Bildlizenz. Bei Bedarf weitere Seiten über `start` laden oder die Suchbegriffe präzisieren. Für weitere Metadaten das Objekt unter `/2/items/{id}/view` oder im Portal öffnen.

Die hier verwendeten öffentlichen Lese-Endpunkte der API v2 benötigen keinen API-Key. Ältere allgemeine Einführungstexte nennen noch Schlüssel. Bei einem echten Zugriffsfehler Status und aktuellen Endpunkt prüfen; keine Zugangsdaten erfinden oder vom Nutzer ohne belegten Bedarf verlangen.

## Einen Objektlink für eine Auskunft prüfen

Im Skill-Ordner eine DDB-Objekt-ID oder einen `/item/`-Link des Hauptportals oder des Archivportals-D einsetzen:

```sh
node scripts/ddb.mjs record "ID_ODER_PORTALLINK"
```

Der Befehl liest die öffentliche Objektansicht (`/view`) und die Medienverweise (`/binaries`). Die Anzeigefelder (`displayFields`) können eine Signatur, Benutzungsbedingungen oder Links enthalten. `providerRecordUrl` führt, wenn geliefert, zum einzelnen Nachweis beim Datenpartner. `institutionUrl` bezeichnet die Website der Einrichtung. Für konkrete Bestell- oder Downloadfragen den Objektnachweis öffnen. Der Anzeigetitel `viewTitle` stammt aus dem View. Für den Originaltitel des Kulturobjekts weiterhin Solr-`title` prüfen.

Eine leere DDB-Medienliste lässt offen, was die Einrichtung im eigenen Viewer anbietet. Den tatsächlichen Umfang einer Datei am Dokument selbst prüfen. Für den Antwortentwurf gibt es die [Anleitung für Publikumsanfragen](../ddb-nutzen/knowledge/publikumsanfragen.md).

## Bilder und OCR einer Zeitungsseite

Für eine Ausgabenliste, einen Scan oder den Volltext einer bestimmten Zeitungsseite nutze [Ausgaben und Seitenmedien aus METS/MODS](knowledge/newspaper-media.md). Die ZDB-ID führt zu den Ausgaben eines Titels. Eine Ausgaben-ID führt zum Seitenverzeichnis mit Bild- und OCR-Verweisen. Der dort beschriebene Python-Helfer liest die Quelldaten einer ausgewählten Ausgabe. Auch bei fehlender OCR können Scans vorliegen. Vor Verwendung einer Datei Seitenposition, Inhalt, Rechte und Medienauswahl prüfen.

## Aktuelle DDB-Medienreferenzen ermitteln

1. Übernimm die DDB-Objekt-ID oder lies sie aus dem Pfad `/item/{objekt_id}` aus.
2. Rufe `https://api.deutsche-digitale-bibliothek.de/2/items/{objekt_id}/binaries` per `GET` mit `Accept: application/json` ab. Die öffentlichen Medienabfragen der DDB-API v2 benötigen keinen API-Key. [API-Dokumentation](https://deutsche-digitale-bibliothek.atlassian.net/wiki/spaces/DDBDOK/pages/47831240/DDB-Backend+API) und [OpenAPI-Doku](https://api.deutsche-digitale-bibliothek.de/2/q/openapi).
3. Normalisiere `binary` zu einer Liste. Verwende pro Eintrag `mimetype` und `ref`. Kodiere `ref` als einzelnes URL-Pfadsegment.

**Medien-UUIDs (`ref`) sind nicht dauerhaft.** Die DDB vergibt sie beim erneuten Download des Mediums von der liefernden Einrichtung neu, etwa bei Übernahme oder Aktualisierung; damit ist nicht der normale Nutzerabruf über IIIF oder den Binärdienst gemeint. Ermittle aktuelle Referenzen immer über `/binaries`, statt gespeicherte UUIDs als dauerhafte Bildadressen zu behandeln. Liefert eine Medien-URL HTTP 404, frage die Medienliste einmal neu ab und ordne das gewünschte Medium anhand der verfügbaren Metadaten zu. Bei mehrdeutiger Zuordnung nicht stillschweigend ein anderes Bild nehmen.

Speichere die DDB-Objekt-ID und den Portal-Link als Bezug zusammen mit den übrigen Quellenangaben. Die Objekt-ID ist als zitierfähig vorgesehen, kann sich aber ändern, wenn der Datenpartner seine `provider_item_id` ändert. Dafür gibt es laut Nutzer keine Weiterleitung oder technische Nachfolgeverknüpfung. Ist bereits das Objekt nicht mehr erreichbar, den bisherigen Nachweis erhalten und die Lücke festhalten; einen ähnlich aussehenden neuen Treffer nicht automatisch als Nachfolger einsetzen. Details stehen in der [API- und Indexreferenz](knowledge/api-search.md).

## Endpunkt nach MIME-Typ wählen

| MIME-Typ | Endpunkt |
| --- | --- |
| `image/*` | IIIF-Basis-URL `https://iiif.deutsche-digitale-bibliothek.de/image/2/{ref}` |
| Andere Medientypen | `GET https://api.deutsche-digitale-bibliothek.de/binary/{ref}` |

Bei fehlendem MIME-Typ prüfe zuerst `{basis-url}/info.json` und bei Bedarf den Binärendpunkt. Prüfe beim Dateiabruf den HTTP-Status und den gelieferten `Content-Type`. [DDB-Bild- und Binärdienst](https://deutsche-digitale-bibliothek.atlassian.net/wiki/spaces/DDBDOK/pages/47830189/Binaries+Service).

## Bildgröße in IIIF Image API 2.1 wählen

Hänge `/{region}/{size}/{rotation}/{quality}.{format}` an die Basis-URL. Das erste `full` wählt die gesamte Bildfläche. Das zweite Segment bestimmt die Ausgabegröße.

| Ziel | Pfad ab der IIIF-Basis-URL |
| --- | --- |
| Größte verfügbare Ausgabe innerhalb der Dienstlimits | `/full/max/0/default.jpg` |
| Native Pixelmaße des IIIF-Bildes, sofern verfügbar | `/full/full/0/default.jpg` |
| Proportionale Einpassung in 800 × 600 Pixel | `/full/!800,600/0/default.jpg` |

`full` als Größenparameter ist in IIIF 2.1 noch definiert und als veraltet markiert. `!800,600` kann beim DDB-Dienst auch hochskalieren. Prüfe bei konkreten Anforderungen an Größe oder Ausschnitt `{basis-url}/info.json` und die tatsächlich gelieferte Bilddatei. Für große Folien bei Bedarf `max` abrufen; Hochskalieren ersetzt keine Bilddetails. [IIIF-Größenparameter](https://iiif.io/api/image/2.1/#42-size).

## Abrufhelfer

Ersetze `PFAD_ZUM_SKILL` durch den tatsächlichen Ordner dieser Datei. Der Helfer verwendet ausschließlich öffentliche GET-Abfragen, prüft Status und Medientyp und überschreibt keine vorhandenen Ausgabedateien.

```sh
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" search "Karl Blossfeldt" --rows 6
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query newspaper "*:*" --fq "hasLoadedIssues:true" --rows 3
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" query newspaper-issues "*:*" --fq "type:issue" --rows 0
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" record CRHMM44XWLG7ZNH55BQ5GSAHTYLXJ7Z4
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" media LNAPALC3SND4NASOCJDRHNQCN45D5NK3
node "PFAD_ZUM_SKILL/scripts/ddb.mjs" download LNAPALC3SND4NASOCJDRHNQCN45D5NK3 --ref AKTUELLE_AUSGEWAEHLTE_UUID --output assets/blossfeldt.jpg --size max
```

`query` unterstützt alle sechs Indizes, wiederholbare `--fq`-Filter, `--fields`, `--sort`, `--start` und `--rows 0` für reine Zählabfragen. Es erhält die ursprünglichen Dokumente, ID-Typen, Antwortmetadaten, Abfrage-URL und Abrufzeit. Fehlende Felder nicht erfinden. Der kompakte Modus `search` bleibt für die Bildvorauswahl verfügbar. Beide Modi begrenzen die Treffer pro Abruf auf höchstens 50; dies ist eine Grenze des Helfers, keine dokumentierte Grenze der API.

`media` zeigt alle aktuellen Medien und ihre Rechtehinweise. Bei mehreren Medien mit `--ref AKTUELLE_UUID` ausdrücklich das passende wählen. Ohne Auswahl nimmt der Helfer genau ein als primär markiertes Bild oder das einzige eindeutig verfügbare Bild; bei Mehrdeutigkeit hält er an. Andere Medien erfordern eine ausdrückliche `--ref`-Auswahl. Ein 404 beim Abruf führt zu genau einem erneuten Auflösen und einem erneuten Versuch, falls das Medium eindeutig wiedergefunden wird. Weitere Fehler werden mitgeteilt.

Die Downloadausgabe enthält Abruf-URL, aktuellen `ref`, Portal-URL, MIME-Typ und unveränderte Medienmetadaten. Sie ist ein technischer Nachweis und ersetzt die folgende inhaltliche Rechteprüfung nicht.

## Bildnachweise aus dem Binaries-Snippet

Die Angaben zu Urhebern und Credits sind laut Nutzer im Binaries-Snippet auf das konkrete Medium gemappt. Nach Auswahl des aktuellen `ref` deshalb die Angaben **dieses Eintrags** lesen und erhalten:

| Attribut | Verwendung |
| --- | --- |
| `name`, `name1`, `name2` | Gemappte Beschreibungs- und Credit-Angaben. Nach ihrem tatsächlichen Inhalt auswerten; keine allgemeine Zuordnung „dieses Feld ist immer der Fotograf“ annehmen. Felder können fehlen oder `null` sein. |
| `kind` | Konkreter Rechtehinweis beziehungsweise Lizenz-URI des Mediums. Feldname und Werte wurden an aktuellen API-Antworten geprüft. |
| `license_group` | Gruppierung des Rechtehinweises; ersetzt nicht die konkrete Angabe in `kind`. |
| `primary` | `true` kennzeichnet das primäre Digitalisat. Das ist weder eine Nutzungsfreigabe noch eine vom Nutzer getroffene Medienauswahl. |

Die Wertzuordnungen stehen in [license_binaries.xml](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-mapping-new/raw/opt/transformationdir/conf/concordance/common/license_binaries.xml) und [license_binaries_group.xml](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-mapping-new/raw/opt/transformationdir/conf/concordance/common/license_binaries_group.xml). Beide Konkordanzen wurden am 23. November 2026 abgerufen. Sie ordnen alternative Angaben bevorzugten Werten beziehungsweise Gruppen zu; das ist keine Erlaubnis, einen gelieferten Rechtehinweis oder dessen Version eigenmächtig zu ändern. Originalwert erhalten, abgeleitete Normalisierung bei Bedarf getrennt dokumentieren. Bei Unklarheit die konkrete Quelle prüfen.

Die Gruppen `rights_001`, `rights_002` und `rights_003` sind keine einzelnen Lizenzen. Beispielsweise enthält `rights_002` verschiedene Creative-Commons-Varianten mit unterschiedlichen Bedingungen. Aus einer Gruppenzugehörigkeit daher weder eine bestimmte Lizenz noch die Erfüllung der Nutzerkriterien ableiten. Fehlt `kind`, lässt sich daraus nicht automatisch die konkrete Rechteangabe rekonstruieren.

Prüffälle: Bei `LNAPALC3SND4NASOCJDRHNQCN45D5NK3` war `name` eine Bildbeschreibung, `name2` war `null` und `name1` fehlte. Bei `CRHMM44XWLG7ZNH55BQ5GSAHTYLXJ7Z4` enthielt `name2` Angaben zu Urheberin und Rechtewahrnehmung; `kind` war ein In-Copyright-Hinweis. Das belegt die wechselnde Belegung, keine pauschale Freigabe der Motive. Bei erneutem Auflösen eines Mediums auch seine aktuellen Credit- und Rechteangaben erneut lesen.

Vorgegebenen Credit-Text erhalten; Urheber des Werks und Fotografen nur trennen oder benennen, soweit die Angaben diese Rollen belegen. Die Einrichtung nicht allein aus einem Namen erraten. Dem Nutzer sind keine weiteren generischen Regeln oder eine feste Quellenrangfolge bekannt. Fehlen Angaben oder widersprechen sich Binaries-Snippet, Objektseite und Einrichtungswebsite, die konkrete Unklarheit dokumentieren und nötigenfalls gezielt klären; keine Prioritätsregel oder fehlenden Credits erfinden.

## Nutzer entscheidet über Medien und Lizenzen

Übernimm vorhandene Vorgaben des Nutzers zu Medienarten, Motiven, konkreten Objekten und akzeptierten Lizenzen. Es gibt keine feste Positivliste und keine pauschale Beschränkung auf gemeinfreie Bilder. Ein Nutzer kann beispielsweise nur Public Domain, auch CC BY, bestimmte weitere Lizenzen oder individuell genehmigtes Material wünschen. Public Domain Mark und In Copyright sind Rechtehinweise, keine frei wählbaren Lizenzen.

Wenn die Auswahl noch offen ist, zeige eine überschaubare Kandidatenliste mit Vorschau (soweit darstellbar), Titel, Medienart, Einrichtung, **konkretem Rechtehinweis samt Link**, Portal-Link und einer eindeutigen Auswahlkennung aus Objekt-ID und aktuellem `ref`. Bei einem reinen Rechercheauftrag ist diese Liste das Ergebnis. Steht eine Auswahl für Download oder Nachnutzung aus, frage, welche Kandidaten und Rechtebedingungen passen. Gelieferte Rechtehinweise unverändert wiedergeben und Unklarheiten oder Einschränkungen kennzeichnen.

Übernimm Medien erst nach ausdrücklicher Auswahl oder innerhalb bereits erteilter Auswahlkriterien (etwa „Suche selbst drei Bilder unter CC BY“). Keine erneute Rückfrage, wenn Auswahl und Bedingungen bereits ausreichend festgelegt sind. Recherche und Folienentwurf können während einer noch offenen Entscheidung weitergehen. Tausche später kein ausgewähltes Motiv ohne passende Autorisierung gegen ein anderes aus.

Prüfe den Rechtehinweis der **konkreten Abbildung** (`kind`, gegebenenfalls ergänzende Portalangaben), nicht nur die Metadatenlizenz oder das Alter des Werks. Ein erreichbares Bild ist nicht automatisch frei nachnutzbar. Die Zustimmung des Nutzers ersetzt keine Lizenz und ändert den Rechtehinweis nicht; dokumentiere etwa eine vom Nutzer angegebene individuelle Erlaubnis getrennt. Fehlt eine benötigte Klärung, benenne sie und belasse vorerst einen Platzhalter oder Portal-Link. Übernimm erforderliche Zuschreibungen und Lizenzlinks. Bildinhalt visuell prüfen; Titel und Urheber nicht aus dem Dateinamen erraten.

## Originaltitel und einordnende Hinweise

Originaltitel immer unverändert übernehmen, auch auf den Folien: nicht kürzen, modernisieren, sprachlich glätten oder durch eine neu formulierte Bildunterschrift ersetzen. Historische Schreibweisen und Begriffe erhalten. In `sources.json` bezeichnet `title` den belegten Originaltitel; fehlt er, keine eigene Bezeichnung als Originaltitel ausgeben. Objektinhalte nicht verfälschen. Bei kritischen Inhalten gegebenenfalls einen sachlichen, einordnenden Hinweis ergänzen und klar vom Original trennen; in `notes` ausdrücklich als zusätzlichen Hinweis dokumentieren. Der Nutzer hat keine darüber hinausgehenden allgemeinen redaktionellen Festlegungen genannt. Eigene Vortragstexte bleiben vom Objekttitel unterscheidbar.

Für das **Kulturobjekt** die Werte aus Solr-`title` im Index `search` übernehmen, nicht `label` oder einen abweichenden View-Titel. Für das **ausgewählte Digitalisat** die titelgebende Angabe seines Binaries-Eintrags verwenden. Diese kann rudimentär sein; nicht ausschmücken. Fehlt dort eine als Titel verwendbare Angabe, Solr-`title` als Fallback verwenden. Credit-Felder nicht pauschal als Medientitel deuten; ihre Belegung ist unterschiedlich. Objekt- und Digitalisattitel in der Quellenübergabe getrennt halten. Mehrere Solr-Titelwerte unverändert und getrennt erhalten; weder automatisch den ersten wählen noch die Werte zu einem neuen Titel verbinden. Die in der [API- und Indexreferenz](knowledge/api-search.md) gezeigten auffälligen CCC-Titel sind laut Nutzer Mapping-Fehler. Diese Fehler dokumentieren und den korrekten Titel bei konkreter Verwendung klären; keine allgemeine Titelhierarchie oder automatische Reparatur daraus ableiten.

## Quellenmanifest für eine Präsentation

Werden Medien für eine Präsentation übernommen, erstelle als Übergabe `sources.json` mit `schemaVersion: 1` und einem Array `items`. Jeder verwendete Eintrag enthält:

- `objectId`, `portalUrl`, `title`, `creator`, `date`, `institution`;
- `mediaTitle` für den Digitalisattitel und `mediaTitleSource` für dessen Herkunft, etwa `binaries.name` oder beim Fallback `solr.title`; fehlen verwertbare Titelangaben auf beiden Ebenen, jeweils `null`;
- `file` (relativ zum Vortrag), `mimeType`, `mediaRef`, `downloadUrl`, `retrievedAt` (ISO-Zeitpunkt);
- `rights`: `label`, `url`, `credit`, `verified` (Boolean);
- `selection`: `basis` (`explicit` oder `criteria`), `userCriteria` und `permissionNote` (gegebenenfalls vom Nutzer angegebene Erlaubnis, sonst `null`);
- `usage`: etwa `vollständig` oder `Ausschnitt`; `notes` für Unsicherheiten.

Als optionalen Zusatz `mediaMetadata` mit dem unveränderten Binaries-Eintrag speichern, einschließlich vorhandener `name`-/Credit-Felder, `kind`, `license_group` und `primary`. Der Abrufhelfer liefert diesen Eintrag bereits mit. So bleiben die ursprünglichen Angaben neben dem aufbereiteten `rights.credit` nachvollziehbar.

`title` enthält die Solr-Originalwerte des Kulturobjekts; `mediaTitle` enthält die Bezeichnung des Digitalisats oder den dokumentierten Fallback. Listen als Listen erhalten. Bei bestehenden Quellenmanifesten ohne diese zusätzlichen Medien-Titelfelder die Angaben bei erneuter Recherche ergänzen; den bisherigen Titel nicht allein anhand seines Wortlauts als bestätigten Solr- oder Binaries-Titel einstufen.

Unbekannte Angaben als `null` beziehungsweise nachvollziehbare Unsicherheit erfassen. `rights.verified` bestätigt den Abgleich der Rechteangabe mit der konkreten Abbildung; es erteilt kein Nutzungsrecht und ersetzt nicht die Nutzerwahl in `selection`. Der Folien-Skill benötigt sichtbare Credits und den passenden anklickbaren `portalUrl`: für DDB-Objekte `https://www.deutsche-digitale-bibliothek.de/item/{objectId}`, für Zeitungsseiten `https://www.deutsche-digitale-bibliothek.de/newspaper/item/{AUSGABEN-ID}?issuepage={pagenumber}`. Bei Zeitungsseiten die bestätigte Ausgaben-ID als `objectId` verwenden und vollständige OCR-Seiten-ID sowie Seitenposition zusätzlich in `notes` erhalten. `pagenumber` nicht ungeprüft als gedruckte Seitenzahl beschriften. Die [API- und Indexreferenz](knowledge/api-search.md) beschreibt Zuordnungsprüfung und Beispiel; einen gelieferten Seitenlink beim Gestalten nicht auf den allgemeinen Objekt-Link verkürzen.

## Prüffälle aus dem bereitgestellten Skill

- Löse die Objekte `CRHMM44XWLG7ZNH55BQ5GSAHTYLXJ7Z4` und `2DOYB4C5FMUQHQ5JZHWSRZPDMORZITRU` jeweils frisch über `/binaries` auf. Die im Ausgangsskill geprüften Bilder meldeten IIIF 2 mit Level-1-Profil; `full/full` und `full/max` lieferten JPEGs. Prüfe den aktuellen Zustand bei Verwendung erneut.
- Das zweite Objekt enthielt zusätzlich ein 3D-Modell mit `mimetype: model/gltf-binary`, abrufbar über `/binary/{ref}`. [Medienliste](https://api.deutsche-digitale-bibliothek.de/2/items/2DOYB4C5FMUQHQ5JZHWSRZPDMORZITRU/binaries).
- Diese Objekte sind technische Prüffälle, keine pauschale Empfehlung zur Bildnutzung. Insbesondere kann ein Beispiel einen In-Copyright-Hinweis tragen.
