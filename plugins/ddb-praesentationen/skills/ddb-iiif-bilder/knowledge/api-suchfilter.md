# Suchfacetten und Datumsfilter anwenden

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
