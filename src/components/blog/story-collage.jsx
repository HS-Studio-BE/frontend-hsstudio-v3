import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { MONO, no, photoAlt } from './blog-ui.js';
import { layPrint } from '../home/use-collage.js';
import WashiTape from '../general/washi-tape.jsx';

/**
 * A story's body as a collage over the full width, row by row: rows of
 * three and two pieces (tall or wide photos, paragraphs, the artist and
 * venue cards), with a quote now and then as a break over the full width.
 *
 * Every piece in a row comes out the same height: the row finds the
 * tallest height at which its pieces fit the width side by side (photos
 * as wide as their shape makes them at that height, text pages as wide as
 * their text needs), up to a set maximum. So a row of three wide photos
 * and one of a tall photo and a page both look right, and rows of two come
 * out narrower than rows of three and sit centred, like bricks. Rows lie
 * just over the edge of the row above.
 *
 * The layout comes from the body's rows ({ kind: 'row', items }, see
 * api/blog.js); a story without them gets rows dealt automatically (three,
 * two, three...). On phones it all runs down one column.
 *
 * `series`: a photo post's photos alone, all of them in their order.
 */
export default function StoryCollage({ post, notes = {}, series = false, onOpen, t }) {
  const blocks = structure(post, series);
  const md = useMedia('(min-width: 768px)');
  const box = useRef(null);
  const width = useWidth(box);
  useLayDown(box, post.slug);

  // A story on a phone: the texts full width, the photos between them
  // small, two by two, so it scrolls quickly. An odd one out goes over the
  // full width, under the pairs and above them in turn
  if (!md && !series) {
    return (
      <div ref={box} className="flex flex-col gap-8">
        {phoneRuns(blocks).map((run, r) =>
          run.kind === 'photos' ? (
            <div key={r} className="flex flex-col gap-4">
              {phoneRows(run).map((row, w) => (
                <div key={w} className="flex items-center justify-center gap-3">
                  {row.map(({ item, j }) => {
                    const ratio = ratioOf(post.photos[item.i]);
                    return (
                      // Side by side as wide as their shape, so a pair comes out the same height;
                      // a tall one alone kept to most of the screen's height, centred
                      <div
                        key={j}
                        className="min-w-0"
                        style={row.length === 1 ? { width: `min(100%, ${60 / ratio}svh)` } : { flex: `${1 / ratio} 1 0` }}
                      >
                        <Print item={{ ...item, shape: null, ratio }} tilt={TILTS[(r + j) % TILTS.length]} post={post} compact onOpen={onOpen} t={t} />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : run.kind === 'quote' ? (
            <Break key={r} text={run.text} />
          ) : run.kind === 'venue' && !run.items ? (
            post.place ? <VenueBreak key={r} place={post.place} /> : null
          ) : (
            <div key={r} className="relative z-20">
              <Piece item={run.item} k={run.k} post={post} notes={notes} onOpen={onOpen} t={t} />
            </div>
          ),
        )}
      </div>
    );
  }

  let n = 0; // running piece number, for tilts and labels
  return (
    <div ref={box} className="flex flex-col gap-8 md:gap-0">
      {blocks.map((block, b) => {
        if (block.kind === 'quote') return <Break key={b} text={block.text} />;
        if (block.kind === 'venue') return post.place ? <VenueBreak key={b} place={post.place} /> : null;
        const sizes = md && width ? fitRow(block.items, width, post, notes) : null;
        return (
          <div key={b} className={`flex flex-col items-center gap-8 md:flex-row md:items-start md:justify-center md:gap-6 ${b ? 'md:-mt-3' : ''}`}>
            {block.items.map((item, j) => {
              const k = n++;
              return (
                <div
                  key={j}
                  // Text on top, so no print ever covers it.
                  className={`relative w-full shrink-0 md:w-auto ${item.kind === 'photo' ? 'z-10' : 'z-20'}`}
                  style={sizes ? { width: sizes.widths[j], marginTop: DROPS[k % DROPS.length] } : undefined}
                >
                  <Piece item={item} k={k} height={sizes?.height} post={post} notes={notes} white={series} onOpen={onOpen} t={t} />
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

/**
 * The collage's pieces in reading order for a phone: each text or card on
 * its own, and the photos between two texts together as one run.
 */
function phoneRuns(blocks) {
  const runs = [];
  let k = 0;
  blocks.forEach((block) => {
    if (block.kind !== 'row') {
      runs.push(block);
      return;
    }
    block.items.forEach((item) => {
      const last = runs.at(-1);
      if (item.kind === 'photo') {
        if (last?.kind === 'photos') last.items.push(item);
        else runs.push({ kind: 'photos', items: [item] });
      } else runs.push({ kind: 'piece', item, k });
      k += 1;
    });
  });
  // Where each odd run's big photo goes: last, then first, and so on
  let odd = 0;
  runs.forEach((run) => {
    if (run.kind !== 'photos' || run.items.length % 2 === 0) return;
    if (run.items.length === 1) run.big = 0;
    else {
      run.big = odd % 2 === 0 ? run.items.length - 1 : 0;
      odd += 1;
    }
  });
  return runs;
}

// A phone run's photos as lines: pairs, and the big one alone
function phoneRows(run) {
  const rows = [];
  let pair = [];
  run.items.forEach((item, j) => {
    if (j === run.big) rows.push([{ item, j }]);
    else {
      pair.push({ item, j });
      if (pair.length === 2) {
        rows.push(pair);
        pair = [];
      }
    }
  });
  if (pair.length) rows.push(pair);
  return rows;
}

// Height over width of a photo, from its real size (square if unknown)
const ratioOf = (photo) => (photo?.width && photo?.height ? photo.height / photo.width : 1);

// ------------------------------------------------------------------ sizing

const GAP = 24; // px between pieces in a row
const MAX_HEIGHT = 420; // px: no row taller than this
const MIN_HEIGHT = 220;
const DROPS = [0, 14, 6, 18, 2, 10, 20]; // px, so no row reads as a line

// Height over width of each photo shape, and what a print adds around the
// photo (mount and caption strip).
const SHAPES = { tall: 1.25, wide: 2 / 3 };
const PRINT = { x: 26, y: 55 };
// A text page: its padding and header, and how much room a character takes
// (at 15px on a 27px line), with some slack so it never overflows.
const PAGE = { x: 64, y: 72, head: 50, heading: 40, char: 7.4, line: 27, slack: 1.12, minWidth: 300, maxWidth: 440 };

// The width a piece needs to be `h` tall.
function widthAt(item, h, post, notes) {
  if (item.kind === 'photo') return (h - PRINT.y) / SHAPES[item.shape] + PRINT.x;
  const { chars, heading } = textOf(item, post, notes);
  const lines = Math.max(1, Math.floor((h - PAGE.y - PAGE.head - (heading ? PAGE.heading : 0)) / PAGE.line));
  // Kept between a narrow and a wide page: a long text rather comes out a
  // little taller than its row than crowding the photos out of it.
  return Math.min(PAGE.maxWidth, Math.max(PAGE.minWidth, (chars * PAGE.char * PAGE.slack) / lines + PAGE.x));
}

// How much text a page holds.
function textOf(item, post) {
  if (item.kind === 'artist') {
    const a = post.artist;
    return { chars: (a?.about?.length ?? 0) + 120, heading: true };
  }
  if (item.kind === 'venue') return { chars: (post.place?.about?.length ?? 0) + 160, heading: true };
  return { chars: item.text?.length ?? 0, heading: Boolean(item.heading) };
}

/**
 * The height a row's pieces share and each one's width: the tallest that
 * fits `width` side by side (up to MAX_HEIGHT); if even MIN_HEIGHT doesn't
 * fit, everything is scaled down to fit.
 */
function fitRow(items, width, post, notes) {
  const gaps = GAP * (items.length - 1);
  const total = (h) => items.reduce((sum, item) => sum + widthAt(item, h, post, notes), 0) + gaps;
  let height = MAX_HEIGHT;
  while (height > MIN_HEIGHT && total(height) > width) height -= 4;
  let widths = items.map((item) => widthAt(item, height, post, notes));
  const over = total(height) / width;
  if (over > 1) {
    widths = widths.map((w) => w / over);
    height = Math.round(height / over);
  }
  return { height, widths };
}

// The width of an element, kept up to date.
function useWidth(ref) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const watch = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return width;
}

/**
 * The pieces (`[data-print]` in `ref`) laid down like the landing's collage
 * and the blog's board (layPrint): each comes in from a little above,
 * tilted and slightly too big, settles, and gets its tape pressed on. The
 * whole page in one go as it opens, one piece after the other in reading
 * order (after the cover up top); the breaks (`[data-break]`) fade up in
 * their turn. Nothing waits for scrolling. Reduced motion: none.
 */
const LAY_START = 450; // ms, after the cover
const LAY_STEP = 90; // ms between pieces

function useLayDown(ref, key) {
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const running = [...box.querySelectorAll('[data-print], [data-break]')].flatMap((piece, k) => {
      const delay = LAY_START + k * LAY_STEP;
      if (piece.hasAttribute('data-print')) return layPrint(piece, k, delay);
      return [piece.animate(
        [{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'none' }],
        { duration: 900, delay, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' },
      )];
    });
    return () => running.forEach((animation) => animation.cancel());
  }, [ref, key]);
}

// Whether a media query matches, kept up to date.
function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const change = () => setMatches(list.matches);
    change();
    list.addEventListener('change', change);
    return () => list.removeEventListener('change', change);
  }, [query]);
  return matches;
}

// ------------------------------------------------------------------ structure

/**
 * The body as rows and breaks. A body laid out by hand (with rows, or with
 * its photos placed in order between the texts, as the editor's layout grid
 * does) keeps its rows and breaks; paragraphs, photos and the artist card
 * outside a row are cut into rows where they stand, and the photos no block shows are spread evenly
 * after the rows and paragraphs, so every photo of the story is on the page. Any other story is
 * dealt automatically: its text in order, the photos spread evenly between
 * it, the artist and venue cards after the first paragraph and halfway, cut
 * into rows of three and two, every quote and the venue card a break.
 * Photos go tall or wide by their real shape when it's known.
 */
const BREAKS = ['quote', 'venue'];
function structure(post, series) {
  // A photo's place: tall or wide by its shape (else alternating)
  const photoPiece = (i, j = i) => {
    const p = post.photos[i];
    const shape = p?.width && p?.height ? (p.height > p.width ? 'tall' : 'wide') : j % 3 === 1 ? 'tall' : 'wide';
    return { kind: 'photo', i, shape };
  };

  // A photo post: the whole series in order, the first photo too, its
  // texts staying above in the header
  if (series) return rowsOf(post.photos.map((_, i) => photoPiece(i)), { lone: true });

  // Laid out by hand: rows, or photos (and cards) placed in order
  if (post.body.some((block) => ['row', 'photos', 'artist'].includes(block.kind))) {
    // Photo 0 opens the post; the rest count as shown once a block uses them
    const used = new Set([0]);
    post.body.forEach((block) => {
      if (block.kind === 'photos') block.of.forEach((i) => used.add(i));
      block.items?.forEach((item) => item.kind === 'photo' && used.add(item.i));
    });

    // The body in order: its rows and breaks, and the loose paragraphs and
    // photos between them
    const sequence = [];
    let heading = null;
    post.body.forEach((block) => {
      if (block.kind === 'heading') heading = block.text;
      else if (block.kind === 'text') {
        sequence.push({ kind: 'text', heading, text: block.text });
        heading = null;
      } else if (block.kind === 'photos') {
        // Photo 0 is already the opening photo
        sequence.push(...block.of.filter((i) => i > 0 && post.photos[i]).map((i) => photoPiece(i)));
      } else if (block.kind === 'artist') {
        if (post.artist) sequence.push(block);
      } else sequence.push(block);
    });

    // The photos no block shows, spread evenly after the rows and paragraphs
    const rest = post.photos.map((_, i) => i).filter((i) => !used.has(i)).map((i, j) => photoPiece(i, j));
    const anchors = sequence.filter((item) => item.kind === 'row' || item.kind === 'text').length;
    const blocks = [];
    let loose = [];
    const flush = () => {
      blocks.push(...rowsOf(loose));
      loose = [];
    };
    let seen = 0;
    let dealt = 0;
    sequence.forEach((item) => {
      if (item.kind === 'row' || BREAKS.includes(item.kind)) {
        flush();
        blocks.push(item);
      } else loose.push(item);
      if (item.kind === 'row' || item.kind === 'text') {
        seen += 1;
        const upTo = Math.round((seen * rest.length) / anchors);
        loose.push(...rest.slice(dealt, upTo));
        dealt = upTo;
      }
    });
    loose.push(...rest.slice(dealt));
    flush();
    return blocks;
  }

  const texts = [];
  let heading = null;
  post.body.forEach((block) => {
    if (block.kind === 'heading') heading = block.text;
    else if (block.kind === 'quote') texts.push(block);
    else if (block.kind === 'text') {
      texts.push({ kind: 'text', heading, text: block.text });
      heading = null;
    }
  });
  const cards = [post.artist && { kind: 'artist' }, post.place && { kind: 'venue' }].filter(Boolean);
  cards.forEach((card, j) => texts.splice(Math.min(texts.length, j ? Math.ceil(texts.length / 2) + 1 : 1), 0, card));

  const photos = post.photos.slice(1).map((_, j) => photoPiece(j + 1, j));
  const pieces = texts.filter((text) => !BREAKS.includes(text.kind));
  const line = [];
  let dealt = 0;
  let done = 0;
  texts.forEach((text) => {
    line.push(text);
    if (BREAKS.includes(text.kind)) return;
    done += 1;
    const upTo = Math.round((done * photos.length) / pieces.length);
    line.push(...photos.slice(dealt, upTo));
    dealt = upTo;
  });
  line.push(...photos.slice(dealt));

  // Rows of three, two, three... cut short by each quote.
  const blocks = [];
  let rowItems = [];
  let size = 3;
  const close = () => {
    if (rowItems.length) blocks.push({ kind: 'row', items: rowItems });
    rowItems = [];
  };
  line.forEach((piece) => {
    if (BREAKS.includes(piece.kind)) {
      close();
      blocks.push(piece);
      size = 3;
      return;
    }
    rowItems.push(piece);
    if (rowItems.length === size) {
      close();
      size = size === 3 ? 2 : 3;
    }
  });
  close();
  return blocks;
}

// Pieces cut into rows of three and two (three, two, three...), never a
// row of one when there's more than one piece, unless `lone` lets the
// last piece end the post on its own
function rowsOf(pieces, { lone = false } = {}) {
  const rows = [];
  let size = 3;
  for (let at = 0; at < pieces.length; ) {
    rows.push(pieces.slice(at, at + size));
    at += size;
    size = size === 3 ? 2 : 3;
  }
  const last = rows.at(-1);
  const before = rows.at(-2);
  if (!lone && last?.length === 1 && before) {
    if (before.length === 2) rows.splice(-2, 2, [...before, ...last]);
    else rows.splice(-2, 2, before.slice(0, 2), [before[2], ...last]);
  }
  return rows.map((items) => ({ kind: 'row', items }));
}

// ------------------------------------------------------------------ pieces

const TILTS = ['-rotate-[1.2deg]', 'rotate-[0.8deg]', '-rotate-[0.5deg]', 'rotate-[1.5deg]', '-rotate-[1.6deg]', 'rotate-[0.4deg]', 'rotate-[1.8deg]'];

function Piece({ item, k, height, post, notes, white, onOpen, t }) {
  const tilt = TILTS[k % TILTS.length];
  if (item.kind === 'photo') return <Print item={item} tilt={tilt} post={post} white={white} onOpen={onOpen} t={t} />;
  if (item.kind === 'artist' || item.kind === 'venue') {
    const note = notes[item.kind];
    if (!note) return null;
    // The card stretched to the row's height.
    return (
      <Tilted tilt={tilt} className="flex flex-col [&>aside]:flex [&>aside]:flex-1 [&>aside]:flex-col [&>aside>div]:flex-1" style={{ minHeight: height }}>
        {note}
      </Tilted>
    );
  }
  return <Page item={item} k={k} tilt={tilt} height={height} post={post} />;
}

/**
 * A piece laid at a slight angle that straightens out on hover, smoothly
 * both ways. The tilt sits inside the wrapper that's laid down, so the two
 * movements don't get in each other's way.
 */
function Tilted({ tilt, className = '', style, children }) {
  return (
    // Laid down by useLayDown as the page opens.
    <div data-print="">
      <div className={`relative transition-[rotate,translate,box-shadow] duration-700 ease-out hover:-translate-y-1 hover:rotate-0 ${tilt} ${className}`} style={style}>
        {children}
      </div>
    </div>
  );
}

// The venue between the rows, like a quote: big type straight on the page,
// centred, over the full width.
function VenueBreak({ place }) {
  return (
    <section className="relative z-30 mx-auto my-6 max-w-3xl px-2 text-center md:my-20" data-break="">
      <h2 className="text-4xl font-black uppercase leading-none tracking-tight text-white md:text-6xl">{place.name}</h2>
      <p className="mt-4 flex items-center justify-center gap-2.5 text-sm font-semibold text-white/60">
        <span aria-hidden="true" className="block h-0.5 w-5 rounded-full gold-bg" />
        {[place.type, place.city].filter(Boolean).join(' · ')}
        <span aria-hidden="true" className="block h-0.5 w-5 rounded-full gold-bg" />
      </p>
      {place.about ? <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/70 md:text-lg">{place.about}</p> : null}
    </section>
  );
}

// A quote between the rows, over the full width: big type, gold marks.
function Break({ text }) {
  return (
    <figure className="relative z-30 mx-auto my-6 max-w-4xl px-2 text-center md:my-20" data-break="">
      <span aria-hidden="true" className="gold-text mx-auto block h-12 font-serif text-[7rem] leading-none md:h-16 md:text-[9rem]">“</span>
      <blockquote className="mt-4 text-3xl font-black uppercase leading-[1.05] tracking-tight text-white md:text-5xl">{text}</blockquote>
      <span aria-hidden="true" className="mx-auto mt-8 block h-0.5 w-16 rounded-full gold-bg" />
    </figure>
  );
}

// A paragraph on a sheet of paper, taped down, as tall as its row.
function Page({ item, k, tilt, height, post }) {
  return (
    <Tilted tilt={tilt}>
      <WashiTape className={k % 2 ? 'right-10 rotate-3' : 'left-10 -rotate-6'} />
      <div className="paper rounded-[2px] px-7 py-8 text-neutral-900 shadow-2xl shadow-black/60 ring-1 ring-black/10 md:px-8 md:py-9" style={{ minHeight: height }}>
        <p className={`text-black/60 ${MONO}`}>{post.place?.name ?? ''} · {no(k + 1)}</p>
        {item.heading ? (
          <h2 className="mt-4 text-xl font-black uppercase leading-none tracking-tight md:text-2xl">{item.heading}</h2>
        ) : null}
        <span aria-hidden="true" className="mt-4 block h-0.5 w-8 rounded-full gold-bg" />
        <p className="mt-4 text-[15px] leading-[1.8] text-black/75">{item.text}</p>
      </div>
    </Tilted>
  );
}

// A photo as a dark-mounted print (or a white polaroid, for a photo post),
// opening in the lightbox.
// `compact`: small, in the phone grid.
function Print({ item, tilt, post, white, compact = false, onOpen, t }) {
  const photo = post.photos[item.i];
  if (!photo) return null;
  return (
    <Tilted tilt={tilt}>
      {compact ? null : <WashiTape className={item.i % 2 ? 'left-8 -rotate-6' : 'right-8 rotate-6'} />}
      <button
        type="button"
        onClick={() => onOpen(item.i)}
        aria-label={t('blog.post.enlarge', { n: item.i + 1 })}
        className={`group block w-full cursor-zoom-in rounded-[2px] ${compact ? 'p-1.5' : 'p-3'} shadow-2xl shadow-black/60 focus-visible:outline-2 focus-visible:outline-gold-300 ${
          white ? 'bg-[#f4f2ee] ring-1 ring-black/10' : 'border border-white/10 bg-[#141416]'
        }`}
      >
        <span className="relative block overflow-hidden rounded-[1px] bg-neutral-950" style={{ aspectRatio: `1 / ${SHAPES[item.shape] ?? item.ratio}` }}>
          <img src={photo.src} alt={photoAlt(post, t)} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-1400 ease-out group-hover:scale-105" />
        </span>
        <span className={`${compact ? 'hidden' : 'flex'} items-center justify-between px-1 pt-3 pb-0.5 ${white ? 'text-black/60' : 'text-white/55'} ${MONO}`}>
          <span>{no(item.i + 1)}</span>
          <span>{white ? post.place?.city : post.place?.name}</span>
        </span>
      </button>
    </Tilted>
  );
}
