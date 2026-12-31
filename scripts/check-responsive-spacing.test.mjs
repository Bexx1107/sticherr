// Regression checks for the responsive spacing scale and the single mobile
// breakpoint. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

const INDEX_CSS = read('src/index.css');
const APP = read('src/App.jsx');
const BROWSER = read('src/components/studio/ProjectBrowser.jsx');
const STITCHER = read('src/components/studio/StitcherSubTab.jsx');

const MOBILE = 'max-width: 767px';
const DESKTOP = 'min-width: 768px';

// The M3 scale steps in order, plus the two edges that must not move.
const SCALE = ['xs', 'sm', 'ms', 'md', 'ml', 'lg', 'xl', '2xl', '3xl'];
const STEPPED = SCALE.filter(s => s !== 'xs');

/** Return the balanced body of the block that opens at `start` (the index of `{`). */
function balanced(css, start) {
  let depth = 0;
  for (let i = start; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') {
      depth--;
      if (depth === 0) return css.slice(start + 1, i);
    }
  }
  throw new Error(`unterminated block at ${start}`);
}

/** Extract every rule body whose selector matches `selector`. */
function ruleBodies(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // A selector may lead a comma-separated list, so accept `,` as a terminator.
  const re = new RegExp(`${escaped}\\s*(?=[,{])`, 'g');
  const out = [];
  let m;
  while ((m = re.exec(css))) {
    const open = css.indexOf('{', m.index + m[0].length);
    if (open === -1) break;
    // The declaration block must belong to this selector list, not a later rule.
    if (/[{}]/.test(css.slice(m.index + m[0].length, open))) continue;
    out.push(balanced(css, open));
  }
  return out;
}

/** Extract the body of the first rule whose selector matches `selector`. */
function ruleBody(css, selector) {
  const bodies = ruleBodies(css, selector);
  assert.ok(bodies.length > 0, `selector not found: ${selector}`);
  return bodies[0];
}

/** Extract every `@media (<query>)` block body for a query. */
function mediaBlocks(css, query) {
  const out = [];
  let from = 0;
  for (;;) {
    const at = css.indexOf(`@media (${query})`, from);
    if (at === -1) return out;
    const open = css.indexOf('{', at);
    out.push(balanced(css, open));
    from = open + 1;
  }
}

/** Collect custom property declarations from a rule body. */
function customProps(body) {
  const out = {};
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let m;
  while ((m = re.exec(body))) out[m[1]] = m[2].replace(/\s+/g, ' ').trim();
  return out;
}

const px = (value) => {
  const m = /^(-?\d+(?:\.\d+)?)px$/.exec((value || '').trim());
  assert.ok(m, `expected a px length, got: ${value}`);
  return Number(m[1]);
};

const desktopScale = customProps(ruleBody(INDEX_CSS, '@theme'));
const mobileScale = mediaBlocks(INDEX_CSS, MOBILE)
  .map(block => ruleBodies(block, ':root'))
  .flat()
  .reduce((acc, body) => ({ ...acc, ...customProps(body) }), {});

test('one breakpoint pair for the whole app: mobile ≤767px, desktop ≥768px', () => {
  // A `max-width: 768px` block overlapped the `min-width: 768px` desktop gates
  // and Tailwind's `md:`, leaving a 1px dead zone where the studio stacked into
  // its mobile column while the mobile tab switcher was unmounted.
  assert.doesNotMatch(INDEX_CSS, /max-width:\s*768px/, 'a 768px max-width block reintroduces the dead zone');
  assert.doesNotMatch(INDEX_CSS, /min-width:\s*767px/, 'a 767px min-width gate overlaps the phone block');
  assert.ok(mediaBlocks(INDEX_CSS, MOBILE).length > 0, 'missing the mobile media block');
  assert.ok(mediaBlocks(INDEX_CSS, DESKTOP).length > 0, 'missing the desktop media block');

  // The JS viewport checks must agree with the CSS pair.
  assert.match(APP, /window\.innerWidth < 768/, 'sidebar default must switch at the same pixel as the CSS');
  assert.match(STITCHER, /window\.innerWidth < 768/);
});

