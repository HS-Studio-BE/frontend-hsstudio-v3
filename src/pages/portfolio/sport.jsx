import { useTranslation } from 'react-i18next';

import heroImg from '../../assets/hero/sport.jpg';
import Seo from '../../components/general/seo.jsx';
import PortfolioHero from '../../components/portfolio/portfolio-hero.jsx';
import WorkSection from '../../components/portfolio/work-section.jsx';
import SportIntro from '../../components/portfolio/sport-intro.jsx';
import CorporateServices from '../../components/portfolio/corporate-services.jsx';
import Process from '../../components/portfolio/process.jsx';
import ContactForm from '../../components/contact-form.jsx';
import sportPhoto3 from '../../assets/prtf-sport/prtf-sport-3.jpg';
import sportPhoto7 from '../../assets/prtf-sport/prtf-sport-7.jpg';
import sportPhoto14 from '../../assets/prtf-sport/prtf-sport-14.jpg';

// One photo per service, in service order (matches, action portraits,
// atmosphere, highlights). Full-size originals: the services frame is
// large, the sized versions are made for the mosaic tiles.
const SERVICE_IMAGES = [heroImg, sportPhoto3, sportPhoto14, sportPhoto7];

// Same dark beat structure as the nightlife page; the sport portfolio has a
// single batch of 20 photos.
const SHOW_PROCESS = false;

function Sport() {
  const { t } = useTranslation();
  const services = SERVICE_IMAGES.map((image, i) => ({
    title: t(`portfolio.services.sport.s${i + 1}Title`),
    // Shorter title on mobile, where there is one
    shortTitle: t(`portfolio.services.sport.s${i + 1}TitleShort`, { defaultValue: '' }) || undefined,
    copy: t(`portfolio.services.sport.s${i + 1}Copy`),
    image,
  }));

  return (
    <div className="mx-auto bg-linear-to-b from-neutral-900 to-neutral-950">
      <Seo page="sport" />
      {/* HOOK — the pitch, at its most characteristic */}
      <PortfolioHero
        imageSrc={heroImg}
        seoHeading={t('seo.sport.h1')}
        eyebrowPrefix={t('portfolio.sportHero.eyebrowPrefix')}
        eyebrowAccent={t('portfolio.sportHero.eyebrowAccent')}
        headline1={t('portfolio.sportHero.headline1')}
        headline2={t('portfolio.sportHero.headline2')}
        ctaButton1Label={t('portfolio.sportHero.ctaButton1')}
        ctaButton1Href="#work-sport"
        ctaButton2Label={t('portfolio.sportHero.ctaButton2')}
        ctaButton2Href="#services"
        badgeLabel={t('portfolio.sportHero.badge')}
        printNo={1}
        mm={200}
        badgeRepeats={3}
      />

      {/* CREDENTIALS */}
      <SportIntro />

      {/* PROOF — the work itself */}
      <div id="work-sport">
        <WorkSection
          prtfTitle="sport"
          count={0}
          limit={20}
          eyebrow={t('portfolio.work.eyebrow')}
          title={t('portfolio.work.sportTitle')}
        />
      </div>

      {/* WHAT YOU CAN BOOK */}
      <div id="services">
        <CorporateServices
          dark
          items={services}
          eyebrow={t('portfolio.services.eyebrow')}
          title={t('portfolio.services.sport.title')}
          cta={t('portfolio.services.sport.cta')}
        />
      </div>

      {/* HOW — the match, on the clock. Hidden for now — flip to show it again. */}
      {SHOW_PROCESS && <Process prtf="sport" />}

      <ContactForm variant="black" />
    </div>
  );
}

export default Sport;
