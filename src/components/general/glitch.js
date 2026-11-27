// The brand's name glitch: "Hendrik Senechal" breaking up into "HS Studio"
// like a frame of film tearing. Used by the first-visit intro (intro.jsx)
// and the portfolio heroes' eyebrow line (portfolio-hero.jsx).
//
// It works on three stacked copies of the text: the text itself, which
// shakes, skews and flickers, and a gold and a white copy that slide off
// sideways in torn horizontal slices. Meanwhile the letters scramble from
// the one name to the other.

export const NAME = 'Hendrik Senechal';
export const STUDIO = 'HS Studio';
export const GLITCH_MS = 650;

// What the letters flicker through.
const SCRAMBLE = 'HSENDRIKCTUO/#_<>';
// How many times the letters change on the way.
const FRAMES = 9;

// A step of the scramble from `from` to `to`: each letter is already `to`'s
// with chance `p`, otherwise a random one; the length goes over too.
function scramble(from, to, p) {
  const length = Math.round(from.length + (to.length - from.length) * p);
  return Array.from({ length }, (_, i) => {
    if (Math.random() < p) return to[i] ?? '';
    if ((from[i] ?? to[i]) === ' ') return ' ';
    return SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];
  }).join('');
}

// Step keyframes (no tweening): each frame holds until the next.
const steps = (frames) => frames.map((f) => ({ ...f, easing: 'steps(1, end)' }));

const TEXT = steps([
  { transform: 'none', opacity: 1 },
  { transform: 'translateX(3px) skewX(-10deg)', opacity: 1 },
  { transform: 'translateX(-4px)', opacity: 0.5 },
  { transform: 'translateX(2px) skewX(8deg)', opacity: 1 },
  { transform: 'translateX(-2px)', opacity: 0.7 },
  { transform: 'skewX(-4deg)', opacity: 1 },
  { transform: 'none', opacity: 1 },
]);
const GOLD = steps([
  { opacity: 0 },
  { opacity: 0.9, transform: 'translateX(-7px)', clipPath: 'inset(8% 0 62% 0)' },
  { opacity: 0.9, transform: 'translateX(9px)', clipPath: 'inset(52% 0 22% 0)' },
  { opacity: 0.9, transform: 'translateX(-4px)', clipPath: 'inset(28% 0 44% 0)' },
  { opacity: 0.9, transform: 'translateX(6px)', clipPath: 'inset(70% 0 4% 0)' },
  { opacity: 0.9, transform: 'translateX(-10px)', clipPath: 'inset(0 0 78% 0)' },
  { opacity: 0 },
]);
const GHOST = steps([
  { opacity: 0 },
  { opacity: 0.6, transform: 'translateX(6px)', clipPath: 'inset(60% 0 14% 0)' },
  { opacity: 0.6, transform: 'translateX(-8px)', clipPath: 'inset(18% 0 58% 0)' },
  { opacity: 0.6, transform: 'translateX(4px)', clipPath: 'inset(40% 0 36% 0)' },
  { opacity: 0.6, transform: 'translateX(-5px)', clipPath: 'inset(4% 0 80% 0)' },
  { opacity: 0.6, transform: 'translateX(8px)', clipPath: 'inset(76% 0 0 0)' },
  { opacity: 0 },
]);

/**
 * Runs the glitch on the three copies ({ text, gold, ghost }: elements
 * holding the same text) from `from` to `to`, starting after `delay` ms;
 * `pace` stretches it. Returns { animations, timers, finish }: what it set
 * going, and a function that jumps straight to the end.
 */
export function glitch({ text, gold, ghost }, { from = NAME, to = STUDIO, delay = 0, pace = 1 } = {}) {
  const copies = [text, gold, ghost];
  const write = (value) => copies.forEach((el) => {
    el.textContent = value;
  });
  const timers = [];
  for (let k = 1; k <= FRAMES; k++) {
    const value = k === FRAMES ? to : scramble(from, to, k / FRAMES);
    timers.push(setTimeout(() => write(value), (delay + (GLITCH_MS * k) / (FRAMES + 1)) * pace));
  }
  const timing = { duration: GLITCH_MS * pace, delay: delay * pace, easing: 'linear' };
  const animations = [text.animate(TEXT, timing), gold.animate(GOLD, timing), ghost.animate(GHOST, timing)];
  return {
    animations,
    timers,
    finish: () => {
      timers.forEach(clearTimeout);
      animations.forEach((a) => a.cancel());
      write(to);
    },
  };
}
