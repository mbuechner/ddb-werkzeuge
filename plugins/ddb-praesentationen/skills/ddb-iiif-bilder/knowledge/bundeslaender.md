# Welche Datenpartner liefern aus welchem Bundesland?

Die Regionalstatistik beschreibt den Standort der liefernden Organisation. Für „Welche Museen in Sachsen liefern an die DDB?“ eignet sich der Organisationsstandort. Für „Welche Objekte zeigen Sachsen?“ zählt der inhaltliche Ortsbezug am einzelnen Treffer. [Ortsbezüge in der Objektsuche](api-search.md)

## Ausführen

Aus dem Ordner dieses Skills mit Node.js ab 22 ausführen. Der [Bundesland-Helfer](../scripts/federal-states.mjs) braucht nur öffentlichen Lesezugriff auf die DDB. Der erste Aufruf liefert die Kennzahlen aller 16 Länder. Der zweite ergänzt die tatsächlich liefernden Datenpartner eines Landes, sortiert nach der Zahl ihrer Objektzuordnungen.

```sh
node scripts/federal-states.mjs
node scripts/federal-states.mjs --state Sachsen
```

`states` enthält die Länderzeilen, `totals` die bundeslandübergreifenden Summen einschließlich der separat ausgewiesenen Fälle. `selected.dataPartners` enthält bei Auswahl eines Landes Namen, Ort, Sparte, Zuordnungszahl und den DDB-Portallink pro Datenpartner. Für eine Tabelle oder Folie die beiden zugrunde liegenden Abfragen (`sources`) und den Abrufzeitpunkt (`retrievedAt`) mitgeben.

## Was genau wird gezählt?

| Kennzahl | Zählregel |
| --- | --- |
| Organisationen (`organizations`) | Unterschiedliche Organisations-IDs aus `organization` mit `type:ddb-institution OR type:ddb-aggregator`. Das entspricht der Grundgesamtheit des Notebooks. |
| Registrierte Einrichtungen (`registeredInstitutions`) | Unterschiedliche IDs mit `type:ddb-institution`. Das ist die im Projekt vereinbarte Kennzahl. |
| Datenpartner (`dataPartners`) | Unterschiedliche gültige 32-stellige `dataprovider_id` mit mindestens einem Objekttreffer im Index `search`. |
| Objektzuordnungen (`objectAssignments`) | Summe der Facettentreffer der zugeordneten Datenpartner. Ein Objekt mit mehreren gültigen Partner-IDs kann mehrere Zuordnungen erzeugen. |
| DDB-Objekte insgesamt (`objectCount`) | `response.numFound` der ungefilterten Objektsuche `q=*:*`. Jedes gefundene Objektdokument zählt einmal. |

Der Helfer liest im Objektindex die vollständige Facette `dataprovider_id` mit `rows=0`, `facet.limit=-1` und `facet.mincount=1`. Aus dem Organisationsindex lädt er `id`, `type`, `label`, `city_de_fct`, `state_de_fct` und `sector_fct` über alle Ergebnisseiten. Er verknüpft beide Antworten über `dataprovider_id = id`. So bleiben auch registrierte Einrichtungen mit null Objekten und positive Lieferzahlen ohne auffindbaren Organisationseintrag erhalten. Die beiden Indizes werden separat abgefragt und können sich zwischen den Abrufen ändern. [Objekttreffer je Datenpartner](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=*%3A*&rows=0&facet=true&facet.field=dataprovider_id&facet.limit=-1&facet.mincount=1&f.dataprovider_id.facet.matches=%5BA-Za-z0-9%5D%7B32%7D&wt=json) · [Bundesländer im Organisationsindex](https://api.deutsche-digitale-bibliothek.de/2/search/index/organization/select?q=type%3Addb-institution%20OR%20type%3Addb-aggregator&rows=0&facet=true&facet.field=state_de_fct&facet.mincount=1&facet.missing=true&wt=json)

## Fehlende und mehrdeutige Standorte

Für die Länderzeilen gilt eine eindeutige Angabe in `state_de_fct`. Identische Werte zählen einmal. Das Notebook übernimmt bei mehreren Einträgen den ersten Wert und beschriftet leere Felder mit „Ausland“. Beides sind Auswertungsentscheidungen. Der Helfer weist vier Fälle in `remainder` separat aus und erhält in `unresolved` die betroffenen IDs, Feldwerte und Objektzahlen. [DDB-Labs-Notebook in der geprüften Fassung](https://github.com/Deutsche-Digitale-Bibliothek/ddblabs-statistics/blob/07bbd9df2adadd0ff08b2a14974640ac2a528090/statistics-federal_state.ipynb)

| Ergebnisfeld | Beschriftung |
| --- | --- |
| `missingState` | Ohne Bundesland |
| `multipleStates` | Mehrere Bundesländer oder Regionsangaben |
| `unknownState` | Regionsangabe außerhalb der 16 bekannten Bundeslandnamen |
| `missingOrganization` | Datenpartner ohne Treffer in der verwendeten Organisationsabfrage |

„Ohne Bundesland“ ist die für dieses Projekt vereinbarte Beschriftung. Bei Einrichtungen mit Sitz im Ausland ist ein leeres Bundeslandfeld zu erwarten. Für Aussagen zum Sitz einer bestimmten Einrichtung deren Standort im DDB-Profil prüfen. Wenn eine weitere fachliche Zuordnung für den Auftrag entscheidend ist, den konkreten Fall mit Beleg vorlegen und nachfragen. Das gilt etwa für die Einordnung mehrerer Standorte. Die regionalen Summen und die separat ausgewiesenen Gruppen ergeben zusammen die Gesamtsummen der jeweiligen Kennzahl.

## Einrichtungen an einem Ort finden

Für „Welche registrierten Einrichtungen sitzen in Leipzig?“ verwende im Index `organization` die Abfrage `q=type:ddb-institution` mit `fq=city_de_fct:"Leipzig"`. Für ein Bundesland verwende z. B. `fq=state_de_fct:"Sachsen"`. Die Felder `city_de_fct` und `state_de_fct` sind mehrwertig, indexiert und gespeichert. Fordere sie zusammen mit `id` und `preferredName` in `fl` an. Die analysierten Kopien `city_de` und `state_de` sind nur durchsuchbar. Eine freie Suche nach „Leipzig“ berücksichtigt außerdem bevorzugte und alternative Namen sowie andere Felder und beantwortet daher eine breitere Frage. [Geprüfte Standortabfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/organization/select?q=type%3Addb-institution&fq=city_de_fct%3A%22Leipzig%22&fl=id%2CpreferredName%2Ctype%2Ccity_de_fct%2Cstate_de_fct%2Ccity_de&rows=1&wt=json&omitHeader=false) · [Registrierte Einrichtungen in Sachsen](https://api.deutsche-digitale-bibliothek.de/2/search/index/organization/select?q=type%3Addb-institution&fq=state_de_fct%3A%22Sachsen%22&rows=0&wt=json) · [Schema](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/organization/conf/schema.xml) · [Suchfelder und Gewichtung](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/organization/conf/solrconfig.xml)
