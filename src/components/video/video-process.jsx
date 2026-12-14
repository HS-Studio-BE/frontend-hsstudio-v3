import { useTranslation } from 'react-i18next';
import FrameMark from '../general/frame-mark.jsx';

const STEPS = ['s1', 's2', 's3', 's4'];

/**
 * VideoProcess
 * "From shoot day to export" as markers on a track: a line with a gold
 * marker per step, each step numbered in the same typed mono as the
 * timecodes. Horizontal from md, a vertical track below it.
 */
export default function VideoProcess() {
  const { t } = useTranslation();

  return (
    <section className="py-20 text-white md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-12" data-aos="fade-up">
          <p className="mb-4 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
            <FrameMark />
            <span className="gold-text">{t('portfolio.videoPage.process.eyebrow')}</span>
            <FrameMark side="right" />
          </p>
          <h2 className="text-4xl font-black uppercase leading-tight tracking-tight md:text-5xl">
            {t('portfolio.videoPage.process.title')}
          </h2>
        </div>

        <ol className="relative grid gap-10 border-l border-white/15 pl-8 md:grid-cols-4 md:gap-8 md:border-l-0 md:border-t md:pl-0 md:pt-10">
          {STEPS.map((key, i) => (
            <li key={key} className="relative" data-aos="fade-up" data-aos-delay={i * 100}>
              <span
                aria-hidden="true"
                className="absolute -left-[37px] top-1 h-2.5 w-2.5 rounded-full gold-bg shadow-[0_0_10px_2px_rgba(251,184,31,0.45)] md:-top-[45px] md:left-0"
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
                Marker 0{i + 1}
              </span>
              <h3 className="mt-2 text-xl font-black uppercase tracking-tight">
                {t(`portfolio.videoPage.process.${key}Title`)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                {t(`portfolio.videoPage.process.${key}Copy`)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
