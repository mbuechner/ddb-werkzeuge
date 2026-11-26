import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { federalStates } from '../../ddb-iiif-bilder/scripts/federal-states.mjs';

// One Solr result keeps the digitalisat subsets and their denominators together.
async function objectInventory(fetcher) {
  const url = new URL('https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select');
  const withDigitalisat = { type: 'query', q: 'digitalisat:true' };
  const facets = {
    withDigitalisat,
    bySector: {
      type: 'terms', field: 'sector_fct', limit: -1, mincount: 1, missing: true,
      facet: { withDigitalisat },
    },
  };
  url.search = new URLSearchParams({
    q: '*:*', rows: '0', wt: 'json', omitHeader: 'false', 'json.facet': JSON.stringify(facets),
  });
  const response = await fetcher(url.href, {
    headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`HTTP ${response.status}: ${url.href}`);
  }
  const data = await response.json();
  const header = data?.responseHeader;
  const total = data?.response?.numFound;
  const incomplete = value => ![undefined, false, 'false'].includes(value);
  if (data?.error || header?.status !== 0 || header.zkConnected === false
    || incomplete(header.partialResults) || incomplete(header.segmentTerminatedEarly)
    || incomplete(header.maxHitsTerminatedEarly) || ![undefined, true].includes(data.response?.numFoundExact)
    || !Number.isSafeInteger(total) || total < 0 || data.facets?.count !== total) {
    throw new Error(`Unvollständige Objektzählung: ${url.href}`);
  }

  function counts(bucket) {
    const objects = bucket?.count;
    // Solr omits nested facets on an explicitly empty parent bucket.
    const objectsWithDigitalisat = objects === 0 && bucket.withDigitalisat === undefined
      ? 0 : bucket?.withDigitalisat?.count;
    if (!Number.isSafeInteger(objects) || objects < 0 || objects > total
      || !Number.isSafeInteger(objectsWithDigitalisat) || objectsWithDigitalisat < 0 || objectsWithDigitalisat > objects) {
      throw new Error('Unvollständige Objekt- oder Digitalisatzahl in der Spartenabfrage.');
    }
    return { objects, objectsWithDigitalisat };
  }

  const overall = counts(data.facets);
  const sectorFacet = data.facets.bySector;
  // On an entirely empty result Solr may omit all subfacets.
  const emptyResult = total === 0 && sectorFacet === undefined;
  const buckets = emptyResult ? [] : sectorFacet?.buckets;
  if (!Array.isArray(buckets)) throw new Error('Die Spartenfacette fehlt.');
  const seen = new Set();
  const sectors = buckets.map(bucket => {
    const code = bucket?.val;
    if (typeof code !== 'string' || !code.trim() || seen.has(code)) throw new Error('Ungültiger Spartenwert.');
    seen.add(code);
    return { code, ...counts(bucket) };
  }).sort((a, b) => a.code.localeCompare(b.code, 'en'));
  const withoutSector = counts(emptyResult ? { count: 0 } : sectorFacet.missing);
  const assignedObjects = overall.objects - withoutSector.objects;
  const assignedDigital = overall.objectsWithDigitalisat - withoutSector.objectsWithDigitalisat;
  if (assignedDigital < 0 || assignedDigital > assignedObjects
    || sectors.some(row => row.objects > assignedObjects || row.objectsWithDigitalisat > assignedDigital)
    || sectors.reduce((sum, row) => sum + row.objects, 0) < assignedObjects
    || sectors.reduce((sum, row) => sum + row.objectsWithDigitalisat, 0) < assignedDigital) {
    throw new Error('Die Spartenfacette und die Gesamtzählung sind inkonsistent.');
  }
  return { ...overall, sectors, withoutSector, numFoundExact: data.response.numFoundExact ?? null, url: url.href };
}

export async function stockSnapshot({ fetcher = fetch, now = () => new Date() } = {}) {
  const retrievalStartedAt = now().toISOString();
  const [inventory, regional] = await Promise.all([
    objectInventory(fetcher), federalStates({ fetcher, now }),
  ]);
  if (inventory.objects !== regional.objectCount) {
    throw new Error('Die beiden Bestandsabfragen haben verschiedene Objektsummen geliefert. Bitte den Abruf wiederholen.');
  }
  const { url, ...objectData } = inventory;
  return {
    schemaVersion: 1,
    retrievalStartedAt, retrievedAt: now().toISOString(),
    ...objectData,
    institutions: regional.totals,
    states: regional.states,
    regionalRemainder: regional.remainder,
    sources: {
      objects: url,
      dataPartners: regional.sources.objects,
      organizations: regional.sources.organizations,
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    if (process.argv.length !== 2) throw new Error('Aufruf: node bestandsstand.mjs (aktueller Abruf ohne Stichtagsparameter).');
    console.log(JSON.stringify(await stockSnapshot(), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