test('the phone scale tightens the M3 source tokens monotonically', () => {
  for (const step of SCALE) {
    const name = `--md-sys-spacing-${step}`;
    assert.ok(desktopScale[name], `@theme is missing ${name}`);
    const desktop = px(desktopScale[name]);
    // `xs` is small enough for a phone already, so it stays on the desktop value.
    const mobile = px(mobileScale[name] ?? desktopScale[name]);
    assert.ok(mobile > 0, `${name} must stay positive on phones`);
    assert.ok(mobile <= desktop, `${name} grows on phones: ${mobile}px > ${desktop}px`);
    if (STEPPED.includes(step)) {
      assert.ok(mobile < desktop, `${name} was not tightened for phones (${mobile}px vs ${desktop}px)`);
    }
  }

  // Each scale must stay in order, and the derived Tailwind aliases must keep
  // pointing at the source tokens so utilities follow the override.
  for (const [label, scale] of [['desktop', desktopScale], ['mobile', mobileScale]]) {
    const values = SCALE.map(s => px(scale[`--md-sys-spacing-${s}`] ?? desktopScale[`--md-sys-spacing-${s}`]));
    const sorted = [...values].sort((a, b) => a - b);
    assert.deepEqual(values, sorted, `${label} M3 scale is out of order`);
    assert.equal(new Set(values).size, values.length, `${label} M3 scale has duplicate steps`);
  }
  for (const step of SCALE) {
    assert.equal(
      desktopScale[`--spacing-m3-${step}`],
      `var(--md-sys-spacing-${step})`,
      `--spacing-m3-${step} must alias the responsive source token`
    );
  }
  assert.equal(mobileScale['--md-sys-spacing-none'], undefined, 'the none step must not be overridden');
});

test('layout rhythm tokens exist and derive from the responsive scale', () => {
  const root = ruleBodies(INDEX_CSS, ':root').map(customProps).find(r => r['--gutter'] || r['--canvas-safe-top']);
  assert.ok(root, 'missing the layout rhythm :root block');
  assert.equal(root['--gutter'], 'var(--md-sys-spacing-ms)', '--gutter must track the responsive scale');
  for (const token of ['--canvas-safe-top', '--canvas-safe-top-paint', '--canvas-paint-top', '--canvas-hint-top']) {
    assert.match(root[token] || '', /^\d+(?:\.\d+)?rem$/, `${token} should be a rem offset`);
  }
});

test('panels, cards and empty states take their padding from the scale', () => {
  const controls = ruleBody(INDEX_CSS, '.studio-controls');
  assert.match(controls, /padding:\s*var\(--gutter\)/);
  assert.match(controls, /gap:\s*var\(--gutter\)/);
  assert.doesNotMatch(controls, /padding:\s*\d+px/, 'panel padding must not be a literal');

  const card = ruleBody(INDEX_CSS, '.control-card');
  assert.match(card, /padding:\s*var\(--md-sys-spacing-md\)/);
  assert.match(card, /gap:\s*var\(--md-sys-spacing-ms\)/);

  const emptyState = ruleBody(INDEX_CSS, '.empty-state');
  assert.match(emptyState, /padding:\s*var\(--md-sys-spacing-2xl\)\s+var\(--md-sys-spacing-ml\)/);
  assert.doesNotMatch(emptyState, /padding:[^;]*\d+px/, 'empty state padding must follow the phone scale');
});

