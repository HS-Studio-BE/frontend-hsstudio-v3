import { useTranslation } from 'react-i18next';

import { Play } from 'lucide-react';

import { BlueprintGrid, BrowserFrame, WireframePage } from './blueprint.jsx';
import FocusMark from '../general/focus-mark.jsx';
import FrameMark from '../general/frame-mark.jsx';

const SERVICES = [
  { key: 's1', mockup: 'web', spec: '1920 × 1080' },
  { key: 's2', mockup: 'brand', spec: 'SVG · RGB · CMYK' },
  { key: 's3', mockup: 'social', spec: '4:5 · 9:16' },
  { key: 's4', mockup: 'print', spec: 'A5 · A3 · 85 × 55 mm' },
];

/**
 * DesignServices
 * "What I build" as a spec sheet: four tall plates side by side, each a
 * small drawing of the deliverable on blueprint grid with crop marks in the
 * corners, the title and a typed spec underneath. The drawing lifts
 * slightly on hover.
 */
export default function DesignServices() {
  const { t } = useTranslation();

  return (
    <section id="design-services" className="py-20 text-white md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 lg:mb-14" data-aos="fade-up">
          <p className="mb-4 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
            <FrameMark />
            <span className="gold-text">{t('portfolio.designPage.services.eyebrow')}</span>
            <FrameMark side="right" />
          </p>
          <h2 className="text-4xl font-black uppercase leading-tight tracking-tight md:text-5xl">
            {t('portfolio.designPage.services.title')}
          </h2>
        </div>

        <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s, i) => (
            <article key={s.key} className="group flex flex-col" data-aos="fade-up" data-aos-delay={i * 80}>
              <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-[2px] border border-white/10 bg-[#0b0b0d] sm:h-auto sm:aspect-3/4">
                <BlueprintGrid />
                <CropMarks />
                <div className="relative w-full transition-transform duration-500 ease-out group-hover:-translate-y-1.5">
                  <Mockup kind={s.mockup} />
                </div>
              </div>
              <span aria-hidden="true" className="mt-4 px-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
                Spec 0{i + 1}
              </span>
              <h3 className="mt-1.5 flex items-start gap-2.5 px-1 text-lg font-black uppercase leading-tight tracking-tight">
                <FocusMark className="mt-[0.22em]" />
                {t(`portfolio.designPage.services.${s.key}Title`)}
              </h3>
              <p className="mt-2 px-1 text-sm leading-relaxed text-white/60">
                {t(`portfolio.designPage.services.${s.key}Copy`)}
              </p>
              <p aria-hidden="true" className="mt-auto px-1 pt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-gold-200/50">
                {s.spec}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CropMarks() {
  const mark = 'absolute h-3 w-3 border-gold-300/50';
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-3">
      <span className={`${mark} left-0 top-0 border-l border-t`} />
      <span className={`${mark} right-0 top-0 border-r border-t`} />
      <span className={`${mark} bottom-0 left-0 border-b border-l`} />
      <span className={`${mark} bottom-0 right-0 border-b border-r`} />
    </span>
  );
}

function Mockup({ kind }) {
  if (kind === 'web') {
    return (
      <BrowserFrame url="jouwsite.be" className="mx-auto w-[70%] max-w-72">
        <WireframePage dense />
      </BrowserFrame>
    );
  }

  if (kind === 'brand') {
    return (
      <div className="mx-auto w-fit text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-gold-300 text-xl font-black gold-text">
          HS
        </div>
        <div className="mt-5 flex justify-center gap-2">
          <span className="h-8 w-8 rounded-full gold-bg" />
          <span className="h-8 w-8 rounded-full bg-white" />
          <span className="h-8 w-8 rounded-full border border-white/20 bg-[#141416]" />
          <span className="h-8 w-8 rounded-full bg-white/40" />
        </div>
        <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.3em] text-white/50">Aa Bb Cc 123</div>
      </div>
    );
  }

  if (kind === 'social') {
    // A 4:5 post next to a 9:16 story/reel
    return (
      <div className="mx-auto flex w-fit items-end gap-3">
        <div className="aspect-4/5 w-24 rounded-[2px] border border-white/10 bg-[#141416] p-1.5">
          <div className="h-3/5 rounded-[1px] bg-white/10" />
          <div className="mt-1.5 h-1.5 w-3/4 rounded-full bg-white/60" />
          <div className="mt-1 h-1 w-1/2 rounded-full bg-white/15" />
        </div>
        <div className="relative aspect-9/16 w-20 -translate-y-3 overflow-hidden rounded-md border border-white/15 bg-[#141416]">
          <div className="absolute inset-0 gold-bg opacity-40" />
          <div className="absolute inset-x-1.5 top-1.5 flex gap-0.5">
            <span className="h-0.5 flex-1 rounded-full bg-white/80" />
            <span className="h-0.5 flex-1 rounded-full bg-white/30" />
            <span className="h-0.5 flex-1 rounded-full bg-white/30" />
          </div>
          <span className="absolute inset-0 m-auto flex h-7 w-7 items-center justify-center rounded-full bg-black/50">
            <Play className="ml-0.5 h-3 w-3 fill-white text-white" />
          </span>
          <div className="absolute inset-x-1.5 bottom-2 h-1 w-2/3 rounded-full bg-white/70" />
        </div>
      </div>
    );
  }

  // Print: a poster with its bleed line, a business card leaning on it
  return (
    <div className="relative mx-auto w-fit">
      <div className="relative aspect-[1/1.414] w-28 rounded-[1px] bg-[#f3efe6] p-2 shadow-xl shadow-black/50">
        <span className="pointer-events-none absolute inset-1 border border-dashed border-red-500/40" />
        <div className="h-1/2 rounded-[1px] gold-bg opacity-70" />
        <div className="mt-2 h-2 w-4/5 rounded-full bg-black/70" />
        <div className="mt-1 h-1 w-3/5 rounded-full bg-black/25" />
        <div className="mt-1 h-1 w-2/3 rounded-full bg-black/25" />
      </div>
      <div className="absolute -bottom-4 -right-12 flex aspect-[85/55] w-24 rotate-6 flex-col justify-between rounded-[2px] bg-[#141416] p-2 shadow-xl shadow-black/60 ring-1 ring-white/10">
        <span className="h-3 w-3 rounded-full border border-gold-300" />
        <div>
          <div className="h-1 w-3/4 rounded-full bg-white/70" />
          <div className="mt-0.5 h-0.5 w-1/2 rounded-full bg-white/25" />
        </div>
      </div>
    </div>
  );
}
