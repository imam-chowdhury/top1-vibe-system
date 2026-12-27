// A clinic booking sample built from one sentence by following the skill. PRD.md holds the decisions.
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath, pathToFileURL } from 'node:url'

const hour = 3600000, day = 24 * hour, dhaka = 6 * hour
const clinic = { name: 'নমুনা ক্লিনিক', opens: 17, closes: 20, visit: hour / 4, closedOn: 5, ahead: 7, notice: hour / 2 }
const hash = text => createHash('sha256').update(text).digest()
// Browsers hash the style after turning CRLF into LF.
const style = readFileSync(new URL('style.css', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const headers = {
  'content-type': 'text/html; charset=utf-8',
  'content-security-policy': `default-src 'none'; style-src 'sha256-${hash(style).toString('base64')}'; img-src data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
  'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff'
}

// Every value placed in a page is escaped unless it is already a piece of page.
class Page extends String {}
const escape = value => value instanceof Page ? value : String(value ?? '').replace(/[&<>"']/g, mark => `&#${mark.charCodeAt()};`)
const html = (parts, ...values) => new Page(parts.map((part, i) => part + [values[i]].flat().map(escape).join('')).join(''))

const bangla = options => new Intl.DateTimeFormat('bn-BD', { timeZone: 'Asia/Dhaka', ...options })
const clock = bangla({ hour: 'numeric', minute: '2-digit', dayPeriod: 'short' })
const date = bangla({ weekday: 'long', day: 'numeric', month: 'long' })
const number = value => value.toLocaleString('bn-BD')
const at = time => clock.format(time).split(/\s/).reverse().join(' ').replace('রাত্রি', 'রাত')
const dayOf = time => Math.floor((time + dhaka) / day)
const iso = dayNumber => new Date(dayNumber * day).toISOString().slice(0, 10)
const moment = (dayNumber, hours) => dayNumber * day - dhaka + hours * hour
const times = dayNumber => new Date(dayNumber * day).getUTCDay() === clinic.closedOn ? []
  : Array.from({ length: (clinic.closes - clinic.opens) * hour / clinic.visit }, (_, i) => moment(dayNumber, clinic.opens) + i * clinic.visit)

const shell = ({ title, intro, body }) => html`<!doctype html>
<html lang="bn">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | ${clinic.name}</title>
<link rel="icon" href="data:,">
<style>${new Page(style)}</style>
<header>
<p><a class="home" href="/">${clinic.name}</a></p>
<h1>${title}</h1>
${intro}
</header>
<main>${body}</main>
</html>`
const message = (status, title, text) => ({ status, title, intro: html`<p>${text}</p>`, body: html`<p><a class="button" href="/">খালি সময় দেখুন</a></p>` })
const missing = message(404, 'এই ঠিকানায় কিছু নেই', 'ঠিকানাটা ভুল, অথবা সিরিয়ালটা অনেক আগের।')
const tooMany = message(429, 'অনেকবার চেষ্টা হয়েছে', 'এক ঘণ্টা পরে আবার চেষ্টা করুন।')

async function read(request) {
  let body = ''
  for await (const chunk of request.setEncoding('utf8')) {
    if (body.length < 4000) body += chunk
  }
  if (body.length > 4000) throw Object.assign(new Error('form too long'), { long: true })
  return Object.fromEntries(new URLSearchParams(body))
}

export async function start({ file, password, port = 0, host = 'localhost', now = Date.now }) {
  const db = new DatabaseSync(file)
  db.exec(`PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 2000;
    CREATE TABLE IF NOT EXISTS serials (
      id INTEGER PRIMARY KEY, slot INTEGER NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL,
      link TEXT NOT NULL UNIQUE, intent TEXT NOT NULL UNIQUE, cancelled INTEGER NOT NULL DEFAULT 0
    ) STRICT;
    CREATE UNIQUE INDEX IF NOT EXISTS one_per_time ON serials(slot) WHERE cancelled = 0;
    CREATE TABLE IF NOT EXISTS attempts (who TEXT NOT NULL, at INTEGER NOT NULL) STRICT;`)
  // shortcut: a restart signs the desk out, store sessions once that bothers anyone
  const sessions = new Map()

  const on = time => (['আজ ', 'আগামীকাল '][dayOf(time) - dayOf(now())] ?? '') + date.format(time)
  const find = (column, value) => db.prepare(`SELECT * FROM serials WHERE ${column} = ?`).get(value ?? '')
  const cancel = id => db.prepare('UPDATE serials SET cancelled = 1 WHERE id = ? AND slot > ?').run(id ?? 0, now())
  // shortcut: counts by connection address, read the proxy's client address once the app runs behind one
  const attempt = who => db.prepare('INSERT INTO attempts VALUES (?, ?)').run(who, now())
  function limited(who) {
    db.prepare('DELETE FROM attempts WHERE at <= ?').run(now() - hour)
    return db.prepare('SELECT count(*) AS total FROM attempts WHERE who = ?').get(who).total >= 5
  }
  function week() {
    const taken = new Set(db.prepare('SELECT slot FROM serials WHERE cancelled = 0 AND slot > ?').all(now()).map(row => row.slot))
    return Array.from({ length: clinic.ahead }, (_, i) => times(dayOf(now()) + i)).map((all, i) => (
      { date: now() + i * day, closed: !all.length, free: all.filter(time => time > now() + clinic.notice && !taken.has(time)) }))
  }

  const slip = (label, time, more) => html`<section class="slip"><p>${label}</p><p class="time">${at(time)}</p><p>${on(time)}</p>${more}</section>`

  function home(mine = []) {
    const days = week()
    const next = days.flatMap(each => each.free)[0]
    return { status: 200, title: 'কখন আসবেন?', intro: html`
      <p>চেম্বার ${at(moment(0, clinic.opens))} থেকে ${at(moment(0, clinic.closes))}। খালি একটি সময় বেছে সিরিয়াল নিন।</p>
      ${mine.map(({ link, slot, name }) => html`<p class="mine"><a href="/s/${link}">${name}-এর সিরিয়াল ${on(slot)}, ${at(slot)}</a></p>`)}`, body: html`
      ${next ? slip('সবচেয়ে কাছের খালি সময়', next, html`<a class="button" href="/book?slot=${next}">এই সময়টা নিন</a>`)
        : html`<p class="slip">আগামী ${number(clinic.ahead)} দিনে কোনো সময় খালি নেই। কেউ বাতিল করলে সময়টা এখানে ফিরে আসবে।</p>`}
      ${days.map(({ date, closed, free }) => html`<section class="day"><h2>${on(date)}</h2>
        ${free.length ? html`<ul class="tear">${free.map(time => html`<li><a href="/book?slot=${time}" aria-label="${on(time)}, ${at(time)}">${at(time).split(' ')[1]}</a></li>`)}</ul>`
          : html`<p>${closed ? 'চেম্বার বন্ধ।' : 'আর কোনো সময় খালি নেই।'}</p>`}</section>`)}` }
  }

  function details(status, { slot, name, phone, intent = randomUUID() }, wrong = {}) {
    const free = week().flatMap(each => each.free)
    const open = free.includes(Number(slot))
    if (!free.length) return home()
    const near = free.toSorted((a, b) => Math.abs(a - slot) - Math.abs(b - slot)).slice(0, 4).sort()
    const field = (key, label, value, more) => html`<p><label for="${key}">${label}</label>
      ${wrong[key] && html`<strong id="${key}-help">${wrong[key]}</strong>`}
      <input id="${key}" name="${key}" value="${value}" required ${more} ${wrong[key] && html`aria-invalid="true" aria-describedby="${key}-help" autofocus`}></p>`
    return { status, title: open ? 'কার জন্য সিরিয়াল?' : 'এই সময়টা আর খালি নেই', body: html`
      <form method="post" action="/book">
      <input type="hidden" name="intent" value="${intent}">
      ${open ? slip('বেছে নেওয়া সময়', Number(slot), html`<input type="hidden" name="slot" value="${slot}"><a href="/">অন্য সময় দেখুন</a>`)
        : html`<fieldset class="slip"><legend>কাছাকাছি খালি সময় থেকে একটি বেছে নিন</legend>
          ${near.map(time => html`<label><input type="radio" name="slot" value="${time}" required><span><b>${at(time)}</b><br>${on(time)}</span></label>`)}
          <a href="/">সব খালি সময় দেখুন</a></fieldset>`}
      ${field('name', 'রোগীর নাম', name, html`maxlength="80" autocomplete="name"`)}
      ${field('phone', 'মোবাইল নম্বর', phone, html`type="tel" autocomplete="tel-national" maxlength="20"`)}
      <p>নাম আর নম্বর শুধু ক্লিনিকের ডেস্ক দেখবে। সিরিয়ালের ৩০ দিন পরে মুছে যাবে।</p>
      <button>সিরিয়াল নিশ্চিত করুন</button>
      </form>` }
  }

  function book(form, desk, address) {
    const name = (form.name ?? '').normalize('NFC').replace(/\s+/g, ' ').trim()
    const phone = (form.phone ?? '').replace(/[০-৯]/g, digit => digit.charCodeAt() - 0x9e6).replace(/[\s-]/g, '').replace(/^\+?88/, '')
    const wrong = {
      ...((name.length < 2 || name.length > 80) && { name: 'রোগীর নাম লিখুন।' }),
      ...(!/^01[3-9]\d{8}$/.test(phone) && { phone: '১১ অঙ্কের মোবাইল নম্বর লিখুন, যেমন ০১৭…।' })
    }
    if (!/^[\da-f-]{36}$/.test(form.intent)) return details(422, { ...form, intent: undefined })
    if (wrong.name || wrong.phone) return details(422, form, wrong)
    if (!find('intent', form.intent)) {
      if (!desk && limited('book ' + address)) return tooMany
      const slot = Number(form.slot)
      if (!week().some(each => each.free.includes(slot))) return details(409, form)
      db.prepare('DELETE FROM serials WHERE slot < ?').run(now() - 30 * day)
      // The unique index decides when two servers write at once.
      db.prepare('INSERT OR IGNORE INTO serials (slot, name, phone, link, intent) VALUES (?, ?, ?, ?, ?)')
        .run(slot, name, phone, randomBytes(16).toString('base64url'), form.intent)
      if (!desk) attempt('book ' + address)
    }
    const saved = find('intent', form.intent)
    if (!saved) return details(409, form)
    return { to: '/s/' + saved.link }
  }

  function serial({ slot, name, phone, link, cancelled }) {
    return { status: 200, title: cancelled ? 'সিরিয়াল বাতিল হয়েছে' : 'সিরিয়াল নেওয়া হয়েছে', body: html`
      ${slip(`${number(times(dayOf(slot)).indexOf(slot) + 1)} নম্বর সিরিয়াল`, slot, html`<p class="who">${name}<br>${phone.replace(/\d/g, digit => number(Number(digit)))}</p>`)}
      ${cancelled || slot <= now() ? html`<p><a class="button" href="/">নতুন সময় দেখুন</a></p>` : html`
        <p>এই ফোনে ক্লিনিকের পাতা খুললেই সিরিয়ালটা আবার দেখতে পাবেন।</p>
        <details><summary>আসতে পারছেন না?</summary>
        <form method="post" action="/s/${link}/cancel"><p>বাতিল করলে সময়টা অন্য রোগী নিতে পারবেন।</p><button class="stop">সিরিয়াল বাতিল করুন</button></form></details>`}` }
  }

  const signIn = (status, wrong) => ({ status, title: 'ক্লিনিকের ডেস্ক', body: html`<form method="post" action="/desk/sign-in"><p><label for="password">পাসওয়ার্ড</label>
    ${wrong && html`<strong id="password-help">${wrong}</strong>`}
    <input id="password" name="password" type="password" autocomplete="current-password" required autofocus ${wrong && html`aria-invalid="true" aria-describedby="password-help"`}></p><button>ঢুকুন</button></form>` })

  function desk(asked) {
    const shown = Date.parse(asked) / day || dayOf(now())
    const rows = db.prepare('SELECT * FROM serials WHERE cancelled = 0 AND slot >= ? AND slot < ? ORDER BY slot').all(moment(shown, 0), moment(shown + 1, 0))
    return { status: 200, title: on(shown * day), intro: html`
      <nav><a href="/desk?day=${iso(shown - 1)}">আগের দিন</a><a href="/desk?day=${iso(shown + 1)}">পরের দিন</a><a href="/">নতুন সিরিয়াল দিন</a></nav>
      <p>${rows.length ? `${number(rows.length)}টি সিরিয়াল` : 'এই দিনে কোনো সিরিয়াল নেই।'}</p>`, body: html`
      <ol class="list">${rows.map(({ id, slot, name, phone }) => html`<li><b>${at(slot)}</b><span>${name}<br><a href="tel:${phone}">${phone}</a></span>
        ${slot > now() && html`<details><summary>বাতিল</summary><form method="post" action="/desk/cancel"><input type="hidden" name="id" value="${id}"><button class="stop">${name}-এর সিরিয়াল বাতিল করুন</button></form></details>`}</li>`)}</ol>
      <form method="post" action="/desk/sign-out"><button class="quiet">বেরিয়ে যান</button></form>` }
  }

  async function answer(request) {
    const url = URL.parse(request.url, 'http://clinic')
    const cookies = Object.fromEntries((request.headers.cookie ?? '').split('; ').map(pair => pair.split('=')))
    const session = cookies['__Host-desk'], signedIn = sessions.get(session) > now(), address = request.socket.remoteAddress
    const form = request.method === 'POST' ? await read(request) : {}
    const [, link, stop] = url?.pathname.match(/^\/s\/([\w-]{22})(\/cancel)?$/) ?? []
    if (link) {
      const found = find('link', link)
      if (!found || request.method !== (stop ? 'POST' : 'GET')) return missing
      if (!stop) return serial(found)
      cancel(found.id)
      return { to: '/s/' + link }
    }
    const mine = (cookies['__Host-mine'] ?? '').split('.').map(intent => find('intent', intent)).filter(each => each && !each.cancelled && each.slot > now())
    // Sent with the form itself, so a serial is found again even when the answer to it got lost.
    const remember = intent => !signedIn && `__Host-mine=${[...new Set([...mine.map(each => each.intent), intent])].slice(-5).join('.')}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${clinic.ahead * 86400}`
    switch (`${request.method} ${url?.pathname}`) {
      case 'GET /': return home(mine)
      case 'GET /book': {
        const slot = Number(url.searchParams.get('slot')), own = mine.find(each => each.slot === slot), intent = randomUUID()
        return own ? { to: '/s/' + own.link } : { ...details(200, { slot, intent }), cookie: remember(intent) }
      }
      case 'POST /book': {
        const page = book(form, signedIn, address)
        return { ...page, cookie: page.to && remember(form.intent) }
      }
      case 'GET /desk': return signedIn ? desk(url.searchParams.get('day')) : signIn(200)
      case 'POST /desk/sign-in': {
        if (limited('desk ' + address)) return tooMany
        if (!timingSafeEqual(hash(form.password ?? ''), hash(password))) {
          attempt('desk ' + address)
          return signIn(403, 'পাসওয়ার্ড মেলেনি।')
        }
        const id = randomBytes(32).toString('base64url')
        sessions.set(id, now() + 12 * hour)
        return { to: '/desk', cookie: `__Host-desk=${id}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=43200` }
      }
      case 'POST /desk/sign-out':
        sessions.delete(session)
        return { to: '/desk', cookie: '__Host-desk=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0' }
      case 'POST /desk/cancel':
        if (!signedIn) return signIn(403, 'আগে পাসওয়ার্ড দিন।')
        cancel(form.id)
        return { to: '/desk?day=' + iso(dayOf(find('id', form.id)?.slot ?? now())) }
    }
    return missing
  }

  const server = createServer(async (request, response) => {
    let page
    try {
      page = await answer(request)
    } catch (error) {
      const { long } = error
      // The address can hold a patient's private link, so only the kind of failure is written.
      if (!long) console.error(new Date(now()).toISOString(), request.method, error.code ?? error.name, error.stack?.split('\n')[1]?.trim())
      page = long ? message(413, 'লেখাটা অনেক বড়', 'নাম আর নম্বর ছোট করে আবার লিখুন।')
        : message(500, 'এখন কাজটা হলো না', 'একটু পরে আবার চেষ্টা করুন। সিরিয়াল আগেই নেওয়া হয়ে থাকলে সেটা একই থাকবে।')
    }
    response.writeHead(page.to ? 303 : page.status, { ...headers, ...(page.to && { location: page.to }), ...(page.cookie && { 'set-cookie': page.cookie }) })
    response.end(page.to ? '' : String(shell(page)))
  })
  server.on('close', () => db.close())
  server.listen(port, host)
  await once(server, 'listening')
  return server
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const password = process.env.DESK_PASSWORD ?? randomUUID()
  const server = await start({ file: fileURLToPath(new URL('booking.sqlite', import.meta.url)), password, port: Number(process.env.PORT ?? 3000), host: process.env.HOST })
  console.log(`http://localhost:${server.address().port}`)
  if (!process.env.DESK_PASSWORD) console.log(`Desk password for this run: ${password}`)
}
