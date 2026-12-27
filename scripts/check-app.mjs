// Opens a running web app in the installed Chrome or Edge and measures it. No packages needed.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join, resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const devices = {
  phone: { width: 390, height: 844, mobile: true, deviceScaleFactor: 2, cpu: 4, widths: [320, 390, 768] },
  desktop: { width: 1280, height: 800, mobile: false, deviceScaleFactor: 1, cpu: 1, widths: [1280] }
}

// [look at it, fix it]. lcp, cls and tbt use the published good and poor limits. The rest are this checker's own.
const limits = {
  lcp: [2500, 4000, 'Slow first view', ms => (ms / 1000).toFixed(1) + ' s'],
  cls: [0.1, 0.25, 'Content jumps while loading', n => n.toFixed(2)],
  tbt: [200, 600, 'Page freezes while loading', ms => Math.round(ms) + ' ms'],
  weight: [1.6e6, 5e6, 'Heavy download', size],
  js: [4e5, 1.5e6, 'Too much JavaScript', size],
  ram: [5e7, 2e8, 'High memory use', size],
  nodes: [1500, 5000, 'Too many page elements', String],
  idle: [5, 30, 'CPU stays busy while nobody touches the page', n => Math.round(n) + '%']
}

function size(bytes) {
  return bytes < 1e6 ? Math.round(bytes / 1e3) + ' KB' : (bytes / 1e6).toFixed(1) + ' MB'
}

export function secretsIn(text) {
  const keys = /\b(sk-(?=[\w-]*\d)(?=[\w-]*[A-Z])[\w-]{20,}|[sr]k_live_\w{16,}|sb_secret_[\w-]{20,}|AKIA[0-9A-Z]{16}|gh[pousr]_\w{36,}|github_pat_\w{22,}|xox[abprs]-[\w-]{10,})|-----BEGIN [A-Z ]*PRIVATE KEY/g
  const found = text.match(keys) ?? []
  for (const [token, payload] of text.matchAll(/\beyJ[\w-]+\.(eyJ[\w-]+)\.[\w-]+/g)) {
    // Supabase service keys bypass every access rule. Its anon keys are public by design.
    if (Buffer.from(payload, 'base64url').toString().includes('"service_role"')) found.push(token)
  }
  return [...new Set(found.map(secret => secret.slice(0, 8) + '…'))]
}

export function findBrowser(env = process.env) {
  const windows = [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA].filter(Boolean)
    .flatMap(base => ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe'].map(app => join(base, app)))
  const mac = ['Google Chrome', 'Microsoft Edge', 'Chromium'].map(app => `/Applications/${app}.app/Contents/MacOS/${app}`)
  const linux = (env.PATH ?? '').split(delimiter)
    .flatMap(dir => ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].map(app => join(dir, app)))
  return [env.CHROME_PATH, ...({ win32: windows, darwin: mac }[process.platform] ?? linux)].filter(Boolean).find(existsSync)
}

export function openBrowser(executable, patience = 30000) {
  const profile = mkdtempSync(join(tmpdir(), 'check-app-'))
  const child = spawn(executable, [
    '--headless=new', '--remote-debugging-pipe', '--user-data-dir=' + profile,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    // Chrome refuses to start as root, the usual user inside containers, without this.
    ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), 'about:blank'
  ], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
  const calls = new Map()
  const listeners = new Set()
  let id = 0
  let buffer = ''
  const stop = error => {
    for (const call of calls.values()) call.reject(error)
    calls.clear()
  }
  const exited = new Promise(done => {
    child.on('exit', () => { stop(new Error('The browser closed unexpectedly.')); done() })
    child.on('error', error => { stop(error); done() })
  })
  child.stdio[3].on('error', stop)
  child.stdio[4].setEncoding('utf8').on('data', chunk => {
    const messages = (buffer + chunk).split('\0')
    buffer = messages.pop()
    for (const message of messages.map(text => JSON.parse(text))) {
      const call = calls.get(message.id)
      if (!call) for (const listen of listeners) listen(message)
      else if (message.error) call.reject(new Error(message.error.message))
      else call.resolve(message.result)
      calls.delete(message.id)
    }
  })
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    calls.set(++id, { resolve, reject })
    // A page stuck in a loop never answers.
    setTimeout(() => reject(new Error(`No answer for ${patience / 1000} seconds. The page is frozen, the app is not responding or this computer is overloaded.`)), patience).unref()
    child.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0')
  })
  return {
    send,
    listeners,
    async close() {
      send('Browser.close').catch(() => {})
      await Promise.race([exited, sleep(5000, null, { ref: false })])
      child.kill()
      try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }) } catch { /* The OS clears its temp folder. */ }
    }
  }
}

