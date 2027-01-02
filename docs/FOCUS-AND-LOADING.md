# Focus Ring & Loading Contract

Audit of the two interaction contracts that `src/index.css` owns on top of
*Pack 04 · Sculpted Matte Ceramic*: what keyboard focus looks like, and what
"something is loading" looks like. Both are now pinned by
`scripts/check-matte-ceramic.test.mjs`, so a restyle that drifts back toward
glass/neon fails `npm test` instead of shipping. `server.js` is untouched.

## 1. The focus ring

The pack draws keyboard focus once, on buttons:

```css
button:focus-visible { outline: 2px solid var(--fg); outline-offset: 2px; }
```

`src/index.css` keeps that vocabulary but routes it through two tokens in
`:root`, so the ring is never a literal and follows the active theme:

| Token | Value | Why |
|-------|-------|-----|
| `--focus-ring-color` | `var(--fg)` | same ink as the pack (`#f1efe9` basalt · `#1c1a18` porcelain) |
| `--focus-ring-well` | `var(--recess), 0 0 0 2px var(--fg)` | keeps the recess bevel *and* adds a 2px halo |

Rules built on them:

| Selector | Ring | Note |
|----------|------|------|
| `*:focus-visible` | `outline: 2px solid var(--focus-ring-color)`, `outline-offset: 2px` | global; sets no `border-radius`, so focus never reshapes the target |
| `textarea / input / select:focus-visible` | `outline: none` + `box-shadow: var(--focus-ring-well)` | a milled well trades the outline for a recess ring |
| `.input-field:focus` | `box-shadow: var(--focus-ring-well)` | porcelain override repeats it with `!important` |
| `.project-tile-open:focus-visible` | `outline: 2px solid var(--focus-ring-color)`, `outline-offset: -2px` | overlay button sits flush on the tile, so the ring is drawn inside |

The bare `*:focus { outline: none }` reset is only safe because the
`:focus-visible` rule below it restores the ring; the test asserts both.

**Light theme does not fork the tokens.** `[data-theme="light"]` redefines
neither `--focus-ring-color` nor `--focus-ring-well` — it only flips `--fg` in
the token bridge, so basalt and porcelain resolve to the same sculpted ring
with no second emerald glow.

## 2. Loading feedback

| Class | Contract |
|-------|----------|
| `.spinner` | `16px` box, `border: 2px solid var(--divider)` with `border-top-color: var(--fg)`, `border-radius: 50%`, `animation: spin 0.65s linear infinite` |
| `.spin-icon` | lucide icons that turn in flight: same `spin` keyframe at `0.9s`, inked `var(--fg-secondary)`, `flex-shrink: 0` |
| `.skeleton-line` | `background: var(--well)` + `box-shadow: var(--recess)`, sheen painted by `::after` |
| `.skeleton-image` | same milled well, sheen painted by a `.skeleton-shimmer` child |
| `.skeleton-shimmer` / `.skeleton-line::after` | `--shimmer-sheen` (`color-mix(in srgb, var(--fg) 12%, transparent)`) swept by `skeleton-shimmer 1.5s infinite` |

Busy state is published semantically, not with a colour class:

```css
.ceramic-well.ceramic-dropzone[aria-busy="true"] { cursor: progress; }
.c-btn[aria-busy="true"],
.btn-mint[aria-busy="true"],
.btn-accent[aria-busy="true"] { cursor: progress; }
```

So `LoadingButton`, the upload dropzone, the project grid, the canvas skeleton
and the saving / regenerate buttons all announce themselves with `aria-busy`
(plus `role="status"` where the surface is a live region) rather than by
tinting the chrome.

**Reduced motion keeps the cue and drops the loop.** Under
`@media (prefers-reduced-motion: reduce)` `.spinner` and `.spin-icon` slow to
`animation-duration: 2.4s`, while `.skeleton-line::after`, `.skeleton-shimmer`
and the three entrance animations are set to `animation: none`.

**The same block snaps every ceramic transition.** Pads still lift, press and
take their hover fill, switches still flip and tiles still select — they just
arrive instantly instead of easing. Two details make that stick:

- The block closes `src/index.css`, so at equal specificity it wins the cascade
  over every `transition:` and `animation:` declared above it. Nothing in it
  uses `!important`; if the block is moved back up the sheet, transitions
  declared below it start animating again.
- The pack sheet is unlayered and loads after `index.css`, so the primitives
  the app actually renders are doubled inside the block — `.c-btn.c-btn`,
  `.c-orb.c-orb`, `.c-nav-btn.c-nav-btn`, `.c-input.c-input`,
  `.c-switch.c-switch`, `.c-switch-knob.c-switch-knob`, `.acc-chev.acc-chev` —
  to outrank the pack's own transitions.

## 3. What the tests guard

`scripts/check-matte-ceramic.test.mjs`:

- `:focus-visible rings in index.css republish the pack ring vocabulary` — the
  pack's rule, both ring tokens, the global ring, the field well ring, the
  tile's `-2px` inset offset, and the light theme's inherit-only stance.
- `spinner and loading classes follow the ceramic loading contract` — the
  spinner box/border/keyframe, the milled-well skeletons and their sheen, the
  `aria-busy` cursor rules and the reduced-motion block.
- `prefers-reduced-motion snaps ceramic transitions and keeps the loading cue`
  — the fallback closes the sheet and wins without `!important`, every selector
  declaring a `transition:` above it reappears with `transition: none`, the
  seven doubled pack primitives are still rendered by the app, and loading
  keeps its slowed clay ring while the sheen and entrance sweeps are dropped.
- `in-flight icon rotation uses the shared spin helper, not Tailwind animate-spin`
  — `.spin-icon`'s ink, keyframe, `flex-shrink` and reduced-motion slowdown,
  plus the studio's `aria-busy` wiring.

`scripts/check-ui-states.test.mjs` covers the consumer side: the shared
`EmptyState`, `LoadingButton` / `ImageUpload` / `SkeletonLoader` markup and the
project-browser dialog.

## 4. Deliberately left alone

- The "saved" dot next to the project bar keeps `bg-mint`, and the quick-mask
  overlay indicator keeps `bg-red-500 animate-pulse` — those are *status*
  colours, not loading chrome, and they read as deliberate accents on ceramic.
- The `[data-theme="light"] .text-mint` override still maps to `#047857` for
  the same reason; no loading surface uses it any more.
- Touch target sizes and the intentionally compact header/hint padding were
  already settled in [`RESPONSIVE-SPACING.md`](RESPONSIVE-SPACING.md) and are
  not re-opened here.
