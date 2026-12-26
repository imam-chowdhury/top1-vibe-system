---
name: top1-vibe-system
description: Explicit invocation only. Applies the top1-vibe-system software workflow when the user asks to use it by name or repository URL. Never select it solely from a task description.
disable-model-invocation: true
---

# Top 1% Vibe System

Activate only when the user explicitly invokes this skill by name, command, skill selection or its repository URL for the current task. Continue through follow-ups on that task. Skip new unrelated tasks, quoted mentions and opt-outs. Without activation, stop here and skip learning.

Infer the target from the brief and project. Ask for the missing product or idea only if unclear. Choose the mode that fits the requested outcome. Adapt the order to the task while preserving dependencies, explicit checkpoints and project requirements. Resolve guides relative to this skill.

## Select tools automatically on every invocation

Infer the task and risks from the request and project. Automatically choose the smallest set of trusted skills and tools covering the work and verification using host-provided descriptions. Read each selected skill before using it. Skip duplicate guidance, avoid recursive invocation and reassess when scope or evidence changes.

Match skills to the affected behavior. For example, a broken mobile checkout needs responsive UI and browser checks. If payment retries also change, include data integrity and access checks. For slow search, start with profiling and result accuracy. For a label typo, verify the label. Skip unrelated audits. Respect explicit scope, project rules and tool permissions.

