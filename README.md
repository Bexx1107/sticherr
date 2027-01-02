<p align="center">
  <img src="public/favicon.svg" width="64" height="64" alt="Sticherr Logo" />
</p>

<h1 align="center">Sticherr</h1>

<p align="center">
  <b>AI-Powered Image Editor with Non-Destructive Layer Compositing</b>
</p>

<p align="center">
  <b>https://sticherr.netlify.app/</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite" />
  <img src="https://img.shields.io/badge/Tailwind-4-38BDF8?style=flat-square&logo=tailwindcss" />
  <img src="https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express" />
  <img src="https://img.shields.io/badge/License-Source_Available-blue?style=flat-square" />
</p>

<p align="center">
  A browser-based image editing workspace that combines AI generation with a full-featured canvas editor.<br/>
  Select a region, describe what you want, and Sticherr seamlessly composites AI-generated edits into your image.
</p>

---

## ✨ Features

### 🎨 Canvas Editor
- **Region Selection** — Click and drag to define edit areas with visual dimension labels
- **Zoom & Pan** — Scroll to zoom, space+drag to pan, fit-to-screen button
- **Live Preview** — Real-time composited preview of all layers and edits

### 🧠 AI Generation & Dual Provider
- **Dual API Provider** — Use either a **Floyo API Key** or a direct **Google Gemini API Key** (Google AI Studio)
- **3 Model Tiers** — Choose from NB (fast), NB 2 (high fidelity), or NB PRO (studio-quality 4K)
- **Smart Prompting** — Built-in system prompt enforces seamless in-place editing (matches lighting, perspective, textures)
- **Resolution Control** — Auto, 1K, 2K, or 4K output
- **Reference Images** — Upload entity references (characters, assets, logos, locations) and `@mention` them in prompts

### 🔲 Non-Destructive Layer System
- **Layer Stack** — Each generation creates a new layer; reorder, show/hide, or delete freely
- **Per-Layer Controls:**
  - Opacity & feather radius
  - Brightness, contrast, saturation adjustments
  - Horizontal/vertical flip
  - Transform (move & resize)
  - Crop insets (top, bottom, left, right)
- **Alpha Masking** — Mask/unmask tools for per-layer visibility with quick-mask red overlay

### 🖌️ Paint Tools
- **Brush** — Adjustable size, color, opacity, and hardness falloff
- **Eraser** — Reduce alpha with configurable settings
- **Mask / Unmask** — Edit layer visibility masks directly on canvas
- **Undo/Redo** — 50-level undo stack with Ctrl+Z / Ctrl+Y

### 📁 Project Management
- **Auto-Save** — 3-second debounced saves after any change
- **Project Browser** — Create, rename, duplicate, search, and switch between projects
- **Import/Export** — Portable `.dmd` project files with all images embedded as base64
- **Dual Storage** — Works client-side only (IndexedDB) or with the Express server (filesystem)

### 🎛️ Advanced Settings
- **Seed Control** — Set specific seeds for reproducible generations
- **Safety Tolerance** — 4-level content filter (Block Most → Allow Most)
- **Web Search Grounding** — Enable live search to guide generation context

### 🌓 Theming
- **Matte Ceramic Design Pack** — UI built on *Pack 04 · Sculpted Matte Ceramic*: matte kiln porcelain in light mode, bead-blasted volcanic basalt in dark mode, with raised pads and milled wells instead of glass/glow
- **Theme-Aware UI** — All toolbars, modals, and controls adapt to the active theme

#### Design Pack

