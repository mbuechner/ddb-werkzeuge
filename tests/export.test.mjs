import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { unzipSync } from 'fflate';
import { root } from '../scripts/resources.mjs';
import { ddbLayouts } from '../scripts/pptx-layouts.mjs';

test('Projekt-Build erhält Marp mit Theme-Verweis und erzeugt PDF, PPTX und HTML mit lokalen Bildern', { timeout: 90_000 }, async t => {
  const cache = path.resolve(root, '.cache');
  await fs.mkdir(cache, { recursive: true });
  const directory = await fs.mkdtemp(path.join(cache, 'export-formats-'));
  t.after(async () => {
    assert.equal(path.dirname(directory), cache);
    await fs.rm(directory, { recursive: true, force: true });
  });
  // Eigenständiges Build-Projekt: keine Änderungen an marp/ und kein Zugriff
  // auf die ursprünglichen Beispielpfade oder private Referenzen.
  for (const name of ['scripts', 'src', 'package.json']) {
    await fs.cp(path.join(root, name), path.join(directory, name), { recursive: true });
  }
  await fs.mkdir(path.join(directory, 'assets'));
  await fs.copyFile(path.join(root, 'examples/assets/ddb-blossfeldt-wolfsmilch.jpg'), path.join(directory, 'assets/bild.jpg'));
  const portal = 'https://www.deutsche-digitale-bibliothek.de/item/LNAPALC3SND4NASOCJDRHNQCN45D5NK3';
  const markdown = `---
marp: true
theme: ddb-blau
size: 16:9
---
<!-- _class: titel -->
# Botanische Formen

Eine Präsentation in drei Formaten.

---
<!-- _class: bild-text -->
## Natur als Formstudie

![Sonnwend-Wolfsmilch](assets/bild.jpg)

Karl Blossfeldt, 1930. SLUB / Deutsche Fotothek.

<div class="quelle">Public Domain Mark 1.0. <a href="${portal}">Objekt in der DDB</a></div>

<!-- Quelle: ${portal} -->

---
<!-- _class: text -->
## Ein **gemeinsamer**<br>Titel

Ein **hervorgehobener Anfang** und *kursiver Text* bleiben zusammen. Dieser längere Absatz soll beim Export automatisch umbrechen und anschließend in PowerPoint als Ganzes bearbeitbar sein. [Erster Nachweis](${portal}) und [zweiter Nachweis](https://www.deutsche-digitale-bibliothek.de/) sind getrennte Links innerhalb desselben Textfelds.

Auch der zweite Absatz gehört zu diesem Textblock.

---
<!-- _class: nummeriert -->
## Schritte mit Unterebenen

1. **Erster Schritt** mit Erläuterung.
   1. Unterpunkt mit *Betonung*.
   2. Zweiter Unterpunkt.
2. Nächster Schritt mit einem längeren Satz, der bei späteren Änderungen automatisch über mehrere Zeilen laufen darf.

---
<!-- _class: tabelle -->
## Eine echte Tabelle

| Angebot | Beschreibung | Nachweis |
| :--- | :--- | :--- |
| **Portal** | Ein *formatierter* Text | [Zum Objekt](${portal}) |
| Leerzelle | | Ende |

---
<!-- _class: fakten -->
## Vier Fakten

<div class="fakten-raster">
<div><h3>63,6 Mio.</h3><p>DDB-Objekte</p></div>
<div><h3>24,5 Mio.</h3><p>Objekte mit Digitalisat</p></div>
<div><h3>5.008</h3><p>registrierte Einrichtungen</p></div>
<div><h3>859</h3><p>Datenpartner</p></div>
</div>
<p class="quelle">Redaktionelle Vorgabe, Stand prüfen.</p>

---
<!-- _class: demo -->
## Eine Oberfläche erklären

![Beispielansicht](assets/bild.jpg)

<div class="demo-hinweise">
<div><h3>Suche</h3><p>Ein kurzer Hinweis.</p></div>
<div><h3>Auswahl</h3><p>Ein zweiter Hinweis.</p></div>
<div><h3>Ergebnis</h3><p>Ein dritter Hinweis.</p></div>
</div>
<div class="quelle">Quelle und Aufnahmedatum.</div>
`;

  await fs.writeFile(path.join(directory, 'presentation.md'), markdown);
  await fs.writeFile(path.join(directory, '.marprc.yml'), 'themeSet: ./marp/ddb-rot.css\nhtml: true\n');
  const result = spawnSync(process.execPath, ['scripts/build.mjs', 'presentation.md'], {
    cwd: directory, encoding: 'utf8', windowsHide: true, timeout: 85_000,
  });
  assert.equal(result.status, 0, result.stderr || String(result.error));
  assert.equal(await fs.readFile(path.join(directory, 'presentation.md'), 'utf8'), markdown);
  assert.ok((await fs.stat(path.join(directory, 'marp/ddb-rot.css'))).size > 0);
  const pdf = await fs.readFile(path.join(directory, 'output/presentation/presentation.pdf'));
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  const html = await fs.readFile(path.join(directory, 'output/presentation/presentation.html'), 'utf8');
  assert.equal((html.match(/<section\b/g) || []).length, 7);
  assert.match(html, /data:image\/jpeg;base64,/);
  const entries = unzipSync(await fs.readFile(path.join(directory, 'output/presentation/presentation.pptx')));
  assert.equal(Object.keys(entries).filter(name => /^ppt\/slides\/slide\d+\.xml$/.test(name)).length, 7);
  const slide1 = Buffer.from(entries['ppt/slides/slide1.xml']).toString();
  const slide2 = Buffer.from(entries['ppt/slides/slide2.xml']).toString();
  const nativeText = [...slide1.matchAll(/<a:t(?: [^>]*)?>(.*?)<\/a:t>/g)].map(m => m[1]).join(' ');
  assert.ok(nativeText.includes('Botanische Formen'), 'Titel muss als native Textfelder vorliegen.');
  const layouts = Object.keys(entries).filter(name => /^ppt\/slideLayouts\/slideLayout\d+\.xml$/.test(name));
  assert.equal(layouts.length, 38, 'Auch im kurzen Export müssen alle wiederverwendbaren DDB-Layouts enthalten sein.');
  assert.equal(Object.keys(entries).filter(name => /^ppt\/slideMasters\/slideMaster\d+\.xml$/.test(name)).length, 1);
  const master = Buffer.from(entries['ppt/slideMasters/slideMaster1.xml']).toString();
  assert.match(master, /DDB-Markenlogo/);
  assert.equal((master.match(/<p:sldLayoutId /g) || []).length, 38);
  const layoutText = layouts.map(name => Buffer.from(entries[name]).toString()).join('\n');
  assert.match(layoutText, /<p:ph type="title"/);
  assert.match(layoutText, /<p:ph type="pic"/, 'Neue Bildfolien brauchen einen echten Bildplatzhalter.');
  assert.match(layoutText, /<p:ph type="tbl"/, 'Neue Tabellenfolien brauchen einen echten Tabellenplatzhalter.');
  assert.match(layoutText, /<p:ph type="chart"/, 'Neue Diagrammfolien brauchen einen echten Diagrammplatzhalter.');
  for (const name of layouts) assert.match(Buffer.from(entries[name]).toString(), /preserve="1"/);
  const layoutNumber = key => ddbLayouts.findIndex(layout => layout.key === key) + 1;
  const layoutXml = key => Buffer.from(entries[`ppt/slideLayouts/slideLayout${layoutNumber(key)}.xml`]).toString();
  assert.equal((layoutXml('fakten').match(/<p:ph\b/g) || []).length, 10, 'Titel, vier Werte, vier Beschriftungen und Quelle.');
  assert.equal((layoutXml('demo').match(/<p:ph\b/g) || []).length, 6, 'Titel, Bild, drei Hinweise und Quelle.');
  const demoXml = Buffer.from(entries['ppt/slides/slide7.xml']).toString();
  assert.match(demoXml, /descr="Beispielansicht"/);
  const demoShapes = [...demoXml.matchAll(/<p:sp>.*?<\/p:sp>/gs)].map(match => match[0]);
  assert.ok(demoShapes.some(shape => shape.includes('Suche') && shape.includes('Ein kurzer Hinweis.')), 'Ein Hinweis bleibt mit seiner Überschrift gemeinsam bearbeitbar.');
  assert.ok(Buffer.from(entries['ppt/slides/_rels/slide7.xml.rels']).toString().includes(`Target="../slideLayouts/slideLayout${layoutNumber('demo')}.xml"`));
  const factsXml = Buffer.from(entries['ppt/slides/slide6.xml']).toString();
  const factsShapes = [...factsXml.matchAll(/<p:sp>.*?<\/p:sp>/gs)].map(match => match[0]);
  for (const [value, label] of [['63,6 Mio.', 'DDB-Objekte'], ['24,5 Mio.', 'Objekte mit Digitalisat'], ['5.008', 'registrierte Einrichtungen'], ['859', 'Datenpartner']]) {
    const shape = factsShapes.find(shape => shape.includes(value));
    assert.ok(shape?.includes(label), `${value}: Wert und Beschriftung müssen gemeinsam bearbeitbar sein.`);
    assert.match(shape, /sz="6150"/, 'Große native Kennzahl.');
    assert.match(shape, /sz="1950"/, 'Kleinere Beschriftung in derselben Textform.');
  }
  assert.ok(Buffer.from(entries['ppt/slides/_rels/slide6.xml.rels']).toString().includes(`Target="../slideLayouts/slideLayout${layoutNumber('fakten')}.xml"`));
  const titleLayout = layoutXml('titel');
  assert.match(titleLayout, /<a:gradFill/, 'DDB-Verlauf muss als native Form im Layout liegen.');
  assert.doesNotMatch(layoutXml('titel-bild'), /<a:gradFill/, 'Titel mit Bild darf kein zusätzliches rotes Feld erhalten.');
  assert.match(layoutXml('vollbild'), /<a:gradFill/, 'Vollbild-Layout braucht den Abdunklungsverlauf.');
  assert.ok(Buffer.from(entries['ppt/slides/_rels/slide1.xml.rels']).toString().includes(`Target="../slideLayouts/slideLayout${layoutNumber('titel')}.xml"`));
  assert.ok(Buffer.from(entries['ppt/slides/_rels/slide2.xml.rels']).toString().includes(`Target="../slideLayouts/slideLayout${layoutNumber('bild-text')}.xml"`));
  for (const key of ['liste', 'nummeriert', 'zwei-listen']) {
    const xml = layoutXml(key);
    assert.match(xml, /<a:normAutofit\/>/, 'Langer Text soll innerhalb des festen Feldes eingepasst werden.');
    for (let level = 1; level <= 9; level++) assert.ok(xml.includes(`<a:lvl${level}pPr`));
    assert.match(xml, /sz="1800"/, 'Untere Ebenen müssen eine lesbare Grundgröße von 18 pt behalten.');
  }
  assert.match(layoutXml('liste'), /<a:buChar char="•"/);
  assert.match(layoutXml('liste'), /<a:buChar char="–"/);
  assert.match(layoutXml('nummeriert'), /type="alphaLcParenR"/);
  assert.match(layoutXml('nummeriert'), /type="romanLcPeriod"/);
  // Master/layout additions must not leave broken relationships to artwork,
  // fonts, notes or other package parts, including unused reusable layouts.
  for (const filename of Object.keys(entries).filter(name => name.endsWith('.rels'))) {
    const base = path.posix.dirname(path.posix.dirname(filename));
    for (const [relation] of Buffer.from(entries[filename]).toString().matchAll(/<Relationship\b[^>]*\/>/g)) {
      if (relation.includes('TargetMode="External"')) continue;
      const target = relation.match(/\bTarget="([^"]+)"/)?.[1];
      assert.ok(target, `Beziehungsziel fehlt: ${filename}`);
      const resolved = path.posix.normalize(path.posix.join(base === '.' ? '' : base, target));
      assert.ok(entries[resolved], `Fehlendes PPTX-Element: ${filename} -> ${target}`);
    }
  }
  assert.match(slide2, /<a:t(?: [^>]*)?>Objekt in der DDB<\/a:t>/);
  assert.match(slide2, /<a:hlinkClick/, 'Portal-Link muss in PowerPoint anklickbar sein.');
  assert.ok(Buffer.from(entries['ppt/slides/_rels/slide2.xml.rels']).toString().includes(portal));
  assert.match(slide2, /descr="Sonnwend-Wolfsmilch"/, 'Das Motiv muss ein eigenes Bildobjekt sein.');
  const fonts = Object.keys(entries).filter(name => name.endsWith('.fntdata'));
  assert.equal(fonts.length, 6, 'Alle Inter-Schnitte müssen vollständig eingebettet sein.');
  for (const name of fonts) {
    const font = Buffer.from(entries[name]);
    assert.equal(font.readUInt32LE(0), font.length);
    assert.equal(font.readUInt16LE(34), 0x504c);
    assert.equal(font.readUInt16LE(32), 0, 'Inter erlaubt bearbeitbare Einbettung.');
  }
  const notes = Object.keys(entries).filter(name => /^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(name)).map(name => Buffer.from(entries[name]).toString()).join('\n');
  assert.ok(notes.includes(portal), 'Portal-URL fehlt in den PowerPoint-Sprechernotizen.');
  const presentation = Buffer.from(entries['ppt/presentation.xml']).toString();
  const size = presentation.match(/<p:sldSz cx="(\d+)" cy="(\d+)"/);
  assert.ok(size);
  assert.ok(Math.abs(Number(size[1]) / Number(size[2]) - 16 / 9) < 0.0001);

  const blueTheme = Buffer.from(entries['ppt/theme/theme1.xml']).toString();
  assert.match(blueTheme, /<a:accent1><a:srgbClr val="2D4694"/);
  assert.match(blueTheme, /<a:accent2><a:srgbClr val="0096CC"/);
  assert.doesNotMatch(layoutText + blueTheme, /(?:A5003B|EC0A3C)/, 'Blaue Master dürfen keine roten Akzente enthalten.');
  const tableSlide = Buffer.from(entries['ppt/slides/slide5.xml']).toString();
  const table = tableSlide.match(/<a:tbl>[\s\S]*?<\/a:tbl>/)?.[0];
  assert.ok(table, 'Tabelle muss als natives Office-Tabellenobjekt vorliegen.');
  assert.equal((table.match(/<a:tr /g) || []).length, 3);
  assert.equal((table.match(/<a:gridCol /g) || []).length, 3);
  assert.equal((table.match(/<a:tc>/g) || []).length, 9, 'Auch leere Zellen müssen erhalten bleiben.');
  assert.match(table, /<a:rPr\b[^>]*b="1"/);
  assert.match(table, /<a:rPr\b[^>]*i="1"/);
  assert.match(table, /<a:hlinkClick/);
  const emptyCell = [...table.matchAll(/<a:tc>[\s\S]*?<\/a:tc>/g)][7][0];
  assert.doesNotMatch(emptyCell, /<a:t[ >]/);
  assert.match(emptyCell, /<a:endParaRPr[^>]*sz="1800"/);
  assert.match(emptyCell, /typeface="Inter"/, 'Leere Zellen behalten die Schrift für spätere Eingaben.');
  assert.ok(Buffer.from(entries['ppt/slides/_rels/slide5.xml.rels']).toString().includes(portal));
  assert.doesNotMatch(tableSlide.replace(/<p:graphicFrame>[\s\S]*?<\/p:graphicFrame>/g, ''), /Zum Objekt|Leerzelle/, 'Zelltexte dürfen nicht zusätzlich als einzelne Textformen vorliegen.');
  const shapes = index => [...Buffer.from(entries[`ppt/slides/slide${index}.xml`]).toString().matchAll(/<p:sp>[\s\S]*?<\/p:sp>/g)].map(m => m[0]);
  const rich = shapes(3).find(shape => shape.includes('hervorgehobener Anfang'));
  assert.ok(rich.includes('Auch der zweite Absatz'), 'Zusammengehörige Absätze müssen in einem Textfeld liegen.');
  assert.equal((rich.match(/<a:p>/g) || []).length, 2);
  assert.match(rich, /<a:rPr\b[^>]*b="1"/);
  assert.match(rich, /<a:rPr\b[^>]*i="1"/);
  assert.match(rich, /wrap="square"/);
  assert.doesNotMatch(rich, /<a:br>/, 'Automatische Browserumbrüche dürfen nicht als feste Zeilenwechsel gespeichert werden.');
  assert.ok(rich.includes('Erster Nachweis') && rich.includes('zweiter Nachweis'));
  const linkIds = new Set([...rich.matchAll(/<a:hlinkClick r:id="([^"]+)"/g)].map(m => m[1]));
  assert.equal(linkIds.size, 2, 'Ein Textfeld muss mehrere unabhängige Links erhalten.');
  assert.doesNotMatch(rich.match(/<p:cNvPr[\s\S]*?<\/p:nvSpPr>/)?.[0] || '', /hlinkClick/, 'Verknüpfungen gehören an den passenden Text, nicht an die ganze Form.');
  const title = shapes(3).find(shape => shape.includes('gemeinsamer'));
  assert.match(title, /<a:br>/, 'Bewusst gesetzte Titelumbrüche müssen erhalten bleiben.');
  assert.ok(title.includes('Ein ') && title.includes('Titel'));
  const list = shapes(4).find(shape => shape.includes('Erster Schritt'));
  assert.ok(list.includes('Zweiter Unterpunkt') && list.includes('Nächster Schritt'), 'Die ganze Liste muss ein Textfeld sein.');
  assert.equal((list.match(/<a:p>/g) || []).length, 4);
  assert.match(list, /<a:buAutoNum type="arabicPeriod"/);
  assert.match(list, /<a:buAutoNum type="alphaLcPeriod"/);
  assert.match(list, /lvl="1"/);
  assert.equal((list.match(/startAt=/g) || []).length, 2, 'Nur der Listenanfang setzt die Nummerierung zurück.');
});
