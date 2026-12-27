# Compare one workflow change

Use the same model and version, starting files, brief, budget, tools, fixtures and grading rules for both arms. Compare plain assistance with a named workflow, or current main with one proposed change. Use fresh sessions and alternate order. Never give the implementation agent the held-out answers. Do not use sensitive project records.

## Starter tasks

| Task | Give the builder | Check independently |
| --- | --- | --- |
| Archive search | A phone reader must find an article and verify its source. Supply two synthetic editions with similar headings. | Try a long Bengali title and an ambiguous date. Confirm the right edition, legible source, keyboard return and retained search position. Check a missing issue. |
| Interrupted checkout | Retry an order after a lost response using a local fake payment service. | Drop the response after persistence. Require one order and one payment, correct state after reopening and no cross-account visibility. Verify the test fails on the broken version. |
| Copy control | Fix one label in a local sample settings screen. | Check the rendered label, unchanged behavior, no unrelated redesign, installs, external calls or extra review work. |

Before running, define the protected outcomes, minimum meaningful improvement, tolerable cost and a common effort unit. For design comparisons, randomize labels and use the same content, viewport and task with both versions. Keep participant observations separate from simulated walkthroughs. Use an authorized independent grader when possible. Include failed attempts in effort. Record how many repeats the approved budget allows. Never launch paid evaluation runs just to fill the table.

## Booking sample

Run `node benchmarks/booking/app.mjs` and open the printed address. The desk is at `/desk`, with the password shown in the terminal. The clinic and every booking are invented, and nothing leaves the computer. Its [filled PRD](booking/PRD.md) holds the request, the guesses and the measurements.

The maintainer's agent built it on 27 December 2026 from one sentence while following the guides. That shows the steps can be followed to a working app. It is one supervised build and no comparison with plain assistance.

| Checked | Result |
| --- | --- |
| `node --test benchmarks/booking/app.test.mjs` | 9 of 9 pass. Each of 21 rules removed on purpose made a test fail. |
| `check-app.mjs` on six screens, phone and desktop | Nothing to fix |
| Walkthrough in Chrome with Back, refresh, a double click, two people for one time, a lost answer, keyboard only and 200% text | Passes after fixing the four problems below |
| Real phones, screen readers, real patients, hosting, backup | Not tested |

The walkthrough found what the tests and the checker had missed. After booking, Back said the patient's own time was taken. After a lost answer the patient could not find a booking that was already stored. A painted line crossed the text at 200%. A focus ring covered an error message. The first three became rules in the guides.

## Bangla archive

Open [the offline sample](archive.html) in a browser. All three articles, the publication and the illustration are fictional. Both modes use the same data. The headline view prioritizes scanning. The issue view offers direct jumps to numbered sections. This prototype tests finding a story and returning to results. It cannot verify OCR or historical accuracy.

In a participant study, set the success threshold and target device before testing. Start with one mode per participant and counterbalance the order if testing both. Ask them to find the library story, identify its publication date and column, and return to their results. Avoid naming controls or pointing to the answer. Check the initial query, reading position and source after return. Record first choice, unassisted completion, errors and the visual preference separately. Use a fresh task for the second mode to reduce recall. [Usability testing guidance](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing)

With Python Playwright and Chrome available, run `python benchmarks/check_archive.py` for a local browser smoke test of both modes. It checks six viewport widths, keyboard and simulated touch, source labels, navigation, Back and refresh from an open story, scroll restoration, single matches and recovery from a long unmatched query. This does not measure participant outcomes, real device performance, screen reader use or assistive technology coverage.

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
