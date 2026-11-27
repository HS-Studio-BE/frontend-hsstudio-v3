import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import WashiTape from '../general/washi-tape.jsx';
import { NAME, STUDIO, glitch } from '../general/glitch.js';
import PrintPile from './print-pile.jsx';

/**
 * PortfolioHero
 * Full-viewport hero shared by the portfolio category pages (nightlife,
 * event): huge bottom-anchored type, a small self-intro
 * eyebrow line, outlined pill CTAs, and a slow-spinning "scroll" badge —
 * bigger and more dynamic than the plain PortfolioHeader banner. All copy
 * is injected via props, so each page supplies its own translated strings
 * (see nightlife.jsx for the reference usage this was extracted from). The
 * two CTAs each jump straight to one of that page's two WorkSection batches
 * further down the same page (e.g. "Event photography" / "Corporate
 * photography"), rather than a generic "see the work" link.
 *
 * With `pile` the background is a pile of that portfolio's prints (after
 * the Mi media login page) and the hero photo lies on top as the featured,
 * taped print, carrying the typed "Nº · label · mm" strip on its margin.
 */

// ScrollBadge's position, in plain pixel coordinates measured from the
// hero's top-right corner — independent of the surrounding flex/grid
// structure and not snapped to Tailwind's spacing scale. Edit these four
// numbers to move it; the "Md" pair takes over at the md breakpoint (top-24
// clears the fixed nav bar's 64px height with room to spare, so keep some
// margin above that if you raise it).
const BADGE_TOP = 96;
const BADGE_RIGHT = 24;
const BADGE_TOP_MD = 100;
const BADGE_RIGHT_MD = 150;

// Halfway through the pile, the hero's content comes in the way the pile did: a
// wipe from the top left to the bottom right, each piece WIPE_MS later the
// further it is along that diagonal (top left corner of the screen: none,
// bottom right corner: all of it).
const WIPE_MS = 700;

// How far through the pile's lay-down the hero's content starts coming in.
const REVEAL_AT = 0.5;

function wipeReveals(hero) {
  // (The text and buttons keep their own timing: typed in, in reading order.)
  hero.querySelectorAll('.hero-reveal:not([data-own-timing])').forEach((el) => {
    const { left, top } = el.getBoundingClientRect();
    if (!el.offsetParent) return; // hidden at this screen size
    const along = (left / window.innerWidth + top / window.innerHeight) / 2;
    el.style.animationDelay = `${Math.round(Math.min(1, Math.max(0, along)) * WIPE_MS)}ms`;
  });
}

// The headline and the eyebrow pill under it are typed in a character at
// a time: the headline first, the eyebrow (more, smaller letters) faster,
// starting when the headline is TYPE_OVERLAP of the way through. The
// buttons come after.
const EYEBROW_STEP = 12; // ms per character
const HEADLINE_STEP = 28;
const TYPE_OVERLAP = 0.6;

const letters = (text = '') => [...String(text).replace(/\s+/g, '')].length;

// A word's characters, with punctuation kept on the letter before it (so
// "EVENT," keeps its kerning).
const charsOf = (word) =>
  [...word].reduce((chars, char) => {
    if (chars.length && /[,.!?;:]/.test(char)) chars[chars.length - 1] += char;
    else chars.push(char);
    return chars;
  }, []);

// `text` split into characters (.hero-char, see index.css), numbered on
// from `from`. Words stay whole, so the line still wraps between words.
// `gold`: gold text. The gradient can't reach letters that animate on
// their own, so each letter gets it, sized and placed by fitGold to read as
// one gradient over the whole run.
function Typed({ text = '', from = 0, gold = false }) {
  let i = from;
  const words = String(text)
    .split(/(\s+)/)
    .map((word, k) =>
      /^\s*$/.test(word) ? (
        word && ' '
      ) : (
        <span key={k} className="inline-block whitespace-nowrap">
          {charsOf(word).map((char, j) => (
            <span key={j} className={`hero-char inline-block ${gold ? 'gold-text' : ''}`} style={{ '--i': i++ }}>
              {char}
            </span>
          ))}
        </span>
      ),
    );
  return gold ? <span data-gold>{words}</span> : words;
}

