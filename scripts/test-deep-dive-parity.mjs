#!/usr/bin/env node
/**
 * Acceptance & regression test suite for the 11-part Technical Deep Dive Series
 * and generalized parity validator (scripts/check-deep-dive-parity.mjs).
 *
 * Zero external dependencies; uses node:test + node:assert/strict.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const REPO_ROOT = process.cwd();
const CHECKER_PATH = path.resolve(REPO_ROOT, 'scripts/check-deep-dive-parity.mjs');

function runChecker(args) {
  try {
    const stdout = execFileSync(process.execPath, [CHECKER_PATH, ...args], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { code: 0, stdout, stderr: '' };
  } catch (err) {
    return {
      code: err.status ?? 1,
      stdout: err.stdout ? String(err.stdout) : '',
      stderr: err.stderr ? String(err.stderr) : '',
    };
  }
}

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function writeFile(root, rel, content) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

function buildManifestObject(statusForNew = 'live') {
  const specs = [
    [0, 'setup', 'Setup & Harness Bootstrap', 'Bootstrap', null, 'front-doors', 'FLOW_DEEP_DIVE_SETUP_MD', [
      { name: 'AI with Surya', url: 'https://www.youtube.com/watch?v=Xj8qsdO79SU', license: 'Video Guide' },
      { name: 'Built, Not Coded', url: 'https://builtnotcoded.com/free', license: 'Reference' },
    ]],
    [1, 'front-doors', 'Suite Foundation (4 AGENTS.md + 7 model_decision)', 'Foundation', 'setup', 'discuss-design', 'FLOW_DEEP_DIVE_MD', [
      { name: 'Obra Superpowers', url: 'https://github.com/obra/superpowers', license: 'MIT' },
      { name: 'Addy Osmani Agent Skills', url: 'https://github.com/addyosmani/agent-skills', license: 'MIT' },
    ]],
    [2, 'discuss-design', '/flow-discuss-design', 'Design', 'front-doors', 'spec-check', 'FLOW_DEEP_DIVE_DISCUSS_DESIGN_MD', [
      { name: 'GitHub Spec Kit', url: 'https://github.com/github/spec-kit', license: 'MIT' },
      { name: 'Obra Superpowers', url: 'https://github.com/obra/superpowers', license: 'MIT' },
    ]],
    [3, 'spec-check', '/flow-spec-check', 'Design', 'discuss-design', 'project-map', 'FLOW_DEEP_DIVE_SPEC_CHECK_MD', [
      { name: 'Google Elephant-Goldfish Model', url: 'https://github.com/google/elephant-goldfish-model', license: 'Apache-2.0' },
      { name: 'Addy Osmani Agent Skills', url: 'https://github.com/addyosmani/agent-skills', license: 'MIT' },
      { name: 'Obra Superpowers', url: 'https://github.com/obra/superpowers', license: 'MIT' },
    ]],
    [4, 'project-map', '/flow-project-map', 'Foundation', 'spec-check', 'plan', 'FLOW_DEEP_DIVE_PROJECT_MAP_MD', [
      { name: 'Spec-Driven Development Talk', url: 'https://www.youtube.com/watch?v=Bfbe3BH0fa8', license: 'Reference' },
    ]],
    [5, 'plan', '/flow-plan', 'Build', 'project-map', 'research-resolve', 'FLOW_DEEP_DIVE_PLAN_MD', [
      { name: 'GitHub Spec Kit', url: 'https://github.com/github/spec-kit', license: 'MIT' },
    ]],
    [6, 'research-resolve', '/flow-research-resolve', 'Build', 'plan', 'debug', 'FLOW_DEEP_DIVE_RESEARCH_RESOLVE_MD', [
      { name: 'Obra Superpowers', url: 'https://github.com/obra/superpowers', license: 'MIT' },
    ]],
    [7, 'debug', '/flow-debug', 'Build', 'research-resolve', 'refactor-audit', 'FLOW_DEEP_DIVE_DEBUG_MD', [
      { name: 'Addy Osmani Agent Skills', url: 'https://github.com/addyosmani/agent-skills', license: 'MIT' },
    ]],
    [8, 'refactor-audit', '/flow-refactor-audit', 'Harden', 'debug', 'security-audit', 'FLOW_DEEP_DIVE_REFACTOR_AUDIT_MD', [
      { name: 'Addy Osmani Agent Skills', url: 'https://github.com/addyosmani/agent-skills', license: 'MIT' },
    ]],
    [9, 'security-audit', '/flow-security-audit', 'Harden', 'refactor-audit', 'qa', 'FLOW_DEEP_DIVE_SECURITY_AUDIT_MD', [
      { name: 'Addy Osmani Agent Skills', url: 'https://github.com/addyosmani/agent-skills', license: 'MIT' },
    ]],
    [10, 'qa', '/flow-qa', 'Ship', 'security-audit', null, 'FLOW_DEEP_DIVE_QA_MD', [
      { name: 'Addy Osmani Agent Skills', url: 'https://github.com/addyosmani/agent-skills', license: 'MIT' },
    ]],
  ];

  const plainEnglishWhyMap = {
    'setup': 'Shows how to install, sync, and verify the suite so your tools work reliably without bloating every chat prompt.',
    'front-doors': 'Explains why shared helper modules, lean global rules, and automatic checks keep AI-built apps clean across sessions.',
    'discuss-design': 'Helps turn rough app ideas into clear specs and boundaries before coding, cutting rework and surprise scope creep.',
    'spec-check': 'Uses fresh-context reviewers and hard quality checks to catch spec gaps, drift, and shortcuts before bugs ship.',
    'project-map': 'Gives every new chat a compact map of your project so the AI finds the right files fast without burning tokens.',
    'plan': 'Breaks features into small, reversible steps with tests first so you can build quickly and undo cleanly if needed.',
    'research-resolve': 'Separates careful investigation from editing so tricky bugs and design choices get real proof before code changes.',
    'debug': 'Guides fast, focused bug fixes with a two-attempt stop limit so the AI stops guessing and protects working code.',
    'refactor-audit': 'Runs a structured health check to spot duplicated plumbing, fragile state, and growing debt before they stall shipping.',
    'security-audit': 'Red-teams your own app locally with attacker checklists and exploit tests to close real leaks before launch.',
    'qa': 'Automates functional checks, visual sweeps, and release gates so you catch broken flows before real users do.',
  };

  const tracks = [
    {
      id: 'understand-how',
      title: 'Understand How & Why It Works',
      question: 'How do shared structure, maps, planning, and debugging prevent vibe-coding decay?',
      slugs: ['front-doors', 'project-map', 'plan', 'debug'],
    },
    {
      id: 'setup-and-audits',
      title: 'Inspect Setup, Enforcement & Audits',
      question: 'How are plugins installed, rules enforced, and codebases audited for debt and security?',
      slugs: ['setup', 'front-doors', 'refactor-audit', 'security-audit'],
    },
    {
      id: 'specs-and-shipping',
      title: 'Specs, Verification & Shipping Safely',
      question: 'How do specs, independent reviews, safe research, and QA guard every release?',
      slugs: ['discuss-design', 'spec-check', 'research-resolve', 'qa'],
    },
  ];

  return {
    seriesTitle: 'WorkFlow-Skills Technical Deep Dive Series',
    hubHref: './deep-dive.html',
    stages: ['All', 'Bootstrap', 'Foundation', 'Design', 'Build', 'Harden', 'Ship'],
    legacyPart1Hashes: [
      '#architecture-summary',
      '#front-doors-mechanics',
      '#stack-guards',
      '#rule-engine',
      '#enforcement-matrix',
      '#bypass-traces',
      '#evidence',
      '#series-roadmap',
    ],
    tracks,
    parts: specs.map(([partNumber, slug, command, stage, prevSlug, nextSlug, bundleGlobal, credits]) => ({
      partNumber,
      slug,
      command,
      title: `Part ${partNumber}: ${command}`,
      stage,
      status: slug === 'front-doors' ? 'live' : statusForNew,
      pageHref: `./deep-dive-${slug}.html`,
      mdHref: slug === 'front-doors' ? './deep-dive-front-doors-rules-enforcement.md' : `./deep-dive-${slug}.md`,
      dataHref: slug === 'front-doors' ? './deep-dive-front-doors.js' : `./deep-dive-${slug}-data.js`,
      bundleHref: slug === 'front-doors' ? './deep-dive-md.js' : `./deep-dive-${slug}-md.js`,
      bundleGlobal,
      dossierPath: slug === 'front-doors' ? null : `docs/research/deep-dive-${slug}-dossier.md`,
      summary: `Technical deep dive for ${command}.`,
      plainEnglishWhy: plainEnglishWhyMap[slug],
      prevSlug,
      nextSlug,
      credits,
    })),
  };
}

function defaultSourcesForSlug(slug) {
  return [
    {
      axis: 'Isolation',
      stance: 'Supporting',
      primaryLabel: `Example Study A (${slug})`,
      primaryUrl: `https://example.org/${slug}/study-a`,
      authorDate: 'Author A (2026)',
      finding: 'Zero-history review increases defect recall.',
      response: 'Uses isolated subagent review.',
    },
    {
      axis: 'Context Budget',
      stance: 'Supporting',
      primaryLabel: `Example Study B (${slug})`,
      primaryUrl: `https://example.org/${slug}/study-b`,
      authorDate: 'Author B (2026)',
      finding: 'Smaller prefix rules improve instruction adherence.',
      response: 'Loads checklists strictly on demand.',
    },
    {
      axis: 'Overhead Risk',
      stance: 'Contradicting / Nuance',
      primaryLabel: `Example Critique C (${slug})`,
      primaryUrl: `https://example.org/${slug}/critique-c`,
      authorDate: 'Author C (2026)',
      finding: 'Multi-pass review adds latency on trivial edits.',
      response: 'Skips heavy review on small and safe edits.',
    },
    {
      axis: 'Blind Spots',
      stance: 'Contradicting / Nuance',
      primaryLabel: `Example Critique D (${slug})`,
      primaryUrl: `https://example.org/${slug}/critique-d`,
      authorDate: 'Author D (2025)',
      finding: 'Static checks miss runtime state errors.',
      response: 'Pairs static checks with execution verification.',
    },
  ];
}

function buildDossierMd(slug, sources = defaultSourcesForSlug(slug), breakEvenRows = 3) {
  const sourceLines = sources.map(
    (s) => `| ${s.axis} | ${s.stance} | [${s.primaryLabel}](${s.primaryUrl}) | ${s.authorDate} | ${s.finding} | ${s.response} |`
  ).join('\n');
  const beLines = Array.from({ length: breakEvenRows }, (_, i) =>
    `| Profile ${i + 1} | Fast | Medium | Full | Choice ${i + 1} |`
  ).join('\n');
  return [
    `# Research Dossier: ${slug}`,
    '',
    `- **slug**: \`${slug}\``,
    '- **modelUsed**: `Gemini Carbon`',
    '- **researchedDate**: `2026-12-17`',
    `- **groundTruthInspected**: \`plugins/flow-${slug}/\``,
    '',
    '## 1. Ground-Truth Repo Facts Summary',
    `Grounded facts for ${slug}.`,
    '',
    '## 2. External Primary Sources',
    '| Axis | Stance | Primary Source | Author & Date | Empirical Finding | /flow-* Architectural Response |',
    '| :--- | :--- | :--- | :--- | :--- | :--- |',
    sourceLines,
    '',
    '## 3. Break-Even / When-to-Skip Findings',
    '| Project / Task Profile | Pure Vibe / Without Skill | Lightweight / Fast-Path | Full Skill Workflow | Recommended Choice |',
    '| :--- | :--- | :--- | :--- | :--- |',
    beLines,
    '',
  ].join('\n');
}

function buildInstallmentBundle(root, entry, sources = defaultSourcesForSlug(entry.slug)) {
  const slug = entry.slug;
  const evLines = sources.map(
    (s) => `| ${s.axis} | ${s.stance} | [${s.primaryLabel}](${s.primaryUrl}) | ${s.authorDate} | ${s.finding} | ${s.response} |`
  ).join('\n');
  const creditLines = entry.credits.map((c) => `- **${c.name}** ([${c.url}](${c.url}), ${c.license})`).join('\n');

  const md = [
    `# Technical Deep Dive: ${entry.title}`,
    '',
    '## Enforcement Matrix',
    '| Mechanism & Owner | Tier | Lifecycle Stage | How Enforced | Failure / Bypass Boundary |',
    '| :--- | :--- | :--- | :--- | :--- |',
    '| Check 1 | Hard Mechanical | Pre-Commit | Exits 1 on violation | Bypassed if hook is skipped via --no-verify |',
    '| Check 2 | Hard Mechanical | Save Guard | Schema check fails fast | Unconfigured directory skips validation |',
    '| Check 3 | Human / Zero-History Gate | Review | Zero-history subagent audit | Rubber-stamping weakens review quality |',
    '| Check 4 | Human / Zero-History Gate | Planning | Explicit Approve gate required | Weak scoping passes if reviewer skims |',
    '| Check 5 | Probabilistic Prompt | Runtime | Skill protocol guidance | Model compliance drops under token pressure |',
    '| Check 6 | Probabilistic Prompt | Close-Out | Verification output check | Requires observed CLI output to confirm |',
    '',
    '## Adversarial & Failure Traces',
    '### Trace 1: Shortcut Attempt 1',
    'Attempt and rejection trace 1.',
    '',
    '### Trace 2: Shortcut Attempt 2',
    'Attempt and rejection trace 2.',
    '',
    '### Trace 3: Shortcut Attempt 3',
    'Attempt and rejection trace 3.',
    '',
    '## External Evidence',
    '| Axis | Stance | Primary Source | Author & Date | Empirical Finding | /flow-* Architectural Response |',
    '| :--- | :--- | :--- | :--- | :--- | :--- |',
    evLines,
    '',
    '## Break-Even Matrix',
    '| Project / Task Profile | Pure Vibe | Fast-Path | Full Harness | Recommended Choice |',
    '| :--- | :--- | :--- | :--- | :--- |',
    '| Spike | Wins | Overkill | Loses | Pure Vibe |',
    '| Bugfix | Risky | Wins | Heavy | Fast-Path |',
    '| Prod App | Fails | Partial | Wins | Full Harness |',
    '',
    '## Upstream Attribution & Credits',
    creditLines,
    '',
  ].join('\n');

  writeFile(root, `docs/deep-dive-${slug}.md`, md);
  writeFile(
    root,
    `docs/deep-dive-${slug}-md.js`,
    `// Generated from docs/deep-dive-${slug}.md\nwindow.${entry.bundleGlobal} = ${JSON.stringify(md)};\n`
  );
  writeFile(
    root,
    `docs/deep-dive-${slug}.html`,
    `<!DOCTYPE html><html><body class="has-subnav"><header class="site-header site-header--subpage"><nav class="page-subnav"></nav></header><div id="series-bar-slot"></div><div class="hero-problem-card"></div><div id="series-bar-bottom-slot"></div>
<script src="./showcase-shared.js"></script>
<script src="./deep-dive-series-manifest.js"></script>
<script src="./deep-dive-kit.js"></script>
<script src="./deep-dive-${slug}-md.js"></script>
<script src="./deep-dive-${slug}-data.js"></script></body></html>\n`
  );

  const dataObj = {
    slug,
    mdHref: `./deep-dive-${slug}.md`,
    mdGlobalName: entry.bundleGlobal,
    hero: {
      eyebrow: `Part ${entry.partNumber}`,
      title: entry.title,
      lead: entry.summary,
      cards: [
        { title: 'Card 1', body: 'Fact 1' },
        { title: 'Card 2', body: 'Fact 2' },
        { title: 'Card 3', body: 'Fact 3' },
      ],
    },
    switcher: {
      heading: 'Mechanics',
      intro: 'Overview',
      tabs: [
        { id: 't1', tabLabel: 'Tab 1', tool: 'Tool 1', code: 'code 1', catches: 'c1', blindSpot: 'b1' },
        { id: 't2', tabLabel: 'Tab 2', tool: 'Tool 2', code: 'code 2', catches: 'c2', blindSpot: 'b2' },
        { id: 't3', tabLabel: 'Tab 3', tool: 'Tool 3', code: 'code 3', catches: 'c3', blindSpot: 'b3' },
      ],
    },
    matrix: {
      rows: [
        { id: 'm1', mechanism: 'Check 1', owner: 'Layer 1', tier: 'Hard Mechanical', stage: 'Save', howEnforced: 'Exits 1', failureBoundary: 'Bypassed if hook is skipped via --no-verify' },
        { id: 'm2', mechanism: 'Check 2', owner: 'Layer 2', tier: 'Hard Mechanical', stage: 'Save', howEnforced: 'Fails fast', failureBoundary: 'Unconfigured directory skips validation' },
        { id: 'm3', mechanism: 'Check 3', owner: 'Layer 3', tier: 'Human / Zero-History Gate', stage: 'Review', howEnforced: 'Subagent', failureBoundary: 'Rubber-stamping weakens review quality' },
        { id: 'm4', mechanism: 'Check 4', owner: 'Layer 3', tier: 'Human / Zero-History Gate', stage: 'Plan', howEnforced: 'Approve gate', failureBoundary: 'Weak scoping passes if reviewer skims' },
        { id: 'm5', mechanism: 'Check 5', owner: 'Layer 4', tier: 'Probabilistic Prompt', stage: 'Build', howEnforced: 'Skill rule', failureBoundary: 'Model compliance drops under token pressure' },
        { id: 'm6', mechanism: 'Check 6', owner: 'Layer 4', tier: 'Probabilistic Prompt', stage: 'Close-Out', howEnforced: 'CLI proof', failureBoundary: 'Requires observed CLI output to confirm' },
      ],
    },
    traces: [
      { id: 'tr1', label: 'Trace 1', context: 'Ctx 1', attemptTitle: 'A1', attemptCode: 'bad1', attemptFoot: 'f1', blockTitle: 'B1', blockOutput: 'ok1', blockFoot: 'bf1' },
      { id: 'tr2', label: 'Trace 2', context: 'Ctx 2', attemptTitle: 'A2', attemptCode: 'bad2', attemptFoot: 'f2', blockTitle: 'B2', blockOutput: 'ok2', blockFoot: 'bf2' },
      { id: 'tr3', label: 'Trace 3', context: 'Ctx 3', attemptTitle: 'A3', attemptCode: 'bad3', attemptFoot: 'f3', blockTitle: 'B3', blockOutput: 'ok3', blockFoot: 'bf3' },
    ],
    evidenceRows: sources.map((s) => ({
      topic: s.axis,
      stance: s.stance,
      primaryLabel: s.primaryLabel,
      primaryUrl: s.primaryUrl,
      authorDate: s.authorDate,
      finding: s.finding,
      response: s.response,
    })),
    breakEvenRows: [
      { profile: 'Spike', pureVibe: 'Wins', scoped: 'Overkill', fullHarness: 'Loses', choice: 'Pure Vibe' },
      { profile: 'Bugfix', pureVibe: 'Risky', scoped: 'Wins', fullHarness: 'Heavy', choice: 'Fast-Path' },
      { profile: 'Prod App', pureVibe: 'Fails', scoped: 'Partial', fullHarness: 'Wins', choice: 'Full Harness' },
    ],
    credits: entry.credits.map((c) => ({
      name: c.name,
      url: c.url,
      license: c.license,
      mechanisms: 'Adapted pattern.',
    })),
  };

  writeFile(
    root,
    `docs/deep-dive-${slug}-data.js`,
    `// Dataset for ${slug}\nwindow.FLOW_DEEP_DIVE_DATA = ${JSON.stringify(dataObj, null, 2)};\nif (typeof window !== 'undefined' && window.FlowDeepDiveKit) {\n  window.FlowDeepDiveKit.mountInstallment(window.FLOW_DEEP_DIVE_DATA);\n}\n`
  );
  return dataObj;
}

function seedFullTempWorkspace(tmpDir) {
  const manifest = buildManifestObject('live');
  writeFile(
    tmpDir,
    'docs/deep-dive-series-manifest.js',
    `// Manifest\nwindow.FLOW_DEEP_DIVE_MANIFEST = ${JSON.stringify(manifest, null, 2)};\n`
  );
  writeFile(tmpDir, 'docs/deep-dive-kit.js', 'window.FlowDeepDiveKit = {};\n');
  writeFile(tmpDir, 'docs/deep-dive.js', 'window.addEventListener("load", function () {});\n');
  writeFile(tmpDir, 'docs/deep-dive.html', '<!DOCTYPE html><html><body class="has-subnav"><header class="site-header site-header--subpage"><nav class="page-subnav"></nav></header><div class="impact-strip"></div><div id="guided-paths-grid"></div></body></html>\n');
  writeFile(tmpDir, 'docs/index.html', '<!DOCTYPE html><html><body><span class="nav-divider"></span><a class="hero-credits-pill" href="#credits">Credits</a><div class="impact-strip"></div></body></html>\n');
  writeFile(tmpDir, 'docs/install.html', '<!DOCTYPE html><html><body class="has-subnav"><header class="site-header site-header--subpage"><nav class="page-subnav"></nav></header><section id="before-you-install"></section><a href="./deep-dive-setup.html">Setup</a></body></html>\n');
  writeFile(tmpDir, 'docs/security.html', '<!DOCTYPE html><html><body class="has-subnav"><header class="site-header site-header--subpage"><nav class="page-subnav"></nav></header><a href="./deep-dive-security-audit.html">Sec</a></body></html>\n');

  // Seed immutable Part 1 docs directly from repo + minimal front-doors controller fixture
  const part1Md = fs.readFileSync(path.join(REPO_ROOT, 'docs/deep-dive-front-doors-rules-enforcement.md'), 'utf8');
  writeFile(tmpDir, 'docs/deep-dive-front-doors-rules-enforcement.md', part1Md);
  writeFile(
    tmpDir,
    'docs/deep-dive-md.js',
    `// Generated from docs/deep-dive-front-doors-rules-enforcement.md\nwindow.FLOW_DEEP_DIVE_MD = ${JSON.stringify(part1Md.replace(/\r\n/g, '\n'))};\n`
  );
  writeFile(tmpDir, 'docs/deep-dive-front-doors.html', '<!DOCTYPE html><html><body class="has-subnav"><header class="site-header site-header--subpage"><nav class="page-subnav"></nav></header><div id="series-bar-slot"></div><div class="hero-problem-card"></div><div id="series-bar-bottom-slot"></div></body></html>\n');
  writeFile(
    tmpDir,
    'docs/deep-dive-front-doors.js',
    [
      'var TOKENS = [',
      '  "https://arxiv.org/abs/2602.11988",',
      '  "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents",',
      '  "https://openai.com/index/harness-engineering/",',
      '  "https://martinfowler.com/articles/harness-engineering.html",',
      '  "https://www.thoughtworks.com/radar/techniques/codebase-cognitive-debt",',
      '  "https://arxiv.org/abs/2603.17973",',
      '  "https://code.claude.com/docs/en/hooks",',
      '  "https://metr.org/blog/2025-06-05-recent-reward-hacking/",',
      '  "https://cognition.com/blog/dont-build-multi-agents",',
      '  "7 shared-code rule buckets (shared-code-buckets.md)",',
      '  "Area #8 Config & Flags",',
      '  "4 always-on AGENTS.md",',
      '  "7 model_decision",',
      '  "5 of 9 /flow-* skills",',
      '  "9 /flow-* skills",',
      '  "day-0-greenfield.md", "shared-code-buckets.md", "storage-data-integrity.md",',
      '  "ui-screens-and-debug-ids.md", "test-quality.md", "receiving-code-review.md", "reliability-loop.md",',
      '  "Part 1", "Part 2", "Part 3", "Part 4", "Part 5", "Part 6", "Part 7", "Part 8", "Part 9", "Part 10",',
      '  "/flow-discuss-design", "/flow-spec-check", "/flow-project-map", "/flow-plan",',
      '  "/flow-research-resolve", "/flow-debug", "/flow-refactor-audit", "/flow-security-audit", "/flow-qa",',
      '  "Live on This Page", "Live Deep Dive", "Upcoming Installment", "FLOW_DEEP_DIVE_MANIFEST",',
      '  "Hard Mechanical", "Human / Zero-History Gate", "Probabilistic Prompt",',
      '  "TS / ESLint", "Python / Ruff", "Kotlin / Detekt", "Dart / Generic Test", "save-guard.sh", "check-map.mjs"',
      '];',
    ].join('\n')
  );

  for (const entry of manifest.parts) {
    if (entry.slug === 'front-doors') continue;
    writeFile(tmpDir, entry.dossierPath, buildDossierMd(entry.slug));
    buildInstallmentBundle(tmpDir, entry);
  }
  return manifest;
}

test('rejects Stage-1 dossier with < 4 URLs, http:// URL, missing Contradicting / Nuance stance, broken GFM pipe count, or < 3 Break-Even rows', () => {
  const tmpDir = makeTempDir('dd-dossier-');
  try {
    const manifest = buildManifestObject('upcoming');
    writeFile(tmpDir, 'docs/deep-dive-series-manifest.js', `window.FLOW_DEEP_DIVE_MANIFEST = ${JSON.stringify(manifest)};\n`);

    // (a) Only 3 URLs
    const threeUrls = defaultSourcesForSlug('spec-check').slice(0, 3);
    writeFile(tmpDir, 'docs/research/deep-dive-spec-check-dossier.md', buildDossierMd('spec-check', threeUrls));
    assert.notEqual(runChecker(['--root', tmpDir, '--dossier-only', '--slug', 'spec-check']).code, 0);

    // (b) http:// URL rejected
    const httpUrls = defaultSourcesForSlug('spec-check');
    httpUrls[0] = { ...httpUrls[0], primaryUrl: 'http://example.org/insecure' };
    writeFile(tmpDir, 'docs/research/deep-dive-spec-check-dossier.md', buildDossierMd('spec-check', httpUrls));
    assert.notEqual(runChecker(['--root', tmpDir, '--dossier-only', '--slug', 'spec-check']).code, 0);

    // (c) All Supporting (missing Contradicting / Nuance)
    const allSupporting = defaultSourcesForSlug('spec-check').map((s) => ({ ...s, stance: 'Supporting' }));
    writeFile(tmpDir, 'docs/research/deep-dive-spec-check-dossier.md', buildDossierMd('spec-check', allSupporting));
    assert.notEqual(runChecker(['--root', tmpDir, '--dossier-only', '--slug', 'spec-check']).code, 0);

    // (d) Broken GFM pipe count
    const brokenPipe = defaultSourcesForSlug('spec-check');
    brokenPipe[0] = { ...brokenPipe[0], finding: 'Contains unescaped | pipe inside cell' };
    writeFile(tmpDir, 'docs/research/deep-dive-spec-check-dossier.md', buildDossierMd('spec-check', brokenPipe));
    assert.notEqual(runChecker(['--root', tmpDir, '--dossier-only', '--slug', 'spec-check']).code, 0);

    // (e) < 3 Break-Even rows
    writeFile(tmpDir, 'docs/research/deep-dive-spec-check-dossier.md', buildDossierMd('spec-check', defaultSourcesForSlug('spec-check'), 2));
    assert.notEqual(runChecker(['--root', tmpDir, '--dossier-only', '--slug', 'spec-check']).code, 0);

    // (f) Valid dossier exits 0
    writeFile(tmpDir, 'docs/research/deep-dive-spec-check-dossier.md', buildDossierMd('spec-check', defaultSourcesForSlug('spec-check'), 3));
    const ok = runChecker(['--root', tmpDir, '--dossier-only', '--slug', 'spec-check']);
    assert.equal(ok.code, 0, ok.stderr + ok.stdout);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('rejects offline -md.js bundle with executable statements or CRLF/text drift, and --sync-bundle restores exact LF parity', () => {
  const tmpDir = makeTempDir('dd-bundle-');
  try {
    const manifest = seedFullTempWorkspace(tmpDir);
    const entry = manifest.parts.find((p) => p.slug === 'spec-check');
    const bundlePath = path.join(tmpDir, 'docs/deep-dive-spec-check-md.js');
    const originalBundle = fs.readFileSync(bundlePath, 'utf8');

    // Executable statement rejected
    fs.writeFileSync(bundlePath, `${originalBundle}alert(1);\n`, 'utf8');
    assert.notEqual(runChecker(['--root', tmpDir, '--slug', 'spec-check', '--full']).code, 0);

    // Single-character drift rejected
    const mdPath = path.join(tmpDir, 'docs/deep-dive-spec-check.md');
    const mdText = fs.readFileSync(mdPath, 'utf8');
    fs.writeFileSync(bundlePath, `window.${entry.bundleGlobal} = ${JSON.stringify(mdText + ' ')};\n`, 'utf8');
    assert.notEqual(runChecker(['--root', tmpDir, '--slug', 'spec-check', '--full']).code, 0);

    // --sync-bundle restores exact LF parity
    const synced = runChecker(['--root', tmpDir, '--sync-bundle', '--slug', 'spec-check']);
    assert.equal(synced.code, 0, synced.stderr + synced.stdout);
    const ok = runChecker(['--root', tmpDir, '--slug', 'spec-check', '--full']);
    assert.equal(ok.code, 0, ok.stderr + ok.stdout);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('rejects -data.js containing innerHTML/eval or URL/stance/credit drift against dossier and .md', () => {
  const tmpDir = makeTempDir('dd-data-');
  try {
    const manifest = seedFullTempWorkspace(tmpDir);
    const entry = manifest.parts.find((p) => p.slug === 'spec-check');
    const dataPath = path.join(tmpDir, 'docs/deep-dive-spec-check-data.js');
    const validRaw = fs.readFileSync(dataPath, 'utf8');

    // innerHTML sink rejected
    fs.writeFileSync(dataPath, `${validRaw}\n// x\nconst x = document.body.innerHTML;\n`, 'utf8');
    assert.notEqual(runChecker(['--root', tmpDir, '--slug', 'spec-check', '--full']).code, 0);

    // eval() sink rejected
    fs.writeFileSync(dataPath, `${validRaw}\neval("1+1");\n`, 'utf8');
    assert.notEqual(runChecker(['--root', tmpDir, '--slug', 'spec-check', '--full']).code, 0);

    // Dropped dossier URL rejected
    const dropped = buildInstallmentBundle(tmpDir, entry, defaultSourcesForSlug('spec-check'));
    dropped.evidenceRows = dropped.evidenceRows.slice(0, 3);
    writeFile(tmpDir, 'docs/deep-dive-spec-check-data.js', `window.FLOW_DEEP_DIVE_DATA = ${JSON.stringify(dropped)};\n`);
    assert.notEqual(runChecker(['--root', tmpDir, '--slug', 'spec-check', '--full']).code, 0);

    // Flipped stance rejected
    const flipped = buildInstallmentBundle(tmpDir, entry, defaultSourcesForSlug('spec-check'));
    flipped.evidenceRows[2].stance = 'Supporting';
    writeFile(tmpDir, 'docs/deep-dive-spec-check-data.js', `window.FLOW_DEEP_DIVE_DATA = ${JSON.stringify(flipped)};\n`);
    assert.notEqual(runChecker(['--root', tmpDir, '--slug', 'spec-check', '--full']).code, 0);

    // Omitted manifest credit URL rejected
    const missingCredit = buildInstallmentBundle(tmpDir, entry, defaultSourcesForSlug('spec-check'));
    missingCredit.credits = missingCredit.credits.slice(1);
    writeFile(tmpDir, 'docs/deep-dive-spec-check-data.js', `window.FLOW_DEEP_DIVE_DATA = ${JSON.stringify(missingCredit)};\n`);
    assert.notEqual(runChecker(['--root', tmpDir, '--slug', 'spec-check', '--full']).code, 0);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('--all --full validates all 11 manifest slugs and fails non-zero when any single installment drifts', () => {
  const tmpDir = makeTempDir('dd-all-');
  try {
    seedFullTempWorkspace(tmpDir);
    const allOk = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.equal(allOk.code, 0, allOk.stderr + allOk.stdout);

    // Mutate one citation URL in docs/deep-dive-qa-data.js
    const qaDataPath = path.join(tmpDir, 'docs/deep-dive-qa-data.js');
    const mutated = fs.readFileSync(qaDataPath, 'utf8').replace('https://example.org/qa/study-a', 'https://example.org/qa/drifted-url');
    fs.writeFileSync(qaDataPath, mutated, 'utf8');

    const failRes = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.notEqual(failRes.code, 0);
    assert.match(failRes.stderr + failRes.stdout, /\bqa\b/i);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('real workspace manifest defines Parts 0..10, 3 guided tracks, plainEnglishWhy bridges, zero personal-plugin residue, legacy Part 1 hashes, zero innerHTML/eval in shared scripts, and every live entry passes --slug <slug> --full', () => {
  const manifestPath = path.join(REPO_ROOT, 'docs/deep-dive-series-manifest.js');
  assert.equal(fs.existsSync(manifestPath), true, 'docs/deep-dive-series-manifest.js must exist');
  const rawManifest = fs.readFileSync(manifestPath, 'utf8')
    .replace(/^\s*(?:\/\/[^\r\n]*\r?\n|\/\*[\s\S]*?\*\/\s*)*/, '')
    .trim();
  const match = rawManifest.match(/^window\.FLOW_DEEP_DIVE_MANIFEST\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
  assert.ok(match, 'Manifest must be static JSON assigned to window.FLOW_DEEP_DIVE_MANIFEST');
  const manifest = JSON.parse(match[1]);

  assert.equal(manifest.parts.length, 11);
  assert.deepEqual(manifest.parts.map((p) => p.partNumber), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

  const allowedStages = new Set(['Bootstrap', 'Foundation', 'Design', 'Build', 'Harden', 'Ship']);
  const allowedStatuses = new Set(['live', 'upcoming']);
  const validSlugs = new Set(manifest.parts.map((p) => p.slug));
  for (const part of manifest.parts) {
    assert.ok(allowedStages.has(part.stage), `Invalid stage for ${part.slug}: ${part.stage}`);
    assert.ok(allowedStatuses.has(part.status), `Invalid status for ${part.slug}: ${part.status}`);
    assert.ok(typeof part.summary === 'string' && part.summary.length > 0 && part.summary.length <= 220, `Summary length invalid for ${part.slug}`);
    assert.ok(
      typeof part.plainEnglishWhy === 'string' && part.plainEnglishWhy.length > 0 && part.plainEnglishWhy.length <= 320,
      `plainEnglishWhy missing or > 320 chars for ${part.slug}`
    );
    assert.equal(/<[^>]*>/.test(part.plainEnglishWhy), false, `plainEnglishWhy must not contain HTML tags for ${part.slug}`);
  }

  // Personal imported plugins must be fully removed
  assert.equal('importedPlugins' in manifest, false, 'importedPlugins key must be removed from manifest');
  assert.ok(Array.isArray(manifest.tracks) && manifest.tracks.length === 3, 'Expected exactly 3 guided tracks in manifest.tracks');
  assert.deepEqual(
    manifest.tracks.map((t) => t.id),
    ['understand-how', 'setup-and-audits', 'specs-and-shipping'],
    'Expected canonical guided track IDs'
  );
  for (const track of manifest.tracks) {
    assert.ok(typeof track.title === 'string' && track.title.length > 0);
    assert.ok(typeof track.question === 'string' && track.question.length > 0 && track.question.length <= 180);
    assert.ok(Array.isArray(track.slugs) && track.slugs.length >= 3 && track.slugs.length <= 5);
    assert.equal(new Set(track.slugs).size, track.slugs.length, `Duplicate slug in track ${track.id}`);
    for (const s of track.slugs) {
      assert.ok(validSlugs.has(s), `Unknown slug "${s}" in track ${track.id}`);
    }
  }

  for (const hash of ['#stack-guards', '#front-doors-mechanics', '#enforcement-matrix', '#bypass-traces', '#evidence', '#series-roadmap']) {
    assert.ok(manifest.legacyPart1Hashes.includes(hash), `Missing legacy Part 1 hash: ${hash}`);
  }

  const forbiddenSink = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval)\s*\(|new\s+Function\s*\(|\.\s*(?:innerHTML|outerHTML)\s*=/;
  for (const rel of ['docs/deep-dive-kit.js', 'docs/deep-dive.js', 'docs/deep-dive-front-doors.js', 'docs/deep-dive-front-doors.html']) {
    const full = path.join(REPO_ROOT, rel);
    assert.equal(fs.existsSync(full), true, `Missing required shared file: ${rel}`);
    const content = fs.readFileSync(full, 'utf8')
      .replace(/\/\/[^\r\n]*/g, '')
      .replace(/\/\*[\s\S]*?\*\//g, '');
    assert.equal(forbiddenSink.test(content), false, `Forbidden DOM/eval sink found in ${rel}`);
  }

  for (const part of manifest.parts) {
    if (part.status === 'live') {
      const res = runChecker(['--slug', part.slug, '--full']);
      assert.equal(res.code, 0, `Live entry ${part.slug} failed parity: ${res.stderr}\n${res.stdout}`);
    }
  }
});

test('rejects forbidden sink placed after an https:// string literal on the same line', () => {
  const tmpDir = makeTempDir('dd-url-eval-');
  try {
    seedFullTempWorkspace(tmpDir);
    const qaDataPath = path.join(tmpDir, 'docs/deep-dive-qa-data.js');
    const orig = fs.readFileSync(qaDataPath, 'utf8');
    fs.writeFileSync(qaDataPath, `${orig}\nconst u = "https://x"; eval("1");\n`, 'utf8');
    const res = runChecker(['--root', tmpDir, '--slug', 'qa', '--full']);
    assert.notEqual(res.code, 0, 'eval() after https:// URL on same line must not evade stripJsComments');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// Name the Break: catches malformed Guided Paths manifest.tracks entries breaking ?track=<id> navigation
test('rejects manifest.tracks with unknown slug, duplicate slug, or question > 180 chars', () => {
  const tmpDir = makeTempDir('dd-tracks-');
  try {
    const baseManifest = seedFullTempWorkspace(tmpDir);
    const writeManifest = (m) => writeFile(
      tmpDir,
      'docs/deep-dive-series-manifest.js',
      `// Manifest\nwindow.FLOW_DEEP_DIVE_MANIFEST = ${JSON.stringify(m, null, 2)};\n`
    );

    // (a) Unknown slug
    const badSlug = structuredClone(baseManifest);
    badSlug.tracks[0].slugs[1] = 'nonexistent-slug';
    writeManifest(badSlug);
    const resA = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.notEqual(resA.code, 0, 'Unknown track slug must fail parity check');
    assert.match(resA.stderr + resA.stdout, /track/i);

    // (b) Duplicate slug inside track
    const dupSlug = structuredClone(baseManifest);
    dupSlug.tracks[0].slugs = ['front-doors', 'front-doors', 'plan'];
    writeManifest(dupSlug);
    const resB = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.notEqual(resB.code, 0, 'Duplicate track slug must fail parity check');
    assert.match(resB.stderr + resB.stdout, /duplicate|track/i);

    // (c) Question > 180 chars
    const longQ = structuredClone(baseManifest);
    longQ.tracks[0].question = 'Q'.repeat(181);
    writeManifest(longQ);
    const resC = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.notEqual(resC.code, 0, 'Track question > 180 chars must fail parity check');
    assert.match(resC.stderr + resC.stdout, /question|180|track/i);

    // (d) Valid tracks restored exits 0
    writeManifest(baseManifest);
    const ok = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.equal(ok.code, 0, ok.stderr + ok.stdout);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// Name the Break: catches lingering personal imported-plugin residue in manifest, CSS, or deep-dive HTML
test('rejects importedPlugins or personal plugin residue in manifest, styles.css, and deep-dive HTML', () => {
  const tmpDir = makeTempDir('dd-imported-residue-');
  try {
    const baseManifest = seedFullTempWorkspace(tmpDir);
    const writeManifest = (m) => writeFile(
      tmpDir,
      'docs/deep-dive-series-manifest.js',
      `// Manifest\nwindow.FLOW_DEEP_DIVE_MANIFEST = ${JSON.stringify(m, null, 2)};\n`
    );

    // (a) importedPlugins key in manifest
    const withImported = structuredClone(baseManifest);
    withImported.importedPlugins = [];
    writeManifest(withImported);
    assert.notEqual(runChecker(['--root', tmpDir, '--all', '--full']).code, 0, 'importedPlugins key must fail');

    // (b) .imported-strip residue in styles.css
    writeManifest(baseManifest);
    writeFile(tmpDir, 'docs/styles.css', '.imported-strip { display: grid; }\n');
    assert.notEqual(runChecker(['--root', tmpDir, '--all', '--full']).code, 0, '.imported-strip in styles.css must fail');

    // (c) Personal plugin name in deep-dive HTML
    writeFile(tmpDir, 'docs/styles.css', ':root { --bg: #fff; }\n');
    writeFile(tmpDir, 'docs/deep-dive.html', '<!DOCTYPE html><html><body>floorplan</body></html>\n');
    assert.notEqual(runChecker(['--root', tmpDir, '--all', '--full']).code, 0, 'floorplan residue in deep-dive.html must fail');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// Name the Break: catches missing, >320-char, or HTML-injected plainEnglishWhy bridge text on Parts 0..10
test('rejects missing, >320-char, or HTML-tag plainEnglishWhy in manifest.parts', () => {
  const tmpDir = makeTempDir('dd-why-');
  try {
    const baseManifest = seedFullTempWorkspace(tmpDir);
    const writeManifest = (m) => writeFile(
      tmpDir,
      'docs/deep-dive-series-manifest.js',
      `// Manifest\nwindow.FLOW_DEEP_DIVE_MANIFEST = ${JSON.stringify(m, null, 2)};\n`
    );

    // (a) Missing plainEnglishWhy on Part 1
    const missing = structuredClone(baseManifest);
    delete missing.parts[1].plainEnglishWhy;
    writeManifest(missing);
    const resA = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.notEqual(resA.code, 0, 'Missing plainEnglishWhy must fail');
    assert.match(resA.stderr + resA.stdout, /front-doors|plainEnglishWhy/i);

    // (b) > 320 chars on Part 0
    const tooLong = structuredClone(baseManifest);
    tooLong.parts[0].plainEnglishWhy = 'W'.repeat(321);
    writeManifest(tooLong);
    const resB = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.notEqual(resB.code, 0, 'plainEnglishWhy > 320 chars must fail');
    assert.match(resB.stderr + resB.stdout, /setup|plainEnglishWhy|320/i);

    // (c) HTML tag in plainEnglishWhy on Part 3
    const withHtml = structuredClone(baseManifest);
    withHtml.parts[3].plainEnglishWhy = 'Keep this <b>plain</b> text only.';
    writeManifest(withHtml);
    const resC = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.notEqual(resC.code, 0, 'HTML tags in plainEnglishWhy must fail');
    assert.match(resC.stderr + resC.stdout, /spec-check|plainEnglishWhy|html/i);

    // (d) Valid plainEnglishWhy passes
    writeManifest(baseManifest);
    const ok = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.equal(ok.code, 0, ok.stderr + ok.stdout);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// Name the Break: catches forbidden sinks in showcase scripts, residue in Part 1 JS, and dropped DDS-REQ-11..15 HTML markers
test('rejects forbidden sinks in showcase JS, residue in Part 1 JS, and missing DDS-REQ-11..15 HTML markers', () => {
  const tmpDir = makeTempDir('dd-gates-');
  try {
    seedFullTempWorkspace(tmpDir);

    // (a) Forbidden sink in docs/showcase-shared.js
    writeFile(tmpDir, 'docs/showcase-shared.js', 'function bad(el) { el.innerHTML = "x"; }\n');
    const resSink = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.notEqual(resSink.code, 0, 'innerHTML in showcase-shared.js must fail');
    assert.match(resSink.stderr + resSink.stdout, /showcase-shared\.js|innerHTML/i);
    fs.unlinkSync(path.join(tmpDir, 'docs/showcase-shared.js'));

    // (b) Personal-plugin residue in docs/deep-dive-front-doors.js
    const origPart1Js = fs.readFileSync(path.join(tmpDir, 'docs/deep-dive-front-doors.js'), 'utf8');
    writeFile(tmpDir, 'docs/deep-dive-front-doors.js', `${origPart1Js}\n// imported plugins residue\n`);
    const resResidue = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.notEqual(resResidue.code, 0, 'imported plugins residue in Part 1 JS must fail');
    assert.match(resResidue.stderr + resResidue.stdout, /residue|imported plugins/i);
    writeFile(tmpDir, 'docs/deep-dive-front-doors.js', origPart1Js);

    // (c) Missing DDS-REQ-11/13/15 marker on index.html
    const origIndex = fs.readFileSync(path.join(tmpDir, 'docs/index.html'), 'utf8');
    writeFile(tmpDir, 'docs/index.html', '<!DOCTYPE html><html><body>No markers</body></html>\n');
    const resMarker = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.notEqual(resMarker.code, 0, 'Missing DDS-REQ markers on index.html must fail');
    assert.match(resMarker.stderr + resMarker.stdout, /hero-credits-pill|impact-strip/i);
    writeFile(tmpDir, 'docs/index.html', origIndex);

    // (d) Clean workspace passes
    const ok = runChecker(['--root', tmpDir, '--all', '--full']);
    assert.equal(ok.code, 0, ok.stderr + ok.stdout);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// Name the Break: catches regressions in FlowDeepDiveKit ?track= state machine, <select> propagation, and renderPlainEnglishWhy idempotency
test('runtime: FlowDeepDiveKit getActiveTrack, renderSeriesBar, and renderPlainEnglishWhy handle edge cases safely', () => {
  function createStubElement(tag) {
    const attrs = Object.create(null);
    const listeners = Object.create(null);
    const node = {
      tagName: tag.toUpperCase(),
      className: '',
      textContent: '',
      href: '',
      value: '',
      id: '',
      selected: false,
      children: [],
      parentNode: null,
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null; },
      appendChild(child) {
        child.parentNode = node;
        node.children.push(child);
        return child;
      },
      insertBefore(child, ref) {
        child.parentNode = node;
        const idx = node.children.indexOf(ref);
        if (idx === -1) node.children.push(child);
        else node.children.splice(idx, 0, child);
        return child;
      },
      removeChild(child) {
        const idx = node.children.indexOf(child);
        if (idx !== -1) node.children.splice(idx, 1);
        child.parentNode = null;
        return child;
      },
      addEventListener(type, fn) {
        (listeners[type] = listeners[type] || []).push(fn);
      },
      querySelector(sel) {
        const targetCls = sel.startsWith('.') ? sel.slice(1) : null;
        for (const ch of node.children) {
          if (targetCls && ch.className.split(/\s+/).includes(targetCls)) return ch;
          const found = ch.querySelector(sel);
          if (found) return found;
        }
        return null;
      },
      findAll(predicate, acc = []) {
        if (predicate(node)) acc.push(node);
        for (const ch of node.children) ch.findAll(predicate, acc);
        return acc;
      }
    };
    Object.defineProperty(node, 'firstChild', { get() { return node.children[0] || null; } });
    return node;
  }

  function loadKitWithSearch(search) {
    const mockDoc = {
      createElement: (tag) => createStubElement(tag),
      createTextNode: (text) => ({ tagName: '#text', textContent: String(text), children: [], findAll: () => [] }),
      getElementById: () => null,
      addEventListener: () => {}
    };
    const mockWin = {
      location: { search, href: '' },
      history: { replaceState: () => {} },
      addEventListener: () => {}
    };
    const ctx = { window: mockWin, document: mockDoc, URLSearchParams, encodeURIComponent };
    vm.createContext(ctx);
    for (const rel of ['docs/showcase-shared.js', 'docs/deep-dive-series-manifest.js', 'docs/deep-dive-kit.js']) {
      vm.runInContext(fs.readFileSync(path.resolve(REPO_ROOT, rel), 'utf8'), ctx, { filename: rel });
    }
    return { kit: mockWin.FlowDeepDiveKit, manifest: mockWin.FLOW_DEEP_DIVE_MANIFEST, doc: mockDoc };
  }

  // (a) Unknown ?track= falls back to null
  const unk = loadKitWithSearch('?track=does-not-exist');
  assert.equal(unk.kit.getActiveTrack(unk.manifest, 'setup'), null);

  // (b) Valid ?track= on an off-track slug falls back to null
  const track = unk.manifest.tracks[0];
  const offSlug = unk.manifest.parts.find((p) => !track.slugs.includes(p.slug)).slug;
  const offCtx = loadKitWithSearch(`?track=${track.id}`);
  assert.equal(offCtx.kit.getActiveTrack(offCtx.manifest, offSlug), null);

  // (c) Step 1 of N renders distinct top/bottom aria-label, Exit Path without ?track=, and <select> preserving/dropping ?track=
  const firstSlug = track.slugs[0];
  const slotTop = createStubElement('div');
  offCtx.kit.renderSeriesBar(slotTop, firstSlug, 'series-jump-top');
  const navTop = slotTop.children[0];
  assert.equal(navTop.getAttribute('aria-label'), 'Technical Deep Dive series navigation (top)');
  const exitLink = navTop.findAll((n) => n.className === 'series-exit-link')[0];
  assert.ok(exitLink, 'Expected Exit Path link');
  assert.equal(exitLink.href.includes('?track='), false, 'Exit Path must drop ?track=');
  assert.match(navTop.findAll((n) => n.className === 'series-path-badge')[0].textContent, new RegExp(`Step 1 of ${track.slugs.length}`));

  const options = navTop.findAll((n) => n.tagName === 'OPTION');
  const inTrackPart = offCtx.manifest.parts.find((p) => p.slug === track.slugs[1]);
  const offTrackPart = offCtx.manifest.parts.find((p) => p.slug === offSlug);
  const inOpt = options.find((o) => o.value.includes(inTrackPart.pageHref));
  const outOpt = options.find((o) => o.value.includes(offTrackPart.pageHref));
  assert.ok(inOpt && inOpt.value.endsWith(`?track=${track.id}`), 'In-track <option> must keep ?track=');
  assert.ok(outOpt && !outOpt.value.includes('?track='), 'Off-track <option> must drop ?track=');

  const slotBottom = createStubElement('div');
  offCtx.kit.renderSeriesBar(slotBottom, track.slugs[track.slugs.length - 1], 'series-jump-bottom');
  assert.equal(slotBottom.children[0].getAttribute('aria-label'), 'Technical Deep Dive series navigation (bottom)');

  // (d) renderPlainEnglishWhy inserts before .grid-3 and is idempotent on repeat calls
  const target = createStubElement('div');
  const grid = createStubElement('div');
  grid.className = 'grid-3';
  target.appendChild(grid);
  offCtx.kit.renderPlainEnglishWhy(target, firstSlug);
  offCtx.kit.renderPlainEnglishWhy(target, firstSlug);
  const boxes = target.findAll((n) => n.className === 'why-this-matters');
  assert.equal(boxes.length, 1, 'renderPlainEnglishWhy must be idempotent');
  assert.equal(target.children[0], boxes[0], 'why-this-matters must precede .grid-3');
});
