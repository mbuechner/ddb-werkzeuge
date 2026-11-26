# Folienlayouts

Alle 38 PowerPoint-Layouts und die entsprechenden Marp-Klassen funktionieren mit **ddb-rot**, **ddb-blau**, **ddb-pro**, **ddb-gruen** und **ddb-aqua**. Die [Zeitungsportal-Präsentation](../examples/zpd/zpd.md) zeigt die blaue Variante. Tabellen werden als native PowerPoint-Tabellen exportiert.

## Positiv und Negativ

Die vier Markenlayouts haben je zwei zusätzliche Varianten. **Positiv:** farbige Bildmarke auf Weiß. **Negativ:** weiße Bildmarke und Schrift auf Markenverlauf. Der Satzspiegel bleibt gleich; die dunkle Lesezone hält die weiße Schrift auch in Grün und Aqua lesbar. Der diagonale Verlauf ist eine Folienadaption, kein zusätzlicher offizieller Markenfarbwert.

| Titel | Kapitel | Kernaussage | Abschluss |
| --- | --- | --- | --- |
| `titel positiv` | `abschnitt positiv` | `statement positiv` | `schluss positiv` |
| `titel negativ` | `abschnitt negativ` | `statement negativ` | `schluss negativ` |

Beispiel: `<!-- _class: abschnitt positiv -->`. Die Varianten sind für Markenfolien ohne Foto vorgesehen; für Titel mit Foto `titel` oder `titel foto-portraet` verwenden. In PowerPoint stehen sie als **Positiv / Negativ** in der Layoutauswahl. Die bisherigen 28 Layouts bleiben kompatibel.

![Positiv und Negativ in allen fünf Themes](images/markenvarianten.jpg)

## Vier Fakten auf einer Folie

Marp: **`fakten`**. PowerPoint: **DDB · Daten · Vier Fakten**. Vier große Werte im 2×2-Raster, kurze Beschriftungen und eine gemeinsame Quellenzeile. Funktioniert in allen fünf Markenfarben. Das bisherige Layout `kennzahlen` bleibt für eine einzelne große Zahl erhalten.

```markdown
<!-- _class: fakten -->

## Das Wichtigste auf einen Blick

<div class="fakten-raster">
<div><h3>Wert 1</h3><p>Was wird gezählt?</p></div>
<div><h3>Wert 2</h3><p>Einheit und Bezugsgröße</p></div>
<div><h3>Wert 3</h3><p>Kurze Einordnung</p></div>
<div><h3>Wert 4</h3><p>Zeitraum oder Geltungsbereich</p></div>
</div>

<p class="quelle">Quelle: <a href="https://example.org">Nachweis</a> · Stand: TT.MM.JJJJ</p>
```

