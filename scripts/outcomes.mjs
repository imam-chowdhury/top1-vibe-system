// Shared only by clients using this OS account. Holds short general lessons, never project data.
import { existsSync, mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { pathToFileURL } from 'node:url'

const sizes = { review: 1, learn: 4, prefer: 4, pass: 2, fail: 2, forget: 2 }
const hints = ['follow', 'trusted', 'try', 'recheck']
const room = 60
// Links, emails, home folders, commands, keys and phone numbers can identify someone or smuggle in instructions.
const unsafe = /https?:|www\.|[\w.+-]+@[\w-]+\.[a-z]{2,}|[a-z]:\\|\/(home|users)\/|`|\$\(|[\w-]{32,}|[\d০-৯]{7,}/i

function sentence(text) {
  const line = text.replace(/\s+/g, ' ').trim()
  if (!line || line.length > 200 || unsafe.test(line)) {
    throw new RangeError('Write one general sentence of up to 200 characters, without links, addresses, folders, commands, keys or long numbers.')
  }
  return line
}

export function outcomes(directory, args, day = Math.floor(Date.now() / 86400000)) {
  const [action, id] = args
  if (args.length !== sizes[action] || (id !== undefined && !/^[a-z][a-z0-9-]{2,47}$/.test(id))) {
    throw new RangeError('Use review, learn ID WHEN DO, prefer ID WHEN DO, pass ID, fail ID or forget ID. An ID looks like back-button.')
  }
  const texts = args.slice(2).map(sentence)
  const review = action === 'review'
  const file = join(directory, 'outcomes-v1.sqlite')
  if (review && !existsSync(file)) return []
  if (!review) mkdirSync(directory, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(file, { readOnly: review })
  try {
    db.exec('PRAGMA busy_timeout=2000; PRAGMA trusted_schema=OFF;')
    if (!review) {
      db.exec(`BEGIN IMMEDIATE;
        CREATE TABLE IF NOT EXISTS observations (
          method TEXT, day INTEGER, ok INTEGER, PRIMARY KEY(method, day)
        ) STRICT;
        CREATE TABLE IF NOT EXISTS lessons (
          id TEXT PRIMARY KEY, kind TEXT, situation TEXT, advice TEXT
        ) STRICT;`)
      db.prepare('DELETE FROM observations WHERE day <= ?').run(day - 30)
      const known = db.prepare('SELECT * FROM lessons WHERE id = ?').get(id)
      if (!known && !texts.length) throw new RangeError(`No lesson is called ${id}. Run review to list them.`)
      if (!known && db.prepare('SELECT count(*) AS total FROM lessons').get().total >= room) {
        throw new RangeError('The list is full. Forget one marked recheck first.')
      }
      // Evidence belongs to the exact advice, so new wording starts again.
      const reworded = texts.length && (known?.situation !== texts[0] || known?.advice !== texts[1])
      if (reworded || action === 'forget') db.prepare('DELETE FROM observations WHERE method = ?').run(id)
      if (action === 'forget') db.prepare('DELETE FROM lessons WHERE id = ?').run(id)
      if (texts.length) db.prepare('INSERT OR REPLACE INTO lessons VALUES (?, ?, ?, ?)').run(id, action, ...texts)
      if (['learn', 'pass', 'fail'].includes(action)) {
        // One vote per UTC day. A regression overrides any successes that day.
        db.prepare(`INSERT INTO observations VALUES (?, ?, ?)
          ON CONFLICT(method, day) DO UPDATE SET ok = min(ok, excluded.ok)`)
          .run(id, day, Number(action !== 'fail'))
      }
      db.exec('COMMIT')
    }
    // Stores written before lessons existed hold only observations.
    if (!db.prepare("SELECT 1 FROM sqlite_schema WHERE name = 'lessons'").get()) return []
    const recent = db.prepare('SELECT ok FROM observations WHERE method = ? AND day > ? AND day <= ? ORDER BY day DESC LIMIT 2')
    return db.prepare('SELECT * FROM lessons ORDER BY id').all().map(({ id, kind, situation, advice }) => {
      const [last, earlier] = recent.all(id, day - 30, day).map(row => row.ok)
      const hint = kind === 'prefer' ? 'follow' : !last ? 'recheck' : earlier ? 'trusted' : 'try'
      return { id, hint, when: situation, do: advice }
    }).sort((a, b) => hints.indexOf(a.hint) - hints.indexOf(b.hint))
  } finally {
    db.close()
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(outcomes(join(homedir(), '.top1-vibe-system'), process.argv.slice(2))))
  } catch (error) {
    console.error(error instanceof RangeError ? error.message : 'Local lessons are unavailable. Continue without them.')
    process.exitCode = 1
  }
}
