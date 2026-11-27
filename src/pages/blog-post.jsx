import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';

import { getPost } from '../api/blog.js';
import { getToken, previewPost } from '../api/admin.js';
import { MONO, no, photoAlt, useDate } from '../components/blog/blog-ui.js';
import More from '../components/blog/more.jsx';
import { layPrint } from '../components/home/use-collage.js';
import StoryCollage from '../components/blog/story-collage.jsx';
import { NAME } from '../components/general/glitch.js';
import WashiTape from '../components/general/washi-tape.jsx';
import BookingCta from '../components/booking-cta.jsx';
import { buildPostHead } from '../seo/head.js';

/**
 * BlogPost
 * One post's own page, in the look of its card on the overview:
 * - a journal entry is a whole page of paper pinned to the board, signed;
 * - a story opens with its first photo as a big dark-mounted print, then
 *   the story with its photos set in between as prints, and the venue (and
 *   artist) on notes at the end;
 * - a photo post is the series laid out as white-edged prints.
 * Every photo opens in a lightbox. At the foot: the posts either side.
 */
export default function BlogPost({ live = false }) {
  const { lang, slug } = useParams();
  const { t } = useTranslation();
  // ?preview=<id>: the editor's preview, a draft too (signed in only)
  const previewId = useSearchParams()[0].get('preview');
  const preview = !live && previewId && getToken() ? previewId : null;

  // undefined while loading, null if there's no such post.
  const [found, setFound] = useState();
  useEffect(() => {
    // `live`: the editor's preview frame, handed the post by the editor
    // (components/admin/live-preview.jsx) as it changes
    if (live) {
      const onMessage = (e) => {
        if (e.origin === window.location.origin && e.data?.type === 'hs-preview') setFound(e.data.found);
      };
      window.addEventListener('message', onMessage);
      window.parent.postMessage({ type: 'hs-preview-ready' }, window.location.origin);
      return () => window.removeEventListener('message', onMessage);
    }
    let current = true;
    const load = preview ? previewPost(preview, lang).catch(() => null) : getPost(slug, lang);
    load.then((result) => current && setFound(result));
    return () => {
      current = false;
    };
  }, [slug, lang, preview, live]);

  // The photo open in the lightbox (index into post.photos), if any.
  const [open, setOpen] = useState(null);
  useEffect(() => setOpen(null), [slug]);

  if (found === undefined) return <div className="min-h-screen bg-neutral-900" />;
  if (found === null) return <Missing lang={lang} t={t} />;

  const { post, newer, older } = found;
  const Layout = LAYOUTS[post.type];

  return (
    <div className="min-h-screen bg-linear-to-b from-neutral-900 to-neutral-950 text-white">
      {preview || live ? (
        <>
          <title>{`${post.title} | HS Studio`}</title>
          <meta name="robots" content="noindex, nofollow" />
        </>
      ) : <PostHead post={post} lang={lang} t={t} />}

      {preview ? (
        <Link
          to={`/${lang}/admin/${preview}`}
          className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-gold-300 px-4 py-2 text-sm font-medium text-neutral-950 shadow-lg hover:bg-gold-200"
        >
          Preview · back to the editor
        </Link>
      ) : null}
      {/* Outside the site's layout nothing reveals the fade-ins: shown at once */}
      {live ? <style>{'[data-aos]{opacity:1!important;transform:none!important}'}</style> : null}
      <Layout post={post} lang={lang} t={t} onOpen={setOpen} />
      {live ? null : (
        <>
          <PostNav lang={lang} newer={newer} older={older} t={t} />
          <BookingCta />
        </>
      )}

      {open != null ? <Lightbox photos={post.photos} alt={photoAlt(post, t)} at={open} onMove={setOpen} onClose={() => setOpen(null)} t={t} /> : null}
    </div>
  );
}

// ---------------------------------------------------------------- layouts

