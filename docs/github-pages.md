# GitHub Actions und Veröffentlichung

Das Repository [mbuechner/ddb-werkzeuge](https://github.com/mbuechner/ddb-werkzeuge) hat Workflows für Prüfungen, GitHub Pages und [versionierte Downloads](#versionierte-downloads-bei-releases). Die [öffentliche Downloadseite](https://mbuechner.github.io/ddb-werkzeuge/) wird bei jedem erfolgreichen Deployment des Standardbranchs aktualisiert.

## Einmalige Einrichtung

1. Das Projekt in ein GitHub-Repository übernehmen, einschließlich `.github/`, `.gitattributes`, `marp/` und `downloads/`, der Theme-Quellen, Beispiele, Dokumentation und Paketdateien. Lokale Arbeitsordner werden nicht benötigt.
2. Im Repository unter **Settings → Pages → Build and deployment → Source** die Option **GitHub Actions** auswählen.
3. Den Standardbranch des Repositorys verwenden. Die Veröffentlichung erkennt diesen automatisch, unabhängig davon, ob er `main`, `master` oder anders heißt.
4. Unter **Actions → DDB-Werkzeuge auf GitHub Pages → Run workflow** den Standardbranch auswählen und den ersten Lauf starten. Weitere Pushes auf diesen Branch aktualisieren die Veröffentlichung automatisch.
5. Die tatsächliche Basisadresse unter **Settings → Pages** oder im erfolgreichen Deployment ablesen. Sie endet gewöhnlich auf `https://mbuechner.github.io/ddb-werkzeuge/`. Diese Basisadresse an die Nutzenden weitergeben.

Der Workflow verwendet den von GitHub bereitgestellten Token. Ein zusätzlicher persönlicher Token ist nicht nötig. Die Organisation muss GitHub Actions und Pages erlauben. Öffentliche Repositorys können Pages mit GitHub Free verwenden; für private Repositorys gelten die jeweiligen GitHub-Tarifbedingungen. [GitHub-Dokumentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Was veröffentlicht wird

| Adresse relativ zur Pages-Basisadresse | Inhalt |
| --- | --- |
| `ddb-rot.css`, `ddb-blau.css`, `ddb-pro.css`, `ddb-gruen.css`, `ddb-aqua.css` | Fünf eigenständige Themes mit eingebetteten Schriften und Logos |
| `beispiel.*`, `zpd.*`, `ddbpro.*`, `apd.*`, `ccc.*`, `start.*` | Sechs Präsentationen: jeweils Marp, PDF, bearbeitbare PPTX und JPG-Vorschau |
| `wochenbericht/` | Bericht für alle Portale (KW 47/2026), Folien, Kennzahlen als CSV und Vorschau |
| `ddb-vorlage.potx`, `ddb-blau-vorlage.potx`, `ddb-pro-vorlage.potx`, `ddb-gruen-vorlage.potx`, `ddb-aqua-vorlage.potx` | Fünf leere Vorlagen, jeweils 38 native Layouts |
| `assets/` | Ausdrücklich freigegebene Bilder und ihre Quellenmanifeste |
| `ddb-marp-template.zip` | Startpaket mit fünf Themes, Beispielen und POTX-Dateien |
| `ddb-praesentationen-plugin.zip`, `ddb-praesentationen-marketplace.zip` | KI-Plug-in, mit oder ohne Installationskatalog |
| `theme.json` | Versionen und SHA-256-Prüfsummen |
| `index.html`, `anleitungen.html` | Downloadübersicht und Einstieg in die auf Pages lesbaren Anleitungen |
| `ki-nutzung.html`, `nutzung.html`, `powerpoint.html` | Installation, Beispielprompts, Marp und PowerPoint |
| `nutzung.md`, `github-pages.md` | Herunterladbare Markdown-Fassungen der bisherigen Anleitungen |

Das Veröffentlichungspaket entsteht aus einer ausdrücklichen Dateiliste unter `.cache/pages/`. Der Ordner `references/` ist durch `.gitignore` vollständig vom Repository ausgeschlossen und bleibt ausschließlich lokal. Styleguide-PDFs, weitere Originalvorlagen, eigene Vorträge und Archive gehören auch nicht zum Pages-Paket.

Die fünf Themes sind unter diesen Adressen erreichbar.

```text
https://mbuechner.github.io/ddb-werkzeuge/ddb-rot.css
https://mbuechner.github.io/ddb-werkzeuge/ddb-blau.css
https://mbuechner.github.io/ddb-werkzeuge/ddb-pro.css
https://mbuechner.github.io/ddb-werkzeuge/ddb-gruen.css
https://mbuechner.github.io/ddb-werkzeuge/ddb-aqua.css
```

Bei einer eigenen Domain oder einem Nutzer-/Organisations-Repository kann die Basisadresse anders lauten. Die Dateinamen bleiben gleich.

## Prüfungen und GitHub Pages

### Template prüfen

Datei: `.github/workflows/check.yml`

Läuft bei Branch-Pushes, Pull Requests und manuellem Start. Unter Linux und Windows installiert er die gesperrten Abhängigkeiten, erzeugt das Theme, das Startpaket und die Plug-in-ZIPs, prüft Portabilität und Medienabruflogik und stellt das Pages-Paket zusammen. Zum Schluss vergleicht er `marp/` und `downloads/` und die generierten Plug-in-Assets mit dem eingecheckten Stand.

Falls dieser letzte Schritt fehlschlägt, lokal `npm run bundle` ausführen und die aktualisierten Dateien unter `marp/` und `downloads/` und `plugins/ddb-praesentationen/assets/` zusammen mit der Änderung einchecken. So bleiben direkte Theme-Links und Plug-in-Pakete auf einen Commit oder Tag verlässlich.

### DDB-Werkzeuge auf GitHub Pages

Datei: `.github/workflows/pages.yml`

Läuft bei Pushes oder manuellem Start, arbeitet aber nur auf dem Standardbranch. Vor dem Hochladen führt er den Paketbau und die Tests erneut aus. Erst nach einem erfolgreichen Build startet der separate Deployment-Job. Nur dieser Job erhält die Berechtigungen zum Schreiben auf Pages.

Die Workflows verwenden offizielle GitHub-Actions für Checkout, Node.js, Pages-Paket und Deployment. Gleichzeitige Deployments werden über eine gemeinsame Concurrency-Gruppe koordiniert. Weitere Informationen zu den benötigten Pages-Rechten und zum Environment `github-pages` stehen in der [GitHub-Anleitung](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Lokal prüfen

```sh
npm ci
npm run bundle
npm test
npm run pages
```

Das erzeugt das Veröffentlichungspaket lokal. Nach Änderungen an Texten, Bildern oder Themes der fünf Markenbeispiele und der Startvorlage erneuert `npm run build` ihre PDFs, PowerPoints und Vorschaubilder. Der Wochenbericht wird in der archivierten Fassung mit seinem Abrufstand ausgeliefert. Die Workflows prüfen, ob die freigegebenen Dateien im Repository liegen.

## Versionierte Downloads bei Releases

Die [GitHub Releases](https://github.com/mbuechner/ddb-werkzeuge/releases) bündeln drei Downloads pro Projektversion. Das Marp-Startpaket enthält Themes und Vorlagen. Das Plug-in-ZIP enthält die DDB-Werkzeuge, die Marketplace-Fassung ergänzt den Installationskatalog. Alle drei Dateinamen tragen das Versions-Tag. Die Datei `SHA256SUMS` enthält ihre SHA-256-Prüfsummen.

1. Den gewünschten Projektstand mit `npm run bundle` bauen, testen und einschließlich der erzeugten Pakete einchecken.
2. Auf diesen Commit ein Versions-Tag wie `v3.2.0` setzen und das Tag auf GitHub übertragen. Ein Tag wie `v3.2.0-rc.1` erzeugt eine Vorabversion. Das Tag bezeichnet den gemeinsamen Projektstand. Die einzelnen Versionen von Theme und Plug-in stehen in ihren Manifesten.
3. Unter **Actions → Versionierte Downloads** den Lauf verfolgen. Der [Release-Workflow](https://github.com/mbuechner/ddb-werkzeuge/blob/HEAD/.github/workflows/release.yml) baut die drei Pakete aus dem getaggten Stand, prüft sie und veröffentlicht das Release, sobald alle Dateien vorliegen. Bei einer Unterbrechung denselben Lauf erneut starten. Vorhandene Dateien werden anhand ihres Inhalts geprüft, fehlende ergänzt. Bei einer abweichenden Prüfsumme bricht der Lauf ab.

Zum Prüfen die drei ZIP-Dateien und `SHA256SUMS` in denselben Ordner herunterladen und dort `sha256sum --check SHA256SUMS` ausführen.

Die zentrale CSS-Adresse auf GitHub Pages folgt dem Standardbranch. Für ein bestimmtes Release lässt sich ein Theme direkt über das Tag abrufen:

```text
https://raw.githubusercontent.com/mbuechner/ddb-werkzeuge/v0.0.2/marp/ddb-rot.css
```

Für eine unveränderliche Referenz kann anstelle des Tags die vollständige Commit-ID verwendet werden.

## Nutzung

Die Datei `docs/einbinden.md` erklärt die Registrierung in den VS-Code-Benutzereinstellungen und die direkten Download-, Vorschau- und Exportbefehle für Marp CLI. Keine der beiden Varianten benötigt einen Klon dieses Projekts oder ein Startskript.