// Lays each gold run's gradient over its letters as one: every letter gets
// the run's full gradient, shifted so its own slice shows. Measured with
// offsetLeft/Top, which leave out the letters' entrance transforms.
function fitGold(root) {
  root.querySelectorAll('[data-gold]').forEach((run) => {
    const chars = [...run.querySelectorAll('.hero-char')];
    const at = (el) => {
      let x = 0;
      let y = 0;
      for (let n = el; n && n !== root; n = n.offsetParent) {
        x += n.offsetLeft;
        y += n.offsetTop;
      }
      return { x, y };
    };
    const boxes = chars.map((char) => ({ ...at(char), w: char.offsetWidth, h: char.offsetHeight }));
    const left = Math.min(...boxes.map((b) => b.x));
    const top = Math.min(...boxes.map((b) => b.y));
    const width = Math.max(...boxes.map((b) => b.x + b.w)) - left;
    const height = Math.max(...boxes.map((b) => b.y + b.h)) - top;
    chars.forEach((char, n) => {
      char.style.backgroundSize = `${width}px ${height}px`;
      char.style.backgroundPosition = `${left - boxes[n].x}px ${top - boxes[n].y}px`;
    });
  });
}

// The eyebrow ends on the photographer's name, which - NAME_HOLD after the
// line has typed in - glitches into the studio's (the brand's glitch, as in
// the first-visit intro), and back while the line is hovered.
const NAME_HOLD = 1200;

// The name: typed in like the rest of the line (numbered on from `from`),
// then, `at` ms after `go`, swapped for plain text that glitches into the
// studio's name. While `hover` (the line is hovered) it glitches back to the
// photographer's name, and to the studio's again when it ends.
function GlitchName({ from, go, at, hover }) {
  const [live, setLive] = useState(false);
  const text = useRef(null);
  const gold = useRef(null);
  const ghost = useRef(null);
  const showing = useRef(NAME);
  useEffect(() => {
    if (!go) return undefined;
    const timer = setTimeout(() => setLive(true), at);
    return () => clearTimeout(timer);
  }, [go, at]);
  const want = live && !hover ? STUDIO : NAME;
  useLayoutEffect(() => {
    if (!live || showing.current === want) return undefined;
    const fromText = showing.current;
    showing.current = want;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      [text, gold, ghost].forEach((el) => {
        el.current.textContent = want;
      });
      return undefined;
    }
    const run = glitch({ text: text.current, gold: gold.current, ghost: ghost.current }, { from: fromText, to: want });
    // (A new change mid-glitch: this one jumps to its end first.)
    return () => run.finish();
  }, [live, want]);

  if (!live) return <Typed text={NAME} from={from} />;
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span ref={text} className="relative inline-block whitespace-pre">{NAME}</span>
      {/* The glitch's torn copies, in gold and white */}
      <span ref={gold} className="absolute inset-0 whitespace-pre text-[#fbb81f] opacity-0">{NAME}</span>
      <span ref={ghost} className="absolute inset-0 whitespace-pre text-white opacity-0">{NAME}</span>
    </span>
  );
}

