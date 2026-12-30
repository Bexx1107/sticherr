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
