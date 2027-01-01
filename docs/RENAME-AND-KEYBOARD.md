# Project Rename & Keyboard Access

Two follow-ups found while rebuilding the studio on *Pack 04 · Sculpted Matte
Ceramic*: a rename control that closed without saving, and a layers list that
only a mouse could drive. Both are pinned by `npm test` now, and `server.js`
stays untouched — project storage is the client-side IndexedDB store in
`src/lib/api.js`.

## 1. Rename never reached storage

`ProjectBrowser` shipped the inline rename UI (pencil → input → check) but had
no `onRename` prop, and `useStitcherProject` had no action that writes a name
for a project id. So typing a new name and pressing Enter closed the input and
dropped the value: the only way to rename a saved project was to load it, edit
the project bar and re-save.

| Layer | Before | After |
|-------|--------|-------|
| `useStitcherProject` | only `renameProject(name)` for the *open* project (local state + `markDirty`) | adds `renameProjectById(id, name)` |
| `ProjectBrowser` | props ended at `onDelete` / `onExport` | takes `onRename` and calls it |
| `StitcherSubTab` | did not pass anything | `onRename={(id, name) => project.renameProjectById(id, name)}` |

`renameProjectById` trims the incoming name, returns early on a blank name or
missing id, writes through `apiUpdateProject(id, { name })`, patches the cached
`projects` list so the tile re-renders, and — when the renamed row is the open
project — syncs `projectName` and clears the dirty flag (the write already
happened, so the project bar must not claim unsaved changes).

### Every exit from the inline input

| Gesture | Behaviour |
|---------|-----------|
| Enter | `preventDefault` + commit, stays a rename (never submits anything) |
| Check button | commit |
| Blur | commit, unless the rename was explicitly cancelled |
| Escape | cancels: sets `renameCancelledRef`, closes only the input |

A blank value or a name identical to the stored one is a no-op, so opening the
input and clicking away writes nothing. `commitRename` awaits the write and
logs a failure instead of closing silently over a rejected save.

**Escape is shared.** The dialog's document-level Escape handler used to close
the whole project browser; it is now gated on `!renamingId`, so Escape during a
rename cancels the rename and leaves the dialog open.

## 2. Keyboard and screen-reader access

### Layer rows

The layer row was a `<div onClick>`: unreachable by Tab, and its actions
(visibility, move up/down, regenerate, delete, reset mask) were named only by
`title=`, which screen readers announce inconsistently. The name is now a real
`<button class="layer-tile-select">` that shares one `selectLayer(id)` callback
with the row's pointer handler:

```jsx
<button
  type="button"
  onClick={(e) => { e.stopPropagation(); selectLayer(layer.id); }}
  aria-pressed={isSelected}
  aria-expanded={isExpanded}
  aria-controls={`layer-panel-${layer.id}`}
  className="layer-tile-select flex-1 min-w-0 text-left"
>
```

`selectLayer` keeps the old behaviour (highlight, toggle the panel, switch the
canvas to transform unless painting) in one place. Clicking the row still
works — the button calls `stopPropagation()` so the toggle never fires twice.

`.layer-tile-select` is drawn flat (`background: transparent`, `border: 0`) so
the ceramic pad behind it is still the surface, and its ring is the shared
`--focus-ring-color` at a 1px offset so it stays inside the row.

The expanded panel gets the matching `id`, the Feather/Opacity sliders get
`aria-label`s, and each row action names the layer it acts on
(`Hide layer 2`, `Move layer 2 up`, `Regenerate layer 2`, `Delete layer 2`).

### Canvas chrome and the project bar

Icon-only controls that previously leaned on `title=` now carry an
`aria-label`:

| Surface | Names |
|---------|-------|
| Canvas toolbar | `Select tool`, `Transform tool`, `Paint tool`, `Zoom out`, `Zoom in`, `Fit to screen` |
| Paint bar | `Brush color`, `Brush size`, `Brush opacity`, `Brush hardness`, `Undo paint stroke`, `Redo paint stroke`, `Clear paint overlay` |
| Project bar | `Browse projects`, `New project (reset all)`, `Project name` input |
| Prompt card | `Reference n name` / `Reference n instruction`, `Remove reference n` |

Decorative glyphs inside those buttons are `aria-hidden`, the abbreviated
`Op` / `Hd` slider prefixes are hidden from assistive tech (the labels do the
talking) and the zoom readout is an `aria-live="polite"` region.

The sidebar toggle orb publishes `aria-expanded={!isSidebarCollapsed}` and
`aria-controls="sticherr-sidebar"`, pointing at the `<aside id="sticherr-sidebar">`.

### Dialogs

- **Project browser.** The dialog shell is `tabIndex={-1}` and receives focus on
  open, so the `aria-labelledby` title is announced; the cleanup restores focus
  to whatever opened it (the project bar's browse orb). The shell suppresses its
  own ring — `.project-browser-modal:focus-visible { outline: none }` — because
  the ring belongs on the controls inside it, not on the frame.
- **Image lightbox.** Now `role="dialog" aria-modal="true" aria-label="Image
  preview"` and dismisses on Escape as well as on backdrop click.

## 3. What the tests guard

`scripts/check-project-rename.test.mjs` (3 cases):

- `renameProjectById` trims, guards blanks, awaits `apiUpdateProject`, patches
  the cached list, syncs the open project and is exported from the hook.
- `ProjectBrowser` takes `onRename`, commits on Enter / check button / blur,
  no-ops unchanged names, swallows rejections with a log, and gates the
  dialog's Escape handler on `!renamingId`.
- `StitcherSubTab` wires `onRename` to `project.renameProjectById`.

`scripts/check-ui-states.test.mjs` gained three cases:

- the layer name is a `layer-tile-select` button sharing `selectLayer()` and
  publishing `aria-pressed` / `aria-expanded` / `aria-controls`, every row
  action and per-layer slider is labelled, and `.layer-tile-select` is flat and
  rings inside the row;
- the icon-only canvas chrome, project bar and sidebar toggle carry accessible
  names and `aria-expanded` / `aria-controls`;
- the dialog shell takes focus, hands it back to the opener, paints no ring of
  its own, and the lightbox is a labelled Escape-dismissable dialog.

## 4. Deliberately left alone

- **Touch target sizes.** `.project-tile-action` (28px), `.ceramic-icon-btn`
  (30px) and `.canvas-tool-btn` (34px) are still below the 44px guidance —
  resizing changes hit areas, and that call was recorded in
  [`RESPONSIVE-SPACING.md`](RESPONSIVE-SPACING.md). Naming them is not a reason
  to resize them here.
- **Rename is inline, not a modal.** No focus trap is added to the project
  browser: the dialog is short, Escape closes it, and a trap would have to be
  maintained against the rename input blurring on tab-out.
- **`server.js`.** Untouched; there is no server-side project API to update.
