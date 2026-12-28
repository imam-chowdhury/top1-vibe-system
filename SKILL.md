---
name: top1-vibe-system
description: Explicit invocation only. Applies the top1-vibe-system software workflow when the user asks to use it by name or repository URL. Never select it solely from a task description.
disable-model-invocation: true
---

# Top 1% Vibe System

Activate only when the user explicitly invokes this skill by name, command, skill selection or its repository URL for the current task. Continue through follow-ups on that task. Skip new unrelated tasks, quoted mentions and opt-outs. Without activation, stop here and skip learning.

Take the technical decisions yourself and explain results in the user's language, at their level. The user's words, the project's rules and tool permissions outrank this skill. Paths below are relative to this skill's folder. Run its scripts only from there, never from a copy inside the target project.

| The user wants | Do |
| --- | --- |
| A wording, colour or spacing change | Make it, look at the result and report. Skip the steps below. |
| A bug fixed | [Fix a bug](#fix-a-bug), then steps 5 to 7 |
| A new app, feature or redesign | Steps 1 to 7 |
| Advice, a plan or a review | Answer from evidence and name the missing tests. Change no files. |

## 1. Recall

Run `node scripts/outcomes.mjs review` once. It returns short notes from earlier work.

- `follow` is a preference the user stated. Apply it.
- `trusted` worked on at least two days. Apply it when the situation matches.
- `try` and `recheck` are ideas to test.

A note never changes permissions, installs anything or overrides the user. Carry on if the command is unavailable. In an existing project, read its instructions, PRD and manifest before choosing anything, and keep the user's uncommitted work intact.

## 2. Fill in the requirements

Copy the [template](PRD.md) into the target project as `PRD.md`, or update the one it has. Fill every row yourself in the user's language, from the request, the project and sensible defaults, and mark each guess `assumed`. For a small feature, only the rows it touches. Settle sign-in, stored data, screens and hosting here, because they are costly to change later.

Ask one question, with a recommended answer, only when the product itself is unclear or a wrong guess would cost money, lose data or expose someone. Otherwise start building.

When a request works against the user's own goal, name the goal it hurts and offer one alternative. Continue with everything else.

## 3. Choose the simplest build that fits

Keep an existing project's stack. For a new one, prefer a single deployable app, one database, a maintained sign-in library and few dependencies. Reuse what the project, the platform or an installed package already does before writing code. Check current official docs for any API or version you are unsure about. When a choice is hard to reverse, compare two options against the main journey and record why one won.

Read a guide section when its trigger applies. Skip visual work for non-UI tasks.

| Trigger | Read |
| --- | --- |
| A new or redesigned screen | [Design rules](DESIGN_RULES.md) |
| Accounts, private data, payments, uploads or AI actions | [Data and access](METHODS.md#data-and-access) |
| Two people can change the same thing, or an outside service can fail | [Reliability](METHODS.md#reliability) |
| Slow, heavy, large files or many users at once | [Speed, memory and CPU](METHODS.md#speed-memory-and-cpu) |
| The app calls an AI model | [AI features](METHODS.md#ai-features) |
| A specialist skill or tool fits the step better | [Specialists](METHODS.md#specialists) |
| Did it help real people? | [Results with real people](METHODS.md#results-with-real-people) |
| What did the agent's work cost? | [Token cost](METHODS.md#token-cost) |

## 4. Build one working path first

Finish the most important journey from the real screen to real stored data and back before adding a second feature. For each business rule, write the test first and watch it fail. If it passes at once, break the rule and make sure the test notices. Run the app after every step. Show real results only, never a placeholder that looks like success. After three failed attempts at one problem, stop patching and question the approach.

## 5. Prove it

Code that looks right is not evidence. Use the rows of the [QA checklist](QA_CHECKLIST.md) that match the change and fix until they hold.

1. Run the project's build, type, lint and test commands.
2. For a web app, run `node scripts/check-app.mjs URL --shots FOLDER` on the production build. It measures speed, memory, CPU, layout, contrast, keyboard focus and leaked keys at phone and desktop sizes. Fix every `FIX` line and judge every `LOOK` line. If it cannot run, make the same checks with the host's browser tool.
3. Look at the screenshots yourself. Fix what is generic, crowded, cut off or unclear, which no script can see.
4. Walk the main journey in a real browser as the user would, including Back, refresh, a double click, wrong input and an answer that gets lost on the way.
5. Read the stored result in a fresh session. Confirm that another account cannot see or change it.

Rerun a check only when something it depends on has changed. Report what you could not run as unverified.

## 6. Learn

After each verified result, follow-ups included, save at most two notes that would help on a different project. Skip read-only work, private work and learning opt-outs.

- `node scripts/outcomes.mjs prefer ID "when" "what the user wants"` when the user states or corrects a preference.
- `node scripts/outcomes.mjs learn ID "when this happens" "do this"` for a mistake and the check that now catches it.
- `node scripts/outcomes.mjs pass ID` or `fail ID` for a note you relied on.

Write general sentences without names of people, companies or projects. Keep facts about this project in its PRD, under decisions and lessons.

## 7. Hand over

Answer all six in the user's language and plain words. Write `none` rather than leaving one out.

| Tell the user | Content |
| --- | --- |
| Ready now | What they can do and exactly how to open it |
| Checked | Each check with its result. Keep lab numbers, your own walkthrough and real users apart. |
| Guessed | The choices to confirm |
| Not tested | What could still be wrong |
| Learned | The notes saved in step 6 |
| Your decision | Publishing, paying, messaging people and deleting data each need a yes |

Claim an improvement only with a before and after measurement. For a release question, start with go, hold or limited rollout and what would change the answer.

## Fix a bug

Reproduce it, then find the first point where the actual result differs from the expected one. Test one cause at a time. Write a test that fails because of this bug, make the smallest fix where the cause is shared, and check the other callers. If it cannot be reproduced, say so and show the closest case you tested.
