import { useTranslation } from 'react-i18next';
import scout from '../../assets/prtf-night/process/scout.jpg';
import doors from '../../assets/prtf-night/process/doors.jpg';
import peak from '../../assets/prtf-night/process/peak.jpg';
import afterglow from '../../assets/prtf-night/process/afterglow.jpg';
import delivery from '../../assets/prtf-night/process/delivery.jpg';
import sportRecon from '../../assets/prtf-sport/sized/prtf-sport-7.jpg';
import sportKickoff from '../../assets/prtf-sport/sized/prtf-sport-6.jpg';
import sportHalftime from '../../assets/prtf-sport/sized/prtf-sport-10.jpg';
import sportFulltime from '../../assets/prtf-sport/sized/prtf-sport-14.jpg';
import sportDelivery from '../../assets/prtf-sport/sized/prtf-sport-18.jpg';
import SectionHeader from '../general/section-header.jsx';
import ContactLink from '../general/contact-link.jsx';

// The clock times and photos per portfolio; the copy lives in the locale
// files under portfolio.process.<prtf>.s<n>Title / s<n>Copy.
const TIMELINES = {
  night: [
    { time: '22:00', image: scout },
    { time: '23:30', image: doors },
    { time: '01:00', image: peak },
    { time: '03:00', image: afterglow },
    { time: '48H', image: delivery },
  ],
  sport: [
    { time: '-01:00', image: sportRecon },
    { time: '00:00', image: sportKickoff },
    { time: '45:00', image: sportHalftime },
    { time: '90:00', image: sportFulltime },
    { time: '48H', image: sportDelivery },
  ],
};

/**
 * Process
 * The "how" beat. Signature element: a "timecode" timeline using the
 * actual clock times of a shoot (a club night, or a match), instead of
 * generic 01/02/03 step markers.
 * Mobile/tablet: vertical timeline, image left, copy right.
 * Desktop (md+): horizontal timeline, image above, copy below.
 * The header animates in on its own; `animateTimeline` adds one fade-in
 * for the whole timeline (all steps at once), otherwise it shows at once.
 */
export default function Process({ prtf = 'night', animateTimeline = false }) {
  const { t } = useTranslation();
  const base = `portfolio.process.${prtf}`;

  // One reveal for the whole timeline block, not one per step.
  const timelineAos = animateTimeline ? { 'data-aos': 'fade-up', 'data-aos-duration': '700' } : {};

  const steps = TIMELINES[prtf].map((step, i) => ({
    ...step,
    title: t(`${base}.s${i + 1}Title`),
    copy: t(`${base}.s${i + 1}Copy`),
  }));

  return (
    <section className="relative overflow-hidden text-white py-20 md:py-28">
      <div className="mx-auto">
        <SectionHeader title={t(`${base}.title`)} label={t('portfolio.process.eyebrow')} dark />

        {/* ---------- MOBILE / TABLET: vertical timeline ---------- */}
        <div className="md:hidden relative px-4" {...timelineAos}>
          {steps.map((step, i) => (
            <div key={step.time}>
              <div className="group relative grid grid-cols-[110px_1fr] gap-5">
                <div className="overflow-hidden rounded">
                  <img
                    src={step.image}
                    alt={step.title}
                    loading="lazy"
                    className="aspect-4/3 w-full rounded object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                  />
                </div>

                {/* The gap to the next step sits inside this column, so its
                    left border runs on as one unbroken line. */}
                <div className={`relative border-l border-white/15 pl-6 ${i < steps.length - 1 ? 'pb-8' : ''}`}>
                  <div className="absolute -left-3 top-0 flex h-6 w-6 items-center justify-center rounded-full border border-gold-300 bg-neutral-950">
                    <div className="h-1.5 w-1.5 rounded-full gold-bg" />
                  </div>

                  {/* Title and time on one line */}
                  <div className="flex flex-wrap items-baseline gap-x-3">
                    <h3 className="text-xl font-black uppercase tracking-tight">{step.title}</h3>
                    <span className="font-mono text-sm tracking-widest gold-text">{step.time}</span>
                  </div>
                  <p className="mt-2 max-w-lg leading-relaxed text-white/60">{step.copy}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ---------- DESKTOP: horizontal timeline ---------- */}
        <div className="hidden md:block relative overflow-x-hidden" {...timelineAos}>
          <div
            className="mx-auto grid w-11/12 lg:w-2/3"
            style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
          >
            {/* Full-bleed connecting line - 150% of this (2/3-wide) grid
                lands on the outer div's own full width. */}
            <div
              className="bg-white/15"
              style={{
                gridColumn: '1 / -1',
                gridRow: 2,
                alignSelf: 'center',
                height: '1px',
                position: 'relative',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '150%',
              }}
            />

            {steps.map((step, i) => (
              // display:contents lets these three cells act as direct grid
              // children while sharing one hover group.
              <div key={step.time} style={{ display: 'contents' }} className="group">
                <div style={{ gridColumn: i + 1, gridRow: 1 }}>
                  <div className="px-2 lg:px-3">
                    <div className="rounded transition-shadow duration-300 group-hover:shadow-[0_25px_70px_-20px_rgba(251,184,31,0.55)]">
                      <div className="aspect-4/3 w-full overflow-hidden rounded transition-transform duration-300 ease-out group-hover:scale-[1.03]">
                        <img
                          src={step.image}
                          alt={step.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-center py-6" style={{ gridColumn: i + 1, gridRow: 2 }}>
                  <div>
                    <div className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full border border-gold-300 bg-neutral-950 transition-all duration-300 group-hover:scale-125 group-hover:shadow-[0_0_12px_rgba(251,184,31,0.6)]">
                      <div className="h-1.5 w-1.5 rounded-full gold-bg transition-transform duration-300 group-hover:scale-150" />
                    </div>
                  </div>
                </div>

                <div style={{ gridColumn: i + 1, gridRow: 3 }}>
                  <div className="px-1 text-center lg:px-3">
                    <span className="font-mono text-xs tracking-widest gold-text">{step.time}</span>
                    <h3 className="mt-1 text-base font-black uppercase tracking-tight text-white/80 transition-colors duration-300 group-hover:text-white lg:text-lg">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/60 transition-colors duration-300 group-hover:text-white/80">
                      {step.copy}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex justify-center">
          <ContactLink>{t(`${base}.cta`)}</ContactLink>
        </div>
      </div>
    </section>
  );
}
