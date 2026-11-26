import fs from 'node:fs/promises';
import path from 'node:path';
import { root } from './resources.mjs';

// Self-contained export helper, also included in starter and AI plug-in.
// This allowlist must never include the private references directory.
export const exportSources = [
  'scripts/export-pptx.mjs', 'scripts/pptx-fonts.mjs', 'scripts/pptx-layouts.mjs', 'scripts/pptx-text.mjs', 'scripts/pptx-tables.mjs', 'scripts/resources.mjs',
  'src/theme/fonts/LICENSE.txt',
  ...['Regular', 'Medium', 'SemiBold', 'Bold', 'Italic', 'BoldItalic'].map(name => `src/theme/fonts/Inter-${name}.ttf`),
];

export async function exporterFiles() {
  const files = {};
  for (const name of exportSources) {
    const data = await fs.readFile(path.join(root, name));
    files[name] = /\.(mjs|txt)$/.test(name) ? Buffer.from(data.toString().replace(/\r\n/g, '\n')) : data;
  }
  const project = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));
  const pkg = { name: project.name, version: project.version, private: true, type: 'module', engines: project.engines,
    scripts: { marp: 'marp', pptx: 'node scripts/export-pptx.mjs' }, devDependencies: project.devDependencies, overrides: project.overrides };
  files['package.json'] = Buffer.from(JSON.stringify(pkg, null, 2) + '\n');
  files['package-lock.json'] = Buffer.from((await fs.readFile(path.join(root, 'package-lock.json'), 'utf8')).replace(/\r\n/g, '\n'));
  return files;
}
