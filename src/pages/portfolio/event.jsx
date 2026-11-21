import { useTranslation } from 'react-i18next';

import heroImg from '../../assets/hero/event.jpg';
import Seo from '../../components/general/seo.jsx';
import PortfolioHero from '../../components/portfolio/portfolio-hero.jsx';
import WorkSection from '../../components/portfolio/work-section.jsx';
import CorporateIntro from '../../components/portfolio/corporate-intro.jsx';
import CorporateServices from '../../components/portfolio/corporate-services.jsx';
import ContactForm from '../../components/contact-form.jsx';

function Event() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto bg-linear-to-b from-neutral-900 to-neutral-950 text-white">
      <Seo page="event" />
      {/* HOOK — the room, at its most characteristic */}
      <PortfolioHero
        imageSrc={heroImg}
        seoHeading={t('seo.event.h1')}
        eyebrowPrefix={t('portfolio.eventHero.eyebrowPrefix')}
        eyebrowAccent={t('portfolio.eventHero.eyebrowAccent')}
        headline1={t('portfolio.eventHero.headline1')}
        headline2Accent={t('portfolio.eventHero.headline2Accent')}
        headline2={t('portfolio.eventHero.headline2')}
        ctaButton1Label={t('portfolio.work.eventTitle1')}
        ctaButton1Href="#work-event"
        ctaButton2Label={t('portfolio.work.eventTitle2')}
        ctaButton2Href="#work-corporate"
        badgeLabel={t('portfolio.eventHero.badge')}
        printNo={2}
        mm={24}
      />

      {/* CREDENTIALS — stats and clients corporate buyers check first */}
      <div id="services">
        <CorporateIntro />
      </div>

      {/* PROOF — the work itself */}
      <div id="work-event">
        <WorkSection
          prtfTitle="event"
          count={0}
          eyebrow={t('portfolio.work.eyebrow')}
          title={t('portfolio.work.eventTitle1')}
        />
      </div>

      {/* WHAT YOU CAN BOOK — service index with hover preview */}
      <div id="book">
        <CorporateServices dark />
      </div>

      <div id="work-corporate">
        <WorkSection
          prtfTitle="event"
          count={1}
          eyebrow={t('portfolio.work.eyebrow')}
          title={t('portfolio.work.eventTitle2')}
        />
      </div>

      <ContactForm variant="black" />
    </div>
  );
}

export default Event;
