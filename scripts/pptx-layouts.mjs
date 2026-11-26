import { createHash } from 'node:crypto';

const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
const emu = value => Math.round(value * 9525);
const red = 'A5003B', gray = '383838';
const box = (name, type, x, y, w, h, size, extra = {}) => ({ name, type, x, y, w, h, size, ...extra });
const title = (text = 'Titel eingeben') => box(text, 'title', 64, 154, 1152, 78, 46, { bold: true });
const body = (text, x, y, w, h, size = 28, extra = {}) => box(text, 'body', x, y, w, h, size, extra);
const picture = (x, y, w, h) => box('Bild einfügen', 'pic', x, y, w, h, 24);
const credit = (x = 64, y = 610, w = 660, color = gray) => body('Bildnachweis, Lizenz und DDB-Portal-Link', x, y, w, 48, 14, { color });
const basicTitle = () => box('Überschrift eingeben', 'title', 64, 140, 1152, 80, 42, { bold: true });
const basicBody = (text = 'Text eingeben', extra = {}) => body(text, 64, 236, 1152, 416, 28, extra);

// Positions are in CSS pixels, on the same 1280 × 720 canvas as ddb-rot.
// These are authoring layouts with whole text blocks; exported Marp runs keep
// their browser positions. Branding is measured from the supplied theme.
export const ddbLayouts = [
  { key: 'text', name: 'DDB · Basis · Überschrift + Text', slots: [basicTitle(), basicBody()] },
  { key: 'liste', name: 'DDB · Basis · Überschrift + Aufzählung', slots: [basicTitle(), basicBody('Aufzählung eingeben', { list: 'bullet' })] },
  { key: 'nummeriert', name: 'DDB · Basis · Überschrift + nummerierte Liste', slots: [basicTitle(), basicBody('Ersten Punkt eingeben', { list: 'number' })] },
  { key: 'zwei-inhalte', name: 'DDB · Basis · Überschrift + zwei Textspalten', slots: [basicTitle(),
    body('Text links eingeben', 64, 236, 560, 416), body('Text rechts eingeben', 656, 236, 560, 416)] },
  { key: 'zwei-listen', name: 'DDB · Basis · Überschrift + zwei Aufzählungen', slots: [basicTitle(),
    body('Aufzählung links', 64, 236, 560, 416, 28, { list: 'bullet' }), body('Aufzählung rechts', 656, 236, 560, 416, 28, { list: 'bullet' })] },
  { key: 'kompakt', name: 'DDB · Basis · Überschrift + viel Text', slots: [basicTitle(), basicBody('Ausführlichen Text eingeben', { size: 24 })] },
  { key: 'text-bild', photo: true, name: 'DDB · Bilder · Überschrift + Text + Bild', slots: [basicTitle(),
    body('Text eingeben', 64, 236, 560, 416), picture(656, 236, 560, 366), { ...credit(656, 614, 560), h: 38 }] },
  { key: 'bild-text-basis', photo: true, name: 'DDB · Bilder · Überschrift + Bild + Text', slots: [basicTitle(),
    picture(64, 236, 560, 366), body('Text eingeben', 656, 236, 560, 416), { ...credit(64, 614, 560), h: 38 }] },
  { key: 'bild-gross', photo: true, name: 'DDB · Bilder · Überschrift + großes Bild', slots: [basicTitle(),
    picture(64, 236, 1152, 380), { ...credit(64, 628, 1152), h: 24 }] },
  { key: 'diagramm', name: 'DDB · Daten · Überschrift + Diagramm', slots: [basicTitle(),
    box('Diagramm einfügen', 'chart', 64, 236, 1152, 380, 24), body('Quelle und Stand', 64, 630, 1152, 24, 16, { color: gray })] },
  { key: 'titel', name: 'DDB · Titel', slots: [
    box('Titel eingeben', 'title', 64, 170, 740, 260, 88, { bold: true }),
    body('Untertitel oder Anlass', 64, 448, 740, 90), body('Name · Einrichtung · Datum', 64, 556, 740, 96, 18, { color: gray })] },
  { key: 'titel-bild', classes: 'titel', photo: true, name: 'DDB · Titel mit Bild', slots: [
    box('Titel eingeben', 'title', 64, 170, 620, 260, 76, { bold: true }),
    body('Untertitel oder Anlass', 64, 448, 620, 90), body('Name · Einrichtung · Datum', 64, 556, 620, 96, 18),
    picture(736, 148, 480, 496), credit(736, 652, 480)] },
  { key: 'foto-portraet', classes: 'titel foto-portraet', photo: true, name: 'DDB · Porträt', slots: [
    box('Titel eingeben', 'title', 64, 204, 640, 250, 76, { bold: true }),
    body('Einordnung zum Porträt', 64, 480, 590, 140, 25), picture(768, 148, 448, 474), credit(768, 636, 448)] },
  { key: 'inhalt', name: 'DDB · Agenda', slots: [
    box('Darum geht es', 'title', 64, 154, 420, 230, 64, { bold: true }), body('Kurze Einordnung des Themas', 64, 410, 350, 130, 25, { color: gray }),
    ...Array.from({ length: 4 }, (_, i) => body(`Thema ${i + 1}`, 632, 183 + i * 91, 584, 65, 30))] },
  { key: 'ueberblick', name: 'DDB · Überblick', slots: [title(),
    body('Zentrale Aussage', 64, 270, 518, 320, 39, { bold: true }),
    ...Array.from({ length: 3 }, (_, i) => body(`Aspekt ${i + 1} und Erläuterung`, 672, 274 + i * 116, 544, 100, 25))] },
  { key: 'vergleich', name: 'DDB · Zwei Spalten', slots: [title(),
    body('Erste Perspektive', 64, 274, 544, 68, 34, { bold: true, color: red }), body('Inhalt der ersten Spalte', 64, 360, 544, 292, 27),
    body('Zweite Perspektive', 672, 274, 544, 68, 34, { bold: true, color: red }), body('Inhalt der zweiten Spalte', 672, 360, 544, 292, 27)] },
  { key: 'bild-text', photo: true, name: 'DDB · Bild und Text', slots: [title(), picture(64, 250, 660, 350),
    body('Zum Objekt', 792, 250, 424, 100, 36, { bold: true, color: red }), body('Erläuterung zum Bild', 792, 378, 424, 274, 24), credit()] },
  { key: 'abschnitt', name: 'DDB · Kapitel', dark: true, slots: [
    box('Neuer Abschnitt', 'title', 620, 290, 596, 210, 66, { bold: true }), body('Einführung in das Kapitel', 620, 528, 540, 90, 24)] },
  { key: 'kennzahlen', name: 'DDB · Kennzahl', slots: [title(),
    body('66', 64, 250, 590, 264, 224, { bold: true, color: red }), body('Einheit oder Größenordnung', 700, 382, 516, 116, 42, { bold: true, color: red }),
    body('Was diese Zahl bedeutet', 64, 548, 1152, 56, 34, { bold: true }), body('Stand und Quelle mit Link', 64, 618, 1080, 36, 17, { color: gray })] },
  { key: 'fakten', name: 'DDB · Daten · Vier Fakten', slots: [basicTitle(),
    ...Array.from({ length: 4 }, (_, i) => {
      const x = 64 + (i % 2) * 592, y = 236 + Math.floor(i / 2) * 190;
      return [body(`Wert ${i + 1}`, x, y, 560, 102, 82, { bold: true, color: red, topRule: red, ruleInset: 12 }),
        body(`Beschriftung ${i + 1}`, x, y + 106, 560, 64, 26, { lineHeight: 1.2 })];
    }).flat(), body('Quelle, Bezugsgröße und Stand', 64, 610, 1152, 42, 15, { color: gray, lineHeight: 1.4 })] },
  { key: 'prozess', name: 'DDB · Vier Schritte', slots: [title(), body('Kurze Einordnung des Ablaufs', 64, 250, 1080, 60),
    ...Array.from({ length: 4 }, (_, i) => body(`Schritt ${i + 1}`, 64 + i * 296, 366, 264, 70, 28, { bold: true })),
    ...Array.from({ length: 4 }, (_, i) => body('Beschreibung', 64 + i * 296, 452, 264, 200, 24))] },
  { key: 'zitat', name: 'DDB · Zitat', dark: true, slots: [
    box('Zitat eingeben', 'title', 164, 218, 1004, 310, 45, { italic: true }), body('Urheberin oder Urheber · Quelle', 164, 570, 940, 66, 19)] },
  { key: 'tabelle', name: 'DDB · Daten · Überschrift + Tabelle', slots: [basicTitle(), box('Tabelle einfügen', 'tbl', 64, 236, 1152, 380, 24), body('Einordnung oder Quelle', 64, 630, 1152, 24, 16, { color: gray })] },
  { key: 'statement', name: 'DDB · Kernaussage', dark: true, slots: [
    box('Eine klare Aussage', 'title', 64, 264, 1130, 230, 86, { bold: true }), body('Ergänzender Gedanke', 64, 538, 1000, 80, 26)] },
  { key: 'schluss', name: 'DDB · Abschluss', slots: [
    box('Bleiben wir im Gespräch', 'title', 540, 220, 676, 176, 70, { bold: true }), body('Name · Einrichtung · Funktion', 540, 430, 676, 105, 24),
    body('E-Mail oder Webseite', 540, 574, 676, 52, 20, { color: red })] },
  { key: 'quellen', name: 'DDB · Quellen', slots: [title('Quellen und Bildnachweise'), body('Titel, Urheber, Einrichtung, Lizenz und Portal-Link', 64, 248, 1152, 386, 21)] },
  { key: 'vollbild', name: 'DDB · Vollbild · Text unten', dark: true, backgroundPicture: true, photo: true, slots: [
    box('Bildbotschaft', 'title', 64, 388, 1030, 174, 72, { bold: true }), body('Eine kurze Einordnung', 64, 584, 1030, 48, 24), credit(64, 660, 1110, 'FFFFFF')] },
  { key: 'text-oben', classes: 'vollbild text-oben', name: 'DDB · Vollbild · Text oben', dark: true, backgroundPicture: true, photo: true, slots: [
    box('Bildbotschaft', 'title', 64, 160, 760, 185, 68, { bold: true }), body('Eine kurze Einordnung', 64, 370, 1000, 78, 24), credit(64, 650, 1110, 'FFFFFF')] },
  { key: 'leer', name: 'DDB · Leer', slots: [] },
  { key: 'demo', photo: true, name: 'DDB · Bilder · Oberfläche + Erläuterungen', slots: [basicTitle(),
    picture(64, 236, 832, 376),
    ...Array.from({ length: 3 }, (_, i) => body(`Hinweis ${i + 1}: kurz erklären`, 928, 236 + i * 130, 288, 116, 24, { lineHeight: 1.3 })),
    body('Quelle der Ansicht, Link und Stand', 64, 628, 1152, 26, 14, { color: gray, lineHeight: 1.3 })] },
];

