# Readiness Ledger — Hot Stamp & Milestone Triggers (`docs/FLOW_STATUS.md`)

> Compact on-demand reference for qualifying close-out stamps (`SEC`, `QA`, `MAP`, `REF`, `SPEC`), `/flow-plan` slice increments, and Milestone Prompt Cards. For full Mode 3 Health Check, Mode 4 Release Check, staleness math, brownfield seeding, waivers, or malformed-ledger recovery, read [readiness-ledger.md](readiness-ledger.md).

## Tracked Gates (`5` Fixed Gates)
| Gate | Skill | Tier | Applicability | Qualifying Modes |
| :--- | :--- | :--- | :--- | :--- |
| `SEC` | `/flow-security-audit` | `ReleaseBlocker` | `hasRiskSurface = true` | **M2** or **M3** (first go-live requires M3: `hasFullSecurityPass = true`) |
| `QA` | `/flow-qa` | `ReleaseBlocker` | `hasUI = true` | **M1** or **M2** (never M3 visual-only alone) |
| `MAP` | `/flow-project-map` | `ReleaseBlocker` | `>= 1` source/app module | **M3** (map check + save guard clean) |
| `REF` | `/flow-refactor-audit` | `MilestoneTracked` | `>= 1` source/app module | **M2** or **M3** (never M1 alone) |
| `SPEC` | `/flow-spec-check` | `MilestoneTracked` | `hasSpecs = true` | **M2** only |

## `docs/FLOW_STATUS.md` Fixed Schema (Facts Only)
```markdown
## Project Profile
- **hasUI** / **hasRiskSurface** / **hasSpecs** / **hasGit**: `true | false` · **lastDetected**: `ISO-8601`
### User Overrides
| Field | Value | Reason |

## Gate Passes (Recorded Facts)
| Gate | Tier | Has Full Security Pass | Last Full Mode | Last Pass Mode | Timestamp (ISO-8601) | Pass Commit | Open Blockers | Slices Since Pass | Audited Scope | Summary |

## Waivers & Milestone Snooze
| Gate / Trigger | Kind | Reason | Release Tag | Snoozed At Slice | Snoozed Until |

## History / Notes
- `YYYY-MM-DD`: <concise note>
```
- Caps: `Summary <= 160` chars, `Reason <= 200` chars. `## Waivers & Milestone Snooze` also accepts `Kind = upgrade-skip` with `Gate / Trigger = brownfield-tier-1 | brownfield-tier-2 | brownfield-tier-3` (`Snoozed Until = manual`) for explicitly skipped brownfield upgrade tiers ([brownfield-upgrade.md](brownfield-upgrade.md)). On first creation, register `docs/FLOW_STATUS.md` in `docs/PROJECT_MAP.md` §3 (`"Read ONLY When: checking release readiness, running Health Check, or stamping a completed sweep"`).

## Atomic Stamping Rules
- **`openBlockers`**:
  - `SEC` (M2/M3): unresolved `Critical` + `High` (`Medium`/`Low` fixed or deferred in `docs/security-history.md`).
  - `QA` (M1/M2): `Fail` + `Human-Failed` journeys.
  - `REF` (M2/M3): unresolved `P0` + `P1` (`P2`/`P3` fixed or deferred in `docs/audit-history.md`).
  - `SPEC` (M2): Missing/Broken active `REQ-*` + Floor Guard violations.
  - `MAP` (M3): unresolved map-freshness, ghost-path, or save-guard failures.
- **Clean pass (`openBlockers == 0`)**: verify `git status --porcelain` is clean for audited scope (else note `Stale (dirty working tree)`). Set `Last Pass Mode`, ISO-8601 `Timestamp`, clean `HEAD` commit, `Open Blockers = 0`, `Slices Since Pass = 0`, `Audited Scope`, `Summary`. For `SEC`: preserve `Has Full Security Pass = true` / `Last Full Mode = M3` across later M2 passes. For `REF`: clear active `pit-stop` snooze.
- **Blocked (`openBlockers > 0`, incl. `Report Only`)**: record exact `Open Blockers`, `Last Pass Mode`/`Timestamp`/`Summary`; leave `Slices Since Pass` unchanged.
- **`/flow-plan` Option 1 increment**: once `>= 1` source/app module exists, increment `Slices Since Pass` by `+1` on applicable gates idempotently (record slice ID in `## History / Notes` to avoid double-counting on retries) and stage `docs/FLOW_STATUS.md` inside the working-checkpoint commit.

## Milestone Prompt Cards (After `/flow-plan` Step 4 Option 1 Only)
Skip on pure doc/spec Day-0 repos. Fire **at most 1 combined card** via `ask_question` when unsnoozed:
- **Trigger A (`pit-stop`)**: `REF.slicesSincePass >= 4` (not suppressed by `Snoozed At Slice + 4 > REF.slicesSincePass`).
- **Trigger B (`mvp-complete`)**: checked `[x]` on the final `[ ]` in an active spec's `Now (Slice 1...` while `>= 1` applicable `ReleaseBlocker` or `Failed` gate is unready (`NeverRun`/`Stale`/`Failed`).
- **Options**: Trigger A only -> `Run /flow-refactor-audit Mode 2 (Pit-Stop)` / `Snooze until next milestone (+4 slices)` / `Remind at Release Check`. Trigger B or Dual -> `Start highest-priority sweep (<SEC -> QA -> MAP -> REF -> SPEC>)` / `Snooze until Release Check` / `Keep building` (`snoozedUntil: next-slice`).
