import { useTranslation } from 'react-i18next';

import Seo from '../components/general/seo.jsx';
import ContactLink from '../components/general/contact-link.jsx';
import BookingCta from '../components/booking-cta.jsx';
import DesignHero from '../components/design/design-hero.jsx';
import DesignServices from '../components/design/design-services.jsx';
import DesignProjects, { DesignUpcoming } from '../components/design/design-projects.jsx';

// What this site is actually built with (see package.json).
const STACK = ['React', 'Tailwind CSS', 'Vite'];

/**
 * DesignWeb
 * Its own page, in the site's dark/gold/typed-mono language, but on the
 * drafting table instead of prints: blueprint grid, rulers, wireframes,
 * spec plates, and the websites shown live as the first projects.
 */
function DesignWeb() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto bg-[#0b0b0d] text-white">
      <Seo page="designWeb" />
      <DesignHero />
      <DesignServices />
      <DesignProjects />
      <DesignUpcoming />

      {/* Stack + CTA */}
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 pb-20 sm:px-6" data-aos="fade-up">
        <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.25em] text-white/55">
          <span className="text-gold-200/70">{t('portfolio.designPage.stack')}</span>
          {STACK.map((tool) => (
            <span key={tool} className="flex items-center gap-4">
              <span className="text-white/20">/</span>
              {tool}
            </span>
          ))}
        </p>
        <ContactLink>{t('portfolio.designPage.cta')}</ContactLink>
      </div>

      <BookingCta />
    </div>
  );
}

export default DesignWeb;
