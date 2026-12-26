# QA Checklist

## Verification evidence

For each essential outcome, require evidence through the normal entry point that applies to the final state. Select checks by impact across callers and shared dependencies. For new apps, assess the whole checklist.

- **Reuse** a recorded pass when you can trace the check, result and tested state and confirm all relevant inputs still match. A documentation-only change outside the build can leave UI evidence valid.
- **Rerun** affected checks after changes to code, dependencies, configuration, data, models, tests or environment. A changed ranking dictionary can invalidate a search result even at the same commit. If scope is uncertain, widen verification.
- **Keep required checks.** Follow project and user rules for fresh runs, including release checks. A sample cannot replace a required suite. If a required result is missing, mark it unverified and hold the affected release.

## Review consequential changes

Use this for changes affecting access, money, integrity, migrations or major journeys. Keep routine edits focused.

- [ ] Start with the original request and acceptance cases. Demonstrate each essential result and identify missing or unintended behavior. Inspect what is persisted and what the user sees after retry or reload.
- [ ] Read the final diff for failure paths, removed assertions, untested branches and added complexity. Where a regression test matters, demonstrate it catches the original defect on the baseline or an isolated fixture. Preserve the user's working files.
- [ ] When authorized and useful, give an independent reviewer the requirements, diff, evidence and constraints. Request reproducible findings with impact and location. Confirm each finding before fixing it. Without a separate reviewer, label the review as self-review. Recheck changed paths after fixes.
- [ ] For variable results, apply the [repeatability checks](METHODS.md#compare-repeated-results). For releases, separate blockers from follow-up observations and identify the evidence that would clear each blocker.

## Interface checks

- [ ] For major UI work, apply the [ten design outcomes](DESIGN_RULES.md#design-review) to the final build. Keep subjective preference, observed behavior and measured performance separate. Treat missing participant evidence as unknown. For small edits use the affected checks only.
- [ ] For web reflow, exercise 320 CSS pixels and 200% text enlargement separately. Inspect any legitimate two-dimensional content in its own region. Check focus under sticky elements, touch spacing, status announcements and access without dragging. Use the applicable [WCAG 2.2 requirements](https://www.w3.org/TR/WCAG22/).
- [ ] In Bengali screens test conjuncts, above and below marks, a mixed-script query, numerals and multiline headlines in the actual font and fallback. Check the source image and accessible text against the same record. [Bengali script resources](https://www.w3.org/TR/beng-lreq/)

- [ ] Review the changed screens with realistic content where the layout or controls change. Check hierarchy, reflow, clipping and consistency with the design rules. Fix observed issues in order of user impact.
- [ ] Verify applicable [WCAG 2.2 criteria](https://www.w3.org/TR/WCAG22/). For changed dialogs and sticky UI, test whether focused controls stay visible and focus returns appropriately. For new touch controls, check target size or applicable spacing exceptions. Exercise keyboard, zoom, and reduced motion where relevant.
- [ ] Exercise applicable loading, empty, error and success states. Check that input and progress survive recoverable failures.
- [ ] For redesigns, replay the same task and compare the agreed measure and protected outcome. Label agent walkthroughs and participant observations separately. If counting completions, check that abandonment stays in the denominator and retries cannot inflate success.
- [ ] For a new visual direction, compare the rendered alternatives with the same brief and record the user task that determined the choice. Check a second screen for consistent tokens and component behavior.
- [ ] For generative art, canvas or scroll animation, test the static fallback, reduced motion, keyboard navigation and text readability. Record a performance observation on the target device or identify the untested device.

## Engineering checks

- [ ] Run the project's relevant build, type, lint, and test commands. Open the affected route and inspect runtime errors and failed requests.
- [ ] For performance-sensitive changes, compare the same journey on a production build with fixed data, device and network conditions. Record cold and warm runs if caching changes. Use a lab interaction trace for diagnosis and field data for the production INP target. [Web Vitals](https://web.dev/articles/vitals)
- [ ] For public pages intended for discovery, check page titles, meaningful headings, links, and indexability. For deployment changes, verify configuration and the production build in an authorized preview environment.
- [ ] Record the command or scenario, tested revision and relevant local changes, environment, inputs and result. Reference existing reports when sufficient. Keep sensitive data out.

## Performance comparison

For [resource-sensitive work](METHODS.md#resource-efficiency), use the checks that apply. Keep ordinary UI fixes focused.

- [ ] Establish expected outputs and guardrails before tuning. Compare correctness, error handling and side effects on typical, large and unusual inputs. Include multilingual cases where relevant. For approximate or ranked results, use held-out quality checks. Reject regressions even if the candidate is faster.
- [ ] Repeat matched trials with the same inputs, hardware limits, concurrency, build settings and cache state. Alternate order, separate cold and warm results, and report sample size and variation. Compare CPU per completed task, peak and sustained memory, I/O and end-to-end performance as applicable. Identify estimates and missing measurements.
- [ ] Check that savings survive integration, including data transfer and background work. Confirm the prior implementation can be restored. Report baseline, candidate, protected outcomes, trade-offs and the adoption decision.

## Data and access checks

Use synthetic fixtures in authorized project tests. Select only checks relevant to the [changed behavior](METHODS.md#data-and-access).

- [ ] For access changes, test permitted and denied actions, including ownership or tenant boundaries where relevant. Confirm denial reveals no protected fields, changes no records and triggers no downstream action.
- [ ] Compare actual fields in success and error responses, logs, analytics and provider requests with the allowed list. Include SDK defaults. Check retention and deletion where storage changed.
- [ ] For consequential writes, verify the displayed action matches the committed result. Check cancellation, repeat submission and recovery after an interrupted response. A retry should produce one intended outcome.
- [ ] Hold the affected release for unresolved unauthorized access, unintended charges, data loss or missing essential evidence. State the affected action and the check needed to clear it. Assess unrelated changes separately only if isolation is verified.

## Release and operations

Apply these when the work will be deployed or handed to someone else to run.

- [ ] From a clean clone, follow the documented setup and run the production build. List the required environment variables in an example file that contains no values.
- [ ] For capacity-sensitive flows, replay the expected peak and a slow dependency with isolated fixtures. Check tail latency, failures, backlog and drain time against the agreed limits. Identify simulated dependencies.
- [ ] Run the ecosystem's dependency audit, such as `npm audit --omit=dev`. Resolve high and critical advisories in shipped code or record why each one is not exploitable.
- [ ] Unhandled production errors reach a log or error tracker that leaves out sensitive values. Trigger one test error in preview to confirm it.
- [ ] In preview, migrate representative data, write with the new version, then run the previous version against that state. Verify reads and writes preserve new records. If rollback is incompatible, hold rollout until a tested recovery path exists.
- [ ] For recovery-sensitive changes, restore an authorized backup into a separate isolated store. Check record integrity and the newest recovered write. Measure elapsed time through validation and the data-loss window against targets. Before authorized destructive work, confirm a recoverable backup of the actual target. A synthetic rehearsal alone cannot establish this.

## Decide whether the main journey is ready

- [ ] Run the primary acceptance case through the normal user entry point against a representative environment. For persisted changes, check the result independently in a fresh session. Identify any mocked boundary.
- [ ] Race two distinct requests for the last available resource. Confirm only one wins, the other can recover and stored state agrees. Separately interrupt a multi-step write, retry after a lost acknowledgement and replay deferred work. Check for partial records or duplicate effects after reopening.
- [ ] If an essential acceptance case fails, fix it and replay it. If it cannot be exercised, report the affected journey as unverified and identify the missing evidence. Reserve a readiness claim for the scope and environment actually verified.
