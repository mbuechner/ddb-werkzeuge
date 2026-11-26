# Was wurde in der DDB zuletzt aktualisiert?

Ermittle Bestandsänderungen ausschließlich aus der DDB-API. Der Wochenrückblick für Einrichtungen greift eine Abfrageidee des DDB-Labs-Notebooks auf. Führe die Abfragen selbst aus und bewahre die Antworten mit Abrufzeit auf. Die beiden Helfer laufen mit Node.js ab 22 ohne Paketinstallation. Ihre Pfade beziehen sich auf diesen Recherche-Skill. [Notebook zur Methode](https://github.com/Deutsche-Digitale-Bibliothek/ddblabs-statistics/blob/07bbd9df2adadd0ff08b2a14974640ac2a528090/statistics-whats_new.ipynb)

## 1. Zeitraum und Zähleinheit festlegen

`last_update` bezeichnet die letzte Aktualisierung eines heute im Objektindex sichtbaren Datensatzes. Dazu können Erstaufnahmen und Änderungen vorhandener Objekte gehören. Mehrere Bearbeitungen desselben Objekts ergeben einen aktuellen Zeitstempel. Eine spätere Aktualisierung kann das Objekt aus einer früheren Wochenabfrage herausrücken, eine Löschung aus dem Index entfernt es aus der Abfrage. Für einen belegbaren Rückblick das Ergebnis samt Anfrage und Abrufzeit aufheben. Für eine Aussage über Erstaufnahmen, Löschungen oder Nettozuwachs sind zusätzliche Verlaufsdaten nötig.

Das Schema definiert `last_update` als einwertige Zeichenkette. `begin_time` und `end_time` sind mehrwertige Tageszahlen für die inhaltliche Datierung des Kulturobjekts. Das Feld `first_indexed` fehlt im Objektschema. Die öffentliche API meldete bei ausdrücklich gesetztem Lucene-Filter `fq={!lucene}first_indexed:[* TO *]` am 25. November 2026 `undefined field`. [Schema des Objektindex](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/search/conf/schema.xml) · [Datierung und letzte Bearbeitung am selben Objekt](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=id%3A236MDWOO75ORCPAEJ6IPJN7YBOUEWMT2&fl=id%2Cbegin_time%2Cend_time%2Clast_update&rows=1&wt=json)

Der [Wochenhelfer](../scripts/updates.mjs) nutzt standardmäßig sieben abgeschlossene UTC-Kalendertage. Für eine ausdrücklich gewünschte laufende Woche oder ein lokales Kalenderfenster die konkreten Grenzen und den Stand benennen. Die CLI erwartet UTC-Daten. Die Abfrage mit festen Grenzen lässt sich so wiederholen:

```sh
node scripts/updates.mjs --from 2026-11-17 --until 2026-11-24
```

Das Beispiel umfasst den **17. bis einschließlich 23. November**. `--until` ist exklusiv. Das Notebook selbst nimmt ausgehend vom lokalen Tagesdatum „heute minus sieben“ bis „morgen“ und setzt beide Mitternachtswerte als UTC in ein beidseitig geschlossenes Intervall. Die gespeicherte Ausgabe vom 23. November nennt deshalb 16.–24. November. Bei anschließenden Wochenfenstern verhindert die exklusive Obergrenze, dass ein Treffer genau um Mitternacht zweimal gezählt wird.

## Zeitungstitel im Berichtszeitraum

Ermittle aus den Ausgabendaten eine gemeinsame Liste für den Berichtszeitraum. Zu jedem Tag gehören die Titel mit Ausgabentreffern, ihre ZDB-IDs, Ausgabenzahlen und Datenpartner. Die redaktionelle Neuzugangsliste ist als Quelle ausgeschlossen, auch für die Auswahl der Titel und die Datierung. Die anklickbare Titelseite im Bericht dient als Lesezugang. [Bericht erstellen](../../ddb-berichte/SKILL.md)

**1. Aktualisierte Zeitungspakete finden.** Lege beide Grenzen des Berichtszeitraums mit Zeitzone fest. Für eine deutsche Kalenderwoche gelten die lokalen Montagsgrenzen in `Europe/Berlin`, Anfang einschließlich und Ende ausschließlich. Für die Vorauswahl im Objektindex erweitere das Fenster auf beiden Seiten um mindestens einen Kalendertag. Verwende in der GET-Abfrage an `https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select` die gepufferten Datumspräfixe im Format `JJJJ-MM-TT`.

```text
q=md_format:newspaper-mets AND last_update:["VON_PUFFERDATUM" TO "BIS_PUFFERDATUM"}
rows=0
facet=on
facet.field=dataset_id
facet.limit=-1
facet.mincount=1
json.nl=map
wt=json
omitHeader=false
```

Die Schlüssel in `facet_counts.facet_fields.dataset_id` sind die Paketkennungen der Vorauswahl. Ihre Häufigkeiten enthalten auch die Puffertage. [Beispiel einer gepufferten Paketabfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=md_format%3Anewspaper-mets%20AND%20last_update%3A%5B%222026-11-15%22%20TO%20%222026-11-24%22%7D&rows=0&facet=on&facet.field=dataset_id&facet.limit=-1&facet.mincount=1&json.nl=map&wt=json&omitHeader=false)

**Zeitgrenzen absichern.** Der Bereichsfilter vergleicht die Zeichenfolgen lexikografisch. Unterschiedliche gespeicherte UTC-Offsets können dadurch die Auswahl an den Zeitgrenzen verschieben. Alle Kandidaten mit `fl=id,last_update,dataset_id`, `sort=id asc` und `cursorMark=*` seitenweise holen. Nach jeder Antwort `nextCursorMark` verwenden, bis der Cursor unverändert bleibt. Die Zeitstempel mit ihrem jeweiligen Offset parsen und auf `Beginn ≤ Zeitpunkt < Ende` filtern. Erst jetzt die Paketmenge aus den verbleibenden IDs bilden. Fehlende Paketkennungen, unlesbare Zeitstempel und Teilantworten ausweisen. [Prüfobjekt mit gespeichertem Zeitstempel](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=id%3ARAGEELIXH2CDFLGRZZBLFJFG5PCKDRZU&fl=id,last_update&rows=1)

**2. Alle Titel jedes Pakets ermitteln.** Stelle für jede Paketkennung die folgende GET-Abfrage an `https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select`. In den Beispielen sind die Parameter lesbar dargestellt. Beim Senden jeden Parameterwert URL-kodieren.

```text
q=dataset_id:"PAKET_ID" AND type:issue
rows=0
facet=on
facet.field=zdb_id
facet.limit=-1
facet.mincount=1
json.nl=map
wt=json
omitHeader=false
```

Lies **alle Schlüssel** aus `facet_counts.facet_fields.zdb_id`. Ermittle anschließend für jede Kombination aus Paket- und ZDB-ID Titel sowie beispielhaften Anbieternachweis. Verwende die gleiche Abfrage mit `fq=zdb_id:"ZDB_ID"`, `rows=1` und `fl=id,zdb_id,paper_title,provider_ddb_id,provider`. Die zurückgegebene Ausgabe belegt den Anbieter dieses Treffers. Für den Originaltitel und den aktuellen Status im Titelindex nutze `newspaper` mit `q=id:"ZDB_ID"`, `fq=hasLoadedIssues:true` und `fl=id,title`. [Paket mit mehreren Titeln](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=dataset_id%3A389548656609400IQLT%20AND%20type%3Aissue&rows=0&facet=on&facet.field=zdb_id&facet.limit=-1&facet.mincount=1&json.nl=map) · [Metadaten für ein bestimmtes Paket-Titel-Paar](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=dataset_id%3A198854284428161BSXq%20AND%20type%3Aissue&fq=zdb_id%3A%223251623-X%22&rows=1&fl=id,zdb_id,paper_title,provider_ddb_id,provider)

Für die Titelliste unterschiedliche ZDB-IDs paketübergreifend einmal zählen und ihre jeweiligen Pakete erhalten. Gleichlautende Titel mit verschiedenen ZDB-IDs getrennt führen. Fehlende Ausgabentreffer oder ZDB-IDs als Zuordnungslücke ausweisen. Für Ausgaben ohne ZDB-ID die Paketabfrage mit `fq=-zdb_id:[* TO *]` wiederholen.

**3. Den Befund richtig benennen.**

| Gewünschte Aussage | Erforderlicher API-Nachweis |
| --- | --- |
| „Titel in aktualisierten Datenpaketen“ | Die vollständige Titelfacette aus Schritt 2 erfasst den heutigen Inhalt jedes ausgewählten Pakets. Auch ein teilweise aktualisiertes Paket liefert hier sämtliche zugehörigen Titel. |
| „Titel mit im Zeitraum aktualisierten Ausgaben“ | Verwende die zeitlich bestätigten Objekt-IDs aus Schritt 1. Frage diese portionsweise in `newspaper-issues` mit `q=id:("ID_A" OR "ID_B") AND type:issue` und `fl=id,zdb_id,paper_title,provider_ddb_id,provider` ab. Setze `rows` auf die Anzahl der abgefragten IDs. Vergleiche angefragte und erhaltene IDs, halte fehlende Zuordnungen fest und zähle jede belegte ZDB-ID einmal. |
| „Im späteren Vergleichsstand vertreten“ | Nur bei einem ausdrücklichen Stichtagsvergleich vollständige, datierte Titellisten aus `newspaper` mit `q=hasLoadedIssues:true` über das Feld `id` (ZDB-ID) vergleichen. Die Differenz beschreibt, welche IDs nur im späteren Stand vorkommen. Erstaufnahme und Änderungen am Titeldatensatz bleiben offen. |

Für große, vollständig bearbeitete Pakete spart ein Mengenvergleich viele Einzelabrufe: Lies einmal alle `type:issue`-IDs des Pakets samt ZDB-ID seitenweise und verknüpfe sie lokal mit den zeitlich bestätigten Objekt-IDs. Nur übereinstimmende Ausgaben zählen. Gleiche Trefferzahlen auf beiden Seiten ersetzen den Vergleich der Kennungen nicht.

Ein älterer DDB-Ausgabennachweis derselben ZDB-ID belegt, dass die DDB schon früher eine Ausgabe dieses Titels kannte. Eine erfolglose Suche nach älteren `last_update`-Werten beweist keine Erstaufnahme. Das Feld hält nur die jüngste Aktualisierung fest. Prüfe in jeder Stufe den API-Status, Hinweise auf Teilergebnisse und `numFoundExact`. Eine fehlgeschlagene Abfrage darf nie als leere Titelmenge in einen Vergleich eingehen.

## 2. Datenpakete und Datenpartner auswerten

Der Wochenhelfer sendet eine GET-Abfrage an `/2/search/index/search/select`. Er filtert nach `dataset_id:*` und `dataprovider_id:/[A-Za-z0-9]{32}/` und erweitert den Datumsbereich um einen Tag auf jeder Seite. Über `json.facet` liefert die API Paket- und Datenpartnergruppen. An den Zeitgrenzen liefert sie zusätzlich die vollständige Häufigkeitsverteilung der gespeicherten Zeitstempel. Der Helfer rechnet diese Zeitstempel mit ihrem jeweiligen Offset in UTC um und zieht Treffer außerhalb des angeforderten Fensters ab. Damit genügt ein einziger API-Abruf für Gesamt- und Gruppenwerte.

| Feld der Helferausgabe | Bedeutung |
| --- | --- |
| `numFound` | Gesamtzahl der passenden Objekte **im angeforderten UTC-Fenster** mit Paketkennung und gültiger Datenpartner-ID. Das rohe `response.numFound` der API zählt dagegen die größere Vorauswahl mit Puffertagen. Für alle DDB-Objekte im Zeitraum die Zuordnungsfilter weglassen und dieselbe Zeitkorrektur durchführen. |
| `rows` | Eine Zeile mit `count` je Kombination aus `dataset_id` und gültiger `dataprovider_id`. Objekte mit mehreren Zuordnungen können in mehreren Zeilen erscheinen. |
| `requestUrl`, `retrievedAt`, `numFoundExact` | Vollständige API-Abfrage, Abrufzeit und Genauigkeitsangabe der API. Zusammen mit der Auswertungsregel für die Zeitgrenzen dokumentieren. |

Für die Zahl der beteiligten Einrichtungen die unterschiedlichen `dataprovider_id` zählen. Für die Zahl der Pakete die unterschiedlichen `dataset_id` zählen. Eine Einrichtung kann mehrere Pakete haben. Diese Zeitauswahl ist enger als die [Bestandszählung aller DDB-Datenpartner](api-search.md).

## 3. Eine Zeile für eine Präsentation aufbereiten

Übernimm beide IDs aus derselben Ergebniszeile. Der [Helfer für den Paketkontext](../scripts/dataset-context.mjs) ruft Metadaten für das **gesamte Paket** und die Organisationsansichten ab. Beispiel für das Kreisarchiv des Enzkreises:

```sh
node scripts/dataset-context.mjs --dataset 198854284428161BSXq --provider L3CWGT7C45REVSMVN5ANWAI2SHDYU4ZQ
```

| Feld | Bedeutung und Verwendung |
| --- | --- |
| `dataset_id`, `dataset_label` | Paketkennung und Bezeichnung(en). Ein Link mit `/searchresults?query=…` und der kodierten Paketsuche öffnet das ganze Paket. Für die Wochenzahl zusätzlich die konkrete API-Abfrage zitieren. |
| `dataprovider_id` | DDB-ID der tatsächlich liefernden Einrichtung. Ihre Organisationsansicht liefert Name und Sparte. |
| `supplier_id` | Ursprüngliche Lieferantenkennung. Der Lieferant kann beispielsweise ein Aggregator oder der Datenpartner selbst sein. Die Zuordnung als Lieferant kommt aus dem gesamten Paket. |
| `md_format` | Metadatenformat(e) des Pakets, etwa `newspaper-mets` oder `lido`. |
| `type_fct` | Verteilung der Medientypen des Originals. Wert **und** Häufigkeit pro Facetteneintrag erhalten. Codes und aktuelle Bezeichnungen in der [Indexreferenz](api-search.md) nachschlagen. |

Die zweite Suche des Notebooks facettiert allein über die gewählte `dataset_id`. Sie wiederholt weder den Zeitfilter noch den Partnerfilter. Ihre Medientypzahlen beschreiben deshalb das **Paket insgesamt**. Wer eine Medientypverteilung genau für die Wochenzeile braucht, wiederholt die Facettensuche mit demselben Zeitfenster, genau dieser Paketkennung und genau dieser Datenpartner-ID. Alle `facet.field`-Parameter einzeln schicken. Leere, fehlende und mehrwertige Angaben getrennt erhalten.

Für Namen und Sparten `GET /2/items/{Organisations-ID}/view` verwenden, in der JSON-Antwort `cortex-institution.name` bzw. `cortex-institution.sector`. Das Notebook übersetzt `sec_01` bis `sec_07` in Archiv, Bibliothek, Denkmalpflege, Forschung, Mediathek, Museum und Sonstige. Unbekannte Codes beibehalten. Der Beleg für die Einrichtung ist `https://www.deutsche-digitale-bibliothek.de/organization/{Organisations-ID}`.

Bei einer **rohen Lieferantenkennung** bildet das Notebook `Base32(SHA1(UTF8("www_fiz-karlsruhe_de" + supplier_id)))`. In Base32 gehen die 20 Bytes des SHA‑1-Digests ein. Rohwert, abgeleitete ID und Ergebnis der Institutionsabfrage zusammen aufheben. Diese Ableitung gilt hier allein für Lieferantenkennungen. Eine bereits vorhandene `dataprovider_id` lässt sich direkt nachschlagen. Im Beispiel ergibt `oid1444315262193` die ID `L3CWGT7C45REVSMVN5ANWAI2SHDYU4ZQ`; die [DDB-Ansicht](https://api.deutsche-digitale-bibliothek.de/2/items/L3CWGT7C45REVSMVN5ANWAI2SHDYU4ZQ/view) liefert „Kreisarchiv des Enzkreises“ und `sec_01`. Eine fehlende Institutionsansicht lässt die belegte Objektzahl und die ursprüngliche Kennung bestehen.