// Explicit paired variants preserve legacy layouts and use one shared geometry.
for (const key of ['titel', 'abschnitt', 'statement', 'schluss']) {
  const original = ddbLayouts.find(layout => layout.key === key);
  for (const variant of ['positiv', 'negativ']) {
    const slots = structuredClone(original.slots);
    for (const slot of slots) {
      if (variant === 'negativ') delete slot.color;
      else if (slot.type === 'title') slot.color = red;
    }
    if (key === 'titel') Object.assign(slots[0], { w: 720, size: 82 });
    if (key === 'statement') {
      Object.assign(slots[0], { w: 920, size: 80 });
      slots[1].w = 900;
    }
    ddbLayouts.push({ key: `${key}-${variant}`, classes: `${key} ${variant}`,
      name: `${original.name} · ${variant === 'positiv' ? 'Positiv' : 'Negativ'}`,
      dark: variant === 'negativ', slots });
  }
}

// A rule belongs to its placeholder, so it is created together with new
// content. Static layout lines/numbers would also appear behind older Marp
// slides, whose line breaks and list lengths can differ from this catalogue.
for (const layout of ddbLayouts) {
  if (!/DDB · (Basis|Bilder|Daten) ·/.test(layout.name)) {
    const group = ['titel', 'titel-bild', 'inhalt', 'abschnitt', 'schluss', 'leer'].includes(layout.key) ? 'Struktur'
      : ['foto-portraet', 'bild-text', 'vollbild', 'text-oben'].includes(layout.key) ? 'Bilder' : 'Akzent';
    layout.name = layout.name.replace('DDB · ', `DDB · ${group} · `);
  }
  if (layout.key === 'inhalt') {
    layout.slots.slice(2).forEach((slot, i) => Object.assign(slot, { x: 544, y: 164 + i * 122, w: 672, h: 112, topRule: 'C8C8C8', number: i + 1 }));
  }
  if (layout.key === 'ueberblick') layout.slots.slice(2).forEach(slot => { slot.topRule = 'C8C8C8'; });
  if (layout.key === 'vergleich') [layout.slots[1], layout.slots[3]].forEach(slot => { slot.topRule = red; slot.y -= 20; slot.h += 20; });
  if (layout.key === 'prozess') layout.slots.slice(2, 6).forEach((slot, i) => { slot.topRule = red; slot.number = i + 1; });
  if (layout.key === 'kennzahlen') layout.slots[3].topRule = red;
}

