import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ChevronDown } from 'lucide-react';

import Footer from '../footer.jsx';
import WashiTape from '../general/washi-tape.jsx';

import sportImg from '../../assets/landing/sport.jpg';
import eventImg from '../../assets/landing/event.jpg';
import nightlifeImg from '../../assets/landing/nightlife.jpg';
import blogImg from '../../assets/landing/blog.jpg';
import contactImg from '../../assets/landing/contact.jpg';

/**
 * Landing
 * Bento-style landing, 4 columns x 3 rows on desktop:
 *
 *   sport      │ event      event      event
 *   sport      │ blog       blog     │ contact
 *   nightlife    nightlife  nightlife│ contact
 *
 * Slots (left/top/center/right/bottom) own the grid placement and the
 * hover-grow behavior; content (which photo/title/link sits in which slot)
 * is bound separately below so the two can be rearranged independently.
 * All tiles render identically (photo, bottom-aligned title, hover reveal)
 * and are each a doorway (sport/event/nightlife → portfolio, blog → the
 * blog, contact → contact form). Hovering a tile grows its row/column
 * tracks (shrinking the others), lifts it, dims its neighbours, and reveals
 * a short description + CTA. Below md it becomes a reels-style vertical
 * swipe, with the footer folded in as the last slide.
 *
 * Every tile (and every mobile slide) is mounted like the about portrait:
 * a dark film-mount frame, with the text written on its bottom strip
 * rather than over the photo.
 */
const SLOTS = {
  left: { area: 'md:col-start-1 md:col-span-1 md:row-start-1 md:row-span-2', tape: 'right-6 rotate-3' },
  top: { area: 'md:col-start-2 md:col-span-3 md:row-start-1 md:row-span-1', tape: 'left-1/3 -rotate-2' },
  center: { area: 'md:col-start-2 md:col-span-2 md:row-start-2 md:row-span-1', tape: 'left-1/2 -translate-x-1/2 rotate-1' },
  right: { area: 'md:col-start-4 md:col-span-1 md:row-start-2 md:row-span-2', tape: 'right-6 rotate-3' },
  bottom: { area: 'md:col-start-1 md:col-span-3 md:row-start-3 md:row-span-1', tape: 'left-12 -rotate-3' },
};

// The three wide tiles have room for the link beside the description.
const WIDE_SLOTS = ['top', 'center', 'bottom'];

// Mobile only: slides alternate their tilt and tape, like prints in a stack.
const MOBILE_FRAMES = [
  { tilt: '-rotate-2', tape: 'left-8 -rotate-6' },
  { tilt: 'rotate-2', tape: 'right-8 rotate-3' },
  { tilt: '-rotate-1', tape: 'left-1/2 -translate-x-1/2 rotate-1' },
];

const CONTENT = {
  sport: {
    no: 1,
    mm: 200, // estimate: telephoto race action
    to: '/foto/sport',
    image: sportImg,
    titleKey: 'navbar.sport',
    descKey: 'portfolio.sportDescription',
    ctaKey: 'landing.cta',
  },
  event: {
    no: 2,
    mm: 24, // estimate: wide group shot
    to: '/foto/event',
    image: eventImg,
    titleKey: 'navbar.event',
    descKey: 'portfolio.eventDescription',
    ctaKey: 'landing.cta',
  },
  nightlife: {
    no: 3,
    mm: 16, // estimate: ultra-wide stage + crowd
    to: '/foto/nightlife',
    image: nightlifeImg,
    titleKey: 'navbar.nightlife',
    descKey: 'portfolio.nightlifeDescription',
    ctaKey: 'landing.cta',
  },
  blog: {
    no: 4,
    mm: 24, // from the photo's EXIF (RF 24-105mm at 24mm)
    to: '/blog',
    image: blogImg,
    titleKey: 'navbar.blog',
    descKey: 'landing.blogDescription',
    ctaKey: 'landing.blogCta',
  },
  contact: {
    no: 5,
    mm: 50, // estimate: standard portrait
    to: '/contact',
    image: contactImg,
    titleKey: 'navbar.contact',
    descKey: 'landing.contactDescription',
    ctaKey: 'landing.contactCta',
  },
};

