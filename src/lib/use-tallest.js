import { useLayoutEffect, useRef, useState } from 'react';

/**
 * The height of the tallest of a list's elements, kept up to date as they
 * re-wrap (e.g. on resize). `register(i)` is the ref for the i-th one.
 *
 * Used where one item of a list opens at a time (the services index, the
 * why-me reasons): the open one is given this height, so the list stays
 * the same height whichever is open, instead of jumping with each copy's
 * length.
 */
export default function useTallest() {
  const items = useRef([]);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const els = items.current.filter(Boolean);
    const measure = () => setHeight(Math.max(0, ...els.map((el) => el.offsetHeight)));
    measure();
    const observer = new ResizeObserver(measure);
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const register = (i) => (el) => {
    items.current[i] = el;
  };
  return [register, height];
}
