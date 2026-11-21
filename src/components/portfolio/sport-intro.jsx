import { useTranslation } from 'react-i18next';
import { useCascade, cascadeStyle } from '../../lib/use-cascade.js';
import IntroStats from './intro-stats.jsx';
import ContactLink from '../general/contact-link.jsx';
import IntroPhotoPair from './intro-photo-pair.jsx';
import actionPhoto from '../../assets/prtf-sport/prtf-sport-3.jpg';
import detailPhoto from '../../assets/prtf-sport/prtf-sport-4.jpg';

/**
 * SportIntro
 * Opening beat of the sport page, same layout as NightlifeIntro (copy
 * left, photo pair right, then the stats row) on the page's dark
 * background, with the faint grid drawn in white.
 */
export default function SportIntro() {
  const { t } = useTranslation();
  // Title animates on its own; the description, each stat and the CTA
  // cascade in after it. Both are triggered by the title coming into view,
  // and the cascade starts two steps late so the title leads.
  const [copyRef, revealed] = useCascade();

  return (
    <section className="relative overflow-hidden text-white py-20 md:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
          backgroundSize: '80px 80px',
          maskImage: 'linear-gradient(to bottom, black, transparent 75%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 75%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10 items-center">
          <div className="lg:col-span-6 text-center lg:text-left">
            <div ref={copyRef} data-aos="fade-up" data-aos-duration="600">
              <div className="mb-6 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
                <span className="h-px w-10 gold-bg" />
                <p className="gold-text">{t('portfolio.sportIntro.eyebrow')}</p>
                <span className="h-px w-10 gold-bg lg:hidden" />
              </div>
              <h2 className="text-3xl md:text-4xl lg:text-[2.75rem] font-black uppercase leading-[1.05] tracking-tight">
                {t('portfolio.sportIntro.title')}
                <br />
                {t('portfolio.sportIntro.lead2')}
              </h2>
            </div>
            <p style={cascadeStyle(revealed, 2)} className="mx-auto mt-6 max-w-xl text-lg lg:mx-0 leading-relaxed text-white/60">
              {t('portfolio.sportIntro.copy')}
            </p>

            {/* Stats - compact, under the description */}
            <IntroStats dark compact className="mx-auto mt-8 max-w-md lg:mx-0" revealed={revealed} cascadeFrom={3} />
            <div className="mt-8" style={cascadeStyle(revealed, 6)}>
              <ContactLink>
                {t('portfolio.sportIntro.cta')}
              </ContactLink>
            </div>
          </div>

          {/* mm: estimates (the photos carry no camera data) */}
          <IntroPhotoPair
            main={{ src: actionPhoto, alt: t('portfolio.sportIntro.photoAlt'), mm: 85 }}
            detail={{ src: detailPhoto, alt: t('portfolio.sportIntro.photo2Alt'), mm: 70 }}
          />
        </div>

      </div>
    </section>
  );
}
