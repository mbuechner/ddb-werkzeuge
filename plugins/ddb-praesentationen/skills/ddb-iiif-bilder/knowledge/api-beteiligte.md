# Einrichtungen, Datenpartner und Personen recherchieren

## Einrichtungen und Körperschaften (`organization`)

- **Bestätigte vereinfachte Zählregel für registrierte Einrichtungen:** Im Index `organization` mit `q=type:ddb-institution&rows=0` abfragen und `response.numFound` auswerten. Es gibt dabei keine zusätzliche Mindestanforderung an `count`. Der Gesamtindex enthält auch andere Körperschaftsdaten und ist deshalb ungefiltert nicht die gesuchte Zahl. [Direkte Zählabfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/organization/select?q=type%3Addb-institution&rows=0).
- `id`, `ddb_organization_id` und gegebenenfalls Normdaten-URIs sind unterschiedliche Kennungen. Eine Organisationskennung nicht an den Objekt-Medienendpunkt übergeben.
- Für Einrichtungen mit Sitz in einer Stadt den Typ `ddb-institution` und den konkreten Ortswert kombinieren, z. B. `q=type:ddb-institution&fq=city_de_fct:"Leipzig"`. `city_de_fct` ist ein gespeichertes, mehrwertiges Facettenfeld; mit `fl=id,preferredName,city_de_fct` ausgeben. Die Freitextsuche gewichtet bevorzugten Namen, Namensvarianten und Stadt. Bei der Zuordnung zum Datenpartner die ID prüfen. [Einrichtungen in Leipzig](https://api.deutsche-digitale-bibliothek.de/2/search/index/organization/select?q=type%3Addb-institution&fq=city_de_fct%3A%22Leipzig%22&fl=id%2CpreferredName%2Ccity_de_fct&rows=1&wt=json)
- `preferredName`, `label`, `hasItems` und `count` können helfen, sind aber nicht in jedem Dokument belegt. Fehlendes `hasItems` nicht als `false` lesen.
- Die zwischenzeitlich vorgeschlagene Datenpartner-Zählung über `type:ddb-institution AND count:[1 TO *]` wurde vom Nutzer korrigiert. Dafür stattdessen die folgende Facettenabfrage im Objektindex verwenden. Auch `hasItems:true` ist kein bestätigter Ersatz.

## Datenpartner (Facette im Index `search`)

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

Die Partnerzählung umfasst auch Einrichtungen, deren Ausgaben ohne Volltext vorliegen. Deshalb die Facette ohne OCR-Filter auswerten. Für die [Zahl der indexierten Ausgaben](api-zeitungen.md#ausgaben-und-seiten-newspaper-issues) gilt die eigene Abfrage im Index `newspaper-issues`.

## Personen (`person`)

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
