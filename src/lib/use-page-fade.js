import { useEffect, useLayoutEffect, useRef } from 'react';

/**
 * usePageFade
 * A soft change of background between pages, wherever it changes: the new
 * page's background comes up slowly out of the old one's colour instead of
 * jumping to it.
 *
 * The background of a page is whatever is painted behind its content at the
 * left edge, halfway down the screen (fixed bars left out): the first
 * element there, from the inside out, with a solid colour or a gradient
 * (whose first colour counts). It's noted on every pointer press and key
 * press, so the colour you left is known whatever started the navigation
 * (a link, a print being lifted off first, the back button).
 *
 * On a new page, if its background differs, a veil in the old colour is
 * laid just behind the new page's content (inside the element that carries
 * the background) and cleared over FADE ms. The content itself is never
 * veiled. Lazy pages are waited for, frame by frame, up to a second. Not on
 * the first page, not with reduced motion, and not while a page runs a
 * change of its own (data-page-swap: the photo portfolio's day/night swap,
 * which fades through the new side's colour itself).
 *
 * `outlet`: a ref to the element the pages render in.
 */
const FADE = 1400;

export default function usePageFade(outlet, pathname) {
  const last = useRef(null);
  const first = useRef(true);

  // Note the background you're on whenever you might be about to leave it.
  useEffect(() => {
    const note = () => {
      const found = backdrop(outlet.current);
      if (found) last.current = found.color;
    };
    const settle = setTimeout(note, 400);
    window.addEventListener('pointerdown', note, true);
    window.addEventListener('keydown', note, true);
    window.addEventListener('popstate', note, true);
    return () => {
      clearTimeout(settle);
      window.removeEventListener('pointerdown', note, true);
      window.removeEventListener('keydown', note, true);
      window.removeEventListener('popstate', note, true);
    };
  }, [outlet, pathname]);

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    const from = last.current;
    if (!from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (document.querySelector('[data-page-swap]')) return undefined;

    let frame = 0;
    let tries = 0;
    let undo = null;
    const start = () => {
      const found = backdrop(outlet.current);
      if (!found) {
        // A lazy page still loading: try again next frame, for a second.
        if (tries++ < 60) frame = requestAnimationFrame(start);
        return;
      }
      last.current = found.color;
      if (found.color !== from) undo = veil(found.element, from);
    };
    start();
    return () => {
      cancelAnimationFrame(frame);
      undo?.();
    };
  }, [outlet, pathname]);
}

// The element painting the page's background behind its content, and its
// colour; null while there's no page in `outlet` yet.
function backdrop(outlet) {
  if (!outlet) return null;
  const y = window.innerHeight / 2;
  const hit = document.elementsFromPoint(4, y).find((el) => outlet.contains(el) && !inFixed(el, outlet));
  for (let el = hit; el && el !== outlet.parentElement; el = el.parentElement) {
    const style = getComputedStyle(el);
    if (opaque(style.backgroundColor)) return { element: el, color: style.backgroundColor };
    const gradient = style.backgroundImage.match(/gradient\(.*?((?:oklch|oklab|rgba?|hsla?|color)\([^)]*\))/);
    if (gradient) return { element: el, color: gradient[1] };
  }
  return null;
}

const inFixed = (el, outlet) => {
  for (let node = el; node && node !== outlet; node = node.parentElement) {
    if (getComputedStyle(node).position === 'fixed') return true;
  }
  return false;
};

// A colour that hides what's behind it (not transparent, not see-through).
const opaque = (color) => {
  if (!color || color === 'transparent') return false;
  const alpha = color.match(/\/\s*([\d.]+%?)\s*\)$/) ?? color.match(/rgba\([^)]*,\s*([\d.]+)\s*\)$/);
  if (!alpha) return true;
  const value = alpha[1].endsWith('%') ? parseFloat(alpha[1]) / 100 : parseFloat(alpha[1]);
  return value > 0.9;
};

// Lays a veil of `color` just behind `element`'s content and clears it.
// Returns a function that takes it away at once.
function veil(element, color) {
  const before = { position: element.style.position, isolation: element.style.isolation };
  if (getComputedStyle(element).position === 'static') element.style.position = 'relative';
  element.style.isolation = 'isolate';

  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, { position: 'absolute', inset: '0', zIndex: '-1', pointerEvents: 'none', background: color });
  element.prepend(layer);

  const animation = layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' });
  let done = false;
  const undo = () => {
    if (done) return;
    done = true;
    animation.cancel();
    layer.remove();
    element.style.position = before.position;
    element.style.isolation = before.isolation;
  };
  animation.finished.then(undo, () => {});
  return undo;
}
