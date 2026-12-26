# Project requirements

Use this structure for a new build or redesign. The agent fills it from the brief and project evidence. Record the app name, mode, intended release outcome, and any assumptions.

## Product

- Who uses this and in what situation?
- What are they trying to finish?
- Which assumption could make this unnecessary? What small end-to-end trial would disprove it?
- What observable outcome means they succeeded?
- What friction or workaround exists today? Record the evidence or label the assumption.
- Which users, success event, comparison period and guardrail define improvement? Record any baseline and the result that would change the decision.

## Design direction

- Reference and specific quality to borrow
- Brand, content, language, device, and accessibility needs
- Main view, primary action, and navigation
- What should people notice first? Which product-specific object or interaction helps them decide? What can be removed?
- For major UI work, which two compositions will use the same content? Specify the priority task, target devices, performance budget, protected outcome and what would make either version lose.
- What unprompted task will representative users try? Define completion, acceptable errors, comparison method and the decision threshold before testing.

## First release or redesign priorities

| Feature or improvement | User journey and reason for priority | Observable completion condition |
| --- | --- | --- |
| 1 | | |
| 2 | | |
| 3 | | |

## Redesign baseline (existing projects)

Identify the current screen or route, the observed friction, and the journey to replay after the change. Record the routes, integrations, permissions, and persisted behavior this release must preserve.

## Implementation constraints

- Selected platform and stack, what already exists, and why any addition is needed
- For sensitive flows, identify who may view or change each record, what data leaves the app, and how long it is needed.
- Data source, ownership, persistence, and external dependencies where relevant
- Important failure case and recovery behavior
- For resource-sensitive work, name the workload, target device or server limits, CPU, memory or disk goal, and the output quality that must be preserved.
- Explicit exclusions or unresolved assumptions

## Release risks (only where relevant)

- Which rule must hold even if two requests race or a response is lost?
- What peak volume, service limit or spending cap constrains the design? Label estimates.
- Who watches which signal, for how long, and when should rollout stop?
- Which existing success must remain intact? Which held-out case or user group could an average hide?
- When will we compare the outcome with the baseline and decide whether to keep, revise or retire this change?
- How will the previous version work with new data? What data loss and downtime are tolerable, and how will recovery be demonstrated?
