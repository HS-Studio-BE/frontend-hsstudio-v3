import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ClipStill, FullscreenButton, SoundButton, VideoViewer } from './video-controls.jsx';
import { clipItems, clipSrc, useClipPlayer } from './clips.js';
import useInViewSound from '../../lib/use-in-view-sound.js';
import FrameMark from '../general/frame-mark.jsx';

/**
 * VideoPhone
 * The reels, in a phone: carried over from the Mi media site's nightlife
 * page (its phone, as it stands on a phone screen), in gold. An upright
 * phone with a status bar (clock, story-style progress, signal, wifi,
 * battery), the clip playing full screen, a reels action rail and a
 * caption, and the clips as a queue beside it (under it on a phone).
 *
 * Each clip plays through, then the next starts. Clips start muted
 * (browsers block unmuted autoplay); the sound button turns sound on, but
 * only while the phone is at least half on screen. The fullscreen button
 * opens the viewer, which shares the active clip with the phone.
 */

// Current time as "HH:MM" for the phone's status bar, updated each minute.
const clockTime = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

function useClock() {
  const [time, setTime] = useState(clockTime);
  useEffect(() => {
    let interval;
    const timeout = setTimeout(() => {
      setTime(clockTime());
      interval = setInterval(() => setTime(clockTime()), 60_000);
    }, 60_000 - (Date.now() % 60_000));
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);
  return time;
}

const HANDLE = '@hendriksenechal';

// A row of sprocket holes along a queue frame's edge (the film strip's, smaller).
function FrameSprockets() {
  return (
    <div aria-hidden="true" className="flex shrink-0 justify-between px-1.5 py-1 sm:px-2 sm:py-1.5">
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className="h-1 w-1.5 rounded-[1px] bg-[#f4f2ee]/15 sm:h-1.5 sm:w-2.5" />
      ))}
    </div>
  );
}

