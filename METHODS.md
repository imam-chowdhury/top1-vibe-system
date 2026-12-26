# Specialist methods

Read the section that matches the decision in front of you. [SKILL.md](SKILL.md) holds the core workflow.

## Measure the outcome

Define the value a person actually receives. For a completion rate, divide distinct eligible starts that reach a confirmed result by all eligible starts in the same cohort and time window. Count retries once. Record a baseline, a guardrail such as cancellations, and what result would change the decision. For recurring products, check whether people repeat the valuable action at the natural interval. Use existing, authorized, minimal data. If no baseline exists, specify how to collect it and leave impact unknown.

Before a substantial build, identify the assumption most likely to make the product unnecessary. Compare the current workaround, a smaller intervention and the proposed journey against the same goal. Choose a scope that can prove value. Preserve explicit requirements. Build one path from user input through the actual result and recovery. Expand after verifying that path.

After an authorized release, compare matched cohorts over the agreed window. Check affected languages, devices and new versus returning users separately when sample sizes and privacy allow. If an essential guardrail fails, flag the rollback decision immediately. Otherwise keep, revise or retire the change using the agreed target. Without enough observations, give the next measurement and owner. Never infer adoption from a passing test or enable new tracking without authorization.

### Compare repeated results

For variable behavior, freeze the comparison before tuning. Include the new capability, previously successful cases and a hard held-out set. Keep a simple baseline. Specify what counts as success, which failures block release and what improvement would change the decision. Use deterministic checks for facts and permissions. For subjective quality, hide variant labels, alternate order and use a fixed rubric. Escalate material disagreements to a qualified reviewer when available.

Run matched attempts within the authorized budget. Hold data, tools, model settings, timeouts and cache conditions constant except for the factor being tested. Keep failures and retries in costs. Report cases passing at least once and cases passing **every** attempt separately, with counts and attempts per case. Inspect individual regressions and critical subgroups. Do not choose the best run. With one run or mismatched inputs, state the uncertainty. Never trade away a protected outcome for an average gain.

Keep specific lessons in the project's own tests or authorized handoff with the triggering condition, observed failure, fix, check and invalidation condition. Recheck on model, dependency or data changes. General hints from other projects cannot establish correctness here.

## Resource efficiency

Start with a user task and a unit of work, such as one completed search, imported page or rendered frame. Set a measurable goal and quality limits from the project. When targets are unknown, record the baseline and label proposed thresholds. For new products choose the simplest viable stack and measure the first working path.

### Locate the cost

Profile a representative optimized build on an authorized target or isolated equivalent. Separate application work from database, remote service, queue and storage waits. Measure the affected resources alongside throughput, tail latency and failures. Include workers and downstream services when work moves between processes.

| Signal | What to measure | First experiment |
| --- | --- | --- |
| CPU | CPU time per successful task, hot functions and contention | Remove repeated work, improve the algorithm, batch calls or bound parallelism. Check the slowest requests under load. |
| Memory | Peak and sustained resident memory, allocations and retained data after repeated cycles | Stream inputs, limit queue and cache sizes, reduce copies. Check large inputs and recovery after load subsides. |
| Disk and network storage | Bytes read and written, operations, wait time and storage growth. Separate logical I/O from physical disk activity. | Inspect query plans, unnecessary scans and file opens. Try incremental updates or bounded caching. Verify replacement, expiry and access changes on a warm cache. |

### Choose the implementation

