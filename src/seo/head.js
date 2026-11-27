// Builds a page's <head> tags and JSON-LD from plain data. The <Seo>
// component turns the result into React elements; scripts/prerender.mjs
// serialises the same result into static HTML, so both always agree.
import { business, DEFAULT_LANG, LANGUAGES, OG_LOCALES, SITE_NAME, SITE_URL } from './site-info.js';
import { pages } from './pages.js';
import { faqs } from '../api/faq.js';

export const pageUrl = (lang, path) => `${SITE_URL}/${lang}${path ? `/${path}` : ''}`;

const PERSON_ID = `${SITE_URL}/#hendrik`;
const BUSINESS_ID = `${SITE_URL}/#business`;
const WEBSITE_ID = `${SITE_URL}/#website`;

// Where the work happens, from the city out: these are also the places
// people search for ("fotograaf Gent", "... Oost-Vlaanderen", "... Vlaanderen"),
// then the other cities of East Flanders and the big ones nearby.
const city = (name) => ({ '@type': 'City', name });
const areaServed = [
  { ...city('Gent'), alternateName: 'Ghent', sameAs: 'https://www.wikidata.org/wiki/Q1296' },
  { '@type': 'AdministrativeArea', name: 'Oost-Vlaanderen', alternateName: 'East Flanders', sameAs: 'https://www.wikidata.org/wiki/Q1114' },
  ...['Aalst', 'Sint-Niklaas', 'Dendermonde', 'Lokeren', 'Deinze', 'Eeklo', 'Oudenaarde', 'Ninove', 'Wetteren', 'Zottegem', 'Merelbeke', 'Destelbergen', 'Lochristi', 'Evergem'].map(city),
  ...['Brugge', 'Kortrijk', 'Antwerpen', 'Brussel', 'Leuven'].map(city),
  { '@type': 'AdministrativeArea', name: 'Vlaanderen', alternateName: 'Flanders' },
  { '@type': 'Country', name: 'België', alternateName: 'Belgium' },
];

// What the studio does, in the words people search with (Dutch first).
const knowsAbout = [
  'Fotografie',
  'Corporate fotografie',
  'Bedrijfsfotografie',
  'Eventfotografie',
  'Nightlifefotografie',
  'Festivalfotografie',
  'Portretfotografie',
  'Videografie',
  'Aftermovies',
  'Eventvideo',
  'Webdesign',
  'Grafisch ontwerp',
  'Huisstijl',
  'Softwareontwikkeling',
  'Webontwikkeling',
];

// The services, each with its own page, and the names they're searched by
// (the Service's alternateName). Pages without one are left out.
const serviceNames = {
  event: {
    nl: ['Eventfotograaf Gent', 'Corporate fotograaf Gent', 'Bedrijfsfotograaf Gent', 'Eventfotografie Oost-Vlaanderen', 'Corporate fotografie Oost-Vlaanderen', 'Bedrijfsfotografie'],
    en: ['Event photographer Ghent', 'Corporate photographer Ghent', 'Business photography Ghent', 'Event photography East Flanders'],
  },
  nightlife: {
    nl: ['Nightlife fotograaf Gent', 'Festivalfotograaf Gent', 'Clubfotograaf', 'Nightlifefotografie Oost-Vlaanderen', 'Festivalfotografie Vlaanderen'],
    en: ['Nightlife photographer Ghent', 'Festival photographer Ghent', 'Club photographer', 'Festival photography Flanders'],
  },
  video: {
    nl: ['Videograaf Gent', 'Videograaf Oost-Vlaanderen', 'Aftermovie Gent', 'Eventvideo', 'Social clips'],
    en: ['Videographer Ghent', 'Videographer East Flanders', 'Aftermovie Ghent', 'Event video'],
  },
  designWeb: {
    nl: ['Webdesign Gent', 'Website laten maken Gent', 'Grafisch ontwerp Gent', 'Software development Gent', 'Huisstijl'],
    en: ['Web design Ghent', 'Graphic design Ghent', 'Software development Ghent', 'Brand identity'],
  },
};

// The page types schema.org has for the pages that aren't plain ones
const pageTypes = { about: 'AboutPage', contact: 'ContactPage', blog: 'CollectionPage' };

