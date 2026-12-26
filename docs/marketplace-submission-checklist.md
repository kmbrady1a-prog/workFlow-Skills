# Antigravity Plugin Marketplace Submission Checklist — WorkFlow Skills

> **Authoring-Repo Only**: Keep this file in `workFlow-Skills/docs/`. It is never exported to `https://github.com/jigcrafted/workflow-skills`.
>
> **Manual Gate**: Submitting the Marketplace listing is a manual action by the maintainer — never auto-submitted.

---

## 1. Verified Listing Metadata (from `marketplace/plugin.json`)

| Form Field | Value |
| :--- | :--- |
| **Schema** | `https://antigravity.google/schemas/v1/plugin.json` |
| **Plugin ID (`name`)** | `workflow-skills` |
| **Display Name** | `WorkFlow Skills` |
| **Version** | `1.0.0` |
| **Description** | `Complete 9-skill /flow-* development workflow suite with project mapping, spec checks, thin-slice planning, audits, QA, and always-on engineering guardrails.` |
| **Author Name** | `JigCrafted` |
| **Author URL** | `https://github.com/jigcrafted` |
| **Homepage** | `https://github.com/jigcrafted` |
| **Repository URL** | `https://github.com/jigcrafted/workflow-skills` |
| **Release Commit (`main`)** | `85b8c2f6c5edc16eb5df2e7edc688b47d00d7f75` |
| **Logo** | `assets/logo.svg` (`256×256`, square `viewBox`, transparent background, high contrast on light/dark themes) |
| **License** | MIT License (`Copyright (c) 2026 JigCrafted`) |
| **Suggested Prompt 1** | `/flow-discuss-design Help me turn a rough feature idea into a clear requirements spec` |
| **Suggested Prompt 2** | `/flow-plan Start the next slice from my requirements spec with tests-first checks` |
| **Suggested Prompt 3** | `/flow-project-map Map this repository and build a low-token PROJECT_MAP.md` |

---

## 2. Component & Always-On Rule Disclosure

- **Slash Commands / Skills (9)**:
  `/flow-discuss-design`, `/flow-spec-check`, `/flow-research-resolve`, `/flow-project-map`, `/flow-plan`, `/flow-debug`, `/flow-refactor-audit`, `/flow-security-audit`, `/flow-qa`
- **Always-On Rules (`rules/AGENTS.md`, `5549 / 6000` bytes, no YAML frontmatter — unconditionally active when plugin is enabled)**:
  1. **Project Map & Low-Token Routing (`flow-project-map`)** — Check `docs/PROJECT_MAP.md` before broad scans and keep mapped paths accurate.
  2. **Architectural Guardrails (`flow-refactor-audit`)** — Shared Front Doors, explicit states, async safety, data/security parity, and modularity.
  3. **Mandatory Plan & Approval Gate (`flow-research-resolve`)** — Present a reviewable plan and wait for explicit approval before non-trivial edits.
  4. **Execution Floor, Test Quality & Rigor (`flow-spec-check`)** — No suppressions/stubs/skipped tests, evidence before done, prove-it tests, and honest verification.
- **On-Demand Topic Rules (`rules/<topic>.md`, 7, `trigger: model_decision`)**:
  `day-0-greenfield.md`, `receiving-code-review.md`, `reliability-loop.md`, `shared-code-buckets.md`, `storage-data-integrity.md`, `test-quality.md`, `ui-screens-and-debug-ids.md`
- **Agents / Hooks / MCP Servers / Sidecars / Themes**: `0` each.
- **Excluded Third-Party Plugins**: `deep-research`, `gemini-frontend-design`, and `floorplan` are strictly excluded (`0` files exported).

---

## 3. Privacy, Security & Portability Posture

- **Pure local content**: Markdown, JSON, and SVG only (`54` files total).
- **Zero telemetry**: No analytics, tracking, or usage reporting.
- **Zero external network calls**: No remote fetches or external API calls.
- **Zero bundled runtime scripts or binaries**: Cross-platform across macOS, Linux, and Windows (no PowerShell scripts, no Windows drive/UNC paths).
- **Clean identity & history**: `git log --format="%an <%ae> %cn <%ce> %B"` on `jigcrafted/workflow-skills` contains only `JigCrafted <jigcrafted@users.noreply.github.com>` (unsigned commit, `0` matches for personal handles or unallowlisted emails).

---

## 4. Pre-Submission Verification Evidence (`2026-12-25`)

- [x] `scripts/validate-suite.ps1 -MarketplaceBundlePath <staged>`: `PASSED (0 issues)` (`5549 / 6000` B `AGENTS.md`, `120671 / 122500` B combined, `81` relative links resolved inside bundle, `54` files clean for privacy/portability).
- [x] `agy plugin validate --strict https://github.com/jigcrafted/workflow-skills` (`agy 1.6.4`): `skills 9 · agents 0 · rules 8 · hooks 0 · mcpServers 0 · sidecars 0 · themes 0` -> `✔ Validation passed`.
- [x] Isolated `agy plugin install https://github.com/jigcrafted/workflow-skills` (temporary `USERPROFILE`/`HOME`, torn down after test): `9` skills + `8` rules installed cleanly; `agy plugin list` reported `workflow-skills (enabled, 1.0.0)`.
- [x] Release repo `git log` privacy scan: `PASS` (`JigCrafted <jigcrafted@users.noreply.github.com>` only).
- [x] Active environment isolation (`MKT-NFR-01`): `workFlow-Skills` `main` unchanged (`d1247d457736b2f51f0c7ef541de6cca01233ab4`) and `~/.gemini/config/plugins/` untouched (`301` files).

---

## 5. Manual Submission Step

- **Docs & Submission Portal**: `https://antigravity.google/docs/plugins`
- **Before clicking Submit**:
  - [ ] Confirm `https://github.com/jigcrafted/workflow-skills` is **Public** and `plugin.json` renders at repository root.
  - [ ] Confirm the `jigcrafted` GitHub Organization membership visibility is private if desired.
  - [ ] Paste the verified fields from §1–§3 above into the Marketplace submission form and submit manually.

---

## 6. Post-Submission Lifecycle (`MKT-REQ-12`)

- **If Google requests changes (Revision Loop)**:
  1. Edit source files in `plugins/flow-*` or `marketplace/` on branch `feat/marketplace-unified-plugin` (never directly in the exported repo).
  2. Re-run `powershell -ExecutionPolicy Bypass -File .\scripts\export-marketplace-bundle.ps1 -OutputPath <release-checkout>` (re-validates via `validate-suite.ps1` + `agy plugin validate --strict` and preserves `.git/`).
  3. Commit as `JigCrafted <jigcrafted@users.noreply.github.com>` (`-c commit.gpgsign=false`), verify `git log` privacy scan, push after explicit approval, and resubmit (bump `version` to `1.0.1` if already tagged).
- **If permanently rejected or cancelled**:
  1. Archive or delete `https://github.com/jigcrafted/workflow-skills` (only with explicit confirmation).
  2. Close `feat/marketplace-unified-plugin` — `main` and local `~/.gemini/config/plugins/` remain 100% unaffected.
- **If approved**:
  - Proceed to **Slice 3** (`MKT-REQ-10`, `MKT-REQ-11`) in a fresh `/flow-plan` cycle to update `README.md`, `docs/install.html`, `docs/install.js`, consolidate natively to `plugins/workflow-skills/`, merge to `main`, and run backup-safe local cutover (`-RemoveLegacyFlowPlugins`).