The theme tokens come from the [12INDEX](https://12index.mashina.si) design pack and are committed in-tree:

```bash
# (re)install the pack — writes ./ui/matte-ceramic/
npx https://12index.mashina.si/cli.tgz add matte-ceramic
```

- `ui/matte-ceramic/` — untouched pack source (`styles.css`, `index.html`, `app.js`, `USAGE.md`). Treat it as the source of truth; do not edit it by hand.
- `src/styles/matte-ceramic-tokens.css` — the bridge. The pack scopes its variables to `.pane--light` / `.pane--dark` demo panes, so the bridge republishes the exact same values globally for `:root` (dark) and `[data-theme="light"]`, and maps the Tailwind `surface` / `slate` scales onto the ceramic palette.
- `src/main.jsx` — import order matters: `index.css` → pack `styles.css` → token bridge → `App.jsx`.
- `npm test` asserts the pack files exist, that the bridge tokens still match the pack verbatim, that the app shell and studio surfaces actually use the `c-*` classes, and that the `:focus-visible` ring tokens and the spinner / skeleton loading classes still speak the pack vocabulary.

#### Migration status

The migration is incremental — the shell came first, the control surfaces second. `server.js` is not part of the UI and stays untouched.

| Surface | Pack components |
|---------|-----------------|
| App shell (`App.jsx`) | `c-orb`, `c-btn c-btn--ceramic`, `c-brand-dot`, `--raise` / `--recess` panels |
| Top navigation & project bar | `c-header-bar project-bar`, `c-nav-well`, `c-nav-btn`, `c-orb`, milled `c-input` well |
| Studio cards (`StitcherSubTab.jsx`) | `c-segment segment-full` + `c-seg-btn`, `c-slider`, `ceramic-well ceramic-dropzone`, `ceramic-pad layer-tile`, `c-badge` |
| Shared primitives (`Shared.jsx`) | `c-segment` provider picker, `c-btn c-btn--ceramic`, `c-orb c-btn--danger`, `ceramic-pad app-toast`, `ceramic-well` prompt overlay |
| Project browser (`ProjectBrowser.jsx`) | `c-search` milled search well, `ceramic-pad project-tile` tiles, `c-brand-dot` header, `c-btn--danger` delete confirm |
| Advanced settings (`AdvancedSettings.jsx`) | `c-accordion` / `acc-trigger` / `acc-chev` / `acc-body`, `c-input`, `c-segment` threshold, `c-switch` |
| Prompt & @mentions (`MentionTextarea.jsx`) | `c-menu` pad, `c-dropdown-opt` rows (milled `[aria-selected='true']`), `c-badge` counter, `kbd-cap` hints, `.mention-mark--*` chips |

#### Responsive spacing

One breakpoint pair covers the whole app: **mobile ≤767px**, **desktop ≥768px** —
the same pixel as Tailwind's `md:` (`48rem`), so `md:hidden` / `md:grid-cols-3`
utilities and the stylesheet blocks flip together. The `@theme` M3 scale is the
desktop rhythm; the mobile block retunes the `--md-sys-spacing-*` source tokens
(4/10/14/20/28/38/54/72/90px → 4/8/12/16/22/28/40/52/64px), so every `p-m3-*`,
`px-m3-*` and `space-y-m3-*` utility responds without a per-component override.

Gutters, panel padding and the floating canvas offsets come from a small set of
rhythm tokens in `:root` — `--gutter` (14px desktop · 12px mobile) and
`--canvas-safe-top` / `--canvas-safe-top-paint` / `--canvas-paint-top` /
`--canvas-hint-top` — instead of scattered literals, and the mobile panels,
bottom action bar and toast add `env(safe-area-inset-bottom)`.

The audit that drove this (measured at 360px and 1440px, with the findings it
fixed) is in [`docs/RESPONSIVE-SPACING.md`](docs/RESPONSIVE-SPACING.md).

#### Focus rings & loading feedback

Keyboard focus is the pack's ring, routed through two tokens in `:root`:
`--focus-ring-color: var(--fg)` for outlines (`*:focus-visible`, 2px offset) and
`--focus-ring-well` for milled wells, which keep their recess bevel and gain a
2px `--fg` halo. Loading uses `.spinner` (a 16px clay ring in `--divider` with a
`--fg` arc), `.spin-icon` for rotating lucide icons, milled-well skeletons and
the `aria-busy="true"` → `cursor: progress` contract; reduced motion slows the
spinners instead of dropping the cue. The full contract, plus what was
deliberately left alone, is in [`docs/FOCUS-AND-LOADING.md`](docs/FOCUS-AND-LOADING.md).

Because the pack stylesheet is loaded **after** `index.css`, its unlayered `.c-*` rules outrank single-class helpers. Every local helper that must win is therefore doubled (`.c-btn.ceramic-icon-btn`, `.c-header-bar.project-bar`, `.ceramic-pad.layer-tile`, `.ceramic-pad.project-tile`); `npm test` guards those selectors.

#### Rename & keyboard access

Renaming a saved project from the browser now writes through
`renameProjectById(id, name)` in `useStitcherProject` (trimmed, blank-guarded,
committed on Enter / check / blur, cancelled by Escape without closing the
dialog). The layer list row name is a real `<button>` sharing `selectLayer()`
with the pointer handler, every icon-only control in the canvas chrome has an
`aria-label`, and the project browser takes focus on open and returns it to its
opener on close. Details and the deliberately untouched pieces are in
[`docs/RENAME-AND-KEYBOARD.md`](docs/RENAME-AND-KEYBOARD.md).

#### Prompt mentions

The prompt field renders the text twice — a transparent `<textarea>` over a
highlight backdrop — so the backdrop is what the user reads. Its `@mention`
chips are now `.mention-mark` classes built from pack tokens (a `logo` chip was
previously `#ffffff` on porcelain, i.e. invisible), and the suggestion menu is
the pack's `c-menu` / `c-dropdown-opt` / `c-badge` / `kbd-cap` instead of a
`backdrop-blur-xl` card. The field is a real `combobox`: `aria-expanded`,
`aria-controls` and `aria-activedescendant` all follow a single `menuOpen`
value, and the option rows are `role="option"` with `aria-selected` and stay
out of the tab order. The contract is in [`docs/MENTIONS.md`](docs/MENTIONS.md).

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) 18+ 
- An API key from **Floyo AI** OR **Google AI Studio** (Gemini key starting with `AIza`)

