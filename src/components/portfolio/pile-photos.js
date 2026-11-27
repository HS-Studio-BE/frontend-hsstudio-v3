// The small WebP thumbnails of each portfolio's photos (~15 KB each, made by
// `pnpm photos`), so the heroes' print piles stay light:
// { event: [...urls], night: [...] }.
const FILES = import.meta.glob('../../assets/prtf-*/thumb/*.webp', { eager: true, query: '?url', import: 'default' });

export const PORTFOLIOS = Object.entries(FILES).reduce((all, [path, url]) => {
  const name = path.match(/prtf-([a-z]+)\/thumb/)[1];
  (all[name] ??= []).push(url);
  return all;
}, {});

// Most a page waits on its photos before it shows anyway, so a slow line
// never holds up the navigation for long.
const MAX_WAIT = 1500;

/**
 * Downloads and decodes images ahead of time, so a page that shows them
 * has them at once (instead of its pile popping in after the page). Resolves
 * once all are in, or after MAX_WAIT at the latest; never rejects.
 */
export function preloadImages(urls) {
  const all = Promise.all(urls.map((url) => {
    const img = new Image();
    img.src = url;
    return img.decode().catch(() => {});
  }));
  return Promise.race([all, new Promise((resolve) => setTimeout(resolve, MAX_WAIT))]);
}
