import { useEffect, useRef } from 'react';

// How far (in wheel pixels, ~6 notches of a mouse wheel) you have to keep
// scrolling down from the top before the page moves on to the footer.
const PULL_THRESHOLD = 600;

/**
 * A one-screen page that snaps to its footer, on desktop (the landing and
 * the login page): the page is two snap points, its first screen
 * (`md:snap-start`) and the footer's wrapper (`md:snap-end`). Browsers snap
 * in the scroll's direction, so on its own any nudge would jump to the
 * footer; instead, scrolling down from the top builds up a "pull" - the
 * screen gives a little and springs back - and only a scroll past
 * PULL_THRESHOLD carries on to the footer. The page scrolls inside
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

    const onWheel = (e) => {
      if (!desktop.matches || scroller.scrollTop > 2 || e.deltaY <= 0) return;
      e.preventDefault();
      pull += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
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
