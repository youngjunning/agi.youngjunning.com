import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { fetchWithRetry, parseHuggingFaceModels, settleWithConcurrency } from './scan-feed.mjs';

const sourcesFile = new URL('../data/feed-sources.json', import.meta.url);
const outputFile = new URL('../data/model-catalog.json', import.meta.url);

export function mergeModelCatalog(previous, sources, results, now = Date.now()) {
  const watched = new Set(sources.map((source) => source.id));
  const items = [
    ...previous.filter((item) => watched.has(item.sourceId)),
    ...results.filter((result) => result.status === 'fulfilled').flatMap((result) => result.value),
  ];
  return [...new Map(items.filter((item) => {
    const created = Date.parse(item.publishedAt);
    return Number.isFinite(created) && created >= now - 180 * 24 * 60 * 60 * 1000 && created <= now + 60 * 60 * 1000;
  }).map((item) => [item.url, item])).values()]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.url.localeCompare(b.url));
}

async function fetchModelSource(source) {
  const url = `https://huggingface.co/api/models?author=${encodeURIComponent(source.organization)}&sort=createdAt&direction=-1&limit=30`;
  const response = await fetchWithRetry(url, { headers: { Accept: 'application/json', 'User-Agent': 'agi-youngjunning-model-catalog' } });
  if (!response.ok) throw new Error(`${source.id}: HTTP ${response.status}`);
  const body = await response.text();
  if (body.length > 2_000_000) throw new Error(`${source.id}: source too large`);
  return parseHuggingFaceModels(JSON.parse(body), { ...source, maxPerScan: 15 });
}

export async function scanModels() {
  const sources = JSON.parse(await readFile(sourcesFile, 'utf8')).filter((source) => source.format === 'huggingface-models');
  const previous = JSON.parse(await readFile(outputFile, 'utf8').catch((error) => error.code === 'ENOENT' ? '{"schemaVersion":1,"items":[]}' : Promise.reject(error)));
  const results = await settleWithConcurrency(sources, fetchModelSource);
  if (!results.some((result) => result.status === 'fulfilled')) throw new Error('All model sources failed');
  const items = mergeModelCatalog(previous.items ?? [], sources, results);
  const next = `${JSON.stringify({ schemaVersion: 1, items }, null, 2)}\n`;
  const current = await readFile(outputFile, 'utf8').catch((error) => error.code === 'ENOENT' ? '' : Promise.reject(error));
  if (next !== current) await writeFile(outputFile, next);
  results.forEach((result, index) => { if (result.status === 'rejected') process.stderr.write(`Warning: ${sources[index].id}: ${String(result.reason)}\n`); });
  process.stdout.write(`${next === current ? 'No changes' : 'Model catalog updated'}: ${items.length} repositories, ${results.filter((result) => result.status === 'fulfilled').length}/${sources.length} organizations\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await scanModels();
