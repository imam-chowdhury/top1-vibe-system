# Top 1% Vibe System

Coding agent-এর জন্য একটি skill। নাম ধরে ডেকে এক বাক্যে বলো কার জন্য কী চাও। বাকি চাহিদা agent নিজে পূরণ করবে, app বানাবে, আসল browser-এ চালিয়ে দেখবে, তারপর ফল জানাবে।

| ধাপ | Agent যা করে |
| --- | --- |
| চাহিদা | [PRD](PRD.md)-র প্রতিটি ঘর নিজে পূরণ করে, আর কোনটা অনুমান তা লিখে রাখে। খুব দরকার হলে একটি প্রশ্ন করে, সঙ্গে নিজের পরামর্শ দেয়। |
| নকশা | একই তথ্য দিয়ে দুটি নকশা তুলনা করে। Template-এর মতো দেখালে বদলায়। বাংলা যুক্তাক্ষর, সংখ্যা ও সময় ঠিক রাখে। |
| তৈরি | সবচেয়ে জরুরি কাজটা আগে শুরু থেকে শেষ পর্যন্ত চালু করে। |
| পরীক্ষা | গতি, RAM, CPU, ফোনের layout, লেখার স্পষ্টতা আর ফাঁস হওয়া key মাপে। Back, refresh, double click, ভুল input আর পথে হারানো উত্তর চালিয়ে দেখে। |
| শেখা | তোমার পছন্দ আর আগের ভুল মনে রেখে পরের কাজে লাগায়। কাজ শেষে কী শিখল জানায়, নতুন কিছু না থাকলে সেটাও বলে। |

Skill নিজে থেকে কিছু install, publish, কেনাকাটা বা মোছার কাজ করে না। আগে তোমার অনুমতি নেয়।

## Install

Node.js 22.20 বা তার পরের version লাগবে। Browser পরীক্ষার জন্য কম্পিউটারে Chrome বা Edge থাকলেই হবে। নিজের agent-এর command একবার terminal-এ চালাও, তারপর app-এর folder-এ নতুন session খোলো।

| Agent | একবার install | কাজ শুরু |
| --- | --- | --- |
| Codex | `npx skills add imam-chowdhury/top1-vibe-system -g -a codex` | `$top1-vibe-system রোগীদের জন্য appointment booking app বানাও।` |
| Claude Code | `npx skills add imam-chowdhury/top1-vibe-system -g -a claude-code` | `/top1-vibe-system মোবাইল থেকে booking বদলানো সহজ করো।` |
| Google Antigravity | `npx skills add imam-chowdhury/top1-vibe-system -g -a antigravity` | `top1-vibe-system skill ব্যবহার করে এই app redesign করো।` |
| Cursor | `npx skills add imam-chowdhury/top1-vibe-system -g -a cursor` | `top1-vibe-system skill ব্যবহার করে checkout-এ duplicate submission ঠিক করো।` |