// The functions from here to rememberLooks() run inside the page.
function describe(el) {
  const words = [el.getAttribute('aria-label'), el.innerText, ...['placeholder', 'name', 'src'].map(name => el.getAttribute(name))].find(text => text?.trim()) ?? ''
  const mark = el.id ? '#' + el.id : [...el.classList].slice(0, 2).map(name => '.' + name).join('')
  return el.tagName.toLowerCase() + mark + (words && ` "${words.trim().replace(/\s+/g, ' ').slice(0, 40)}"`)
}

function watchLoading() {
  const seen = window.__checkApp = { lcp: 0, cls: 0, painted: 0, tasks: [], last: 0 }
  const watch = (type, each) => new PerformanceObserver(list => {
    list.getEntries().forEach(each)
    seen.last = performance.now()
  }).observe({ type, buffered: true })
  let first = 0
  let last = 0
  let sum = 0
  watch('largest-contentful-paint', entry => { seen.lcp = entry.startTime })
  watch('paint', entry => { if (entry.name === 'first-contentful-paint') seen.painted = entry.startTime })
  watch('longtask', entry => { seen.tasks.push([entry.startTime, entry.startTime + entry.duration]) })
  watch('layout-shift', entry => {
    if (entry.hadRecentInput) return
    if (entry.startTime - last > 1000 || entry.startTime - first > 5000) { first = entry.startTime; sum = 0 }
    last = entry.startTime
    sum += entry.value
    seen.cls = Math.max(seen.cls, sum)
  })
}

function sideways(width) {
  const { documentElement: root, body } = document
  if (Math.max(root.scrollWidth, body.scrollWidth) <= width + 1) return []
  const style = getComputedStyle
  const clipped = [root, body].some(el => /hidden|clip/.test(style(el).overflowX))
  const contained = el => {
    if (style(el).position === 'fixed') return true
    const parent = el.parentElement
    return parent !== body && (style(parent).overflowX !== 'visible' || contained(parent))
  }
  const beyond = edge => new Set([...body.querySelectorAll('*')].filter(el => {
    const box = el.getBoundingClientRect()
    if (!box.width || edge(el, box) <= width + 1 || contained(el)) return false
    return !clipped || (box.left < width && /\S/.test(el.innerText ?? ''))
  }))
  // Name the outermost box that is too wide. If every box fits, name the innermost one with a long word spilling out.
  const boxes = beyond((el, box) => box.right)
  const spills = beyond((el, box) => style(el).overflowX === 'visible' ? box.left + el.scrollWidth : 0)
  const causes = boxes.size
    ? [...boxes].filter(el => !boxes.has(el.parentElement))
    : [...spills].filter(el => ![...el.children].some(child => spills.has(child)))
  return causes.length || clipped ? causes.slice(0, 3).map(describe) : ['the page itself']
}

