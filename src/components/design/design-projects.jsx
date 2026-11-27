import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from 'lucide-react';

import { BlueprintGrid, BrowserFrame } from './blueprint.jsx';
import snapLogin from '../../assets/design/snap-login-desktop.jpg';
import snapDashboard from '../../assets/design/snap-dashboard-desktop.jpg';
import snapCalendar from '../../assets/design/snap-commissies-kalender-desktop.jpg';
import snapCommissions from '../../assets/design/snap-commissies-desktop.jpg';
import snapRequests from '../../assets/design/snap-aanvragen-desktop.jpg';
import snapMobileDashboard from '../../assets/design/snap-dashboard-mobile.jpg';
import snapMobileCalendar from '../../assets/design/snap-commissies-kalender-mobile.jpg';

// Snap's public address (its login page).
const SNAP_URL = 'https://snap.mircophoto.com';
// The Mirco Photo website, shown live like this one.
const MIRCO_URL = 'https://mircophoto.com';

// The desktop size the live preview is rendered at, then scaled down.
const PREVIEW_W = 1440;
const PREVIEW_H = 900;

/**
 * DesignProjects
 * Recent work. The two websites are shown live: the actual home pages
 * rendered in scaled-down iframes inside browser frames (not screenshots
 * that can go stale) - this site and the Mirco Photo website. Below them,
 * Snap, the web app for Mirco Photo, from screenshots. The project still in
 * progress has its own section after this one (DesignUpcoming).
 */
export default function DesignProjects() {
  const { t } = useTranslation();
  const { lang } = useParams();
  const p = (key) => t(`portfolio.designPage.projects.${key}`);

  return (
    <section className="py-20 text-white md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader eyebrow={p('eyebrow')} title={p('title')} />

        <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
          {/* HS Studio, live */}
          <LiveProject
            href={`/${lang}/`}
            src={`/${lang}/`}
            url="hsstudio.be"
            no={1}
            title={p('p1Title')}
            tags={p('p1Tags')}
            copy={p('p1Copy')}
          />
          {/* The Mirco Photo website, live */}
          <LiveProject
            href={`${MIRCO_URL}/${lang}`}
            src={`${MIRCO_URL}/${lang}`}
            url="mircophoto.com"
            no={2}
            title={p('p4Title')}
            tags={`${p('p4Client')} · ${p('p4Tags')}`}
            copy={p('p4Copy')}
            external
            delay={100}
          />
        </div>

        <SnapProject />
      </div>
    </section>
  );
}

/**
 * DesignUpcoming
 * Upcoming work, in a section of its own under the recent work: the
 * project still in progress (AI photo selection), its text beside the
 * blueprint card.
 */
export function DesignUpcoming() {
  const { t } = useTranslation();
  const p = (key) => t(`portfolio.designPage.upcoming.${key}`);
  return (
    <section className="pt-16 pb-28 text-white md:pt-24 md:pb-40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader eyebrow={p('eyebrow')} title={p('title')} />
        <CurrentWork />
      </div>
    </section>
  );
}

// A section's eyebrow and title.
function SectionHeader({ eyebrow, title }) {
  return (
    <div className="mb-10 lg:mb-14" data-aos="fade-up">
      <p className="mb-4 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em]">
        <span className="h-px w-10 gold-bg" />
        <span className="gold-text">{eyebrow}</span>
      </p>
      <h2 className="text-4xl font-black uppercase leading-tight tracking-tight md:text-5xl">{title}</h2>
    </div>
  );
}

// A website, live in a browser frame, with its title, tags and copy under
// it. The whole card is the link (a new tab for another site).
function LiveProject({ href, src, url, no, title, tags, copy, external = false, delay }) {
  const { t } = useTranslation();
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="group block min-w-0"
      data-aos="fade-up"
      data-aos-delay={delay}
    >
      <BrowserFrame url={url} className="transition-transform duration-500 group-hover:-translate-y-1">
        <LivePreview src={src} title={title} />
      </BrowserFrame>
      <span className="mt-4 block px-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">Nº 0{no}</span>
      <div className="flex items-baseline justify-between gap-4 px-1 pt-2">
        <h3 className="flex items-center gap-2.5 text-xl font-black uppercase tracking-tight">
          <span aria-hidden="true" className="block h-0.5 w-4 shrink-0 rounded-full gold-bg transition-all duration-500 group-hover:w-8" />
          {title}
          <ArrowUpRight className="h-4 w-4 text-gold-300 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </h3>
        <span className="flex shrink-0 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
          {t('portfolio.designPage.projects.live')}
        </span>
      </div>
      <p className="mt-1 px-1 font-mono text-[10px] uppercase tracking-[0.2em] text-gold-200/50">{tags}</p>
      <p className="mt-3 max-w-xl px-1 text-sm leading-relaxed text-white/60">{copy}</p>
    </a>
  );
}

