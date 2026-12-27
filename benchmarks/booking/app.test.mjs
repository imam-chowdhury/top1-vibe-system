import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { start } from './app.mjs'

const hour = 3600000
const name = '<b>শ্রাবন্তী ক্ষেত্রী</b>'
const phone = '০১৭০০-০০০০০০'

// Monday 4 January 2027, 3 pm in Dhaka, on a clock the test can move.
async function clinic(t) {
  const folder = mkdtempSync(join(tmpdir(), 'booking-'))
  const file = join(folder, 'clinic.sqlite')
  const clock = { now: Date.parse('2027-01-04T15:00:00+06:00') }
  // An address, not a name: on a busy computer Node leaves the first address of a name after 250 ms.
  const server = await start({ file, password: 'right one', host: '127.0.0.1', now: () => clock.now })
  t.after(async () => {
    await new Promise(done => server.close(done))
    rmSync(folder, { recursive: true, force: true })
  })
  async function open(path, form, cookie = '') {
    const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
      method: form ? 'POST' : 'GET', body: form && new URLSearchParams(form), headers: { cookie, connection: 'close' }, redirect: 'manual'
    })
    const [saved] = response.headers.getSetCookie()
    return { status: response.status, to: response.headers.get('location'), cookie: saved?.split(';')[0], saved, text: await response.text() }
  }
  const slots = async () => [...(await open('/')).text.matchAll(/\/book\?slot=(\d+)" aria/g)].map(match => match[1])
  async function form(slot) {
    const { text } = await open('/book?slot=' + slot)
    return { slot, name, phone, intent: text.match(/name="intent" value="([^"]+)"/)[1] }
  }
  const signIn = (password = 'right one') => open('/desk/sign-in', { password })
  return { clock, file, open, slots, form, signIn }
}

test('a patient takes a free time, finds it again and can give it back', async t => {
  const { open, slots, form } = await clinic(t)
  const [slot] = await slots()
  assert.equal(new Date(Number(slot)).toISOString(), '2027-01-04T11:00:00.000Z')
  assert.match((await open('/')).text, /চেম্বার বিকাল ৫:০০ থেকে রাত ৮:০০।/)
  const taken = await open('/book', await form(slot))
  assert.equal(taken.status, 303)
  assert.match(taken.saved, /; HttpOnly; Secure; SameSite=Lax/)
  const { text } = await open(taken.to)
  assert.match(text, /বিকাল ৫:০০/)
  assert.match(text, /০১৭০০০০০০০০/)
  assert.ok(text.includes('&#60;b&#62;শ্রাবন্তী ক্ষেত্রী') && !text.includes(name))
  assert.ok(!(await slots()).includes(slot))
  assert.ok((await open('/', null, taken.cookie)).text.includes(taken.to))
  // Back from the slip opens the form again. Their own time must not look taken by someone else.
  assert.equal((await open('/book?slot=' + slot, null, taken.cookie)).to, taken.to)
  for (let i = 0; i < 2; i++) assert.equal((await open(taken.to + '/cancel', {})).to, taken.to)
  assert.match((await open(taken.to)).text, /বাতিল হয়েছে/)
  assert.ok((await slots()).includes(slot))
})

test('sending the same form again never makes a second serial', async t => {
  const { open, slots, form, signIn } = await clinic(t)
  const sent = await form((await slots())[0])
  const answers = await Promise.all([1, 2, 3].map(() => open('/book', sent)))
  assert.deepEqual(new Set(answers.map(answer => answer.status)), new Set([303]))
  assert.equal(new Set(answers.map(answer => answer.to)).size, 1)
  assert.equal((await open('/desk', null, (await signIn()).cookie)).text.match(/tel:/g).length, 1)
})

test('a serial is still found when its answer never reached the phone', async t => {
  const { open, slots } = await clinic(t)
  const [slot, other] = await slots()
  const page = await open('/book?slot=' + slot)
  const [, intent] = page.text.match(/name="intent" value="([^"]+)"/)
  const { to } = await open('/book', { slot, name, phone, intent }, page.cookie)
  assert.ok((await open('/', null, page.cookie)).text.includes(to))
  assert.equal((await open('/book?slot=' + slot, null, page.cookie)).to, to)
  // Opening the form for a relative keeps the first serial in view.
  const second = await open('/book?slot=' + other, null, page.cookie)
  assert.equal((await open('/', null, second.cookie)).text.split(to).length, 2)
})

test('fifty people want one time: one gets it, the rest keep what they typed', async t => {
  const { open, slots, form, file } = await clinic(t)
  const [slot] = await slots()
  const forms = await Promise.all(Array.from({ length: 50 }, () => form(slot)))
  const answers = await Promise.all(forms.map(sent => open('/book', sent)))
  assert.equal(answers.filter(answer => answer.status === 303).length, 1)
  const late = answers.filter(answer => answer.status === 409)
  assert.equal(late.length, 49)
  assert.ok(late[0].text.includes(phone) && late[0].text.includes('type="radio"'))
  const db = new DatabaseSync(file)
  try {
    assert.throws(() => db.exec(`INSERT INTO serials (slot, name, phone, link, intent) VALUES (${slot}, 'x', 'x', 'x', 'x')`), /UNIQUE/)
  } finally {
    db.close()
  }
})

