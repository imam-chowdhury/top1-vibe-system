# Design Rules

- Start with the user's primary task. Use placement, type scale, and weight to establish a clear reading order and one dominant action per view.
- Use a design reference to identify qualities such as density, typography, and pacing. Translate those qualities into an original interface.
- Define reusable tokens for typography, spacing, color, radii, and borders. Align elements to a shared grid and use consistent gaps to group related controls.
- Choose a palette suited to the brand, content, and lighting conditions. For a restrained workspace, try neutral surfaces with one accent. Reserve the accent for primary actions and selected states. Communicate status through labels or icons as well as color.
- Separate groups with space and alignment first. Use hairlines, shadows, texture or imagery only for a clear grouping, depth or brand purpose. Remove competing decoration and avoid nested cards.
- Give controls visible hover, focus, pressed, and disabled states. Use brief feedback for clicks and respect reduced-motion preferences.
- Use content-shaped skeletons when the layout is known. For longer operations, show contextual progress and explain how the user can recover from errors.
- Design narrow layouts around the same primary task. Reflow content, keep touch targets usable, and preserve keyboard access and text contrast.

## Art direction

Start with a real moment. Who is here, what can they see, what are they trying to decide, and what would a mistake cost? Look for the hardest part in existing screens, support evidence or the current workaround. Mark an inferred need as an assumption. Write one sentence connecting a visual choice to the desired behavior. Decide in the existing PRD or work note. Skip a separate design document.

Choose a visual language from the material itself. For an archive, a dateline and a source crop can orient readers. For a dispatch console, align exceptions by urgency and expose the next safe action. For a shop, let accurate product imagery, variation and total price carry the decision. Retain an established identity unless a change serves the brief. Use relevant references for specific qualities. Never reproduce another product's identity or invent proof, customer quotes or live metrics.

Set a recognizable silhouette before adding polish. Place the focal object, control the rhythm of dense and quiet regions, and align labels and values to a shared edge or baseline. Inspect the render small and in grayscale. If hierarchy disappears, change size, contrast or composition. If swapping the logo makes the screen fit an unrelated business, replace generic visuals with an interaction or asset specific to this product. Preserve familiar conventions for navigation, forms and risky actions.

Specify what earns visual emphasis. Choose type by real glyph coverage and reading distance. Compare text wrapping with fallback fonts. Crop authorized imagery deliberately at each size with its subject intact. Provide useful alternatives, reserve dimensions and check the missing-asset state. Use color to direct attention with a second signal for status. Choreograph motion only to preserve orientation, confirm an action or explain a change. Keep the outcome legible with motion disabled.

## Product-specific decisions

- Pick a representative object from the product and design around its real content. A booking screen should make availability easy to compare. An editor should give the document most of the working area.
- Match density and visual tone to the audience. Treat the monochrome palette as a starting point when the product has no established brand. Preserve meaningful colors in charts, maps, and status indicators.
- Use tabular numerals for changing counters and comparable amounts. Try the longest realistic label, a missing image, and a populated view before locking dimensions.
- Label actions with their outcome. Preserve entered values on recoverable errors and place the recovery action near the failure. Show optimistic success only where a failed change can be clearly reversed.

## Choose a direction before styling

Identify the audience, the first decision the screen must support, and the content that deserves attention. For a new visual identity or major redesign, compare two approaches to the same task using identical representative content. Change how the decision works. For example, compare a calendar-first booking screen with a list of earliest available slots plus a date filter. Include both someone who wants the next opening and someone who needs a specific day.

Render the key choice at the most constrained target size. Give both versions the same realistic task without naming the control to use. Record the first action, wrong turns, repeated input, recovery and completion. With participants, vary which version comes first to reduce learning effects. Separate walkthrough findings from participant results. Keep the approach that best supports the priority task while preserving important alternatives. For a small fix, use the established system.

Make one useful interaction distinctive. For example, a delivery tracker can show the last moment an address can still change, right beside the route. In a newspaper archive, let a reader compare a search hit with the highlighted original column and return without losing the query or scroll position. Check that the benefit survives long translations, missing data and reduced motion. Drop the flourish if it delays the task or obscures a decision.

For major UI changes, save comparable views of the baseline and candidate in the authorized test environment using identical content, viewport, zoom and state. Inspect the rendered result alongside a live keyboard and touch walkthrough. Include an interrupted task and the return path. Compare legibility, first action, completion and recovery. Keep the simpler version on a tie. After fixes, replay the failing interaction at the affected width and an adjacent width. Record any untested device or missing participant evidence.

Before adding instructions, try removing an unnecessary decision, supplying an editable default or presenting the relevant information at the point of choice. Keep costs, privacy choices and consequences visible before commitment. Preserve entered values and the user's place when they go back or correct an error. Where appropriate, offer undo for reversible changes and a clear review step for costly or irreversible ones. Use the cheapest prototype that can test the disputed decision. [Design Council Double Diamond](https://www.designcouncil.org.uk/resources/the-double-diamond/)

Map the journey from entry through decision to completion and recovery. Name destinations and controls in the user's vocabulary. Test a first-time visit and a returning user's shortcut. In a Bengali interface, render actual Bengali labels, numerals and multiline text to catch font fallback, clipped marks and broken wrapping.

## Art direction and motion

Choose specialist techniques by what they communicate. A campaign page may earn attention through expressive imagery. A booking form earns trust through clear availability, prices and confirmation.

