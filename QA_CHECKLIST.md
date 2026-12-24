# QA Checklist

## Verification evidence

For each essential outcome, require evidence through the normal entry point that applies to the final state. Select checks by impact across callers and shared dependencies. For new apps, assess the whole checklist.

- **Reuse** a recorded pass when you can trace the check, result and tested state and confirm all relevant inputs still match. A documentation-only change outside the build can leave UI evidence valid.
- **Rerun** affected checks after changes to code, dependencies, configuration, data, models, tests or environment. A changed ranking dictionary can invalidate a search result even at the same commit. If scope is uncertain, widen verification.
- **Keep required checks.** Follow project and user rules for fresh runs, including release checks. A sample cannot replace a required suite. If a required result is missing, mark it unverified and hold the affected release.

## Interface checks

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

## Data and access checks

Use authorized test fixtures for the operations affected by the change.

- [ ] Exercise a permitted action and a disallowed one for the relevant roles in the project's tests. Verify that refusal leaves protected records unchanged and returns only permitted information.
- [ ] Check the agreed field list against sample responses, logs, analytics and provider requests. Keep credentials out of client bundles and sensitive values out of diagnostics.
- [ ] For consequential writes, verify the displayed action matches the committed result. Check cancellation, repeat submission and recovery after an interrupted response. A retry should produce one intended outcome.
- [ ] Treat unresolved unauthorized disclosure, unintended charges or data loss as release blockers. Report missing verification explicitly.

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
