#!/usr/bin/env node
/**
 * Deterministic invariant & content-parity validator for the 11-part Technical Deep Dive Series.
 *
 * Modes:
 *   node scripts/check-deep-dive-parity.mjs --sync-bundle [--slug <slug>] [--md-path <file>] [--root <dir>]
 *   node scripts/check-deep-dive-parity.mjs --dossier-only (--slug <slug> | --all) [--root <dir>]
 *   node scripts/check-deep-dive-parity.mjs [--md-only | --full] [--slug <slug> | --all] [--md-path <file>] [--root <dir>]
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);

function getArgValue(flag) {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : null;
}

const ROOT = path.resolve(getArgValue('--root') || process.cwd());
const syncBundle = args.includes('--sync-bundle');
const dossierOnly = args.includes('--dossier-only');
const mdOnly = args.includes('--md-only');
const runAll = args.includes('--all');
const requestedSlug = getArgValue('--slug');
const mdPathOverride = getArgValue('--md-path');

const REQUIRED_PART1_URLS = [
  'https://arxiv.org/abs/2602.11988',
  'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents',
  'https://openai.com/index/harness-engineering/',
  'https://martinfowler.com/articles/harness-engineering.html',
  'https://www.thoughtworks.com/radar/techniques/codebase-cognitive-debt',
  'https://arxiv.org/abs/2603.17973',
  'https://code.claude.com/docs/en/hooks',
  'https://metr.org/blog/2025-06-05-recent-reward-hacking/',
  'https://cognition.com/blog/dont-build-multi-agents',
];

const BANNED_URLS = [
  'cursor.com/blog/hooks-for-security-and-platform-teams',
  'cursor.com/docs/agent/hooks',
  'anthropic.com/engineering/effective-context-engineering-for-ai-agents',
  'docs.claude.com/en/docs/claude-code/hooks',
];

const NINE_FLOW_SKILLS = [
  '/flow-discuss-design',
  '/flow-spec-check',
  '/flow-project-map',
  '/flow-plan',
  '/flow-research-resolve',
  '/flow-debug',
  '/flow-refactor-audit',
  '/flow-security-audit',
  '/flow-qa',
];

const SEVEN_MODEL_DECISION_RULES = [
  'day-0-greenfield.md',
  'shared-code-buckets.md',
  'storage-data-integrity.md',
  'ui-screens-and-debug-ids.md',
  'test-quality.md',
  'receiving-code-review.md',
  'reliability-loop.md',
];

const ALLOWED_ENFORCEMENT_TIERS = new Set([
  'Hard Mechanical',
  'Human / Zero-History Gate',
  'Probabilistic Prompt',
]);

const ALLOWED_ROADMAP_STATUSES = new Set([
  'Live on This Page',
  'Live Dedicated Page',
  'Upcoming Installment',
]);

const ALLOWED_STANCES = new Set([
  'Supporting',
  'Contradicting / Nuance',
]);

const ALLOWED_STAGES = new Set([
  'Bootstrap',
  'Foundation',
  'Design',
  'Build',
  'Harden',
  'Ship',
]);

const TEN_ROADMAP_PARTS = [
  'Part 1',
  'Part 2',
  'Part 3',
  'Part 4',
  'Part 5',
  'Part 6',
  'Part 7',
  'Part 8',
  'Part 9',
  'Part 10',
];

const CORE_COUNT_ASSERTIONS = [
  ['7 shared-code rule buckets (shared-code-buckets.md)', /\b7\b[^\n]{0,90}shared-code-buckets\.md|shared-code-buckets\.md[^\n]{0,90}\b7\b/i],
  ['8 showcase Front-Door areas / Area #8 Config & Flags', /(?:#8|Area\s+#8|\b8\b[^\n]{0,60}(?:showcase|Front-Door|areas))/i],
  ['4 always-on AGENTS.md files', /(?:\b4\b|`4`|only 4)[^\n]{0,60}(?:plugins|always-on|plain-Markdown)?[^\n]{0,40}AGENTS\.md/i],
  ['7 model_decision topic rules', /(?:\b7\b|`7`)[^\n]{0,70}(?:Progressive-Disclosure|on-demand|topic|`?model_decision`?)/i],
  ['5 zero-rule /flow-* skills', /(?:\b5\b|`5`)[^\n]{0,70}(?:`?\/flow-\*`?\s+skills|of\s+9\s+skills)/i],
  ['9 /flow-* skills', /(?:\b9\b|`9`)\s+`?\/flow-\*`?\s+skills/i],
];

const FORBIDDEN_SINK_REGEX = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval)\b|new\s+Function\s*\(/;
const PERSONAL_PLUGIN_RESIDUE_REGEX = /\b(?:importedPlugins|imported\s+plugins|deep-research|gemini-frontend-design|floorplan)\b|\.imported-strip\b/i;
const CANONICAL_TRACK_IDS = ['understand-how', 'setup-and-audits', 'specs-and-shipping'];

function scanPersonalPluginResidue(relPath) {
  const full = path.resolve(ROOT, relPath);
  if (!fs.existsSync(full)) return;
  const raw = fs.readFileSync(full, 'utf8');
  const m = raw.match(PERSONAL_PLUGIN_RESIDUE_REGEX);
  if (m) {
    fail('Personal imported-plugin residue detected', `${relPath} contains "${m[0]}"`);
  }
}

const failures = [];
function fail(breakName, detail) {
  failures.push(`[FAIL] ${breakName}: ${detail}`);
}

function stripJsComments(code) {
  let out = '';
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1];
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      out += ch;
      i++;
      while (i < code.length) {
        const c = code[i];
        out += c;
        if (c === '\\' && i + 1 < code.length) {
          out += code[i + 1];
          i += 2;
          continue;
        }
        i++;
        if (c === quote) break;
      }
      continue;
    }
    if (ch === '/' && next === '/') {
      while (i < code.length && code[i] !== '\n' && code[i] !== '\r') i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i + 1 < code.length && !(code[i] === '*' && code[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function scanForbiddenSinks(relPath) {
  const full = path.resolve(ROOT, relPath);
  if (!fs.existsSync(full)) return;
  const raw = fs.readFileSync(full, 'utf8');
  const stripped = relPath.endsWith('.html')
    ? raw.replace(/<!--[\s\S]*?-->/g, '')
    : stripJsComments(raw);
  const m = stripped.match(FORBIDDEN_SINK_REGEX);
  if (m) {
    fail('Forbidden DOM or eval sink detected', `${relPath} contains "${m[0]}"`);
  }
}

function splitGfmRow(line) {
  const trimmed = line.trim();
  if (!trimmed.startsWith('|') || !trimmed.endsWith('|')) return null;
  const inner = trimmed.slice(1, -1);
  const cells = [];
  let cur = '';
  for (let i = 0; i < inner.length; i++) {
    if (inner[i] === '\\' && i + 1 < inner.length && inner[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (inner[i] === '|') {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += inner[i];
    }
  }
  cells.push(cur.trim());
  return cells;
}

function stripMdFormatting(text) {
  return String(text || '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim();
}

function extractGfmTables(rawMd) {
  const lines = rawMd.split(/\r?\n/);
  const tables = [];
  let inFence = false;
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      i++;
      continue;
    }
    if (!inFence && line.trim().startsWith('|') && i + 1 < lines.length) {
      const headerCells = splitGfmRow(line);
      const sepCells = splitGfmRow(lines[i + 1]);
      const isSep = sepCells
        && headerCells
        && sepCells.length === headerCells.length
        && sepCells.every((c) => /^:?-{3,}:?$/.test(c));
      if (headerCells && isSep) {
        const startLine = i + 1;
        const rows = [];
        let j = i + 2;
        while (j < lines.length && !/^\s*```/.test(lines[j]) && lines[j].trim().startsWith('|')) {
          const rowCells = splitGfmRow(lines[j]);
          rows.push({ lineNumber: j + 1, raw: lines[j], cells: rowCells });
          j++;
        }
        tables.push({ startLine, headers: headerCells, rows });
        i = j;
        continue;
      }
    }
    i++;
  }
  return tables;
}

function validateGfmTables(scopeLabel, tables) {
  for (const tbl of tables) {
    const expectedCols = tbl.headers.length;
    for (const row of tbl.rows) {
      if (!row.cells || row.cells.length !== expectedCols) {
        fail(
          `${scopeLabel}: Broken GFM pipe-table column count`,
          `Table at line ${tbl.startLine} expects ${expectedCols} columns, but line ${row.lineNumber} has ${row.cells ? row.cells.length : 0}`
        );
      }
    }
  }
}

function loadManifest(required = true) {
  const manifestRel = 'docs/deep-dive-series-manifest.js';
  const manifestFull = path.resolve(ROOT, manifestRel);
  if (!fs.existsSync(manifestFull)) {
    if (required) {
      fail('Missing series manifest', `${manifestRel} not found on disk`);
    }
    return null;
  }
  scanForbiddenSinks(manifestRel);
  const raw = fs.readFileSync(manifestFull, 'utf8')
    .replace(/^\s*(?:\/\/[^\r\n]*\r?\n|\/\*[\s\S]*?\*\/\s*)*/, '')
    .trim();
  const m = raw.match(/^window\.FLOW_DEEP_DIVE_MANIFEST\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
  if (!m) {
    fail('Malformed series manifest', `${manifestRel} must assign a static JSON object to window.FLOW_DEEP_DIVE_MANIFEST`);
    return null;
  }
  let manifest;
  try {
    manifest = JSON.parse(m[1]);
  } catch (err) {
    fail('Invalid JSON in series manifest', err.message);
    return null;
  }

  const validSlugs = new Set();
  if (!Array.isArray(manifest.parts) || manifest.parts.length !== 11) {
    fail('Invalid manifest parts length', `Expected 11 parts (0..10); got ${manifest.parts ? manifest.parts.length : 0}`);
  } else {
    manifest.parts.forEach((p, idx) => {
      if (p.partNumber !== idx) {
        fail('Manifest partNumber mismatch', `Expected partNumber ${idx} at index ${idx}, got ${p.partNumber}`);
      }
      if (!ALLOWED_STAGES.has(p.stage)) {
        fail('Invalid manifest stage', `${p.slug} has invalid stage "${p.stage}"`);
      }
      if (p.status !== 'live' && p.status !== 'upcoming') {
        fail('Invalid manifest status', `${p.slug} has invalid status "${p.status}"`);
      }
      if (typeof p.summary !== 'string' || p.summary.length === 0 || p.summary.length > 220) {
        fail('Invalid manifest summary length', `${p.slug} summary must be 1..220 chars`);
      }
      if (typeof p.plainEnglishWhy !== 'string' || p.plainEnglishWhy.trim().length === 0 || p.plainEnglishWhy.length > 320) {
        fail('Invalid manifest plainEnglishWhy', `${p.slug} plainEnglishWhy must be 1..320 chars`);
      } else if (/<[^>]*>/.test(p.plainEnglishWhy)) {
        fail('HTML tag in manifest plainEnglishWhy', `${p.slug} plainEnglishWhy must be plain text without HTML tags`);
      }
      if (typeof p.slug === 'string' && p.slug.length > 0) {
        validSlugs.add(p.slug);
      }
    });
  }

  if ('importedPlugins' in manifest) {
    fail('Forbidden manifest importedPlugins key', 'importedPlugins must be removed from docs/deep-dive-series-manifest.js');
  }

  if (!Array.isArray(manifest.tracks) || manifest.tracks.length !== 3) {
    fail('Invalid manifest tracks', `Expected 3 guided tracks in manifest.tracks; got ${manifest.tracks ? manifest.tracks.length : 0}`);
  } else {
    const seenTrackIds = new Set();
    for (const track of manifest.tracks) {
      if (!track || typeof track.id !== 'string' || !CANONICAL_TRACK_IDS.includes(track.id)) {
        fail('Invalid manifest track id', `Track id "${track && track.id}" must be one of ${CANONICAL_TRACK_IDS.join(', ')}`);
      } else if (seenTrackIds.has(track.id)) {
        fail('Duplicate manifest track id', `Duplicate track id "${track.id}"`);
      } else {
        seenTrackIds.add(track.id);
      }
      if (typeof track.title !== 'string' || track.title.trim().length === 0) {
        fail('Invalid manifest track title', `Track "${track && track.id}" title must be non-empty`);
      }
      if (typeof track.question !== 'string' || track.question.trim().length === 0 || track.question.length > 180) {
        fail('Invalid manifest track question', `Track "${track && track.id}" question must be 1..180 chars`);
      }
      if (!Array.isArray(track.slugs) || track.slugs.length < 3 || track.slugs.length > 5) {
        fail('Invalid manifest track slugs length', `Track "${track && track.id}" must contain 3..5 slugs`);
      } else {
        const seenSlugs = new Set();
        for (const s of track.slugs) {
          if (seenSlugs.has(s)) {
            fail('Duplicate slug in manifest track', `Track "${track.id}" repeats slug "${s}"`);
          }
          seenSlugs.add(s);
          if (validSlugs.size === 11 && !validSlugs.has(s)) {
            fail('Unknown slug in manifest track', `Track "${track.id}" references unknown slug "${s}"`);
          }
        }
      }
    }
  }

  scanPersonalPluginResidue(manifestRel);

  if (!Array.isArray(manifest.legacyPart1Hashes) || !manifest.legacyPart1Hashes.includes('#stack-guards')) {
    fail('Invalid legacyPart1Hashes in manifest', 'Must include #stack-guards');
  }

  return manifest;
}

