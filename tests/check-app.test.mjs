import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { check, findBrowser, openBrowser, secretsIn } from '../scripts/check-app.mjs'

// Joined here so secret scanners do not mistake this file for a leak.
const stripeKey = ['sk', 'live', 'a1'.repeat(12)].join('_')
const head = (title, extra = '') => `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1${extra}"><title>${title}</title>`

const pages = {
  // Everything here looks suspicious to a naive checker and is correct.
  '/good': head('Good') + `<style>
body { margin: 0; font: 17px/1.6 sans-serif; color: oklch(25% 0.02 250); background: #fff; overflow-x: hidden }
button, input { font: inherit; min-height: 44px }
button:disabled { color: #bbb; background: #eee }
.scroll { overflow-x: auto } table { width: 900px }
.glow { position: absolute; left: 80%; width: 600px; height: 40px; background: #eef }
.drawer { position: fixed; left: 100%; width: 300px }
.brand { background: linear-gradient(90deg, #123, #456); background-clip: text; color: transparent }
.spoken { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }
.search input { outline: none; border: 0 } .search:focus-within { box-shadow: 0 0 0 3px #05c }
</style><h1 class="brand">A clear heading</h1>
<p>Read the <a href="/terms">terms</a> before you <a href="/pay">pay</a>.</p>
<div class="scroll"><table><tr><td>Wide table</td></tr></table></div><div class="glow"></div>
<nav class="drawer"><a href="/x">Menu item</a></nav><span class="spoken">For screen readers</span>
<label class="search">Search <input type="search" name="q"></label>
<button>Save changes</button> <button disabled>Unavailable</button>
<img alt="" width="1" height="1" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==">`,
  '/bad': head('Bad', ', maximum-scale=1') + `<style>
body { margin: 0; font: 14px sans-serif } .prices { width: 900px } .hint { color: #aaa }
.icon { display: inline-block; width: 16px; height: 16px; background: #05c } .plain:focus { outline: none }
</style><h1>Bad</h1><table class="prices"><tr><td>Too wide</td></tr></table><p class="hint">Grey hint</p>
<a class="icon" href="/1" aria-label="One"></a><a class="icon" href="/2" aria-label="Two"></a>
<button class="plain">Silent focus</button><button class="nameless"></button>
<img src="/missing.png" width="50" height="50"><input placeholder="Phone number"><p>Total: NaN</p>
<script>const key = '${stripeKey}'
console.error('Something broke')
setTimeout(() => { throw new Error('Nobody caught this') })
const burn = () => { for (const end = performance.now() + 12; performance.now() < end;); requestAnimationFrame(burn) }
burn()</script>`,
  '/bare': '<!doctype html><h1>Bare</h1>',
  '/blank': head('Blank'),
  '/word': head('Word') + `<main><p>${'long'.repeat(40)}</p></main>`,
  '/bangla': head('Bangla') + '<h1>আজকের খবর</h1><p>পদ্মার চরে নতুন পাঠাগার।</p>',
  '/private': head('Private') + '<h1>Your bookings</h1>',
  // Work before the first words delays them. Work after them freezes a page people are already using.
  '/late': head('Late') + '<script>for (const end = performance.now() + 400; performance.now() < end;);</script><h1>Late</h1>',
  '/frozen': head('Frozen') + `<h1>Frozen</h1><script>new PerformanceObserver((list, watcher) => {
watcher.disconnect()
setTimeout(() => { for (const end = performance.now() + 400; performance.now() < end;); })
}).observe({ type: 'paint', buffered: true })</script>`,
  '/stuck': head('Stuck') + '<h1>Stuck</h1><script>addEventListener("load", () => setTimeout(() => { for (;;); }, 100))</script>'
}

let browser
let server
let site
const skip = !findBrowser() && 'needs Chrome or Edge'
const texts = ({ issues }, level) => issues.filter(issue => issue.level === level).map(issue => issue.text)

before(async () => {
  if (skip) return
  server = createServer((request, response) => {
    const page = pages[request.url.split('?')[0]]
    if (request.url === '/private' && !/^(__Host-)?session=ok$/.test(request.headers.cookie)) return response.writeHead(302, { location: '/good' }).end()
    response.writeHead(page ? 200 : 404, { 'content-type': 'text/html' }).end(page)
  })
  await new Promise(done => server.listen(0, done))
  site = 'http://localhost:' + server.address().port
  browser = openBrowser(findBrowser())
})
after(async () => {
  await browser?.close()
  server?.close()
})

