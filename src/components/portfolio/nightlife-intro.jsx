import { useTranslation } from 'react-i18next';
import { useCascade, cascadeStyle } from '../../lib/use-cascade.js';
import { useShrinkWrap } from '../../lib/use-shrink-wrap.js';
import { nightlifeLogos } from '../../api/clients.js';
import LogoMark from '../general/logo-mark.jsx';
import IntroStats from './intro-stats.jsx';
import ContactLink from '../general/contact-link.jsx';
import IntroPhotoPair from './intro-photo-pair.jsx';
import crowdPhoto from '../../assets/prtf-night/prtf-night-28.jpg';
import stagePhoto from '../../assets/prtf-night/prtf-night-6.jpg';

/**
 * NightlifeIntro
 * Opening beat of the nightlife page, the dark counterpart of CorporateIntro:
 * copy left, photo pair right, then the nightlife client logos. Same faint
 * grid as the corporate page, drawn in white for the dark background.
 */
export default function NightlifeIntro() {
  const { t } = useTranslation();
  // Title animates on its own; the description, each stat and the CTA
  // cascade in after it. Both are triggered by the title coming into view,
  // and the cascade starts two steps late so the title leads.
  const [copyRef, revealed] = useCascade();
  // Keeps the gold rules next to the clients heading when it wraps
  const clientsTitleRef = useShrinkWrap();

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
        {/* INTRO — copy left, photo pair right */}
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10 items-center">
          <div className="lg:col-span-6 text-center lg:text-left">
            <div ref={copyRef} data-aos="fade-up" data-aos-duration="600">
              <div className="mb-6 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
                <span className="h-px w-10 gold-bg" />
                <p className="gold-text">
                  {/* Shorter label on mobile */}
                  <span className="lg:hidden">{t('portfolio.nightlifeIntro.eyebrowShort', 'Clubs, parties & festivals')}</span>
                  <span className="hidden lg:inline">{t('portfolio.nightlifeIntro.eyebrow', 'For clubs, parties & festivals')}</span>
                </p>
                <span className="h-px w-10 gold-bg lg:hidden" />
              </div>
              <h2 className="text-3xl md:text-4xl lg:text-[2.75rem] font-black uppercase leading-[1.05] tracking-tight">
                {t('portfolio.nightlifeIntro.title', 'Photos of your night')}
                <br />
                {t('portfolio.nightlifeIntro.lead2', 'In our unique style.')}
              </h2>
            </div>
            <p style={cascadeStyle(revealed, 2)} className="mx-auto mt-6 max-w-xl text-lg lg:mx-0 leading-relaxed text-white/60">
              {t(
                'portfolio.nightlifeIntro.copy',
                'Club nights, parties and festivals — shot from inside the crowd. Images for your socials, aftermovies and promotion. We have worked with Tomorrowland, Pukkelpop, IKON Antwerp, Kokorico and Charlatan, among others.',
              )}
            </p>

            {/* Stats - compact, under the description */}
            <IntroStats dark compact className="mx-auto mt-8 max-w-md lg:mx-0" revealed={revealed} cascadeFrom={3} />
            {/* Desktop: CTA under the copy; below lg it moves under the logos */}
            <div className="mt-8 hidden lg:block" style={cascadeStyle(revealed, 6)}>
              <ContactLink>
                {t('portfolio.nightlifeCta.intro', 'Plan your night')}
              </ContactLink>
            </div>
          </div>

          {/* mm: estimates (the photos carry no camera data) */}
          <IntroPhotoPair
            main={{ src: crowdPhoto, alt: t('portfolio.nightlifeIntro.photoAlt', 'Crowd at a nightlife event'), mm: 16 }}
            detail={{ src: stagePhoto, alt: t('portfolio.nightlifeIntro.photo2Alt', 'Artist on stage at a nightlife event'), mm: 24 }}
          />
        </div>

        {/* CLIENTS — the logos are white-on-transparent, so they sit on the
            dark background as-is */}
        <div className="mt-20" data-aos="fade-up">
          <div className="mb-14 flex items-center justify-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
            <span className="h-px w-10 gold-bg" />
            <p ref={clientsTitleRef} className="gold-text text-center">
              {t('portfolio.nightlifeIntro.clientsTitle', 'Our clients')}
            </p>
            <span className="h-px w-10 gold-bg" />
          </div>
          <ul className="mx-auto flex max-w-[66rem] flex-wrap [--logo:1.75rem] md:[--logo:2.25rem] items-center justify-center gap-x-12 gap-y-10 md:gap-x-16 md:gap-y-12">
            {nightlifeLogos.map((ref) => {
              const logo = <LogoMark src={ref.img} alt={ref.name} className="opacity-70 transition-opacity duration-300 hover:opacity-100" />;

              return (
                <li key={ref.name}>
                  {ref.href ? (
                    <a href={ref.href} target="_blank" rel="noopener noreferrer" aria-label={ref.name}>
                      {logo}
                    </a>
                  ) : logo}
                </li>
              );
            })}
          </ul>

          {/* Mobile: CTA under the logos, part of the same fade-in */}
          <div className="mt-14 flex justify-center lg:hidden">
            <ContactLink>
              {t('portfolio.nightlifeCta.intro', 'Plan your night')}
            </ContactLink>
          </div>
        </div>
      </div>
    </section>
  );
}