function docRelFromHref(href) {
  const clean = String(href || '').replace(/^\.\//, '');
  return clean.startsWith('docs/') ? clean : `docs/${clean}`;
}

if (syncBundle) {
  const slug = requestedSlug || 'front-doors';
  let mdRel = mdPathOverride;
  let outRel = 'docs/deep-dive-md.js';
  let bundleGlobal = 'FLOW_DEEP_DIVE_MD';

  if (slug !== 'front-doors' || !mdPathOverride) {
    const manifest = loadManifest(slug !== 'front-doors');
    const entry = manifest && manifest.parts ? manifest.parts.find((p) => p.slug === slug) : null;
    if (entry) {
      mdRel = mdRel || docRelFromHref(entry.mdHref);
      outRel = docRelFromHref(entry.bundleHref);
      bundleGlobal = entry.bundleGlobal;
    } else if (slug !== 'front-doors') {
      console.error(`[FAIL] Unknown slug "${slug}" for --sync-bundle.`);
      process.exit(1);
    }
  }
  mdRel = mdRel || 'docs/deep-dive-front-doors-rules-enforcement.md';

  const srcFull = path.resolve(ROOT, mdRel);
  if (!fs.existsSync(srcFull)) {
    console.error(`[FAIL] Cannot sync bundle: ${mdRel} does not exist.`);
    process.exit(1);
  }
  const normMd = fs.readFileSync(srcFull, 'utf8').replace(/\r\n/g, '\n');
  const outFull = path.resolve(ROOT, outRel);
  const content = `// Generated from ${mdRel} — do not hand-edit.\nwindow.${bundleGlobal} = ${JSON.stringify(normMd)};\n`;
  const tmpFull = `${outFull}.tmp.${process.pid}`;
  try {
    fs.writeFileSync(tmpFull, content, 'utf8');
    fs.renameSync(tmpFull, outFull);
  } catch (err) {
    if (fs.existsSync(tmpFull)) fs.rmSync(tmpFull, { force: true });
    throw err;
  }
  console.log(`[OK] Synced ${outRel} (window.${bundleGlobal}) from ${mdRel} (${normMd.length} chars).`);
  process.exit(0);
}

function extractFirstHttpsUrl(cellText) {
  const mdLink = String(cellText || '').match(/\[[^\]]+\]\((https:\/\/[^)\s]+)\)/);
  if (mdLink) return mdLink[1];
  const bare = String(cellText || '').match(/https:\/\/[^\s|)>]+/);
  return bare ? bare[0] : null;
}

