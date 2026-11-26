import fs from 'node:fs/promises';
import { unzipSync, zipSync } from 'fflate';

/** Make an actual Office template: one empty layout slide, all DDB masters/fonts. */
export async function writePowerPointTemplate(source, destination, { title = 'DDB-Präsentationsvorlage' } = {}) {
  const entries = unzipSync(await fs.readFile(source));
  const read = name => Buffer.from(entries[name]).toString('utf8');
  const put = (name, value) => { entries[name] = Buffer.from(value); };
  const layoutFile = Object.keys(entries).find(name => /^ppt\/slideLayouts\/slideLayout\d+\.xml$/.test(name)
    && read(name).includes('DDB · Basis · Überschrift + Text'));
  if (!layoutFile) throw new Error('DDB-Textlayout fehlt für die PowerPoint-Vorlage.');
  const layout = read(layoutFile);
  const tree = layout.match(/<p:spTree>([\s\S]*?)<\/p:spTree>/)?.[1];
  if (!tree || !tree.includes('<p:ph ')) throw new Error('Textlayout hat keine nativen Platzhalter.');
  // Leave native placeholders empty. Their appearance and insertion prompts
  // come from the linked layout when a new presentation is created in Office.
  const emptyTree = tree.replace(/<p:txBody>[\s\S]*?<\/p:txBody>/g,
    '<p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="de-DE"/></a:p></p:txBody>');
  const ns = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  for (const name of Object.keys(entries)) {
    if (/^ppt\/(slides|notesSlides|notesMasters)\//.test(name)) delete entries[name];
  }
  put('ppt/slides/slide1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld ${ns}><p:cSld><p:spTree>${emptyTree}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`);
  put('ppt/slides/_rels/slide1.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdLayout" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/${layoutFile.split('/').at(-1)}"/></Relationships>`);
  put('ppt/presentation.xml', read('ppt/presentation.xml')
    .replace(/<p:sldIdLst>[\s\S]*?<\/p:sldIdLst>/, '<p:sldIdLst><p:sldId id="256" r:id="rIdDdbTemplate"/></p:sldIdLst>')
    .replace(/<p:notesMasterIdLst>[\s\S]*?<\/p:notesMasterIdLst>/, ''));
  put('ppt/_rels/presentation.xml.rels', read('ppt/_rels/presentation.xml.rels')
    .replace(/<Relationship\b[^>]*Type="[^"]*\/(?:slide|notesMaster)"[^>]*\/>/g, '')
    .replace('</Relationships>', '<Relationship Id="rIdDdbTemplate" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/></Relationships>'));
  put('[Content_Types].xml', read('[Content_Types].xml')
    .replace('presentationml.presentation.main+xml', 'presentationml.template.main+xml')
    .replace(/<Override\b[^>]*PartName="\/ppt\/(?:slides|notesSlides|notesMasters)\/[^>]*\/>/g, '')
    .replace('</Types>', '<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/></Types>'));
  put('docProps/app.xml', read('docProps/app.xml').replace(/<Slides>\d+<\/Slides>/, '<Slides>1</Slides>').replace(/<Notes>\d+<\/Notes>/, '<Notes>0</Notes>'));
  const safeTitle = title.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
  put('docProps/core.xml', read('docProps/core.xml').replace(/<dc:title>[\s\S]*?<\/dc:title>/, `<dc:title>${safeTitle}</dc:title>`));
  const options = { mtime: new Date(2026, 0, 1, 0, 0, 0) };
  await fs.writeFile(destination, zipSync(Object.fromEntries(Object.entries(entries).map(([name, bytes]) => [name, [bytes, options]])), { level: 6 }));
}
