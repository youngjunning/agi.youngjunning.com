import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const watchFile = new URL('../data/source-watch.json', import.meta.url);
const outputFile = new URL('../data/release-candidates.json', import.meta.url);

export function normalizeRelease(source, release) {
  const prefix = `https://github.com/${source.repository}/releases/tag/`;
  if (!/^[\w.-]+\/[\w.-]+$/.test(source.repository)) throw new Error(`Invalid repository: ${source.id}`);
  if (typeof release.tag_name !== 'string' || !release.tag_name || release.tag_name.length > 80) throw new Error(`Invalid tag: ${source.id}`);
  if (typeof release.html_url !== 'string' || !release.html_url.startsWith(prefix)) throw new Error(`Invalid release URL: ${source.id}`);
  if (!release.published_at || Number.isNaN(Date.parse(release.published_at))) throw new Error(`Invalid publication date: ${source.id}`);
  return {
    id: source.id,
    category: source.category,
    name: source.name,
    repository: source.repository,
    version: release.tag_name,
    publishedAt: release.published_at,
    url: release.html_url,
  };
}

async function latestRelease(source) {
  const response = await fetch(`https://api.github.com/repos/${source.repository}/releases/latest`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'agi-youngjunning-source-watch',
      ...(process.env.GH_TOKEN ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {}),
    },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`${source.repository}: GitHub API returned ${response.status}`);
  return normalizeRelease(source, await response.json());
}

async function main() {
  const sources = JSON.parse(await readFile(watchFile, 'utf8'));
  if (!Array.isArray(sources) || new Set(sources.map((source) => source.id)).size !== sources.length) throw new Error('Source IDs must be unique');
  const candidates = await Promise.all(sources.map(latestRelease));
  const next = `${JSON.stringify({ schemaVersion: 1, candidates }, null, 2)}\n`;
  const current = await readFile(outputFile, 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return '';
    throw error;
  });
  if (next !== current) await writeFile(outputFile, next);
  process.stdout.write(`${next === current ? 'No release changes' : 'Release candidates updated'}: ${candidates.length} sources\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
