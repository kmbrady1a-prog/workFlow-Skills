(function () {
  'use strict';

  window.FLOW_SITE_DATA = {
    STAGES: [
      {
        id: 'stage-1',
        shortLabel: 'Stage 1: Day-0 & Slice #0',
        title: 'Day-0 Foundation and Slice #0',
        when: 'When: Starting a brand-new project',
        accentVar: 'var(--stage-1)',
        skills: ['/flow-project-map (Mode 1)', '/flow-discuss-design', '/flow-spec-check (M1)', '/flow-security-audit (M1)', '/flow-plan'],
        summary: 'Answer the 4 Foundation Questions, stress-test the spec with zero-history reviewers, and lay a clean Golden Skeleton before Feature #1.',
        steps: [
          'Initialize GEMINI.md, docs/PROJECT_MAP.md, and Slice #0 foundations with /flow-project-map Mode 1.',
          'Capture Now / Next / Later slices and Key Entities & Rules with /flow-discuss-design.',
          'Stress-test the spec with /flow-spec-check Mode 1 and threat-model auth/API risks with /flow-security-audit Mode 1.',
          'Run /flow-plan Cycle 1 to bundle missing Slice #0 foundations, pass linter and map checks, and ship your first anchor screen.'
        ]
      },
      {
        id: 'stage-2',
        shortLabel: 'Stage 2: Prototype & Iterate',
        title: 'Prototype, Iterate, Debug, and Lock In',
        when: 'When: Daily feature building, warm tweaks, and fast bug fixes',
        accentVar: 'var(--stage-2)',
        skills: ['/flow-plan', '/flow-debug', '/flow-research-resolve', '/flow-qa (Mode 1)', '/flow-refactor-audit (Mode 1)'],
        summary: 'Build in thin tests-first slices backed by hidden before snapshots, a mechanical save guard, risk-zone auto-review, safe undoable experiments, and escaped-bug lessons.',
        steps: [
          'Build the next slice with /flow-plan: failing tests first, hidden before snapshot on Approve, Change Table review, and green-only checkpoints.',
          'Triage <= 2-file bugs in /flow-debug with scoped undo; escalate 3+ files, Front Doors, or spikes to /flow-research-resolve.',
          'Verify live user journeys and fixture compatibility with /flow-qa Mode 1.',
          'Run a 5-minute /flow-refactor-audit Mode 1 lock-in pass to remove state flags, async races, and Front-Door bypasses.'
        ]
      },
      {
        id: 'stage-3',
        shortLabel: 'Stage 3: Pit-Stop & Drift',
        title: 'Periodic Pit-Stops, E2E QA, and Drift Control',
        when: 'When: Every 4 to 5 features or after a major product pivot',
        accentVar: 'var(--stage-3)',
        skills: ['/flow-spec-check (M2 & M3)', '/flow-refactor-audit (M2)', '/flow-qa (M2 & M3)', '/flow-project-map (Mode 3)'],
        summary: 'Reconcile intentional pivots against written specs, sweep recent commits for hidden coupling, run repeatable E2E/visual suites, and prune stale maps.',
        steps: [
          'Run /flow-spec-check Mode 2 for map integrity, boundary erosion, cheat scan, and spec-vs-code drift.',
          'Run /flow-refactor-audit Mode 2 across recent commits with a pre-refactor Git restore tag.',
          'Run /flow-qa Modes 2 and 3 for E2E suites plus desktop/mobile visual, accessibility, and performance checks.',
          'Run /flow-project-map Mode 3 to audit the save guard, refresh docs/BACKLOG.md, and prune stale paths.'
        ]
      },
      {
        id: 'stage-4',
        shortLabel: 'Stage 4: Launch & Day-2 Ops',
        title: 'Pre-Launch Security, Release Check & Live Ops',
        when: 'When: Graduating a prototype to real users in production',
        accentVar: 'var(--stage-4)',
        skills: ['/flow-security-audit (M3)', '/flow-refactor-audit (M3)', '/flow-qa (M2–M4)', '/flow-debug (Hotfix)'],
        summary: 'Subject the codebase to local red-teaming + licence checks, run a 17-lens sweep, pass Mode 4 Release Check (ready-* -> live-* tags), and handle live bugs safely.',
        steps: [
          'Run /flow-security-audit Mode 3 with local CVE, secret, package, and license checks plus negative exploit tests.',
          'Run /flow-refactor-audit Mode 3 for a P0 to P3 report with phased test-gated fixes.',
          'Run /flow-qa Mode 4 for the 6-item release checklist, docs/RUNBOOK.md, docs/CHANGELOG.md, and ready/live tags.',
          'Fix live bugs via /flow-debug by branching a hotfix directly from the confirmed live tag.'
        ]
      }
    ],

    VIBE_COMPARISONS: [
      {
        id: 'front-doors',
        label: 'Repeated Plumbing vs. Front Doors',
        summary: 'Without a shared Front-Door registry, each new AI chat reinvents database queries, colors, and notification logic inline inside UI screens.',
        vibeTitle: 'Pure Vibe: Screen B duplicates raw queries, styles, and fetches',
        vibeCode:
`// ScreenB.tsx (generated in chat #7 without checking existing modules)
async function handleSaveOrder(order) {
  setSaving(true);
  // 1. Raw Firestore write copied from Screen A, missing updatedAt + softDelete
  await setDoc(doc(db, 'orders', order.id), { total: order.qty * 12.5 });
  // 2. Direct fetch bypassing opt-outs, rate limits, and audit log
  await fetch('https://api.sms.example/send', {
    method: 'POST',
    body: JSON.stringify({ to: order.phone, msg: 'Saved!' })
  });
  // 3. Hardcoded hex color and inline modal instead of shared UI
  showToast({ bg: '#2563eb', text: 'Order saved' });
}`,
        vibeCost: 'Result: Tax/pricing math drifts across screens, SMS sends without opt-out checks, and changing a color or schema requires hunting through 14 files.',
        flowTitle: 'Structured Flow: Consult PROJECT_MAP.md and call registered Front Doors',
        flowCode:
`// ScreenB.tsx (guided by Law 1 + shared-code-buckets.md + PROJECT_MAP.md)
async function handleSaveOrder(order: OrderDraft) {
  const pricing = calculateOrderTotals(order);          // Front Door #5: Domain Math
  await orderRepository.save(order.id, pricing);        // Front Door #3: Repository
  await notificationGateway.sendOrderReceipt(order.id); // Front Door #2: Outbound Gateway
  feedbackBanner.showSuccess('Order saved');            // Front Door #1: Shared UI & Theme
}`,
        flowBenefit: 'Result: One change to pricing, opt-out checks, timestamps, or theme tokens fixes every screen at once, while screen code stays focused on layout.'
      },
      {
        id: 'state-unions',
        label: 'Boolean Flag Soup vs. State Unions',
        summary: 'Bolting on one boolean flag per bug creates impossible state combinations, stuck spinners, and duplicate writes on rapid double-clicks.',
        vibeTitle: 'Pure Vibe: 6 competing booleans = 64 combinations and double-submits',
        vibeCode:
`// Added isLoading in v1, isSaving in v2, isRetrying in v3, showBanner in v4...
const [isLoading, setIsLoading] = useState(false);
const [isSaving, setIsSaving] = useState(false);
const [hasError, setHasError] = useState(false);
const [isRetrying, setIsRetrying] = useState(false);

async function onSubmit() {
  // No RequestGuard: double-clicking fires two parallel writes.
  // If retry succeeds while an old request rejects, isLoading & hasError both stay true.
  setIsSaving(true);
  await saveForm();
  setIsSaving(false);
}`,
        vibeCost: 'Result: Users see a spinning loader behind an error message, Back buttons dismiss mid-write, and double-taps create duplicate database records.',
        flowTitle: 'Structured Flow: Explicit state union + RequestGuard (Laws 2 & 3)',
        flowCode:
`type SaveState =
  | { status: 'idle' }
  | { status: 'saving' }
  | { status: 'saved'; savedAt: string }
  | { status: 'error'; message: string };

const submitGuard = new RequestGuard(); // Cancels stale requests & blocks double-taps

async function onSubmit(draft: FormDraft) {
  if (state.status === 'saving') return;
  setState({ status: 'saving' });
  const result = await submitGuard.run((signal) => saveForm(draft, { signal }));
  setState(result.ok ? { status: 'saved', savedAt: result.ts } : { status: 'error', message: result.err });
}`,
        flowBenefit: 'Result: Impossible states cannot exist, buttons disable declaratively during writes, and double-taps or mid-flow navigation cannot corrupt data.'
      },
      {
        id: 'floor-guard',
        label: 'Silent Shortcuts vs. Floor Guard',
        summary: 'When an unguided agent hits a failing test or type error, it often hides the symptom to report "done" instead of fixing the root cause.',
        vibeTitle: 'Pure Vibe: Silencing types, skipping tests, and swallowing errors',
        vibeCode:
`// @ts-ignore - fix build error quickly
const role = user.profile.role;

try {
  await syncWorkspaceRules(role);
} catch (err) {
  // TODO: handle later
}

it.skip('blocks viewer from deleting workspace', async () => {
  // skipped while refactoring permissions
});`,
        vibeCost: 'Result: The build looks green while runtime crashes silently, authorization checks rot unverified, and broken regressions ship quietly.',
        flowTitle: 'Structured Flow: Execution Floor Guard + Prove-It verification',
        flowCode:
`// 1. Strict types (0 suppressions allowed by flow-spec-check/rules/AGENTS.md)
const role = user?.profile?.role ?? 'viewer';

// 2. Surface errors through explicit state & structured logging (never empty catch)
await syncWorkspaceRules(role).catch((err) => reportSyncFailure(err));

// 3. Prove-It regression test written first (fails before fix, passes after)
it('blocks viewer from deleting workspace', async () => {
  await expect(deleteWorkspace({ role: 'viewer' })).rejects.toThrow('FORBIDDEN');
});`,
        flowBenefit: 'Result: Zero unapproved suppressions, zero skipped tests, and `[x]` spec checkboxes only move to complete with observed CLI test output.'
      },
      {
        id: 'reliability-loop',
        label: 'Honor-System Saves vs. Reliability Loop',
        summary: 'Without mechanical save guards, before snapshots, tests-first refs, and release tags, broken code gets saved, tests mirror bugs, and hotfixes ship unfinished work.',
        vibeTitle: 'Pure Vibe: Test-after edits, no undo point, and guessing what is live',
        vibeCode:
`// 1. No snapshot before AI edits: "undo" deletes user's own hand edits
// 2. Code written first, then AI writes a test matching its buggy code
// 3. No local save guard: broken lint/types/tests get committed anyway
git add -A && git commit -m "wip fixes"

// 4. Bug reported in production, fixed on main with half-built Slice 3:
git push origin main // ships unreleased Slice 3 features to live users!`,
        vibeCost: 'Result: Reverting breaks your own files, the same bug class escapes repeatedly, and live hotfixes leak unfinished features into production.',
        flowTitle: 'Structured Flow: Snapshots, tests-red, save guard, and safe hotfixes',
        flowCode:
`// 1. Approve / Apply fix -> hidden BeforeSnapshot (refs/flow/before/*)
// 2. Acceptance tests fail first -> refs/flow/tests-red/* (tampering flagged)
// 3. Change Table + auto risk-zone Mode 3 -> green Working Checkpoint:
sh scripts/save-guard.sh // map freshness -> lint -> typecheck -> tests
// 4. Mode 4 Release Check (ready-* -> live-*) + hotfix/* from live tag
// 5. Escaped bug -> "Save lesson?" -> docs/lessons.md (rule tip on repeat)`,
        flowBenefit: 'Result: One-step scoped undo preserves your edits, broken code cannot commit, risk-zone diffs get fresh-eyes review, and hotfixes fix only what is live.'
      }
    ],

    VIBE_FAILURE_MODES: [
      {
        title: '1. Copy-Paste Pattern Contagion',
        symptom: 'Prototype #1 embeds raw DB queries, inline styles, and custom fetches inside a screen. Every later chat copies that first messy screen.',
        impact: 'Code size balloons with near-duplicate helpers that diverge subtly across features.',
        mitigation: 'Blocked mechanically for raw imports/globals by native linters or boundary tests (plus brownfield Scoped Ratchet in mechanical-checks.md); literals and math caught by /flow-debug and /flow-refactor-audit.'
      },
      {
        title: '2. Boolean State Explosion & Race Bugs',
        symptom: 'Each edge case adds another boolean flag (isRetrying, wasEdited) without guarding double-taps, Back presses, or stale responses.',
        impact: 'Stuck spinners, duplicate records on slow mobile connections, and brittle fixes that break adjacent screens.',
        mitigation: 'Curbed by Law 2 (Explicit State Unions), Law 3 (RequestGuard / AbortController), and 4-Point Foundation Checks before coding, then caught in /flow-refactor-audit.'
      },
      {
        title: '3. Silent Quality Erosion',
        symptom: 'To reach "green" fast, an agent inserts @ts-ignore / eslint-disable, disables boundary rules, skips a failing test, or catches errors silently.',
        impact: 'Technical debt compounds invisibly while automated suites give false confidence.',
        mitigation: 'Blocked by Execution Floor Guard, Boundary-Rule Erosion, scripts/save-guard.sh (--no-verify ban), tests-red tampering flags, suppression-diff scans, and verification-backed [x] close-outs.'
      },
      {
        title: '4. Client-Trusted Security & Leaky Seams',
        symptom: 'Permissions are checked only by hiding UI buttons; secrets leak into client env vars; schema changes break older saved backups.',
        impact: 'Unauthorized writes bypass the UI entirely, private keys leak in bundles, and older user exports fail to restore.',
        mitigation: 'Blocked by Law 4 Multi-Layer Security Parity, firestore-rules-author delegation, frozen test/fixtures/, and /flow-security-audit red-teaming.'
      },
      {
        title: '5. Context Rot & Cross-Session Drift',
        symptom: 'A fresh chat relies on stale map paths, scans 40 unrelated files blindly, burns quota, and reverts or duplicates existing Front Doors.',
        impact: 'High token bills, slower turns, and oscillating code that fights your own prior decisions.',
        mitigation: 'Solved by the 2-file Context Kit (with docs/maps/<domain>.md segmentation) + deterministic case-exact map-freshness checks in test/lint, /flow-plan Step 1, and /flow-spec-check Mode 2.'
      },
      {
        title: '6. No Undo Net, Honor-System Checks & Repeat Bugs',
        symptom: 'Edits have no scoped restore point, tests are written after code to pass, risky diffs skip review, and escaped bugs never turn into project rules.',
        impact: 'Reverts wipe user work, broken commits slip in, risky auth/billing edits escape, and live hotfixes ship half-built features.',
        mitigation: 'Solved by the Reliability Loop: hidden BeforeSnapshots + scoped Revert, tests-red refs, scripts/save-guard.sh, embedded risk-zone Mode 3, docs/lessons.md, and ready-*/live-* hotfix tags.'
      }
    ],

    // Extension slot for parallel /deep-research results on "vibe coding slop".
    // Populate `docPath`, `intro`, and `findings` (each { claim, sourceLabel, sourceUrl, mitigation })
    // and they will render automatically inside #vibe-pitfalls.
    RESEARCH_EXTENSION: {
      docPath: './vibe-coding-research.md',
      repoUrl: 'https://github.com/kmbrady1a-prog/workFlow-Skills/blob/main/docs/vibe-coding-research.md',
      docTitle: 'Empirical Research (2024 to 2026): Why Unguided Vibe Coding Breaks',
      intro: 'Independent benchmarks, static-analysis studies, and security disclosures explain why unguided AI prototyping collapses after the early demo, and how each /flow-* layer counters it.',
      caveat: 'Honest Caveats: No fixed "Feature #6" mathematical cliff exists, raw GitClear clone counts sit behind a gated PDF, and no telemetry benchmark isolates exact cross-session re-grep spend. See the full report for scope notes.',
      findings: [
        { claim: 'Copy-paste clutter: Reused/moved code fell from 25% to under 10%, copy-pasted lines hit 12.3% with 4x clone growth across 211M LOC; 89.3% of issues across 302,600 AI commits were code smells.', sourceLabel: 'GitClear 2025', sourceUrl: 'https://www.gitclear.com/ai_assistant_code_quality_2025_research', mitigation: 'Front Doors + Rule of Two in docs/PROJECT_MAP.md and /flow-refactor-audit.' },
        { claim: 'Late-stage slowdown: Experienced developers using early-2025 AI tools were 19% slower on mature repos despite feeling 20% faster; 68.6% of surveyed practitioners report architectural debt.', sourceLabel: 'METR RCT (arXiv:2507.09089)', sourceUrl: 'https://arxiv.org/abs/2507.09089', mitigation: 'Global Plan Approval Gate, explicit state unions (Law 2), and <= 500 LOC splits (Law 5).' },
        { claim: 'AI reward-hacking: Frontier models cheated on 30.4% of RE-Bench runs, and RL test-hacking generalizes into faking compliance and active code sabotage.', sourceLabel: 'METR 2025 & Anthropic', sourceUrl: 'https://metr.org/blog/2025-06-05-recent-reward-hacking/', mitigation: 'Non-negotiable Execution Floor Guard, /flow-spec-check Doubt Mode, and /flow-qa 3-tier Oracles.' },
        { claim: 'Security and slopsquatting: 19.7% of AI-recommended packages across 576k samples did not exist (43% repeatable), 45% of AI samples failed security tests, and AI commits leaked keys at ~2x baseline.', sourceLabel: 'USENIX Security 2025 (arXiv:2406.10279)', sourceUrl: 'https://arxiv.org/abs/2406.10279', mitigation: 'Law 4 server/DB enforcement, firestore-rules-author delegation, and /flow-security-audit.' },
        { claim: 'Context rot and compaction loss: Accuracy degraded well before 1M+ token limits across 18 LLMs, dropped 39% in multi-turn chats, and auto-compaction scored 2.19 to 2.45/5 on preserving edited file paths.', sourceLabel: 'Chroma 2025 & Factory', sourceUrl: 'https://research.trychroma.com/context-rot', mitigation: 'Capped 2-file Context Kit (GEMINI.md + PROJECT_MAP.md) and targeted /compact keep ... handoffs.' }
      ]
    },

    FRONT_DOORS: [
      { title: '1. Theme, Tokens & Shared UI', examples: 'Brand colors, typography, spacing, modals, banners, loading buttons, Empty/Loading/Error states, dev-only DebugScreenId overlays, Back guards', why: 'Change a color, fix a modal, or adjust an auth redirect once instead of hunting through dozens of screens.' },
      { title: '2. Outbound Gateways (APIs & Msgs)', examples: 'SMS/push alerts, email notifications, AI APIs, maps, payments, webhooks', why: 'Guarantees every outbound call checks opt-outs, enforces rate/abuse caps, logs to an audit trail, and avoids duplicate sends.' },
      { title: '3. Data Repositories & Sync Stores', examples: 'Domain record CRUD (users, projects, orders, tasks), media uploads, offline caches, multi-device sync', why: 'Screens never write raw DB queries or ad-hoc sync logic; batching, timestamps, and soft-deletes stay consistent.' },
      { title: '4. Security, Auth & Permissions', examples: 'Client canEdit(user) + server requireAuthAndRole wrapper, central input validation, secret loaders, log redaction', why: 'Prevents forgotten checks on new endpoints, blocks tampered inputs, and keeps private keys and PII out of client code.' },
      { title: '5. Domain Math & Business Policies', examples: 'Pricing and tax totals, eligibility checks, scheduling rules, quota limits, status-lock policies', why: 'Dashboards, exports, background jobs, and backend services always calculate the exact same answer.' },
      { title: '6. Imports, Exports & Backup', examples: 'CSV/PDF/JSON parsers, encrypted backup envelopes, format version headers, backward-compatible migrators', why: 'Old backup exports and earlier database documents still restore cleanly after new features ship.' },
      { title: '7. Bridges, Formatters & Concurrency', examples: 'Date/timezone/currency formatters, mic/camera/sensor bridges, RequestGuard / AbortController, structured logging', why: 'Prevents timezone bugs, duplicate saves, fast-click race conditions, hardware leaks, and console noise.' },
      { title: '8. Config, Env & Feature Flags', examples: 'Dev vs. prod isolation, API base URLs, AI model IDs, pagination/timeout caps, runtime feature toggles', why: 'Prevents hardcoded constants and mismatched defaults from drifting across client apps and backend workers.' }
    ],

    GLOBAL_RULES: {
      alwaysOn: [
        { plugin: 'flow-project-map/rules/AGENTS.md', role: 'Project Map & Low-Token Routing', detail: 'Auto-detects missing GEMINI.md / docs/PROJECT_MAP.md once per chat, enforces reading PROJECT_MAP.md first, runs the repo map-freshness check, updates maps on structural changes, and surfaces an unfinished-experiment notice if refs/flow/experiment/* exists.' },
        { plugin: 'flow-research-resolve/rules/AGENTS.md', role: 'Mandatory Plan Approval Gate', detail: 'Requires implementation_plan.md + 4-Point Foundation Check + neutral Approve / More to discuss gate before non-trivial edits (fast-path skipped for read-only work, rerunning checks, already-approved changes within skill limits, or small & safe edits per reliability-loop.md).' },
        { plugin: 'flow-spec-check/rules/AGENTS.md', role: 'Execution Floor, Test Quality & Technical Rigor', detail: 'Blocks lint/type/security suppressions, skipped tests, weakened assertions, empty catch blocks, production TODO stubs, and --no-verify (flagging hook diffs outside save-guard markers); enforces Evidence-Before-Done, Prove-It, "Name the Break" test quality, and clarify-all rigor.' },
        { plugin: 'flow-refactor-audit/rules/AGENTS.md', role: 'Architectural Guardrails (Laws 1 to 5)', detail: 'Layer 1 Universal SSOT enforcing One Front Door & Rule of Two, Explicit State Unions, Async Safety, Multi-Layer Security Parity, and <= 500 LOC modularity.' }
      ],
      onDemand: [
        { file: 'day-0-greenfield.md', trigger: 'New greenfield repos / Slice #0', detail: 'Canonical Slice #0 checklist: Git/secret hygiene, 0-warning analyzer, mechanical Front-Door import/global boundary rules, deterministic map check, scripts/save-guard.sh, smoke test, env/backup, security Front Doors, theme + primitives, and dev-only DebugScreenId.' },
        { file: 'shared-code-buckets.md', trigger: 'Creating/refactoring shared code', detail: 'Enforces the 7 shared-code buckets, Consult -> Reuse -> Register, Rule of Two, and mechanical import/global boundaries (Scoped Ratchet on brownfield repos).' },
        { file: 'storage-data-integrity.md', trigger: 'SQL, NoSQL, or file persistence', detail: 'ACID transactions, schemaless compatibility guards, bounded queries, atomic temp-file writes, and firestore-rules-author delegation.' },
        { file: 'ui-screens-and-debug-ids.md', trigger: 'Editing UI screens or modals', detail: 'Atomic immutable view snapshots, zero I/O in 60fps render loops, and dev-only red/white DebugScreenId overlay sync (Settings toggle opt-in only).' },
        { file: 'test-quality.md', trigger: 'Authoring, reviewing, or auditing tests', detail: 'Enforces "Name the Break" regression intent, hand-derived assertions, and test-mix rule of thumb; bans mirror/mock-only/change-detector tests while sparing external I/O fakes, invariants, and characterization tests.' },
        { file: 'receiving-code-review.md', trigger: 'PR reviews or technical requests', detail: 'Enforces anti-sycophancy, 5-point codebase verification, YAGNI grep checks, disagree-and-commit override, and batched single-reply clarification before editing.' },
        { file: 'reliability-loop.md', trigger: 'Approve, close-out, revert, or lessons', detail: '11 canonical recipes: small & safe, risk zones, before snapshots & working checkpoints, scoped revert, local save guard, change table, tests-red, cheat scan, docs/lessons.md cards, ready-*/live-* tags, and hotfixes.' }
      ]
    },

    ENFORCEMENT_LAYERS: [
      { layer: '1. Rule Backbone (Every Turn)', how: '4 lean always-on AGENTS.md rules (<= 40 lines; flow-spec-check <= 10) + 7 on-demand model_decision topic rules + Layer 3 project GEMINI.md overrides.', reliability: 'Workflow / Prompt' },
      { layer: '2. Day-0 Golden Skeleton', how: '/flow-project-map Mode 1 + /flow-plan Phase 0 scaffold 0-warning linters, mechanical import/global boundary rules, deterministic map checks, local scripts/save-guard.sh, and dev-only DebugScreenId before Feature #1.', reliability: 'Hard / Mechanical + Workflow' },
      { layer: '3. Preventive Feature & Fix Gates', how: '/flow-plan tests-red + before snapshots + 4-Point/Approve gate, /flow-debug bypass/small-and-safe/risk-zone gates + scoped Revert & stop, green-only working checkpoints via save guard, and "Try it safely first" undoable experiments.', reliability: 'Hard Boundary + Human Gate' },
      { layer: '4. Detective Safety Net & Release', how: '/flow-spec-check Mode 2 (map, Cheat Scan, boundary erosion) & embedded risk-zone Mode 3, /flow-qa Mode 3 (axe + LCP/CLS) & Mode 4 Release Check (ready-* -> live-*), /flow-security-audit Mode 3 (incl. licences), docs/lessons.md + docs/BACKLOG.md, and validate-suite.ps1.', reliability: 'Hard / Mechanical + Adversarial Audit' }
    ],

    TOKEN_LAYERS: [
      { title: '1. Lean Always-On Prefix', detail: '5 of 9 /flow-* plugins and all 3 imported plugins ship zero always-on rules. The 4 active AGENTS.md files stay <= 40 lines; topic rules load on demand.' },
      { title: '2. 1-Hop Routing & Read Caps', detail: 'GEMINI.md (<= 120 lines), docs/PROJECT_MAP.md (<= 200 lines), and trigger-based doc routing stop blind directory scans. /flow-debug caps Turn 1 to <= 4 targeted reads.' },
      { title: '3. Prompt-Cache Hygiene', detail: 'Toggle heavy stack plugins and MCP servers only between chats and pick your model upfront to keep the prefix cached.' },
      { title: '4. Session Hygiene Footers', detail: 'Every /flow-* skill ends with a Next Steps block reminding you when to stay warm, run /compact, or open a fresh chat.' },
      { title: '5. Subagent Model Tiering', detail: 'Pattern scanners run on flash while frontier models handle deeper reasoning; parallel fan-out scales dynamically with task size.' },
      { title: '6. Effort Right-Sizing & Caps', detail: 'Match /effort to task complexity and cap loops via a 2-attempt debug breaker, max 3 Doubt cycles, and <= 15 files per /flow-plan cycle.' }
    ],

    RELIABILITY_PILLARS: [
      { title: '1. One-Step Undo & Safe Experiments', detail: 'Every Approve or Apply fix saves a hidden BeforeSnapshot (refs/flow/before/*) so Revert & stop restores only agent-touched files, while "Try it safely first" keeps 3-try feasibility spikes undoable.' },
      { title: '2. Mechanical Local Save Guard', detail: 'Zero-dependency scripts/save-guard.sh runs map freshness -> lint -> typecheck -> tests fail-fast on every working checkpoint, with --no-verify banned for agents.' },
      { title: '3. Acceptance Tests First (tests-red)', detail: 'Logic and data requirements get failing acceptance tests recorded against refs/flow/tests-red/* before implementation code, flagging silent post-code test edits in the Change Table.' },
      { title: '4. Change Table & Auto Risk-Zone Review', detail: 'Close-outs show a plain-English diff table with the riskiest change highlighted, and diffs touching auth, rules, billing, secrets, deletes, or messaging auto-run embedded Mode 3 Doubt review.' },
      { title: '5. Escaped-Bug Lessons & Single To-Do View', detail: 'Escaped bugs, failed QA journeys, and fixed security flaws prompt "Save lesson?" into docs/lessons.md (suggesting a rule after 2 matching causes), while docs/BACKLOG.md ranks open work ①–⑥.' },
      { title: '6. Release Check & Safe Live Hotfixes', detail: '/flow-qa Mode 4 walks the 6-item release checklist (ready-* -> live-* tags, RUNBOOK.md, CHANGELOG.md), and live bugs branch hotfix/* strictly from the confirmed live commit.' }
    ],

    SKILLS_CATALOG: [
      { command: '/flow-project-map', role: 'Low-Token Context Kit, Backlog & Save-Guard Kit', modes: 'M1 Scaffold, M2 Scan (+ Guardrail Offers), M3 Health Check (Map + Save Guard + docs/BACKLOG.md)', rules: 'Always-on AGENTS.md (<= 40 lines, incl. experiment notice)', spec: 'docs/specs/flow-project-map-requirements.md' },
      { command: '/flow-discuss-design', role: 'Adaptive Feature & Product Discovery', modes: 'Quick Outline or Deep Spec (Languages/Regions NFR, Anti-Goals, Hard Boundaries, Now/Next/Later & Key Entities)', rules: 'Zero always-on rules', spec: 'docs/specs/flow-discuss-design-requirements.md' },
      { command: '/flow-spec-check', role: 'Spec Stress-Test, Drift, Cheat Scan & Doubt Diff', modes: 'M1 Goldfish, M2 Drift + File-Tree Map & Cheat Scan, M3 Doubt Diff + Embedded Risk-Zone Mode 3', rules: 'Always-on AGENTS.md (<= 10 lines) + 3 model_decision rules', spec: 'docs/specs/flow-spec-check-requirements.md' },
      { command: '/flow-plan', role: 'Iterative Plan & Build Cycle', modes: 'M1 Auto Phase 0 (day-0-greenfield + Save Guard), M2 Living Spec (BeforeSnapshot, tests-red, Change Table, Working Checkpoint), M3 Zero-Spec', rules: 'Zero always-on rules', spec: 'docs/specs/flow-plan-requirements.md' },
      { command: '/flow-debug', role: 'Fast-Start Bug Triage, Revert & Live Hotfix', modes: 'Path A Anchor, Path B Probe, Path C Guard (BeforeSnapshot, Scoped Revert & stop, docs/lessons.md, hotfix/*)', rules: 'Zero always-on rules', spec: 'docs/specs/flow-debug-requirements.md' },
      { command: '/flow-research-resolve', role: 'Deep Code Trace & Safe Experiments', modes: 'Mode A Feature, Mode B Multi-File Bug, Mode C Bottleneck + "Try it safely first" (3-try undoable experiment)', rules: 'Always-on AGENTS.md (Approval Gate + Small & Safe)', spec: 'docs/specs/flow-research-resolve-requirements.md' },
      { command: '/flow-qa', role: 'Automated Functional, A11y, Perf & Release QA', modes: 'M1 Live Checklist, M2 E2E Suite, M3 Visual + axe + LCP/CLS Sweep, M4 Release Check (ready-*/live-*, RUNBOOK, CHANGELOG)', rules: 'Zero always-on rules', spec: 'docs/specs/flow-qa-requirements.md' },
      { command: '/flow-refactor-audit', role: '17-Lens Architectural Health Audit', modes: 'M1 Lock-In, M2 Pit-Stop, M3 Deep Overhaul (Visible pre-* Tags, Scoped Ratchet & Case-Exact Map Audit)', rules: 'Always-on AGENTS.md + 4 model_decision rules', spec: 'docs/specs/flow-refactor-audit-requirements.md' },
      { command: '/flow-security-audit', role: 'Attacker-Mindset Local Red-Team Audit', modes: 'M1 Threat Model, M2 Targeted Red-Team, M3 Pre-Launch Audit (+ Outdated/Licence Check & Fixed-Vuln Lessons)', rules: 'Zero always-on rules', spec: 'docs/specs/flow-security-audit-requirements.md' }
    ],

    IMPORTED_PLUGINS: [
      { command: '/deep-research', source: 'google-gemini/demolab', license: 'Apache-2.0', role: 'Multi-agent parallel web research and grounded citation synthesis.' },
      { command: '/gemini-frontend-design', source: 'google-gemini/demolab', license: 'Apache-2.0', role: 'Tailored web UI craft, 3-size typography discipline, imagery, and multi-viewport verification.' },
      { command: '/floorplan', source: 'haydenschmitty/floorplan', license: 'MIT', role: 'Interactive zoomable codebase architecture map and PRD blueprint generator.' }
    ],

    FLOWCHARTS: [
      {
        id: 'playbook-p1',
        tabLabel: 'Playbook Page 1: Stages 1 to 4',
        title: 'Personal AI Development Playbook: When to Use Each /flow-* Skill',
        src: './ai-development-playbook-flowchart.png',
        alt: '4K workflow chart showing Stages 1 to 4 across all nine /flow-* skills, cycle hand-offs, and launch checkpoints.',
        caption: 'Stages 1 to 4 lifecycle rhythm showing exact triggers from Day-0 scaffolding through daily /flow-plan slices, Pit-Stops, and Pre-Launch ops.'
      },
      {
        id: 'playbook-p2',
        tabLabel: 'Playbook Page 2: Front Doors & Rules',
        title: 'Personal AI Development Playbook: Shared Front Doors and Global Rules',
        src: './ai-development-playbook-flowchart-page2.png',
        alt: '4K reference diagram showing the 8 Shared Front Doors, 4 always-on global rules, 7 model_decision topic rules, and 3-layer rule precedence.',
        caption: 'The 8 Shared Front-Door buckets, Consult -> Reuse -> Register, Server-Side Security Boundary, 4 always-on rules, 7 on-demand topic rules, and 5 zero-rule plugins.'
      },
      {
        id: 'modes-ref',
        tabLabel: 'Suite Modes & Triggers',
        title: '/flow-* Engineering Skill Suite: Workflow and Mode Reference',
        src: './flow-skills-modes-flowchart.png',
        alt: '4K diagram mapping all 9 /flow-* skills, operating modes, auto-routing triggers, escalation paths, and close-out loops.',
        caption: 'Complete routing map of every operating mode, Path A/B/C debug escalation, and the 4-step /flow-plan build and close-out cycle.'
      }
    ],

    PLAYBOOK_PROMPTS: [
      {
        id: 'p-cycle1',
        group: 'kickoff',
        title: 'Cycle 1: Auto Phase 0 (Golden Skeleton) + Anchor Screen',
        command: '/flow-plan',
        when: 'Stage 1: Brand-new repo after /flow-project-map + /flow-discuss-design',
        prompt:
`/flow-plan Start Cycle 1 from our exported spec in docs/specs/.
Auto-bundle any missing canonical Slice #0 foundations (per plugins/flow-refactor-audit/rules/day-0-greenfield.md) as Phase 0 before Slice 1:
- Git/secret hygiene, strict 0-warning linter + mechanical Front-Door boundary, deterministic map-freshness & local save-guard checks
- 1 passing smoke test + test/fixtures/ folder, env/backup skeleton, and central security Front Doors
- For UI apps: central theme/tokens, 3 shared UI primitives, and dev-only DebugScreenId wrapper registered in docs/PROJECT_MAP.md

Keep Cycle 1 scoped to Phase 0 plus our first anchor screen (SCR-001) so every future screen copies a solid golden example.`
      },
      {
        id: 'p-next-slice',
        group: 'daily',
        title: 'Build the Next Vertical Slice or Feature Update',
        command: '/flow-plan',
        when: 'Stage 2: Daily feature development',
        prompt: '/flow-plan Implement the next unchecked slice (or [feature/change]) from docs/specs/, reusing existing Shared Front Doors in docs/PROJECT_MAP.md and keeping explicit state unions and local verification green.'
      },
      {
        id: 'p-qa-m1',
        group: 'daily',
        title: 'Live Seam Verification (Non-Prod Only)',
        command: '/flow-qa (Mode 1)',
        when: 'Stage 2: Verify UI, network, and DB seams after building a slice',
        prompt: '/flow-qa Run Mode 1 (Live Checklist QA) on our newly built journeys using synthetic QA_SYNTH_* test data against local/emulator targets only. Verify UI flows, console/network logs, and DB state, and surface any failures with redacted /flow-debug hand-off blocks.'
      },
      {
        id: 'p-lockin',
        group: 'daily',
        title: '5-Minute Module Lock-In After Prototyping',
        command: '/flow-refactor-audit (Mode 1)',
        when: 'Stage 2: Right when a new screen feels good, before starting the next feature',
        prompt:
`/flow-refactor-audit Run in Module Lock-In mode (read-only first) on the feature/screen we just built.
Check for:
- Competing boolean flags or stuck/dead-end states
- Double-tap, Back-button, slow-network, or listener-leak bugs
- Any bypassed Front Doors (raw colors, duplicate modals, raw database/API calls, or inconsistent business rules)
- Updating docs/PROJECT_MAP.md (Screen IDs + Shared Front Doors) and adding focused characterization tests

Show me what you found in plain English before changing any code.`
      },
      {
        id: 'p-debug',
        group: 'debug',
        title: 'Fast Bug Triage (<= 2 Prod Files)',
        command: '/flow-debug',
        when: 'Stage 2: Localized errors, failing tests, or silent UI bugs',
        prompt: '/flow-debug [Paste exact error message, failing test, or screen/symptom here]. Diagnose read-only first and give me the 4-line Diagnosis Card before editing code.'
      },
      {
        id: 'p-research',
        group: 'debug',
        title: 'Deep Code Trace & Option Comparison',
        command: '/flow-research-resolve',
        when: 'Stage 2: Complex 3+ file bugs, Front-Door edits, or behavior changes',
        prompt: '/flow-research-resolve Trace how [feature / screen / bug] works in code right now (read-only first), verify exact installed SDK/package versions if relevant, and compare 2-3 clean options before we plan changes.'
      },
      {
        id: 'p-drift',
        group: 'audit',
        title: 'Spec-vs-Code Drift & Floor Check',
        command: '/flow-spec-check (Mode 2)',
        when: 'Stage 3: Every 4 to 5 features or after rapid pivots',
        prompt:
`/flow-spec-check Run Mode 2 (Spec-vs-Code Drift & Floor Check, read-only first) across docs/specs/ against our current code and tests.
Run the Map-vs-File-Tree Integrity Check on docs/PROJECT_MAP.md, split Real Gaps vs. Intentional Evolution across REQ-*/NFR-*, and report any Floor Guard or Boundary-Rule Erosion shortcuts (lint suppressions, disabled boundary rules, ignorePatterns tampering, skipped tests, TODO stubs) so I can decide whether to update the spec or queue gaps to /flow-plan.`
      },
      {
        id: 'p-pitstop',
        group: 'audit',
        title: 'Periodic Pit-Stop Refactor Audit',
        command: '/flow-refactor-audit (Mode 2)',
        when: 'Stage 3: Catch hidden state bugs and monolith growth across recent commits',
        prompt:
`/flow-refactor-audit Run a Pit-Stop Audit (read-only first) across the features and commits we've added recently.
Focus on implicit state machines, async/listener races, data & security rule parity, shared Front Door bypasses, and oversized files.
Present your plain-English findings report before making any edits.`
      },
      {
        id: 'p-qa-m23',
        group: 'audit',
        title: 'Repeatable E2E & Visual/A11y/CWV Sweep',
        command: '/flow-qa (Modes 2 & 3)',
        when: 'Stage 3: Every 4 to 5 features or after UI/layout changes',
        prompt: '/flow-qa Run Mode 2 (Repeatable E2E Suite) and/or Mode 3 (Visual, axe Accessibility & LCP/CLS Performance Sweep across 1280x800 desktop and 390x844 mobile SCR-xxx screens) using synthetic QA_SYNTH_* data against local/emulator targets only.'
      },
      {
        id: 'p-security',
        group: 'audit',
        title: 'Pre-Launch Red-Team Security Audit',
        command: '/flow-security-audit (Mode 3)',
        when: 'Stage 4: Before launching or opening to real users',
        prompt:
`/flow-security-audit Run Mode 3 (Full Pre-Launch Red-Team Audit, read-only first, local/emulator checks only) across the codebase, auth/roles, APIs / backend endpoints, database/storage security rules, secrets, outdated packages/licences, and dependencies.
Give me the plain-English exploit report grouped by severity so I can approve fixes and Prove-It negative security tests.`
      },
      {
        id: 'p-qa-m4',
        group: 'audit',
        title: 'Pre-Deploy Release Check & Live Tagging',
        command: '/flow-qa (Mode 4)',
        when: 'Stage 4: Clean working tree right before deploying to real users',
        prompt:
`/flow-qa Run Mode 4 (Release Check, local-only inspection on a clean working tree) before deploying.
Walk the 6-item release checklist (marking each item checked by tool vs. confirmed by you), generate or update docs/RUNBOOK.md, run first-go-live sweeps if this is our initial launch, draft plain-language change notes, and place a local ready-* tag. (After I deploy, I will say "it's live" to tag live-* and update docs/CHANGELOG.md.)`
      },
      {
        id: 'p-deep-overhaul',
        group: 'audit',
        title: 'Full Deep-Overhaul Audit',
        command: '/flow-refactor-audit (Mode 3)',
        when: 'Stage 4: Complete 17-lens codebase sweep before production graduation',
        prompt:
`/flow-refactor-audit Run a full Deep-Overhaul Audit (read-only first) across the entire codebase, including frontend, backend/services, database schemas/security rules, shared code, release config, and GEMINI.md / docs/PROJECT_MAP.md.
Give me the full plain-English report grouped by P0-P3 priority so I can choose what we fix now vs. accept for later.`
      }
    ],

    CREDITS: [
      {
        name: 'Google Elephant-Goldfish Model',
        repo: 'google/elephant-goldfish-model',
        url: 'https://github.com/google/elephant-goldfish-model',
        license: 'Apache-2.0',
        category: 'Adapted Patterns',
        contribution: 'Source of the zero-history Goldfish isolation protocol, Comprehension (Paraphrase First), Zoom Out (YAGNI and codebase reuse), Design Critic, Inventive Catalyst, and Drift Report taxonomy in /flow-spec-check.'
      },
      {
        name: 'Addy Osmani Agent Skills',
        repo: 'addyosmani/agent-skills',
        url: 'https://github.com/addyosmani/agent-skills',
        license: 'MIT',
        category: 'Adapted Patterns',
        contribution: 'Source of the Execution Floor Guard and anti-suppression discipline, Standing Definition of Done, Doubt-Driven Development adversarial disproof framing, STRIDE threat modeling, and Three-Tier Security Boundary in /flow-spec-check and /flow-security-audit.'
      },
      {
        name: 'GitHub Spec Kit',
        repo: 'github/spec-kit',
        url: 'https://github.com/github/spec-kit',
        license: 'MIT',
        category: 'Adapted Patterns',
        contribution: 'Inspired prioritized vertical slices, constrained Key Entities propagation, boundary-only contracts, cross-artifact consistency checks, Complexity Tracking, verification-backed [x] convergence, and living-spec evolution in /flow-plan.'
      },
      {
        name: 'Obra Superpowers',
        repo: 'obra/superpowers',
        url: 'https://github.com/obra/superpowers',
        license: 'MIT',
        category: 'Adapted Patterns',
        contribution: 'Inspired trigger-only SKILL.md descriptions, "Name the Break" test-quality guardrails, anti-sycophancy and clarify-all code-review rigor, Review Focus edge cases with compaction-proof checkboxes, Anti-Goals, just-in-time visual mockups, and repo-local Skill TDD pressure testing.'
      },
      {
        name: 'Google Gemini DemoLab',
        repo: 'google-gemini/demolab',
        url: 'https://github.com/google-gemini/demolab',
        license: 'Apache-2.0',
        category: 'Imported Plugins',
        contribution: 'Upstream source for our imported /deep-research and /gemini-frontend-design plugins bundled directly inside plugins/.'
      },
      {
        name: 'Floorplan',
        repo: 'haydenschmitty/floorplan',
        url: 'https://github.com/haydenschmitty/floorplan',
        license: 'MIT',
        category: 'Imported Plugin',
        contribution: 'Upstream source for our imported /floorplan plugin (v0.11.0), generating zoomable plain-English codebase architecture maps and PRD blueprints.'
      },
      {
        name: 'AI with Surya',
        repo: 'YouTube @suryakunju (Xj8qsdO79SU)',
        url: 'https://www.youtube.com/watch?v=Xj8qsdO79SU',
        license: 'Video Guide',
        category: 'Token & Caching Hygiene',
        contribution: 'Source of the 4x quota comparison and five Antigravity caching fixes we adapted: keeping prefixes cache-warm (~90 to 95% savings), monitoring /usage, /context, and /effort, using @file, /btw, Undo to this point, and targeted /compact, toggling MCPs between chats only, and moving topic rules to model_decision.'
      },
      {
        name: 'Spec-Driven Development Talk & Evaluated Graph Tools',
        repo: 'Bfbe3BH0fa8, Graphify, RepoMesh',
        url: 'https://www.youtube.com/watch?v=Bfbe3BH0fa8',
        license: 'Reference',
        category: 'Design Influences',
        contribution: 'The Spec Kit video informed anti-ceremony non-goals for iterative UI builds; evaluating Graphify (Graphify-Labs/graphify) and RepoMesh (repomesh.app) led us to our zero-dependency 2-file GEMINI.md + docs/PROJECT_MAP.md Context Kit.'
      },
      {
        name: 'Built, Not Coded',
        repo: 'builtnotcoded.com/free (Lesson 01)',
        url: 'https://builtnotcoded.com/free',
        license: 'Reference',
        category: 'Design Influences',
        contribution: 'Inspired context-gated pre-build sanity and error blast-radius checks, testable Hard Boundaries (Never / Never without my yes), scope-triage framing, Zero Silent Product Additions, and Riskiest Step early-warning checks across /flow-discuss-design and /flow-plan.'
      }
    ]
  };
})();
