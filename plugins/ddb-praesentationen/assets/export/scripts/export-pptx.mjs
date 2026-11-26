import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import pptxgen from 'pptxgenjs';
import puppeteer from 'puppeteer-core';
import { unzipSync, zipSync } from 'fflate';
import { readPresentation } from './resources.mjs';
import { embedFonts } from './pptx-fonts.mjs';
import { addSlideMasters, catalogMarkdown } from './pptx-layouts.mjs';
import { readTextBlocks, textBodyXml } from './pptx-text.mjs';
import { readTables, tableXml } from './pptx-tables.mjs';

const require = createRequire(import.meta.url);
const scriptRoot = fileURLToPath(new URL('../', import.meta.url));
const inch = value => value / 96;
const xmlEscape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

async function browserPath() {
  const candidates = [process.env.CHROME_PATH, process.env.PUPPETEER_EXECUTABLE_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'];
  for (const candidate of candidates.filter(Boolean)) {
    try { await fs.access(candidate); return candidate; } catch {}
  }
  throw new Error('Chrome oder Edge wird benötigt. Alternativ CHROME_PATH auf den Browser setzen.');
}

// Executed in Chromium: use the actual Marp layout, including loaded web fonts.
async function readSlides() {
  await document.fonts.ready;
  await Promise.all([...document.images].map(image => image.decode()));
  const sections = [...document.querySelectorAll('section')];
  const split = text => {
    const result = []; let depth = 0, start = 0, quote = '';
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quote) { if (c === quote && text[i - 1] !== '\\') quote = ''; continue; }
      if (c === '"' || c === "'") quote = c;
      else if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (c === ',' && !depth) { result.push(text.slice(start, i).trim()); start = i + 1; }
    }
    result.push(text.slice(start).trim()); return result;
  };
  const rgba = text => {
    const m = text.match(/rgba?\(([^)]+)\)/);
    if (!m) return { color: '000000', alpha: 0 };
    const n = m[1].split(/[ ,/]+/).map(Number);
    return { color: n.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), alpha: n[3] ?? 1 };
  };
  const position = (text, free) => {
    let value = 0;
    for (const m of text.matchAll(/(-?\d*\.?\d+)(%|px)/g)) value += +m[1] * (m[2] === '%' ? free / 100 : 1);
    return value;
  };
  const loaded = new Map();
  const loadImage = async url => {
    if (!loaded.has(url)) loaded.set(url, (async () => {
      const img = new Image(); img.src = url; await img.decode(); return img;
    })());
    return loaded.get(url);
  };
  const imageData = async (url, filter = 'none') => {
    const img = await loadImage(url);
    if (url.startsWith('data:image/jpeg') && filter === 'none') return url;
    const canvas = document.createElement('canvas');
    const scale = url.startsWith('data:image/svg') ? Math.max(2, 1600 / Math.max(img.naturalWidth, img.naturalHeight)) : 1;
    canvas.width = img.naturalWidth * scale; canvas.height = img.naturalHeight * scale;
    const context = canvas.getContext('2d'); context.filter = filter;
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  };
  // Materialize generated logo, pagination and numbered-list text so browser
  // Ranges also measure them. CSS-only decoration becomes separate objects.
  const pseudos = [];
  for (const section of sections) {
    for (const el of [section, ...section.querySelectorAll('*')]) {
      for (const type of ['before', 'after']) {
        const css = getComputedStyle(el, `::${type}`);
        if (css.content === 'none' || css.content === 'normal' || css.display === 'none') continue;
        const span = document.createElement('span');
        for (const prop of css) span.style.setProperty(prop, css.getPropertyValue(prop));
        span.style.content = 'normal'; span.dataset.ddbPseudo = type;
        let content = css.content;
        if (content.startsWith('counter(')) content = String([...el.parentElement.children].indexOf(el) + 1).padStart(2, '0');
        else if (content.startsWith('attr(')) content = el.getAttribute(content.slice(5, -1));
        else if (content.startsWith('"')) content = JSON.parse(content);
        span.textContent = content;
        pseudos.push({ el, type, span });
      }
    }
  }
  const style = document.createElement('style');
  style.textContent = 'section::before,section::after,section *::before,section *::after{content:none!important}';
  document.head.append(style);
  for (const { el, type, span } of pseudos) type === 'before' ? el.prepend(span) : el.append(span);
  const slides = [];
  for (const section of sections) {
    const origin = section.getBoundingClientRect();
    const rect = r => ({ x: r.x - origin.x, y: r.y - origin.y, w: r.width, h: r.height });
    const objects = [], text = [];
    const elements = [section, ...section.querySelectorAll('*')];
    // A section's logo must remain above full-bleed photographs.
    const logo = section.querySelector(':scope > [data-ddb-pseudo="before"]');
    if (logo) elements.push(...elements.splice(elements.indexOf(logo), 1));
    for (const el of elements) {
      if (el.closest('table')) continue;
      const css = getComputedStyle(el), r = rect(el.getBoundingClientRect());
      const role = el === section ? 'background' : el === logo ? 'logo' : undefined;
      if (!r.w || !r.h || css.display === 'none' || css.visibility === 'hidden') continue;
      const bg = rgba(css.backgroundColor);
      if (bg.alpha) objects.push({ type: 'rect', ...r, ...bg, role });
      const images = split(css.backgroundImage), sizes = split(css.backgroundSize);
      const px = split(css.backgroundPositionX), py = split(css.backgroundPositionY);
      for (let i = images.length - 1; i >= 0; i--) {
        const value = images[i]; if (value === 'none') continue;
        const size = sizes[i % sizes.length].split(' ');
        let w = r.w, h = r.h, img;
        const url = value.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
        if (url) img = await loadImage(url);
        if (['contain', 'cover'].includes(size[0]) && img) {
          const factor = Math[size[0] === 'contain' ? 'min' : 'max'](r.w / img.naturalWidth, r.h / img.naturalHeight);
          w = img.naturalWidth * factor; h = img.naturalHeight * factor;
        } else {
          if (size[0] !== 'auto') w = position(size[0], r.w);
          else if (img) w = img.naturalWidth;
          if (size[1] && size[1] !== 'auto') h = position(size[1], r.h);
          else if (img) h = w * img.naturalHeight / img.naturalWidth;
        }
        const bounds = { x: r.x + position(px[i % px.length], r.w - w), y: r.y + position(py[i % py.length], r.h - h), w, h };
        if (url) objects.push({ type: 'image', ...bounds, data: await imageData(url, css.filter), alt: 'DDB-Marke', role });
        else if (value.startsWith('linear-gradient(')) {
          const parts = split(value.slice(16, -1));
          const angle = parts[0].endsWith('deg') ? parseFloat(parts.shift()) : 180;
          const stops = parts.map((part, n) => ({ ...rgba(part), pos: +(part.match(/\)\s+([\d.]+)%/)?.[1] ?? n / (parts.length - 1) * 100) }));
          objects.push({ type: 'gradient', ...bounds, angle, stops, role });
        } else throw new Error(`Nicht unterstützter Hintergrund: ${value.slice(0, 60)}`);
      }
      for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
        const width = parseFloat(css[`border${side}Width`]), color = rgba(css[`border${side}Color`]);
        if (width > 0 && color.alpha) {
          const horizontal = side === 'Top' || side === 'Bottom';
          objects.push({ type: 'rect', ...color,
            x: r.x + (side === 'Right' ? r.w - width : 0), y: r.y + (side === 'Bottom' ? r.h - width : 0),
            w: horizontal ? r.w : width, h: horizontal ? width : r.h });
        }
      }
      if (el.tagName === 'IMG') {
        const img = el;
        let bounds = { ...r }, crop;
        const ratio = img.naturalWidth / img.naturalHeight;
        if (css.objectFit === 'contain') {
          const factor = Math.min(r.w / img.naturalWidth, r.h / img.naturalHeight);
          bounds.w = img.naturalWidth * factor; bounds.h = img.naturalHeight * factor;
          bounds.x += (r.w - bounds.w) / 2; bounds.y += (r.h - bounds.h) / 2;
        } else if (css.objectFit === 'cover') {
          const factor = Math.max(r.w / img.naturalWidth, r.h / img.naturalHeight);
          const pos = css.objectPosition.split(' ').map(v => parseFloat(v) / 100);
          crop = { left: (1 - r.w / (img.naturalWidth * factor)) * pos[0], top: (1 - r.h / (img.naturalHeight * factor)) * pos[1],
            right: (1 - r.w / (img.naturalWidth * factor)) * (1 - pos[0]), bottom: (1 - r.h / (img.naturalHeight * factor)) * (1 - pos[1]) };
        }
        objects.push({ type: 'image', ...bounds, crop, data: await imageData(img.src), alt: img.alt, ratio });
      }
    }
    const comments = [], walker = document.createTreeWalker(section, NodeFilter.SHOW_COMMENT);
    while (walker.nextNode()) comments.push(walker.currentNode.data);
    slides.push({ width: origin.width, height: origin.height, classes: section.className, hasPhoto: Boolean(section.querySelector('img')),
      palette: { dark: getComputedStyle(section).getPropertyValue('--ddb-accent-dark').trim().replace('#', ''), light: getComputedStyle(section).getPropertyValue('--ddb-accent-light').trim().replace('#', '') },
      objects, text, notes: comments.join('\n'), title: section.querySelector('h1,h2')?.textContent || '' });
  }
  return slides;
}

