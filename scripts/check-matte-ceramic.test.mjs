// Regression checks for the matte-ceramic design pack integration (pack 04).
// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

const PACK_FILES = [
  'ui/matte-ceramic/styles.css',
  'ui/matte-ceramic/index.html',
  'ui/matte-ceramic/app.js',
  'ui/matte-ceramic/USAGE.md',
];

const SURFACE_STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];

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

/** Collect custom property declarations from a rule body. */
function customProps(body) {
  const out = {};
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let m;
  while ((m = re.exec(body))) {
    out[m[1]] = m[2].replace(/\s+/g, ' ').trim();
  }
  return out;
}

test('matte-ceramic pack files are installed', () => {
  for (const file of PACK_FILES) {
    assert.ok(existsSync(path.join(ROOT, file)), `missing pack file: ${file}`);
  }
  const css = read('ui/matte-ceramic/styles.css');
  assert.match(css, /SCULPTED MATTE CERAMIC/i);
  assert.match(css, /\.c-btn--primary\s*\{/);
});

test('token bridge republishes the pack palette for both themes', () => {
  const packCss = read('ui/matte-ceramic/styles.css');
  const bridgeCss = read('src/styles/matte-ceramic-tokens.css');

  const packDark = customProps(ruleBody(packCss, '.pane--dark'));
  const packLight = customProps(ruleBody(packCss, '.pane--light'));
  const bridgeRoot = customProps(ruleBody(bridgeCss, ':root'));
  const bridgeLight = customProps(ruleBody(bridgeCss, '[data-theme="light"]'));

  for (const [name, value] of Object.entries(packDark)) {
    assert.equal(bridgeRoot[name], value, `dark token drifted from pack: ${name}`);
  }
  for (const [name, value] of Object.entries(packLight)) {
    assert.equal(bridgeLight[name], value, `light token drifted from pack: ${name}`);
  }

  // Every pack variable must exist in both theme scopes of the bridge.
  for (const name of Object.keys(packDark)) {
    assert.ok(bridgeRoot[name], `missing in :root: ${name}`);
    assert.ok(bridgeLight[name], `missing in [data-theme="light"]: ${name}`);
  }
});

test('token bridge maps the full Tailwind surface and slate scales', () => {
  const bridgeCss = read('src/styles/matte-ceramic-tokens.css');
  const dark = customProps(ruleBody(bridgeCss, ':root'));
  const light = customProps(ruleBody(bridgeCss, '[data-theme="light"]'));

  for (const step of SURFACE_STEPS) {
    for (const scale of ['--color-surface', '--color-slate']) {
      const name = `${scale}-${step}`;
      assert.match(dark[name] || '', /^#[0-9a-f]{6}$/i, `dark ${name} must be a hex color`);
      assert.match(light[name] || '', /^#[0-9a-f]{6}$/i, `light ${name} must be a hex color`);
    }
  }

  // Dark theme is basalt, light theme is porcelain: page background differs.
  assert.notEqual(dark['--color-surface-950'], light['--color-surface-950']);
  assert.equal(dark['--color-surface-950'], dark['--bg']);
  assert.equal(light['--color-surface-950'], light['--bg']);
});

test('app entry loads the pack stylesheet and the bridge', () => {
  const main = read('src/main.jsx');
  const packImport = main.indexOf("import '../ui/matte-ceramic/styles.css'");
  const bridgeImport = main.indexOf("import './styles/matte-ceramic-tokens.css'");

  assert.ok(packImport !== -1, 'main.jsx must import ui/matte-ceramic/styles.css');
  assert.ok(bridgeImport !== -1, 'main.jsx must import src/styles/matte-ceramic-tokens.css');
  assert.ok(bridgeImport > packImport, 'bridge must load after the pack stylesheet');
});

test('matte-ceramic components are wired into the app shell', () => {
  const app = read('src/App.jsx');
  const css = read('src/index.css');

  for (const cls of ['c-orb', 'c-btn c-btn--ceramic', 'c-brand-dot']) {
    assert.ok(app.includes(cls), `App.jsx should use pack class: ${cls}`);
  }
  assert.match(css, /var\(--raise\)/, 'index.css should use ceramic elevation tokens');
  assert.match(css, /var\(--recess\)/, 'index.css should use milled well tokens');
});

test('studio cards, tiles and controls are built from pack components', () => {
  const studio = read('src/components/studio/StitcherSubTab.jsx');
  const shared = read('src/components/Shared.jsx');
  const browser = read('src/components/studio/ProjectBrowser.jsx');
  const advanced = read('src/components/studio/AdvancedSettings.jsx');

  // Card controls: segmented choices, milled inputs, sliders, layer tiles.
  for (const cls of [
    'c-header-bar project-bar',
    'c-segment segment-full',
    'c-seg-btn',
    'c-slider',
    'ceramic-pad layer-tile',
    'ceramic-well ceramic-dropzone',
    'c-btn c-btn--primary',
  ]) {
    assert.ok(studio.includes(cls), `StitcherSubTab.jsx should use: ${cls}`);
  }

  // Shared primitives: segmented API provider picker, ceramic buttons, toast.
  for (const cls of ['c-segment segment-full', 'c-btn c-btn--ceramic', 'c-orb c-btn--danger', 'ceramic-pad app-toast']) {
    assert.ok(shared.includes(cls), `Shared.jsx should use: ${cls}`);
  }

  // Project browser: milled search well and ceramic project tiles.
  for (const cls of ['c-search', 'project-tile', 'c-brand-dot', 'ceramic-well']) {
    assert.ok(browser.includes(cls), `ProjectBrowser.jsx should use: ${cls}`);
  }

  // Advanced settings: pack accordion, segmented safety threshold, switch.
  for (const cls of ['c-accordion', 'acc-trigger', 'acc-chev', 'acc-body', 'c-seg-btn', 'c-switch']) {
    assert.ok(advanced.includes(cls), `AdvancedSettings.jsx should use: ${cls}`);
  }

  // Legacy mint/slate hard-coded card chrome must not creep back in.
  assert.ok(!studio.includes('bg-mint/20 border-mint'), 'StitcherSubTab.jsx still has legacy mint card chrome');
  assert.ok(!advanced.includes('peer-checked:bg-mint'), 'AdvancedSettings.jsx still has the legacy hand-rolled toggle');
});

test(':focus-visible rings in index.css republish the pack ring vocabulary', () => {
  const css = read('src/index.css');
  const packCss = read('ui/matte-ceramic/styles.css');
  const LEGACY_MINT = /rgba\(\s*16\s*,\s*185\s*,\s*129/;

  // The pack draws keyboard focus as a 2px `var(--fg)` outline, 2px off.
  const packRing = ruleBody(packCss, 'button:focus-visible');
  assert.match(packRing, /outline:\s*2px solid var\(--fg\)/);
  assert.match(packRing, /outline-offset:\s*2px/);

  // index.css mirrors that ring through tokens instead of repeating `var(--fg)`.
  const ringTokens = customProps(ruleBody(css, ':root'));
  assert.equal(ringTokens['--focus-ring-color'], 'var(--fg)', 'focus ring must be inked with the pack --fg');
  assert.match(
    ringTokens['--focus-ring-well'] || '',
    /^var\(--recess\),\s*0 0 0 2px var\(--fg\)$/,
    'well ring must keep the recess bevel and gain a 2px --fg halo',
  );

  const ring = ruleBody(css, '*:focus-visible');
  assert.match(ring, /outline:\s*2px solid var\(--focus-ring-color\)/);
  assert.match(ring, /outline-offset:\s*2px/, 'ring offset must match the pack');
  // A focus ring must never reshape the focused element.
  assert.doesNotMatch(ring, /border-radius/);
  assert.doesNotMatch(ring, LEGACY_MINT);

  // The bare `*:focus { outline: none }` reset is only safe next to a visible ring.
  assert.match(ruleBody(css, '*:focus'), /outline:\s*none/);

  // Milled wells trade the outline for a recess ring so the bevel survives.
  const fields = ruleBody(css, 'textarea:focus-visible, input:focus-visible, select:focus-visible');
  assert.match(fields, /outline:\s*none/);
  assert.match(fields, /box-shadow:\s*var\(--focus-ring-well\)/);
  const inputField = ruleBody(css, '.input-field:focus');
  assert.match(inputField, /box-shadow:\s*var\(--focus-ring-well\)/);
  assert.doesNotMatch(inputField, LEGACY_MINT);

  // Overlay buttons sit flush on a tile, so their ring is drawn inside it.
  const tileOpen = ruleBody(css, '.project-tile-open:focus-visible');
  assert.match(tileOpen, /outline:\s*2px solid var\(--focus-ring-color\)/);
  assert.match(tileOpen, /outline-offset:\s*-2px/);

  // Light theme inherits the ring; no per-theme neon redefinition.
  const light = css.slice(css.indexOf('[data-theme="light"] {'));
  assert.ok(light.length > 0, 'light theme block missing');
  assert.doesNotMatch(light, /--focus-ring-(color|well)\s*:/, 'light theme must not fork the ring tokens');
  assert.doesNotMatch(light, LEGACY_MINT);
});

test('spinner and loading classes follow the ceramic loading contract', () => {
  const css = read('src/index.css');

  const spinner = ruleBody(css, '.spinner');
  assert.match(spinner, /display:\s*inline-block/);
  assert.match(spinner, /width:\s*16px;\s*height:\s*16px/, 'spinner keeps a fixed 16px box');
  assert.match(spinner, /border:\s*2px solid var\(--divider\)/, 'clay ring drawn in the divider ink');
  assert.match(spinner, /border-top-color:\s*var\(--fg\)/, 'the moving arc must be inked with --fg');
  assert.match(spinner, /border-radius:\s*50%/);
  assert.match(spinner, /animation:\s*spin\s+0\.65s linear infinite/);
  assert.doesNotMatch(spinner, /#ffeb28/i, 'spinner must not glow neon');
  assert.match(css, /@keyframes spin\s*\{\s*to\s*\{\s*transform:\s*rotate\(360deg\);\s*\}\s*\}/);

  // Skeletons are milled wells with a ceramic sheen, never Tailwind pulses.
  for (const selector of ['.skeleton-line', '.skeleton-image']) {
    const body = ruleBody(css, selector);
    assert.match(body, /background:\s*var\(--well\)/, `${selector} should sit in a milled well`);
    assert.match(body, /box-shadow:\s*var\(--recess\)/, `${selector} should carry the recess bevel`);
    assert.doesNotMatch(body, /animation/, `${selector} sweeps with its sheen child, not itself`);
  }
  const lineSheen = ruleBody(css, '.skeleton-line::after');
  assert.match(lineSheen, /var\(--shimmer-sheen\)/);
  assert.match(lineSheen, /animation:\s*skeleton-shimmer 1\.5s infinite/);
  const shimmer = ruleBody(css, '.skeleton-shimmer');
  assert.match(shimmer, /var\(--shimmer-sheen\)/);
  assert.match(shimmer, /animation:\s*skeleton-shimmer 1\.5s infinite/);
  assert.match(css, /@keyframes skeleton-shimmer\s*\{/, 'shimmer keyframe missing');

  // Busy surfaces are named through aria-busy, not a colour class.
  assert.match(css, /\.ceramic-well\.ceramic-dropzone\[aria-busy="true"\]\s*\{\s*cursor:\s*progress/);
  assert.match(css, /\.c-btn\[aria-busy="true"\][\s\S]{0,120}cursor:\s*progress/);

  // Reduced motion keeps the cue and drops the loop.
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(reduced, /\.spinner\s*\{\s*animation-duration:/);
  assert.match(reduced, /\.skeleton-line::after,\s*\.skeleton-shimmer\s*\{\s*animation:\s*none/);
});

test('prefers-reduced-motion snaps ceramic transitions and keeps the loading cue', () => {
  // Comments are stripped so selector extraction only sees real rule text.
  const css = read('src/index.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const MEDIA = '@media (prefers-reduced-motion: reduce)';

  const start = css.indexOf(MEDIA);
  assert.ok(start > 0, 'reduced-motion block missing');

  // The fallback must be the last rule in the sheet so it wins the cascade
  // against every equally specific transition declared above it.
  const reduced = ruleBody(css, MEDIA);
  const end = css.indexOf(reduced, start) + reduced.length + 1;
  assert.equal(css.slice(end).trim(), '', 'reduced-motion fallback must close the stylesheet');
  assert.match(reduced, /transition:\s*none/, 'ceramic transitions must snap, not ease');
  assert.doesNotMatch(reduced, /!important/, 'the fallback should win by order, not by force');

  // Loading keeps the cue and drops the loop: the ring and the in-flight icon
  // slow to a crawl, while skeletons and entrance sweeps lose their motion.
  assert.match(reduced, /\.spinner \{ animation-duration: 2\.4s; \}/, 'the clay ring must slow, not vanish');
  assert.match(reduced, /\.spin-icon \{ animation-duration: 2\.4s; \}/);
  assert.match(reduced, /\.skeleton-line::after,\s*\.skeleton-shimmer \{ animation: none; \}/);
  for (const cls of ['.animate-slide-up', '.animate-fade-in', '.animate-scale-in', '.mention-menu']) {
    assert.ok(reduced.includes(cls), `entrance animation still runs under reduced motion: ${cls}`);
  }

  const RULE = /([^{}]+)\{([^{}]*)\}/g;
  const selectorsWith = (source, pattern) => {
    const out = new Set();
    const re = new RegExp(RULE.source, 'g');
    let m;
    while ((m = re.exec(source))) {
      if (!pattern.test(m[2])) continue;
      for (const part of m[1].split(',')) {
        const sel = part.trim().replace(/\s+/g, ' ');
        if (sel && !sel.startsWith('@')) out.add(sel);
      }
    }
    return out;
  };

  // Every selector that declares a transition above the fallback must reappear
  // inside it with `transition: none` — no ceramic surface keeps easing.
  const animated = selectorsWith(css.slice(0, start), /\btransition\s*:/);
  assert.ok(animated.size >= 20, `ceramic transitions should still exist; found ${animated.size}`);
  const snapped = selectorsWith(reduced, /transition\s*:\s*none/);
  for (const sel of animated) {
    assert.ok(snapped.has(sel), `transition still animates under reduced motion: ${sel}`);
  }

  // The pack ships its own unlayered transitions and loads after index.css, so
  // each primitive the app renders is doubled to outrank it.
  const packCss = read('ui/matte-ceramic/styles.css');
  const appSrc = [
    'src/App.jsx',
    'src/components/Shared.jsx',
    'src/components/studio/StitcherSubTab.jsx',
    'src/components/studio/ProjectBrowser.jsx',
    'src/components/studio/AdvancedSettings.jsx',
  ].map(read).join('\n');
  for (const name of ['c-btn', 'c-orb', 'c-nav-btn', 'c-input', 'c-switch', 'c-switch-knob', 'acc-chev']) {
    assert.match(ruleBody(packCss, `.${name}`), /transition\s*:/, `pack .${name} is expected to animate`);
    assert.ok(appSrc.includes(name), `app no longer renders .${name}`);
    assert.ok(snapped.has(`.${name}.${name}`), `pack transition survives reduced motion: .${name}`);
  }
});

test('in-flight icon rotation uses the shared spin helper, not Tailwind animate-spin', () => {
  const css = read('src/index.css');
  const studio = read('src/components/studio/StitcherSubTab.jsx');

  const spinIcon = ruleBody(css, '.spin-icon');
  assert.match(spinIcon, /color:\s*var\(--fg-secondary\)/, 'rotating icons are inked with muted ceramic fg');
  assert.match(spinIcon, /animation:\s*spin\s+0\.9s linear infinite/, 'must reuse the clay spin keyframe');
  assert.match(spinIcon, /flex-shrink:\s*0/, 'a spinning icon never squashes in a packed toolbar');
  assert.doesNotMatch(spinIcon, /#ffeb28|rgba\(\s*16\s*,\s*185\s*,\s*129/, 'no neon ink');

  // Reduced motion slows the icon like it slows the ring.
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(reduced, /\.spin-icon\s*\{\s*animation-duration:\s*2\.4s/);

  // The studio surfaces use the helper and publish the busy state it belongs to.
  assert.doesNotMatch(studio, /animate-spin/, 'studio should not fall back to Tailwind animate-spin');
  assert.ok(studio.includes('className="spin-icon"'), 'saving indicator should use .spin-icon');
  assert.ok(studio.includes("isRegen ? 'spin-icon' : ''"), 'regenerate icon should spin through .spin-icon');
  assert.match(studio, /disabled=\{project\.isSaving\}\s*\n\s*aria-busy=\{project\.isSaving\}/);
  assert.match(studio, /disabled=\{isRegen\}\s*\n\s*aria-busy=\{isRegen\}/);
});

test('bridge helpers outrank the unlayered pack stylesheet', () => {
  const css = read('src/index.css');

  // The pack loads after index.css, so every helper that must win is doubled.
  for (const selector of [
    '.c-btn.ceramic-icon-btn',
    '.c-header-bar.project-bar',
    '.ceramic-pad.layer-tile',
    '.ceramic-pad.project-tile',
    '.project-browser-modal',
  ]) {
    assert.ok(css.includes(selector), `index.css should define ${selector}`);
  }
  // Helpers speak the same token vocabulary as the pack, never hard-coded hex.
  const helpers = css.slice(css.indexOf('.ceramic-pad {'));
  assert.match(helpers, /background:\s*var\(--pad\)/);
  assert.match(helpers, /box-shadow:\s*var\(--recess\)/);
});