`-g` দিলে সব project-এ চলে। শুধু একটি project-এ চাইলে তার folder থেকে `-g` ছাড়া চালাও। Install হয়েছে কি না দেখতে `npx skills list -g` চালাও। [অন্য agent](https://github.com/vercel-labs/skills/blob/main/docs/agents.md) · [সব command](https://github.com/vercel-labs/skills/blob/main/docs/commands.md)

Install না করে দেখতে চাইলে GitHub পড়তে পারে এমন agent-কে এটা বলো।

```text
https://github.com/imam-chowdhury/top1-vibe-system থেকে SKILL.md ও দরকারি guide পড়ে আমার এই কাজটি করো: [কার জন্য কী চাও]
```

এতে skill-এর script চলে না, তাই শেখার অংশ বাদ যায় আর browser পরীক্ষা agent-এর নিজের tool দিয়ে হয়।

## একবার নাম বললেই হবে

প্রতিটি নতুন কাজে একবার skill-টি ডাকো। একই কাজের পরের বার্তায় আর ডাকতে হয় না। না ডাকলে skill চালু হয় না। এটি ঠিক করা আছে [Codex-এর policy](agents/openai.yaml) আর [SKILL.md](SKILL.md)-র শুরুতে।

[Claude Code](https://code.claude.com/docs/en/skills)-এ `/top1-vibe-system` লিখে ডাকতে হয়। শুধু নাম লিখে ডাকতে চাইলে `~/.claude/CLAUDE.md` file-এ এই লাইনটি রাখো।

```text
When I ask for top1-vibe-system by name, read ~/.claude/skills/top1-vibe-system/SKILL.md and follow it for that task only.
```

## কী বলবে

| যা চাও | যেভাবে বলবে |
| --- | --- |
| নতুন app | “ছোট ক্লিনিকের রোগীরা যেন ফোন ছাড়াই খালি সময় দেখে booking করতে পারেন।” |
| Redesign | “বর্তমান booking flow ফোনে পরীক্ষা করো। কোথায় মানুষ আটকে যান দেখাও, ঠিক করো, তারপর একই কাজ আবার পরীক্ষা করো।” |
| Bug fix | “Save দুবার চাপলে দুটি booking হচ্ছে। একটি থাকবে, আর reload-এর পরেও সেটি দেখা যাবে।” |
| গতি, RAM, CPU | “এই app-এর সবচেয়ে ভারী কাজটা খুঁজে হালকা করো। ফল একই থাকবে। আগের ও পরের মাপ দেখাও।” |
| শুধু পরামর্শ | “ভুয়া booking কমাতে signup বাধ্যতামূলক করার কথা ভাবছি। অসুবিধা আর একটি বিকল্প বলো। কিছু বদলাবে না।” |
| Release-এর আগে | “এই app এখন release করা যাবে কি না প্রমাণসহ বলো। Deploy করো না।” |
| Token খরচ | “এই কাজের token খরচ যাচাই করো। মান একই রেখে কমানোর একটি উপায় পরীক্ষা করো।” |

## আগের কাজ থেকে শেখা

Skill দুই রকম কথা মনে রাখে। একটি তোমার বলা পছন্দ, যেমন “সহজ বাংলায় লেখো”। আরেকটি আগের ভুল আর সেটি ধরার উপায়। কোনো শিক্ষা দুই আলাদা দিনে কাজে লাগলে agent সেটিকে নির্ভরযোগ্য ধরে। ব্যর্থ হলে বা ৩০ দিন কাজে না লাগলে আবার যাচাই করে। [নিয়ম](SKILL.md#6-learn)

সব থাকে এই কম্পিউটারের `~/.top1-vibe-system` folder-এ, আর এখানকার সব agent একই তালিকা দেখে। Link, email, ফোন নম্বর, key বা folder-এর ঠিকানা আছে এমন লেখা [helper](scripts/outcomes.mjs) ফিরিয়ে দেয়। একটি project-এর নিজের তথ্য থাকে সেই project-এর PRD-তে।

Skill-এর folder থেকে তালিকা দেখতে বা কিছু মুছতে

```text
node scripts/outcomes.mjs review
node scripts/outcomes.mjs forget back-button
```

শেখা বন্ধ রাখতে বলো, “এই কাজে শেখা বন্ধ রাখো।”

## নিজে একটি app পরীক্ষা করা

App চালু রেখে skill-এর folder থেকে

```text
node scripts/check-app.mjs http://localhost:3000 --shots screenshots
```

`FIX` মানে ঠিক করতে হবে, `LOOK` মানে দেখে সিদ্ধান্ত নিতে হবে। ছবিগুলো `screenshots` folder-এ পাবে। এই মাপ তোমার কম্পিউটারের। আসল ফোন আর আসল মানুষের পরীক্ষা এর বাইরে।

## নমুনা আর প্রমাণ

- **ক্লিনিকের booking।** উপরের প্রথম বাক্যটি থেকে এই skill মেনে বানানো। `node benchmarks/booking/app.mjs` চালিয়ে দেখো। [পূরণ করা PRD](benchmarks/booking/PRD.md) · [কী পরীক্ষা হয়েছে](benchmarks/README.md#booking-sample)
- **জলরেখা archive।** [file-টি](benchmarks/archive.html) নামিয়ে browser-এ খোলো। পদ্মার চরে পাঠাগারের খবরটি কোন তারিখের কোন কলামে ছাপা হয়েছিল খুঁজে আবার ফলাফলে ফেরো। [পরীক্ষার নির্দেশনা](benchmarks/README.md#bangla-archive)

একই কাজ এই skill দিয়ে আর skill ছাড়া করিয়ে তুলনা এখনো হয়নি। আসল ব্যবহারকারী দিয়েও যাচাই হয়নি। তাই একে ১০/১০ বা বিশ্বসেরা দাবি করা হচ্ছে না। বড় UI কাজে [দশটি দিক](DESIGN_RULES.md#design-review) প্রমাণসহ মিলিয়ে নম্বর দেওয়া হয়, আর সেই নম্বর শুধু ওই কাজের জন্য।

[তুলনার নিয়ম](benchmarks/README.md) · [পদ্ধতির উৎস](MAINTAINING.md#method-sources) · [Skill update ও sync](MAINTAINING.md)
