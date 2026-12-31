# Responsive Spacing Audit

Audit of the app's spacing rhythm across the mobile and desktop breakpoints,
run against `src/index.css` and the four JSX surfaces that consume it
(`App.jsx`, `Shared.jsx`, `StitcherSubTab.jsx`, `ProjectBrowser.jsx`,
`AdvancedSettings.jsx`). Every number below is computed from the declared CSS
values at a 360×640 phone viewport and a 1440×900 desktop viewport, plus the
768px boundary that both rule sets claimed. `server.js` is untouched by all of
this.

## Reference viewports

| Viewport | Role | Breakpoint contract |
|----------|------|---------------------|
| 360 × 640 | phone | `@media (max-width: 767px)` |
| 768 × 1024 | boundary | desktop — Tailwind `md:` (`48rem`) and `min-width: 768px` gates |
| 1440 × 900 | desktop | `@theme` M3 scale |

## Findings

### 1. A 768px dead zone between the mobile and desktop rules

Three gates disagreed on where mobile ends:

| Rule | Gate |
|------|------|
| `.studio-split` mobile layout (column, per-tab visibility) | `max-width: 768px` |
| `.mobile-stitcher-tabs` (the canvas/controls/layers switcher) | `max-width: 767px` |
| `.mobile-app-header`, `.ceramic-mobile-only`, sidebar orb | `min-width: 768px` |
| `App.jsx` / `StitcherSubTab.jsx` viewport checks | `window.innerWidth < 768` |

At exactly 768 CSS px the studio stacked into its mobile column and the
per-tab `display` rules applied, but the tab switcher was `display: none`, the
mobile header was hidden and the desktop sidebar orb was already showing — so
whichever tab was active was the only thing reachable, with no control to
switch. Fixed by moving the mobile block to `max-width: 767px`, which is the
same pixel as Tailwind's `md:` (48rem) and the `min-width: 768px` gates.

### 2. The spacing scale did not respond to the viewport

`@theme` published fixed pixel steps, so a 360px phone paid the desktop steps.
The two heaviest offenders were the empty states (72px vertical padding) and
every `p-m3-md` / `px-m3-ml` / `space-y-m3-*` utility in the project browser
and the studio cards.

| Step | Desktop | Phone (≤767px) |
|------|---------|----------------|
| `xs` | 4px | 4px (unchanged — already phone-sized) |
| `sm` | 10px | 8px |
| `ms` | 14px | 12px |
| `md` | 20px | 16px |
| `ml` | 28px | 22px |
| `lg` | 38px | 28px |
| `xl` | 54px | 40px |
| `2xl` | 72px | 52px |
| `3xl` | 90px | 64px |

The retune overrides the `--md-sys-spacing-*` source tokens, so the
`--spacing-m3-*` aliases and every generated utility follow without a
per-component media query.

### 3. Seven different literal gutters

| Surface | Literal | Now |
|---------|---------|-----|
| `.studio-controls` padding / gap | 16px | `--gutter` (14px desktop · 12px mobile) |
| `.studio-preview` (mobile tab) | `12px !important` | `--gutter` |
| `.studio-controls` (mobile tab) | `14px 12px 32px !important` | `--gutter` + `xl` step + `env(safe-area-inset-bottom)` |
| `.mobile-stitcher-tabs` | `10px 12px 4px` | `sm` · `--gutter` · `xs` |
| `.c-header-bar.mobile-app-header` | `10px 12px 0` | `sm` · `--gutter` · 0 |
| `.canvas-mode-toolbar`, `.paint-controls-bar` | `max-width: calc(100vw - 24px)` / `- 20px` | `calc(100vw - var(--gutter) * 2)` |
| bottom action bar | `max-w-[calc(100vw-32px)]` | `.canvas-actions-bar` → `--gutter` |
| `.paint-hint` | `max-width: 92vw` | `calc(100vw - var(--gutter) * 2)` |
| sidebar brand / stack / divider / footer | `px-5 py-4`, `p-5`, `margin: 0 20px`, `px-5 py-3` | `m3` scale utilities |

All floating canvas chrome now shares one edge: `100vw - 2 × --gutter`.

### 4. `!important` padding in the mobile block

Three mobile rules carried `!important` on `padding`, and the mobile toolbar
rule *added* padding (`6px 10px`) where the desktop bar had 5px — the phone
reserved more chrome than the desktop. The mobile selectors
(`.studio-split.mobile-tab-canvas .studio-preview`, 0-3-0) already outrank the
base rules (0-1-0), so the `!important` flags were removed and the mobile
toolbar pads the `xs` step.

### 5. Project grid overflowed its tile at 360px

`.grid-cols-3` was fixed:

| | Before | After |
|---|---|---|
| modal width (360 − 2 × overlay pad) | 320px (pad 20) | 328px (pad 16) |
| grid content width | 264px (pad 28) | 284px (pad 22) |
| columns × gap | 3 × 14px | 2 × 12px (`md:grid-cols-3` above 768px) |
| tile width | 78.7px | 136px |
| tile content box (tile pad 8px) | 62.7px | 120px |
| tile action row (3 × 28px + 2 × 6px) | 96px → **33.3px overflow** | 96px → fits |

### 6. Drawer content outgrew its own aside

The sidebar column was a hard `w-[280px]` inside an aside clamped to
`max-width: 85vw`: on a 320px phone the aside is 272px, so 8px of the column
sat outside an `overflow-hidden` box. The column now fills the aside (`w-full`)
and its chrome pads from the scale (16px instead of 20px on phones).

### 7. Canvas stack used magic offsets

`paddingTop: canvasMode === 'paint' ? '5rem' : '3.5rem'` on the canvas column,
`top: '64px'` inline on the paint bar, and `top: canvasMode === 'paint' ? '6.5rem' : '5rem'` on
the mask hint inside a block already guarded by `canvasMode === 'paint'` (a
dead ternary). These are now `--canvas-safe-top`, `--canvas-safe-top-paint`,
`--canvas-paint-top` and `--canvas-hint-top`, with the paint bar's position
living in the stylesheet next to the bars it stacks under.

### 8. No safe-area insets

Nothing accounted for `env(safe-area-inset-bottom)`. The bottom canvas action
bar sat 16px from the edge (a `bottom-4` utility) and the toast 24px. Both now
add the inset, and the action bar sits on the `md` step (20px) so the inset
has room to grow.

## Deliberately not changed

- **Touch targets.** `.project-tile-action` is 28px and `.canvas-tool-btn` is
  34px, both under the 44px guidance. Resizing them changes hit areas rather
  than spacing, so they are tracked separately.
- **Compact components stay off-scale.** `.c-header-bar.project-bar` keeps its
  8/10px padding and `.ceramic-pad.paint-hint` its 8/14px padding — these are
  intentionally tighter than the scale step that would round them up.
- **`.empty-state--compact`.** Already token-driven (`lg` / `sm`), so it
  inherits the phone retune for free.

## Guard rails

`scripts/check-responsive-spacing.test.mjs` (7 cases, runs under `npm test`)
asserts the single breakpoint pair, the strict monotonic tightening of the
phone scale, the `--spacing-m3-*` aliases, the rhythm tokens, the absence of
`!important` padding in the mobile block, the shared floating-chrome gutter,
the two-column project grid and that no component restates a removed px
offset.
