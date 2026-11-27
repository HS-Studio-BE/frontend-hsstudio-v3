import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PLAY, SEEN_KEY, resolveIntro } from './intro-state.js';
import { GLITCH_MS, NAME, glitch } from './general/glitch.js';

const LOGO_PATH = 'M625.07,426.18l-198.73,198.73c-36.58,36.66-95.85,36.66-132.51,0l264.94-264.94-66.22-66.22-72.43,72.27-66.21-66.22h0v-.07l72.43-72.27c36.58-36.66,95.85-36.66,132.51,0l66.22,66.21c36.66,36.58,36.66,95.85,0,132.51h0ZM299.72,353.81l-72.27,73.16-66.86-66.86L426.02,94.85c-36.42-36.42-95.45-36.42-131.86,0l-199.37,199.37h-.09c-36.42,36.42-36.42,95.45,0,131.86l66.86,66.86c36.42,36.42,95.45,36.42,131.86,0l72.27-73.16-65.97-65.97h0Z';

// Stretches every timing below; 1 is the original pace, higher is slower.
const PACE = 1.2;

// The caption's name: first the person, then - with the brand's glitch
// (general/glitch.js) - the studio.
// The label types in under the name first; once it's there, the name
// breaks up into the studio's, which then stays up a moment.
const LABEL_AT = 1750;
const LABEL_MS = 1100;
const GLITCH_AT = LABEL_AT + LABEL_MS + 450; // when the name starts to break up
const HOLD = 1250; // how long "HS Studio · Persoonlijk portfolio" stays up after

/**
 * Intro
 * First-visit intro: on black, the HS logo draws itself in a gold line
 * inside a fine diamond outline (the shape behind the navbar logo) and
 * fills with its gold gradient. As the caption comes in, crop marks in the
 * outline's grey close in like a viewfinder. The caption is
 * written the way the site writes its captions: the gold accent bar, the
 * name in the heading type and the typed "Persoonlijk portfolio" label. The
 * name reads "HENDRIK SENECHAL" first and, once the label has typed in, glitches - torn slices shifting
 * in gold and white, letters scrambling - into "HS STUDIO". Then
 * the logo flies to its place in the navbar while the black lifts, and the
 * landing's collage starts to build. A click or a key skips to the exit.
 */
