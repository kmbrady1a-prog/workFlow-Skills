# Project To-Do View (`docs/BACKLOG.md`)

> *Auto-generated from project specs, readiness ledger, audit/security logs, lessons, and version tags. Do not hand-edit; edit the linked source file and re-run `/flow-project-map` (Mode 3) to refresh.*

## Readiness Summary
| Gate | Plain Status | Reason / Next Action |
| :--- | :--- | :--- |
| `SEC` | `Not applicable` | Static showcase & Markdown skill repo (`hasRiskSurface = false`) |
| `QA` | `Never run` | Run `/flow-qa` Mode 1 or Mode 2 on showcase UI pages (`docs/*.html`) |
| `MAP` | `Needs re-check` | Mode 3 passed with `0` blockers at `872476d` (`103/200` lines, `140` paths, `44/44` watched, `save-guard.sh` `28/28` + `9`-plugin parity green); dirty working tree awaits commit |
| `REF` | `Needs re-check` | Mode 2 Pit-Stop passed with `0` open P0/P1 at `872476d` (`REF-026`–`039` resolved, `REF-040` deferred); dirty working tree awaits commit |
| `SPEC` | `Needs re-check` | Mode 2 passed at `d1247d4`; `flow-marketplace-publishing`, `install-transparency-and-uninstall`, `deep-dive-series`, `flow-discuss-design`, and `flow-plan` specs changed since pass |

## ① Urgent & Overdue *(Failed/stale SEC items, overdue review dates, or unconfirmed ready version)*
*(None)*

## ② Unfinished Slice *(Partially delivered `[ ]` slices)*
- [`RDY-REQ-01`–`05` (`Now — Slice 1`)](docs/specs/flow-readiness-tracking-requirements.md) — On-demand `docs/FLOW_STATUS.md` ledger, auto-detected profile, risk-scoped staleness, verified pass criteria, and brownfield seeding

## ③ Repeated Lessons *(2+ saved lessons with same category and cause, no rule yet)*
*(None)*

## ④ Next *(Open `Next` spec slices and non-overdue `SEC-` / `REF-` items)*
- [`MKT-REQ-12`](docs/specs/flow-marketplace-publishing-requirements.md) — Marketplace rejection, revision, and cancellation lifecycle handling
- [`MKT-REQ-10`–`11`](docs/specs/flow-marketplace-publishing-requirements.md) — Post-approval cutover README/install updates, native `plugins/workflow-skills/` consolidation, merge, and local `-RemoveLegacyFlowPlugins` sync
- [`RDY-REQ-06`–`08` (`Next — Slice 2`)](docs/specs/flow-readiness-tracking-requirements.md) — Hard pre-release gate in `/flow-qa` Mode 4, two-tier auditable waivers, and interactive Milestone Prompt Cards
- [`DDS` (`Next`)](docs/specs/deep-dive-series-requirements.md) — Optional live HTTP link-checker script or `/flow-qa` Mode 4 pre-publish sweep prior to pushing `main` to GitHub Pages
- [`REF-011`](docs/audit-history.md) — Historical `/plan` wording in older spec top-level prose/diagrams *(deferred P3)*
- [`REF-025`](docs/audit-history.md) — Splitting oversized scripts (`validate-suite.ps1`, `check-deep-dive-parity.mjs`) and adding dedicated validator/sync/save-guard tests *(deferred P3)*
- [`REF-040`](docs/audit-history.md) — Splitting `deep-dive-kit.js`, `showcase-shared.js`, and `styles.css`, in-place tab DOM updates in `renderSegTabs`, and `file://` inline bundles for `index.html` modals *(deferred P3)*

## ⑤ Cleanups *(Open Prototype Shortcut cleanup triggers and minor cleanups)*
*(None)*

## ⑥ Later *(Open `Later` spec slices)*
- [`INST` (`Later`)](docs/specs/install-transparency-and-uninstall-requirements.md) — Migrate showcase website (`docs/`) to a dedicated `JigCrafted` GitHub Pages repository aligned with post-approval Marketplace Slice 3
- [`CHEAT` (`Later`)](docs/specs/flow-cheat-scan-requirements.md) — Sync GitHub Pages showcase JS (`docs/data.js`, relevant deep-dive parts) and re-render 4K flowchart PNGs (`docs/charts/*.html` -> `docs/*.png`) if desired during a future doc refresh
- [`DDS` (`Later`)](docs/specs/deep-dive-series-requirements.md) — Periodic refresh of Stage-1 research dossiers as new 2027+ empirical AI-engineering studies emerge
- [`MECH` (`Later`)](docs/specs/flow-mechanical-guardrails-requirements.md) — Evaluate optional stack-specific CI templates (e.g., GitHub Actions reusable workflow snippets) if real demand emerges
- [`ENH` (`Later`)](docs/specs/flow-suite-enhancements-requirements.md) — Revisit deferred Parking Lot items (Git worktrees/branch finish, session transcript forensics, tactical debugging playbooks) only if real workflow pain emerges