function validateDossier(slug) {
  const dossierRel = `docs/research/deep-dive-${slug}-dossier.md`;
  const dossierFull = path.resolve(ROOT, dossierRel);
  const sourceMap = new Map();

  if (!fs.existsSync(dossierFull)) {
    fail(`${slug} dossier missing`, `${dossierRel} does not exist`);
    return sourceMap;
  }

  const raw = fs.readFileSync(dossierFull, 'utf8');
  if (!new RegExp(`-\\s*\\*\\*slug\\*\\*:\\s*\`${slug}\``).test(raw)) {
    fail(`${slug} dossier metadata`, `${dossierRel} missing "- **slug**: \`${slug}\`"`);
  }
  if (!/-\s*\*\*modelUsed\*\*:\s*`Gemini(?:\s+4)?\s+Carbon(?:\s+\(High\))?`/i.test(raw)) {
    fail(`${slug} dossier modelUsed`, `${dossierRel} must record modelUsed: \`Gemini Carbon\``);
  }
  if (!/-\s*\*\*researchedDate\*\*:\s*`\d{4}-\d{2}-\d{2}`/.test(raw)) {
    fail(`${slug} dossier researchedDate`, `${dossierRel} missing ISO YYYY-MM-DD researchedDate`);
  }
  if (/\]\(\s*#\s*\)/.test(raw) || /href\s*=\s*["']#["']/i.test(raw)) {
    fail(`${slug} dossier dead link`, `${dossierRel} contains dead # link`);
  }
  for (const bad of BANNED_URLS) {
    if (raw.includes(bad)) {
      fail(`${slug} dossier banned URL`, `${dossierRel} contains ${bad}`);
    }
  }
  if (/http:\/\/[^\s)]+/i.test(raw)) {
    fail(`${slug} dossier insecure URL`, `${dossierRel} contains non-HTTPS http:// URL`);
  }

  const tables = extractGfmTables(raw);
  validateGfmTables(`${slug} dossier`, tables);

  const sourcesTable = tables.find((t) => {
    const h = t.headers.map((x) => stripMdFormatting(x).toLowerCase());
    return h.some((x) => x.includes('stance')) && h.some((x) => x.includes('primary source'));
  });
  if (!sourcesTable) {
    fail(`${slug} dossier sources table`, `${dossierRel} missing External Primary Sources GFM table`);
  } else {
    const nh = sourcesTable.headers.map((x) => stripMdFormatting(x).toLowerCase());
    const stanceIdx = nh.findIndex((x) => x.includes('stance'));
    const srcIdx = nh.findIndex((x) => x.includes('primary source'));
    const authorIdx = nh.findIndex((x) => x.includes('author'));
    const findingIdx = nh.findIndex((x) => x.includes('finding'));
    const respIdx = nh.findIndex((x) => x.includes('response'));

    if (sourcesTable.rows.length < 4 || sourcesTable.rows.length > 6) {
      fail(`${slug} dossier source count`, `Expected 4..6 source rows; found ${sourcesTable.rows.length}`);
    }

    let supportingCount = 0;
    let contradictingCount = 0;
    for (const row of sourcesTable.rows) {
      if (!row.cells || row.cells.length !== sourcesTable.headers.length) continue;
      const stance = stripMdFormatting(row.cells[stanceIdx]);
      if (!ALLOWED_STANCES.has(stance)) {
        fail(`${slug} dossier invalid stance`, `Line ${row.lineNumber}: "${stance}" (allowed: Supporting | Contradicting / Nuance)`);
      } else if (stance === 'Supporting') {
        supportingCount++;
      } else {
        contradictingCount++;
      }

      const url = extractFirstHttpsUrl(row.cells[srcIdx]);
      if (!url) {
        fail(`${slug} dossier missing https:// URL`, `Line ${row.lineNumber} must include an https:// primary URL`);
      } else if (sourceMap.has(url)) {
        fail(`${slug} dossier duplicate URL`, `Duplicate URL ${url} in ${dossierRel}`);
      } else {
        sourceMap.set(url, stance);
      }

      for (const [colName, colIdx] of [['Author & Date', authorIdx], ['Empirical Finding', findingIdx], ['Architectural Response', respIdx]]) {
        if (colIdx >= 0 && stripMdFormatting(row.cells[colIdx]).length < 8) {
          fail(`${slug} dossier empty cell`, `Line ${row.lineNumber} "${colName}" is too short`);
        }
      }
    }

    if (supportingCount < 1 || contradictingCount < 1) {
      fail(`${slug} dossier stance balance`, `Must include >= 1 Supporting and >= 1 Contradicting / Nuance (found ${supportingCount} / ${contradictingCount})`);
    }
  }

  const breakEvenTable = tables.find((t) => {
    const h = t.headers.map((x) => stripMdFormatting(x).toLowerCase());
    return h.some((x) => x.includes('profile') || x.includes('project')) && h.some((x) => x.includes('choice') || x.includes('recommended'));
  });
  if (!breakEvenTable) {
    fail(`${slug} dossier break-even table`, `${dossierRel} missing Break-Even GFM table`);
  } else if (breakEvenTable.rows.length < 3) {
    fail(`${slug} dossier break-even row count`, `Expected >= 3 Break-Even rows; found ${breakEvenTable.rows.length}`);
  }

  return sourceMap;
}