function inspect(phone) {
  const style = getComputedStyle
  const shown = el => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
  const all = selector => [...document.querySelectorAll(selector)].filter(shown)
  const text = document.body.innerText
  const { lang } = document.documentElement
  const viewport = document.querySelector('meta[name=viewport]')?.content ?? ''
  const fix = []
  const look = []
  if (!text.trim() && !all('img,svg,canvas,video').length) fix.push('The page is blank')
  if (!lang) fix.push('The html tag has no lang')
  if (!document.title.trim()) fix.push('The page has no title')
  if (!viewport.includes('width=device-width')) fix.push('No viewport tag, so phones shrink the desktop page')
  if (/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0*)?(?![\d.])/.test(viewport)) fix.push('Zoom is blocked for people who need larger text')
  if ((text.match(/[\u0980-\u09FF]/g)?.length ?? 0) > (text.match(/[\p{L}\p{M}]/gu)?.length ?? 0) / 2 && lang && !/^bn\b/i.test(lang)) {
    look.push(`Mostly Bangla text but lang is "${lang}"`)
  }
  const broken = new Set(text.match(/\bundefined\b|\bNaN\b|\[object Object\]|Invalid Date|[Ll]orem ipsum/g))
  if (broken.size) look.push('Broken or filler text on screen: ' + [...broken].join(', '))

  const paint = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })
  const colors = new Map()
  const rgba = color => {
    if (!colors.has(color)) {
      paint.clearRect(0, 0, 1, 1)
      paint.fillStyle = color
      paint.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = paint.getImageData(0, 0, 1, 1).data
      colors.set(color, [r, g, b, a / 255])
    }
    return colors.get(color)
  }
  const mix = ([r, g, b, a], under) => [r, g, b].map((value, i) => value * a + under[i] * (1 - a))
  const luminance = rgb => {
    const [r, g, b] = rgb.map(value => value / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  // Returns nothing when a picture, gradient or faded group makes the real background uncertain.
  const ground = (el, x, y) => {
    const stack = document.elementsFromPoint(x, y)
    if (!stack.includes(el)) return
    const layers = []
    let base
    for (const node of stack.slice(stack.indexOf(el))) {
      const { backgroundImage, backgroundColor } = style(node)
      if (backgroundImage !== 'none' || node instanceof SVGElement || /^(IMG|VIDEO|CANVAS|IFRAME)$/.test(node.tagName)) return
      const color = rgba(backgroundColor)
      layers.unshift(color)
      if (color[3] === 1) { base = node; break }
    }
    if (!base && /dark/.test(style(document.documentElement).colorScheme)) return
    let fade = 1
    for (let node = el; node && node !== base; node = node.parentElement) fade *= style(node).opacity
    for (let node = base; node; node = node.parentElement) if (style(node).opacity < 1) return
    return { fade, rgb: layers.reduce((under, layer) => mix(layer, under), [255, 255, 255]) }
  }
  const faint = new Map()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement
    if (!/\S/.test(walker.currentNode.data) || el instanceof SVGElement || !shown(el)) continue
    if (el.closest('[aria-hidden=true],[disabled],[aria-disabled=true]')) continue
    range.selectNodeContents(walker.currentNode)
    const box = range.getClientRects()[0]
    if (!box || box.width < 2 || box.height < 2) continue
    const { webkitTextFillColor: ink, fontSize, fontWeight } = style(el)
    const under = rgba(ink)[3] && ground(el, box.left + box.width / 2, box.top + box.height / 2)
    if (!under) continue
    const [r, g, b, a] = rgba(ink)
    const [low, high] = [luminance(mix([r, g, b, a * under.fade], under.rgb)), luminance(under.rgb)].sort((x, y) => x - y)
    const contrast = (high + 0.05) / (low + 0.05)
    const need = parseFloat(fontSize) >= 24 || (parseFloat(fontSize) >= 18.66 && fontWeight >= 700) ? 3 : 4.5
    const key = [ink, under.rgb, under.fade].join()
    if (contrast < need && !faint.has(key)) faint.set(key, `${describe(el)} has contrast ${Math.floor(contrast * 100) / 100}, needs ${need}`)
  }
  fix.push(...[...faint.values()].slice(0, 5).map(item => 'Hard to read: ' + item))

  const fields = all('input:not([type=hidden],[type=submit],[type=button],[type=reset],[type=image]),select,textarea')
  const named = ['aria-label', 'aria-labelledby', 'title']
  for (const el of fields.filter(el => el.placeholder && !el.labels?.length && !named.some(name => el.getAttribute(name)))) {
    look.push('The label disappears while typing: ' + describe(el))
  }
  if (phone) {
    const typed = fields.filter(el => !/^(checkbox|radio|range|color|file)$/.test(el.type) && parseFloat(style(el).fontSize) < 16)
    if (typed.length) look.push('iPhones zoom in on text fields under 16px: ' + typed.slice(0, 3).map(describe).join(', '))
    // WCAG 2.5.8: a target under 24px passes only when nothing else sits inside a 24px circle around it.
    const targets = all('a[href],button,select,textarea,summary,input:not([type=hidden]),[role=button],[role=checkbox],[role=radio],[role=switch],[role=tab]').map(el => {
      const box = [el, ...(el.labels ?? [])].map(part => part.getBoundingClientRect()).reduce((a, b) => a.width * a.height >= b.width * b.height ? a : b)
      const { left, right, top, bottom, width, height } = box
      return { el, left, right, top, bottom, x: (left + right) / 2, y: (top + bottom) / 2, small: width < 24 || height < 24, empty: width < 2 || height < 2 }
    }).filter(target => !target.empty)
    const inSentence = el => style(el).display === 'inline' && el.parentElement.innerText.trim().length > el.innerText.trim().length
    const near = (a, b) => b.small
      ? Math.hypot(a.x - b.x, a.y - b.y) < 24
      : Math.hypot(Math.max(b.left - a.x, 0, a.x - b.right), Math.max(b.top - a.y, 0, a.y - b.bottom)) < 12
    const crowded = targets.filter(a => a.small && !inSentence(a.el) &&
      targets.some(b => b !== a && !a.el.contains(b.el) && !b.el.contains(a.el) && near(a, b)))
    if (crowded.length) fix.push('Too small and close together to tap: ' + crowded.slice(0, 3).map(target => describe(target.el)).join(', '))
  }
  return { fix, look }
}

