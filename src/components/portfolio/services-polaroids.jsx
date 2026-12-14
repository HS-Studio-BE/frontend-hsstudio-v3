import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';

import SectionHeader from '../general/section-header.jsx';
import ContactLink from '../general/contact-link.jsx';
import WashiTape from '../general/washi-tape.jsx';
import eventCoverageImg from '../../assets/prtf-night/services/event-coverage.jpg';
import portraitImg from '../../assets/prtf-night/services/artist-portraits.jpg';
import promoImg from '../../assets/prtf-night/services/promo.jpg';
import photoboothImg from '../../assets/prtf-night/services/photobooth.jpg';

/**
 * ServicesPolaroids
 * The iris strip (ServicesStrip) as polaroids: the same row of cards at a
 * fixed height, where hovering (or focusing, or tapping) one opens it and
 * it takes width from its neighbours, but each card is a taped-down dark
 * polaroid: dark paper all round, the photo in it, and the service's
 * number and name written in the bottom margin.
 *
 * At rest each photo is stopped down (grey, dark), with a "+" hint.
 * Opening a card lifts its polaroid a little, the photo comes up in full
 * colour and the service's copy fades in over it. The cards squeezed
 * narrow keep only their number in the margin and run their name up the
 * photo instead.
 *
 * Below sm the same idea runs vertically: the polaroids stack in a column
 * and the open one takes height from the others.
 *
 * Used for the nightlife services (NightServicesPolaroids). A service can
 * also hold a clip instead of a photo ({ video, start }): paused at rest,
 * playing (muted, looping) with a REC light while its card is open.
 */

/** A clip as a polaroid's photo: paused, playing while `playing`. */
function PolaroidClip({ src, start, playing, label, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (playing) video.play().catch(() => {});
    else video.pause();
  }, [playing]);

  return (
    <video
      ref={ref}
      src={`${src}#t=${start}`}
      className={className}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label}
    />
  );
}

