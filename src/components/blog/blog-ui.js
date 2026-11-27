import { useEffect, useMemo, useState } from 'react';
import { NAME, STUDIO } from '../general/glitch.js';

// Small pieces shared by the blog overview (pages/blog.jsx) and a post's
// own page (pages/blog-post.jsx).

/** The typed label style: frame numbers, dates, read times. */
export const MONO = 'font-mono text-[10px] uppercase tracking-[0.2em]';

/** A post's number as on a roll of film: "Nº 07". */
export const no = (n) => `Nº ${String(n).padStart(2, '0')}`;

/** A date formatter for `lang`: "12 sep 2025" / "12 Sept 2025". */
export function useDate(lang) {
  return useMemo(() => {
    const format = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'nl-BE', { day: 'numeric', month: 'short', year: 'numeric' });
    return (iso) => format.format(new Date(iso));
  }, [lang]);
}

/** How many columns a board of cards has: 1 on phones, 2 from sm, 3 from lg. */
const WIDE = ['(min-width: 64rem)', '(min-width: 40rem)'];
export function useColumns() {
  const read = () => (window.matchMedia(WIDE[0]).matches ? 3 : window.matchMedia(WIDE[1]).matches ? 2 : 1);
  const [columns, setColumns] = useState(read);
  useEffect(() => {
    const queries = WIDE.map((q) => window.matchMedia(q));
    const onChange = () => setColumns(read());
    queries.forEach((q) => q.addEventListener('change', onChange));
    return () => queries.forEach((q) => q.removeEventListener('change', onChange));
  }, []);
  return columns;
}

/**
 * One alt text for every photo of a post, built for search: the post's title,
 * then the artist and the venue with its city (each left out when the title
 * already names it), and the photographer's credit.
 * "Title — Artist live in Venue, City | Foto: Hendrik Senechal, HS Studio"
 */
export function photoAlt(post, t) {
  if (!post) return '';
  const title = (post.title ?? '').trim();
  const has = (s) => s && title.toLowerCase().includes(s.toLowerCase());
  const artist = post.artist?.name && !has(post.artist.name) ? post.artist.name : '';
  const venue = post.place?.name && !has(post.place.name) ? post.place.name : '';
  const city = post.place?.city && !has(post.place.city) ? post.place.city : '';
  const where = [venue, city].filter(Boolean).join(', ');
  // Read as one phrase: "Title — Artist live in Venue, City", "Title in Venue, City", "Title, City"
  let line = title;
  if (artist) line = [title, where ? `${artist} live in ${where}` : artist].filter(Boolean).join(' — ');
  else if (where) line = title ? `${title}${venue ? ' in ' : ', '}${where}` : where;
  const credit = t('blog.photoBy', { name: NAME, studio: STUDIO });
  return [line, credit].filter(Boolean).join(' | ');
}
