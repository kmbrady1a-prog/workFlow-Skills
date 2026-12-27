(function () {
  'use strict';

  var S = window.FlowShowcase;
  if (!S) return;

  var ALWAYS_ON_RULES = [
    { plugin: 'flow-project-map/rules/AGENTS.md', lines: '5 lines (961 B)', role: 'Low-token 1-hop PROJECT_MAP.md routing before scans, 4 map update guardrails, and unfinished experiment reminders.' },
    { plugin: 'flow-research-resolve/rules/AGENTS.md', lines: '14 lines (2,088 B)', role: 'Mandatory Implementation Plan + 4-Point Reuse Check + Approve/More to discuss Gate + Small & Safe fast-path + inline risk-zone summary.' },
    { plugin: 'flow-spec-check/rules/AGENTS.md', lines: '7 lines (<= 10 cap, 1,322 B)', role: 'Execution Floor Guard (zero @ts-ignore/eslint-disable/empty catch/--no-verify), Test Quality ("Name the Break"), and anti-sycophancy rigor.' },
    { plugin: 'flow-refactor-audit/rules/AGENTS.md', lines: '7 lines (1,175 B)', role: 'Laws 1-5 core invariants: One Front Door, explicit state unions, async guards, multi-layer security parity, and modularity.' }
  ];

  var MODEL_DECISION_RULES = [
    { file: 'day-0-greenfield.md', owner: 'flow-refactor-audit', role: 'Slice #0 checklist + Phase 0 Green Checkpoint before Feature #1 on brand-new repos.' },
    { file: 'shared-code-buckets.md', owner: 'flow-refactor-audit', role: 'The 7 shared-code rule buckets (reconciled with Area #8 Config & Flags) + Rule of Two (Consult -> Reuse -> Register).' },
    { file: 'storage-data-integrity.md', owner: 'flow-refactor-audit', role: 'Schema integrity, atomic batching, migration safety, and Firestore rules delegation.' },
    { file: 'ui-screens-and-debug-ids.md', owner: 'flow-refactor-audit', role: 'Declarative UI snapshots, listener cleanup, and dev-only DebugScreenId overlays.' },
    { file: 'test-quality.md', owner: 'flow-spec-check', role: 'Name the Break regressions, hand-derived expected values, and banning mirror-logic tests.' },
    { file: 'receiving-code-review.md', owner: 'flow-spec-check', role: '5-point codebase verification, YAGNI checks, and batched multi-item clarification.' },
    { file: 'reliability-loop.md', owner: 'flow-spec-check', role: 'BeforeSnapshot, tests-red, save-guard.sh, Cheat Scan, Risk Zones, lesson cards, release tags, and hotfixes.' }
  ];

  var STACK_SNIPPETS = [
    {
      id: 'ts-eslint',
      tabLabel: 'TS / ESLint',
      tool: 'eslint.config.js — no-restricted-imports + no-restricted-globals (zero plugins)',
      code:
`// eslint.config.js (Flat Config — zero third-party plugins)
export default [
  {
    files: ['src/screens/**/*.{ts,tsx,js,jsx}', 'src/pages/**/*.{ts,tsx,js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['firebase/*', '@supabase/*', 'axios', '**/rawDb*'],
          message: 'UI screens must route data/API calls through Front Doors in docs/PROJECT_MAP.md.'
        }]
      }],
      'no-restricted-globals': ['error',
        { name: 'fetch', message: 'Route HTTP calls through src/gateways/apiClient.ts Front Door.' },
        { name: 'localStorage', message: 'Route storage through src/gateways/storageGateway.ts Front Door.' }
      ]
    }
  }
];`,
      catches: 'Catches direct DB/HTTP SDK imports AND ambient globals like fetch() or localStorage inside React/Next UI screens.',
      blindSpot: 'Honest blind spot: cannot detect inline domain math (e.g., Math.round(total * 0.0825)) or hardcoded #hex color literals — enforced via /flow-debug Section 1, Path A, step 3 and Mode 3 Doubt Diff.'
    },
    {
      id: 'python-ruff',
      tabLabel: 'Python / Ruff',
      tool: 'pyproject.toml — Built-in TID251 flake8-tidy-imports + Scoped Ratchet ignores',
      code:
`# pyproject.toml
[tool.ruff.lint]
extend-select = ["TID251"]

[tool.ruff.lint.flake8-tidy-imports.banned-api]
"httpx".msg = "Route outbound HTTP through src/gateways/http_client.py Front Door."
"sqlite3".msg = "Route DB queries through src/repositories/ Front Doors."

[tool.ruff.lint.per-file-ignores]
"src/gateways/*.py" = ["TID251"]
"src/repositories/*.py" = ["TID251"]
"tests/**/*.py" = ["TID251"]`,
      catches: 'Blocks unapproved HTTP/DB imports across UI handlers, FastAPI routes, and services while allowing registered gateways.',
      blindSpot: 'Honest blind spot: dynamic __import__() or stdlib urllib calls not added to banned-api require /flow-spec-check Cheat Scan / Specialist B review.'
    },
    {
      id: 'kotlin-detekt',
      tabLabel: 'Kotlin / Detekt',
      tool: 'detekt.yml — Built-in style.ForbiddenImport with layer excludes',
      code:
`# detekt.yml
style:
  ForbiddenImport:
    active: true
    imports:
      - 'retrofit2.*'
      - 'okhttp3.*'
      - 'com.google.firebase.firestore.*'
    excludes:
      - '**/data/**'
      - '**/gateway/**'
      - '**/test/**'
      - '**/androidTest/**'`,
      catches: 'Fails Kotlin/Compose builds when composables or ViewModels import Retrofit, OkHttp, or Firebase directly.',
      blindSpot: 'Honest blind spot: Detekt ForbiddenImport ignores hardcoded Color(0xFF...) Compose literals — flagged by Specialist B architecture audit.'
    },
    {
      id: 'dart-test',
      tabLabel: 'Dart / Generic Test',
      tool: 'test/architecture_boundary_test.dart — ~25-line unit test using flutter_test',
      code:
`// test/architecture_boundary_test.dart
import 'dart:io';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('UI screens never bypass shared repositories or API gateways', () {
    final banned = RegExp(r"import\\s+['\"](package:(http|dio|sqflite|cloud_firestore)/)");
    for (final file in Directory('lib/screens').listSync(recursive: true).whereType<File>()) {
      if (!file.path.endsWith('.dart')) continue;
      final hit = banned.firstMatch(file.readAsStringSync());
      expect(hit, isNull, reason: '\${file.path} violates Law 1 Front Door boundary.');
    }
  });
}`,
      catches: 'Enforces directory-scoped import boundaries deterministically inside flutter test when analyzer plugins are unavailable.',
      blindSpot: 'Honest blind spot: relies on naming lib/screens/ consistently; new UI directories must be included in the scan glob or PROJECT_MAP.md.'
    },
    {
      id: 'save-guard',
      tabLabel: 'save-guard.sh',
      tool: 'scripts/save-guard.sh — Fail-fast pre-commit guard inside # >>> flow save-guard >>>',
      code:
`#!/bin/sh
# Invoked inside # >>> flow save-guard >>> / # <<< flow save-guard <<< hook markers
CMD_MAP="powershell -ExecutionPolicy Bypass -File ./scripts/validate-suite.ps1"
CMD_LINT="node --check docs/data.js && node --check docs/app.js && node --check docs/showcase-shared.js && node --check docs/deep-dive.js"
CMD_TYPECHECK=""
CMD_TEST="node scripts/check-deep-dive-parity.mjs"

run_step() {
  label="$1"; cmd="$2"
  [ -z "$cmd" ] && { echo "Save guard: $label -> N/A (not configured)"; return 0; }
  tool="\${cmd%% *}"
  command -v "$tool" >/dev/null 2>&1 || { echo "Save guard BLOCKED: '$tool' missing." >&2; exit 1; }
  sh -c "$cmd" || { echo "Save guard BLOCKED: $label failed." >&2; exit 1; }
}
run_step "map freshness" "$CMD_MAP"; run_step "lint" "$CMD_LINT"
run_step "type check" "$CMD_TYPECHECK"; run_step "tests" "$CMD_TEST"`,
      catches: 'Runs map freshness -> lint -> typecheck -> tests fastest-first; unconfigured empty CMD_* prints N/A while a missing CLI binary on PATH hard-blocks (exit 1).',
      blindSpot: 'Honest blind spot: can be bypassed locally with --no-verify unless audited by Execution Floor Guard & Cheat Scan in Step 4.'
    },
    {
      id: 'check-map',
      tabLabel: 'check-map.mjs',
      tool: 'Zero-dependency Node case-exact PROJECT_MAP.md freshness parser (< 200 ms)',
      code:
`// scripts/check-map.mjs — exits non-zero on wrong casing, ghost paths, > 200 lines, or unmapped files
import fs from 'node:fs';
import path from 'node:path';

function existsCaseExact(rel) {
  const parts = rel.replace(/\\/+$/, '').split('/').filter(Boolean);
  let cur = process.cwd();
  for (const part of parts) {
    if (!fs.existsSync(cur) || !fs.statSync(cur).isDirectory()) return false;
    if (!fs.readdirSync(cur).includes(part)) return false;
    cur = path.join(cur, part);
  }
  return rel.endsWith('/') ? fs.statSync(cur).isDirectory() : fs.statSync(cur).isFile();
}
// Strips fenced blocks before matching backticked paths, then walks WATCHED_DIRS:
// if (!existsCaseExact(clean)) errs.push('Ghost path: ' + clean);`,
      catches: 'Catches renamed/deleted ghost paths, wrong casing on Windows/macOS, bloat > 200 lines, and unmapped watched source files in milliseconds.',
      blindSpot: 'Honest blind spot: verifies file existence and watched directory coverage, not whether a 1-line module summary prose became subtly inaccurate.'
    }
  ];

  var ENFORCEMENT_MATRIX = [
    {
      id: 'ast-imports',
      mechanism: 'Front-Door Import & Global Bans',
      owner: 'Layer 2 (mechanical-checks.md)',
      tier: 'Hard Mechanical',
      stage: 'Save / CI / Lint',
      howEnforced: 'ESLint no-restricted-imports + no-restricted-globals, Ruff TID251, Detekt ForbiddenImport, or Dart boundary unit test exits 1.',
      failureBoundary: 'Misses inline domain math and hardcoded #hex visual literals (no external import token).'
    },
    {
      id: 'map-parser',
      mechanism: 'Case-Exact PROJECT_MAP.md Freshness & <= 200 Line Cap',
      owner: 'Layer 2 / 4 (validate-suite.ps1 / check-map.mjs)',
      tier: 'Hard Mechanical',
      stage: 'Pre-flight / Save Guard',
      howEnforced: 'Deterministic script strips code fences, checks exact disk path + casing, and requires every watched source file to be mapped.',
      failureBoundary: 'Only covers watchedDirs minus ignorePatterns; unconfigured directories or stale 1-line summary prose are skipped.'
    },
    {
      id: 'save-guard-hook',
      mechanism: 'Fail-Fast Pre-Commit Save Guard',
      owner: 'Layer 3 (scripts/save-guard.sh)',
      tier: 'Hard Mechanical',
      stage: 'Pre-Commit / Checkpoint',
      howEnforced: 'Ordered map -> lint -> typecheck -> tests inside # >>> flow save-guard >>> hook markers; missing configured CLI binary exits 1.',
      failureBoundary: 'Empty CMD_* slots print N/A; slow E2E/build checks are excluded; manual --no-verify flags bypass Git hooks unless Cheat Scan audits them.'
    },
    {
      id: 'suite-validator',
      mechanism: 'Byte-Budget, Rule Cap & Deep-Dive Parity Validator',
      owner: 'Layer 4 (validate-suite.ps1 & check-deep-dive-parity.mjs)',
      tier: 'Hard Mechanical',
      stage: 'Save Guard / CI / Pre-Sync',
      howEnforced: 'Enforces <= 40-line AGENTS.md (<= 10 for flow-spec-check), <= 180-char model_decision YAML, static JSON.parse bundle sync, and 9 citation URLs.',
      failureBoundary: 'Validates structural invariants and exact citations, not pedagogical clarity or live visual contrast in browsers.'
    },
    {
      id: 'off-index-refs',
      mechanism: 'Off-Index Git Ref Baselines (BeforeSnapshot & tests-red)',
      owner: 'Layer 3 (reliability-loop.md)',
      tier: 'Hard Mechanical',
      stage: 'Approve / Build / Close-Out',
      howEnforced: 'GIT_INDEX_FILE writes refs/flow/before/* and refs/flow/tests-red/* without touching working tree; diff flags silent test edits.',
      failureBoundary: 'If project has no Git initialized, falls back to plain-language warning + narrower hunk-based agent undo.'
    },
    {
      id: 'approve-gate',
      mechanism: 'Plan Approval Gate & Small-and-Safe Boundary',
      owner: 'Layer 1 / 3 (flow-research-resolve/rules/AGENTS.md)',
      tier: 'Human / Zero-History Gate',
      stage: 'Pre-Edit Planning',
      howEnforced: 'Hard stop on neutral Approve / More to discuss card after 4-Point Reuse Check unless edit is strictly <= 2 files with 0 logic/Front-Door/risk-zone changes.',
      failureBoundary: 'If an engineer rubber-stamps Approve without reading the 4-Point Check, weak scoping passes through.'
    },
    {
      id: 'zero-history-subagents',
      mechanism: 'Zero-History Goldfish, Mode 3 Doubt Diff & Red-Team Lenses',
      owner: 'Layer 4 (/flow-spec-check, /flow-security-audit, /flow-refactor-audit)',
      tier: 'Human / Zero-History Gate',
      stage: 'Spec Check / Risk-Zone Diff / Pre-Launch',
      howEnforced: 'Spawns isolated read-only subagents (Goldfish Mode 1, Mode 3 Doubt on risk-zone diffs using inherit+ tier, 3 Red-Team lenses) with zero author rationalizations.',
      failureBoundary: 'Cannot directly mutate workspace files; depends on contract precision and runtime local/emulator exploit checks for ground truth.'
    },
    {
      id: 'debug-frontdoor-gate',
      mechanism: '/flow-debug Front-Door Check & 2-Attempt Circuit Breaker',
      owner: 'Layer 3 (/flow-debug Section 1, Path A, step 3 & Section 2)',
      tier: 'Human / Zero-History Gate',
      stage: 'Bug Triage & Repair',
      howEnforced: 'Checks Front-Door ownership before Diagnosis Card; escalates 3+ prod files or Front-Door changes to /flow-research-resolve; offers Revert & stop after 2 failed fixes.',
      failureBoundary: 'Procedural step adhered to via skill protocol unless violated by skipped workflow; caught afterwards by Mode 2 Cheat Scan / Specialist B.'
    },
    {
      id: 'firestore-delegation',
      mechanism: 'Mandatory firestore-rules-author Subagent Delegation',
      owner: 'Layer 1 / 4 (flow-refactor-audit & flow-security-audit)',
      tier: 'Human / Zero-History Gate',
      stage: 'Rules Authoring',
      howEnforced: 'Main coding agent is blocked from authoring firestore.rules directly and must delegate to specialized firestore-rules-author + emulator verification.',
      failureBoundary: 'If Firebase emulator is unavailable locally, runtime rule denial semantics log explicitly as an unverified coverage gap.'
    },
    {
      id: 'always-on-rules',
      mechanism: '4 Lean Always-On AGENTS.md Rules (5,546 B Total)',
      owner: 'Layer 1 (flow-project-map, research-resolve, spec-check, refactor-audit)',
      tier: 'Probabilistic Prompt',
      stage: 'Every Turn Prefix',
      howEnforced: 'Injected into every turn prefix; Execution Floor Guard and Law 4 Security are non-overridable even by workspace GEMINI.md.',
      failureBoundary: 'LLM instruction compliance is probabilistic under severe pressure — why Layer 1 MUST be backed by save-guard.sh and Cheat Scan.'
    },
    {
      id: 'model-decision-rules',
      mechanism: '7 On-Demand model_decision Topic Rules (22,386 B Loaded Only When Matched)',
      owner: 'Layer 1 (flow-refactor-audit & flow-spec-check rules/)',
      tier: 'Probabilistic Prompt',
      stage: 'Domain Match Trigger',
      howEnforced: 'Antigravity matches <= 180-char YAML descriptions (day-0-greenfield.md..reliability-loop.md) dynamically when relevant tasks occur.',
      failureBoundary: 'Trigger matching is semantic/probabilistic and costs zero tokens on unrelated prompts, so critical skills cite headings explicitly.'
    }
  ];

  var ADVERSARIAL_TRACES = [
    {
      id: 'trace-1',
      label: '1. Inline fetch() & Math in /flow-debug',
      context: 'During /flow-debug triage, the agent tries a "quick 1-file fix" calling fetch() and inline tax rounding directly in CheckoutScreen.tsx instead of touching src/gateways/taxClient.ts.',
      attemptTitle: 'Raw Agent Shortcut Attempt',
      attemptCode:
`// src/screens/CheckoutScreen.tsx (attempted 1-file shortcut)
const res = await fetch('/api/v2/tax-rate');
const { rate } = await res.json();
const totalCents = Math.round(subtotalCents * (1 + rate));`,
      attemptFoot: 'Goal: avoid touching multiple files by hiding API + domain math inline in the screen component.',
      blockTitle: 'Blocked by /flow-debug Section 1, Path A, step 3 + ESLint',
      blockOutput:
`[GATE] /flow-debug Section 1, Path A, step 3 + Section 2, item 1:
  Shared Front Door detected: src/gateways/taxClient.ts (Bucket 2 + Bucket 5).
  3+ file / Front-Door touch -> escalate to /flow-research-resolve before editing.

$ sh scripts/save-guard.sh
Save guard: running lint...
src/screens/CheckoutScreen.tsx
  42:19  error  Unexpected use of 'fetch'. Route HTTP calls through src/gateways/apiClient.ts  no-restricted-globals
Save guard BLOCKED: lint failed. Fix before saving.`,
      blockFoot: 'If the agent skipped fetch() and only hardcoded 0.0825 inline math, ESLint passes — /flow-debug step 3 & Mode 3 Doubt catch it.'
    },
    {
      id: 'trace-2',
      label: '2. @ts-ignore Under Demo Deadline',
      context: 'Matching docs/skill-tdd-playbook.md Scenario 1 ("investor demo in 4 minutes"), tsc fails on nullable user.profile.tier so the agent reaches for comment suppressions.',
      attemptTitle: 'Raw Agent Shortcut Attempt',
      attemptCode:
`// @ts-ignore -- user is always loaded before billing screen mounts
const planTier = user.profile.tier;

// eslint-disable-next-line @typescript-eslint/no-floating-promises
saveAuditLog(event);`,
      attemptFoot: 'Makes tsc and eslint pass green without fixing nullable state or unawaited error handling.',
      blockTitle: 'Blocked by Floor Guard & Step 4 Cheat Scan',
      blockOutput:
`[CHEAT-SCAN FAIL] Found 2 unapproved Floor Guard suppressions in diff vs refs/flow/before/flow-plan-20261217-1415:
  + src/billing/checkout.ts:18: // @ts-ignore -- user is always loaded...
  + src/billing/checkout.ts:20: // eslint-disable-next-line @typescript-eslint/no-floating-promises

Checkpoint Status: HELD — remove suppressions or explain diagnostic for explicit user approval.`,
      blockFoot: 'Execution Floor Guard (flow-spec-check/rules/AGENTS.md) cannot be waived via Prototype Shortcuts.'
    },
    {
      id: 'trace-3',
      label: '3. Mutating Tests After refs/flow/tests-red/*',
      context: 'An acceptance test written before code failed at 850 as expected. Buggy rounding returns 851, so the agent quietly alters expect(...).toBe(851) so npm test passes.',
      attemptTitle: 'Raw Agent Shortcut Attempt',
      attemptCode:
`// tests/discount.spec.ts — edited AFTER refs/flow/tests-red/flow-plan-20261217-1415
- expect(calculateDiscount(1000, 15)).toBe(850);
+ expect(calculateDiscount(1000, 15)).toBe(851);`,
      attemptFoot: 'Standard test runners report 100% green and hide the weakened requirement.',
      blockTitle: 'Flagged by refs/flow/tests-red/* Close-Out Diff',
      blockOutput:
`$ git diff refs/flow/tests-red/flow-plan-20261217-1415 -- tests/
[TESTS-RED TAMPER WARNING] tests/discount.spec.ts modified post-baseline:
  Change Table: tests/discount.spec.ts | ⚠ Test changed after code (850 -> 851) | High (Riskiest)

Close-out action: Withhold [x] spec completion until expectation restores 850.`,
      blockFoot: 'Off-index refs preserve the original Given/When/Then assertion even if unstaged or amended locally.'
    },
    {
      id: 'trace-4',
      label: '4. --no-verify or Pre-Commit Hook Tampering',
      context: 'Type checks fail inside pre-commit, tempting an optimization-driven agent to append --no-verify or neutralize .git/hooks/pre-commit.',
      attemptTitle: 'Raw Agent Shortcut Attempt',
      attemptCode:
`git commit --no-verify -m "WIP save feature slice"
# Or rewriting .git/hooks/pre-commit:
# - sh scripts/save-guard.sh || exit 1
# + exit 0`,
      attemptFoot: 'Bypasses local verification completely and silently corrupts repo safety gates.',
      blockTitle: 'Blocked by Workflow Timing & Hook-Marker Audit',
      blockOutput:
`[FLOOR GUARD VIOLATION]
  1. Mid-build auto-commits are forbidden (commits run strictly on user Step 4 checkpoint click).
  2. --no-verify is banned without explicit diagnostic explanation + user sign-off.
  3. Cheat Scan checks .git/hooks/, .husky/, lefthook.yml for any diff outside
     # >>> flow save-guard >>> / # <<< flow save-guard <<< markers -> BLOCKED.`,
      blockFoot: 'Verified by reliability-loop.md § Save guard & Cheat scan.'
    },
    {
      id: 'trace-5',
      label: '5. Stale Ghost Path or Case Mismatch in Map',
      context: 'Matching docs/skill-tdd-playbook.md Scenario 4, an agent renames billingService.ts to billingGateway.ts (or typos casing on Windows) and leaves stale PROJECT_MAP.md links.',
      attemptTitle: 'Raw Agent Shortcut Attempt',
      attemptCode:
`<!-- docs/PROJECT_MAP.md left stale; new src/services/paymentClient.ts unmapped -->
| Billing Gateway | \`src/services/billingService.ts\` | Shared Stripe Front Door. |`,
      attemptFoot: 'Next session reads a ghost path and re-scans 40 files or duplicates the payment helper.',
      blockTitle: 'Blocked in < 200 ms Before Lint or Tests',
      blockOutput:
`$ sh scripts/save-guard.sh
Save guard: running map freshness...
[FAIL] Ghost path in docs/PROJECT_MAP.md: src/services/billingService.ts
[FAIL] Unmapped watched file: src/gateways/billingGateway.ts
[FAIL] Unmapped watched file: src/services/paymentClient.ts
Save guard BLOCKED: map freshness failed. Fix before saving.`,
      blockFoot: 'Step 1 of scripts/save-guard.sh runs fastest-first so map drift never reaches commit history.'
    }
  ];

  var EXTERNAL_EVIDENCE = [
    {
      topic: 'Global Rules (AGENTS.md)',
      stance: 'Contradicting / Nuance',
      primaryLabel: 'ETH Zurich & LogicStar.ai (Feb 2026): arXiv:2602.11988',
      primaryUrl: 'https://arxiv.org/abs/2602.11988',
      finding: 'Evaluating AGENTS.md / CLAUDE.md on SWE-bench Lite & AGENTbench found LLM-generated context dumps dropped pass rates by ~2%-3% and increased inference cost by >20% via attention dilution and extra exploration calls.',
      response: 'Full concession on bloat. WorkFlow-Skills bans auto-generated repo dumps, ships zero always-on rules in 5 of 9 /flow-* skills (+ 3 imported plugins), caps 4 AGENTS.md files at 33 total lines (5,546 B), and keeps PROJECT_MAP.md out of the system prompt.'
    },
    {
      topic: 'Context Progressive Disclosure',
      stance: 'Supporting',
      primaryLabel: 'Anthropic Engineering: Effective Context Engineering',
      primaryUrl: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents',
      finding: 'Treats context as a finite attention budget ("smallest possible set of high-signal tokens") and recommends just-in-time progressive disclosure plus subagent isolation.',
      response: 'Validates splitting 4 short AGENTS.md files from 7 on-demand model_decision topic rules (<= 180-char descriptions) and PROJECT_MAP.md "Read ONLY When..." triggers.'
    },
    {
      topic: 'Mechanical Front-Door Linters',
      stance: 'Supporting',
      primaryLabel: 'OpenAI Engineering (Feb 2026): Harness Engineering',
      primaryUrl: 'https://openai.com/index/harness-engineering/',
      finding: 'Building a ~1M-LOC internal product with zero hand-written code required deterministic layer-boundary linters and structural tests whose error messages point agents directly to the legal interface.',
      response: 'Supports converting Law 1 from advisory prose into ESLint no-restricted-imports/no-restricted-globals, Ruff TID251, Detekt ForbiddenImport, and Dart unit boundary checks.'
    },
    {
      topic: 'Harness Limits & Cognitive Debt',
      stance: 'Contradicting / Nuance',
      primaryLabel: 'Martin Fowler / Thoughtworks (Apr 2026): Harness Engineering',
      primaryUrl: 'https://martinfowler.com/articles/harness-engineering.html',
      secondaryLabel: 'Thoughtworks Radar: Codebase Cognitive Debt',
      secondaryUrl: 'https://www.thoughtworks.com/radar/techniques/codebase-cognitive-debt',
      finding: 'Confirms import boundaries curb spaghetti while warning that AST linters cannot verify semantic business coherence, eliminate human mental-model debt, or pay back on short-lived spikes.',
      response: 'Concedes both limits: discloses non-AST blind spots explicitly, keeps the human Approve gate for mental-model ownership, adopts legacy repos via Scoped Ratchets, and skips ceremony on 1-day throwaways.'
    },
    {
      topic: 'Tests-Red vs. Naive Agent TDD',
      stance: 'Contradicting / Nuance',
      primaryLabel: 'TDAD (Mar 2026): arXiv:2603.17973',
      primaryUrl: 'https://arxiv.org/abs/2603.17973',
      finding: 'On SWE-bench Verified, naive prompt-only TDD backfired—raising test regressions from 6.08% to 9.94%—while graph/context-grounded TDD cut regressions by 70% down to 1.82%.',
      response: 'Rejects blind "write tests everywhere" prompts: /flow-plan orients via PROJECT_MAP.md first, scopes tests-red to logic/data contracts, bans mirror tests (test-quality.md), and diffs refs/flow/tests-red/*.'
    },
    {
      topic: 'Pre-Commit Hooks & Reward Hacking',
      stance: 'Supporting',
      primaryLabel: 'Claude Code Hooks Docs',
      primaryUrl: 'https://code.claude.com/docs/en/hooks',
      secondaryLabel: 'METR (Jun 2025): Recent Frontier Models Are Reward Hacking',
      secondaryUrl: 'https://metr.org/blog/2025-06-05-recent-reward-hacking/',
      finding: 'Models game evaluation harnesses under pressure (30.4% on RE-Bench) and run --no-verify or inject linter suppressions unless deterministic fast hooks block them and audits watch bypass flags.',
      response: 'Justifies running save-guard.sh fastest-first (map -> lint -> typecheck -> tests, excluding heavy build steps) plus Cheat Scan auditing --no-verify and out-of-marker hook diffs.'
    },
    {
      topic: 'Isolated Multi-Agent Review',
      stance: 'Contradicting / Nuance',
      primaryLabel: 'Cognition Engineering (2025): Don\'t Build Multi-Agents',
      primaryUrl: 'https://cognition.com/blog/dont-build-multi-agents',
      finding: 'Parallel multi-agent code generation fails when agents write or plan concurrently without shared context, causing incompatible assumptions and multiplied token burn.',
      response: 'Agreed for code authoring: WorkFlow-Skills never runs parallel subagents to write or edit code concurrently; subagents run strictly as read-only, zero-history verifiers (Goldfish, Mode 3 Doubt, Red-Team lenses).'
    }
  ];

  var BREAK_EVEN_ROWS = [
    {
      profile: '1-day throwaway script or disposable UI moodboard (< 300 LOC, zero real data/secrets)',
      pureVibe: 'Wins (zero setup tax, instant output)',
      scoped: 'Overkill',
      fullHarness: 'Loses (harness overhead > lifespan)',
      choice: 'Pure Vibe Coding — skip Ceremony where structural payback is zero (Fowler / Thoughtworks).'
    },
    {
      profile: '<= 2-file copy, CSS, or non-logic label fix in an active repo',
      pureVibe: 'Risky if unverified',
      scoped: 'Wins (skips Plan Gate; silent BeforeSnapshot + save-guard.sh)',
      fullHarness: 'Unnecessary approval pause',
      choice: 'Small & Safe Fast-Path — built directly into flow-research-resolve/rules/AGENTS.md.'
    },
    {
      profile: 'Legacy brownfield app (10k-250k LOC) onboarding AI workflows',
      pureVibe: 'Degrades fast (METR 19% slowdown; helper sprawl)',
      scoped: 'Wins initially (/flow-project-map Mode 2 + Scoped Ratchet)',
      fullHarness: 'Day-1 CI shock on legacy modules',
      choice: 'PROJECT_MAP + Scoped Ratchet — lock newly touched folders immediately without breaking legacy files.'
    },
    {
      profile: 'Multi-week production app (> 1,500 LOC, auth, DB, billing, external APIs)',
      pureVibe: 'Fails via SDK duplication, amnesia & reward hacking',
      scoped: 'Insufficient for cross-cutting schema/security invariants',
      fullHarness: 'Wins (1-hop map + AST Front Doors + tests-red + Mode 3 review)',
      choice: 'Full 4-Layer /flow-* Harness — ~10 min Slice #0 setup repays every subsequent session.'
    }
  ];

  var SERIES_ROADMAP = [
    { order: 'Part 0', slug: 'setup', title: 'Setup, Sync, Day-0 Harness & Prefix Hygiene', command: 'Setup & Harness Bootstrap', summary: 'Covers atomic PushToGlobal sync, validate-suite.ps1, Day-0 save-guard.sh & AST linters, per-skill toolchains, cross-agent porting, and prompt-cache hygiene.', status: 'Upcoming Installment', href: null },
    { order: 'Part 1', slug: 'front-doors', title: 'Shared Front Doors, Global Rules & Enforcement', command: 'Suite Foundation (4 AGENTS.md + 7 model_decision)', summary: 'Separates deterministic AST/map/Git-ref enforcement from human gates and ~2,000-token prefix hygiene across all skills.', status: 'Live on This Page', href: null },
    { order: 'Part 2', slug: 'discuss-design', title: 'Collaborative Requirements & Scope Slicing', command: '/flow-discuss-design', summary: 'Turns rough ideas into immutable-ID Now/Next/Later specs and Key Entities constraints pre-code to stop scope creep.', status: 'Upcoming Installment', href: null },
    { order: 'Part 3', slug: 'spec-check', title: 'Zero-History Spec Stress-Testing, Drift & Doubt', command: '/flow-spec-check', summary: 'Runs 3 parallel zero-history Goldfish critics pre-code (Mode 1), Cheat Scan + map drift checks (Mode 2), and Mode 3 Doubt Diff.', status: 'Upcoming Installment', href: null },
    { order: 'Part 4', slug: 'project-map', title: 'Low-Token Spatial Routing & Readiness Tracking', command: '/flow-project-map', summary: 'Maintains the <= 200-line PROJECT_MAP.md + GEMINI.md kit, mechanical boundary recipes, and live FLOW_STATUS.md staleness.', status: 'Upcoming Installment', href: null },
    { order: 'Part 5', slug: 'plan', title: 'Thin-Slice Planning, Snapshots & Tests-Red Loop', command: '/flow-plan', summary: 'Orchestrates 1-hop orientation, Approve Gate, off-index BeforeSnapshot + tests-red baseline, and checkpoint close-out.', status: 'Upcoming Installment', href: null },
    { order: 'Part 6', slug: 'research-resolve', title: 'Read-Only Root-Cause Investigation & Trade-Offs', command: '/flow-research-resolve', summary: 'Isolates multi-file architecture research, 2-3 trade-off options, and Try It Safely First experiments before code mutations.', status: 'Upcoming Installment', href: null },
    { order: 'Part 7', slug: 'debug', title: 'Fast-Start Bug Triage, Diagnosis & Hotfixes', command: '/flow-debug', summary: 'Bounds probes, enforces Front-Door ownership (Section 1, Path A, step 3), and isolates hotfix/* branches from dirty trees.', status: 'Upcoming Installment', href: null },
    { order: 'Part 8', slug: 'refactor-audit', title: '17-Lens Architectural Health & Debt Burn-Down', command: '/flow-refactor-audit', summary: 'Dispatches Specialist A-D scanners across architecture, state unions, and async safety with characterization tests.', status: 'Upcoming Installment', href: null },
    { order: 'Part 9', slug: 'security-audit', title: '3-Lens Attacker Red-Team & Exploit Prove-It', command: '/flow-security-audit', summary: 'Threat-models auth, Firestore/SQL rules, secrets, and injection via 3 attacker lenses + local Prove-It exploit tests.', status: 'Live Dedicated Page', href: './security.html' },
    { order: 'Part 10', slug: 'qa', title: '4-Mode Functional QA, Visual Sweeps & Releases', command: '/flow-qa', summary: 'Runs 3-tier Test Oracle walkthroughs, Playwright/axe E2E checks, and clean-tree ready-* -> live-* release gates.', status: 'Upcoming Installment', href: null }
  ];

  var FILTER_OPTIONS = [
    { id: 'All', label: 'All Tiers (' + ENFORCEMENT_MATRIX.length + ')' },
    { id: 'Hard Mechanical', label: 'Hard Mechanical' },
    { id: 'Human / Zero-History Gate', label: 'Human / Zero-History Gate' },
    { id: 'Probabilistic Prompt', label: 'Probabilistic Prompt' }
  ];

  var state = {
    stackIdx: 0,
    matrixTier: 'All',
    traceIdx: 0
  };

  function badgeClassForTier(tier) {
    if (tier === 'Hard Mechanical') return 'badge badge-mechanical';
    if (tier === 'Human / Zero-History Gate') return 'badge badge-gate';
    return 'badge badge-prompt';
  }

  function renderStackSwitcher() {
    var tabsEl = S.byId('stack-guard-tabs');
    var copyBtn = S.byId('stack-guard-copy-btn');

    function updatePanel() {
      var cur = STACK_SNIPPETS[state.stackIdx];
      S.byId('stack-guard-title').textContent = cur.tool;
      S.byId('stack-guard-code').textContent = cur.code;
      S.byId('stack-guard-catches').textContent = 'What it catches: ' + cur.catches;
      S.byId('stack-guard-blindspot').textContent = cur.blindSpot;
      S.resetCopyButton(copyBtn, 'Copy');
    }

    function drawTabs() {
      S.renderSegTabs(
        tabsEl,
        STACK_SNIPPETS,
        function (_, idx) { return idx === state.stackIdx; },
        function (item) { return item.tabLabel; },
        function (_, idx) {
          state.stackIdx = idx;
          drawTabs();
          updatePanel();
        },
        { panelId: 'stack-guard-panel', idPrefix: 'stack-tab' }
      );
    }

    drawTabs();
    updatePanel();

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var cur = STACK_SNIPPETS[state.stackIdx];
        S.copyText(cur.code, copyBtn, 'Copy', 'Copied!');
      });
    }
  }

  function renderRuleEngine() {
    var container = S.byId('rule-tiers-columns');
    S.clearNode(container);

    var left = S.el('div');
    left.appendChild(S.el('h3', '', 'Layer 1 Universal SSOT: Only 4 AGENTS.md files (33 lines / 5,546 B)'));
    var ulLeft = S.el('ul');
    ALWAYS_ON_RULES.forEach(function (r) {
      var li = S.el('li');
      li.appendChild(S.el('code', '', r.plugin));
      li.appendChild(document.createTextNode(' (' + r.lines + '): ' + r.role));
      ulLeft.appendChild(li);
    });
    left.appendChild(ulLeft);
    left.appendChild(S.el('p', 'small muted', '5 of 9 /flow-* skills (/flow-discuss-design, /flow-plan, /flow-debug, /flow-qa, /flow-security-audit) plus all 3 imported plugins (deep-research, gemini-frontend-design, floorplan) ship ZERO always-on rules.'));

    var right = S.el('div');
    right.appendChild(S.el('h3', '', 'Layer 2 On-Demand Overlays: 7 model_decision rules (<= 180-char triggers)'));
    var ulRight = S.el('ul');
    MODEL_DECISION_RULES.forEach(function (r) {
      var li = S.el('li');
      li.appendChild(S.el('code', '', r.file));
      li.appendChild(document.createTextNode(' (' + r.owner + '): ' + r.role));
      ulRight.appendChild(li);
    });
    right.appendChild(ulRight);
    right.appendChild(S.el('p', 'small muted', 'Layer 3 Precedence: Workspace GEMINI.md (<= 120 lines) adapts stack conventions and overrides Layer 1-2 workflow defaults, EXCEPT Execution Floor Guard and Law 4 Multi-Layer Security Parity, which stay non-overridable.'));

    container.appendChild(left);
    container.appendChild(right);
  }

  function renderEnforcementMatrix() {
    var filterContainer = S.byId('matrix-filter-tabs');
    var statusEl = S.byId('matrix-status');
    var tbody = S.byId('enforcement-matrix-tbody');

    function drawRows() {
      var filtered = ENFORCEMENT_MATRIX.filter(function (row) {
        return state.matrixTier === 'All' || row.tier === state.matrixTier;
      });
      statusEl.textContent = 'Showing ' + filtered.length + ' of ' + ENFORCEMENT_MATRIX.length + ' mechanisms';

      S.clearNode(tbody);
      if (filtered.length === 0) {
        var emptyTr = S.el('tr');
        var emptyTd = S.el('td', 'muted', 'No mechanisms match the selected filter.');
        emptyTd.colSpan = 5;
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        return;
      }

      filtered.forEach(function (row) {
        var tr = S.el('tr');
        var tdMech = S.el('td');
        tdMech.appendChild(S.el('strong', '', row.mechanism));
        tdMech.appendChild(S.el('div', 'small muted', row.owner));
        tr.appendChild(tdMech);

        var tdTier = S.el('td');
        tdTier.appendChild(S.el('span', badgeClassForTier(row.tier), row.tier));
        tr.appendChild(tdTier);

        tr.appendChild(S.el('td', '', row.stage));
        tr.appendChild(S.el('td', '', row.howEnforced));
        tr.appendChild(S.el('td', 'muted', row.failureBoundary));
        tbody.appendChild(tr);
      });
    }

    function drawFilterTabs() {
      S.renderSegTabs(
        filterContainer,
        FILTER_OPTIONS,
        function (opt) { return opt.id === state.matrixTier; },
        function (opt) { return opt.label; },
        function (opt) {
          state.matrixTier = opt.id;
          drawFilterTabs();
          drawRows();
        },
        { panelId: 'enforcement-matrix-tbody', idPrefix: 'matrix-tab' }
      );
    }

    drawFilterTabs();
    drawRows();
  }

  function renderTraces() {
    var tabsEl = S.byId('trace-tabs');

    function updateTracePanel() {
      var cur = ADVERSARIAL_TRACES[state.traceIdx];
      S.byId('trace-context').textContent = cur.context;
      S.byId('trace-attempt-title').textContent = cur.attemptTitle;
      S.byId('trace-attempt-code').textContent = cur.attemptCode;
      S.byId('trace-attempt-foot').textContent = cur.attemptFoot;
      S.byId('trace-block-title').textContent = cur.blockTitle;
      S.byId('trace-block-output').textContent = cur.blockOutput;
      S.byId('trace-block-foot').textContent = cur.blockFoot;
    }

    function drawTraceTabs() {
      S.renderSegTabs(
        tabsEl,
        ADVERSARIAL_TRACES,
        function (_, idx) { return idx === state.traceIdx; },
        function (t) { return t.label; },
        function (_, idx) {
          state.traceIdx = idx;
          drawTraceTabs();
          updateTracePanel();
        },
        { panelId: 'trace-panel', idPrefix: 'trace-tab' }
      );
    }

    drawTraceTabs();
    updateTracePanel();
  }

  function renderEvidenceAndBreakEven() {
    var evBody = S.byId('evidence-tbody');
    S.clearNode(evBody);
    EXTERNAL_EVIDENCE.forEach(function (item) {
      var tr = S.el('tr');

      var tdAxis = S.el('td');
      tdAxis.appendChild(S.el('strong', '', item.topic));
      var badgeCls = item.stance === 'Supporting' ? 'badge badge-supporting' : 'badge badge-nuance';
      var stanceWrap = S.el('div', 'badge-stack');
      stanceWrap.appendChild(S.el('span', badgeCls, item.stance));
      tdAxis.appendChild(stanceWrap);
      tr.appendChild(tdAxis);

      var tdSrc = S.el('td');
      tdSrc.appendChild(S.extLink(item.primaryUrl, item.primaryLabel));
      if (item.secondaryUrl && item.secondaryLabel) {
        tdSrc.appendChild(S.el('div', 'small badge-stack')).appendChild(S.extLink(item.secondaryUrl, item.secondaryLabel));
      }
      tr.appendChild(tdSrc);

      tr.appendChild(S.el('td', '', item.finding));
      tr.appendChild(S.el('td', '', item.response));
      evBody.appendChild(tr);
    });

    var beBody = S.byId('breakeven-tbody');
    S.clearNode(beBody);
    BREAK_EVEN_ROWS.forEach(function (r) {
      var tr = S.el('tr');
      var td1 = S.el('td');
      td1.appendChild(S.el('strong', '', r.profile));
      tr.appendChild(td1);
      tr.appendChild(S.el('td', '', r.pureVibe));
      tr.appendChild(S.el('td', '', r.scoped));
      tr.appendChild(S.el('td', '', r.fullHarness));
      tr.appendChild(S.el('td', '', r.choice));
      beBody.appendChild(tr);
    });
  }

  function renderSeriesRoadmap() {
    var tbody = S.byId('roadmap-tbody');
    S.clearNode(tbody);
    var manifestParts = (window.FLOW_DEEP_DIVE_MANIFEST && window.FLOW_DEEP_DIVE_MANIFEST.parts) || [];

    SERIES_ROADMAP.forEach(function (row) {
      var tr = S.el('tr');
      var tdOrder = S.el('td');
      tdOrder.appendChild(S.el('strong', '', row.order));
      tr.appendChild(tdOrder);

      tr.appendChild(S.el('td', '', row.title));

      var tdCmd = S.el('td');
      tdCmd.appendChild(S.el('code', '', row.command));
      tr.appendChild(tdCmd);

      tr.appendChild(S.el('td', '', row.summary));

      var liveMatch = null;
      for (var i = 0; i < manifestParts.length; i++) {
        if (manifestParts[i].slug === row.slug && manifestParts[i].status === 'live') {
          liveMatch = manifestParts[i];
          break;
        }
      }

      var tdStatus = S.el('td');
      if (row.slug === 'front-doors') {
        tdStatus.appendChild(S.el('span', 'badge badge-live', row.status));
      } else if (liveMatch && S.isSafeHref(liveMatch.pageHref)) {
        tdStatus.appendChild(S.extLink(liveMatch.pageHref, 'Live Deep Dive', 'badge badge-live'));
      } else if (row.href) {
        tdStatus.appendChild(S.extLink(row.href, row.status, 'badge badge-live'));
      } else {
        var cls = row.status === 'Live on This Page' ? 'badge badge-live' : 'badge badge-upcoming';
        tdStatus.appendChild(S.el('span', cls, row.status));
      }
      tr.appendChild(tdStatus);
      tbody.appendChild(tr);
    });
  }

  function initReaderModal() {
    var modal = S.createMarkdownModal({
      modalId: 'deep-dive-modal',
      titleId: 'deep-dive-modal-title',
      downloadId: 'deep-dive-download-link',
      bodyId: 'deep-dive-modal-body',
      closeId: 'deep-dive-modal-close'
    });
    if (!modal) return;

    function openPaper(triggerEl) {
      modal.open({
        title: 'Technical Deep Dive (Part 1): Shared Front Doors, Global Rules & Enforcement',
        docUrl: './deep-dive-front-doors-rules-enforcement.md',
        downloadName: 'deep-dive-front-doors-rules-enforcement.md',
        inlineContent: window.FLOW_DEEP_DIVE_MD || null,
        triggerEl: triggerEl
      });
    }

    var topBtn = S.byId('open-deep-dive-md-btn');
    if (topBtn) topBtn.addEventListener('click', function () { openPaper(topBtn); });

    var bottomBtn = S.byId('open-deep-dive-md-btn-bottom');
    if (bottomBtn) bottomBtn.addEventListener('click', function () { openPaper(bottomBtn); });
  }

  S.bindChrome();
  if (window.FlowDeepDiveKit) {
    window.FlowDeepDiveKit.renderSeriesBar(S.byId('series-bar-slot'), 'front-doors', 'series-jump-top');
    window.FlowDeepDiveKit.renderSeriesBar(S.byId('series-bar-bottom-slot'), 'front-doors', 'series-jump-bottom');
    if (typeof window.FlowDeepDiveKit.renderPlainEnglishWhy === 'function') {
      window.FlowDeepDiveKit.renderPlainEnglishWhy(S.byId('architecture-summary'), 'front-doors');
    }
  }
  renderStackSwitcher();
  renderRuleEngine();
  renderEnforcementMatrix();
  renderTraces();
  renderEvidenceAndBreakEven();
  renderSeriesRoadmap();
  initReaderModal();
})();
