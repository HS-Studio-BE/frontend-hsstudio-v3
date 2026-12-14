import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ContactLink from '../general/contact-link.jsx';
import WashiTape from '../general/washi-tape.jsx';
import { useCascade, cascadeStyle } from '../../lib/use-cascade.js';
import useTallest from '../../lib/use-tallest.js';
import useSteadyHeight from '../../lib/use-steady-height.js';
import eventCoverage from '../../assets/prtf-event/services/event-coverage.jpg';
import conference from '../../assets/prtf-event/services/conference.jpg';
import headshot from '../../assets/prtf-event/services/headshot.jpg';
import teamPhoto from '../../assets/prtf-event/services/team.jpg';
import promo from '../../assets/prtf-event/services/promo.jpg';
import photobooth from '../../assets/prtf-event/services/photobooth.jpg';
import FocusMark from '../general/focus-mark.jsx';
import FrameMark from '../general/frame-mark.jsx';

/**
 * CorporateServices
 * The "what you can book" beat for the event & corporate page. Same
 * content role as the nightlife Services iris strip, but laid out like a
 * printed service index: a numbered list of bold titles on the left and
 * one large framed photo on the right that crossfades (plain fade, no
 * zoom) to the active service. The list cycles on its own every
 * CYCLE_MS; hovering the section pauses it, and hovering/focusing an item
 * selects it and restarts the timer from there. One item is always active
 * so the frame is never empty. Below lg the same thing runs stacked: a
 * crossfading frame (with a progress bar for the cycle) above the index,
 * and a tap selects an item instead of a hover.
 * Reusable for another page: pass `items` ({ title, copy, image }) plus
 * `eyebrow`, `title` and `cta` to replace the corporate content, and
 * `dark` for the dark page background. An item may carry a `shortTitle`,
 * shown instead of its title below lg.
 */
const CYCLE_MS = 4500;

function useCorporateServices(t) {
  return [
    {
      title: t('portfolio.corporateServices.s1Title', 'Event coverage'),
      copy: t(
        'portfolio.corporateServices.s1Copy',
        'Photos of your conference, gala or company event.',
      ),
      image: eventCoverage,
    },
    {
      title: t('portfolio.corporateServices.s2Title', 'Conferences & keynotes'),
      copy: t(
        'portfolio.corporateServices.s2Copy',
        'Photos of speakers, panels and the audience.',
      ),
      image: conference,
    },
    {
      title: t('portfolio.corporateServices.s4Title', 'Team & group photos'),
      copy: t(
        'portfolio.corporateServices.s4Copy',
        'Photos of teams, departments or the whole company.',
      ),
      image: teamPhoto,
    },
    {
      title: t('portfolio.corporateServices.s3Title', 'Headshots & portraits'),
      copy: t(
        'portfolio.corporateServices.s3Copy',
        'Portraits on location for your website, LinkedIn or press kit.',
      ),
      image: headshot,
    },
    {
      title: t('portfolio.corporateServices.s5Title', 'Promotional content'),
      copy: t(
        'portfolio.corporateServices.s5Copy',
        'Photos and short videos for social media.',
      ),
      image: promo,
    },
    {
      title: t('portfolio.corporateServices.s6Title', 'Photobooth'),
      copy: t(
        'portfolio.corporateServices.s6Copy',
        'Rent a professional setup, with or without a photographer.',
      ),
      image: photobooth,
    },
  ];
}