test('the mobile block is token driven, with no !important padding overrides', () => {
  const layout = mediaBlocks(INDEX_CSS, MOBILE).find(block => block.includes('.studio-split'));
  assert.ok(layout, 'missing the mobile layout block');

  assert.doesNotMatch(layout, /padding:[^;]*!important/, 'mobile padding should win on specificity, not !important');
  assert.match(layout, /\.studio-split\.mobile-tab-canvas \.studio-preview\s*\{[\s\S]*?padding:\s*var\(--gutter\)/, 'canvas padding must use the gutter');
  assert.match(layout, /\.studio-split\.mobile-tab-controls \.studio-controls\s*\{[\s\S]*?padding:\s*var\(--gutter\) var\(--gutter\)/);
  assert.match(layout, /env\(safe-area-inset-bottom, 0px\)/, 'mobile panels must clear the home indicator');

  const toolbars = layout.slice(layout.indexOf('.c-nav-well.canvas-mode-toolbar'));
  assert.match(toolbars, /padding:\s*var\(--md-sys-spacing-xs\)/, 'mobile toolbars must not reserve more padding than desktop');

  // The gutter is the shared edge of the mobile chrome.
  for (const selector of ['.c-header-bar.mobile-app-header', '.mobile-stitcher-tabs']) {
    const rule = ruleBodies(INDEX_CSS, selector).find(body => /var\(--gutter\)/.test(body));
    assert.ok(rule, `${selector} must use the gutter instead of a literal`);
  }
});

test('floating canvas chrome shares one gutter and clears the safe area', () => {
  const bars = ruleBodies(INDEX_CSS, '.c-nav-well.canvas-mode-toolbar')[0];
  assert.ok(bars, 'missing the floating canvas bar rule');
  assert.match(bars, /max-width:\s*calc\(100vw - var\(--gutter\) \* 2\)/);

  const actions = ruleBody(INDEX_CSS, '.canvas-actions-bar');
  assert.match(actions, /max-width:\s*calc\(100vw - var\(--gutter\) \* 2\)/);
  assert.match(actions, /env\(safe-area-inset-bottom/, 'the bottom action bar must clear the home indicator');

  const toast = ruleBody(INDEX_CSS, '.ceramic-pad.app-toast');
  assert.match(toast, /max-width:\s*calc\(100vw - var\(--gutter\) \* 2\)/);
  assert.match(toast, /env\(safe-area-inset-bottom/);

  const paintBar = ruleBodies(INDEX_CSS, '.c-nav-well.paint-controls-bar')[1];
  assert.ok(paintBar, 'missing the paint bar offset rule');
  assert.match(paintBar, /top:\s*var\(--canvas-paint-top\)/, 'paint bar offset must come from the canvas rhythm');

  const hint = ruleBody(INDEX_CSS, '.ceramic-pad.paint-hint');
  assert.match(hint, /max-width:\s*calc\(100vw - var\(--gutter\) \* 2\)/);
  assert.doesNotMatch(hint, /92vw/, 'the hint no longer uses its own gutter');
});

test('components read the rhythm tokens instead of restating px offsets', () => {
  // Canvas column clears the toolbars through the tokens.
  assert.match(STITCHER, /paddingTop: canvasMode === 'paint' \? 'var\(--canvas-safe-top-paint\)' : 'var\(--canvas-safe-top\)'/);
  assert.match(STITCHER, /style=\{\{ top: 'var\(--canvas-hint-top\)' \}\}/);
  assert.ok(STITCHER.includes('canvas-actions-bar'), 'bottom action bar should use the shared gutter class');
  assert.doesNotMatch(STITCHER, /max-w-\[calc\(100vw-/, 'floating bars should not restate their max-width inline');
  assert.doesNotMatch(STITCHER, /top: '64px'/, 'paint bar offset belongs to the stylesheet');

  // Project grid: two columns on phones, three from tailwind's `md` (48rem = 768px).
  const grids = BROWSER.match(/grid-cols-2 md:grid-cols-3/g) || [];
  assert.equal(grids.length, 2, 'both the loading and the project grid must collapse to two columns');
  assert.doesNotMatch(BROWSER, /"grid grid-cols-3 gap-m3-ms"/, 'a fixed three-column grid overflows a 360px tile');

  // Sidebar: the inner column fills the drawer and pads from the scale.
  assert.doesNotMatch(APP, /w-\[280px\]/, 'the drawer column must not outgrow its max-width: 85vw aside');
  assert.match(APP, /px-m3-md py-m3-ms/, 'sidebar chrome should use the scale');
  assert.doesNotMatch(APP, /px-5 py-4/, 'ad-hoc padding in the sidebar chrome');
});
