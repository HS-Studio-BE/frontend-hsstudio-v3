import { useTranslation } from 'react-i18next';

import heroImg from '../../assets/hero/print/nightlife.webp';
import Seo from '../../components/general/seo.jsx';
import PortfolioHero from '../../components/portfolio/portfolio-hero.jsx';
import WorkSection from '../../components/portfolio/work-section.jsx';
import NightlifeIntro from '../../components/portfolio/nightlife-intro.jsx';
import Philosophy from '../../components/portfolio/philosophy.jsx';
import { NightServicesPolaroids } from '../../components/portfolio/services-polaroids.jsx';
import Process from '../../components/portfolio/process.jsx';
import BookingCta from '../../components/booking-cta.jsx';

function Nightlife() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto bg-linear-to-b from-neutral-900 to-neutral-950">
      <Seo page="nightlife" />
      {/* HOOK — the room, at its most characteristic */}
      <PortfolioHero
        imageSrc={heroImg}
        seoHeading={t('seo.nightlife.h1')}
        eyebrowPrefix={t('portfolio.nightlifeHero.eyebrowPrefix')}
        eyebrowAccent={t('portfolio.nightlifeHero.eyebrowAccent')}
        eyebrowSuffix={t('portfolio.nightlifeHero.eyebrowSuffix')}
        headline1={t('portfolio.nightlifeHero.headline1')}
        headline2={t('portfolio.nightlifeHero.headline2')}
        ctaButton1Label={t('portfolio.work.nightTitle1')}
        ctaButton1Href="#work-night-one"
        ctaButton2Label={t('portfolio.work.nightTitle2')}
        ctaButton2Href="#work-night-two"
        badgeLabel={t('portfolio.nightlifeHero.badge')}
        printNo={2}
        pile="night"
        mm={16}
        badgeRepeats={2}
      />

      {/* CREDENTIALS — what we shoot and who for */}
      <NightlifeIntro />

      {/* PROOF — the work itself */}
      <div id="work-night-one">
        <WorkSection
          prtfTitle="night"
          count={0}
          eyebrow={t('portfolio.work.eyebrow')}
          title={t('portfolio.work.nightTitle1')}
        />
      </div>

      {/* WHY — how we light a night */}
      <Philosophy />

      {/* WHAT YOU CAN BOOK — now that trust is established */}
      <div id="services">
        <NightServicesPolaroids />
      </div>

      <div id="work-night-two">
        <WorkSection
          prtfTitle="night"
          count={1}
          eyebrow={t('portfolio.work.eyebrow')}
          title={t('portfolio.work.nightTitle2')}
        />
      </div>

      {/* HOW — the actual timeline of a shoot night */}
      <Process prtf="night" animateTimeline />

      <BookingCta />
    </div>
  );
}

export default Nightlife;
