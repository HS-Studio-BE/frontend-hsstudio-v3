// Shared state of the first-visit intro (intro.jsx), kept apart from the
// component so the landing can wait on it.
export const SEEN_KEY = 'hs-intro-seen';

// Whether the intro plays, decided once when the app starts: on the first
// visit to the site (remembered in localStorage), only when that visit
// starts on the landing page - a shared link to a project opens straight
// on the project. `?intro` in the address plays it again regardless.
function decide() {
  if (typeof window === 'undefined') return false;
  const { pathname, search } = window.location;
  if (!/^\/((nl|en)\/?)?$/.test(pathname)) return false;
  if (/[?&]intro\b/.test(search)) return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !window.localStorage.getItem(SEEN_KEY);
  } catch {
    return false;
  }
}

export const PLAY = decide();

let resolve;
/**
 * Resolves when the intro has finished (at once when it doesn't play), so
 * the landing can hold its collage until the logo has made way.
 */
export const introDone = new Promise((done) => {
  resolve = done;
});
if (!PLAY) resolve();

/** Marks the intro as finished (lets the landing build its collage). */
export function resolveIntro() {
  resolve();
}
