import { useTranslation } from 'react-i18next';
import { cascadeStyle } from '../../lib/use-cascade.js';

// Shown in the event and nightlife intros and on the about page.
const STATS = [
  { value: '350k', key: 'photos', fallback: 'Photos' },
  { value: '400', key: 'events', fallback: 'Events' },
  { value: '6', key: 'years', fallback: 'Years of experience' },
  { value: '55', key: 'clients', fallback: 'Happy clients' },
];

/**
 * IntroStats
 * Ruled row of big tabular figures, shared by the corporate and nightlife
 * intros (and the about page). `dark` switches the label color for the
 * nightlife page's dark background; `className` sets the spacing above it.
 * `compact`: a smaller row of three (no "happy clients") that sits inside
 * a portfolio intro's copy column, under the description. There it takes
 * part in the intro's cascade: pass `revealed` and the step of the first
 * stat (`cascadeFrom`); each following stat is one step later.
 */
// `wide` (compact only, used on the about page): from lg the row adds the
// fourth stat back, since the copy column has room, and spreads the four
// across the column's full width (first at the left edge, last at the right).
export default function IntroStats({ dark = false, compact = false, wide = false, className = 'mt-26', revealed, cascadeFrom }) {
  const { t } = useTranslation();
  const stats = compact && !wide ? STATS.filter((s) => s.key !== 'clients') : STATS;

  return (
    <dl
      className={`${className} grid ${
        compact
          ? `grid-cols-3 gap-x-6 ${wide ? 'lg:flex lg:justify-between' : ''}`
          : 'grid-cols-2 gap-x-8 gap-y-8 lg:flex lg:justify-between'
      }`}
      {...(compact ? {} : { 'data-aos': 'fade-up' })}
    >
      {stats.map((s, i) => {
        const label = t(`portfolio.introStats.${s.key}`, s.fallback);

        return (
          <div
            key={s.key}
            className={
              compact
                ? `text-center ${wide ? 'lg:text-left' : ''} ${wide && s.key === 'clients' ? 'hidden lg:block' : ''}`
                : 'py-4 text-center lg:text-left'
            }
            style={cascadeFrom === undefined ? undefined : cascadeStyle(revealed, cascadeFrom + i)}
          >
            <dt className="sr-only">{label}</dt>
            <dd>
              <span
                className={`font-black tabular-nums tracking-tight ${
                  compact ? 'text-3xl md:text-4xl' : 'text-5xl md:text-6xl'
                }`}
              >
                {s.value}
                <span className="gold-text">+</span>
              </span>
              <span
                className={`block font-black uppercase ${
                  compact ? 'mt-1 text-[10px] tracking-[0.15em]' : 'mt-2 text-xs tracking-[0.2em]'
                } ${
                  dark ? 'text-white/50' : 'text-neutral-500'
                }`}
              >
                {label}
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
