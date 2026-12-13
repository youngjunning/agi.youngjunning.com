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
  return decodeHtml(plain(value).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function decodeHtml(value) {
  return value.replace(/&(?:amp|quot|apos|lt|gt|#(\d+)|#x([0-9a-f]+));/gi, (match, decimal, hex) => {
    if (decimal || hex) {
      const code = Number.parseInt(decimal ?? hex, hex ? 16 : 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    }
    return { '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>' }[match.toLowerCase()] ?? match;
  });
}

function httpUrl(value, base) {
  try {
    const raw = plain(value);
    if (!raw) return null;
    const url = new URL(raw, base);
    if (!['https:', 'http:'].includes(url.protocol)) return null;
    if (url.hostname === 'arxiv.org' && /^\/abs\/\d{4}\.\d+v\d+$/.test(url.pathname)) url.pathname = url.pathname.replace(/v\d+$/, '');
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
    const result = item(source, title, entryLink(entry, source.url), entry.pubDate ?? entry.published ?? entry.updated ?? entry['dc:date'], source.category === '论文' ? '论文' : '文章');
    return result ? [result] : [];
  }).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, source.maxPerScan ?? Infinity);
}

export function parseSitemap(xml, source, now = Date.now()) {
  const document = parser.parse(xml);
  const entries = document?.urlset?.url;
  if (!entries) throw new Error(`Invalid sitemap: ${source.id}`);
  const origin = new URL(source.url).origin;
  return (Array.isArray(entries) ? entries : [entries]).flatMap((entry) => {
    const url = httpUrl(entry.loc, source.url);
    const changed = Date.parse(plain(entry.lastmod));
    if (!url || new URL(url).origin !== origin || !new URL(url).pathname.startsWith(source.pathPrefix) || !Number.isFinite(changed) || changed < now - maxAgeMs || changed > now + 60 * 60 * 1000) return [];
    return [{ url, changedAt: new Date(changed).toISOString() }];
  }).sort((a, b) => b.changedAt.localeCompare(a.changedAt));
}

function metaValue(html, key) {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    if (tag.match(/\b(?:property|name)=["']([^"']+)["']/i)?.[1] !== key) continue;
    const value = tag.match(/\bcontent=["']([^"']*)["']/i)?.[1];
    if (value) return decodeHtml(value);
  }
  return null;
}

export function parseArticleHtml(html, source, url) {
  const title = metaValue(html, 'og:title');
  const date = metaValue(html, 'article:published_time');
  return item(source, title, url, date, '文章');
}

export function parseHuggingFaceModels(payload, source) {
  if (!Array.isArray(payload)) throw new Error(`Invalid model list: ${source.id}`);
  return payload.flatMap((model) => {
    if (typeof model?.id !== 'string' || !model.id.startsWith(`${source.organization}/`) || !/^[\w.-]+\/[\w.-]+$/.test(model.id)) return [];
    const result = item(source, model.id.split('/')[1], `https://huggingface.co/${model.id}`, model.createdAt, '模型仓库');
    return result ? [result] : [];
  }).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, source.maxPerScan ?? Infinity);
}

export async function settleWithConcurrency(entries, worker, limit = 8) {
  const results = new Array(entries.length);
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(limit, entries.length) }, async () => {
    while (cursor < entries.length) {
      const index = cursor++;
      try { results[index] = { status: 'fulfilled', value: await worker(entries[index]) }; }
      catch (reason) { results[index] = { status: 'rejected', reason }; }
    }
  }));
  return results;
}

export async function fetchWithRetry(url, options, request = fetch) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await request(url, { ...options, signal: AbortSignal.timeout(20_000) });
      if (response.ok || ![429, 500, 502, 503, 504].includes(response.status) || attempt === 1) return response;
    } catch (error) {
      if (attempt === 1) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
}

export function parseReleases(payload, source) {
  if (!Array.isArray(payload)) throw new Error(`Invalid releases: ${source.id}`);
  return payload.flatMap((release) => {
    const tag = plain(release?.tag_name);
    if (source.tagPrefix && !tag.startsWith(source.tagPrefix)) return [];
    const version = tag.slice(source.tagPrefix?.length ?? 0);
    if (release?.draft || release?.prerelease || !/^v?\d+\.\d+(?:\.\d+){0,2}$/.test(version)) return [];
    const prefix = `https://github.com/${source.repository}/releases/tag/`;
    const url = httpUrl(release.html_url, prefix);
    if (!url?.startsWith(prefix)) return [];
    const result = item(source, `${source.name} ${version}`, url, release.published_at, '版本');
    return result ? [result] : [];
  }).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, source.maxPerScan ?? Infinity);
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
  } else if (source.format === 'huggingface-models') {
    if (!/^[\w.-]+$/.test(source.organization)) throw new Error(`Invalid model organization: ${source.id}`);
    url = `https://huggingface.co/api/models?author=${encodeURIComponent(source.organization)}&sort=createdAt&direction=-1&limit=30`;
  } else if (source.format === 'rss' || source.format === 'sitemap-articles') {
    url = httpUrl(source.url, source.url);
    if (!url || !url.startsWith('https://')) throw new Error(`Invalid feed URL: ${source.id}`);
  } else throw new Error(`Invalid source format: ${source.id}`);
  const response = await fetchWithRetry(url, {
    headers: { Accept: source.format === 'github-releases' ? 'application/vnd.github+json' : source.format === 'huggingface-models' ? 'application/json' : 'application/rss+xml, application/atom+xml, application/xml', 'User-Agent': 'agi-youngjunning-feed', ...(process.env.GH_TOKEN && source.format === 'github-releases' ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {}) },
  });
  if (!response.ok) throw new Error(`${source.id}: HTTP ${response.status}`);
  const body = await response.text();
  if (body.length > (source.maxBytes ?? 2_000_000)) throw new Error(`${source.id}: source too large`);
  if (source.format === 'rss') return parseRss(body, source);
  if (source.format === 'github-releases') return parseReleases(JSON.parse(body), source);
  if (source.format === 'huggingface-models') return parseHuggingFaceModels(JSON.parse(body), source);
  const candidates = parseSitemap(body, source);
  const pages = [];
  for (let offset = 0; offset < candidates.length; offset += 8) {
    pages.push(...await Promise.allSettled(candidates.slice(offset, offset + 8).map(async (candidate) => {
      const response = await fetch(candidate.url, { headers: { 'User-Agent': 'agi-youngjunning-feed' }, signal: AbortSignal.timeout(20_000) });
      if (!response.ok) throw new Error(`${candidate.url}: HTTP ${response.status}`);
      const html = await response.text();
      if (html.length > 1_000_000) throw new Error(`${candidate.url}: page too large`);
      return parseArticleHtml(html, source, candidate.url);
    })));
  }
  if (candidates.length && !pages.some((result) => result.status === 'fulfilled')) throw new Error(`${source.id}: all article requests failed`);
  return pages.flatMap((result) => result.status === 'fulfilled' && result.value ? [result.value] : []);
}

export async function scanFeed() {
  const sources = JSON.parse(await readFile(sourcesFile, 'utf8'));
  if (!Array.isArray(sources) || new Set(sources.map((source) => source.id)).size !== sources.length) throw new Error('Source IDs must be unique');
  const previous = JSON.parse(await readFile(outputFile, 'utf8').catch((error) => error.code === 'ENOENT' ? '{"schemaVersion":1,"items":[]}' : Promise.reject(error)));
  const settled = await settleWithConcurrency(sources, fetchSource);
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
