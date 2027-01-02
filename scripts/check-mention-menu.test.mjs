// Regression checks for the @mention prompt menu: highlight chips, the ceramic
// rebuild and the combobox semantics that drive it.
// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

const INDEX_CSS = read('src/index.css');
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

// The @mention block of index.css: everything from the chip rules to the next
// unrelated section.
const MENTION_CSS_START = INDEX_CSS.indexOf('.mention-mark {');
const MENTION_CSS_END = INDEX_CSS.indexOf('.c-btn.ceramic-icon-btn');
assert.ok(MENTION_CSS_START > 0, 'mention chip rules missing from index.css');
assert.ok(MENTION_CSS_END > MENTION_CSS_START, 'mention CSS block not delimited');
const MENTION_CSS = INDEX_CSS.slice(MENTION_CSS_START, MENTION_CSS_END);
const MENTION_CSS_RULES = MENTION_CSS.replace(/\/\*[\s\S]*?\*\//g, '');

const TYPES = ['character', 'asset', 'logo', 'reference'];

/** `source` must contain `needle` verbatim. */
function contains(source, needle, message) {
  assert.ok(source.includes(needle), message || `missing: ${needle}`);
}

// Comments talk about the utilities that were removed; the assertions below
// are about the code that ships.
const MENTION_CODE = MENTION.replace(/\/\/[^\n]*/g, '');

/** The textarea JSX element, sliced from its opening tag to the closing `/>`. */
function textareaTag() {
  const start = MENTION.indexOf('<textarea');
  assert.ok(start > 0, 'textarea missing');
  const end = MENTION.indexOf('/>', start);
  return MENTION.slice(start, end);
}

/** The listbox JSX element, sliced from its id to the end of the component. */
function listboxTag() {
  const start = MENTION.indexOf('id={MENTION_MENU_ID}');
  assert.ok(start > 0, 'mention listbox missing');
  return MENTION.slice(start);
}

test('mention chips are painted with ceramic tokens, never hard-coded hex', () => {
  const base = ruleBody(MENTION_CSS, '.mention-mark');
  assert.match(base, /color:\s*var\(--fg\)/);
  assert.match(base, /background:\s*var\(--well\)/);

  // Each entity type gets a theme-safe treatment. The old `logo` chip was
  // #ffffff on white, which is invisible on kiln porcelain — the inverse chip
  // flips with the theme instead.
  assert.match(ruleBody(MENTION_CSS, '.mention-mark--logo'), /background:\s*var\(--inv-bg\)/);
  assert.match(ruleBody(MENTION_CSS, '.mention-mark--logo'), /color:\s*var\(--inv-fg\)/);
  assert.match(ruleBody(MENTION_CSS, '.mention-mark--character'), /box-shadow:\s*var\(--raise-sm\)/);
  assert.match(ruleBody(MENTION_CSS, '.mention-mark--asset'), /box-shadow:\s*var\(--recess\)/);
  assert.match(ruleBody(MENTION_CSS, '.mention-mark--reference'), /color:\s*var\(--fg-secondary\)/);

  // No literal colour survives in the rules themselves.
  assert.doesNotMatch(MENTION_CSS_RULES, /#[0-9a-fA-F]{3,8}\b/);
  assert.doesNotMatch(MENTION_CSS_RULES, /rgba?\(/);
});

test('the prompt backdrop and caret follow the active theme', () => {
  // The backdrop is the only visible text (the textarea is transparent), so a
  // pinned rgba(255,255,255,.85) colour made the whole prompt vanish in light.
  contains(MENTION_CODE, "color: 'var(--fg)'");
  contains(MENTION_CODE, "caretColor: 'var(--fg)'");
  assert.doesNotMatch(MENTION, /caretColor:\s*'#fff'/);
  assert.doesNotMatch(MENTION, /color:\s*'rgba\(255,\s*255,\s*255/);

  // Highlighting goes through classes, not inline style attributes.
  contains(MENTION_CODE, '<span class="${cls}">@${bestMatch}</span>');
  assert.doesNotMatch(MENTION, /style="color:/);
});

test('every entity type resolves to a chip class defined in index.css', () => {
  for (const type of TYPES) {
    assert.ok(
      MENTION.includes(`mention-mark mention-mark--${type}`),
      `${type} mentions need a chip class`
    );
    assert.ok(
      MENTION_CSS_RULES.includes(`.mention-mark--${type}`),
      `.mention-mark--${type} is missing from index.css`
    );
  }

  // The type labels ride the inverted ceramic ink scale instead of the legacy
  // emerald / cyan / white utilities.
  assert.doesNotMatch(MENTION_CODE, /text-(accent|cyan|mint|white)\b/);
  assert.match(MENTION, /character: 'text-surface-50'/);
  assert.match(MENTION, /reference: 'text-surface-400'/);
});

test('the mention menu is built from the matte-ceramic pack, not glass', () => {
  // The pre-ceramic card was bg-surface-800 + backdrop-blur-xl + shadow-2xl.
  assert.doesNotMatch(MENTION, /backdrop-blur/);
  assert.doesNotMatch(MENTION, /bg-surface-800|bg-surface-900\/30/);
  assert.doesNotMatch(MENTION, /shadow-2xl/);
  assert.doesNotMatch(MENTION, /border-white\//);

  contains(MENTION_CODE, 'className="c-menu mention-menu"');
  contains(MENTION_CODE, 'className="c-dropdown-opt mention-option"');
  contains(MENTION_CODE, 'className="c-badge"');
  contains(MENTION_CODE, 'className="kbd-cap"');

  // Local helpers that must outrank the unlayered pack sheet stay doubled.
  const menu = ruleBody(MENTION_CSS, '.c-menu.mention-menu');
  assert.match(menu, /position:\s*absolute/);
  assert.match(ruleBody(MENTION_CSS, '.c-dropdown-opt.mention-option'), /gap:\s*12px/);
  // The list must not paint its own well, or the selected option's milled
  // [aria-selected='true'] well would be invisible against it.
  assert.doesNotMatch(ruleBody(MENTION_CSS, '.mention-menu-list'), /background:/);
});

test('the field is a combobox wired to the listbox it opens', () => {
  const field = textareaTag();
  assert.match(field, /role="combobox"/);
  assert.match(field, /aria-expanded=\{menuOpen\}/);
  assert.match(field, /aria-controls=\{MENTION_MENU_ID\}/);
  assert.match(field, /aria-autocomplete="list"/);
  assert.match(
    field,
    /aria-activedescendant=\{menuOpen \? `\$\{MENTION_MENU_ID\}-option-\$\{menuIndex\}` : undefined\}/
  );

  const listbox = listboxTag();
  assert.match(listbox, /role="listbox"/);
  assert.match(listbox, /aria-label="Mention suggestions"/);
  assert.match(listbox, /id=\{MENTION_MENU_ID\}/);
  assert.match(listbox, /role="option"/);
  assert.match(listbox, /id=\{`\$\{MENTION_MENU_ID\}-option-\$\{i\}`\}/);
  assert.match(listbox, /aria-selected=\{i === menuIndex\}/);
  // Options are read from the field's key handler, so they stay out of the
  // tab order and never steal focus on click.
  assert.match(listbox, /tabIndex=\{-1\}/);
  assert.match(listbox, /onMouseDown=\{\(e\) => e\.preventDefault\(\)\}/);
  assert.match(listbox, /onMouseEnter=\{\(\) => setMenuIndex\(i\)\}/);
});

test('ARIA state, rendering and key handling all read one menuOpen value', () => {
  assert.match(MENTION, /const menuOpen = showMenu && filtered\.length > 0;/);
  assert.match(MENTION, /\{menuOpen && \(/);
  assert.match(MENTION, /if \(!menuOpen\) return;/);
  assert.match(MENTION, /\}, \[menuOpen, filtered, menuIndex, insertMention, onSubmit\]\);/);
});

test('the menu stays out of render-time ref reads and cascading effects', () => {
  // Flip direction is measured in an effect, not while rendering.
  assert.match(MENTION, /const \[flipBelow, setFlipBelow\] = useState\(false\);/);
  assert.match(MENTION, /setFlipBelow\(el\.getBoundingClientRect\(\)\.top < 250\);/);
  assert.equal(
    MENTION.split('getBoundingClientRect').length - 1,
    1,
    'the menu must be measured in one place, inside the effect'
  );

  // The highlighted option is reset where the filter is written, so no effect
  // has to schedule a second render after every keystroke.
  assert.doesNotMatch(MENTION, /useEffect\(\(\) => \{ setMenuIndex\(0\); \}, \[menuFilter\]\)/);
  assert.match(MENTION, /setMenuFilter\(textAfterAt\);\n\s+setMenuIndex\(0\);/);

  // Reduced-motion users lose the menu fade with the rest of the motion.
  const reduced = INDEX_CSS.slice(INDEX_CSS.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(reduced.slice(0, 400), /\.mention-menu \{ animation: none; \}/);
});
