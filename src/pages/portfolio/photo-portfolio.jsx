import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// The two sides of the photo portfolio: event & corporate by day,
// nightlife by night. `no` matches the number on each hero's strip.
const SIDES = {
  day: { path: 'event', no: 1, labelKey: 'navbar.event' },
  night: { path: 'nightlife', no: 2, labelKey: 'navbar.nightlife' },
};

// The swap, in milliseconds: the page on screen goes (OUT), the new page
// comes in (IN). The clock's dial turns over the whole of it.
const OUT_MS = 650;
const IN_MS = 1000;
const SWAP_MS = OUT_MS + IN_MS;

// The label beside the clock is folded away; it opens to show the
// portfolio you're on for a moment - on arrival, and on a swap (old name,
// then the new one) - and folds away again.
const PILL_MS = 400; // the pill opening, resizing or closing
const TEXT_MS = 300; // a label coming in or going
const SHOW_MS = 1800; // how long the name stays up
const PEEK_MS = 700; // on a swap, how long the old name shows first
const ARRIVE_MS = 600; // on arrival, the wait before it opens
const DIAL_MS = 1650; // the dial's turn (see ClockFace)

// What counts as a piece of content: text, buttons, photos and logos, and
// whatever is marked as one whole (data-piece: the hero's featured print).
const PIECES = 'h1, h2, h3, h4, h5, h6, p, li, blockquote, figcaption, dt, dd, a, button, label, figure, picture, img, [data-piece]';

// The pieces of content on screen right now, top of the screen first.
// Only the outermost ones (a list item, not also the link in it), and
// nothing that fills a good part of the screen.
function piecesOnScreen(root) {
  if (!root) return [];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const seen = [...root.querySelectorAll(PIECES)].filter((el) => {
    // A hero's pile goes with the page as a whole: its photos going first
    // would leave their white edges behind, a beige flash before the dark
    if (el.closest('[data-pile]')) return false;
    if (!el.textContent.trim() && !el.matches('figure, picture, img') && !el.querySelector('img')) return false;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) return false;
    if (r.width * r.height > vw * vh * 0.35) return false;
    return el.checkVisibility ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true;
  });
  return seen
    .filter((el) => !seen.some((other) => other !== el && other.contains(el)))
    .map((el) => ({ el, top: el.getBoundingClientRect().top }))
    .sort((a, b) => a.top - b.top);
}

// Waits for the new page's hero after a swap (five seconds at most: the
// old page must not come back while the new one is still being drawn).
function nextHero(old) {
  return new Promise((resolve) => {
    const started = performance.now();
    const look = () => {
      const hero = document.querySelector('[data-nav-hero]');
      if (hero && hero !== old) resolve(hero);
      else if (performance.now() - started > 5000) resolve(null);
      else requestAnimationFrame(look);
    };
    look();
  });
}

/**
 * PhotoPortfolio
 * One photo portfolio with two sides: event & corporate (day) and
 * nightlife (night). Each keeps its own page and URL; a single clock
 * button - a realistic take on the Minecraft clock - swaps between them.
 * The clock's disc carries a day sky with the sun and a night sky with the
 * moon, turning behind a horizon. On a swap the content on screen goes,
 * the new page comes in, and the dial turns from day to night (or back)
 * the whole time; the clock itself stays put. It sits bottom-right and
 * steps aside near the bottom of the page. The name of the portfolio
 * you're on is folded away beside it and only opens up for a moment: on
 * arrival, and on a swap (the old name, then the new one).
 */
