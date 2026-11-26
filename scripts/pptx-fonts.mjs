import fs from 'node:fs/promises';
import path from 'node:path';

const escape = value => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

// Uncompressed EOT 0x00020001 (W3C EOT submission, section 3.2).
// Inter is supplied under OFL, with fsType=0. Embed full fonts, not subsets:
// recipients must also be able to type characters absent from the source deck.
export function makeEot(ttf) {
  const tables = {};
  for (let i = 0; i < ttf.readUInt16BE(4); i++) {
    const p = 12 + i * 16;
    tables[ttf.toString('ascii', p, p + 4)] = ttf.subarray(ttf.readUInt32BE(p + 8), ttf.readUInt32BE(p + 8) + ttf.readUInt32BE(p + 12));
  }
  const os2 = tables['OS/2'], head = tables.head, names = tables.name;
  if (!os2 || !head || !names || os2.readUInt16BE(8) !== 0) throw new Error('Die mitgelieferte Inter-Schrift muss freie Einbettung erlauben.');
  const name = id => {
    for (let i = 0; i < names.readUInt16BE(2); i++) {
      const p = 6 + i * 12;
      if (names.readUInt16BE(p) === 3 && names.readUInt16BE(p + 6) === id && names.readUInt16BE(p + 4) === 0x409) {
        const start = names.readUInt16BE(4) + names.readUInt16BE(p + 10);
        return Buffer.from(names.subarray(start, start + names.readUInt16BE(p + 8))).swap16();
      }
    }
    throw new Error(`Schriftname ${id} fehlt.`);
  };
  const header = Buffer.alloc(80);
  header.writeUInt32LE(ttf.length, 4);
  header.writeUInt32LE(0x00020001, 8);
  os2.copy(header, 16, 32, 42);
  header[26] = 1;
  header[27] = os2.readUInt16BE(62) & 1;
  header.writeUInt32LE(os2.readUInt16BE(4), 28);
  header.writeUInt16LE(0x504c, 34);
  for (let i = 0; i < 4; i++) header.writeUInt32LE(os2.readUInt32BE(42 + i * 4), 36 + i * 4);
  for (let i = 0; i < 2; i++) header.writeUInt32LE(os2.readUInt32BE(78 + i * 4), 52 + i * 4);
  header.writeUInt32LE(head.readUInt32BE(8), 60);
  const strings = [1, 2, 5, 4].flatMap(id => {
    const data = name(id), prefix = Buffer.alloc(4);
    prefix.writeUInt16LE(data.length, 2);
    return [prefix, data];
  });
  const eot = Buffer.concat([header, ...strings, Buffer.alloc(4), ttf]);
  eot.writeUInt32LE(eot.length, 0);
  return eot;
}

export async function embedFonts(entries, directory) {
  const families = {
    Inter: { regular: 'Regular', bold: 'Bold', italic: 'Italic', boldItalic: 'BoldItalic' },
    'Inter Medium': { regular: 'Medium' },
    'Inter SemiBold': { regular: 'SemiBold' },
  };
  let relations = '', fontList = '', index = 0;
  for (const [family, styles] of Object.entries(families)) {
    fontList += `<p:embeddedFont><p:font typeface="${escape(family)}"/>`;
    for (const [style, file] of Object.entries(styles)) {
      const id = `rIdDdbFont${++index}`, target = `fonts/Inter-${file}.fntdata`;
      entries[`ppt/${target}`] = makeEot(await fs.readFile(path.join(directory, `Inter-${file}.ttf`)));
      relations += `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="${target}"/>`;
      fontList += `<p:${style} r:id="${id}"/>`;
    }
    fontList += '</p:embeddedFont>';
  }
  const edit = (file, fn) => { entries[file] = Buffer.from(fn(Buffer.from(entries[file]).toString())); };
  edit('ppt/presentation.xml', xml => xml.replace('<p:presentation ', '<p:presentation embedTrueTypeFonts="1" ')
    .replace(/<p:defaultTextStyle[\s\S]*?<\/p:defaultTextStyle>/, match => `<p:embeddedFontLst>${fontList}</p:embeddedFontLst>${match}`));
  edit('ppt/_rels/presentation.xml.rels', xml => xml.replace('</Relationships>', `${relations}</Relationships>`));
  edit('[Content_Types].xml', xml => xml.replace('</Types>', '<Default Extension="fntdata" ContentType="application/x-fontdata"/></Types>'));
}