function JournalPost({ post, lang, t }) {
  const date = useDate(lang);
  return (
    <article className="mx-auto max-w-3xl px-5 pt-28 pb-24 md:pt-36 md:pb-32">
      <Back lang={lang} t={t} />
      <div className="relative mt-10 -rotate-[0.4deg]" data-aos="fade-up">
        <WashiTape className="left-10 -rotate-6" />
        <WashiTape className="right-12 rotate-3" />
        <div className="paper rounded-[2px] px-6 py-10 text-neutral-900 shadow-2xl shadow-black/60 ring-1 ring-black/10 sm:px-12 md:px-16 md:py-16">
          <div className={`flex items-center justify-between gap-4 text-black/60 ${MONO}`}>
            <span>{t('blog.types.journal')} · {no(post.no)}</span>
            <time dateTime={post.date}>{date(post.date)}</time>
          </div>
          <h1 className="mt-6 text-4xl font-black uppercase leading-[0.92] tracking-tight md:text-6xl">{post.title}</h1>
          <span aria-hidden="true" className="mt-7 block h-0.5 w-12 rounded-full gold-bg" />
          <p className={`mt-4 text-black/60 ${MONO}`}>{t('blog.readMin', { count: post.readMin })}</p>
          <div className="mt-10 space-y-6">
            <Blocks post={post} light />
          </div>
          <p className={`mt-12 border-t border-black/10 pt-5 text-right text-black/50 ${MONO}`}>— {NAME}</p>
        </div>
      </div>
    </article>
  );
}

// Height over width of a photo, from its real size (4:5 if unknown)
const ratioOf = (photo) => (photo?.width && photo?.height ? photo.height / photo.width : 1.25);

