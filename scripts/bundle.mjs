import fs from 'node:fs/promises';
import path from 'node:path';
import { zipSync } from 'fflate';
import { root } from './resources.mjs';
import { buildTheme } from './theme.mjs';
import { buildPlugin } from './plugin.mjs';
import { exporterFiles } from './export-package.mjs';
import { themeNames, examples, media, reportFiles } from './catalog.mjs';

await buildTheme();
const files = {
  'presentation.md': 'examples/start/start.md',
  'README.md': 'docs/startpaket.md',
  'docs/layouts.md': 'docs/layouts.md',
  'docs/images/markenvarianten.jpg': 'docs/images/markenvarianten.jpg',
  'docs/images/fakten.jpg': 'docs/images/fakten.jpg',
  'docs/einbinden.md': 'docs/einbinden.md',
  'docs/powerpoint.md': 'docs/powerpoint.md',
  'docs/gestaltung-und-quellen.md': 'docs/gestaltung-und-quellen.md',
  'LICENSE-Inter.txt': 'src/theme/fonts/LICENSE.txt',
};
for (const name of themeNames) {
  files[`themes/${name}.css`] = `marp/${name}.css`;
  files[`powerpoint/${name}.potx`] = `powerpoint/${name}.potx`;
}
for (const example of examples.filter(example => example.name !== 'start')) files[example.source] = example.source;
for (const filename of reportFiles) {
  const source = `examples/wochenbericht/${filename}`;
  files[source] = source;
}
for (const filename of media) {
  files[`examples/assets/${filename}`] = `examples/assets/${filename}`;
}
const entries = {};
// Fester ZIP-Zeitstempel: gleiche Eingaben ergeben identische Pakete.
const options = { mtime: new Date(2026, 0, 1, 0, 0, 0) };
for (const [target, source] of Object.entries(files)) {
  let data = await fs.readFile(path.join(root, source));
  if (/\.(?:md|css|csv|json|txt)$/.test(source)) data = Buffer.from(data.toString('utf8').replace(/\r\n/g, '\n'));
  entries[target] = [data, options];
}
// Die Anleitung liegt im Paket eine Ebene höher als ihre bearbeitbare Quelle.
entries['README.md'] = [Buffer.from(entries['README.md'][0].toString('utf8')
  .replaceAll('](../examples/', '](examples/')
  .replaceAll('](layouts.md)', '](docs/layouts.md)')
  .replaceAll('](powerpoint.md)', '](docs/powerpoint.md)')
  .replaceAll('](einbinden.md)', '](docs/einbinden.md)')), options];
// Die nahezu leere Startdatei liegt im Paket direkt neben der Anleitung.
entries['docs/layouts.md'] = [Buffer.from(entries['docs/layouts.md'][0].toString('utf8')
  .replaceAll('](../examples/start/start.md)', '](../presentation.md)')), options];
entries['.vscode/settings.json'] = [Buffer.from(JSON.stringify({
  'markdown.marp.themes': themeNames.map(name => `./themes/${name}.css`), 'markdown.marp.html': 'all',
}, null, 2) + '\n'), options];
entries['.vscode/extensions.json'] = [Buffer.from((await fs.readFile(path.join(root, '.vscode/extensions.json'), 'utf8')).replace(/\r\n/g, '\n')), options];
entries['.marprc.yml'] = [Buffer.from(`themeSet:\n${themeNames.map(name => `  - ./themes/${name}.css`).join('\n')}\nhtml: true\n`), options];
for (const [name, data] of Object.entries(await exporterFiles())) entries[name] = [data, options];
await fs.mkdir(path.join(root, 'downloads'), { recursive: true });
await fs.writeFile(path.join(root, 'downloads/ddb-marp-template.zip'), zipSync(entries, { level: 6 }));
console.log('Fertig: downloads/ddb-marp-template.zip (Startvorlage, Theme, Beispiele, Anleitung)');
await buildPlugin();
console.log('Fertig: downloads/ddb-praesentationen-plugin.zip und downloads/ddb-praesentationen-marketplace.zip');