export default function Intro() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(PLAY);
  const rootRef = useRef(null);
  const logoRef = useRef(null);
  const marksRef = useRef(null);
  const pathRef = useRef(null);
  const fillRef = useRef(null);
  const ringRef = useRef(null);
  const captionRef = useRef(null);
  const barRef = useRef(null);
  const wordRef = useRef(null);
  const nameRef = useRef(null);
  const goldRef = useRef(null);
  const ghostRef = useRef(null);
  const labelRef = useRef(null);
  const exitRef = useRef(null);

  useLayoutEffect(() => {
    if (!open) return undefined;
    const running = [];
    const timers = [];
    let exited = false;

    const length = pathRef.current.getTotalLength();
    const ringLength = ringRef.current.getTotalLength();
    pathRef.current.style.strokeDasharray = `${length}`;
    ringRef.current.style.strokeDasharray = `${ringLength}`;

    const play = (el, frames, opts) => {
      const a = el.animate(frames, { fill: 'both', ...opts, duration: opts.duration * PACE, delay: (opts.delay ?? 0) * PACE });
      running.push(a);
      return a;
    };
    const draw = 'cubic-bezier(0.65, 0, 0.35, 1)';
    const settle = 'cubic-bezier(0.22, 1, 0.36, 1)';

    // The ring and the logo's outline draw, then the gold fill comes in and
    // the outline fades. The viewfinder closes in with the caption.
    play(marksRef.current, [{ opacity: 0, transform: 'scale(1.25)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 800, delay: 1350, easing: settle });
    play(ringRef.current, [{ strokeDashoffset: ringLength }, { strokeDashoffset: 0 }], { duration: 1300, delay: 100, easing: draw });
    play(pathRef.current, [{ strokeDashoffset: length }, { strokeDashoffset: 0 }], { duration: 1200, delay: 250, easing: draw });
    play(fillRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 1150, easing: 'ease-out' });
    play(pathRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 1450, easing: 'ease-out' });
    play(logoRef.current, [{ transform: 'scale(0.92)' }, { transform: 'scale(1)' }], { duration: 1700, easing: settle });

    // The caption, written like the site's: bar, title, typed label.
    play(barRef.current, [{ width: '0' }, { width: '2rem' }], { duration: 700, delay: 1350, easing: settle });
    play(wordRef.current, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 1450, easing: settle });
    // The label types itself out letter by letter, fast at first and
    // slowing towards the end: letter k appears when an ease-out curve
    // reaches k/n. The timing counts one letter more than there is, so the
    // full text sits there for that last (slowest) beat before the intro
    // moves on.
    const letters = labelRef.current.textContent.length;
    const beats = letters + 1;
    const typing = Array.from({ length: letters + 1 }, (_, k) => ({
      opacity: 1,
      clipPath: `inset(0 ${100 - (100 * k) / letters}% 0 0)`,
      offset: 1 - (1 - k / beats) ** (1 / 3),
      easing: 'steps(1, end)',
    }));
    typing.push({ opacity: 1, clipPath: 'inset(0 0 0 0)', offset: 1 });
    play(labelRef.current, typing, { duration: LABEL_MS, delay: LABEL_AT, easing: 'linear' });

    // The glitch: the name breaks up into the studio's.
    const name = glitch({ text: nameRef.current, gold: goldRef.current, ghost: ghostRef.current }, { delay: GLITCH_AT, pace: PACE });
    running.push(...name.animations);
    timers.push(...name.timers);

    // Exit: the logo flies to the navbar's logo, the rest fades, the black lifts.
    const exit = () => {
      if (exited) return;
      exited = true;
      // (Skipped early: straight to the studio's name.)
      name.finish();
      running.forEach((a) => a.finish());
      const target = document.querySelector('nav a img[alt="HS Studio"]')?.getBoundingClientRect();
      const from = logoRef.current.getBoundingClientRect();
      const fly = target
        ? `translate(${target.left + target.width / 2 - (from.left + from.width / 2)}px, ${target.top + target.height / 2 - (from.top + from.height / 2)}px) scale(${target.width / from.width})`
        : 'scale(0.4)';

      play(captionRef.current, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(8px)' }], { duration: 300, easing: 'ease-in' });
      play(marksRef.current, [{ opacity: 1 }, { opacity: 0, transform: 'scale(1.15)' }], { duration: 400, easing: 'ease-in' });
      play(logoRef.current, [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: 0.8 }, { transform: fly, opacity: 0 }], { duration: 900, delay: 150, easing: draw });
      const lift = play(rootRef.current, [{ backgroundColor: 'rgb(0 0 0 / 1)' }, { backgroundColor: 'rgb(0 0 0 / 0)' }], { duration: 600, delay: 550, easing: 'ease-out' });

      // The collage starts building while the black lifts.
      timers.push(setTimeout(() => resolveIntro(), 450 * PACE));
      lift.finished.then(() => {
        try {
          window.localStorage.setItem(SEEN_KEY, '1');
        } catch {
          // Private mode: it just plays again next time.
        }
        setOpen(false);
      }).catch(() => {});
    };
    exitRef.current = exit;

    timers.push(setTimeout(exit, (GLITCH_AT + GLITCH_MS + HOLD) * PACE));
    window.addEventListener('keydown', exit, { once: true });

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', exit);
      running.forEach((a) => a.cancel());
    };
  }, [open]);

  if (!open) return null;

  // Same grey as the outline around the logo.
  const mark = 'absolute h-4 w-4 border-white/18 md:h-5 md:w-5';

  return (
    <div
      ref={rootRef}
      data-intro=""
      aria-hidden="true"
      onClick={() => exitRef.current?.()}
      className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-black"
    >
      <div className="relative p-7 md:p-9">
        {/* Viewfinder: crop marks around the logo, in the outline's grey */}
        <span ref={marksRef} className="pointer-events-none absolute inset-0">
          <span className={`${mark} left-0 top-0 border-l border-t`} />
          <span className={`${mark} right-0 top-0 border-r border-t`} />
          <span className={`${mark} bottom-0 left-0 border-b border-l`} />
          <span className={`${mark} bottom-0 right-0 border-b border-r`} />
        </span>

        <div ref={logoRef} className="h-32 w-32 md:h-40 md:w-40">
          <svg viewBox="0 0 719.48 719.48" className="h-full w-full overflow-visible">
            <defs>
              <linearGradient id="intro-gold" x1="67.38" y1="359.97" x2="652.57" y2="359.97" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#ffd95d" />
                <stop offset=".35" stopColor="#fcc739" />
                <stop offset=".7" stopColor="#fbb81f" />
                <stop offset="1" stopColor="#bd7f24" />
              </linearGradient>
            </defs>
            {/* A rounded square turned 45 degrees (the shape behind the navbar logo).
                Its corners share their centres with the logo's own rounded corners
                (radius 93.7, centred 198.9 from the middle), so the outline runs
                parallel to the logo all the way round. */}
            <rect ref={ringRef} x="79.74" y="79.74" width="560" height="560" rx="139.35" transform="rotate(45 359.74 359.74)" fill="none" stroke="rgb(255 255 255 / 0.18)" strokeWidth="4" />
            <path ref={fillRef} d={LOGO_PATH} fill="url(#intro-gold)" opacity="0" />
            <path ref={pathRef} d={LOGO_PATH} fill="none" stroke="#fbb81f" strokeWidth="5" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {/* Caption, written like the site's captions */}
      <div ref={captionRef} className="mt-6 flex flex-col items-center">
        <span className="flex items-center gap-2.5">
          <span ref={barRef} className="block h-0.5 w-0 shrink-0 rounded-full gold-bg" />
          <span ref={wordRef} className="relative text-xl font-black uppercase leading-none tracking-tight text-white opacity-0 md:text-2xl">
            <span ref={nameRef} className="relative block whitespace-pre">{NAME}</span>
            {/* The glitch's torn copies, in gold and white */}
            <span ref={goldRef} className="absolute inset-0 whitespace-pre text-[#fbb81f] opacity-0">{NAME}</span>
            <span ref={ghostRef} className="absolute inset-0 whitespace-pre text-white opacity-0">{NAME}</span>
          </span>
        </span>
        <span ref={labelRef} className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/55 opacity-0">
          {t('landing.introLabel')}
        </span>
      </div>
    </div>
  );
}
