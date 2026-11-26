# Projektstruktur und Entwicklung

[← Startseite](../README.md) · [Alle Anleitungen](README.md)

## Nutzen, nachlesen, weiterentwickeln

| Pfad | Inhalt | Pflege |
| --- | --- | --- |
| `powerpoint/` | Fünf POTX-Vorlagen, jeweils 38 Layouts | Generiert |
| `examples/start/` | Fast leerer Start: Marp, PDF, PPTX, Vorschau | Markdown bearbeiten; Rest generiert |
| `examples/ddb/` | DDB-Vorstellung in allen drei Formaten | Markdown bearbeiten; Rest generiert |
| `examples/zpd/` | Zeitungsportal-Vorstellung in allen drei Formaten | Markdown bearbeiten; Rest generiert |
| `examples/ddbpro/`, `examples/apd/`, `examples/ccc/` | Drei weitere Markenbeispiele in allen Formaten | Markdown bearbeiten; Rest generiert |
| `examples/wochenbericht/` | Datierter Portalbericht mit A4-PDF, Marp-Folien, PowerPoint und Kennzahlen als CSV | Geprüfte Fassung und Abrufstand gemeinsam archivieren |
| `src/catalog.json` | Freigabeliste für öffentliche Beispiele und Medien | Hier bearbeiten |
| `examples/assets/` | Verwendete Bilder und ihre Quellenmanifeste | Medien und Nachweise gemeinsam pflegen |
| `marp/` | Portable CSS-Dateien und `theme.json` | Generiert |
| `downloads/` | Marp-Startpaket, KI-Plug-in und Installationskatalog als ZIP | Generiert |
| `docs/` | Anleitungen für Menschen | Hier bearbeiten |
| `plugins/ddb-praesentationen/skills/` | Anweisungen für KI-Agenten und DDB-Abrufhelfer | Hier bearbeiten |
| `plugins/ddb-praesentationen/assets/` | Eigenständiger Wissens- und Ressourcenbestand des Plug-ins | Generierte Kopien, nicht direkt bearbeiten |
| `src/theme/` | Gemeinsames CSS, Variantenkonfiguration, Schriften und Logos | Hier bearbeiten |
| `scripts/`, `tests/` | Export, Paketbau und Prüfungen | Hier bearbeiten |
| `.github/workflows/` | Prüfungen unter Windows/Linux, GitHub Pages und Downloads für Release-Tags | Hier bearbeiten |
| `.agents/plugins/marketplace.json` | Installationskatalog mit genau einem Plug-in | Mit dem Manifest synchron halten |

Die README ist die Startseite für Menschen. `docs/` vertieft einzelne Aufgaben. Für KI-Anwendungen ist [ddb-nutzen](../plugins/ddb-praesentationen/skills/ddb-nutzen/SKILL.md) der Einstieg. Er führt zur DDB-Recherche und bei einem Vortragsauftrag weiter zu Konzeption, Gestaltung und Export.

## Lokal arbeiten

Voraussetzungen: Node.js ab 22.12 und Chrome, Chromium oder Edge. Einmalig `npm ci`. VS Code ist optional.

```sh
npm run new -- mein-vortrag
npm run build -- presentations/mein-vortrag.md
```

`new` legt den lokalen Arbeitsordner `presentations/` bei Bedarf an. Die Marp-Datei bleibt dort; PDF, PPTX und eigenständiges HTML erscheinen zusammen unter `output/mein-vortrag/`. Eigene Bilder neben der Markdown-Datei ablegen und relativ referenzieren. Direkte Markdown-Bildpfade und HTML-`img` werden beim Export eingebettet; Pfade mit Leerzeichen in `<…>` setzen.

`presentations/`, `output/`, `.cache/` und `node_modules/` sind lokale Arbeitsverzeichnisse und werden ignoriert. `references/` enthält private Originale, ist ebenfalls ignoriert und wird von keinem Build benötigt. Alte Archive und doppelte Beispiel-Exporte sind entfernt. Die öffentlichen Beispiele werden ausschließlich in ihrem jeweiligen Beispielordner abgelegt.

## Eine Quelle, fünf Marken

Layouts in `src/theme/base.css`, Farben und Logos in `src/theme/themes.json` ändern. Die fertige CSS unter `marp/` nicht von Hand bearbeiten. Alle Varianten enthalten ihre Schriften und Originalmarken vollständig. Der gemeinsame PowerPoint-Exporter liest Farben und Geometrie aus dem gerenderten Theme; separate Layoutimplementierungen je Marke sind nicht nötig.

```sh
npm run build   # sechs Präsentationen, fünf POTX-Vorlagen, Titelvorschauen
npm run bundle  # Themes, Startpaket, Plug-in-Assets und ZIPs
npm test       # Exporte, Verweise, Portabilität, native Office-Objekte
npm run pages  # öffentliches Dateipaket lokal vorbereiten
```

`npm run release` führt Build, Paketbau und Tests zusammen aus. Es veröffentlicht nichts. Einzelne Beispiele lassen sich etwa mit `npm run build -- examples/zpd/zpd.md` erneuern. Der Build von `examples/start/start.md` erzeugt auch alle fünf POTX-Dateien.

Nach Inhalts- oder Layoutänderungen PDF und PPTX visuell prüfen. Fertige Beispiele, Vorlagen, Themes und Pakete werden bewusst mit versioniert, damit Nutzer sofort herunterladen können. Paketkopien im Plug-in sind für dessen unabhängige Nutzung nötig; `scripts/plugin.mjs` erzeugt sie aus einer festen Freigabeliste.

## Veröffentlichen

1. Bei einer neuen Version `package.json` und `package-lock.json` gemeinsam aktualisieren.
2. `npm run release` ausführen und die Beispiele prüfen.
3. Quellen und erzeugte Dateien gemeinsam für den Commit vormerken. Vor dem Push lokal `node scripts/check-tracked.mjs` ausführen. Die Prüfung liest den Git-Index und meldet private Dateipfade sowie typische Schlüssel- und Tokenformate. Der Medientest prüft die veröffentlichten Beispiele zusätzlich auf versteckte Kontaktfelder. CI vergleicht `marp/`, `downloads/` und die Plug-in-Assets mit dem eingecheckten Stand.
4. GitHub Pages einmalig mit **GitHub Actions** als Quelle aktivieren. Danach veröffentlicht der Pages-Workflow den Standardbranch. [Einrichtung und öffentliche URLs](github-pages.md).

Die öffentlichen CSS-Adressen bleiben von der internen Ordnerstruktur unabhängig. `scripts/pages.mjs` stellt nur ausdrücklich freigegebene Dateien unter `.cache/pages/` zusammen. `.gitattributes` und feste ZIP-Zeitstempel sorgen für reproduzierbare Pakete auf Windows und Linux.

Die [Plug-in-Pflegeanleitung](ki-plugin.md) erläutert Agentenwissen, Medienübergabe und Paketformat.
