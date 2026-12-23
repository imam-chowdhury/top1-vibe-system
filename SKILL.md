---
name: top1-vibe-system
description: Use for app builds, redesigns, features, fixes, or app infrastructure and release reviews. Also use when explicitly invoked as top1-vibe-system. Guides product decisions, design, engineering and verification.
---

# Top 1% Vibe System

When a user mentions this repo or skill alongside an app request, select the mode below and carry out the work in the target project. If the user requests a redesign, infer the product from the target repository. If there is no identifiable product, idea, or target, ask for that one missing input. Use the user's requirements, project conventions, and available tools. Resolve the linked guides relative to this skill. When working from a GitHub URL, open the linked files in that repository.

## Select tools automatically on every invocation

Use the current task, project instructions and capabilities exposed by this host. Choose and use the smallest set of available tools, skills and MCP integrations that covers the work and verification. The user need not name them. Reassess when the task changes or evidence is missing.

Before reading a long file or running a noisy command, use the [tool selection guide](METHODS.md#find-and-apply-specialist-methods). Prefer Context Mode for targeted analysis of large inputs and configured RTK for ordinary command output. Use the same guide for unfamiliar dependencies or specialist decisions. For a small, clear edit, go straight to the relevant source and focused check.

If a tool is absent or unsuitable, use native search, scoped reads and project tests. Respect host and project restrictions. Skill invocation grants no permission to install tools, change global settings, send private data or incur new costs. Report a missing capability when it limits the result.

## Default for every UI request

The user only needs to supply the goal or change. Choose the mode, visual direction, interaction design and interface copy. Use the [design rules](DESIGN_RULES.md) and verify the rendered result with the [QA checklist](QA_CHECKLIST.md). For a review or plan, apply the relevant checks to available evidence and propose the missing tests without editing or deploying.

## Start with the user's outcome

For a broad request such as “make this app easier to use”, infer the primary journey from the product, trace it in the current app where possible, and choose the most consequential friction within scope. Use existing feedback or observations when available. Label inferred pain points as hypotheses. For a new product, start with the task people need to complete and their current workaround.

Before implementation, choose one observable success measure and one outcome to protect. For example, reduce repeated entry during checkout while keeping the full order total visible before payment. Use the [design rules](DESIGN_RULES.md) to compare options. For a focused fix, capture the expected behavior directly in a test or work note.

Read only the relevant sections before committing to a design or implementation.

- New journeys or major redesigns → [measure the outcome](METHODS.md#measure-the-outcome).
- Protected data, permissions, payments or AI actions → [data and access](METHODS.md#data-and-access).
- Shared writes, service dependencies, migrations, capacity or launch decisions → [reliability and rollout](METHODS.md#reliability-and-rollout). Cover these even in a planning memo.

For a local fix, go straight to mode C and check only what could regress.

## Quality bar for every delivery

A top result is one where the user's task succeeds reliably. More features do not make it better. Before handoff, each applicable aspect meets its bar or is reported as an open gap with the missing evidence.

| Aspect | Bar |
| --- | --- |
| Product | The requested journey completes with real or representative data. Trace the result to the project PRD or, for a focused fix, the requested behavior. |
| Design | The next step or central content is easy to find with realistic data. Verify on the devices and breakpoints affected by the change. |
| Accessibility | Test relevant [WCAG 2.2](https://www.w3.org/TR/WCAG22/) A and AA criteria for the journey, including keyboard access, focus and accessible names. Check normal text at 4.5:1 and large text at 3:1 where applicable. Respect reduced motion. Report the criteria tested and reserve a conformance claim for a full assessment. |
| Performance | Evaluate web LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 at the 75th percentile of real visits, separately for mobile and desktop. Before field data exists, report reproducible lab measurements with device and conditions, and leave field status unverified. For native apps, measure relevant startup and frame metrics. |
| Security and privacy | Enforce access and validation at the trusted boundary. Keep secrets out of client bundles, logs and errors. For release changes, establish dependency audit coverage and resolve or document applicable findings. |
| Data integrity | Concurrent writes and retries preserve business rules. Check persisted results and recovery after schema changes. |
| Code | Build, type, lint and test commands pass. Each fixed bug gets a regression test where coverage would miss it. No dead code or unused dependency is added. |
| Operations | Setup is reproducible. Check capacity, error visibility and recovery against the release requirements. |

### Work loop

- **Checkpoint.** Inspect existing changes and preserve the user's work. Use isolated commits where the project's workflow calls for them.
- **Review.** Before handing off a build or redesign, review the diff against the PRD and applicable checks. Use independent review when available and authorized. Otherwise review the diff directly. Fix confirmed findings and replay the affected checks.
- **Stop rule.** Work on the highest-impact remaining gap each round. Stop when the bar is met within the PRD scope, or when the remaining gaps need a user decision, device, credential or service. Report those gaps. Polishing beyond the agreed scope is not quality.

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

Write the PRD yourself before implementation. Read the brief, existing specs, project instructions, manifests, and relevant screens or routes. Use [the PRD template](PRD.md) to create or update the target project's PRD.md, preserving prior requirements and user decisions. Keep the bundled template reusable. When the user delegates a choice, decide it, record why, and proceed. Ask only when a missing decision materially changes the intended outcome and available evidence cannot resolve it.

Choose a product-specific visual direction, platform, stack, and up to three priorities. Favor a complete primary journey over disconnected showcase features. Consider one alternative that removes a step, prevents a common error, or improves a difficult decision. Adopt it when the benefit justifies its cost. Label assumptions and distinguish observed behavior from proposed improvements.

## A. Build a new app

1. Complete the PRD above. Choose a working name if none was supplied. Ground each feature in a user task and define a testable result.
2. Read [the design rules](DESIGN_RULES.md). Build the shell with navigation, tokens, and one representative view using realistic sample content. Show the rendered shell before connecting business logic. Continue after the preview unless the user requested an approval checkpoint.
3. Implement the primary journey end to end first. Connect the actual data source where required and exercise validation, persistence, and recovery. Add the remaining agreed features one at a time. Verify library behavior against the installed version and its official docs when uncertain.
4. Run the applicable [QA checks](QA_CHECKLIST.md). Fix the highest-impact findings and repeat the affected checks.

## B. Redesign an existing app

Run the current app where possible. Record the main journey, its result, and desktop and mobile views before editing. Audit them against [the design rules](DESIGN_RULES.md). Rank up to five observed problems by their effect on the user's task. Use that baseline to write the redesign PRD before changing the app. Keep the product name and existing stack by default. Choose up to three improvements supported by the audit and define a before/after check for each. Introduce a dependency or interaction such as command search only for an identified need. Refactor the presentation in focused changes, preserving routes, permissions, data contracts, and working interactions. Replay the same journey and compare the same views using [the QA checklist](QA_CHECKLIST.md).

## C. Add a feature or fix a bug

Identify the affected journey and define the expected result. For a bug, capture the failing behavior when feasible. Trace its callers and data dependencies, make the smallest complete change, then verify through the normal entry point. Use [the design rules](DESIGN_RULES.md) for UI changes and select [QA checks](QA_CHECKLIST.md) for the actual impact. Add a regression test when existing coverage would miss the failure.

## Delivery

For a release decision, lead with go, hold or limited rollout for the named environment. List each essential failure or unknown, the smallest check that would clear it and the rollback trigger. A release recommendation never authorizes deployment.

For each essential outcome, run a check through the normal entry point on the final revision. Use the project's commands and the current host's tools. Keep the workflow portable across Codex, Claude Code and Antigravity.

Lead with what the user can do. Report the measured change, what stayed protected and any unresolved risk in plain language. Group related checks, give the status of each applicable aspect and identify unverified paths. Distinguish walkthroughs, automated checks and observations from actual users. Claim a comparative improvement only with comparable evidence.
