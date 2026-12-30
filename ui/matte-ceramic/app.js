// Pack 04 · Sculpted Matte Ceramic (2026) — Exact 1:1 12-Section Template Parity
// Matte kiln porcelain & volcanic basalt with sculpted pads & milled recessed wells.

const ICONS = {
  home: `<svg class="c-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.5L12 4l8 6.5V19a1.75 1.75 0 0 1-1.75 1.75H5.75A1.75 1.75 0 0 1 4 19v-8.5z"/></svg>`,
  folder: `<svg class="c-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.75 7A1.75 1.75 0 0 1 5.5 5.25h4.2l1.8 2h7A1.75 1.75 0 0 1 20.25 9v8.25A1.75 1.75 0 0 1 18.5 19h-13a1.75 1.75 0 0 1-1.75-1.75V7z"/></svg>`,
  play: `<svg class="c-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.25"/><polygon points="10.25 8.75 15.75 12 10.25 15.25" fill="currentColor" stroke="none"/></svg>`,
  star: `<svg class="c-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.75l2.35 4.76 5.25.77-3.8 3.7.9 5.23L12 15.74l-4.7 2.47.9-5.23-3.8-3.7 5.25-.77L12 3.75z"/></svg>`,
  search: `<svg class="c-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M19.25 19.25l-3.4-3.4"/></svg>`,
  plus: `<svg class="c-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
  trash: `<svg class="c-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l-.85 11.25A1.75 1.75 0 0 1 16.4 20H7.6a1.75 1.75 0 0 1-1.75-1.75L5 7zM4 7h16M9.5 7V5.25A1.25 1.25 0 0 1 10.75 4h2.5A1.25 1.25 0 0 1 14.5 5.25V7"/></svg>`,
  share: `<svg class="c-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14.5V4.5M8.25 8.25L12 4.5l3.75 3.75M5.25 12.5v5A1.75 1.75 0 0 0 7 19.25h10a1.75 1.75 0 0 0 1.75-1.75v-5"/></svg>`,
  copy: `<svg class="c-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="9.25" y="9.25" width="10" height="10" rx="2.25"/><path d="M6.25 14.75H5.5A1.75 1.75 0 0 1 3.75 13V5.5A1.75 1.75 0 0 1 5.5 3.75H13A1.75 1.75 0 0 1 14.75 5.5v.75"/></svg>`,
  sliders: `<svg class="c-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7.5h15M4.5 16.5h15"/><circle cx="15.5" cy="7.5" r="2.25"/><circle cx="8.5" cy="16.5" r="2.25"/></svg>`,
  layers: `<svg class="c-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l8 4.25L12 12.5 4 8.25 12 4zM4.25 12.5L12 16.75l7.75-4.25M4.25 16.25L12 20.5l7.75-4.25"/></svg>`,
  inbox: `<svg class="c-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13.5l2-7.5h12l2 7.5v4.75A1.75 1.75 0 0 1 18.25 20H5.75A1.75 1.75 0 0 1 4 18.25V13.5zM4 13.5h4.5l1.5 2h4l1.5-2H20"/></svg>`,
  chevron: `<svg class="c-ico acc-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>`,
  check: `<svg class="c-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
};

function buildKitMarkup() {
  return `
    <!-- 01 · Navigation -->
    <div class="kit-section">
      <div class="section-label">01 · Navigation</div>
      <div class="nav-row">
        <nav class="c-nav-well" data-nav aria-label="Navigation">
          <button type="button" class="c-nav-btn" aria-current="page">${ICONS.home}<span>Home</span></button>
          <button type="button" class="c-nav-btn">${ICONS.folder}<span>Projects</span></button>
          <button type="button" class="c-nav-btn">${ICONS.play}<span>Studio</span></button>
          <button type="button" class="c-nav-btn">${ICONS.star}<span>Saved</span></button>
        </nav>
        <button type="button" class="c-orb" aria-label="Search">${ICONS.search}</button>
      </div>
    </div>

    <!-- 02 · Action Buttons & Ceramic Icon Pads -->
    <div class="kit-section">
      <div class="section-label">02 · Action Buttons &amp; Ceramic Pads</div>
      <div class="btn-row">
        <button type="button" class="c-btn c-btn--primary">${ICONS.plus}<span>New Project</span></button>
        <button type="button" class="c-btn c-btn--ceramic">${ICONS.home}<span>Home</span></button>
        <button type="button" class="c-btn c-btn--danger">${ICONS.trash}<span>Delete</span></button>
        <button type="button" class="c-btn c-btn--ghost">Cancel</button>
        <button type="button" class="c-btn c-btn--ceramic" disabled>Archived</button>
      </div>
      <div class="btn-row">
        <button type="button" class="c-btn c-btn--ceramic c-icon-pad" aria-label="Home">${ICONS.home}</button>
        <button type="button" class="c-btn c-btn--ceramic c-icon-pad" aria-label="Projects">${ICONS.folder}</button>
        <button type="button" class="c-btn c-btn--ceramic c-icon-pad" aria-label="Share">${ICONS.share}</button>
        <button type="button" class="c-btn c-btn--ceramic c-icon-pad" aria-label="Duplicate">${ICONS.copy}</button>
        <button type="button" class="c-btn c-btn--ceramic c-icon-pad" aria-label="Settings">${ICONS.sliders}</button>
        <button type="button" class="c-btn c-btn--danger c-icon-pad" aria-label="Delete">${ICONS.trash}</button>
      </div>
    </div>

    <!-- 03 · Inputs & Controls -->
    <div class="kit-section">
      <div class="section-label">03 · Inputs &amp; Controls</div>
      <div class="search-row">
        <label class="c-search">
          ${ICONS.search}
          <input type="text" placeholder="Search projects, files, or commands..." />
        </label>
        <button type="button" class="c-btn c-btn--primary">${ICONS.search}<span>Search</span></button>
      </div>

      <div class="controls-inline">
        <div class="c-segment" data-segment role="group" aria-label="Range">
          <button type="button" class="c-seg-btn" aria-pressed="true">Day</button>
          <button type="button" class="c-seg-btn" aria-pressed="false">Week</button>
          <button type="button" class="c-seg-btn" aria-pressed="false">Month</button>
        </div>

        <div class="btn-row">
          <button type="button" class="c-switch" role="switch" aria-checked="true" aria-label="Auto Sync">
            <span class="c-switch-knob"></span>
          </button>
          <button type="button" class="c-switch" role="switch" aria-checked="false" aria-label="Compact Mode">
            <span class="c-switch-knob"></span>
          </button>
        </div>
      </div>

      <div class="slider-row">
        <input type="range" class="c-slider" min="0" max="100" value="72" data-slider aria-label="Opacity" />
        <span class="card-sub" style="min-width:34px;text-align:right;font-variant-numeric:tabular-nums" data-slider-val>72%</span>
      </div>
    </div>

    <!-- 04 · Cards -->
    <div class="kit-section">
      <div class="section-label">04 · Cards</div>
      <div class="cards-grid">
        <article class="c-card">
          <div class="card-top">
            <span class="card-kicker">Response Latency</span>
            <span class="c-badge">-18%</span>
          </div>
          <div class="card-metric">14.2 ms</div>
          <div class="c-prog"><div class="c-prog-fill"></div></div>
        </article>

        <article class="c-card">
          <div class="card-top">
            <span class="card-kicker">Active Sessions</span>
            <span class="c-badge">Live</span>
          </div>
          <div class="card-metric">2,480</div>
          <div class="card-sub">Updated 2 seconds ago</div>
        </article>

        <article class="c-card c-card--wide">
          <div class="card-top" style="flex-wrap:wrap">
            <div class="item-left">
              <span class="item-tile">${ICONS.layers}</span>
              <div>
                <div class="item-title">Design System · v2.4</div>
                <div class="card-sub">48 components · Modified 12m ago</div>
              </div>
            </div>
            <div class="btn-row">
              <button type="button" class="c-btn c-btn--ceramic c-btn--sm">Open</button>
              <button type="button" class="c-btn c-btn--danger c-btn--sm">${ICONS.trash}<span>Delete</span></button>
            </div>
          </div>
        </article>
      </div>
    </div>

    <!-- 05 · Dialog Sheet & Context Menu -->
    <div class="kit-section">
      <div class="section-label">05 · Dialog Sheet &amp; Context Menu</div>
      <div class="bottom-cards">
        <article class="c-card">
          <div class="item-title">Delete “Archive 2026”?</div>
          <div class="card-sub">This permanently removes the workspace and its snapshots.</div>
          <div class="btn-row" style="justify-content:flex-end;margin-top:4px">
            <button type="button" class="c-btn c-btn--ghost c-btn--sm">Cancel</button>
            <button type="button" class="c-btn c-btn--danger c-btn--sm">Delete</button>
          </div>
        </article>

        <div class="c-menu" role="menu">
          <button type="button" class="c-menu-item" role="menuitem">
            <span class="c-menu-left">${ICONS.copy}<span>Duplicate</span></span>
          </button>
          <button type="button" class="c-menu-item" role="menuitem">
            <span class="c-menu-left">${ICONS.share}<span>Share Link</span></span>
          </button>
          <div class="c-menu-div"></div>
          <button type="button" class="c-menu-item c-menu-item--danger" role="menuitem">
            <span class="c-menu-left">${ICONS.trash}<span>Delete</span></span>
          </button>
        </div>
      </div>
    </div>

    <!-- 06 · Header & Breadcrumbs -->
    <div class="kit-section">
      <div class="section-label">06 · Header &amp; Breadcrumbs</div>
      <header class="c-header-bar">
        <div class="item-left" style="gap:10px">
          ${ICONS.search}
          <span class="card-sub">Workspace / Archive / <strong style="color:var(--fg)">v2.4</strong></span>
        </div>
        <div class="btn-row">
          <span class="c-badge">AL · MK</span>
          <button type="button" class="c-btn c-btn--primary c-btn--sm">Publish</button>
        </div>
      </header>
    </div>

    <!-- 07 · Sidebar Rail & Accordion -->
    <div class="kit-section">
      <div class="section-label">07 · Sidebar Rail &amp; Accordion</div>
      <div class="split-two">
        <aside class="c-sidebar" data-sidebar aria-label="Sidebar">
          <div class="sidebar-label">Workspace</div>
          <button type="button" class="c-side-btn" aria-current="page">
            <span class="c-menu-left">${ICONS.inbox}<span>Inbox</span></span>
            <span class="card-sub">12</span>
          </button>
          <button type="button" class="c-side-btn">
            <span class="c-menu-left">${ICONS.folder}<span>Projects</span></span>
            <span class="card-sub">4</span>
          </button>
          <button type="button" class="c-side-btn">
            <span class="c-menu-left">${ICONS.layers}<span>Releases</span></span>
          </button>
          <button type="button" class="c-side-btn">
            <span class="c-menu-left">${ICONS.sliders}<span>Settings</span></span>
          </button>
        </aside>

        <div class="c-accordion" data-accordion>
          <div class="acc-item" data-open="true">
            <button type="button" class="acc-trigger">
              <span>Sculpted Ceramic Bevels</span>
              ${ICONS.chevron}
            </button>
            <div class="acc-body">
              Raised stoneware pads pair with milled recessed wells for unmistakable physical depth without harsh borders.
            </div>
          </div>
          <div class="acc-item" data-open="false">
            <button type="button" class="acc-trigger">
              <span>Soft-Touch Press Physics</span>
              ${ICONS.chevron}
            </button>
            <div class="acc-body">
              Buttons settle physically into the ceramic surface on press with zero shape distortion.
            </div>
          </div>
          <div class="acc-item" data-open="false">
            <button type="button" class="acc-trigger">
              <span>1:1 Cross-Pack Parity</span>
              ${ICONS.chevron}
            </button>
            <div class="acc-body">
              Exact 12-section contract matching Packs 01, 02, and 03.
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 08 · Data Table -->
    <div class="kit-section">
      <div class="section-label">08 · Data Table</div>
      <div class="c-table-wrap">
        <table class="c-table">
          <thead>
            <tr>
              <th>Project</th>
              <th>Status</th>
              <th>Updated</th>
              <th style="text-align:right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Matte Ceramic Kit</td>
              <td><span class="c-badge">Active</span></td>
              <td class="card-sub">2m ago</td>
              <td>
                <div class="table-actions">
                  <button type="button" class="c-btn c-btn--ceramic c-btn--sm">Open</button>
                  <button type="button" class="c-btn c-btn--danger c-btn--sm" aria-label="Delete">${ICONS.trash}</button>
                </div>
              </td>
            </tr>
            <tr>
              <td>Core Tokens</td>
              <td><span class="c-badge">Synced</span></td>
              <td class="card-sub">1h ago</td>
              <td>
                <div class="table-actions">
                  <button type="button" class="c-btn c-btn--ceramic c-btn--sm">Open</button>
                  <button type="button" class="c-btn c-btn--danger c-btn--sm" aria-label="Delete">${ICONS.trash}</button>
                </div>
              </td>
            </tr>
            <tr>
              <td>Archive 2025</td>
              <td><span class="c-badge">Paused</span></td>
              <td class="card-sub">4d ago</td>
              <td>
                <div class="table-actions">
                  <button type="button" class="c-btn c-btn--ceramic c-btn--sm">Open</button>
                  <button type="button" class="c-btn c-btn--danger c-btn--sm" aria-label="Delete">${ICONS.trash}</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 09 · Form Fields -->
    <div class="kit-section">
      <div class="section-label">09 · Form Fields</div>
      <div class="c-form-card">
        <div class="form-row-2">
          <label class="field">
            <span class="field-label">Project Name</span>
            <input class="c-input" type="text" value="Matte Ceramic" />
          </label>
          <div class="field">
            <span class="field-label">Appearance</span>
            <div class="c-dropdown" data-dropdown data-open="false">
              <button type="button" class="c-dropdown-trigger" aria-haspopup="listbox" aria-expanded="false">
                <span data-dropdown-label>Automatic (System)</span>
                <svg class="c-ico c-dropdown-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>
              </button>
              <div class="c-dropdown-menu" role="listbox">
                <button type="button" class="c-dropdown-opt" role="option" aria-selected="true">
                  <span>Automatic (System)</span>
                  <svg class="c-ico c-dropdown-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
                </button>
                <button type="button" class="c-dropdown-opt" role="option" aria-selected="false">
                  <span>Matte Porcelain</span>
                  <svg class="c-ico c-dropdown-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
                </button>
                <button type="button" class="c-dropdown-opt" role="option" aria-selected="false">
                  <span>Volcanic Basalt</span>
                  <svg class="c-ico c-dropdown-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
        <label class="field field--error" data-slug-field>
          <span class="field-label">Custom Domain</span>
          <input class="c-input" type="text" value="invalid domain" data-slug-input />
          <span class="field-error" data-slug-error>Enter a valid hostname without spaces.</span>
        </label>
        <div class="check-row">
          <label class="c-check"><input type="checkbox" checked /><span>Enable ceramic depth</span></label>
          <label class="c-check"><input type="checkbox" /><span>Reduce motion</span></label>
        </div>
      </div>
    </div>

    <!-- 10 · Toast & Status Banner -->
    <div class="kit-section">
      <div class="section-label">10 · Toast &amp; Status Banner</div>
      <div class="c-toast">
        <span data-toast-msg>Workspace “Archive 2025” deleted</span>
        <button type="button" class="c-toast-btn" data-toast-undo>Undo</button>
      </div>
      <div class="c-banner">
        <span>All systems operational · 99.98% uptime</span>
        <span class="kbd-cap">LIVE</span>
      </div>
    </div>

    <!-- 11 · Pricing Cards -->
    <div class="kit-section">
      <div class="section-label">11 · Pricing Cards</div>
      <div class="pricing-grid">
        <article class="c-card">
          <div style="display:grid;gap:12px">
            <div class="card-top">
              <span class="card-kicker">Standard</span>
              <span class="c-badge">Free</span>
            </div>
            <div class="card-metric">$0 <span class="card-sub">/ month</span></div>
            <ul class="plan-list">
              <li>${ICONS.check}<span>All 12 ceramic sections</span></li>
              <li>${ICONS.check}<span>Porcelain &amp; Basalt tokens</span></li>
            </ul>
          </div>
          <button type="button" class="c-btn c-btn--ceramic">Get Started</button>
        </article>

        <article class="c-card">
          <div style="display:grid;gap:12px">
            <div class="card-top">
              <span class="card-kicker">Studio Pro</span>
              <span class="c-badge">Popular</span>
            </div>
            <div class="card-metric">$24 <span class="card-sub">/ month</span></div>
            <ul class="plan-list">
              <li>${ICONS.check}<span>All curated design packs</span></li>
              <li>${ICONS.check}<span>Reusable agent skills</span></li>
            </ul>
          </div>
          <button type="button" class="c-btn c-btn--primary">Upgrade to Pro</button>
        </article>
      </div>
    </div>

    <!-- 12 · Skeleton Loader -->
    <div class="kit-section">
      <div class="section-label">12 · Skeleton Loader</div>
      <article class="c-card">
        <div class="card-top">
          <span class="card-kicker" data-skel-label>Loading Workspace…</span>
          <button type="button" class="c-btn c-btn--ceramic c-btn--sm" data-skel-toggle>Preview Loaded</button>
        </div>
        <div data-skel-loading style="display:grid;gap:12px">
          <div class="skel-row">
            <div class="skel-bar skel-avatar"></div>
            <div class="skel-lines">
              <div class="skel-bar skel-title"></div>
              <div class="skel-bar skel-sub"></div>
            </div>
          </div>
          <div class="skel-bar skel-block"></div>
          <div class="skel-bar skel-block skel-block--short"></div>
        </div>
        <div data-skel-loaded hidden>
          <div class="card-top">
            <div class="item-left">
              <span class="item-tile">${ICONS.layers}</span>
              <div>
                <div class="item-title">Sculpted Matte Ceramic · Pack 04</div>
                <div class="card-sub">12 component groups · Ready to ship</div>
              </div>
            </div>
            <span class="c-badge">Synced</span>
          </div>
        </div>
      </article>
    </div>
  `;
}

function hydratePane(root) {
  root.innerHTML = buildKitMarkup();

  const navBtns = Array.from(root.querySelectorAll('[data-nav] .c-nav-btn'));
  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      navBtns.forEach((b) => b.removeAttribute('aria-current'));
      btn.setAttribute('aria-current', 'page');
    });
  });

  const segBtns = Array.from(root.querySelectorAll('[data-segment] .c-seg-btn'));
  segBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      segBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
    });
  });

  root.querySelectorAll('.c-switch').forEach((sw) => {
    sw.addEventListener('click', () => {
      const checked = sw.getAttribute('aria-checked') === 'true';
      sw.setAttribute('aria-checked', String(!checked));
    });
  });

  const slider = root.querySelector('[data-slider]');
  const sliderVal = root.querySelector('[data-slider-val]');
  slider?.addEventListener('input', () => {
    sliderVal.textContent = `${slider.value}%`;
  });

  const sideBtns = Array.from(root.querySelectorAll('[data-sidebar] .c-side-btn'));
  sideBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sideBtns.forEach((b) => b.removeAttribute('aria-current'));
      btn.setAttribute('aria-current', 'page');
    });
  });

  root.querySelectorAll('[data-accordion] .acc-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const parent = trigger.closest('.acc-item');
      const isOpen = parent.getAttribute('data-open') === 'true';
      parent.setAttribute('data-open', String(!isOpen));
    });
  });

  root.querySelectorAll('[data-dropdown]').forEach((dd) => {
    const trigger = dd.querySelector('.c-dropdown-trigger');
    const label = dd.querySelector('[data-dropdown-label]');
    const opts = Array.from(dd.querySelectorAll('.c-dropdown-opt'));

    const setOpen = (open) => {
      dd.setAttribute('data-open', String(open));
      trigger.setAttribute('aria-expanded', String(open));
    };

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = dd.getAttribute('data-open') !== 'true';
      document.querySelectorAll('[data-dropdown]').forEach((other) => {
        if (other !== dd) {
          other.setAttribute('data-open', 'false');
          other.querySelector('.c-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
        }
      });
      setOpen(next);
    });

    opts.forEach((opt) => {
      opt.addEventListener('click', () => {
        opts.forEach((o) => o.setAttribute('aria-selected', 'false'));
        opt.setAttribute('aria-selected', 'true');
        label.textContent = opt.querySelector('span').textContent;
        setOpen(false);
      });
    });
  });

  const slugField = root.querySelector('[data-slug-field]');
  const slugInput = root.querySelector('[data-slug-input]');
  const slugError = root.querySelector('[data-slug-error]');
  slugInput?.addEventListener('input', () => {
    const hasSpace = /\s/.test(slugInput.value);
    slugField.classList.toggle('field--error', hasSpace);
    slugError.style.display = hasSpace ? 'block' : 'none';
  });

  const toastUndo = root.querySelector('[data-toast-undo]');
  const toastMsg = root.querySelector('[data-toast-msg]');
  toastUndo?.addEventListener('click', () => {
    const restored = toastUndo.textContent === 'Restored';
    toastUndo.textContent = restored ? 'Undo' : 'Restored';
    toastMsg.textContent = restored
      ? 'Workspace “Archive 2025” deleted'
      : 'Workspace “Archive 2025” restored';
  });

  const skelToggle = root.querySelector('[data-skel-toggle]');
  const skelLoading = root.querySelector('[data-skel-loading]');
  const skelLoaded = root.querySelector('[data-skel-loaded]');
  const skelLabel = root.querySelector('[data-skel-label]');
  skelToggle?.addEventListener('click', () => {
    const showingLoaded = !skelLoaded.hidden;
    skelLoaded.hidden = showingLoaded;
    skelLoading.style.display = showingLoaded ? 'grid' : 'none';
    skelToggle.textContent = showingLoaded ? 'Preview Loaded' : 'Show Skeleton';
    skelLabel.textContent = showingLoaded ? 'Loading Workspace…' : 'Workspace Ready';
  });
}

hydratePane(document.getElementById('kit-light'));
hydratePane(document.getElementById('kit-dark'));

document.addEventListener('click', () => {
  document.querySelectorAll('[data-dropdown][data-open="true"]').forEach((dd) => {
    dd.setAttribute('data-open', 'false');
    dd.querySelector('.c-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('[data-dropdown][data-open="true"]').forEach((dd) => {
      dd.setAttribute('data-open', 'false');
      dd.querySelector('.c-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
    });
  }
});
