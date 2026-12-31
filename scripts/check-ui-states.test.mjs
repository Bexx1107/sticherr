// Regression checks for empty states, keyboard focus rings and loading feedback.
// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

const INDEX_CSS = read('src/index.css');
const SHARED = read('src/components/Shared.jsx');
const BROWSER = read('src/components/studio/ProjectBrowser.jsx');
const STITCHER = read('src/components/studio/StitcherSubTab.jsx');
const MENTION = read('src/components/studio/MentionTextarea.jsx');

/** Extract the body of the first rule whose selector matches `selector`. */
function ruleBody(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`${escaped}\\s*\\{`).exec(css);
  assert.ok(match, `selector not found: ${selector}`);
  const open = match.index + match[0].length - 1;
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') {
      depth--;
      if (depth === 0) return css.slice(open + 1, i);
    }
  }
  throw new Error(`unterminated rule: ${selector}`);
}

const LEGACY_MINT = /rgba\(\s*16\s*,\s*185\s*,\s*129/;

test('keyboard focus rings speak the matte-ceramic token vocabulary', () => {
  const root = ruleBody(INDEX_CSS, ':root');
  assert.match(root, /--focus-ring-color:\s*var\(--fg\)/);
  assert.match(root, /--focus-ring-well:[^;]*var\(--recess\)[^;]*var\(--fg\)/);

  const ring = ruleBody(INDEX_CSS, '*:focus-visible');
  assert.match(ring, /outline:\s*2px solid var\(--focus-ring-color\)/);
  assert.match(ring, /outline-offset:\s*2px/);
  // A focus ring must never reshape the focused element.
  assert.doesNotMatch(ring, /border-radius/);
  assert.doesNotMatch(ring, LEGACY_MINT);

  const fields = ruleBody(INDEX_CSS, 'textarea:focus-visible, input:focus-visible, select:focus-visible');
  assert.match(fields, /box-shadow:\s*var\(--focus-ring-well\)/);
  assert.doesNotMatch(fields, LEGACY_MINT);

  const inputField = ruleBody(INDEX_CSS, '.input-field:focus');
  assert.match(inputField, /var\(--focus-ring-well\)/);
  assert.doesNotMatch(inputField, LEGACY_MINT);

  // Light theme reuses the same ring instead of a second emerald glow.
  const lightStart = INDEX_CSS.indexOf('[data-theme="light"] {');
  assert.ok(lightStart > 0, 'light theme block missing');
  assert.doesNotMatch(INDEX_CSS.slice(lightStart), LEGACY_MINT);
});

test('spinner, skeletons and empty-state chrome use ceramic tokens, not neon', () => {
  const spinner = ruleBody(INDEX_CSS, '.spinner');
  assert.match(spinner, /border:\s*2px solid var\(--divider\)/);
  assert.match(spinner, /border-top-color:\s*var\(--fg\)/);
  assert.doesNotMatch(spinner, LEGACY_MINT);
  assert.doesNotMatch(spinner, /#ffeb28/i);

  const skeletonLine = ruleBody(INDEX_CSS, '.skeleton-line');
  assert.match(skeletonLine, /background:\s*var\(--well\)/);
  assert.match(skeletonLine, /box-shadow:\s*var\(--recess\)/);
  const skeletonImage = ruleBody(INDEX_CSS, '.skeleton-image');
  assert.match(skeletonImage, /background:\s*var\(--well\)/);
  const shimmer = ruleBody(INDEX_CSS, '.skeleton-shimmer');
  assert.match(shimmer, /var\(--shimmer-sheen\)/);
  assert.doesNotMatch(INDEX_CSS, /rgba\(16,\s*185,\s*129,\s*0\.1[05]\)/);

  const emptyIcon = ruleBody(INDEX_CSS, '.empty-state-icon');
  assert.match(emptyIcon, /background:\s*var\(--pad\)/);
  assert.match(emptyIcon, /box-shadow:\s*var\(--raise\)/);
  assert.doesNotMatch(emptyIcon, LEGACY_MINT);

  // Modifiers the shared EmptyState relies on.
  assert.match(ruleBody(INDEX_CSS, '.empty-state-title'), /color:\s*var\(--fg\)/);
  assert.match(ruleBody(INDEX_CSS, '.empty-state-copy'), /color:\s*var\(--fg-muted\)/);
  assert.ok(INDEX_CSS.includes('.empty-state--compact'), 'compact empty-state modifier missing');
});

test('loading feedback keeps a reduced-motion escape hatch', () => {
  const idx = INDEX_CSS.indexOf('@media (prefers-reduced-motion: reduce)');
  assert.ok(idx > 0, 'reduced-motion block missing');
  const block = INDEX_CSS.slice(idx, idx + 400);
  assert.match(block, /\.spinner\s*\{\s*animation-duration:/);
  assert.match(block, /\.skeleton-shimmer\s*\{\s*animation:\s*none/);
});

test('shared EmptyState is the single empty-state primitive', () => {
  assert.match(SHARED, /export function EmptyState\(/);
  for (const cls of ['empty-state-title', 'empty-state-copy', 'empty-state-action']) {
    assert.ok(SHARED.includes(cls), `EmptyState should render .${cls}`);
  }
  assert.match(SHARED, /aria-hidden="true"/, 'EmptyState icon must be decorative');

  assert.match(BROWSER, /import \{ EmptyState \} from '\.\.\/Shared'/, 'ProjectBrowser should import EmptyState');
  assert.match(BROWSER, /<EmptyState[\s\S]*?No projects match your search/, 'ProjectBrowser search empty state missing');
  assert.match(BROWSER, /<EmptyState[\s\S]*?Clear search/, 'search empty state needs an escape action');
  assert.doesNotMatch(BROWSER, /No saved projects yet[\s\S]{0,200}Try a different search term/, 'stale hand-rolled empty copy');

  assert.match(STITCHER, /import \{[^}]*EmptyState[^}]*\} from '\.\.\/Shared'/);
  assert.match(STITCHER, /<EmptyState\s+compact\s+icon=\{Layers\}/, 'Layers empty state should use EmptyState compact');
  assert.match(STITCHER, /<EmptyState[\s\S]*?title="Sticherr"/, 'canvas empty state should use EmptyState');
});

test('loading actions announce themselves to assistive tech', () => {
  const loadingButton = SHARED.slice(SHARED.indexOf('export function LoadingButton'));
  assert.match(loadingButton, /type="button"/);
  assert.match(loadingButton, /aria-busy=\{loading\}/);
  assert.match(loadingButton, /<span className="spinner" aria-hidden="true" \/>/);
  assert.match(loadingButton, /role="status"/);

  const upload = SHARED.slice(SHARED.indexOf('export function ImageUpload'), SHARED.indexOf('export function ImageCard'));
  assert.match(upload, /aria-busy=\{loading\}/);
  assert.match(upload, /role="status"/);
  assert.ok(upload.includes('aria-label={label'), 'file input needs an accessible name');

  assert.match(SHARED, /export function ErrorBanner[\s\S]*?role="alert"/);
  assert.match(SHARED, /export function Toast[\s\S]*?role="status" aria-live="polite"/);

  const skeletonLoader = SHARED.slice(SHARED.indexOf('export function SkeletonLoader'));
  assert.match(skeletonLoader, /role="status" aria-live="polite" aria-busy="true"/);
  assert.match(skeletonLoader, /className="sr-only"/);
});

test('project browser is a labelled dialog with keyboard reachable tiles', () => {
  assert.match(BROWSER, /role="dialog"/);
  assert.match(BROWSER, /aria-modal="true"/);
  assert.match(BROWSER, /aria-labelledby="project-browser-title"/);
  assert.match(BROWSER, /id="project-browser-title"/);

  const loadingGrid = BROWSER.slice(BROWSER.indexOf('{isLoading ? ('));
  assert.match(loadingGrid, /aria-busy="true"/);
  assert.match(loadingGrid, /Loading saved projects/);
  assert.match(loadingGrid, /skeleton-image/);
  assert.doesNotMatch(loadingGrid, /animate-pulse/, 'loading tiles should use the skeleton system');

  assert.match(BROWSER, /className="project-tile-open"/, 'tiles need a focusable open button');
  assert.match(BROWSER, /aria-label=\{`Open project \$\{project\.name \|\| 'Untitled'\}`\}/);
  const openRule = ruleBody(INDEX_CSS, '.project-tile-open');
  assert.match(openRule, /position:\s*absolute/);
  assert.match(ruleBody(INDEX_CSS, '.project-tile-open:focus-visible'), /var\(--focus-ring-color\)/);
});

test('canvas loading and prompt input expose status and names', () => {
  const canvasStatus = STITCHER.slice(STITCHER.indexOf('role="status" aria-live="polite" aria-busy="true"'));
  assert.ok(canvasStatus.length > 0, 'canvas loading skeleton should be a live status region');
  assert.match(STITCHER, /role="status" aria-label="Saving project"/);
  assert.match(STITCHER, /ariaLabel="Edit prompt"/);
  assert.match(MENTION, /aria-label=\{ariaLabel \|\| placeholder \|\| 'Text input'\}/);

  // Busy surfaces show a progress cursor.
  assert.match(INDEX_CSS, /\.ceramic-well\.ceramic-dropzone\[aria-busy="true"\]\s*\{\s*cursor:\s*progress/);
  assert.match(INDEX_CSS, /\.c-btn\[aria-busy="true"\]/);
});