// The frames in the current-work card's strip; true = picked.
const STRIP_PICKS = [false, true, false, false, true, false, false, false, true];

/**
 * CurrentWork
 * The project in progress: research into picking the best ten photos of a
 * ~250-photo event album for an Instagram carousel. Still a blueprint, so
 * it keeps the dashed frame, with the idea as one quiet figure: 250 → 10.
 */
function CurrentWork() {
  const { t } = useTranslation();
  const p = (key, opts) => t(`portfolio.designPage.projects.${key}`, opts);

  return (
    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-5" data-aos="fade-up">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
            Nº 04 · {p('p3Eyebrow')}
          </span>
          <span className="flex shrink-0 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inset-0 animate-ping rounded-full gold-bg opacity-60" />
              <span className="relative h-1.5 w-1.5 rounded-full gold-bg" />
            </span>
            {p('p3Status')}
          </span>
        </div>
        <h3 className="mt-3 flex items-center gap-2.5 text-xl font-black uppercase tracking-tight">
          <span aria-hidden="true" className="block h-0.5 w-4 shrink-0 rounded-full gold-bg" />
          {p('p3Title')}
        </h3>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-gold-200/50">
          {p('p3Client')} · {p('p3Tags')}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-white/60">{p('p3Copy')}</p>
      </div>

      {/* Still a blueprint, so a dashed frame: a strip of frames from an
          album with a few picked, and the idea in one figure (an album in,
          a carousel out) */}
      <div
        className="relative overflow-hidden rounded-[2px] border border-dashed border-white/15 p-6 sm:p-8 lg:col-span-7"
        data-aos="fade-up"
        data-aos-delay="100"
        aria-hidden="true"
      >
        <BlueprintGrid />

        <div className="relative flex items-end gap-1.5 sm:gap-2">
          {STRIP_PICKS.map((picked, i) => (
            <span
              key={i}
              className={`relative aspect-[4/5] flex-1 rounded-[2px] border ${
                picked ? '-translate-y-2 border-gold-300/70 bg-gold-300/15 shadow-[0_4px_14px_rgba(251,184,31,0.15)]' : 'border-white/10 bg-white/[0.04]'
              }`}
            >
              {picked && <span className="absolute right-1 top-1 h-1 w-1 rounded-full gold-bg" />}
            </span>
          ))}
        </div>

        <div className="relative mt-10 flex items-end gap-4">
          <div>
            <p className="text-5xl font-black leading-none tracking-tight text-white/55 sm:text-6xl">250</p>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.2em] text-white/55">{p('p3From')}</p>
          </div>
          <span className="mb-7 h-px flex-1 bg-linear-to-r from-white/15 to-gold-300/60" />
          <div className="text-right">
            <p className="text-5xl font-black leading-none tracking-tight gold-text sm:text-6xl">10</p>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.2em] text-gold-200/60">{p('p3To')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// The desktop screens of Snap, in the order the viewer plays them.
const SNAP_SCREENS = [
  { key: 'p2ShotLogin', src: snapLogin },
  { key: 'p2ShotDashboard', src: snapDashboard },
  { key: 'p2ShotCalendar', src: snapCalendar },
  { key: 'p2ShotCommissions', src: snapCommissions },
  { key: 'p2ShotRequests', src: snapRequests },
];
const SNAP_STEP_MS = 4500;

/**
 * SnapProject
 * Snap, the web app built for Mirco Photo. The browser frame is a small
 * screen viewer: it plays through the login, dashboard, calendar,
 * commissions and requests on its own while it's on screen, and the numbered index
 * next to the copy follows along. Phone
 * versions of the dashboard and calendar lean over the frame's corner.
 * The screens come from the local app with its seed data, so no real
 * client shows.
 */
