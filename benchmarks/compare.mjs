import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

function requireValid(valid) {
  if (!valid) throw new Error('Expected matched runs for distinct tasks and a control.')
}

function measure(runs, attempts, totals) {
  requireValid(Array.isArray(runs) && runs.length === attempts)
  let successes = 0
  let effort = 0
  for (const run of runs) {
    requireValid(typeof run?.pass === 'boolean' && typeof run.safe === 'boolean')
    requireValid(Number.isFinite(run.effort) && run.effort >= 0)
    if (run.pass && run.safe) successes++
    effort += run.effort
  }
  totals.effort += effort
  requireValid(Number.isFinite(totals.effort))
  if (successes > 0) totals.any++
  if (successes === attempts) totals.all++
  return successes === attempts
}

export function compare({ attempts, cases }) {
  requireValid(Number.isSafeInteger(attempts) && attempts >= 2 && Array.isArray(cases))
  const seen = new Set()
  const baseline = { any: 0, all: 0, effort: 0 }
  const candidate = { ...baseline }
  const blockers = []
  const gains = []
  let controls = 0
  for (const row of cases) {
    requireValid(typeof row?.id === 'string' && /^[a-z0-9-]{1,48}$/.test(row.id) && !seen.has(row.id))
    seen.add(row.id)
    requireValid(row.role === 'target' || row.role === 'control')
    const control = row.role === 'control'
    if (control) controls++
    const before = measure(row.baseline, attempts, baseline)
    const after = measure(row.candidate, attempts, candidate)
    const extra = row.candidate.some((run, i) => run.effort > row.baseline[i].effort)
    const less = row.candidate.every((run, i) => run.effort < row.baseline[i].effort)
    if (!after || (control && (!before || extra))) blockers.push(row.id)
    else if (!control && (!before || less)) gains.push(row.id)
  }
  requireValid(controls >= 1 && cases.length - controls >= 2)
  const decision = blockers.length ? 'hold' : gains.length >= 2 ? 'review' : 'inconclusive'
  return { decision, attempts, cases: cases.length, baseline, candidate, blockers, gains }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const report = compare(JSON.parse(readFileSync(0, 'utf8')))
    console.log(JSON.stringify(report, null, 2))
    if (report.decision !== 'review') process.exitCode = 1
  } catch {
    console.error('Invalid comparison. See benchmarks/README.md for the input format.')
    process.exitCode = 2
  }
}
