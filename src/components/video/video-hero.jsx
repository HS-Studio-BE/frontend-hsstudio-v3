import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Volume2, VolumeX } from 'lucide-react';

import { REEL } from './clips.js';
import FillVideo from './fill-video.jsx';
import { useTimecode } from './timecode.js';

/**
 * VideoHero
 * Same bones as the photo heroes (full screen, huge bottom-anchored type,
 * outlined pill CTAs, a faint frame edge) - but where those are an
 * enlarged print, this is a camera's viewfinder: the reel playing,
 * focus-frame corners, a blinking REC dot, a running timecode and the
 * recording format, all in the same typed mono as the print labels.
 */
export default function VideoHero() {
  const { t } = useTranslation();
  const { lang } = useParams();
  const videoRef = useRef(null);
  const timecodeRef = useRef(null);
  const [muted, setMuted] = useState(true);

  useTimecode(videoRef, timecodeRef);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !muted;
    if (video.paused) video.play();
    setMuted(!muted);
  };

  const corner = 'pointer-events-none absolute h-6 w-6 border-gold-300/70 md:h-8 md:w-8';

  return (
    <div
      data-nav-hero
      className="relative flex h-svh min-h-130 w-full md:min-h-160 flex-col justify-end overflow-hidden bg-black pb-24 sm:pb-28 md:pb-36"
    >
      <FillVideo portrait ref={videoRef} src={REEL} autoPlay muted loop playsInline />
      <div className="absolute inset-0 bg-linear-to-t from-black via-black/25 to-black/30" />

      {/* Viewfinder: frame edge, focus corners and the recording readout */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-2 z-10 rounded-[2px] border border-white/10 sm:inset-3" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-6 top-24 bottom-6 z-10 sm:inset-x-10 md:top-28 md:bottom-10">
        <span className={`${corner} left-0 top-0 border-l border-t`} />
        <span className={`${corner} right-0 top-0 border-r border-t`} />
        <span className={`${corner} bottom-0 left-0 border-b border-l`} />
        <span className={`${corner} bottom-0 right-0 border-b border-r`} />

        <div className="hero-reveal absolute inset-x-0 top-3 flex items-center justify-between px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-white/60 md:px-6" style={{ animationDelay: '300ms' }}>
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500 shadow-[0_0_8px_2px_rgba(239,68,68,0.6)]" />
            Rec
            <span ref={timecodeRef} className="tabular-nums text-white/80">00:00:00:00</span>
          </span>
          <span className="hidden sm:inline">4K · 25fps</span>
        </div>
      </div>

      <div className="relative z-20 mx-auto mb-6 w-full max-w-7xl pl-4 pr-6 md:pl-6 md:pr-10">
        <p className="hero-reveal text-sm font-semibold uppercase tracking-widest text-white/70 md:text-base">
          {t('portfolio.videoPage.hero.eyebrowPrefix')}{' '}
          <span className="gold-text">{t('portfolio.videoPage.hero.eyebrowAccent')}</span>
        </p>

        <h1
          className="hero-reveal mt-3 text-5xl font-black uppercase leading-[0.9] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-8xl"
          style={{ animationDelay: '100ms' }}
        >
          <span className="sr-only">{t('seo.video.h1')}: </span>
          {t('portfolio.videoPage.hero.headline1')}
          <br />
          <span className="gold-text">{t('portfolio.videoPage.hero.headline2')}</span>
        </h1>

        <div className="hero-reveal mt-8 flex flex-wrap items-center gap-4 md:mt-10" style={{ animationDelay: '200ms' }}>
          <a
            href="#video-work"
            className="rounded-full border border-white/40 px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition duration-300 hover:border-white hover:bg-white/10"
          >
            {t('portfolio.videoPage.hero.cta1')}
          </a>
          <Link
            to={`/${lang}/contact`}
            className="rounded-full border border-white/40 px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition duration-300 hover:border-white hover:bg-white/10"
          >
            {t('portfolio.videoPage.hero.cta2')}
          </Link>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={!muted}
            aria-label={muted ? t('portfolio.videoPage.hero.mute') : t('portfolio.videoPage.hero.unmute')}
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/40 text-white transition duration-300 hover:border-white hover:bg-white/10"
          >
            {muted ? <VolumeX className="h-4.5 w-4.5" aria-hidden="true" /> : <Volume2 className="h-4.5 w-4.5 text-gold-300" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </div>
  );
}
