# Top 1% Vibe System

নতুন app বানানো, existing app redesign করা এবং feature বা bug fix করার জন্য একটি Agent Skill। যে app নিয়ে কাজ করবে, তার folder-এ agent খোলো। এক বাক্যে লেখো কার জন্য কী ফল চাও। Agent project দেখে PRD লিখবে, দরকারি design ও engineering পদ্ধতি বেছে নেবে এবং কীভাবে ফল যাচাই করেছে তা জানাবে।

## Install ছাড়াই শুরু

GitHub পড়তে পারে এমন agent-এর chat-এ এই prompt দাও। বন্ধনীর অংশটা নিজের কাজ দিয়ে বদলাও।

```text
https://github.com/imam-chowdhury/top1-vibe-system থেকে SKILL.md ও তার প্রাসঙ্গিক guide পড়ো। আমার বর্তমান project-এ [কার জন্য কী বানাতে বা উন্নত করতে চাই] বাস্তবায়ন করো। শেষে মূল কাজটি কীভাবে পরীক্ষা করেছ দেখাও।
```

Agent-এর web access না থাকলে নিচের পাঁচটি file একসঙ্গে attach করো বা workspace-এ একই folder-এ রাখো। তারপর বলো, “এই folder-এর SKILL.md অনুসরণ করে আমার কাজটি করো।” [SKILL.md](SKILL.md) · [METHODS.md](METHODS.md) · [DESIGN_RULES.md](DESIGN_RULES.md) · [QA_CHECKLIST.md](QA_CHECKLIST.md) · [PRD.md](PRD.md)

## Codex, Claude Code, Antigravity ও Cursor-এ global install

