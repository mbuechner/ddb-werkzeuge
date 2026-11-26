import test from 'node:test';
import assert from 'node:assert/strict';
import { entityFacts, newspaperPlaces } from '../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/scripts/newspaper-places.mjs';

const now = () => new Date('2026-11-24T09:00:00Z');
const gnd = id => 'https://d-nb.info/gnd/' + id;
const factsUrl = id => 'https://hub.culturegraph.org/entityfacts/' + id;
const titleUrl = id => 'https://www.deutsche-digitale-bibliothek.de/newspaper/' + id;
const refA = '4070734-9';
const refB = '4003660-1';

function place(id, geometry) {
  return {
    '@id': gnd(id), '@type': 'place', preferredName: 'Neustadt',
    ...(geometry ? { location: { type: 'Feature', geometry } } : {}),
  };
}

function fixture(titles, entities) {
  const calls = [];
  const fetcher = async href => {
    const url = new URL(href);
    calls.push(url);
    if (url.host === 'api.deutsche-digitale-bibliothek.de') {
      assert.equal(url.pathname, '/2/search/index/newspaper/select');
      assert.ok(url.searchParams.getAll('fq').includes('hasLoadedIssues:true'));
      const docs = titles.filter(t => url.searchParams.get('q').includes(t.id));
      return Response.json({
        responseHeader: { status: 0 },
        response: { numFound: docs.length, numFoundExact: true, start: 0, docs },
      });
    }
    assert.equal(url.origin, 'https://hub.culturegraph.org');
    const data = entities.get(url.pathname.split('/').at(-1));
    if (typeof data === 'number') return new Response(null, { status: data });
    return data ? Response.json(data) : new Response(null, { status: 404 });
  };
  return { fetcher, calls };
}

test('Titel, Titel-Ort-Paare, Normorte und Koordinaten bleiben eigenständige Zähleinheiten', async () => {
  const paper = {
    id: '1000172-4', title: ['Erster Originaltitel'], location: ['Alt-Neustadt'],
    locationUri: [gnd(refA).replace('https:', 'http:'), gnd(refB), gnd(refA)], hasFulltext: false,
  };
  const other = { id: '1000830-5', title: 'Zweiter Originaltitel', location: 'Neustadt', locationUri: gnd(refA) };
  const point = { type: 'Point', coordinates: ['0', '51.25'] };
  const entities = new Map([[refA, place(refA, point)], [refB, place(refB, point)]]);
  const { calls, fetcher } = fixture([paper, other], entities);
  const result = await newspaperPlaces([paper.id, other.id, paper.id, '1060761-4'], { fetcher, now });
  assert.equal(result.counts.matchedTitles, 2);
  assert.equal(result.counts.mappedTitles, 2);
  assert.equal(result.counts.mappedTitlePlacePairs, 3);
  assert.equal(result.counts.mappedPlaces, 2);
  assert.equal(result.counts.coordinateMarkers, 1);
  assert.equal(result.retrievedAt, now().toISOString());
  const first = result.titles.find(row => row.id === paper.id);
  const second = result.titles.find(row => row.id === other.id);
  assert.deepEqual(first.title, paper.title);
  assert.deepEqual(first.location, paper.location);
  assert.deepEqual(first.locationUri, paper.locationUri);
  assert.equal(first.hasFulltext, false);
  assert.equal(second.title, other.title);
  assert.equal(second.location, other.location);
  assert.equal(second.locationUri, other.locationUri);
  assert.equal(first.portalUrl, titleUrl(paper.id));
  assert.ok(calls.some(url => url.href === first.searchUrl));
  assert.equal(result.titles.find(row => row.id === '1060761-4').status, 'notFound');
  const places = new Map(first.places.map(row => [row.gndId, row]));
  assert.deepEqual(new Set(places.keys()), new Set([refA, refB]));
  for (const [id, row] of places) {
    assert.equal(row.status, 'point');
    assert.equal(row.preferredName, 'Neustadt');
    assert.deepEqual(row.coordinates, [0, 51.25]);
    assert.equal(row.entityFactsUrl, factsUrl(id));
    assert.equal(calls.filter(url => url.href === factsUrl(id)).length, 1);
  }
});

