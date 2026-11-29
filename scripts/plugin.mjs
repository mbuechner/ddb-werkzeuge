import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { zipSync } from 'fflate';
import { root } from './resources.mjs';
import { exportSources, exporterFiles } from './export-package.mjs';
import { themeNames, examples, media } from './catalog.mjs';

export const pluginPath = 'plugins/ddb-praesentationen';
export const skillNames = ['ddb-nutzen', 'ddb-iiif-bilder', 'ddb-berichte', 'ddb-praesentation', 'ddb-marp-gestalten'];
export const catalogPath = '.agents/plugins/marketplace.json';
// Bewusste Freigabeliste. Original-Referenzen und beliebige Projektdateien
// dürfen weder in die installierte Kopie noch in eines der ZIPs gelangen.
export const assetSources = {
  'docs/layouts.md': 'docs/layouts.md',
  'docs/images/markenvarianten.jpg': 'docs/images/markenvarianten.jpg',
  'docs/images/fakten.jpg': 'docs/images/fakten.jpg',
  'docs/einbinden.md': 'docs/einbinden.md',
  'docs/powerpoint.md': 'docs/powerpoint.md',
  'docs/gestaltung-und-quellen.md': 'docs/gestaltung-und-quellen.md',
  'src/theme/fonts/LICENSE.txt': 'src/theme/fonts/LICENSE.txt',
};
for (const name of themeNames) {
  assetSources[`marp/${name}.css`] = `marp/${name}.css`;
  assetSources[`powerpoint/${name}.potx`] = `powerpoint/${name}.potx`;
}
for (const example of examples) assetSources[example.source] = example.source;
for (const name of media) assetSources[`examples/assets/${name}`] = `examples/assets/${name}`;
export const authoredFiles = [
  'plugin.json', '.codex-plugin/plugin.json',
  ...skillNames.flatMap(name => [`skills/${name}/SKILL.md`, `skills/${name}/agents/openai.yaml`]),
  'skills/ddb-nutzen/knowledge/publikumsanfragen.md',
  'skills/ddb-berichte/scripts/bestandsstand.mjs',
  'skills/ddb-berichte/knowledge/vergleichen.md',
  'skills/ddb-berichte/assets/arbeitsvorlage.md',
  'skills/ddb-iiif-bilder/scripts/ddb.mjs',
  'skills/ddb-iiif-bilder/scripts/updates.mjs',
  'skills/ddb-iiif-bilder/scripts/dataset-context.mjs',
  'skills/ddb-iiif-bilder/scripts/federal-states.mjs',
  'skills/ddb-iiif-bilder/scripts/newspaper-places.mjs',
  'skills/ddb-iiif-bilder/scripts/issue-pages.py',
  'skills/ddb-iiif-bilder/knowledge/api-search.md',
  'skills/ddb-iiif-bilder/knowledge/api-objekte.md',
  'skills/ddb-iiif-bilder/knowledge/api-hierarchien.md',
  'skills/ddb-iiif-bilder/knowledge/api-zeitungen.md',
  'skills/ddb-iiif-bilder/knowledge/api-beteiligte.md',
  'skills/ddb-iiif-bilder/knowledge/api-suchfilter.md',
  'skills/ddb-iiif-bilder/knowledge/bestandsupdates.md',
  'skills/ddb-iiif-bilder/knowledge/bundeslaender.md',
  'skills/ddb-iiif-bilder/knowledge/mediennachweise.md',
  'skills/ddb-iiif-bilder/knowledge/newspaper-media.md',
  'skills/ddb-iiif-bilder/knowledge/zeitungsorte.md',
];
export const packageFiles = [...authoredFiles, ...Object.keys(assetSources).map(name => `assets/${name}`),
  ...[...exportSources, 'package.json', 'package-lock.json'].map(name => `assets/export/${name}`)];

async function readNormalized(filename) {
  const bytes = await fs.readFile(filename);
  return /\.(md|css|json|mjs|py|yaml|yml|txt)$/.test(filename)
    ? Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n')) : bytes;
}

export async function buildPlugin() {
  const directory = path.resolve(root, pluginPath);
  const assets = path.join(directory, 'assets');
  if (path.dirname(assets) !== path.resolve(root, 'plugins/ddb-praesentationen') || path.basename(assets) !== 'assets') {
    throw new Error('Ungültiger Plug-in-Ausgabeordner.');
  }
  // Nur der klar abgegrenzte, generierte Asset-Ordner wird erneuert.
  await fs.rm(assets, { recursive: true, force: true });
  for (const [target, source] of Object.entries(assetSources)) {
    const destination = path.join(assets, target);
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, await readNormalized(path.join(root, source)));
  }
  for (const [name, data] of Object.entries(await exporterFiles())) {
    const destination = path.join(assets, 'export', name);
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, data);
  }
  const catalog = JSON.parse(await fs.readFile(path.join(root, catalogPath), 'utf8'));
  if (catalog.plugins.length !== 1 || catalog.plugins[0].source.path !== `./${pluginPath}`) {
    throw new Error('Der Plug-in-Katalog zeigt nicht auf das eigenständige Paket.');
  }
  const options = { mtime: new Date(2026, 0, 1, 0, 0, 0) };
  const entries = {};
  for (const name of packageFiles) entries[name] = [await readNormalized(path.join(directory, name)), options];
  await fs.mkdir(path.join(root, 'downloads'), { recursive: true });
  await fs.writeFile(path.join(root, 'downloads/ddb-praesentationen-plugin.zip'), zipSync(entries, { level: 6 }));
  const marketplace = { [catalogPath]: [await readNormalized(path.join(root, catalogPath)), options] };
  for (const [name, value] of Object.entries(entries)) marketplace[`${pluginPath}/${name}`] = value;
  await fs.writeFile(path.join(root, 'downloads/ddb-praesentationen-marketplace.zip'), zipSync(marketplace, { level: 6 }));
  return directory;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  console.log(`Plug-in und Installationspaket vorbereitet: ${await buildPlugin()}`);
}
