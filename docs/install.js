(function () {
  'use strict';

  var FENCE_START = '<!-- >>> workflow-skills always-on rules >>> -->';
  var FENCE_END = '<!-- <<< workflow-skills always-on rules <<< -->';

  var PATHS = [
    {
      id: 'antigravity',
      shortLabel: 'Google Antigravity (Native)',
      title: 'Native Plugin Install & Safe Uninstall (Windows / macOS / Linux)',
      when: 'Best when: You run Google Antigravity IDE or the agy CLI',
      accentVar: 'var(--stage-1)',
      summary: 'Install only the 9 /flow-* skills, merged rules/AGENTS.md, and 7 on-demand topic rules from jigcrafted/workflow-skills (zero third-party plugins, zero edits to user rule files or workspace code).',
      note: 'Isolated plugin install with explicit always-on disclosure and clean backup-based uninstall',
      steps: [
        'Review "Before you install" below to see what the 4 always-on rules enforce.',
        'Install the unified plugin with agy plugin install https://github.com/jigcrafted/workflow-skills (or use scripts/sync-plugins.ps1 -Direction PushToGlobal in a contributor clone).',
        'Verify parity with scripts/validate-suite.ps1 -CheckGlobalParity if syncing from a local clone.',
        'To remove later, run agy plugin uninstall workflow-skills or scripts/sync-plugins.ps1 -Uninstall.'
      ]
    },
    {
      id: 'other-agents',
      shortLabel: 'Other Agents (Claude, Codex, Cursor...)',
      title: 'Consent-Gated Import & Native Conversion Prompt',
      when: 'Best when: You use Claude Code, Codex CLI, Cursor, Windsurf, OpenCode, or Cline',
      accentVar: 'var(--stage-2)',
      summary: 'Reads only the clean release repo (jigcrafted/workflow-skills), asks 4 setup questions including Always-On Rules Consent, waits for explicit file approval, and prints an Uninstall Summary.',
      note: 'Supports isolated rule files, fenced append markers, or Skills-Only mode without nagging',
      steps: [
        'Copy the universal conversion prompt below and paste it into your coding agent.',
        'Answer its 4 setup questions (install scope, Firebase/Firestore scope, model lineup, and always-on rule mode: isolated file, fenced append, or skills-only).',
        'Review the exact file plan it presents and approve before any rule or skill file is created or edited.',
        'Keep the Uninstall Summary it prints at the end—or use the approval-gated Uninstall Prompt anytime.'
      ]
    }
  ];

  var RAMIFICATION_ROWS = [
    {
      rule: '1. Project Map & Low-Token Routing (flow-project-map)',
      withRule: 'Checks docs/PROJECT_MAP.md before broad directory scans, keeps mapped paths current, and flags unfinished safe experiments.',
      ifSkipped: 'Agents may scan directories broadly on each turn (higher token use) and forget to keep docs/PROJECT_MAP.md updated unless you ask.'
    },
    {
      rule: '2. Mandatory Plan & Approval Gate (flow-research-resolve)',
      withRule: 'Presents a reviewable plan and waits for explicit Approve before non-trivial edits, risk zones, or multi-file changes.',
      ifSkipped: 'Outside /flow-plan, the agent may edit files directly without pausing for a formal Approve gate unless you explicitly ask for a plan first.'
    },
    {
      rule: '3. Execution Floor & Test Quality (flow-spec-check)',
      withRule: 'Bans lint suppressions, skipped tests, empty catches, prod TODO stubs, and --no-verify; requires evidence before claiming done.',
      ifSkipped: 'No automatic always-on check blocks suppressions, weakened assertions, or premature "should pass" claims outside explicit review skills.'
    },
    {
      rule: '4. Architectural Guardrails / Front Doors (flow-refactor-audit)',
      withRule: 'Enforces Laws 1-5 continuously: reuse existing Front Doors, explicit state unions, async safety, server-side auth, and modularity.',
      ifSkipped: 'Duplicate helpers, boolean flag soup, or missing async/auth guards are caught only when you run /flow-refactor-audit or /flow-security-audit.'
    }
  ];

  var AGY_COMMANDS = [
    {
      title: '1. Recommended: Install unified plugin via agy CLI',
      meta: 'Clean 9-skill bundle from jigcrafted/workflow-skills (zero third-party plugins)',
      code: 'agy plugin install https://github.com/jigcrafted/workflow-skills'
    },
    {
      title: '2. Contributor clone: Push the 9 /flow-* plugins (Windows)',
      meta: 'Staging-atomic sync to ~/.gemini/config/plugins/ with 4-rule disclosure',
      code: 'git clone https://github.com/kmbrady1a-prog/workFlow-Skills.git\ncd workFlow-Skills\npowershell -ExecutionPolicy Bypass -File .\\scripts\\sync-plugins.ps1 -Direction PushToGlobal'
    },
    {
      title: '3. Contributor clone: Verify manifests, rule caps & parity',
      meta: 'Read-only check confirming 9 plugins, line/byte caps, and SHA-256 parity',
      code: 'powershell -ExecutionPolicy Bypass -File .\\scripts\\validate-suite.ps1 -CheckGlobalParity'
    },
    {
      title: '4. Optional: Pull live edits back into contributor clone',
      meta: 'Syncs global tweaks in the 9 /flow-* plugins back into Git',
      code: 'powershell -ExecutionPolicy Bypass -File .\\scripts\\sync-plugins.ps1 -Direction PullFromGlobal'
    }
  ];

  var UNINSTALL_COMMANDS = [
    {
      title: '1. Unified plugin uninstall (agy CLI)',
      meta: 'Removes workflow-skills plugin installed from jigcrafted/workflow-skills or Marketplace',
      code: 'agy plugin uninstall workflow-skills'
    },
    {
      title: '2. Contributor clone: Preview uninstall (-WhatIf)',
      meta: 'Dry-run showing which of the 9 /flow-* folders would move to backup',
      code: 'powershell -ExecutionPolicy Bypass -File .\\scripts\\sync-plugins.ps1 -Uninstall -WhatIf'
    },
    {
      title: '3. Contributor clone: Safe backup-based uninstall',
      meta: 'Moves the 9 /flow-* folders to a timestamped backup and prints a restore command',
      code: 'powershell -ExecutionPolicy Bypass -File .\\scripts\\sync-plugins.ps1 -Uninstall'
    }
  ];

  var MAPPING_ROWS = [
    { layer: '1. Package & Skill Layout', agy: 'skills/flow-*/ (SKILL.md + references/) from jigcrafted/workflow-skills', target: 'Copy all 9 flow-* skill folders into your native skills/commands directory; zero third-party plugins, scripts/, or docs/.' },
    { layer: '2. Always-On Rules (Consent-Gated)', agy: 'Merged rules/AGENTS.md (4 compact rule sets)', target: 'With explicit approval: (a) isolated dedicated rule file, (b) fenced block in CLAUDE.md/AGENTS.md, or (c) skip (Skills-Only mode).' },
    { layer: '3. Conditional Topic Rules', agy: '7 rules/<topic>.md files (trigger: model_decision)', target: 'Map to native path/glob rules or load on demand from references/.' },
    { layer: '4. Project Context Kit & Logs', agy: 'GEMINI.md (<= 120 lines) + docs/PROJECT_MAP.md (<= 200 lines) + references/', target: 'Map GEMINI.md to native root file (e.g. CLAUDE.md / AGENTS.md) while keeping existing org docs and PROJECT_MAP.md intact.' },
    { layer: '5. Tools, Plan Gate & Subagents', agy: 'ask_question, exit_plan_mode, appDataDir, invoke_subagent (flash/inherit), firestore-rules-author', target: 'Translate to native interactive questions, Plan Mode, local scratch reports, subagent tiers, and web/browser tools.' },
    { layer: '6. Operational Hygiene & Check', agy: 'model-routing.md + Install Check + Uninstall Summary', target: 'Rewrite model-routing.md to your lineup, adapt Install Check if Skills-Only was chosen, verify links, and print an Uninstall Summary.' }
  ];

  var UNIVERSAL_PROMPT = [
    'I want to install and convert the `/flow-*` engineering workflow suite from the clean release repository `https://github.com/jigcrafted/workflow-skills` into your native agent/IDE environment.',
    '',
    'First, inspect (or clone) `https://github.com/jigcrafted/workflow-skills` — it contains ONLY the 9 `skills/flow-*/` folders (`flow-project-map`, `flow-discuss-design`, `flow-spec-check`, `flow-plan`, `flow-debug`, `flow-research-resolve`, `flow-refactor-audit`, `flow-security-audit`, `flow-qa`), the merged `rules/AGENTS.md`, and the 7 on-demand topic rules in `rules/<topic>.md`. (Zero third-party plugins, zero `scripts/`, zero `docs/`.)',
    '',
    'Installing this suite must create ZERO Front Doors, touch ZERO application code or design-system tokens, and NEVER silently modify my existing team rule files (`CLAUDE.md`, `AGENTS.md`, `.cursor/rules/`, etc.).',
    '',
    'Before writing or modifying ANY file, inspect your harness capabilities and ask me these 4 brief questions:',
    '1. Install globally (user-wide) or locally in a specific project?',
    '2. Do I use Firebase/Firestore (keep vs. omit Firestore overlays and `firestore-rules-author` delegation)?',
    '3. Which model lineup should populate `model-routing.md` for Light / Standard / Deep / Parallel work (or say "default" for generic Fast/Standard/Deep tiers)?',
    '4. **Always-On Rules Consent**: Explain briefly why the 4 always-on rules (*Project Map*, *Plan Approval Gate*, *Execution Floor & Test Quality*, and *Architectural Guardrails / Front Doors*) are core to how the suite runs, and ask which mode I want:',
    '   - `(a) Isolated dedicated rule file(s)` where supported (e.g., `.cursor/rules/workflow-skills.mdc`, `.claude/rules/workflow-skills.md`) — zero edits to my existing rule files.',
    '   - `(b) Fenced append` to my existing `CLAUDE.md` / `AGENTS.md`, strictly wrapped inside `' + FENCE_START + '` and `' + FENCE_END + '` markers so it can be removed cleanly later.',
    '   - `(c) Skills-only` — skip the 4 always-on rules (list which guardrails become manual, and adapt/remove `Install Check` nagging in the converted `SKILL.md` files so Skills-Only mode works without repeated warnings).',
    '',
    '**Pre-Write Permission Gate (Mandatory)**: After I answer, list the EXACT file paths you plan to create or edit (and any fenced marker block you plan to append), confirm you will NOT overwrite or delete any existing team rules, and WAIT for my explicit confirmation before writing or modifying anything.',
    '',
    'Once approved, convert all 9 `/flow-*` skills as a set using these rules:',
    '1. **Skills Layout**: Copy each `skills/flow-*/` (`SKILL.md` + `references/`) into your native skills/commands directory, preserving `/flow-*` names and `references/*.md` links. Drop Antigravity-only packaging (`plugin.json`, `assets/logo.svg`).',
    '2. **Rules**: Apply only the mode I approved in Question 4 (`isolated-file`, `fenced-append` inside the exact markers above, or `skills-only`). Convert the 7 topic rules in `rules/` (`day-0-greenfield.md`, `receiving-code-review.md`, `reliability-loop.md`, `shared-code-buckets.md`, `storage-data-integrity.md`, `test-quality.md`, `ui-screens-and-debug-ids.md`) into native conditional/glob rules or on-demand `references/`.',
    '3. **Project Context File**: Remap `GEMINI.md` references to your native root instruction filename while keeping `docs/PROJECT_MAP.md`, `docs/BACKLOG.md`, `docs/lessons.md`, `docs/RUNBOOK.md`, `docs/CHANGELOG.md`, and `<= 120` / `<= 200` line caps intact. Never overwrite an existing team file.',
    '4. **Antigravity Primitives**: Map `ask_question` (interactive prompt or numbered plain text), `<appDataDir>/brain/<conversation-id>/implementation_plan.md` + `ArtifactMetadata` + `exit_plan_mode` (native Plan Mode or `.agent-plans/implementation_plan.md`, keeping hard no-edit-before-Approve), `*_report.md` outputs, `invoke_subagent` (`"flash"` / `"inherit"`, keeping zero-history isolation and Mode 3 Doubt on `"inherit"`+ or explicit sequential fallback), plain-Git recipes (`refs/flow/before/*`, `refs/flow/tests-red/*`, `ready-*`/`live-*`, `hotfix/*`), `firestore-rules-author`, and web/browser tools.',
    '5. **Model Routing & `Install Check`**: Rewrite `model-routing.md` with my lineup, strip Gemini-only caching notes, and if I chose `skills-only`, adapt/remove `Install Check` nagging across all 9 converted `SKILL.md` files.',
    '6. **Verify & Print Uninstall Summary**: Confirm all relative links resolve and zero unmapped Antigravity tokens (`ask_question`, `exit_plan_mode`, `invoke_subagent`, `appDataDir`, `ArtifactMetadata`, `model_decision`) remain. Finish with an **Uninstall Summary** listing every created file, any fenced marker block added, and confirmation that zero existing team rules or application code were modified.'
  ].join('\n');

  var UNINSTALL_PROMPT = [
    'I want to cleanly uninstall the `/flow-*` (`workflow-skills`) suite without touching any of my existing team rules, shared code, or project documentation.',
    '',
    'First, run a READ-ONLY inspection and locate only WorkFlow-Skills artifacts:',
    '1. Installed `/flow-*` skill/plugin folders (`flow-discuss-design`, `flow-spec-check`, `flow-research-resolve`, `flow-refactor-audit`, `flow-security-audit`, `flow-project-map`, `flow-debug`, `flow-qa`, `flow-plan`, or `workflow-skills`).',
    '2. Dedicated rule files created solely for WorkFlow-Skills (e.g., `.cursor/rules/workflow-skills.mdc`, `.claude/rules/workflow-skills.md`, or `workflow-skills*`).',
    '3. Fenced rule blocks wrapped strictly inside `' + FENCE_START + '` and `' + FENCE_END + '` inside existing rule files (`CLAUDE.md`, `AGENTS.md`, etc.).',
    '',
    '**Approval Gate (Mandatory)**: Before deleting or editing ANY file, present an explicit **Removal Plan** listing:',
    '- Every file/folder that would be removed.',
    '- Every file where ONLY the fenced `workflow-skills` marker block would be stripped (showing the surrounding team rules remain untouched).',
    '- Explicit confirmation that existing team rules, application code, and repo-local project docs (`GEMINI.md`, `docs/PROJECT_MAP.md`, `docs/specs/`, `docs/FLOW_STATUS.md`, `docs/BACKLOG.md`, `docs/lessons.md`, `scripts/save-guard.sh`) will NOT be deleted or modified.',
    '',
    'WAIT for my explicit approval. Only after I approve, perform the removal (preferring a reversible backup when appropriate) and print a final **Verification Summary** listing what was removed, what stayed untouched, and confirming zero stray `workflow-skills` marker blocks remain.'
  ].join('\n');

  var activeMode = 0;
  var S = window.FlowShowcase;
  if (!S) return;
  var byId = S.byId;
  var clearNode = S.clearNode;
  var el = S.el;

  function buildCopyCard(title, metaText, codeText, btnLabel) {
    var card = el('article', 'prompt-item');
    var head = el('div', 'prompt-head');
    var meta = el('div');
    meta.appendChild(el('h3', '', title));
    meta.appendChild(el('p', 'prompt-meta', metaText));
    var btn = el('button', 'copy-btn', btnLabel);
    btn.type = 'button';
    btn.addEventListener('click', function () { S.copyText(codeText, btn, btnLabel, 'Copied'); });
    head.appendChild(meta);
    head.appendChild(btn);
    var pre = el('pre', 'prompt-pre');
    pre.appendChild(el('code', '', codeText));
    card.appendChild(head);
    card.appendChild(pre);
    return card;
  }

  function renderWorkbench() {
    S.renderSegTabs(
      byId('install-mode-tabs'),
      PATHS,
      function (_p, idx) { return idx === activeMode; },
      function (p) { return p.shortLabel; },
      function (_p, idx) { activeMode = idx; renderWorkbench(); },
      { panelId: 'install-mode-panel', idPrefix: 'install-tab' }
    );

    var cur = PATHS[activeMode];
    var panel = byId('install-mode-panel');
    panel.setAttribute('aria-labelledby', 'install-tab-' + activeMode);
    clearNode(panel);
    var left = el('div');
    var bar = el('div', 'stage-bar');
    bar.style.background = cur.accentVar;
    left.appendChild(bar);
    left.appendChild(el('p', 'stage-when', cur.when));
    left.appendChild(el('h3', '', cur.title));
    left.appendChild(el('p', 'muted', cur.summary));
    left.appendChild(el('p', 'stage-skills', cur.note));

    var right = el('div');
    var ol = el('ol', 'stage-steps');
    cur.steps.forEach(function (s) { ol.appendChild(el('li', '', s)); });
    right.appendChild(ol);
    panel.appendChild(left);
    panel.appendChild(right);
  }

  function renderStatic() {
    var ramTbody = byId('ramifications-tbody');
    if (ramTbody) {
      clearNode(ramTbody);
      RAMIFICATION_ROWS.forEach(function (r) {
        var tr = el('tr');
        var td1 = el('td'); td1.appendChild(el('strong', '', r.rule));
        tr.appendChild(td1);
        tr.appendChild(el('td', '', r.withRule));
        tr.appendChild(el('td', '', r.ifSkipped));
        ramTbody.appendChild(tr);
      });
    }

    var cmdGrid = byId('agy-commands-grid');
    clearNode(cmdGrid);
    AGY_COMMANDS.forEach(function (c) {
      cmdGrid.appendChild(buildCopyCard(c.title, c.meta, c.code, 'Copy command'));
    });

    var tbody = byId('mapping-tbody');
    clearNode(tbody);
    MAPPING_ROWS.forEach(function (r) {
      var tr = el('tr');
      var td1 = el('td'); td1.appendChild(el('strong', '', r.layer));
      tr.appendChild(td1);
      tr.appendChild(el('td', '', r.agy));
      tr.appendChild(el('td', '', r.target));
      tbody.appendChild(tr);
    });

    var slot = byId('conversion-prompt-slot');
    clearNode(slot);
    slot.appendChild(buildCopyCard(
      'Universal Agent Import & Conversion Prompt',
      'Targets jigcrafted/workflow-skills · 4 consent questions · pre-write approval gate · Uninstall Summary',
      UNIVERSAL_PROMPT,
      'Copy prompt'
    ));

    var uninstallGrid = byId('uninstall-commands-grid');
    if (uninstallGrid) {
      clearNode(uninstallGrid);
      UNINSTALL_COMMANDS.forEach(function (c) {
        uninstallGrid.appendChild(buildCopyCard(c.title, c.meta, c.code, 'Copy command'));
      });
    }

    var uninstallSlot = byId('uninstall-prompt-slot');
    if (uninstallSlot) {
      clearNode(uninstallSlot);
      uninstallSlot.appendChild(buildCopyCard(
        'Universal Approval-Gated Uninstall Prompt',
        'Usable in Antigravity, Claude Code, Codex CLI, Cursor, Windsurf, OpenCode, or Cline',
        UNINSTALL_PROMPT,
        'Copy uninstall prompt'
      ));
    }
  }

  renderWorkbench();
  renderStatic();
  S.bindChrome();
})();
