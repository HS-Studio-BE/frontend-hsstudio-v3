import { useTranslation } from 'react-i18next';

import Seo from '../components/general/seo.jsx';
import ContactLink from '../components/general/contact-link.jsx';
import BookingCta from '../components/booking-cta.jsx';
import VideoHero from '../components/video/video-hero.jsx';
import VideoProcess from '../components/video/video-process.jsx';
import VideoPhone from '../components/video/video-phone.jsx';
import VideoMonitor from '../components/video/video-monitor.jsx';
import FrameMark from '../components/general/frame-mark.jsx';
import ServicesStrip from '../components/portfolio/services-strip.jsx';

// The services section (short-form, multicam, aftermovies) is hidden for
// now; set to true to show it again.
const SHOW_SERVICES = false;

/**
 * Video
 * Its own page, in the site's dark/gold/typed-mono language, but built on
 * video's materials instead of prints: a viewfinder hero, a phone and a
 * monitor for the clips and a marker track for the process.
 */
function Video() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto bg-linear-to-b from-neutral-900 to-neutral-950 text-white">
      <Seo page="video" />
      <VideoHero />

      {/* WHY */}
      <section className="mx-auto max-w-4xl px-4 pt-20 text-center sm:px-6 md:pt-28" data-aos="fade-up">
        <p className="mb-5 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
          <FrameMark />
          <span className="gold-text">{t('portfolio.videoPage.intro.eyebrow')}</span>
          <FrameMark side="right" />
        </p>
        <h2 className="text-3xl font-black uppercase leading-[1.05] tracking-tight md:text-5xl">
          {t('portfolio.videoPage.intro.title')}
        </h2>
        <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-white/60 md:text-lg">
          {t('portfolio.videoPage.intro.body')}
        </p>
      </section>

      {/* WHAT YOU CAN BOOK — short-form, multicam, aftermovies: the iris
          strip, each card a clip */}
      {SHOW_SERVICES ? <ServicesStrip prtf="video" /> : null}

      <VideoPhone />

      {/* The process (Werkwijze) and its link, on black: the one band that
          stays black on the photo portfolios' grey gradient */}
      <div className="bg-black">
        <VideoProcess />

        <div className="flex justify-center pb-20" data-aos="fade-up">
          <ContactLink>{t('portfolio.videoPage.cta')}</ContactLink>
        </div>
      </div>

      <VideoMonitor />

      <BookingCta />
    </div>
  );
}

export default Video;
