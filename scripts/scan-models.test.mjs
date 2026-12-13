import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mergeModelCatalog } from './scan-models.mjs';
import { settleWithConcurrency } from './scan-feed.mjs';

test('keeps recent repository history for successful and failed organizations', () => {
  const previous = [
    { sourceId: 'working', url: 'https://huggingface.co/working/old', publishedAt: '2026-12-01T00:00:00Z' },
    { sourceId: 'failed', url: 'https://huggingface.co/failed/keep', publishedAt: '2026-12-02T00:00:00Z' },
  ];
  const sources = [{ id: 'working' }, { id: 'failed' }];
  const results = [
    { status: 'fulfilled', value: [{ sourceId: 'working', url: 'https://huggingface.co/working/new', publishedAt: '2026-12-03T00:00:00Z' }] },
    { status: 'rejected', reason: Error('timeout') },
  ];
  assert.deepEqual(mergeModelCatalog(previous, sources, results, Date.parse('2026-12-13T00:00:00Z')).map((item) => item.url), ['https://huggingface.co/working/new', 'https://huggingface.co/failed/keep', 'https://huggingface.co/working/old']);
});

test('deduplicates refreshed repositories and expires old history', () => {
  const current = { sourceId: 'models', url: 'https://huggingface.co/models/current', publishedAt: '2026-12-01T00:00:00Z' };
  const old = { sourceId: 'models', url: 'https://huggingface.co/models/old', publishedAt: '2026-01-01T00:00:00Z' };
  const results = [{ status: 'fulfilled', value: [current] }];
  assert.deepEqual(mergeModelCatalog([current, old], [{ id: 'models' }], results, Date.parse('2026-12-13T00:00:00Z')).map((item) => item.url), [current.url]);
});

test('bounds requests and retains source order across failures', async () => {
  let active = 0;
  let peak = 0;
  const results = await settleWithConcurrency([0, 1, 2, 3, 4], async (value) => {
    active++;
    peak = Math.max(peak, active);
    await new Promise((resolve) => setTimeout(resolve, (5 - value) * 2));
    active--;
    if (value === 2) throw Error('failed');
    return value * 10;
  }, 2);
  assert.equal(peak, 2);
  assert.deepEqual(results.map((item) => item.status), ['fulfilled', 'fulfilled', 'rejected', 'fulfilled', 'fulfilled']);
  assert.equal(results[4].value, 40);
});
