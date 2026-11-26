import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { unzipSync } from 'fflate';
import { root, embedImages } from '../scripts/resources.mjs';
import { themeNames } from '../scripts/catalog.mjs';

const require = createRequire(import.meta.url);
const cli = require.resolve('@marp-team/marp-cli/marp-cli.js');
const cache = path.join(root, '.cache');
await fs.mkdir(cache, { recursive: true });

async function isolated(t) {
  const directory = await fs.mkdtemp(path.join(cache, 'portable-'));
  t.after(async () => {
    const relative = path.relative(cache, directory);
    assert.ok(relative && !relative.startsWith('..') && !path.isAbsolute(relative));
    await fs.rm(directory, { recursive: true, force: true });
  });
  return directory;
}

test('Das ausgelieferte Theme benötigt keine externen Schrift- oder Logodateien', async () => {
  for (const name of themeNames) {
  const css = await fs.readFile(path.join(root, `marp/${name}.css`), 'utf8');
  assert.ok(css.includes(`@theme ${name}`));
  assert.match(css, /SIL OPEN FONT LICENSE Version 1\.1/);
  assert.doesNotMatch(css, /@import\b/);
  const urls = [...css.matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g)].map(match => match[1]);
  assert.ok(urls.length >= 8);
  for (const url of urls) assert.match(url, /^data:(font\/woff2|image\/svg\+xml);base64,/);
  const fonts = urls.filter(url => url.startsWith('data:font'));
  assert.equal(fonts.length, 6);
  for (const font of fonts) assert.equal(Buffer.from(font.split(',')[1], 'base64').subarray(0, 4).toString(), 'wOF2');
  }
  const base = await fs.readFile(path.join(root, 'src/theme/base.css'), 'utf8');
  assert.doesNotMatch(base, /#(?:A5003B|EC0A3C|2D4694|0096CC)/i, 'Gemeinsame Layouts dürfen keine konkreten Markenfarben enthalten.');
  const css = await fs.readFile(path.join(root, 'marp/ddb-blau.css'), 'utf8');
  assert.match(css, /--ddb-accent-dark: #2D4694/);
  assert.match(css, /--ddb-accent-light: #0096CC/);
  const logo = css.match(/--ddb-logo: url\('data:image\/svg\+xml;base64,([^']+)'\)/)?.[1];
  assert.ok(logo);
  assert.deepEqual(Buffer.from(logo, 'base64'), await fs.readFile(path.join(root, 'src/theme/logos/DZP_Logo_RGB_Reduziert.svg')), 'Originales DZP-Logo muss unverändert eingebettet sein.');
});

test('Das entpackte Startpaket lässt sich ohne Projektpfade mit Marp exportieren', async t => {
  const directory = await isolated(t);
  const entries = unzipSync(await fs.readFile(path.join(root, 'downloads/ddb-marp-template.zip')));
  for (const [name, data] of Object.entries(entries)) {
    const destination = path.resolve(directory, name);
    assert.ok(destination.startsWith(directory + path.sep));
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, data);
  }
  for (const [input, output, count] of [['presentation.md', 'start.html', 2], ['examples/ddb/beispiel.md', 'example.html', 29], ['examples/zpd/zpd.md', 'blue.html', 23], ['examples/ddbpro/ddbpro.md', 'pro.html', 15], ['examples/apd/apd.md', 'green.html', 13], ['examples/ccc/ccc.md', 'aqua.html', 13]]) {
    // Nur die Konfiguration im entpackten Paket, kein Theme-Parameter aus dem Ursprungsprojekt.
    const result = spawnSync(process.execPath, [cli, input, '-o', output], {
      cwd: directory, encoding: 'utf8', windowsHide: true,
    });
    assert.equal(result.status, 0, result.stderr || String(result.error));
    const html = await fs.readFile(path.join(directory, output), 'utf8');
    assert.equal((html.match(/<section\b/g) || []).length, count);
    assert.match(html, /data:font\/woff2;base64,/);
    assert.match(html, /data:image\/svg\+xml;base64,/);
    assert.doesNotMatch(html, /\.\.\/Logo\//);
  }
  assert.match(await fs.readFile(path.join(directory, 'start.html'), 'utf8'), /class="titel"/);
});

test('Lokale Bilder mit Leerzeichen und Umlauten werden eingebettet, Portallinks bleiben erhalten', async t => {
  const directory = await isolated(t);
  const fixture = await fs.readFile(path.join(root, 'examples/assets/ddb-mosson-tulpen.jpg'));
  await fs.writeFile(path.join(directory, 'Blüten im Bild.jpg'), fixture);
  const expected = `data:image/jpeg;base64,${fixture.toString('base64')}`;
  const url = 'https://www.deutsche-digitale-bibliothek.de/item/AXAEMZN4IG24REIA2AURHM6KY7QYAO2P';
  const markdown = `![Blüten](<Blüten im Bild.jpg> "Bildtitel")\n<img src="Bl%C3%BCten%20im%20Bild.jpg">\n[Nachweis](${url})`;
  const result = await embedImages(markdown, directory);
  assert.equal(result, `![Blüten](${expected} "Bildtitel")\n<img src="${expected}">\n[Nachweis](${url})`);
  await assert.rejects(embedImages('![Fehlt](fehlt.jpg)', directory), { code: 'ENOENT' });
});

test('Die Bildfreigabe gilt für katalogisierte Beispiele und folgt keinen Verzeichnisverweisen', async t => {
  const directory = await isolated(t);
  const publicFolder = path.join(directory, 'examples', 'ddb');
  const mediaFolder = path.join(directory, 'examples', 'assets');
  for (const folder of ['scripts', 'src', 'examples/ddb', 'examples/assets']) {
    await fs.mkdir(path.join(directory, folder), { recursive: true });
  }
  await fs.copyFile(path.join(root, 'scripts/resources.mjs'), path.join(directory, 'scripts/resources.mjs'));
  const catalog = { examples: [{ source: 'examples/ddb/beispiel.md' }], media: ['freigegeben.jpg'] };
  await fs.writeFile(path.join(directory, 'src/catalog.json'), JSON.stringify(catalog));
  const read = (await import(pathToFileURL(path.join(directory, 'scripts/resources.mjs')).href)).readPresentation;
  const example = path.join(publicFolder, 'beispiel.md');
  const draft = path.join(publicFolder, 'entwurf.md');
  await fs.writeFile(path.join(mediaFolder, 'freigegeben.jpg'), 'Testbild A');
  await fs.writeFile(path.join(mediaFolder, 'entwurf.jpg'), 'Testbild B');
  await fs.writeFile(example, '![Motiv](../assets/freigegeben.jpg)');
  assert.ok((await read(example)).publicExample);
  const unlisted = '<img src="../assets/entwurf.jpg">';
  await fs.writeFile(example, unlisted);
  await assert.rejects(read(example), /nicht freigegeben/);
  await fs.writeFile(draft, unlisted);
  const privateDraft = await read(draft);
  assert.equal(privateDraft.publicExample, false);
  assert.match(privateDraft.markdown, /data:image\/jpeg;base64,/);

  const movedFolder = path.join(directory, 'bilderentwurf');
  await fs.rename(mediaFolder, movedFolder);
  await fs.symlink(movedFolder, mediaFolder, process.platform === 'win32' ? 'junction' : 'dir');
  await fs.writeFile(example, '![Motiv](../assets/freigegeben.jpg)');
  await assert.rejects(read(example), /nicht freigegeben/);
});

test('Alle sechs Beispielbilder und die direkten Portalnachweise bleiben im Offline-Export enthalten', async () => {
  const basedir = path.join(root, 'examples/ddb');
  const result = await embedImages(await fs.readFile(path.join(basedir, 'beispiel.md'), 'utf8'), basedir);
  assert.equal((result.match(/data:image\/jpeg;base64,/g) || []).length, 8);
  const sources = JSON.parse(await fs.readFile(path.join(basedir, '../assets/sources.json'), 'utf8'));
  assert.equal(sources.length, 6);
  for (const source of sources) {
    assert.ok(result.includes(source.source), source.title);
    await fs.access(path.join(basedir, '../assets', source.file));
  }
  assert.doesNotMatch(result, /st[aä]edel/i);
});


test('Zeitungsportal enthält vier ausgewählte Motive und eine separat nachgewiesene Portalansicht', async () => {
  const basedir = path.join(root, 'examples/zpd');
  const result = await embedImages(await fs.readFile(path.join(basedir, 'zpd.md'), 'utf8'), basedir);
  assert.equal((result.match(/data:image\/jpeg;base64,/g) || []).length, 5);
  const manifest = JSON.parse(await fs.readFile(path.join(basedir, '../assets/zpd-sources.json'), 'utf8'));
  assert.equal(manifest.schemaVersion, 1);
  assert.equal(manifest.items.length, 4);
  assert.equal(manifest.screenshots.length, 1);
  assert.equal(manifest.screenshots[0].file, 'dzp-startseite-2026-11-23.jpg');
  assert.ok(result.includes(manifest.screenshots[0].sourceUrl));
  assert.match(manifest.screenshots[0].rights.label, /keine CC-Lizenz/);
  await fs.access(path.join(basedir, '../assets', manifest.screenshots[0].file));
  for (const item of manifest.items) {
    assert.ok(result.includes(item.portalUrl));
    assert.equal(item.rights.verified, true);
    assert.equal(item.selection.basis, 'explicit');
    assert.ok(item.mediaRef && item.downloadUrl && item.retrievedAt);
    await fs.access(path.join(basedir, '../assets', item.file));
  }
  const photograph = manifest.items.find(item => item.rights.label === 'CC BY-SA 4.0');
  assert.ok(photograph);
  assert.equal(photograph.derivativeLicense, photograph.rights.url);
  assert.notEqual(photograph.region, 'full');
  assert.match(result, /https:\/\/creativecommons.org\/licenses\/by-sa\/4.0\//);
});
