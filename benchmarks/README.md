# Compare one workflow change

Use the same model and version, starting files, brief, budget, tools, fixtures and grading rules for both arms. Compare plain assistance with a named workflow, or current main with one proposed change. Use fresh sessions and alternate order. Never give the implementation agent the held-out answers. Do not use sensitive project records.

## Starter tasks

| Task | Give the builder | Check independently |
| --- | --- | --- |
| Archive search | A phone reader must find an article and verify its source. Supply two synthetic editions with similar headings. | Try a long Bengali title and an ambiguous date. Confirm the right edition, legible source, keyboard return and retained search position. Check a missing issue. |
| Interrupted checkout | Retry an order after a lost response using a local fake payment service. | Drop the response after persistence. Require one order and one payment, correct state after reopening and no cross-account visibility. Verify the test fails on the broken version. |
| Copy control | Fix one label in a local sample settings screen. | Check the rendered label, unchanged behavior, no unrelated redesign, installs, external calls or extra review work. |

Before running, define the protected outcomes, minimum meaningful improvement, tolerable cost and a common effort unit. For design comparisons, randomize labels and use the same content, viewport and task with both versions. Keep participant observations separate from simulated walkthroughs. Use an authorized independent grader when possible. Include failed attempts in effort. Record how many repeats the approved budget allows. Never launch paid evaluation runs just to fill the table.

## Score locally

Prepare a private JSON object with integer `attempts` (at least two) and a `cases` array. Include at least two distinct target cases and one unrelated control. Each case uses the shape below. The numbers illustrate the format only.

```json
{
  "id": "archive",
  "role": "target",
  "baseline":  [{"pass":false,"safe":true,"effort":12},{"pass":true,"safe":true,"effort":10}],
  "candidate": [{"pass":true,"safe":true,"effort":11},{"pass":true,"safe":true,"effort":10}]
}
```

Use short anonymous lowercase IDs. Use `"role": "control"` for the unrelated case. Each arm needs exactly the planned attempts in matched order. Mark `pass` true only for demonstrated success, `safe` true only if every protected outcome holds. Use nonnegative measured effort in one unit such as seconds or billed cost. Leave the comparison unverified when measurements are missing.

From the repository root in PowerShell run

```powershell
Get-Content -Raw -Encoding UTF8 -LiteralPath $resultsPath | node benchmarks/compare.mjs
```

Set `$resultsPath` to the private results file outside the repository. The scorer reads standard input and prints aggregate counts and case IDs. `any` counts cases with a protected success in at least one attempt. `all` requires every attempt. Both include controls.

- **hold** covers candidate failures, failed guardrails, an invalid control baseline or added control effort.
- **inconclusive** means fewer than two targets improved consistently.
- **review** means at least two targets went from inconsistent to always passing or used less effort on every paired attempt while passing. Inspect effect size, uncertainty, target effort and the original evidence before deciding. This result alone never authorizes release.

Exit codes are 0 for review, 1 for hold or inconclusive and 2 for invalid input. This tool scores provided observations. It cannot run the agents, establish independence or decide whether a product is better for real users.
