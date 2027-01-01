# QA checklist

Pick the rows that match what changed, by its effect and not by the size of the edit. A check counts when you can show the command or steps, the version tested and the result.

## Verification evidence

- **Reuse** a recorded pass while everything it depends on is unchanged.
- **Rerun** after a change to the code, packages, settings, data, model or tests it covers. A changed synonym list can break search at the same commit.
- **Keep** every run the project or the user requires. A sample never replaces a required suite.
- **Say so** when a check could not run. Mark the result unverified and hold the part of the release that needs it.

## Screens

- [ ] `node scripts/check-app.mjs` finds nothing to fix on each main page. For pages behind sign-in, add `--cookie name=value` from a test account.
- [ ] The screenshots match the chosen direction and show real content.
- [ ] Back, forward, refresh and a copied link return to the same place.
- [ ] A double click creates one result. A slow answer shows progress. A failed one keeps what was typed and can be retried.
- [ ] For live search or dependent fields, change the input twice and finish the older read last. Only the current choice may set results, errors or loading state.
- [ ] Empty, loading, error and full states were seen, with the longest real text and a missing image.
- [ ] The whole journey works with the keyboard. Focus moves into a dialog and back out. Text at 200% stays usable.
- [ ] Bangla conjuncts, marks, numerals and mixed-script search are correct.
- [ ] A claim of [WCAG 2.2](https://www.w3.org/TR/WCAG22/) conformance rests on a full assessment. The checker covers only part of it.

## Stored data

- [ ] The saved result is right in a fresh session and in the store itself.
- [ ] Two people taking the last item at once gives one winner and one clear next step.
- [ ] Repeating a request after a lost answer leaves one result, and Back, refresh and the start page all show it.
- [ ] Interrupting a multi-step change leaves nothing half done.
- [ ] After a schema change, old data still reads and the previous version still runs.

## Data and access checks

- [ ] Signed out, and signed in as someone else, a direct request for another person's record is refused, changes nothing and reveals nothing. Hiding a button protects nothing.
- [ ] Responses, logs, analytics and outside requests carry only the intended fields, also on errors.
- [ ] After signing out, Back shows nothing private.
- [ ] No secret reaches the browser or the repository.
- [ ] Sign-in, password reset and costly endpoints limit repeated attempts.
- [ ] Uploads are limited by type and size and never run as code.
- [ ] What the person confirmed, such as an amount or recipient, is exactly what was carried out.

Hold the affected release for an open access, charging or data-loss problem.

## Performance comparison

- [ ] Before and after use the same task, data, machine and build, several runs each, in alternating order. Report the middle value and the range.
- [ ] Results are identical, including errors, large inputs and Bangla text. A faster wrong answer fails.
- [ ] Memory returns to its level after the main action is repeated twenty times.
- [ ] The gain survives in the whole journey, and the old version can be restored.

## Review consequential changes

Use this for access, money, data, migrations and main journeys.

- [ ] Compare the diff with the request. Look for missing cases, removed assertions and code nobody asked for.
- [ ] Show that the new test fails on the old code, or with the rule taken out.
- [ ] Ask an independent reviewer when allowed, and confirm each finding before fixing it. Otherwise call it a self-review.

## Release and operations

- [ ] A clean copy starts by following the written steps. An example settings file lists every name without values.
- [ ] The dependency audit has no unexplained high or critical finding.
- [ ] One deliberate error in preview reaches the error log without private values.
- [ ] A restored backup opens in a separate place. The time it took and the data lost are known.
- [ ] The expected peak and a slow outside service were tried on test data.
- [ ] A named person will watch a named signal, and the rollback trigger is written down.
