import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { stockSnapshot } from '../plugins/ddb-praesentationen/skills/ddb-berichte/scripts/bestandsstand.mjs';

const institution = 'A'.repeat(32);
const supplier = 'B'.repeat(32);
const unmapped = 'C'.repeat(32);

function api(change = () => {}) {
  const requests = [];
  const fetcher = async href => {
    const url = new URL(href);
    requests.push(url.href);
    const inventory = url.searchParams.has('json.facet');
    const orgIndex = url.pathname.includes('/organization/');
    const data = {
      responseHeader: { status: 0 },
      response: { numFound: orgIndex ? 2 : 9, numFoundExact: true, start: 0, docs: [] },
    };
    if (orgIndex) {
      data.response.docs.push({ id: institution, type: 'ddb-institution', state_de_fct: 'Berlin' },
        { id: supplier, type: 'ddb-aggregator', label: 'Einzelauskunft', state_de_fct: 'Berlin' });
    } else if (inventory) {
      // Eight distinct objects have a sector. Two are recorded in both sectors.
      data.facets = { count: 9, withDigitalisat: { count: 4 }, bySector: {
        buckets: [
          { val: 'sec_06', count: 4, withDigitalisat: { count: 2 } },
          { val: 'sec_01', count: 6, withDigitalisat: { count: 2 } },
        ], missing: { count: 1, withDigitalisat: { count: 1 } },
      } };
    } else {
      data.facet_counts = { facet_fields: { dataprovider_id: [supplier, 8, unmapped, 2] } };
    }
    change(data, inventory ? 'sectors' : orgIndex ? 'organizations' : 'partners');
    return Response.json(data);
  };
  return { fetcher, requests };
}

test('Bestandsstand zählt eindeutige Dokumente, Sparten- und Partnerzuordnungen getrennt', async () => {
  const { fetcher, requests } = api();
  let time = 0;
  const snapshot = await stockSnapshot({ fetcher, now: () => new Date(1000 * time++) });
  assert.equal(snapshot.schemaVersion, 1);
  assert.equal(snapshot.retrievalStartedAt, new Date(0).toISOString());
  assert.ok(snapshot.retrievedAt > snapshot.retrievalStartedAt);
  assert.equal(snapshot.objects, 9);
  assert.equal(snapshot.objectsWithDigitalisat, 4);
  assert.equal(snapshot.numFoundExact, true);
  assert.deepEqual(snapshot.sectors, [
    { code: 'sec_01', objects: 6, objectsWithDigitalisat: 2 },
    { code: 'sec_06', objects: 4, objectsWithDigitalisat: 2 },
  ]);
  assert.deepEqual(snapshot.withoutSector, { objects: 1, objectsWithDigitalisat: 1 });
  assert.deepEqual(snapshot.institutions, { organizations: 2, registeredInstitutions: 1, dataPartners: 2, objectAssignments: 10 });
  assert.equal(snapshot.states.find(row => row.state === 'Berlin').objectAssignments, 8);
  assert.equal(snapshot.regionalRemainder.find(row => row.reason === 'missingOrganization').objectAssignments, 2);
  assert.ok(!JSON.stringify(snapshot).includes('Einzelauskunft'));
  assert.deepEqual(new Set([snapshot.sources.objects, snapshot.sources.dataPartners, ...snapshot.sources.organizations]), new Set(requests));
  const params = new URL(snapshot.sources.objects).searchParams;
  const facet = JSON.parse(params.get('json.facet'));
  assert.equal(params.get('q'), '*:*');
  assert.equal(facet.bySector.field, 'sector_fct');
  assert.equal(facet.bySector.limit, -1);
  assert.equal(facet.bySector.facet.withDigitalisat.q, 'digitalisat:true');
});

test('Ein ausdrücklich leerer Rest hat null Treffer auch bei ausgelassener Unterfacette', async () => {
  const { fetcher } = api((data, part) => {
    if (part === 'sectors') {
      data.facets.bySector.missing = { count: 0 };
      delete data.response.numFoundExact;
    }
  });
  const snapshot = await stockSnapshot({ fetcher });
  assert.deepEqual(snapshot.withoutSector, { objects: 0, objectsWithDigitalisat: 0 });
  assert.equal(snapshot.numFoundExact, null);
});

test('Teilantworten, verschwundene Facetten oder widersprüchliche Bestände verhindern die Ausgabe', async () => {
  const cases = [
    ['sectors', data => { data.responseHeader.partialResults = true; }],
    ['sectors', data => { data.response.numFoundExact = false; }],
    ['sectors', data => { delete data.facets.bySector.missing; }],
    ['sectors', data => { delete data.facets.bySector.buckets[0].withDigitalisat; }],
    ['sectors', data => { data.facets.bySector.buckets = []; }],
    ['sectors', data => { data.facets.bySector.buckets[0].val = 'sec_01'; }],
    ['partners', data => { data.response.numFound = 10; }],
    ['organizations', data => { data.responseHeader.maxHitsTerminatedEarly = true; }],
  ];
  for (const [part, mutate] of cases) {
    await assert.rejects(stockSnapshot({ fetcher: api((d, type) => { if (type === part) mutate(d); }).fetcher }));
  }
});

test('Die CLI akzeptiert keine rückdatierten Bestandsstände', () => {
  const cli = fileURLToPath(new URL('../plugins/ddb-praesentationen/skills/ddb-berichte/scripts/bestandsstand.mjs', import.meta.url));
  const run = spawnSync(process.execPath, [cli, '--as-of', '2020-01-01'], { encoding: 'utf8', windowsHide: true });
  assert.equal(run.status, 1);
  assert.equal(run.stdout, '');
});
