import test from 'node:test';
import assert from 'node:assert/strict';
import { search, queryIndex, main, record, media, download, objectId } from '../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/scripts/ddb.mjs';

const id = 'CRHMM44XWLG7ZNH55BQ5GSAHTYLXJ7Z4';
const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
const json = value => new Response(JSON.stringify(value), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
const image = () => new Response(jpg, { headers: { 'Content-Type': 'image/jpeg' } });
function sequence(steps) {
  const calls = [];
  const fetcher = async (url, options) => {
    calls.push(String(url));
    assert.equal(options.headers.Authorization, undefined);
    assert.equal(options.method, undefined);
    const next = steps[calls.length - 1];
    assert.ok(next, `Unerwarteter weiterer Abruf: ${url}`);
    return typeof next === 'function' ? next(url, options) : next;
  };
  return { calls, fetcher };
}

test('Suche kodiert Begriffe als Parameter und liefert Portalnachweise', async () => {
  const { fetcher, calls } = sequence([json({ response: { numFound: 1, start: 0, docs: [{ id, title: ['Originaltitel'], label: ['Andere Suchanzeige'], provider: 'Museum' }] } })]);
  const result = await search('Blüten & Berlin?', { fetcher });
  const url = new URL(calls[0]);
  assert.equal(url.searchParams.get('q'), 'Blüten & Berlin?');
  assert.ok(url.searchParams.get('fl').split(',').includes('title'));
  assert.equal(result.items[0].portalUrl, `https://www.deutsche-digitale-bibliothek.de/item/${id}`);
  assert.deepEqual(result.items[0].title, ['Originaltitel']);
  assert.deepEqual(result.items[0].label, ['Andere Suchanzeige']);
  assert.deepEqual(result.items[0].institutions, ['Museum']);
});

test('Suche erhält Titelwerte getrennt und ersetzt fehlende Originaltitel nicht durch label', async () => {
  const titles = ['Fineline-Painting: Kampfszene', 'Fineline-Painting: KampfszeneFineline Painting: battle scene'];
  const docs = [
    { id, title: titles, label: [titles[1]] },
    { id, title: 'Historischer Titel : unverändert', label: ['Suchanzeige'] },
    { id, label: ['Kein belegter Originaltitel'] },
  ];
  const { fetcher } = sequence([json({ response: { numFound: docs.length, start: 0, docs } })]);
  const result = await search('Titel', { fetcher });
  assert.deepEqual(result.items.map(item => item.title), [titles, docs[1].title, null]);
  assert.deepEqual(result.items[2].label, docs[2].label);
});

test('Indexabfragen erhalten fremde ID-Typen und mehrwertige Felder ohne erfundene Objektlinks', async () => {
  const fixtures = [
    ['newspaper', { id: '2766923-3', title: ['Zeitung', 'Früherer Titel'] }],
    ['newspaper-issues', { id: `${id}-ocr_1_DDB_FULLTEXT`, pagenumber: 1 }],
    ['organization', { id: 'http://d-nb.info/gnd/1000000-0', preferredName: 'Einrichtung' }],
    ['person', { id: 'http://d-nb.info/gnd/118588443', preferredName: 'Emmy Noether' }],
    ['nodes', { id, parent: '2Q37XY5KXJNJE5MV6SWP3UKKZ6RSBLK5', position: '-1', aggregationEntity: false }],
  ];
  for (const [index, doc] of fixtures) {
    const { fetcher, calls } = sequence([json({ response: { numFound: 1, start: 0, docs: [doc] } })]);
    const result = await queryIndex(index, '*:*', { fetcher });
    assert.deepEqual(result.response.docs, [doc]);
    assert.equal(new URL(calls[0]).pathname, `/2/search/index/${index}/select`);
    assert.equal(result.requestUrl, calls[0]);
    assert.ok(Number.isFinite(Date.parse(result.retrievedAt)));
  }
});

test('Zählabfragen erhalten Filter, Genauigkeit und Teilantwort-Hinweise', async () => {
  const response = { numFound: 42, numFoundExact: false, start: 0, docs: [] };
  const responseHeader = { status: 0, partialResults: true };
  const { fetcher, calls } = sequence([json({ response, responseHeader })]);
  const filters = ['type:issue', 'paper_title:"Blüten & Berlin?"'];
  const result = await queryIndex('newspaper-issues', '*:*', { rows: 0, fq: filters, fields: 'id,zdb_id', sort: 'id asc', fetcher });
  const url = new URL(calls[0]);
  assert.deepEqual(url.searchParams.getAll('fq'), filters);
  assert.equal(url.searchParams.get('rows'), '0');
  assert.equal(url.searchParams.get('fl'), 'id,zdb_id');
  assert.equal(url.searchParams.get('sort'), 'id asc');
  assert.deepEqual(result.response, response);
  assert.deepEqual(result.responseHeader, responseHeader);
});

test('Ungültige Indizes und Abfrageoptionen scheitern vor dem Netzwerkabruf', async () => {
  const { fetcher, calls } = sequence([]);
  for (const index of ['unknown', '../search', 'constructor', '__proto__']) {
    await assert.rejects(queryIndex(index, '*:*', { fetcher }), /Unbekannter Suchindex/);
  }
  for (const options of [{ rows: -1 }, { rows: 51 }, { start: 0.5 }, { fq: [''] }, { fields: '' }, { sort: 1 }]) {
    await assert.rejects(queryIndex('search', '*:*', { ...options, fetcher }));
  }
  await assert.rejects(queryIndex('search', ' ', { fetcher }), /Suchabfrage/);
  assert.equal(calls.length, 0);
});

test('CLI übernimmt wiederholte Filter und lehnt doppelte Einzeloptionen ab', async t => {
  const { fetcher, calls } = sequence([json({ response: { numFound: 1, start: 0, docs: [] } })]);
  t.mock.method(globalThis, 'fetch', fetcher);
  const result = await main(['query', 'newspaper', '*:*', '--fq', 'hasLoadedIssues:true', '--fq', 'hasFulltext:true', '--rows', '0']);
  assert.deepEqual(result.filters, ['hasLoadedIssues:true', 'hasFulltext:true']);
  assert.equal(new URL(calls[0]).searchParams.get('rows'), '0');
  await assert.rejects(main(['query', 'newspaper', '*:*', '--rows', '1', '--rows', '2']), /doppelte/);
  await assert.rejects(main(['query', 'newspaper']), /Suchabfrage/);
  assert.equal(calls.length, 1);
});

test('Indexabfragen geben fehlerhafte oder fremde Antworten nicht als Treffer aus', async () => {
  for (const response of [json({ response: { docs: {} } }), new Response('<html>Login</html>', { headers: { 'Content-Type': 'text/html' } }), new Response('', { status: 429 })]) {
    const { fetcher, calls } = sequence([response]);
    await assert.rejects(queryIndex('person', '*:*', { fetcher }));
    assert.equal(calls.length, 1);
  }
});

test('Medienliste akzeptiert Einzelobjekt und fehlende Medien', async () => {
  const { fetcher } = sequence([json({ binary: { ref: 'a', kind: 'InC', mimetype: 'image/jpeg' } }), json({})]);
  assert.equal((await media(`https://www.deutsche-digitale-bibliothek.de/item/${id}?x=1`, { fetcher })).media[0].kind, 'InC');
  assert.deepEqual((await media(id, { fetcher })).media, []);
  assert.throws(() => objectId(`https://example.com/item/${id}`));
});

test('Record-CLI liest Ansicht und Medienmetadaten ohne Bildabruf oder Zugriff auf Partnerlinks', async t => {
  const institutionUrl = 'https://archiv.example/';
  const providerRecordUrl = 'https://archiv.example/objekt/42';
  const display = { usage: 'display', field: [
    { name: 'Signatur', value: [{ content: 'Bestand A / 42' }] },
    { name: 'Benutzungsbedingungen', value: [{ content: 'Einsicht auf Anfrage', resource: 'https://archiv.example/benutzung' }] },
    { name: 'Verknüpftes Objekt', value: [{ content: 'Findbuch', resource: 'https://archiv.example/findbuch' }] },
  ] };
  const second = { usage: 'display', field: [{ name: 'Urheber', value: [{ content: 'Person (Fotografie)' }] }] };
  const viewers = { viewer: [{ url: 'https://archiv.example/viewer/42' }] };
  const view = { item: {
    title: 'Anzeige des Archivs', origin: providerRecordUrl,
    institution: { id: 'institutions-id', name: 'Stadtarchiv', url: institutionUrl },
    fields: [display, { usage: 'index', field: [{ name: 'index_label' }] }, second], viewers,
  } };
  const binary = { ref: 'preview', mimetype: 'image/jpeg', name: 'Titel des Mediums', kind: 'InC', name2: 'Bildnachweis Beispielarchiv' };
  const { fetcher, calls } = sequence([json(view), json({ binary })]);
  t.mock.method(globalThis, 'fetch', fetcher);
  const result = await main(['record', `http://archivportal-d.de/item/${id}?query=Signatur#seite`]);
  const api = `https://api.deutsche-digitale-bibliothek.de/2/items/${id}`;
  assert.deepEqual(calls, [`${api}/view`, `${api}/binaries`]);
  assert.equal(result.objectId, id);
  assert.equal(result.portalUrl, `https://www.deutsche-digitale-bibliothek.de/item/${id}`);
  assert.equal(result.viewUrl, calls[0]);
  assert.equal(result.binariesUrl, calls[1]);
  assert.ok(Number.isFinite(Date.parse(result.retrievedAt)));
  assert.equal(result.viewTitle, view.item.title);
  assert.equal(Object.hasOwn(result, 'title'), false);
  assert.equal(result.institution, 'Stadtarchiv');
  assert.equal(result.institutionUrl, institutionUrl);
  assert.equal(result.providerRecordUrl, providerRecordUrl);
  assert.deepEqual(result.displayFields, [display, second]);
  assert.deepEqual(result.viewers, viewers);
  assert.deepEqual(result.media, [binary]);
});

test('Fehlende optionale Angaben und eine gültig leere Medienliste bleiben in der Auskunft sichtbar', async () => {
  for (const [item, binaries] of [[{}, { binary: null }], [{ origin: '' }, { binary: [] }], [{ origin: 'Lokale Kennung' }, {}]]) {
    const { fetcher } = sequence([json({ item }), json(binaries)]);
    const result = await record(id, { fetcher });
    assert.equal(result.viewTitle, null);
    assert.equal(result.institution, null);
    assert.equal(result.institutionUrl, null);
    assert.equal(result.providerRecordUrl, null);
    assert.deepEqual(result.displayFields, []);
    assert.equal(result.viewers, null);
    assert.deepEqual(result.media, []);
  }
});

test('Fehlerhafte Antworten auf Ansicht und Medienabfrage werden nicht als leere Auskunft ausgegeben', async () => {
  for (const body of [null, { item: [] }, { item: { institution: 'fehlerhaft' } }, { item: { fields: 'fehlerhaft' } }]) {
    const { fetcher, calls } = sequence([json(body)]);
    await assert.rejects(record(id, { fetcher }), /DDB: .*\/view/);
    assert.equal(calls.length, 1);
  }
  const missingView = sequence([new Response('', { status: 404 })]);
  await assert.rejects(record(id, missingView), /HTTP 404: .*\/view/);
  const badResponses = [
    [json({ error: 'Kein Mediennachweis' }), /Medienliste/],
    [json([]), /Medienliste/],
    [json({ binary: [{ ref: 'ok' }, { mimetype: 'image/jpeg' }] }), /Medieneintrag/],
    [new Response('', { status: 503 }), /HTTP 503/],
    [new Response('<html>Fehler</html>', { headers: { 'Content-Type': 'text/html' } }), /Kein JSON/],
  ];
  for (const [response, expected] of badResponses) {
    const { fetcher, calls } = sequence([json({ item: { fields: [] } }), response]);
    await assert.rejects(record(id, { fetcher }), expected);
    assert.equal(calls.length, 2);
  }
});

test('DDB- und Archivportal-Objektlinks werden auf die Kennung beschränkt, andere Seitentypen werden abgewiesen', async () => {
  assert.equal(objectId(id), id);
  for (const host of ['deutsche-digitale-bibliothek.de', 'archivportal-d.de']) {
    for (const protocol of ['http', 'https']) {
      for (const prefix of ['', 'www.']) {
        assert.equal(objectId(`${protocol}://${prefix}${host}/item/${id}/?x=1#seite`), id);
      }
    }
  }
  const { fetcher, calls } = sequence([]);
  const invalid = [
    `https://www.deutsche-digitale-bibliothek.de/newspaper/item/${id}`,
    `https://www.archivportal-d.de/newspaper/${id}`,
    `http://archivportal-d.de.example.org/item/${id}`,
    `https://example.org@archivportal-d.de/item/${id}`,
    `https://archivportal-d.de:8000/item/${id}`,
    `ftp://archivportal-d.de/item/${id}`,
    `https://archivportal-d.de/item/${id}/weitere-seite`,
    'ungültige Kennung',
  ];
  for (const input of invalid) await assert.rejects(record(input, { fetcher }));
  assert.deepEqual(calls, []);
});

test('Bildreferenz wird als ein Pfadsegment kodiert; Rechte bleiben unverändert', async () => {
  const item = { ref: 'abc/ä?x#z', mimetype: 'image/jpeg', kind: 'http://rightsstatements.org/vocab/InC/1.0/' };
  const { fetcher, calls } = sequence([json({ binary: item }), image()]);
  const result = await download(id, { ref: item.ref, size: '!800,600', fetcher });
  assert.ok(calls[1].includes('/abc%2F%C3%A4%3Fx%23z/full/!800,600/'));
  assert.equal(result.mediaMetadata.kind, item.kind);
  assert.deepEqual(result.bytes, jpg);
});

test('404 löst ein ausgewähltes Medium genau einmal anhand seiner Metadaten neu auf', async () => {
  const previous = { ref: 'alt', mimetype: 'image/jpeg', local_pathname: 'https://museum.example/bild', name: 'Motiv' };
  const next = { ...previous, ref: 'neu' };
  const { fetcher, calls } = sequence([json({ binary: previous }), new Response('', { status: 404 }), json({ binary: [next] }), image()]);
  const result = await download(id, { ref: 'alt', fetcher });
  assert.equal(result.mediaRef, 'neu');
  assert.ok(calls[3].includes('/neu/full/max/'));
  assert.equal(calls.length, 4);
});

test('Mehrdeutige Neuzuordnung ersetzt ein ausgewähltes Bild nicht stillschweigend', async () => {
  const item = { ref: 'alt', mimetype: 'image/jpeg', local_pathname: 'gleich' };
  const { fetcher, calls } = sequence([json({ binary: item }), new Response('', { status: 404 }), json({ binary: [{ ...item, ref: 'a' }, { ...item, ref: 'b' }] })]);
  await assert.rejects(download(id, { fetcher }), /nicht eindeutig wiedergefunden/);
  assert.equal(calls.length, 3);
});

test('Wiederholter 404 stoppt nach dem zweiten Medienabruf', async () => {
  const item = { ref: 'gleich', mimetype: 'image/jpeg' };
  const { fetcher, calls } = sequence([json({ binary: item }), new Response('', { status: 404 }), json({ binary: item }), new Response('', { status: 404 })]);
  await assert.rejects(download(id, { fetcher }), /HTTP 404/);
  assert.equal(calls.length, 4);
});

test('Mehrere Medien erlauben eine ausdrückliche Auswahl einschließlich 3D', async () => {
  const items = [{ ref: 'bild1', mimetype: 'image/jpeg' }, { ref: 'bild2', mimetype: 'image/jpeg' }, { ref: 'modell', mimetype: 'model/gltf-binary' }];
  const first = sequence([json({ binary: items })]);
  await assert.rejects(download(id, { fetcher: first.fetcher }), /--ref/);
  const { fetcher, calls } = sequence([json({ binary: items }), new Response('glTF', { headers: { 'Content-Type': 'model/gltf-binary' } })]);
  const result = await download(id, { ref: 'modell', fetcher });
  assert.equal(result.mimeType, 'model/gltf-binary');
  assert.equal(calls[1], 'https://api.deutsche-digitale-bibliothek.de/binary/modell');
});

test('Fehlender MIME-Typ wird über IIIF-Info und gegebenenfalls Binärendpunkt geklärt', async () => {
  const imageFlow = sequence([json({ binary: { ref: 'bild' } }), json({ width: 100, height: 80 }), image()]);
  assert.equal((await download(id, { fetcher: imageFlow.fetcher })).mimeType, 'image/jpeg');
  assert.ok(imageFlow.calls[1].endsWith('/bild/info.json'));
  const binaryFlow = sequence([json({ binary: { ref: 'datei' } }), new Response('', { status: 404 }), new Response('%PDF', { headers: { 'Content-Type': 'application/pdf' } })]);
  assert.equal((await download(id, { fetcher: binaryFlow.fetcher })).mimeType, 'application/pdf');
});

test('HTTP-Fehler, falsche Medientypen und beschädigte JPEGs werden nicht als Bilder ausgegeben', async () => {
  const item = { ref: 'a', mimetype: 'image/jpeg' };
  for (const response of [new Response('Fehler', { status: 403 }), new Response('<html>Fehler</html>', { headers: { 'Content-Type': 'text/html' } }), new Response('kein JPEG', { headers: { 'Content-Type': 'image/jpeg' } })]) {
    const { fetcher, calls } = sequence([json({ binary: item }), response]);
    await assert.rejects(download(id, { fetcher }));
    assert.equal(calls.length, 2);
  }
});
