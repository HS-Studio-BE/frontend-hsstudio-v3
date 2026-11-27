// Post-build step, after scripts/prerender.mjs (see package.json).
//
// prerender.mjs gives every page its own <head>, but the body is still the
// empty <div id="root"></div> until JavaScript runs. Google runs it; Bing,
// most AI search tools and link previews mostly don't, and see an empty
// page. This opens every prerendered page of the built site in a headless
// Chrome (or Edge) and writes what the app rendered into the page's HTML.
//
// The copy is kept out of sight (display: none) so visitors see exactly what
// they saw before: the app clears #root when it starts and renders the live
// page. Without JavaScript the copy is shown instead (the <noscript> rule).
// Its scripts, inline styles and animation hooks are stripped, videos don't
// autoplay and images are lazy, so the hidden copy downloads nothing.
//
// Needs a Chrome or Edge on the machine (puppeteer-core doesn't bring one):
// set CHROME_PATH to use another. Without one, the pages keep their empty
// body and the build carries on, with a warning.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { preview } from 'vite';

import { LANGUAGES } from '../src/seo/site-info.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];
const browserPath = CANDIDATES.find((p) => p && fs.existsSync(p));

// Every prerendered page: dist/<lang>/**/index.html
const files = LANGUAGES.flatMap(function walk(dir) {
  const full = path.join(dist, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full, { withFileTypes: true }).flatMap((entry) => {
    const rel = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) return walk(rel);
    return entry.name === 'index.html' ? [rel] : [];
  });
});

// Hides the copy while the app loads; shows it when JavaScript is off.
const HEAD = [
  '<style data-prerender>[data-prerender-content]{display:none}</style>',
  '<noscript><style>[data-prerender-content]{display:block}</style></noscript>',
].join('\n    ');

// Runs in the page: a clean copy of what the app rendered into #root.
function snapshot() {
  const copy = document.getElementById('root').cloneNode(true);
  copy.querySelectorAll('script, style, noscript, iframe, template, canvas').forEach((el) => el.remove());
  copy.querySelectorAll('[style]').forEach((el) => el.removeAttribute('style'));
  copy.querySelectorAll('[data-aos]').forEach((el) => {
    for (const name of el.getAttributeNames()) if (name.startsWith('data-aos')) el.removeAttribute(name);
  });
  copy.querySelectorAll('video').forEach((v) => {
    v.removeAttribute('autoplay');
    v.setAttribute('preload', 'none');
  });
  copy.querySelectorAll('img').forEach((img) => {
    img.setAttribute('loading', 'lazy');
    img.removeAttribute('fetchpriority');
  });
  return copy.innerHTML;
}

async function run() {
  if (!browserPath) {
    console.warn('prerender-content: no Chrome or Edge found (set CHROME_PATH), page bodies left empty');
    return;
  }
  const { default: puppeteer } = await import('puppeteer-core');

  const server = await preview({ root, logLevel: 'silent', preview: { port: 4791, strictPort: false, open: false } });
  const base = server.resolvedUrls.local[0].replace(/\/$/, '');
  const browser = await puppeteer.launch({ executablePath: browserPath, headless: true });

  let done = 0;
  const failed = [];
  const queue = [...files];
  const worker = async () => {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    // No first-visit intro and no motion: the page as it settles
    await page.evaluateOnNewDocument((key) => window.localStorage.setItem(key, '1'), 'hs-intro-seen');
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    for (let file = queue.shift(); file; file = queue.shift()) {
      const route = `/${path.posix.dirname(file)}`;
      try {
        await page.goto(`${base}${route}`, { waitUntil: 'networkidle0', timeout: 30000 });
        await page.waitForFunction(() => document.getElementById('root')?.innerText.trim().length > 100, { timeout: 15000 });
        // Lazy sections and late text settle
        await new Promise((r) => setTimeout(r, 600));
        const html = await page.evaluate(snapshot);
        const target = path.join(dist, file);
        const source = fs.readFileSync(target, 'utf8');
        if (!source.includes('<div id="root"></div>')) throw new Error('no empty #root in the file');
        fs.writeFileSync(target, source
          .replace('</head>', `    ${HEAD}\n  </head>`)
          .replace('<div id="root"></div>', () => `<div id="root"><div data-prerender-content>${html}</div></div>`));
        done += 1;
      } catch (error) {
        failed.push(`${route} (${error.message.split('\n')[0]})`);
      }
    }
    await page.close();
  };

  try {
    await Promise.all(Array.from({ length: 4 }, worker));
  } finally {
    await browser.close();
    await new Promise((r) => server.httpServer.close(r));
  }

  console.log(`prerender-content: ${done} of ${files.length} pages with their content in the HTML`);
  if (failed.length) console.warn(`prerender-content: left empty: ${failed.join(', ')}`);
}

await run();
