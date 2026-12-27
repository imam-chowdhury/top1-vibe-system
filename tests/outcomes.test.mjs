import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'
import { outcomes } from '../scripts/outcomes.mjs'

const when = 'a list opens a detail view'
const back = ['back-button', when, 'keep the open item in the address, then test Back and refresh']

function setup(t) {
  const temp = mkdtempSync(join(tmpdir(), 'top1-outcomes-'))
  t.after(() => rmSync(temp, { recursive: true, force: true }))
  return join(temp, 'private')
}

test('empty review is read-only and private text or bad input never persists', t => {
  const dir = setup(t)
  assert.deepEqual(outcomes(dir, ['review']), [])
  for (const text of [
    'see https://example.com', 'write to someone@example.com', 'open C:\\work', 'read /home/someone/app', 'run `this`',
    'call 01700000000', 'call ০১৭০০০০০০০০', 'use ' + 'a1'.repeat(16), ' ', 'word '.repeat(41)
  ]) assert.throws(() => outcomes(dir, ['learn', 'back-button', when, text]), RangeError, text)
  for (const args of [[], ['run'], ['constructor', 'back-button'], ['pass', 'Private Name'], ['learn', 'back-button', when], ['review', 'back-button']]) {
    assert.throws(() => outcomes(dir, args), RangeError)
  }
  assert.equal(existsSync(dir), false)
})

test('independent days, failure precedence, recovery and expiry', t => {
  const dir = setup(t)
  const hint = (day, ...args) => outcomes(dir, args, day)[0].hint
  assert.equal(hint(1, 'learn', ...back), 'try')
  assert.equal(hint(1, 'pass', 'back-button'), 'try')
  assert.equal(hint(2, 'pass', 'back-button'), 'trusted')
  assert.equal(hint(2, 'fail', 'back-button'), 'recheck')
  assert.equal(hint(2, 'pass', 'back-button'), 'recheck')
  assert.equal(hint(3, 'pass', 'back-button'), 'try')
  assert.equal(hint(4, 'learn', ...back), 'trusted')
  assert.deepEqual(outcomes(dir, ['review'], 5), [{ id: 'back-button', hint: 'trusted', when, do: back[2] }])
  assert.equal(hint(34, 'review'), 'recheck')
})

test('new wording starts again, preferences always hold and only the named lesson changes', t => {
  const dir = setup(t)
  for (const day of [1, 2]) {
    outcomes(dir, ['learn', ...back], day)
    outcomes(dir, ['learn', 'stream-files', 'a large file is imported', 'read it in pieces'], day)
  }
  const state = (...args) => outcomes(dir, args, 40).map(row => row.id + ' ' + row.hint)
  outcomes(dir, ['prefer', 'plain-words', 'reporting results', 'সহজ বাংলায় ছোট করে লেখো'], 2)
  assert.deepEqual(outcomes(dir, ['review'], 3).map(row => row.id), ['plain-words', 'back-button', 'stream-files'])
  assert.deepEqual(state('learn', 'back-button', when, 'use the history API'), ['plain-words follow', 'back-button try', 'stream-files recheck'])
  assert.deepEqual(state('fail', 'back-button'), ['plain-words follow', 'back-button recheck', 'stream-files recheck'])
  assert.deepEqual(state('forget', 'back-button'), ['plain-words follow', 'stream-files recheck'])
  assert.throws(() => state('pass', 'back-button'), /No lesson is called back-button/)
})

test('a store from the previous version still opens and a full list refuses politely', t => {
  const dir = setup(t)
  mkdirSync(dir)
  const old = new DatabaseSync(join(dir, 'outcomes-v1.sqlite'))
  old.exec(`CREATE TABLE observations (method TEXT, day INTEGER, ok INTEGER, PRIMARY KEY(method, day)) STRICT;
    INSERT INTO observations VALUES ('perf-batching', 1, 1);`)
  assert.deepEqual(outcomes(dir, ['review'], 2), [])
  assert.equal(outcomes(dir, ['learn', ...back], 2).length, 1)
  const add = old.prepare('INSERT INTO lessons VALUES (?, ?, ?, ?)')
  for (let i = 1; i < 60; i++) add.run('lesson-' + i, 'learn', when, 'do this')
  old.close()
  assert.throws(() => outcomes(dir, ['learn', 'one-more', when, 'do that'], 2), /list is full/)
  assert.equal(outcomes(dir, ['pass', 'back-button'], 3).find(row => row.id === 'back-button').hint, 'trusted')
})

test('the command keeps Bangla text, stays in the account folder and explains a refusal', t => {
  const home = setup(t)
  mkdirSync(home)
  const script = fileURLToPath(new URL('../scripts/outcomes.mjs', import.meta.url))
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env: { ...process.env, HOME: home, USERPROFILE: home } })
  assert.equal(JSON.parse(run('prefer', 'plain-words', 'reporting results', 'সহজ বাংলায় লেখো').stdout)[0].do, 'সহজ বাংলায় লেখো')
  assert.ok(existsSync(join(home, '.top1-vibe-system', 'outcomes-v1.sqlite')))
  const refused = run('learn', 'a-link', when, 'see https://example.com')
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /without links/)
})
