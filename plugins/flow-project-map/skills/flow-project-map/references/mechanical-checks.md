# Mechanical Guardrail Recipes (`flow-project-map`)

> **On-Demand Reference**: Load this file only during `/flow-project-map` Modes 1–3 or when wiring deterministic checks into a project. Never overwrite user-authored linter or CI configs—merge non-destructively (and follow the Plan Approval Gate before modifying existing repo files in Mode 2).

---

## 1. Deterministic `PROJECT_MAP.md` Freshness Check

### Shared Contract (All Stacks)
1. **Size Cap & Segmentation**: Enforce `<= 200` lines per map file. When a large repo outgrows a single table, keep `docs/PROJECT_MAP.md` (`<= 200` lines) as a root router linking domain sub-maps (`docs/maps/<domain>.md`, each `<= 200` lines); traverse all linked sub-maps and fail on orphaned files in `docs/maps/`.
2. **Strict Backtick-Path Grammar & Case-Exact Matching**:
   - Strip fenced code blocks (` ```...``` `) first so illustrative snippets never trigger false positives.
   - Extract backticked tokens containing `/` (or matching an explicit root-file allowlist such as `README.md`, `GEMINI.md`), skipping URLs (`http://`, `https://`) and placeholders/globs (`*`, `<`, `>`, `...`).
   - Strip `#L...` / `:line` anchors, normalize `\` to `/`, verify trailing `/` paths as directories, and verify all file paths **case-exactly** against parent directory listings (so `Src/App.ts` vs. `src/app.ts` fails locally on Windows/macOS before Linux CI).
3. **Smart Omission Config (`watchedDirs` + `ignorePatterns`)**: Keep config inside the check script/test (never HTML comments inside `PROJECT_MAP.md`). Default to broad source roots (`src/`, `lib/`, `app/`, `docs/specs/`) paired with default ignores: `*.test.*`, `*.spec.*`, `*_test.*`, `index.*`, `types.*`, `*.d.ts`, `archive/**`.
4. **Trigger Wiring**: Wire into normal `test` or `lint` commands so agents, humans, and CI run the same check automatically (optional CI/pre-commit snippet below).

### Copy-Ready Map-Check Recipes

#### A. JS / TS (`scripts/check-map.mjs` — zero dependencies, wire into `package.json` `"test"`/`"lint"`)
```js
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ROOT_ALLOWLIST = new Set(['README.md', 'GEMINI.md', 'package.json']);
const WATCHED_DIRS = ['src', 'docs/specs'];
const IGNORE_RE = [/(^|\/)archive\//, /\.(test|spec)\.[^/]+$/, /(^|\/)(index|types)\.[^/]+$/, /\.d\.ts$/];
const MAX_LINES = 200;

function existsCaseExact(rel) {
  const parts = rel.replace(/\/+$/, '').split('/').filter(Boolean);
  let cur = ROOT;
  for (const part of parts) {
    if (!fs.existsSync(cur) || !fs.statSync(cur).isDirectory()) return false;
    if (!fs.readdirSync(cur).includes(part)) return false;
    cur = path.join(cur, part);
  }
  return rel.endsWith('/') ? fs.statSync(cur).isDirectory() : fs.statSync(cur).isFile();
}

const visited = new Set(), mapped = new Set(), errs = [];
const queue = ['docs/PROJECT_MAP.md'];
while (queue.length) {
  const relMap = queue.shift();
  if (visited.has(relMap)) continue;
  visited.add(relMap);
  if (!existsCaseExact(relMap)) { errs.push(`Missing map: ${relMap}`); continue; }
  const raw = fs.readFileSync(path.join(ROOT, relMap), 'utf8');
  if (raw.split(/\r?\n/).length > MAX_LINES) errs.push(`${relMap} exceeds ${MAX_LINES} lines`);
  const cleaned = raw.replace(/```[\s\S]*?```/g, '');
  for (const [, tok] of cleaned.matchAll(/`([^`\r\n]+)`/g)) {
    const clean = tok.trim().replace(/#L\d+.*$/, '').replace(/:\d+$/, '').replaceAll('\\', '/');
    if (!clean || /[*<>]|https?:\/\/|\.\.\./.test(clean)) continue;
    if (!clean.includes('/') && !ROOT_ALLOWLIST.has(clean)) continue;
    mapped.add(clean.replace(/\/+$/, ''));
    if (!existsCaseExact(clean)) errs.push(`Ghost path in ${relMap}: ${clean}`);
    if (/^docs\/maps\/[^/]+\.md$/.test(clean) && !visited.has(clean)) queue.push(clean);
  }
}

const walk = (dir) => !fs.existsSync(dir) ? [] : fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const full = path.join(dir, e.name);
  return e.isDirectory() ? walk(full) : [path.relative(ROOT, full).replaceAll('\\', '/')];
});
for (const rootDir of WATCHED_DIRS) {
  for (const file of walk(path.join(ROOT, rootDir))) {
    if (!IGNORE_RE.some((r) => r.test(file)) && !mapped.has(file)) errs.push(`Unmapped watched file: ${file}`);
  }
}
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
```

#### B. Python (`tests/test_project_map.py` — runs with `pytest`)
```python
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
WATCHED = ["src", "docs/specs"]
IGNORE = (r"(^|/)archive/", r"(_test|^test_).*\.py$", r"(^|/)(__init__|types)\.py$")
ROOT_OK = {"README.md", "GEMINI.md", "pyproject.toml"}

def exists_exact(rel: str) -> bool:
    parts = [p for p in rel.rstrip("/").split("/") if p]
    cur = ROOT
    for p in parts:
        if not cur.is_dir() or p not in {c.name for c in cur.iterdir()}:
            return False
        cur = cur / p
    return cur.is_dir() if rel.endswith("/") else cur.is_file()

def test_project_map_freshness():
    queue, seen, mapped, errs = ["docs/PROJECT_MAP.md"], set(), set(), []
    while queue:
        m = queue.pop(0)
        if m in seen: continue
        seen.add(m)
        if not exists_exact(m): errs.append(f"Missing map: {m}"); continue
        raw = (ROOT / m).read_text(encoding="utf-8")
        if len(raw.splitlines()) > 200: errs.append(f"{m} > 200 lines")
        body = re.sub(r"```[\s\S]*?```", "", raw)
        for tok in re.findall(r"`([^`\r\n]+)`", body):
            clean = re.sub(r"(#L\d+.*|:\d+)$", "", tok.strip()).replace("\\", "/")
            if not clean or re.search(r"[*<>]|https?://|\.\.\.", clean): continue
            if "/" not in clean and clean not in ROOT_OK: continue
            mapped.add(clean.rstrip("/"))
            if not exists_exact(clean): errs.append(f"Ghost path in {m}: {clean}")
            if re.match(r"^docs/maps/[^/]+\.md$", clean): queue.append(clean)
    for w in WATCHED:
        base = ROOT / w
        if not base.exists(): continue
        for p in base.rglob("*"):
            rel = p.relative_to(ROOT).as_posix()
            if p.is_file() and not any(re.search(rx, rel) for rx in IGNORE) and rel not in mapped:
                errs.append(f"Unmapped watched file: {rel}")
    assert not errs, "\n".join(errs)
```

#### C. Dart / Flutter (`test/project_map_test.dart`) & Kotlin / Android (`ProjectMapTest.kt`)
- Apply the identical `200`-line + non-fenced `/` grammar + case-exact `Directory.listSync()` (`File.listFiles()` on JVM) + broad `lib/` (or `app/src/main/`) minus `*_test.dart` / `Test.kt` / `index.dart` check directly inside `flutter_test` or JUnit so `./gradlew test` / `flutter test` enforces it automatically.

#### D. PowerShell Doc / Skill Repos
- Reuse the pattern in `scripts/validate-suite.ps1` (Section `# 6`) rather than duplicating a separate generic PowerShell script.

#### E. Optional CI / Git Pre-Commit Hook Snippet
```yaml
# .github/workflows/ci.yml (or add to existing test job)
- name: Verify PROJECT_MAP & Front-Door Boundaries
  run: npm run lint && npm test
```
*(Optional `.git/hooks/pre-commit`: run `node scripts/check-map.mjs` or `pytest tests/test_project_map.py` before commit—never require third-party hook managers.)*

---

## 2. Mechanical Front-Door Boundary Enforcement (Imports & Restricted Globals)

> **Scope Honesty**: Linter import/global rules mechanically reject **forbidden module imports** and **restricted global APIs** (`fetch`, `localStorage`). Inline hardcoded theme literals (`#hex`) and duplicated business math remain enforced via `/flow-debug` checks, `/flow-spec-check` Mode 3 Doubt Diff, and `/flow-refactor-audit` Specialist B. If a repo has no supported linter/test runner (e.g., pure Markdown docs), record boundary enforcement as `N/A (no supported linter)`.

### Brownfield Adoption: Scoped Ratchet (Non-Destructive)
- Never break a legacy brownfield build on Day 1 by turning boundary rules on globally across unmigrated screens.
- Instead, keep the boundary rule **`error` for all new/modified files** and isolate pre-existing offenders in an explicit **Scoped Ratchet** allowlist (`overrides` in ESLint, `per-file-ignores` in Ruff, or `detekt-baseline.xml` in Detekt). During reviews/audits, prohibit adding new files to the legacy list and burn down existing entries in Phase 2 refactoring.

### Stack Recipes

#### A. JS / TS (ESLint Built-In — Zero Extra Plugins)
```js
// Merge into eslint.config.js (flat config) or .eslintrc.*
{
  files: ['src/screens/**/*.{ts,tsx,js,jsx}', 'src/pages/**/*.{ts,tsx,js,jsx}'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: ['firebase/*', '@supabase/*', 'axios', '**/rawDb*'],
    }],
    'no-restricted-globals': ['error',
      { name: 'fetch', message: 'Route HTTP calls through ApiClient Front Door.' },
      { name: 'localStorage', message: 'Route persistence through StorageGateway Front Door.' },
    ],
  },
}
// Exclude tests (*.test.*, *.spec.*) and isolate legacy brownfield files via a dedicated overrides block.
```

#### B. Python (`pyproject.toml` — Ruff Built-In `TID251`)
```toml
[tool.ruff.lint]
extend-select = ["TID251"]

