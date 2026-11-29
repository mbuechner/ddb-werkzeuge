---
name: ddb-berichte
description: DDB-Portalberichte aus API-Daten. Use when preparing weekly, activity or statistics reports. Belegt Bestände, Bearbeitungen und Datenpartner im Berichtszeitraum.
metadata:
  author: DDB-Werkzeuge
  tags: [ddb, statistik, berichtswesen]
---

# Einen DDB-Bericht erstellen

## Purpose – Berichtsauftrag

Erstelle einen lesefertigen Bericht über Bestände, Datenpartner oder Bearbeitungen in den DDB-Portalen. Für eine einzelne Bestandsfrage genügt die [DDB-Recherche](../ddb-iiif-bilder/SKILL.md).

## Prerequisites – Zeitraum und Datenzugang

Beginne, sobald Thema und Zeitraum aus dem Auftrag oder seinem Kontext hervorgehen. Löse Angaben wie „letztes Quartal“ in konkrete Datumsgrenzen auf. Ist der Zeitraum frei wählbar, wähle einen zum Auftrag passenden Zeitraum und nenne ihn im Bericht. Für aktuelle Werte brauchst du Zugriff auf die öffentliche DDB-API v2. Ihre hier verwendeten Leseabfragen funktionieren ohne API-Schlüssel.

## Belege selbst finden

Verwende für den gesamten Bericht ausschließlich Daten aus der DDB-API. Das gilt für Zahlen, Überschriften, Beispiele, Einordnungen und Schlussfolien. Führe aktuelle Abfragen selbst aus. Für historische Aussagen verwende einen nachweislich damals erstellten Originalabzug der DDB-API oder API-Daten, die den fraglichen Zeitraum ausdrücklich abbilden. Halte Abfrage, Filter, Zählregel, Abrufstand und Zeitraum fest. Erkläre nur, was die Ergebnisse aussagen und welche Grenzen die Abfrage hat.

Bei einem Bericht über alle Portale kann DDBpro über die API-Kennzahlen des gemeinsamen Netzwerks vorkommen, etwa über registrierte Einrichtungen oder Datenpartner mit Objekten. Weise den Netzwerkbezug aus. Ein Link zum gefundenen Objekt oder Zeitungstitel dient dem Weiterlesen. Der Beleg für die Aussage führt zur ausgeführten API-Abfrage.

## Limitations – Aussagegrenzen und Quellen

Lasse Serviceanleitungen zur Teilnahme, Werbetexte, allgemeine Portalvorstellungen und unbelegte Rubriken weg. Eine heutige Bestandsaufnahme belegt den Bestand zum Abrufzeitpunkt. Einen früheren Stichtag kannst du daraus allein nicht rekonstruieren.

**Ausgeschlossene Quelle.** Die redaktionelle „Liste der Neuzugänge im Deutschen Zeitungsportal“ (Pfad `/content/newspaper/liste-der-neuzugaenge-im-deutschen-zeitungsportal`) ist als Quelle verboten. Rufe sie für den Bericht nicht ab. Übernimm auch aus Kopien, Suchtreffern oder früheren Berichten keine Kandidaten, Datumsangaben oder Zahlen dieser Liste. Verwende sie weder zur Gegenprüfung noch als Beleg. Ermittle die Zeitungstitel aus den Ausgaben in der DDB-API.

## Abfrage passend zur Berichtsfrage wählen

