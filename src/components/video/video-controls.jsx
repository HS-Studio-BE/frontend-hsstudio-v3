import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Volume2, VolumeX, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { clipSrc } from './clips.js';
import FillVideo from './fill-video.jsx';

/**
 * Small translucent icon buttons and a fullscreen viewer, shared by the
 * video players (carried over from the Mi media site, in gold). Kept subtle
 * so they don't compete with the footage; they brighten on hover/focus.
 */
const iconButtonClass =
  'relative flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white/75 backdrop-blur-sm cursor-pointer transition-colors duration-300 hover:bg-black/45 hover:text-white focus-visible:bg-black/45 focus-visible:text-white';

/**
 * Sound toggle. A faint pulse while muted hints there's audio to turn on.
 * Hovering it (or tapping/focusing it, on touch) pops a volume slider down
 * under it; dragging the slider up from zero also turns sound on.
 */
export function SoundButton({ soundOn, onToggle, volume, onVolume }) {
  const { t } = useTranslation();
  const shown = soundOn ? volume : 0;
  const onSlide = (e) => {
    const next = Number(e.target.value);
    onVolume(next);
    if (next > 0 && !soundOn) onToggle();
  };
  return (
    <div className="group/vol relative">
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={soundOn}
        aria-label={soundOn ? t('portfolio.videoPage.players.soundOff') : t('portfolio.videoPage.players.soundOn')}
        className={iconButtonClass}
      >
        {soundOn ? null : <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-white/40 opacity-20" />}
        {soundOn ? (
          <Volume2 className="relative h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <VolumeX className="relative h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        )}
      </button>

      {/* The pop-up slider; its top padding bridges the gap so hover holds */}
      <div className="pointer-events-none absolute top-full left-1/2 z-40 -translate-x-1/2 pt-2 opacity-0 transition-opacity duration-200 group-hover/vol:pointer-events-auto group-hover/vol:opacity-100 group-focus-within/vol:pointer-events-auto group-focus-within/vol:opacity-100">
        <div className="flex h-28 w-8 items-center justify-center rounded-full border border-white/15 bg-black/55 py-3 backdrop-blur-sm">
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={shown}
            onChange={onSlide}
            aria-label={t('portfolio.videoPage.players.volume')}
            className="h-full w-1.5 cursor-pointer accent-gold-300 [direction:rtl] [writing-mode:vertical-lr]"
          />
        </div>
      </div>
    </div>
  );
}

/** Opens the fullscreen viewer. Same look as SoundButton, without the pulse. */
export function FullscreenButton({ onClick }) {
  const { t } = useTranslation();
  return (
    <button type="button" onClick={onClick} aria-label={t('portfolio.videoPage.players.fullscreen')} className={iconButtonClass}>
      <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}

/**
 * Full-viewport viewer (portaled to <body>, promoted to the browser's real
 * fullscreen where allowed) playing the active clip with sound and native
 * controls, with all clips as a picker underneath. Esc closes, arrow keys
 * step through the clips. The parent owns `active`, so closing leaves its
 * own player on whichever clip was chosen.
 *
 * items: [{ key, title, label, start, src? }]
 */
export function VideoViewer({ items, active, onSelect, onClose, onTimeUpdate }) {
  const { t } = useTranslation();
  const viewerRef = useRef(null);
  const videoRef = useRef(null);
  const clip = items[active];

  // Latest handlers for the key listener, so it only subscribes once.
  const latest = useRef({});
  latest.current = { onSelect, onClose, active, count: items.length };

  useEffect(() => {
    viewerRef.current?.requestFullscreen?.().catch(() => {});
    const onKey = (e) => {
      const { onSelect: select, onClose: close, active: i, count } = latest.current;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') select((i + 1) % count);
      if (e.key === 'ArrowLeft') select((i - 1 + count) % count);
    };
    // Close when the browser's own fullscreen is exited (e.g. its Esc).
    const onFsChange = () => {
      if (!document.fullscreenElement) latest.current.onClose();
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFsChange);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, []);

  // Plays with sound (opening it is a click, so browsers allow it); falls
  // back to muted if they still refuse.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => {});
    });
  }, [active]);

  return createPortal(
    <div ref={viewerRef} role="dialog" aria-modal="true" aria-label={clip.title} className="fixed inset-0 z-100 flex flex-col bg-black text-white">
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
        <div className="min-w-0">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] gold-text">{clip.label}</span>
          <p className="truncate text-lg font-black uppercase tracking-tight sm:text-xl">{clip.title}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('portfolio.videoPage.players.close')}
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
        >
          <X className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        <video
          ref={videoRef}
          key={`viewer-${clip.key}`}
          src={clipSrc(clip)}
          className="absolute inset-0 h-full w-full object-contain"
          autoPlay
          controls
          playsInline
          onTimeUpdate={onTimeUpdate}
        />
      </div>

      <div className="mx-auto grid w-full max-w-3xl grid-cols-3 gap-2 px-4 py-4 sm:gap-3 sm:px-6 sm:py-5">
        {items.map((item, index) => {
          const isActive = index === active;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelect(index)}
              aria-current={isActive}
              className={`group relative aspect-video cursor-pointer overflow-hidden rounded-[2px] text-left ring-2 transition ${
                isActive ? 'ring-gold-300' : 'ring-transparent hover:ring-white/30'
              }`}
            >
              <ClipStill clip={item} className={isActive ? 'brightness-90' : 'grayscale brightness-50 group-hover:brightness-75'} />
              <div className="absolute inset-0 bg-linear-to-t from-black/80 to-transparent" />
              <p className="absolute inset-x-0 bottom-0 truncate p-2 text-xs font-black uppercase tracking-tight sm:p-3 sm:text-sm">{item.title}</p>
            </button>
          );
        })}
      </div>
    </div>,
    document.body,
  );
}

/**
 * A clip's still: the video itself, paused on the clip's first frame (no
 * poster images yet for the stand-in clips).
 */
export function ClipStill({ clip, className = '' }) {
  return (
    <FillVideo
      portrait={clip.shape === 'vertical'}
      src={clipSrc(clip)}
      preload="metadata"
      muted
      playsInline
      aria-hidden="true"
      tabIndex={-1}
      className={`pointer-events-none transition duration-500 ${className}`}
    />
  );
}