| Need | Candidate | Acceptance check |
| --- | --- | --- |
| Distinct composition, typography and spacing | [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Render the same brief in two directions. Check the headline, focal point and primary action with realistic copy. |
| Original abstract artwork for a brand or concept | [Anthropic Algorithmic Art](https://github.com/anthropics/skills/tree/main/skills/algorithmic-art) | Save a reproducible seed and a static frame. Check contrast over the busiest region. Give informative imagery a text equivalent. |
| Spatial relationships or a scroll-driven story | [Meng To's Three.js and GSAP skills](https://github.com/mengto/skills) | Build the static sequence first. Keep reading and navigation usable with reduced motion, keyboard input, or unavailable WebGL. Measure on the target device before retaining the effect. |
| Reuse a validated brand direction across screens | [Anthropic Skill Creator](https://github.com/anthropics/skills/tree/main/skills/skill-creator) when a separate reusable skill is requested | Capture tokens, asset choices, voice and component states in the target project's existing design documentation. Apply them to a second screen with different content. |

Keep semantic names for surface, text, action, focus, success and error roles. Define how each component behaves across pointer, touch, keyboard, narrow widths and supported themes. For charts, label units and comparison periods and provide a readable alternative to color encoding. For forms, keep labels visible and explain recovery beside the affected input.

## Design review

For a major interface, agree on a primary task, a protected outcome and observable targets before comparing variants. Evaluate the implemented journey in the running product. Mark each row **verified**, **failed** or **unknown** and cite a concrete observation or artifact for each verified row. One point per verified row. Keep failures and unknowns visible. Do not rescale partial evidence. Score only the stated journey, version and environment. A perfect review needs all ten, no open blockers and actual representative-user evidence. Never present this score as a world ranking or a guarantee.

| Outcome | Evidence required |
| --- | --- |
| 1. Value | A person can complete the priority task through its normal entry point. Confirm the underlying result against the agreed target and protected outcome. |
| 2. Wayfinding | Replay entry, first choice, interruption and return. Confirm the right destination, context and next action without hidden instructions. |
| 3. Visual identity | Compare two distinct compositions on identical content. Identify the product-specific choice retained and show why it helps at a second point in the journey. |
| 4. Hierarchy | Inspect the actual focal point, visual reading order, alignment and relative emphasis at narrow and wide sizes. Confirm the primary content survives the densest state. |
| 5. Type and language | Inspect real names, long labels, dates, amounts, missing values and fallback fonts. Check the target scripts for clipping and meaning. Confirm actions and errors read naturally. |
| 6. Adaptation | Demonstrate reflow at the smallest supported size, an intermediate width and a wide view. Check zoom, orientation, sticky surfaces and the on-screen keyboard where relevant. |
| 7. Feedback and recovery | Exercise busy, empty, error, retry and success where applicable. Check focus, preserved work, truthful confirmation and prevention of duplicate effects. |
| 8. Inclusive access | Test applicable keyboard, assistive technology, touch, contrast and motion behavior. Capture accessible names, focus order and announcements for changes. |
| 9. Responsiveness | Measure the real interaction against a declared device and budget. Check visible feedback, layout stability and readiness under a representative delay. Label lab results. |
| 10. User validation | Representative participants try the agreed task without coaching. Record anonymized attempts, completions, errors and the preference or comfort finding separately. Compare against the predefined target and explain uncertainty. |

Prioritize a blocked task, inaccessible controls, misleading actions and lost work over cosmetic scores. A critical defect blocks readiness regardless of the count. Fix the biggest remaining issue within scope, replay the failed case and inspect the neighboring state. Stop when acceptance criteria hold or further changes lack evidence. Report the decisive trade-off, remaining gaps and the next useful test. For a small edit, report the relevant checks without a score.

## Compare the rendered result

For a new direction or redesign, name the few visible decisions that define the concept, such as the focal content, reading order and type hierarchy. Compare those decisions with the actual narrow and wide renders. Fix unintended drift and explain intentional adaptations that improve task completion. Use the approved reference or a lightweight layout sketch when available.

For a professional workspace, prototype neutral surfaces and hairlines where grouping needs help. Check small text and control boundaries against the actual background. Tune heading tracking for the script. Reserve tabular digits for comparisons, monospace for technical content, and shortcuts for frequent actions. Pair each shortcut with a visible, accessible route. Apply press or hover feedback where it clarifies a state change. Preserve target size, focus visibility and reduced-motion behavior.

For a polish pass, keep the approved direction and identify a specific symptom, screen, input method and expected result. For example, reproduce scroll stutter, pause an off-screen canvas, then compare frame timing on the same phone or clearly identified emulator. Keep pricing and checkout readable during scroll. Replay the fix at phone, tablet and desktop widths and with reduced motion enabled. Separate observations from device coverage still pending.

Choose one specialist for the observed gap. For a generic rendered screen, consult [Impeccable](https://impeccable.style/) for critique, or [Uizze](https://uizze.com/) or [Hallmark](https://github.com/Nutlope/hallmark) for another visual direction. For typography and platform choices, consider [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill). For interaction feedback, consult [Emil Kowalski](https://github.com/emilkowalski/skills) or [Make Interfaces Feel Better](https://github.com/jakubkrehel/make-interfaces-feel-better). For an implementation review, use [Vercel Web Design Guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines). Use [Stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow) for an explicitly requested product demo or marketing illustration. Verify production behavior in the real interface.

Critique the rendered screen before handoff. Read the visible copy in order. Remove filler headlines, invented metrics, redundant instructions and badges that serve no user decision. Inspect repeated cards and decorative effects individually: keep groupings that make comparison or navigation easier. Replace generic placeholder content with representative product content. Protect labels, focus cues, status messages and useful empty-state guidance during cleanup. Fix the most consequential issue and replay the primary task at narrow and wide widths.

Use the same content and viewport for before/after captures. Ask a representative user to find the primary action and finish a realistic task without hints when available. Record observed hesitation or errors. Label a designer walkthrough as a walkthrough. Recheck changes in the running app, including static fallback, focus order, text zoom and one dense or long-content screen.
