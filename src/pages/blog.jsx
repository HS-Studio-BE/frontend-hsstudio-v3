import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { POST_TYPES, getPosts } from '../api/blog.js';
import WashiTape from '../components/general/washi-tape.jsx';
import { MONO, no, photoAlt, useColumns, useDate } from '../components/blog/blog-ui.js';
import More from '../components/blog/more.jsx';
import BookingCta from '../components/booking-cta.jsx';
import Seo from '../components/general/seo.jsx';
import { layPrint } from '../components/home/use-collage.js';

/**
 * Blog
 * The overview of all posts, laid out like prints and pages pinned to a
 * dark board: a journal entry is a page of paper, a story a dark-mounted
 * print with its text under it (like the landing's tiles), and a photo post
 * a small stack of white-edged prints. A filter on top shows one kind at a
 * time (kept in the url as ?type=, so a filtered view can be shared).
 */

// Each card lies a little turned, straightening on hover.
const TILTS = ['-rotate-1', 'rotate-[0.7deg]', 'rotate-1', '-rotate-[0.6deg]', 'rotate-[0.4deg]'];
const TAPES = ['left-8 -rotate-6', 'right-10 rotate-3', 'left-1/2 -translate-x-1/2 rotate-1'];
const pick = (list, i) => list[i % list.length];

const CARD = 'relative block transition-[rotate,scale] duration-700 ease-out hover:rotate-0 hover:scale-[1.015] focus-visible:rotate-0 focus-visible:outline-none';

