import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const api = 'https://api.deutsche-digitale-bibliothek.de/2/search/index/';
const providerId = /^[A-Za-z0-9]{32}$/;
const stateNames = [
  'Baden-Württemberg', 'Bayern', 'Berlin', 'Brandenburg', 'Bremen', 'Hamburg', 'Hessen',
  'Mecklenburg-Vorpommern', 'Niedersachsen', 'Nordrhein-Westfalen', 'Rheinland-Pfalz',
  'Saarland', 'Sachsen', 'Sachsen-Anhalt', 'Schleswig-Holstein', 'Thüringen',
];
const remainderLabels = {
  missingState: 'Ohne Bundesland',
  multipleStates: 'Mehrere Bundesländer oder Regionsangaben',
  unknownState: 'Unbekannte Regionsangabe',
  missingOrganization: 'Datenpartner ohne Organisationstreffer',
};

async function readSolr(url, fetcher) {
  const response = await fetcher(url.href, {
    headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`HTTP ${response.status}: ${url.href}`);
  }
  const data = await response.json();
  const header = data?.responseHeader;
  const result = data?.response;
  const incomplete = flag => ![undefined, false, 'false'].includes(flag);
  if (data?.error || header?.status !== 0 || incomplete(header.partialResults)
    || incomplete(header.segmentTerminatedEarly) || incomplete(header.maxHitsTerminatedEarly)
    || header.zkConnected === false || !Number.isSafeInteger(result?.numFound) || result.numFound < 0
    || ![undefined, true].includes(result.numFoundExact)) {
    throw new Error(`Unvollständige Solr-Antwort: ${url.href}`);
  }
  return data;
}

function parseProviders(data) {
  const facet = data.facet_counts?.facet_fields?.dataprovider_id;
  if (!Array.isArray(facet) || facet.length % 2 !== 0) throw new Error('Unvollständige Datenpartner-Facette.');
  const providers = new Map();
  for (let i = 0; i < facet.length; i += 2) {
    const id = facet[i], count = facet[i + 1];
    if (typeof id !== 'string' || !Number.isSafeInteger(count) || count < 1 || count > data.response.numFound) {
      throw new Error('Ungültiger Wert in der Datenpartner-Facette.');
    }
    if (!providerId.test(id)) continue;
    if (providers.has(id)) throw new Error(`Doppelte Datenpartner-ID: ${id}`);
    providers.set(id, count);
  }
  return providers;
}

function strings(value) {
  const values = Array.isArray(value) ? value : [value];
  return [...new Set(values.filter(item => item != null).map(item => {
    if (typeof item !== 'string') throw new Error('Unerwarteter Wert in einem Organisationsfeld.');
    return item.trim();
  }).filter(Boolean))];
}

async function readOrganizations(pageSize, fetcher) {
  const url = new URL('organization/select', api);
  url.search = new URLSearchParams({
    q: 'type:ddb-institution OR type:ddb-aggregator', fl: 'id,label,type,state_de_fct,city_de_fct,sector_fct',
    rows: String(pageSize), sort: 'id asc', wt: 'json', omitHeader: 'false',
  });
  const records = new Map();
  const pageUrls = [];
  let total;
  do {
    url.searchParams.set('start', String(records.size));
    const { response } = await readSolr(url, fetcher);
    pageUrls.push(url.href);
    if (total !== undefined && total !== response.numFound) throw new Error('Organisationsbestand während der Abfrage verändert.');
    total = response.numFound;
    const docs = response.docs;
    if (!Array.isArray(docs) || records.size + docs.length > total || (!docs.length && records.size < total)
      || (response.start !== undefined && response.start !== records.size)) {
      throw new Error('Unvollständige oder inkonsistente Organisationsseite.');
    }
    for (const doc of docs) {
      const id = doc?.id;
      if (typeof id !== 'string' || !id.trim() || records.has(id)) throw new Error('Fehlende oder doppelte Organisations-ID.');
      const types = strings(doc.type);
      if (!types.includes('ddb-institution') && !types.includes('ddb-aggregator')) {
        throw new Error(`Organisationsart fehlt oder widerspricht der Abfrage: ${id}`);
      }
      records.set(id, {
        id, labels: strings(doc.label), stateValues: strings(doc.state_de_fct), types,
        cities: strings(doc.city_de_fct), sectors: strings(doc.sector_fct),
      });
    }
  } while (records.size < total);
  return { records, pageUrls };
}

function emptyCounts() {
  return { organizations: 0, registeredInstitutions: 0, dataPartners: 0, objectAssignments: 0 };
}

export async function federalStates({ state, fetcher = fetch, pageSize = 1000, now = () => new Date() } = {}) {
  if (!Number.isSafeInteger(pageSize) || pageSize < 1) throw new Error('Die Seitengröße muss eine positive ganze Zahl sein.');
  if (state !== undefined && !stateNames.includes(state)) {
    throw new Error(`Unbekanntes Bundesland. Mögliche Werte: ${stateNames.join(', ')}`);
  }
  const url = new URL('search/select', api);
  url.search = new URLSearchParams({
    q: '*:*', rows: '0', facet: 'true', 'facet.field': 'dataprovider_id', 'facet.limit': '-1',
    'facet.mincount': '1', 'f.dataprovider_id.facet.matches': providerId.source, wt: 'json', omitHeader: 'false',
  });
  const [objects, { records, pageUrls }] = await Promise.all([readSolr(url, fetcher), readOrganizations(pageSize, fetcher)]);
  const providers = parseProviders(objects);
  const states = new Map(stateNames.map(state => [state, { state, ...emptyCounts() }]));
  const remainder = new Map(Object.entries(remainderLabels).map(([reason, label]) => [reason, { reason, label, ...emptyCounts() }]));
  const totals = emptyCounts();
  const unresolved = [];
  const selectedPartners = [];

  for (const id of new Set([...records.keys(), ...providers.keys()])) {
    const org = records.get(id);
    const stateValues = org?.stateValues ?? [];
    const objectAssignments = providers.get(id) ?? 0;
    let reason;
    if (!org) reason = 'missingOrganization';
    else if (!stateValues.length) reason = 'missingState';
    else if (stateValues.length > 1) reason = 'multipleStates';
    else if (!states.has(stateValues[0])) reason = 'unknownState';

    const group = reason ? remainder.get(reason) : states.get(stateValues[0]);
    for (const row of [group, totals]) {
      row.organizations += Number(Boolean(org));
      row.registeredInstitutions += Number(org?.types.includes('ddb-institution') ?? false);
      row.dataPartners += Number(providers.has(id));
      row.objectAssignments += objectAssignments;
    }
    if (reason) unresolved.push({ id, labels: org?.labels ?? [], types: org?.types ?? [], stateValues, reason, objectAssignments });
    else if (state && group.state === state && objectAssignments > 0) {
      selectedPartners.push({
        id, labels: org.labels, cities: org.cities, sectors: org.sectors, objectAssignments,
        portalUrl: `https://www.deutsche-digitale-bibliothek.de/organization/${encodeURIComponent(id)}`,
      });
    }
  }

  selectedPartners.sort((a, b) => b.objectAssignments - a.objectAssignments || a.id.localeCompare(b.id, 'en'));
  return {
    retrievedAt: now().toISOString(), sources: { objects: url.href, organizations: pageUrls },
    objectCount: objects.response.numFound, totals, states: [...states.values()],
    remainder: [...remainder.values()], unresolved,
    ...(state ? { selected: { state, dataPartners: selectedPartners } } : {}),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const { values } = parseArgs({ options: { state: { type: 'string' } } });
    console.log(JSON.stringify(await federalStates({ state: values.state }), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
