import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { outcomes } from '../scripts/outcomes.mjs'

function setup(t) {
  const temp = mkdtempSync(join(tmpdir(), 'top1-outcomes-'))
  t.after(() => rmSync(temp, { recursive: true, force: true }))
  return join(temp, 'private')
}

test('empty review is read-only and unknown input never persists', t => {
  const dir = setup(t)
  assert.deepEqual(outcomes(dir, ['review']), [])
  for (const args of [['pass', 'private text'], ['pass', 'perf-batching', 'extra'], ['run']]) {
    assert.throws(() => outcomes(dir, args))
  }
  assert.equal(existsSync(dir), false)
})

test('independent days, failure precedence, recovery and expiry', t => {
  const dir = setup(t)
  const method = 'perf-batching'
  const record = (day, action) => outcomes(dir, [action, method], day)
  const hint = [{ method, hint: 'consider' }]
  const caution = [{ method, hint: 'recheck' }]
  assert.deepEqual(record(1, 'pass'), [])
  assert.deepEqual(record(1, 'pass'), [])
  assert.deepEqual(record(2, 'pass'), hint)
  assert.deepEqual(record(2, 'fail'), caution)
  assert.deepEqual(record(2, 'pass'), caution)
  assert.deepEqual(record(3, 'pass'), [])
  assert.deepEqual(record(4, 'pass'), hint)
  assert.deepEqual(outcomes(dir, ['review'], 5), hint)
  assert.deepEqual(outcomes(dir, ['review'], 33), [])
})

test('a later failure revokes only that method', t => {
  const dir = setup(t)
  for (const day of [1, 2]) {
    for (const method of ['context-reuse', 'perf-streaming']) outcomes(dir, ['pass', method], day)
  }
  assert.deepEqual(outcomes(dir, ['fail', 'context-reuse'], 3), [
    { method: 'perf-streaming', hint: 'consider' }, { method: 'context-reuse', hint: 'recheck' }
  ])
})