function StoryPost({ post, lang, t, onOpen }) {
  const date = useDate(lang);
  // The cover laid down like the blog's cards (layPrint) as the page opens.
  const cover = useRef(null);
  useLayoutEffect(() => {
    if (!cover.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const running = layPrint(cover.current, 0, 150);
    return () => running.forEach((animation) => animation.cancel());
  }, [post.slug]);
  return (
    <article className="pb-24 md:pb-32">
      {/* As wide as the story under it, so the two line up */}
      {/* On a phone the cover comes first, small enough that it and the
          description fit on the first screen */}
      <header className="mx-auto max-w-5xl px-5 pt-24 md:px-10 md:pt-36">
        <div className="grid items-end gap-7 md:gap-10 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-center lg:gap-16">
          <div className="order-2 text-center md:text-left" data-aos="fade-up">
            {/* Back to the blog, right above the title; on a phone it all sits centred */}
            <Back lang={lang} t={t} />
            <h1 className="mt-5 text-4xl font-black uppercase leading-[0.92] tracking-tight md:text-6xl">{post.title}</h1>
            <p className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-white/60 md:justify-start md:gap-2.5">
              <span aria-hidden="true" className="block h-0.5 w-3 shrink-0 rounded-full gold-bg md:w-5" />
              <span>
                {t('blog.types.story')} · <time dateTime={post.date}>{date(post.date)}</time>
                {post.place ? ` · ${post.place.name} · ${post.place.city}` : null}
              </span>
              {/* A second mark on a phone, so the centred line stays balanced */}
              <span aria-hidden="true" className="block h-0.5 w-3 shrink-0 rounded-full gold-bg md:hidden" />
            </p>
            {/* Justified, the last line centred on a phone */}
            <p className="mx-auto mt-6 max-w-xl text-justify text-base leading-relaxed text-white/70 hyphens-auto [text-align-last:center] md:mx-0 md:text-lg md:[text-align-last:auto]">
              {post.excerpt}
            </p>
            <p className={`mt-6 text-white/55 ${MONO}`}>{t('blog.readMin', { count: post.readMin })}</p>
          </div>
          {/* The cover, kept to a modest size */}
          <div
            ref={cover}
            className="order-1 mx-auto w-[min(100%,var(--cover-w))] max-w-sm lg:w-full lg:max-w-none"
            // On a phone no taller than about a third of the screen (a tall one a bit
            // more, as it comes out narrow), at the photo's own shape
            style={{ '--cover-w': `${(ratioOf(post.photos[0]) > 1 ? 38 : 30) / ratioOf(post.photos[0])}svh` }}
          >
            <Print
              photo={post.photos[0]}
              n={1}
              caption={post.place?.name}
              alt={photoAlt(post, t)}
              tilt="-rotate-1"
              tape="left-10 -rotate-6"
              onOpen={() => onOpen(0)}
              t={t}
              aos={false}
              ratio={ratioOf(post.photos[0])}
            />
          </div>
        </div>
      </header>

      {/* The collage takes the full width */}
      <div className="mx-auto mt-20 max-w-7xl px-5 md:mt-28 md:px-10">
        {/* The artist and the venue go in among the story's own text */}
        <StoryCollage
          post={post}
          onOpen={onOpen}
          t={t}
          notes={{
            artist: post.artist ? (
              <Note label={t('blog.post.artist')} title={post.artist.name} meta={[post.artist.role, ...post.artist.genres].join(' · ')} text={post.artist.about} aos={false} />
            ) : null,
            venue: post.place ? (
              <Note
                label={t('blog.post.place')}
                title={post.place.name}
                meta={[post.place.type, post.place.city].filter(Boolean).join(' · ')}
                text={post.place.about}
                link={post.place.url}
                linkLabel={t('blog.post.placeLink')}
                aos={false}
              />
            ) : null,
          }}
        />
      </div>
    </article>
  );
}

function PhotoPost({ post, lang, t, onOpen }) {
  const date = useDate(lang);
  return (
    <article className="pb-24 md:pb-32">
      <header className="mx-auto max-w-7xl px-5 pt-28 md:px-10 md:pt-36" data-aos="fade-up">
        <Back lang={lang} t={t} />
        <p className={`mt-10 text-white/55 ${MONO}`}>
          {t('blog.types.photo')} · {no(post.no)} · {t('blog.photoCount', { count: post.photos.length })} · <time dateTime={post.date}>{date(post.date)}</time>
        </p>
        <h1 className="mt-5 text-4xl font-black uppercase leading-[0.92] tracking-tight md:text-7xl">{post.title}</h1>
        {/* The venue is optional */}
        {post.place ? (
          <p className="mt-4 flex items-center gap-2.5 text-sm font-semibold text-white/60">
            <span aria-hidden="true" className="block h-0.5 w-5 rounded-full gold-bg" />
            {post.place.name} · {post.place.city}
          </p>
        ) : null}
        <div className="mt-6 max-w-xl space-y-4">
          <Blocks post={post} t={t} onOpen={onOpen} />
        </div>
      </header>

      {/* The series as a collage, like a story's, in the post's order */}
      <div className="mx-auto mt-16 max-w-7xl px-5 md:mt-20 md:px-10">
        <StoryCollage post={post} series onOpen={onOpen} t={t} />
      </div>
    </article>
  );
}

const LAYOUTS = { journal: JournalPost, story: StoryPost, photo: PhotoPost };

// ----------------------------------------------------------------- pieces

// The post's title, description, share image and article data for search
// engines (the same tags scripts/prerender.mjs writes into the static page).
function PostHead({ post, lang, t }) {
  const { title, tags, jsonLd } = buildPostHead(post, lang, t, post.photos[0]?.large ?? post.photos[0]?.src);
  return (
    <>
      <title>{title}</title>
      {tags.map(({ tag: Tag, attrs }) => (
        <Tag key={`${attrs.name ?? attrs.property ?? attrs.rel}-${attrs.hrefLang ?? ''}`} {...attrs} />
      ))}
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </>
  );
}

// The post's body, block by block. `light`: on paper (dark text).
function Blocks({ post, light = false, onOpen, t }) {
  let photoCount = 0;
  return post.body.map((block, k) => {
    if (block.kind === 'heading') {
      return (
        <h2 key={k} className={`flex items-center gap-3 pt-6 text-xl font-extrabold uppercase leading-none tracking-tight md:text-2xl ${light ? 'text-neutral-900' : 'mx-auto max-w-2xl text-white/90'}`}>
          <span aria-hidden="true" className="block h-0.5 w-5 shrink-0 rounded-full gold-bg" />
          {block.text}
        </h2>
      );
    }
    if (block.kind === 'quote') {
      return (
        <blockquote
          key={k}
          className={`my-4 border-l-2 border-gold-300 py-1 pl-6 text-2xl font-extrabold leading-snug tracking-tight md:text-3xl ${light ? 'text-neutral-900' : 'mx-auto max-w-3xl text-white'}`}
        >
          {block.text}
        </blockquote>
      );
    }
    if (block.kind === 'photos') {
      const pair = block.of.length > 1;
      return (
        <div key={k} className={`grid gap-6 py-6 md:gap-10 md:py-10 ${pair ? 'sm:grid-cols-2' : ''}`}>
          {block.of.map((i, j) => {
            photoCount += 1;
            return (
              <Print
                key={i}
                photo={post.photos[i]}
                n={i + 1}
                caption={post.place?.name}
                alt={photoAlt(post, t)}
                tilt={(photoCount + j) % 2 ? 'rotate-[0.6deg]' : '-rotate-[0.8deg]'}
                tape={pair ? (j ? 'right-8 rotate-3' : 'left-8 -rotate-6') : 'left-1/2 -translate-x-1/2 rotate-1'}
                onOpen={() => onOpen?.(i)}
                t={t}
                wide={!pair}
              />
            );
          })}
        </div>
      );
    }
    // Cards and collage rows belong to stories
    if (block.kind !== 'text') return null;
    return (
      <p key={k} className={`text-base leading-[1.8] md:text-lg ${light ? 'text-black/75' : 'mx-auto max-w-2xl text-white/70'}`}>
        {block.text}
      </p>
    );
  });
}

// A photo as a dark-mounted print with its frame number, opening in the
// lightbox.
// `ratio`: the photo's own height over width, in place of the usual shape.
function Print({ photo, n, caption, alt = '', tilt, tape, onOpen, t, wide = false, aos = true, ratio }) {
  return (
    // The tilt inside the fade-in wrapper, so AOS's transition doesn't make
    // the straightening on hover snap.
    <div data-aos={aos ? 'fade-up' : undefined}>
    <div className={`relative transition-[rotate,translate] duration-700 ease-out hover:-translate-y-1 hover:rotate-0 ${tilt}`}>
      <WashiTape className={tape} />
      <button
        type="button"
        onClick={onOpen}
        aria-label={t('blog.post.enlarge', { n })}
        className="group block w-full cursor-zoom-in rounded-[2px] border border-white/10 bg-[#141416] p-2.5 shadow-xl shadow-black/50 focus-visible:outline-2 focus-visible:outline-gold-300 lg:p-3"
      >
        <span className={`relative block overflow-hidden rounded-[1px] bg-neutral-950 ${ratio ? '' : wide ? 'aspect-3/2' : 'aspect-4/5'}`} style={ratio ? { aspectRatio: `1 / ${ratio}` } : undefined}>
          <img src={photo.src} alt={alt} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-1400 ease-out group-hover:scale-105" />
        </span>
        <span className={`flex items-center justify-between px-1 pt-3 pb-0.5 text-white/55 ${MONO}`}>
          <span>{no(n)}</span>
          <span>{caption}</span>
        </span>
      </button>
    </div>
    </div>
  );
}

// A note on paper pinned under the story: the venue or the artist.
function Note({ label, title, meta, text, link, linkLabel, tilt = '', aos = true }) {
  return (
    <aside className={`relative ${tilt}`} data-aos={aos ? 'fade-up' : undefined}>
      <WashiTape className="left-8 -rotate-6" />
      <div className="paper h-full rounded-[2px] p-7 text-neutral-900 shadow-xl shadow-black/50 ring-1 ring-black/10 md:p-9">
        <p className={`text-black/60 ${MONO}`}>{label}</p>
        <h2 className="mt-4 text-2xl font-black uppercase leading-none tracking-tight md:text-3xl">{title}</h2>
        <p className="mt-2 text-sm font-semibold text-black/55">{meta}</p>
        <span aria-hidden="true" className="mt-5 block h-0.5 w-10 rounded-full gold-bg" />
        <p className="mt-5 text-[15px] leading-relaxed text-black/70">{text}</p>
        {link ? (
          <a href={link} target="_blank" rel="noreferrer" className="group mt-6 inline-block">
            <More label={linkLabel} dark />
          </a>
        ) : null}
      </div>
    </aside>
  );
}

function Back({ lang, t }) {
  return (
    <Link to={`/${lang}/blog`} className="group inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/50 transition-colors hover:text-white">
      <ArrowLeft className="h-3.5 w-3.5 text-gold-300 transition-transform duration-300 group-hover:-translate-x-1" strokeWidth={2.5} aria-hidden="true" />
      {t('blog.post.back')}
    </Link>
  );
}

// The posts either side, and the way back to all of them.
function PostNav({ lang, newer, older, t }) {
  const side = (post, label, end) => (post ? (
    <Link to={`/${lang}/blog/${post.slug}`} className={`group block max-w-sm ${end ? 'ml-auto text-right' : ''}`}>
      <span className={`inline-flex items-center gap-2 text-white/55 ${MONO}`}>
        {end ? null : <ChevronLeft className="h-3 w-3" aria-hidden="true" />}
        {label} · {t(`blog.types.${post.type}`)}
        {end ? <ChevronRight className="h-3 w-3" aria-hidden="true" /> : null}
      </span>
      <span className="mt-2 block text-lg font-extrabold uppercase leading-tight tracking-tight text-white/80 transition-colors group-hover:text-white md:text-xl">{post.title}</span>
    </Link>
  ) : <span />);

  return (
    <nav aria-label={t('blog.post.more')} className="mx-auto max-w-7xl px-5 pb-24 md:px-10 md:pb-32">
      {/* Previous · all posts · next; on a phone the way back sits under the pair */}
      <div className="grid grid-cols-2 items-start gap-x-6 gap-y-10 border-t border-white/10 pt-8 md:grid-cols-[1fr_auto_1fr] md:items-center">
        {side(newer, t('blog.post.newer'), false)}
        <Link to={`/${lang}/blog`} className="group order-last col-span-2 inline-block justify-self-center md:order-none md:col-span-1">
          <More label={t('blog.post.all')} />
        </Link>
        {side(older, t('blog.post.older'), true)}
      </div>
    </nav>
  );
}

function Missing({ lang, t }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-950 px-5 text-center text-white">
      <title>{t('blog.pageTitle')}</title>
      <meta name="robots" content="noindex, follow" />
      <h1 className="text-3xl font-black uppercase tracking-tight md:text-5xl">{t('blog.post.missingTitle')}</h1>
      <p className="mt-4 max-w-md text-sm text-white/60 md:text-base">{t('blog.post.missingText')}</p>
      <Link to={`/${lang}/blog`} className="group mt-10 inline-block">
        <More label={t('blog.post.all')} />
      </Link>
    </div>
  );
}