### Install & Run

```bash
# Clone the repo
git clone https://github.com/Bexx1107/sticherr.git
cd sticherr

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The editor opens at **http://localhost:3002**

> **Tip:** You can also run `./start.sh` which auto-installs dependencies if missing.

### Enter Your API Key

Select your provider tab (**Floyo API** or **Google Gemini**) in the sidebar and paste your key. Keys are stored locally in your browser's `localStorage` — never sent anywhere except the respective provider's API with your generation requests. Typing a key starting with `AIza` automatically selects the Google Gemini provider!

---

## 🏗️ Architecture

```
sticherr/
├── index.html                        # SPA entry point
├── server.js                         # Express 5 production server
├── start.sh                          # Auto-install + launch script
├── vite.config.js                    # Dev server, proxies, plugins
│
├── src/
│   ├── App.jsx                       # Root layout: sidebar + workspace
│   ├── main.jsx                      # React entry + error boundary
│   ├── index.css                     # Design system: tokens, themes, components
│   ├── styles/
│   │   └── matte-ceramic-tokens.css  # Bridge: pack tokens → app theme + Tailwind scales
│   │
│   ├── lib/
│   │   ├── api.js                    # IndexedDB client-side storage (serverless mode)
│   │   ├── floyo.js                  # Floyo API: submit → poll → download pipeline
│   │   ├── workflows.js             # ComfyUI workflow graph builders
│   │   ├── constants.js             # Model definitions & entity prompt templates
│   │   ├── imageUtils.js            # Resize, download, aspect ratio detection
│   │   ├── useStitcherProject.js    # Project lifecycle hook (CRUD, auto-save, import/export)
│   │   ├── usePersistedState.js     # localStorage & IndexedDB persistence hooks
│   │   └── usageTracker.js          # API call logging
│   │
│   └── components/
│       ├── Shared.jsx                # ImageUpload, ApiKeyInput, ErrorBanner, LoadingButton
│       ├── ErrorBoundary.jsx         # React error boundary wrapper
│       └── studio/
│           ├── StitcherSubTab.jsx    # Main canvas editor (layers, paint, compositing, zoom)
│           ├── AdvancedSettings.jsx  # Seed, safety, web search config panel
│           ├── MentionTextarea.jsx   # @mention autocomplete with syntax highlighting
│           └── ProjectBrowser.jsx    # Project list, search, load/delete modal
│
├── docs/
│   ├── RESPONSIVE-SPACING.md         # Audit: spacing across the mobile/desktop breakpoints
│   ├── FOCUS-AND-LOADING.md          # Contract: focus-ring tokens and loading classes
│   ├── RENAME-AND-KEYBOARD.md        # Contract: project rename writes and keyboard/AT access
│   └── MENTIONS.md                   # Contract: @mention chips, ceramic menu and combobox ARIA
│
└── public/
    ├── favicon.svg
    └── _redirects                    # SPA routing for static hosts
