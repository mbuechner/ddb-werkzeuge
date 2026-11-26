import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { unzipSync } from 'fflate';
import { root } from '../scripts/resources.mjs';
import { brands, examples, themeNames, reportFiles } from '../scripts/catalog.mjs';
import { ddbLayouts } from '../scripts/pptx-layouts.mjs';

const xmlTheme = entries => Buffer.from(entries['ppt/theme/theme1.xml']).toString('utf8');
// Office owner files can exist while a user has an example open locally.
const publicNames = names => names.filter(name => !name.startsWith('~$')).sort();

test('Alle registrierten Marken haben Beispiele und echte leere PowerPoint-Vorlagen', async () => {
  assert.deepEqual((await fs.readdir(path.join(root, 'examples'))).sort(), ['assets', 'wochenbericht', ...examples.map(e => path.posix.basename(path.posix.dirname(e.source)))].sort());
  assert.deepEqual(publicNames(await fs.readdir(path.join(root, 'examples/wochenbericht'))), [...reportFiles].sort());
  for (const example of examples) {
    const folder = path.posix.basename(path.posix.dirname(example.source)), name = example.name;
    assert.deepEqual(publicNames(await fs.readdir(path.join(root, 'examples', folder))), [`${name}.md`, `${name}.pdf`, `${name}.pptx`, 'preview.jpg'].sort());
  }
  const directory = path.join(root, 'powerpoint');
  assert.deepEqual(publicNames(await fs.readdir(directory)), themeNames.map(name => `${name}.potx`).sort());
  const starter = unzipSync(await fs.readFile(path.join(root, 'downloads/ddb-marp-template.zip')));
  for (const name of reportFiles) assert.ok(starter[`examples/wochenbericht/${name}`], name);
  for (const name of themeNames) {
  const template = `${name}.potx`, accent = brands[name].accentDark.slice(1);
  const entries = unzipSync(await fs.readFile(path.join(directory, template)));
  assert.ok(xmlTheme(entries).includes(`<a:accent1><a:srgbClr val="${accent}"/>`));
  assert.ok(!Object.keys(entries).some(name => /ppt\/media\/.*\.jpe?g$/.test(name)), 'Die Vorlage darf keine Beispielbilder enthalten.');
  const xml = name => Buffer.from(entries[name]).toString('utf8');
  assert.match(xml('[Content_Types].xml'), /presentationml\.template\.main\+xml/);
  assert.doesNotMatch(xml('[Content_Types].xml'), /presentationml\.presentation\.main\+xml/);
  const slides = Object.keys(entries).filter(name => /^ppt\/slides\/slide\d+\.xml$/.test(name));
  assert.deepEqual(slides, ['ppt/slides/slide1.xml']);
  assert.equal(Object.keys(entries).filter(name => /^ppt\/slideLayouts\/slideLayout\d+\.xml$/.test(name)).length, ddbLayouts.length);
  assert.equal((xml(slides[0]).match(/<p:ph\b/g) || []).length, 2);
  assert.doesNotMatch(xml(slides[0]), /<a:t>[^<]+/);
  assert.doesNotMatch(Object.keys(entries).join('\n'), /ppt\/notesSlides\//);
  assert.equal((xml('ppt/presentation.xml').match(/<p:sldId /g) || []).length, 1);
  assert.equal(Object.keys(entries).filter(name => /^ppt\/fonts\/.*\.fntdata$/.test(name)).length, 6);
  // Removing the source slides and notes must not leave dangling package links.
  for (const name of Object.keys(entries).filter(name => name.endsWith('.rels'))) {
    const base = name === '_rels/.rels' ? '' : path.posix.dirname(name).replace(/\/_rels$/, '');
    for (const match of xml(name).matchAll(/<Relationship\b[^>]*\/>/g)) {
      if (/TargetMode="External"/.test(match[0])) continue;
      const target = match[0].match(/Target="([^"]+)"/)?.[1];
      assert.ok(target, name);
      const resolved = path.posix.normalize(target.startsWith('/') ? target.slice(1) : path.posix.join(base, target));
      assert.ok(entries[resolved], `${name} → ${resolved}`);
    }
  }
  assert.deepEqual(Buffer.from(starter[`powerpoint/${template}`]), await fs.readFile(path.join(directory, template)));
  }
  for (const name of ['README.md', 'docs/layouts.md', 'docs/powerpoint.md', 'docs/einbinden.md']) {
    const text = Buffer.from(starter[name]).toString('utf8').replace(/```[\s\S]*?```/g, '');
    for (const [, link] of text.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^(?:https?:|#)/.test(link)) continue;
      const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(name), link.split('#')[0]));
      assert.ok(starter[resolved], `${name} → ${resolved}`);
    }
  }
});
