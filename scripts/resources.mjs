import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
const mime = {
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif',
};

export async function embedded(url, basedir, approvedImages) {
  if (/^(?:https?:|data:|#|\/\/)/i.test(url)) {
    if (approvedImages) throw new Error('Öffentliche Beispielbilder müssen aus dem Medienkatalog stammen.');
    return url;
  }
  const filename = path.resolve(basedir, decodeURIComponent(url));
  const type = mime[path.extname(filename).toLowerCase()];
  if (!type) throw new Error(`Nicht unterstützte lokale Datei: ${url}`);
  if (approvedImages && (!approvedImages.has(filename) || await fs.realpath(filename) !== approvedImages.get(filename))) {
    throw new Error('Lokale Bilddatei ist für öffentliche Beispiele nicht freigegeben.');
  }
  return `data:${type};base64,${(await fs.readFile(filename)).toString('base64')}`;
}

export async function replaceAsync(text, regex, callback) {
  for (const match of [...text.matchAll(regex)].reverse()) {
    text = text.slice(0, match.index) + await callback(...match) + text.slice(match.index + match[0].length);
  }
  return text;
}

// Direkte Markdown-Bilder (auch <Pfade mit Leerzeichen>) und HTML-img.
export async function embedImages(markdown, basedir, approvedImages) {
  const result = await replaceAsync(markdown,
    /(!\[[^\]]*\]\()(<[^>\r\n]+>|[^)\s]+)((?:\s+["'][^\r\n]*?["'])?\))/g,
    async (_, before, destination, after) => {
      const url = destination.startsWith('<') ? destination.slice(1, -1) : destination;
      return `${before}${await embedded(url, basedir, approvedImages)}${after}`;
    });
  return replaceAsync(result, /(<img\b[^>]*\bsrc=["'])([^"']+)(["'])/g,
    async (_, before, url, after) => `${before}${await embedded(url, basedir, approvedImages)}${after}`);
}

export async function readPresentation(input) {
  const source = path.resolve(input);
  const relative = path.relative(root, source).split(path.sep).join('/');
  const catalogPath = process.platform === 'win32' ? relative.toLowerCase() : relative;
  let approvedImages;
  if (catalogPath.startsWith('examples/')) {
    // Standalone downloads have their own examples and no repository publication catalog.
    let catalog;
    try {
      catalog = JSON.parse(await fs.readFile(path.join(root, 'src/catalog.json'), 'utf8'));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    if (catalog && (catalog.examples.some(example => example.source === catalogPath) || catalogPath === 'examples/wochenbericht/folien.md')) {
      const realRoot = await fs.realpath(root);
      if (path.relative(path.join(realRoot, relative), await fs.realpath(source)) !== '') {
        throw new Error('Die Quelle des öffentlichen Beispiels liegt außerhalb ihres Katalogpfads.');
      }
      approvedImages = new Map(catalog.media
        .filter(name => path.basename(name) === name && mime[path.extname(name).toLowerCase()]?.startsWith('image/'))
        .map(name => [path.join(root, 'examples/assets', name), path.join(realRoot, 'examples/assets', name)]));
    }
  }
  const markdown = await embedImages(await fs.readFile(source, 'utf8'), path.dirname(source), approvedImages);
  return { markdown, publicExample: Boolean(approvedImages) };
}
