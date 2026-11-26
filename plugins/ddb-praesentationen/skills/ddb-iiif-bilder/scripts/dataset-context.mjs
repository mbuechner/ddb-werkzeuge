import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const API = 'https://api.deutsche-digitale-bibliothek.de/2';
const PORTAL = 'https://www.deutsche-digitale-bibliothek.de';
const facetFields = ['md_format', 'type_fct', 'supplier_id', 'dataset_label'];

function supplierDdbId(rawId) {
  const bytes = createHash('sha1').update('www_fiz-karlsruhe_de' + rawId, 'utf8').digest();
  // The 160-bit digest consists of 32 complete Base32 digits (RFC 4648).
  const bits = Array.from(bytes, byte => byte.toString(2).padStart(8, '0')).join('');
  return bits.match(/.{5}/g).map(group => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'[parseInt(group, 2)]).join('');
}

async function getJson(url, fetcher, allowMissing = false) {
  const response = await fetcher(url.href, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) {
    await response.body?.cancel();
    if (allowMissing && response.status === 404) return null;
    throw new Error(`HTTP ${response.status}: ${url.href}`);
  }
  return response.json();
}

function readFacet(fields, key) {
  const values = fields?.[key];
  if (!Array.isArray(values) || values.length % 2 !== 0) throw new Error(`Unvollständige Facette: ${key}`);
  const terms = new Set();
  const result = [];
  for (let i = 0; i < values.length; i += 2) {
    const value = values[i], count = values[i + 1];
    if (typeof value !== 'string' || !value || terms.has(value) || !Number.isSafeInteger(count) || count < 1) {
      throw new Error(`Ungültiger Wert oder Count in Facette: ${key}`);
    }
    terms.add(value);
    result.push({ value, count });
  }
  return result;
}

export async function datasetContext(datasetId, providerId, fetcher = fetch) {
  if (typeof datasetId !== 'string' || !datasetId.trim()) throw new Error('Eine dataset_id ist erforderlich.');
  if (!/^[A-Za-z0-9]{32}$/.test(providerId ?? '')) throw new Error('Erwartet wird die 32-stellige dataprovider_id aus der Pivotzeile.');
  const url = new URL(API + '/search/index/search/select');
  // Match the notebook's quoted field query; escape data before encoding URL parameters.
  const query = 'dataset_id:"' + datasetId.replace(/["\\]/g, '\\$&') + '"';
  url.search = new URLSearchParams({ q: query, rows: '0',
    wt: 'json', facet: 'true', 'facet.mincount': '1', 'facet.limit': '-1', omitHeader: 'false' });
  for (const key of facetFields) url.searchParams.append('facet.field', key);
  const data = await getJson(url, fetcher);
  const header = data?.responseHeader;
  const incomplete = flag => flag !== undefined && flag !== false && flag !== 'false';
  if (data?.error || header?.status !== 0 || data.response?.numFoundExact === false
    || incomplete(header.partialResults) || incomplete(header.segmentTerminatedEarly)
    || incomplete(header.maxHitsTerminatedEarly) || header.zkConnected === false
    || !Number.isSafeInteger(data.response?.numFound) || data.response.numFound < 0) {
    throw new Error(`Unvollständige Paketabfrage: ${url.href}`);
  }
  const facets = Object.fromEntries(facetFields.map(key => [key, readFacet(data.facet_counts?.facet_fields, key)]));
  const organizations = new Map();
  async function institution(id) {
    if (organizations.has(id)) return organizations.get(id);
    const viewUrl = new URL(`${API}/items/${id}/view`);
    const view = await getJson(viewUrl, fetcher, true);
    if (view !== null && (!view?.['cortex-institution'] || typeof view['cortex-institution'] !== 'object')) {
      throw new Error(`Unerwartete Institutionsantwort: ${viewUrl.href}`);
    }
    const record = view?.['cortex-institution'];
    const result = { ddbId: id, name: record?.name ?? null, sector: record?.sector ?? null,
      viewStatus: view === null ? 404 : 200, viewUrl: viewUrl.href, portalUrl: `${PORTAL}/organization/${id}` };
    organizations.set(id, result);
    return result;
  }
  const providerFromInput = await institution(providerId);
  const suppliers = [];
  for (const { value } of facets.supplier_id) {
    suppliers.push({ supplier_id: value, ...await institution(supplierDdbId(value)) });
  }
  const portal = new URL(PORTAL + '/searchresults');
  portal.searchParams.set('query', query);
  return { retrievedAt: new Date().toISOString(), dataset: { id: datasetId, scope: 'entire_dataset',
    searchUrl: url.href, portalUrl: portal.href, facets, suppliers }, providerFromInput };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const { values } = parseArgs({ options: { dataset: { type: 'string' }, provider: { type: 'string' } } });
    console.log(JSON.stringify(await datasetContext(values.dataset, values.provider), null, 2));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
