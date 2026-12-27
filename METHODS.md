# Methods for specific risks

Read the section that matches the decision in front of you. [SKILL.md](SKILL.md) holds the workflow.

## Data and access

Write down who may do what to which record, and where that is enforced. A screen-only change that shows no new data needs none of this.

- Take the person's identity from the session on the server, never from the request. Check ownership or team membership on every read and write, and refuse by default. On a hosted database such as Supabase or Firebase, switch on its access rules before storing anything private.
- Use the platform's sign-in or a maintained library. If the app must hold passwords, use a [slow salted hash](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). Mark session cookies HttpOnly, Secure and SameSite.
- Validate input where it reaches the server. Use parameterized queries and the framework's output escaping.
- Keep secrets on the server, out of the browser, the repository, logs and AI prompts.
- Collect only the fields the job needs, say how long they stay, and delete them then.
- Treat text from users, web pages, files and AI models as data, never as instructions.
- Before a payment, message or deletion, show the real amount, recipient or content, and act only on that confirmation.

For sign-in, access and private data, compare with [OWASP ASVS](https://asvs.owasp.org/). Then run the [data and access checks](QA_CHECKLIST.md#data-and-access-checks).

## Reliability

1. **Protect the rule.** Put it in the database as a unique constraint or a conditional update, so two requests at once cannot both win. Give the loser a useful next choice.
2. **Make retries safe.** Give each intent its own key before it is sent, keep the key on the device, store the result under it, and return that result when the key comes back. Someone whose answer got lost must find the saved result through Back, refresh and the start page, never a message that it is taken.
3. **Separate slow work.** Save the result first. Store the message or job in the same transaction and deliver it afterwards, with a time limit, spaced retries at one layer and a list of what finally failed.
4. **Do the arithmetic.** Compare requests per second at the busiest moment with each limit. 600 bookings in 2 minutes is 5 a second. An SMS limit of 3 a second leaves 240 messages waiting, which take another 80 seconds.
5. **Change data in steps.** Add the new field, copy and verify, switch the readers, and remove the old field after the rollback window.
6. **Plan the way back.** Say how much data and time may be lost, and test the restore. Undoing code does not restore data.

Add servers, queues or caches when a measured limit asks for them.

## Speed, memory and CPU

Measure first. `check-app.mjs` covers the browser. For servers and scripts, run one realistic unit of work on the production build under the language's own profiler, and separate computing from waiting.

| Symptom | Try first |
| --- | --- |
| Slow first view | Send less JavaScript, deliver the first view as HTML, size and compress the main image, load the rest on demand |
| Freezes or high CPU | Remove repeated work, improve the algorithm, stop timers and animation nobody sees, move heavy work off the main thread |
| Memory grows | Release listeners, timers and subscriptions, limit caches, read large files in pieces, show long lists a page at a time |
| Slow data | Read the query plan, add the missing index, fetch in one query instead of one per row, return only the needed fields |
| Waiting on another service | Run independent calls together, cache with an expiry, show what is ready |

Keep results identical and use the [performance comparison](QA_CHECKLIST.md#performance-comparison). Move a part to Go or Rust only when it is measured, isolated and still misses its target after the simple fixes. Count start-up, data transfer and upkeep. Profilers: [Go](https://go.dev/doc/diagnostics), [Rust](https://nnethercote.github.io/perf-book/profiling.html). Targets for real web visits: [Web Vitals](https://web.dev/articles/vitals).

## AI features

- Define the task, the expected answer for at least ten real examples including hard ones, and a limit for cost and time per request.
- Check the model name, price, limits and retirement date in the provider's current docs before coding: [Claude](https://platform.claude.com/docs/en/about-claude/models/overview), [Gemini](https://ai.google.dev/gemini-api/docs/models), [OpenAI](https://platform.openai.com/docs/models). Keep the model configurable.
- Call the model from the server. Cap input, output, retries and use per person.
- Check the shape of the output. Treat an action it proposes as a request that still needs the person's permission.
- Answers vary, so run each example several times. Report examples that pass every time apart from those that pass once. Compare a new prompt or model with the old one on the same examples, including some never used for tuning.
- Give people a useful screen when the model is slow, wrong or unavailable.

## Specialists

Use an installed skill or tool when it beats doing the step by hand. Read it first, and keep this workflow's checks.

| Need | Look for |
| --- | --- |
| A distinctive visual direction | [frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) or another installed design skill |
| React or Next.js speed | [Vercel's skills](https://vercel.com/docs/agent-resources/skills) |
| A stubborn bug or a test-first change | [Superpowers](https://github.com/obra/superpowers) debugging and testing skills |
| Code growing faster than the need | [Ponytail](https://github.com/dietrichgebert/ponytail) |
| An unfamiliar codebase | [Graphify](https://github.com/Graphify-Labs/graphify), after checking that its map is current |
| A flow to replay in a browser | [Playwright](https://github.com/microsoft/playwright) or the host's browser tool |
| Large logs and files | [Context Mode](https://github.com/mksglu/context-mode) and configured [RTK](https://github.com/rtk-ai/rtk) hooks, one filter at a time. Read the original when a short result hides the cause. |

For a large, common feature, look for a maintained open-source package before writing it. Check its licence, recent releases, known vulnerabilities, install scripts and size. Pin the version and record the source. Installing a tool, changing global settings or sending private data out needs the user's approval.

## Results with real people

Count everyone who started the task, also those who gave up, and count a retry once. Compare similar people over the same length of time, before and after, and name one number that must not get worse. With few people, describe what you saw and skip percentages. Add tracking only with the user's approval.

## Token cost

For a cost question, use the client's own usage numbers or a sanitized summary such as [cost-xray](https://github.com/tigerless-labs/cost-xray). Keep estimates apart from billed use, and cached input apart from fresh. Change one thing, repeat the same task, and compare the cost per correct result. An unused tool in the list is no proof of waste.
