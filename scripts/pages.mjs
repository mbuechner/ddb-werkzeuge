import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { statSync } from 'node:fs';
import MarkdownIt from 'markdown-it';
import { root } from './resources.mjs';
import { themeNames, examples, media, reportFiles } from './catalog.mjs';

const repositoryUrl = 'https://github.com/mbuechner/ddb-werkzeuge';
export const guidePages = {
  'anleitungen.html': 'docs/README.md',
  'ki-nutzung.html': 'docs/ki-nutzung.md',
  'nutzung.html': 'docs/einbinden.md',
  'powerpoint.html': 'docs/powerpoint.md',
  'layouts.html': 'docs/layouts.md',
  'startpaket.html': 'docs/startpaket.md',
  'gestaltung-und-quellen.html': 'docs/gestaltung-und-quellen.md',
  'projektstruktur.html': 'docs/projektstruktur.md',
  'github-pages.html': 'docs/github-pages.md',
  'ki-plugin.html': 'docs/ki-plugin.md',
};

// Nur diese Dateien gelangen in das öffentlich erreichbare Pages-Paket.
export const publicFiles = {
  'ddb-marp-template.zip': 'downloads/ddb-marp-template.zip',
  'ddb-praesentationen-plugin.zip': 'downloads/ddb-praesentationen-plugin.zip',
  'ddb-praesentationen-marketplace.zip': 'downloads/ddb-praesentationen-marketplace.zip',
  'theme.json': 'marp/theme.json',
  'nutzung.md': 'docs/einbinden.md',
  'github-pages.md': 'docs/github-pages.md',
  'images/fakten.jpg': 'docs/images/fakten.jpg',
  'images/markenvarianten.jpg': 'docs/images/markenvarianten.jpg',
  'LICENSE-Inter.txt': 'src/theme/fonts/LICENSE.txt',
};
for (const name of themeNames) {
  publicFiles[name + '.css'] = 'marp/' + name + '.css';
  publicFiles[(name === 'ddb-rot' ? 'ddb' : name) + '-vorlage.potx'] = 'powerpoint/' + name + '.potx';
}
for (const example of examples) {
  for (const extension of ['md', 'pdf', 'pptx']) publicFiles[example.name + '.' + extension] = example.source.replace(/\.md$/, '.' + extension);
  publicFiles[example.name + '.jpg'] = path.posix.dirname(example.source) + '/preview.jpg';
}
for (const name of media) publicFiles['assets/' + name] = 'examples/assets/' + name;
for (const name of reportFiles) publicFiles['wochenbericht/' + name] = 'examples/wochenbericht/' + name;

// Die Anleitungen stammen aus dem Repository. Auf Pages haben viele Downloads
// eine flachere Adresse, Markdown-Anleitungen außerdem eine lesbare HTML-Fassung.
const publishedPaths = new Map(Object.entries({ ...publicFiles, ...guidePages }).map(([target, source]) => [source, target]));

function guideLink(link, source) {
  if (link.startsWith('#') || /^[a-z][a-z0-9+.-]*:/i.test(link)) return link;
  const url = new URL(link, 'https://example.invalid/' + source);
  const file = decodeURIComponent(url.pathname.slice(1)).replace(/\/$/, '');
  if (file === 'README.md') return url.hash ? repositoryUrl + url.hash : 'index.html';
  const target = publishedPaths.get(file);
  if (target) return target + url.search + url.hash;
  if (file === 'src/theme/fonts' || /^plugins\/ddb-praesentationen\/skills(?:\/|$)/.test(file)) {
    const kind = statSync(path.join(root, file)).isDirectory() ? 'tree' : 'blob';
    return repositoryUrl + '/' + kind + '/HEAD/' + encodeURI(file) + url.hash;
  }
  throw new Error(`Fehlendes Pages-Ziel in ${source}: ${link}`);
}

function renderGuide(source, markdown) {
  const md = new MarkdownIt();
  const tokens = md.parse(markdown, {});
  const seen = new Set();
  for (const [i, token] of tokens.entries()) {
    if (token.type === 'heading_open') {
      const heading = tokens[i + 1].content.toLowerCase().replace(/[^\p{L}\p{N}\p{M}_ -]/gu, '').replace(/ /g, '-');
      let id = heading;
      for (let suffix = 1; seen.has(id); suffix++) id = heading + '-' + suffix;
      seen.add(id);
      token.attrSet('id', id);
    }
    for (const child of token.children ?? []) {
      const attr = child.type === 'link_open' ? 'href' : child.type === 'image' ? 'src' : undefined;
      if (attr) child.attrSet(attr, guideLink(child.attrGet(attr), source));
    }
  }
  const title = md.utils.escapeHtml(tokens.find(token => token.type === 'inline').content);
  return `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · DDB-Werkzeuge</title>
<style>body{max-width:62rem;margin:2rem auto;padding:0 1.5rem;font:1rem/1.55 system-ui,sans-serif;color:#222}a{color:#a5003b}pre{overflow-x:auto;padding:1rem;background:#f5f3f4}table{border-collapse:collapse;display:block;overflow:auto}td,th{text-align:left;padding:.45rem;border:1px solid #ddd}img{max-width:100%;height:auto}p,li{overflow-wrap:anywhere}</style>
<nav><a href="index.html">DDB-Werkzeuge</a> · <a href="anleitungen.html">Anleitungen</a></nav><main>${md.renderer.render(tokens, md.options, {})}</main></html>\n`;
}

