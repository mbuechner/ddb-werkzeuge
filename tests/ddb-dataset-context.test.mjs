import test from 'node:test';
import assert from 'node:assert/strict';
import { datasetContext } from '../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/scripts/dataset-context.mjs';

// Independently derived with Python's hashlib.sha1 and base64.b32encode.
const supplierId = '99900714';
const ddbId = 'MVEZEPSZSFQYVOPTQMHGXDPA2WZWI76F';
const json = data => Response.json(data);
function dataset() {
  return { responseHeader: { status: 0 }, response: { numFound: 12 }, facet_counts: { facet_fields: {
    md_format: ['lido', 12], type_fct: ['mediatype_002', 11, 'unknown', 2],
    supplier_id: [supplierId, 12], dataset_label: ['Bilder', 12],
  } } };
}

test('Paketkontext erhält Rohcodes, Counts, Rollen und Nachweis-URLs; Institution nur einmal laden', async () => {
  const urls = [];
  const id = String.raw`paket" OR *:* \END`;
  const result = await datasetContext(id, ddbId, async (href, options) => {
    const url = new URL(href);
    urls.push(url);
    assert.equal(options.headers.Accept, 'application/json');
    if (url.pathname.endsWith('/select')) return json(dataset());
    assert.equal(url.pathname, '/2/items/' + ddbId + '/view');
    return json({ 'cortex-institution': { name: 'Museum', sector: 'sec_06' } });
  });
  assert.equal(urls.length, 2);
  const params = urls[0].searchParams;
  assert.equal(params.get('q'), String.raw`dataset_id:"paket\" OR *:* \\END"`);
  assert.equal(params.get('fq'), null);
  assert.equal(params.get('rows'), '0');
  assert.equal(params.get('facet.limit'), '-1');
  assert.equal(params.get('facet.mincount'), '1');
  assert.deepEqual(params.getAll('facet.field'), ['md_format', 'type_fct', 'supplier_id', 'dataset_label']);
  assert.equal(result.dataset.scope, 'entire_dataset');
  assert.equal(result.dataset.searchUrl, urls[0].href);
  assert.equal(new URL(result.dataset.portalUrl).searchParams.get('query'), params.get('q'));
  assert.deepEqual(result.dataset.facets.type_fct, [{ value: 'mediatype_002', count: 11 }, { value: 'unknown', count: 2 }]);
  assert.deepEqual(result.dataset.suppliers[0], { supplier_id: supplierId, ...result.providerFromInput });
  assert.equal(result.providerFromInput.sector, 'sec_06');
  assert.equal(result.providerFromInput.portalUrl, 'https://www.deutsche-digitale-bibliothek.de/organization/' + ddbId);
});

test('Unbekannte Supplier-ID bleibt bei View-404 erhalten, andere HTTP-Fehler bleiben sichtbar', async () => {
  const provider = 'X'.repeat(32);
  const fetcher = status => async url => {
    if (url.includes('/select?')) return json(dataset());
    if (url.includes(provider)) return json({ 'cortex-institution': { name: 'Datenpartner' } });
    return new Response(null, { status });
  };
  const result = await datasetContext('paket', provider, fetcher(404));
  const [supplier] = result.dataset.suppliers;
  assert.equal(supplier.supplier_id, supplierId);
  assert.equal(supplier.ddbId, ddbId);
  assert.equal(supplier.viewStatus, 404);
  assert.equal(supplier.name, null);
  assert.equal(result.providerFromInput.name, 'Datenpartner');
  await assert.rejects(datasetContext('paket', provider, fetcher(503)), /HTTP 503/);
});

test('Fehlende und unvollständige Facetten sind keine leeren Facetten', async () => {
  for (const change of [
    data => { data.responseHeader.partialResults = 'omitted'; },
    data => { data.response.numFoundExact = false; },
    data => { data.error = { msg: 'Index nicht verfügbar' }; },
    data => { delete data.facet_counts.facet_fields.md_format; },
    data => { data.facet_counts.facet_fields.type_fct = ['mediatype_002']; },
    data => { data.facet_counts.facet_fields.type_fct = ['mediatype_002', -1]; },
  ]) {
    const data = dataset();
    change(data);
    await assert.rejects(datasetContext('paket', ddbId, async () => json(data)), /Unvollständige|Ungültiger/);
  }
});