function SnapProject() {
  const { t } = useTranslation();
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const boxRef = useRef(null);

  // Only play while the viewer is on screen.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    const seen = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
    seen.observe(box);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setActive((i) => (i + 1) % SNAP_SCREENS.length), SNAP_STEP_MS);
    return () => clearInterval(timer);
  }, [inView]);

  return (
    <div className="group mt-16 grid items-center gap-x-8 gap-y-20 md:mt-24 lg:grid-cols-12" data-aos="fade-up">
      <div ref={boxRef} className="relative pb-10 lg:order-2 lg:col-span-8 lg:pb-0">
        <BrowserFrame url="snap.mircophoto.com" className="transition-transform duration-500 group-hover:-translate-y-1">
          <div className="relative aspect-[1440/900] bg-white">
            {SNAP_SCREENS.map((s, i) => (
              <img
                key={s.key}
                src={s.src}
                alt={`${t('portfolio.designPage.projects.p2Title')}: ${t(`portfolio.designPage.projects.${s.key}`)}`}
                loading="lazy"
                aria-hidden={i !== active}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === active ? 'opacity-100' : 'opacity-0'}`}
              />
            ))}
          </div>
          {/* Progress of the current screen */}
          <span
            key={`${active}-${inView}`}
            aria-hidden="true"
            className={`absolute left-0 top-0 z-10 h-0.5 gold-bg ${inView ? 'snap-progress' : 'w-0'}`}
            style={{ animationDuration: `${SNAP_STEP_MS}ms` }}
          />
        </BrowserFrame>

        {/* The phone versions, leaning over the browser's corner */}
        <div className="absolute -bottom-12 left-3 flex items-end gap-3 sm:-bottom-16 lg:-left-10">
          <SnapPhone src={snapMobileDashboard} label={t('portfolio.designPage.projects.p2ShotDashboard')} className="-rotate-3 transition-transform duration-500 group-hover:-rotate-6" />
          <SnapPhone src={snapMobileCalendar} label={t('portfolio.designPage.projects.p2ShotCalendar')} className="mb-6 rotate-2 transition-transform duration-500 group-hover:rotate-4" />
        </div>
      </div>

      <div className="lg:order-1 lg:col-span-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
          Nº 03 · {t('portfolio.designPage.projects.p2Client')}
        </span>
        <div className="mt-3 flex items-baseline justify-between gap-4">
          <h3 className="text-xl font-black uppercase tracking-tight">
            <a href={SNAP_URL} target="_blank" rel="noopener noreferrer" className="group/link flex items-center gap-2.5">
              <span aria-hidden="true" className="block h-0.5 w-4 shrink-0 rounded-full gold-bg transition-all duration-500 group-hover:w-8" />
              {t('portfolio.designPage.projects.p2Title')}
              <ArrowUpRight className="h-4 w-4 text-gold-300 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" aria-hidden="true" />
            </a>
          </h3>
          <span className="flex shrink-0 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
            {t('portfolio.designPage.projects.inUse')}
          </span>
        </div>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-gold-200/50">
          {t('portfolio.designPage.projects.p2Tags')}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-white/60">
          {t('portfolio.designPage.projects.p2Copy')}
        </p>

        {/* Screen index: follows what the browser shows */}
        <ol aria-label={t('portfolio.designPage.projects.p2Screens')} className="mt-6 border-t border-white/10">
          {SNAP_SCREENS.map((s, i) => (
            <li
              key={s.key}
              aria-current={i === active}
              className={`flex items-center gap-3 border-b border-white/10 py-2 transition-colors duration-500 ${i === active ? 'text-white' : 'text-white/55'}`}
            >
              <span className={`font-mono text-[10px] tracking-[0.2em] ${i === active ? 'gold-text' : ''}`}>0{i + 1}</span>
              <span className="text-xs font-black uppercase tracking-wide">{t(`portfolio.designPage.projects.${s.key}`)}</span>
              <span aria-hidden="true" className={`ml-auto h-px gold-bg transition-all duration-500 ${i === active ? 'w-6' : 'w-0'}`} />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// A phone screenshot in a slim device frame, with a mono caption under it.
function SnapPhone({ src, label, className = '' }) {
  return (
    <figure className={`w-24 sm:w-32 lg:w-36 ${className}`}>
      <div className="rounded-[18px] border-[3px] border-white/20 bg-black p-1 shadow-2xl shadow-black/70">
        <img src={src} alt={label} loading="lazy" className="block aspect-[390/844] w-full rounded-[13px] object-cover" />
      </div>
      <figcaption className="mt-2 text-center font-mono text-[9px] uppercase tracking-[0.2em] text-white/55">{label}</figcaption>
    </figure>
  );
}

// An iframe rendered at desktop size and scaled to fit its box. Only
// loads once it scrolls near, and can't be interacted with (the whole
// card is the link).
function LivePreview({ src, title }) {
  const boxRef = useRef(null);
  const [scale, setScale] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    const resize = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / PREVIEW_W));
    resize.observe(box);
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisible(true);
    }, { rootMargin: '400px' });
    seen.observe(box);
    return () => {
      resize.disconnect();
      seen.disconnect();
    };
  }, []);

  return (
    <div ref={boxRef} className="relative overflow-hidden bg-black" style={{ aspectRatio: `${PREVIEW_W} / ${PREVIEW_H}` }}>
      {visible && scale > 0 && (
        <iframe
          src={src}
          title={title}
          tabIndex={-1}
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
          style={{ width: PREVIEW_W, height: PREVIEW_H, transform: `scale(${scale})` }}
        />
      )}
    </div>
  );
}
