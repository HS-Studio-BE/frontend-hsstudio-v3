import { useTranslation } from 'react-i18next';
import { Camera, Handshake, Images } from 'lucide-react';
import ContactLink from './general/contact-link.jsx';
import FrameMark from './general/frame-mark.jsx';

/**
 * AboutValuesSection
 * "Why us", as a black band like the nightlife work sections: left-aligned header with a short lead and the contact CTA,
 * values as a ruled list on the right.
 */
export default function AboutValuesSection() {
  const { t } = useTranslation();

  const values = [
    { key: 'candid', Icon: Camera, title: t('aboutPage.value1Title'), body: t('aboutPage.value1Body') },
    { key: 'edited', Icon: Images, title: t('aboutPage.value2Title'), body: t('aboutPage.value2Body') },
    { key: 'direct', Icon: Handshake, title: t('aboutPage.value3Title'), body: t('aboutPage.value3Body') },
  ];

  return (
    <section className="bg-black py-20 text-white md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Header + lead + CTA */}
          <div className="lg:col-span-5" data-aos="fade-up">
            <div className="mb-6 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
              <FrameMark />
              <p className="gold-text">{t('aboutPage.valuesEyebrow')}</p>
              <FrameMark side="right" />
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-[2.75rem] font-black uppercase leading-[1.05] tracking-tight">
              {t('aboutPage.valuesTitle')}
            </h2>
            <p className="mt-6 max-w-md text-justify text-lg leading-relaxed text-white/60 hyphens-auto lg:text-left lg:hyphens-none">{t('aboutPage.btsBody')}</p>

            <ContactLink className="mt-8">
              {t('aboutPage.cta.values', 'Plan your shoot')}
            </ContactLink>
          </div>

          {/* Values */}
          <ul className="lg:col-span-7 border-t border-white/10" data-aos="fade-up" data-aos-delay="100">
            {values.map(({ key, Icon, title, body }) => (
              <li key={key} className="flex gap-5 border-b border-white/10 py-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-neutral-900">
                  <Icon className="h-5 w-5 text-gold-200" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-black uppercase tracking-tight">{title}</p>
                  <p className="mt-1 leading-relaxed text-white/60">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
