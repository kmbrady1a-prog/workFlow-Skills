---
trigger: model_decision
description: "Apply when bootstrapping a new greenfield repo, running Slice #0 / Phase 0 setup, or establishing Day-0 foundations before Feature #1."
---

# Day-0 Greenfield Foundation & Canonical Slice #0 (`flow-refactor-audit`)

Brand-new repos only (auto-bundled as Phase 0 in Cycle 1 via `/flow-plan`, or after `/flow-project-map` Mode 1). Retries bundle **only** missing items; cap Cycle 1 feature scope to **1 anchor screen (`SCR-001`)**.

## Universal Core (All Projects)
1. **Git & Secret Hygiene**: Git + `.gitignore` blocking `.env*`, private keys, build/cache artifacts; clean initial checkpoint.
2. **Strict Linter / Analyzer (`0` Warnings)**: Strict static analysis and compiler/type checks failing immediately on warnings/errors.
3. **Layer Boundaries + Mechanical Gate**: Canonical layout (`UI/Entry -> State/Controller -> Front-Door Service/Repo -> DB/API`), first Front Door in `docs/PROJECT_MAP.md`, and mechanical import/global bans (`no-restricted-imports`/`globals`, `TID251`, `ForbiddenImport`, or unit-test fallback; `N/A` if unsupported; Scoped Ratchet on brownfield).
4. **Context Kit & Map Freshness**: `GEMINI.md` + `docs/PROJECT_MAP.md` via `/flow-project-map`, plus zero-dependency map check (case-exact paths, `<= 200`-line/sub-map cap, broad `watchedDirs` + default `ignorePatterns`) wired into `test`/`lint`.
5. **Local Save Guard**: Versioned `#!/bin/sh` `scripts/save-guard.sh` inside `# >>> flow save-guard >>>` / `# <<< flow save-guard <<<` markers in the active Git hooks path running map freshness -> cheat scan -> lint -> types -> tests fail-fast (see `plugins/flow-project-map/skills/flow-project-map/references/save-guard-templates.md`).
6. **1 Smoke Test + `test/fixtures/`**: 1 passing unit/smoke test + `test/fixtures/` for frozen sample/legacy fixtures.
7. **Env & Backup Skeleton**: Explicit `dev` vs. `prod` secret/config separation and tested recovery/backup skeleton.
8. **Central Security Front Doors *(By App Scope)***: Shared auth/role guards (client usability + server enforcement + default-deny DB rules for multi-user apps), input validation/sanitization, central secrets/secure-storage loader, outbound rate-limit/abuse guards, and redacted error/log helpers.

## UI Applications Only *(Omit for CLI / Backend / Library)*
9. **Central Theme & Tokens**: Single `theme/`/tokens source (colors, typography, spacing)—no hardcoded hex/inline styles in screens.
10. **3 UI Primitives + `DebugScreenId`**: Reusable confirmation modal, error/success banner, busy button, and shared `DebugScreenId` marker (red bg, bright white text) shown in development builds only (`kDebugMode` / `__DEV__` / `NODE_ENV !== 'production'`) and hidden in production (Settings toggle opt-in only); register all in `docs/PROJECT_MAP.md`.
11. **1 Anchor Screen (`SCR-001`) *(Post-Phase-0 Cycle 1)***: 1 tiny screen wrapped in `DebugScreenId` with explicit state union (`idle | loading | ready | error`), registered in `docs/PROJECT_MAP.md`.
