# Zeitungsausgaben finden und ihre Seitenmedien zuordnen

Eine Ausgabenliste braucht nur den Suchindex. Für die Scans einer Ausgabe kommt deren METS/MODS-Datensatz hinzu. Erst für eine ausgewählte Datei den dort belegten Medienlink abrufen. [API-Suchreferenz](api-search.md) · [Medienauswahl und Rechteprüfung](../SKILL.md)

## Vom Titel zu den verfügbaren Ausgaben

1. Den Zeitungstitel im Index `newspaper` mit `hasLoadedIssues:true` identifizieren. Den vollständigen Originaltitel erhalten und seine `id` als ZDB-ID für Portallink und Ausgabensuche übernehmen. Liegt die ZDB-ID der **Druckausgabe** vor, suche im optionalen Feld `printId`. So führt die Druckkennung `1473582-9` zur Portalkennung `2249505-8`. Für Titelbeziehungen prüfe `supplements` (Beilagen) und `isSupplementOf` (Titel, denen die Beilage zugeordnet ist). Die Felder können mehrere ZDB-IDs enthalten. Löse jede Kennung im Titelindex auf, bevor du einen Titel benennst. [Suche nach der Druckkennung](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper/select?q=printId%3A%221473582-9%22&fq=hasLoadedIssues%3Atrue&fl=id%2Ctitle%2CprintId&rows=1&wt=json) · [Beispiel für mehrere Titelbeziehungen](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper/select?q=id%3A%28%223078356-2%22%20OR%20%223098986-3%22%20OR%20%223144237-7%22%29&fl=id%2Ctitle%2CisSupplementOf%2Csupplements%2ChasLoadedIssues&sort=id%20asc&rows=3&wt=json) · [Titelschema](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/newspaper/conf/schema.xml)
2. Im Index `newspaper-issues` mit `zdb_id` und `type:issue` die indexierten Ausgaben suchen. Dies ist auch die Grundlage für Auskünfte zu einzelnen Jahrgängen. Eine Lücke in der Trefferliste lässt offen, ob die Ausgabe geliefert wurde. [Abweichungen vom Objektindex](api-search.md#ausgaben-und-seiten-newspaper-issues) Für einen Monat lässt sich `publication_date` zwischen Monatsbeginn einschließlich und dem nächsten Monatsbeginn ausschließlich filtern. Der Ausdruck `sort.publication_date asc,id asc` nutzt das gesonderte Sortierfeld und ordnet Ausgaben mit gleicher Datierung eindeutig. Die API lieferte bei der Prüfung für die direkte Sortierung nach `publication_date` einen Fehler. Der folgende Aufruf läuft aus dem Ordner dieses Skills.

```sh
node scripts/ddb.mjs query newspaper-issues "zdb_id:2249505-8 AND type:issue" --fq "publication_date:[1917-12-01T00:00:00Z TO 1918-01-01T00:00:00Z}" --fields "id,zdb_id,publication_date" --sort "sort.publication_date asc,id asc" --rows 10
```

3. `response.numFound` mit den tatsächlich gelesenen Zeilen vergleichen. Der Helfer unterstützt kleine Seiten mit `--rows` und `--start`. Für große Ausgabenlisten direkt über die API mit derselben Sortierung und `cursorMark=*` beginnen, mit `nextCursorMark` fortsetzen und beim unveränderten Cursor beenden. Abrufstand, Filter, Datumsrohwert und Ausgaben-ID erhalten. Eine Auswahl nach `type:issue` umfasst auch Ausgaben ohne indexierte OCR-Seiten. [Beispiel für Cursor und Sortierung](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=zdb_id%3A2249505-8%20AND%20type%3Aissue&fl=id,publication_date&rows=1&cursorMark=%2A&sort=sort.publication_date%20asc,id%20asc&wt=json)

`publication_date` ist als Datumsbereich definiert. Eine Bereichsabfrage kann auch Ausgaben mit überlappender Datierung finden. Wenn es auf den genauen Erscheinungstag ankommt, lies den gelieferten Datumswert mit `fl=id,publication_date,publication_date_approximate`. Kennzeichne eine mit `true` gemeldete Datierung als ungefähr. Fehlt das optionale Feld, bleibt die Genauigkeit anhand des Datumswerts und gegebenenfalls der Quelle zu prüfen. [Ausgabenschema](https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/newspaper-issues/conf/schema.xml)

Für einen gewünschten lokalen Export kann `<ZDB-ID>/<JJJJ-MM-TT>_<Ausgaben-ID>/` als Verzeichnis dienen. Die ID unterscheidet auch Ausgaben desselben Tages. Bild und OCR derselben physischen Seite erhalten einen gemeinsamen Stamm, etwa `0003.jpg` und `0003.xml`, sofern Typ und Inhalt der Dateien bestätigt sind. Bei fehlender OCR bleibt die Lücke an dieser Seite. Die Nummerierung folgt den physischen Seitenknoten.

Das Notebook von 2024 lädt nach Auswahl eines Titels alle Ausgaben und nummeriert Bild- und Volltextlisten unabhängig. Das Vorgehen hier nutzt die öffentliche API v2, begrenzt die Titelauswahl nach Aufgabenstellung und belegt die Zusammengehörigkeit über die METS-Dateiverweise. [Summer-School-Notebook in der geprüften Fassung](https://github.com/Deutsche-Digitale-Bibliothek/ddblabs-summer-school-2024/blob/25ee3c3e8f9105de3d70e0468344a14f39a356ec/Extras/Download_von_Zeitungstiteln_aus_ZPD.ipynb)

## Drei unterschiedliche Ressourcen

| Ressource | Quelle | Bedeutung |
| --- | --- | --- |
| Indexierter Seiteneintrag | `newspaper-issues`, `type:page` | Liefert Seiten-ID und gegebenenfalls `pagenumber`. Für Seiten mit tatsächlich indexiertem Suchtext zusätzlich `plainpagefulltext:*` verlangen. |
| OCR-Datei | Aktueller Seitentreffer: `preview_reference` | Im geprüften Beispiel eine öffentliche ALTO-XML über `/binary/…xml`, kein Vorschaubild |
| Bild der konkreten Seite | METS/MODS der Ausgabe: `/2/items/{AUSGABEN-ID}/source/record` | Bild-/Dienstlinks und Zuordnung zur physischen Seite |

Laut Nutzer speichert die DDB die Zeitungsseitenbilder grundsätzlich nicht selbst; sie werden für die Volltextsuche nicht benötigt. Die Links stehen in den METS/MODS-Daten, die auch der Viewer nutzt. Einzelne Bilder können dennoch von der DDB bereitgestellt werden. Deshalb den im aktuellen Datensatz angegebenen Host verwenden. `/binaries` der Ausgabe kann lediglich ein primäres Vorschaubild enthalten und ist keine vollständige Seitenbildliste.

## Seitentreffer und OCR auflösen

Die vom Nutzer genannten Abfragen trennen Ausgabe und Seiten:

```text
Index: newspaper-issues
q=id:A6EUHMGZKNZLYI2DUOFA42IGNUJQIGSO* AND type:issue
q=id:A6EUHMGZKNZLYI2DUOFA42IGNUJQIGSO* AND type:page
```

Für Seiten zunächst wenige Treffer mit `id,pagenumber,pagename,preview_reference,paper_title,publication_date` abrufen. Zugehörigkeit zur Ausgabe bei Bedarf über `issue_id` bestätigen. `plainpagefulltext` liefert einfachen Text, wenn dieser gebraucht wird. `pagefulltext` enthielt bei der Prüfung dagegen einen internen Pfad wie `/data/altos/…`; daraus keine öffentliche Download-URL konstruieren.

`preview_reference` aus der aktuellen Antwort vollständig übernehmen, einschließlich einer vorhandenen `.xml`-Endung. Nicht als Bild-UUID behandeln oder an den IIIF-Bilddienst übergeben. Status, Content-Type und XML-Inhalt prüfen. Bei einem nicht mehr erreichbaren gespeicherten Link den Seitentreffer neu abfragen; keine andere OCR-Datei allein aufgrund ähnlicher Dateinamen ersetzen. Suchtext, OCR-XML und Bild sind verschiedene Repräsentationen derselben Seite.

## Bild über die physische Struktur zuordnen

1. Den aktuellen Ausgabendatensatz über `GET https://api.deutsche-digitale-bibliothek.de/2/items/{AUSGABEN-ID}/source/record` abrufen. Er kann ein OAI-`record` sein, das METS erst innerhalb von `metadata` enthält. Mit einem XML-Parser und Namespace-URIs arbeiten, nicht mit fest erwarteten Präfixen oder regulären Ausdrücken. Externe XML-Entitäten nicht auflösen. Relevante URIs sind `http://www.loc.gov/METS/`, `http://www.loc.gov/mods/v3` und `http://www.w3.org/1999/xlink`.
2. Die physische Struktur `mets:structMap` mit `TYPE="PHYSICAL"` aufsuchen. Die logische Struktur kann Titel, Artikel oder Beilagen beschreiben und ist keine austauschbare Seitenliste. Seitenknoten und ihre `mets:fptr/@FILEID` lesen.
3. Einen Seitentreffer möglichst über seine OCR-Verknüpfung zuordnen: In beiden geprüften Beispielen entsprach `pagename` einer `mets:file/@ID` in der Gruppe `DDB_FULLTEXT`; deren `mets:FLocat/@xlink:href` entsprach `preview_reference`. Den physischen Knoten finden, der diese Datei per `fptr` referenziert. Seitenfolge, `ORDER` und `pagenumber` gegenprüfen. Diese Übereinstimmung ist an zwei Beispielen belegt, keine Garantie für jede Lieferstruktur. Bei widersprüchlichen Angaben die konkrete Zuordnung klären. `LABEL` und `ORDERLABEL` nicht als Bildposition oder sichere gedruckte Seitenzahl verwenden.
4. Die **anderen Dateiverweise desselben physischen Seitenknotens** über `FILEID` in `mets:fileSec` auflösen. `fileGrp/@USE`, `MIMETYPE` und `FLocat` zusammen auswerten. Nicht das n-te Bild aus sämtlichen Dateigruppen wählen: Dieselbe Seite kann mehrfach als Thumbnail, JPEG, TIFF, PDF, OCR und IIIF-Dienst vorkommen.
5. Eine geeignete Bildvariante dieser Seite auswählen. Gruppen wie `DEFAULT`, `MAX`, `PRESENTATION` oder `IIIF` kamen in den Beispielen vor; Namen und Qualität sind nicht universell festgelegt. `DOWNLOAD` kann ein PDF statt eines Bilds sein, `FULLTEXT`/`DDB_FULLTEXT` sind OCR. Eine IIIF-`info.json` zuerst als Dienstbeschreibung lesen und Version, Bildmaße sowie Fähigkeiten beachten. Ein externer Dienst wird nicht durch eine DDB-IIIF-URL ersetzt. Vorhandene URL-Kodierung wie `%2F` erhalten und Dateipfade nicht durch Erraten anderer Endungen oder Größen umschreiben.
6. Beim tatsächlichen Bildabruf Status, gelieferten Dateityp, Maße und Seiteninhalt prüfen. Ein METS-Link oder eine erfolgreiche `info.json` allein belegt noch keinen erfolgreichen Bilddownload. Nutzerwahl, Rechteprüfung und sichtbare Nachweise bleiben erforderlich.

## Seitenverzeichnis einer ausgewählten Ausgabe

Der [Python-Helfer für das Seitenverzeichnis](../scripts/issue-pages.py) liest über die öffentliche API genau einen Quelldatensatz und schreibt ein JSON-Verzeichnis auf die Standardausgabe. Er benötigt Python 3 mit seiner Standardbibliothek. Das optionale `--page` wählt eine physische Position (ab 1). Bilder, OCR-Dateien und PDF bleiben bis zur Medienauswahl bei der Einrichtung.

```sh
python scripts/issue-pages.py 3JZZNHAHWHHWIDDBNMHZGMJNUOXOZL3B
python scripts/issue-pages.py 3JZZNHAHWHHWIDDBNMHZGMJNUOXOZL3B --page 1
```

Je Seitenknoten zuerst die über `FILEID` zugeordneten Dateien ermitteln. Für ein Bild prüft der Helfer der Reihe nach `MAX`, `DEFAULT` und `PRESENTATION`. Für OCR prüft er `DDB_FULLTEXT`, dann `FULLTEXT`. Diese Präferenzen **pro Seite** anwenden. So erhält auch eine Seite mit ausschließlich `DEFAULT` ihren Scan, wenn Nachbarseiten eine `MAX`-Fassung besitzen.

In `pages[].files` bleiben die aufgelösten Dateiverweise der Seite einschließlich ihres MIME-Typs sichtbar. Der Status `missing` unter `image` oder `ocr` bedeutet, dass der Helfer in den geprüften Gruppen keinen geeigneten Direktlink ausgewählt hat. Unter den übrigen Einträgen kann etwa ein IIIF-Dienst zur Verfügung stehen. Bei `ambiguous` die gleichrangigen Kandidaten vergleichen. Dateien an übergeordneten physischen Knoten stehen separat in `containerFiles`. Ein dort verknüpftes PDF kann die ganze Ausgabe enthalten. Fehlende Typ- oder Dateizuordnungen und unsichere Positionen sind als Hinweise im Ergebnis vermerkt.

**Frauen-Beilage der Leipziger Volkszeitung, geprüft am 24. November 2026.** Für Dezember 1917 liefert die Titelsuche zwei Ausgaben, datiert auf den 14. und 24. Dezember. Für den 14. Dezember gibt es **null indexierte OCR-Seiten und vier physische Digitalisierungsansichten**. Zu jeder Ansicht gehören ein JPEG der Gruppe `DEFAULT` und ein PDF. Ein fünfter PDF-Verweis gehört zum übergeordneten Ausgabenknoten. Die erste Ansicht trägt das originale `ORDERLABEL` „104 - 097“. Als Nachweis dient die erste Scanposition. [Ausgaben des Monats](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=zdb_id%3A2249505-8%20AND%20type%3Aissue&fq=publication_date%3A%5B1917-12-01T00%3A00%3A00Z%20TO%201918-01-01T00%3A00%3A00Z%7D&fl=id,publication_date&sort=sort.publication_date%20asc,id%20asc&rows=10&wt=json) · [OCR-Seitenzahl](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=issue_id%3A3JZZNHAHWHHWIDDBNMHZGMJNUOXOZL3B%20AND%20type%3Apage&rows=0&wt=json) · [METS-Quelle](https://api.deutsche-digitale-bibliothek.de/2/items/3JZZNHAHWHHWIDDBNMHZGMJNUOXOZL3B/source/record) · [Erste Ansicht im Portal](https://www.deutsche-digitale-bibliothek.de/newspaper/item/3JZZNHAHWHHWIDDBNMHZGMJNUOXOZL3B?issuepage=1)

## Geprüfte Beispiele vom 23. November 2026

**Hamburgische Adreß-Comtoir-Nachrichten, 5. September 1808:** [METS/MODS der Ausgabe](https://api.deutsche-digitale-bibliothek.de/2/items/A6EUHMGZKNZLYI2DUOFA42IGNUJQIGSO/source/record). Die Abfrage nach `type:page` lieferte 14 OCR-Seiten; die physische Struktur enthielt 14 Seitenknoten. Für Seite 1:

- Suchfeld `pagename`: `FILE_0001_DDB_FULLTEXT`; physischer Knoten `PHYS_0001`, `ORDER=1`.
- Derselbe Knoten verweist unter anderem auf `FILE_0001_DEFAULT` (JPEG), `FILE_0001_PRESENTATION` (TIFF) und `FILE_0001_IIIF` (`info.json`).
- Die aktuelle `preview_reference` wurde als ALTO-3-XML abgerufen. Die im METS angegebene [IIIF-Beschreibung](https://pic.sub.uni-hamburg.de/iiif/2/PPN1012330699_18080905%2F00000001.tif/info.json) meldete IIIF Image API 2, Level 2 und 4375 × 5200 Pixel. Den konkreten Bild-Host und dessen Dienstkennung beibehalten.

**Karlsruher Zeitung, 25. Februar 1836:** [METS/MODS der Ausgabe](https://api.deutsche-digitale-bibliothek.de/2/items/2AU5PMM66LWSDB4IHJNF4OR5MNPKCVQM/source/record). Für `pagenumber=4` passt der OCR-Dateieintrag `ALTO1512392_DDB_FULLTEXT` zum physischen Knoten `phys1512392`, `ORDER=4`. Dieser verweist unter anderem auf `IMG_DEFAULT_1512392` und `IMG_MAX_1512392`. Die im Datensatz enthaltenen Bildlinks führen zur Badischen Landesbibliothek. Der [Portalnachweis](https://www.deutsche-digitale-bibliothek.de/newspaper/item/2AU5PMM66LWSDB4IHJNF4OR5MNPKCVQM?issuepage=4) bleibt bei Ausgaben-ID und Seitenposition.

Geprüft wurden Suchantworten, beide Quelldatensätze, eine OCR-Datei und eine IIIF-Dienstbeschreibung. Die Seitenbilder wurden für diese technische Prüfung nicht heruntergeladen oder zur Verwendung ausgewählt. IDs und URLs sind Beispiele eines Abrufstands; beim Einsatz frisch auflösen.

## Rechte und Quellenübergabe

Für externe Seitenbilder die anwendbaren Angaben im METS/MODS und bei der Einrichtung prüfen, einschließlich vorhandener `ADMID`-Verknüpfungen. Die beiden Beispiele enthielten unter anderem `mods:accessCondition` mit `type="use and reproduction"` sowie `dv:license` im Namespace `http://dfg-viewer.de/`. Eine reine Zugangsangabe wie „Open Access“ ist eine andere Information. Den Rechtehinweis des DDB-Vorschaubilds nicht ungeprüft auf jede externe Bildvariante übertragen. Originaltexte und Links erhalten; Widersprüche konkret dokumentieren. Die Prüfung ist keine automatische Medienfreigabe durch den Nutzer.

In `sources.json` bezeichnet `objectId` die bestätigte Ausgabe, `portalUrl` die bestätigte Seite und `downloadUrl` den tatsächlich genutzten Bildabruf. Hat das Bild keine DDB-Medienreferenz, bleibt `mediaRef` `null`. In `notes` die Quell-XML-URL, den Abrufstand, den physischen Knoten und die gewählte METS-Datei-ID festhalten. Bei einem OCR-Suchtreffer dessen vollständige Seiten-ID und `pagenumber` ergänzen. Ohne OCR-Treffer die physische Position und erforderlichenfalls die Prüfung im Viewer dokumentieren. Credits und Lizenzlink beziehen sich auf das verwendete Bild.

