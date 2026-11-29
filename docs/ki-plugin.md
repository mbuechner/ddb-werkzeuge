# KI-Plug-in pflegen

**DDB-Werkzeuge** unterstützt die Arbeit mit der Deutschen Digitalen Bibliothek. „Finde vier Schulwandbilder mit Nachweisen“ ergibt eine Fundliste. „Wie viele Datenpartner liefern aus Sachsen?“ ergibt eine Kennzahl mit Quelle und Abrufstand. „Mach daraus Folien für eine Tagung“ wechselt zur Präsentationserstellung.

| Skill | Zuständigkeit |
| --- | --- |
| [`ddb-nutzen`](../plugins/ddb-praesentationen/skills/ddb-nutzen/SKILL.md) | Allgemeiner Einstieg. Entwirft Antworten auf Publikumsanfragen und zieht je nach Auftrag die passende Fachanleitung hinzu. |
| [`ddb-iiif-bilder`](../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/SKILL.md) | Recherchiert Objekte, Medien, Zeitungen, Einrichtungen, Normdaten und Kennzahlen mit Quellen. |
| [`ddb-berichte`](../plugins/ddb-praesentationen/skills/ddb-berichte/SKILL.md) | Erstellt periodische Berichte ausschließlich aus DDB-API-Daten. Belegt Bestände, Bearbeitungen und Beiträge von Datenpartnern mit den jeweiligen Abfragen und ihrem Abrufstand. |
| [`ddb-praesentation`](../plugins/ddb-praesentationen/skills/ddb-praesentation/SKILL.md) | Plant einen gewünschten Vortrag und verbindet Recherche und Gestaltung. |
| [`ddb-marp-gestalten`](../plugins/ddb-praesentationen/skills/ddb-marp-gestalten/SKILL.md) | Gestaltet Folien mit den DDB-Themes und exportiert Marp, PDF und bearbeitbare PowerPoint. |

Die technische Paketkennung `ddb-praesentationen` und der Ordner `plugins/ddb-praesentationen/` erhalten bestehende Installationspfade. Die Arbeitsanleitungen und ihre relativen Verweise funktionieren auch im entpackten Plug-in.

## Bearbeiten und bauen

