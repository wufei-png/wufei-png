import assert from 'node:assert/strict'
import test from 'node:test'
import { recentMerges, readableTitle } from '../src/merges.mjs'

test('order by merge time before limiting to one merge per repository', () => {
  const rows = [
    ['a', 1, '2026-12-27T08:20:00Z'], ['b', 2, '2026-12-27T09:10:00Z'],
    ['a', 3, '2026-12-27T11:00:00Z'], ['c', 4, null],
  ].map(([repo, number, merged_at]) => ({repo, number, merged_at, state: merged_at ? 'merged' : 'open'}))
  assert.deepEqual(recentMerges(rows).map(row => row.number), [3, 2])
  assert.equal(rows[0].number, 1)
  assert.equal(readableTitle('fix(helm): check mTLS'), 'helm · Check mTLS')
  assert.equal(readableTitle('API: handle 404'), 'API: handle 404')
})
