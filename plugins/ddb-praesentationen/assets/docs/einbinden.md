# Verwendung mit und ohne VS Code

Das Theme kann ohne Klonen dieses Projekts verwendet werden. Jede Theme-CSS enthält alle benötigten Schriften und Logos. `ddb-rot`, `ddb-blau`, `ddb-pro`, `ddb-gruen` und `ddb-aqua` verwenden dieselben Layoutklassen. Eigene Fotos gehören weiterhin zum jeweiligen Vortrag.

**Die URLs werden nach der ersten erfolgreichen Pages-Veröffentlichung des Repositorys `mbuechner/ddb-werkzeuge` erreichbar.** Maßgeblich ist die unter **Settings → Pages** angezeigte Adresse. Bei einer später eingerichteten eigenen Domain oder bei einem Fork die Basisadresse entsprechend anpassen.

Der Workflow veröffentlicht unter dieser Basisadresse:

```text
https://mbuechner.github.io/ddb-werkzeuge/ddb-rot.css
https://mbuechner.github.io/ddb-werkzeuge/ddb-blau.css
https://mbuechner.github.io/ddb-werkzeuge/ddb-pro.css
https://mbuechner.github.io/ddb-werkzeuge/ddb-gruen.css
https://mbuechner.github.io/ddb-werkzeuge/ddb-aqua.css
https://mbuechner.github.io/ddb-werkzeuge/start.md
https://mbuechner.github.io/ddb-werkzeuge/ddb-marp-template.zip
```

`theme: https://…` im Markdown lädt kein entferntes Theme. Im Dokument steht der Name `theme: ddb-rot` oder `theme: ddb-blau`. Die URL wird in der Anwendung registriert oder die CSS-Datei vorab heruntergeladen.

**Variante wählen:** Die folgenden Befehle zeigen Rot. Für Blau in Downloadadresse, Dateiname und `--theme` jeweils `ddb-rot` durch `ddb-blau` ersetzen und im Markdown `theme: ddb-blau` eintragen. Ein Beispiel ist `examples/zpd/zpd.md` im Startpaket. Für DDBpro, Archivportal-D und koloniale Kontexte entsprechend `ddb-pro`, `ddb-gruen` oder `ddb-aqua` einsetzen. Im Repository und Startpaket sind alle fünf Themes registriert.

## Mit VS Code: Theme einmal über die URL registrieren

1. **Marp for VS Code** installieren.
2. Über die Befehlspalette **Preferences: Open User Settings (JSON)** öffnen.
3. Die folgenden Einstellungen ergänzen. Bestehende andere Themes in der Liste erhalten.

```json
{
  "markdown.marp.themes": [
    "https://mbuechner.github.io/ddb-werkzeuge/ddb-rot.css",
    "https://mbuechner.github.io/ddb-werkzeuge/ddb-blau.css",
    "https://mbuechner.github.io/ddb-werkzeuge/ddb-pro.css",
    "https://mbuechner.github.io/ddb-werkzeuge/ddb-gruen.css",
    "https://mbuechner.github.io/ddb-werkzeuge/ddb-aqua.css"
  ],
  "markdown.marp.html": "all"
}
```

Die Benutzereinstellungen gelten projektübergreifend. Eine projektbezogene Liste unter `.vscode/settings.json` kann diese Liste überschreiben. In diesem Fall die URL auch dort ergänzen. Die HTML-Einstellung wird für die Spalten und Bildnachweise unserer eigenen Präsentationen verwendet. Der Arbeitsordner muss in VS Code als vertrauenswürdig geöffnet sein, damit diese Funktionen aktiv sind.

Anschließend eine eigene Datei `vortrag.md` in einem beliebigen Ordner anlegen:

```markdown
---
marp: true
theme: ddb-rot
size: 16:9
lang: de
paginate: true
footer: Deutsche Digitale Bibliothek
---

<!-- _class: titel -->
<!-- _paginate: false -->
<!-- _footer: '' -->

# Mein Vortrag<br>**Mein Thema**

Vorname Nachname · Veranstaltung

---

<!-- _class: text -->

## Die erste Inhaltsfolie

Eine kurze Einordnung.

- **Erster Punkt:** Eine konkrete Aussage.
- **Zweiter Punkt:** Eine Beobachtung.
```

Die Marp-Markdown-Vorschau öffnen. Für den Export die Befehlspalette **Marp: Export Slide Deck** verwenden. Alternativ die bereitgestellte `start.md` herunterladen und unter eigenem Namen bearbeiten. Das ZIP-Paket ist dafür nicht erforderlich.