- `plugin.json` beschreibt das portable Paket nach [Agent Plugins](https://agent-plugins.org/). OpenAI-Metadaten stehen unter `extensions.com.openai`.
- `.codex-plugin/plugin.json` ist ein kompatibler Manifest-Einstieg für ältere Hosts. Name, Version und Beschreibung mit dem portablen Manifest synchron halten.
- `skills/*/SKILL.md` und die zugehörigen `agents/openai.yaml` werden hier bearbeitet. Der Medien-Skill basiert auf der vom Projektauftrag gelieferten Anleitung für DDB-API v2 und IIIF Image API 2.1; hinzugefügt wurden Suche, Nutzerwahl, Quellenübergabe und ein Abrufhelfer.
- Wenn sich ändert, was Nutzende mit den Skills tun können, ergänze oder ersetze einen [Beispielprompt auf der Startseite](../README.md#beispielprompts-zum-kopieren). Verwende einen konkreten Auftrag, den man direkt in den Chat kopieren kann.
- `assets/` wird aus ausdrücklich freigegebenen Projektdateien erzeugt. Darin nicht direkt bearbeiten. Die Zuordnung steht in `scripts/plugin.mjs`.
- `.agents/plugins/marketplace.json` im Repository zeigt auf den **abgegrenzten Plug-in-Ordner**, nicht auf die gesamte Arbeitskopie. So werden bei lokaler Installation keine privaten Originale mitkopiert.

```sh
npm run bundle
npm test
npm run pages
```

`bundle` erneuert zuerst alle fünf Themes, danach Startpaket, Plug-in-Assets und beide Plug-in-ZIPs. `npm run plugin` erneuert nur die Plug-in-Pakete aus den bereits gebauten Themes. Die Plug-in-Version ist unabhängig von der Theme-Version; beide Plug-in-Manifeste müssen übereinstimmen. Kein Befehl installiert, veröffentlicht oder pusht etwas.

`downloads/ddb-praesentationen-plugin.zip` enthält das reine Paket mit Manifest an der Wurzel. `downloads/ddb-praesentationen-marketplace.zip` enthält zusätzlich den lokalen Katalog und legt das Paket unter `plugins/ddb-praesentationen/` ab. Beide Archive werden mit normalisierten Zeilenenden und festen Zeitstempeln reproduzierbar erzeugt. Pages veröffentlicht ausschließlich die explizite Dateiliste in `scripts/pages.mjs`.

## Suche, Medien und Auswahl

„An welchen Orten erschien die Zeitschrift *Punch*? Zeige mir, für welche Orte es Koordinaten gibt.“ Das Plug-in verknüpft Zeitungstitel mit den Ortsdaten der Deutschen Nationalbibliothek. Über eine bekannte GND-ID lassen sich auch Namen, Lebensdaten und Beziehungen für Personenporträts recherchieren. [Anleitung und Beispiele für Entity Facts](../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/knowledge/zeitungsorte.md)

„Welche Datenpartner mit Sitz in Sachsen liefern die meisten Objekte? Verlinke die ersten drei und vergleiche Sachsen mit Thüringen.“ Das Plug-in kann die 16 Bundesländer vergleichen und für ein Land einzelne Datenpartner mit der Zahl ihrer Objektzuordnungen und ihren DDB-Profilen aufschlüsseln. [Methode und Aufruf](../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/knowledge/bundeslaender.md)

Für einen Wochenrückblick genügt etwa der Auftrag „Welche Datenpartner hatten in den letzten sieben abgeschlossenen Tagen aktualisierte Objekte? Zeige mir ein Beispiel pro Datenpaket.“ Das Plug-in ermittelt das UTC-Zeitfenster, zählt im Objektindex und kann für ein ausgewähltes Paket die Einrichtungen und das Metadatenformat nachschlagen. Zum Ergebnis gehören Zeitraum und Abrufstand. [Abfragen und Grenzen der Auswertung](../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/knowledge/bestandsupdates.md)

Der Zeitungsportal-Bericht gruppiert die im Zeitraum bearbeiteten Ausgaben nach Tag und Zeitungstitel. Jeder Titel führt ins Portal und trägt seine ZDB-ID. Für die Zuordnung gleicht die KI die Kennungen der einzelnen Ausgaben in der DDB-API ab. Der Bearbeitungstag einer Ausgabe lässt offen, ob ihr Titel erstmals aufgenommen oder geändert wurde. Unter der Tabelle oder am Folienende führen Quellenlinks wie „Ausgaben nach Bearbeitungstag“ und „Zeitungstitel und Datenpartner der Ausgaben“ zu den verwendeten Abfragen. [Berichts-Skill](../plugins/ddb-praesentationen/skills/ddb-berichte/SKILL.md) · [Recherche über Paket-, Ausgaben- und Titelkennungen](../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/knowledge/bestandsupdates.md#zeitungstitel-im-berichtszeitraum)

Der Node-Helfer unter `skills/ddb-iiif-bilder/scripts/ddb.mjs` benötigt keine zusätzlichen Pakete und verwendet nur GET-Anfragen. `search` liefert eine kompakte DDB-Objektauswahl; `query` fragt gezielt die Indizes `search`, `newspaper`, `newspaper-issues`, `organization`, `person` oder `nodes` ab. Für die Prüfung eines einzelnen DDB-Objekts gibt es `record`. Medien kommen über `/2/items/{id}/binaries`, Bilder über IIIF und andere Medien über `/binary/{ref}`. Die verwendeten öffentlichen Abfragen benötigen keinen API-Schlüssel. Authentifizierte Konto-/Favoritenfunktionen sind nicht Bestandteil dieses Plug-ins. [Aufrufe im Recherche-Skill](../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/SKILL.md)

Ab Plug-in 1.3.0 enthält die [Wissensdatei zur API-Suche](../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/knowledge/api-search.md) die API-1- und API-2-Dokumentation, alle sechs Schema-/Konfigurationspaare, ID-Unterschiede und geprüfte Abfragemuster. Die ausführlichen Anweisungen liegen beim Skill; diese Seite beschreibt Bedienung und Pflege für Menschen.

Die thematische Suche nutzt die Servervorgaben und kann anhand tatsächlich vorkommender Objekt-, Medien- und Schlagwortfacetten verfeinert werden. Geprüfte Abfragen, Parserquellen und bekannte Grenzen stehen in der Wissensdatei.

Die Medientypfacette `type_fct` beschreibt das Originalobjekt: Auch ein als JPEG digitalisiertes Buch kann unter „Text“ stehen. Die Wissensdatei enthält die geprüften Codes und Vokabular-URIs. Ortsangaben in `place_fct` sind gemischt und unvollständig; die KI sucht deshalb auch breit mit Ortsnamen und prüft den jeweiligen Ortsbezug am Treffer.

Personen lassen sich über ihre GND-URI mit DDB-Objekten verknüpfen. Die Wissensdatei zeigt getrennte, geprüfte Abfragen für Goethes Beteiligung und Objekte, die ihn thematisieren. Eine Beteiligung kann beispielsweise Autorenschaft, Herausgabe, Übersetzung oder Fotografie bedeuten. Die KI prüft die konkrete Rolle deshalb in den View-Metadaten des Objekts; für den Bildnachweis bleiben die Credits des ausgewählten Mediums maßgeblich.

Zeiträume lassen sich über `begin_time` und `end_time` eingrenzen. Die Wissensdatei erklärt die Umrechnung in Tageszahlen und enthält ein Beispiel für das 19. Jahrhundert. Die KI unterscheidet Anfang, Ende und mögliche Überlappung und prüft die tatsächliche Bedeutung der Datierung am Objekt. Unplausible oder fehlende Zeitwerte werden nicht als gesicherte Datierung ausgegeben.

```sh
node plugins/ddb-praesentationen/skills/ddb-iiif-bilder/scripts/ddb.mjs query newspaper "*:*" --fq "hasLoadedIssues:true" --rows 3
node plugins/ddb-praesentationen/skills/ddb-iiif-bilder/scripts/ddb.mjs query newspaper-issues "*:*" --fq "type:issue" --rows 0
```

`--fq` ist wiederholbar, `--fields` begrenzt Rückgabefelder, `--sort` und `--start` unterstützen Folgeseiten. `--rows 0` liefert eine Zählantwort. Der Helfer begrenzt die Treffer pro Abruf auf 50; das ist keine Aussage über das API-Limit. `query` erhält Originalfelder, Antwortmetadaten, Abfrage-URL und Abrufzeit, ohne aus jeder Kennung einen DDB-Objekt-Link zu machen.

Hierarchien lassen sich über `query nodes` recherchieren; den Elternpfad liefert der separat per HTTP abrufbare Endpunkt `/2/items/{DDB-ID}/parents`. Seine Antwort kann das Ausgangsobjekt enthalten. Die Wissensdatei erklärt Objekt- und Aggregationsknoten sowie die lexikografische Reihenfolge der Geschwister. `hierarchy_id` ist veraltet. Die KI arbeitet mit dem aktuellen DDB-Bestand und hält erkennbare Lücken fest; interne Aktualisierungsabläufe müssen dafür nicht geklärt werden.

Zeitungsseiten erhalten einen direkten Nachweis über `/newspaper/item/{Ausgaben-ID}?issuepage={pagenumber}`. Die Seitenposition kann von der gedruckten Seitenzahl abweichen. Der Recherche-Skill prüft die Zuordnung zur Ausgabe und gibt den Link zur konkreten Seite aus. Bei einem Medienexport wird er in `sources.json` als `portalUrl` festgehalten.

Die Zeitungsvolltextsuche nutzt das normalisierte Feld `plainpagefulltext`. Hervorgehobene Textausschnitte helfen bei der Auswahl; Zitate werden am Seitenbild geprüft. Eine funktionierende Suche mit Erscheinungsjahr und Trefferstellen steht in der Wissensdatei. Sie wird direkt über die API ausgeführt, weil der CLI-Helfer die zusätzlichen Highlighting-Parameter und -Ergebnisse noch nicht unterstützt.

„Welche Ausgaben der Frauen-Beilage der Leipziger Volkszeitung sind für Dezember 1917 verfügbar? Zeige mir die Scans und die Volltextverfügbarkeit für den 14. Dezember.“ Der Recherche-Skill findet die Ausgaben nach Datum. Ein mitgelieferter Python-Helfer liest die Seitenstruktur einer ausgewählten Ausgabe und weist Bild- und OCR-Quellen je Scan aus. So lassen sich Seiten auch bei fehlendem OCR-Volltext finden. [Beispiel und Aufrufe](../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/knowledge/newspaper-media.md)

Alle fünf Skills verwenden für DDB- und Portalstatistiken ausschließlich die DDB-API. Jede Kennzahl braucht eine Abfrage, eine Zählregel und einen Abrufstand. Für einen historischen Vergleich braucht es zeitbezogene API-Daten oder dokumentierte frühere API-Abrufe. Die DDB-Gesamtzahl stammt aus der ungefilterten Suche in `search`. Zeitungstitel mit geladenen Ausgaben werden in `newspaper` mit `hasLoadedIssues:true` gezählt. Für Zeitungsausgaben ist `newspaper-issues` mit `q=type:issue` maßgeblich. `type:page` zählt die für die Volltextsuche erfassten Seiten. Eine Ausgabe ist durchsuchbar, sobald mindestens eine ihrer Seiten indexierten Worttext enthält. [Zählregel für die Wortsuche](../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/knowledge/api-search.md#ausgaben-mit-durchsuchbarem-text)

`digitalisat:true` kennzeichnet Objekte mit mindestens einem Digitalisat und einem Vorschaubild in der DDB. Den Medientyp prüft der Skill an den Referenzen des konkreten Digitalisats.

**Datenpartner** werden über die unterschiedlichen `dataprovider_id`-Werte der vollständigen Facette im Index `search` gezählt. Für das Zeitungsportal wird dieser Bestand mit `md_format:newspaper-mets` eingegrenzt, ohne OCR-Filter. Die frühere Organisationsabfrage über `count` ist dafür abgelöst. Die Wissensdatei enthält die bestätigten Parameter und Auswertung. Diese Facettenabfrage direkt per HTTP ausführen; der aktuelle `query`-Helfer unterstützt keine Facettenparameter und gibt keine Facettendaten zurück.

Der Nutzer entscheidet über konkrete Medien oder Auswahlkriterien und akzeptierte Lizenzen. Bei einer offenen Motivsuche liefert der Skill Kandidaten samt Rechtehinweisen. Für ihre Übernahme in ein Ergebnis gelten die Auswahl und Kriterien des Nutzers. Eine gegebenenfalls angegebene Nutzungserlaubnis wird getrennt vom ursprünglichen Rechtehinweis erfasst. Bei ungeklärter erforderlicher Erlaubnis kann der Portalnachweis als Quelle dienen.

Bildnachweise kommen aus dem Binaries-Eintrag des ausgewählten Mediums: `name`, `name1` und `name2` können Beschreibungen und Credits enthalten; `kind` enthält den konkreten Rechtehinweis und `license_group` dessen Gruppe. Die zugehörigen Mapping-Konkordanzen sind im Recherche-Skill verlinkt. Es gibt keine feste Rollenbelegung der drei Namensfelder und keine bestätigte allgemeine Rangfolge bei widersprüchlichen Quellen. `primary:true` kennzeichnet das primäre Digitalisat. Originalmetadaten können zusätzlich in `sources.json` unter `mediaMetadata` erhalten bleiben.

Medien-UUIDs werden neu vergeben, wenn die DDB ein Medium erneut von der liefernden Einrichtung herunterlädt. Die KI ermittelt sie deshalb über `/binaries`. Ein Medien-404 löst genau eine Aktualisierung dieser Liste aus; nur ein eindeutig wiedergefundenes Medium wird erneut abgerufen. Bei mehreren Treffern oder einem unklaren Wechsel muss neu ausgewählt werden. Der Helfer überschreibt keine vorhandenen Dateien. Für ein anderes Ausgabeformat oder besondere IIIF-Parameter die im Skill dokumentierten Endpunkte direkt verwenden.

Als Quellenbezug werden Objekt-ID, Portal-Link, Titel, Einrichtung und Abrufdatum gespeichert. Auch die als zitierfähig vorgesehene Objekt-ID hat eine Grenze: Ändert die Einrichtung ihre `provider_item_id`, ändert sich die DDB-ID ohne Weiterleitung. Ein nicht mehr erreichbarer Objektnachweis bleibt deshalb dokumentiert und wird nicht automatisch durch einen ähnlichen Treffer ersetzt.

Originaltitel bleiben in den Quellendaten und auf den Folien unverändert – einschließlich historischer Schreibweisen und Begriffe. Die KI kürzt oder modernisiert sie nicht und verfälscht keine Objektinhalte. Bei kritischen Inhalten kann sie einen klar getrennten, einordnenden Hinweis ergänzen. Lange Titel brauchen ein passendes Layout; eigene Vortragstexte bleiben als solche erkennbar.

Für Kulturobjekte ist Solr-`title` maßgeblich. Der Suchhelfer gibt dieses Feld und `label` getrennt zurück und erhält auch mehrere Titelwerte. Für das Digitalisat gilt die titelgebende Angabe des ausgewählten Binaries-Eintrags; fehlt sie, dient Solr-`title` als Fallback. `sources.json` hält Objekttitel (`title`), Digitalisattitel (`mediaTitle`) und dessen Herkunft (`mediaTitleSource`) getrennt fest. Die auffälligen CCC-Beispiele in der Wissensdatei wurden als Mapping-Fehler eingeordnet. Die KI dokumentiert solche Auffälligkeiten, bewahrt die Rohwerte und repariert sie nicht stillschweigend; vor Verwendung eines betroffenen Titels ist dessen korrekter Wortlaut zu klären.

## Ausgabe je nach Auftrag

Für eine Sachfrage genügt eine belegte Antwort im Chat. Eine Objektrecherche liefert Originaltitel und Portalnachweise, ein Bestandsvergleich eine Tabelle mit Bezugsgröße und Stand. Für die Auswahl von Medien kommen Vorschauen und Rechtehinweise hinzu. Eine Datei wird erzeugt, wenn der Auftrag sie erfordert.

### Publikumsanfragen

Die Anleitung für den Anfragenservice liegt bei `ddb-nutzen`. Sie hilft unter anderem bei Fragen zum Zugriff auf ein Heft oder einen Bestand, zur Bildnutzung, zu Korrekturen und zum Portalservice. Der Entwurf nennt die geprüfte Fundstelle und den nächsten Schritt. Interne Hinweise stehen gesondert darunter. Verwende für neue Beispiele frei erfundene Situationen. [Arbeitsanleitung](../plugins/ddb-praesentationen/skills/ddb-nutzen/knowledge/publikumsanfragen.md) · [Beispielprompts für Mitarbeitende](ki-nutzung.md#publikumsanfragen-bearbeiten)

### Präsentation und Begleitdateien

Die fertige Präsentation wird als **Marp-Markdown mit separat referenziertem Theme, PDF und PPTX** geliefert. `.marprc.yml` und `.vscode/settings.json` registrieren die CSS-Datei, Bilder und `sources.json` werden mitgegeben. HTML ist optional. Ohne tatsächlich erzeugte PDF und PPTX ist die Standardlieferung nicht vollständig. Der mitgelieferte DDB-Helfer in `assets/export/` erstellt native, bearbeitbare Textfelder, Tabellen und Formen, einzelne Bilder, eingebettete Inter-Schriften und aktive Links. Der Gestaltungsskill kopiert ihn vor der Installation seiner Abhängigkeiten in den Ausgabeordner. Zusammengehörige Texte und Listen sind als gemeinsame Textfelder mit gemischter Formatierung und automatischem Umbruch bearbeitbar; Änderungen in PowerPoint werden nicht zurück nach Marp übertragen. [Details zum Export](powerpoint.md). Wichtige Quellen-URLs zusätzlich in den Notizen dokumentieren.

`sources.json` wird pro Vortrag angelegt. Es hat die Form `{ "schemaVersion": 1, "items": [...] }`. Ein Eintrag enthält die im Medien-Skill genannten Metadaten, die konkrete Datei, Abrufnachweise und zwei getrennte Bereiche:

```json
{
  "rights": {
    "label": "Originaler Rechtehinweis des Mediums",
    "url": "https://...",
    "credit": "Vollständiger Bildnachweis",
    "verified": true
  },
  "selection": {
    "basis": "explicit",
    "userCriteria": "Der Nutzer hat dieses Medium in der Auswahl bestätigt.",
    "permissionNote": null
  }
}
```

Dies ist ein Schema-Ausschnitt, kein verwendbarer Bildnachweis. `verified` bestätigt nur den Abgleich der Rechteangabe. `basis: criteria` bedeutet, dass bereits genannte Nutzerkriterien die Auswahl abdecken. Rechtehinweise wie Public Domain Mark oder In Copyright dürfen nicht als vom Nutzer neu gewählte Lizenz ausgegeben werden. Unbekannte Werte bleiben `null`.

## Prüfumfang

Für die fünf ausgelieferten Skills den lokalen SkillEvaluator aus der Projektwurzel aufrufen:

```sh
skillevaluator harness-check plugins/ddb-praesentationen/skills --verbose
skillevaluator quality-check plugins/ddb-praesentationen/skills --min-score 95
```

Die Qualitätsschwelle gilt für jeden einzelnen Skill. Einen Einzelbericht erhältst du, indem du den Skillnamen an den Pfad anhängst, zum Beispiel `plugins/ddb-praesentationen/skills/ddb-berichte`. Im Harness-Bericht bezeichnet `catalog` den geprüften Ordner. Ein Pfad unter `.cache` kann auf eine ältere Prüffassung zeigen.

Live-Prüfung am 22. November 2026: Beide im gelieferten Skill genannten Objekt-IDs wurden frisch aufgelöst. Bildabrufe mit `full/full` und `full/max` lieferten JPEGs; ein begrenzter Abruf des 3D-Modells lieferte `model/gltf-binary` mit HTTP 206. Die temporären Prüfbilder sind nicht Teil des Plug-ins und wurden nach der Prüfung entfernt. Diese technische Prüfung ist keine Freigabe der Medien zur Nutzung.

Am 25. November 2026 wurden die zwölf XML-Dateien aus dem Repository `ddb-backend-solr` geprüft und ausgewählte Suchmuster mit der DDB-API abgeglichen. Für Zeitungsvolltext, Archivsignaturen und Personen mit bekanntem Wirkungsort enthält der Skill direkt ausführbare Beispiele. [Schemata, Konfigurationen und Suchbeispiele](../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/knowledge/api-search.md)

Die automatischen Prüfungen testen Indexauswahl, wiederholte Filter, unveränderte Kennungen, Zählantworten samt Genauigkeitshinweisen, API-Antwortvarianten, MIME-Routing, kodierte Medienreferenzen, einmaliges Neuauflösen nach 404, mehrdeutige Medienwahl und Ablehnung falscher Dateitypen. Paketprüfungen entpacken die Archive unabhängig vom Repository, kontrollieren interne Verweise und exportieren die Startvorlage mit dem enthaltenen Theme. Live-DDB-Abfragen gehören nicht in jeden CI-Lauf: Sie hängen von Netz und wechselnden Medienreferenzen ab.

Vor einer Veröffentlichung außerdem eine echte Recherche sowie PDF- und PPTX-Exporte in einer unterstützten KI-Umgebung ausprobieren. Eine bestandene Paketprüfung ersetzt weder die Installation im jeweiligen Host noch eine visuelle Prüfung der neu erstellten Präsentation. Die [Nutzungsanleitung](ki-nutzung.md) enthält Installation und Beispielauftrag.

Quellen: [Plug-in-Pakete und Installation](https://developers.openai.com/plugins/build/plugins), [Agent Skills](https://agentskills.io/specification), [DDB-OpenAPI](https://api.deutsche-digitale-bibliothek.de/2/q/openapi), [IIIF Image API 2.1](https://iiif.io/api/image/2.1/).

## Fünf Markenvarianten

Der Gestaltungsskill wählt `ddb-rot`, `ddb-blau`, `ddb-pro`, `ddb-gruen` oder `ddb-aqua` passend zum Auftrag. Alle fünf portablen CSS-Dateien und ihre Beispiele sind im Plug-in enthalten. Der Exporthelfer verwendet dieselbe Layoutlogik für alle Varianten. Farben, Logos und Masterlayouts werden aus der gewählten CSS abgeleitet.