test('nobody sees or changes a serial without its link or the desk password', async t => {
  const { open, slots, form, signIn } = await clinic(t)
  const [slot, other] = await slots()
  const { to } = await open('/book', await form(slot))
  const stranger = await open('/book', { ...await form(other), name: 'অন্য কেউ' })
  for (const path of ['/', '/desk', '/desk?day=2027-01-04', stranger.to, '/s/' + 'a'.repeat(22)]) {
    assert.ok(!(await open(path, null, stranger.cookie)).text.includes('ক্ষেত্রী'), path)
  }
  assert.equal((await open('/desk/cancel', { id: 1 }, stranger.cookie)).status, 403)
  assert.equal((await open('/s/' + 'a'.repeat(22) + '/cancel', {})).status, 404)
  assert.match((await open(to)).text, /সিরিয়াল নেওয়া হয়েছে/)
  const { cookie, saved } = await signIn()
  assert.match(saved, /^__Host-desk=.+; HttpOnly; Secure; SameSite=Strict/)
  assert.ok((await open('/desk', null, cookie)).text.includes('ক্ষেত্রী'))
  await open('/desk/cancel', { id: 1 }, cookie)
  assert.match((await open(to)).text, /বাতিল হয়েছে/)
  assert.match((await open('/desk/sign-out', {}, cookie)).saved, /^__Host-desk=; .*Max-Age=0/)
  assert.ok(!(await open('/desk', null, cookie)).text.includes('অন্য কেউ'))
})

test('guessing the password and filling the timetable both stop after five', async t => {
  const { clock, open, slots, form, signIn } = await clinic(t)
  for (let i = 0; i < 5; i++) assert.equal((await signIn('wrong')).status, 403)
  assert.equal((await signIn()).status, 429)
  const sent = await Promise.all((await slots()).slice(0, 6).map(form))
  for (const each of sent.slice(0, 5)) assert.equal((await open('/book', each)).status, 303)
  assert.equal((await open('/book', sent[5])).status, 429)
  assert.equal((await open('/book', sent[0])).status, 303)
  clock.now += hour
  assert.equal((await signIn()).status, 303)
  assert.equal((await open('/book', sent[5])).status, 303)
})

test('wrong input is explained beside the field and stores nothing', async t => {
  const { open, slots, form } = await clinic(t)
  const before = await slots()
  const sent = await form(before[0])
  for (const [change, status, message] of [
    [{ phone: '12345' }, 422, 'id="phone-help"'], [{ name: ' ' }, 422, 'id="name-help"'], [{ intent: 'x' }, 422, 'name="intent"'],
    [{ slot: '1' }, 409, 'type="radio"'], [{ slot: Date.parse('2027-01-08T17:00:00+06:00') }, 409, 'type="radio"'],
    [{ name: 'ক'.repeat(5000) }, 413, 'লেখাটা অনেক বড়']
  ]) {
    const answer = await open('/book', { ...sent, ...change })
    assert.equal(answer.status, status, JSON.stringify(change).slice(0, 60))
    assert.ok(answer.text.includes(message), message)
  }
  assert.deepEqual(await slots(), before)
  for (const path of ['/nothing', '//', '/desk/cancel']) assert.equal((await open(path)).status, 404)
})

test('an unexpected failure is logged without the address or anything typed', async t => {
  const { open, signIn } = await clinic(t)
  const log = t.mock.method(console, 'error', () => {})
  const { status, text } = await open('/desk?day=%2B275760-09-13&name=private', null, (await signIn()).cookie)
  assert.equal(status, 500)
  assert.match(text, /এখন কাজটা হলো না/)
  assert.equal(log.mock.callCount(), 1)
  const line = log.mock.calls[0].arguments.join(' ')
  assert.match(line, /RangeError/)
  assert.doesNotMatch(line, /private|275760/)
})

test('past times close, Friday stays closed and old records are deleted', async t => {
  const { clock, open, slots, form, file } = await clinic(t)
  const { to } = await open('/book', await form((await slots())[0]))
  clock.now += 2.5 * hour
  assert.equal(new Date(Number((await slots())[0])).toISOString(), '2027-01-04T12:15:00.000Z')
  assert.ok((await slots()).every(slot => new Date(Number(slot)).getUTCDay() !== 5))
  await open(to + '/cancel', {})
  assert.match((await open(to)).text, /সিরিয়াল নেওয়া হয়েছে(?!.*\/cancel)/s)
  clock.now += 31 * 24 * hour
  await open('/book', await form((await slots())[0]))
  assert.equal((await open(to)).status, 404)
  const db = new DatabaseSync(file, { readOnly: true })
  try {
    assert.equal(db.prepare('SELECT count(*) AS total FROM serials').get().total, 1)
  } finally {
    db.close()
  }
})
