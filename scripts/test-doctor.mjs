import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const VALIDATE_SCRIPT = path.join(REPO_ROOT, 'scripts', 'validate-suite.ps1');

function runDoctor(extraArgs = []) {
  const res = spawnSync(
    'powershell',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', VALIDATE_SCRIPT, '-Doctor', ...extraArgs],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  return {
    status: res.status,
    stdout: res.stdout || '',
    stderr: res.stderr || ''
  };
}

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const dstPath = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, dstPath);
    } else {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

function snapshotTree(rootDir) {
  const entries = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '.git') continue;
      const full = path.join(dir, entry.name);
      const rel = path.relative(rootDir, full).replace(/\\/g, '/');
      if (entry.isDirectory()) {
        entries.push({ rel, kind: 'dir' });
        walk(full);
      } else {
        const st = fs.statSync(full);
        entries.push({ rel, kind: 'file', size: st.size, mtimeMs: Math.trunc(st.mtimeMs) });
      }
    }
  }
  walk(rootDir);
  entries.sort((a, b) => a.rel.localeCompare(b.rel));
  return entries;
}

function initGitRepo(dir) {
  const res = spawnSync('git', ['init', '-q'], { cwd: dir, encoding: 'utf8' });
  assert.equal(res.status, 0, `git init failed: ${res.stderr}`);
}

function seedCleanWorkspace(dir, { withGit = true } = {}) {
  if (withGit) {
    initGitRepo(dir);
  }
  fs.writeFileSync(path.join(dir, 'GEMINI.md'), '# Sample Project\n', 'utf8');
  fs.writeFileSync(path.join(dir, '.gitignore'), 'node_modules/\n', 'utf8');
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'PROJECT_MAP.md'), '# Project Map\n', 'utf8');
  fs.writeFileSync(path.join(dir, 'docs', 'FLOW_STATUS.md'), '# Flow Status\n', 'utf8');
  fs.mkdirSync(path.join(dir, 'scripts'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'scripts', 'save-guard.sh'), '#!/bin/sh\nexit 0\n', 'utf8');
  fs.writeFileSync(path.join(dir, 'scripts', 'check-cheat.sh'), '#!/bin/sh\nexit 0\n', 'utf8');
  if (withGit) {
    const hookPath = path.join(dir, '.git', 'hooks', 'pre-commit');
    fs.mkdirSync(path.dirname(hookPath), { recursive: true });
    fs.writeFileSync(
      hookPath,
      '#!/bin/sh\n# >>> flow save-guard >>>\nsh scripts/save-guard.sh\n# <<< flow save-guard <<<\n',
      'utf8'
    );
  }
}

function seedMatchingGlobalPlugins() {
  const globalDir = makeTempDir('flow-doctor-global-');
  const srcPlugins = path.join(REPO_ROOT, 'plugins');
  for (const entry of fs.readdirSync(srcPlugins, { withFileTypes: true })) {
    if (entry.isDirectory() && entry.name.startsWith('flow-')) {
      copyDirRecursive(path.join(srcPlugins, entry.name), path.join(globalDir, entry.name));
    }
  }
  return globalDir;
}

test('positive: clean Git workspace with synced global plugins exits 0 and mutates zero files', () => {
  const ws = makeTempDir('flow-doctor-clean-');
  const globalDir = seedMatchingGlobalPlugins();
  try {
    seedCleanWorkspace(ws, { withGit: true });
    const before = snapshotTree(ws);

    const res = runDoctor(['-WorkspacePath', ws, '-GlobalPluginsPath', globalDir]);

    assert.equal(res.status, 0, `Expected exit 0, got ${res.status}\nSTDOUT:\n${res.stdout}\nSTDERR:\n${res.stderr}`);
    assert.match(res.stdout, /\|\s*Suite\s*\|/);
    assert.match(res.stdout, /\|\s*Safety\s*\|/);
    assert.match(res.stdout, /\|\s*Verification\s*\|/);
    assert.match(res.stdout, /\|\s*Tracking\s*\|/);
    assert.match(res.stdout, /\|\s*Ready\s*\|/);
    assert.doesNotMatch(res.stdout, /\|\s*(Missing|Drifted)\s*\|/);
    assert.deepEqual(snapshotTree(ws), before, 'Doctor must not mutate any workspace files');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
    fs.rmSync(globalDir, { recursive: true, force: true });
  }
});

