# Die Deutsche Digitale Bibliothek mit KI nutzen

[← Startseite](../README.md) · [Alle Anleitungen](README.md)

Mit dem Plug-in **DDB-Werkzeuge** kannst du die Deutsche Digitale Bibliothek und ihre Portale durchsuchen. Stelle eine Frage und sag, welches Ergebnis du brauchst. Für einen Fund erhältst du einen Portalnachweis, für eine Kennzahl die Abfrage mit Zählregel und Stand. Auf Wunsch erstellt die KI aus der Recherche eine Präsentation.

## Aufträge zum Ausprobieren

- **Anfragenservice.** „Wo finde ich den Scan zu diesem Eintrag? Prüfe den DDB-Link und entwirf eine kurze Antwort mit dem nächsten Schritt. [DDB-Link]“
- **Datenanalyse und Statistik.** „Welche drei Datenpartner mit Sitz in Sachsen liefern die meisten Objekte? Gib mir eine Tabelle mit Objektzuordnungen, Abrufdatum und Quellen.“
- **Wochenbericht fürs Zeitungsportal.** „Zu welchen Zeitungstiteln hat die DDB letzte Woche Ausgaben bearbeitet? Zeige Titel, ZDB-ID, Datenpartner und Zahl der Ausgaben nach Tag. Erstelle Folien im blauen Design. Gib den Quellenlinks am Folienende kurze Titel wie ‚Ausgaben nach Bearbeitungstag‘.“ Der Bericht erläutert, dass sich die Datumsangabe auf die Ausgabe bezieht. Ob die DDB den zugehörigen Titel erstmals aufgenommen oder einen vorhandenen Titel aktualisiert hat, bleibt offen. [Berichts-Skill](../plugins/ddb-praesentationen/skills/ddb-berichte/SKILL.md)
- **Interner Bericht.** „Welche Zeitungstitel und Datenpartner sind unter den im letzten abgeschlossenen Quartal bearbeiteten Ausgaben vertreten? Fasse das Ergebnis für die Leitung zusammen.“ Der Bericht stützt sich vollständig auf die DDB-API. Direkt bei den Ergebnissen stehen die Abfragen und ihr Abrufstand. [Berichts-Skill](../plugins/ddb-praesentationen/skills/ddb-berichte/SKILL.md)
- **Redaktion des DDB-Hauptportals.** „Recherchiere vier historische Schulwandbilder mit heimischen Tieren für einen Beitrag auf dem Hauptportal. Entwirf einen Teaser mit höchstens 60 Wörtern. Stelle Originaltitel, Einrichtung, Objektlink und Rechtehinweis je Bild separat für die Redaktion zusammen.“

## Publikumsanfragen bearbeiten

Beschreibe das Anliegen in eigenen Worten. Ersetze die Angaben in eckigen Klammern durch den öffentlichen Link zum Eintrag, den Titel oder die Archivsignatur. Lass persönliche Kontaktdaten und Zugangsdaten weg.

