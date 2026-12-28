# `docs/BACKLOG.md` Template (`flow-project-map`)

> **Generated-Only To-Do View (`REL-REQ-09`)**: Regenerate `docs/BACKLOG.md` during `/flow-project-map` **Mode 3 (Health Check)** or whenever the user explicitly asks to view/refresh the to-do list. **Never** hand-edit `docs/BACKLOG.md`—source documents remain the single source of truth. Drop items once marked done in their source (and clear bucket `③` once a rule is added for that category and cause).

---

## Generation Rules

1. **Collect open items** across these sources:
   - Live readiness evaluation of `docs/FLOW_STATUS.md` (via [readiness-ledger.md](readiness-ledger.md): committed + dirty + untracked + rebased diffs + `ProjectProfile`)
   - Unchecked slices (`[ ]`) in `docs/specs/*-requirements.md`
   - Open `REF-` deferrals in active `docs/audit-history.md` *(ignore sibling cold archive `docs/audit-history-archive.md`)*
   - Open `SEC-` deferrals (with optional `reviewDate`) in `docs/security-history.md`
   - Open **Prototype Shortcut** cleanup triggers (`Rule bent | Why | Cleanup trigger`)
   - Repeated lesson groups in active `docs/lessons.md` (`2+` saved lessons sharing the same `category` **and** `escapedPast`, with no matching rule added yet; *ignore sibling cold archive `docs/lessons-archive.md`*)
   - Unconfirmed **ready version** (`ready-*` local tag with no `live-*` tag on its commit per `plugins/flow-spec-check/rules/reliability-loop.md` § Release tags; newer `ready-*` supersedes older ones in reminders)
2. **One line per open item**, linking to its source ID and file path: `- [<sourceId>](<sourceFile>) — <plain-language summary> *(optional: review by YYYY-MM-DD)*`.
3. **Strict fixed order** (`## Readiness Summary` at top whenever any `ReleaseBlocker` is unready or any `MilestoneTracked` gate is `Failed`/overdue, followed by `①` through `⑥`—keeping `② Unfinished Slice` strictly for `[ ]` spec slices)—omit empty buckets only if desired, or write `*(None)*`:

```markdown
# Project To-Do View (`docs/BACKLOG.md`)

> *Auto-generated from project specs, readiness ledger, audit/security logs, lessons, and version tags. Do not hand-edit; edit the linked source file and re-run `/flow-project-map` (Mode 3) to refresh.*

## Readiness Summary *(Shown when any ReleaseBlocker is Ready/Never run/Needs re-check/Blocked or REF/SPEC is Blocked/overdue)*
| Gate | Plain Status | Reason / Next Action |
| :--- | :--- | :--- |
| `SEC` / `QA` / `MAP` / `REF` / `SPEC` | `<Ready \| Never run \| Needs re-check \| Blocked (open findings) \| Accepted risk>` | `<e.g., Run /flow-security-audit Mode 3 — auth.ts changed>` |

## ① Urgent & Overdue *(Failed/stale SEC items, overdue review dates, or unconfirmed ready version)*
- [`SEC-001`](docs/security-history.md) — <Summary> *(Review due: YYYY-MM-DD)*
- [`SEC`](docs/FLOW_STATUS.md) — <Needs re-check / Blocked (open findings) summary>
- `ready-YYYY-MM-DD` — never confirmed live; say *it's live* if it went out

## ② Unfinished Slice *(Partially delivered `[ ]` slices)*
- [`<Slice Name>`](docs/specs/<spec>.md) — <Remaining items summary>

## ③ Repeated Lessons *(2+ saved lessons with same category and cause, no rule yet)*
- [`<Category> / <Cause>`](docs/lessons.md) — <Count> lessons; say *add rule* to prevent recurrence

## ④ Next *(Open `Next` spec slices and non-overdue `SEC-` / `REF-` items)*
- [`<Slice / ID>`](docs/specs/<spec>.md) — <Summary>

## ⑤ Cleanups *(Open Prototype Shortcut cleanup triggers and minor cleanups)*
- [`<Shortcut / ID>`](docs/specs/<spec>.md) — <Cleanup trigger>

## ⑥ Later *(Open `Later` spec slices)*
- [`<Slice Name>`](docs/specs/<spec>.md) — <Summary>
```
