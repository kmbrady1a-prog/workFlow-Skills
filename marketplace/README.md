# WorkFlow Skills

A unified Antigravity plugin bundling all 9 `/flow-*` development workflow skills, 4 always-on engineering guardrail rule sets, and 7 on-demand topic rules for structured, verified software delivery.

## Safe for Existing Teams & Architecture

- **Zero code or design-system changes on install**: Installing this plugin creates **zero** Front Doors and never modifies your application code, theme tokens, shared UI libraries, or existing team rule files (`CLAUDE.md`, `AGENTS.md`, `.cursor/rules/`).
- **Catalogs existing architecture**: On existing codebases, `/flow-project-map` discovers and documents your team's existing shared modules in `docs/PROJECT_MAP.md` without moving or overwriting them. Your project-level rules always take precedence.
- **Strictly the 9 `/flow-*` skills**: Zero bundled third-party plugins, zero telemetry, zero network calls, and zero bundled scripts or binaries.

## Install

Install from the Antigravity Plugin Marketplace (`WorkFlow Skills`) or via the CLI:

```bash
agy plugin install https://github.com/jigcrafted/workflow-skills
```

> **Cross-agent note**: If porting these files to another agent (Claude Code, Codex CLI, Cursor, Windsurf, OpenCode, Cline), choose explicitly between **(a)** isolated dedicated rule files, **(b)** a fenced block inside `<!-- >>> workflow-skills always-on rules >>> -->` / `<!-- <<< workflow-skills always-on rules <<< -->`, or **(c)** **Skills-Only** mode (never edit existing team rule files without explicit user approval).

## Included `/flow-*` Skills (9)

| Command | Purpose |
| :--- | :--- |
| `/flow-discuss-design` | Turn an app idea, rough notes, or legacy docs into clarified requirements, slices, and a spec. |
| `/flow-spec-check` | Stress-test specs, audit implementations for drift, and vet high-stakes diffs. |
| `/flow-research-resolve` | Investigate existing code, multi-file issues, and solution options before editing. |
| `/flow-project-map` | Initialize a repo map (`GEMINI.md` + `docs/PROJECT_MAP.md`), audit stale paths, and track readiness. |
| `/flow-plan` | Plan and execute thin vertical slices with tests-first checks, snapshots, and close-out verification. |
| `/flow-debug` | Fast-start diagnosis for localized bugs, stack traces, failing tests, and UI defects. |
| `/flow-refactor-audit` | Audit architecture, state safety, concurrency, and code health across 17 lenses. |
| `/flow-security-audit` | Threat-model sensitive designs and run OWASP Top 10:2025 red-team security reviews. |
| `/flow-qa` | Run functional walkthroughs, E2E regressions, desktop/mobile visual sweeps, and release checks. |

## Always-On Rules (`rules/AGENTS.md`) — What Happens If Skipped

When this plugin is enabled, the merged `rules/AGENTS.md` file applies 4 compact rule sets unconditionally. If you intentionally run **Skills-Only** mode without these rules, existing team rules stay untouched and the corresponding checks become manual instead of automatic:

| Always-On Rule | With Rule Active | If Skipped (Skills-Only Mode) |
| :--- | :--- | :--- |
| **1. Project Map & Low-Token Routing (`flow-project-map`)** | Checks `docs/PROJECT_MAP.md` before broad scans and keeps mapped paths accurate. | Agents may scan broadly (more tokens) and skip map updates unless asked. |
| **2. Architectural Guardrails (`flow-refactor-audit`)** | Enforces Front Doors, explicit states, async safety, server-side auth, and modularity continuously. | Duplicated helpers, boolean soup, or missing guards are caught only during audits. |
| **3. Mandatory Plan & Approval Gate (`flow-research-resolve`)** | Presents a reviewable plan and waits for explicit approval before non-trivial edits. | Outside `/flow-plan`, agents may edit directly unless asked to plan first. |
| **4. Execution Floor, Test Quality & Rigor (`flow-spec-check`)** | Bans suppressions/stubs/skipped tests/`--no-verify` and requires evidence before done. | No always-on block prevents shortcuts or premature "should pass" claims. |

## On-Demand Topic Rules (`rules/<topic>.md`, 7)

Loaded automatically only when relevant (`trigger: model_decision`):

- `day-0-greenfield.md`
- `receiving-code-review.md`
- `reliability-loop.md`
- `shared-code-buckets.md`
- `storage-data-integrity.md`
- `test-quality.md`
- `ui-screens-and-debug-ids.md`

## Uninstall Cleanly (Approval-Gated)

Remove the plugin cleanly in Antigravity:

```bash
agy plugin uninstall workflow-skills
```

- For manual or cross-agent installs, remove only the 9 `flow-*` skill folders, any dedicated `workflow-skills*` rule file, and any fenced block between `<!-- >>> workflow-skills always-on rules >>> -->` and `<!-- <<< workflow-skills always-on rules <<< -->` after reviewing and approving the exact Removal Plan.
- Existing team rules, application code, and repo-local project docs (`GEMINI.md`, `docs/PROJECT_MAP.md`, `docs/specs/`, `docs/FLOW_STATUS.md`, `docs/BACKLOG.md`, `docs/lessons.md`, `scripts/save-guard.sh`) are **never** deleted automatically.

## Privacy, Security & Portability

- **Pure local content**: Markdown, JSON, and SVG only.
- **Zero telemetry**: No analytics, tracking, or usage reporting.
- **Zero network calls**: No remote fetches or external API calls.
- **Zero bundled scripts or binaries**: Cross-platform across macOS, Linux, and Windows.

## License

MIT License — Copyright (c) 2026 JigCrafted. See [LICENSE](LICENSE).
