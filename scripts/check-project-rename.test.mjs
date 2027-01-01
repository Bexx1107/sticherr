// Regression checks for project renaming from the project browser.
// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

const HOOK = read('src/lib/useStitcherProject.js');
const BROWSER = read('src/components/studio/ProjectBrowser.jsx');
const STITCHER = read('src/components/studio/StitcherSubTab.jsx');

/** Body of the arrow function assigned to `name`, sliced by brace depth. */
function callbackBody(source, name) {
  const start = source.indexOf(`const ${name} = useCallback(`);
  assert.ok(start > 0, `useCallback not found: ${name}`);
  const open = source.indexOf('{', source.indexOf('=>', start));
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}') {
      depth--;
      if (depth === 0) return source.slice(open + 1, i);
    }
  }
  throw new Error(`unterminated callback: ${name}`);
}

test('useStitcherProject can write a rename back to storage', () => {
  const body = callbackBody(HOOK, 'renameProjectById');

  // trim + blank guard, so an empty rename never blanks the stored name
  assert.match(body, /const trimmed = \(name \|\| ''\)\.trim\(\);/);
  assert.match(body, /if \(!id \|\| !trimmed\) return null;/);

  // writes through storage instead of only touching component state
  assert.match(body, /await apiUpdateProject\(id, \{ name: trimmed \}\)/);

  // cached list and the open project's bar name stay in sync
  assert.match(body, /setProjects\(prev => prev\.map\(p => \(p\.id === id \? \{ \.\.\.p, name: trimmed \} : p\)\)\)/);
  assert.match(body, /if \(projectIdRef\.current === id\)/);
  assert.match(body, /setProjectName\(trimmed\)/);

  // and it is actually exported from the hook
  const tail = HOOK.slice(HOOK.lastIndexOf('return {'));
  assert.match(tail, /\brenameProjectById,/);
});

test('the project browser commits, cancels and no-ops renames', () => {
  // the dialog takes the callback it was previously dropping on the floor
  assert.match(BROWSER, /onDelete,\n\s+onRename,/);

  const commitAt = BROWSER.indexOf('const commitRename = async (project) => {');
  assert.ok(commitAt > 0, 'commitRename helper missing');
  const commit = BROWSER.slice(commitAt, BROWSER.indexOf('const startRename', commitAt));
  assert.match(commit, /const next = renameValue\.trim\(\);/);
  assert.match(commit, /if \(!next \|\| next === \(project\.name \|\| ''\)\) return;/, 'unchanged names should not be written');
  assert.match(commit, /await onRename\?\.\(project\.id, next\)/);
  assert.match(commit, /catch \(err\)/, 'a failed rename must not be swallowed silently');

  // every way out of the inline input either commits or explicitly cancels
  const inputAt = BROWSER.indexOf('value={renameValue}');
  assert.ok(inputAt > 0, 'rename input missing');
  const input = BROWSER.slice(inputAt, inputAt + 900);
  assert.match(input, /if \(e\.key === 'Enter'\) \{ e\.preventDefault\(\); e\.stopPropagation\(\); commitRename\(project\); \}/);
  assert.match(input, /renameCancelledRef\.current = true;/);
  assert.match(input, /onBlur=\{\(\) => \{/);
  assert.match(input, /if \(!renameCancelledRef\.current && renamingId === project\.id\) commitRename\(project\);/);

  // the check button commits instead of just closing the input
  assert.match(
    BROWSER,
    /onClick=\{\(e\) => \{ e\.stopPropagation\(\); commitRename\(project\); \}\} aria-label="Save project name"/
  );

  // Escape while renaming cancels the rename, not the whole dialog
  assert.match(BROWSER, /if \(e\.key === 'Escape' && !renamingId\) onClose\(\);/);
  assert.match(BROWSER, /\}, \[isOpen, onClose, renamingId\]\);/);

  // the rename button resets the cancel flag through startRename
  assert.match(BROWSER, /onClick=\{\(e\) => \{ e\.stopPropagation\(\); startRename\(project\); \}\}/);
});

test('the studio wires onRename to the hook', () => {
  assert.match(
    STITCHER,
    /onRename=\{\(id, name\) => project\.renameProjectById\(id, name\)\}/,
    'ProjectBrowser needs the rename callback wired from the studio'
  );
});