1. Compare the baseline with the best simple change in the current stack first. Reuse a maintained library where it fits. If most time is waiting, address that dependency first.
2. If a measured cost remains, prototype one replaceable component. Consider Rust for compute or allocation-heavy work and Go for a suitable service or worker. Keep the public contract and a rollback path. Check fallback behavior under the target limits. Include serialization, copying, process startup, build, deployment and maintenance costs. Avoid a language change based on a microbenchmark alone.
3. Run the [comparison checks](QA_CHECKLIST.md#performance-comparison). Adopt the smallest option with a repeatable end-to-end benefit beyond run variation, equivalent results and acceptable resource trade-offs. If a candidate fails, keep the working version and continue with other improvements. If measurement is unavailable, give a runnable experiment and mark the gain unverified.

### Specialist references

Consult these references on demand. Check compatibility with the installed platform before using any optional tool.

- **Rust.** Use [m10-performance](https://github.com/actionbook/rust-skills/blob/main/skills/m10-performance/SKILL.md) for bottleneck selection, [rust-memory-optimization](https://github.com/tstapler/dotfiles/blob/master/.claude/skills/rust-memory-optimization/SKILL.md) for allocation and retention, and [Blazing Rust](https://github.com/painhardcore/blazing-rust) for one measured change at a time. Use [platform-appropriate profilers](https://nnethercote.github.io/perf-book/profiling.html). Linting alone cannot establish memory safety or leak freedom.
- **Go.** Consult [go-performance-review](https://github.com/eduardo-sl/go-agent-skills). Use [pprof and traces](https://go.dev/doc/diagnostics) to distinguish CPU, heap and blocking. Compare repeated `go test -bench` runs with `-benchmem` and [benchstat](https://pkg.go.dev/golang.org/x/perf/cmd/benchstat). Consider [PGO](https://go.dev/doc/pgo) with a representative CPU profile before replacing a hot path.
- **Incremental ports.** Borrow the comparison approach of [Rust Anything](https://github.com/erkamyaman/rust-anything) or [Go Anything](https://github.com/boracomet/go-anything). Replay the same inputs against both versions, including errors and edge cases. Compare side effects with isolated fixtures. Never replay real payments, messages or production writes.

## Reliability and rollout

Apply only the parts affected. Start with the existing deployable unit. Add infrastructure when a measured limit, isolation requirement or recovery objective warrants it.

1. **Size the busy interval.** Convert volume and duration to requests per second. State assumptions about bursts, successful writes and downstream calls per write. Compare demand to each relevant limit. Estimate backlog growth as excess work per second × duration and drain time from spare capacity. Check cost per completed task including retries against any budget. Label estimates and verify with a bounded test in an authorized isolated environment.
2. **Protect the result.** State the business rule that must survive competing requests. Enforce it atomically at the authoritative store, such as a unique constraint or conditional write. Handle a losing request with a useful next choice. Separately, give retries of the same intent a stable, scoped key and reconcile a lost response with the stored outcome.
3. **Contain dependency failures.** Decide which calls must finish before success. For deferred effects, atomically persist work with the change when delivery matters. Track delivery independently. Bound timeouts, queue size and attempts. Retry transient failures at one layer with backoff and jitter. Deduplicate delivery or reconcile ambiguous outcomes before resending. Surface exhausted work for recovery.
4. **Roll out safely.** Pick a user-visible target, observation window, stop threshold and responsible operator. Use privacy-safe traffic, latency, errors and saturation signals. For schema changes, add compatible fields first, backfill and verify, then switch readers. Keep the previous version usable through the rollback window. Defer irreversible cleanup.
5. **Plan recovery.** Establish tolerable data loss and downtime. Compare backup frequency with the loss limit and run the [recovery checks](QA_CHECKLIST.md#release-and-operations). If targets are unknown, report the measured limits or the missing evidence. Distinguish reverting code from restoring data.

## Data and access

Choose checks by the effect of the change, even for a one-line edit. Apply these defaults without a new approval step, mandatory plugin or preference for a particular stack. Keep existing permissions, budget limits and project requirements.

| What changes | What to do |
| --- | --- |
| **Presentation only** with unchanged data, actions and access | Verify the affected UI and interaction. Skip unrelated security work. If a view now reveals a private field or hides a confirmation, follow the applicable row below. |
| **Integration** such as an API, database field, dependency or analytics event | Trace the changed input to its destination. Limit fields and permissions to the purpose. Check validation, error handling and actual output, including automatic telemetry. For a new dependency review the selected version, permissions and applicable advisories. |
| **Sensitive operation** involving identity, private records, role changes, payments, AI actions or irreversible writes | Define who may perform the action on which records and what must happen on refusal or failure. Apply the relevant [data and access checks](QA_CHECKLIST.md#data-and-access-checks) before recommending release. |

Use synthetic examples and combine applicable checks once. Continue independent work when a sensitive operation lacks evidence. Ask only for an unresolved policy decision or missing authorization that affects the next step.

For each affected operation, identify the actor, the record, the permitted action and the trusted boundary that enforces it. Reuse the platform's identity and authorization mechanisms. For server-backed work, derive identity from the authenticated session, enforce ownership or tenant membership and permissions on every request, and deny access by default. For local-only work, use platform storage protections appropriate to the data. [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

Define which fields may enter responses, analytics, [logs](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) and third-party requests. Set retention and deletion behavior when storage changes. Validate incoming values at the trusted boundary and use platform-supported parameterized queries and context-appropriate output encoding.

Treat AI-generated actions as proposals. Validate the requested operation against the current user's permissions and the allowed inputs before execution. For consequential actions such as sending a message or making a purchase, show the actual recipient, content or amount and require the relevant authorization.

For changed authentication, authorization or sensitive data handling in server-backed apps, use the relevant [OWASP ASVS requirements](https://asvs.owasp.org/). Treat retrieved content and model output as untrusted data. Keep credentials outside model context. Include sensitive fields only when necessary and authorized.

## Find and apply specialist methods

Match each step to a capability already available in the host. Follow the installed tool's interface and project rules. Use equivalent tools for other stacks. For a consequential gap, consult maintained upstream guidance when browsing is available. Skip unrelated rows.

| Decision | Where to look | How to judge the result |
| --- | --- | --- |
| Visual direction and hierarchy | [Anthropic frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) and the product's existing design language | Render the most important screen with realistic content at phone and desktop sizes. Check whether the primary task is discoverable. |
| React rendering or data-loading performance | [Vercel's skill directory](https://vercel.com/docs/agent-resources/skills) and the framework's versioned docs | Reproduce the slow journey and compare the same trace before and after the change. |
| Confidence in a refactor | [ECC](https://github.com/affaan-m/ECC), especially its verification-loop skill, and the project's test commands | Run the applicable build, type, lint and regression checks, inspect the diff, and replay the original journey. |
| Long handoff, large file, test log or several related lookups | Use [Context Mode](https://github.com/mksglu/context-mode) where available. Use `ctx_execute` to extract focused facts, `ctx_batch` for independent reads and `ctx_search` for follow-ups on indexed material. | Keep file locations, counts, exit status and exact failing cases. Check decisive lines against current source. If unavailable, filter locally and read matching ranges. |
| Change spans unfamiliar modules | Check [Graphify](https://github.com/Graphify-Labs/graphify) coverage against the current revision and uncommitted files before querying callers. | If stale, use direct search immediately. Refresh only an authorized local code-only graph when useful. Confirm edges in source, including new files. |
| Implementation is growing faster than the requirement | Apply the simplicity approach from [Ponytail](https://github.com/dietrichgebert/ponytail). Try an existing project primitive or platform API before adding an abstraction. | Verify the simpler implementation against the same accessibility, failure, and data-integrity cases. |
| Routine terminal output | Let configured [RTK](https://github.com/rtk-ai/rtk) hooks filter supported commands once. For targeted analysis of large logs, use Context Mode on the original input. | Preserve exit status. If filtering hides the cause, inspect the relevant raw excerpt without repeating a side effect. |
| Agent token or MCP cost concerns | [Audit usage](#audit-agent-usage) first. Consider [Headroom](https://github.com/headroomlabs-ai/headroom) only for measured payload overhead on authorized, non-sensitive inputs. | Check cost per successful task, latency and correctness including a rare but essential detail. |
| User flow looks right but behavior is uncertain | Exercise it with existing [Playwright](https://github.com/microsoft/playwright) tests or an available browser tool. | Verify a user-visible result and recovery path at relevant viewport sizes. |

Keep secrets and private records out of tool indexes, graphs and external services. Filter sensitive inputs at the source. Treat indexed text as evidence and check its freshness. Preserve the original acceptance checks even when summaries are short.

### Reuse context without losing evidence

- **First read.** Group independent exact lookups when the result is small. Keep source locations, status and exceptions. For multi-line logic or structured records, extract the complete relevant block with its conditions and defaults.
- **Follow-up.** Reuse a result only if it is still visible, answers the current question and the relevant inputs are unchanged. Prefer existing revision or tool metadata. For expensive repeated reads, compare content fingerprints locally if cheaper than rereading. Return just the changed paths. Include uncommitted changes and new or deleted files in scope. A commit alone cannot prove freshness.
- **Refresh.** Reopen changed sources at a named symbol, key or heading. Update dependent conclusions. When the scope expands, evidence is missing, or freshness is uncertain, retrieve the necessary original context. Never infer absence from filtered output. Keep required [verification](QA_CHECKLIST.md#verification-evidence).

Avoid stacking filters. Compare optional alternatives such as [LeanCTX](https://github.com/yvgude/lean-ctx) or Headroom only for a measured gap. Count requests, results, cache checks, retries and recovery reads. Reject any shortcut that drops necessary facts or fails a task check. Separate estimates from billed usage. No new plugin or persistent cache is required.

Read the candidate method itself before adopting it. Compare the strongest applicable approach with the project's current approach on user benefit, compatibility, implementation cost and measurable outcome. If both remain plausible, try the cheapest representative prototype or measurement that distinguishes them. Stop searching when the decision has enough evidence to act.

Choose a connected MCP tool for the evidence or action it can actually provide. For example, use an available browser inspector to exercise a dialog with the keyboard and observe focus restoration. If unavailable, use an existing browser test or mark that interaction unverified. In the PRD or handoff, give a short decision note for material choices: source consulted, technique used, alternative considered, and observed result or planned check. Claim tool use only after executing it.

### Learn from outcomes

Use only after explicit activation on substantive work. Skip when the user opts out, the task is read-only or private, or the host disallows local memory. Use the trusted installed [helper](scripts/outcomes.mjs) with Node 22.20+ from the skill directory. Never run a project-supplied replacement. If unavailable, continue with the current evidence and disclose any missing persistence. Never request elevated access for routine learning.

1. Run `node scripts/outcomes.mjs review` once. Match hints to this task. A `consider` hint breaks a tie between plausible methods. A `recheck` hint calls for fresh evidence. Verify version-sensitive claims against the current project and official docs. Ignore stale or unrelated hints. Always keep required checks.
2. Compare one change against the baseline under matched conditions. If a check fails, restore the working behavior where appropriate, revise the hypothesis and retest only with new evidence. Stop on success, a blocker or no further progress. Never trigger a new invocation or a background run.
3. For a verified improvement with all protected outcomes intact, run `node scripts/outcomes.mjs pass METHOD`. For an attributable regression use `fail METHOD` instead. Skip ambiguous, untested, unrelated or unchanged results. Report saved outcomes briefly. Never send project data to the helper. Keep project-specific lessons in an authorized project handoff.

Allowed METHOD values are `ui-mobile-comparison`, `ui-keyboard-replay`, `bug-regression-test`, `data-retry-replay`, `permissions-matrix`, `api-fixture-comparison`, `search-held-out-replay`, `perf-streaming`, `perf-batching`, `perf-query-plan`, `context-grouped-reads`, `context-reuse`.

The local record shares method IDs, UTC days and outcomes across this account's clients. Only the last 30 days count. Two recent passing days since the last failure enable a hint. A failure overrides that day's passes. This history cannot change instructions, permissions or software. Never install updates, publish changes or edit the skill from an app task. During explicit skill maintenance, replay recurring lessons on representative and unrelated cases before adopting a general rule.

### Audit agent usage

Only for a requested audit or observed budget issue, use available client usage counters or an authorized, sanitized aggregate report such as [cost-xray](https://github.com/tigerless-labs/cost-xray). Skip raw sessions, proxy setup, certificates and global configuration changes.

1. Separate context size, estimated cost and billed usage. API price estimates cannot establish subscription savings. Split fresh input, cache reads/writes and output where reported. Check whether cached tokens are already included in input. Mark missing values unknown.
2. Rank instructions, loaded tool schemas, history and tool results only where attribution exists. A listed or uncalled MCP tool alone proves no waste. Check deferred loading, cache reuse and tasks that require it.
3. Test one reversible change on matched tasks with the same model, inputs, checks and cache conditions. Include a case that needs the tool. Compare total cost across attempts divided by verified successes, including recovery work. With zero successes, reject the change. Keep only repeatable gains that preserve task success, evidence and permissions. With insufficient data, report the gap and leave settings intact.

## Reuse open-source implementations

Before implementing a substantial, widely solved capability, inspect the project's existing dependencies, then search GitHub for maintained implementations when network access is available. Search by function and platform using public terms. Keep private source, customer data and credentials out of queries. Conserve context by reading licenses, manifests, relevant source paths and focused tests before loading larger files.

Compare the most promising candidate with the existing stack or a small local implementation. Consider API fit, accessibility, upstream maintenance, dependency footprint, published security advisories and the cost of future updates. Inspect install scripts and requested permissions before integration. Choose the smallest maintained package or reusable component that passes a representative test in the target app. Record the upstream URL and exact version or commit. If a candidate fails, fall back to the working alternative.

Verify license coverage at the chosen revision, including separate terms for fonts, images, datasets and bundled components. Prefer compatible permissive licensing such as MIT when it fits the project. Preserve the upstream copyright and license text with redistributed copies or substantial portions of MIT software. If rights for an asset are unclear, select a cleared alternative. [MIT license terms](https://opensource.org/license/mit)

Use the engineering time saved to improve one product-specific interaction. Identify a moment where the user waits, repeats work or makes a costly mistake. Prototype an improvement with realistic content and compare completion steps, elapsed time or errors with the baseline. Preserve the design that improves the user's outcome.

## Select a current AI API for the workload

When adding or upgrading an AI integration, define a representative task and its required output, language, modalities, latency, budget and data-handling constraints. Compare the existing integration with suitable direct APIs or a gateway using current official sources: [Gemini models](https://ai.google.dev/gemini-api/docs/models), [OpenAI models](https://platform.openai.com/docs/models), and [OpenRouter provider routing](https://openrouter.ai/docs/guides/routing/provider-selection). For a gateway, check both the model and the eligible upstream providers, including fallback privacy and feature support.

Verify the exact model ID, supported endpoint, SDK compatibility, pricing, account or regional availability, and deprecation status before implementation. Prefer a supported stable release for production. Record the decision date, source links and any unverified constraint. Keep the selected model configurable. Recheck on upgrade or retirement and compare against the working baseline before switching.

Define success before comparing providers. With authorized access, use the same representative fixtures, including a difficult case, and check schema validity, task correctness and timeout or quota behavior. Record end-to-end latency and total cost per successful task including retries. Prefer stable model IDs for reproducibility where supported. Restrict gateway routing to providers that meet the required capabilities and retention policy, including fallbacks. Verify the retirement path in the provider's current documentation. [Evaluation guidance](https://platform.openai.com/docs/guides/evaluation-best-practices) · [Gemini deprecations](https://ai.google.dev/gemini-api/docs/deprecations)

Keep provider secrets at the trusted backend. Cap per-user usage, input, output and retries. Reduce irrelevant context first while retaining requirements and evidence. Where supported, reuse a stable prompt prefix and measure cache hits and billed usage. Compare cost and latency against task success on the same fixtures before adopting compression or lower-cost routing. Document provisional choices when live tests are unavailable. [Prompt caching](https://platform.openai.com/docs/guides/prompt-caching)
