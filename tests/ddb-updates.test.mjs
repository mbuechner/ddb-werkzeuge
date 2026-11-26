import test from 'node:test';
import assert from 'node:assert/strict';
import { updates } from '../plugins/ddb-praesentationen/skills/ddb-iiif-bilder/scripts/updates.mjs';

const now = () => new Date('2024-03-04T23:59:59Z');
const id = 'ABCDEFGHIJKLMNOPQRSTUVWX234567AB';
const makeData = (count, groups = {}) => ({
  responseHeader: { status: 0 }, response: { numFound: count }, facets: { count, ...groups },
});
const run = (data, options = {}) => updates({ now, fetcher: async () => Response.json(data), ...options });

// Reproduce string-index range comparisons, without interpreting the offsets.
function matchesRange(text, query) {
  if (query === '*:*') return true;
  return query.split(' OR ').some(clause => {
    const [, lower, upper] = /^last_update:\["([^"]+)" TO "([^"]+)"\}$/.exec(clause);
    return text >= lower && text < upper;
  });
}

function aggregate(records, facets) {
  const result = { count: records.length };
  for (const [name, spec] of Object.entries(facets ?? {})) {
    if (spec.type === 'query') {
      result[name] = aggregate(records.filter(doc => matchesRange(doc.last_update, spec.q)), spec.facet);
    } else {
      assert.equal(spec.type, 'terms');
      assert.equal(spec.limit, -1);
      assert.equal(spec.mincount, 1);
      const groups = new Map();
      for (const doc of records) {
        for (const val of [doc[spec.field]].flat()) {
          if (!groups.has(val)) groups.set(val, []);
          groups.get(val).push(doc);
        }
      }
      result[name] = { buckets: Array.from(groups, ([val, group]) => ({ val, ...aggregate(group, spec.facet) })) };
    }
  }
  return result;
}

function fromRecords(records, options) {
  return updates({ now, ...options, fetcher: async url => {
    const params = new URL(url).searchParams;
    const [range, ...filters] = params.getAll('fq');
    assert.deepEqual(filters, ['dataset_id:*', 'dataprovider_id:/[A-Za-z0-9]{32}/']);
    const matches = records.filter(doc => matchesRange(doc.last_update, range));
    const facets = aggregate(matches, JSON.parse(params.get('json.facet')));
    return Response.json({ ...makeData(matches.length), facets });
  } });
}

const doc = (last_update, dataset_id = 'A', dataprovider_id = id) => ({ last_update, dataset_id, dataprovider_id });

test('Sieben abgeschlossene UTC-Tage über den Schalttag, auch mit positiven und negativen Offsets', async () => {
  const result = await fromRecords([
    doc('2024-02-25T20:29:59-0330'), // eine Sekunde vor dem Anfang
    doc('2024-02-25T20:30:00-0330'), // Anfang
    doc('2024-02-26T01:00:00.000+0100', ['A', 'B'], [id, 'weiterer Feldwert']),
    doc('2024-02-29T15:00:00Z'), // sicheres Innenfenster
    doc('2024-03-04T05:44:59.999+05:45'),
    doc('2024-03-04T05:45:00+0545'), // exklusives Ende
    doc('2024-03-03T23:59:59-03:30'), // bereits außerhalb
  ]);
  const url = new URL(result.requestUrl);
  assert.equal(url.origin + url.pathname, 'https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select');
  assert.equal(url.searchParams.get('fq'), 'last_update:["2024-02-25" TO "2024-03-05"}');
  assert.equal(url.searchParams.get('rows'), '0');
  assert.equal(result.from, '2024-02-26');
  assert.equal(result.until, '2024-03-04');
  assert.equal(result.retrievedAt, now().toISOString());
  assert.equal(result.ignoredProviderBuckets, 2);
  assert.deepEqual(result.rows, [
    { dataset_id: 'A', dataprovider_id: id, count: 4 },
    { dataset_id: 'B', dataprovider_id: id, count: 1 },
  ]);
  assert.equal(result.numFound, 4);
  assert.equal(result.numFoundExact, null);
});

test('UTC-Tagesgrenzen beim Wechsel von Sommer- auf Winterzeit und bei benachbarten Fenstern', async () => {
  const records = [
    doc('2024-10-27T01:59:59+0200'),
    doc('2024-10-27T02:00:00+0200'), // genau 00:00 UTC
    doc('2024-10-27T02:00:00+0100'), // dieselbe Ortszeit eine Stunde später
    doc('2024-10-28T00:59:59.999+0100'),
    doc('2024-10-28T01:00:00+0100'), // Ende des ersten und Anfang des zweiten Fensters
  ];
  const day = await fromRecords(records, { from: '2024-10-27', until: '2024-10-28' });
  const next = await fromRecords(records, { from: '2024-10-28', until: '2024-10-29' });
  assert.equal(day.numFound, 3);
  assert.equal(day.rows[0].count, 3);
  assert.equal(next.numFound, 1);
  assert.equal(next.rows[0].count, 1);
});

test('Leere Ergebnismengen und die Genauigkeitsangabe der API bleiben erhalten', async () => {
  const data = makeData(0);
  data.response.numFoundExact = true;
  const result = await run(data);
  assert.deepEqual(result.rows, []);
  assert.equal(result.numFound, 0);
  assert.equal(result.numFoundExact, true);
});

test('Unmögliche, unvollständige und umgekehrte Intervalle scheitern vor dem HTTP-Abruf', async () => {
  for (const [from, until] of [
    ['2023-02-29', '2023-03-02'], ['2023-11-31', '2023-12-01'],
    ['2024-03-04', undefined], [undefined, '2024-03-04'], ['2024-03-04', '2024-03-04'],
    ['2024-03-04', '2024-03-01'],
  ]) {
    await assert.rejects(updates({ from, until, fetcher: assert.fail }), /Kalendertage/);
  }
});

test('Teilantworten, Näherungswerte, unlesbare Zeitstempel und unvollständige Facetten scheitern', async () => {
  for (const key of ['partialResults', 'segmentTerminatedEarly', 'maxHitsTerminatedEarly']) {
    await assert.rejects(run({ ...makeData(0), responseHeader: { status: 0, [key]: 'true' } }), /vollständige/);
  }
  await assert.rejects(run({ ...makeData(0), response: { numFound: 0, numFoundExact: false } }), /ungenau/);
  await assert.rejects(run(makeData(1)), /Rand/);
  await assert.rejects(run(makeData(1, { boundary: { count: 1 } })), /times/);
  const boundary = { count: 0 };
  const group = { val: id, count: 1, boundary };
  const datasets = providers => ({ buckets: [{ val: 'A', count: 1, providers: { buckets: providers } }] });
  await assert.rejects(run(makeData(1, { boundary, datasets: datasets([]) })), /deckt nicht alle/);
  await assert.rejects(run(makeData(1, { boundary, datasets: datasets([group, group]) })), /doppelter/);
  await assert.rejects(run(makeData(1, { boundary, datasets: datasets([{ ...group, val: 'kein Partner' }]) })), /Datenpartner-ID/);
  await assert.rejects(fromRecords([doc('2024-02-26T00:00:00')]), /Unlesbarer/);
  const wrongTimes = { count: 3, times: { buckets: [{ val: '2024-02-26T00:00:00Z', count: 2 }] } };
  await assert.rejects(run(makeData(3, { boundary: wrongTimes })), /deckt nicht alle/);
});
