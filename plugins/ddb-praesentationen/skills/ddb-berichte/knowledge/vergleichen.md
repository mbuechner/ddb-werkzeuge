# Kennzahlen für einen Bericht vergleichen

## Bestände und Bearbeitungen

- **Gesamtbestand und Digitalisate.** Im Objektindex zählt die ungefilterte Trefferzahl Objektnachweise. Der Filter `digitalisat:true` zählt die Teilmenge mit Digitalisat. Erläutere im Bericht bei Bedarf, welche Bestände die Auswahl umfasst. Die Spartenverteilung bezieht sich auf das Feld `sector_fct` der Objekte. Prüfe die Gesamtzahl separat, da fehlende oder mehrere Zuordnungen die Summe der Gruppen verändern können.
- **Einrichtungen und Datenpartner.** Registrierte Einrichtungen folgen `type:ddb-institution` im Organisationsindex. Liefernde Datenpartner werden über unterschiedliche gültige `dataprovider_id` mit Objekttreffern gezählt. Bei einer Länderanalyse gilt der Standort der liefernden Einrichtung. Ungeklärte Zuordnungen separat ausweisen. [Einrichtungen und Bundesländer](../../ddb-iiif-bilder/knowledge/bundeslaender.md)
- **Spezialportale.** Für jedes Portal die eigene Zähleinheit angeben. Zeitungstitel mit geladenen Ausgaben, Ausgaben und indexierte OCR-Seiten beantworten verschiedene Fragen. Inhalte der Spezialportale können schon im DDB-Bestand enthalten sein. [Zählregeln je Portal](../../ddb-iiif-bilder/knowledge/api-search.md)
- **Lieferungen und Bearbeitung.** `last_update` beschreibt die letzte Bearbeitung des aktuell sichtbaren Datensatzes. Für eine Aussage über eine Erstaufnahme, eine Lieferung oder ihren Anlass braucht es einen API-Beleg, der genau diesen Vorgang ausweist. [Methodik der Aktualisierungsabfrage](../../ddb-iiif-bilder/knowledge/bestandsupdates.md)

## Zeitungstitel im Bericht