// Which content sits in which slot — edit this to rearrange the grid.
const LAYOUT = {
  left: 'sport',
  top: 'event',
  center: 'blog',
  right: 'contact',
  bottom: 'nightlife',
};

// Stacking order for the mobile, one-section-per-screen version.
const MOBILE_ORDER = ['nightlife', 'event', 'sport', 'contact', 'blog'];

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
  bottom: `${track(1)} ${track(1)} ${track(1)} ${track(1)}`,
  right: `${track(1)} ${track(1)} ${track(1)} ${track(GROW)}`,
  center: `${track(1)} ${track(GROW)} ${track(GROW)} ${track(1)}`,
};
const ROWS = {
  default: `${track(1)} ${track(1)} ${track(1)}`,
  left: `${track(GROW)} ${track(1)} ${track(1)}`,
  top: `${track(GROW)} ${track(1)} ${track(1)}`,
  bottom: `${track(1)} ${track(1)} ${track(GROW)}`,
  right: `${track(1)} ${track(1)} ${track(GROW)}`,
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

  const isDimmed = (slot) => hovered !== null && hovered !== slot;
  const cols = COLS[hovered ?? 'default'];
  const rows = ROWS[hovered ?? 'default'];

  return (
    <div
      className="hidden w-full gap-4 overflow-hidden bg-black p-3 pt-4 md:grid md:h-screen md:grid-cols-(--cols) md:grid-rows-(--rows) md:transition-[grid-template-columns,grid-template-rows] md:duration-1400 md:ease-[cubic-bezier(0.22,1,0.36,1)]"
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
          dimmed={isDimmed(slot)}
          lang={lang}
          t={t}
          onEnter={() => setHovered(slot)}
        />
      ))}
    </div>
  );
}

// One more "slide" beyond the tiles, for the footer folded into the end of
// the reel - only a shared index for the dot rail and scroll math.
const FOOTER_INDEX = MOBILE_ORDER.length;

/**
 * MobileLanding
 * Full-screen, one-section-per-viewport version for small screens: swipe
 * (or scroll) vertically through the same tiles reels/shorts-style, with
 * scroll-snap doing the paging. A bouncing chevron hints that the page is
 * scrollable until the visitor moves past the first section, and a dot
 * rail on the right edge tracks + lets you jump to the current section
 * (or the footer, folded in as one final, taller slide).
 */
