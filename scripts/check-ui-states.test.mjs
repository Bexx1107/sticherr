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
const APP = read('src/App.jsx');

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

test('layer rows are keyboard reachable and their controls are named', () => {
  const layers = STITCHER.slice(STITCHER.indexOf('Layers in reverse order'));

  // The row name is a real button sharing one select path with the pointer handler.
  assert.match(STITCHER, /const selectLayer = useCallback\(\(id\) => \{/);
  assert.match(layers, /className="layer-tile-select flex-1 min-w-0 text-left"/);
  assert.match(layers, /onClick=\{\(e\) => \{ e\.stopPropagation\(\); selectLayer\(layer\.id\); \}\}/);
  assert.match(layers, /aria-pressed=\{isSelected\}/);
  assert.match(layers, /aria-expanded=\{isExpanded\}/);
  assert.match(layers, /aria-controls=\{`layer-panel-\$\{layer\.id\}`\}/);
  assert.match(layers, /id=\{`layer-panel-\$\{layer\.id\}`\}/);

  // Row actions and sliders carry their name on the control, not just a title tooltip.
  for (const label of [
    /aria-label=\{`\$\{layer\.visible \? 'Hide' : 'Show'\} layer \$\{actualIdx \+ 1\}`\}/,
    /aria-label=\{`Move layer \$\{actualIdx \+ 1\} up`\}/,
    /aria-label=\{`Move layer \$\{actualIdx \+ 1\} down`\}/,
    /aria-label=\{`Regenerate layer \$\{actualIdx \+ 1\}`\}/,
    /aria-label=\{`Delete layer \$\{actualIdx \+ 1\}`\}/,
    /aria-label=\{`Feather radius for layer \$\{actualIdx \+ 1\}`\}/,
    /aria-label=\{`Opacity for layer \$\{actualIdx \+ 1\}`\}/,
  ]) {
    assert.match(layers, label);
  }

  // The name button is drawn flat on the pad and rings inside the row.
  const selectRule = ruleBody(INDEX_CSS, '.layer-tile-select');
  assert.match(selectRule, /background:\s*transparent/);
  assert.match(selectRule, /border:\s*0/);
  assert.match(ruleBody(INDEX_CSS, '.layer-tile-select:focus-visible'), /var\(--focus-ring-color\)/);
});

test('icon-only studio chrome and the sidebar toggle carry accessible names', () => {
  for (const label of [
    'aria-label="Select tool"',
    'aria-label="Transform tool"',
    'aria-label="Paint tool"',
    'aria-label="Zoom out"',
    'aria-label="Zoom in"',
    'aria-label="Fit to screen"',
    'aria-label="Brush color"',
    'aria-label="Brush size"',
    'aria-label="Brush opacity"',
    'aria-label="Brush hardness"',
    'aria-label="Undo paint stroke"',
    'aria-label="Redo paint stroke"',
    'aria-label="Clear paint overlay"',
    'aria-label="Browse projects"',
    'aria-label="Project name"',
    'aria-label="New project (reset all)"',
  ]) {
    assert.ok(STITCHER.includes(label), `studio control missing ${label}`);
  }

  assert.match(APP, /aria-label=\{isSidebarCollapsed \? "Expand sidebar" : "Collapse sidebar"\}/);
  assert.match(APP, /aria-expanded=\{!isSidebarCollapsed\}/);
  assert.match(APP, /aria-controls="sticherr-sidebar"/);
  assert.match(APP, /id="sticherr-sidebar"/);
});

test('the project browser dialog takes focus and the lightbox escapes', () => {
  // Focus moves into the dialog shell on open (so the title is announced) and
  // goes back to the opener when the dialog closes.
  assert.match(BROWSER, /const dialogRef = useRef\(null\);/);
  assert.match(BROWSER, /const opener = document\.activeElement;/);
  assert.match(BROWSER, /dialogRef\.current\?\.focus\(\);/);
  assert.match(BROWSER, /if \(opener && typeof opener\.focus === 'function'\) opener\.focus\(\);/);
  assert.match(BROWSER, /ref=\{dialogRef\}[\s\S]{0,80}?tabIndex=\{-1\}/);
  // The shell is focused programmatically, so it does not paint its own ring.
  assert.match(
    INDEX_CSS,
    /\.project-browser-modal:focus,\s*\.project-browser-modal:focus-visible\s*\{\s*outline:\s*none;/
  );

  // The lightbox is a labelled dialog that Escape dismisses.
  assert.match(SHARED, /role="dialog" aria-modal="true" aria-label="Image preview"/);
  assert.match(SHARED, /const handler = \(e\) => \{ if \(e\.key === 'Escape'\) onClose\?\.\(\); \};/);
});
