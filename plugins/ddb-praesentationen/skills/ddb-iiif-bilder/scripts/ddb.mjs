import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const API = 'https://api.deutsche-digitale-bibliothek.de/2';
const IIIF = 'https://iiif.deutsche-digitale-bibliothek.de/image/2';
const BINARY = 'https://api.deutsche-digitale-bibliothek.de/binary';
const INDEX_FIELDS = Object.freeze({
  search: 'id,title,label,provider,preview',
  newspaper: 'id,title,location,progress,hasLoadedIssues,hasFulltext',
  'newspaper-issues': 'id,zdb_id,paper_title,publication_date,pagenumber,provider',
  organization: 'id,type,preferredName,label,ddb_organization_id,hasItems,count',
  person: 'id,type,preferredName,variantName,dateOfBirth_de,dateOfDeath_de',
  nodes: 'id,hierarchy_id,parent,label,type,position,aggregationEntity',
});
export const list = value => value == null ? [] : Array.isArray(value) ? value : [value];

export function objectId(input) {
  let id = String(input).trim();
  if (/^https?:\/\//i.test(id)) {
    const url = new URL(id);
    if (!/^(?:www\.)?(?:deutsche-digitale-bibliothek|archivportal-d)\.de$/.test(url.hostname) ||
        url.username || url.password || url.port) {
      throw new Error('Erwartet wird ein Objektlink der DDB oder des Archivportal-D oder eine Objekt-ID.');
    }
    id = url.pathname.match(/^\/item\/([A-Z2-7]{32})\/?$/)?.[1] || '';
  }
  if (!/^[A-Z2-7]{32}$/.test(id)) throw new Error('Ungültige DDB-Objekt-ID.');
  return id;
}

