import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { list, queryIndex } from './ddb.mjs';

const hub = 'https://hub.culturegraph.org/entityfacts/';

function gndId(value) {
  if (typeof value !== 'string') return null;
  const match = /^(?:https?:\/\/d-nb\.info\/gnd\/)?(\d+(?:-[\dX]|X)?)$/.exec(value.trim());
  return match?.[1] ?? null;
}

export async function entityFacts(input, { fetcher = fetch, now = () => new Date() } = {}) {
  const id = gndId(input);
  if (!id) throw new Error('Erwartet wird eine GND-ID oder deren URI auf d-nb.info/gnd/.');
  const entityFactsUrl = hub + id;
  const source = { gndId: id, entityFactsUrl, retrievedAt: now().toISOString() };
  try {
    const response = await fetcher(entityFactsUrl, {
      headers: { Accept: 'application/ld+json, application/json' }, signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      await response.body?.cancel();
      return { ...source, status: response.status === 404 ? 'notFound' : 'requestError', httpStatus: response.status };
    }
    const facts = await response.json();
    if (gndId(facts?.['@id']) !== id) {
      return { ...source, status: 'identityMismatch', returnedId: facts?.['@id'] ?? null };
    }
    return { ...source, status: 'ok', facts };
  } catch (error) {
    return { ...source, status: 'requestError', message: error.message };
  }
}

function coordinateNumber(value) {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string' || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim())) return NaN;
  return Number(value);
}

function publicationPlace(record) {
  if (record.status !== 'ok') return record;
  const { facts, ...source } = record;
  const place = { ...source, preferredName: facts.preferredName ?? null, entityType: facts['@type'] ?? null };
  if (!list(place.entityType).includes('place')) return { ...place, status: 'wrongEntityType' };
  const geometry = facts.location?.geometry;
  if (!geometry) return { ...place, status: 'missingGeometry' };
  if (geometry.type !== 'Point') return { ...place, status: 'unsupportedGeometry', geometryType: geometry.type ?? null };

  if (Array.isArray(geometry.coordinates) && geometry.coordinates.length >= 2) {
    const [lon, lat] = geometry.coordinates.slice(0, 2).map(coordinateNumber);
    if (Number.isFinite(lon) && Math.abs(lon) <= 180 && Number.isFinite(lat) && Math.abs(lat) <= 90) {
      return { ...place, status: 'point', coordinates: [lon, lat] };
    }
  }
  return { ...place, status: 'invalidCoordinates' };
}

async function titleRecord(id, fetcher) {
  const { requestUrl, response, responseHeader } = await queryIndex('newspaper', `id:"${id}"`, {
    rows: 1, fq: 'hasLoadedIssues:true', fields: 'id,title,location,locationUri,hasFulltext', fetcher,
  });
  const partial = flag => ![undefined, false, 'false'].includes(flag);
  if (!responseHeader || responseHeader.status !== 0 || responseHeader.zkConnected === false
    || partial(responseHeader.partialResults) || partial(responseHeader.segmentTerminatedEarly)
    || partial(responseHeader.maxHitsTerminatedEarly) || response.numFoundExact === false
    || ![0, 1].includes(response.numFound) || response.docs.length !== response.numFound) {
    throw new Error(`Unvollständige oder mehrdeutige Titelabfrage: ${requestUrl}`);
  }
  const source = { id, searchUrl: requestUrl, portalUrl: 'https://www.deutsche-digitale-bibliothek.de/newspaper/' + id };
  const [doc] = response.docs;
  if (!doc) return { ...source, status: 'notFound', places: [] };
  if (doc.id !== id) throw new Error(`Unerwartete ZDB-ID in der Titelabfrage: ${doc.id}`);
  return {
    ...source, status: 'found', title: doc.title ?? null, location: doc.location ?? null,
    locationUri: doc.locationUri ?? null, hasFulltext: doc.hasFulltext ?? null, places: [],
  };
}

export async function newspaperPlaces(ids, { fetcher = fetch, now = () => new Date() } = {}) {
  if (!Array.isArray(ids) || !ids.length || ids.some(id => typeof id !== 'string' || !/^\d+-[\dX]$/.test(id))) {
    throw new Error('Mindestens eine ZDB-ID angeben (z. B. 3173001-2).');
  }
  const titles = [];
  const cache = new Map();
  const mappedPlaces = new Set();
  const coordinateMarkers = new Set();
  let referencedTitlePlacePairs = 0;
  let mappedTitlePlacePairs = 0;
  let mappedTitles = 0;
  for (const id of new Set(ids)) {
    const title = await titleRecord(id, fetcher);
    const seen = new Set();
    for (const reference of list(title.locationUri)) {
      const key = gndId(reference);
      if (!key) {
        title.places.push({ reference, status: 'invalidReference' });
        continue;
      }
      if (seen.has(key)) continue;
      seen.add(key);
      if (!cache.has(key)) cache.set(key, publicationPlace(await entityFacts(key, { fetcher, now })));
      const place = cache.get(key);
      title.places.push(place);
      if (place.status === 'point') {
        mappedPlaces.add(key);
        coordinateMarkers.add(place.coordinates.join(','));
        mappedTitlePlacePairs++;
      }
    }
    referencedTitlePlacePairs += seen.size;
    if (title.places.some(place => place.status === 'point')) mappedTitles++;
    titles.push(title);
  }
  return {
    retrievedAt: now().toISOString(), titles,
    counts: { matchedTitles: titles.filter(t => t.status === 'found').length, referencedPlaceIds: cache.size,
      referencedTitlePlacePairs, mappedTitles,
      mappedPlaces: mappedPlaces.size, mappedTitlePlacePairs, coordinateMarkers: coordinateMarkers.size },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const { values, positionals } = parseArgs({ options: { gnd: { type: 'string' } }, allowPositionals: true });
    if (values.gnd !== undefined && positionals.length) throw new Error('Für ein einzelnes Datenblatt nur --gnd ID angeben.');
    const result = values.gnd !== undefined ? await entityFacts(values.gnd) : await newspaperPlaces(positionals);
    console.log(JSON.stringify(result, null, 2));
    if (values.gnd !== undefined && result.status !== 'ok') process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
