import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchWithRetry, parseRss, parseReleases, parseSitemap, parseArticleHtml, parseHuggingFaceModels, mergeItems } from './scan-feed.mjs';

const source = { id: 'news', name: 'News', url: 'https://example.com/rss', category: '行业动态' };

test('reads RSS identity and date, and rejects unsafe links', () => {
  const items = parseRss('<rss><channel><item><title>Agent update</title><link>https://example.com/a?utm_source=x</link><pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate></item><item><title>Bad</title><link>javascript:alert(1)</link><pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate></item></channel></rss>', source);
  assert.equal(items.length, 1);
  assert.equal(items[0].url, 'https://example.com/a');
  assert.equal(items[0].publishedAt, '2026-12-12T00:00:00.000Z');
});

test('decodes numeric HTML entities in RSS titles', () => {
  const entries = parseRss('<rss><channel><item><title>METR&amp;#39;s evaluation</title><link>https://example.com/evaluation</link><pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate></item></channel></rss>', source);
  assert.equal(entries[0].title, "METR's evaluation");
});

test('matches short keywords as words rather than fragments', () => {
  const xml = '<rss><channel><item><title>Issue artifacts are now generally available</title><link>https://example.com/issue</link><pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate></item><item><title>AI agents arrive</title><link>https://example.com/ai</link><pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate></item></channel></rss>';
  assert.deepEqual(parseRss(xml, { ...source, keywords: ['ai'] }).map((entry) => entry.title), ['AI agents arrive']);
});

test('reads arXiv dates and bounds each daily paper batch', () => {
  const xml = '<rss><channel><item><title>Agent reasoning</title><link>https://arxiv.org/abs/2601.00001</link><dc:date>2026-12-12T00:00:00Z</dc:date></item><item><title>Agent planning</title><link>https://arxiv.org/abs/2601.00002</link><dc:date>2026-12-11T00:00:00Z</dc:date></item></channel></rss>';
  const entries = parseRss(xml, { ...source, category: '论文', keywords: ['agent'], maxPerScan: 1 });
  assert.equal(entries.length, 1);
  assert.equal(entries[0].kind, '论文');
  assert.equal(entries[0].publishedAt, '2026-12-12T00:00:00.000Z');
});

test('reads only recent newsroom URLs and original article metadata', () => {
  const newsroom = { ...source, url: 'https://www.anthropic.com/sitemap.xml', pathPrefix: '/news/' };
  const xml = '<urlset><url><loc>https://www.anthropic.com/news/agents</loc><lastmod>2026-12-12T00:00:00Z</lastmod></url><url><loc>https://www.anthropic.com/careers</loc><lastmod>2026-12-12T00:00:00Z</lastmod></url><url><loc>https://evil.example/news/agents</loc><lastmod>2026-12-12T00:00:00Z</lastmod></url></urlset>';
  assert.deepEqual(parseSitemap(xml, newsroom, Date.parse('2026-12-13T00:00:00Z')).map((entry) => entry.url), ['https://www.anthropic.com/news/agents']);
  const entry = parseArticleHtml('<meta property="og:title" content="Agents &amp; tools"/><meta property="article:published_time" content="2026-12-11T00:00:00Z"/>', newsroom, 'https://www.anthropic.com/news/agents');
  assert.equal(entry.title, 'Agents & tools');
  assert.equal(entry.publishedAt, '2026-12-11T00:00:00.000Z');
});

test('keeps all recent sitemap candidates before checking article publication dates', () => {
  const newsroom = { ...source, url: 'https://www.anthropic.com/sitemap.xml', pathPrefix: '/news/' };
  const urls = Array.from({ length: 35 }, (_, index) => `<url><loc>https://www.anthropic.com/news/article-${index}</loc><lastmod>2026-12-12T00:00:00Z</lastmod></url>`).join('');
  const candidates = parseSitemap(`<urlset>${urls}</urlset>`, newsroom, Date.parse('2026-12-13T00:00:00Z'));
  assert.equal(candidates.length, 35);
  assert.ok(candidates.some((candidate) => candidate.url.endsWith('/article-34')));
});

test('accepts model repositories only from the configured publisher', () => {
  const entries = parseHuggingFaceModels([
    { id: 'Qwen/Qwen4-35B', createdAt: '2026-12-03T00:00:00Z' },
    { id: 'someone/Qwen4-35B', createdAt: '2026-12-03T00:00:00Z' },
  ], { ...source, organization: 'Qwen' });
  assert.deepEqual(entries.map((entry) => entry.url), ['https://huggingface.co/Qwen/Qwen4-35B']);
});

test('limits model repository entries per organization', () => {
  const entries = parseHuggingFaceModels([
    { id: 'Qwen/old', createdAt: '2026-12-01T00:00:00Z' },
    { id: 'Qwen/new', createdAt: '2026-12-12T00:00:00Z' },
  ], { ...source, organization: 'Qwen', maxPerScan: 1 });
  assert.deepEqual(entries.map((entry) => entry.title), ['new']);
});