export default function PortfolioHero({
  imageSrc,
  eyebrowPrefix,
  eyebrowAccent,
  // Optional: after the accent, before the name ("van" in "Het
  // nightlife-fotoportfolio van Hendrik Senechal").
  eyebrowSuffix,
  eyebrowClassName = '',
  headline1,
  headline2,
  // Optional: when set, only this word is gold and headline2 follows it in white.
  headline2Accent,
  headlineClassName = '',
  ctaButton1Label,
  ctaButton1Href,
  ctaButton2Label,
  ctaButton2Href,
  badgeLabel,
  badgeRepeats,
  // Descriptive page heading for search engines and screen readers, read
  // as part of the H1 but not shown - the visible slogan stays as designed.
  seoHeading,
  // Optional print details: the hero photo is the enlarged version of a
  // landing tile, so it carries that tile's "Nº" and focal length on a
  // typed strip, inside a faint frame edge (see landing.jsx).
  printNo,
  mm,
  // Optional: 'event' or 'night' - see above.
  pile,
  // Optional, with a pile: the previous page's background colour. The
  // polaroid's frame comes in around it, and the photo area keeps it until
  // the pile is laid over it.
  holdColor,
}) {
  // With a pile, the text (and featured print) waits for the pile's load-in
  // wipe: their entrances are held at the start until it's halfway
  // (REVEAL_AT of the way through).
  const [pileDone, setPileDone] = useState(!pile);
  const hero = useRef(null);
  const revealTimer = useRef(null);
  useEffect(() => () => clearTimeout(revealTimer.current), []);
  useLayoutEffect(() => {
    const fit = () => hero.current && fitGold(hero.current);
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [eyebrowAccent, headline2, headline2Accent]);

  const nameFrom = letters(eyebrowPrefix) + letters(eyebrowAccent) + letters(eyebrowSuffix);
  const eyebrowLetters = nameFrom + letters(NAME);
  const headlineGold = headline2Accent ?? headline2;
  const headlineLetters = letters(headline1) + letters(headline2) + (headline2Accent ? letters(headline2Accent) : 0);
  const eyebrowStart = Math.round(headlineLetters * HEADLINE_STEP * TYPE_OVERLAP);
  const buttonsStart = eyebrowStart + 250 + eyebrowLetters * EYEBROW_STEP;
  const glitchAt = buttonsStart + NAME_HOLD;
  const [nameHover, setNameHover] = useState(false);
  const shade = useRef(null);

  const background = pile ? (
    <>
      <PrintPile
        portfolio={pile}
        onStart={(ms) => {
          // The text and the featured print come in halfway through.
          // So does the gradient: it only starts to deepen over the pile
          // then, over the rest of the pile's laying down.
          clearTimeout(revealTimer.current);
          revealTimer.current = setTimeout(() => {
            if (hero.current) wipeReveals(hero.current);
            setPileDone(true);
            const el = shade.current;
            if (!el) return;
            el.style.transition = `opacity ${Math.max(800, ms * (1 - REVEAL_AT))}ms ease-out`;
            el.style.opacity = '1';
          }, ms * REVEAL_AT);
        }}
      />
      {/* The pile sits back under one gradient: clear at the top, so
          the photos show, deepening through the middle to black under
          the type, so the headline reads. It fades in from when the text
          comes in, over the rest of the pile's laying down (see onStart). */}
      <div
        ref={shade}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{ background: 'linear-gradient(to bottom, transparent 25%, rgba(0,0,0,0.35) 65%, rgba(0,0,0,0.75) 82%, rgba(0,0,0,1) 100%)' }}
      />
      <FeaturedPrint imageSrc={imageSrc} printNo={printNo} label={badgeLabel} mm={mm} white={pile === 'event'} />
    </>
  ) : (
    <div className="absolute inset-0 bg-linear-to-t from-black via-black/20 to-transparent" />
  );

  const strip = printNo != null && (
    <>
      {/* Faint frame edge, just inside the viewport - the print's mount
          (the polaroid's paper is the frame with a pile) */}
      {!pile && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-2 z-10 rounded-lg border border-white/25 sm:inset-3" />
      )}

      {/* Typed strip along the bottom, as on the landing tiles */}
      <div
        aria-hidden="true"
        // With a pile, the featured print carries this on large screens.
        className={`hero-reveal pointer-events-none absolute inset-x-0 bottom-6 z-10 sm:bottom-7 ${pile ? 'bottom-3! sm:bottom-4! lg:hidden' : ''}`}
        style={{ animationDelay: '300ms' }}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 pl-4 pr-6 font-mono text-[10px] uppercase tracking-[0.2em] text-white/55 md:pl-6 md:pr-10">
          <span>Nº 0{printNo} · {badgeLabel}</span>
          {mm && <span>{mm}mm</span>}
        </div>
      </div>
    </>
  );

  const badge = (
    <ScrollBadge
      label={badgeLabel}
      repeats={badgeRepeats}
      top={BADGE_TOP}
      right={BADGE_RIGHT}
      topMd={BADGE_TOP_MD}
      rightMd={BADGE_RIGHT_MD}
      // With a pile, the featured print takes this corner on large screens.
      className={pile ? 'lg:hidden!' : ''}
    />
  );

  const headline = (
    <h1
      className={
        headlineClassName
          ? `text-white [filter:drop-shadow(0_0_44px_rgba(0,0,0,0.14))_drop-shadow(0_0_96px_rgba(0,0,0,0.1))] ${headlineClassName}`
          : 'text-[min(3rem,10.5vw)] font-black uppercase leading-[0.9] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-8xl [filter:drop-shadow(0_0_44px_rgba(0,0,0,0.14))_drop-shadow(0_0_96px_rgba(0,0,0,0.1))]'
      }
      style={{ '--start': '0ms', '--step': `${HEADLINE_STEP}ms` }}
    >
      {seoHeading ? <span className="sr-only">{seoHeading}: </span> : null}
      <span className="sr-only">
        {headline1} {headline2Accent ? `${headline2Accent} ${headline2}` : headline2}
      </span>
      <span aria-hidden="true">
        <Typed text={headline1} />
        <br />
        <Typed text={headlineGold} from={letters(headline1)} gold />
        {headline2Accent ? (
          <>
            {' '}
            <Typed text={headline2} from={letters(headline1) + letters(headline2Accent)} />
          </>
        ) : null}
      </span>
    </h1>
  );

  // The eyebrow is white on the photo, under the headline. On the polaroid
  // (with a pile) the buttons are written on the paper below the photo:
  // dark ink on cream, or (nightlife) white on the dark film mount of the
  // landing page's polaroids.
  const darkMount = pile === 'night';
  const ink = 'text-white';
  const eyebrow = (
    <p
      className={
        eyebrowClassName
          ? `${ink} ${eyebrowClassName}`
          : `text-sm font-semibold uppercase tracking-widest ${ink} md:text-base`
      }
      style={{ '--start': `${eyebrowStart + 250}ms`, '--step': `${EYEBROW_STEP}ms` }}
    >
      <span className="sr-only">
        {eyebrowPrefix} {eyebrowAccent} {eyebrowSuffix} {NAME}
      </span>
      {/* In the site's gold-rule eyebrow style (as on the About page): a
          short gold rule that draws in first, then the text types in. */}
      <span aria-hidden="true" className="inline-flex items-center gap-2.5">
        <span
          data-own-timing
          className="hero-rule block h-0.5 w-6 shrink-0 rounded-full gold-bg"
          style={{ animationDelay: `${eyebrowStart}ms` }}
        />
        {/* Phones: just the portfolio ("nightlife-fotoportfolio"). */}
        <span>
          <span className="hidden sm:inline">
            <Typed text={eyebrowPrefix} />{' '}
          </span>
          <Typed text={eyebrowAccent} from={letters(eyebrowPrefix)} />
          <span className="hidden sm:inline">
            {' '}
            <Typed text={eyebrowSuffix} from={letters(eyebrowPrefix) + letters(eyebrowAccent)} />{' '}
            <GlitchName from={nameFrom} go={pileDone} at={glitchAt} hover={nameHover} />
          </span>
        </span>
      </span>
    </p>
  );

  const button = pile
    ? `whitespace-nowrap rounded-full border px-2.5 py-2.5 text-[10px] font-bold uppercase tracking-normal sm:tracking-wide transition duration-300 sm:px-5 sm:text-xs md:text-sm ${
      darkMount
        ? 'border-white/25 text-white hover:border-white/60 hover:bg-white/5'
        : 'border-black/25 text-[#1d1d1f] hover:border-black/60 hover:bg-black/5'
    }`
    : 'rounded-full border border-white/40 px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition duration-300 hover:border-white hover:bg-white/10';
  const buttons = (
    <div
      className={`hero-reveal flex flex-wrap items-center ${pile ? 'gap-2 pr-16 sm:gap-3 sm:pr-0' : 'mt-8 gap-4 md:mt-10'}`}
      data-own-timing
      style={{ animationDelay: `${buttonsStart}ms` }}
    >
      <Link to={ctaButton1Href} className={button}>
        {ctaButton1Label}
      </Link>
      <Link to={ctaButton2Href} className={button}>
        {ctaButton2Label}
      </Link>
    </div>
  );

  // The headline with the eyebrow under it, as one hover group: hovering
  // either (just the text, not the empty space beside it) glitches the name
  // at the end of the eyebrow back to the photographer's.
  const title = (
    <div className="w-fit" onMouseEnter={() => setNameHover(true)} onMouseLeave={() => setNameHover(false)}>
      {headline}
      <div className="mt-5 md:mt-6">{eyebrow}</div>
    </div>
  );

  // A soft black glow keeps the headline readable over the busy pile. A
  // filter, not text-shadow: a text-shadow would show through the gold
  // gradient text and blacken it. The headline gets a wider one of its own.
  const TEXT = 'relative z-10 mx-auto w-full max-w-7xl pl-4 pr-6 md:pl-6 md:pr-10';
  const GLOW = '[filter:drop-shadow(0_0_20px_rgba(0,0,0,0.4))]';

  if (pile) {
    return (
      // A polaroid: the pile is the photo, on photo paper (or, nightlife,
      // the landing polaroids' dark film mount) with a deeper band at the
      // bottom carrying the eyebrow and the buttons.
      <div
        // The navbar keeps its white logo while this hero is behind it.
        ref={hero}
        data-nav-hero
        // Holds the .hero-reveal entrances (see index.css) until the pile is in.
        data-hold-reveal={pileDone ? undefined : ''}
        // Fades in as the page loads (see index.css): the whole polaroid, or
        // with holdColor only its paper, the photo area keeping that colour.
        className={`relative isolate flex h-screen min-h-160 w-full flex-col p-2 sm:p-3 ${
          holdColor ? '' : `polaroid-in ${darkMount ? 'bg-[#141416]' : 'paper'}`
        }`}
      >
        {holdColor ? <div aria-hidden="true" className={`polaroid-in absolute inset-0 -z-10 ${darkMount ? 'bg-[#141416]' : 'paper'}`} /> : null}
        {/* The photo area: without holdColor no background of its own, so
            until the pile is laid down it shows the polaroid itself; with it,
            the previous page's colour stays there until the pile covers it. */}
        <div
          className="relative flex min-h-0 flex-1 flex-col justify-end overflow-hidden rounded-[1px] pb-12 sm:pb-14 md:pb-16"
          style={holdColor ? { backgroundColor: holdColor } : undefined}
        >
          {background}
          {strip}
          {badge}
          <div className={`${TEXT} ${GLOW}`}>{title}</div>
        </div>
        {/* (Phones: the buttons keep clear of the portfolio switcher's
            clock, fixed in the bottom-right corner - see buttons.) */}
        <div className={`${TEXT} py-4 sm:py-5 md:py-7`}>{buttons}</div>
      </div>
    );
  }

  return (
    <div
      // The navbar keeps its white logo while this dark hero is behind it.
      ref={hero}
      data-nav-hero
      className="relative flex h-screen min-h-160 w-full flex-col justify-end overflow-hidden bg-cover bg-center pb-24 sm:pb-28 md:pb-36"
      style={{ backgroundImage: `url(${imageSrc})` }}
    >
      {background}
      {strip}
      {badge}
      <div className={`${TEXT} mb-6 ${GLOW}`}>
        {title}
        {buttons}
      </div>
    </div>
  );
}