function rememberLooks() {
  document.activeElement?.blur()
  const still = new CSSStyleSheet()
  still.replaceSync('*,*::before,*::after{transition:none!important;animation:none!important}')
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, still]
  const parts = el => [[el], [el, '::before'], [el, '::after'], [el.nextElementSibling], [el.parentElement], [el.parentElement?.parentElement]]
  const looks = el => parts(el).filter(([part]) => part).map(([part, pseudo]) => {
    const s = getComputedStyle(part, pseudo)
    const outline = s.outlineStyle === 'none' || s.outlineWidth === '0px' ? '' : s.outline
    return [outline, s.boxShadow, s.border, s.backgroundColor, s.color, s.textDecorationLine, s.opacity, s.transform].join()
  }).join('|')
  const before = new Map([...document.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]')].map(el => [el, looks(el)]))
  window.__checkFocus = () => {
    const el = document.activeElement
    if (!before.has(el)) return
    const same = before.get(el) === looks(el)
    before.delete(el)
    return { name: describe(el), same, typed: el.matches('input:not([type=checkbox],[type=radio],[type=submit],[type=button]),textarea') }
  }
}

async function visit(browser, url, name, { cookie, shots }) {
  const device = devices[name]
  const { browserContextId } = await browser.send('Target.createBrowserContext')
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId })
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true })
  const send = (method, params) => browser.send(method, params, sessionId)
  const run = async (expression, arg) => {
    const code = typeof expression === 'string' ? expression : `(${expression})(${JSON.stringify(arg)})`
    const reply = await send('Runtime.evaluate', { expression: `(() => { ${describe}; return ${code} })()`, returnByValue: true })
    if (reply.exceptionDetails) throw new Error(reply.exceptionDetails.exception?.description ?? reply.exceptionDetails.text)
    return reply.result.value
  }
  const issues = []
  const fix = text => issues.push({ level: 'FIX', text })
  const look = text => issues.push({ level: 'LOOK', text })
  const requests = new Map()
  const waiting = new Set()
  const loaded = Promise.withResolvers()
  let active = Date.now()
  const events = {
    'Page.loadEventFired': loaded.resolve,
    'Page.javascriptDialogOpening': () => send('Page.handleJavaScriptDialog', { accept: false }).catch(() => {}),
    'Runtime.exceptionThrown': ({ exceptionDetails: e }) => fix('Script error: ' + (e.exception?.description ?? e.text).split('\n')[0]),
    'Runtime.consoleAPICalled': ({ type, args }) => {
      if (type === 'error') fix('Console error: ' + args.map(arg => arg.value ?? arg.description ?? '').join(' ').split('\n')[0].slice(0, 200))
    },
    'Log.entryAdded': ({ entry }) => { if (entry.level === 'error' && entry.source !== 'network') fix('Browser error: ' + entry.text.slice(0, 200)) },
    'Network.requestWillBeSent': ({ requestId, request, type }) => {
      active = Date.now()
      requests.set(requestId, { url: request.url.split('?')[0].slice(0, 120), type, bytes: 0 })
      if (type !== 'EventSource') waiting.add(requestId)
    },
    'Network.responseReceived': ({ requestId, response }) => {
      const from = requests.get(requestId)?.url
      if (response.status >= 400 && !from?.endsWith('/favicon.ico')) fix(`Request failed with ${response.status}: ${from}`)
    },
    'Network.loadingFinished': ({ requestId, encodedDataLength }) => {
      active = Date.now()
      waiting.delete(requestId)
      if (requests.has(requestId)) requests.get(requestId).bytes = encodedDataLength
    },
    'Network.loadingFailed': ({ requestId, errorText, canceled }) => {
      const from = requests.get(requestId)?.url
      waiting.delete(requestId)
      if (!canceled && !from?.endsWith('/favicon.ico')) fix(`Request failed with ${errorText}: ${from}`)
    }
  }
  const listen = message => { if (message.sessionId === sessionId) events[message.method]?.(message.params) }
  browser.listeners.add(listen)
  const resize = async (width, height = device.height) => {
    await send('Emulation.setDeviceMetricsOverride', { width, height, mobile: device.mobile, deviceScaleFactor: device.deviceScaleFactor })
    await sleep(150)
  }
  const usage = async () => Object.fromEntries((await send('Performance.getMetrics')).metrics.map(metric => [metric.name, metric.value]))
  try {
    for (const domain of ['Page', 'Runtime', 'Log', 'Network', 'Performance', 'Accessibility', 'DOM']) await send(domain + '.enable')
    await resize(device.width)
    await send('Emulation.setTouchEmulationEnabled', { enabled: device.mobile })
    await send('Emulation.setFocusEmulationEnabled', { enabled: true })
    await send('Emulation.setCPUThrottlingRate', { rate: device.cpu })
    // The same slow 4G that Lighthouse uses for phones.
    if (device.mobile) await send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 2e5, uploadThroughput: 93750 })
    // Browsers accept names starting with __Host- or __Secure- only as secure cookies.
    if (cookie) await send('Network.setCookie', { name: cookie.split('=')[0], value: cookie.slice(cookie.indexOf('=') + 1), url, path: '/', secure: /^__(Host|Secure)-/.test(cookie) })
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `(${watchLoading})()` })
    const { errorText } = await send('Page.navigate', { url })
    if (errorText) throw new Error(`Could not open ${url} (${errorText}). Is the app running?`)
    if (await Promise.race([loaded.promise.then(() => false), sleep(30000, true, { ref: false })])) fix('The page did not finish loading in 30 seconds')
    // Read nothing until the network and the screen have both been still for half a second.
    const still = () => run('window.__checkApp.lcp > 0 && performance.now() - window.__checkApp.last > 500').catch(() => false)
    for (const end = Date.now() + 5000; Date.now() < end && (waiting.size || Date.now() - active < 500 || !await still());) await sleep(100)

    const { lcp, cls, painted, tasks, at } = await run('({ ...window.__checkApp, at: location.href })')
    // As published, only work after the first words counts as a freeze. Work before them already delays lcp.
    const tbt = tasks.reduce((sum, [start, end]) => sum + Math.max(0, end - Math.max(start, painted) - 50), 0)
    if (new URL(at).pathname !== new URL(url).pathname) look(`The app redirected to ${new URL(at).pathname}, so that page was checked instead`)
    for (const [requestId, { url: from, type }] of requests) {
      if (!/Document|Script|XHR|Fetch/.test(type)) continue
      const { body = '', base64Encoded } = await send('Network.getResponseBody', { requestId }).catch(() => ({}))
      if (base64Encoded) continue
      for (const secret of secretsIn(body)) fix(`Secret key ${secret} is visible to everyone in ${from}`)
      if (/\bAIza[\w-]{35}/.test(body)) look(`Google key AIza… is public in ${from}. Fine for restricted Maps or Firebase keys, never for Gemini`)
    }
    const sum = items => items.reduce((total, item) => total + item.bytes, 0)
    const files = [...requests.values()]
    await send('Emulation.setCPUThrottlingRate', { rate: 1 })
    await send('HeapProfiler.collectGarbage')
    const start = await usage()
    await sleep(2000)
    const end = await usage()
    if (!lcp) look('The first view could not be timed. Is the page blank, or hidden until an animation runs?')
    const measured = {
      lcp: lcp || undefined, cls, tbt, weight: sum(files), js: sum(files.filter(file => file.type === 'Script')), ram: start.JSHeapUsedSize, nodes: start.Nodes,
      idle: 100 * (end.TaskDuration - start.TaskDuration) / (end.Timestamp - start.Timestamp)
    }
    for (const [key, [good, poor, problem, format]] of Object.entries(limits)) {
      if (measured[key] > good) (measured[key] > poor ? fix : look)(`${problem}: ${format(measured[key])}, aim for ${format(good)}`)
    }
    if (shots) {
      const { cssContentSize: { width, height } } = await send('Page.getLayoutMetrics')
      const { data } = await send('Page.captureScreenshot', { captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: Math.min(height, 6000), scale: 1 } })
      mkdirSync(shots, { recursive: true })
      const { pathname, search, hash } = new URL(url)
      const page = (pathname + search + hash).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(-60) || 'home'
      writeFileSync(join(shots, `${page}-${name}.png`), Buffer.from(data, 'base64'))
    }
    // Without a viewport tag every width would fail for that one reason.
    if (await run('!!document.querySelector("meta[name=viewport]")')) {
      for (const width of device.widths) {
        await resize(width)
        const causes = await run(sideways, width)
        if (causes.length) fix(`Wider than a ${width}px screen: ${causes.join(', ')}`)
      }
    }
    await resize(device.width, Math.min(Math.max(await run('document.documentElement.scrollHeight'), device.height), 6000))
    const page = await run(inspect, device.mobile)
    page.fix.forEach(fix)
    page.look.forEach(look)
    const { nodes } = await send('Accessibility.getFullAXTree')
    const roles = /^(button|link|image|textbox|searchbox|combobox|listbox|checkbox|radio|switch|slider|spinbutton|tab|menuitem)$/
    for (const node of nodes.filter(node => !node.ignored && roles.test(node.role?.value) && !node.name?.value?.trim()).slice(0, 5)) {
      const where = await send('DOM.resolveNode', { backendNodeId: node.backendDOMNodeId })
        .then(({ object }) => send('Runtime.callFunctionOn', { objectId: object.objectId, functionDeclaration: `function () { ${describe}; return describe(this) }`, returnByValue: true }))
        .then(({ result }) => result.value, () => 'it has already left the page')
      fix(`Screen readers cannot name this ${node.role.value}: ${where}`)
    }
    if (!device.mobile) {
      await run(rememberLooks)
      for (let i = 0; i < 25; i++) {
        for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
        const focus = await run('window.__checkFocus()')
        if (!focus) break
        if (focus.same) (focus.typed ? look : fix)('Keyboard users cannot see focus on ' + focus.name)
      }
    }
    return { measured, issues }
  } finally {
    browser.listeners.delete(listen)
    await browser.send('Target.disposeBrowserContext', { browserContextId }).catch(() => {})
  }
}