export default function CorporateServices({ items, eyebrow, title, cta, dark = false }) {
  const { t } = useTranslation();
  const corporateServices = useCorporateServices(t);
  const services = items ?? corporateServices;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [register, tallest] = useTallest();
  const [steadyRef, steadyHeight] = useSteadyHeight();

  // Auto-advance. Keyed on activeIndex, so any manual selection restarts
  // the countdown instead of jumping on right after it.
  useEffect(() => {
    if (paused) return undefined;
    const timer = setTimeout(() => {
      setActiveIndex((i) => (i + 1) % services.length);
    }, CYCLE_MS);
    return () => clearTimeout(timer);
  }, [activeIndex, paused, services.length]);

  // The whole index reveals at once, as soon as its first item scrolls into
  // view, with the items cascading in one after the other (instead of each
  // waiting for its own scroll position). Same trigger zone as the site's
  // data-aos observer (see layout.jsx).
  const [firstItemRef, revealed] = useCascade();

  // Title for display: the short one below lg, when the item has one.
  const displayTitle = (s) =>
    s.shortTitle ? (
      <>
        <span className="lg:hidden">{s.shortTitle}</span>
        <span className="hidden lg:inline">{s.title}</span>
      </>
    ) : (
      s.title
    );

  // Crossfading photo for the active service, mounted as a print like the
  // landing tiles and intro photos: dark film-mount frame, washi tape, a
  // slight tilt that straightens on hover, and the title + "01 / 06" counter on
  // the frame's bottom strip instead of over the photo. On a light page
  // it's a print on warm photo paper (like the why-me prints) instead of
  // the dark mount. Shared by the stacked mobile layout and the sticky lg+
  // column (`aspect` differs).
  const printFrame = (aspect, tilt) => (
    <div
      className={`relative rounded-[2px] p-2.5 transition-[rotate] duration-500 ease-out hover:rotate-0 ${tilt} ${
        dark
          ? 'border border-white/10 bg-[#141416] shadow-2xl shadow-black/50'
          : 'paper shadow-[0_6px_14px_-8px_rgba(0,0,0,0.2)] ring-1 ring-black/5'
      }`}
    >
      <WashiTape className="left-1/2 -translate-x-1/2 rotate-2" />

      <div className={`relative overflow-hidden rounded-[1px] bg-neutral-950 ${aspect}`}>
        {services.map((s, i) => (
          <img
            key={s.title}
            src={s.image}
            alt={activeIndex === i ? s.title : ''}
            aria-hidden={activeIndex !== i}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out
              ${activeIndex === i ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
      </div>

      <div className="flex items-baseline justify-between gap-4 px-1 pt-3 pb-0.5">
        <p className={`flex items-center gap-2.5 text-base font-extrabold uppercase leading-none tracking-tight lg:text-lg ${dark ? 'text-white/90' : 'text-neutral-900'}`}>
          <FocusMark />
          {displayTitle(services[activeIndex])}
        </p>
        <span className={`shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] ${dark ? 'text-white/55' : 'text-black/60'}`}>
          {String(activeIndex + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}
        </span>
      </div>
    </div>
  );

  // Time until the next service, restarted on every change; pauses with
  // the cycle. Shown under the frame on both layouts, above the frame's
  // drop shadow (which would otherwise cover it).
  const progressBar = (
    <div className={`relative z-10 mt-2 h-0.5 overflow-hidden rounded-full ${dark ? 'bg-white/10' : 'bg-neutral-200'}`}>
      <div
        key={activeIndex}
        className="h-full gold-bg animate-cycle-progress"
        style={{ animationDuration: `${CYCLE_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }}
      />
    </div>
  );

  return (
    <section className={`py-20 md:py-28 ${dark ? 'text-white' : 'text-neutral-900'}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div
          className="grid gap-6 lg:grid-cols-12 lg:gap-x-14 lg:gap-y-0"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          // Keyboard focus pauses; a tap also focuses an item, but on touch
          // the list should keep cycling from the tapped item.
          onFocus={(e) => e.target.matches(':focus-visible') && setPaused(true)}
          onBlur={() => setPaused(false)}
        >
        {/* Left-aligned header, matching CorporateIntro */}
        <div className="mb-2 lg:col-span-7 lg:mb-14" data-aos="fade-up">
          <p className="mb-4 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em] text-neutral-500">
            <FrameMark />
            <span className="gold-text">
              {eyebrow ?? t('portfolio.corporateServices.eyebrow', 'Services')}
            </span>
            <FrameMark side="right" />
          </p>
          <h2 className="text-4xl md:text-5xl font-black uppercase leading-tight tracking-tight">
            {title ?? t('portfolio.corporateServices.title', 'What do we offer?')}
          </h2>
        </div>

          {/* PREVIEW FRAME — below lg, stacked above the index; fades in
              like the lg+ frame does */}
          <div className="lg:hidden" data-aos="fade-up" data-aos-duration="600">
            {printFrame('aspect-16/10', '-rotate-1')}
            <div className="mt-4">{progressBar}</div>
          </div>

          {/* INDEX */}
          <div className="lg:col-span-7 lg:col-start-1 lg:row-start-2">
          {/* Held at its full height, so a quick switch mid-animation never
              shrinks it (and moves what sits beside it) */}
          <div style={{ minHeight: steadyHeight || undefined }}>
            <div ref={steadyRef}>
              <ol className="space-y-1">
                {services.map((s, i) => {
                  const isActive = activeIndex === i;

                  return (
                    // Reveal via inline style (not className), so the active
                    // item's class changes never touch it.
                    <li key={s.title} ref={i === 0 ? firstItemRef : undefined} style={cascadeStyle(revealed, i)}>
                      <div
                        tabIndex={0}
                        onMouseEnter={() => setActiveIndex(i)}
                        onFocus={() => setActiveIndex(i)}
                        onClick={() => setActiveIndex(i)}
                        className={`cursor-pointer rounded-sm px-4 py-2 outline-none transition-colors duration-300 lg:cursor-default lg:px-6 lg:py-4
                          ${isActive ? (dark ? 'bg-white/5' : 'bg-black/5') : ''}`}
                      >

                        <div className="flex items-baseline gap-5">
                          <span className="w-8 shrink-0 text-sm font-black tabular-nums gold-text">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <h3
                              className={`text-2xl md:text-3xl lg:text-4xl font-black uppercase tracking-tight transition-transform duration-500
                              ${isActive ? 'lg:translate-x-2' : dark ? 'text-white/55' : 'text-neutral-500'}`}
                            >
                              <span className={isActive ? 'gold-text' : ''}>{displayTitle(s)}</span>
                            </h3>

                            {/* Copy — expands for the active item */}
                            <div
                              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out
                              ${isActive ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                            >
                              <p className="overflow-hidden">
                                {/* As tall as the longest copy, so the list keeps its height */}
                                <span className="block" style={{ minHeight: tallest || undefined }}>
                                  <span ref={register(i)} className={`block pt-1.5 max-w-lg leading-relaxed lg:translate-x-2 ${dark ? 'text-white/60' : 'text-neutral-600'} lg:pr-2`}>
                                    {s.copy}
                                  </span>
                                </span>
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* CTA right under the six items, joining their cascade */}
          <div
            className="mt-12 flex justify-center lg:block lg:px-6"
            style={cascadeStyle(revealed, services.length)}
          >
            <ContactLink light={!dark}>
              {cta ?? t('portfolio.corporateCta.services', 'Get a quote')}
            </ContactLink>
          </div>
          </div>

          {/* PREVIEW FRAME — lg+ only, centred beside the whole column of
              title, index and button */}
          <div className="hidden lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:block lg:self-center">
            <div data-aos="fade-left" data-aos-duration="800">
              {printFrame('aspect-4/5', 'rotate-1')}
              <div className="mt-4">{progressBar}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
