# Bearbeitbare PowerPoint im DDB-Layout

Fünf Marken, dieselben 38 Layouts: [DDB](../powerpoint/ddb-rot.potx) · [Zeitungsportal](../powerpoint/ddb-blau.potx) · [DDBpro](../powerpoint/ddb-pro.potx) · [Archivportal-D](../powerpoint/ddb-gruen.potx) · [Koloniale Kontexte](../powerpoint/ddb-aqua.potx). Titel, Kapitel, Kernaussage und Abschluss besitzen zusätzliche Positiv-/Negativpaare.

Der DDB-Export liest Textstruktur, Positionen und Formatierungen aus der im Browser gerenderten Marp-Präsentation. Daraus entsteht eine PPTX mit echten Textfeldern, Tabellen, Formen, einzelnen Bildern und einem **DDB-Folienmaster mit 38 wiederverwendbaren Layouts**. Die fünf Beispielpräsentationen und der nahezu leere Start verwenden dieselben 38 Layouts; Masterfarben, Listenfarben, Links und Logos folgen dem gewählten Theme. Die Dateien und die Bearbeitung nativer Tabellen wurden in Microsoft PowerPoint geprüft.

| Bestandteil | In PowerPoint |
| --- | --- |
| Überschriften, Fließtext, Zahlen, Quellen | Zusammenhängende Textfelder je Inhaltseinheit; Hervorhebungen, Schriftgrößen und Links innerhalb desselben Felds |
| Linien, Farbflächen, Verläufe, Bildabdunklung | Native, veränderbare Formen |
| Fotos | Einzelne Bilder; Ausschnitte bleiben über PowerPoints Zuschneiden-Funktion veränderbar |
| Logo und Signet | Hochauflösende Bilder, überwiegend im Master beziehungsweise Layout; dort austauschbar und skalierbar |
| Exportierte Marp-Tabellen | Echte Office-Tabellen mit bearbeitbaren Zellen, Zeilen und Spalten; gemischte Formatierung und Links bleiben erhalten |
| Neu eingefügte Folien | Zusammenhängende Textplatzhalter sowie Bild-, Tabellen- und Diagrammplatzhalter je nach Layout |
| Quellen- und Portalnachweise | Anklickbare Verknüpfungen am jeweiligen Textabschnitt; mehrere Links in einem Feld möglich |
| Schrift | Sechs vollständige Inter-Schnitte eingebettet, auch für später eingegebene Zeichen |
| Notizen | Marp-Sprechernotizen übernommen |

## Tabellen direkt bearbeiten

Eine Zelle anklicken und ihren Inhalt bearbeiten. Unter **Tabellentools → Layout** lassen sich Zeilen und Spalten einfügen oder löschen, Breiten ändern und Zellen verbinden. Der Export erhält Spaltenbreiten, Zeilenhöhen, Zellfarben, Linien, Ausrichtung und Innenabstände aus Marp. Jede Tabelle bleibt ein zusammenhängendes Tabellenobjekt. In der DDB-Präsentation ist dies Folie 19, im Zeitungsportal sind es die Folien 5 und 8.

Normale Markdown-Tabellen werden vollständig unterstützt, einschließlich leerer Zellen und unterschiedlich formatierter Textabschnitte. Verbundene Zellen in zusätzlichem HTML (`rowspan`/`colspan`) werden mit einer verständlichen Fehlermeldung abgewiesen; vor dem Export in normale Zellen aufteilen oder nach dem Export in PowerPoint verbinden. Nach größeren Textänderungen die Zeilenhöhe und den Abstand zu Quellen prüfen.

## Neue Folien direkt in PowerPoint einfügen

1. Eine der aktualisierten PPTX-Beispieldateien öffnen.
2. Unter **Start → Neue Folie** den kleinen Pfeil für die Layoutauswahl öffnen.
3. Ein Layout mit dem Präfix **DDB ·** wählen und die Platzhalter ausfüllen.
4. In Bild-, Tabellen- und Diagrammplatzhaltern das jeweilige Einfügesymbol verwenden. Bilder bei Bedarf unter **Bildformat → Zuschneiden → Einpassen** vollständig anzeigen. Quellen und Lizenzhinweise ergänzen.

Die Auswahl beginnt mit den Arbeitslayouts: **Überschrift + Text**, **Aufzählung**, **nummerierte Liste**, **zwei Textspalten**, **zwei Aufzählungen**, **viel Text**, **Text + Bild**, **Bild + Text**, **großes Bild** und **Diagramm**. Die übrigen Layouts ergänzen Titel, Agenda, Kapitel, Bildgeschichten, Kennzahlen, Prozess, Vergleich, Zitat, Tabelle, Kernaussage, Abschluss, Quellen und Vollbild. Die Namen sind nach Basis, Bilder, Daten, Struktur und Akzent gegliedert. Auch ein kurzer Vortrag enthält alle 38 Layouts.