```

The design pack source lives in `ui/matte-ceramic/` (installed via the 12INDEX CLI),
and `scripts/` holds the `node:test` checks run by `npm test`.

---

## 🔧 Scripts

| Script | Command | Description |
|--------|---------|-------------|
| **Dev** | `npm run dev` | Start Vite dev server with HMR on port 3002 |
| **Build** | `npm run build` | Production build to `dist/` |
| **Test** | `npm test` | Design pack, token bridge, focus-ring / loading contract, UI-state, responsive-spacing and mention-menu checks |
| **Server** | `npm run server` | Start Express production server |
| **Lint** | `npm run lint` | Run ESLint |

---

## 🖥️ Production Server

The Express server (`server.js`) provides filesystem-based project storage for production deployments:

- **Project CRUD API** — Full REST endpoints for create, read, update, delete
- **Image Serving** — Streams source images, layers, references, and auto-generated thumbnails
- **Import/Export** — Upload and download `.dmd` project bundles
- **Session Management** — File-based sessions with auto-generated crypto secrets
- **Thumbnail Generation** — Server-side 400px JPEG thumbnails via [Sharp](https://sharp.pixelplumbing.com/)

```bash
# Build + serve in production
npm run build
npm run server
```

> **Note:** Without the Express server, the app runs fully client-side using IndexedDB for storage.

---

## 📐 How It Works

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│  Upload      │     │  Select      │     │  Prompt          │
│  Source      │────▶│  Edit        │────▶│  & Generate      │
│  Image       │     │  Region      │     │  (AI fills area) │
└─────────────┘     └──────────────┘     └────────┬────────┘
                                                   │
                                                   ▼
                    ┌──────────────┐     ┌─────────────────┐
                    │  Composite    │◀────│  New Layer       │
                    │  & Export     │     │  Created         │
                    └──────────────┘     └─────────────────┘
```

1. **Upload** a source image
2. **Select** the region you want to edit by dragging on the canvas
3. **Write a prompt** describing the desired change — use `@mentions` to reference uploaded entities
4. **Generate** — the AI creates an edit that matches the style, lighting, and perspective of your image
5. **Refine** — adjust opacity, feathering, masking, and color correction per layer
6. **Export** — download the final composited result or save the project for later

---

## 🔑 Reference Images & @Mentions

Upload reference images to maintain visual consistency across edits. Name them, and then `@mention` them directly in your prompt:

- **Upload** a reference image and give it a name (e.g. "RedCar", "John", "CompanyLogo")
- **Mention** it in your prompt: *"Add @John sitting on the bench"* or *"Place @RedCar in the driveway"*
- The AI receives the reference image alongside your prompt to preserve the exact appearance

References work great for characters, objects, logos, environments — anything you want the AI to reproduce faithfully.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **UI Framework** | React 19 |
| **Build Tool** | Vite 8 |
| **Styling** | Tailwind CSS 4 + custom design tokens |
| **Icons** | Lucide React |
| **Canvas** | HTML5 Canvas 2D API |
| **Client Storage** | IndexedDB + localStorage |
| **Server** | Express 5 |
| **Image Processing** | Sharp (server), Canvas API (client) |
| **AI Backend** | Floyo AI API |

---

## 📄 License

Source available — free to download and use, but modifications and redistribution are not permitted. See [LICENSE](LICENSE) for details.

---

<p align="center">
  <sub>Built with ✂️ by the Sticherr team</sub>
</p>
