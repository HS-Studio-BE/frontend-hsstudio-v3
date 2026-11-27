import { useTranslation } from 'react-i18next';
import WashiTape from '../general/washi-tape.jsx';
import ContactLink from '../general/contact-link.jsx';
import { useCascade, cascadeStyle } from '../../lib/use-cascade.js';

// The three prints, scattered: where each lies, how it's turned, where its
// tape sits.
const PRINTS = [
  { place: 'left-0 top-0 w-[62%] -rotate-3 z-10', tape: 'left-6 -rotate-6' },
  { place: 'right-0 top-[18%] w-[54%] rotate-3 z-20', tape: 'right-8 rotate-6' },
  { place: 'left-[14%] bottom-0 w-[50%] -rotate-1 z-30', tape: 'left-1/2 -translate-x-1/2 rotate-2' },
];

/**
 * EventWhy
 * "Why book me", on the paper: a small pile of prints on the left - photo
 * paper with a wide bottom margin, taped down, scattered and straightening
 * on hover - and the reasons on the right, each under a big gold-outlined
 * number.
 *
 * `images`: three photos - the copy comes from portfolio.eventSections.why.
 */
export default function EventWhy({ images }) {
  const { t } = useTranslation();
  const [ref, revealed] = useCascade();
  const k = (key) => t(`portfolio.eventSections.why.${key}`);

  return (
    <section className="overflow-hidden py-20 text-neutral-900 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-16 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12">
        {/* The pile, centred beside the reasons */}
        <div className="relative mx-auto aspect-square w-full max-w-md lg:col-span-5 lg:max-w-none" data-aos="fade-right" data-aos-duration="800">
          {PRINTS.map(({ place, tape }, i) => (
            <figure
              key={i}
              className={`paper absolute rounded-[2px] p-2.5 pb-9 shadow-[0_14px_30px_-8px_rgba(0,0,0,0.45)] ring-1 ring-black/5 transition-[rotate] duration-500 ease-out hover:rotate-0 ${place}`}
            >
              <WashiTape className={tape} />
              <div className="aspect-4/3 overflow-hidden bg-neutral-200">
                <img src={images[i]} alt="" loading="lazy" className="h-full w-full object-cover" />
              </div>
              <figcaption aria-hidden="true" className="absolute right-3 bottom-3 left-3 flex justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-neutral-500">
                <span>HS — Studio</span>
                <span>Nº 0{i + 1}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* The reasons */}
        <div className="lg:col-span-7">
          <div data-aos="fade-up">
            <p className="mb-4 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
              <span className="h-px w-10 gold-bg" />
              <span className="gold-text">{k('eyebrow')}</span>
            </p>
            <h2 className="text-4xl font-black uppercase leading-tight tracking-tight md:text-5xl">{k('title')}</h2>
          </div>

          <ul ref={ref} className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n, i) => (
              <li key={n} style={cascadeStyle(revealed, i)}>
                {/* Outlined in gold. The 4's strokes cross inside the glyph,
                    and a plain text-stroke draws those crossings too; so the
                    stroke is drawn twice as thick and the number laid over it
                    again in the paper's colour, leaving only the outer half. */}
                <span aria-hidden="true" className="relative block w-fit text-6xl font-black leading-none tracking-tight">
                  <span className="text-transparent" style={{ WebkitTextStroke: '3px #c9a227' }}>
                    {String(n).padStart(2, '0')}
                  </span>
                  <span className="absolute inset-0 text-[#faf8f4]">{String(n).padStart(2, '0')}</span>
                </span>
                <h3 className="mt-3 text-lg font-black uppercase tracking-tight">{k(`s${n}Title`)}</h3>
                <p className="mt-1.5 leading-relaxed text-neutral-600">{k(`s${n}Copy`)}</p>
              </li>
            ))}
          </ul>

          <div className="mt-12" style={cascadeStyle(revealed, 4)}>
            <ContactLink light>{k('cta')}</ContactLink>
          </div>
        </div>
      </div>
    </section>
  );
}