| Anliegen | Beispielprompt |
| --- | --- |
| Ein bestimmtes Heft lesen | „Im Katalog finde ich [Zeitschrift, Heft und Jahr]. Kann ich die Seiten online lesen und nach einem Namen durchsuchen? Prüfe den Zugang in der DDB und bei der Bibliothek. Entwirf eine Antwort mit Link zum Heft oder einem Weg zur Bestellung.“ |
| Einen Scan oder eine beglaubigte Abschrift erhalten | „In [Bestandslink] sucht jemand eine Urkunde und braucht eine beglaubigte Abschrift. Prüfe, ob die einzelne Urkunde online zu sehen ist und an welche Stelle sich die Person für eine Beglaubigung wenden kann. Fehlt zur Suche eine Angabe, formuliere die Rückfrage.“ |
| Ein Bild veröffentlichen | „Ein Museum möchte das Foto aus [Objektlink] in seinem gedruckten Programmheft verwenden. Prüfe den Rechtehinweis und die Credits am konkreten Bild. Formuliere einen Bildnachweis, wenn die Angaben ausreichen. Bleibt eine Freigabe offen, ermittle eine belegte Anlaufstelle.“ |
| Einen Fehler melden | „Im DDB-Eintrag [Objektlink] steht ein anderer Ortsname als im verlinkten Katalog. Vergleiche die beiden Angaben und entwirf eine sachliche Korrekturanfrage mit beiden Fundstellen.“ |
| Eine Einrichtungsseite berichtigen | „Auf unserem DDB-Einrichtungsprofil führt der Website-Link zu einer alten Seite. Hier sind [Profillink] und [aktuelle offizielle Website]. Prüfe, wie wir eine Änderung des Profils melden können.“ |
| Hilfe zum Benutzerkonto bekommen | „Nach der Anmeldung finde ich meine gespeicherten Objekte nicht mehr. Prüfe die öffentliche Hilfe zur Favoritenfunktion. Entwirf eine kurze Antwort mit dem ersten Schritt und, falls das Problem bleibt, dem offiziellen Kontakt.“ |
| Eine Einrichtung registrieren | „Ich habe schon ein persönliches DDB-Konto. Wie kann unser Stadtmuseum seine Sammlung in der DDB zeigen? Entwirf eine Antwort, die den ersten Schritt für das Museum erklärt und die offizielle Anleitung verlinkt.“ |
| Einen API-Zugang erklären | „In einer älteren Anleitung wird ein API-Schlüssel verlangt. Ich will nur öffentliche Objektdaten durchsuchen. Zeig mir eine funktionierende Abfrage für die aktuelle DDB-API und erkläre, welchen Zugang ich dafür brauche.“ |

Der Entwurf antwortet in der Sprache der Anfrage. Ist das Gesuchte zugänglich, nennt er den direkten Weg zur Datei oder Seite. Ist nur der Bestand nachgewiesen, hilft er mit Signatur und Kontakt oder einem begründeten Recherchehinweis weiter. Eine gezielte Rückfrage ist sinnvoll, wenn etwa die genaue Ausgabe über den Bezugsweg entscheidet. [Arbeitsanleitung für Publikumsanfragen](../plugins/ddb-praesentationen/skills/ddb-nutzen/knowledge/publikumsanfragen.md)

## Den Ordner direkt nutzen

1. Das [Plug-in-ZIP](../downloads/ddb-praesentationen-plugin.zip) herunterladen und vollständig entpacken.
2. Der KI Zugriff auf diesen Ordner geben, etwa als Arbeitsverzeichnis oder über den Dateiimport ihrer Anwendung.
3. Beginne mit „Lies im bereitgestellten Paket zuerst `skills/ddb-nutzen/SKILL.md`.“ Stelle anschließend deine Frage. Lass die Unterordner `skills/` und `assets/` im Paket zusammen.