Für den Abruf des Themes wird eine Netzwerkverbindung benötigt. Nach einer Theme-Aktualisierung gegebenenfalls das VS-Code-Fenster neu laden. Zum dauerhaft offline Arbeiten die CSS-Datei lokal ablegen und einen relativen Pfad registrieren, beispielsweise `./themes/ddb-rot.css`.

## Ohne VS Code: beliebiger Editor und Marp CLI

Die Markdown-Datei kann mit jedem Texteditor bearbeitet werden. Die Vorschau und der Export erfolgen über Marp CLI. Die Exportwerkzeuge des Startpakets benötigen Node.js ab 22.12 und npm. Für Vorschau und PDF außerdem einen unterstützten Browser installieren. Der bearbeitbare DDB-PPTX-Export benötigt Chrome, Chromium oder Edge.

Die folgenden Beispiele verwenden den Befehl `marp` einer vorhandenen Installation. Das Startpaket enthält die geprüfte Konfiguration für Marp CLI **4.5.1**. Wer sie nutzen möchte, entpackt das Paket in einen eigenen Vortragsordner, führt dort einmal `npm ci` aus und verwendet dort `npm run marp --` anstelle von `marp`.

### 1. Theme und Startvorlage herunterladen

In einem eigenen, zunächst leeren Vortragsordner die folgenden Befehle ausführen. Bei einem Fork oder einer eigenen Domain die URLs vorher anpassen. `vortrag.md` wird dabei angelegt. Bei einer vorhandenen Präsentation nur die CSS-Datei herunterladen.

**Windows / PowerShell:**

```powershell
Invoke-WebRequest -Uri 'https://mbuechner.github.io/ddb-werkzeuge/ddb-rot.css' -OutFile 'ddb-rot.css'
Invoke-WebRequest -Uri 'https://mbuechner.github.io/ddb-werkzeuge/start.md' -OutFile 'vortrag.md'
```

**macOS / Linux:**

```sh
curl --fail --location https://mbuechner.github.io/ddb-werkzeuge/ddb-rot.css --output ddb-rot.css
curl --fail --location https://mbuechner.github.io/ddb-werkzeuge/start.md --output vortrag.md
```

Für Marp-Vorschau und PDF werden nur diese zwei Dateien benötigt. Der bearbeitbare PowerPoint-Export verwendet zusätzlich den Helfer aus dem Startpaket. Die Theme-CSS kann auch in einem anderen Ordner liegen. Dann in den nächsten Befehlen ihren absoluten Pfad einsetzen und bei Leerzeichen in Anführungszeichen setzen.

### 2. Live-Vorschau starten

```sh
marp vortrag.md --no-config-file --theme ./ddb-rot.css --html --preview
```

Das öffnet ein Vorschaufenster. Änderungen an der gespeicherten Markdown-Datei aktualisieren die Vorschau automatisch. Die Vorschau im Terminal mit `Strg+C` beenden.

### 3. PDF und PPTX exportieren

```sh
marp vortrag.md --no-config-file --theme ./ddb-rot.css --html --pdf -o vortrag.pdf
```

Die bearbeitbare Marp-Datei ist `vortrag.md`; sie referenziert mit `theme: ddb-rot` die separat registrierte CSS-Datei. Bei eigenen lokalen Bildern für den PDF-Export zusätzlich `--allow-local-files` ergänzen.

Für **bearbeitbare PowerPoint-Texte und Formen** das Startpaket vollständig entpacken und im entpackten Ordner ausführen. Ein Klon des Repositorys ist nicht nötig:

```sh
npm ci
npm run pptx -- /pfad/zum/vortrag.md --theme /pfad/zum/ddb-rot.css --output vortrag.pptx
```

Pfade mit Leerzeichen in Anführungszeichen setzen. Im Startpaket selbst heißen die Eingaben `presentation.md` und `themes/ddb-rot.css`. Der DDB-Helfer übernimmt Quellenlinks, Notizen, Bildausschnitte und Inter-Schriften. [PowerPoint-Anleitung und Grenzen](powerpoint.md). Marps gewöhnlicher `--pptx`-Export und die VS-Code-Exportfunktion liefern weiterhin Folienbilder.

HTML kann zusätzlich erzeugt werden:

```sh
marp vortrag.md --no-config-file --theme ./ddb-rot.css --html -o vortrag.html
```

Beim direkten HTML-Export bleiben eigene Fotos separate Dateien und müssen zusammen mit der HTML-Datei weitergegeben werden. Schriften und Logos sind bereits eingebettet. Die bildfreie Startvorlage ist als einzelne HTML-Datei nutzbar.