[tool.ruff.lint.flake8-tidy-imports.banned-api]
"httpx".msg = "Route outbound HTTP through src/gateways/http_client.py."
"sqlite3".msg = "Route DB queries through registered Front-Door repositories."

[tool.ruff.lint.per-file-ignores]
"src/gateways/*.py" = ["TID251"]
# Optional brownfield Scoped Ratchet: list legacy UI files here for Phase 2 burn-down.
```

#### C. Kotlin / Android (`detekt.yml` — Detekt Built-In `ForbiddenImport`)
```yaml
style:
  ForbiddenImport:
    active: true
    imports: ['retrofit2.*', 'okhttp3.*', 'com.google.firebase.firestore.*']
    excludes: ['**/data/**', '**/gateway/**', '**/test/**', '**/androidTest/**']
# Brownfield Scoped Ratchet: generate detekt-baseline.xml once and reject baseline growth.
```

#### D. Dart / Flutter & Generic Stacks (~30-Line Architecture Boundary Unit Test)
```dart
import 'dart:io';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('UI screens do not bypass Front Doors with raw SDK imports', () {
    final banned = RegExp(r'''import\s+['"](package:(cloud_firestore|http|sqflite)/|dart:io)''');
    final violations = <String>[];
    for (final f in Directory('lib/screens').listSync(recursive: true).whereType<File>()) {
      if (!f.path.endsWith('.dart')) continue;
      final lines = f.readAsLinesSync();
      for (var i = 0; i < lines.length; i++) {
        final line = lines[i].trimLeft();
        if (line.startsWith('//')) continue;
        if (banned.hasMatch(line)) violations.add('${f.path}:${i + 1}: $line');
      }
    }
    expect(violations, isEmpty, reason: 'Use registered Front Doors in docs/PROJECT_MAP.md');
  });
}
```
*(Update `allowedFrontDoors` / `excludes` whenever registering a new Front Door in `docs/PROJECT_MAP.md`.)*

---

## 3. Local Save Guard (`scripts/save-guard.sh` + Hook Installation)

Verbatim `scripts/save-guard.sh`, `scripts/check-cheat.sh`, and append-only hook installation recipes (`.git/hooks`, `.husky/`, `lefthook.yml`, `core.hooksPath`) live in [save-guard-templates.md](save-guard-templates.md) — load strictly when installing or upgrading save guards.
