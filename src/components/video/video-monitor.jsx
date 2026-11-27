import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ClipStill, FullscreenButton, SoundButton, VideoViewer } from './video-controls.jsx';
import { clipItems, clipSrc, useClipPlayer } from './clips.js';
import useInViewSound from '../../lib/use-in-view-sound.js';

/**
 * VideoMonitor
 * Between the film strip and the edit suite: the clips in 16:9 on a
 * monitor, drawn like the phone (bezel, chin, stand), with the playing
 * clip's title and copy beside it. Under the screen, in the bezel, the
 * clips as one line of film (the edit suite's timeline line, as a strip of
 * film with sprocket holes): the active frame lights up with a playhead
 * running over it, and clicking a frame plays that clip.
 */

// A row of sprocket holes along the line of film; as many as fit.
function Sprockets() {
  return (
    <div aria-hidden="true" className="flex gap-1.5 overflow-hidden px-1.5 py-1">
      {Array.from({ length: 120 }, (_, i) => (
        <span key={i} className="h-1 w-2 shrink-0 rounded-[1px] bg-[#f4f2ee]/15" />
      ))}
    </div>
  );
}

export default function VideoMonitor() {
  const { t } = useTranslation();
  const items = clipItems(t, 'horizontal');
  const { active, progress, goTo, onTimeUpdate } = useClipPlayer(items.length);
  const clip = items[active];
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [fullscreen, setFullscreen] = useState(false);
  const screenRef = useRef(null);
  const videoRef = useRef(null);

  const audible = useInViewSound({ containerRef: screenRef, videoRef, soundOn, setSoundOn, clipKey: `${active}-${fullscreen}`, volume });

  return (
    <section className="py-20 text-white md:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14">
        {/* The monitor: bezel (the line of film under the screen, then the
            chin), and the stand. min-w-0: the film line's truncating titles
            would otherwise widen the grid column past a phone's screen. */}
        <div className="flex min-w-0 flex-col items-center lg:col-span-8" data-aos="fade-up">
          <div className="relative w-full rounded-[14px] bg-[#1a1a1c] p-2 pb-7 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] ring-1 ring-white/10 sm:p-2.5 sm:pb-8">
            <div ref={screenRef} className="relative aspect-video overflow-hidden rounded-[4px] bg-black">
              {/* The active clip (only its still while the viewer has it); with
                  no horizontal clips yet, a dark grey screen */}
              {!clip ? (
                <div className="absolute inset-0 bg-neutral-800" />
              ) : fullscreen ? (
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
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-black/30" />

              {/* No horizontal clips yet: "coming soon" over the cover */}
              {!clip ? (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/60 text-center backdrop-blur-[2px]">
                  <span className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.35em] text-white/50 sm:text-xs">
                    <span aria-hidden="true" className="h-px w-6 gold-bg" />
                    {t('portfolio.videoPage.players.monitor.soonLabel')}
                    <span aria-hidden="true" className="h-px w-6 gold-bg" />
                  </span>
                  <span className="mt-3 text-3xl font-black uppercase tracking-tight gold-text sm:text-5xl">
                    {t('portfolio.videoPage.players.monitor.soon')}
                  </span>
                </div>
              ) : null}

              {clip ? (
                <div className="absolute top-3 right-3 z-10 flex items-center gap-2 sm:top-4 sm:right-4">
                  <SoundButton soundOn={soundOn} onToggle={() => setSoundOn((on) => !on)} volume={volume} onVolume={setVolume} />
                  <FullscreenButton onClick={() => setFullscreen(true)} />
                </div>
              ) : null}
            </div>

            {/* The line of film under the screen: one frame per clip */}
            <div className="mt-2 rounded-[2px] bg-[#0b0b0d] ring-1 ring-white/10 sm:mt-2.5">
              <Sprockets />
              <div className="flex gap-1 px-1">
                {items.map((item, index) => {
                  const isActive = index === active;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => goTo(index)}
                      aria-pressed={isActive}
                      className={`group relative h-9.5 min-w-0 flex-1 cursor-pointer overflow-hidden rounded-[2px] text-left ring-1 transition duration-300 ${
                        isActive ? 'ring-gold-300/80' : 'ring-white/5 hover:ring-white/25'
                      }`}
                    >
                      <ClipStill clip={item} className={isActive ? 'opacity-60' : 'opacity-25 grayscale group-hover:opacity-40'} />
                      <div className="absolute inset-0 bg-black/40" />
                      {/* Playhead, across the active frame */}
                      {isActive ? (
                        <span
                          aria-hidden="true"
                          className="absolute top-0 bottom-0 w-px gold-bg shadow-[0_0_8px_rgba(251,184,31,0.9)]"
                          style={{ left: `${progress}%`, transition: 'left 250ms linear' }}
                        />
                      ) : null}
                      <span className={`relative block truncate px-2 text-[10px] font-black uppercase leading-9.5 tracking-wider sm:text-[11px] ${isActive ? 'text-white' : 'text-white/55'}`}>
                        <span className="mr-1.5 font-mono text-gold-300/80">0{index + 1}</span>
                        {item.title}
                      </span>
                    </button>
                  );
                })}
              </div>
              <Sprockets />
            </div>

            {/* The chin: a maker's mark and the power light */}
            <span aria-hidden="true" className="absolute bottom-2.5 left-1/2 -translate-x-1/2 font-mono text-[8px] font-bold uppercase tracking-[0.3em] text-white/25 sm:bottom-3">
              HS Studio
            </span>
            <span aria-hidden="true" className="absolute right-5 bottom-3 h-1 w-1 rounded-full gold-bg shadow-[0_0_6px_rgba(251,184,31,0.9)] sm:bottom-3.5" />
          </div>

          {/* The stand: neck and foot */}
          <span aria-hidden="true" className="block h-10 w-14 bg-[#1a1a1c] sm:h-14 sm:w-16" />
          <span aria-hidden="true" className="block h-2.5 w-44 rounded-t-md rounded-b-sm bg-[#1a1a1c] shadow-[0_14px_24px_-6px_rgba(0,0,0,0.8)] ring-1 ring-white/5 sm:h-3 sm:w-60" />
        </div>

        {/* Beside it: the section and the playing clip */}
        <div className="min-w-0 lg:col-span-4" data-aos="fade-left">
          <p className="mb-4 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
            <span className="h-px w-10 gold-bg" />
            <span className="gold-text">{t('portfolio.videoPage.players.monitor.eyebrow')}</span>
          </p>
          <h2 className="text-4xl font-black uppercase leading-tight tracking-tight md:text-5xl">{t('portfolio.videoPage.players.monitor.title')}</h2>

          {clip ? (
            <div key={clip.key} className="hero-reveal mt-8 border-t border-white/10 pt-6 lg:min-h-52">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
                {clip.label} / {String(items.length).padStart(2, '0')} · 16:9
              </span>
              <h3 className="mt-3 flex items-center gap-3 text-3xl font-black uppercase leading-none tracking-tight md:text-4xl">
                <span aria-hidden="true" className="block h-0.5 w-6 shrink-0 rounded-full gold-bg" />
                <span className="gold-text">{clip.title}</span>
              </h3>
              <p className="mt-4 leading-relaxed text-white/60">{t(`portfolio.videoPage.services.${clip.service}Copy`)}</p>
            </div>
          ) : null}
        </div>
      </div>

      {fullscreen && clip ? (
        <VideoViewer items={items} active={active} onSelect={goTo} onClose={() => setFullscreen(false)} onTimeUpdate={onTimeUpdate(clip)} />
      ) : null}
    </section>
  );
}