function gradientXml(object) {
  const angle = (((object.angle - 90) % 360 + 360) % 360) * 60000;
  // PowerPoint interpolates colors differently from CSS. Intermediate sRGB
  // stops retain the browser gradient while remaining a single editable shape.
  const stops = [];
  for (let i = 0; i < object.stops.length - 1; i++) {
    const a = object.stops[i], b = object.stops[i + 1];
    for (let n = 0; n < 10; n++) {
      const t = n / 10;
      const color = [0, 2, 4].map(p => Math.round(parseInt(a.color.slice(p, p + 2), 16) * (1 - t) + parseInt(b.color.slice(p, p + 2), 16) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
      stops.push({ color, pos: a.pos * (1 - t) + b.pos * t, alpha: a.alpha * (1 - t) + b.alpha * t });
    }
  }
  stops.push(object.stops.at(-1));
  return `<a:gradFill rotWithShape="1"><a:gsLst>${stops.map(s => `<a:gs pos="${Math.round(s.pos * 1000)}"><a:srgbClr val="${s.color.toUpperCase()}"><a:alpha val="${Math.round(s.alpha * 100000)}"/></a:srgbClr></a:gs>`).join('')}</a:gsLst><a:lin ang="${angle}" scaled="0"/><a:tileRect/></a:gradFill>`;
}

const dataLinkColors = slide => [...slide.text, ...slide.tables.flatMap(t => t.rows.flatMap(r => r.cells.map(c => c.text).filter(Boolean)))].flatMap(block => block.paragraphs.flatMap(p => p.runs.filter(run => run.link).map(run => run.color)));

export async function exportPptx(input, output, theme, { publicExample = false } = {}) {
  const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'ddb-pptx-'));
  let browser;
  try {
    const presentation = await readPresentation(input);
    const { markdown } = presentation;
    const source = path.join(temporary, 'presentation.md'), html = path.join(temporary, 'presentation.html');
    await fs.writeFile(source, markdown);
    const cli = require.resolve('@marp-team/marp-cli/marp-cli.js');
    // Bare HTML deliberately omits speaker notes. Use the same Marp engine
    // version as CLI to retain comments without mistaking directives for notes.
    const { Marp } = createRequire(cli)('@marp-team/marp-core');
    const notes = new Marp({ html: true }).render(markdown).comments;
    const result = spawnSync(process.execPath, [cli, source, '--no-config-file', '--theme', path.resolve(theme), '--html', '--template', 'bare', '-o', html], { encoding: 'utf8', windowsHide: true });
    if (result.status !== 0) throw new Error(result.stderr || String(result.error));
    browser = await puppeteer.launch({ executablePath: await browserPath(), headless: true });
    const page = await browser.newPage();
    const catalogHtml = path.join(temporary, 'layouts.html');
    let blockedResource = false;
    if (publicExample || presentation.publicExample) {
      const localDocuments = new Set([html, catalogHtml].map(file => pathToFileURL(file).href));
      await page.setRequestInterception(true);
      page.on('request', request => {
        const url = request.url();
        if (url.startsWith('data:') || localDocuments.has(url) && request.isNavigationRequest() && request.frame() === page.mainFrame()) {
          return request.continue();
        }
        blockedResource = true;
        return request.abort();
      });
    }
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(html).href, { waitUntil: 'networkidle0' });
    const slides = await page.evaluate(readSlides);
    const textBlocks = await page.evaluate(readTextBlocks);
    const tables = await page.evaluate(readTables);
    slides.forEach((slide, i) => {
      slide.tables = tables[i];
      slide.text = textBlocks[i].filter(block => !block.tableCell);
      for (const block of textBlocks[i].filter(block => block.tableCell)) {
        const { table, row, cell } = block.tableCell;
        slide.tables[table].rows[row].cells[cell].text = block;
      }
    });
    const themeName = (await fs.readFile(theme, 'utf8')).match(/@theme\s+([\w-]+)/)?.[1];
    if (!themeName) throw new Error('Theme-Name fehlt.');
    const catalogSource = path.join(temporary, 'layouts.md');
    await fs.writeFile(catalogSource, catalogMarkdown(themeName));
    const catalog = spawnSync(process.execPath, [cli, catalogSource, '--no-config-file', '--theme', path.resolve(theme), '--html', '--template', 'bare', '-o', catalogHtml], { encoding: 'utf8', windowsHide: true });
    if (catalog.status !== 0) throw new Error(catalog.stderr || String(catalog.error));
    await page.goto(pathToFileURL(catalogHtml).href, { waitUntil: 'networkidle0' });
    const prototypes = await page.evaluate(readSlides);
    if (blockedResource) throw new Error('Öffentliche Folien dürfen nur eingebettete, freigegebene Ressourcen laden.');
    const pptx = new pptxgen();
    pptx.defineLayout({ name: 'DDB', width: inch(slides[0].width), height: inch(slides[0].height) });
    pptx.layout = 'DDB'; pptx.author = 'Deutsche Digitale Bibliothek'; pptx.subject = 'Bearbeitbarer Export aus Marp';
    pptx.title = slides[0].title; pptx.lang = 'de-DE'; pptx.company = 'DDB Marp-Theme';
    pptx.theme = { headFontFace: 'Inter', bodyFontFace: 'Inter', lang: 'de-DE' };
    const patches = [];
    for (const [index, data] of slides.entries()) {
      const slide = pptx.addSlide(), custom = [];
      for (const [n, object] of data.objects.entries()) {
        const bounds = { x: inch(object.x), y: inch(object.y), w: inch(object.w), h: inch(object.h) };
        const name = `DDB-${object.type}-${n}`;
        if (object.type === 'image') {
          slide.addImage({ ...bounds, data: object.data, altText: object.alt, objectName: name });
          if (object.crop) custom.push({ name, crop: object.crop });
        } else {
          slide.addShape(pptx.ShapeType.rect, { ...bounds, objectName: name, line: { transparency: 100 },
            fill: { color: object.color || 'A5003B', transparency: 100 * (1 - (object.alpha ?? 1)) } });
          if (object.type === 'gradient') custom.push({ name, gradient: gradientXml(object) });
        }
      }
      for (const [n, table] of data.tables.entries()) {
        const name = `DDB-Tabelle-${n + 1}`;
        slide.addTable(table.rows.map(row => row.cells.map(() => '')), { x: inch(table.x), y: inch(table.y),
          w: inch(table.w), h: inch(table.h), colW: table.columns.map(inch), rowH: table.rows.map(row => inch(row.h)),
          autoPage: false, margin: 0, objectName: name });
        custom.push({ name, table });
      }
      for (const [n, block] of data.text.entries()) {
        const name = `${block.label}-${n + 1}`;
        slide.addText('Text', { x: inch(block.x), y: inch(block.y), w: inch(block.w), h: inch(block.h),
          margin: 0, objectName: name, lang: 'de-DE' });
        custom.push({ name, text: block });
      }
      slide.addNotes(notes[index]?.join('\n\n') || data.notes || data.title);
      patches[index] = custom;
    }
    const entries = unzipSync(new Uint8Array(await pptx.write({ outputType: 'arraybuffer' })));
    for (const [index, patchesForSlide] of patches.entries()) {
      const filename = `ppt/slides/slide${index + 1}.xml`;
      let xml = Buffer.from(entries[filename]).toString();
      const relationFile = `ppt/slides/_rels/slide${index + 1}.xml.rels`;
      let relations = Buffer.from(entries[relationFile]).toString();
      const links = new Map();
      const linkId = url => {
        if (!links.has(url)) {
          const id = `rIdDdbTextLink${links.size + 1}`;
          links.set(url, id);
          relations = relations.replace('</Relationships>', `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${xmlEscape(url)}" TargetMode="External"/></Relationships>`);
        }
        return links.get(url);
      };
      for (const patch of patchesForSlide) {
        const tag = patch.table ? 'graphicFrame' : patch.crop ? 'pic' : 'sp';
        xml = xml.replace(new RegExp(`<p:${tag}>[\\s\\S]*?</p:${tag}>`, 'g'), object => {
          if (!object.includes(`name="${xmlEscape(patch.name)}"`)) return object;
          if (patch.table) return object.replace(/<a:tbl>[\s\S]*?<\/a:tbl>/, tableXml(patch.table, linkId));
          if (patch.text) return object.replace(/<p:txBody>[\s\S]*?<\/p:txBody>/, textBodyXml(patch.text, linkId));
          if (patch.gradient) return object.replace(/<a:solidFill>[\s\S]*?<\/a:solidFill>/, patch.gradient);
          const crop = Object.entries(patch.crop).map(([side, value]) => `${side[0]}="${Math.round(value * 100000)}"`).join(' ');
          return object.replace('<a:stretch>', `<a:srcRect ${crop}/><a:stretch>`);
        });
      }
      // Office 2016 uses theme colors for hyperlinks. Newer Office also honors
      // hlinkClr=tx in individual rich-text runs. Both keep brand-colored/white links.
      const whiteLinks = dataLinkColors(slides[index]).every(c => c === 'FFFFFF');
      if (links.size && whiteLinks) xml = xml.replace('<a:masterClrMapping/>', '<a:overrideClrMapping bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="lt1" folHlink="lt1"/>');
      entries[relationFile] = Buffer.from(relations);
      entries[filename] = Buffer.from(xml);
    }
    for (const name of Object.keys(entries).filter(name => /^ppt\/theme\/theme\d+\.xml$/.test(name))) {
      entries[name] = Buffer.from(Buffer.from(entries[name]).toString().replace(/<a:(hlink|folHlink)>[\s\S]*?<\/a:\1>/g,
        (_, tag) => `<a:${tag}><a:srgbClr val="${slides[0].palette.dark}"/></a:${tag}>`));
    }
    addSlideMasters(entries, slides, prototypes, gradientXml, slides[0].palette);
    await embedFonts(entries, path.join(scriptRoot, 'src/theme/fonts'));
    await fs.mkdir(path.dirname(path.resolve(output)), { recursive: true });
    await fs.writeFile(output, zipSync(entries, { level: 6 }));
    console.log(`Bearbeitbare PowerPoint: ${output} (${slides.length} Folien, ${slides.reduce((n, s) => n + s.text.length, 0)} Textfelder, ${slides.reduce((n, s) => n + s.tables.length, 0)} native Tabellen)`);
  } finally {
    await browser?.close();
    if (path.dirname(temporary) === os.tmpdir() && path.basename(temporary).startsWith('ddb-pptx-')) await fs.rm(temporary, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [input, ...args] = process.argv.slice(2);
  const option = name => args[args.indexOf(name) + 1];
  if (!input || !args.includes('--theme')) throw new Error('Verwendung: node scripts/export-pptx.mjs vortrag.md --theme ddb-rot.css [--output vortrag.pptx]');
  await exportPptx(path.resolve(input), path.resolve(args.includes('--output') ? option('--output') : input.replace(/\.md$/, '') + '.pptx'), path.resolve(option('--theme')));
}
