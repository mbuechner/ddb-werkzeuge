import fs from 'node:fs/promises';
import path from 'node:path';
import { root } from './resources.mjs';

// Explicit public inventory, shared by all exports and packages. No globbing
// over private sources or work in progress when preparing a publication.
export const brands = JSON.parse(await fs.readFile(path.join(root, 'src/theme/themes.json'), 'utf8'));
export const themeNames = Object.keys(brands);
export const { examples, media, reportFiles } = JSON.parse(await fs.readFile(path.join(root, 'src/catalog.json'), 'utf8'));
