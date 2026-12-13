import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { XMLParser } from 'fast-xml-parser';

const sourcesFile = new URL('../data/feed-sources.json', import.meta.url);
const outputFile = new URL('../data/feed.json', import.meta.url);
const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', textNodeName: '#text', trimValues: true });
const maxAgeMs = 45 * 24 * 60 * 60 * 1000;

function plain(value) {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number') return String(value);
  if (value && typeof value === 'object') return plain(value['#text']);
  return '';
}

function clean(value) {
  return plain(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function httpUrl(value, base) {
  try {
    const raw = plain(value);
    if (!raw) return null;
    const url = new URL(raw, base);
    if (!['https:', 'http:'].includes(url.protocol)) return null;
    url.hash = '';
    for (const key of [...url.searchParams.keys()]) if (/^utm_|^fbclid$|^gclid$/i.test(key)) url.searchParams.delete(key);
    return url.href;
  } catch { return null; }
}

function entryLink(entry, base) {
  for (const link of Array.isArray(entry.link) ? entry.link : [entry.link]) {
    const value = typeof link === 'object' && link ? link['@_href'] : link;
    const url = httpUrl(value, base);
    if (url) return url;
  }
  return httpUrl(entry.guid, base);
}

function item(source, title, url, date, kind) {
  const published = Date.parse(plain(date));
  if (!title || !url || !Number.isFinite(published)) return null;
  return {
    id: createHash('sha256').update(url).digest('hex').slice(0, 20),
    sourceId: source.id, source: source.name, category: source.category,
    kind, title: clean(title).slice(0, 240), publishedAt: new Date(published).toISOString(), url,
  };
}

export function parseRss(xml, source) {
  const document = parser.parse(xml);
  const channel = document?.rss?.channel ?? document?.feed;
  if (!channel || typeof channel !== 'object') throw new Error(`Invalid RSS/Atom: ${source.id}`);
  const entries = channel.item ?? channel.entry ?? [];
  return (Array.isArray(entries) ? entries : [entries]).flatMap((entry) => {
    const title = clean(entry.title);
    if (source.keywords?.length && !source.keywords.some((word) => {
      const needle = word.toLowerCase();
      const haystack = title.toLowerCase();
      if (needle.length > 3) return haystack.includes(needle);
      return haystack.split(/[^a-z0-9]+/).includes(needle);
    })) return [];
    const result = item(source, title, entryLink(entry, source.url), entry.pubDate ?? entry.published ?? entry.updated, '文章');
    return result ? [result] : [];
  });
}

export function parseReleases(payload, source) {
  if (!Array.isArray(payload)) throw new Error(`Invalid releases: ${source.id}`);
  return payload.flatMap((release) => {
    if (release?.draft || release?.prerelease || !/^v?\d+\.\d+(?:\.\d+){0,2}$/.test(plain(release?.tag_name))) return [];
    const prefix = `https://github.com/${source.repository}/releases/tag/`;
    const url = httpUrl(release.html_url, prefix);
    if (!url?.startsWith(prefix)) return [];
    const result = item(source, `${source.name} ${release.tag_name}`, url, release.published_at, '版本');
    return result ? [result] : [];
  });
}

export function mergeItems(previous, results, now = Date.now()) {
  const all = [
    ...previous,
    ...results.filter((result) => result.ok).flatMap((result) => result.items),
  ];
  const unique = new Map();
  for (const entry of all) {
    const date = Date.parse(entry.publishedAt);
    if (entry.id && entry.url && Number.isFinite(date) && date >= now - maxAgeMs && date <= now + 60 * 60 * 1000) unique.set(entry.url, entry);
  }
  return [...unique.values()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.url.localeCompare(b.url));
}

async function fetchSource(source) {
  if (!/^[a-z0-9-]+$/.test(source.id)) throw new Error(`Invalid source ID: ${source.id}`);
  let url;
  if (source.format === 'github-releases') {
    if (!/^[\w.-]+\/[\w.-]+$/.test(source.repository)) throw new Error(`Invalid repository: ${source.id}`);
    url = `https://api.github.com/repos/${source.repository}/releases?per_page=15`;
  } else if (source.format === 'rss') {
    url = httpUrl(source.url, source.url);
    if (!url || !url.startsWith('https://')) throw new Error(`Invalid feed URL: ${source.id}`);
  } else throw new Error(`Invalid source format: ${source.id}`);
  const response = await fetch(url, {
    headers: { Accept: source.format === 'rss' ? 'application/rss+xml, application/atom+xml, application/xml' : 'application/vnd.github+json', 'User-Agent': 'agi-youngjunning-feed', ...(process.env.GH_TOKEN && source.format === 'github-releases' ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {}) },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`${source.id}: HTTP ${response.status}`);
  const body = await response.text();
  if (body.length > 2_000_000) throw new Error(`${source.id}: source too large`);
  return source.format === 'rss' ? parseRss(body, source) : parseReleases(JSON.parse(body), source);
}

export async function scanFeed() {
  const sources = JSON.parse(await readFile(sourcesFile, 'utf8'));
  if (!Array.isArray(sources) || new Set(sources.map((source) => source.id)).size !== sources.length) throw new Error('Source IDs must be unique');
  const previous = JSON.parse(await readFile(outputFile, 'utf8').catch((error) => error.code === 'ENOENT' ? '{"schemaVersion":1,"items":[]}' : Promise.reject(error)));
  const settled = await Promise.allSettled(sources.map(fetchSource));
  const results = settled.map((result, index) => result.status === 'fulfilled'
    ? { ok: true, sourceId: sources[index].id, items: result.value }
    : { ok: false, sourceId: sources[index].id, error: `${sources[index].id}: ${String(result.reason)}` });
  if (!results.some((result) => result.ok)) throw new Error(`All sources failed: ${results.map((result) => result.error).join('; ')}`);
  const items = mergeItems(previous.items ?? [], results);
  const next = `${JSON.stringify({ schemaVersion: 1, items }, null, 2)}\n`;
  const current = await readFile(outputFile, 'utf8').catch((error) => error.code === 'ENOENT' ? '' : Promise.reject(error));
  if (next !== current) await writeFile(outputFile, next);
  for (const result of results.filter((result) => !result.ok)) process.stderr.write(`Warning: ${result.error}\n`);
  process.stdout.write(`${next === current ? 'No changes' : 'Feed updated'}: ${items.length} items, ${results.filter((result) => result.ok).length}/${sources.length} sources\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await scanFeed();
