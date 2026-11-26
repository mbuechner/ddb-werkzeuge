# Gestaltung und Quellen

## Kennzahlen der Faktenfolien

Die Beispiele zeigen datierte Momentaufnahmen. Für neue Vorträge alle DDB- und Portalstatistiken direkt über die DDB-API ermitteln und die Abfrage mit ihrem Abrufstand verlinken. Die Objektmengen verschiedener DDB-Portale überschneiden sich und dürfen nicht zu einer Gesamtsumme addiert werden.

| Beispiel | Werte auf der Faktenfolie | Herkunft und Stand |
| --- | --- | --- |
| DDB | 63,6 Mio. Objekte; 24,5 Mio. mit Digitalisat; 5.008 registrierte Einrichtungen; 859 Datenpartner | DDB-API, Abruf am 23.11.2026. Exakt: 63.645.050 Objekte und 24.547.202 mit Digitalisat. Die vier konkreten Abfragen sind auf der Folie verlinkt. |
| DDBpro | Dieselben Netzwerkzahlen, Datenpartner an erster Stelle | Zahlen des DDB-Netzwerks, keine unabhängige DDBpro-Statistik. Dieselben API-Abfragen und derselbe Stand. |
| Zeitungsportal | 37,2 Mio. für die Volltextsuche erfasste Seiten; 5,89 Mio. Ausgaben; 3.239 Zeitungstitel; 30 Datenpartner | Die ersten drei Werte stammen aus den Zeitungsindizes der DDB-API: exakt 37.172.302 OCR-Seiten und 5.891.763 Ausgaben. Die 30 Datenpartner sind die unterschiedlichen `dataprovider_id`-Werte im Index `search` mit `md_format:newspaper-mets`. [Direkte Partnerzählung](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=md_format:newspaper-mets&rows=0&facet=on&facet.field=dataprovider_id&f.dataprovider_id.facet.matches=.%7B32%7D&facet.limit=-1&facet.mincount=1). Abrufstand jeweils 23.11.2026. |
| Archivportal-D | 37,2 Mio. Archivobjekte; 3,6 Mio. mit Digitalisat; 338 Datenpartner; Portalstart 2014 | DDB-API mit `sector_fct:sec_01`, Abruf am 23.11.2026. Exakt: 37.247.446 Archivobjekte und 3.618.409 mit Digitalisat. Der [Projektbericht des Landesarchivs Baden-Württemberg](https://www.landesarchiv-bw.de/de/landesarchiv/projekte/projektarchiv/54267) belegt die Freischaltung am 24.09.2014. |
| Koloniale Kontexte | 117.404 Objektnachweise; 116.380 mit Digitalisat; 32 Datenpartner; Portalstart 2024 | DDB-API mit `md_format:ccc-lido`, Abruf am 23.11.2026. [DDBpro](https://pro.deutsche-digitale-bibliothek.de/termine-veranstaltungen/soda-werkstattbericht-digitale-provenienzforschung) belegt den Start des heutigen Portals im Juli 2024. |

Die Zählregeln wurden im Fachinterview bestätigt und mit öffentlichen API-Abfragen überprüft. Für die DDB gilt die [ungefilterte Objektsuche](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=*:*&rows=0); für [Objekte mit Digitalisat](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=digitalisat:true&rows=0) kommt `digitalisat:true` hinzu. [Registrierte Einrichtungen](https://api.deutsche-digitale-bibliothek.de/2/search/index/organization/select?q=type:ddb-institution&rows=0) werden im Organisationsindex gezählt.

**Datenpartner** sind die unterschiedlichen 32-stelligen `dataprovider_id`-Werte der vollständigen Facette über dem jeweiligen Objektbestand. Für DDB/DDBpro ist das der Gesamtbestand, für Archivportal-D, CCC und Zeitungsportal der jeweilige Filter. Bei Zeitungen ist `md_format:newspaper-mets` maßgeblich, ohne Beschränkung auf OCR. `provider_id` kann zusätzlich übergeordnete Einrichtungen oder Aggregatoren enthalten und wird dafür nicht verwendet. Die frühere Zählung über das Organisationsfeld `count` ist abgelöst. [DDB-Datenpartnerabfrage](https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=*:*&rows=0&facet=on&facet.field=dataprovider_id&f.dataprovider_id.facet.matches=.%7B32%7D&facet.limit=-1&facet.mincount=1).

**Seiten und Wortsuche.** `type:page` zählt die für die Volltextsuche erfassten Seiteneinträge. Einzelne Einträge enthalten keinen indexierten Text. Für die Wortsuche zählt jede Ausgabe mit mindestens einer Seite, die `plainpagefulltext:*` erfüllt. Die Gesamtzahl aller digitalisierten Seiten bleibt über den Suchindex unbekannt.

**Archivobjekte sind DDB-Objekte.** Im Index `search` liegen keine Archivhierarchien; für `sector_fct:sec_01` ist kein zusätzlicher Hierarchieausschluss nötig. Bei CCC bedeuten Objektnachweise keine geklärten Provenienzen. Objektbeschreibungen sind nicht durchgängig übersetzt.

Die Faktenfolien enthalten die direkten Quellenlinks und einen Stand; die ungerundeten Werte stehen zusätzlich in den Foliennotizen. Die API-Wissensdatei des Recherche-Skills (`knowledge/api-search.md`) dokumentiert Abfragen, Facettenauswertung und Einschränkungen ausführlich.


Vorrang hat der **Online-Styleguide** von cosmoblonde, Dezember 2021, lokal als „DDB Styleguide.pdf“ vorliegend. Er bezeichnet seine Regeln ausdrücklich auch als Grundlage für andere Medien und Produkte im Umfeld der Website. Die bereitgestellten Referenzdateien werden nicht im Repository veröffentlicht.

- **Inter** in Regular, Medium, Semi-Bold, Bold und Italic. Schwarze, kräftige Überschriften entsprechend den Online-Textstilen.
- **DDB-Rot:** Dunkelrot `#A5003B`, Hellrot `#EC0A3C`, linearer Verlauf von links nach rechts.
- **Zeitungsportal-Blau:** Dunkelblau `#2D4694`, Hellblau `#0096CC`, Verlauf von links nach rechts nach dem Online-Guide. Das originale DZP-Logo wird unverändert eingebettet; seine interne SVG-Farbgebung bleibt erhalten.
- **Neutrale Farben:** Schwarz `#000000`, Dunkelgrau `#383838`, Hellgrau `#F4F4F4`, Linien `#C8C8C8`, Weiß.
- **Raster:** Zweiteilungen und Drittelungen, auf 16:9 mit 64 px Außenrand und 32 px Grundabstand übertragen. Der Online-Guide gibt für seinen Desktop-Webentwurf 71 px Außenrand und 30 px Steg vor. Die Folienmaße sind eine bewusste Medienadaption.
- **Bildbühnen:** ruhige Objektflächen, große Bildformate und der dunkle Bildunterschriftenverlauf `#260404` für Rot; für Blau wird als Medienadaption `#071B3E` verwendet.

Der lokal vorliegende allgemeine Styleguide Version 3.0 ergänzt Logo- und Motivregeln: unveränderte Wort-Bild-Marke, Freiraum um das Logo, grundsätzlich oben rechts, eine einheitliche Markenwelt je Angebot: DDB und DDBpro in Rot, Zeitungsportal in Blau, Archivportal-D in Grün und koloniale Kontexte in Aqua.

Die Logos sind optisch abgeglichen: DDB und Zeitungsportal verwenden 320 px Breite, DDBpro und koloniale Kontexte 240 px, Archivportal-D 208 px. Ihre sichtbare Höhe liegt damit bei etwa 63–67 px. Alle stehen 42 px unter dem oberen Rand und etwa 64 px vom rechten Rand entfernt. Beim Archivportal-D wird ausschließlich die leere SVG-Zeichenfläche rechts beschnitten; die Originaldatei, sichtbare Pfade, Farben und Proportionen bleiben erhalten. Der Rand von 64 px übertrifft das geforderte Achtel der Logobreite.

Auf dunklen Folien erscheint dieselbe Geometrie monochrom weiß. Weiße Innenformen werden dabei ausgespart, damit etwa die PRO-Schrift im DDBpro-Logo lesbar bleibt. Die originale weiße Pusteblume wird weder gespiegelt noch verzerrt.

Die alte PowerPoint-Typografie mit Calibri wird zugunsten der Online-Schrift Inter ersetzt. Die kräftigen Titel, dunkle Zitatfolie und großen Kennzahlen sind für Vorträge entwickelte Anwendungen des Systems, keine vorgegebenen offiziellen Marp-Layouts. Diese Vorlage ist ein Gestaltungsentwurf, keine offizielle Freigabe durch die DDB.

Ergänzende Webreferenzen:

- [DDB Frontend Documentation](https://deutsche-digitale-bibliothek.atlassian.net/wiki/spaces/DDBDOK/pages/47831731/DDB+Frontend+Documentation) – dokumentiert das aktuelle Frontend und die Spaltenaufteilungen.
- [cosmoblonde: UX-Design und Interaktionskonzept der DDB](https://www.cosmoblonde.de/projekte/detail/deutsche-digitale-bibliothek) – erläutert die Idee, Objekten eine prominente Bildfläche zu geben.


## Weitere Marken und Positiv/Negativ

- **ddb-pro:** dieselben Rotwerte wie ddb-rot, originales DDBpro-Logo.
- **ddb-gruen:** `#458240 → #95BE1B` aus dem Markenhandbuch 2024, Seite 11; originales APD-Logo. Dessen eigene Grünwerte bleiben unverändert. Der bevorzugte Online-Guide spezifiziert keine APD-Palette.
- **ddb-aqua:** `#00818E → #00B5C2`, ebenfalls Markenhandbuch 2024, Seite 11; originales CCC-Logo.

Die neuen SVGs sind von unsichtbaren Editor-Exportpfaden bereinigt; sichtbare Pfade, Proportionen und Logofarben bleiben erhalten. Die farbige große Bildmarke verwendet dieselbe Silhouette wie die weiße Variante und den jeweiligen Markenverlauf. Die Positiv-/Negativpaare übertragen das Prinzip der Roll-ups auf 16:9. Ihr Verlauf besitzt eine große dunkle Textzone und wird diagonal geführt, um auch in Grün und Aqua Kontrast zu halten. Alle acht Varianten sind zusätzlich als native PowerPoint-Layouts vorhanden.

## Bilder, Texte und Lizenzen


### Fotografien aus dem DDB-Portal

Die drei ergänzten Motive sind in den DDB-Objekt- und Bilddaten jeweils mit **Public Domain Mark 1.0** ausgezeichnet. Der Rechtehinweis bezieht sich auf die Abbildungen selbst. Portalnachweise stehen auf jeder Fotofolie und gesammelt im Anhang; die Fotoquellen sind auch im PDF anklickbar.

| Datei | Motiv und Zuordnung | Portalnachweis |
| --- | --- | --- |
| `examples/assets/ddb-atelierportraet.jpg` | Wilhelm Löber, Porträt einer jungen Frau, Dresden, 1880. SLUB / Deutsche Fotothek. Vollständig gezeigt. | [Objekt in der DDB](https://www.deutsche-digitale-bibliothek.de/item/TE32YZC25DTB4PLWDAPZMKAMV4QEDZD4) |
| `examples/assets/ddb-goerlitzer-bahnhof.jpg` | Görlitzer Bahnhof und Spreewaldplatz, vermutlich 1930–1936. Fotopostkarte, Kunstverlag J. Goldiner; Fotograf/in nicht benannt. FHXB Friedrichshain-Kreuzberg Museum, Sammlung Peter Plewka. Vollständig gezeigt. | [Objekt in der DDB](https://www.deutsche-digitale-bibliothek.de/item/GQOEC6IRJJMDTBLD6KY7IGKQOGSXTSBH) |
| `examples/assets/ddb-hermelin.jpg` | Max Behr, Großes Wiesel oder Hermelin an einer Mauer (zahmes Tier), 1934. SLUB / Deutsche Fotothek. Auf der Folie als Ausschnitt mit dunklem Verlauf gezeigt. | [Objekt in der DDB](https://www.deutsche-digitale-bibliothek.de/item/QX6YILOZM724PLZW7NXGB5DZQZAVO5AX) |

[Rechtehinweis Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/deed.de). Die Datierung der Fotopostkarte ist im Datensatz unsicher und bleibt deshalb auch hier als „vermutlich“ gekennzeichnet. Die Bilddateien stammen direkt aus der DDB; die unveränderten Originaldateien liegen lokal im Projekt. Metadaten, Downloadadressen und Datenpartner sind in [sources.json](../examples/assets/sources.json) dokumentiert.

### Titel- und Objektmotive aus dem DDB-Portal

Auch die Motive auf der Titel-, Objekt- und Vollbildfolie sind in den DDB-Bilddaten mit **Public Domain Mark 1.0** ausgezeichnet. Alle Bildnachweise enthalten direkte Links ins Portal. Der fotografische Nachweis zur Gemäldereproduktion ist zusätzlich angegeben, soweit im Datensatz benannt.

| Datei | Werk und Zuordnung | Portalnachweis |
| --- | --- | --- |
| `examples/assets/ddb-mosson-tulpen.jpg` | George Mosson, Blumenstillleben mit Tulpen, 1927. Neue Nationalgalerie, Staatliche Museen zu Berlin. Foto: Andres Kilger. Auf der Titelfolie als Ausschnitt gezeigt. | [Objekt in der DDB](https://www.deutsche-digitale-bibliothek.de/item/AXAEMZN4IG24REIA2AURHM6KY7QYAO2P) |
| `examples/assets/ddb-blossfeldt-wolfsmilch.jpg` | Karl Blossfeldt, Blütenstand der Sonnwend-Wolfsmilch, 1930. Glasnegativ mit Retusche. SLUB / Deutsche Fotothek. Vollständig und ohne Umkehrung zum Positiv gezeigt. | [Objekt in der DDB](https://www.deutsche-digitale-bibliothek.de/item/LNAPALC3SND4NASOCJDRHNQCN45D5NK3) |
| `examples/assets/ddb-krause-seestueck.jpg` | Wilhelm Krause, Seestück, 1845. Kunsthalle Bremen – Der Kunstverein in Bremen. Als Ausschnitt mit dunklem Verlauf gezeigt. | [Objekt in der DDB](https://www.deutsche-digitale-bibliothek.de/item/2UCAYAMRNDVPIHTOWFCLWUWUUVJ2EDRF) |

Abruf: 18. November 2026. Die Downloadadressen stehen in [sources.json](../examples/assets/sources.json). Quellen und Bildnachweise stehen außerdem im Beispieldeck.

Die zusammengeführte Beispielpräsentation stellt die DDB vor. Auftrag und kostenfreier Zugang sind anhand von [Wer wir sind](https://www.deutsche-digitale-bibliothek.de/content/wer-wir-sind) geprüft. Die Kennzahl „0 Euro“ bezieht sich auf die Recherche im Portal. Auch das Originalzitat stammt aus dieser öffentlichen Seite. Weitere Grundlagen sind die [DDBpro-FAQ](https://pro.deutsche-digitale-bibliothek.de/faq), die [Suchanleitung](https://www.deutsche-digitale-bibliothek.de/content/wie-suche-ich-im-portal), die [Nutzungshinweise zu Suchergebnissen](https://www.deutsche-digitale-bibliothek.de/content/suchergebnisse-verwenden) und die [Subportalübersicht](https://pro.deutsche-digitale-bibliothek.de/daten-liefern/lieferung-subportale). Abruf: 22. November 2026. Nutzenbeispiele und Netzwerkdiagramm sind redaktionelle Einordnungen, der Projektablauf ist ausdrücklich ein Beispiel.

Die originalen Logos bleiben Markenmaterial der Deutschen Digitalen Bibliothek. Die [Inter-Dateien](../src/theme/fonts) stehen unter der mitgelieferten [SIL Open Font License](../src/theme/fonts/LICENSE.txt).


## Zeitungsportal-Beispiel

`examples/zpd/zpd.md` verwendet `ddb-blau` mit dem originalen Logo `DZP_Logo_RGB_Reduziert.svg`. Alle fünf Themes entstehen aus `src/theme/base.css` und `src/theme/themes.json`; nur Farben, Bildabdunklung und Logo unterscheiden sich. Alle 38 PowerPoint-Layouts werden aus derselben Grundlage erzeugt.

Die Inhalte sind anhand der öffentlichen Seiten [Über uns](https://www.deutsche-digitale-bibliothek.de/content/newspaper/ueber-uns), [Fragen & Antworten](https://www.deutsche-digitale-bibliothek.de/content/newspaper/fragen-antworten), der [Startseite](https://www.deutsche-digitale-bibliothek.de/newspaper) sowie der im Deck verlinkten DDBpro-Seiten geprüft. Stand: 22. November 2026. Die Zeitspanne 1609–1994 bezeichnet die Angabe auf der damaligen Startseite, keine lückenlose Überlieferung. Recherchevorschläge und Schaubilder sind redaktionell verfasst. Die vier ergänzten Motive wurden anhand ihrer aktuellen Medienreferenzen und Rechteangaben geprüft und ausdrücklich ausgewählt. Die Zeitungstitelseiten werden vollständig gezeigt; bei Grafik und Druckerei ist der Beschnitt angegeben.


| Motiv im Zeitungsportal-Beispiel | Einrichtung | Rechtehinweis | Portal |
| --- | --- | --- | --- |
| Berliner Tageblatt, Morgen-Ausgabe, 3. Januar 1900, Seite 1 | Staatsbibliothek zu Berlin | Public Domain Mark 1.0 | [Zeitungsportal](https://www.deutsche-digitale-bibliothek.de/newspaper/item/PRU73BANVLDSPX2HZ27GLXPEDYJDQMPA) |
| Georges Jeanniot, Zeitungsjunge, 1879, Ausschnitt | Kunsthalle Bremen | Public Domain Mark 1.0 | [DDB](https://www.deutsche-digitale-bibliothek.de/item/SSON44ZSTL6TYOAMW6AFPZBXRIRWOZIG) |
| Dresdner Nachrichten, 2. Januar 1900, Seite 1 | SLUB Dresden | Public Domain Mark 1.0 | [Zeitungsportal](https://www.deutsche-digitale-bibliothek.de/newspaper/item/HMGDQY4PUDQJRYAEGICGG65JHQ3G2G3S) |
| Vossische Zeitung, Berlin, Druckerei, wohl vor 1920; Foto unbekannt; Archiv Dr. Franz Stoedtner, mi03797a06; beschnitten | Bildarchiv Foto Marburg | CC BY-SA 4.0; die beschnittene Bildfassung wird unter derselben Lizenz bereitgestellt | [DDB](https://www.deutsche-digitale-bibliothek.de/item/NZGK5HO6O4RLDPZBIGSB6UDTII3X6DSY) |

Lizenzlinks: [Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Der Beschnitt wurde ohne Retusche über die IIIF-Region vorgenommen. Originaldatierung der Druckereiaufnahme: „vor 1920?“. Medienreferenzen, Originaladressen, Ausschnitte, Nutzerwahl und Credits: [zpd-sources.json](../examples/assets/zpd-sources.json). Abruf: 22. November 2026.

### Inhaltlicher Abgleich des Zeitungsportal-Beispiels

Am 23.11.2026 wurden Abstandssuche, Favoritenlisten und ein Recherchebeispiel zur Familiengeschichte ergänzt. Die [öffentlichen FAQ](https://www.deutsche-digitale-bibliothek.de/content/newspaper/fragen-antworten) bestätigen die Syntax `"Begriff Begriff"~N`, die Jahresfilterung, maximal 100 Zeitungsseiten pro Favoritenliste und das gemeinsame Konto bei getrennten Favoritenlisten. AND / OR / NOT werden derzeit nicht unterstützt. Trefferzahlen aus früheren Vorführungen werden nicht als aktuelle Ergebnisse ausgegeben.

Die Faktenfolie verwendet die DDB-API-Abfragen vom 23.11.2026. Die Ausgabenzahl stammt aus dem Index [`newspaper-issues` mit `type:issue`](https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=type:issue&rows=0). Die Demo-Folie zeigt Kopfbereich und Suche der [Portalstartseite](https://www.deutsche-digitale-bibliothek.de/newspaper) im Bildausschnitt vom selben Tag. Diese Dokumentationsabbildung ist Oberflächen- und Markenmaterial. Die CC-Lizenzen der vier historischen Motive gelten dafür nicht. Der Nachweis steht in [zpd-sources.json](../examples/assets/zpd-sources.json). Private Referenzfolien und Karten werden nicht mitgeliefert.

### Archivportal und koloniale Kontexte

Die Auswahl aller vier Motive einschließlich der NC-Lizenz wurde am 22. November 2026 bestätigt. Aktuelle Medienreferenzen, Abrufadressen und Credits: [portale-sources.json](../examples/assets/portale-sources.json). Alle vier Abbildungen werden vollständig und proportional eingepasst.

| Motiv | Nachweis | Rechte |
| --- | --- | --- |
| Stiftsbrief, Buchmalerei nach 1576; Digitalisierung UB Heidelberg | [DDB](https://www.deutsche-digitale-bibliothek.de/item/RS4GGB7MCJMSLWGN2LEG7FT7RIUUIJJ7) | PDM 1.0 |
| Urkunde zur Universität Tübingen, 23.04.1481; Digitalisierung UB Tübingen | [DDB](https://www.deutsche-digitale-bibliothek.de/item/J6AOMCGZMIXVC55QQHNHY3UXKE6ITS2Q) | PDM 1.0 |
| Malangan-Schnitzerei eines Vogels, Museum Natur und Mensch, Freiburg; Foto Axel Killian / Städtische Museen Freiburg | [DDB](https://www.deutsche-digitale-bibliothek.de/item/QJUBQDFQJYOVGMD5H5O3FTA7PKYHM5N5) | CC BY-NC-SA 4.0 |
| Trommel, Museum Natur und Mensch, Freiburg; Foto Axel Killian / Städtische Museen Freiburg | [DDB](https://www.deutsche-digitale-bibliothek.de/item/IDWPMTOR743HVO4CK7PP5MPZJ22EDBLO) | CC BY-NC-SA 4.0 |

**Die beiden Fotos im Aqua-Beispiel sind nur nichtkommerziell nutzbar.** [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) gilt für diese Bilder, nicht pauschal für die markenrechtlich geschützten Logos. Der Stiftsbrief ist eine Illustration einer Urkunde; das Archivportal-Beispiel macht diese Unterscheidung ausdrücklich. Angaben zu Erwerbung und Provenienzlücken im Aqua-Beispiel folgen den verlinkten Datensätzen. Recherchefragen sind redaktionell; fehlende Herkunftsangaben werden nicht erfunden.

### Eigene Motive für DDBpro

DDBpro verwendet ausschließlich diese drei zusätzlich ausgewählten Motive. Kein Bild wird zwischen den fünf Markenbeispielen geteilt. Zustimmung zur Auswahl A, B und D: 22. November 2026. Die verworfene Lochkarte wird nicht mitgeliefert.

| Motiv | Nachweis | Rechte |
| --- | --- | --- |
| Sternkarte aus Seiffart’s astronomischen Jugendabenden; Digitalisierung Staatsbibliothek zu Berlin | [DDB](https://www.deutsche-digitale-bibliothek.de/item/DH5IH3O6LVGYZDHLLB3CNPLWV72HGLQ7) | PDM 1.0 |
| Sternkarte aus einer Beschreibung der Finsternisse des Jahres 1816; Digitalisierung SLUB Dresden | [DDB](https://www.deutsche-digitale-bibliothek.de/item/GASNTS5HMD6RDZZ44GKBIWDGP3MYBNDM) | PDM 1.0 |
| Wunderkammer, Kloster Strahov, Prag; Bildarchiv Foto Marburg, fm73045; Fotokampagne Böhmen 1935; Fotograf/in in den DDB-Bilddaten nicht benannt | [DDB](https://www.deutsche-digitale-bibliothek.de/item/Q2J4SFIBCVKUCQY53UYT7BJ2BGOOBG76) | CC BY-SA 4.0 |

Die Sternkarten zeigen die vollständigen bereitgestellten Digitalisate. Die Wunderkammer wird auf der Folie mit Ausschnitt und Textverlauf gezeigt; diese bearbeitete Bildfassung wird unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) bereitgestellt. Die Quelldatei bleibt unverändert. Details stehen ebenfalls in `portale-sources.json`.

DDBpro ist als technische B2B-Einführung für Datenpartner angelegt: Lieferprozess, Formatbeispiele, DDB-Anwendungsprofil von EDM, REST-v2- und IIIF-Abruf sowie Qualitätsprüfung. Die technischen Quellen sind im Beispiel separat von den Bildnachweisen aufgeführt.
