import { useLayoutEffect, useRef } from 'react';

// Each bracket's shape, as a mask over the gold gradient
const shape = (d) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 6 16'><path d='${d}' fill='none' stroke='black' stroke-width='1.5'/></svg>`,
  )}")`;
const SHAPES = { left: shape('M6 1H1v14h5'), right: shape('M0 1h5v14H0') };

/**
 * One of the two corner brackets that frame a gold label (as a frame in a
 * camera's viewfinder): put one before the label and one with
 * `side="right"` after it, as siblings. Labels whose text isn't gold use the
 * FocusMark instead. Sized to the label's text.
 *
 * The gold runs as one gradient from the left bracket, through the text, to
 * the right one: the left bracket measures the three and sets each one's
 * share of that gradient (its background size and position).
 *
 * The label's letter-spacing also trails its last letter, so the right
 * bracket is pulled in by `trail` (the label's tracking) to sit as close as
 * the left one.
 */
export default function FrameMark({ side = 'left', trail = '0.35em', className = '' }) {
  const ref = useRef(null);
  const right = side === 'right';

  useLayoutEffect(() => {
    const left = ref.current;
    const parent = left?.parentElement;
    if (right || !parent) return undefined;
    const spread = () => {
      const end = parent.querySelector('[data-frame="right"]');
      if (!end) return;
      const from = left.getBoundingClientRect().left;
      const width = end.getBoundingClientRect().right - from;
      for (const child of parent.children) {
        child.style.backgroundSize = `${width}px 100%`;
        child.style.backgroundPosition = `${from - child.getBoundingClientRect().left}px 0`;
      }
    };
    spread();
    const observer = new ResizeObserver(spread);
    observer.observe(parent);
    for (const child of parent.children) observer.observe(child);
    return () => observer.disconnect();
  }, [right]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-frame={side}
      style={{
        maskImage: SHAPES[side],
        WebkitMaskImage: SHAPES[side],
        ...(right ? { marginLeft: `calc(-1 * ${trail})` } : {}),
      }}
      className={`block h-[1.5em] w-[0.56em] shrink-0 bg-(image:--background-image-gold-gradient-text) bg-no-repeat [mask-size:100%_100%] ${className}`}
    />
  );
}
