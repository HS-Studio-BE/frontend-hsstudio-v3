// Plain data (no JSX/Vite imports) so both the app and the post-build
// prerender script (scripts/prerender.mjs) can import it.

export const SITE_URL = 'https://www.hsstudio.be';
export const SITE_NAME = 'HS Studio';

export const LANGUAGES = ['nl', 'en'];
export const DEFAULT_LANG = 'nl';
export const OG_LOCALES = { nl: 'nl_BE', en: 'en_GB' };

export const business = {
  founder: 'Hendrik Senechal',
  email: 'info@hsstudio.be',
  phone: '+32 478 68 30 11',
  vat: 'BE1023.786.005',
  // The company's registered (billing) address; the work itself is done from Gent
  billingAddress: 'Georges Pannemaekerstraat 3, 8700 Tielt',
  whatsapp: 'https://wa.me/32478683011',
  locality: 'Gent',
  region: 'Oost-Vlaanderen',
  country: 'BE',
  socials: {
    instagram: 'https://www.instagram.com/hendriksenechal/',
    facebook: 'https://www.facebook.com/hsstudiogent',
    linkedin: 'https://www.linkedin.com/in/hendrik-senechal-53a269253/',
  },
};
