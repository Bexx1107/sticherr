import { useState, useRef, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Upload, X, Download, AlertCircle, Eye, EyeOff, Maximize2, Check, Sun, Moon, ChevronDown } from 'lucide-react';
import { resizeImage, readImageFullRes, imageToDataUrl, downloadImage } from '../lib/imageUtils';

// ─── Reusable Image Lightbox ────────────────────────────────────
export function ImageLightbox({ src, name, onClose }) {
  const [showPrompt, setShowPrompt] = useState(false);
  useEffect(() => {
    if (!src) return;
    const handler = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [src, onClose]);
  if (!src) return null;
  return createPortal(
    <div className="fixed inset-0 z-[999] flex items-center justify-center animate-fade-in" onClick={onClose}
      role="dialog" aria-modal="true" aria-label="Image preview"
      style={{ background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(12px)' }}
    >
      <div className="relative max-w-[90vw] max-h-[90vh] animate-scale-in" onClick={e => e.stopPropagation()}>
        <img src={src} alt="" className="max-w-[90vw] max-h-[90vh] object-contain rounded-xl"
          style={{ boxShadow: '0 24px 80px rgba(0,0,0,0.6)' }}
        />
        {/* Prompt overlay */}
        {showPrompt && name && (
          <div className="ceramic-well absolute bottom-14 left-4 right-4 text-[11px] font-mono px-4 py-3 max-h-32 overflow-y-auto leading-relaxed"
            style={{ color: 'var(--fg-secondary)' }}
          >
            {name}
          </div>
        )}
        {/* Bottom toolbar (pack ceramic pads) */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {name && (
            <button onClick={() => setShowPrompt(!showPrompt)}
              aria-pressed={showPrompt}
              className={`c-btn c-btn--ceramic c-btn--sm ${showPrompt ? 'c-btn--primary' : ''}`}
            >
              {showPrompt ? <EyeOff size={12} /> : <Eye size={12} />}
              {showPrompt ? 'Hide Prompt' : 'Show Prompt'}
            </button>
          )}
          <a href={src} download={`image_${Date.now()}.png`}
            className="c-btn c-btn--ceramic c-btn--sm no-underline"
          >
            <Download size={12} /> Download
          </a>
        </div>
        <button onClick={onClose} aria-label="Close preview"
          className="c-orb c-btn--danger absolute -top-3 -right-3"
        >
          <X size={14} />
        </button>
      </div>
    </div>,
    document.body
  );
}

// ─── API Key Input ──────────────────────────────────────────────
export function ApiKeyInput({ 
  apiKey, 
  setApiKey, 
  geminiApiKey, 
  setGeminiApiKey, 
  apiProvider = 'floyo', 
  setApiProvider, 
  compact = false 
}) {
  const [visible, setVisible] = useState(false);

  const isGemini = apiProvider === 'gemini';
  const currentKey = isGemini ? (geminiApiKey || '') : (apiKey || '');

  const handleChange = (e) => {
    const rawVal = e.target.value;
    const cleaned = rawVal.trim().replace(/['"\s]/g, '');
    
    // Auto-detect Gemini key format (starts with AIza)
    if (cleaned.startsWith('AIza') && !isGemini) {
      if (setApiProvider) setApiProvider('gemini');
      if (setGeminiApiKey) setGeminiApiKey(cleaned);
      return;
    }

    if (isGemini) {
      if (setGeminiApiKey) setGeminiApiKey(cleaned);
    } else {
      if (setApiKey) setApiKey(cleaned);
    }
  };

  const isKeyPresent = currentKey && currentKey.length > 0;
  const isValidFormat = isKeyPresent && currentKey.length >= 20;

  return (
    <div className={compact ? 'mb-1.5' : 'mb-0'}>
      {/* Provider Selector Tabs */}
      <div className="flex items-center justify-between mb-2 select-none">
        <label className="section-label mb-0">API Key Provider</label>
        {isKeyPresent && (
          <span className={`text-[10px] font-bold tracking-wide uppercase transition-colors duration-200 ${
            isValidFormat ? 'text-mint' : 'text-accent'
          }`}>
            {isValidFormat ? '✓ Key set' : '✗ Key too short'}
          </span>
        )}
      </div>

      <div className="c-segment segment-full mb-2.5">
        <button
          type="button"
          onClick={() => setApiProvider && setApiProvider('floyo')}
          aria-pressed={!isGemini}
          className="c-seg-btn"
        >
          Floyo API
        </button>
        <button
          type="button"
          onClick={() => setApiProvider && setApiProvider('gemini')}
          aria-pressed={isGemini}
          className="c-seg-btn"
        >
          Google Gemini
        </button>
      </div>

      <div className="relative">
        <input
          type={visible ? 'text' : 'password'} 
          value={currentKey}
          onChange={handleChange}
          placeholder={isGemini ? "Enter Gemini API key (AIza...)..." : "Enter your Floyo API key..."}
          className={`input-field w-full pr-10 text-[12px] transition-all duration-200 ${
            isKeyPresent 
              ? (isValidFormat 
                  ? (isGemini ? 'border-blue-500/40 focus:border-blue-400' : 'border-mint/30 focus:border-mint') 
                  : 'border-accent/40 focus:border-accent') 
              : ''
          }`}
        />
        <button 
          type="button"
          onClick={() => setVisible(!visible)} 
          className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-mint transition-all duration-150 hover:scale-110 active:scale-90 cursor-pointer" 
          title={visible ? "Hide API key" : "Show API key"}
        >
          {visible ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      </div>

      {isGemini && (
        <p className="text-[10px] text-surface-500 mt-1.5 flex items-center gap-1">
          <span className="text-blue-400 font-semibold">Gemini API:</span> Uses Google AI Studio key directly
        </p>
      )}
    </div>
  );
}

// ─── Image Upload ───────────────────────────────────────────────
export function ImageUpload({ label, image, onImageChange, onClear, compact = false, multiple = false, fullRes = false }) {
  const inputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const processImage = useCallback(async (file) => {
    return fullRes ? readImageFullRes(file) : resizeImage(file);
  }, [fullRes]);

  const handleFile = useCallback(async (file) => {
    if (!file) return;
    setLoading(true);
    try {
      const result = await processImage(file);
      onImageChange(result);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [onImageChange, processImage]);

  const handleFiles = useCallback(async (files) => {
    if (!files || files.length === 0) return;
    setLoading(true);
    try {
      const results = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        results.push(await processImage(file));
      }
      for (const result of results) {
        onImageChange(result);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [onImageChange, processImage]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    if (multiple || !image) {
      handleFiles(e.dataTransfer.files);
    } else {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile, handleFiles, multiple, image]);

  const handleInputChange = useCallback((e) => {
    if (multiple || !image) {
      handleFiles(e.target.files);
    } else {
      handleFile(e.target.files[0]);
    }
    e.target.value = '';
  }, [handleFile, handleFiles, multiple, image]);

  if (image && !multiple) {
    return (
      <div className="relative">
        {label && <label className="section-label">{label}</label>}
        <div className="image-card relative">
          <img src={imageToDataUrl(image.base64, image.mimeType)} alt="Uploaded" className={`w-full object-cover ${compact ? 'max-h-32' : 'max-h-48'}`} />
          <button onClick={onClear} className="c-btn c-btn--danger c-btn--sm ceramic-icon-btn absolute top-2 right-2 z-10" title="Remove image" aria-label="Remove image">
            <X size={12} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {label && <label className="section-label">{label}</label>}
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        aria-busy={loading}
        className={`ceramic-well ceramic-dropzone flex flex-col items-center justify-center cursor-pointer ${
          compact ? 'py-5' : 'py-8'
        } ${dragOver ? 'ceramic-dropzone--active' : ''}`}
      >
        {loading ? (
          <div className="spinner" aria-hidden="true" />
        ) : (
          <div className="ceramic-pad flex items-center justify-center mb-2" style={{ width: 36, height: 36, borderRadius: 12 }} aria-hidden="true">
            <Upload size={16} className="text-surface-500" />
          </div>
        )}
        <span className="text-[11px] text-surface-500 font-medium" role="status" aria-live="polite">
          {loading ? 'Processing image…' : (multiple ? 'Click or drop images' : 'Click or drop image')}
        </span>
        <input ref={inputRef} type="file" accept="image/*" multiple={multiple} className="hidden" onChange={handleInputChange} aria-label={label || 'Upload image'} />
      </div>
    </div>
  );
}

// ─── Generated Image Result ─────────────────────────────────────
export function ImageResult({ image, text, filename = 'generated.png' }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  if (!image) return null;
  const imgSrc = imageToDataUrl(image.base64, image.mimeType);
  return (
    <div className="animate-slide-up">
      {lightboxOpen && <ImageLightbox src={imgSrc} name={text || ''} onClose={() => setLightboxOpen(false)} />}
      <div className="image-card">
        <div className="relative group cursor-pointer" onClick={() => setLightboxOpen(true)}>
          <img src={imgSrc} alt="Generated" className="w-full" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300" />
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-200">
            <span className="c-brand-dot" style={{ width: 30, height: 30, borderRadius: 10, boxShadow: 'var(--primary-raise)' }}>
              <Maximize2 size={14} />
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: '1px solid var(--divider)' }}>
          {text && <p className="text-[11px] text-surface-500 truncate flex-1 mr-3">{text}</p>}
          <button
            onClick={(e) => { e.stopPropagation(); downloadImage(image.base64, image.mimeType, filename); }}
            className="c-btn c-btn--ceramic c-btn--sm shrink-0"
          >
            <Download size={12} /> Save
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Empty State ────────────────────────────────────────────────
// Shared ceramic empty state: raised pad icon, title, one-line guidance and
// an optional primary action. Used wherever a surface has nothing to show yet.
export function EmptyState({ icon: Icon, title, description, action, compact = false, className = '' }) {
  return (
    <div className={`empty-state ${compact ? 'empty-state--compact' : ''} ${className}`.trim()}>
      {Icon && (
        <div className="empty-state-icon" aria-hidden="true">
          <Icon size={compact ? 18 : 26} />
        </div>
      )}
      <p className="empty-state-title">{title}</p>
      {description && <p className="empty-state-copy">{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}

// ─── Error Banner ───────────────────────────────────────────────
export function ErrorBanner({ error, onDismiss }) {
  if (!error) return null;
  return (
    <div role="alert" className="ceramic-pad error-banner flex items-center gap-3 text-[13px] animate-slide-up mb-4">
      <AlertCircle size={15} className="shrink-0" aria-hidden="true" />
      <span className="flex-1">{error}</span>
      <button onClick={onDismiss} className="c-btn c-btn--ghost c-btn--sm shrink-0">Dismiss</button>
    </div>
  );
}

// ─── Loading Button ─────────────────────────────────────────────
export function LoadingButton({ onClick, disabled, loading, icon: Icon, label, loadingLabel, className = 'btn-accent' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`${className} px-5 py-2.5 rounded-lg text-[13px] font-semibold flex items-center justify-center gap-2 transition-all`}
    >
      {loading ? (
        <>
          <span className="spinner" aria-hidden="true" />
          <span role="status" aria-live="polite">{loadingLabel || 'Processing…'}</span>
        </>
      ) : (
        <>
          {Icon && <Icon size={15} aria-hidden="true" />}
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

// ─── Skeleton Loader ────────────────────────────────────────────
export function SkeletonLoader({ lines = 1, className = '', label = 'Loading' }) {
  return (
    <div className={`space-y-3 ${className}`} role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} aria-hidden="true" className="skeleton-line" style={{ width: `${85 - i * 12}%`, animationDelay: `${i * 80}ms` }} />
      ))}
    </div>
  );
}

export function SkeletonImage({ aspectRatio = '16/9', className = '', label = 'Loading preview' }) {
  return (
    <div className={`skeleton-image ${className}`} style={{ aspectRatio }} role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      <div className="skeleton-shimmer" aria-hidden="true" />
    </div>
  );
}

// ─── Toast Notification ─────────────────────────────────────────
export function Toast({ message, visible, onHide }) {
  if (!visible) return null;
  return (
    <div role="status" aria-live="polite" className="ceramic-pad app-toast fixed bottom-6 left-1/2 -translate-x-1/2 z-[900] animate-slide-up flex items-center gap-3">
      <span className="c-brand-dot shrink-0" style={{ width: 22, height: 22, borderRadius: 8 }} aria-hidden="true">
        <Check size={11} />
      </span>
      {message}
      <button onClick={onHide} aria-label="Dismiss notification" className="c-btn c-btn--ghost c-btn--sm ceramic-icon-btn">
        <X size={13} />
      </button>
    </div>
  );
}
