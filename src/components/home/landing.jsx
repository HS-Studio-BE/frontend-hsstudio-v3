import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';

import Footer from '../footer.jsx';
import WashiTape from '../general/washi-tape.jsx';

import sportImg from '../../assets/landing/sport.jpg';
import eventImg from '../../assets/landing/event.jpg';
import nightlifeImg from '../../assets/landing/nightlife.jpg';
import blogImg from '../../assets/landing/blog.jpg';
import contactImg from '../../assets/landing/contact.jpg';
import avatarImg from '../../assets/about/presspic-camera.jpg';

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
 * a short description + CTA. Below md it becomes an Instagram-style feed,
 * with the footer at the end.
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

// Mobile only: feed posts alternate their tilt and tape, like prints in a stack.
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

// How far (in wheel pixels, ~6 notches of a mouse wheel) you have to keep
// scrolling down from the top of the desktop landing before it moves on to
// the footer.
const PULL_THRESHOLD = 600;

function DesktopLanding() {
  const [hovered, setHovered] = useState(null);
  const { lang } = useParams();
  const { t } = useTranslation();

  const pullRef = useRef(null);

  // Desktop: the page snaps between the bento and the footer (the footer's
  // wrapper in layout.jsx is the second snap point). Browsers snap in the
  // scroll's direction, so on its own any nudge would jump to the footer;
  // instead, scrolling down from the top builds up a "pull" - the bento
  // gives a little and springs back - and only a scroll past
  // PULL_THRESHOLD carries on to the footer. The page scrolls inside
  // SimpleBar's wrapper, not the document, so this all goes on that.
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

  const isDimmed = (slot) => hovered !== null && hovered !== slot;
  const cols = COLS[hovered ?? 'default'];
  const rows = ROWS[hovered ?? 'default'];

  return (
    // Outer: the snap point, standing still, its black showing through the
    // gap the pull opens at the bottom. Inner: the element the pull moves
    // (the grid's own transition is busy with the hover-grow).
    <div className="hidden bg-black md:block md:snap-start">
      <div ref={pullRef}>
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
      </div>
    </div>
  );
}

/**
 * MobileLanding
 * Small screens get an Instagram-style feed in the site's print style: the
 * same five tiles as posts that snap into place one by one, each a dark
 * film-mount print with tape and a slight tilt, a post header (avatar,
 * handle, typed "Nº · mm") and a caption. Each post is a
 * doorway to its page. The footer closes the feed.
 */
function MobileLanding() {
  const { lang } = useParams();
  const { t } = useTranslation();

  return (
    <div className="md:hidden">
      {/* Layout hides its own <Footer/> on mobile for the home route, since
          it's rendered here at the end of the feed. */}
      <div className="scrollbar-hidden h-dvh w-full snap-y snap-mandatory overflow-y-auto overflow-x-hidden bg-black">
        <div className="px-5 pt-24 pb-20">

          <div className="space-y-14">
            {MOBILE_ORDER.map((contentKey, index) => (
              <MobilePost
                key={contentKey}
                tile={CONTENT[contentKey]}
                frame={MOBILE_FRAMES[index % MOBILE_FRAMES.length]}
                no={index + 1}
                lang={lang}
                t={t}
              />
            ))}
          </div>
        </div>

        <div className="snap-start">
          <Footer />
        </div>
      </div>
    </div>
  );
}

const FEED_HANDLE = 'hendriksenechal';

function MobilePost({ tile, frame, no, lang, t }) {
  return (
    <Link to={`/${lang}${tile.to}`} className="group block snap-center snap-always">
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
          <span aria-hidden="true" className="ml-auto font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
            Nº 0{no} · {tile.mm}mm
          </span>
        </div>

        {/* The print itself, inset in the mount */}
        <div className="px-2.5">
          <div className="relative aspect-4/5 overflow-hidden rounded-[1px] bg-neutral-950">
            <img
              src={tile.image}
              alt={t(tile.titleKey)}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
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
function Caption({ tile, t, no = tile.no, revealed, large = false, nudge = false, wide = false }) {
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
          Nº 0{no} · {tile.mm}mm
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
