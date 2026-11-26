import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { unzipSync } from 'fflate';
import { root } from '../scripts/resources.mjs';

const require = createRequire(import.meta.url);
const cli = require.resolve('@marp-team/marp-cli/marp-cli.js');

test('Die Indexreferenz im Plug-in verlinkt für jeden Solr-Index sein Schema und seine Konfiguration', async () => {
  const reference = 'skills/ddb-iiif-bilder/knowledge/api-search.md';
  const archive = unzipSync(await fs.readFile(path.join(root, 'downloads/ddb-praesentationen-plugin.zip')));
  const markdown = Buffer.from(archive[reference]).toString();
  const rows = [...markdown.matchAll(/^\| `([\w-]+)` \| [^|]+ \| \[Schema\]\(([^)]+)\) \| \[Konfiguration\]\(([^)]+)\) \|$/gm)];
  assert.deepEqual(rows.map(row => row[1]).sort(), ['newspaper', 'newspaper-issues', 'nodes', 'organization', 'person', 'search']);
  for (const [, index, schema, config] of rows) {
    const base = `https://dev.fiz-karlsruhe.de/stash/projects/DDB/repos/ddb-backend-solr/raw/conf/${index}/conf/`;
    assert.equal(schema, base + 'schema.xml');
    assert.equal(config, base + 'solrconfig.xml');
  }
});

test('Plug-in-ZIP enthält den DDB-Einstieg und alle bisherigen Fachskills', async () => {
  const entries = unzipSync(await fs.readFile(path.join(root, 'downloads/ddb-praesentationen-plugin.zip')));
  const names = Object.keys(entries);
  for (const name of names) {
    assert.doesNotMatch(name, /(?:^|\/)(?:references|archive|\.cache|\.git|node_modules)(?:\/|$)/);
    assert.ok(!name.startsWith('/') && !name.split('/').includes('..'));
  }
  const skills = names.filter(name => /^skills\/[^/]+\/SKILL\.md$/.test(name)).map(name => name.split('/')[1]).sort();
  assert.deepEqual(skills, ['ddb-berichte', 'ddb-iiif-bilder', 'ddb-marp-gestalten', 'ddb-nutzen', 'ddb-praesentation']);
  const reportFiles = names.filter(name => name.startsWith('skills/ddb-berichte/')).sort();
  assert.deepEqual(reportFiles, ['SKILL.md', 'agents/openai.yaml', 'assets/arbeitsvorlage.md', 'knowledge/vergleichen.md', 'scripts/bestandsstand.mjs']
    .map(name => 'skills/ddb-berichte/' + name));
  const manifest = JSON.parse(Buffer.from(entries['plugin.json']).toString());
  const compatibility = JSON.parse(Buffer.from(entries['.codex-plugin/plugin.json']).toString());
  for (const key of ['name', 'version', 'description']) assert.equal(manifest[key], compatibility[key]);
  assert.equal(manifest.extensions['com.openai'].interface.displayName, compatibility.interface.displayName);
  for (const source of names.filter(name => name.endsWith('.md'))) {
    const markdown = Buffer.from(entries[source]).toString().replace(/```[\s\S]*?```/g, '');
    for (const [, href] of markdown.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(?:https?:|mailto:|#)/.test(href)) continue;
      const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(source), href.split('#')[0]));
      assert.ok(entries[resolved] || names.some(name => name.startsWith(`${resolved}/`)), `Fehlender Link: ${source} -> ${href}`);
    }
  }
});

test('Berichts-Skill sperrt die redaktionelle Zeitungsliste und die Skills verlinken sie nicht als Quelle', async () => {
  const entries = unzipSync(await fs.readFile(path.join(root, 'downloads/ddb-praesentationen-plugin.zip')));
  const excludedPath = '/content/newspaper/liste-der-neuzugaenge-im-deutschen-zeitungsportal';
  const report = Buffer.from(entries['skills/ddb-berichte/SKILL.md']).toString();
  assert.ok(report.includes(excludedPath), 'Der Berichts-Skill muss die ausgeschlossene Seite benennen.');
  for (const [name, bytes] of Object.entries(entries)) {
    if (!name.startsWith('skills/') || !name.endsWith('.md')) continue;
    const prose = Buffer.from(bytes).toString().replace(/`{3}[\s\S]*?`{3}|`[^`\n]*`/g, '');
    assert.ok(!prose.includes('deutsche-digitale-bibliothek.de' + excludedPath)
      && !prose.includes('](' + excludedPath), `Verweis auf die ausgeschlossene Quelle in ${name}`);
  }
});

test('Installationskatalog zeigt ausschließlich auf das mitgelieferte Plug-in', async () => {
  const entries = unzipSync(await fs.readFile(path.join(root, 'downloads/ddb-praesentationen-marketplace.zip')));
  const catalog = JSON.parse(Buffer.from(entries['.agents/plugins/marketplace.json']).toString());
  assert.equal(catalog.plugins.length, 1);
  const plugin = catalog.plugins[0];
  assert.equal(plugin.source.source, 'local');
  assert.equal(plugin.source.path, './plugins/ddb-praesentationen');
  const prefix = plugin.source.path.slice(2);
  assert.ok(entries[`${prefix}/plugin.json`]);
  const pure = unzipSync(await fs.readFile(path.join(root, 'downloads/ddb-praesentationen-plugin.zip')));
  for (const [name, bytes] of Object.entries(pure)) assert.deepEqual(entries[`${prefix}/${name}`], bytes);
  assert.equal(Object.keys(entries).length, Object.keys(pure).length + 1);
});

test('Entpacktes Plug-in exportiert Startvorlage und fünf Markenbeispiele ohne Zugriff auf das Theme-Projekt', async t => {
  const cache = path.resolve(root, '.cache');
  await fs.mkdir(cache, { recursive: true });
  const directory = await fs.mkdtemp(path.join(cache, 'plugin-portable-'));
  t.after(async () => {
    assert.equal(path.dirname(directory), cache);
    await fs.rm(directory, { recursive: true, force: true });
  });
  const entries = unzipSync(await fs.readFile(path.join(root, 'downloads/ddb-praesentationen-plugin.zip')));
  for (const [name, data] of Object.entries(entries)) {
    const target = path.resolve(directory, name);
    assert.ok(target.startsWith(`${directory}${path.sep}`));
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, data);
  }
  for (const [input, output, slides, theme] of [['assets/examples/start/start.md', 'start.html', 2, 'ddb-rot'], ['assets/examples/ddb/beispiel.md', 'example.html', 29, 'ddb-rot'], ['assets/examples/zpd/zpd.md', 'blue.html', 23, 'ddb-blau'], ['assets/examples/ddbpro/ddbpro.md', 'pro.html', 15, 'ddb-pro'], ['assets/examples/apd/apd.md', 'green.html', 13, 'ddb-gruen'], ['assets/examples/ccc/ccc.md', 'aqua.html', 13, 'ddb-aqua']]) {
    const result = spawnSync(process.execPath, [cli, input, '--no-config-file', '--theme', `./assets/marp/${theme}.css`, '--html', '-o', output], { cwd: directory, encoding: 'utf8', windowsHide: true });
    assert.equal(result.status, 0, result.stderr || String(result.error));
    const html = await fs.readFile(path.join(directory, output), 'utf8');
    assert.equal((html.match(/<section\b/g) || []).length, slides);
    assert.match(html, /data:font\/woff2;base64,/);
    assert.match(html, /data:image\/svg\+xml;base64,/);
  }
});