export default function PhotoPortfolio() {
  const { t } = useTranslation();
  const { lang } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const isNight = pathname.endsWith(`/${SIDES.night.path}`);
  const [dialNight, setDialNight] = useState(isNight);
  // During a swap: the side it's going to ('day' or 'night'), else false.
  const [busy, setBusy] = useState(false);
  const [hidden, setHidden] = useState(false);

  const pageRef = useRef(null);

  // The folding label: `box` is the side whose width the pill opens to
  // (null: folded), `text` the side whose name shows (null: none).
  const [box, setBox] = useState(null);
  const [text, setText] = useState(null);
  const timers = useRef([]);
  const play = (steps) => {
    timers.current.forEach(clearTimeout);
    timers.current = steps.map(([at, step]) => setTimeout(step, at));
  };
  // Open on `from`, (if `to`, after a moment change to it - calling
  // `onChange` as the old name goes, with the new one coming in as
  // `between` ms run out), then fold.
  const showLabel = (from, to = from, wait = 0, onChange, between = PILL_MS) => {
    let at = wait;
    const steps = [
      [at, () => setBox(from)],
      [(at += PILL_MS), () => setText(from)],
    ];
    if (to !== from) {
      // `onChange` comes as the old name starts to go, and the new name
      // starts to come in TEXT_MS before `between` is up: the two overlap
      // the ends of whatever `onChange` set going (the dial's turn).
      const changeAt = (at += TEXT_MS + PEEK_MS);
      steps.push(
        [
          changeAt,
          () => {
            setText(null);
            onChange?.();
          },
        ],
        [(at += TEXT_MS), () => setBox(to)],
        [(at = Math.max(at + PILL_MS, changeAt + between - TEXT_MS)), () => setText(to)],
      );
    }
    steps.push(
      [(at += TEXT_MS + SHOW_MS), () => setText(null)],
      [(at += TEXT_MS), () => setBox(null)],
    );
    play(steps);
  };
  useEffect(() => {
    showLabel(isNight ? 'night' : 'day', undefined, ARRIVE_MS);
    const pending = timers;
    return () => pending.current.forEach(clearTimeout);
    // Once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Each label's width, so the pill can size itself to the one showing.
  const labelRefs = useRef({});
  const [labelWidths, setLabelWidths] = useState(null);
  useLayoutEffect(() => {
    const { day, night } = labelRefs.current;
    setLabelWidths({ day: day.offsetWidth, night: night.offsetWidth });
  }, [t, lang]);

  // Load both sides up front, so the swap never waits on a download.
  useEffect(() => {
    import('./event.jsx');
    import('./nightlife.jsx');
  }, []);

  // Keep the dial in step with the URL (menu links, back/forward) - except
  // after a swap, where it turns with the label's change of name.
  const dialWaits = useRef(false);
  useEffect(() => {
    if (!busy && !dialWaits.current) setDialNight(isNight);
  }, [isNight, busy]);

  // Step aside near the end of the page (contact form, footer).
  useEffect(() => {
    const scroller = document.querySelector('.simplebar-content-wrapper');
    if (!scroller) return undefined;
    const onScroll = () => {
      const nearEnd = scroller.scrollTop + scroller.clientHeight > scroller.scrollHeight - 700;
      setHidden((prev) => (prev === nearEnd ? prev : nearEnd));
    };
    onScroll();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);

  // No scrolling while the swap runs.
  useEffect(() => {
    if (!busy) return undefined;
    const scroller = document.querySelector('.simplebar-content-wrapper');
    const KEYS = new Set([' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown']);
    const stop = (e) => {
      if (e.type !== 'keydown' || KEYS.has(e.key)) e.preventDefault();
    };
    const opts = { passive: false, capture: true };
    window.addEventListener('wheel', stop, opts);
    window.addEventListener('touchmove', stop, opts);
    window.addEventListener('keydown', stop, opts);
    const overflow = scroller?.style.overflowY;
    if (scroller) scroller.style.overflowY = 'hidden';
    return () => {
      window.removeEventListener('wheel', stop, opts);
      window.removeEventListener('touchmove', stop, opts);
      window.removeEventListener('keydown', stop, opts);
      if (scroller) scroller.style.overflowY = overflow;
    };
  }, [busy]);

  const swap = () => {
    // (Not again until the dial has turned for this one.)
    if (busy || dialWaits.current) return;
    const toNight = !isNight;
    const to = toNight ? 'night' : 'day';
    const go = () => navigate(`/${lang}/foto/${SIDES[to].path}`);

    // The dial turns as the label changes over: starting as the old name
    // goes, and settling as the new one comes in.
    dialWaits.current = true;
    showLabel(
      isNight ? 'night' : 'day',
      to,
      0,
      () => {
        dialWaits.current = false;
        setDialNight(toNight);
      },
      DIAL_MS,
    );

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      go();
      return;
    }

    setBusy(to);
    const page = pageRef.current;
    const oldHero = document.querySelector('[data-nav-hero]');

    // Out: the pieces on screen lift away top to bottom, and the page's
    // backgrounds fade after them.
    piecesOnScreen(page).forEach(({ el, top }, i) => {
      const stagger = Math.min(i * 35, (Math.max(0, top) / window.innerHeight) * 180);
      el.animate(
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-24px)' }],
        { duration: 380, delay: stagger, easing: 'cubic-bezier(0.55, 0, 0.75, 0.5)', fill: 'forwards' },
      );
    });
    const fadeOut = page.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 300, delay: OUT_MS - 300, easing: 'ease-in', fill: 'forwards' },
    );

    // In: once the new page is there, it fades up from black while its hero
    // text comes in line by line (its own entrance) and the photo brightens.
    setTimeout(async () => {
      go();
      const hero = await nextHero(oldHero);
      fadeOut.cancel();
      page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out', fill: 'backwards' });
      // (Not a hero with a pile: it's still an empty polaroid then, which
      // would only dim and brighten again before its photos are laid down.)
      if (!hero?.querySelector('[data-pile]')) hero?.animate(
        [{ filter: 'brightness(0.3) saturate(0.6)' }, { filter: 'none' }],
        { duration: IN_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
      );
      // The backdrop stays until the new page is in, however long it took
      setTimeout(() => setBusy(false), IN_MS + 150);
    }, OUT_MS);
  };

  // The portfolio's name, beside the clock. Both labels are stacked in one
  // spot and the pill opens to the width of the one showing (see showLabel).
  const label = (side) => {
    const shown = text === side;
    return (
      <span
        ref={(el) => {
          labelRefs.current[side] = el;
        }}
        aria-hidden={!shown}
        className={`col-start-1 row-start-1 flex w-max flex-col items-end text-right leading-none transition-all duration-300 ease-out ${
          shown ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
        }`}
      >
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/55">
          Nº 0{SIDES[side].no}
        </span>
        <span className="mt-1 whitespace-nowrap text-[11px] font-black uppercase tracking-wide gold-text sm:text-xs">
          {t(SIDES[side].labelKey)}
        </span>
      </span>
    );
  };

  return (
    <>
      {/* During a swap the page fades through the colour of the side it's
          going to: black for the night, photo paper for the day */}
      {/* (data-page-swap: the site's own fade between pages stays out of it, see use-page-fade.js) */}
      {busy && <div aria-hidden="true" data-page-swap="" className={`pointer-events-none fixed inset-0 -z-10 ${busy === 'day' ? 'paper' : 'bg-black'}`} />}
      <div ref={pageRef}>
        {/* The page knows whether it's arriving through a swap (see event.jsx). */}
        <Outlet context={{ swapping: Boolean(busy) }} />
      </div>

      {/* The clock */}
      <nav
        aria-label={t('portfolio.photoSwitcher.aria')}
        className={`fixed bottom-3 right-3 z-40 transition-all duration-500 ease-out sm:bottom-5 sm:right-5 ${
          hidden && !busy ? 'pointer-events-none translate-y-6 opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
        <div
          className={`flex items-center rounded-full border border-white/10 bg-[#141416]/90 py-1.5 pr-1.5 shadow-2xl shadow-black/60 backdrop-blur-md transition-[padding,gap] duration-400 ease-[cubic-bezier(0.65,0,0.35,1)] ${
            box ? 'gap-3 pl-5 sm:gap-4' : 'gap-0 pl-1.5'
          }`}
        >
          <span
            className="grid grid-cols-[minmax(0,1fr)] justify-items-end overflow-hidden transition-[width] duration-400 ease-[cubic-bezier(0.65,0,0.35,1)]"
            style={{ width: box && labelWidths ? labelWidths[box] : 0 }}
          >
            {label('day')}
            {label('night')}
          </span>
          <button
            type="button"
            onClick={swap}
            disabled={Boolean(busy)}
            aria-label={dialNight ? t('portfolio.photoSwitcher.toDay') : t('portfolio.photoSwitcher.toNight')}
            className="group relative h-14 w-14 shrink-0 cursor-pointer rounded-full p-[3px] gold-bg shadow-[0_0_18px_rgba(251,184,31,0.35)] transition-transform duration-300 hover:scale-105 disabled:cursor-default sm:h-16 sm:w-16"
          >
            <ClockFace night={dialNight} />
          </button>
        </div>
      </nav>
    </>
  );
}

/**
 * ClockFace
 * The dial: a disc with the day sky on top and the night sky below (drawn
 * upside down, so it's upright once turned), behind a window whose lower
 * part is the ground. The disc turns around the horizon line, so the sky
 * above the ground is always exactly one side. Night turns it half a turn.
 */
function ClockFace({ night }) {
  return (
    <span className="relative block h-full w-full overflow-hidden rounded-full bg-[#fbb81f]">
      <span
        className="absolute -inset-x-[10%] top-0 h-[120%] transition-transform ease-[cubic-bezier(0.45,0,0.25,1)]"
        style={{ transform: `rotate(${night ? 180 : 0}deg)`, transitionDuration: `${DIAL_MS}ms` }}
      >
        {/* Day half */}
        <span className="absolute inset-x-0 top-0 h-1/2" style={{ background: 'linear-gradient(to bottom, #3f8fdf, #9fd0f5 85%, #f3c58e)' }}>
          <span
            className="absolute left-1/2 top-[22%] h-4 w-4 -translate-x-1/2 rounded-full sm:h-5 sm:w-5"
            style={{ background: 'radial-gradient(circle, #fffbe8 0%, #ffd56b 55%, rgba(255,190,70,0) 75%)', boxShadow: '0 0 10px 3px rgba(255,210,110,0.7)' }}
          />
        </span>
        {/* Night half, drawn upside down */}
        <span className="absolute inset-x-0 bottom-0 h-1/2 rotate-180" style={{ background: 'linear-gradient(to bottom, #070a1c, #18204a 85%, #3a2d5c)' }}>
          <span
            className="absolute left-1/2 top-[22%] h-3.5 w-3.5 -translate-x-1/2 rounded-full sm:h-4 sm:w-4"
            style={{ background: 'radial-gradient(circle at 38% 35%, #fff, #dfe4ee 50%, #aab2c3)', boxShadow: '0 0 8px 2px rgba(200,215,255,0.45)' }}
          />
          <span className="absolute left-[22%] top-[30%] h-0.5 w-0.5 rounded-full bg-white/90" />
          <span className="absolute left-[70%] top-[18%] h-0.5 w-0.5 rounded-full bg-white/80" />
          <span className="absolute left-[80%] top-[55%] h-px w-px rounded-full bg-white/70" />
          <span className="absolute left-[34%] top-[62%] h-px w-px rounded-full bg-white/70" />
        </span>
      </span>

      {/* Ground: the lower part of the window, in the site's gold */}
      <span className="absolute inset-x-0 bottom-0 h-[40%] border-t border-[#ffe9a8]/80" style={{ background: 'linear-gradient(to bottom, #ffd95d, #fbb81f 55%, #bd7f24)' }} />
      <span className="absolute inset-0 rounded-full shadow-[inset_0_1px_3px_rgba(120,72,10,0.45)]" />
    </span>
  );
}
