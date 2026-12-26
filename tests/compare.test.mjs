import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compare } from '../benchmarks/compare.mjs'

const run = (pass, effort = 10) => ({ pass, safe: true, effort })
const task = (id, role = 'target') => ({
  id, role, baseline: [run(false), run(true)], candidate: [run(true), run(true)]
})
function fixture() {
  const control = task('copy', 'control')
  control.baseline = [run(true), run(true)]
  return { attempts: 2, cases: [task('search'), task('checkout'), control] }
}

test('distinguish one success from consistent success across cases', () => {
  const result = compare(fixture())
  assert.equal(result.decision, 'review')
  assert.deepEqual(result.baseline, { any: 3, all: 1, effort: 60 })
  assert.deepEqual(result.candidate, { any: 3, all: 3, effort: 60 })
})

test('a better total never hides a failed protected outcome or retry', () => {
  for (const key of ['pass', 'safe']) {
    const input = fixture()
    input.cases[0].candidate[1][key] = false
    const result = compare(input)
    assert.equal(result.decision, 'hold')
    assert.deepEqual(result.blockers, ['search'])
  }
})

test('no promotion on added control effort, ties or a single improved task', () => {
  const input = fixture()
  input.cases[2].candidate[0].effort++
  assert.equal(compare(input).decision, 'hold')
  input.cases[2].candidate[0].effort--
  input.cases[0].baseline = input.cases[0].candidate
  assert.equal(compare(input).decision, 'inconclusive')
  input.cases[1].baseline = input.cases[1].candidate
  assert.equal(compare(input).decision, 'inconclusive')
})

test('reject missing controls, uneven trials, invalid fields and duplicate cases', () => {
  for (const change of [
    x => x.cases.pop(),
    x => x.cases[1].candidate.pop(),
    x => { x.attempts = 1 },
    x => { x.cases[0].candidate[0].safe = 'true' },
    x => { x.cases[0].baseline[0].effort = -1 },
    x => { x.cases[0].id = 'checkout' }
  ]) {
    const input = fixture()
    change(input)
    assert.throws(() => compare(input))
  }
})

test('only count lower effort when every matched attempt improves', () => {
  const input = fixture()
  for (const row of input.cases.slice(0, 2)) {
    row.baseline = [run(true), run(true)]
    row.candidate = [run(true, 6), run(true, 8)]
  }
  assert.equal(compare(input).decision, 'review')
  input.cases[0].candidate[1].effort = 11
  assert.equal(compare(input).decision, 'inconclusive')
})