export async function buildPages(directory = 'pages') {
  const cache = path.resolve(root, '.cache');
  const destination = path.resolve(cache, directory);
  if (path.dirname(destination) !== cache || !/^(?:pages|publication-[a-zA-Z0-9-]+)$/.test(path.basename(destination))) {
    throw new Error('Ungültiger Pages-Ausgabeordner.');
  }
  const manifest = JSON.parse(await fs.readFile(path.join(root, 'marp/theme.json'), 'utf8'));
  for (const theme of manifest.themes) {
    const css = await fs.readFile(path.join(root, 'marp', theme.file));
    if (theme.sha256 !== createHash('sha256').update(css).digest('hex')) {
      throw new Error(`Theme-Prüfsumme für ${theme.name} stimmt nicht. Zuerst npm run bundle ausführen.`);
    }
  }
  await fs.rm(destination, { recursive: true, force: true });
  await fs.mkdir(destination, { recursive: true });
  for (const [target, source] of Object.entries(publicFiles)) {
    await fs.mkdir(path.dirname(path.join(destination, target)), { recursive: true });
    await fs.copyFile(path.join(root, source), path.join(destination, target));
  }
  // The flat public URL has its own adjacent assets directory.
  for (const example of examples) {
    const publicMarkdown = path.join(destination, example.name + '.md');
    await fs.writeFile(publicMarkdown, (await fs.readFile(publicMarkdown, 'utf8')).replaceAll('](../assets/', '](assets/'));
  }
  const usageGuide = path.join(destination, 'nutzung.md');
  const usageMarkdown = await fs.readFile(usageGuide, 'utf8');
  await fs.writeFile(usageGuide, usageMarkdown.replace('](powerpoint.md)', '](powerpoint.html)'));
  for (const [target, source] of Object.entries(guidePages)) {
    const guide = await fs.readFile(path.join(root, source), 'utf8');
    await fs.writeFile(path.join(destination, target), renderGuide(source, guide));
  }
  const version = String(manifest.version).replace(/[&<>"']/g, '');
  await fs.writeFile(path.join(destination, '.nojekyll'), '');
  const cards = examples.filter(e => e.name !== 'start').map(e => `<article><a href="${e.name}.pdf"><img src="${e.name}.jpg" alt="Vorschau: ${e.label}"></a><h2>${e.label}</h2><p><code>${e.theme}</code></p><p><a href="${e.name}.pdf">PDF</a> · <a href="${e.name}.pptx">PowerPoint</a> · <a href="${e.name}.md">Marp</a></p><p><a href="${e.theme === 'ddb-rot' ? 'ddb' : e.theme}-vorlage.potx">POTX-Vorlage</a> · <a href="${e.theme}.css">Theme-CSS</a></p>${e.theme === 'ddb-aqua' ? '<p>Fotos: CC BY-NC-SA 4.0, nur nichtkommerziell nutzbar.</p>' : ''}</article>`).join('');
  await fs.writeFile(path.join(destination, 'index.html'), `<!doctype html>
<html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>DDB-Werkzeuge und Präsentationsvorlagen</title>
<style>body{max-width:68rem;margin:3rem auto;padding:0 1.5rem;font:18px/1.6 system-ui,sans-serif;color:#222}a{color:#a5003b}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:2rem}img{width:100%;height:auto;border:1px solid #ddd}h2{font-size:1.3rem}code{font-size:.9em}</style>
<h1>DDB-Werkzeuge und Präsentationsvorlagen</h1><p>Mit der KI in der Deutschen Digitalen Bibliothek recherchieren, Portalbestände auswerten und Berichte aus der DDB-API erstellen.</p><p><a href="ddb-praesentationen-plugin.zip">KI-Plug-in herunterladen</a> · <a href="ki-nutzung.html">Installation und Beispielprompts</a></p>
<h2>Ein Wochenbericht aus der DDB-API</h2><p>Alle Portale vom 16. bis 22. November 2026. Der Bericht zeigt, welche Bestände bearbeitet wurden und von welchen Einrichtungen sie stammen.</p><p><a href="wochenbericht/bericht.pdf">Bericht lesen (2 Seiten)</a> · <a href="wochenbericht/folien.pdf">Folien ansehen</a> · <a href="wochenbericht/folien.pptx">PowerPoint</a> · <a href="wochenbericht/folien.md">Marp</a> · <a href="wochenbericht/kennzahlen.csv">Kennzahlen als CSV</a></p>
<h2>Präsentationen erstellen</h2><p>PowerPoint-Vorlagen und Marp-Themes für fünf Marken mit 38 gemeinsamen Layouts. Theme-Version ${version}.</p><p><a href="ddb-marp-template.zip">Marp-Startpaket</a> · <a href="${repositoryUrl}">Anleitungen im Repository</a></p><div class="grid">${cards}</div>
<h2>Leer starten</h2><p><a href="start.md">Marp</a> · <a href="start.pdf">PDF</a> · <a href="start.pptx">PowerPoint</a> – zwei fast leere Folien.</p><h2>Theme von überall verwenden</h2><p>In Marp for VS Code die CSS-Adresse in <code>markdown.marp.themes</code> registrieren. Für Marp CLI die CSS herunterladen und mit <code>--theme DATEI.css --html</code> verwenden. Im Markdown steht der Theme-Name, keine URL. Kein Klon erforderlich.</p><p><a href="nutzung.html">Marp-Anleitung</a> · <a href="anleitungen.html">Alle Anleitungen</a> · <a href="theme.json">Versionen und Prüfsummen</a> · <a href="ddb-praesentationen-marketplace.zip">KI-Installationspaket mit Katalog</a></p><p>Gestaltungsentwurf, keine offizielle DDB-Freigabe. Logos bleiben Markenmaterial. Bildrechte stehen auf den Folien.</p></html>\n`);
  return destination;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  console.log(`Pages-Paket vorbereitet: ${await buildPages()}`);
}
