# @Mention Menu & Highlight Contract

The prompt field (`src/components/studio/MentionTextarea.jsx`) is the one place
where the user types free text and the app answers: it renders the prompt
twice — a transparent `<textarea>` on top and a highlight backdrop beneath it —
and pops a suggestion menu when the caret follows an `@`. Both halves were the
last pre-ceramic surface in the studio, and the backdrop had a light-theme bug.
Everything below is pinned by `scripts/check-mention-menu.test.mjs`. `server.js`
is untouched.

## 1. Why the backdrop needed tokens

The textarea's own text is `color: transparent`; the **backdrop is the only
thing the user actually sees**. It used to hard-code the ink:

| Piece | Before | After |
|-------|--------|-------|
| plain prompt text | `rgba(255,255,255,0.85)` | `var(--fg)` |
| caret | `#fff` | `var(--fg)` |
| `character` mention | `#10B981` on `rgba(16,185,129,0.12)` | raised pad — `var(--pad-hover)` + `var(--raise-sm)` |
| `asset` mention | `#22d3ee` on cyan wash | milled well — `var(--well)` + `var(--recess)` |
| `reference` mention | `#34D399` on green wash | `var(--well)` + `var(--fg-secondary)` ink |
| `logo` mention | `#ffffff` on `rgba(255,255,255,0.10)` | inverse chip — `var(--inv-bg)` / `var(--inv-fg)` |

On kiln porcelain that last row was white ink on a near-white field, so a logo
mention simply disappeared, and the other three belonged to the pre-ceramic
emerald/cyan theme. The chips are now `.mention-mark` + `.mention-mark--<type>`
classes in `src/index.css` (the highlighter emits `class="…"`, never a
`style="…"`), so the four types are told apart by **sculpted treatment** rather
than hue and both themes stay legible. `--inv-bg` / `--inv-fg` invert with the
theme, which is exactly what a "loud" mention needs.

The type labels in the option rows moved off `text-accent` / `text-cyan` /
`text-white` / `text-mint` onto tonal steps of the ceramic ink scale
(`text-surface-50` … `text-surface-400`). The bridge inverts that scale, so
`surface-50` is `#f1efe9` on basalt and `#1c1a18` on porcelain.

## 2. The menu is the pack's menu

The dropdown was the last glass card in the app — `bg-surface-800`, a
`border-white/[0.14]` hairline, `shadow-2xl` and `backdrop-blur-xl`, with the
active row tinted `bg-accent/10 text-white`. It is now assembled from the pack:

| Piece | Pack component |
|-------|----------------|
| menu shell | `.c-menu` (`background: var(--pad)`, `border-radius: 18px`, `box-shadow: var(--raise)`) |
| option row | `.c-dropdown-opt` — the active row is the pack's own `[aria-selected='true']` state, a milled well with `box-shadow: var(--recess)` |
| match counter | `.c-badge` |
| keyboard footer | `.kbd-cap` key caps |

Local CSS adds only what the pack does not own, and stays doubled so it
outranks the unlayered pack sheet that loads after `index.css`:

| Rule | Adds |
|------|------|
| `.c-menu.mention-menu` | absolute placement, `padding: 0`, `gap: 0`, `overflow: hidden`, the 140ms `fade-in` |
| `.mention-menu-head` / `.mention-menu-foot` | `var(--divider)` rules, muted footer ink |
| `.mention-menu-list` | `max-height: 12rem` scroll area, `6px` padding |
| `.c-dropdown-opt.mention-option` | `gap: 12px` |

`.mention-menu-list` deliberately paints **no** background: the selected option
is a milled well, so a well behind it would make the selection invisible.
Reduced motion drops the menu fade along with the other entrance animations.

## 3. The field is a combobox

Keyboard navigation always lived in the textarea's `onKeyDown` (↑ ↓ move, Enter
or Tab insert, Escape close, ⌘/Ctrl+Enter submit), but nothing about that was
announced. The wiring is now explicit:

| Element | Attributes |
|---------|------------|
| `<textarea>` | `role="combobox"`, `aria-expanded={menuOpen}`, `aria-controls="mention-menu"`, `aria-autocomplete="list"`, `aria-activedescendant="mention-menu-option-N"` (only while open), plus the existing `aria-label` |
| menu shell | `id="mention-menu"`, `role="listbox"`, `aria-label="Mention suggestions"` |
| option row | `id="mention-menu-option-N"`, `role="option"`, `aria-selected={i === menuIndex}`, `tabIndex={-1}`, `type="button"` |

Three details make that honest:

- **One source of truth.** `menuOpen = showMenu && filtered.length > 0` drives
  the render, `aria-expanded`, `aria-controls`/`aria-activedescendant` and the
  key handler, so ARIA can never claim a menu that is not on screen.
- **Options never take focus.** They are out of the tab order and
  `onMouseDown` calls `preventDefault()`, so a pointer click cannot pull focus
  out of the field; `onMouseEnter` syncs the highlighted index with the pointer.
- **Static ids.** The studio mounts one prompt field, so the ids are constants
  (`MENTION_MENU_ID`) rather than generated. Mounting a second field would need
  `useId()`.

## 4. Two lint errors that went with it

`npx eslint src/components/studio/MentionTextarea.jsx` was reporting two real
problems:

- the flip direction read `textareaRef.current` **during render**
  (`const flipBelow = rect && rect.top < 250` inside an IIFE in the JSX) — it is
  now measured once in an effect keyed on `menuOpen`, which is also the only
  `getBoundingClientRect()` call left in the file;
- `useEffect(() => { setMenuIndex(0); }, [menuFilter])` scheduled a second render
  after every keystroke — the reset now happens in `handleChange` right where
  the filter is written.

The file is lint-clean. The wider repo still has its pre-existing lint debt; this
pass did not add to it.

## 5. What the tests guard

`scripts/check-mention-menu.test.mjs`:

- the chip rules use `var(--*)` only — no hex, no `rgba()` in the rules — and
  `--logo` keeps the inverse chip;
- the backdrop and caret use `var(--fg)`, the highlighter emits a class and
  never `style="color:"`;
- every entity type maps to a `.mention-mark--*` class index.css defines, and
  the legacy `text-accent` / `text-cyan` / `text-mint` / `text-white` utilities
  are gone;
- the menu is `.c-menu` + `.c-dropdown-opt` + `.c-badge` + `.kbd-cap`, with the
  doubled local selectors and no glass class left;
- the combobox/listbox ids and ARIA attributes line up, and the three details
  above (one `menuOpen`, `tabIndex={-1}`, `onMouseDown` preventDefault) hold;
- the render-time ref read and the cascading effect stay gone.

## 6. Deliberately left alone

- The plain-text highlight regex `@([\w\s#]+)` and its longest-prefix match are
  unchanged; names still may contain spaces and `#` (e.g. `Car #1`).
- Ctrl/⌘+Enter submission, the outside-`mousedown` close handler and the
  `setTimeout` cursor restore after insertion are unchanged.
- The prompt field keeps `rows={3}` and its milled `.input-field` well; its
  focus ring is still the one described in
  [`FOCUS-AND-LOADING.md`](FOCUS-AND-LOADING.md).