export async function check(browser, url, options = {}) {
  const issues = new Map()
  const measured = {}
  for (const name of Object.keys(devices)) {
    const result = await visit(browser, url, name, options)
    measured[name] = result.measured
    for (const { level, text } of result.issues) {
      if (!issues.has(text)) issues.set(text, { level, text, on: new Set() })
      issues.get(text).on.add(name)
    }
  }
  return { measured, issues: [...issues.values()].map(issue => ({ ...issue, on: [...issue.on] })).sort((a, b) => a.level.localeCompare(b.level)) }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let browser
  try {
    const { values, positionals } = parseArgs({ allowPositionals: true, options: { cookie: { type: 'string' }, shots: { type: 'string' } } })
    if (!positionals.length) throw new Error('Usage: node check-app.mjs URL [URL...] [--cookie name=value] [--shots folder]')
    const executable = findBrowser()
    if (!executable) throw new Error('No Chrome or Edge found. Set CHROME_PATH to a Chromium browser.')
    browser = openBrowser(executable)
    let toFix = 0
    for (const arg of positionals) {
      const url = /^[a-z]+:\/\//i.test(arg) ? arg : existsSync(arg) ? pathToFileURL(resolve(arg)).href : 'http://' + arg
      const { measured, issues } = await check(browser, url, values)
      console.log('\n' + url)
      for (const [name, result] of Object.entries(measured)) {
        console.log('  ' + name.padEnd(8) + Object.entries(limits).map(([key, [, , , format]]) => `${key} ${result[key] === undefined ? 'not measured' : format(result[key])}`).join('  '))
      }
      for (const { level, text, on } of issues) console.log(`  ${level.padEnd(4)} [${on.join(', ')}] ${text}`)
      toFix += issues.filter(issue => issue.level === 'FIX').length
    }
    console.log(`\n${toFix ? toFix + ' to fix.' : 'Nothing to fix.'} Lab numbers on this computer. Still to test: the main journey, Back and refresh, access rules, real phones and real people.`)
    process.exitCode = toFix ? 1 : 0
  } catch (error) {
    console.error(error.message)
    process.exitCode = 2
  } finally {
    await browser?.close()
  }
}