Pro Feld höchstens zwei kurze Beschriftungszeilen; lange Zahlen sinnvoll runden und die Rundung im Nachweis nennen. Beim Export bleiben **Wert und Beschriftung je Fakt in einer gemeinsamen Textform**. Neue Folien aus dem PowerPoint-Layout besitzen getrennte Platzhalter für Werte und Beschriftungen, damit die Typografie beim Ausfüllen erhalten bleibt. Quelle und Stand haben einen eigenen Bereich. Die fünf Beispiele zeigen ausgefüllte Faktenfolien; ihre [Kennzahlen und Nachweise](gestaltung-und-quellen.md#kennzahlen-der-faktenfolien) gehören zum jeweiligen Datenstand.

![Faktenfolie im DDB-Theme](images/fakten.jpg)

## Für den Arbeitsalltag

### Oberflächen zeigen und erklären

Marp: **`demo`**. PowerPoint: **DDB · Bilder · Oberfläche + Erläuterungen**. Links eine breite Bildschirmansicht (832 × 376 px), rechts drei kurze Hinweise; darunter Quelle und Aufnahmedatum. Geeignet für Portalführungen, Software-Demos und die Erläuterung einer Karte. Das Zeitungsportal-Beispiel zeigt die neue Folie.

```markdown
<!-- _class: demo -->

## Die Oberfläche auf einen Blick

![Beschreibung der Bildschirmansicht](assets/oberflaeche.jpg)

<div class="demo-hinweise">
<div><h3>Suche</h3><p>Ein kurzer Hinweis.</p></div>
<div><h3>Auswahl</h3><p>Ein zweiter Hinweis.</p></div>
<div><h3>Ergebnis</h3><p>Ein dritter Hinweis.</p></div>
</div>

<div class="quelle">Bildschirmansicht: Quelle · Stand: TT.MM.JJJJ</div>
```

Eine möglichst breite Aufnahme verwenden, unverzerrt einpassen und jeden Hinweis auf zwei bis drei kurze Zeilen begrenzen. In PowerPoint bleibt die Oberfläche ein austauschbares Bild; Überschrift, Hinweise und Quellenzeile sind bearbeitbar. Für große Karten oder Screenshots ohne Erläuterungen genügt weiterhin `bild-gross`.

### Text, Listen und Bilder

Die [Beispielpräsentation über die DDB](../examples/ddb/beispiel.md) verbindet die normalen Arbeitsfolien mit Bildgeschichten und Akzentfolien. In PowerPoint stehen diese Layouts am Anfang der Auswahl unter **DDB · Basis**, **DDB · Bilder** und **DDB · Daten**.

| Marp-Klasse | Aufbau | Verwendung |
| --- | --- | --- |
| `text` | Überschrift + Text | Mehrere kurze Absätze, volle Breite |
| `liste` | Überschrift + Aufzählung | Hauptpunkte, Erläuterungen, Details |
| `nummeriert` | Überschrift + nummerierte Liste | Reihenfolge mit Unterpunkten |
| `zwei-inhalte` | Überschrift + zwei Textspalten | Zwei Perspektiven, optional mit Zwischenüberschriften |
| `zwei-listen` | Überschrift + zwei Aufzählungen | Gegenüberstellung mit Unterpunkten |
| `kompakt` | Überschrift + viel Text | Ergänzungen und ausführlichere Zusammenfassungen |
| `text-bild` | Überschrift, Text links, Bild rechts | Erläuterung mit Abbildung |
| `bild-text-basis` | Überschrift, Bild links, Text rechts | Objekt mit Erläuterung |
| `bild-gross` | Überschrift + großes Bild | Fotos, Karten, Screenshots und Schaubilder |
| `diagramm` | Überschrift + Diagramm | Netzwerkbeispiel in Marp, echter Diagrammplatzhalter auf neuen PowerPoint-Folien |
| `demo` | Breite Bildschirmansicht + drei Hinweise | Portalführung, Software-Demo, Karte mit Erläuterungen |

**Mehr nutzbarer Platz:** Bei 1280 × 720 Pixeln ist die Standardtextfläche 1152 × 416 Pixel groß, rund 23 Prozent größer als bisher. Zwei Spalten sind je 560 Pixel breit und haben 32 Pixel Abstand. Die Überschrift hat einen eigenen Bereich oberhalb des Textes, das Logo bleibt frei. Bildnachweise und Fußzeile haben eigene Zonen.

**Klare Hierarchie:** Überschriften 42 px, Fließtext 28 px, zweite Listenebene 26 px, dritte Ebene 24 px. Die kompakte Textfolie verwendet 24 px. Das entspricht in PowerPoint 31,5 / 21 / 19,5 / 18 pt. Neun Ebenen sind dort technisch vorbereitet; für Vorträge möglichst höchstens drei verwenden. Untergeordnete Punkte bleiben mindestens 18 pt groß, solange die automatische Einpassung nicht eingreift.

In Marp werden Texte nicht automatisch verkleinert. Lange Überschriften kurz halten oder bewusst umbrechen; maximal zwei Zeilen passen in die Titelzone. Die **neuen PowerPoint-Platzhalter** passen zu langen Text innerhalb ihrer festen Grenzen ein. Das verhindert kein unbegrenzt langes Dokument: Wird die Schrift zu klein, Inhalte aufteilen. Nach jeder größeren Änderung die Folie prüfen.

Die HTML-Hüllen `arbeits-spalten` und `bild-begleittext` einschließlich der Leerzeilen aus der Beispielpräsentation übernehmen. Bilder bleiben mit `object-fit: contain` vollständig sichtbar. Im Bildplatzhalter von PowerPoint bei Bedarf **Bildformat → Zuschneiden → Einpassen** wählen.

## Für Dramaturgie und besondere Inhalte

| Klasse | Aufbau | Empfohlener Umfang |
| --- | --- | --- |
| `titel` | Titel, Untertitel, Metadaten; optional ein Bild rechts | 2–3 kurze Titelzeilen |
| `titel foto-portraet` | Großes Textmotiv links, vollständige Hochformatfotografie rechts | 3 kurze Titelzeilen, 1 kurzer Absatz |
| `inhalt` | Großer Titel links, nummerierte Agenda rechts | 3–4 Einträge |
| `ueberblick` | Leitgedanke links, Erläuterungen rechts | 3–4 Listenpunkte |
| `abschnitt` | Markenfarbiger Verlauf, weiße Pusteblume, Kapitelüberschrift | 2–3 kurze Titelzeilen |
| `bild-text` | Vollständiges Objekt links, Text rechts | 1 Bild, 2 kurze Absätze |
| `vollbild` | Bild über die gesamte Folie, kontrastreiche Schrift | 1 kurzer Titel |
| `vollbild text-oben` | Vollbild mit Text oben; Motiv in der unteren Bildhälfte bleibt frei | 1 kurzer Titel |
| `kennzahlen` | Groß gesetzte Zahl und ihre Bedeutung | 1 Zahl, 1 Aussage, 1 Quelle |
| `fakten` | Vier große Werte im 2×2-Raster | 4 Kennzahlen, kurze Beschriftungen, Quelle und Stand |
| `vergleich` | Zwei gleichwertige Spalten | 1 Untertitel und 3 Punkte je Spalte |
| `prozess` | Vier nummerierte Schritte | 4 Schritte mit kurzer Erklärung |
| `zitat` | Großes kursives Zitat auf Dunkelgrau | 25–35 Wörter plus Quelle |
| `tabelle` | Klare Kopfzeile und ruhige Datenzeilen | 3–4 Spalten, bis 5 kurze Zeilen |
| `statement` | Großflächiger Leitgedanke in Markenfarbe | 1 Kernaussage |
| `schluss` | Markenmotiv links, Kontakt rechts | Name, Funktion, E-Mail, URL |
| `quellen` | Lesbarer Anhang mit Links | 3–4 Quellen pro Folie |

Die Mengen sind Orientierung. Lange Inhalte aufteilen. Vor allem nach Bildwechseln den Ausschnitt und den Textkontrast prüfen. Quellen bleiben sichtbar und sollten nicht mit der Fußzeile kollidieren.

### Grundmuster

```markdown
<!-- _class: text -->

## Die Aussage dieser Folie

Kurze Einordnung.

- **Ein Punkt:** Seine Erläuterung.
- **Ein weiterer Punkt:** Seine Erläuterung.
```

Für Titelfolie, Kapitel und Abschluss zusätzlich:

```markdown
<!-- _paginate: false -->
<!-- _footer: '' -->
```

Foliennummern entsprechen den Positionen im Deck. Ausgeblendete Nummern zählen weiterhin mit.

### Bilder

```markdown
![Kurze Beschreibung des Motivs](assets/mein-bild.jpg)
```

Ein Bild auf `titel` erscheint automatisch rechts. Ohne Bild erscheint ein rotes Markenfeld. Auf `bild-text` bleibt das gesamte Bild sichtbar. Auf `vollbild` füllt es die Folie und wird dafür beschnitten. Ein sichtbarer Bildnachweis lässt sich so ergänzen:

```html
<div class="quelle">Urheber, Titel, Jahr. Sammlung. Lizenz.<br><a href="https://www.deutsche-digitale-bibliothek.de/item/OBJEKT-ID">Objekt in der DDB ansehen ↗</a></div>
```

`OBJEKT-ID` durch die Kennung des tatsächlichen DDB-Datensatzes ersetzen. Diese Nachweise sind in HTML und PDF anklickbar. Auch den Quellenanhang aktualisieren. `titel foto-portraet` zeigt ein Hochformat vollständig; `vollbild text-oben` setzt Text und Verlauf über das Motiv. Die Originalfotos bleiben unverändert, ein Ausschnitt wird nur im Layout erzeugt und im Nachweis bezeichnet.

Zweispaltige Inhalte verwenden die beiden `div`-Hüllen aus der Beispielfolie. Dazwischen steht normales Markdown. Die Leerzeilen um die HTML-Hüllen beibehalten.


## Kopiervorlagen

Alle ausgefüllten Kopiervorlagen stehen in [der Beispielpräsentation](../examples/ddb/beispiel.md). Der [Start](../examples/start/start.md) enthält lediglich zwei Folien zum Ausfüllen. Die HTML-Hüllen für Spalten und Nachweise einschließlich ihrer Leerzeilen mitkopieren. In Marp muss HTML aktiviert sein.

Bilder werden relativ zur Markdown-Datei aufgelöst. Beim Kopieren einer Bildfolie aus dem Beispiel auch das Bild mitnehmen oder den Pfad anpassen. Die Credits und direkten Portal-Links gehören zum Bild.
