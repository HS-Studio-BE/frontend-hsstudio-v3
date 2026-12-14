import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { BlueprintGrid, BrowserFrame, PhoneFrame, Ruler, WireframePage } from './blueprint.jsx';
import FrameMark from '../general/frame-mark.jsx';

/**
 * DesignHero
 * The drafting table: blueprint grid, rulers along the top and left edge,
 * and a browser + phone drawn as wireframes, with redline annotations
 * typed beside them (the design-side twin of the prints' "Nº · mm").
 * Copy left, drawing right; the drawing stacks under the copy on mobile.
 */
export default function DesignHero() {
  const { t } = useTranslation();
  const { lang } = useParams();

  const note = 'absolute hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-gold-200/70 sm:flex';

  return (
    <section data-nav-hero className="relative overflow-hidden bg-[#0b0b0d] pt-32 pb-20 text-white md:min-h-screen md:pt-36">
      <BlueprintGrid />
      <Ruler className="absolute inset-x-6 top-24 md:inset-x-10" marks={['0', '360', '720', '1080', '1440']} />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="hero-reveal mb-5 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
            <FrameMark />
            <span className="gold-text">{t('portfolio.designPage.hero.eyebrow')}</span>
            <FrameMark side="right" />
          </p>
          <h1
            className="hero-reveal text-5xl font-black uppercase leading-[0.9] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl"
            style={{ animationDelay: '100ms' }}
          >
            <span className="sr-only">{t('seo.designWeb.h1')}: </span>
            {t('portfolio.designPage.hero.headline1')}
            <br />
            <span className="gold-text">{t('portfolio.designPage.hero.headline2')}</span>
          </h1>
          <p className="hero-reveal mt-6 max-w-lg leading-relaxed text-white/60 md:text-lg" style={{ animationDelay: '200ms' }}>
            {t('portfolio.designPage.hero.body')}
          </p>
          <div className="hero-reveal mt-8 flex flex-wrap items-center gap-4" style={{ animationDelay: '300ms' }}>
            <a
              href="#design-services"
              className="rounded-full border border-white/40 px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition duration-300 hover:border-white hover:bg-white/10"
            >
              {t('portfolio.designPage.hero.cta1')}
            </a>
            <Link
              to={`/${lang}/contact`}
              className="rounded-full border border-white/40 px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition duration-300 hover:border-white hover:bg-white/10"
            >
              {t('portfolio.designPage.hero.cta2')}
            </Link>
          </div>
        </div>

        {/* The drawing */}
        <div className="hero-reveal relative mx-auto w-full max-w-xl lg:col-span-6" style={{ animationDelay: '250ms' }}>
          <div className="relative pb-10 pr-8 sm:pr-14">
            <BrowserFrame url="hsstudio.be" className="-rotate-1">
              <WireframePage />
            </BrowserFrame>
            <PhoneFrame className="absolute -bottom-2 right-0 w-28 rotate-2 sm:w-36" />

            {/* Redline annotations */}
            <span className={`${note} -top-8 left-0`}>
              <span className="h-px w-6 bg-gold-300/60" />
              H1 · 96px · Black
            </span>
            <span className={`${note} -bottom-8 left-0`}>
              <span className="h-2.5 w-2.5 rounded-full gold-bg" />
              Gold #FBB81F
            </span>
            <span className={`${note} -bottom-8 right-0`}>
              390 × 844
              <span className="h-px w-6 bg-gold-300/60" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
