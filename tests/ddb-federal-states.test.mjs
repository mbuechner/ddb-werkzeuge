import test from 'node:test';
import assert from 'node:assert/strict';
import { federalStates } from '../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/scripts/federal-states.mjs';

const id = letter => letter.repeat(32);
const org = (letter, type, states) => ({
  id: id(letter), label: ['Einrichtung ' + letter], type,
  ...(states === undefined ? {} : { state_de_fct: states }),
});
const institution = 'ddb-institution';
const aggregator = 'ddb-aggregator';
const organizations = [
  org('A', [institution, aggregator], ['Sachsen']),
  org('B', [institution], ['Sachsen']),
  org('C', [aggregator], ['Berlin']),
  org('D', [institution], undefined),
  org('E', [institution], ['Hamburg', 'Bremen']),
  org('F', [institution], ['Andere Region']),
];
// 20 unique documents yield 23 partner assignments. H has no matching organization.
const partners = [id('A'), 7, id('C'), 4, id('D'), 3, id('E'), 2, id('F'), 1, id('H'), 6];
const now = () => new Date('2026-11-24T10:00:00Z');

function api({ docs = organizations, facet = partners, count = 20, mutate = () => {} } = {}) {
  const requests = [];
  return {
    requests,
    fetcher: async href => {
      const url = new URL(href);
      requests.push(url);
      const index = url.pathname.split('/').at(-2);
      const header = { status: 0 };
      let data;
      if (index === 'search') {
        data = { responseHeader: header, response: { numFound: count, numFoundExact: true, start: 0, docs: [] },
          facet_counts: { facet_fields: { dataprovider_id: [...facet] } } };
      } else {
        assert.equal(index, 'organization');
        const start = Number(url.searchParams.get('start'));
        const size = Number(url.searchParams.get('rows'));
        const fields = new Set((url.searchParams.get('fl') ?? '*').split(/[\s,]+/));
        const selectedDocs = docs.slice(start, start + size).map(doc => fields.has('*') ? doc :
          Object.fromEntries(Object.entries(doc).filter(([key]) => fields.has(key))));
        data = { responseHeader: header, response: { numFound: docs.length, numFoundExact: true,
          start, docs: structuredClone(selectedDocs) } };
      }
      mutate(data, index, url.searchParams);
      return Response.json(data);
    },
  };
}

function counts(row) {
  const { organizations, registeredInstitutions, dataPartners, objectAssignments } = row;
  return { organizations, registeredInstitutions, dataPartners, objectAssignments };
}

test('Länderstatistik trennt registrierte Einrichtungen, tatsächlich liefernde Partner und Objektzuordnungen', async () => {
  const { fetcher, requests } = api();
  const result = await federalStates({ fetcher, pageSize: 2, now });
  assert.deepEqual(counts(result.totals), {
    organizations: 6, registeredInstitutions: 5, dataPartners: 6, objectAssignments: 23,
  });
  assert.equal(result.objectCount, 20);
  const states = new Map(result.states.map(row => [row.state, counts(row)]));
  assert.equal(states.size, 16);
  assert.deepEqual(states.get('Sachsen'), { organizations: 2, registeredInstitutions: 2, dataPartners: 1, objectAssignments: 7 });
  assert.deepEqual(states.get('Berlin'), { organizations: 1, registeredInstitutions: 0, dataPartners: 1, objectAssignments: 4 });
  assert.deepEqual(states.get('Bremen'), { organizations: 0, registeredInstitutions: 0, dataPartners: 0, objectAssignments: 0 });
  assert.equal(result.retrievedAt, now().toISOString());

  const pages = requests.filter(url => url.pathname.endsWith('/organization/select'));
  assert.deepEqual(pages.map(url => Number(url.searchParams.get('start'))), [0, 2, 4]);
  assert.ok(pages.every(url => url.searchParams.get('sort') === 'id asc'));
  assert.deepEqual(result.sources.organizations, pages.map(url => url.href));
  const objectUrl = new URL(result.sources.objects);
  assert.equal(objectUrl.searchParams.get('rows'), '0');
  assert.equal(objectUrl.searchParams.get('facet.field'), 'dataprovider_id');
  assert.equal(objectUrl.searchParams.get('facet.limit'), '-1');
});

