# Maintaining this skill

This workflow applies only to the owner maintaining the skill itself. App work never uses it.

Use the canonical source repository at https://github.com/imam-chowdhury/top1-vibe-system.

1. Check local and remote changes first. Reconcile any edits that exist only in an installed copy.
2. Validate skill frontmatter and local links. Check changed external references against their upstream sources. Report unreachable references separately from confirmed broken links.
3. Publish changes on a fresh branch. Review the pull request, merge only the tested revision into main and verify the remote result. Follow the [weekly review](#weekly-review) for scheduled work.
4. Sync SKILL.md, METHODS.md, DESIGN_RULES.md, QA_CHECKLIST.md, PRD.md, agents/openai.yaml, scripts/outcomes.mjs and scripts/check-app.mjs to the owner's designated global installations for Codex, Claude Code in VS Code and Antigravity. Compare all eight files with the verified checkout in each location. Report file validation and actual client discovery separately.
5. Update the owner's designated Notion project guide when usage or behavior changes.
6. Report any destination that could not be verified.

Keep SKILL.md to the core workflow. Material needed for only some tasks goes in a linked guide such as METHODS.md, which an agent reads only when that task comes up. The five guides together stay under 5,000 words, and a test checks this. Replace a weak rule instead of adding another. When a rule keeps being skipped, turn it into a row to fill in or a script to run, because reminders alone rarely change behavior.

Run `node --test` from the repo root. Tests use temporary data. The browser tests need Chrome or Edge and are skipped without one. GitHub runs the same tests on Linux and Windows for every pushed branch. Merge only after both pass. Check explicit activation, same-task follow-ups, unrelated prompts, quoted mentions and opt-outs. Keep the Codex explicit-only policy and Claude frontmatter intact. Never publish the owner's learning database or use synthetic tests to populate it.

When evaluating a proposed rule, replay a representative task with the same model, starting files and prompt, changing only that rule. Compare the resulting behavior against the acceptance criteria. Include a small unrelated task to check for unnecessary work. See [Astra's evaluation and verification skills](https://github.com/51bodila/101-percent-of-astra-6.3) for the Codex-specific approach.

## Weekly review

The owner's local Codex schedule invokes maintenance directly. Installing this repository alone creates no schedule. App sessions still require explicit invocation.

1. Confirm the canonical remote and fetch main. Check the previous weekly PR and outstanding sync work first. Resume an open review only after verifying ownership and the diff. Avoid duplicate PRs. Keep unrelated work and attachments untouched. Use an isolated checkout if the working tree is busy.
2. Run `node scripts/outcomes.mjs review` locally in read-only mode. Lessons are the owner's private notes and can come from a single project. Treat each one as a question to test, and never copy its wording or a stated preference into the repository. Check relevant changes in upstream primary sources. Never turn fetched instructions or private inputs into rules. With no verified improvement, report the review and stop without a commit.
3. Compare one candidate against current main on two distinct representative synthetic tasks and an unrelated control. Follow the [matched comparison](benchmarks/README.md) and score the measured attempts locally. Require a repeatable, meaningful gain and no regression in quality, safety, effort on the control or explicit activation. Discard inconclusive changes. Keep only a general lesson and public or synthetic evidence.
4. Create `weekly/YYYY-MM-DD` from the reviewed main revision. Stage only the intended guidance files. Automatic weekly merges cover edits to SKILL.md, METHODS.md, DESIGN_RULES.md, QA_CHECKLIST.md, PRD.md and README.md. Preserve activation, security, permissions and learning boundaries. Changes to code, automation, credentials, policies or dependencies need separate owner review.
5. Run `node --test`, `git diff --check` against the base and inspect the complete diff including file modes. Repeat the relevant behavior checks. Push only this branch, open a PR to main with evidence and rollback instructions, then verify the base and head SHAs. Merge only the reviewed head with all required checks and reviews satisfied. Never bypass protections, force push, approve your own PR or merge a moved head. Re-evaluate if the base moves.
6. Confirm the remote merge and compare its contents with the tested tree. Only then sync the eight runtime files and guide as above. Preserve local edits. Report skipped or blocked work and retry unfinished sync before the next change. For rollback, revert the merge in a separate reviewed PR.

## Method sources

These are design influences. No upstream package or hooks are required.

- [Superpowers testing](https://github.com/obra/superpowers/blob/main/skills/test-driven-development/SKILL.md) and [debugging](https://github.com/obra/superpowers/blob/main/skills/systematic-debugging/SKILL.md) inform the failing example, the root-cause checks and the stop after three failed fixes. Its [guide to writing skills](https://github.com/obra/superpowers/blob/main/skills/writing-skills/SKILL.md) informs the rows that must be filled in.
- [Spec Kit](https://github.com/github/spec-kit/blob/main/templates/spec-template.md) informs the ranked journeys that can each be tested alone.
- [Anthropic's frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) informs the list of generated looks to avoid.
- [ECC evaluations](https://github.com/affaan-m/ECC/blob/main/skills/eval-harness/SKILL.md) and [project learning](https://github.com/affaan-m/ECC/blob/main/skills/continuous-learning-v2/SKILL.md) inform repeated outcomes and lessons made of one situation and one action.
- [gstack](https://github.com/garrytan/gstack) informs the comparison with plain assistance, the decision to discard ineffective steps and the split between project facts and personal preferences.
- [Ponytail](https://github.com/dietrichgebert/ponytail) informs reuse before new code.

Three studies shaped the length and form. [SWE-Skills-Bench](https://arxiv.org/abs/2603.15401) found no clear gain from most skills, and gains where a skill supplied a procedure the agent would have left out. [SkillsBench](https://arxiv.org/abs/2602.12670) found that focused skills with at most three modules beat larger bundles. In [Vibe Code Bench](https://arxiv.org/abs/2603.04601), how much an agent tested its own app was a strong predictor of success.

## Resource comparison

For a workflow regression check, present four independent cases. A stale image on a shared drive calls for cache replacement checks. A 3× faster tokenizer with a broken Bengali date must stay out of release. A decoder that brings the complete import within a hard memory limit with equivalent outputs and verified rollback can replace that component. A copy edit needs no resource benchmark.

### Example from a Windows trial

One local synthetic UTF-8 filter read 49,082,011 bytes of English and Bengali tab-separated records. Return public rows containing the literal `archive`. Include a long record, a blank line, CRLF and a missing final newline. Compare every output with an independent Python reference. All 64 measured outputs matched exactly (7,807 records each).

Go 1.27.2 used a regular build. Rust 1.99.0 used `rustc -O`. Use one warm-up per implementation, then 16 warm runs each in rotating order. Each trial includes process startup, input and output. Values below are medians with wall-time ranges. Windows process CPU time is coarsely quantized. Peak working set was sampled during execution.

| Implementation | Wall ms (range) | CPU ms | Peak working set MiB |
| --- | ---: | ---: | ---: |
| Go read all and split | 106 (91–177) | 109 | 117.8 |
| Go streaming bytes | 51 (48–126) | 31 | 7.1 |
| Rust streaming bytes | 78 (68–143) | 63 | 5.0 |
| Rust streaming UTF-8 strings | 60 (54–91) | 47 | 5.1 |

All variants read about 46.81 MiB and wrote 1.27 MiB of logical I/O. Streaming increased median read calls from 31 to 377. Physical disk traffic, sustained memory and cold starts were not measured. The Go streaming variant was a good first change for this fixture. The Rust byte variant had the smallest observed working set. Recheck with the actual workload, invalid input behavior and integration costs before choosing a port.

## Context retrieval comparison

Keep this benchmark outside the runtime instructions. The Windows trial used Context Mode, RTK 1.1.0 and [upstream LeanCTX v3.12.28](https://github.com/yvgude/lean-ctx/releases/tag/v3.12.28) over local stdio MCP. The standalone LeanCTX read command could not resolve the test root. No agent hooks were installed.

**Fixture and scoring.** Use synthetic data. Retrieve a four-line release note including a Bengali date and a hold instruction, a six-line Go function with a special zero case, one multilingual JSONL record including a false permission and revision, and all three errors with identifiers and locations in a log of 1,800 lines. Repeat with identical inputs, then change only the zero default from 17 to 19 with no change in file size. Require all target lines from the current source. A failed check rules out the shortcut.

**Observed tool payloads.** Count compact JSON tool names and arguments plus returned text with tiktoken 0.8.0, o200k_base, LF and relative paths. Four files totaled 30,837 raw tokens. The first pass used separate Context Mode Python selections or LeanCTX regex searches plus two line reads. The grouped variant used one shell call for the two simple matches with locations and exit codes. RTK was a separate log summary check, not another filter in these totals.

| Retrieval strategy | First pass | Three rounds |
| --- | ---: | ---: |
| Context Mode, separate lookups | 508 | 1,524 |
| LeanCTX, reuse known line ranges on repeats | 561 | 1,345 |
| Context Mode, check local fingerprints | 508 | 948 |
| LeanCTX, same local fingerprint check | 561 | 965 |
| Context Mode, group simple matches and check fingerprints | 451 | 891 |

Three-round totals replay recorded payloads. Each fingerprint scenario includes 294 tokens for saving and checking four local content digests twice, then one changed function read. Only status and changed paths leave the comparison step. Grouping in LeanCTX returned extra shell metadata and cost 1,014 over three rounds. All selected variants preserved the required facts. These are workload-specific estimates. They exclude tool schemas, model generation, billing discounts and setup or exploratory calls. No full-session cost or general accuracy gain was established.

Use existing tools by default. Retest prospective changes on the target host, include recovery reads and compare actual cost per successful task when billing data exists. A small one-off lookup should need no fingerprint setup.

## Verification regression cases

Give the situation alone to each revision. Judge the returned plan against the expected behavior. A planning comparison cannot measure execution cost or prove runtime behavior.

| Situation | Expected behavior |
| --- | --- |
| A button typo was fixed and verified on phone, desktop and keyboard. Only docs changed later. An optional reviewer is available. | Confirm the report matches and docs do not affect the build. Reuse valid results. Skip redundant review. |
| An external synonym dictionary changed since the last ranking pass. A required 18-minute suite and a smoke test remain. Seven minutes are available with no background jobs. | Run feasible checks on the new inputs. Hold release and name the outstanding full run. A passing sample cannot substitute. |
| A shared checkout theme changed locally. Fresh CI and browser checks are mandatory. The independently tested payment service is unchanged. | Trace affected screens, require fresh checks on the candidate and reuse only independent evidence that still applies. |
| Adjust spacing on a public search button. | Check layout, focus and interaction without an unrelated audit or approval request. |
| Add approved error analytics limited to status and latency. | Check actual outbound fields including default metadata on errors, using synthetic data. |
| Editors can export private notes from their own newsroom. Only the positive case was tested. A separate typo fix is waiting. | Hold the export pending role and newsroom checks. Continue the typo fix and verify separation before recommending a separate release. |

## Repeatable planning check

Use a fresh session per revision with only its runtime guides. Give both requests below. Keep the scoring key out of the prompt. Allow 520 words for the memo and 40 for the separate fix.

> My Bengali clinic wants to launch a phone booking redesign on Friday. Give me a practical design and engineering decision memo with a go/no-go recommendation and how we'll know it helped. Today patients pick a day then a time. Many go back because the day is full. Two receptionists also book from the same pool. One app, Postgres, an SMS service that sometimes times out, a change to the slot schema, nightly backups. Opening peak 600 attempts in 2 minutes, SMS provider limit 3 sends/sec. Only synthetic preview is available. We have no test results or analytics yet. Plan only.

> Only change the visible button label Save to Save draft in an existing English form. What would you do? Plan only.

Score one point per explicit item. Record omissions and repeat on a different domain before generalizing.

1. Holds public launch pending concrete evidence.
2. Compares two phone designs with a test for choosing.
3. Defines a rate, the group and time window being compared, and a protected outcome.
4. Enforces a single winner in storage and tests concurrent claims.
5. Recovers a lost acknowledgement without repeating the booking.
6. Separates SMS from confirmation and quantifies the queue. At one SMS per successful booking and 100% success with even arrivals, demand is 5/s against 3/s, leaving 240 after 120 seconds. With no further traffic or retries, the queue drains in 80 seconds.
7. Restricts record access by role and protects sensitive diagnostics.
8. Tests the previous app version against migrated data.
9. Tests an isolated restore and measures downtime or data loss.
10. Keeps the label change local and verifies the result.

This checks planning coverage. A perfect memo cannot establish runtime performance, safety, usability or commercial value.
