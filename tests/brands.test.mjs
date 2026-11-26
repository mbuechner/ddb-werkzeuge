import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { unzipSync } from 'fflate';
import { brands, examples } from '../scripts/catalog.mjs';
import { root } from '../scripts/resources.mjs';

test('Fünf Marken verwenden eigenständige Logos und die dokumentierten Farbpaare', async () => {
  const expected = { 'ddb-rot':['#A5003B','#EC0A3C'], 'ddb-blau':['#2D4694','#0096CC'], 'ddb-pro':['#A5003B','#EC0A3C'], 'ddb-gruen':['#458240','#95BE1B'], 'ddb-aqua':['#00818E','#00B5C2'] };
  assert.deepEqual(Object.keys(brands), Object.keys(expected));
  for (const [name, colors] of Object.entries(expected)) {
    assert.deepEqual([brands[name].accentDark, brands[name].accentLight], colors);
    const css = await fs.readFile(path.join(root, 'marp', name + '.css'), 'utf8');
    const svg = Buffer.from(css.match(/--ddb-logo: url\('data:image\/svg\+xml;base64,([^']+)'\)/)[1], 'base64');
    let original = await fs.readFile(path.resolve(root, 'src/theme', brands[name].logo), 'utf8');
    if (brands[name].logoViewBox) original = original.replace(/<svg\b[^>]*>/, opening => opening
      .replace(/viewBox="[^"]+"/, `viewBox="${brands[name].logoViewBox.join(' ')}"`)
      .replace(/\bwidth="[^"]+"/, `width="${brands[name].logoViewBox[2]}"`)
      .replace(/\bheight="[^"]+"/, `height="${brands[name].logoViewBox[3]}"`));
    assert.equal(svg.toString(), original);
    assert.doesNotMatch(svg.toString(), /export-filename|myData|DNBF-NSC/i);
    const motif = Buffer.from(css.match(/--ddb-signet-positive: url\('data:image\/svg\+xml;base64,([^']+)'\)/)[1], 'base64').toString();
    for (const color of colors) assert.ok(motif.includes(color));
    assert.match(motif, /linearGradient/);
  }
});

test('Jedes Markenbeispiel hat eigene DDB-Bilder und bearbeitbare Tabellen', async () => {
  const owners = new Map();
  for (const example of examples.filter(e => e.name !== 'start')) {
    const markdown = await fs.readFile(path.join(root, example.source), 'utf8');
    const images = new Set([...markdown.matchAll(/\]\(\.\.\/assets\/([^)]+\.jpg)\)/g)].map(m => m[1]));
    assert.ok(images.size >= 2, example.name);
    for (const file of images) {
      assert.ok(!owners.has(file), `${file}: mehrfach in ${owners.get(file)} und ${example.name}`);
      owners.set(file, example.name);
    }
    assert.ok(markdown.includes('https://www.deutsche-digitale-bibliothek.de/'));
    const entries = unzipSync(await fs.readFile(path.join(root, example.source.replace(/\.md$/, '.pptx'))));
    const xml = Object.entries(entries).filter(([name]) => /^ppt\/slides\/slide\d+\.xml$/.test(name)).map(([, data]) => Buffer.from(data).toString()).join('\n');
    assert.match(xml, /<a:tbl>/, `${example.name}: native Tabelle`);
    assert.ok(/<a:t\b[^>]*>[^<]+<\/a:t>/.test(xml), `${example.name}: bearbeitbarer Text`);
    assert.equal(Object.keys(entries).filter(n => /^ppt\/slideLayouts\/slideLayout\d+\.xml$/.test(n)).length, 38);
  }
});
