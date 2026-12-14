import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Holds a box at the tallest its content has been, so it never shrinks
 * mid-animation (e.g. when the open item of a list is switched quickly,
 * before the last switch has finished). Starts over when the content's
 * width changes, since it re-wraps then.
 *
 * Returns [ref, minHeight]: the ref goes on the content, the min-height on
 * a box around it.
 */
export default function useSteadyHeight() {
  const ref = useRef(null);
  const [minHeight, setMinHeight] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let width = -1;
    let tallest = 0;
    const observer = new ResizeObserver(() => {
      const { width: w, height: h } = el.getBoundingClientRect();
      tallest = w === width ? Math.max(tallest, h) : h;
      width = w;
      setMinHeight(Math.round(tallest));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, minHeight];
}