test('Ein Landesprofil zeigt seine liefernden Partner nach Objektzuordnungen mit Name, Ort, Sparte und Portalnachweis', async () => {
  const docs = [
    { ...org('A', [institution], ['Sachsen']), city_de_fct: ['Leipzig'], sector_fct: ['sec_06'] },
    org('B', [institution], ['Sachsen']),
    org('C', [aggregator], ['Berlin']),
    { ...org('D', [institution], ['Sachsen']), city_de_fct: ['Dresden'], sector_fct: ['sec_02'] },
  ];
  const { fetcher } = api({ docs, facet: [id('A'), 1, id('C'), 10, id('D'), 7], count: 18 });
  const { selected, totals } = await federalStates({ fetcher, state: 'Sachsen' });
  assert.equal(totals.dataPartners, 3);
  assert.equal(selected.state, 'Sachsen');
  assert.deepEqual(selected.dataPartners.map(row => row.id), [id('D'), id('A')]);
  assert.deepEqual(selected.dataPartners[0], {
    id: id('D'), labels: ['Einrichtung D'], cities: ['Dresden'], sectors: ['sec_02'],
    objectAssignments: 7, portalUrl: 'https://www.deutsche-digitale-bibliothek.de/organization/' + id('D'),
  });
});

test('Ungeklärte Zuordnungen bleiben unterscheidbar und werden keinem Land zugeschlagen', async () => {
  const result = await federalStates({ fetcher: api().fetcher });
  const remainder = new Map(result.remainder.map(row => [row.reason, counts(row)]));
  assert.deepEqual(remainder.get('missingState'), { organizations: 1, registeredInstitutions: 1, dataPartners: 1, objectAssignments: 3 });
  assert.deepEqual(remainder.get('multipleStates'), { organizations: 1, registeredInstitutions: 1, dataPartners: 1, objectAssignments: 2 });
  assert.deepEqual(remainder.get('unknownState'), { organizations: 1, registeredInstitutions: 1, dataPartners: 1, objectAssignments: 1 });
  assert.deepEqual(remainder.get('missingOrganization'), { organizations: 0, registeredInstitutions: 0, dataPartners: 1, objectAssignments: 6 });
  assert.equal(result.states.reduce((sum, row) => sum + row.objectAssignments, 0), 11);
  const details = new Map(result.unresolved.map(row => [row.id, row]));
  assert.equal(details.size, 4);
  assert.deepEqual(new Set(details.get(id('E')).stateValues), new Set(['Bremen', 'Hamburg']));
  assert.equal(details.get(id('H')).reason, 'missingOrganization');
  assert.equal(details.get(id('H')).objectAssignments, 6);
});

test('Bei überlappenden Seiten oder wechselndem Organisationsbestand bricht die Auswertung ab', async () => {
  for (const change of [
    response => { response.docs[0] = organizations[1]; },
    response => { response.numFound++; },
    response => { response.docs = []; },
  ]) {
    const { fetcher } = api({ mutate(data, index, params) {
      if (index === 'organization' && params.get('start') === '2') change(data.response);
    } });
    await assert.rejects(federalStates({ fetcher, pageSize: 2 }));
  }
});

test('Unvollständige Antworten und beschädigte Partnerfacetten ergeben keine belastbare Länderstatistik', async () => {
  for (const [target, change] of [
    ['organization', data => { data.responseHeader.partialResults = 'omitted'; }],
    ['search', data => { data.response.numFoundExact = false; }],
    ['search', data => { delete data.facet_counts.facet_fields.dataprovider_id; }],
    ['search', data => { data.facet_counts.facet_fields.dataprovider_id.pop(); }],
  ]) {
    const { fetcher } = api({ mutate(data, index) { if (index === target) change(data); } });
    await assert.rejects(federalStates({ fetcher }));
  }
});
