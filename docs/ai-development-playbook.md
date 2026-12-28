# AI Development Playbook & Copy-Paste Prompts

A practical, plain-English guide for building solid, maintainable software through **prototype → iterate → verify → launch** using the **`/flow-*`** Antigravity workflow suite—whether your project targets **Web/React, iOS/Android/Flutter, Python, C#, Node/TypeScript, SQL, NoSQL/Firestore, or local files**.

---

## Why This Workflow Exists

Prototyping freely and discovering features as you build is a superpower, not a mistake. Big maintenance and security headaches only happen when:
1. Prototype #1 sets messy patterns (raw database calls in UI screens, hardcoded colors, competing boolean flags) that every future AI chat copies.
2. AI agents take quiet shortcuts mid-build (silencing warnings, skipping tests, leaving stubs) or undo intentional pivots across chats.
3. Months go by without a spec-drift check, automated QA pass, architectural checkup, or attacker-mindset security review.

This workflow combines **4 always-on global rules** + **7 on-demand topic rules** + **9 focused `/flow-*` plugins** *(installed as a set so shared rules resolve; 5 plugins—`/flow-plan`, `/flow-debug`, `/flow-qa`, `/flow-discuss-design`, and `/flow-security-audit`—add zero always-on rules so per-turn prompt overhead stays lean)*:

### Always-On Global Rules *(Active Automatically in Every Chat)*
- **Project Map & Low-Token Routing** (`flow-project-map/rules/AGENTS.md`): Checks `docs/PROJECT_MAP.md` first before broad searches, runs the repo's map-freshness check when present, flags ghost paths rather than guessing, offers one-time setup when unmapped, keeps maps updated on structural changes, and surfaces an unfinished-experiment notice once per chat if `refs/flow/experiment/<id>` exists.
- **Mandatory Plan & Approval Gate** (`flow-research-resolve/rules/AGENTS.md`): Requires a reviewable `implementation_plan.md` + 4-Point Foundation Check + neutral `Approve` / `More to discuss` gate before editing code (fast-path skipped for read-only work, rerunning checks, already-approved changes within skill limits, or **small & safe** edits per `reliability-loop.md`, with an inline risk-zone summary).
- **Execution Floor, Test Quality & Technical Rigor** (`flow-spec-check/rules/AGENTS.md`, `<= 10` lines): Blocks silent lint/type/security suppressions, skipped/deleted tests, weakened assertions, empty `catch` blocks, production `TODO` stubs, and `--no-verify` / `FLOW_ALLOW_CHEAT=1` bypasses (flagging hook diffs outside save-guard markers); enforces Evidence-Before-Done, Prove-It/Stop-the-Line, `"Name the Break"` hand-derived test quality (`test-quality.md`), and anti-sycophancy, verify-first, YAGNI pushback, and clarify-all-before-fixing rigor (`receiving-code-review.md`).
- **Architectural & Shared-Code Guardrails** (`flow-refactor-audit/rules/AGENTS.md`): Layer 1 Universal Single Source of Truth enforcing **Laws 1–5** (One Front Door & Reuse, Explicit State Unions, Async Safety & Observability, Data & Multi-Layer Security Parity with `firestore-rules-author` delegation, and Modularity `<= 500` LOC & Behavior Preservation).