Node.js 22.20 বা পরের সংস্করণ এবং npx থাকলে terminal-এ নিজের agent-এর command চালাও। Global install করলে একই user account-এর অন্য project থেকেও skill ব্যবহার করা যায়। শুধু একটি project-এ চাইলে তার root folder থেকে একই command চালিয়ে `-g` বাদ দাও। [Skills CLI](https://github.com/vercel-labs/skills) · [সমর্থিত agent ও install location](https://github.com/vercel-labs/skills/blob/main/src/agents.ts)

| Agent | একবার install | Project chat-এ প্রথম prompt |
| --- | --- | --- |
| Codex | `npx skills add imam-chowdhury/top1-vibe-system -g -a codex` | `$top1-vibe-system রোগীদের জন্য appointment booking app বানাও।` |
| Claude Code | `npx skills add imam-chowdhury/top1-vibe-system -g -a claude-code` | `/top1-vibe-system মোবাইল থেকে booking বদলানোর flow সহজ করো।` |
| Google Antigravity | `npx skills add imam-chowdhury/top1-vibe-system -g -a antigravity` | `top1-vibe-system skill ব্যবহার করে এই app redesign করো।` |
| Cursor | `npx skills add imam-chowdhury/top1-vibe-system -g -a cursor` | `top1-vibe-system skill ব্যবহার করে checkout-এ duplicate submission ঠিক করো।` |

Install শেষে target project-এ নতুন agent session খোলো। Global install যাচাই করতে terminal-এ `npx skills list -g` চালিয়ে `top1-vibe-system` খোঁজো। অন্য coding agent-এর জন্য CLI-র সমর্থিত identifier দিয়ে `-a`-এর মান বদলাও, অথবা উপরের repo prompt ব্যবহার করো। [CLI command reference](https://github.com/vercel-labs/skills/blob/main/docs/commands.md)

## একবার নাম বললেই হবে

প্রতিটি নতুন কাজে skill-টি ডাকো। একই কাজের পরের বার্তায় আবার বলতে হবে না। নাম না বললে নতুন কাজে এই workflow বা শেখার ধাপ চালু হবে না। পুরোনো global instructions-এ সব কাজে skill চালুর নিয়ম থাকলে সেটি সরাও।

```text
$top1-vibe-system ফোনে checkout আটকে যাচ্ছে, কারণ খুঁজে ঠিক করো।
```

[Codex](https://developers.openai.com/codex/skills/) এর জন্য [activation policy](agents/openai.yaml) এবং [Claude Code](https://code.claude.com/docs/en/skills) এর জন্য skill-এর frontmatter ব্যবহার করা হয়েছে। [Antigravity](https://antigravity.google/docs/skills/)-তে skill-এর নির্দেশনা আর global rule দিয়ে নাম ধরে ডাকার নিয়ম রেখো।

## আগের কাজ থেকে শেখা

বিশ্বস্ত local installation-এ Node 22.20+ ও [helper](scripts/outcomes.mjs) থাকলে তিনটি agent একই কম্পিউটারে একই user-এর `~/.top1-vibe-system/outcomes-v1.sqlite` ব্যবহার করতে পারে। কোন পদ্ধতি কোন UTC দিনে পরীক্ষায় সফল বা ব্যর্থ হয়েছে সেটুকু রাখা হয়। ৩০ দিনের মধ্যে দুই আলাদা দিনে সফল পদ্ধতি আগে বিবেচনা করবে। ব্যর্থ হলে আবার পরীক্ষা লাগবে। নতুন কাজের প্রমাণই চূড়ান্ত। [বিস্তারিত নিয়ম](METHODS.md#learn-from-outcomes)

শেখা বাদ দিতে বলো “এই কাজে শেখা বন্ধ রাখো।” নিজের ফল দেখতে skill folder থেকে `node scripts/outcomes.mjs review` চালাও। এতে প্রাসঙ্গিক পরামর্শের তালিকা পাওয়া যায়। অ্যাপের কাজ থেকে skill-এর source বদলানো বা background update চালু হয় না।

## একই কাজ তিনটি agent-এ

Codex-এ `$top1-vibe-system`, VS Code-এর Claude Code extension-এ `/top1-vibe-system` এবং Antigravity IDE-তে `top1-vibe-system skill ব্যবহার করো` দিয়ে শুরু করো। তিনটিতেই একই পাঁচটি ফাইল লাগে। Agent-এর নিজস্ব model ও tools দিয়েই কাজ চলবে।

নতুন session-এ পরীক্ষা করতে বলো, “এই skill-এর METHODS.md থেকে AI API বাছাইয়ের নিয়ম আর QA_CHECKLIST.md থেকে retry যাচাইয়ের নিয়ম নিজের ভাষায় বলো। কোনো file বদলাবে না।” কোন guide পড়তে ব্যর্থ হলে উপরের পাঁচটি file একই skill folder-এ আছে কি না দেখো।

## কাজের মান কীভাবে যাচাই করবে

নতুন UI বা বড় redesign-এ [দশটি দিক](DESIGN_RULES.md#design-review) যাচাই করবে। প্রতিটি প্রমাণিত ফলের জন্য এক পয়েন্ট। কোনো দিক পরীক্ষা করা না গেলে তা অজানা থাকবে। নির্দিষ্ট কাজটি বাস্তব ব্যবহারকারী দিয়ে যাচাই ছাড়া ১০/১০ বলা যাবে না। এই হিসাব শুধু পরীক্ষিত কাজ আর পরিবেশের জন্য।

[জলরেখা নমুনা](benchmarks/archive.html) ডাউনলোড করে browser-এ খোলো। পদ্মার চরে পাঠাগারের খবরটি কোন তারিখের কোন কলামে ছাপা হয়েছিল খুঁজে আবার ফলাফলে ফেরো। শিরোনাম আর পত্রিকার পাতা দুইভাবে চেষ্টা করো। [পরীক্ষার নির্দেশনা](benchmarks/README.md#bangla-archive)

একবার skill ডাকলে কাজের ঝুঁকি অনুযায়ী পরীক্ষা বেছে নেবে। বড় feature-এ আগে দেখবে ছোট কোন পরিবর্তনে ব্যবহারকারী পুরো কাজটা শেষ করতে পারেন। UI বদলালে একই content দিয়ে বাস্তব screen আর ভুল থেকে ফিরে আসার পথ তুলনা করবে। Bug fix-এ যে test আগে সমস্যাটি ধরেছে সেটি দিয়ে সমাধান যাচাই করবে। গুরুতর পরিবর্তনে চাহিদা আর code আলাদা করে দেখবে। নিজে যাচাই করলে সেটিকে independent review বলবে না।

Search বা AI-এর ফল বদলালে কতটি case অন্তত একবার এবং কতটি প্রতিবার সঠিক হয়েছে তা আলাদা দেখবে। Release-এর পর অনুমোদিত data থাকলে ব্যবহারকারীর আসল ফল আর আগের ফল মিলিয়ে দেখবে। [তুলনার নিয়ম ও নমুনা কাজ](benchmarks/README.md) · [পদ্ধতির উৎস](MAINTAINING.md#method-sources)

## কোন কাজে কী বলবে

Existing app-এর কোন জায়গা আগে বদলাবে বুঝতে না পারলে Codex-এ এই এক লাইন দিয়ে শুরু করো।

```text
$top1-vibe-system এই app-এর মূল কাজটা সহজ করো। কোথায় মানুষ আটকে যেতে পারেন সেটা দেখে সবচেয়ে জরুরি সমস্যাটা ঠিক করো। আগের ও পরের ফল আর প্রাসঙ্গিক data protection checks দেখাও।
```

যেমন, checkout-এ একই ঠিকানা দুবার লেখা কমালে agent দেখবে payment-এর আগে সম্পূর্ণ দাম এখনও দেখা যায় কি না। নিজের walkthrough আর ব্যবহারকারীর পরীক্ষার ফল আলাদা করে জানাবে।

## Agent নিজে কীভাবে tool বাছবে

প্রতিটি project-এ agent কাজের ধরন দেখে প্রাসঙ্গিক skill আর tool বেছে নেবে। বড় handoff বা log থেকে তথ্য বের করতে Context Mode, সাধারণ terminal output ছোট করতে configured RTK, আর একাধিক module-এর সম্পর্ক বুঝতে হালনাগাদ Graphify graph ব্যবহার করবে। Code অকারণে জটিল হলে Ponytail-এর পদ্ধতিতে সহজ সমাধান খুঁজবে।

ছোট fix সরাসরি source দেখে পরীক্ষা করবে। কোনো tool না থাকলে project-এর নিজস্ব search আর tests ব্যবহার করবে। Skill নিজে plugin install করে না। Headroom কেবল খরচের প্রমাণ ও উপযুক্ত অনুমতি থাকলে বিবেচনা করবে। [Tool বাছাইয়ের নিয়ম](METHODS.md#find-and-apply-specialist-methods) · [Skill update ও sync](MAINTAINING.md)

## একই তথ্য বারবার পড়তে হলে

একবার skill-এর নাম আর কাজ বললেই হবে। Agent ছোট ছোট সম্পর্কিত প্রশ্ন একসঙ্গে দেখবে। আগে দেখা তথ্য এখনও সামনে থাকলে আর উৎস না বদলালে সেটি ব্যবহার করবে। যেমন, search-এর নিয়ম বদলালে সংশ্লিষ্ট function আবার পড়বে। তথ্য অসম্পূর্ণ হলে মূল file দেখবে। কোনো জরুরি পরীক্ষা বাদ যাবে না।

Context Mode ও RTK-এর সঙ্গে নতুন করে LeanCTX install করতে হবে না। [পদ্ধতি](METHODS.md#reuse-context-without-losing-evidence) · [তুলনার ফল ও সীমা](MAINTAINING.md#context-retrieval-comparison)

## Coding agent-এর token খরচ বেড়ে গেলে

যে client-এ কাজ করছ সেখানে লিখো

```text
$top1-vibe-system এই কাজের token খরচ যাচাই করো। Cache আর MCP-এর খরচ কতটা বোঝা যাচ্ছে দেখাও। একই মান বজায় রেখে খরচ কমানোর একটি উপায় পরীক্ষা করো। Global settings অপরিবর্তিত রাখো।
```

Agent বিদ্যমান usage হিসাব বা অনুমোদিত, সংবেদনশীল তথ্যবিহীন cost-xray সারাংশ ব্যবহার করবে। কোনো tool একবারও ব্যবহার হয়নি বলে সেটি বন্ধ করবে না। খরচের প্রমাণ না থাকলে কী মাপা যায়নি তা জানাবে। [খরচ যাচাইয়ের নিয়ম](METHODS.md#audit-agent-usage)

## CPU, RAM আর disk খরচ কখন কমাবে

প্রতিটি project-এ agent দেখবে পরিবর্তনটি কতটা CPU, RAM বা disk ব্যবহার করতে পারে। খরচ বেশি হলে আগে মাপবে কোন ধাপে সময় বা জায়গা যাচ্ছে। যেমন, বড় file একবারে memory-তে না তুলে অল্প অল্প করে পড়লেই অনেক সময় সমস্যার সমাধান হয়।

এরপরও সমস্যা থাকলে প্রয়োজনমতো একটি অংশ Rust বা Go দিয়ে পরীক্ষা করবে। একই data, hardware ও কাজের চাপে ফলাফল, ভুল সামলানোর আচরণ এবং পুরো কাজের সময় তুলনা করবে। মান কমলে বা লাভ অনিশ্চিত হলে আগের implementation রাখবে। সাধারণ UI edit-এ এই benchmark চালানোর দরকার নেই।

```text
$top1-vibe-system এই app-এর সবচেয়ে খরচের কাজটা খুঁজে বের করো। ফলের মান ঠিক রেখে CPU, RAM আর disk ব্যবহার কমাও। কোন পরিবর্তনে কত লাভ হলো আর কী যাচাই বাকি জানাও।
```

[পদ্ধতি ও Rust/Go reference](METHODS.md#resource-efficiency) · [QA](QA_CHECKLIST.md#performance-comparison) · [নমুনা পরীক্ষার ফল](MAINTAINING.md#resource-comparison)

## Security check কখন বদলাবে

কী বদলাচ্ছে, তার ওপর [পরীক্ষার ধরন](METHODS.md#data-and-access) নির্ভর করবে। এই নিয়মে আলাদা approval, নতুন plugin বা নির্দিষ্ট framework বাধ্যতামূলক নয়। Project-এর নিজস্ব নিয়ম ও অনুমতি বহাল থাকবে।

- **শুধু UI** বদলালে সংশ্লিষ্ট screen ও interaction পরীক্ষা করবে।
- **API বা analytics** যোগ করলে কোন তথ্য কোথায় যাচ্ছে, error হলেও অতিরিক্ত তথ্য যাচ্ছে কি না আর কী permission লাগছে তা দেখবে।
- **Private data, payment বা access** বদলালে অনুমোদিত ও নিষিদ্ধ কাজের ফল যাচাই করবে। জরুরি প্রমাণ না থাকলে সংশ্লিষ্ট release অপেক্ষায় রাখার পরামর্শ দেবে। স্বাধীন কাজ চলতে পারবে।

## আগের পরীক্ষা কখন কাজে লাগবে

Agent কাজের ঝুঁকি ও সময় দেখে পরীক্ষা বেছে নেবে। আগের report-এ কী পরীক্ষা হয়েছে আর সেই ফল এখনও প্রযোজ্য কি না মিলিয়ে নেবে। যেমন, app-এর বাইরে শুধু নির্দেশিকা বদলালে আগের UI test কাজে লাগতে পারে। কিন্তু search-এর শব্দতালিকা বদলালে একই commit হলেও ranking আবার পরীক্ষা করতে হবে।

নিজে বা project থেকে নতুন করে কোনো test চালাতে বললে agent সেটি চালাবে। দরকারি পরীক্ষা শেষ করার সময় না থাকলে কী যাচাই বাকি আর পরের ধাপ কী জানাবে। বাধ্যতামূলক পরীক্ষার ফল না পাওয়া পর্যন্ত release আটকে রাখার পরামর্শ দেবে। [যাচাইয়ের নিয়ম](QA_CHECKLIST.md#verification-evidence)

## Prompt-এর উদাহরণ

- **নতুন app** — “ছোট ক্লিনিকের রোগীরা যেন ফোন ছাড়াই খালি সময় দেখে booking করতে পারেন। PRD আর implementation তুমি বেছে নাও।”
- **Redesign** — “বর্তমান booking flow ফোনে পরীক্ষা করো। কোথায় রোগী আটকে যান দেখাও, উন্নতি করো, তারপর একই কাজ আবার পরীক্ষা করো।”
- **Feature বা fix** — “Save দুবার চাপলে দুটি booking হচ্ছে। একটি booking থাকবে এবং reload-এর পরেও সেটি দেখা যাবে, এমনভাবে ঠিক করো।”
- **শুধু সিদ্ধান্ত চাইলে** — “ভুয়া booking কমাতে বাধ্যতামূলক signup ভাবছি। সম্ভাব্য অসুবিধা আর একটি বিকল্প বলো। এখন শুধু পরামর্শ চাই।”
- **Launch-এর আগে** — “এই app এখন release করা যাবে কি না প্রমাণসহ বলো। কী যাচাই বাকি আর কোন অবস্থায় আগের version-এ ফিরতে হবে জানাও। Deploy করো না।”

বড় পরিবর্তনে agent দেখবে কতজন কাজ শুরু করে শেষ করতে পারছেন আর কোন ফল খারাপ হওয়া চলবে না। Backend বদলালে প্রাসঙ্গিক ক্ষেত্রে একই সময়ে দুটি request, peak traffic, service timeout, পুরোনো version দিয়ে নতুন data ব্যবহার ও backup থেকে recovery পরীক্ষা করবে। বাস্তব পরীক্ষা সম্ভব না হলে সেই সীমা জানাবে। ছোট কোনো label বদলাতে এই পুরো প্রক্রিয়া লাগবে না।
