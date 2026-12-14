import { useEffect, useRef } from 'react';

// How far (in wheel pixels, ~6 notches of a mouse wheel) you have to keep
// scrolling down from the top before the page moves on to the footer.
const PULL_THRESHOLD = 600;

/**
 * A one-screen page that snaps to its footer, on desktop (the landing, the
 * login and the contact page): the page is two snap points, its first screen
 * (`md:snap-start`) and the footer's wrapper (`md:snap-end`). Browsers snap
 * in the scroll's direction, so on its own any nudge would jump to the
 * footer; instead, scrolling down at the end of the page's content (its top,
 * for a page that fits on one screen) builds up a "pull" - the screen gives
 * a little and springs back - and only a scroll past PULL_THRESHOLD carries
 * on to the footer. A page taller than the screen scrolls through as usual
 * until its content ends; it can add a `md:snap-end` marker at the bottom of
 * its snap point, so scrolling back up from the footer lands there. The page scrolls inside
 * SimpleBar's wrapper, not the document, so this all goes on that.
 *
 * Returns the ref for the element the pull moves: inside the snap point,
 * which stands still (so its background shows through the gap the pull
 * opens at the bottom).
 */
export default function useFooterSnap() {
  const pullRef = useRef(null);

  useEffect(() => {
    const scroller = document.querySelector('.simplebar-content-wrapper') ?? document.documentElement;
    const desktop = window.matchMedia('(min-width: 48rem)');
    let pull = 0;
    let idle;

    const setPull = (px, settle) => {
      const el = pullRef.current;
      if (!el) return;
      el.style.transition = settle ? 'translate 600ms cubic-bezier(0.22,1,0.36,1)' : 'translate 90ms linear';
      el.style.translate = px ? `0 ${-px}px` : '';
    };
    const release = () => {
      pull = 0;
      setPull(0, true);
    };

    // Where the page's own content ends: the scroll position at which the
    // bottom of the screen reaches the top of the footer. 0 for a page that
    // fits on one screen; further down for one that grew (the contact form
    // with its toggles open).
    const contentEnd = () => {
      const point = pullRef.current?.parentElement;
      if (!point) return 0;
      const bottom = point.getBoundingClientRect().bottom - scroller.getBoundingClientRect().top + scroller.scrollTop;
      return Math.max(0, bottom - scroller.clientHeight);
    };

    const onWheel = (e) => {
      if (!desktop.matches || e.deltaY <= 0) return;
      const end = contentEnd();
      const top = scroller.scrollTop;
      if (top > end + 2) return; // already in the footer
      const delta = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
      if (top < end - 2) {
        // Still above the end: scroll on as usual, but stop at the end, so
        // one wheel turn can't run on past it into the footer. (At most one
        // notch away, so no smooth scroll: a short one doesn't always start.)
        if (top + delta > end) {
          e.preventDefault();
          scroller.scrollTo({ top: end });
        }
        return;
      }
      e.preventDefault();
      pull += delta;
      clearTimeout(idle);
      if (pull >= PULL_THRESHOLD) {
        release();
        scroller.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' });
        return;
      }
      setPull(Math.min(pull * 0.1, 56), false);
      idle = setTimeout(release, 260);
    };

    const applySnap = () => {
      scroller.style.scrollSnapType = desktop.matches ? 'y mandatory' : '';
    };
    applySnap();
    desktop.addEventListener('change', applySnap);
    scroller.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      clearTimeout(idle);
      desktop.removeEventListener('change', applySnap);
      scroller.removeEventListener('wheel', onWheel);
      scroller.style.scrollSnapType = '';
    };
  }, []);

  return pullRef;
}
