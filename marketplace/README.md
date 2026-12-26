# WorkFlow Skills

A unified Antigravity plugin bundling all 9 `/flow-*` development workflow skills, 4 always-on engineering guardrail rule sets, and 7 on-demand topic rules for structured, verified software delivery.

## Install

Install from the Antigravity Plugin Marketplace (`WorkFlow Skills`) or via the CLI:

```bash
agy plugin install https://github.com/jigcrafted/workflow-skills
```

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

## Always-On Rules (`rules/AGENTS.md`)

When this plugin is enabled, the merged `rules/AGENTS.md` file applies 4 compact rule sets unconditionally:

1. **Project Map & Low-Token Routing (`flow-project-map`)** — Check `docs/PROJECT_MAP.md` before broad scans and keep mapped paths accurate.
2. **Architectural Guardrails (`flow-refactor-audit`)** — Shared Front Doors, explicit states, async safety, data/security parity, and modularity.
3. **Mandatory Plan & Approval Gate (`flow-research-resolve`)** — Present a reviewable plan and wait for explicit approval before non-trivial edits.
4. **Execution Floor, Test Quality & Rigor (`flow-spec-check`)** — No suppressions/stubs/skipped tests, evidence before done, prove-it tests, and honest verification.

## On-Demand Topic Rules (`rules/<topic>.md`, 7)

Loaded automatically only when relevant (`trigger: model_decision`):

- `day-0-greenfield.md`
- `receiving-code-review.md`
- `reliability-loop.md`
- `shared-code-buckets.md`
- `storage-data-integrity.md`
- `test-quality.md`
- `ui-screens-and-debug-ids.md`

## Privacy, Security & Portability

- **Pure local content**: Markdown, JSON, and SVG only.
- **Zero telemetry**: No analytics, tracking, or usage reporting.
- **Zero network calls**: No remote fetches or external API calls.
- **Zero bundled scripts or binaries**: Cross-platform across macOS, Linux, and Windows.

## License

MIT License — Copyright (c) 2026 JigCrafted. See [LICENSE](LICENSE).
