import { useEffect, useRef, useState } from 'react';

import { PORTFOLIOS, preloadImages } from './pile-photos.js';

const NONE = [];

// The prints lie on a grid of square cells, one per cell. Each is a
// standard photo format (3:2 or 2:3) and well bigger than its cell, so even
// turned and shifted they overlap their neighbours and nothing shows
// between them.
const LONG_SIDE = 1.95; // in cells
const SHORT_SIDE = LONG_SIDE * (2 / 3);
const MAX_TURN = 9; // degrees
const MAX_SHIFT = 0.08; // in cells

// The edge around each photo: a white border like a photo print (lying
// flat, no shadow), or the dark film mount of the landing collage.
const EDGES = {
  white: 'bg-[#f4f2ee] p-[3px] ring-1 ring-black/10',
  dark: 'bg-[#141416] p-1 shadow-lg shadow-black/50 ring-1 ring-white/10',
};

// Cell size: a little smaller on small screens.
const cellSize = (width, height) => Math.round(Math.min(132, Math.max(84, 0.087 * Math.max(width, height))));

// The load-in: the prints are laid down one by one in a wipe from the top
// left to the bottom right, each WIPE_STEP ms after the cell before it on
// the diagonal. Each appears solid at once (a fade would turn the
// overlapping prints see-through for a moment) and settles from a little
// too big to its size.
const WIPE_STEP = 56;
const DROP = [
  { opacity: 0, scale: '1.06' },
  { opacity: 1, scale: '1.06', offset: 0.01, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
  { opacity: 1, scale: '1' },
];
const DROP_TIMING = { duration: 200, fill: 'backwards' };

// With `pages`, one cell in every PAGE_EVERY holds a page of text instead of
// a photo, on a staggered pattern (each row shifted by PAGE_STEP), so the
// pages spread evenly over the pile instead of clumping.
const PAGE_EVERY = 5;
const PAGE_STEP = 2;

// A seeded random (mulberry32): the same seed lays the same pile, so a
// render can be recreated exactly.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(list, random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// The prints for `count` cells, shuffled anew on every visit: the photos in
// a random order (repeating once they run out), each turned, shifted and
// stacked at random. Pages of text, if any, are dealt in among them: always
// upright (portrait), and lying a little higher in the pile.
function layPrints(photos, count, columns, pages, seed) {
  const random = seed == null ? Math.random : seeded(seed);
  const between = (min, max) => min + random() * (max - min);
  const order = shuffled(photos, random);
  const texts = shuffled(pages, random);
  let photo = 0;
  let text = 0;
  return Array.from({ length: count }, (_, i) => {
    const onPattern = (i % columns + PAGE_STEP * Math.floor(i / columns)) % PAGE_EVERY === 0;
    const page = texts.length && onPattern ? texts[text++ % texts.length] : null;
    const landscape = !page && random() < 0.6;
    return {
      key: i,
      page,
      src: page ? null : order[photo++ % order.length],
      width: landscape ? LONG_SIDE : SHORT_SIDE,
      height: landscape ? SHORT_SIDE : LONG_SIDE,
      shiftX: between(-MAX_SHIFT, MAX_SHIFT),
      shiftY: between(-MAX_SHIFT, MAX_SHIFT),
      turn: between(-MAX_TURN, MAX_TURN),
      zIndex: Math.floor((page ? 0.4 + 0.6 * random() : random()) * count),
    };
  });
}

function useScreen() {
  const read = () => ({ width: window.innerWidth, height: window.innerHeight });
  const [screen, setScreen] = useState(read);
  useEffect(() => {
    const onResize = () => setScreen(read());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return screen;
}

/**
 * PrintPile
 * A pile of prints from one portfolio (`portfolio`: 'event' or 'night')
 * covering its parent, after the Mi media login page. The photos
 * have white edges like real prints, or with `edge="dark"` the dark
 * film-mount frames of the landing collage.
 * `photos` (a list of urls) can stand in for a portfolio, and
 * `pages` ({ title, body } texts) deals printed pages of text in among the
 * photos, the same size as the prints. A `seed` (a number) makes the
 * shuffle repeatable: same seed and screen size, same pile. `scale` makes
 * the prints (and pages) bigger or smaller than usual. `height` (px) lays
 * the pile at least that tall, for a parent taller than the screen.
 *
 * Load-in: the prints are laid down one by one, each appearing solid and
 * settling from a little too big, in a wipe from the top left to the
 * bottom right. The wipe waits until the photos are in (1.5 s at most),
 * so it runs through in one go; a print whose photo is still missing then
 * appears as soon as it arrives, so no half-loaded photos show. With
 * `still` the prints simply show, without the wipe.
 */
export default function PrintPile({ portfolio, photos: ownPhotos, pages = NONE, seed, scale = 1, edge = 'white', height: minHeight = 0, still: stillPile = false, onStart, onDone }) {
  const photos = ownPhotos ?? PORTFOLIOS[portfolio] ?? NONE;
  const { width, height } = useScreen();
  const cell = Math.round(cellSize(width, height) * scale);
  // One cell more on every side, so the edges are covered too.
  const columns = Math.ceil(width / cell) + 2;
  const rows = Math.ceil(Math.max(height, minHeight) / cell) + 2;
  // Laid out once, for the largest grid this visit needs.
  const [prints, setPrints] = useState(() => layPrints(photos, columns * rows, columns, pages, seed));
  useEffect(() => {
    if (prints.length < columns * rows) setPrints(layPrints(photos, columns * rows, columns, pages, seed));
  }, [photos, pages, seed, columns, rows, prints.length]);

  // The wipe waits until the photos are in (or MAX_WAIT in pile-photos.js
  // has passed), so it runs through in one go instead of stalling on slow
  // photos. Prints ready before then wait in `waiting`.
  const wipeStart = useRef(null);
  const waiting = useRef([]);

  // Drops print `i`: when the wipe reaches its cell, or right away if the
  // wipe is already past it. (Marked as shown for scripts/blog-cover.mjs.)
  const drop = (frame, i) => {
    frame.dataset.shown = '1';
    frame.style.opacity = '1';
    if (stillPile || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const diagonal = (i % columns) + Math.floor(i / columns);
    const delay = Math.max(0, wipeStart.current + diagonal * WIPE_STEP - performance.now());
    frame.animate(DROP, { ...DROP_TIMING, delay });
  };
  // A photo counts as in once it's decoded, ready to paint: a print shown
  // before that is a white edge round nothing for a moment (all of them at
  // once when the photos were already downloaded: a flash of white).
  const painted = (img, i) => {
    if (img.dataset.decoding) return;
    img.dataset.decoding = '1';
    const frame = img.parentElement;
    img.decode().catch(() => {}).then(() => arrived(frame, i));
  };
  const arrived = (frame, i) => {
    if (!frame || frame.dataset.arrived) return;
    frame.dataset.arrived = '1';
    if (wipeStart.current == null) waiting.current.push([frame, i]);
    else drop(frame, i);
  };
  // `onStart(ms)` is called as the wipe starts, with how long it takes (0
  // with reduced motion), e.g. to fade something in alongside it; `onDone`
  // as the last prints settle, e.g. to bring the hero's text in after it.
  const onStartRef = useRef(onStart);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onStartRef.current = onStart;
    onDoneRef.current = onDone;
  });
  useEffect(() => {
    let cancelled = false;
    let doneTimer;
    preloadImages([...new Set(photos)]).then(() => {
      if (cancelled) return;
      wipeStart.current = performance.now();
      waiting.current.splice(0).forEach(([frame, i]) => drop(frame, i));
      const still = stillPile || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const wipe = still ? 0 : (columns - 1 + rows - 1) * WIPE_STEP + DROP_TIMING.duration * 0.6;
      onStartRef.current?.(wipe);
      doneTimer = setTimeout(() => onDoneRef.current?.(), wipe);
    });
    return () => {
      cancelled = true;
      clearTimeout(doneTimer);
    };
    // Once per pile: `drop` only reads refs and the grid size.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos]);

  return (
    <div
      aria-hidden="true"
      data-pile=""
      className="absolute isolate grid"
      style={{ left: -cell, top: -cell, gridTemplateColumns: `repeat(${columns}, ${cell}px)`, gridAutoRows: `${cell}px` }}
    >
      {prints.slice(0, columns * rows).map((print) => (
        <div key={print.key} className="relative" style={{ zIndex: print.zIndex }}>
          <div
            // A page has nothing to load, so it shows straight away.
            ref={print.page ? (frame) => arrived(frame, print.key) : undefined}
            className={`absolute left-1/2 top-1/2 overflow-hidden rounded-[2px] opacity-0 ${
              print.page ? 'bg-[#f2ede1] text-[#1d1d1f] shadow-lg shadow-black/50 ring-1 ring-black/10' : EDGES[edge]
            }`}
            style={{
              width: print.width * cell,
              height: print.height * cell,
              transform: `translate(-50%, -50%) translate(${print.shiftX * cell}px, ${print.shiftY * cell}px) rotate(${print.turn}deg)`,
            }}
          >
            {print.page ? (
              <Page page={print.page} cell={cell} />
            ) : (
              <img
                // A photo that's already in (preloaded from the landing,
                // see pile-photos.js) shows with the page, not a beat later.
                ref={(img) => {
                  if (img?.complete && img.naturalWidth) painted(img, print.key);
                }}
                src={print.src}
                alt=""
                decoding="async"
                // After the featured print and the page itself.
                fetchPriority="low"
                onLoad={(e) => painted(e.currentTarget, print.key)}
                // A photo that fails still gets its (empty) print on the pile.
                onError={(e) => arrived(e.currentTarget.parentElement, print.key)}
                className="size-full rounded-[1px] object-cover"
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// A printed page: a headline and a paragraph, set in proportion to the cell
// so it scales with the pile.
function Page({ page, cell }) {
  return (
    <div className="flex size-full flex-col" style={{ padding: cell * 0.1, fontSize: cell * 0.072 }}>
      <span className="font-mono uppercase tracking-[0.2em] text-black/60" style={{ fontSize: '0.8em' }}>
        {page.kicker}
      </span>
      <span className="mt-[0.4em] font-black uppercase leading-[0.95] tracking-tight" style={{ fontSize: '1.45em' }}>
        {page.title}
      </span>
      <span className="mt-[0.5em] h-px w-1/3 gold-bg" />
      <p className="mt-[0.6em] min-h-0 flex-1 overflow-hidden leading-[1.4] text-black/75" lang="nl">
        {page.body}
      </p>
    </div>
  );
}
