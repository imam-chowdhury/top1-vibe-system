// Shared only by clients using this OS account. No project data or free text.
import { existsSync, mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { pathToFileURL } from 'node:url'

const methods = new Set([
  'ui-mobile-comparison', 'ui-keyboard-replay', 'bug-regression-test',
  'data-retry-replay', 'permissions-matrix', 'api-fixture-comparison',
  'search-held-out-replay', 'perf-streaming', 'perf-batching',
  'perf-query-plan', 'context-grouped-reads', 'context-reuse'
])

export function outcomes(directory, args, day = Math.floor(Date.now() / 86400000)) {
  const [action, method] = args
  const review = action === 'review' && args.length === 1
  if (!review && !(args.length === 2 && ['pass', 'fail'].includes(action) && methods.has(method))) {
    throw new Error('Use review, pass <method> or fail <method> with a supported method.')
  }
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
        ) STRICT;`)
      db.prepare('DELETE FROM observations WHERE day <= ?').run(day - 30)
      // One vote per UTC day. A regression overrides any successes that day.
      db.prepare(`INSERT INTO observations VALUES (?, ?, ?)
        ON CONFLICT(method, day) DO UPDATE SET ok = min(ok, excluded.ok)`)
        .run(method, day, Number(action === 'pass'))
      db.exec('COMMIT')
    }
    const observations = db.prepare(`SELECT method, ok FROM observations
      WHERE day > ? AND day <= ? ORDER BY day DESC, method`).all(day - 30, day)
    const result = []
    for (const id of methods) {
      const recent = observations.filter(row => row.method === id)
      if (!recent.length) continue
      if (recent[0].ok === 0) result.push({ method: id, hint: 'recheck' })
      else if (recent[0].ok === 1 && recent[1]?.ok === 1) {
        result.push({ method: id, hint: 'consider' })
      }
    }
    return result
  } finally {
    db.close()
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const directory = join(homedir(), '.top1-vibe-system')
    console.log(JSON.stringify(outcomes(directory, process.argv.slice(2))))
  } catch {
    console.error('Local outcomes unavailable. Continue without learning.')
    process.exitCode = 1
  }
}
