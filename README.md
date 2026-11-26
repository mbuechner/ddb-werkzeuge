# DDB-Werkzeuge

Recherchiere in der Deutschen Digitalen Bibliothek, erstelle Berichte aus der DDB-API oder gestalte eine Präsentation für eines ihrer Portale. Für PowerPoint genügt eine Vorlage. Mit Marp erstellst du dieselben Folien aus Markdown. Das KI-Plug-in verbindet Recherche, Bildnachweise und Export.

| Ich möchte … | Hier starten |
| --- | --- |
| Mit einer KI in der DDB recherchieren | [Plug-in herunterladen](downloads/ddb-praesentationen-plugin.zip) · [Installation und Beispielaufträge](docs/ki-nutzung.md) |
| Einen fertigen Portalbericht ansehen | [Wochenbericht als PDF](examples/wochenbericht/bericht.pdf) · [Bearbeitbare Folien](examples/wochenbericht/folien.pptx) · [Kennzahlen als CSV](examples/wochenbericht/kennzahlen.csv) |
| In PowerPoint loslegen | [Rote DDB-Vorlage öffnen](powerpoint/ddb-rot.potx) · [Vorlagen für alle fünf Marken](#vorlagen-und-beispiele) |
| Folien in Markdown schreiben | [Marp-Startpaket](downloads/ddb-marp-template.zip) · [Einrichtung mit und ohne VS Code](docs/einbinden.md) |

## Die DDB mit KI nutzen

Entpacke das Plug-in und gib deiner KI Zugriff auf den Ordner. Starte mit „Nutze DDB-Werkzeuge“ und deinem Auftrag. Bei Clients mit Plug-in-Verwaltung kannst du das [Paket mit Installationskatalog](downloads/ddb-praesentationen-marketplace.zip) verwenden. [Voraussetzungen und Installation](docs/ki-nutzung.md)

### Beispielprompts zum Kopieren

> Finde drei Schulwandbilder zu Tieren und Menschen. Zeig mir die Originaltitel, Einrichtungen, Bilder und Rechteangaben. Ich wähle aus, welche Motive ich verwenden möchte.

> Eine Leserin hat dieses Heft im Zeitungsportal gefunden. Prüfe am beigefügten Ausgabenlink, ob sie den Text durchsuchen kann und wo sie die Seiten ansehen kann.

> Erstelle einen Bericht über alle Portale für die letzte abgeschlossene Kalenderwoche. Welche Objekte wurden zuletzt bearbeitet und von welchen Datenpartnern stammen sie? Verlinke die DDB-API-Abfragen direkt bei den Ergebnissen.

<a id="mit-ki-erstellen"></a>

> Mach aus der Recherche eine Präsentation für Lehrkräfte. Verwende das blaue Layout des Zeitungsportals und liefere Marp, PDF und eine PowerPoint mit bearbeitbaren Texten und Tabellen.

Der **Wochenbericht vom 16. bis 22. November 2026** zeigt, wie sich die letzte Bearbeitung eines Objekts von seiner Erstaufnahme unterscheidet. Er dokumentiert den Datenabruf vom 26. November. [Bericht lesen](examples/wochenbericht/bericht.pdf) · [Folien ansehen](examples/wochenbericht/folien.pdf) · [Marp-Quelle](examples/wochenbericht/folien.md) · [Weitere Beispielprompts](docs/ki-nutzung.md)

## Vorlagen und Beispiele

Ein Klick auf ein Vorschaubild öffnet das Beispiel als PDF. Lade für eigene Folien die POTX-Datei der passenden Marke herunter. Unter **Start → Neue Folie → Layout** stehen 38 Layouts zur Wahl.

| Vorschau | Beispiel, Theme und Downloads |
| --- | --- |
| [![DDB: Kulturerbe für alle](examples/ddb/preview.jpg)](examples/ddb/beispiel.pdf) | **Deutsche Digitale Bibliothek** · `ddb-rot`<br>Kulturerbe für alle: Bilder, Menschen, Forschung und digitale Zugänge.<br>**[PDF](examples/ddb/beispiel.pdf)** · [PowerPoint](examples/ddb/beispiel.pptx) · [Marp](examples/ddb/beispiel.md)<br>**[PowerPoint-Vorlage](powerpoint/ddb-rot.potx)** · [CSS](marp/ddb-rot.css) |
| [![Zeitungsportal: Was gestern wichtig war](examples/zpd/preview.jpg)](examples/zpd/zpd.pdf) | **Deutsches Zeitungsportal** · `ddb-blau`<br>Geschichte aus vielen Perspektiven: Zeitungsseiten, Recherche und Quellenkritik.<br>**[PDF](examples/zpd/zpd.pdf)** · [PowerPoint](examples/zpd/zpd.pptx) · [Marp](examples/zpd/zpd.md)<br>**[PowerPoint-Vorlage](powerpoint/ddb-blau.potx)** · [CSS](marp/ddb-blau.css) |
| [![DDBpro: Aus Daten werden Zugänge](examples/ddbpro/preview.jpg)](examples/ddbpro/ddbpro.pdf) | **DDBpro** · `ddb-pro`<br>Für Datenpartner: Lieferformate, Metadaten, Datenmodell, REST und IIIF.<br>**[PDF](examples/ddbpro/ddbpro.pdf)** · [PowerPoint](examples/ddbpro/ddbpro.pptx) · [Marp](examples/ddbpro/ddbpro.md)<br>**[PowerPoint-Vorlage](powerpoint/ddb-pro.potx)** · [CSS](marp/ddb-pro.css) |
| [![Archivportal-D: Geschichte hat Kontext](examples/apd/preview.jpg)](examples/apd/apd.pdf) | **Archivportal-D** · `ddb-gruen`<br>Von der Frage zur Quelle: Urkunden, Bestandszusammenhänge und überprüfbare Nachweise.<br>**[PDF](examples/apd/apd.pdf)** · [PowerPoint](examples/apd/apd.pptx) · [Marp](examples/apd/apd.md)<br>**[PowerPoint-Vorlage](powerpoint/ddb-gruen.potx)** · [CSS](marp/ddb-gruen.css) |
| [![Koloniale Kontexte: Dinge zeigen, Fragen öffnen](examples/ccc/preview.jpg)](examples/ccc/ccc.pdf) | **Sammlungsgut aus kolonialen Kontexten** · `ddb-aqua`<br>Herkunft, Dokumentation und Dialog. **Fotos nur nichtkommerziell nutzbar: CC BY-NC-SA 4.0.**<br>**[PDF](examples/ccc/ccc.pdf)** · [PowerPoint](examples/ccc/ccc.pptx) · [Marp](examples/ccc/ccc.md)<br>**[PowerPoint-Vorlage](powerpoint/ddb-aqua.potx)** · [CSS](marp/ddb-aqua.css) |

Für einen leeren Einstieg gibt es die [Startpräsentation mit zwei Folien](examples/start/start.pptx). Die [PowerPoint-Anleitung](docs/powerpoint.md) erklärt Folienmaster und Platzhalter. Der [Layoutkatalog](docs/layouts.md) zeigt, wie du dieselben Layouts in Marp einsetzt.

## Das Theme in Marp verwenden

Registriere die gewünschte CSS-Datei in deiner Marp-Installation. Im Markdown wählst du das registrierte Theme mit seinem Namen aus, zum Beispiel:

```yaml
---
marp: true
theme: ddb-rot
---
```

Nach dem ersten Pages-Deployment liegen Themes, Vorlagen und Beispiele auf der [Downloadseite](https://mbuechner.github.io/ddb-werkzeuge/). Die zentrale CSS-Adresse für Rot ist `https://mbuechner.github.io/ddb-werkzeuge/ddb-rot.css`. Für eine feste Version enthalten die [GitHub Releases](https://github.com/mbuechner/ddb-werkzeuge/releases) ab dem ersten Versions-Tag die ZIPs mit SHA-256-Prüfsummen. [Theme einbinden](docs/einbinden.md)

## Orientierung im Repository

| Für Menschen | Für KI-Agenten |
| --- | --- |
| [Anleitungen](docs/README.md) · [Medienrechte und Quellen](docs/gestaltung-und-quellen.md) | [Einstieg und Recherche](plugins/ddb-praesentationen/skills/ddb-nutzen/SKILL.md) · [Bildauswahl](plugins/ddb-praesentationen/skills/ddb-iiif-bilder/SKILL.md) |
| [Projektstruktur](docs/projektstruktur.md) · [Pages und Releases](docs/github-pages.md) | [Berichte](plugins/ddb-praesentationen/skills/ddb-berichte/SKILL.md) · [Präsentationen](plugins/ddb-praesentationen/skills/ddb-praesentation/SKILL.md) |

Die Vorlagen sind ein Gestaltungsentwurf auf Basis des DDB-Online-Styleguides. Logos sind Markenmaterial. Die Bildrechte stehen jeweils an den Motiven und in den [Quellennachweisen](docs/gestaltung-und-quellen.md).