const portal = id => `https://www.deutsche-digitale-bibliothek.de/item/${id}`;
const itemEndpoint = (id, part) => `${API}/items/${id}/${part}`;
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
function webLink(value) {
  const url = typeof value === 'string' ? value.trim() : '';
  return /^https?:\/\//i.test(url) && URL.canParse(url) ? url : null;
}
const mime = response => (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();

async function request(url, accept, fetcher) {
  const response = await fetcher(url, { headers: { Accept: accept }, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}: ${url}`);
    error.status = response.status;
    await response.body?.cancel();
    throw error;
  }
  return response;
}

async function json(url, fetcher) {
  const response = await request(url, 'application/json', fetcher);
  if (!/^application\/(?:[\w.-]+\+)?json$/.test(mime(response))) {
    await response.body?.cancel();
    throw new Error(`Kein JSON erhalten: ${url}`);
  }
  return response.json();
}

export async function queryIndex(index, query, { rows = 6, start = 0, fq = [], fields, sort, fetcher = fetch } = {}) {
  if (!Object.hasOwn(INDEX_FIELDS, index)) throw new Error(`Unbekannter Suchindex. Erlaubt: ${Object.keys(INDEX_FIELDS).join(', ')}.`);
  if (typeof query !== 'string' || !query.trim()) throw new Error('Eine Suchabfrage ist erforderlich.');
  if (!Number.isInteger(rows) || rows < 0 || rows > 50 || !Number.isInteger(start) || start < 0) {
    throw new Error('rows muss 0–50 und start eine nichtnegative Ganzzahl sein.');
  }
  const filters = Array.isArray(fq) ? fq : [fq];
  if (filters.some(value => typeof value !== 'string' || !value.trim()) ||
      [fields, sort].some(value => value !== undefined && (typeof value !== 'string' || !value.trim()))) {
    throw new Error('Filter, Felder und Sortierung müssen nichtleere Zeichenketten sein.');
  }
  const url = new URL(`${API}/search/index/${index}/select`);
  url.search = new URLSearchParams({ q: query, rows: String(rows), start: String(start), wt: 'json', fl: fields ?? INDEX_FIELDS[index] });
  for (const filter of filters) url.searchParams.append('fq', filter);
  if (sort !== undefined) url.searchParams.set('sort', sort);
  const data = await json(url.href, fetcher);
  if (!Array.isArray(data.response?.docs)) throw new Error('Unerwartete Suchantwort der DDB.');
  return {
    index, query, filters, requestUrl: url.href, retrievedAt: new Date().toISOString(),
    response: data.response, responseHeader: data.responseHeader ?? null,
  };
}

export async function search(query, { rows = 6, start = 0, fetcher = fetch } = {}) {
  if (!query?.trim()) throw new Error('Ein Suchbegriff ist erforderlich.');
  if (!Number.isInteger(rows) || rows < 1 || rows > 50 || !Number.isInteger(start) || start < 0) {
    throw new Error('rows muss 1–50 und start eine nichtnegative Ganzzahl sein.');
  }
  const data = await queryIndex('search', query, { rows, start, fetcher });
  return {
    query, total: data.response.numFound, start: data.response.start,
    items: data.response.docs.map(doc => ({
      objectId: doc.id, portalUrl: portal(doc.id), title: doc.title ?? null, label: doc.label ?? null,
      institutions: list(doc.provider), preview: list(doc.preview),
    })),
  };
}

async function readMedia(id, fetcher, { strict = false } = {}) {
  const url = itemEndpoint(id, 'binaries');
  const data = await json(url, fetcher);
  if (!isObject(data) || (!Object.hasOwn(data, 'binary') && Object.keys(data).length)) {
    throw new Error(`Unerwartete Medienliste der DDB: ${url}`);
  }
  const items = list(data.binary);
  const usable = items.filter(item => typeof item?.ref === 'string' && item.ref);
  if (strict && usable.length !== items.length) throw new Error(`Ungültiger Medieneintrag der DDB: ${url}`);
  return usable;
}

export async function media(input, { fetcher = fetch } = {}) {
  const id = objectId(input);
  return { objectId: id, portalUrl: portal(id), media: await readMedia(id, fetcher) };
}

export async function record(input, { fetcher = fetch } = {}) {
  const id = objectId(input);
  const viewUrl = itemEndpoint(id, 'view');
  const view = await json(viewUrl, fetcher);
  const item = view?.item;
  if (!isObject(item) || (item.institution != null && !isObject(item.institution))) {
    throw new Error(`Unerwartete Objektansicht der DDB: ${viewUrl}`);
  }
  const groups = list(item.fields);
  if (groups.some(group => !isObject(group) || typeof group.usage !== 'string' ||
      list(group.field).some(field => !isObject(field)))) {
    throw new Error(`Unerwartete Feldgruppe der DDB: ${viewUrl}`);
  }
  const items = await readMedia(id, fetcher, { strict: true });
  return {
    objectId: id, portalUrl: portal(id), viewUrl, binariesUrl: itemEndpoint(id, 'binaries'),
    retrievedAt: new Date().toISOString(), viewTitle: item.title ?? null, providerRecordUrl: webLink(item.origin),
    institution: item.institution?.name ?? null, institutionUrl: webLink(item.institution?.url),
    displayFields: groups.filter(group => group.usage === 'display'), viewers: item.viewers ?? null, media: items,
  };
}

function select(items, ref) {
  if (ref) {
    const matches = items.filter(item => item.ref === ref);
    if (matches.length === 1) return matches[0];
    throw new Error('Medienreferenz nicht eindeutig aktuell. Medienliste neu lesen und das Medium auswählen.');
  }
  const images = items.filter(item => /^image\//i.test(item.mimetype || ''));
  const primary = images.filter(item => item.primary === true || item.primary === 'true');
  if (primary.length === 1) return primary[0];
  if (images.length === 1) return images[0];
  if (items.length === 1 && !items[0].mimetype) return items[0];
  throw new Error('Kein eindeutig ausgewähltes Bild. Mit media prüfen und --ref angeben.');
}

function matchRef(previous, items) {
  const unchanged = items.filter(item => item.ref === previous.ref);
  if (unchanged.length === 1) return unchanged[0];
  const matches = items.filter(item => {
    if (previous.local_pathname) return item.local_pathname === previous.local_pathname;
    return previous.name && item.name === previous.name && item.name2 === previous.name2 &&
      item.position === previous.position && item.mimetype === previous.mimetype;
  });
  if (matches.length !== 1) throw new Error('Medium nach 404 nicht eindeutig wiedergefunden. Erneut auswählen.');
  return matches[0];
}

async function retrieve(item, size, fetcher) {
  const encoded = encodeURIComponent(item.ref);
  const base = `${IIIF}/${encoded}`;
  let isImage = /^image\//i.test(item.mimetype || '');
  if (!item.mimetype) {
    try {
      const info = await json(`${base}/info.json`, fetcher);
      isImage = Number.isFinite(info.width) && Number.isFinite(info.height);
    } catch (error) {
      if (![400, 404, 415].includes(error.status)) throw error;
    }
  }
  const url = isImage ? `${base}/full/${size}/0/default.jpg` : `${BINARY}/${encoded}`;
  const response = await request(url, isImage ? 'image/jpeg' : '*/*', fetcher);
  const type = mime(response);
  const expected = (item.mimetype || '').split(';')[0].trim().toLowerCase();
  if ((isImage && type !== 'image/jpeg') || (!isImage && expected && type !== expected) ||
      (!isImage && !expected && (!type || ['text/html', 'application/json', 'application/xml'].includes(type)))) {
    await response.body?.cancel();
    throw new Error(`Unerwarteter Content-Type ${type || '(fehlt)'}: ${url}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length || (isImage && (bytes[0] !== 0xff || bytes[1] !== 0xd8))) {
    throw new Error('Leere Datei oder ungültiges JPEG erhalten.');
  }
  return { bytes, mimeType: type, downloadUrl: url };
}

export async function download(input, { ref, size = 'max', fetcher = fetch } = {}) {
  if (!/^(?:max|full|![1-9]\d{0,4},[1-9]\d{0,4})$/.test(size)) {
    throw new Error('Unterstützte Größen: max, full oder !BREITE,HÖHE.');
  }
  const resolved = await media(input, { fetcher });
  let chosen = select(resolved.media, ref);
  let result;
  try {
    result = await retrieve(chosen, size, fetcher);
  } catch (error) {
    if (error.status !== 404) throw error;
    const updated = await media(resolved.objectId, { fetcher });
    chosen = matchRef(chosen, updated.media);
    result = await retrieve(chosen, size, fetcher);
  }
  return {
    ...result, objectId: resolved.objectId, portalUrl: resolved.portalUrl,
    mediaRef: chosen.ref, mediaMetadata: chosen, retrievedAt: new Date().toISOString(),
  };
}

export async function main(args) {
  const [command, input, ...rest] = args;
  if (!['search', 'query', 'record', 'media', 'download'].includes(command) || !input) {
    throw new Error('Aufruf: ddb.mjs search SUCHBEGRIFF [--rows 6] [--start 0] | query INDEX ABFRAGE [--fq FILTER] [--fields FELDER] [--sort SORTIERUNG] [--rows 6] [--start 0] | record ID_ODER_PORTALLINK | media ID | download ID --output DATEI [--ref UUID] [--size max]');
  }
  const indexQuery = command === 'query' ? rest.shift() : undefined;
  const allowed = command === 'query' ? ['rows', 'start', 'fq', 'fields', 'sort'] : command === 'search' ? ['rows', 'start'] : command === 'download' ? ['output', 'ref', 'size'] : [];
  const options = {};
  for (let i = 0; i < rest.length; i += 2) {
    const key = rest[i].replace(/^--/, '');
    if (!rest[i].startsWith('--') || !allowed.includes(key) || !rest[i + 1] || (key !== 'fq' && options[key] !== undefined)) {
      throw new Error(`Unbekannte, doppelte oder unvollständige Option: ${rest[i]}`);
    }
    if (key === 'fq') (options.fq ??= []).push(rest[i + 1]);
    else options[key] = ['rows', 'start'].includes(key) ? Number(rest[i + 1]) : rest[i + 1];
  }
  if (command === 'query') return queryIndex(input, indexQuery, options);
  if (command === 'search') return search(input, options);
  if (command === 'record') return record(input);
  if (command === 'media') return media(input);
  if (!options.output) throw new Error('--output DATEI fehlt.');
  const result = await download(input, options);
  const target = path.resolve(options.output);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, result.bytes, { flag: 'wx' });
  const { bytes, ...metadata } = result;
  return { ...metadata, file: options.output, bytes: bytes.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { console.log(JSON.stringify(await main(process.argv.slice(2)), null, 2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
