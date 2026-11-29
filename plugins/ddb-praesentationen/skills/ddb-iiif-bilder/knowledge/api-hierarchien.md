# Hierarchien im Node Store recherchieren

## Hierarchieknoten (`nodes`)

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
