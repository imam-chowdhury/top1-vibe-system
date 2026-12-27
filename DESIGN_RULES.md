# Design rules

## Start from the real moment

Who is looking, what must they decide, and what does a mistake cost? Write one sentence that ties a visual choice to that decision. Take the look from the subject's own material. An archive has datelines and page scans, a shop has products and total prices, a clinic has free times. Keep an existing brand unless the user asks to change it. The user's own words about style always win.

## Choose between two directions

For a new product or redesign, sketch the most important screen twice with the same real content. Change how the decision works as well as the colours, for example a calendar first against a list of the next free times. Try the main task in both at phone size. Keep the one with fewer steps and wrong turns, or the simpler one on a tie, and note the reason in the PRD.

Then settle a small system before building more screens: four to six named colours, one or two typefaces that cover every script, a type scale, a spacing scale and the shape of controls. Give the screen one memorable element and keep the rest quiet.

## Avoid the generated look

These turn up whatever the subject is. Use one only when the brief calls for it.

- Purple or blue gradients, glowing blobs and glass panels
- A cream page with a serif headline and a terracotta accent, or a near-black page with one neon accent
- Everything in identical rounded cards with the same soft shadow
- A small capital label above every heading, an arrow on every link, emoji as icons
- Numbers on things that are not a sequence
- Every section fading up on scroll
- Invented statistics, customer quotes or activity

Swap the logo in your mind. If the screen still fits an unrelated business, change its layout, imagery or main interaction until it does not.

## Layout and controls

- Give each view one main action. Group with space and alignment first, then lines, then boxes.
- Design from 320px up around the same task. Wide tables scroll inside their own area or become lists.
- Give every control hover, focus, pressed, disabled and busy states. Main phone actions are at least 44px tall and text in fields at least 16px.
- Keep the open item, search and filters in the address so Back, refresh and shared links work.
- Load into the shape of the content and reserve space for images.
- Attach lines, bands and other decoration to the content beside them. At a fixed height they cross the text once it wraps or grows.
- Use motion to explain a change, and honour reduced motion.

## Words

- Name the result. "Save changes" is followed by "Changes saved".
- Say what went wrong and how to fix it, next to the field, and keep what the person typed.
- Turn an empty screen into the first step.
- Show price, privacy and consequences before the person commits. Offer undo where it is possible.

## Bangla and mixed scripts

- Set `lang="bn"` on Bangla pages, and on Bangla passages inside other pages.
- Use a typeface with full conjuncts, such as Noto Sans Bengali with Nirmala UI as the fallback. Give body text a line height near 1.7 and headlines at least 1.35 so no mark is cut. Never letter-space Bangla.
- Format digits, dates and money with `Intl` and `bn-BD`. Times print "PM" unless you ask for `dayPeriod: 'short'`, which gives বিকাল or সন্ধ্যা. Use the `Asia/Dhaka` time zone for events in Bangladesh.
- Convert both sides of a search to the same Unicode form and accept both digit sets.
- Test real names, long headlines, ক্ষ, র‍্য, ঁ and ৳ in the font people will see.

## Design review

For a major interface, name the task and the result to protect, then mark each row **verified**, **failed** or **unknown** with the evidence beside it. One point per verified row. Do not rescale partial evidence. A full ten needs no open blockers and actual representative-user evidence. A critical defect blocks readiness whatever the count. The score covers one journey in one version. Never present it as a world ranking or a guarantee.

| Outcome | Evidence |
| --- | --- |
| 1. Value | The main task finishes from its normal starting point with the right stored result. |
| 2. Wayfinding | Entry, first choice, interruption and return all land in the right place. |
| 3. Identity | Two directions were compared on the same content, and the chosen idea appears on a second screen. |
| 4. Hierarchy | The main content is seen first at phone and desktop size, also in the fullest state. |
| 5. Type and language | Real names, long labels, dates, amounts and each script render whole and read naturally. |
| 6. Adaptation | 320px, a middle width, a wide view, 200% text and the on-screen keyboard all work. |
| 7. Feedback and recovery | Busy, empty, error, retry and success states tell the truth and keep the person's work. |
| 8. Access | Keyboard, screen reader names, focus order, touch and contrast were tried. |
| 9. Speed | The real interaction was measured on a named device against a stated budget. |
| 10. People | Representative users tried the task without coaching, with attempts, completions and errors recorded. |
