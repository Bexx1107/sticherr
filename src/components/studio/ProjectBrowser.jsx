// ── Project Browser Modal ──────────────────────────────────────────────
// Grid of saved Sticherr projects with load, delete, export, rename.

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, FolderOpen, Trash2, Download, Pencil, Check, Upload, Search, Clock, Layers, FileDown } from 'lucide-react';
import { getProjectThumbUrl } from '../../lib/api';
import { EmptyState } from '../Shared';

function timeAgo(ts) {
  if (!ts) return '';
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

export default function ProjectBrowser({
  isOpen,
  onClose,
  projects,
  isLoading,
  onLoad,
  onDelete,
  onRename,
  onExport,
  onImport,
  onRefresh,
}) {
  const [search, setSearch] = useState('');
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const fileInputRef = useRef(null);
  const dialogRef = useRef(null);
  const renameCancelledRef = useRef(false);

  // Reset transient UI state when the dialog flips open (adjust-during-render,
  // so we avoid a cascading setState inside an effect).
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setSearch('');
      setRenamingId(null);
      setConfirmDeleteId(null);
    }
  }

  useEffect(() => {
    if (isOpen) onRefresh?.();
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === 'Escape' && !renamingId) onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose, renamingId]);

  // Move focus into the dialog on open (so screen readers announce the dialog
  // title) and hand it back to whatever opened the dialog when it closes.
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement;
    dialogRef.current?.focus();
    return () => {
      if (opener && typeof opener.focus === 'function') opener.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = (projects || [])
    .filter(p => !search || p.name?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  const handleImportClick = () => fileInputRef.current?.click();
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await onImport?.(file);
      onClose();
    } catch (err) {
      console.error('Import failed:', err);
    }
    e.target.value = '';
  };

  const handleDelete = async (id) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    await onDelete?.(id);
    setConfirmDeleteId(null);
  };

  // Commit the inline rename: blank input or an unchanged name is a no-op, and
  // the write is awaited so a failure leaves the stored name alone.
  const commitRename = async (project) => {
    const next = renameValue.trim();
    setRenamingId(null);
    if (!next || next === (project.name || '')) return;
    try {
      await onRename?.(project.id, next);
    } catch (err) {
      console.error('Rename failed:', err);
    }
  };

  const startRename = (project) => {
    renameCancelledRef.current = false;
    setRenamingId(project.id);
    setRenameValue(project.name || '');
  };

  const modal = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-m3-md"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-browser-title"
        className="project-browser-modal relative w-full max-w-3xl max-h-[80vh] flex flex-col overflow-hidden animate-scale-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-m3-ml py-m3-md" style={{ borderBottom: '1px solid var(--divider)' }}>
          <div className="item-left" style={{ gap: '12px' }}>
            <div className="c-brand-dot" style={{ width: 36, height: 36, borderRadius: 12 }} aria-hidden="true">
              <FolderOpen size={18} />
            </div>
            <div>
              <h2 id="project-browser-title" className="item-title text-base font-bold">Projects</h2>
              <p className="card-sub" aria-live="polite">{filtered.length} saved project{filtered.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <div className="btn-row">
            <button
              type="button"
              onClick={handleImportClick}
              className="c-btn c-btn--ceramic c-btn--sm"
            >
              <Upload size={12} aria-hidden="true" /> Import .dmd
            </button>
            <input ref={fileInputRef} type="file" accept=".dmd,.json" className="hidden" onChange={handleFileChange} aria-label="Import project file" />
            <button type="button" onClick={onClose} aria-label="Close project browser" className="c-orb" style={{ width: 36, height: 36, borderRadius: 13 }}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Search (pack milled search well) */}
        <div className="px-m3-ml py-m3-ms" style={{ borderBottom: '1px solid var(--divider)' }}>
          <div className="c-search">
            <Search size={14} className="text-surface-500 shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search projects..."
              aria-label="Search projects"
            />
          </div>
        </div>

        {/* Project Grid */}
        <div className="flex-1 overflow-y-auto p-m3-ml">
          {/* Two tiles per row on phones: three columns plus the 3 × 28px action
              overlay overflowed a 78px tile on a 360px viewport. */}
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-m3-ms" role="status" aria-live="polite" aria-busy="true">
              <span className="sr-only">Loading saved projects…</span>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} aria-hidden="true" className="skeleton-image aspect-[4/3]" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={search ? Search : FolderOpen}
              title={search ? 'No projects match your search' : 'No saved projects yet'}
              description={
                search
                  ? `Nothing matches "${search.trim()}". Try a shorter term or clear the search.`
                  : 'Start editing in Sticherr to create your first project, or import a .dmd file.'
              }
              action={
                search ? (
                  <button type="button" onClick={() => setSearch('')} className="c-btn c-btn--ceramic c-btn--sm">
                    <X size={12} /> Clear search
                  </button>
                ) : (
                  <button type="button" onClick={handleImportClick} className="c-btn c-btn--ceramic c-btn--sm">
                    <Upload size={12} /> Import .dmd
                  </button>
                )
              }
            />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-m3-ms">
              {filtered.map(project => (
                <div
                  key={project.id}
                  className="ceramic-pad project-tile group overflow-hidden"
                >
                  {/* Keyboard-focusable open target covering the tile */}
                  <button
                    type="button"
                    onClick={() => { onLoad?.(project.id); onClose(); }}
                    className="project-tile-open"
                    aria-label={`Open project ${project.name || 'Untitled'}`}
                  />

                  {/* Thumbnail */}
                  <div className="aspect-[4/3] ceramic-well overflow-hidden" style={{ borderRadius: 12 }}>
                    <img
                      src={getProjectThumbUrl(project.id)}
                      alt=""
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>

                  {/* Info */}
                  <div className="p-m3-ms">
                    {renamingId === project.id ? (
                      <div className="flex items-center gap-1 relative z-20">
                        <input
                          value={renameValue}
                          onChange={e => setRenameValue(e.target.value)}
                          onClick={e => e.stopPropagation()}
                          onKeyDown={e => {
                            if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); commitRename(project); }
                            if (e.key === 'Escape') {
                              e.stopPropagation();
                              renameCancelledRef.current = true;
                              setRenamingId(null);
                            }
                          }}
                          onBlur={() => {
                            if (!renameCancelledRef.current && renamingId === project.id) commitRename(project);
                          }}
                          autoFocus
                          aria-label={`Rename ${project.name || 'Untitled'}`}
                          className="c-input project-tile-rename flex-1"
                        />
                        <button type="button" onClick={(e) => { e.stopPropagation(); commitRename(project); }} aria-label="Save project name" className="c-btn c-btn--ghost c-btn--sm ceramic-icon-btn">
                          <Check size={12} aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <h3 className="item-title text-xs font-bold truncate">{project.name || 'Untitled'}</h3>
                    )}
                    <div className="flex items-center gap-m3-sm mt-m3-xs card-sub">
                      <span className="flex items-center gap-m3-xs"><Layers size={9} aria-hidden="true" />{project.layerCount || 0} layers</span>
                      <span>·</span>
                      <span className="flex items-center gap-m3-xs"><Clock size={9} aria-hidden="true" />{timeAgo(project.updatedAt)}</span>
                    </div>
                  </div>

                  {/* Actions overlay */}
                  <div
                    className="absolute top-2 right-2 flex items-center gap-1.5 z-20"
                    onClick={e => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); startRename(project); }}
                      className="c-btn c-btn--ceramic c-btn--sm ceramic-icon-btn project-tile-action"
                      title="Rename"
                      aria-label={`Rename ${project.name || 'Untitled'}`}
                    >
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onExport?.(project.id); }}
                      className="c-btn c-btn--ceramic c-btn--sm ceramic-icon-btn project-tile-action"
                      title="Export .dmd"
                      aria-label={`Export ${project.name || 'Untitled'} as .dmd`}
                    >
                      <FileDown size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleDelete(project.id); }}
                      className={`c-btn c-btn--sm ceramic-icon-btn project-tile-action ${
                        confirmDeleteId === project.id ? 'c-btn--danger project-tile-action--confirm' : 'c-btn--ceramic'
                      }`}
                      title={confirmDeleteId === project.id ? 'Click again to confirm' : 'Delete'}
                      aria-label={confirmDeleteId === project.id ? `Confirm delete ${project.name || 'Untitled'}` : `Delete ${project.name || 'Untitled'}`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
