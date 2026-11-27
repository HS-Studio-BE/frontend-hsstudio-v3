import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';

import Footer from '../footer.jsx';
import WashiTape from '../general/washi-tape.jsx';
import { DesignMockup } from '../design/blueprint.jsx';
import useCollage, { preloadPage } from './use-collage.js';
import useFooterSnap from '../../lib/use-footer-snap.js';

import eventImg from '../../assets/landing/event.jpg';
// A screenshot of /blog-cover (pages/blog-cover.jsx).
import blogImg from '../../assets/landing/blog-cover.jpg';
import avatarImg from '../../assets/landing/presspic-camera.jpg';
import avatarImg2 from '../../assets/landing/presspic-camera-2.jpg';
import { REEL } from '../video/clips.js';
import FillVideo from '../video/fill-video.jsx';

/**
 * Landing
 * Bento-style landing, 4 columns x 3 rows on desktop:
 *
 *   photo        photo      photo    │ about
 *   blog       │ video      video    │ about
 *   blog       │ design     design   │ contact
 *
 * Slots (left/top/center/right/bottom) own the grid placement and the
 * hover-grow behavior; content (which photo/title/link sits in which slot)
 * is bound separately below so the two can be rearranged independently.
 * All tiles share the same frame, caption and hover reveal; what fills the
 * frame differs: a photo, the looping reel (video) or a drawn blueprint
 * (design & web, until there are screenshots of real projects) or a note
 * with the contact details (contact). Each is a doorway (photo/video/design
 * → their portfolio, blog → the blog, about → about, contact → contact). Hovering a tile grows its row/column
 * tracks (shrinking the others), lifts it, dims its neighbours, and reveals
 * a short description + CTA. Below md it becomes an Instagram-style feed,
 * with the footer at the end.
 *
 * On arrival the prints are laid down one by one like a collage being
 * made, and a click takes it apart before navigating (use-collage.js).
 *
 * Every tile (and every mobile slide) is mounted like the about portrait:
 * a dark film-mount frame, with the text written on its bottom strip
 * rather than over the photo.
 */
const SLOTS = {
  left: { area: 'md:col-start-1 md:col-span-1 md:row-start-2 md:row-span-2', tape: 'right-6 rotate-3' },
  top: { area: 'md:col-start-1 md:col-span-3 md:row-start-1 md:row-span-1', tape: 'left-1/3 -rotate-2', wide: true },
  center: { area: 'md:col-start-2 md:col-span-2 md:row-start-2 md:row-span-1', tape: 'left-1/2 -translate-x-1/2 rotate-1' },
  right: { area: 'md:col-start-4 md:col-span-1 md:row-start-1 md:row-span-2', tape: 'right-6 rotate-3' },
  bottom: { area: 'md:col-start-2 md:col-span-2 md:row-start-3 md:row-span-1', tape: 'left-12 -rotate-3', wide: true },
  corner: { area: 'md:col-start-4 md:col-span-1 md:row-start-3 md:row-span-1', tape: 'left-1/2 -translate-x-1/2 -rotate-2' },
};

// Mobile only: feed posts alternate their tilt and tape, like prints in a stack.
const MOBILE_FRAMES = [
  { tilt: '-rotate-2', tape: 'left-8 -rotate-6' },
  { tilt: 'rotate-2', tape: 'right-8 rotate-3' },
  { tilt: '-rotate-1', tape: 'left-1/2 -translate-x-1/2 rotate-1' },
];

