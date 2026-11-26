import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { unzipSync } from 'fflate';
import { examples, media, reportFiles } from '../scripts/catalog.mjs';
import { root } from '../scripts/resources.mjs';

// IPTC contact fields occur both as XMP attributes and as child elements.
function contactFields(bytes) {
  const xml = bytes.toString('latin1');
  const fields = new Set();
  for (const [packet] of xml.matchAll(/<(?:[\w.-]+:)?xmpmeta\b[\s\S]*?<\/(?:[\w.-]+:)?xmpmeta\s*>/g)) {
    for (const m of packet.matchAll(/\b(CiAdr(?:Extadr|City|Region|Pcode|Ctry)|CiTelWork|CiEmailWork|CiUrlWork)\b(?:\s*=\s*(?:"([^"]*)"|'([^']*)')|\s*>([\s\S]*?)<\/(?:[\w.-]+:)?\1\s*>)/g)) {
      if ((m[2] ?? m[3] ?? m[4]).replace(/<[^>]*>/g, '').trim()) fields.add(m[1]);
    }
  }
  return [...fields];
}

function check(bytes, name) {
  // Output field names only. Contact details must never appear in the CI log.
  assert.deepEqual(contactFields(bytes), [], `IPTC-Kontaktfelder in ${name}`);
}

test('Kontaktprüfung erkennt XMP-Attribute und -Elemente mit ausgefüllten Kontaktfeldern', () => {
  const xml = `<x:xmpmeta><rdf:Description iptc:CiEmailWork="test@example.org" dc:creator="Beispiel">
    <iptc:CiTelWork>12345</iptc:CiTelWork><iptc:CiAdrCity></iptc:CiAdrCity>
    <dc:rights>CC BY 4.0</dc:rights></rdf:Description></x:xmpmeta>`;
  assert.deepEqual(contactFields(Buffer.from(xml)), ['CiEmailWork', 'CiTelWork']);
});

test('Öffentliche JPEGs und ihre Kopien in PDF und PowerPoint enthalten keine IPTC-Kontaktdaten', async () => {
  const files = [
    ...media.filter(name => /\.jpe?g$/i.test(name)).map(name => 'examples/assets/' + name),
    ...examples.flatMap(({ source }) => [source.replace(/\.md$/, '.pdf'), source.replace(/\.md$/, '.pptx')]),
    ...reportFiles.filter(name => /\.(?:pdf|pptx)$/i.test(name)).map(name => 'examples/wochenbericht/' + name),
  ];
  for (const name of files) {
    const bytes = await fs.readFile(path.join(root, name));
    if (name.endsWith('.pptx')) {
      const images = unzipSync(bytes, { filter: entry => /^ppt\/media\/.*\.jpe?g$/i.test(entry.name) });
      for (const [part, image] of Object.entries(images)) check(Buffer.from(image), name + '!' + part);
    } else {
      // The PDF exporter embeds JPEG streams including their XMP packets.
      check(bytes, name);
    }
  }
});