test('negative: missing Context Kit and drifted pre-commit hook report Missing/Drifted, exit 1, and stay read-only', () => {
  const ws = makeTempDir('flow-doctor-gaps-');
  const globalDir = seedMatchingGlobalPlugins();
  try {
    initGitRepo(ws);
    // Create a pre-commit hook WITHOUT flow save-guard markers -> must report Drifted
    const hookPath = path.join(ws, '.git', 'hooks', 'pre-commit');
    fs.mkdirSync(path.dirname(hookPath), { recursive: true });
    fs.writeFileSync(hookPath, '#!/bin/sh\necho "custom hook"\n', 'utf8');
    // Create only GEMINI.md without docs/PROJECT_MAP.md -> Context Kit Drifted
    fs.writeFileSync(path.join(ws, 'GEMINI.md'), '# Partial\n', 'utf8');

    const before = snapshotTree(ws);
    const res = runDoctor(['-WorkspacePath', ws, '-GlobalPluginsPath', globalDir]);

    assert.equal(res.status, 1, `Expected exit 1 on gaps, got ${res.status}\nSTDOUT:\n${res.stdout}\nSTDERR:\n${res.stderr}`);
    assert.match(res.stdout, /\|\s*Missing\s*\|/);
    assert.match(res.stdout, /\|\s*Drifted\s*\|/);
    assert.match(res.stdout, /Pre-Commit Hook.*\|\s*Drifted\s*\|/);
    assert.match(res.stdout, /Context Kit.*\|\s*Drifted\s*\|/);
    assert.deepEqual(snapshotTree(ws), before, 'Doctor must not mutate workspace when reporting gaps');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
    fs.rmSync(globalDir, { recursive: true, force: true });
  }
});

test('non-Git workspace reports N/A for Git hooks, never crashes, and mutates zero files', () => {
  const ws = makeTempDir('flow-doctor-nongit-');
  const globalDir = seedMatchingGlobalPlugins();
  try {
    seedCleanWorkspace(ws, { withGit: false });
    const before = snapshotTree(ws);

    const res = runDoctor(['-WorkspacePath', ws, '-GlobalPluginsPath', globalDir]);

    // Git Repository is Missing (so exit 1), while Pre-Commit Hook is N/A (non-Git)
    assert.equal(res.status, 1, `Expected exit 1 for missing Git repo, got ${res.status}\nSTDOUT:\n${res.stdout}\nSTDERR:\n${res.stderr}`);
    assert.match(res.stdout, /Git Repository.*\|\s*Missing\s*\|/);
    assert.match(res.stdout, /Pre-Commit Hook.*\|\s*N\/A\s*\|/);
    assert.deepEqual(snapshotTree(ws), before, 'Doctor must not create or touch files in non-Git dir');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
    fs.rmSync(globalDir, { recursive: true, force: true });
  }
});

test('invalid -WorkspacePath exits 2 with a clear error message', () => {
  const missingPath = path.join(os.tmpdir(), `flow-doctor-nonexistent-${Date.now()}`);
  const res = runDoctor(['-WorkspacePath', missingPath]);

  assert.equal(res.status, 2, `Expected exit 2 for invalid -WorkspacePath, got ${res.status}\nSTDOUT:\n${res.stdout}\nSTDERR:\n${res.stderr}`);
  assert.match(res.stdout + res.stderr, /not found|does not exist|invalid/i);
});