const CONTENT = {
  photo: {
    no: 1,
    // Straight to a side: '/foto' only redirects there, and that redirect
    // showed a beat of empty page (just the footer) mid-transition.
    to: '/foto/event',
    image: eventImg,
    // Alt texts say what search engines can't see: whose work, and where
    altKey: 'seo.alt.photoTile',
    titleKey: 'landing.photoTitle',
    descKey: 'landing.photoDescription',
    ctaKey: 'landing.cta',
  },
  video: {
    no: 2,
    to: '/video',
    video: REEL,
    titleKey: 'landing.videoTitle',
    descKey: 'landing.videoDescription',
    ctaKey: 'landing.videoCta',
  },
  design: {
    no: 3,
    to: '/design-web',
    mockup: true,
    titleKey: 'navbar.design',
    descKey: 'landing.designDescription',
    ctaKey: 'landing.designCta',
  },
  blog: {
    no: 4,
    to: '/blog',
    image: blogImg,
    altKey: 'seo.alt.blogTile',
    titleKey: 'navbar.blog',
    descKey: 'landing.blogDescription',
    ctaKey: 'landing.blogCta',
  },
  about: {
    no: 5,
    to: '/about',
    // The about section's press picture, with the same hover: the second
    // shot crossfades in, framed from the top, slightly desaturated.
    image: avatarImg,
    hoverImage: avatarImg2,
    imageClass: 'object-top grayscale-8 contrast-[1.03]',
    altKey: 'seo.alt.aboutTile',
    titleKey: 'navbar.about',
    descKey: 'landing.aboutDescription',
    ctaKey: 'landing.aboutCta',
  },
  contact: {
    no: 6,
    to: '/contact',
    note: true,
    titleKey: 'navbar.contact',
    descKey: 'landing.contactDescription',
    ctaKey: 'landing.contactCta',
  },
};

// Which content sits in which slot — edit this to rearrange the grid.
const LAYOUT = {
  left: 'blog',
  top: 'photo',
  center: 'video',
  right: 'about',
  bottom: 'design',
  corner: 'contact',
};

// Order of the mobile feed.
const MOBILE_ORDER = ['photo', 'video', 'design', 'about', 'blog', 'contact'];

// How much a hovered slot's own tracks grow — every slot occupies its own
// column(s)/row(s), so growing those and leaving the rest at 1fr shrinks
// everything else automatically.
const GROW = 1.7;
// Tracks are wrapped in minmax(0, …) so a shrinking row/column can actually
// go below its content's natural min size instead of forcing the whole
// grid to grow past the viewport (the classic CSS grid "blowout").
const track = (n) => `minmax(0, ${n}fr)`;
const COLS = {
  default: `${track(1)} ${track(1)} ${track(1)} ${track(1)}`,
  left: `${track(GROW)} ${track(1)} ${track(1)} ${track(1)}`,
  top: `${track(1)} ${track(1)} ${track(1)} ${track(1)}`,
  bottom: `${track(1)} ${track(GROW)} ${track(GROW)} ${track(1)}`,
  corner: `${track(1)} ${track(1)} ${track(1)} ${track(GROW)}`,
  right: `${track(1)} ${track(1)} ${track(1)} ${track(GROW)}`,
  center: `${track(1)} ${track(GROW)} ${track(GROW)} ${track(1)}`,
};
const ROWS = {
  default: `${track(1)} ${track(1)} ${track(1)}`,
  left: `${track(1)} ${track(1)} ${track(GROW)}`,
  top: `${track(GROW)} ${track(1)} ${track(1)}`,
  bottom: `${track(1)} ${track(1)} ${track(GROW)}`,
  corner: `${track(1)} ${track(1)} ${track(GROW)}`,
  right: `${track(GROW)} ${track(1)} ${track(1)}`,
  center: `${track(1)} ${track(GROW)} ${track(1)}`,
};

export default function Landing() {
  return (
    <>
      <DesktopLanding />
      <MobileLanding />
    </>
  );
}