test('retries a transient source failure but leaves a permanent 404 alone', async () => {
  let attempts = 0;
  const recovered = await fetchWithRetry('https://example.com', {}, async () => {
    attempts++;
    return { ok: attempts === 2, status: attempts === 1 ? 503 : 200 };
  });
  assert.equal(recovered.status, 200);
  assert.equal(attempts, 2);
  const notFound = await fetchWithRetry('https://example.com', {}, async () => {
    attempts++;
    return { ok: false, status: 404 };
  });
  assert.equal(notFound.status, 404);
  assert.equal(attempts, 3);
});

test('keeps only stable releases from the watched repository', () => {
  const items = parseReleases([
    { tag_name: 'v1.2.0', html_url: 'https://github.com/example/repo/releases/tag/v1.2.0', published_at: '2026-12-12T00:00:00Z' },
    { tag_name: 'v1.3.0', html_url: 'https://github.com/example/repo/releases/tag/v1.3.0', published_at: '2026-12-12T00:00:00Z', prerelease: true },
    { tag_name: 'v1.4.0', html_url: 'https://evil.example/release', published_at: '2026-12-12T00:00:00Z' },
  ], { id: 'repo', name: 'Repo', repository: 'example/repo', category: '智能体' });
  assert.equal(items.length, 1);
});

test('accepts a configured package release tag without unrelated packages', () => {
  const entries = parseReleases([
    { tag_name: 'ai@7.1.5', html_url: 'https://github.com/vercel/ai/releases/tag/ai%407.1.5', published_at: '2026-12-12T00:00:00Z' },
    { tag_name: 'provider@7.1.5', html_url: 'https://github.com/vercel/ai/releases/tag/provider%407.1.5', published_at: '2026-12-12T00:00:00Z' },
  ], { id: 'vercel', name: 'Vercel AI SDK', repository: 'vercel/ai', category: 'Agent Runtime', tagPrefix: 'ai@' });
  assert.deepEqual(entries.map((entry) => entry.title), ['Vercel AI SDK 7.1.5']);
});

test('reads stable releases with publisher-specific tag prefixes', () => {
  for (const [repository, tagPrefix, accepted, ignored] of [
    ['openai/codex', 'rust-v', 'rust-v0.177.4', 'v0.177.4'],
    ['browserbase/stagehand', '@browserbasehq/stagehand@', '@browserbasehq/stagehand@3.7.5', 'stagehand-server-v3/v3.7.7'],
    ['puppeteer/puppeteer', 'puppeteer-v', 'puppeteer-v26.1.0', 'puppeteer-core-v26.1.0'],
    ['ray-project/ray', 'ray-', 'ray-2.61.0', 'ray-2.61.0-rc1'],
  ]) {
    const source = { id: 'prefixed', name: 'Prefixed', repository, category: '开发工具', tagPrefix };
    const releases = [accepted, ignored].map((tag_name) => ({ tag_name, html_url: `https://github.com/${repository}/releases/tag/${encodeURIComponent(tag_name)}`, published_at: '2026-12-12T00:00:00Z' }));
    assert.deepEqual(parseReleases(releases, source).map((entry) => entry.url), [releases[0].html_url]);
  }
});

test('retains recent history when sources remove entries from their feeds', () => {
  const old = [
    { id: 'a', sourceId: 'working', url: 'https://example.com/old', publishedAt: '2026-12-10T00:00:00Z' },
    { id: 'b', sourceId: 'failed', url: 'https://example.com/keep', publishedAt: '2026-12-11T00:00:00Z' },
  ];
  const next = mergeItems(old, [
    { ok: true, sourceId: 'working', items: [{ id: 'c', sourceId: 'working', url: 'https://example.com/new', publishedAt: '2026-12-12T00:00:00Z' }] },
    { ok: false, sourceId: 'failed' },
  ], Date.parse('2026-12-13T00:00:00Z'));
  assert.deepEqual(next.map((entry) => entry.id), ['c', 'b', 'a']);
});

test('preserves failed-source items even when healthy sources are busy', () => {
  const old = [{ id: 'old', sourceId: 'failed', url: 'https://example.com/old', publishedAt: '2026-12-01T00:00:00Z' }];
  const results = [{ ok: false, sourceId: 'failed' }, ...Array.from({ length: 6 }, (_, index) => ({
    ok: true, sourceId: `ok-${index}`, items: Array.from({ length: 25 }, (_, item) => ({ id: `${index}-${item}`, sourceId: `ok-${index}`, url: `https://example.com/${index}/${item}`, publishedAt: '2026-12-12T00:00:00Z' })),
  }))];
  assert.ok(mergeItems(old, results, Date.parse('2026-12-13T00:00:00Z')).some((entry) => entry.id === 'old'));
});
