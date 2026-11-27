// Post-build step (runs after `vite build`, see package.json).
//
// The site is a client-rendered SPA, so the HTML the server sends is the
// same empty shell for every URL. Search engines that don't run JavaScript,
// and every link-preview bot (WhatsApp, Facebook, LinkedIn, Slack...), would
// see no title, description or image. This writes a copy of dist/index.html
// per page and language - dist/<lang>/<path>/index.html - with that page's
// <head> tags (the same ones the <Seo> component renders at runtime, built
// by src/seo/head.js) and a preload for its hero image, plus sitemap.xml.
// Blog posts come from the blog's backend (VITE_BLOG_API) at build time: a
// page per post and language, and their URLs in the sitemap. When the
// backend can't be reached the posts are left out, with a warning.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadEnv } from 'vite';

import { buildHead, buildPostHead, pageUrl } from '../src/seo/head.js';
import { pages } from '../src/seo/pages.js';
import { DEFAULT_LANG, LANGUAGES, SITE_URL } from '../src/seo/site-info.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const manifestPath = path.join(dist, '.vite', 'manifest.json');
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};

const locales = Object.fromEntries(LANGUAGES.map((l) => [
  l, JSON.parse(fs.readFileSync(path.join(root, 'src', 'i18n', 'locales', `${l}.json`), 'utf8')),
]));
const lookup = (obj, key) => key.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
// Same fallback order as the app: requested language, then Dutch.
const translator = (lang) => (key) => lookup(locales[lang], key) ?? lookup(locales[DEFAULT_LANG], key) ?? key;

const escape = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attrs = (a) => Object.entries(a).map(([k, v]) => `${k.toLowerCase()}="${escape(v)}"`).join(' ');

function renderPage(key, lang) {
  const hero = pages[key].hero && manifest[pages[key].hero]?.file;
  return renderHead(buildHead(key, lang, translator(lang)), lang, hero);
}

function renderHead({ title, tags, jsonLd }, lang, hero) {
  const head = [
    `<title data-seo="static">${escape(title)}</title>`,
    ...tags.map(({ tag, attrs: a }) => `<${tag} ${attrs(a)} data-seo="static" />`),
  ];
  if (hero) head.push(`<link rel="preload" as="image" href="/${hero}" fetchpriority="high" data-seo="static" />`);
  if (jsonLd) {
    // "</" can't appear inside a <script> element.
    head.push(`<script type="application/ld+json" data-seo="static">${JSON.stringify(jsonLd).replace(/<\//g, '<\\/')}</script>`);
  }

  return shell
    .replace(/<html lang="[^"]*">/, `<html lang="${lang}">`)
    .replace(/\s*<!-- Defaults for the SPA shell[^>]*-->/, '')
    .replace(/\s*<title[^>]*>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta data-seo="static" name="description"[^>]*>/, '')
    .replace('</head>', `    ${head.join('\n    ')}\n  </head>`);
}

let count = 0;
for (const key of Object.keys(pages)) {
  for (const lang of LANGUAGES) {
    const dir = path.join(dist, lang, pages[key].path);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), renderPage(key, lang));
    count += 1;
  }
}

// Blog posts
const API = loadEnv('production', root, 'VITE_').VITE_BLOG_API?.replace(/\/$/, '');
// A photo's URL as the built site serves it ("asset:<path>" = a bundled file)
const photoUrl = (src) => {
  if (!src?.startsWith('asset:')) return src;
  const file = manifest[`src/assets/${src.slice(6)}`]?.file;
  return file && `/${file}`;
};
// The posts per language: from the backend, or else the backup copy the
// site itself falls back to (src/api/backup-posts.json), so the post pages
// and the sitemap match what visitors see either way
async function postLists() {
  if (API) {
    try {
      const lists = {};
      for (const lang of LANGUAGES) {
        const response = await fetch(`${API}/posts?lang=${lang}`);
        if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
        lists[lang] = await response.json();
      }
      return lists;
    } catch (error) {
      console.warn(`prerender: blog API unavailable (${API}), using the backup posts:`, error.message);
    }
  } else {
    console.warn('prerender: no VITE_BLOG_API, using the backup posts');
  }
  const backup = JSON.parse(fs.readFileSync(path.join(root, 'src', 'api', 'backup-posts.json'), 'utf8'));
  return Object.fromEntries(LANGUAGES.map((lang) => [lang, (backup[lang] ?? backup[DEFAULT_LANG]).list]));
}

const posts = [];
const lists = await postLists();
for (const lang of LANGUAGES) {
  for (const post of lists[lang]) {
    const photo = post.photos?.[0];
    const image = photoUrl(photo?.large ?? photo?.src);
    const head = buildPostHead(post, lang, translator(lang), image);
    const dir = path.join(dist, lang, 'blog', post.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), renderHead(head, lang));
    count += 1;
    if (lang === DEFAULT_LANG) posts.push({ path: `blog/${post.slug}`, priority: 0.6, lastmod: (post.updatedAt ?? post.date)?.slice(0, 10), image: image && new URL(image, SITE_URL).href });
  }
}

// sitemap.xml with hreflang alternates for every page and post, and each
// page's share image and hero photo (Google Images finds them through it)
const today = new Date().toISOString().slice(0, 10);
const pageImages = (page) => [
  page.ogImage && `${SITE_URL}/og/${page.ogImage}`,
  page.hero && manifest[page.hero]?.file && `${SITE_URL}/${manifest[page.hero].file}`,
  page.image,
].filter(Boolean);
const urls = [...Object.values(pages), ...posts].flatMap((page) => LANGUAGES.map((lang) => [
  '  <url>',
  `    <loc>${pageUrl(lang, page.path)}</loc>`,
  ...LANGUAGES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${pageUrl(l, page.path)}" />`),
  `    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl(DEFAULT_LANG, page.path)}" />`,
  ...[...new Set(pageImages(page))].map((src) => `    <image:image><image:loc>${escape(src)}</image:loc></image:image>`),
  `    <lastmod>${page.lastmod ?? today}</lastmod>`,
  `    <priority>${page.priority.toFixed(1)}</priority>`,
  '  </url>',
].join('\n')));
fs.writeFileSync(path.join(dist, 'sitemap.xml'), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ...urls,
  '</urlset>',
  '',
].join('\n'));

// The manifest was only needed here; don't publish the build's file map.
fs.rmSync(path.join(dist, '.vite'), { recursive: true, force: true });

console.log(`prerender: ${count} pages (${posts.length} blog posts per language) + sitemap.xml (${SITE_URL})`);