// ---------------------------------------------------------------- lightbox

// A photo full size on black, with the previous and next ones a click or an
// arrow key away. Escape, the cross or a click beside the photo closes it.
function Lightbox({ photos, alt, at, onMove, onClose, t }) {
  const count = photos.length;
  const move = useCallback((step) => onMove((at + step + count) % count), [at, count, onMove]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'ArrowRight') move(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move, onClose]);

  const button = 'flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20';

  return createPortal(
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 p-4 md:p-10" onClick={onClose}>
      <figure className="relative bg-[#f4f2ee] p-2 pb-0 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <img src={photos[at].large ?? photos[at].src} alt={alt} className="block max-h-[78vh] w-auto max-w-[88vw] object-contain" />
        <figcaption className={`flex justify-between px-1 py-2.5 text-black/60 ${MONO}`}>
          <span>{no(at + 1)}</span>
          <span>{at + 1} / {count}</span>
        </figcaption>
      </figure>
      <button type="button" aria-label={t('blog.post.close')} className={`absolute top-5 right-5 ${button}`} onClick={onClose}>
        <X className="h-5 w-5" />
      </button>
      {count > 1 ? (
        <>
          <button type="button" aria-label={t('blog.post.prev')} className={`absolute left-3 md:left-6 ${button}`} onClick={(e) => {
            e.stopPropagation(); move(-1); 
          }}>
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button type="button" aria-label={t('blog.post.next')} className={`absolute right-3 md:right-6 ${button}`} onClick={(e) => {
            e.stopPropagation(); move(1); 
          }}>
            <ArrowRight className="h-5 w-5" />
          </button>
        </>
      ) : null}
    </div>,
    document.body,
  );
}