| Berichtsfrage | Wo suchen und was prüfen? |
| --- | --- |
| Welche Datenpartner sind im Berichtszeitraum vertreten? | Ermittle im Objektindex die unterschiedlichen `dataprovider_id` der zeitlich ausgewählten Objekte. Löse ihre Namen im Organisationsindex auf. Gib je Einrichtung die Zahl ihrer zuletzt bearbeiteten Objekte an. [Zeitfenster und Partnerzuordnung](../ddb-iiif-bilder/knowledge/bestandsupdates.md) |
| Wie groß ist der Bestand? | Für DDB-Gesamtzahlen nutze die Bestandsaufnahme unten. Für einzelne Portale gelten die [jeweiligen Zählregeln](../ddb-iiif-bilder/knowledge/api-search.md). |
| Für welche Zeitungstitel wurden Ausgaben im Berichtszeitraum bearbeitet? | Führe die Titel in einer Rubrik „Zeitungstitel mit zuletzt bearbeiteten Ausgaben“ nach Monat und Bearbeitungstag auf. Verlinke den Originaltitel und nenne ZDB-ID, Ausgabenzahl und Datenpartner. Erkläre beim Ergebnis, dass offenbleibt, ob der Titel erstmals ins Portal kam oder dort bereits vorhanden war. [Zählung und Darstellung](knowledge/vergleichen.md#zeitungstitel-im-bericht) |
| In wie vielen Ausgaben kann man nach Wörtern suchen? | Zähle jede Ausgabe einmal, sobald mindestens eine zugehörige Seite indexierten Text in `plainpagefulltext` enthält. Nenne „X von Y Ausgaben“, Anteil und Abrufstand. [API-Abfrage für die Wortsuche](../ddb-iiif-bilder/knowledge/api-search.md#ausgaben-mit-durchsuchbarem-text) |
| Welche weiteren Bestandsbewegungen sind erkennbar? | Die Differenz zweier vergleichbarer API-Stände zeigt die Nettoänderung. Eine Zahl zu Erstaufnahmen im Berichtszeitraum erfordert einen entsprechenden API-Nachweis. Das Feld `last_update` belegt die letzte Bearbeitung des aktuell sichtbaren Objekts. [Recherche nach Aktualisierungen](../ddb-iiif-bilder/knowledge/bestandsupdates.md) |
| Wie wurde ein Angebot genutzt? | Nenne Besuche oder Reichweite nur, wenn die DDB-API die betreffende Nutzung im Berichtszeitraum misst. |

| Script | Liefert | Aufrufbedingungen |
| --- | --- | --- |
| [bestandsstand.mjs](scripts/bestandsstand.mjs) | Aktuelle Objekte, Objekte mit Digitalisat, Sparten, Einrichtungen, Datenpartner und Bundesländer als JSON samt Abfragen und Abrufstand | Node.js ab 22, keine Argumente. Aus dem Skill-Ordner ausführen. |

```sh
node scripts/bestandsstand.mjs
```

## Troubleshooting – unvollständige Bestandsaufnahme

- Meldet der Helfer „verschiedene Objektsummen“ oder „Unvollständige Objektzählung“, wiederhole die Bestandsaufnahme als Ganzes. Bleibt die Prüfung erfolglos, lasse die betroffenen Kennzahlen und davon abhängige Quoten weg.
- Bei einem HTTP-Fehler wie `500 Internal Server Error` prüfe die im Fehler genannte API-Abfrage erneut. Liefert sie weiterhin keine auswertbare Antwort, verwende nur unabhängig belegte Ergebnisse. Ein Nullwert setzt eine erfolgreiche, vollständige Zählung voraus.

## Den Bericht schreiben

- Beginne mit den wichtigsten Ergebnissen für die Adressaten. Nenne bei Kennzahlen das Angebot, die Einheit und den Stichtag oder Messzeitraum. Platziere die Quellenzeile unten auf derselben Folie, direkt unter der Tabelle oder unter dem zugehörigen Absatz. Verlinke die ausgeführten DDB-API-Abfragen mit sprechenden Titeln wie „Ausgaben mit durchsuchbarem Seitentext“ und ergänze den Abrufstand. Zahlen und Quellen bleiben frei von Verweisziffern. Bei Anteilen benennen zwei Links jeweils die Teilmenge und den Gesamtbestand. Prüfe die Links auch im exportierten PDF und in PowerPoint. [Vergleichsregeln](knowledge/vergleichen.md)
- Übernimm nur belegte Aussagen. Entfällt eine Zahl, entferne auch davon abhängige Vergleiche und Erklärungen. Ist nur der Istwert belegt und passt er zeitlich zum Auftrag, nenne ihn für sich. Verzichte auf leere Tabellen, Kapitel, Platzhalter und Listen ausstehender Beiträge. Fordere keine Teambeiträge an.
- Nutze die [Arbeitsvorlage](assets/arbeitsvorlage.md) für eine lesefertige Fassung im gewünschten Format. Gibt es für den gesamten Auftrag keinen belastbaren Treffer, sage kurz, welche Quellen du für welchen Zeitraum geprüft hast. Eine erfolglose Recherche allein belegt keinen Nullwert.

Bewahre Ergebnisdateien ausschließlich beim jeweiligen Auftrag auf. Der Skill und seine Downloadpakete enthalten Methoden und eine leere Vorlage. Historische Messwerte und interne Unterlagen gehören dort nicht hinein.