/** The strip of polaroids. `services`: [{ title, copy, image } or { title, copy, video, start }]. */
export function PolaroidIris({ services }) {
  const [activeIndex, setActiveIndex] = useState(null);
  // Pointer type of the last press, so a mouse click doesn't toggle off the
  // card its hover just opened (touch also fires emulated mouse events).
  const lastPointer = useRef('mouse');

  const open = (index) => setActiveIndex(index);
  const close = (index) => setActiveIndex((current) => (current === index ? null : current));
  const tap = (index) => {
    if (lastPointer.current === 'mouse') return;
    setActiveIndex((current) => (current === index ? null : index));
  };

  return (
    <>
      {/* Only the layout: the row's own width never changes, only how
          flex-grow shares it out (driven by activeIndex) */}
      <style>{`
        .polaroid-strip {
          display: flex;
          flex-direction: column;
          gap: 14px;
          height: 680px;
        }
        @media (min-width: 640px) {
          .polaroid-strip {
            flex-direction: row;
            gap: 12px;
            height: 470px;
          }
        }
        .polaroid-strip .polaroid-card {
          position: relative;
          min-height: 84px;
          transition: flex-grow 1.8s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @media (min-width: 640px) {
          .polaroid-strip .polaroid-card {
            min-height: 0;
            min-width: 84px;
          }
        }
      `}</style>

      <div className="polaroid-strip pt-3">
        {services.map((s, index) => {
          const isActive = activeIndex === index;
          // Squeezed narrow by another open card
          const squeezed = activeIndex !== null && !isActive;
          const media = `absolute inset-0 h-full w-full object-cover object-center transition-[filter,scale] duration-1800 ease-in-out ${
            isActive ? 'grayscale-0 brightness-100 saturate-100' : 'grayscale brightness-[0.45] saturate-50'
          }`;

          return (
            <div
              key={s.title}
              className={`polaroid-card ${isActive ? 'z-20' : 'z-0'}`}
              style={{ flexGrow: activeIndex === null ? 1 : isActive ? 4 : 0.5 }}
              tabIndex={0}
              role="button"
              aria-label={s.title}
              aria-expanded={isActive}
              onPointerDown={(e) => {
                lastPointer.current = e.pointerType;
              }}
              onPointerEnter={(e) => e.pointerType === 'mouse' && open(index)}
              onPointerLeave={(e) => e.pointerType === 'mouse' && close(index)}
              onClick={() => tap(index)}
              // Keyboard focus only: a tap also focuses the card, which would
              // open it just before the tap's click toggles it shut.
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && open(index)}
              onBlur={() => close(index)}
            >
              {/* The polaroid: dark paper, the photo, the written margin */}
              <figure
                className={`absolute inset-0 flex flex-col bg-neutral-900 p-2 pb-0 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.95)] ring-1 ring-white/10 transition-[scale] duration-1200 ease-out sm:p-2.5 sm:pb-0 ${
                  isActive ? 'scale-[1.02]' : ''
                }`}
              >
                <WashiTape className="left-1/2 -translate-x-1/2" />

                <div className="relative min-h-0 flex-1 overflow-hidden bg-black">
                  {s.video ? (
                    <PolaroidClip src={s.video} start={s.start} playing={isActive} label={s.title} className={media} />
                  ) : (
                    <img src={s.image} alt={s.title} className={media} />
                  )}

                  {/* "Open me" hint on closed cards, lighting up in turn */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-2.5 right-2.5 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-white/30 text-white/70 transition-opacity duration-500 ${
                      isActive ? 'opacity-0' : 'animate-plus-turn'
                    }`}
                    style={{ animationDuration: `${services.length * 1.5 + 3}s`, animationDelay: `${index * 1.5}s` }}
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>

                  {/* The REC light, while a clip plays */}
                  {s.video ? (
                    <span
                      aria-hidden="true"
                      className={`absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5 rounded-full bg-black/50 px-2 py-1 font-mono text-[9px] font-bold tracking-[0.2em] text-white transition-opacity duration-300 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
                      REC
                    </span>
                  ) : null}

                  {/* Squeezed: the name runs up the photo */}
                  <div
                    className={`absolute inset-0 z-10 hidden items-center justify-center transition-opacity duration-800 sm:flex ${
                      squeezed ? 'opacity-100 delay-600' : 'opacity-0'
                    }`}
                  >
                    <h3 className="whitespace-nowrap text-lg font-black uppercase tracking-tight text-white [writing-mode:vertical-rl] rotate-180">
                      {s.title}
                    </h3>
                  </div>

                  {/* Open: the copy over the photo, on a shade. Fixed width,
                      so it doesn't reflow while the card's width animates */}
                  <div
                    className={`absolute inset-x-0 bottom-0 z-20 h-1/2 bg-linear-to-t from-black/90 via-black/50 to-transparent transition-opacity duration-1600 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <div
                    className={`absolute inset-x-0 bottom-0 z-20 p-4 transition-opacity duration-900 sm:p-5 ${
                      isActive ? 'opacity-100 delay-500' : 'opacity-0'
                    }`}
                  >
                    <p className="text-sm leading-relaxed text-white/85 sm:w-100 sm:text-base">{s.copy}</p>
                  </div>
                </div>

                {/* The margin: number and name, written on the paper (only
                    the number while squeezed) */}
                <figcaption className="flex h-12 shrink-0 items-center gap-2.5 overflow-hidden px-1.5 sm:h-16">
                  <span className="font-mono text-xs font-bold gold-text">{String(index + 1).padStart(2, '0')}</span>
                  <span
                    className={`truncate font-black uppercase tracking-tight text-white transition-[opacity,font-size] duration-1000 ${
                      isActive ? 'text-lg sm:text-2xl' : 'text-sm sm:text-base'
                    } ${squeezed ? 'sm:opacity-0' : 'opacity-100'}`}
                  >
                    {s.title}
                  </span>
                </figcaption>
              </figure>
            </div>
          );
        })}
      </div>
    </>
  );
}

/** The section: header, the strip and an optional contact link. */
export function ServicesPolaroids({ label, title, cta, services }) {
  return (
    <section className="relative overflow-hidden py-20 text-white md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader dark label={label} title={title} />
        <div data-aos="fade-up" data-aos-duration="500">
          <PolaroidIris services={services} />
          {cta ? (
            <div className="mt-12 flex justify-center">
              <ContactLink>{cta}</ContactLink>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

const NIGHT_IMAGES = [eventCoverageImg, portraitImg, promoImg, photoboothImg];

/** The nightlife services (the iris strip's photos and copy) as polaroids. */
export function NightServicesPolaroids() {
  const { t } = useTranslation();
  const base = 'portfolio.services.night';
  return (
    <ServicesPolaroids
      label={t('portfolio.services.eyebrow')}
      title={t(`${base}.title`)}
      cta={t(`${base}.cta`)}
      services={NIGHT_IMAGES.map((image, i) => ({
        title: t(`${base}.s${i + 1}Title`),
        copy: t(`${base}.s${i + 1}Copy`),
        image,
      }))}
    />
  );
}
