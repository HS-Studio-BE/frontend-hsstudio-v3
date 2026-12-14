import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import FrameMark from './general/frame-mark.jsx';

// Photo and video shoots are booked through Mircophoto's contact form, in
// the visitor's language (the site has /nl and /en).
const mircophotoForm = (lang) => `https://mircophoto.com/${lang === 'en' ? 'en' : 'nl'}/contact`;

/**
 * BookingCta
 * The black band that closes a page (in place of the contact form, which
 * now lives on the contact page only): two ways to book, side by side with
 * a line between them, each with its own title. Left, a photo or video
 * shoot, through Mircophoto's form; right, web and design work, through
 * the site's own contact form. The link to that form says so in its state
 * ({ form: true }); the contact page shows these two options otherwise.
 * `page`: fills the screen on the page's own background, for the contact
 * page itself.
 */
export default function BookingCta({ page = false }) {
  const { t } = useTranslation();
  const { lang } = useParams();

  return (
    <section
      aria-label={t('booking.eyebrow')}
      className={`px-5 text-white md:px-10 ${page ? 'relative flex min-h-svh flex-col justify-center pt-28 pb-20' : 'bg-black py-20 md:py-28'}`}
    >
      <div className="mx-auto grid max-w-6xl divide-y divide-white/15 md:grid-cols-2 md:divide-x md:divide-y-0">
        <Option
          eyebrow={t('booking.shoot.kicker')}
          title={t('booking.shoot.title')}
          text={t('booking.shoot.text')}
          cta={t('booking.shoot.cta')}
          href={mircophotoForm(lang)}
          external
          className="pb-14 md:pr-14 md:pb-0 lg:pr-20"
        />
        <Option
          eyebrow={t('booking.web.kicker')}
          title={t('booking.web.title')}
          text={t('booking.web.text')}
          cta={t('booking.web.cta')}
          to={`/${lang}/contact`}
          state={{ form: true }}
          className="pt-14 md:pt-0 md:pl-14 lg:pl-20"
        />
      </div>
    </section>
  );
}

// One way to book: an eyebrow with a gold rule, a title, a line of text
// and a gold button.
function Option({ eyebrow, title, text, cta, href, to, state, external = false, className }) {
  const Arrow = external ? ArrowUpRight : ArrowRight;
  const button = 'group mt-8 inline-flex items-center gap-2 rounded-full gold-bg px-6 py-3 text-xs font-black uppercase tracking-widest text-white transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';
  const label = (
    <>
      {cta}
      <Arrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2.5} aria-hidden="true" />
    </>
  );

  return (
    <div className={`flex flex-col items-start ${className}`} data-aos="fade-up">
      <p className="inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
        <FrameMark />
        <span className="gold-text">{eyebrow}</span>
        <FrameMark side="right" />
      </p>
      <h2 className="mt-4 text-3xl font-black uppercase leading-tight tracking-tight md:text-4xl">{title}</h2>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60 md:text-base">{text}</p>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={button}>{label}</a>
      ) : (
        <Link to={to} state={state} className={button}>{label}</Link>
      )}
    </div>
  );
}
