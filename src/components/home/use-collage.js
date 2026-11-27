import { startTransition, useCallback, useLayoutEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import { introDone } from '../intro-state.js';
import { PORTFOLIOS, preloadImages } from '../portfolio/pile-photos.js';
import eventPrint from '../../assets/hero/print/event.webp';

// The page behind each landing print (they're lazy routes in main.jsx).
// Loading them ahead - on hover, and at the latest on the click - means the
// page is ready the moment the collage is taken apart. Vite shares these
// modules with the lazy() routes, so nothing loads twice. The photo
// portfolio also gets its hero's photos (the pile and the featured print),
// so the hero shows whole instead of its pile popping in after it.
const PAGES = {
  '/foto/event': () => Promise.all([
    import('../../pages/portfolio/photo-portfolio.jsx'),
    import('../../pages/portfolio/event.jsx'),
    preloadImages([...PORTFOLIOS.event, eventPrint]),
  ]),
  '/video': () => import('../../pages/video.jsx'),
  '/design-web': () => import('../../pages/design-web.jsx'),
  '/blog': () => import('../../pages/blog.jsx'),
  '/about': () => import('../../pages/about.jsx'),
  '/contact': () => import('../../pages/contact.jsx'),
};

// One load per page, however often it's hovered.
const loading = {};

/** Start loading the page behind a landing link ("/nl/video" etc.). */
export function preloadPage(to) {
  const path = to.replace(/^\/[a-z]{2}(?=\/)/, '');
  if (!PAGES[path]) return Promise.resolve();
  loading[path] ??= PAGES[path]().catch(() => {});
  return loading[path];
}

// Each print gets its own fixed tilt and sideways drift, so the collage is
// laid down (and picked up) a little untidily, the same way every time.
const TILTS = [-5, 4, -3, 6, -4];
const DRIFTS = [-24, 18, -12, 26, -18];

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Lays one print down (the n-th, for its tilt and drift) after `delay` ms:
 * it comes in from a little above, tilted and slightly too big, and settles
 * with a small overshoot; then its tape (`[data-tape]`) is pressed on.
 * Returns the animations. Also used by the blog overview.
 */
export function layPrint(print, n, delay) {
  const tilt = TILTS[n % TILTS.length];
  const drift = DRIFTS[n % DRIFTS.length];
  const lay = print.animate(
    [
      { transform: `translate(${drift}px, -48px) rotate(${tilt}deg) scale(1.12)`, opacity: 0 },
      { opacity: 1, offset: 0.45 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 800, delay, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.12)', fill: 'backwards' },
  );
  const tape = print.querySelector('[data-tape]');
  const press = tape?.animate(
    [{ opacity: 0, scale: '1.5' }, { opacity: 0.85, scale: '1' }],
    { duration: 320, delay: delay + 620, easing: 'cubic-bezier(0.3, 0, 0.2, 1)', fill: 'backwards' },
  );
  return press ? [lay, press] : [lay];
}

/**
 * useCollage
 * The landing's prints as a collage being made and taken apart.
 *
 * In: when the landing mounts, the prints (`[data-print]` inside the
 * returned ref's element) are laid down one by one: each comes in from a
 * little above, tilted and slightly too big, and settles into place with a
 * small overshoot; then its tape is pressed on.
 *
 * Out: `leave(event, to)` is the prints' click handler. It holds the
 * navigation, lifts the other prints off first (up, tilted, fading), the
 * clicked one last, and then goes to `to`. Modified clicks (new tab etc.)
 * and reduced motion skip all of it.
 */
export default function useCollage() {
  const ref = useRef(null);
  const leaving = useRef(false);
  const navigate = useNavigate();

  // Only the prints on screen take part (the mobile feed runs on below the
  // fold; animating those would only add waiting time).
  const prints = () => [...(ref.current?.querySelectorAll('[data-print]') ?? [])].filter((p) => {
    const r = p.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
  });

  useLayoutEffect(() => {
    leaving.current = false;
    if (reducedMotion()) return undefined;

    const animations = prints().flatMap((print, i) => layPrint(print, i, 120 + i * 140));

    // On a first visit the logo intro plays first: hold the prints at their
    // starting point (hidden) until it makes way.
    let cancelled = false;
    animations.forEach((a) => a.pause());
    introDone.then(() => {
      if (!cancelled) animations.forEach((a) => a.play());
    });

    return () => {
      cancelled = true;
      animations.forEach((a) => a.cancel());
    };
  }, []);

  const leave = useCallback((event, to) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (leaving.current) return;
    // Go once the page is loaded, as a transition: React keeps the (now
    // empty) landing on screen until the new page can render, instead of
    // swapping in the loading fallback with the footer under it.
    const page = preloadPage(to);
    const go = () => page.then(() => startTransition(() => navigate(to)));
    if (reducedMotion()) {
      go();
      return;
    }
    leaving.current = true;

    const clicked = event.currentTarget.closest('[data-print]') ?? event.currentTarget;
    // The others go first (last laid down, first picked up), the clicked
    // print last.
    const order = [...prints().filter((p) => p !== clicked).reverse(), clicked];

    const animations = order.map((print, i) => {
      const n = prints().indexOf(print);
      const tilt = -TILTS[n % TILTS.length];
      const drift = -DRIFTS[n % DRIFTS.length];
      const last = print === clicked;
      return print.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${drift * 0.3}px, -10px) rotate(${tilt * 0.4}deg) scale(1.03)`, opacity: 1, offset: 0.3 },
          { transform: `translate(${drift}px, -70px) rotate(${tilt}deg) scale(1.08)`, opacity: 0 },
        ],
        { duration: last ? 560 : 480, delay: i * 85 + (last ? 120 : 0), easing: 'cubic-bezier(0.5, 0, 0.75, 0.6)', fill: 'forwards' },
      );
    });

    Promise.all(animations.map((a) => a.finished)).then(go, go);
  }, [navigate]);

  return { ref, leave };
}