### On-Demand Topic Rules & 3-Layer Precedence
- **7 On-Demand Topic Rules (`model_decision`)**: Loaded automatically only when relevant:
  - `flow-refactor-audit/rules/*.md` (`4`): `day-0-greenfield.md` (canonical **Slice #0** checklist, pairing Front Doors with mechanical import/global boundary, map-freshness, and `scripts/save-guard.sh` checks), `shared-code-buckets.md` (enforces Front-Door boundaries mechanically with a non-destructive **Scoped Ratchet** on brownfield repos), `storage-data-integrity.md`, and `ui-screens-and-debug-ids.md` (`DebugScreenId` red/white overlay marker shown in **development builds only**, with Settings toggle opt-in only for beta builds). *(Stack recipes live on demand in `flow-project-map/skills/flow-project-map/references/mechanical-checks.md`.)*
  - `flow-spec-check/rules/*.md` (`3`): `test-quality.md` (*"Name the Break"*, hand-derived literals, test-mix rule of thumb, 3 banned slop patterns & 3 Allowed Boundaries), `receiving-code-review.md` (anti-sycophancy, 5-point codebase check, YAGNI grep check, override protocol, and batched multi-item clarification), and `reliability-loop.md` (11 canonical safety recipes: small & safe, risk zones, before snapshots & working checkpoints, scoped revert, local save guard, change table, tests-red, cheat scan, `docs/lessons.md` cards, `ready-*`/`live-*` release tags, and live-app hotfixes).
- **3-Layer Precedence**: **Layer 1 Universal SSOT (`AGENTS.md`)** → **Layer 2 On-Demand Topic Rules & Stack Overlays** → **Layer 3 Project `GEMINI.md` Overrides/Exemptions**.
- **Non-Negotiable Hard Floors**: Execution Floor Guard and Law 4 Security may **never** be bent via an *Intentional Prototype Shortcut*; any valid shortcut's cleanup trigger persists to target spec **Section 7**.

### End-to-End Lifecycle
```text
[/flow-project-map (M1)] ─▶ [/flow-discuss-design] ─▶ [/flow-spec-check (M1: Goldfish)]
        │                                                       │
        │                                       (Auth/API/PII? /flow-security-audit M1)
        ▼                                                       ▼
[/flow-plan: Auto Phase 0 + Anchor SCR-001] ◀───────────────────┘
        │
        ├─▶ (Daily features & warm tweaks) ──▶ [/flow-plan] + [/flow-qa (M1)] + [/flow-refactor-audit Lock-In]
        ├─▶ (Fast bug <= 2 files, non-risk-zone) ─▶ [/flow-debug] ──(3+ files / Front Door / live)──▶ [/flow-research-resolve] / [hotfix/*]
        ├─▶ (Every ~4–5 features / pivot) ────────▶ [/flow-spec-check (M2)] + [/flow-refactor-audit Pit-Stop]
        │                                            + [/flow-qa (M2–3)] + [/flow-project-map (M3)]
        └─▶ (Pre-launch / Graduation) ─────────────▶ [/flow-security-audit (M3)] + [/flow-refactor-audit Deep Overhaul]
                                                     + [/flow-qa (M2–4: ready-*/live-*)] + [RUNBOOK + CHANGELOG]
```

---

## Keeping Shared Code & UI Consistent ("One Front Door Per Job")

Think of every shared capability in your app like a **single front door** into a room. If there is only one door for sending notifications, one place defining your colors, and one module talking to the database, every screen stays consistent automatically—and fixing a rule fixes it everywhere at once.

### The 8 Shared Areas Every App Should Keep in One Place

| Area | Plain-English Examples | Why One Front Door Matters |
| :--- | :--- | :--- |
| **1. Theme, Tokens & Shared UI** | Brand/semantic colors, typography, spacing, confirmation modals, banners, loading buttons, standard Empty/Loading/Error states, `DebugScreenId` overlays, central routes & Back guards | Change a color, fix a modal, or adjust a route/auth redirect once instead of hunting through dozens of screens. |
| **2. Outbound Gateways (APIs & Msgs)** | SMS/push alerts, email notifications, AI APIs, maps, payments, webhooks | Guarantees every outbound call checks opt-outs, enforces rate/abuse caps, logs to an audit trail, and won't send duplicates on slow networks. |
| **3. Data Repositories & Sync Stores** | Reading/saving core domain records (e.g., users, projects, orders, tasks), file/media uploads, offline caches, multi-device sync | Screens never write raw DB queries or ad-hoc upload/sync logic; batch saves, timestamps, soft-deletes, and sync triggers happen consistently. |
| **4. Security, Auth & Permissions** | Client `canEdit(user)` + server `requireAuthAndRole` wrapper, central input validation/sanitization, secret loaders, safe error/log redaction | Prevents forgotten checks on new screens or backend endpoints, blocks tampered inputs, and keeps private keys/PII out of client code and logs. |
| **5. Domain Math & Business Policies** | Pricing/tax totals, eligibility checks, scheduling rules, quota limits, status-lock policies | Dashboards, reports, exports, and background jobs always calculate the exact same answer. |
| **6. Imports, Exports & Backups** | CSV/PDF/JSON parsers, encrypted backup envelopes, format version headers & backward-compatible schema migrators | Old backup files and exports still restore cleanly after you add new features later. |
| **7. Bridges, Formatters & Concurrency** | Date/timezone/currency/unit formatters, mic/camera/sensor OS bridges, double-click & stale-request guards (`RequestGuard` / `AbortController`), structured logging | Prevents timezone bugs, duplicate saves, fast-click race bugs, hardware leaks, and scattered `console.log` noise. |
| **8. Config, Env & Feature Flags** | Explicit `dev` vs. `prod` isolation, API base URLs, AI model IDs, pagination/timeout caps, runtime toggles | Prevents hardcoded constants and mismatched defaults from drifting across client apps and backend services. |

> **Golden Security Boundary ("Shared" ≠ "Client-Trusted")**: UI permission checks are for *usability* (hiding or disabling buttons), never for real security. Real access locks (`firestore.rules` / SQL RLS + server-side `requireAuthAndRole` wrappers) and private API keys must live **strictly server/database-side**—never inside a shared package imported by a browser, mobile, or desktop client.

> **Consult → Reuse → Register ("Rule of Two")**: Always check `docs/PROJECT_MAP.md` before creating helpers, and keep screen-specific layout cards inside that screen's own folder until **2–3 screens genuinely need the same thing**—otherwise shared modules turn into brittle mega-components where tweaking Screen A breaks Screen B. Register every new Front Door in `docs/PROJECT_MAP.md` in the same task.

### How Antigravity Remembers Your Front Doors (`GEMINI.md` + `docs/PROJECT_MAP.md`)
Every project keeps a compact **2-file Context Kit** managed by **`/flow-project-map`**:
1. **`GEMINI.md`** (`<= ~120` lines) — project overview, Golden Rules, editable `"Done means…"` block, Layer 3 overrides/exemptions, and low-token routing discipline.
2. **`docs/PROJECT_MAP.md`** (`<= ~200` lines) — Screen IDs (`SCR-001`+), parent-owned sub-views, **Shared "Front-Door" Modules**, and a `"Read ONLY When..."` Smart Doc Index for `docs/specs/`.

Antigravity consults these automatically on every chat so new sessions orient fast without duplicating existing Front Doors.

---

## Stage 1 — Starting a New Project (Day-0 & Slice #0 Kickoff)

Before building your first real screen, you **do not** need to know every feature you'll ever want. You only need to answer **4 Foundation Questions** (the things that are painful to change later):

### The 4 Foundation Questions
1. **Devices**: What will people run this on? *(e.g., Web browser, Mobile iOS/Android, Desktop, Companion/Wearable devices, or CLI/Backend)*
2. **Users & Roles**: Is this single-user on one device, or will different people sign in with different permissions? *(e.g., Admin vs. Editor vs. Viewer)*
3. **Internet & Offline Reality**: Will it always have steady connectivity, or does it need to work cleanly offline, on spotty mobile data, or in low-connectivity environments?
4. **Storage & Backups**: Where does data live (SQL database, NoSQL/Firestore, or local files), and how do you create a safe backup/restore point?

### Day-0 Step-by-Step
1. Create a new empty folder for the project and open it in Antigravity.
2. Run **`/flow-project-map`** (*Mode 1: New Project Scaffold*) to initialize `GEMINI.md` (including `"Done means…"`), `docs/PROJECT_MAP.md`, and your tailored **Slice #0** checklist (canonical Slice #0 items live in `plugins/flow-refactor-audit/rules/day-0-greenfield.md`, paired with stack-specific boundary, map-freshness, and `scripts/save-guard.sh` recipes in `references/mechanical-checks.md`).
3. Run **`/flow-discuss-design`** and answer the 4 Foundation Questions + once-per-project languages/regions check + your initial core idea. On a brand-new empty folder or standalone app pitch, it automatically lazy-loads **`references/greenfield-guide.md`** (`0` extra tokens on brownfield work) for open-first Socratic discovery (one gentle check-in after 3–4 turns, zero nagging), short mid-session *Play It Back* summaries, a dedicated 1-turn **Approaches Gate** (2–3 concrete options with trade-offs), explicit ***My Call*** attribution, and an optional Deep Spec Section 2 **Greenfield Structure Blueprint**—alongside **Quick Outline** or **Deep Spec**, context-gated blast-radius checks, **Anti-Goals**, **Hard Boundaries & Confirmation Gates**, `Now / Next / Later` slices, inline `Key Entities & Rules`, and optional just-in-time visual mockups—to export `docs/specs/<slug>-requirements.md`.
4. Run **`/flow-spec-check`** (*Mode 1: Goldfish Spec Stress-Test*) so 3 fresh, zero-history subagents catch blind spots, ambiguity, and over-engineering before you write code.
   - *If your app handles login/roles, sensitive user data, payments, or external APIs*, also run **`/flow-security-audit`** (*Mode 1: Design Threat Model*) on the spec.
5. Run **`/flow-plan`** for Cycle 1 with the prompt below—on a brand-new repo, `/flow-plan` automatically bundles missing canonical Slice #0 foundations (from `plugins/flow-refactor-audit/rules/day-0-greenfield.md`) as **Phase 0**, verifies a **Phase 0 Green Checkpoint** (0-warning linter + mechanical Front-Door boundary + map freshness + 1 passing smoke test), and builds your first anchor screen (`SCR-001` with dev-only `DebugScreenId`).

#### Copy-Paste: Cycle 1 — Auto Phase 0 (Golden Skeleton) + Anchor Screen (`/flow-plan`)
```text
/flow-plan Start Cycle 1 from our exported spec in docs/specs/.
Auto-bundle any missing canonical Slice #0 foundations (per plugins/flow-refactor-audit/rules/day-0-greenfield.md) as Phase 0 before Slice 1:
- Git/secret hygiene, strict 0-warning linter + mechanical Front-Door boundary, deterministic map-freshness & local save-guard checks
- 1 passing smoke test + test/fixtures/ folder, env/backup skeleton, and central security Front Doors
- For UI apps: central theme/tokens, 3 shared UI primitives, and dev-only DebugScreenId wrapper registered in docs/PROJECT_MAP.md

Keep Cycle 1 scoped to Phase 0 plus our first anchor screen (SCR-001) so every future screen copies a solid golden example.
```

---

## Stage 2 — Prototyping, Iterating, Debugging & Verifying Safely ("Sketch Freely, Then Lock It In")

During daily feature work, use **`/flow-plan`** as your default iterative cycle *(reserving built-in `/plan` for ad-hoc, non-feature housekeeping like dependency bumps or folder cleanup)*. `/flow-plan` orients in 1 hop (running the mechanical map check and reading bucket ① sources + `"one thing at a time"` + `"never confirmed live"` reminders in the plan header), aligns with `Key Entities & Rules`, **Hard Boundaries** (`Boundaries Preserved`), **Assumed acceptance checks** (for vague REQs), and lopsided **Test Mix** warnings, checks the 4-Point Foundation Check + `## Review Focus` (`1–5` domain/input edge cases + `Riskiest Step & Early Signal`), **plans** acceptance tests first for logic/data requirements, takes a hidden **before snapshot** on `Approve`, observes/records failing tests (`refs/flow/tests-red/*`) before writing code (flagging post-code test edits `"⚠ Test changed after code"`), builds in thin verified slices, lets you run an **In-Cycle Live-Tweak Loop** (`<= 2` already-touched files, no risk zone/Front Door/data-structure change), displays a **Change Table** + auto-runs embedded **Mode 3** on risk-zone diffs + `"Done means…"` evidence, and closes out with a 3-option green-only **working checkpoint** (protected by the local save guard) and `[x]` living-spec sync.

#### Copy-Paste: Build the Next Vertical Slice or Feature Update (`/flow-plan`)
```text
/flow-plan Implement the next unchecked slice (or [feature/change]) from docs/specs/, reusing existing Shared Front Doors in docs/PROJECT_MAP.md and keeping explicit state unions and local verification green.
```

### Habit A: 4 Everyday Prompts While Describing a Feature
Adding even one or two of these plain-English sentences to a feature prompt prevents most hidden bugs:
- **Halfway Exit**: *"If someone hits Back, refreshes, or closes the app halfway through, save a draft (or discard it cleanly)."*
- **Clumsy Taps & Slow Networks**: *"Don't let double-clicking Save create duplicates or send a message twice if the connection hiccups."*
- **Permissions**: *"Only Admins and Editors can edit or delete this; Viewers are read-only."*
- **Shared Front Doors**: *"Use our central theme/UI components and existing [Notifications / Database / Formatter] Front Door—don't build a separate one here."*

### Habit B: Built-In Checkpoints, Save Guard & Safe Experiments *(No Git Jargon Required)*
- **Before Snapshots & Working Checkpoints**: Every `/flow-plan` `Approve` and `/flow-debug` `Apply fix` silently saves a hidden **before snapshot** (`refs/flow/before/*`) so `"Revert & stop"` or saying `revert` restores **only** agent-touched files safely. At green close-out, one click builds, runs the save guard, saves a **working checkpoint** of only change-table files, and checks off `[x]`.
- **Local Save Guard (`scripts/save-guard.sh`)**: Automatically runs **map freshness → cheat scan (`scripts/check-cheat.sh`) → lint → type check → tests** fail-fast on every working checkpoint so broken code or shortcuts cannot sneak in silently (never bypassed by the agent with `--no-verify` or `FLOW_ALLOW_CHEAT=1`; human-only `FLOW_ALLOW_CHEAT=1` never bypasses secrets).
- **Safe Experiments (`"Try it safely first"`)**: For risky feasibility spikes, `/flow-research-resolve` takes a snapshot (`refs/flow/experiment/<id>`), allows up to **3 in-place attempts**, saves findings to `*-resolution.md`, and undoes all experiment edits cleanly on **`Save findings & undo experiment`**—never merging rough spikes directly.

### Habit C: Real-World Seam Verification (`/flow-qa` Mode 1 + Old-Data Fixtures)
Unit tests prove isolated logic works, but prototype-and-iterate apps break most often at the **seams**:
- **Live Checklist QA (`/flow-qa` Mode 1)**: Walks live user journeys step-by-step against your specs using the 3-tier Test Oracle, strict **production hard-block & DB-binding verification**, synthetic `QA_SYNTH_*` test data (skipping the preview card on read-only runs), human checkpoints (e.g., OAuth/2FA), `/flow-debug`-ready failure reports, and `"Save lesson?"` capture (`docs/lessons.md`) on failed journeys.
- **Frozen Old-Version Fixtures (`test/fixtures/`)**: Keep 1–2 sample backup exports or older DB documents from an earlier version in `test/fixtures/` so every schema/model change proves backward compatibility automatically.

#### Copy-Paste: Live Seam Verification (`/flow-qa` Mode 1)
```text
/flow-qa Run Mode 1 (Live Checklist QA) on our newly built journeys using synthetic QA_SYNTH_* test data against local/emulator targets only. Verify UI flows, console/network logs, and DB state, and surface any failures with redacted /flow-debug hand-off blocks.
```

### Habit D: Fast Bug Fixes, Lessons Loop, Deep Traces & Live-App Hotfixes
- **Routine localized bugs (`<= 2` production files, non-Front-Door, non-risk-zone)**: Use **`/flow-debug`** for Anchor-First triage, Front-Door bypass & small-and-safe checks, a compact 4-line Diagnosis Card (`Apply fix` saves a before snapshot), Prove-It + lint/boundary + cheat scan, scoped `Revert & stop` on Attempt 2 failure, Change Table + auto risk-zone Mode 3, and `"Save lesson?"` (`docs/lessons.md`) for escaped bugs (or a 1-line `"say *save lesson*"` tip for same-session bugs; 2nd matching cause suggests `"say *add rule*"`).
- **Complex bugs, Shared Front Doors, risk zones, or feasibility spikes (`3+` files)**: Use **`/flow-research-resolve`** to trace current code ("As-Is" Mermaid flow + `file:line` evidence), compare 2–3 options, or run a 3-attempt undoable **`"Try it safely first"`** experiment before planning via `/flow-plan`.
- **Live-app bug path (`REL-REQ-10`)**: When `/flow-debug` sees a live-app bug, it gives a host rollback tip, protects dirty work with a before snapshot, asks `"Is this still what's live?"` against `live-*` (or `ready-*`) tags, fixes on `hotfix/<YYYYMMDD-HHMM>` from the confirmed live commit, cherry-picks back to the working branch, and flags any saved lesson as `liveUsers: true`.
- **Pivot Memory**: Whenever an iteration **intentionally changes behavior** away from your original spec, check off or update that `REQ-*` line during `/flow-plan` close-out (or run `/flow-spec-check` Mode 2 after a sprint) so future chats don't fight your past self.

#### Copy-Paste: Fast Bug Triage (`/flow-debug`)
```text
/flow-debug [Paste exact error message, failing test, or screen/symptom here]. Diagnose read-only first and give me the 4-line Diagnosis Card before editing code.
```

#### Copy-Paste: Deep Code Trace & Option Comparison (`/flow-research-resolve`)
```text
/flow-research-resolve Trace how [feature / screen / bug] works in code right now (read-only first), verify exact installed SDK/package versions if relevant, and compare 2–3 clean options before we plan changes.
```

### The 5-Minute "Module Lock-In" Habit
Right when you finish tinkering with a screen and think, *"Yes, I like how this works—ready for the next feature,"* pause for 5 minutes and run this prompt **before** starting the next feature:

#### Copy-Paste: 5-Minute Module Lock-In Prompt (`/flow-refactor-audit` Mode 1)
```text
/flow-refactor-audit Run in Module Lock-In mode (read-only first) on the feature/screen we just built.
Check for:
- Competing boolean flags or stuck/dead-end states
- Double-tap, Back-button, slow-network, or listener-leak bugs
- Any bypassed Front Doors (raw colors, duplicate modals, raw database/API calls, or inconsistent business rules)
- Updating docs/PROJECT_MAP.md (Screen IDs + Shared Front Doors) and adding focused characterization tests

Show me what you found in plain English before changing any code.
```

---

## Stage 3 — Periodic Pit-Stops, E2E/Visual QA & Drift Control (Every ~4–5 Features or After a Big Pivot)

### Warning Signs It's Time for a Pit-Stop
- Fixing a small bug in one place unexpectedly breaks something elsewhere.
- You notice duplicate records, stuck loading spinners, or buttons acting differently across screens.
- You've made several rapid pivots and aren't 100% sure every spec requirement is actually built cleanly.
- Antigravity starts taking noticeably longer to inspect or edit one huge file, or `docs/PROJECT_MAP.md` has stale paths.

#### Copy-Paste: Spec-vs-Code Drift & Floor Check Prompt (`/flow-spec-check` Mode 2)
```text
/flow-spec-check Run Mode 2 (Spec-vs-Code Drift & Floor Check, read-only first) across docs/specs/ against our current code and tests.
Run the Map-vs-File-Tree Integrity Check on docs/PROJECT_MAP.md, split Real Gaps vs. Intentional Evolution across REQ-*/NFR-*, and report any Floor Guard or Boundary-Rule Erosion shortcuts (lint suppressions, disabled boundary rules, ignorePatterns tampering, skipped tests, TODO stubs) so I can decide whether to update the spec or queue gaps to /flow-plan.
```

#### Copy-Paste: Periodic Pit-Stop Refactor Prompt (`/flow-refactor-audit` Mode 2)
```text
/flow-refactor-audit Run a Pit-Stop Audit (read-only first) across the features and commits we've added recently.
Focus on implicit state machines, async/listener races, data & security rule parity, shared Front Door bypasses, and oversized files.
Present your plain-English findings report before making any edits.
```

#### Copy-Paste: Repeatable E2E Suite or Visual/Accessibility/CWV Smoke Sweep (`/flow-qa` Modes 2 & 3)
```text
/flow-qa Run Mode 2 (Repeatable E2E Suite) and/or Mode 3 (Visual, axe Accessibility & LCP/CLS Performance Sweep across 1280x800 desktop and 390x844 mobile SCR-xxx screens) using synthetic QA_SYNTH_* data against local/emulator targets only.
```

*(Tips: After a Pit-Stop refactor that moves or splits files, run **`/flow-project-map`** Mode 3 to run the repo's map check, verify the local save guard is active, prune ghost paths, regenerate `docs/BACKLOG.md` in `①`–`⑥` safety-first order, segment large maps into `docs/maps/<domain>.md`, and enforce `GEMINI.md <= ~120` / `docs/PROJECT_MAP.md <= ~200` lines. For a single risky diff like auth, rules, payments, or migrations, run **`/flow-spec-check`** Mode 3 [Doubt Diff] or **`/flow-security-audit`** Mode 2 [Targeted Red-Team].)*

---

## Stage 4 — Pre-Launch Security, Deep Overhaul, Release Check & Day-2 Operations

Before launching a major version, opening an app to real users, or graduating a prototype into daily production use, run these complementary final gates:

#### Copy-Paste: Pre-Launch Red-Team Security Audit Prompt (`/flow-security-audit` Mode 3)
```text
/flow-security-audit Run Mode 3 (Full Pre-Launch Red-Team Audit, read-only first, local/emulator checks only) across the codebase, auth/roles, APIs / backend endpoints, database/storage security rules, secrets, outdated packages/licences, and dependencies.
Give me the plain-English exploit report grouped by severity so I can approve fixes and Prove-It negative security tests.
```

#### Copy-Paste: Full Deep-Overhaul Audit Prompt (`/flow-refactor-audit` Mode 3)
```text
/flow-refactor-audit Run a full Deep-Overhaul Audit (read-only first) across the entire codebase, including frontend, backend/services, database schemas/security rules, shared code, release config, and GEMINI.md / docs/PROJECT_MAP.md.
Give me the full plain-English report grouped by P0–P3 priority so I can choose what we fix now vs. accept for later.
```

After resolving P0/P1 findings, run **`/flow-qa` Mode 4 (`"Release check"` / `"ready to deploy"`)** to verify a clean working tree, run the 6-item release checklist (plus first-go-live sweeps, outdated-package/licence check, and PII-scrubbed error-reporting tip), generate/update **`docs/RUNBOOK.md`**, and tag the commit locally as **`ready-YYYY-MM-DD`** (say **`"it's live"`** after deploying to tag **`live-YYYY-MM-DD`** and append **`docs/CHANGELOG.md`**).

#### Copy-Paste: Release Check Prompt (`/flow-qa` Mode 4)
```text
/flow-qa Run Mode 4 (Release Check, local-only inspection on a clean working tree) before deploying.
Walk the 6-item release checklist (marking each item checked by tool vs. confirmed by you), generate or update docs/RUNBOOK.md, run first-go-live sweeps if this is our initial launch, draft plain-language change notes, and place a local ready-* tag. (After I deploy, I will say "it's live" to tag live-* and update docs/CHANGELOG.md.)
```

### Prototype → Production Graduation Checklist *(Day-2 Ops & Mode 4 Release Check)*
Once an app moves past prototype into real use, `/flow-qa` Mode 4 verifies a clean working tree against these **6 release items** (marking each **checked by tool** vs. **confirmed by you** in **`docs/CHANGELOG.md`**) and keeps **`docs/RUNBOOK.md`** current:
- [ ] **1. Live-Site Settings Exist**: Live config key names verified locally (values never printed) and dev/prod targets kept strictly separate.
- [ ] **2. Database Security Rules & Indexes Deployed**: Firestore/Storage rules and composite indexes confirmed deployed to the target project.
- [ ] **3. Pre-Migration Data Backup**: Exact steps to snapshot/export live data confirmed before running any schema or data migration.
- [ ] **4. Repeatable Deploy Steps (`docs/RUNBOOK.md`)**: Ordered deploy sequence written down (`tests & linter` → `DB rules & indexes` → `backend/APIs` → `build & deploy client` → `5-min smoke test & "it's live"`).
- [ ] **5. No Test Data or Debug Switches**: Zero `QA_SYNTH_*` records and no dev-only `DebugScreenId` overlays or debug flags exposed in production.
- [ ] **6. Rollback Steps (`docs/RUNBOOK.md`)**: Ordered rollback instructions written down alongside PII-scrubbed error reporting (free tier or host logs; paid plans require explicit yes).

### How Decisions, Lessons & Safety Restore Points Are Tracked
- **Decision Memory & Lessons**: `/flow-refactor-audit` logs accepted trade-offs in `docs/audit-history.md`, `/flow-security-audit` logs deferred risks in `docs/security-history.md`, `/flow-plan` persists open **Prototype Shortcuts** in target spec **Section 7**, `/flow-project-map` Mode 3 regenerates **`docs/BACKLOG.md`** (`①`–`⑥`), and escaped bugs / failed QA / fixed security bugs append 1-line lessons to **`docs/lessons.md`** (suggesting a rule after 2 matching causes).
- **Restore Points**: Everyday cycles use hidden before snapshots (`refs/flow/before/*`) + local working checkpoints; `/flow-refactor-audit` and `/flow-security-audit` keep visible `pre-refactor-*` / `pre-security-*` tags, and `/flow-qa` Mode 4 tracks local `ready-*` / `live-*` release tags (never pushed).
  1. **List your saved audit or release tags**:
     ```text
     git tag -l "pre-*" "ready-*" "live-*"
     ```
  2. **Restore safely with Antigravity** *(avoids accidental data loss)*:
     ```text
     Say "revert" to undo agent-touched files back to the latest before snapshot, or restore cleanly to tag pre-refactor-YYYYMMDD after checking git status.
     ```

---

## Session Hygiene & Prompt-Caching Tips

- **Warm vs. Fresh Chats**: Stay in a warm chat for direct follow-up tweaks in the same files; run `/compact` at clean cycle handoffs (after exporting a spec, finishing a `/flow-plan` cycle, or between audit phases), or start a fresh chat referencing `@docs/specs/<slug>-requirements.md`.
- **Right-Size Effort**: Evaluate the next step via `plugins/flow-plan/skills/flow-plan/references/model-routing.md` at clean chat handoffs—Light (`Gemini 4 Hydrogen` / `Neon Low`) for 1–2 file fixes, Standard (`Neon Medium–High` / `Orchestrator (Neon)`) for 3–10 file slices, Deep (`Carbon High–XHigh` / `Orchestrator (Carbon)`) for Risk Zones or security/refactor audits, and `/swarm` for 4+ parallel streams (never switch models mid-chat).
- **Targeted References**: Point to exact files with `@file` (or rely on `docs/PROJECT_MAP.md`) instead of letting the agent scan directories blindly.
- **Toggle Stack Plugins Between Chats**: Enable/disable stack-specific plugins and MCP servers *between* conversations—never mid-chat—so your prompt cache prefix stays warm.

---

## Quick Slash-Command Cheat Sheet

| Command | When to Reach for It |
| :--- | :--- |
| **`/flow-project-map`** | Starting a new project (**Mode 1: Scaffold**), onboarding an existing repo (**Mode 2: Scan**), or running deterministic map checks, save-guard audit, pruning & regenerating `docs/BACKLOG.md` (**Mode 3: Health Check**; recipes in `mechanical-checks.md`). |
| **`/flow-discuss-design`** | Turning an idea or rough notes into `Now / Next / Later` slices, once-per-project languages/regions check, **Anti-Goals**, **Hard Boundaries**, optional visual mockups & `Key Entities & Rules` in `docs/specs/*-requirements.md`. |
| **`/flow-spec-check`** | Right after design (**Mode 1: Goldfish**), during/after building (**Mode 2: Drift, File-Tree Map, Cheat Scan & Boundary Erosion**), or before merging risky code (**Mode 3: Doubt Diff**, standalone or auto-embedded); backed by `AGENTS.md` + `test-quality.md`, `receiving-code-review.md`, & `reliability-loop.md`. |
| **`/flow-plan`** | Default iterative **"Plan & Build a Cycle"** workflow—bucket ① + one-thing-at-a-time header, canonical Slice #0 Phase 0 (`day-0-greenfield.md` + save guard), tests-first (`tests-red`), before snapshots, change table + auto risk-zone Mode 3, `"Done means…"` evidence, in-cycle tweaks, and green-only working-checkpoint + `[x]` spec sync. |
| **`/flow-debug`** | Fast-start bug triage (`<= 2` prod files, non-Front-Door, non-risk-zone) with Anchor-First reads, 4-line Diagnosis Card, before snapshot + scoped `Revert & stop`, change table + auto risk-zone Mode 3, escaped-bug `docs/lessons.md` cards, and `hotfix/*` live-app fixes. |
| **`/flow-research-resolve`** | Tracing how existing code works right now ("As-Is" Mermaid flow), resolving 3+ file/Front-Door bugs, comparing 2–3 fix options, or running a 3-attempt undoable **`"Try it safely first"`** experiment (`refs/flow/experiment/*`). |
| **`/flow-qa`** | Automated QA & release checks against non-prod/local targets: **Mode 1 (Live Checklist)**, **Mode 2 (E2E Suite)**, **Mode 3 (Visual, `axe` Accessibility & LCP/CLS Sweep)**, or **Mode 4 (Release Check: `ready-*`/`live-*` tags, `RUNBOOK.md`, `CHANGELOG.md`)**, plus failed-journey lessons. |
| **`/flow-refactor-audit`** | Right after prototyping a feature (**Mode 1: Module Lock-In**), every ~4–5 features (**Mode 2: Pit-Stop**), or before launch (**Mode 3: Deep Overhaul**), keeping visible `pre-*` tags, brownfield **Scoped Ratchet** & deterministic map audits. |
| **`/flow-security-audit`** | Sensitive new designs (**Mode 1: Design Threat Model**), auth/API/rules changes (**Mode 2: Targeted Red-Team**), or before launch (**Mode 3: Full Pre-Launch Red-Team** incl. outdated-package/licence check), plus fixed-vuln `docs/lessons.md` capture. |
| **`/plan`** *(built-in)* | Ad-hoc, non-feature housekeeping (dependency bumps, CI tweaks, folder cleanup) outside `/flow-plan`. |
| **`/grill-me`** *(built-in)* | When you want Antigravity to interview you interactively to resolve tough design decisions. |
| **`/boost`** *(built-in)* | Deep multi-perspective thinking and extra-rigorous verification for tricky architecture or hard bugs. |
| **`/compact`** *(built-in)* | When a chat session gets long and you want to summarize context at a milestone to keep responses fast and sharp. |