function DesktopLanding() {
  const [hovered, setHovered] = useState(null);
  const { lang } = useParams();
  const { t } = useTranslation();

  const { ref: collageRef, leave } = useCollage();

  // Desktop: the page snaps between the bento and the footer (the footer's
  // wrapper in layout.jsx is the second snap point), with a pull before it
  // moves on (see lib/use-footer-snap.js).
  const pullRef = useFooterSnap();

  // Each tile's width once the hover-grow has finished, read from an
  // invisible copy of the grid that jumps straight to the end layout. The
  // caption lays its text out at that width from the start, so it doesn't
  // re-wrap (two lines, then one) while the tile is still growing.
  const ghostRef = useRef(null);
  const [finalWidths, setFinalWidths] = useState({});
  useLayoutEffect(() => {
    const measure = () => {
      const widths = {};
      ghostRef.current?.querySelectorAll('[data-ghost]').forEach((el) => {
        widths[el.dataset.ghost] = el.getBoundingClientRect().width;
      });
      setFinalWidths(widths);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [hovered]);

  const isDimmed = (slot) => hovered !== null && hovered !== slot;
  const cols = COLS[hovered ?? 'default'];
  const rows = ROWS[hovered ?? 'default'];

  return (
    // Outer: the snap point, standing still, its black showing through the
    // gap the pull opens at the bottom. Inner: the element the pull moves
    // (the grid's own transition is busy with the hover-grow).
    <div className="hidden bg-black md:block md:snap-start">
      <div ref={pullRef} className="relative">
        {/* The end layout, for measuring only (see finalWidths) */}
        <div
          ref={ghostRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute inset-0 hidden gap-4 p-3 pt-4 md:grid md:h-screen md:grid-cols-(--cols) md:grid-rows-(--rows)"
          style={{ '--cols': cols, '--rows': rows }}
        >
          {Object.keys(LAYOUT).map((slot) => <div key={slot} data-ghost={slot} className={SLOTS[slot].area} />)}
        </div>
        <div
          ref={collageRef}
          className={`hidden w-full gap-4 overflow-hidden bg-black p-3 pt-4 md:grid md:h-screen md:grid-cols-(--cols) md:grid-rows-(--rows) md:transition-[grid-template-columns,grid-template-rows] md:duration-1400 md:ease-[cubic-bezier(0.22,1,0.36,1)]`}
          style={{ '--cols': cols, '--rows': rows }}
          onMouseLeave={() => setHovered(null)}
        >
          {Object.entries(LAYOUT).map(([slot, contentKey]) => (
            <Tile
              key={slot}
              slot={slot}
              area={SLOTS[slot].area}
              tape={SLOTS[slot].tape}
              tile={CONTENT[contentKey]}
              active={hovered === slot}
              finalWidth={hovered === slot ? finalWidths[slot] : undefined}
              dimmed={isDimmed(slot)}
              lang={lang}
              t={t}
              onEnter={() => {
                setHovered(slot); preloadPage(CONTENT[contentKey].to); 
              }}
              onLeave={leave}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * MobileLanding
 * Small screens get an Instagram-style feed in the site's print style: the
 * same six tiles as posts that snap into place one by one, each a dark
 * film-mount print with tape and a slight tilt, a post header (avatar,
 * handle, typed "Nº") and a caption. Each post is a
 * doorway to its page. The footer closes the feed.
 *
 * Dots down the right edge show which post you're on (the footer has the
 * last one); tapping one scrolls to that post.
 */
function MobileLanding() {
  const { lang } = useParams();
  const { t } = useTranslation();
  const { ref: collageRef, leave } = useCollage();
  const feedRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // The feed's stops: the posts, then the footer.
  const stops = () => [...feedRef.current.querySelectorAll('[data-feed-stop]')];

  // The post you're on is the one nearest the middle of the screen; the
  // footer's dot takes over once the footer reaches the middle.
  const onScroll = () => {
    const feed = feedRef.current;
    if (!feed) return;
    const middle = feed.getBoundingClientRect().top + feed.clientHeight / 2;
    const boxes = stops().map((stop) => stop.getBoundingClientRect());
    const off = (box) => Math.abs(box.top + box.height / 2 - middle);
    let index = 0;
    boxes.slice(0, -1).forEach((box, i) => {
      if (off(box) < off(boxes[index])) index = i;
    });
    if (boxes.at(-1).top < middle) index = boxes.length - 1;
    setActiveIndex(index);
  };

  const scrollTo = (index) => stops()[index]?.scrollIntoView({ behavior: 'smooth', block: index === FEED_STOPS - 1 ? 'start' : 'center' });

  return (
    <div className="relative md:hidden">
      {/* Layout hides its own <Footer/> on mobile for the home route, since
          it's rendered here at the end of the feed. */}
      <div
        ref={feedRef}
        onScroll={onScroll}
        className="scrollbar-hidden h-dvh w-full snap-y snap-mandatory overflow-y-auto overflow-x-hidden bg-black"
      >
        <div className="px-5 pt-24 pb-20">
          {/* Kept to a phone's width: on a small tablet a full-width post
              would be taller than the screen. */}
          <div ref={collageRef} className="mx-auto max-w-md space-y-14">
            {MOBILE_ORDER.map((contentKey, index) => (
              <MobilePost
                key={contentKey}
                tile={CONTENT[contentKey]}
                frame={MOBILE_FRAMES[index % MOBILE_FRAMES.length]}
                no={index + 1}
                lang={lang}
                t={t}
                onLeave={leave}
              />
            ))}
          </div>
        </div>

        <div data-feed-stop="" className="snap-start">
          <Footer />
        </div>
      </div>

      {/* Which post you're on: a row of still white dots, and one gold dot
          that glides along them to the current post. */}
      <div className="pointer-events-none absolute right-1 top-1/2 z-30 flex -translate-y-1/2 flex-col">
        {[...MOBILE_ORDER, 'footer'].map((key, index) => (
          <button
            key={key}
            type="button"
            aria-label={key === 'footer' ? t('landing.footerLabel') : t(CONTENT[key].titleKey)}
            aria-current={index === activeIndex}
            onClick={() => scrollTo(index)}
            className="pointer-events-auto flex size-4 items-center justify-center"
          >
            <span className="size-1.5 rounded-full bg-white/35" />
          </button>
        ))}
        <span
          aria-hidden="true"
          className="absolute left-1 top-1 size-2 rounded-full gold-bg shadow-[0_0_8px_1px_rgba(251,184,31,0.5)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateY(${activeIndex}rem)` }}
        />
      </div>
    </div>
  );
}

// The posts and the footer.
const FEED_STOPS = MOBILE_ORDER.length + 1;

const FEED_HANDLE = 'hendriksenechal';

function MobilePost({ tile, frame, no, lang, t, onLeave }) {
  const to = `/${lang}${tile.to}`;
  return (
    <Link to={to} onClick={(e) => onLeave(e, to)} data-print="" data-feed-stop="" className="group block snap-center snap-always">
      <article
        className={`relative rounded-[2px] border border-white/10 bg-[#141416] shadow-xl shadow-black/50 transition-[rotate] duration-500 ease-out active:rotate-0 ${frame.tilt}`}
      >
        <WashiTape className={frame.tape} />

        {/* Post header */}
        <div className="flex items-center gap-2.5 px-3 pt-3 pb-2.5">
          <img
            src={avatarImg}
            alt=""
            className="h-7 w-7 rounded-full border border-gold-300/50 object-cover object-top"
          />
          <span className="text-xs font-semibold text-white/90">{FEED_HANDLE}</span>
          <span aria-hidden="true" className="ml-auto font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
            Nº 0{no}
          </span>
        </div>

        {/* The print itself, inset in the mount */}
        <div className="px-2.5">
          <div className="relative aspect-4/5 overflow-hidden rounded-[1px] bg-neutral-950">
            <TileMedia tile={tile} t={t} />
          </div>
        </div>

        {/* Caption: the title as the "username" line, then the description */}
        <div className="px-3 pt-3.5 pb-4">
          <h2 className="flex items-center gap-2.5 text-base font-extrabold uppercase leading-none tracking-tight text-white/90">
            <span aria-hidden="true" className="block h-0.5 w-4 shrink-0 rounded-full gold-bg" />
            {t(tile.titleKey)}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-white/55">{t(tile.descKey)}</p>
          <span className="mt-3 inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest">
            <span className="gold-text">{t(tile.ctaKey)}</span>
            <ArrowRight className="h-3.5 w-3.5 animate-nudge-x text-gold-300" strokeWidth={2.5} aria-hidden="true" />
          </span>
        </div>
      </article>
    </Link>
  );
}

function Tile({ slot, area, tape, tile, active, finalWidth, dimmed, lang, t, onEnter, onLeave }) {
  const to = `/${lang}${tile.to}`;
  return (
    <Link
      to={to}
      onClick={(e) => onLeave(e, to)}
      data-print=""
      onMouseEnter={onEnter}
      onFocus={onEnter}
      data-slot={slot}
      className={`group relative flex flex-col min-h-64 md:min-h-0 rounded-[2px] border border-white/10 bg-[#141416] p-2.5 lg:p-3 outline-none transition-[opacity,box-shadow] duration-1000 ease-out focus-visible:ring-2 focus-visible:ring-gold-300 ${area} ${
        active ? 'z-10 shadow-[0_25px_70px_-20px_rgba(0,0,0,0.7)]' : 'z-0 shadow-xl shadow-black/50'
      } ${dimmed ? 'opacity-70' : 'opacity-100'}`}
    >
      <WashiTape className={tape} />

      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[1px] bg-neutral-950">
        <TileMedia
          tile={tile}
          t={t}
          active={active}
          wide={SLOTS[slot].wide}
          // The photos zoom in on hover; the contact note doesn't (zoomed,
          // its edges and margins would be cut off by the frame).
          className={`transition-all duration-1400 ease-out ${active && !tile.note ? 'scale-105' : 'scale-100'} ${dimmed ? 'grayscale' : ''}`}
        />
      </div>

      <Caption tile={tile} t={t} revealed={active} finalWidth={finalWidth} />
    </Link>
  );
}

// What fills a tile's frame: the drawn blueprint (design), the contact
// note (contact), the looping reel (video, muted) or the photo.
function TileMedia({ tile, t, wide = false, className = '' }) {
  const fill = `absolute inset-0 h-full w-full object-cover ${className}`;
  if (tile.mockup) return <DesignMockup wide={wide} className={className} />;
  if (tile.note) return <ContactNote t={t} className={className} />;
  if (tile.video) {
    return (
      <FillVideo
        portrait
        src={tile.video}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={t(tile.titleKey)}
        className={className}
      />
    );
  }
  if (tile.hoverImage) {
    // Like the about portrait: the second shot fades in over the first on
    // hover, with the same zoom.
    return (
      <>
        <img src={tile.image} alt={t(tile.altKey ?? tile.titleKey)} loading="lazy" className={`${fill} ${tile.imageClass ?? ''}`} />
        <img
          src={tile.hoverImage}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className={`${fill} ${tile.imageClass ?? ''} opacity-0 group-hover:opacity-100`}
        />
      </>
    );
  }
  return <img src={tile.image} alt={t(tile.altKey ?? tile.titleKey)} loading="lazy" className={`${fill} ${tile.imageClass ?? ''}`} />;
}

// Greetings the contact note rolls through on hover.
const GREETINGS = ['Hello', 'Bonjour', 'Hola', 'Ciao', 'Hallo', 'Olá', 'Hej', 'Ahoj'];

// The contact tile's fill: a sheet of paper with a greeting written on it,
// a label above and the ways to reach me typed underneath.
//
// The whole sheet scales as one, like a print being resized: it's laid out
// in em, and its font size follows the tile (16px for a tile of 316 x 222,
// its size at rest on a 1440 x 900 screen, and in proportion to whichever
// side is relatively shorter). So whether the tile grows on hover or is
// squeezed by a neighbour, every line keeps its size relative to the rest
// and the greeting stays in the middle.
//
// On hover the greeting rolls through other languages, like a split-flap
// board, and lands back on the page's own, with the tile growing (the same
// 1.4s and easing as the grid); leaving snaps the reel back unseen (it
// starts and ends on the same word).
function ContactNote({ t, className = '' }) {
  const own = t('landing.contactNote');
  const reel = [own, ...GREETINGS.filter((word) => word.toLowerCase() !== own.toLowerCase()), own];
  return (
    <div aria-hidden="true" className={`paper absolute inset-0 text-neutral-900 [container-type:size] ${className}`}>
      {/* Three rows, the outer two equal, so the greeting sits in the
          middle; its block has the gold rule's space above it as well as
          the rule below, so the word itself is what's centred. */}
      <div className="absolute inset-0 grid grid-rows-[1fr_auto_1fr] p-[1em] text-[min(5.06cqw,7.2cqh)]">
        <span className="self-start font-mono text-[0.5625em] uppercase tracking-[0.3em] text-black/60">HS Studio · Gent</span>
        <div className="pt-[0.875em]">
          <span className="block h-[1.1em] overflow-hidden text-[2.47em] font-black uppercase leading-[1.1] tracking-tight">
            <span
              style={{ '--reel': `${-(reel.length - 1) * 1.1}em` }}
              className="flex flex-col transition-none group-hover:translate-y-(--reel) group-hover:transition-transform group-hover:duration-1400 group-hover:ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              {reel.map((word, i) => (
                <span key={i} className="block h-[1.1em] whitespace-nowrap">{word}</span>
              ))}
            </span>
          </span>
          <span className="mt-[0.75em] block h-[0.125em] w-[2.5em] rounded-full gold-bg transition-[width] duration-700 ease-out group-hover:w-[4em]" />
        </div>
        <span className="flex flex-col gap-[0.36em] self-end font-mono text-[0.6875em] tracking-widest text-black/55">
          <span>info@hsstudio.be</span>
          <span>+32 478 68 30 11</span>
        </span>
      </div>
    </div>
  );
}

/**
 * Caption
 * Written on the frame's bottom strip, under the photo, like a note on a
 * polaroid: the title with the typed "Nº" label beside it, then the
 * description and CTA - which on desktop only open up on hover (`revealed`),
 * and on the mobile reel are always shown.
 */
function Caption({ tile, t, no = tile.no, revealed, large = false, nudge = false, finalWidth }) {
  // The text's width once the tile has finished growing: the tile's final
  // width minus everything around the text (frame padding etc.). Kept after
  // the hover ends, so the text doesn't re-wrap on the way out either.
  const boxRef = useRef(null);
  const [textWidth, setTextWidth] = useState();
  useLayoutEffect(() => {
    const box = boxRef.current;
    const frame = box?.closest('[data-print]');
    if (!finalWidth || !box || !frame) return;
    // (The box reaches 8px past the text on the right, so the arrow's hover
    // nudge isn't clipped; that strip isn't text width.)
    setTextWidth(finalWidth - (frame.offsetWidth - box.clientWidth) - 8);
  }, [finalWidth]);

  return (
    <div className={large ? 'px-1 pt-3.5 pb-1' : 'px-1 pt-2.5 pb-0.5 lg:pt-3'}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2
          className={`flex items-center gap-2.5 font-extrabold uppercase leading-none tracking-tight text-white/90 ${
            large ? 'text-lg' : 'text-sm lg:text-base xl:text-lg'
          }`}
        >
          {/* Small gold accent bar - stretches out when the tile is active. */}
          <span
            aria-hidden="true"
            className={`block h-0.5 shrink-0 rounded-full gold-bg transition-all duration-700 ease-out ${
              revealed ? 'w-8' : 'w-4'
            }`}
          />
          {t(tile.titleKey)}
        </h2>
        <span aria-hidden="true" className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
          Nº 0{no}
        </span>
      </div>

      <div
        className={`grid transition-all duration-1000 ease-out ${
          revealed ? (large ? 'mt-2.5' : 'mt-3') + ' grid-rows-[1fr] opacity-100' : 'mt-0 grid-rows-[0fr] opacity-0'
        }`}
      >
        {/* Pinned to the bottom of the opening space, so the text rises up
            into view from below instead of dropping down from the top. The
            link sits beside the description, in the bottom-right corner. */}
        <div ref={boxRef} className="-mr-2 flex min-h-0 flex-col justify-end overflow-hidden pr-2">
          <div
            style={textWidth ? { width: textWidth } : undefined}
            className={`flex shrink-0 items-end justify-between gap-6 transition-transform duration-1000 ease-out ${revealed ? 'translate-y-0' : 'translate-y-3'}`}>
            <p className={`max-w-md leading-relaxed ${large ? 'text-sm text-white/50' : 'text-xs text-white/60 lg:text-sm'}`}>{t(tile.descKey)}</p>
            <span className={`inline-flex shrink-0 items-center gap-2 font-black uppercase tracking-widest ${large ? 'text-xs' : 'text-[11px]'}`}>
              <span className="gold-text">{t(tile.ctaKey)}</span>
              <ArrowRight
                // `nudge` (mobile reel): the arrow gently nudges, hinting that
                // the whole slide is tappable.
                className={`h-3.5 w-3.5 text-gold-300 transition-transform duration-300 group-hover:translate-x-1 ${
                  nudge ? 'animate-nudge-x' : ''
                }`}
                strokeWidth={2.5}
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
