import { useState } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import heroImg from '../../assets/hero/print/event.webp';
import Seo from '../../components/general/seo.jsx';
import PortfolioHero from '../../components/portfolio/portfolio-hero.jsx';
import WorkSection from '../../components/portfolio/work-section.jsx';
import CorporateIntro from '../../components/portfolio/corporate-intro.jsx';
import CorporateServices from '../../components/portfolio/corporate-services.jsx';
import BookingCta from '../../components/booking-cta.jsx';
import EventWhy from '../../components/portfolio/event-why.jsx';
import { assetUrl } from '../../lib/assets.js';

// The why-me section under the event portfolio shows photos from it (the
// 825px versions are plenty for its prints).
const portfolioPhoto = (n) => assetUrl(`prtf-event/sized/prtf-event-${n}.jpg`);
// The gala room, the stage, the workshop drawing
const WHY_IMAGES = [28, 36, 11].map(portfolioPhoto);

function Event() {
  const { t } = useTranslation();
  // Arriving from another page (dark, like the rest of the site), the paper
  // comes up out of black instead of cutting in. Not on a fresh load (the
  // browser starts white) nor through the portfolio swap (that fades
  // through paper already).
  const { key } = useLocation();
  const { swapping } = useOutletContext() ?? {};
  const [fromBlack] = useState(() => key !== 'default' && !swapping);

  return (
    // By day: the whole page on warm photo paper (the nightlife page is its
    // dark, night-time side).
    <div className={`paper gold-on-paper mx-auto text-neutral-900 ${fromBlack ? 'paper-from-black' : ''}`}>
      <Seo page="event" />
      {/* HOOK — the room, at its most characteristic */}
      <PortfolioHero
        imageSrc={heroImg}
        seoHeading={t('seo.event.h1')}
        eyebrowPrefix={t('portfolio.eventHero.eyebrowPrefix')}
        eyebrowAccent={t('portfolio.eventHero.eyebrowAccent')}
        eyebrowSuffix={t('portfolio.eventHero.eyebrowSuffix')}
        headline1={t('portfolio.eventHero.headline1')}
        headline2Accent={t('portfolio.eventHero.headline2Accent')}
        headline2={t('portfolio.eventHero.headline2')}
        ctaButton1Label={t('portfolio.eventHero.cta1')}
        ctaButton1Href="#work-event"
        ctaButton2Label={t('portfolio.eventHero.cta2')}
        ctaButton2Href="#work-corporate"
        badgeLabel={t('portfolio.eventHero.badge')}
        printNo={1}
        pile="event"
        // Coming from a black page, the photo area stays black until the pile is in
        holdColor={fromBlack ? '#000' : undefined}
        mm={24}
      />

      {/* CREDENTIALS — stats and clients corporate buyers check first */}
      {/* The text sections lie on almost white paper, the photos on the
          warmer paper (their highlights stand out better there). */}
      <div id="services" className="paper-light">
        <CorporateIntro light />
      </div>

      {/* PROOF — the work itself */}
      <div id="work-event">
        <WorkSection
          prtfTitle="event"
          count={0}
          eyebrow={t('portfolio.work.eyebrow')}
          title={t('portfolio.work.eventTitle1')}
          dark={false}
        />
      </div>

      {/* WHAT YOU CAN BOOK — service index with hover preview */}
      <div id="book" className="paper-light">
        <CorporateServices />
      </div>

      <div id="work-corporate">
        <WorkSection
          prtfTitle="event"
          count={1}
          eyebrow={t('portfolio.work.eyebrow')}
          title={t('portfolio.work.eventTitle2')}
          dark={false}
        />
      </div>

      {/* WHY ME — a pile of prints and the reasons */}
      <div id="event-why" className="paper-light">
        <EventWhy images={WHY_IMAGES} />
      </div>

      <BookingCta />
    </div>
  );
}

export default Event;