export default function VideoPhone() {
  const { t } = useTranslation();
  const time = useClock();
  const items = clipItems(t, 'vertical');
  const { active, progress, goTo, onTimeUpdate } = useClipPlayer(items.length);
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [fullscreen, setFullscreen] = useState(false);
  const phoneRef = useRef(null);
  const videoRef = useRef(null);
  const clip = items[active];

  const audible = useInViewSound({ containerRef: phoneRef, videoRef, soundOn, setSoundOn, clipKey: `${active}-${fullscreen}`, volume });

  return (
    <section className="py-20 text-white md:py-28">
      {/* On desktop the text and the phone sit side by side as one group,
          centred on the page, so the margins either side match */}
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:flex lg:justify-center lg:gap-24">
        <div className="text-center lg:max-w-md lg:text-left" data-aos="fade-up">
          <p className="mb-4 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
            <FrameMark />
            <span className="gold-text">{t('portfolio.videoPage.players.reels.eyebrow')}</span>
            <FrameMark side="right" />
          </p>
          <h2 className="text-4xl font-black uppercase leading-tight tracking-tight md:text-5xl">{t('portfolio.videoPage.players.reels.title')}</h2>
          <p className="mx-auto mt-5 max-w-md leading-relaxed text-white/60 lg:mx-0">{t('portfolio.videoPage.players.reels.body')}</p>
        </div>

        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-center lg:shrink-0">
          {/* The phone: the bezel, and the screen inset in it */}
          <div
            ref={phoneRef}
            data-aos="fade-up"
            className="relative aspect-9/19 w-64 shrink-0 rounded-[2.75rem] border-[6px] border-[#1a1a1c] bg-black shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] sm:w-72"
          >
            <span aria-hidden="true" className="absolute -left-2 top-24 h-8 w-0.75 rounded-full bg-[#1a1a1c]" />
            <span aria-hidden="true" className="absolute -left-2 top-36 h-14 w-0.75 rounded-full bg-[#1a1a1c]" />
            <span aria-hidden="true" className="absolute -right-2 top-32 h-16 w-0.75 rounded-full bg-[#1a1a1c]" />

            <div className="absolute inset-0 overflow-hidden rounded-[2.25rem] bg-black">
              {/* Status bar */}
              <div className="absolute top-2.5 left-4 right-4 z-30 flex items-center gap-3 text-white">
                <span className="font-mono text-[9px] font-semibold tabular-nums tracking-tight">{time}</span>
                <div className="flex flex-1 gap-1">
                  {items.map((item, index) => (
                    <div key={item.key} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/25">
                      <div
                        className="h-full gold-bg"
                        style={{
                          width: index < active ? '100%' : index === active ? `${progress}%` : '0%',
                          transition: index === active ? 'width 250ms linear' : 'none',
                        }}
                      />
                    </div>
                  ))}
                </div>
                <div aria-hidden="true" className="flex items-center gap-1">
                  <svg viewBox="0 0 18 12" className="h-2 w-2.5 fill-white">
                    <rect x="0" y="7" width="3" height="5" rx="0.5" />
                    <rect x="5" y="5" width="3" height="7" rx="0.5" />
                    <rect x="10" y="3" width="3" height="9" rx="0.5" />
                    <rect x="15" y="0" width="3" height="12" rx="0.5" />
                  </svg>
                  <svg viewBox="0 0 16 12" className="h-2 w-2.5 fill-none stroke-white" strokeWidth="1.6" strokeLinecap="round">
                    <path d="M1 4.5c3.9-3.9 10.1-3.9 14 0" />
                    <path d="M3.6 7.3c2.5-2.4 6.3-2.4 8.8 0" />
                    <path d="M6.3 10c1.1-1 2.3-1 3.4 0" />
                  </svg>
                  <span className="flex items-center">
                    <span className="relative h-2.25 w-4.5 rounded-[3px] border border-white/80 p-px">
                      <span className="block h-full w-[78%] rounded-[1px] gold-bg" />
                    </span>
                    <span className="ml-0.5 h-1 w-0.75 rounded-r-sm bg-white/80" />
                  </span>
                </div>
              </div>

              {/* The active clip (only its still while the viewer has it) */}
              {fullscreen ? (
                <ClipStill clip={clip} />
              ) : (
                <video
                  ref={videoRef}
                  key={clip.key}
                  src={clipSrc(clip)}
                  className="h-full w-full object-cover"
                  autoPlay
                  muted={!audible}
                  playsInline
                  aria-label={clip.title}
                  onTimeUpdate={onTimeUpdate(clip)}
                />
              )}
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/90 via-black/10 to-black/40" />

              <div className="absolute top-8 right-3 z-30 flex items-center gap-2">
                <SoundButton soundOn={soundOn} onToggle={() => setSoundOn((on) => !on)} volume={volume} onVolume={setVolume} />
                <FullscreenButton onClick={() => setFullscreen(true)} />
              </div>

              {/* Reels action rail */}
              <div aria-hidden="true" className="absolute right-2.5 bottom-12 z-20 flex flex-col items-center gap-3">
                <span className="flex flex-col items-center gap-0.5">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-white/90" strokeWidth="1.75">
                    <path d="M12 20s-7-4.35-9.5-8.6C.7 8 2 4.5 5.4 4c2-.3 3.7.6 4.9 2.3L12 8l1.7-1.7c1.2-1.7 2.9-2.6 4.9-2.3C22 4.5 23.3 8 21.5 11.4 19 15.65 12 20 12 20Z" />
                  </svg>
                  <span className="font-mono text-[8px] text-white/70">1.2k</span>
                </span>
                <span className="flex flex-col items-center gap-0.5">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-white/90" strokeWidth="1.75">
                    <path d="M21 12c0 4.4-4 8-9 8-1.1 0-2.2-.15-3.2-.45L3 21l1.6-4.3C3.6 15.4 3 13.75 3 12c0-4.4 4-8 9-8s9 3.6 9 8Z" />
                  </svg>
                  <span className="font-mono text-[8px] text-white/70">84</span>
                </span>
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-white/90" strokeWidth="1.75">
                  <path d="M4 12 20 4l-4 16-4.5-6.5L4 12Z" />
                </svg>
                <span className="mt-0.5 flex h-6 w-6 animate-[spin_6s_linear_infinite] items-center justify-center rounded-full border border-white/70 bg-black/40">
                  <span className="h-2 w-2 rounded-full gold-bg" />
                </span>
              </div>

              {/* Caption: the Nº tag, the title, and the handle under it */}
              <div className="absolute left-4 right-14 bottom-10 z-20">
                <span className="font-mono text-[9px] uppercase tracking-[0.25em] gold-text">{clip.label}</span>
                <h3 className="mt-0.5 text-lg font-black uppercase leading-tight tracking-tight">{clip.title}</h3>
                <p className="mt-0.5 font-mono text-[10px] tracking-[0.15em] text-white/60">{HANDLE}</p>
              </div>

              <div aria-hidden="true" className="absolute bottom-2 left-1/2 z-30 h-1 w-24 -translate-x-1/2 rounded-full bg-white/50" />
            </div>
          </div>

          {/* The queue: one print per clip, beside the phone (under it on a phone) */}
          <div className="grid w-64 grid-cols-3 gap-2 sm:w-36 sm:grid-cols-1 sm:gap-3">
            {items.map((item, index) => {
              const isActive = index === active;
              // The fade-in sits on a wrapper: the button's className changes
              // with the active clip, and React would wipe the classes AOS
              // adds (aos-animate), leaving played clips at opacity 0.
              return (
                <div key={item.key} data-aos="fade-up" data-aos-delay={100 + index * 80}>
                  <button
                    type="button"
                    onClick={() => goTo(index)}
                    aria-pressed={isActive}
                    className={`group relative flex aspect-square w-full cursor-pointer flex-col overflow-hidden rounded-[2px] bg-[#0b0b0d] text-left shadow-lg shadow-black/60 ring-1 transition duration-300 ${
                      isActive ? 'ring-gold-300/80' : 'ring-white/10 hover:ring-white/25'
                    }`}
                  >
                    {/* A square frame cut from the roll: sprockets above and below */}
                    <FrameSprockets />
                    <div className="relative mx-1 min-h-0 flex-1 overflow-hidden rounded-[1px] sm:mx-1.5">
                      <ClipStill clip={item} className={isActive ? 'brightness-90' : 'grayscale brightness-[0.45] group-hover:brightness-[0.65]'} />
                      <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-transparent" />
                      {/* Playhead, across the active frame */}
                      {isActive ? (
                        <span
                          aria-hidden="true"
                          className="absolute top-0 bottom-0 w-px gold-bg shadow-[0_0_8px_rgba(251,184,31,0.9)]"
                          style={{ left: `${progress}%`, transition: 'left 250ms linear' }}
                        />
                      ) : null}
                      <div className="relative flex h-full flex-col justify-end p-1.5 sm:p-2.5">
                        <span className={`font-mono text-[8px] uppercase tracking-[0.2em] sm:text-[9px] ${isActive ? 'gold-text' : 'text-white/50'}`}>{item.label}</span>
                        <p className="mt-0.5 truncate text-[9px] font-black uppercase leading-tight tracking-tight sm:text-xs">{item.title}</p>
                      </div>
                    </div>
                    <FrameSprockets />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {fullscreen ? (
        <VideoViewer items={items} active={active} onSelect={goTo} onClose={() => setFullscreen(false)} onTimeUpdate={onTimeUpdate(clip)} />
      ) : null}
    </section>
  );
}