function validatePart1FrontDoors(mdRelOverride) {
  const mdRel = mdRelOverride || 'docs/deep-dive-front-doors-rules-enforcement.md';
  const mdFullPath = path.resolve(ROOT, mdRel);
  if (!fs.existsSync(mdFullPath)) {
    fail('Missing canonical Part 1 Markdown', `${mdRel} does not exist`);
    return;
  }

  const rawMd = fs.readFileSync(mdFullPath, 'utf8');
  for (const url of REQUIRED_PART1_URLS) {
    if (!rawMd.includes(url)) fail('Missing verified Part 1 citation URL', url);
  }
  for (const badUrl of BANNED_URLS) {
    if (rawMd.includes(badUrl)) fail('Discarded citation URL leaked into Part 1 Markdown', badUrl);
  }
  if (/\]\(\s*#\s*\)/.test(rawMd) || /href\s*=\s*["']#["']/i.test(rawMd)) {
    fail('Dead placeholder link detected in Part 1 Markdown', 'Found ](#) or href="#"');
  }
  if (!/Section\s+1,\s*Path\s+A,\s*step\s+3/i.test(rawMd)) {
    fail('Missing /flow-debug bypass check anchor', 'Expected "Section 1, Path A, step 3"');
  }
  if (/§\s*1\.3\b/.test(rawMd)) {
    fail('Bogus section anchor §1.3 present in Part 1 Markdown', 'Cite Section 1, Path A, step 3');
  }
  for (const [countLabel, countRegex] of CORE_COUNT_ASSERTIONS) {
    if (!countRegex.test(rawMd)) fail('Missing or drifted core suite count in Part 1 Markdown', countLabel);
  }
  for (const skill of NINE_FLOW_SKILLS) {
    if (!rawMd.includes(skill)) fail('Missing /flow-* skill identifier in Part 1 Markdown', skill);
  }
  for (const ruleFile of SEVEN_MODEL_DECISION_RULES) {
    if (!rawMd.includes(ruleFile)) fail('Missing model_decision rule filename in Part 1 Markdown', ruleFile);
  }

  const REQUIRED_TOKENS = [
    ['ESLint import boundary rule', 'no-restricted-imports'],
    ['ESLint global boundary rule', 'no-restricted-globals'],
    ['Python Ruff banned-api rule', 'TID251'],
    ['Kotlin Detekt boundary rule', 'ForbiddenImport'],
    ['Dart/Flutter boundary unit test', 'flutter_test'],
    ['Brownfield adoption pattern', 'Scoped Ratchet'],
    ['Local save guard script', 'scripts/save-guard.sh'],
    ['Zero-dep JS map freshness recipe', 'check-map.mjs'],
    ['Save guard hook marker', '# >>> flow save-guard >>>'],
    ['Off-index before-snapshot Git ref', 'refs/flow/before/'],
    ['Tests-red baseline Git ref', 'refs/flow/tests-red/'],
    ['Skill TDD pressure-test playbook', 'docs/skill-tdd-playbook.md'],
    ['Internal research baseline cross-reference', 'docs/vibe-coding-research.md'],
  ];
  for (const [label, token] of REQUIRED_TOKENS) {
    if (!rawMd.includes(token)) fail(`Missing ${label} in Part 1 Markdown`, token);
  }
  if (!/inline\s+(domain|business)\s+math/i.test(rawMd) || !/(hardcoded|magic)\s+(visual|theme|color|#hex)/i.test(rawMd)) {
    fail('Missing honest non-AST linter boundary disclosure', 'Must disclose inline math & hardcoded visual literals');
  }

  const tables = extractGfmTables(rawMd);
  if (tables.length < 3) fail('Insufficient GFM tables in Part 1 Markdown', `Found ${tables.length}`);
  validateGfmTables('front-doors .md', tables);

  const matrixTable = tables.find((t) => {
    const norm = t.headers.map((h) => stripMdFormatting(h).toLowerCase());
    return norm.some((h) => h.includes('tier')) && norm.some((h) => h.includes('failure') || h.includes('bypass'));
  });
  if (!matrixTable) {
    fail('Missing 3-Tier Enforcement Matrix in Part 1 Markdown', 'No matching table');
  } else {
    const normHeaders = matrixTable.headers.map((h) => stripMdFormatting(h).toLowerCase());
    const tierIdx = normHeaders.findIndex((h) => h.includes('tier'));
    const boundaryIdx = normHeaders.findIndex((h) => h.includes('failure') || h.includes('bypass'));
    if (matrixTable.rows.length < 8) fail('Part 1 Enforcement Matrix too small', `Found ${matrixTable.rows.length}`);
    const seenTiers = new Set();
    for (const row of matrixTable.rows) {
      if (!row.cells || row.cells.length !== matrixTable.headers.length) continue;
      const tierVal = stripMdFormatting(row.cells[tierIdx]);
      const boundaryVal = stripMdFormatting(row.cells[boundaryIdx]);
      if (!ALLOWED_ENFORCEMENT_TIERS.has(tierVal)) {
        fail('Invalid tier in Part 1 Matrix', `Line ${row.lineNumber}: ${tierVal}`);
      } else {
        seenTiers.add(tierVal);
      }
      if (!boundaryVal || boundaryVal.length < 15 || /^(none|n\/a|-|tbd)$/i.test(boundaryVal)) {
        fail('Empty/evasive failure boundary in Part 1 Matrix', `Line ${row.lineNumber}`);
      }
    }
    for (const reqTier of ALLOWED_ENFORCEMENT_TIERS) {
      if (!seenTiers.has(reqTier)) fail('Part 1 Matrix omits required tier', reqTier);
    }
  }

  const traceMatches = rawMd.match(/^#{3,4}\s+Trace\s+\d+\b/gm) || [];
  if (traceMatches.length < 5) fail('Fewer than 5 Trace headings in Part 1 Markdown', `Found ${traceMatches.length}`);

  const roadmapTable = tables.find((t) => {
    const norm = t.headers.map((h) => stripMdFormatting(h).toLowerCase());
    return norm.some((h) => h.includes('status')) && norm.some((h) => h.includes('installment') || h.includes('part') || h.includes('order'));
  });
  if (!roadmapTable || roadmapTable.rows.length !== 10) {
    fail('Part 1 Series Roadmap table invalid', 'Expected 10 rows');
  } else {
    const normHeaders = roadmapTable.headers.map((h) => stripMdFormatting(h).toLowerCase());
    const statusIdx = normHeaders.findIndex((h) => h.includes('status'));
    const joinedRows = roadmapTable.rows.map((r) => r.raw).join('\n');
    for (const partId of TEN_ROADMAP_PARTS) {
      if (!joinedRows.includes(partId)) fail('Part 1 Roadmap omits part', partId);
    }
    for (const skill of NINE_FLOW_SKILLS) {
      if (!joinedRows.includes(skill)) fail('Part 1 Roadmap omits skill', skill);
    }
    for (const row of roadmapTable.rows) {
      if (!row.cells || row.cells.length !== roadmapTable.headers.length) continue;
      const cleanStatus = stripMdFormatting(row.cells[statusIdx].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'));
      if (!ALLOWED_ROADMAP_STATUSES.has(cleanStatus)) {
        fail('Invalid Part 1 Roadmap status', `Line ${row.lineNumber}: ${cleanStatus}`);
      }
      if (row.raw.includes('/flow-security-audit') && !row.raw.includes('./security.html')) {
        fail('Part 1 Roadmap /flow-security-audit missing ./security.html', `Line ${row.lineNumber}`);
      }
    }
  }

  if (!mdOnly) {
    const bundleRel = 'docs/deep-dive-md.js';
    const bundleFull = path.resolve(ROOT, bundleRel);
    if (!fs.existsSync(bundleFull)) {
      fail('Missing Part 1 Markdown bundle', `${bundleRel} not found`);
    } else {
      const bundleCode = fs.readFileSync(bundleFull, 'utf8');
      const stripped = bundleCode.replace(/^\s*(?:\/\/[^\r\n]*\r?\n|\/\*[\s\S]*?\*\/\s*)*/, '').trim();
      const assignMatch = stripped.match(/^window\.FLOW_DEEP_DIVE_MD\s*=\s*("(?:\\.|[^"\\])*")\s*;?\s*$/);
      if (!assignMatch) {
        fail('Malformed docs/deep-dive-md.js', 'Must contain only comment + window.FLOW_DEEP_DIVE_MD = <JSON string>;');
      } else {
        const bundledMd = JSON.parse(assignMatch[1]);
        if (bundledMd.replace(/\r\n/g, '\n') !== rawMd.replace(/\r\n/g, '\n')) {
          fail('Drift between Part 1 .md and docs/deep-dive-md.js', 'Content mismatch');
        }
      }
    }

    const pageHtmlRel = 'docs/deep-dive-front-doors.html';
    const pageHtmlFull = path.resolve(ROOT, pageHtmlRel);
    if (!fs.existsSync(pageHtmlFull)) {
      fail('Missing relocated Part 1 HTML', `${pageHtmlRel} not found`);
    } else {
      const html = fs.readFileSync(pageHtmlFull, 'utf8');
      if (!html.includes('id="series-bar-slot"')) {
        fail('Missing series bar mount in Part 1 HTML', `${pageHtmlRel} missing #series-bar-slot`);
      }
      scanForbiddenSinks(pageHtmlRel);
    }

    const pageJsRel = 'docs/deep-dive-front-doors.js';
    const pageJsFull = path.resolve(ROOT, pageJsRel);
    if (!fs.existsSync(pageJsFull)) {
      fail('Missing relocated Part 1 JS', `${pageJsRel} not found`);
    } else {
      scanForbiddenSinks(pageJsRel);
      const pageJs = fs.readFileSync(pageJsFull, 'utf8');
      for (const url of REQUIRED_PART1_URLS) {
        if (!pageJs.includes(url)) fail('Citation drift in Part 1 JS', url);
      }
      for (const badUrl of BANNED_URLS) {
        if (pageJs.includes(badUrl)) fail('Banned URL in Part 1 JS', badUrl);
      }
      for (const [countLabel, countRegex] of CORE_COUNT_ASSERTIONS) {
        if (!countRegex.test(pageJs)) fail('Core suite count drift in Part 1 JS', countLabel);
      }
      for (const ruleFile of SEVEN_MODEL_DECISION_RULES) {
        if (!pageJs.includes(ruleFile)) fail('Rule filename drift in Part 1 JS', ruleFile);
      }
      if (!pageJs.includes('FLOW_DEEP_DIVE_MANIFEST')) {
        fail('Part 1 roadmap must derive from FLOW_DEEP_DIVE_MANIFEST', 'docs/deep-dive-front-doors.js');
      }
      for (const statusLabel of ['Live on This Page', 'Live Deep Dive', 'Upcoming Installment']) {
        if (!pageJs.includes(statusLabel)) fail('Roadmap status drift in Part 1 JS', statusLabel);
      }
      for (const tier of ALLOWED_ENFORCEMENT_TIERS) {
        if (!pageJs.includes(tier)) fail('Enforcement tier drift in Part 1 JS', tier);
      }
      for (const tab of ['TS / ESLint', 'Python / Ruff', 'Kotlin / Detekt', 'Dart / Generic Test', 'save-guard.sh', 'check-map.mjs']) {
        if (!pageJs.includes(tab)) fail('Missing stack tab in Part 1 JS', tab);
      }
    }
  }
}

function validateInstallmentSlug(entry) {
  const slug = entry.slug;
  const dossierMap = validateDossier(slug);
  const mdRel = docRelFromHref(entry.mdHref);
  const mdFull = path.resolve(ROOT, mdRel);

  if (!fs.existsSync(mdFull)) {
    fail(`${slug}: Missing Markdown paper`, `${mdRel} not found on disk`);
    return;
  }

  const rawMd = fs.readFileSync(mdFull, 'utf8');
  if (/\]\(\s*#\s*\)/.test(rawMd) || /href\s*=\s*["']#["']/i.test(rawMd)) {
    fail(`${slug}: Dead placeholder link`, `${mdRel} contains ](#) or href="#"`);
  }
  for (const bad of BANNED_URLS) {
    if (rawMd.includes(bad)) fail(`${slug}: Banned URL in Markdown`, bad);
  }

  const tables = extractGfmTables(rawMd);
  if (tables.length < 3) {
    fail(`${slug}: Insufficient GFM tables`, `Expected >= 3 tables in ${mdRel}, found ${tables.length}`);
  }
  validateGfmTables(`${slug} .md`, tables);

  const matrixTable = tables.find((t) => {
    const nh = t.headers.map((h) => stripMdFormatting(h).toLowerCase());
    return nh.some((h) => h.includes('tier')) && nh.some((h) => h.includes('failure') || h.includes('bypass'));
  });
  if (!matrixTable) {
    fail(`${slug}: Missing Enforcement Matrix table`, `${mdRel} must contain Tier + Failure / Bypass Boundary columns`);
  } else {
    const nh = matrixTable.headers.map((h) => stripMdFormatting(h).toLowerCase());
    const tierIdx = nh.findIndex((h) => h.includes('tier'));
    const boundaryIdx = nh.findIndex((h) => h.includes('failure') || h.includes('bypass'));
    if (matrixTable.rows.length < 6) {
      fail(`${slug}: Enforcement Matrix too small`, `Expected >= 6 rows; found ${matrixTable.rows.length}`);
    }
    const seenTiers = new Set();
    for (const row of matrixTable.rows) {
      if (!row.cells || row.cells.length !== matrixTable.headers.length) continue;
      const tierVal = stripMdFormatting(row.cells[tierIdx]);
      const boundaryVal = stripMdFormatting(row.cells[boundaryIdx]);
      if (!ALLOWED_ENFORCEMENT_TIERS.has(tierVal)) {
        fail(`${slug}: Invalid matrix tier`, `Line ${row.lineNumber}: "${tierVal}"`);
      } else {
        seenTiers.add(tierVal);
      }
      if (!boundaryVal || boundaryVal.length < 15 || /^(none|n\/a|-|tbd)$/i.test(boundaryVal)) {
        fail(`${slug}: Evasive failure boundary`, `Line ${row.lineNumber} must be >= 15 chars`);
      }
    }
    if (seenTiers.size < 2) {
      fail(`${slug}: Matrix lacks tier diversity`, `Expected >= 2 distinct tiers; found ${seenTiers.size}`);
    }
  }

  const traceMatches = rawMd.match(/^#{3,4}\s+Trace\s+\d+\b/gm) || [];
  if (traceMatches.length < 3 || traceMatches.length > 5) {
    fail(`${slug}: Invalid Trace heading count`, `Expected 3..5 "### Trace N" sections; found ${traceMatches.length}`);
  }

  const evidenceTable = tables.find((t) => {
    const nh = t.headers.map((h) => stripMdFormatting(h).toLowerCase());
    return nh.some((h) => h.includes('stance')) && nh.some((h) => h.includes('primary source'));
  });
  if (!evidenceTable) {
    fail(`${slug}: Missing External Evidence table`, `${mdRel} missing Stance + Primary Source table`);
  } else if (dossierMap.size > 0) {
    const nh = evidenceTable.headers.map((h) => stripMdFormatting(h).toLowerCase());
    const stanceIdx = nh.findIndex((h) => h.includes('stance'));
    const srcIdx = nh.findIndex((h) => h.includes('primary source'));
    const mdSourceMap = new Map();
    for (const row of evidenceTable.rows) {
      if (!row.cells || row.cells.length !== evidenceTable.headers.length) continue;
      const stance = stripMdFormatting(row.cells[stanceIdx]);
      const url = extractFirstHttpsUrl(row.cells[srcIdx]);
      if (!url) {
        fail(`${slug}: Missing https:// URL in .md Evidence`, `Line ${row.lineNumber}`);
      } else {
        mdSourceMap.set(url, stance);
      }
    }
    if (mdSourceMap.size !== dossierMap.size) {
      fail(`${slug}: Evidence URL count drift (.md vs dossier)`, `.md has ${mdSourceMap.size}, dossier has ${dossierMap.size}`);
    }
    for (const [url, stance] of dossierMap.entries()) {
      if (!mdSourceMap.has(url)) {
        fail(`${slug}: Missing dossier URL in .md`, url);
      } else if (mdSourceMap.get(url) !== stance) {
        fail(`${slug}: Stance drift in .md for ${url}`, `Expected "${stance}", got "${mdSourceMap.get(url)}"`);
      }
    }
  }

  const breakEvenTable = tables.find((t) => {
    const nh = t.headers.map((h) => stripMdFormatting(h).toLowerCase());
    return nh.some((h) => h.includes('profile') || h.includes('project')) && nh.some((h) => h.includes('choice') || h.includes('recommended'));
  });
  if (!breakEvenTable || breakEvenTable.rows.length < 3) {
    fail(`${slug}: Break-Even table missing or < 3 rows`, mdRel);
  }

  for (const credit of entry.credits || []) {
    if (!rawMd.includes(credit.url)) {
      fail(`${slug}: Missing upstream credit URL in .md`, credit.url);
    }
  }

  if (mdOnly) return;

  // HTML check
  const htmlRel = docRelFromHref(entry.pageHref);
  const htmlFull = path.resolve(ROOT, htmlRel);
  if (!fs.existsSync(htmlFull)) {
    fail(`${slug}: Missing HTML page`, `${htmlRel} not found`);
  } else {
    const html = fs.readFileSync(htmlFull, 'utf8');
    scanForbiddenSinks(htmlRel);
    if (!html.includes('id="series-bar-slot"')) {
      fail(`${slug}: Missing #series-bar-slot in HTML`, htmlRel);
    }
    for (const scriptRef of ['./deep-dive-series-manifest.js', './deep-dive-kit.js', entry.bundleHref, entry.dataHref]) {
      if (!html.includes(scriptRef)) {
        fail(`${slug}: Missing script tag in HTML`, `${htmlRel} must include ${scriptRef}`);
      }
    }
    if (/(?:href|src)\s*=\s*["']\/docs\//i.test(html)) {
      fail(`${slug}: Root-relative /docs/ path breaks file://`, htmlRel);
    }
  }

  // -md.js bundle static check
  const bundleRel = docRelFromHref(entry.bundleHref);
  const bundleFull = path.resolve(ROOT, bundleRel);
  if (!fs.existsSync(bundleFull)) {
    fail(`${slug}: Missing -md.js bundle`, `${bundleRel} not found`);
  } else {
    const bundleCode = fs.readFileSync(bundleFull, 'utf8');
    const stripped = bundleCode.replace(/^\s*(?:\/\/[^\r\n]*\r?\n|\/\*[\s\S]*?\*\/\s*)*/, '').trim();
    const re = new RegExp(`^window\\.${entry.bundleGlobal}\\s*=\\s*("(?:\\\\.|[^"\\\\])*")\\s*;?\\s*$`);
    const assignMatch = stripped.match(re);
    if (!assignMatch) {
      fail(`${slug}: Malformed -md.js bundle`, `${bundleRel} must be strictly comment + window.${entry.bundleGlobal} = <JSON string>;`);
    } else {
      try {
        const bundled = JSON.parse(assignMatch[1]);
        if (bundled.replace(/\r\n/g, '\n') !== rawMd.replace(/\r\n/g, '\n')) {
          fail(`${slug}: Drift between .md and -md.js`, `${bundleRel} out of sync with ${mdRel}`);
        }
      } catch (err) {
        fail(`${slug}: Invalid JSON string in -md.js`, err.message);
      }
    }
  }

  // -data.js static JSON check
  const dataRel = docRelFromHref(entry.dataHref);
  const dataFull = path.resolve(ROOT, dataRel);
  if (!fs.existsSync(dataFull)) {
    fail(`${slug}: Missing -data.js`, `${dataRel} not found`);
  } else {
    scanForbiddenSinks(dataRel);
    const dataRaw = fs.readFileSync(dataFull, 'utf8')
      .replace(/^\s*(?:\/\/[^\r\n]*\r?\n|\/\*[\s\S]*?\*\/\s*)*/, '')
      .replace(/\s*if\s*\(\s*typeof\s+window\s*!==\s*['"]undefined['"]\s*&&\s*window\.FlowDeepDiveKit\s*\)\s*\{\s*window\.FlowDeepDiveKit\.mountInstallment\s*\(\s*window\.FLOW_DEEP_DIVE_DATA\s*\)\s*;\s*\}\s*;?\s*$/, '')
      .trim();
    const dataMatch = dataRaw.match(/^window\.FLOW_DEEP_DIVE_DATA\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
    if (!dataMatch) {
      fail(`${slug}: Malformed -data.js`, `${dataRel} must assign static JSON to window.FLOW_DEEP_DIVE_DATA`);
      return;
    }
    let data;
    try {
      data = JSON.parse(dataMatch[1]);
    } catch (err) {
      fail(`${slug}: Invalid JSON in -data.js`, err.message);
      return;
    }

    if (data.slug !== slug) fail(`${slug}: -data.js slug mismatch`, `Got "${data.slug}"`);
    if (data.mdGlobalName !== entry.bundleGlobal) {
      fail(`${slug}: -data.js mdGlobalName mismatch`, `Expected "${entry.bundleGlobal}", got "${data.mdGlobalName}"`);
    }
    if (!data.hero || !Array.isArray(data.hero.cards) || data.hero.cards.length !== 3) {
      fail(`${slug}: -data.js hero.cards must have 3 items`, dataRel);
    }
    if (!data.switcher || !Array.isArray(data.switcher.tabs) || data.switcher.tabs.length < 3) {
      fail(`${slug}: -data.js switcher.tabs must have >= 3 items`, dataRel);
    }
    if (!data.matrix || !Array.isArray(data.matrix.rows) || data.matrix.rows.length < 6) {
      fail(`${slug}: -data.js matrix.rows must have >= 6 items`, dataRel);
    } else {
      for (const r of data.matrix.rows) {
        if (!ALLOWED_ENFORCEMENT_TIERS.has(r.tier)) {
          fail(`${slug}: -data.js invalid matrix tier`, r.tier);
        }
        if (typeof r.failureBoundary !== 'string' || r.failureBoundary.length < 15) {
          fail(`${slug}: -data.js short failureBoundary`, r.mechanism || '');
        }
      }
    }
    if (!Array.isArray(data.traces) || data.traces.length < 3 || data.traces.length > 5 || data.traces.length !== traceMatches.length) {
      fail(`${slug}: -data.js traces count mismatch`, `data has ${data.traces ? data.traces.length : 0}, .md has ${traceMatches.length}`);
    }
    if (!Array.isArray(data.evidenceRows) || data.evidenceRows.length !== dossierMap.size) {
      fail(`${slug}: -data.js evidenceRows count drift`, `Expected ${dossierMap.size}, got ${data.evidenceRows ? data.evidenceRows.length : 0}`);
    } else {
      const dataEvMap = new Map();
      for (const row of data.evidenceRows) {
        if (row.primaryUrl) dataEvMap.set(row.primaryUrl, row.stance);
      }
      for (const [url, stance] of dossierMap.entries()) {
        if (!dataEvMap.has(url)) {
          fail(`${slug}: -data.js missing dossier URL`, url);
        } else if (dataEvMap.get(url) !== stance) {
          fail(`${slug}: -data.js stance drift for ${url}`, `Expected "${stance}", got "${dataEvMap.get(url)}"`);
        }
      }
    }
    if (!Array.isArray(data.breakEvenRows) || data.breakEvenRows.length < 3) {
      fail(`${slug}: -data.js breakEvenRows must have >= 3 rows`, dataRel);
    }
    if (!Array.isArray(data.credits)) {
      fail(`${slug}: -data.js missing credits array`, dataRel);
    } else {
      for (const reqCredit of entry.credits || []) {
        const hit = data.credits.find((c) => c.url === reqCredit.url);
        if (!hit) {
          fail(`${slug}: -data.js missing manifest credit URL`, reqCredit.url);
        } else if (reqCredit.license && hit.license !== reqCredit.license) {
          fail(`${slug}: -data.js credit license mismatch`, `${reqCredit.url}: expected "${reqCredit.license}", got "${hit.license}"`);
        }
      }
    }
  }
}

// Execute requested validation mode
if (dossierOnly) {
  if (runAll) {
    const manifest = loadManifest(true);
    if (manifest && Array.isArray(manifest.parts)) {
      for (const part of manifest.parts) {
        if (part.dossierPath) validateDossier(part.slug);
      }
    }
  } else if (requestedSlug) {
    validateDossier(requestedSlug);
  } else {
    fail('Missing --slug or --all', '--dossier-only requires --slug <slug> or --all');
  }
} else {
  const manifestRequired = Boolean(runAll || requestedSlug);
  const manifest = loadManifest(manifestRequired);

  for (const sharedFile of [
    'docs/deep-dive-kit.js',
    'docs/deep-dive.js',
    'docs/showcase-shared.js',
    'docs/app.js',
    'docs/data.js',
    'docs/install.js',
    'docs/security.js',
    'docs/index.html',
    'docs/install.html',
    'docs/security.html',
  ]) {
    scanForbiddenSinks(sharedFile);
  }
  scanPersonalPluginResidue('docs/styles.css');
  scanPersonalPluginResidue('docs/deep-dive-front-doors.js');
  const docsDir = path.resolve(ROOT, 'docs');
  if (fs.existsSync(docsDir)) {
    for (const fileName of fs.readdirSync(docsDir)) {
      if (/^deep-dive.*\.html$/i.test(fileName) || /^deep-dive-.*\.md$/i.test(fileName)) {
        scanPersonalPluginResidue(`docs/${fileName}`);
      }
    }
  }

  if (runAll) {
    if (manifest && Array.isArray(manifest.parts)) {
      for (const part of manifest.parts) {
        if (part.slug === 'front-doors') {
          validatePart1FrontDoors(mdPathOverride);
        } else {
          validateInstallmentSlug(part);
        }
      }
    }
    for (const [rel, expectedHref] of [
      ['docs/deep-dive.html', null],
      ['docs/install.html', './deep-dive-setup.html'],
      ['docs/security.html', './deep-dive-security-audit.html'],
    ]) {
      const full = path.resolve(ROOT, rel);
      if (!fs.existsSync(full)) {
        fail('Missing required Hub/showcase HTML', rel);
      } else if (expectedHref && !fs.readFileSync(full, 'utf8').includes(expectedHref)) {
        fail('Missing non-destructive cross-link', `${rel} must link to ${expectedHref}`);
      }
    }
    if (!mdOnly) {
      const subpageFiles = [
        'docs/deep-dive.html',
        'docs/install.html',
        'docs/security.html',
        ...((manifest && Array.isArray(manifest.parts)) ? manifest.parts.map((p) => docRelFromHref(p.pageHref)) : []),
      ];
      for (const rel of subpageFiles) {
        const full = path.resolve(ROOT, rel);
        if (!fs.existsSync(full)) continue;
        const html = fs.readFileSync(full, 'utf8');
        for (const marker of ['has-subnav', 'site-header--subpage', 'page-subnav']) {
          if (!html.includes(marker)) {
            fail('Missing DDS-REQ-11 wayfinding marker', `${rel} must contain "${marker}"`);
          }
        }
      }
      if (manifest && Array.isArray(manifest.parts)) {
        for (const part of manifest.parts) {
          const rel = docRelFromHref(part.pageHref);
          const full = path.resolve(ROOT, rel);
          if (!fs.existsSync(full)) continue;
          const html = fs.readFileSync(full, 'utf8');
          for (const marker of ['id="series-bar-bottom-slot"', 'hero-problem-card']) {
            if (!html.includes(marker)) {
              fail('Missing DDS-REQ-11/14 deep-dive marker', `${rel} must contain ${marker}`);
            }
          }
        }
      }
      const markerChecks = [
        ['docs/deep-dive.html', ['id="guided-paths-grid"', 'impact-strip']],
        ['docs/index.html', ['nav-divider', 'hero-credits-pill', 'impact-strip']],
        ['docs/install.html', ['id="before-you-install"']],
      ];
      for (const [rel, markers] of markerChecks) {
        const full = path.resolve(ROOT, rel);
        if (!fs.existsSync(full)) {
          fail('Missing required showcase HTML', rel);
          continue;
        }
        const html = fs.readFileSync(full, 'utf8');
        for (const marker of markers) {
          if (!html.includes(marker)) {
            fail('Missing DDS-REQ-11/13/15 showcase marker', `${rel} must contain "${marker}"`);
          }
        }
      }
    }
  } else if (requestedSlug) {
    const entry = manifest && manifest.parts ? manifest.parts.find((p) => p.slug === requestedSlug) : null;
    if (!entry) {
      fail('Unknown slug', `"${requestedSlug}" not found in docs/deep-dive-series-manifest.js`);
    } else if (entry.slug === 'front-doors') {
      validatePart1FrontDoors(mdPathOverride);
    } else {
      validateInstallmentSlug(entry);
    }
  } else {
    validatePart1FrontDoors(mdPathOverride);
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n'));
  console.error(`\nDeep-dive parity & invariant check FAILED with ${failures.length} issue(s).`);
  process.exit(1);
}

console.log(`[OK] Deep-dive parity & invariant check PASSED (${dossierOnly ? '--dossier-only' : (mdOnly ? '--md-only' : '--full')}${runAll ? ' --all' : (requestedSlug ? ' --slug ' + requestedSlug : '')}).`);
process.exit(0);