const businessSchema = (lang, t) => ({
  '@type': 'ProfessionalService',
  '@id': BUSINESS_ID,
  name: SITE_NAME,
  alternateName: ['HS Studio Gent', 'HS Studio Fotografie', `${SITE_NAME} – ${business.founder}`],
  url: pageUrl(lang, ''),
  // The square icon version: Google shows this logo small and often in a
  // circle, where the diamond logo used on the site itself reads worse.
  logo: `${SITE_URL}/logo-icon.png`,
  image: `${SITE_URL}/og/home.jpg`,
  description: t('seo.home.description'),
  email: business.email,
  telephone: business.phone.replace(/\s/g, ''),
  vatID: business.vat.replace(/\./g, ''),
  founder: { '@id': PERSON_ID },
  address: {
    '@type': 'PostalAddress',
    addressLocality: business.locality,
    addressRegion: business.region,
    addressCountry: business.country,
  },
  areaServed,
  knowsAbout,
  knowsLanguage: ['nl', 'en'],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    email: business.email,
    telephone: business.phone.replace(/\s/g, ''),
    availableLanguage: ['Dutch', 'English'],
    areaServed: 'BE',
  },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: lang === 'en' ? 'Services' : 'Diensten',
    itemListElement: Object.keys(serviceNames).map((key) => ({
      '@type': 'Offer',
      // Named here too: the full Service lives on its own page
      itemOffered: {
        '@type': 'Service',
        '@id': `${pageUrl(lang, pages[key].path)}#service`,
        name: t(`seo.${key}.name`),
        url: pageUrl(lang, pages[key].path),
      },
    })),
  },
  sameAs: Object.values(business.socials),
});

// Hendrik as a person, linked both ways to the business - what lets a
// search for his name land on this site.
const personSchema = (lang, t) => ({
  '@type': 'Person',
  '@id': PERSON_ID,
  name: business.founder,
  givenName: 'Hendrik',
  familyName: 'Senechal',
  jobTitle: t('seo.person.jobTitle'),
  description: t('seo.person.description'),
  url: pageUrl(lang, pages.about.path),
  image: `${SITE_URL}/og/about.jpg`,
  email: business.email,
  worksFor: { '@id': BUSINESS_ID },
  address: {
    '@type': 'PostalAddress',
    addressLocality: business.locality,
    addressRegion: business.region,
    addressCountry: business.country,
  },
  knowsAbout,
  sameAs: Object.values(business.socials),
});

const websiteSchema = (lang, t) => ({
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_NAME,
  // Google picks the site name shown in results from these
  alternateName: ['HS Studio Gent', 'hsstudio.be', business.founder],
  url: pageUrl(lang, ''),
  inLanguage: lang,
  description: t('seo.home.description'),
  publisher: { '@id': BUSINESS_ID },
});

// The page itself, tied to the site, the business and its own image
const webPageSchema = (lang, t, key, title, description, image) => ({
  '@type': pageTypes[key] ?? 'WebPage',
  '@id': `${pageUrl(lang, pages[key].path)}#webpage`,
  url: pageUrl(lang, pages[key].path),
  name: title,
  description,
  inLanguage: lang,
  isPartOf: { '@id': WEBSITE_ID },
  about: { '@id': key === 'about' ? PERSON_ID : BUSINESS_ID },
  ...(pages[key].service ? { mainEntity: { '@id': `${pageUrl(lang, pages[key].path)}#service` } } : {}),
  primaryImageOfPage: { '@type': 'ImageObject', url: image, width: 1200, height: 630 },
  ...(pages[key].breadcrumb ? { breadcrumb: { '@id': `${pageUrl(lang, pages[key].path)}#breadcrumb` } } : {}),
});

const breadcrumbSchema = (lang, t, key) => ({
  '@type': 'BreadcrumbList',
  '@id': `${pageUrl(lang, pages[key].path)}#breadcrumb`,
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: t('seo.home.name'), item: pageUrl(lang, '') },
    { '@type': 'ListItem', position: 2, name: t(`seo.${key}.name`), item: pageUrl(lang, pages[key].path) },
  ],
});

const serviceSchema = (lang, t, key) => ({
  '@type': 'Service',
  '@id': `${pageUrl(lang, pages[key].path)}#service`,
  name: t(`seo.${key}.name`),
  serviceType: t(`seo.${key}.name`),
  alternateName: serviceNames[key]?.[lang] ?? [],
  description: t(`seo.${key}.description`),
  url: pageUrl(lang, pages[key].path),
  provider: { '@id': BUSINESS_ID },
  brand: { '@id': BUSINESS_ID },
  areaServed,
  availableLanguage: ['nl', 'en'],
});

const faqSchema = (t) => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: t(f.question),
    acceptedAnswer: { '@type': 'Answer', text: t(f.answer) },
  })),
});

/**
 * @param {string} key   page key from pages.js, or 'notFound'
 * @param {string} lang  'nl' | 'en'
 * @param {(key: string) => string} t  translation lookup for `lang`
 * @returns {{ title: string, tags: {tag: string, attrs: object}[], jsonLd: object|null }}
 */
