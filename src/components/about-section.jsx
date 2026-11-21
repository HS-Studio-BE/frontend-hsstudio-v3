import { useTranslation } from 'react-i18next';
import pressPic from '../assets/about/presspic-camera.jpg';
import pressPic2 from '../assets/about/presspic-camera-2.jpg';
import SocialLinks from './general/social-links.jsx';
import ContactLink from './general/contact-link.jsx';
import IntroStats from './portfolio/intro-stats.jsx';
import { contact } from '../api/site.js';
import { useShrinkWrap } from '../lib/use-shrink-wrap.js';

/**
 * AboutSection
 * Opening of the about page, in the nightlife intro's style: faint grid,
 * copy left with a gold-rule eyebrow, portrait right, then the shared stats
 * row. Top padding clears the fixed navbar, since this page has no hero.
 */
export default function AboutSection({ titleAs: Title = 'h2' }) {
  const { t } = useTranslation();
  // Keeps the gold rules next to the label when it wraps onto two lines
  const eyebrowRef = useShrinkWrap();

  return (
    <section id="about" className="relative overflow-hidden text-white pt-24 pb-28 md:pt-32 md:pb-36">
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
          {/* Copy */}
          <div className="lg:col-span-7 text-center lg:text-left" data-aos="fade-up">
            {/* Type blends the first version (name first, the role as a
                gold line under it, bright body copy) with v3 (gold rules,
                wide tracking, softer grey). */}
            <Title className="text-4xl md:text-5xl font-black uppercase leading-none tracking-tight">
              {t('home.about.title')}
            </Title>
            <div className="mt-4 inline-flex items-center gap-3 text-sm font-bold uppercase tracking-[0.2em] md:text-base">
              <span className="h-px w-8 gold-bg" />
              <p ref={eyebrowRef} className="gold-text text-center lg:text-left">{t('home.about.subtitle')}</p>
              {/* Mobile: matching line on the right for the centered label */}
              <span className="h-px w-8 gold-bg lg:hidden" />
            </div>

            <div className="mx-auto mt-7 max-w-xl space-y-4 text-justify text-[15px] leading-relaxed text-white/75 hyphens-auto md:text-base lg:mx-0 lg:pe-6 lg:text-left lg:hyphens-none">
              <p>{t('home.about.descriptionParagraph1')}</p>
              <p>{t('home.about.descriptionParagraph2')}</p>
            </div>

            {/* Stats under the description, in the copy column next to the
                portrait: three on mobile, all four from lg */}
            <div data-aos="fade-up">
              <IntroStats dark compact wide className="mx-auto mt-8 max-w-md lg:mx-0 lg:max-w-xl lg:pe-6" />
            </div>

            {/* Contact + socials (and the mobile CTA) fade in on their own */}
            <div data-aos="fade-up">
              <div className="mt-8 flex flex-col items-center gap-y-4 border-t border-white/10 pt-6 text-sm text-white/75 lg:flex-row lg:flex-wrap lg:justify-start lg:gap-x-10">
                <p>
                  <span className="font-bold uppercase tracking-[0.15em] text-xs text-white">{t('footer.mail')}</span>{' '}
                  <a href={`mailto:${contact.email}`} className="ml-2 transition-colors hover:text-gold-200">
                    {contact.email}
                  </a>
                </p>
                <p>
                  <span className="font-bold uppercase tracking-[0.15em] text-xs text-white">{t('footer.region')}</span>
                  <span className="ml-2">{t('footer.regionValue')}</span>
                </p>
                <SocialLinks className="gap-5" linkClassName="text-white/50 hover:text-gold-200" iconClassName="h-4.5 w-4.5" />
              </div>

              {/* Mobile: CTA right under the contact details, loading with them */}
              <div className="mt-8 flex justify-center lg:hidden">
                <ContactLink>{t('aboutPage.cta.intro', 'Get in touch')}</ContactLink>
              </div>
            </div>
          </div>

          {/* Portrait — mounted like a film slide (from the first version of
              the site): dark mount, sprocket holes, gold focus brackets and a
              slate caption. Sized to the column like the rest of v3. */}
          <div className="order-first lg:order-none lg:col-span-5" data-aos="fade-left" data-aos-duration="800">
            <div className="group relative mx-auto w-[85%] max-w-sm lg:ml-auto lg:mr-0 lg:w-full">
              <div className="relative p-6 bg-[#141416] border border-white/10 rounded-sm shadow-lg shadow-black/50 transition-shadow duration-500 ease-out group-hover:shadow-[0_20px_45px_-15px_rgba(201,162,39,0.25)]">
                {/* sprocket perforations along the left edge */}
                <div aria-hidden="true" className="absolute left-2 top-3 bottom-3 flex flex-col justify-between py-1">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <span key={i} className="block w-1 h-1.5 rounded-[1px] bg-black/60 ring-1 ring-white/5" />
                  ))}
                </div>

                {/* corner focus brackets */}
                <span aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 w-3 h-3 border-t border-l border-gold-300/70 transition-all duration-500 ease-out group-hover:w-4 group-hover:h-4 group-hover:border-gold-300" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-12.5 right-3.5 w-3 h-3 border-b border-r border-gold-300/70 transition-all duration-500 ease-out group-hover:w-4 group-hover:h-4 group-hover:border-gold-300" />

                <div className="relative overflow-hidden rounded-xs aspect-6/7 lg:aspect-3/4">
                  <img
                    src={pressPic}
                    alt="Hendrik Senechal"
                    className="h-full w-full object-cover object-top grayscale-8 contrast-[1.03] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  {/* Second shot, crossfading in on hover with the same zoom */}
                  <img
                    src={pressPic2}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-top grayscale-8 contrast-[1.03] opacity-0 transition-[opacity,scale] duration-700 ease-out group-hover:opacity-100 group-hover:scale-[1.04]"
                  />
                </div>

                {/* slate caption */}
                <div aria-hidden="true" className="mt-6 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase text-white/40 transition-colors duration-500 ease-out group-hover:text-white/70">
                  <span>HS — Senechal</span>
                  <span>85mm · f/2.8</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop: CTA centred under the copy and the portrait */}
        <div className="mt-14 hidden justify-center lg:flex" data-aos="fade-up">
          <ContactLink>{t('aboutPage.cta.intro', 'Get in touch')}</ContactLink>
        </div>
      </div>
    </section>
  );
}
