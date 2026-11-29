# Zeitungstitel, Ausgaben und OCR-Seiten recherchieren

## Zeitungstitel (`newspaper`)

Bei Wochen- oder Monatsrückblicken führen die aktualisierten Objekte im Index `search` zu den Datenpaketen. Deren Ausgaben können mehrere ZDB-IDs enthalten. Für die vollständige Titelfacette, zeitgenaue Zuordnung und den Vergleich früherer API-Stände gilt die [Anleitung für Zeitungstitel im Berichtszeitraum](bestandsupdates.md#zeitungstitel-im-berichtszeitraum).

Für Erscheinungsorte liefert `locationUri` die Verbindung zur GND. Die Anleitung zu [Zeitungsorten und Entity Facts](zeitungsorte.md) zeigt eine schnelle Ortsfacette, mehrörtige Titel und den Abruf eines Orts- oder Personendatenblatts.

- `id` ist eine **ZDB-ID**, keine DDB-Objekt-ID. Titel stehen in `title`, Orte in `location`; beide können mehrwertig sein.
- **Bestätigte Zählregel für vorhandene Zeitungstitel:** Im Index `newspaper` mit `q=hasLoadedIssues:true&rows=0` abfragen und `response.numFound` auswerten. [Direkte Zählabfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper/select?q=hasLoadedIssues:true&rows=0). Für eine weitere Titelsuche kann dieselbe Bedingung als `fq=hasLoadedIssues:true` angewendet werden. Ein ungefiltertes `*:*` zählt auch zahlreiche andere Titel.
- `hasFulltext:true` kennzeichnet laut Titelschema einen Titel mit mindestens einer geladenen Volltextausgabe. Für Berichte über diese Markierung „Titel mit Volltext-Kennzeichnung“ schreiben. Ob eine bestimmte Ausgabe tatsächlich nach Wörtern durchsuchbar ist, über ihre Seiten im Index `newspaper-issues` prüfen. Bei der Auswertung je ZDB-ID können Titelkennzeichnung und nachgewiesener Seitentext voneinander abweichen. [Ausgaben mit durchsuchbarem Text](#ausgaben-mit-durchsuchbarem-text)
- Titel, Laufzeit (`progress`) und Ort gemeinsam prüfen. Ähnliche Namen oder Titelwechsel sind keine sicheren Identitätsbelege. Einen Portal-Link vor der Übergabe prüfen, statt die ZDB-ID in einen DDB-Objekt-Link einzusetzen.

## Ausgaben und Seiten (`newspaper-issues`)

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

### Ausgaben mit durchsuchbarem Text

Für „In wie vielen Ausgaben kann man nach Wörtern suchen?“ verknüpfe im Index `newspaper-issues` die `issue_id` der passenden Seiten mit der `id` ihrer Ausgabe. Die Seitenbedingung `plainpagefulltext:*` verlangt indexierten Suchtext. Schon eine passende Seite genügt, jede Ausgabe zählt einmal. Ein Join allein auf `type:page` zählt auch Ausgaben, bei denen keine der verknüpften Seiten indexierten Suchtext enthält.

```text
q=type:issue
rows=0
seiten=type:page AND filter(plainpagefulltext:*)
facet=true
facet.query={!key=mitSuchtext join from=issue_id to=id v=$seiten}
```

Die Facette liefert beide Werte in derselben Antwort. Lies die durchsuchbaren Ausgaben aus `facet_counts.facet_queries.mitSuchtext` und alle Ausgaben aus `response.numFound`. Bei einem positiven Nenner ist der Anteil Zähler / Nenner × 100. Für eine bestimmte Ausgabenmenge begrenze die äußere Ausgabensuche auf diese Menge. Soll `response.numFound` unmittelbar den Zähler liefern, verwende dieselbe Seitenbedingung mit `fq={!join from=issue_id to=id v=$seiten}` anstelle der Facette. [Anteil im gesamten Portal](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=type%3Aissue&rows=0&facet=true&seiten=type%3Apage+AND+filter%28plainpagefulltext%3A%2A%29&facet.query=%7B%21key%3DmitSuchtext+join+from%3Dissue_id+to%3Did+v%3D%24seiten%7D&wt=json&omitHeader=false) · [Ausgaben mit durchsuchbarem Seitentext](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=type%3Aissue&rows=0&seiten=type%3Apage%20AND%20filter%28plainpagefulltext%3A%2A%29&fq=%7B%21join%20from%3Dissue_id%20to%3Did%20v%3D%24seiten%7D&wt=json&omitHeader=false)

### Volltextsuche mit Trefferstellen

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

### Eine konkrete Zeitungsseite verlinken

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
