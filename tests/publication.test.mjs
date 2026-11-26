import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import MarkdownIt from 'markdown-it';
import { root } from '../scripts/resources.mjs';
import { buildPages, publicFiles, guidePages } from '../scripts/pages.mjs';

const require = createRequire(import.meta.url);
const cli = require.resolve('@marp-team/marp-cli/marp-cli.js');
const cache = path.resolve(root, '.cache');
await fs.mkdir(cache, { recursive: true });

async function isolated(t) {
  const directory = await fs.mkdtemp(path.join(cache, 'publication-'));
  t.after(async () => {
    const relative = path.relative(cache, directory);
    assert.ok(relative && !relative.startsWith('..') && !path.isAbsolute(relative));
    await fs.rm(directory, { recursive: true, force: true });
  });
  return directory;
}

test('Pages enthält nur freigegebene Dateien und entfernt alte Ausgaben', async t => {
  const destination = await isolated(t);
  await fs.writeFile(path.join(destination, 'alte-interne-datei.txt'), 'nicht veröffentlichen');
  assert.equal(await buildPages(path.basename(destination)), destination);
  const expected = [...Object.keys(publicFiles), ...Object.keys(guidePages), ...new Set(Object.keys(publicFiles).filter(name => name.includes('/')).map(name => path.posix.dirname(name))), '.nojekyll', 'index.html'];
  assert.deepEqual((await fs.readdir(destination, { recursive: true })).map(name => name.replaceAll(path.sep, '/')).sort(), expected.sort());
  for (const [target, source] of Object.entries(publicFiles)) {
    const expected = await fs.readFile(path.join(root, source));
    const actual = await fs.readFile(path.join(destination, target));
    if (source.startsWith('examples/') && target.endsWith('.md')) {
      assert.equal(actual.toString(), expected.toString().replaceAll('](../assets/', '](assets/'));
    } else if (target === 'nutzung.md') {
      assert.equal(actual.toString(), expected.toString().replace('](powerpoint.md)', '](powerpoint.html)'));
    } else assert.deepEqual(actual, expected);
  }
});