function MobileLanding() {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);
  const { lang } = useParams();
  const { t } = useTranslation();

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    // Tiles are exactly one viewport tall; the footer slide is taller, so
    // clamp to its own dot once scrolled into it.
    const index = Math.min(Math.round(el.scrollTop / el.clientHeight), FOOTER_INDEX);
    setActiveIndex((prev) => (prev === index ? prev : index));
  };

  const scrollToIndex = (index) => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTo({ top: index * el.clientHeight, behavior: 'smooth' });
  };

  return (
    <div className="relative md:hidden">
      {/* Layout hides its own <Footer/> on mobile for the home route, since
          it's rendered here as the reel's last slide. */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="scrollbar-hidden h-dvh w-full snap-y snap-mandatory overflow-y-auto overflow-x-hidden bg-black"
      >
        {MOBILE_ORDER.map((contentKey, index) => (
          <MobileSlide
            key={contentKey}
            tile={CONTENT[contentKey]}
            frame={MOBILE_FRAMES[index % MOBILE_FRAMES.length]}
            lang={lang}
            t={t}
          />
        ))}

        <div className="snap-start">
          <Footer />
        </div>
      </div>

      {/* Side page indicator */}
      <div className="pointer-events-none absolute right-3 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-2.5">
        {MOBILE_ORDER.map((contentKey, index) => (
          <button
            key={contentKey}
            type="button"
            aria-label={t(CONTENT[contentKey].titleKey)}
            aria-current={index === activeIndex}
            onClick={() => scrollToIndex(index)}
            className={`pointer-events-auto rounded-full transition-all duration-300 ${
              index === activeIndex ? 'h-5 w-1.5 gold-bg' : 'h-1.5 w-1.5 bg-white/40'
            }`}
          />
        ))}
        <button
          type="button"
          aria-label={t('landing.footerLabel', 'Footer')}
          aria-current={activeIndex === FOOTER_INDEX}
          onClick={() => scrollToIndex(FOOTER_INDEX)}
          className={`pointer-events-auto rounded-full transition-all duration-300 ${
            activeIndex === FOOTER_INDEX ? 'h-5 w-1.5 gold-bg' : 'h-1.5 w-1.5 bg-white/40'
          }`}
        />
      </div>

      {/* Swipe-down hint */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-6 z-30 flex flex-col items-center gap-1 text-white transition-opacity duration-500 ${
          activeIndex === 0 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="text-[10px] font-black uppercase tracking-widest text-white/80">
          {t('landing.swipeDown')}
        </span>
        <ChevronDown className="h-5 w-5" aria-hidden="true" />
      </div>
    </div>
  );
}

function MobileSlide({ tile, frame, lang, t }) {
  return (
    // A print centred on the screen, ~70% of its height: room around it for
    // the navbar, swipe hint, tape and tilt.
    <Link
      to={`/${lang}${tile.to}`}
      className="relative flex h-dvh w-full snap-start snap-always items-center justify-center px-5 pt-6"
    >
      <div className={`relative flex h-[70dvh] w-full flex-col rounded-[2px] border border-white/10 bg-[#141416] p-2.5 shadow-xl shadow-black/50 ${frame.tilt}`}>
        <WashiTape className={frame.tape} />
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-[1px] bg-neutral-950">
          <img
            src={tile.image}
            alt={t(tile.titleKey)}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>

        <Caption tile={tile} t={t} revealed large nudge />
      </div>
    </Link>
  );
}

function Tile({ slot, area, tape, tile, active, dimmed, lang, t, onEnter }) {
  return (
    <Link
      to={`/${lang}${tile.to}`}
      onMouseEnter={onEnter}
      onFocus={onEnter}
      data-slot={slot}
      className={`group relative flex flex-col min-h-64 md:min-h-0 rounded-[2px] border border-white/10 bg-[#141416] p-2.5 lg:p-3 outline-none transition-[opacity,box-shadow] duration-1000 ease-out focus-visible:ring-2 focus-visible:ring-gold-300 ${area} ${
        active ? 'z-10 shadow-[0_25px_70px_-20px_rgba(0,0,0,0.7)]' : 'z-0 shadow-xl shadow-black/50'
      } ${dimmed ? 'opacity-70' : 'opacity-100'}`}
    >
      <WashiTape className={tape} />

      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[1px] bg-neutral-950">
        <img
          src={tile.image}
          alt={t(tile.titleKey)}
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover transition-all duration-1400 ease-out ${
            active ? 'scale-105' : 'scale-100'
          } ${dimmed ? 'grayscale' : ''}`}
        />
      </div>

      <Caption tile={tile} t={t} revealed={active} wide={WIDE_SLOTS.includes(slot)} />
    </Link>
  );
}

/**
 * Caption
 * Written on the frame's bottom strip, under the photo, like a note on a
 * polaroid: the title with the typed "Nº · mm" label beside it, then the
 * description and CTA - which on desktop only open up on hover (`revealed`),
 * and on the mobile reel are always shown.
 */
function Caption({ tile, t, revealed, large = false, nudge = false, wide = false }) {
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
        <span aria-hidden="true" className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
          Nº 0{tile.no} · {tile.mm}mm
        </span>
      </div>

      <div
        className={`grid transition-all duration-1000 ease-out ${
          revealed ? (large ? 'mt-2.5' : 'mt-3') + ' grid-rows-[1fr] opacity-100' : 'mt-0 grid-rows-[0fr] opacity-0'
        }`}
      >
        {/* Wide tiles: link on the right of the description; otherwise below. */}
        <div className={`overflow-hidden ${wide ? 'flex items-end justify-between gap-6' : ''}`}>
          <p className={`max-w-md leading-relaxed ${large ? 'text-sm text-white/50' : 'text-xs text-white/60 lg:text-sm'}`}>{t(tile.descKey)}</p>
          <span className={`${wide ? 'shrink-0' : 'mt-2'} inline-flex items-center gap-2 font-black uppercase tracking-widest ${large ? 'text-xs' : 'text-[11px]'}`}>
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
  );
}
