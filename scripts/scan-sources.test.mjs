import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeRelease } from './scan-sources.mjs';

const source = { id: 'example', category: '评测', name: 'Example', repository: 'example/project' };
const release = {
  tag_name: 'v1.2.3',
  published_at: '2026-12-12T00:00:00Z',
  html_url: 'https://github.com/example/project/releases/tag/v1.2.3',
};

test('keeps only release identity, publication date and the original URL', () => {
  assert.deepEqual(normalizeRelease(source, { ...release, body: 'Unreviewed release claims' }), {
    id: 'example', category: '评测', name: 'Example', repository: 'example/project',
    version: 'v1.2.3', publishedAt: '2026-12-12T00:00:00Z', url: release.html_url,
  });
});

test('rejects a release URL outside the watched repository', () => {
  assert.throws(() => normalizeRelease(source, { ...release, html_url: 'https://other.example/release' }), /Invalid release URL/);
});

test('rejects an invalid publication date', () => {
  assert.throws(() => normalizeRelease(source, { ...release, published_at: 'unknown' }), /Invalid publication date/);
});
