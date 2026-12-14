import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import WashiTape from '../general/washi-tape.jsx';
import ContactLink from '../general/contact-link.jsx';
import { useCascade, cascadeStyle } from '../../lib/use-cascade.js';
import useTallest from '../../lib/use-tallest.js';
import useSteadyHeight from '../../lib/use-steady-height.js';
import FocusMark from '../general/focus-mark.jsx';
import FrameMark from '../general/frame-mark.jsx';

// The three prints, scattered: where each lies, how it's turned, where its
// tape sits, and the focal length it was shot at.
const PRINTS = [
  { place: 'left-0 top-0 w-[62%] -rotate-3 z-10', tape: 'left-6 -rotate-6', mm: 16 },
  { place: 'right-0 top-[18%] w-[54%] rotate-3 z-20', tape: 'right-8 rotate-6', mm: 85 },
  { place: 'left-[14%] bottom-0 w-[50%] -rotate-1 z-30', tape: 'left-1/2 -translate-x-1/2 rotate-2', mm: 35 },
];

// How long each reason stays open before the next (as the services' cycle)
const CYCLE_MS = 4500;

/**
 * EventWhy
 * "Why book me", on the paper: a small pile of prints on the left - photo
 * paper with a wide bottom margin, taped down, scattered and straightening
 * on hover - and the reasons on the right, as an index like the services
 * section's.
 *
 * `images`: three photos - the copy comes from portfolio.eventSections.why.
 */
export default function EventWhy({ images }) {
  const { t } = useTranslation();
  const [ref, revealed] = useCascade();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [register, tallest] = useTallest();
  const [steadyRef, steadyHeight] = useSteadyHeight();

  // Moves on to the next reason on its own, like the services index;
  // hovering the list pauses it, and choosing one restarts the countdown.
  useEffect(() => {
    if (paused) return undefined;
    const timer = setTimeout(() => setActive((i) => (i + 1) % 4), CYCLE_MS);
    return () => clearTimeout(timer);
  }, [active, paused]);
  const k = (key) => t(`portfolio.eventSections.why.${key}`);

  return (
    <section className="overflow-hidden py-20 text-neutral-900 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-16 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12">
        {/* The pile, centred beside the reasons */}
        <div className="relative mx-auto aspect-square w-full max-w-md lg:col-span-5 lg:max-w-none" data-aos="fade-right" data-aos-duration="800">
          {PRINTS.map(({ place, tape, mm }, i) => (
            <figure
              key={i}
              className={`paper absolute rounded-[2px] p-2.5 pb-9 shadow-[0_14px_30px_-8px_rgba(0,0,0,0.45)] ring-1 ring-black/5 transition-[rotate] duration-500 ease-out hover:rotate-0 ${place}`}
            >
              <WashiTape className={tape} />
              <div className="aspect-4/3 overflow-hidden bg-neutral-200">
                <img src={images[i]} alt="" loading="lazy" className="h-full w-full object-cover" />
              </div>
              {/* The focal length each was shot at, on the right of the bottom margin */}
              <figcaption aria-hidden="true" className="absolute right-3 bottom-3 left-3 flex justify-end font-mono text-[9px] uppercase tracking-[0.2em] text-neutral-500">
                <span>{mm}mm</span>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* The reasons */}
        <div className="lg:col-span-7">
          <div data-aos="fade-up">
            <p className="mb-4 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
              <FrameMark />
              <span className="gold-text">{k('eyebrow')}</span>
              <FrameMark side="right" />
            </p>
            <h2 className="text-4xl font-black uppercase leading-tight tracking-tight md:text-5xl">{k('title')}</h2>
          </div>

          {/* An index like the services': big titles, each behind the focus
              point. One reason is open at a time, moving on by itself every
              CYCLE_MS (with a bar counting down); hovering, focusing or
              tapping another opens it instead, lit up with its title in gold. */}
          {/* Held at its full height, so a quick switch mid-animation never
              shrinks it (and moves what sits beside it) */}
          <div style={{ minHeight: steadyHeight || undefined }}>
            <div ref={steadyRef}>
              <ul
                ref={ref}
                className="-mx-4 mt-8 space-y-1 lg:-mx-6"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                // Keyboard focus pauses; a tap focuses too, but on touch it
                // should keep cycling from the tapped reason.
                onFocus={(e) => e.target.matches(':focus-visible') && setPaused(true)}
                onBlur={() => setPaused(false)}
              >
                {[1, 2, 3, 4].map((n, i) => {
                  const isActive = active === i;
                  return (
                    <li key={n} style={cascadeStyle(revealed, i)}>
                      <div
                        tabIndex={0}
                        onMouseEnter={() => setActive(i)}
                        onFocus={() => setActive(i)}
                        onClick={() => setActive(i)}
                        className={`cursor-pointer rounded-sm px-4 py-3 outline-none transition-colors duration-300 lg:cursor-default lg:px-6 lg:py-4 ${
                          isActive ? 'bg-black/5' : ''
                        }`}
                      >
                        <h3 className="flex items-center gap-5 text-2xl font-black uppercase tracking-tight md:text-3xl">
                          {/* In a column as wide as the services index numbers, so the titles line up the same */}
                          <span className="flex w-8 shrink-0"><FocusMark className="h-4! w-4!" /></span>
                          <span className={`transition-transform duration-500 ${isActive ? 'gold-text lg:translate-x-2' : 'text-neutral-500'}`}>
                            {k(`s${n}Title`)}
                          </span>
                        </h3>
                        {/* The copy opens for the active reason */}
                        <div
                          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
                            isActive ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                          }`}
                        >
                          <p className="overflow-hidden">
                            {/* As tall as the longest reason, so the list keeps its height */}
                            <span className="block" style={{ minHeight: tallest || undefined }}>
                              <span ref={register(i)} className="block max-w-lg pt-1.5 pl-13 leading-relaxed text-neutral-600 lg:translate-x-2">
                                {k(`s${n}Copy`)}
                              </span>
                            </span>
                            {/* Time until the next reason */}
                            <span className="mt-3 ml-13 block h-0.5 max-w-lg overflow-hidden rounded-full bg-black/10 lg:translate-x-2">
                              {isActive ? (
                                <span
                                  key={active}
                                  className="block h-full gold-bg animate-cycle-progress"
                                  style={{ animationDuration: `${CYCLE_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                                />
                              ) : null}
                            </span>
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="mt-10" style={cascadeStyle(revealed, 4)}>
            <ContactLink light>{k('cta')}</ContactLink>
          </div>
        </div>
      </div>
    </section>
  );
}
