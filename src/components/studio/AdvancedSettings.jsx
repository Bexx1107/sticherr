import { useState } from 'react';
import { ChevronDown, Settings2, RotateCcw } from 'lucide-react';

// Default values matching actual image generation parameters
export const ADVANCED_DEFAULTS = {
  seed: '',              // empty = random (-1)
  safetyTolerance: '4',  // '1' (strictest/Block Most) to '4' (most permissive/Allow Most)
  enableWebSearch: false,
};

// Get a clean config object for the API call
export function getAdvancedConfig(settings) {
  const config = {};
  if (settings.seed !== '' && settings.seed !== null && settings.seed !== undefined) {
    config.seed = parseInt(settings.seed, 10);
  } else {
    config.seed = -1;
  }
  config.safetyTolerance = settings.safetyTolerance || '4';
  config.enableWebSearch = !!settings.enableWebSearch;
  return config;
}

// Hook for managing advanced settings state
export function useAdvancedSettings() {
  const [seed, setSeed] = useState(ADVANCED_DEFAULTS.seed);
  const [safetyTolerance, setSafetyTolerance] = useState(ADVANCED_DEFAULTS.safetyTolerance);
  const [enableWebSearch, setEnableWebSearch] = useState(ADVANCED_DEFAULTS.enableWebSearch);

  const settings = { seed, safetyTolerance, enableWebSearch };

  const reset = () => {
    setSeed(ADVANCED_DEFAULTS.seed);
    setSafetyTolerance(ADVANCED_DEFAULTS.safetyTolerance);
    setEnableWebSearch(ADVANCED_DEFAULTS.enableWebSearch);
  };

  const isModified = 
    seed !== ADVANCED_DEFAULTS.seed ||
    safetyTolerance !== ADVANCED_DEFAULTS.safetyTolerance ||
    enableWebSearch !== ADVANCED_DEFAULTS.enableWebSearch;

  return {
    settings,
    setSeed, setSafetyTolerance, setEnableWebSearch,
    reset,
    isModified,
  };
}

// ─── The Advanced Settings Panel Component ──────────────────────
export default function AdvancedSettings({ settings, setSeed, setSafetyTolerance, setEnableWebSearch, reset, isModified }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="advanced-settings-panel">
      <div className="c-accordion">
        <div className="acc-item" data-open={open ? 'true' : 'false'}>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="acc-trigger"
            aria-expanded={open}
          >
            <span className="item-left" style={{ gap: 8 }}>
              <Settings2 size={14} className={isModified ? 'text-mint' : 'text-surface-400'} />
              <span>Advanced Generation Config</span>
              {isModified && <span className="c-badge">Modified</span>}
            </span>
            <ChevronDown size={14} className="acc-chev" />
          </button>

          <div className="acc-body">
            <div className="flex flex-col gap-m3-md">
              {/* Reset button */}
              {isModified && (
                <button onClick={reset} type="button"
                  className="c-btn c-btn--ghost c-btn--sm ml-auto">
                  <RotateCcw size={12} /> Reset to defaults
                </button>
              )}

              {/* Seed Input */}
              <div className="space-y-m3-xs">
                <div className="flex items-center justify-between">
                  <label className="field-label uppercase tracking-wider">Seed</label>
                  {settings.seed !== '' && (
                    <button onClick={() => setSeed('')} type="button" className="c-btn c-btn--ghost c-btn--sm">
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex items-center" style={{ gap: 8 }}>
                  <input
                    type="number" min="0" step="1"
                    value={settings.seed}
                    onChange={e => setSeed(e.target.value)}
                    placeholder="Random (empty)"
                    className="c-input font-mono flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => setSeed(Math.floor(Math.random() * 2147483647).toString())}
                    className="c-btn c-btn--ceramic c-btn--sm shrink-0"
                  >
                    Random
                  </button>
                </div>
                <p className="card-sub">Set a specific seed value for reproducible edit generation.</p>
              </div>

              {/* Safety Tolerance Select Buttons (pack segmented control) */}
              <div className="space-y-m3-xs">
                <label className="field-label uppercase tracking-wider block">
                  Safety Block Threshold
                </label>
                <div className="c-segment" role="group" aria-label="Safety block threshold">
                  {['1', '2', '3', '4'].map(val => (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={settings.safetyTolerance === val}
                      onClick={() => setSafetyTolerance(val)}
                      className="c-seg-btn flex-1"
                    >
                      {val === '1' ? 'Block Most' : val === '2' ? 'High' : val === '3' ? 'Medium' : 'Allow Most'}
                    </button>
                  ))}
                </div>
                <p className="card-sub">Configures content filtering strictness for generated outputs.</p>
              </div>

              {/* Web Search Grounding Toggle (pack switch) */}
              <div className="controls-inline">
                <div style={{ minWidth: 0 }}>
                  <label className="item-title text-[11px] font-bold block">Web Search Grounding</label>
                  <span className="card-sub block">Enables live Google search results to guide prompt generation</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!!settings.enableWebSearch}
                  aria-label="Web Search Grounding"
                  onClick={() => setEnableWebSearch(!settings.enableWebSearch)}
                  className="c-switch"
                >
                  <span className="c-switch-knob" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