// Circumference of the r=34 circular text path below - the spinning label is
// stretched/compressed (via textLength/lengthAdjust) to exactly this length so
// it always wraps the ring seamlessly with no gap or overlapping repeat.
const BADGE_PATH_CIRCUMFERENCE = 2 * Math.PI * 34;

// Rough average glyph advance for this bold font at fontSize 18, used only to
// pick how many times a short label (e.g. "Night") should repeat around the
// ring so textLength only has to nudge the spacing slightly rather than
// stretch a single word across the whole circle. Long labels (e.g. "Event &
// Corporate") naturally resolve to a single repeat instead of overflowing.
const BADGE_CHAR_WIDTH = 18 * 0.62;

function ScrollBadge({ label, repeats: repeatsOverride, top, right, topMd, rightMd, className = '' }) {
  // Non-breaking spaces: SVG text strips a plain trailing space, which left
  // the last "•" butting straight into the first word where the ring wraps.
  const unit = `${label}\u00A0•\u00A0`;
  const estUnitLength = unit.length * BADGE_CHAR_WIDTH;
  // `repeats` can be forced per page; otherwise estimate how many fit.
  const repeats = repeatsOverride
    ?? Math.min(4, Math.max(1, Math.round(BADGE_PATH_CIRCUMFERENCE / estUnitLength)));
  const loop = unit.repeat(repeats);

  return (
    <div
      className={`hero-reveal absolute z-10 hidden h-32 w-32 items-center justify-center top-(--badge-top) right-(--badge-right) sm:flex md:h-36 md:w-36 md:top-(--badge-top-md) md:right-(--badge-right-md) ${className}`}
      style={{
        '--badge-top': `${top}px`,
        '--badge-right': `${right}px`,
        '--badge-top-md': `${topMd}px`,
        '--badge-right-md': `${rightMd}px`,
        animationDelay: '300ms',
      }}
    >
      <span className="absolute inset-0 rounded-full bg-radial from-black/60 via-black/25 to-black/0 backdrop-blur-sm" />

      {/* A few faint concentric rings, just enough to read as vinyl grooves
          under the spinning text rather than a plain badge ring. */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full text-white" aria-hidden="true">
        <circle cx="50" cy="50" r="29" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="0.5" />
        <circle cx="50" cy="50" r="24" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.5" />
        <circle cx="50" cy="50" r="19" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="0.5" />
      </svg>

      <svg
        viewBox="0 0 100 100"
        className="h-full w-full animate-spin text-white [animation-duration:9s]"
        aria-hidden="true"
      >
        <defs>
          <path id="scroll-badge-circle" d="M 50,50 m -34,0 a 34,34 0 1,1 68,0 a 34,34 0 1,1 -68,0" />
        </defs>
        <text
          fill="currentColor"
          fontSize="18"
          fontWeight="700"
          textLength={BADGE_PATH_CIRCUMFERENCE}
          lengthAdjust="spacingAndGlyphs"
        >
          <textPath href="#scroll-badge-circle" startOffset="0%">
            {loop}
          </textPath>
        </text>
      </svg>

      {/* Center label, like a vinyl's spindle - a small dark disk with the
          existing gold dot as the spindle hole, sitting still while
          everything else spins around it. */}
      <span className="pointer-events-none absolute h-8 w-8 rounded-full bg-black/30 md:h-9 md:w-9" />
      <span className="pointer-events-none absolute h-3 w-3 rounded-full gold-bg shadow-[0_0_12px_2px_rgba(251,184,31,0.6)]" />
    </div>
  );
}

/**
 * FeaturedPrint
 * The hero photo as the print on top of the pile (large screens only): a
 * dark film-mount frame, taped down and turned a little, with the typed
 * "Nº · label" and focal length on its bottom margin like a polaroid's
 * caption. It sits in the top-right corner, clear of the type.
 */
// `white`: on white paper, like the pile's prints, instead of the landing's
// dark film mount (the event & corporate page).
function FeaturedPrint({ imageSrc, printNo, label, mm, white = false }) {
  return (
    <div
      aria-hidden="true"
      // On a portfolio swap it lifts away whole, frame and all
      data-piece=""
      className="hero-reveal pointer-events-none absolute top-24 z-10 hidden w-[min(30vw,51vh,32rem)] lg:block"
      style={{ right: 'max(2.5rem, calc((100vw - 80rem) / 2 + 2.5rem))', animationDelay: '200ms' }}
    >
      {/* Hover, as on the landing's prints: the photo slowly zooms in its
          frame, and the print straightens a little and lifts. */}
      <div className={`group pointer-events-auto relative rotate-[2.5deg] rounded-[2px] p-2 pb-0 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] ring-1 transition-[rotate,scale,box-shadow] duration-700 ease-out hover:rotate-[1deg] hover:scale-[1.02] hover:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.95)] ${
        white ? 'paper ring-black/10' : 'bg-[#141416] ring-white/10'
      }`}>
        <WashiTape className="left-1/2 -translate-x-1/2 -rotate-3" />
        <div className="overflow-hidden rounded-[1px]">
          <img
            src={imageSrc}
            alt=""
            fetchPriority="high"
            className="aspect-3/2 w-full object-cover transition-transform duration-1400 ease-out group-hover:scale-105"
          />
        </div>
        <div className={`flex items-center justify-between gap-4 px-1 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] ${white ? 'text-black/60' : 'text-white/55'}`}>
          <span>{printNo != null ? `Nº 0${printNo} · ` : ''}{label}</span>
          {mm && <span>{mm}mm</span>}
        </div>
      </div>
    </div>
  );
}
