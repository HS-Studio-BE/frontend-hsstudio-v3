import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Hammer } from 'lucide-react';

/**
 * ComingSoon
 * Placeholder for the blog while it's being built. Not in seo/pages.js, so
 * it isn't prerendered or listed in the sitemap.
 */
export default function ComingSoon() {
  const { lang } = useParams();
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-950 px-5 text-center text-white">
      <title>{t('comingSoon.pageTitle', 'Blog | HS Studio')}</title>
      <meta name="robots" content="noindex, follow" />
      <Hammer className="mb-6 h-10 w-10 text-gold-200" aria-hidden="true" />
      <h1 className="text-3xl font-black uppercase tracking-tight md:text-5xl">
        {t('comingSoon.title')}
      </h1>
      <p className="mt-4 max-w-md text-sm text-white/60 md:text-base">
        {t('comingSoon.description')}
      </p>
      <Link
        to={`/${lang}`}
        className="mt-10 rounded-full bg-linear-to-r from-gold-100 to-gold-400 px-6 py-3 text-sm font-black uppercase tracking-widest text-white transition sm:text-neutral-950 hover:from-gold-500 hover:to-gold-200"
      >
        {t('comingSoon.cta')}
      </Link>
    </div>
  );
}
