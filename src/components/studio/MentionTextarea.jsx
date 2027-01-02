import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Users, Package, Badge } from 'lucide-react';

const TYPE_ICONS = { character: Users, asset: Package, logo: Badge, reference: Package };
// Static ids: the studio mounts a single prompt field, so the textarea's
// aria-controls/aria-activedescendant can address this listbox directly.
const MENTION_MENU_ID = 'mention-menu';
// Tonal steps of the ceramic ink scale — these invert with the theme, so a
// label never lands white-on-porcelain the way `text-white` did.
const TYPE_COLORS = {
  character: 'text-surface-50',
  asset: 'text-surface-300',
  logo: 'text-surface-200',
  reference: 'text-surface-400',
};
// Highlighted @mention chips are drawn by index.css (.mention-mark--*) with
// pack tokens instead of inline hex, so they follow the active theme.
const HIGHLIGHT_CLASS = {
  character: 'mention-mark mention-mark--character',
  asset: 'mention-mark mention-mark--asset',
  logo: 'mention-mark mention-mark--logo',
  reference: 'mention-mark mention-mark--reference',
};

export default function MentionTextarea({ value, onChange, entities, placeholder, rows = 4, className = '', onSubmit, ariaLabel }) {
  const [showMenu, setShowMenu] = useState(false);
  const [menuFilter, setMenuFilter] = useState('');
  const [menuIndex, setMenuIndex] = useState(0);
  const [mentionStart, setMentionStart] = useState(-1);
  const [flipBelow, setFlipBelow] = useState(false);
  const textareaRef = useRef(null);
  const backdropRef = useRef(null);
  const menuRef = useRef(null);

  // Filter entities by current search
  const filtered = useMemo(() => entities.filter(e =>
    e.name.toLowerCase().includes(menuFilter.toLowerCase())
  ), [entities, menuFilter]);

  // The menu is only on screen when it has something to show; the combobox
  // ARIA state has to agree with that, not with the raw flag.
  const menuOpen = showMenu && filtered.length > 0;

  // Build set of known entity names for highlighting
  const entityNames = useMemo(() =>
    new Set(entities.map(e => e.name).filter(Boolean)),
    [entities]
  );
  const entityTypeMap = useMemo(() => {
    const m = {};
    for (const e of entities) { if (e.name) m[e.name] = e.type || 'reference'; }
    return m;
  }, [entities]);

  // Build highlighted HTML from value
  const highlightedHtml = useMemo(() => {
    if (!value || entityNames.size === 0) return (value || '') + '\n';
    // Escape HTML, then replace @mentions with colored spans
    const escaped = value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // Match @name patterns — names can contain letters, digits, spaces, #
    const result = escaped.replace(/@([\w\s#]+)/g, (match, name) => {
      const trimmed = name.trimEnd();
      // Find longest matching entity name from start
      let bestMatch = null;
      for (const eName of entityNames) {
        if (trimmed === eName || trimmed.startsWith(eName)) {
          if (!bestMatch || eName.length > bestMatch.length) bestMatch = eName;
        }
      }
      if (bestMatch) {
        const type = entityTypeMap[bestMatch] || 'reference';
        const cls = HIGHLIGHT_CLASS[type] || HIGHLIGHT_CLASS.reference;
        const rest = name.slice(bestMatch.length);
        return `<span class="${cls}">@${bestMatch}</span>${rest}`;
      }
      return match;
    });
    return result + '\n'; // trailing newline to match textarea scroll
  }, [value, entityNames, entityTypeMap]);

  // Sync scroll between textarea and backdrop
  const syncScroll = useCallback(() => {
    if (backdropRef.current && textareaRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
      backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  }, []);

  // Reset the highlighted option whenever a keystroke narrows the list. Doing
  // it where the filter is written keeps this in the event handler instead of
  // an effect that would trigger a second render pass.
  // Measure once the menu is on screen instead of reading a ref during render,
  // and flip it below the field when there is not enough room above.
  useEffect(() => {
    if (!menuOpen) return;
    const el = textareaRef.current;
    if (!el) return;
    setFlipBelow(el.getBoundingClientRect().top < 250);
  }, [menuOpen]);

  // Close menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target) && e.target !== textareaRef.current) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const insertMention = useCallback((entity) => {
    const before = value.slice(0, mentionStart);
    const after = value.slice(textareaRef.current?.selectionStart ?? mentionStart);
    const mention = `@${entity.name} `;
    const newValue = before + mention + after;
    onChange(newValue);
    setShowMenu(false);
    setMenuFilter('');
    setMentionStart(-1);

    // Restore cursor after React re-render
    setTimeout(() => {
      const pos = before.length + mention.length;
      textareaRef.current?.setSelectionRange(pos, pos);
      textareaRef.current?.focus();
    }, 0);
  }, [value, mentionStart, onChange]);

  const handleKeyDown = useCallback((e) => {
    // Ctrl+Enter / Cmd+Enter to submit
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onSubmit?.();
      return;
    }
    if (!menuOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setMenuIndex(i => (i + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setMenuIndex(i => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      insertMention(filtered[menuIndex]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setShowMenu(false);
    }
  }, [menuOpen, filtered, menuIndex, insertMention, onSubmit]);

  const handleChange = useCallback((e) => {
    const newValue = e.target.value;
    const cursorPos = e.target.selectionStart;
    onChange(newValue);

    // Check if we're in a @mention context
    const textBeforeCursor = newValue.slice(0, cursorPos);
    const lastAt = textBeforeCursor.lastIndexOf('@');

    if (lastAt !== -1) {
      const textAfterAt = textBeforeCursor.slice(lastAt + 1);
      // Only show menu if there's no space break (we're still typing the mention)
      // Allow spaces in names (e.g. "Car #1")
      const hasNewline = textAfterAt.includes('\n');
      if (!hasNewline && entities.length > 0) {
        setMentionStart(lastAt);
        setMenuFilter(textAfterAt);
        setMenuIndex(0);
        setShowMenu(true);
        return;
      }
    }
    setShowMenu(false);
  }, [onChange, entities.length]);

  return (
    <div className="relative">
      {/* Highlight backdrop — same font/size as textarea, renders colored @mentions */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className={`input-field font-mono pointer-events-none whitespace-pre-wrap break-words overflow-hidden ${className}`}
        style={{
          position: 'absolute', inset: 0,
          color: 'var(--fg)',
          zIndex: 0,
        }}
        dangerouslySetInnerHTML={{ __html: highlightedHtml }}
      />
      {/* Transparent textarea on top — a combobox that owns the listbox below */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onScroll={syncScroll}
        rows={rows}
        placeholder={placeholder}
        role="combobox"
        aria-expanded={menuOpen}
        aria-controls={MENTION_MENU_ID}
        aria-autocomplete="list"
        aria-activedescendant={menuOpen ? `${MENTION_MENU_ID}-option-${menuIndex}` : undefined}
        aria-label={ariaLabel || placeholder || 'Text input'}
        className={`input-field font-mono ${className}`}
        style={{
          position: 'relative', zIndex: 1,
          background: 'transparent',
          color: 'transparent',
          caretColor: 'var(--fg)',
        }}
      />

      {/* @mention dropdown — pack .c-menu pad, milled option well */}
      {menuOpen && (
        <div
          ref={menuRef}
          id={MENTION_MENU_ID}
          role="listbox"
          aria-label="Mention suggestions"
          className="c-menu mention-menu"
          style={flipBelow ? { top: '100%', marginTop: '4px' } : { bottom: '100%', marginBottom: '4px' }}
        >
          <div className="mention-menu-head">
            <span className="c-badge">
              @ Mention — {filtered.length} match{filtered.length !== 1 ? 'es' : ''}
            </span>
          </div>
          <div className="mention-menu-list">
            {filtered.map((entity, i) => {
              const Icon = TYPE_ICONS[entity.type] || Package;
              const color = TYPE_COLORS[entity.type] || 'text-surface-400';
              return (
                <button
                  key={`${entity.type}-${entity.name}-${i}`}
                  id={`${MENTION_MENU_ID}-option-${i}`}
                  type="button"
                  role="option"
                  aria-selected={i === menuIndex}
                  tabIndex={-1}
                  // Keep DOM focus in the textarea: the menu is driven from its
                  // key handler, so a click must not steal focus or blur it.
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setMenuIndex(i)}
                  onClick={() => insertMention(entity)}
                  className="c-dropdown-opt mention-option"
                >
                  {entity.thumbnail && (
                    <img src={entity.thumbnail} alt="" className="ceramic-well w-8 h-8 rounded-lg object-cover shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{entity.name}</div>
                    <div className={`text-[11px] font-semibold uppercase tracking-wider ${color}`}>
                      {entity.type}
                    </div>
                  </div>
                  <Icon size={14} className={`shrink-0 ${color}`} aria-hidden="true" />
                </button>
              );
            })}
          </div>
          <div className="mention-menu-foot">
            <span className="kbd-cap">↑</span>
            <span className="kbd-cap">↓</span>
            <span>navigate</span>
            <span className="kbd-cap">Enter</span>
            <span>select</span>
            <span className="kbd-cap">Esc</span>
            <span>close</span>
          </div>
        </div>
      )}
    </div>
  );
}