Die Arbeitsanleitungen sind offene Markdown-Dateien. Eine KI mit Webzugriff kann die öffentliche DDB-API direkt abfragen. Die mitgelieferten Recherchehelfer brauchen zusätzlich eine Umgebung zum Ausführen von Code. Nach der Veröffentlichung kannst du der KI auch den [allgemeinen Einstieg im GitHub-Repository](https://github.com/mbuechner/ddb-werkzeuge/blob/HEAD/plugins/ddb-praesentationen/skills/ddb-nutzen/SKILL.md) nennen.

## Als Plug-in installieren

Wenn der Client lokale Plug-ins importieren kann, das [reine Plug-in-Paket](../downloads/ddb-praesentationen-plugin.zip) verwenden. Es hat `plugin.json` an der Wurzel und einen zusätzlichen `.codex-plugin/plugin.json`-Einstieg für kompatible ältere Hosts. Unterstützte Formate und Installationswege hängen von Client-Version und Kontoeinstellungen ab.

Für den lokalen Katalog in Codex:

1. Das [Installationspaket mit Katalog](../downloads/ddb-praesentationen-marketplace.zip) vollständig entpacken.
2. In einer unterstützten Codex CLI den **Hauptordner** registrieren:

   ```sh
   codex plugin marketplace add "/pfad/zum/entpackten-ordner"
   ```

   Unter Windows beispielsweise `"D:\KI\ddb-plugin"`. Nicht auf die ZIP-Datei oder den Unterordner `.agents/` zeigen.
3. Den Client gegebenenfalls neu starten, im registrierten Katalog **DDB-Werkzeuge** installieren und einen neuen Chat öffnen. Die technische Paketkennung lautet weiterhin `ddb-praesentationen`.

Nach der Veröffentlichung des Repositorys kann der Katalog direkt registriert werden:

```sh
codex plugin marketplace add mbuechner/ddb-werkzeuge --ref main
```

Nach der Installation kannst du in Codex mit `$ddb-nutzen` und deiner Frage beginnen. Für einen ausdrücklich gewünschten Vortrag ist `$ddb-praesentation` weiterhin der direkte Einstieg. Andere Clients bieten gegebenenfalls ein Plug-in- oder Skill-Menü. [Offizielle Anleitung zu Paketen und Installation](https://developers.openai.com/plugins/build/plugins)

## Aus einer Recherche eine Präsentation machen

> Mach aus den recherchierten Schulwandbildern einen zehnminütigen Vortrag für Lehrkräfte. Lass mich Motive und Lizenzen auswählen. Gestalte die Folien in `ddb-rot` und liefere Marp mit referenziertem Theme, eine bearbeitbare PowerPoint und ein PDF.

Für das Zeitungsportal gibt es `ddb-blau`, für DDBpro `ddb-pro`, für das Archivportal-D `ddb-gruen` und für Sammlungsgut aus kolonialen Kontexten `ddb-aqua`. Für den Export braucht die KI Datei- und Ausführungszugriff, Node.js ab 22.12 sowie Chrome, Chromium oder Edge.

| Download | Inhalt |
| --- | --- |
| `presentation.md` | Marp-Quelle mit dem gewählten Theme-Namen |
| `presentation.pptx` | Bearbeitbare Texte, Formen, Tabellen und Bilder; 38 Folienlayouts und eingebettete Schriften |
| `presentation.pdf` | Eigenständige Präsentation mit anklickbaren Nachweisen |
| ZIP mit Marp-Projekt | Markdown, passende Theme-CSS, Konfiguration für CLI und VS Code, Medien und `sources.json` |

PDF und PPTX lassen sich einzeln weitergeben. Marp benötigt seine Begleitdateien. Die CSS wird separat referenziert; Schriften und Logos sind darin eingebettet. HTML ist optional. Änderungen in PowerPoint werden nicht nach Marp zurückübertragen. [Export und Bearbeitung im Detail](powerpoint.md).

Bei einem Präsentationsauftrag stellt die KI die erzeugten Dateien als Downloads bereit und prüft das Layout, soweit die Umgebung eine Ansicht ermöglicht. Kann sie einen Export oder die Sichtprüfung nicht ausführen, benennt sie den offenen Schritt.

## Medien und Lizenzen bestimmst du

Nenne konkrete DDB-Links, wähle aus Vorschlägen oder gib Kriterien vor, etwa „nur Public Domain und CC BY“. Die KI schlägt sonst zuerst Motive mit Vorschau, Portal-Link und dem originalen Rechtehinweis vor. Deine Auswahl und die Rechteangaben werden getrennt dokumentiert; eine Auswahl ändert keine Lizenz. Ungeklärte erforderliche Erlaubnisse bleiben als offene Punkte sichtbar.

Die öffentlichen DDB-Abfragen im Plug-in benötigen keinen API-Key. Bildquellen führen direkt zum Objekt beziehungsweise zur Zeitungsausgabe. Aktuelle Medienreferenzen werden über die DDB-API ermittelt, Bilder über IIIF geladen. Technische Details gehören zum [Medien-Skill](../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/SKILL.md).

## Menschliche Anleitung und Agentenwissen

Die Arbeitsanleitungen für die KI liegen im [Skill-Verzeichnis](../plugins/ddb-praesentationen/skills/). Der allgemeine Einstieg `ddb-nutzen` führt zur passenden Anleitung. Für Berichte kannst du direkt mit `ddb-berichte` beginnen.

Wer das Plug-in weiterentwickeln möchte, liest [Plug-in pflegen](ki-plugin.md). Private Originale aus `references/` werden weder benötigt noch mitgeliefert.