export default function Blog() {
  const { lang } = useParams();
  const { t } = useTranslation();
  const date = useDate(lang);
  const columns = useColumns();
  const boardRef = useRef(null);
  const [params, setParams] = useSearchParams();
  const type = POST_TYPES.includes(params.get('type')) ? params.get('type') : null;

  const [posts, setPosts] = useState(null);
  useEffect(() => {
    let current = true;
    getPosts(lang).then((list) => current && setPosts(list));
    return () => {
      current = false;
    };
  }, [lang]);

  const numbered = posts ?? [];
  const shown = type ? numbered.filter((post) => post.type === type) : numbered;
  const count = (kind) => (kind ? numbered.filter((post) => post.type === kind).length : numbered.length);

  // The cards are laid down like the landing's collage (layPrint), all of
  // them one after the other in reading order, including those further
  // down. A new filter lays the board down anew.
  const laidFor = `${columns}|${shown.map((post) => post.slug).join(' ')}`;
  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const running = [...board.querySelectorAll('[data-print]')]
      .sort((a, b) => a.dataset.print - b.dataset.print)
      .flatMap((card, k) => layPrint(card, k, 120 + k * 140));
    return () => running.forEach((a) => a.cancel());
  }, [laidFor]);

  const choose = (kind) => setParams(kind ? { type: kind } : {}, { replace: true, preventScrollReset: true });

  return (
    <div className="min-h-screen bg-linear-to-b from-neutral-900 to-neutral-950 text-white">
      <Seo page="blog" />

      <header className="mx-auto max-w-7xl px-5 pt-32 md:px-10 md:pt-44">
        <div data-aos="fade-up">
          <p className="inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.45em] gold-text">
            <span className="h-px w-8 gold-bg opacity-50" />
            {t('blog.eyebrow')}
          </p>
          <h1 className="mt-4 text-5xl font-black uppercase leading-none tracking-tight md:text-7xl">{t('blog.title')}</h1>
          <p className="mt-6 max-w-xl text-sm leading-relaxed text-white/60 md:text-base">{t('blog.intro')}</p>
        </div>

        <nav aria-label={t('blog.filterLabel')} className="mt-12 flex flex-wrap gap-x-7 gap-y-3 border-b border-white/10 pb-4" data-aos="fade-up">
          {[null, ...POST_TYPES].map((kind) => {
            const active = kind === type;
            return (
              <button
                key={kind ?? 'all'}
                type="button"
                aria-pressed={active}
                onClick={() => choose(kind)}
                className={`group flex cursor-pointer items-center gap-2.5 text-xs font-black uppercase tracking-widest transition-colors duration-300 ${
                  active ? 'text-white' : 'text-white/55 hover:text-white/80'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`block h-0.5 shrink-0 rounded-full gold-bg transition-all duration-500 ease-out ${active ? 'w-5' : 'w-0 group-hover:w-2'}`}
                />
                {t(`blog.types.${kind ?? 'all'}`)}
                <span className={`${MONO} ${active ? 'text-white/50' : 'text-white/55'}`}>{count(kind)}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-5 pt-14 pb-28 md:px-10 md:pt-20 md:pb-40">
        {posts && shown.length === 0 ? (
          <p className="py-20 text-center text-sm text-white/50">{t('blog.empty')}</p>
        ) : (
          // Dealt over the columns row by row, so the posts read newest
          // first from left to right, as in a masonry grid.
          <div ref={boardRef} className="flex items-start gap-10 lg:gap-12">
            {Array.from({ length: columns }, (_, c) => (
              <ul key={c} className="min-w-0 flex-1">
                {shown.map((post, i) => {
                  if (i % columns !== c) return null;
                  const Card = CARDS[post.type];
                  return (
                    <li key={post.slug} className="mb-14 pt-3 md:mb-16" data-print={i}>
                      <Card post={post} to={`/${lang}/blog/${post.slug}`} tilt={pick(TILTS, i)} tape={pick(TAPES, i)} date={date} t={t} />
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        )}
      </main>

      <BookingCta />
    </div>
  );
}

// A journal entry: a page of paper with the writing on it.
function JournalCard({ post, to, tilt, tape, date, t }) {
  return (
    <Link to={to} className={`group ${CARD} ${tilt}`}>
      <WashiTape className={tape} />
      <article className="paper rounded-[2px] p-6 text-neutral-900 shadow-xl shadow-black/50 ring-1 ring-black/10 md:p-8">
        <div className={`flex items-center justify-between gap-4 text-black/60 ${MONO}`}>
          <span>{t('blog.types.journal')} · {no(post.no)}</span>
          <time dateTime={post.date}>{date(post.date)}</time>
        </div>
        <h2 className="mt-5 text-2xl font-black uppercase leading-[0.95] tracking-tight md:text-3xl">{post.title}</h2>
        <span aria-hidden="true" className="mt-5 block h-0.5 w-10 rounded-full gold-bg" />
        <p className="mt-5 text-[15px] leading-relaxed text-black/70">{post.excerpt}</p>
        <div className={`mt-7 flex items-center justify-between gap-4 border-t border-black/10 pt-4 text-black/60 ${MONO}`}>
          <span>{t('blog.readMin', { count: post.readMin })}</span>
          <More label={t('blog.cta.journal')} dark />
        </div>
      </article>
    </Link>
  );
}

// A story: a dark-mounted print, with the story's opening under it.
function StoryCard({ post, to, tilt, tape, date, t }) {
  return (
    <Link to={to} className={`group ${CARD} ${tilt}`}>
      <WashiTape className={tape} />
      <article className="rounded-[2px] border border-white/10 bg-[#141416] p-2.5 shadow-xl shadow-black/50 lg:p-3">
        <div className="relative aspect-4/3 overflow-hidden rounded-[1px] bg-neutral-950">
          <img
            src={post.photos[0].src}
            alt={photoAlt(post, t)}
            loading="lazy"
            className="absolute inset-0 size-full object-cover transition-transform duration-1400 ease-out group-hover:scale-105"
          />
          {post.photos.length > 1 ? (
            <span className={`absolute right-2 bottom-2 rounded-full bg-black/60 px-2.5 py-1 text-white/80 backdrop-blur ${MONO}`}>
              +{post.photos.length - 1}
            </span>
          ) : null}
        </div>
        <div className="px-1 pt-4 pb-2">
          <div className={`flex items-center justify-between gap-4 text-white/55 ${MONO}`}>
            <span>{t('blog.types.story')} · {no(post.no)}</span>
            <time dateTime={post.date}>{date(post.date)}</time>
          </div>
          <h2 className="mt-3 flex items-center gap-2.5 text-xl font-extrabold uppercase leading-none tracking-tight text-white/90">
            <span aria-hidden="true" className="block h-0.5 w-4 shrink-0 rounded-full gold-bg transition-all duration-700 ease-out group-hover:w-7" />
            {post.title}
          </h2>
          {post.place ? <p className="mt-1.5 text-xs font-semibold text-white/55">{post.place.name} · {post.place.city}</p> : null}
          <p className="mt-3 text-sm leading-relaxed text-white/60">{post.excerpt}</p>
          <div className={`mt-5 flex items-center justify-between gap-4 border-t border-white/10 pt-3.5 text-white/55 ${MONO}`}>
            <span>{t('blog.readMin', { count: post.readMin })}</span>
            <More label={t('blog.cta.story')} />
          </div>
        </div>
      </article>
    </Link>
  );
}

// A photo post: the series as a little stack of white-edged prints, the
// first on top with the title written on its bottom band.
function PhotoCard({ post, to, tilt, date, t }) {
  const [top, ...under] = post.photos;
  return (
    <Link to={to} className={`group ${CARD} ${tilt}`}>
      {/* Narrower than the other cards, so the fanned stack stays in its column. */}
      <div className="relative mx-2.5 sm:mx-3 lg:mx-4">
        {under.slice(0, 2).map((pic, k) => (
          <div
            key={pic.src}
            aria-hidden="true"
            className={`absolute inset-0 bg-[#f4f2ee] p-2 shadow-lg shadow-black/40 ring-1 ring-black/10 transition-[rotate,translate] duration-700 ease-out ${
              k === 0 ? 'rotate-3 translate-x-1.5 group-hover:rotate-5 group-hover:translate-x-3' : '-rotate-2 -translate-x-1 group-hover:-rotate-4 group-hover:-translate-x-2'
            }`}
          >
            <img src={pic.src} alt={photoAlt(post, t)} loading="lazy" className="size-full object-cover brightness-75" />
          </div>
        ))}
        <article className="paper relative p-2.5 pb-0 shadow-xl shadow-black/50 ring-1 ring-black/10 sm:p-3 sm:pb-0">
          <div className="relative aspect-square overflow-hidden rounded-[1px] bg-neutral-900">
            <img
              src={top.src}
              alt={photoAlt(post, t)}
              loading="lazy"
              className="absolute inset-0 size-full object-cover transition-transform duration-1400 ease-out group-hover:scale-105"
            />
          </div>
          <div className="px-1 pt-4 pb-4 text-neutral-900">
            <div className={`flex items-center justify-between gap-4 text-black/60 ${MONO}`}>
              <span>{no(post.no)} · {t('blog.photoCount', { count: post.photos.length })}</span>
              <time dateTime={post.date}>{date(post.date)}</time>
            </div>
            <h2 className="mt-2.5 text-xl font-black uppercase leading-none tracking-tight">{post.title}</h2>
            <div className="mt-2 flex items-end justify-between gap-4">
              <p className="text-sm text-black/60">
                {post.excerpt} {post.place ? <span className="text-black/60">· {post.place.city}</span> : null}
              </p>
              <span className="shrink-0">
                <More label={t('blog.cta.photo')} dark />
              </span>
            </div>
          </div>
        </article>
      </div>
    </Link>
  );
}

const CARDS = { journal: JournalCard, story: StoryCard, photo: PhotoCard };