export function layoutKey(data) {
  const classes = data.classes.split(/\s+/);
  for (const key of ['titel', 'abschnitt', 'statement', 'schluss']) {
    for (const variant of ['positiv', 'negativ']) {
      if (classes.includes(key) && classes.includes(variant) && !(key === 'titel' && data.hasPhoto)) return `${key}-${variant}`;
    }
  }
  if (classes.includes('foto-portraet')) return 'foto-portraet';
  if (classes.includes('text-oben') && classes.includes('vollbild')) return 'text-oben';
  if (classes.includes('titel') && data.hasPhoto) return 'titel-bild';
  return ddbLayouts.find(layout => classes.includes(layout.key))?.key || 'leer';
}

export function catalogMarkdown(theme = 'ddb-rot') {
  const blankImage = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="#383838"/></svg>').toString('base64')}`;
  return `---\nmarp: true\ntheme: ${theme}\nsize: 16:9\npaginate: false\nfooter: ''\nheader: ''\n---\n` +
    ddbLayouts.map(layout => `<!-- _class: ${layout.classes || layout.key} -->\n\n# Layout\n${layout.photo ? `\n<p><img src="${blankImage}" alt="Bild"></p>\n` : ''}`).join('\n---\n');
}

const transform = o => `<a:xfrm><a:off x="${emu(o.x)}" y="${emu(o.y)}"/><a:ext cx="${emu(o.w)}" cy="${emu(o.h)}"/></a:xfrm>`;
const geometry = '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>';
const colorFill = (color, alpha = 1) => `<a:solidFill><a:srgbClr val="${color.toUpperCase()}"><a:alpha val="${Math.round(alpha * 100000)}"/></a:srgbClr></a:solidFill>`;
const ns = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const group = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
const rel = (id, type, target) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}" Target="${target}"/>`;
const relations = content => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${content}</Relationships>`;

function listStyle(o, dark, accent = red) {
  const color = o.color || (dark ? 'FFFFFF' : '000000');
  const font = `<a:latin typeface="Inter"/><a:ea typeface="Inter"/><a:cs typeface="Inter"/>`;
  return Array.from({ length: 9 }, (_, level) => {
    const size = o.list ? Math.max(24, o.size - Math.min(level, 2) * 2) : o.size;
    const style = `lang="de-DE" sz="${Math.round(size * 75)}" b="${o.bold ? 1 : 0}" i="${o.italic ? 1 : 0}"`;
    const numbered = o.number || o.list === 'number';
    const hanging = o.number ? 60 : numbered ? 42 : 28;
    const inset = level * 28 + (o.list || o.number ? hanging : 0);
    const bullets = o.list === 'bullet'
      ? `<a:buClr><a:srgbClr val="${accent}"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="${['•', '–', '○'][Math.min(level, 2)]}"/>`
      : numbered ? `<a:buClr><a:srgbClr val="${accent}"/></a:buClr><a:buFont typeface="Inter"/><a:buAutoNum type="${['arabicPeriod', 'alphaLcParenR', 'romanLcPeriod'][Math.min(level, 2)]}" startAt="${o.number || 1}"/>` : '<a:buNone/>';
    return `<a:lvl${level + 1}pPr algn="l" marL="${emu(inset)}" indent="${o.list || o.number ? -emu(hanging) : 0}">` +
      `<a:lnSpc><a:spcPct val="${Math.round((o.lineHeight || (o.bold ? 1.08 : 1.3)) * 100000)}"/></a:lnSpc>` +
      `<a:spcAft><a:spcPts val="${o.type === 'title' ? 0 : 900}"/></a:spcAft>${bullets}` +
      `<a:defRPr ${style}>${colorFill(color)}${font}</a:defRPr></a:lvl${level + 1}pPr>`;
  }).join('');
}

function textShape(o, id, dark, idx, accent) {
  const ph = idx === undefined ? '' : `<p:ph type="${o.type}" idx="${idx}"/>`;
  // Native picture, table and chart placeholders receive Office insertion UI.
  const fill = o.type === 'pic' ? colorFill('F4F4F4') : '<a:noFill/>';
  const text = o.name || o.text;
  const topRule = '<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="21600" h="21600" fill="none"><a:moveTo><a:pt x="0" y="0"/></a:moveTo><a:lnTo><a:pt x="21600" y="0"/></a:lnTo></a:path></a:pathLst></a:custGeom>';
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${esc(text)}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr>${ph}</p:nvPr></p:nvSpPr>` +
    `<p:spPr>${transform(o)}${o.topRule ? topRule : geometry}${fill}<a:ln w="${emu(o.topRule ? 2 : 0)}">${o.topRule ? colorFill(o.topRule) : '<a:noFill/>'}</a:ln></p:spPr>` +
    `<p:txBody><a:bodyPr wrap="square" lIns="0" tIns="${emu(o.topRule ? (o.ruleInset ?? 20) : 0)}" rIns="0" bIns="0" anchor="t"><a:normAutofit/></a:bodyPr>` +
    `<a:lstStyle>${listStyle(o, dark, accent)}</a:lstStyle>` +
    `<a:p><a:pPr lvl="0"/><a:r><a:rPr lang="de-DE"/><a:t>${esc(text)}</a:t></a:r><a:endParaRPr lang="de-DE"/></a:p></p:txBody></p:sp>`;
}

