import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { root, readPresentation } from './resources.mjs';
import { buildThemes } from './theme.mjs';
import { exportPptx } from './export-pptx.mjs';
import { writePowerPointTemplate } from './pptx-template.mjs';
import { brands, examples } from './catalog.mjs';

const require = createRequire(import.meta.url);
const cli = require.resolve('@marp-team/marp-cli/marp-cli.js');
const themes = await buildThemes();
const publicExamples = new Set(examples.map(example => path.resolve(root, example.source)));
const sources = process.argv.length > 2 ? process.argv.slice(2) : examples.map(example => example.source);
const names = new Set();
for (const input of sources) {
  const name = path.basename(input, '.md');
  if (path.extname(input) !== '.md') throw new Error('Bitte eine Markdown-Datei angeben.');
  if (names.has(name)) throw new Error(`Gleicher Ausgabename: ${name}. Bitte getrennt exportieren oder Dateien umbenennen.`);
  names.add(name);
}
await fs.mkdir(path.join(root, '.cache/build'), { recursive: true });

for (const input of sources) {
  const source = path.resolve(input);
  const name = path.basename(source, '.md');
  const isExample = publicExamples.has(source);
  const destination = isExample ? path.dirname(source) : path.join(root, 'output', name);
  await fs.mkdir(destination, { recursive: true });
  const { markdown, publicExample } = await readPresentation(source);
  const themeName = markdown.match(/^theme:\s*['\"]?([a-z0-9-]+)/m)?.[1] || 'ddb-rot';
  const themePath = themes[themeName];
  if (!themePath) throw new Error(`Unbekanntes Theme: ${themeName}`);
  const temp = path.join(root, '.cache/build', name + '.md');
  await fs.writeFile(temp, markdown);
  for (const format of ['html', 'pdf', 'pptx']) {
    const rendered = path.join(root, '.cache/build', `${name}.${format}`);
    const args = [cli, temp, '--no-config-file', '--theme', themePath, '--html', '-o', rendered];
    if (format === 'pdf') args.push('--pdf', '--pdf-outlines');
    if (format === 'pptx') {
      await exportPptx(temp, rendered, themePath, { publicExample });
    } else {
      const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit', windowsHide: true });
      if (result.error) throw result.error;
      if (result.status !== 0) process.exit(result.status || 1);
    }
  }
  // Keep the public copies until rendering and the asset checks have succeeded.
  for (const format of isExample ? ['pdf', 'pptx'] : ['html', 'pdf', 'pptx']) {
    await fs.copyFile(path.join(root, '.cache/build', `${name}.${format}`), path.join(destination, `${name}.${format}`));
  }
  console.log(`Export abgeschlossen: ${name}`);
  if (isExample) {
    if (source === path.resolve(root, 'examples/start/start.md')) {
      await fs.mkdir(path.join(root, 'powerpoint'), { recursive: true });
      await writePowerPointTemplate(path.join(root, '.cache/build', 'start.pptx'), path.join(root, 'powerpoint/ddb-rot.potx'));
      // Use the nearly empty start for every template, so sample photographs
      // and research content never become hidden template dependencies.
      for (const [brand, css] of Object.entries(themes).filter(([name]) => name !== 'ddb-rot')) {
        const brandSource = path.join(root, '.cache/build', `start-${brand}.md`);
        const brandPptx = path.join(root, '.cache/build', `start-${brand}.pptx`);
        await fs.writeFile(brandSource, markdown.replace(/^theme:.*$/m, `theme: ${brand}`));
        await exportPptx(brandSource, brandPptx, css, { publicExample });
        await writePowerPointTemplate(brandPptx, path.join(root, 'powerpoint', `${brand}.potx`),
          { title: `${brands[brand].label} – Präsentationsvorlage ${brand}` });
      }
    }
    const preview = spawnSync(process.execPath, [cli, temp, '--no-config-file', '--theme', themePath,
      '--html', '--image', 'jpeg', '--image-scale', '1', '--jpeg-quality', '90',
      '-o', path.join(destination, 'preview.jpg')], {
      cwd: root, stdio: 'inherit', windowsHide: true,
    });
    if (preview.error) throw preview.error;
    if (preview.status !== 0) process.exit(preview.status || 1);
    console.log(`Repository-Beispiel aktualisiert: PDF, bearbeitbare PPTX und Vorschau für ${name}`);
  }
}
