import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseRss, parseReleases, mergeItems } from './scan-feed.mjs';

const source = { id: 'news', name: 'News', url: 'https://example.com/rss', category: '行业动态' };

test('reads RSS identity and date, and rejects unsafe links', () => {
  const items = parseRss('<rss><channel><item><title>Agent update</title><link>https://example.com/a?utm_source=x</link><pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate></item><item><title>Bad</title><link>javascript:alert(1)</link><pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate></item></channel></rss>', source);
  assert.equal(items.length, 1);
  assert.equal(items[0].url, 'https://example.com/a');
  assert.equal(items[0].publishedAt, '2026-12-12T00:00:00.000Z');
});

test('matches short keywords as words rather than fragments', () => {
  const xml = '<rss><channel><item><title>Issue artifacts are now generally available</title><link>https://example.com/issue</link><pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate></item><item><title>AI agents arrive</title><link>https://example.com/ai</link><pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate></item></channel></rss>';
  assert.deepEqual(parseRss(xml, { ...source, keywords: ['ai'] }).map((entry) => entry.title), ['AI agents arrive']);
});

test('keeps only stable releases from the watched repository', () => {
  const items = parseReleases([
    { tag_name: 'v1.2.0', html_url: 'https://github.com/example/repo/releases/tag/v1.2.0', published_at: '2026-12-12T00:00:00Z' },
    { tag_name: 'v1.3.0', html_url: 'https://github.com/example/repo/releases/tag/v1.3.0', published_at: '2026-12-12T00:00:00Z', prerelease: true },
    { tag_name: 'v1.4.0', html_url: 'https://evil.example/release', published_at: '2026-12-12T00:00:00Z' },
  ], { id: 'repo', name: 'Repo', repository: 'example/repo', category: '智能体' });
  assert.equal(items.length, 1);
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
