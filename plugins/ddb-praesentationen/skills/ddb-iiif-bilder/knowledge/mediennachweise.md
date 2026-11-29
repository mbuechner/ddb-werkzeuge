# Digitalisate abrufen, nachweisen und für eine Präsentation übergeben

## Aktuelle DDB-Medienreferenzen ermitteln

1. Übernimm die DDB-Objekt-ID oder lies sie aus dem Pfad `/item/{objekt_id}` aus.
2. Rufe `https://api.deutsche-digitale-bibliothek.de/2/items/{objekt_id}/binaries` per `GET` mit `Accept: application/json` ab. Die öffentlichen Medienabfragen der DDB-API v2 benötigen keinen API-Key. [API-Dokumentation](https://deutsche-digitale-bibliothek.atlassian.net/wiki/spaces/DDBDOK/pages/47831240/DDB-Backend+API) und [OpenAPI-Doku](https://api.deutsche-digitale-bibliothek.de/2/q/openapi).
3. Normalisiere `binary` zu einer Liste. Verwende pro Eintrag `mimetype` und `ref`. Kodiere `ref` als einzelnes URL-Pfadsegment.

**Medien-UUIDs (`ref`) sind nicht dauerhaft.** Die DDB vergibt sie beim erneuten Download des Mediums von der liefernden Einrichtung neu, etwa bei Übernahme oder Aktualisierung; damit ist nicht der normale Nutzerabruf über IIIF oder den Binärdienst gemeint. Ermittle aktuelle Referenzen immer über `/binaries`, statt gespeicherte UUIDs als dauerhafte Bildadressen zu behandeln. Liefert eine Medien-URL HTTP 404, frage die Medienliste einmal neu ab und ordne das gewünschte Medium anhand der verfügbaren Metadaten zu. Bei mehrdeutiger Zuordnung nicht stillschweigend ein anderes Bild nehmen.

Speichere die DDB-Objekt-ID und den Portal-Link als Bezug zusammen mit den übrigen Quellenangaben. Die Objekt-ID ist als zitierfähig vorgesehen, kann sich aber ändern, wenn der Datenpartner seine `provider_item_id` ändert. Dafür gibt es laut Nutzer keine Weiterleitung oder technische Nachfolgeverknüpfung. Ist bereits das Objekt nicht mehr erreichbar, den bisherigen Nachweis erhalten und die Lücke festhalten; einen ähnlich aussehenden neuen Treffer nicht automatisch als Nachfolger einsetzen. Details stehen in der [API- und Indexreferenz](api-search.md).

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

Ersetze `PFAD_ZUM_SKILL` durch den Ordner des Skills `ddb-iiif-bilder` (mit `SKILL.md` und `scripts/`). Der Helfer verwendet ausschließlich öffentliche GET-Abfragen, prüft Status und Medientyp und überschreibt keine vorhandenen Ausgabedateien.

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

Für das **Kulturobjekt** die Werte aus Solr-`title` im Index `search` übernehmen, nicht `label` oder einen abweichenden View-Titel. Für das **ausgewählte Digitalisat** die titelgebende Angabe seines Binaries-Eintrags verwenden. Diese kann rudimentär sein; nicht ausschmücken. Fehlt dort eine als Titel verwendbare Angabe, Solr-`title` als Fallback verwenden. Credit-Felder nicht pauschal als Medientitel deuten; ihre Belegung ist unterschiedlich. Objekt- und Digitalisattitel in der Quellenübergabe getrennt halten. Mehrere Solr-Titelwerte unverändert und getrennt erhalten; weder automatisch den ersten wählen noch die Werte zu einem neuen Titel verbinden. Die in der [API- und Indexreferenz](api-search.md) gezeigten auffälligen CCC-Titel sind laut Nutzer Mapping-Fehler. Diese Fehler dokumentieren und den korrekten Titel bei konkreter Verwendung klären; keine allgemeine Titelhierarchie oder automatische Reparatur daraus ableiten.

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

Unbekannte Angaben als `null` beziehungsweise nachvollziehbare Unsicherheit erfassen. `rights.verified` bestätigt den Abgleich der Rechteangabe mit der konkreten Abbildung; es erteilt kein Nutzungsrecht und ersetzt nicht die Nutzerwahl in `selection`. Der Folien-Skill benötigt sichtbare Credits und den passenden anklickbaren `portalUrl`: für DDB-Objekte `https://www.deutsche-digitale-bibliothek.de/item/{objectId}`, für Zeitungsseiten `https://www.deutsche-digitale-bibliothek.de/newspaper/item/{AUSGABEN-ID}?issuepage={pagenumber}`. Bei Zeitungsseiten die bestätigte Ausgaben-ID als `objectId` verwenden und vollständige OCR-Seiten-ID sowie Seitenposition zusätzlich in `notes` erhalten. `pagenumber` nicht ungeprüft als gedruckte Seitenzahl beschriften. Die [API- und Indexreferenz](api-search.md) beschreibt Zuordnungsprüfung und Beispiel; einen gelieferten Seitenlink beim Gestalten nicht auf den allgemeinen Objekt-Link verkürzen.

## Prüffälle aus dem bereitgestellten Skill

- Löse die Objekte `CRHMM44XWLG7ZNH55BQ5GSAHTYLXJ7Z4` und `2DOYB4C5FMUQHQ5JZHWSRZPDMORZITRU` jeweils frisch über `/binaries` auf. Die im Ausgangsskill geprüften Bilder meldeten IIIF 2 mit Level-1-Profil; `full/full` und `full/max` lieferten JPEGs. Prüfe den aktuellen Zustand bei Verwendung erneut.
- Das zweite Objekt enthielt zusätzlich ein 3D-Modell mit `mimetype: model/gltf-binary`, abrufbar über `/binary/{ref}`. [Medienliste](https://api.deutsche-digitale-bibliothek.de/2/items/2DOYB4C5FMUQHQ5JZHWSRZPDMORZITRU/binaries).
- Diese Objekte sind technische Prüffälle, keine pauschale Empfehlung zur Bildnutzung. Insbesondere kann ein Beispiel einen In-Copyright-Hinweis tragen.