### Große Felder und Textebenen

**DDB · Daten · Vier Fakten** bietet ein 2×2-Raster mit vier großen Zahlen, vier Beschriftungsfeldern und einem Quellenfeld. Beim Export einer Marp-Faktenfolie werden Wert und Beschriftung pro Feld zu einer gemeinsamen, unterschiedlich formatierten Textform zusammengefasst. [Beispiel und Marp-Muster](layouts.md#vier-fakten-auf-einer-folie).

**DDB · Bilder · Oberfläche + Erläuterungen** ergänzt einen breiten Bildplatzhalter mit drei Hinweisfeldern und einer Quellenzeile. Für Portal- und Software-Demos die Aufnahme im Bildplatzhalter ersetzen; die Hinweise lassen sich unabhängig davon bearbeiten. [Marp-Muster](layouts.md#oberflächen-zeigen-und-erklären).

Die Basislayouts haben eine 1152 × 416 Pixel große Textfläche. Bild-Text-Folien nutzen zwei gleich breite Bereiche mit 32 Pixel Abstand. Logo, Überschrift und Nachweise behalten ihre eigenen Flächen. Die Platzhalter sind oben und links ausgerichtet, haben keine unnötigen Innenränder und verkleinern überlangen Text innerhalb des Feldes, statt über andere Elemente zu wachsen.

Die automatische Einpassung wurde bei der Texteingabe in Microsoft PowerPoint geprüft. Andere Viewer und rein programmgesteuerte Textänderungen können die Neuberechnung verzögert ausführen. Deshalb die Datei nach größeren Änderungen öffnen und kontrollieren. Die zugrunde liegende Funktion ist [Normal AutoFit](https://learn.microsoft.com/en-us/dotnet/api/documentformat.openxml.drawing.normalautofit?view=openxml-3.0.1).

Aufzählungen sind mit **21 pt / 19,5 pt / 18 pt** und passenden Einzügen angelegt. Im Platzhalter mit **Tab / Shift+Tab** oder **Start → Listenebene erhöhen/verringern** wechseln. Neun Ebenen sind definiert; für gut lesbare Folien reichen meist drei. Nummerierte Listen wechseln von Zahlen zu Buchstaben und römischen Zahlen. Normale Textfelder bleiben ohne Aufzählungszeichen. Die Variante **viel Text** startet bei 18 pt. Automatische Einpassung kann die Schrift weiter verkleinern; dann besser auf mehrere Folien aufteilen.

Das Netzwerkdiagramm aus Marp besteht aus bearbeitbaren Flächen, Pfeilzeichen und Texten. Ein **neu über das Diagrammlayout eingefügtes Diagramm** ist ein echtes Office-Diagramm mit bearbeitbaren Daten. Tabellen lassen sich auf dieselbe Weise als echte Office-Tabelle einsetzen.

Bei den beiden **Vollbild-Layouts** das Foto über **Hintergrund formatieren → Bild- oder Texturfüllung** einsetzen. So bleiben Abdunklungsverlauf, weiße Marke und Text über dem Foto sichtbar. Dafür keine deckende Bildfläche vor die Platzhalter legen.

Unter **Ansicht → Folienmaster** die gemeinsame Gestaltung beziehungsweise ein einzelnes DDB-Layout bearbeiten. Das farbige Logo liegt auf dem obersten Master, weiße Logos und besondere Markenflächen in den dunklen Layouts. Änderungen wirken auf die zugeordneten Folien. Exportierte Vollbildfolien enthalten zusätzlich ein Logo als Vordergrundobjekt über dem Foto.

Die aus Marp exportierten Texte liegen in zusammenhängenden Textfeldern: mehrzeilige Überschriften, benachbarte Fließtextabsätze, komplette Listen, Spaltentexte und Bildnachweise. Fett, kursiv, Farben, Schriftgrößen und einzelne Links bleiben innerhalb eines Felds erhalten. Listen verwenden echte Aufzählungen beziehungsweise Nummerierungen mit Ebenen. Automatische Zeilenumbrüche werden in PowerPoint neu berechnet; bewusst gesetzte Umbrüche bleiben erhalten. Neue Layoutfolien verwenden weiterhin native Platzhalter. Ein nachträglicher Layoutwechsel ordnet bestehende Marp-Textfelder deshalb nicht automatisch neu an. Für eine neue Vorlage **Neue Folie** verwenden und den Inhalt in deren Platzhalter übernehmen. Seitenzahlen und individuelle Fußzeilen aus Marp bleiben auf den exportierten Folien; neue Folien übernehmen diese Inhalte nicht automatisch.

Unter **`powerpoint/`** liegt je Marke eine echte POTX-Vorlage. Jede enthält eine leere Inhaltsfolie mit zwei nativen Textplatzhaltern, alle 38 Layouts und eingebettete Schriften. Beim Öffnen als Vorlage eine neue Präsentation erstellen und die gewünschten Layouts einfügen. Alle fünf entstehen aus derselben bildfreien Startquelle; Logo und Masterfarben folgen dem Theme. Beispielbilder werden nicht in die Vorlagen übernommen. Änderungen in PowerPoint werden nicht nach Markdown zurückgeführt.

## Mit dem Projekt

Node.js ab 22.12 und Chrome, Chromium oder Edge bereitstellen. Einmal `npm ci`, anschließend:

```sh
npm run build
```

Das aktualisiert alle sechs Präsentationen als PDF und bearbeitbare PPTX sowie ihre Vorschaubilder und alle fünf POTX-Vorlagen. Einen eigenen Vortrag mit `npm run build -- presentations/mein-vortrag.md` exportieren. Nur PowerPoint:

```sh
node scripts/export-pptx.mjs presentations/mein-vortrag.md --theme marp/ddb-rot.css --output vortrag.pptx
```

Für Blau im Markdown `theme: ddb-blau` und beim direkten PPTX-Aufruf `--theme marp/ddb-blau.css` verwenden. Der Projekt-Build erkennt die Variante automatisch. Für neue blaue PowerPoint-Vorträge direkt `powerpoint/ddb-blau.potx` öffnen und unter **Start → Neue Folie** das gewünschte Layout auswählen.

## Ohne Klonen, mit oder ohne VS Code

Das DDB-Startpaket vollständig entpacken. Der Helfer, die Schriften und festgelegten Abhängigkeiten sind enthalten. Im entpackten Ordner einmal installieren, danach exportieren:

```sh
npm ci
npm run pptx -- presentation.md --theme themes/ddb-rot.css --output presentation.pptx
```

Für einen bereits vorhandenen Vortrag dessen Dateipfad und die zugehörige lokale Theme-CSS angeben. Die PowerPoint-Ausgabe braucht danach weder den Helfer noch eine Theme-URL. VS Code ist optional: Dort denselben Befehl im Terminal verwenden. **Marp: Export Slide Deck → PPTX** verwendet den gewöhnlichen Marp-Export mit Folienbildern.

PDF weiterhin mit Marp exportieren:

```sh
npm run marp -- presentation.md --allow-local-files --pdf -o presentation.pdf
```

Die erste Installation benötigt Internet; spätere Exporte mit lokalen Medien funktionieren offline. `CHROME_PATH` kann auf einen anders installierten Chrome-/Chromium-/Edge-Browser zeigen. Für den DDB-PPTX-Helfer werden weder LibreOffice noch PowerPoint benötigt. Firefox wird von diesem Helfer nicht verwendet.

## Grenzen und Weiterbearbeitung

Die Umsetzung ist auf die mitgelieferten DDB-Layouts ausgelegt. Zusätzliche HTML-/CSS-Konstruktionen wie Diagramme als SVG, Videos, Animationen, komplexe Transformationen oder Masken benötigen eine eigene Umsetzung und Sichtprüfung. Durch den natürlichen Textumbruch können einzelne Zeilen gegenüber der PDF anders umbrechen. Größere Textänderungen können Anpassungen an Textfeldgröße und Position erfordern. Zusammengehörige Objekte lassen sich in PowerPoint gruppieren.

Marp bleibt die Quelle für erneute Exporte; Änderungen in PowerPoint fließen nicht automatisch zurück. Für dauerhaft gepflegte Vorträge zuerst das Markdown aktualisieren. Die öffentliche Theme-CSS bleibt für Marp separat referenziert. Inter liegt zusätzlich als TrueType-Datei unter `src/theme/fonts/` bei, falls ein Viewer eingebettete Schriften nicht unterstützt. Diese Dateien sind verlustfrei aus den vorhandenen WOFF2-Schriften gewonnen; die SIL Open Font License liegt daneben.

Marps gewöhnlicher PPTX-Export rendert Folienbilder. Sein experimenteller `--pptx-editable`-Export wurde für dieses Theme geprüft, zeigte aber Textverschiebungen und beschädigte Dekorationen. Deshalb verwendet das Projekt den eigenen Helfer. [Marp CLI](https://github.com/marp-team/marp-cli#convert-to-powerpoint-document---pptx-), [PptxGenJS-Textfelder](https://gitbrent.github.io/PptxGenJS/docs/api-text), [EOT-Schriftformat](https://www.w3.org/submissions/EOT/).