export function buildHead(key, lang, t) {
  const page = pages[key];
  const title = t(`seo.${key}.title`);

  if (!page) {
    return { title, tags: [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, follow' } }], jsonLd: null };
  }

  const description = t(`seo.${key}.description`);
  const url = pageUrl(lang, page.path);
  const image = `${SITE_URL}/og/${page.ogImage}`;

  const tags = [
    { tag: 'meta', attrs: { name: 'description', content: description } },
    { tag: 'link', attrs: { rel: 'canonical', href: url } },
    ...LANGUAGES.map((l) => ({ tag: 'link', attrs: { rel: 'alternate', hrefLang: l, href: pageUrl(l, page.path) } })),
    { tag: 'link', attrs: { rel: 'alternate', hrefLang: 'x-default', href: pageUrl(DEFAULT_LANG, page.path) } },
    { tag: 'meta', attrs: { property: 'og:type', content: 'website' } },
    { tag: 'meta', attrs: { property: 'og:site_name', content: SITE_NAME } },
    { tag: 'meta', attrs: { property: 'og:title', content: title } },
    { tag: 'meta', attrs: { property: 'og:description', content: description } },
    { tag: 'meta', attrs: { property: 'og:url', content: url } },
    { tag: 'meta', attrs: { property: 'og:image', content: image } },
    { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
    { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
    { tag: 'meta', attrs: { property: 'og:image:alt', content: title } },
    { tag: 'meta', attrs: { property: 'og:locale', content: OG_LOCALES[lang] } },
    ...LANGUAGES.filter((l) => l !== lang).map((l) => ({ tag: 'meta', attrs: { property: 'og:locale:alternate', content: OG_LOCALES[l] } })),
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
    { tag: 'meta', attrs: { name: 'twitter:title', content: title } },
    { tag: 'meta', attrs: { name: 'twitter:description', content: description } },
    { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
    // Where the business is: read by Bing and a few local directories
    { tag: 'meta', attrs: { name: 'geo.region', content: 'BE-VOV' } },
    { tag: 'meta', attrs: { name: 'geo.placename', content: business.locality } },
  ];

  // Every page carries the site, the business and Hendrik (each by id), so
  // search engines see the same entity behind each page.
  const graph = [
    websiteSchema(lang, t),
    businessSchema(lang, t),
    personSchema(lang, t),
    webPageSchema(lang, t, key, title, description, image),
  ];
  if (page.breadcrumb) graph.push(breadcrumbSchema(lang, t, key));
  if (page.service) graph.push(serviceSchema(lang, t, key));
  if (page.faq) graph.push(faqSchema(t));

  return { title, tags, jsonLd: graph.length ? { '@context': 'https://schema.org', '@graph': graph } : null };
}

/**
 * A blog post's <head>: like buildHead, but from the post itself (its title,
 * excerpt and first photo), as an article with a breadcrumb through the blog.
 * `image`: the first photo's URL as the page has it (made absolute here).
 *
 * @param {{ slug: string, title: string, excerpt?: string, date?: string, type?: string }} post
 * @param {string} lang
 * @param {(key: string) => string} t
 * @param {string} [image]
 */
export function buildPostHead(post, lang, t, image) {
  const path = `blog/${post.slug}`;
  const url = pageUrl(lang, path);
  const title = `${post.title} | ${SITE_NAME}`;
  const description = post.excerpt || t('seo.blog.description');
  const picture = image ? new URL(image, SITE_URL).href : `${SITE_URL}/og/${pages.blog.ogImage}`;

  const tags = [
    { tag: 'meta', attrs: { name: 'description', content: description } },
    { tag: 'link', attrs: { rel: 'canonical', href: url } },
    ...LANGUAGES.map((l) => ({ tag: 'link', attrs: { rel: 'alternate', hrefLang: l, href: pageUrl(l, path) } })),
    { tag: 'link', attrs: { rel: 'alternate', hrefLang: 'x-default', href: pageUrl(DEFAULT_LANG, path) } },
    { tag: 'meta', attrs: { property: 'og:type', content: 'article' } },
    { tag: 'meta', attrs: { property: 'og:site_name', content: SITE_NAME } },
    { tag: 'meta', attrs: { property: 'og:title', content: title } },
    { tag: 'meta', attrs: { property: 'og:description', content: description } },
    { tag: 'meta', attrs: { property: 'og:url', content: url } },
    { tag: 'meta', attrs: { property: 'og:image', content: picture } },
    { tag: 'meta', attrs: { property: 'og:locale', content: OG_LOCALES[lang] } },
    ...(post.date ? [{ tag: 'meta', attrs: { property: 'article:published_time', content: post.date } }] : []),
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
    { tag: 'meta', attrs: { name: 'twitter:title', content: title } },
    { tag: 'meta', attrs: { name: 'twitter:description', content: description } },
    { tag: 'meta', attrs: { name: 'twitter:image', content: picture } },
  ];

  const graph = [
    {
      '@type': 'BlogPosting',
      headline: post.title,
      description,
      image: picture,
      url,
      inLanguage: lang,
      ...(post.date ? { datePublished: post.date } : {}),
      author: { '@id': PERSON_ID },
      publisher: { '@id': BUSINESS_ID },
      mainEntityOfPage: url,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t('seo.home.name'), item: pageUrl(lang, '') },
        { '@type': 'ListItem', position: 2, name: t('seo.blog.name'), item: pageUrl(lang, pages.blog.path) },
        { '@type': 'ListItem', position: 3, name: post.title, item: url },
      ],
    },
  ];

  return { title, tags, jsonLd: { '@context': 'https://schema.org', '@graph': graph } };
}