test('Alle Pages-Dokumente verlinken vorhandene Dateien und Sprungziele unter dem Projektpfad', async t => {
  const destination = await isolated(t);
  await buildPages(path.basename(destination));
  const md = new MarkdownIt({ html: true });
  const base = new URL('https://mbuechner.github.io/ddb-werkzeuge/');
  const files = new Set((await fs.readdir(destination, { recursive: true, withFileTypes: true }))
    .filter(entry => entry.isFile())
    .map(entry => path.relative(destination, path.join(entry.parentPath, entry.name)).split(path.sep).join('/')));
  const documents = new Map();
  const markdownIds = text => [...text.matchAll(/^#{1,6}\s+(.+)$/gm)].map(([, heading]) =>
    heading.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}_ -]/gu, '').replace(/ /g, '-'));
  const anchors = new Map();
  for (const file of files) {
    if (!/\.(?:html|md)$/.test(file)) continue;
    const text = await fs.readFile(path.join(destination, file), 'utf8');
    const html = file.endsWith('.md') ? md.render(text) : text;
    const tags = [...html.matchAll(/<[a-z][\w:-]*\b[^>]*>/gi)].map(match => match[0]);
    documents.set(file, tags);
    const ids = new Set(file.endsWith('.md') ? markdownIds(text) : []);
    for (const tag of tags) {
      const id = tag.match(/\bid="([^"]+)"/);
      if (id) ids.add(md.utils.unescapeAll(id[1]));
    }
    anchors.set(file, ids);
  }
  for (const [file, tags] of documents) {
    for (const tag of tags) {
      for (const [, attr] of tag.matchAll(/\b(?:href|src)="([^"]+)"/gi)) {
        const link = new URL(md.utils.unescapeAll(attr), new URL(file, base));
        if (link.origin === 'https://github.com' && link.pathname.startsWith('/mbuechner/ddb-werkzeuge')) {
          const key = decodeURIComponent(link.pathname.replace(/^\/mbuechner\/ddb-werkzeuge\/?/, ''));
          if (key === 'releases') continue;
          const repoPath = key ? key.replace(/^(?:blob|tree)\/(?:HEAD|main)\//, '') : 'README.md';
          assert.match(repoPath, /^(?:README\.md|docs\/|plugins\/ddb-praesentationen\/skills(?:\/|$)|src\/theme\/fonts(?:\/|$)|\.github\/workflows\/)/);
          assert.ok(!repoPath.split('/').includes('..'), repoPath);
          const target = path.join(root, repoPath);
          assert.ok(await fs.stat(target), `${file}: ${link} fehlt im Repository`);
          if (link.hash && repoPath.endsWith('.md')) {
            const markdown = await fs.readFile(target, 'utf8');
            const fragment = decodeURIComponent(link.hash.slice(1));
            assert.ok(markdownIds(markdown).includes(fragment) || markdown.includes(`id="${fragment}"`), `${file}: ${link} hat kein Sprungziel`);
          }
          continue;
        }
        if (link.origin !== base.origin) continue;
        assert.ok(link.pathname.startsWith(base.pathname), `${file}: ${link} verlässt den Projektpfad`);
        const target = decodeURIComponent(link.pathname.slice(base.pathname.length)) || 'index.html';
        assert.ok(files.has(target), `${file}: ${link} fehlt im Site-Paket`);
        if (!link.hash || !anchors.has(target)) continue;
        const fragment = decodeURIComponent(link.hash.slice(1));
        assert.ok(anchors.get(target).has(fragment), `${file}: ${link} hat kein Sprungziel`);
      }
    }
  }
});
test('CSS und Startvorlage lassen sich per URL beziehen und ohne Projekt exportieren', async t => {
  const directory = await isolated(t);
  const destination = await buildPages(path.basename(await isolated(t)));
  const server = http.createServer(async (request, response) => {
    const name = request.url.slice(1);
    if (!['ddb-rot.css', 'start.md'].includes(name)) {
      response.writeHead(404).end();
      return;
    }
    response.setHeader('Content-Type', name.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/plain; charset=utf-8');
    response.end(await fs.readFile(path.join(destination, name)));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  for (const [remote, local] of [['ddb-rot.css', 'ddb-rot.css'], ['start.md', 'vortrag.md']]) {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/${remote}`);
    assert.equal(response.status, 200);
    if (remote.endsWith('.css')) assert.match(response.headers.get('content-type'), /^text\/css/);
    await fs.writeFile(path.join(directory, local), Buffer.from(await response.arrayBuffer()));
  }
  assert.deepEqual((await fs.readdir(directory)).sort(), ['ddb-rot.css', 'vortrag.md']);
  const result = spawnSync(process.execPath, [cli, 'vortrag.md', '--no-config-file', '--theme', './ddb-rot.css', '--html', '-o', 'vortrag.html'], {
    cwd: directory, encoding: 'utf8', windowsHide: true,
  });
  assert.equal(result.status, 0, result.stderr || String(result.error));
  const html = await fs.readFile(path.join(directory, 'vortrag.html'), 'utf8');
  assert.equal((html.match(/<section\b/g) || []).length, 2);
  assert.match(html, /data:font\/woff2;base64,/);
  assert.match(html, /data:image\/svg\+xml;base64,/);
});

test('LF- und CRLF-Arbeitskopien erzeugen dieselben Veröffentlichungsdateien', async t => {
  const directory = await isolated(t);
  for (const name of ['scripts', 'src', 'examples', 'powerpoint', 'docs', '.vscode', '.agents', 'plugins', 'package.json', 'package-lock.json']) {
    await fs.cp(path.join(root, name), path.join(directory, name), { recursive: true });
  }
  async function setLineEndings(folder, eol) {
    for (const item of await fs.readdir(folder, { withFileTypes: true })) {
      const filename = path.join(folder, item.name);
      if (item.isDirectory()) await setLineEndings(filename, eol);
      else if (/\.(md|css|mjs|py|json|yaml|yml|txt)$/.test(item.name)) {
        const content = (await fs.readFile(filename, 'utf8')).replace(/\r\n/g, '\n');
        await fs.writeFile(filename, content.replace(/\n/g, eol));
      }
    }
  }
  const results = [];
  for (const eol of ['\n', '\r\n']) {
    await setLineEndings(directory, eol);
    const result = spawnSync(process.execPath, [path.join(directory, 'scripts/bundle.mjs')], {
      cwd: directory, encoding: 'utf8', windowsHide: true,
    });
    assert.equal(result.status, 0, result.stderr || String(result.error));
    results.push(await Promise.all(['marp/ddb-rot.css', 'marp/ddb-blau.css', 'marp/theme.json', 'downloads/ddb-marp-template.zip', 'downloads/ddb-praesentationen-plugin.zip', 'downloads/ddb-praesentationen-marketplace.zip'].map(name => fs.readFile(path.join(directory, name)))));
  }
  for (let i = 0; i < results[0].length; i++) assert.deepEqual(results[0][i], results[1][i]);
});