Ermittle die im Berichtszeitraum zuletzt bearbeiteten Ausgaben über die DDB-API. Nutze `search` für den Zeitstempel `last_update` und `newspaper-issues` mit `type:issue` für die Zuordnung derselben Ausgabenkennungen zu ZDB-IDs und Datenpartnern. Ein Datenpaket kann mehrere Titel enthalten und teilweise bearbeitet worden sein. Bestätige den Originaltitel im Index `newspaper` anhand der ZDB-ID. [Abgleich der Ausgaben und Zeitstempel](../../ddb-iiif-bilder/knowledge/bestandsupdates.md#zeitungstitel-im-berichtszeitraum)

Ordne die Ergebnisse in einer Rubrik nach Monat und Tag der letzten Bearbeitung der Ausgaben. Verlinke jeden Originaltitel ins Zeitungsportal und schreibe die ZDB-ID daneben. Zähle jede bestätigte Ausgabenkennung je Titel und Tag einmal. Für eine Titelzahl über den gesamten Zeitraum zähle jede ZDB-ID einmal, auch wenn sie an mehreren Tagen oder in mehreren Paketen vorkommt. Bei einer Auswahl oder unvollständigen Zuordnung benenne den Umfang der belegten Ergebnisse.

Erkläre die Aussagegrenze direkt bei der Liste in Alltagssprache, etwa „Das Datum zeigt, wann die DDB die Ausgaben zuletzt bearbeitet hat. Ob der Zeitungstitel in dieser Woche erstmals aufgenommen oder ein bestehender Titel aktualisiert wurde, lässt sich daraus nicht ablesen.“ Auch das Datum einer späteren Freischaltung und die historische Erscheinungszeit der Zeitung lassen sich aus diesem Zeitstempel nicht ableiten.

Verlinke unten auf derselben Folie oder direkt unter der Aufstellung die Abfragen für „Bearbeitungszeitpunkte der Zeitungsausgaben“ und „Zuordnung der Ausgaben zu den Zeitungstiteln“. Nenne den Abrufstand neben den Links. Der Originaltitel führt weiterhin zur öffentlichen Titelseite.

Die Wortsuche im gesamten Portal ist eine Bestandskennzahl zum Abrufzeitpunkt. Verlinke „Ausgaben mit durchsuchbarem Seitentext“ und „Alle Zeitungsausgaben“. Für die Wortsuche unter den im Berichtszeitraum bearbeiteten Ausgaben beschränke beide Werte auf genau die zuvor abgeglichenen Ausgaben-IDs. Ein Datenpaket ist dafür nur dann gleichwertig, wenn seine Ausgaben vollständig mit der zeitlichen Auswahl übereinstimmen. [Zählung auf Ausgabenebene](../../ddb-iiif-bilder/knowledge/api-search.md#ausgaben-mit-durchsuchbarem-text)

Für die Titelquote aus dem Index `newspaper` verwende die Beschriftung „Titel mit Volltext-Kennzeichnung“. Ihr Zähler ist `hasLoadedIssues:true AND hasFulltext:true`, ihr Nenner `hasLoadedIssues:true`. Soll der Bericht Titel mit **nachweislich durchsuchbaren Ausgaben** zählen, ermittle die ZDB-IDs der streng auf Seitentext geprüften Ausgaben über die vollständige Facette `zdb_id` und gleiche sie mit den Titeln mit geladenen Ausgaben ab. Die Titelkennzeichnung und dieser Nachweis können voneinander abweichen.

## Vorwerte und Zeitreihen

Im JSON des Bestandshelfers stehen `objects` und `objectsWithDigitalisat` für den Gesamtbestand. `sectors` und `withoutSector` schlüsseln die Zuordnungen auf. Unter `institutions` finden sich unter anderem `registeredInstitutions` und `dataPartners`; `states` und `regionalRemainder` enthalten Länderzeilen und getrennte Restgruppen. `retrievalStartedAt`, `retrievedAt` und `sources` dokumentieren Abrufdauer und Abfragen. Die Indizes werden während dieses Fensters gelesen. Eine als unvollständig erkannte Antwort bricht den Abruf ab.

1. Stelle nur Werte gegenüber, deren Zeitbezug, Portal, Filter, Einheiten und Definitionen vergleichbar sind. Historische Werte brauchen zeitgenössische Originalabzüge der DDB-API oder API-Daten, die den damaligen Wert ausdrücklich abbilden. Dokumentiere für beide Werte die Abfragen und den Abrufstand. Benenne Unterschiede in Filtern und Zählregeln, die den Vergleich beeinflussen.
2. Absolute Differenz = Istwert minus Vorwert. Relative Veränderung = Differenz / Vorwert × 100. Bei einem Vorwert von null nur die absolute Differenz nennen. Fehlt ein vergleichbarer Vorwert, den Istwert allein ausweisen, sofern sein Stichtag zum Auftrag passt. Anteile mit Angabe von Zähler und Nenner bilden. Die Differenz zweier Prozentanteile in Prozentpunkten angeben. Erst für die Anzeige runden.
3. Für eine normierte Verlaufskurve Basiszeitpunkt und Basiswert angeben. Ein Indexstand von 100 am Basiszeitpunkt ist eine normierte Darstellung. Absolute Zahlen separat belegen. Jede Abbildung erhält Einheit, Zeitraum oder Stichtag, Umfang, Quelle und Hinweise auf Zeitreihenbrüche. Fehlende Beobachtungen als Lücke führen.

## Nutzung und Reichweite

Berichte Besuche, Seitenansichten oder andere Nutzungskennzahlen nur, soweit die DDB-API dafür Messdaten liefert. Prüfe pro Angebot, ob der API-Wert die ganze Periode, einen Tagesmittelwert, einen Anteil oder einen Stand bezeichnet. Berücksichtige Erhebungsintervall, beobachtete Tage, Zeitzone, Filter und Methodenwechsel, soweit sie für die Aussage relevant sind.

- Einen Mittelwert aus Tageswerten über die **tatsächlich erfassten Tage** bilden. Ausfälle und unvollständige Zeiträume ausweisen. Monatsmittel beim Zusammenführen anhand der erfassten Tage gewichten.
- Eindeutige Besucher können an mehreren Tagen oder in mehreren Portalen erfasst sein. Eine Gesamtzahl verschiedener Personen setzt eine über die gesamte Auswahl deduplizierte Auswertung voraus. Suchmaschinenindexierung, Verweise von anderen Diensten und Reichweite in sozialen Medien haben jeweils eigene Einheiten und Datenquellen.
- Übernimm nur die für den Zeitraum belegten Messgrößen. Fehlen passende Nutzungswerte vollständig, entfällt der Abschnitt.

## Einordnung der Ergebnisse

Leite Beobachtungen aus denselben API-Treffern ab wie die zugehörige Kennzahl. Eine Überschneidung zweier Portalbestände lässt sich beispielsweise durch den Abgleich ihrer Objektkennungen belegen. Gleich große Trefferzahlen allein reichen dafür nicht aus.
