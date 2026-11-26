import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { root, embedded, replaceAsync } from './resources.mjs';

// One layout source, small brand configurations, independently portable CSS.
export async function buildThemes() {
  const directory = path.join(root, 'src/theme');
  const variants = JSON.parse(await fs.readFile(path.join(directory, 'themes.json'), 'utf8'));
  const { version, devDependencies } = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));
  const license = (await fs.readFile(path.join(directory, 'fonts/LICENSE.txt'), 'utf8')).replace(/\r\n/g, '\n');
  const base = (await fs.readFile(path.join(directory, 'base.css'), 'utf8')).replace(/\r\n/g, '\n');
  const signet = await fs.readFile(path.join(directory, 'logos/logo-signet-white.svg'), 'utf8');
  if (/@import\b/.test(base)) throw new Error('Das portable Theme darf keine CSS-Imports enthalten.');
  const themes = [], paths = {};
  await fs.mkdir(path.join(root, 'marp'), { recursive: true });
  for (const [name, brand] of Object.entries(variants)) {
    const overlay = brand.overlay.slice(1).match(/../g).map(hex => parseInt(hex, 16)).join(' ');
    // The same original silhouette in positive and negative; no duplicated artwork.
    const coloredSignet = signet.replace('<defs>', `<defs><linearGradient id="ddb-brand" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${brand.accentDark}"/><stop offset="1" stop-color="${brand.accentLight}"/></linearGradient>`).replace('fill:#fff;', 'fill:url(#ddb-brand);');
    const positiveSignet = `data:image/svg+xml;base64,${Buffer.from(coloredSignet).toString('base64')}`;
    let logoSvg = await fs.readFile(path.resolve(directory, brand.logo), 'utf8');
    // Trim only unused canvas space, never paths or proportions of the mark.
    if (brand.logoViewBox) logoSvg = logoSvg.replace(/<svg\b[^>]*>/, opening => opening
      .replace(/viewBox="[^"]+"/, `viewBox="${brand.logoViewBox.join(' ')}"`)
      .replace(/\bwidth="[^"]+"/, `width="${brand.logoViewBox[2]}"`)
      .replace(/\bheight="[^"]+"/, `height="${brand.logoViewBox[3]}"`));
    const logoData = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString('base64')}`;
    const viewBox = logoSvg.match(/viewBox="([^"]+)"/)?.[1].trim().split(/\s+/).map(Number);
    if (!viewBox || viewBox.length !== 4 || !(viewBox[2] > 0 && viewBox[3] > 0)) throw new Error(`Logo ohne gültige viewBox: ${brand.logo}`);
    const logoWidth = brand.logoWidth || 320;
    const logoHeight = Math.max(63, Math.min(90, Math.round(logoWidth * viewBox[3] / viewBox[2])));
    // White parts in a multicolored logo are knockouts, not solid white paint.
    // A luminance mask keeps the PRO letters readable on gradients and photos.
    const opening = logoSvg.match(/<svg\b[^>]*>/)[0];
    const silhouette = logoSvg.slice(logoSvg.indexOf(opening) + opening.length).replace(/<\/svg>\s*$/, '')
      .replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, color => /^#(?:fff|ffffff)$/i.test(color) ? '#000' : '#fff');
    const negativeLogo = `${opening}<defs><mask id="ddb-negative" maskUnits="userSpaceOnUse" x="${viewBox[0]}" y="${viewBox[1]}" width="${viewBox[2]}" height="${viewBox[3]}" style="mask-type:luminance">${silhouette}</mask></defs><rect x="${viewBox[0]}" y="${viewBox[1]}" width="${viewBox[2]}" height="${viewBox[3]}" fill="white" mask="url(#ddb-negative)"/></svg>`;
    const negativeData = `data:image/svg+xml;base64,${Buffer.from(negativeLogo).toString('base64')}`;
    const original = `/* @theme ${name} */\nsection {\n  --ddb-accent-dark: ${brand.accentDark};\n  --ddb-accent-light: ${brand.accentLight};\n  --ddb-logo: url('${logoData}');\n  --ddb-logo-negative: url('${negativeData}');\n  --ddb-logo-width: ${logoWidth}px;\n  --ddb-logo-height: ${logoHeight}px;\n  --ddb-signet-positive: url('${positiveSignet}');\n  --ddb-overlay-rgb: ${overlay};\n}\n${base}`;
    const css = await replaceAsync(original, /url\(['"]?([^)'"\s]+)['"]?\)/g, async (_, url) => {
      const data = await embedded(url, directory);
      if (!data.startsWith('data:')) throw new Error(`Externe Theme-Ressource: ${url}`);
      return `url('${data}')`;
    });
    const banner = `/*! ${name} ${version}. Automatisch aus src/theme/base.css und src/theme/themes.json erzeugt.
 * Eigenständige Datei: Schriften und originale Logos sind eingebettet.
 * DDB-Logos bleiben Markenmaterial der Deutschen Digitalen Bibliothek.
 * Gestaltungsentwurf, keine offizielle DDB-Freigabe.
 * Eingebettete Schrift: Inter, SIL Open Font License 1.1 (vollständig unten).
 */\n`;
    const result = `${banner}${css}\n/*\n${license.trim()}\n*/\n`;
    paths[name] = path.join(root, 'marp', `${name}.css`);
    await fs.writeFile(paths[name], result);
    themes.push({ name, label: brand.label, version, file: `${name}.css`,
      sha256: createHash('sha256').update(result).digest('hex'), bytes: Buffer.byteLength(result),
      selfContained: true, size: '16:9', testedMarpCli: devDependencies['@marp-team/marp-cli'],
      requires: ['Custom themes', 'HTML enabled', 'Modern browser with CSS :has()'] });
  }
  // Keep the original default-theme metadata for existing consumers.
  await fs.writeFile(path.join(root, 'marp/theme.json'), JSON.stringify({ ...themes[0], themes }, null, 2) + '\n');
  return paths;
}

export async function buildTheme(name = 'ddb-rot') {
  const paths = await buildThemes();
  if (!paths[name]) throw new Error(`Unbekanntes Theme: ${name}`);
  return paths[name];
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  console.log('Portable Themes:', await buildThemes());
}
