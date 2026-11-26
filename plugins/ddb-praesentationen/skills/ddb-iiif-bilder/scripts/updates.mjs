import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const endpoint = 'https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select';
const providerPattern = /^[A-Za-z0-9]{32}$/;
const dayMs = 86_400_000;

function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value + 'T');
}

function dateInterval(from, until, now) {
  if (from === undefined && until === undefined) {
    until = now().toISOString().slice(0, 10);
    from = new Date(Date.parse(until + 'T00:00:00Z') - 7 * dayMs).toISOString().slice(0, 10);
  }
  if (!isCalendarDate(from) || !isCalendarDate(until) || from >= until) {
    throw new Error('--from und --until müssen gültige Kalendertage im Format JJJJ-MM-TT sein, Beginn vor Ende.');
  }
  return { from, until };
}

function dayBoundary(ms) {
  const iso = new Date(ms).toISOString();
  return iso.startsWith('-') || iso.startsWith('+') ? '*' : '"' + iso.slice(0, 10) + '"';
}

function localRange(start, end) {
  return `last_update:[${dayBoundary(start)} TO ${dayBoundary(end)}}`;
}

function terms(field, facet) {
  return { type: 'terms', field, limit: -1, mincount: 1, ...(facet && { facet }) };
}

function buckets(parent, facet) {
  const result = parent[facet]?.buckets ?? (parent.count === 0 && parent[facet] === undefined ? [] : null);
  if (!Array.isArray(result)) throw new Error(`Unvollständige Facette: ${facet}.`);
  const seen = new Set();
  let sum = 0;
  for (const bucket of result) {
    if (typeof bucket?.val !== 'string' || !bucket.val.trim() || seen.has(bucket.val)
      || !Number.isSafeInteger(bucket.count) || bucket.count < 1 || bucket.count > parent.count) {
      throw new Error(`Ungültiger oder doppelter Eintrag in Facette: ${facet}.`);
    }
    seen.add(bucket.val);
    sum += bucket.count;
  }
  if (sum < parent.count) throw new Error(`Facette deckt nicht alle Objekte ab: ${facet}.`);
  return result;
}

function utcCount(group, start, end) {
  const boundary = group.boundary;
  if (group.count === 0 && boundary === undefined) return 0;
  if (!Number.isSafeInteger(boundary?.count) || boundary.count < 0 || boundary.count > group.count) {
    throw new Error('Ungültige Trefferzahl für den Rand des UTC-Zeitfensters.');
  }
  let rejected = 0;
  let total = 0;
  for (const { val, count } of buckets(boundary, 'times')) {
    // The raw index stores local times such as 2026-11-23T08:15:22.000+0100.
    // Date.parse only guarantees support for the ISO offset form with a colon.
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/.test(val)
      || !isCalendarDate(val.slice(0, 10))) throw new Error(`Unlesbarer last_update-Zeitstempel: ${val}`);
    const instant = Date.parse(val.replace(/([+-]\d{2})(\d{2})$/, '$1:$2'));
    if (!Number.isFinite(instant)) throw new Error(`Unlesbarer last_update-Zeitstempel: ${val}`);
    if (instant < start || instant >= end) rejected += count;
    total += count;
  }
  if (total !== boundary.count) throw new Error('Die Zeitstempelfacette ist unvollständig oder mehrwertig.');
  return group.count - rejected;
}

export async function updates({ from, until, fetcher = fetch, now = () => new Date() } = {}) {
  const interval = dateInterval(from, until, now);
  const start = Date.parse(interval.from + 'T00:00:00Z');
  const end = Date.parse(interval.until + 'T00:00:00Z');
  // Every ISO offset is less than one day. Local dates in the middle are
  // unconditionally inside; only the first and last two local dates need parsing.
  const boundaryQuery = end - start <= 2 * dayMs ? '*:*'
    : localRange(start - dayMs, start + dayMs) + ' OR ' + localRange(end - dayMs, end + dayMs);
  const boundary = { type: 'query', q: boundaryQuery, facet: { times: terms('last_update') } };
  const url = new URL(endpoint);
  url.search = new URLSearchParams([
    ['q', '*:*'],
    ['fq', localRange(start - dayMs, end + dayMs)],
    ['fq', 'dataset_id:*'], ['fq', 'dataprovider_id:/[A-Za-z0-9]{32}/'],
    ['rows', '0'], ['json.facet', JSON.stringify({ boundary, datasets: terms('dataset_id', {
      providers: terms('dataprovider_id', { boundary }),
    }) })],
    ['wt', 'json'], ['omitHeader', 'false'],
  ]);
  const response = await fetcher(url.href, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(120_000) });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`HTTP ${response.status}: ${url.href}`);
  }
  const data = await response.json();
  const header = data.responseHeader;
  const incomplete = flag => ![undefined, false, 'false'].includes(flag);
  if (data.error || header?.status !== 0 || incomplete(header.partialResults)
    || incomplete(header.segmentTerminatedEarly) || incomplete(header.maxHitsTerminatedEarly)
    || header.zkConnected === false) {
    throw new Error('Die DDB meldet keine vollständige, erfolgreiche Solr-Antwort.');
  }
  const { numFound: candidateCount, numFoundExact = null } = data.response ?? {};
  if (!Number.isSafeInteger(candidateCount) || candidateCount < 0 || ![true, null].includes(numFoundExact)
    || data.facets?.count !== candidateCount) {
    throw new Error('Die Objekttrefferzahl fehlt, ist ungültig oder wurde als ungenau markiert.');
  }
  const numFound = utcCount(data.facets, start, end);
  const rows = [];
  let ignoredProviderBuckets = 0;
  for (const dataset of buckets(data.facets, 'datasets')) {
    let validAssignments = 0;
    for (const provider of buckets(dataset, 'providers')) {
      const count = utcCount(provider, start, end);
      if (count > numFound) throw new Error('Paarzahl übersteigt die UTC-Gesamtzahl.');
      if (providerPattern.test(provider.val)) {
        validAssignments += provider.count;
        if (count) rows.push({ dataset_id: dataset.val, dataprovider_id: provider.val, count });
      } else if (count) {
        ignoredProviderBuckets++;
      }
    }
    if (validAssignments < dataset.count) throw new Error('Im Dataset fehlt eine passende Datenpartner-ID.');
  }
  if (rows.reduce((sum, row) => sum + row.count, 0) < numFound) throw new Error('Unvollständige UTC-Paarzahlen.');
  return {
    ...interval, field: 'last_update', retrievedAt: now().toISOString(), requestUrl: url.href,
    numFound, numFoundExact, ignoredProviderBuckets, rows,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { values } = parseArgs({ options: { from: { type: 'string' }, until: { type: 'string' } } });
    console.log(JSON.stringify(await updates(values), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