/** Add one real master and named native layouts to the PPTX package. */
export function addSlideMasters(entries, slides, prototypes, gradientXml, palette = { dark: red, light: 'EC0A3C' }) {
  const read = name => Buffer.from(entries[name]).toString();
  const put = (name, value) => { entries[name] = Buffer.from(value); };
  const media = new Map(Object.keys(entries).filter(n => n.startsWith('ppt/media/')).map(n => [createHash('sha256').update(entries[n]).digest('hex'), n]));
  function imageTarget(data) {
    const bytes = Buffer.from(data.split(',')[1], 'base64'), digest = createHash('sha256').update(bytes).digest('hex');
    if (!media.has(digest)) {
      const name = `ppt/media/ddb-master-${digest.slice(0, 16)}.png`;
      entries[name] = bytes; media.set(digest, name);
    }
    return '../media/' + media.get(digest).split('/').at(-1);
  }
  function decoration(o, id, links) {
    if (o.type === 'image') {
      const rid = `rIdDdbImage${id}`;
      links.push(rel(rid, 'image', imageTarget(o.data)));
      return `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${o.role === 'logo' ? 'DDB-Markenlogo' : 'DDB-Signet'}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>` +
        `<p:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${transform(o)}${geometry}</p:spPr></p:pic>`;
    }
    return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="DDB-Gestaltung ${id}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>` +
      `<p:spPr>${transform(o)}${geometry}${o.type === 'gradient' ? gradientXml(o) : colorFill(o.color, o.alpha)}<a:ln><a:noFill/></a:ln></p:spPr></p:sp>`;
  }
  let master = read('ppt/slideMasters/slideMaster1.xml');
  const masterLinks = [], brand = prototypes[0].objects.find(o => o.role === 'logo');
  master = master.replace(/<p:cSld(?:\s[^>]*)?>/, '<p:cSld name="DDB · Online-Styleguide">')
    .replace('</p:spTree>', `${decoration(brand, 900, masterLinks)}</p:spTree>`);
  // Remove the generic layout and replace its master references and overrides.
  for (const key of Object.keys(entries)) if (/^ppt\/slideLayouts\//.test(key)) delete entries[key];
  let contentTypes = read('[Content_Types].xml').replace(/<Override\b[^>]*PartName="\/ppt\/slideLayouts\/[^"]+"[^>]*\/?\s*>/g, '');
  const layoutIds = [];
  for (const [i, layout] of ddbLayouts.entries()) {
    const prototype = prototypes[i], links = [rel('rIdMaster', 'slideMaster', '../slideMasters/slideMaster1.xml')];
    let id = 2, shapes = '';
    // The shared master supplies the colored logo. Dark layouts hide that
    // master decoration and supply the white logo at exactly the same bounds.
    const shared = prototype.objects.filter(o => o.role === 'background' && !(o.type === 'rect' && o.x === 0 && o.y === 0 && o.w === 1280 && o.h === 720));
    for (const object of shared) shapes += decoration(object, id++, links);
    if (layout.backgroundPicture) {
      for (const object of prototype.objects.filter(o => o.type === 'gradient' && o.role !== 'background')) shapes += decoration(object, id++, links);
    }
    if (layout.dark) shapes += decoration(prototype.objects.find(o => o.role === 'logo'), id++, links);
    for (const [n, slot] of layout.slots.entries()) shapes += textShape({ ...slot, color: slot.color === red ? palette.dark : slot.color, topRule: slot.topRule === red ? palette.dark : slot.topRule }, id++, layout.dark, n + 1, palette.dark);
    const background = prototype.objects.find(o => o.role === 'background' && o.type === 'rect')?.color || 'FFFFFF';
    const number = i + 1;
    put(`ppt/slideLayouts/slideLayout${number}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<p:sldLayout ${ns} type="cust" preserve="1" showMasterSp="${layout.dark ? 0 : 1}"><p:cSld name="${esc(layout.name)}">` +
      `<p:bg><p:bgPr>${colorFill(background)}<a:effectLst/></p:bgPr></p:bg><p:spTree>${group}${shapes}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`);
    put(`ppt/slideLayouts/_rels/slideLayout${number}.xml.rels`, relations(links.join('')));
    layoutIds.push(`<p:sldLayoutId id="${2147483649 + i}" r:id="rIdDdbLayout${number}"/>`);
    masterLinks.push(rel(`rIdDdbLayout${number}`, 'slideLayout', `../slideLayouts/slideLayout${number}.xml`));
    contentTypes = contentTypes.replace('</Types>', `<Override PartName="/ppt/slideLayouts/slideLayout${number}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/></Types>`);
  }
  master = master.replace(/<p:sldLayoutIdLst>[\s\S]*?<\/p:sldLayoutIdLst>/, `<p:sldLayoutIdLst>${layoutIds.join('')}</p:sldLayoutIdLst>`);
  master = master.replace(/<p:txStyles>[\s\S]*?<\/p:txStyles>/,
    `<p:txStyles><p:titleStyle>${listStyle(basicTitle(), false, palette.dark)}</p:titleStyle>` +
    `<p:bodyStyle>${listStyle(basicBody('', { list: 'bullet' }), false, palette.dark)}</p:bodyStyle>` +
    `<p:otherStyle>${listStyle(basicBody(), false, palette.dark)}</p:otherStyle></p:txStyles>`);
  put('ppt/slideMasters/slideMaster1.xml', master);
  put('ppt/slideMasters/_rels/slideMaster1.xml.rels', read('ppt/slideMasters/_rels/slideMaster1.xml.rels')
    .replace(/<Relationship\b[^>]*Type="[^"]*\/slideLayout"[^>]*\/?\s*>/g, '')
    .replace('</Relationships>', masterLinks.join('') + '</Relationships>'));
  put('[Content_Types].xml', contentTypes);
  // Existing Marp content keeps its exact coordinates. Only repeated section
  // branding moves to master/layout. Full-bleed photos keep their foreground
  // logo because slide pictures otherwise cover inherited master artwork.
  for (const [i, data] of slides.entries()) {
    const key = layoutKey(data), layoutIndex = ddbLayouts.findIndex(layout => layout.key === key);
    const file = `ppt/slides/slide${i + 1}.xml`;
    const removed = new Set(data.objects.flatMap((o, n) => o.role === 'background' || (o.role === 'logo' && !ddbLayouts[layoutIndex].backgroundPicture) ? [`DDB-${o.type}-${n}`] : []));
    put(file, read(file).replace(/<p:(sp|pic)>[\s\S]*?<\/p:\1>/g, element => removed.has(element.match(/<p:cNvPr\b[^>]*name="([^"]*)"/)?.[1]) ? '' : element));
    const relationsPath = `ppt/slides/_rels/slide${i + 1}.xml.rels`;
    put(relationsPath, read(relationsPath).replace(/(<Relationship\b[^>]*Type="[^"]*\/slideLayout"[^>]*Target=")[^"]+/, `$1../slideLayouts/slideLayout${layoutIndex + 1}.xml`));
  }
  // Native tables/charts inserted later use DDB theme colors as well.
  for (const file of Object.keys(entries).filter(n => /^ppt\/theme\/theme\d+\.xml$/.test(n))) {
    let xml = read(file).replace(/<a:clrScheme name="[^"]*"/, '<a:clrScheme name="DDB"');
    for (const [name, color] of Object.entries({ accent1: palette.dark, accent2: palette.light, accent3: gray, accent4: 'C8C8C8', accent5: '777777', accent6: 'F4F4F4', hlink: palette.dark, folHlink: palette.dark })) {
      xml = xml.replace(new RegExp(`<a:${name}>[\\s\\S]*?</a:${name}>`), `<a:${name}><a:srgbClr val="${color}"/></a:${name}>`);
    }
    put(file, xml);
  }
}