Die CLI 4.5.1 nimmt bei `--theme` einen lokalen Pfad entgegen. Zum Aktualisieren die CSS-Datei erneut herunterladen. Für unveränderte Vorträge kann dieselbe lokale Kopie weiterverwendet werden. Der Download benötigt weder ein Git-Repository noch ein zusätzliches Startskript.

### Optional: kürzere Befehle mit einer Marp-Konfiguration

Eine Datei `.marprc.yml` neben `vortrag.md` anlegen:

```yaml
themeSet: ./ddb-rot.css
html: true
```

Danach genügt:

```sh
marp vortrag.md --preview
marp vortrag.md --pdf -o vortrag.pdf
```

## Ohne Internet: das Startpaket verwenden

Das ZIP vollständig entpacken. Es enthält `presentation.md`, fünf portable Theme-CSS-Dateien, fünf ausgearbeitete Beispielpräsentationen, alle 17 Abbildungen, fünf POTX-Vorlagen und vorbereitete Einstellungen. In VS Code den entpackten Ordner öffnen. Mit Marp CLI im entpackten Ordner beispielsweise:

```sh
marp presentation.md --pdf -o presentation.pdf
npm run pptx -- presentation.md --theme themes/ddb-rot.css --output presentation.pptx
```

Die Erweiterung beziehungsweise Marp CLI und die Abhängigkeiten des PowerPoint-Helfers (`npm ci` im Startpaket) müssen vor dem Offline-Einsatz installiert sein. Das Theme benötigt dann keine weiteren Downloads. Bildnachweise und sonstige externe Links führen weiterhin ins Internet.

## Aktualisierungen und feste Versionen

Die GitHub-Pages-Adresse `…/ddb-rot.css` enthält den jeweils erfolgreich veröffentlichten Stand des Standardbranches. Dadurch können sich Folien nach einer Aktualisierung des Themes verändern. Der Workflow erzeugt keine historischen Versionsordner auf Pages.

Für einen festen Stand kann die im Repository gespeicherte CSS-Datei über einen Release-Tag oder eine vollständige Commit-ID bezogen werden, zum Beispiel:

```text
https://raw.githubusercontent.com/mbuechner/ddb-werkzeuge/v3.0.0/marp/ddb-rot.css
https://raw.githubusercontent.com/mbuechner/ddb-werkzeuge/COMMIT-ID/marp/ddb-rot.css
```

Der Tag muss zuvor tatsächlich angelegt und übertragen worden sein. Für unveränderliche Referenzen die vollständige Commit-ID verwenden. Dieselbe URL kann in VS Code eingetragen oder für den CLI-Download benutzt werden. Die GitHub-Prüfung stellt sicher, dass `marp/` und `downloads/` dem gebauten Stand entsprechen.

## Marp Core / eigene Integration

Das Theme lässt sich mit der normalen Theme-API registrieren:

```js
import fs from 'node:fs/promises';
import { Marp } from '@marp-team/marp-core';

const marp = new Marp({ html: true });
marp.themeSet.add(await fs.readFile('ddb-rot.css', 'utf8'));
const { html, css } = marp.render(await fs.readFile('vortrag.md', 'utf8'));
// html und css gemeinsam in die eigene Ausgabe einbauen.
```

## Voraussetzungen

Das Layout ist für 16:9 mit 1280 × 720 gestaltet und verwendet moderne CSS-Funktionen einschließlich `:has()`. Die verwendete Marp-Anwendung muss eigene Themes und HTML unterstützen. Bei Online-Editoren hängt dies vom jeweiligen Angebot ab.

## Quellen

- [Marp for VS Code: eigene Themes und URLs](https://github.com/marp-team/marp-vscode#use-custom-theme-css-%EF%B8%8F)
- [Marp for VS Code: HTML-Einstellungen](https://github.com/marp-team/marp-vscode#html-elements-in-markdown-%EF%B8%8F)
- [Marp CLI: eigene Themes](https://github.com/marp-team/marp-cli#theme)
- [Marp CLI: PowerPoint-Export und Bearbeitbarkeit](https://github.com/marp-team/marp-cli#convert-to-powerpoint-document---pptx-)
- [Marp CLI: Live-Vorschau](https://github.com/marp-team/marp-cli#preview-window---preview---p)
- [Marp-Team: Remote-Themes in der CLI herunterladen](https://github.com/orgs/marp-team/discussions/523)