test('Nicht kartierbare Referenzen behalten ihren jeweiligen Grund und ergeben keine Marker', async () => {
  const geometry = { type: 'Point', coordinates: [12, 52] };
  const cases = [
    [refA, place(refA), 'missingGeometry'],
    [refB, place(refB, { type: 'Polygon', coordinates: [[[1, 2], [2, 3], [2, 1], [1, 2]]] }), 'unsupportedGeometry'],
    ['4066173-8', place('4066173-8', { type: 'Point', coordinates: [10, 95] }), 'invalidCoordinates'],
    ['4065626-3', 404, 'notFound'],
    ['4053863-1', 503, 'requestError'],
    ['118540238', { ...place('118540238', geometry), '@type': 'person' }, 'wrongEntityType'],
    ['4300778-8', place('4028611-3', geometry), 'identityMismatch'],
  ];
  const paper = { id: '1218837-2', title: ['Mehrere Ortsangaben'], location: ['Gedruckte Ortsbezeichnung'],
    locationUri: [...cases.map(([id]) => gnd(id)), 'https://example.org/kein-normort'] };
  const noRef = { id: '124257-X', title: 'Ohne Normort', location: ['Nur als Text'] };
  const { calls, fetcher } = fixture([paper, noRef], new Map(cases.map(([id, data]) => [id, data])));
  const result = await newspaperPlaces([paper.id, noRef.id], { fetcher, now });
  const row = result.titles.find(t => t.id === paper.id);
  for (const [id, , status] of cases) assert.equal(row.places.find(p => p.gndId === id)?.status, status, id);
  assert.ok(row.places.some(p => p.status === 'invalidReference'));
  assert.deepEqual(row.locationUri, paper.locationUri);
  assert.deepEqual(result.titles.find(t => t.id === noRef.id).location, ['Nur als Text']);
  assert.equal(result.counts.matchedTitles, 2);
  assert.equal(result.counts.mappedTitles, 0);
  assert.equal(result.counts.referencedTitlePlacePairs, cases.length);
  assert.equal(result.counts.referencedPlaceIds, cases.length);
  assert.equal(result.counts.mappedTitlePlacePairs, 0);
  assert.equal(result.counts.coordinateMarkers, 0);
  assert.ok(calls.every(url => url.hostname !== 'example.org'));
});

test('Einzelabruf erhält auch typabhängige Normdaten und die Metadatenquelle', async () => {
  const id = '118540238';
  const facts = {
    '@id': gnd(id), '@type': 'person', preferredName: 'Beispielperson',
    placeOfBirth: [{ '@id': gnd(refB), preferredName: 'Geburtsort' }],
    variantName: ['Ein anderer Name'], sameAs: [{ '@id': 'https://example.org/normsatz' }],
    describedBy: { '@id': factsUrl(id), license: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  };
  const { fetcher, calls } = fixture([], new Map([[id, facts]]));
  const ref = await entityFacts(gnd(id), { fetcher, now });
  assert.equal(ref.status, 'ok');
  assert.deepEqual(ref.facts, facts);
  assert.deepEqual(calls.map(url => url.href), [factsUrl(id)]);
});

test('Ungültige ZDB-Kennungen lösen keine Anfragen aus', async () => {
  const { fetcher, calls } = fixture([], new Map());
  await assert.rejects(newspaperPlaces(['../keine-zdb-id'], { fetcher, now }));
  assert.equal(calls.length, 0);
});

test('Eine unvollständige leere Titelantwort lässt sich nicht als belegte Null ausgeben', async () => {
  const fetcher = async () => Response.json({
    responseHeader: { status: 0, partialResults: true },
    response: { numFound: 0, docs: [] },
  });
  await assert.rejects(newspaperPlaces(['1000172-4'], { fetcher, now }));
});
