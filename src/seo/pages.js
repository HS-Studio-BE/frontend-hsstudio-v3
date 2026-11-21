// Every indexable route, per language: /<lang>/<path>. Shared by the <Seo>
// component, the sitemap and the prerender script. `ogImage` lives in
// public/og/; `hero` is the source path of the page's above-the-fold image,
// preloaded in the prerendered HTML (looked up in Vite's build manifest).

export const pages = {
  home: { path: '', ogImage: 'home.jpg', priority: 1.0 },
  event: { path: 'foto/event', ogImage: 'event.jpg', hero: 'src/assets/hero/event.jpg', priority: 0.9, breadcrumb: true, service: true },
  nightlife: { path: 'foto/nightlife', ogImage: 'nightlife.jpg', hero: 'src/assets/hero/nightlife.jpg', priority: 0.9, breadcrumb: true, service: true },
  sport: { path: 'foto/sport', ogImage: 'sport.jpg', hero: 'src/assets/hero/sport.jpg', priority: 0.9, breadcrumb: true, service: true },
  // faq: true again once the FAQ is shown on the about page (SHOW_EXTRA_SECTIONS
  // in pages/about.jsx) - Google only accepts FAQ data that's visible.
  about: { path: 'about', ogImage: 'about.jpg', priority: 0.7, breadcrumb: true },
  contact: { path: 'contact', ogImage: 'contact.jpg', priority: 0.8, breadcrumb: true },
  privacyPolicy: { path: 'privacy-policy', ogImage: 'home.jpg', priority: 0.2, breadcrumb: true },
  terms: { path: 'terms', ogImage: 'home.jpg', priority: 0.2, breadcrumb: true },
  cookiePolicy: { path: 'cookie-policy', ogImage: 'home.jpg', priority: 0.2, breadcrumb: true },
};