test('finds real key shapes, masks them and ignores ordinary names', () => {
  const service = ['eyJhbGciOiJIUzI1NiJ9', Buffer.from('{"role":"service_role"}').toString('base64url'), 'c2ln'].join('.')
  const anon = ['eyJhbGciOiJIUzI1NiJ9', Buffer.from('{"role":"anon"}').toString('base64url'), 'c2ln'].join('.')
  assert.deepEqual(secretsIn(`a="${stripeKey}" b="${service}"`), ['sk_live_…', 'eyJhbGci…'])
  assert.deepEqual(secretsIn(`${anon} sk-loading-spinner-container-large pk_live_${'a1'.repeat(12)}`), [])
})

test('a correct page passes even with tricky layout', { skip }, async () => {
  const result = await check(browser, site + '/good')
  assert.deepEqual(result.issues, [])
  for (const { lcp, ram, nodes, weight } of Object.values(result.measured)) {
    for (const value of [lcp, ram, nodes, weight]) assert.ok(value > 0)
  }
})

test('each planted defect is reported once', { skip }, async () => {
  const result = await check(browser, site + '/bad')
  const fix = texts(result, 'FIX')
  for (const expected of [
    /^Zoom is blocked/, /^Wider than a 320px screen: table\.prices/, /^Wider than a 390px screen/,
    /^Hard to read: p\.hint "Grey hint" has contrast 2\.32, needs 4\.5$/, /^Too small and close together to tap: a\.icon "One"/,
    /cannot see focus on button\.plain/, /cannot name this button: button\.nameless/, /cannot name this image: img/,
    /^Request failed with 404: .*missing\.png$/, /^Console error: Something broke$/, /^Script error: Error: Nobody caught this$/,
    /^Secret key sk_live_… is visible/, /^CPU stays busy/
  ]) assert.equal(fix.filter(text => expected.test(text)).length > 0, true, `${expected} missing from:\n${fix.join('\n')}`)
  const look = texts(result, 'LOOK').join('\n')
  for (const expected of [/label disappears.*Phone number/, /iPhones zoom.*Phone number/, /text on screen: NaN/]) assert.match(look, expected)
  assert.equal(new Set(result.issues.map(issue => issue.text)).size, result.issues.length)
})

test('missing basics, blank pages, redirects and the wrong language are named', { skip, concurrency: 2 }, async t => {
  // Chrome on Windows keeps a whole core busy for each page it slows down, so never more than two at once.
  const page = (path, judge, cookie) => t.test([path, cookie].join(' '), async () => judge(await check(browser, site + path, { cookie })))
  const stays = result => assert.ok(!result.issues.some(issue => issue.text.includes('redirected')))
  await Promise.all([
    page('/bare', result => assert.deepEqual(texts(result, 'FIX').sort(), ['No viewport tag, so phones shrink the desktop page', 'The html tag has no lang', 'The page has no title'])),
    page('/blank', result => {
      assert.ok(texts(result, 'FIX').includes('The page is blank'))
      assert.equal(result.measured.phone.lcp, undefined)
    }),
    page('/word', result => assert.ok(texts(result, 'FIX').some(text => text.startsWith('Wider than a 320px screen: p "longlong')))),
    page('/bangla', result => assert.ok(texts(result, 'LOOK').includes('Mostly Bangla text but lang is "en"'))),
    page('/private', result => assert.ok(texts(result, 'LOOK').some(text => text.startsWith('The app redirected to /good')))),
    page('/private', stays, 'session=ok'),
    page('/private', stays, '__Host-session=ok')
  ])
})

test('only a freeze after the first words counts, and every address keeps its own picture', { skip }, async t => {
  const shots = mkdtempSync(join(tmpdir(), 'check-app-shots-'))
  t.after(() => rmSync(shots, { recursive: true, force: true }))
  const late = await check(browser, site + '/late?day=1', { shots })
  const frozen = await check(browser, site + '/frozen', { shots })
  await check(browser, site + '/late?day=2', { shots })
  assert.ok(late.measured.desktop.tbt < 200, String(late.measured.desktop.tbt))
  assert.ok(late.measured.desktop.lcp > 400)
  assert.ok(frozen.measured.desktop.tbt > 300, String(frozen.measured.desktop.tbt))
  assert.deepEqual(readdirSync(shots).sort(), ['frozen-desktop.png', 'frozen-phone.png', 'late-day-1-desktop.png', 'late-day-1-phone.png', 'late-day-2-desktop.png', 'late-day-2-phone.png'])
})

test('a page that never answers ends with an explanation, not an endless wait', { skip, timeout: 60000 }, async t => {
  const hasty = openBrowser(findBrowser(), 3000)
  t.after(() => hasty.close())
  await assert.rejects(check(hasty, site + '/stuck'), /No answer for 3 seconds/)
})

test('the command separates problems from being unable to check', { skip }, () => {
  const script = fileURLToPath(new URL('../scripts/check-app.mjs', import.meta.url))
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' })
  assert.equal(run().status, 2)
  const closed = run('localhost:1')
  assert.equal(closed.status, 2)
  assert.match(closed.stderr, /Is the app running\?/)
})