Reuse visible evidence while its source and scope still match. For repeated lookups, large inputs or unfamiliar dependencies, use the [tool selection guide](METHODS.md#find-and-apply-specialist-methods). Prefer Context Mode for analysis and configured RTK for routine commands. For a small edit, go straight to the relevant source and focused check. For agent token or MCP cost concerns, [audit usage](METHODS.md#audit-agent-usage).

If a tool is absent or unsuitable, use native search, scoped reads and project tests. Respect host and project restrictions. Skill invocation grants no permission to install tools, change global settings, send private data or incur new costs. Report a missing capability when it limits the result.

## Learn from verified work

For substantive tasks, [review local outcomes](METHODS.md#learn-from-outcomes) once when choosing a method. Check changing APIs and tools against current primary sources when relevant. After testing, record only verified improvements or regressions. Use results to refine the next attempt. Stop once the goal is met or evidence stops improving. Skip trivial edits, read-only requests and learning opt-outs.

## Start with the user's outcome

For a plan or review, assess available evidence and propose missing tests without editing or deploying. For UI implementation, own the visual direction, interactions and copy. Apply the [design rules](DESIGN_RULES.md) and verify the rendered result.

For a broad request such as “make this app easier to use”, infer the primary journey from the product, trace it in the current app where possible, and choose the most consequential friction within scope. Use existing feedback or observations when available. Label inferred pain points as hypotheses. For a new product, start with the task people need to complete and their current workaround.

Before implementation, choose one observable success measure and one outcome to protect. For example, reduce repeated entry during checkout while keeping the full order total visible before payment. Use the [design rules](DESIGN_RULES.md) to compare options. For a focused fix, capture the expected behavior directly in a test or work note.

Read only the relevant sections before committing to a design or implementation.

- New interfaces or major redesigns → [measure the outcome](METHODS.md#measure-the-outcome), [set a visual direction](DESIGN_RULES.md#art-direction) and [verify ten design outcomes](DESIGN_RULES.md#design-review). Test the riskiest assumption with the smallest useful end-to-end version before expanding. For a small UI change check only affected outcomes. Skip visual work for non-UI tasks.
- Changes to ranking, prompts, models or agent behavior → [compare repeated results](METHODS.md#compare-repeated-results).
- In every project, consider CPU, memory and disk impact. For a new workload, performance issue or material change in resource use, [profile and optimize](METHODS.md#resource-efficiency) the relevant path. Benchmark Rust or Go only where justified. Skip unrelated performance work for small edits.
- Changes to data flows, dependencies, permissions or consequential actions → [targeted security checks](METHODS.md#data-and-access).
- Shared writes, service dependencies, migrations, capacity or launch decisions → [reliability and rollout](METHODS.md#reliability-and-rollout). Cover these even in a planning memo.

## Quality bar for every delivery

Match effort to the consequence of failure. Emphatic wording alone adds no extra checks. Honor explicit test requests and mandatory project gates.

| Aspect | Bar |
| --- | --- |
| Product | The requested journey completes with real or representative data. Trace the result to the project PRD or, for a focused fix, the requested behavior. |
| Design | The next step or central content is easy to find with realistic data. Verify on the devices and breakpoints affected by the change. |
| Accessibility | Test relevant [WCAG 2.2](https://www.w3.org/TR/WCAG22/) A and AA criteria for the journey, including keyboard access, focus and accessible names. Check normal text at 4.5:1 and large text at 3:1 where applicable. Respect reduced motion. Report the criteria tested and reserve a conformance claim for a full assessment. |
| Performance | Evaluate web LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 at the 75th percentile of real visits, separately for mobile and desktop. Before field data exists, report reproducible lab measurements with device and conditions, and leave field status unverified. For native apps, measure relevant startup and frame metrics. |
| Security and privacy | Match checks to what changes hands, who can act and what can be lost. Keep secrets out of clients and diagnostics. Preserve required release checks. |
| Data integrity | Concurrent writes and retries preserve business rules. Check persisted results and recovery after schema changes. |
| Code | Applicable build, type, lint and test commands pass. Cover fixed bugs without adding dead code or unused dependencies. |
| Operations | Setup is reproducible. Check capacity, error visibility and recovery against the release requirements. |

### Work loop

- **Scope.** Preserve existing changes. For a focused fix, go straight to mode C. For larger work, tackle the highest-impact gap first.
- **Budget.** Use real time, context and cost limits when known. Schedule required checks early where they can finish. Reserve time for verification. Trim optional work before essentials. Continue feasible work until the outcome is verified or blocked.
- **Review.** Check the requested behavior first, then inspect implementation risks in the final diff. For consequential changes use the [review procedure](QA_CHECKLIST.md#review-consequential-changes). Delegate only when authorized and worthwhile.
- **Finish.** Use the [QA evidence rules](QA_CHECKLIST.md#verification-evidence) to decide what to rerun. Fix failures and replay affected checks. If blocked, record the last verified state, remaining risk and next runnable step.

## Ask when the answer changes the work

Use the brief, existing project and earlier answers first. For routine, reversible choices, pick a sensible default and proceed. When a missing preference would materially change the result, ask one short question in the user's language. Offer a recommended option and a brief reason when helpful. Continue independent work while awaiting a necessary decision.

## Choose guidance for this project

When invoked by repository URL, use the current default branch unless the user specified a revision. Read this entry point and its relevant guides from the same commit when possible. If remote access is unavailable, use the available local copy and disclose that its freshness was unverified.

For changing APIs or standards, check primary guidance for the installed version and platform. Examples include [W3C accessibility guidance](https://www.w3.org/WAI/standards-guidelines/wcag/), [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) and [Web Vitals](https://web.dev/articles/vitals). For competing approaches, reusable packages or AI integrations, apply the relevant [specialist method](METHODS.md). Test compatibility against the user's outcome. Record consequential choices, alternatives and evidence in the PRD or delivery note. Claim a tool only after running it.

## Challenge a feature when it works against the goal

Apply this in every mode before committing to a consequential choice and again if implementation reveals new evidence. Infer the intended user outcome from the brief and the current journey. If the request fits, proceed. Surface a concern when you can name a meaningful consequence, such as adding a mandatory step to a time-sensitive task, excluding keyboard users, or increasing cost beyond the stated budget.

Tell the user which goal is affected, the evidence or assumption behind the concern, and one practical alternative that achieves their intent. When evidence is thin, suggest the smallest comparison that could settle the question. Avoid presenting predicted user behavior as an observed result.

For advice-only requests, return the recommendation before editing. For delegated implementation choices, take a reversible option within scope and disclose it. If the alternative would remove an explicit requirement or change product policy, ask which direction to take before changing that part. Continue independent work. Respect an informed choice within applicable constraints.

## Own the PRD for builds and redesigns

Before implementation, use the brief, existing specs, project instructions, manifests and relevant screens to write or update the target project's PRD.md. Preserve prior decisions. Use the bundled [PRD template](PRD.md) without editing it.

Choose a product-specific visual direction, platform, stack, and up to three priorities. Favor a complete primary journey over disconnected showcase features. Consider one alternative that removes a step, prevents a common error, or improves a difficult decision. Adopt it when the benefit justifies its cost. Label assumptions and distinguish observed behavior from proposed improvements.

## A. Build a new app

1. Complete the PRD above. Choose a working name if none was supplied. Ground each feature in a user task and define a testable result.
2. Read [the design rules](DESIGN_RULES.md). Render two lightweight alternatives for the key decision, choose one against the brief and build its shell with real navigation, tokens and one representative view. Show the rendered shell before connecting business logic. Continue after the preview unless the user requested an approval checkpoint.
3. Implement the primary journey end to end first. Connect the actual data source where required and exercise validation, persistence, and recovery. Add the remaining agreed features one at a time. Verify library behavior against the installed version and its official docs when uncertain.
4. Run the applicable [QA checks](QA_CHECKLIST.md). Fix the highest-impact findings and repeat the affected checks.

## B. Redesign an existing app

Run the current app where possible. Record the main journey, its result, and desktop and mobile views before editing. Audit them against [the design rules](DESIGN_RULES.md). Rank up to five observed problems by their effect on the user's task. Use that baseline to write the redesign PRD before changing the app. Keep the product name and existing stack by default. Choose up to three improvements supported by the audit and define a before/after check for each. Introduce a dependency or interaction such as command search only for an identified need. Refactor the presentation in focused changes, preserving routes, permissions, data contracts, and working interactions. Replay the same journey and compare the same views using [the QA checklist](QA_CHECKLIST.md).

## C. Add a feature or fix a bug

Identify the affected journey and expected result. For a bug, trace the first point where actual behavior diverges from expected. Test one cause at a time. For testable behavior changes, run a focused test before editing and confirm it fails for the intended reason. Make the smallest complete change, pass the test, then simplify and rerun affected checks. If a test cannot reproduce the problem, capture the closest observable case and disclose the gap. Use [the design rules](DESIGN_RULES.md) for UI changes. Verify through the normal entry point. For a copy-only fix, inspect the affected text in context.

## Delivery

For a release decision, lead with go, hold or limited rollout for the named environment. List each essential failure or unknown, the smallest check that would clear it and the rollback trigger. A release recommendation never authorizes deployment.

Otherwise lead with what the user can do. Summarize consequential decisions, results and gaps. Separate fresh checks, reused evidence and unverified paths. Distinguish agent walkthroughs, automated checks and participant observations. Claim improvement only with comparable evidence.
