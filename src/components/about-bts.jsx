import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import SectionHeader from './general/section-header.jsx';
import WashiTape from './general/washi-tape.jsx';
import PrintPile from './portfolio/print-pile.jsx';
import { PORTFOLIOS } from './portfolio/pile-photos.js';

// Behind-the-scenes photos from src/assets/about/bts/, in file name order
// (bts-1, bts-2, ...). bts-<n> uses aboutPage.btsCaption<n> / btsAlt<n> when
// those exist; without a caption the polaroid's margin says "Nº 0<n>".
const btsPhotos = Object.entries(
  import.meta.glob('../assets/about/bts/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' }),
)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map(([path, url]) => ({ url, n: Number(path.match(/(\d+)\.\w+$/)?.[1]) }));

// The pile behind them: prints from the event and nightlife portfolios.
const PILE_PHOTOS = [...PORTFOLIOS.event, ...PORTFOLIOS.night];

// Each polaroid lies turned a little; on large screens, three to a row,
// the middle one of each row sits a little lower, so they read as laid
// down by hand rather than on a grid.
const TURNS = ['-rotate-3', 'rotate-2', '-rotate-1', 'rotate-2', '-rotate-2', 'rotate-3'];
const DROP = ['', 'md:translate-y-8', '', '', 'md:translate-y-8', ''];

/** Measures an element's height, and whether it has come (near) on screen. */
function useSectionView() {
  const ref = useRef(null);
  const [height, setHeight] = useState(0);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    // offsetHeight, padding included (contentRect leaves it out).
    const sizes = new ResizeObserver(([entry]) => setHeight(entry.target.offsetHeight));
    sizes.observe(el);
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        seen.disconnect();
      }
    }, { rootMargin: '200px 0px' });
    seen.observe(el);
    return () => {
      sizes.disconnect();
      seen.disconnect();
    };
  }, []);
  return { ref, height, near };
}

/**
 * AboutBts
 * Behind the scenes, told with photos: a pile of prints from the photo
 * portfolios as the background (as in the portfolio heroes), there as
 * the section comes on screen, without a lay-down, and dimmed so the rest reads over it, with
 * the behind-the-scenes photos on top as large polaroids, taped down and
 * turned a little. Three to a row on large screens, stacked on a phone.
 */
export default function AboutBts() {
  const { t, i18n } = useTranslation();
  const optional = (key) => (i18n.exists(key) ? t(key) : '');
  const { ref, height, near } = useSectionView();
  // The polaroids come in once the pile's photos are in.
  const [pileDone, setPileDone] = useState(false);
  const revealTimer = useRef(null);
  useEffect(() => () => clearTimeout(revealTimer.current), []);
  const onPileStart = (ms) => {
    revealTimer.current = setTimeout(() => setPileDone(true), ms / 2);
  };

  const photos = btsPhotos.map(({ url, n }) => {
    const caption = optional(`aboutPage.btsCaption${n}`);
    return {
      src: url,
      n,
      caption,
      alt: optional(`aboutPage.btsAlt${n}`) || caption || t('aboutPage.btsEyebrow'),
    };
  });

  return (
    <section ref={ref} className="relative isolate overflow-hidden py-24 md:py-32">
      {/* The pile, and the shade that sets it back */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black">
        {near ? <PrintPile photos={PILE_PHOTOS} height={height} still onStart={onPileStart} /> : null}
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.5) 100%)' }} />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader dark label={t('aboutPage.btsEyebrow')} title={t('aboutPage.btsTitle')} titleClassName="text-4xl font-black uppercase tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] md:text-5xl" />

        {/* Laid close: no gaps, and on large screens each polaroid reaches
            a little past its cell, so neighbours just overlap. Earlier ones
            lie on top, so an overlap covers the next one's blank paper and
            never a caption; the one under the pointer comes to the front. */}
        <div className="mx-auto grid max-w-sm grid-cols-1 gap-3 md:max-w-5xl md:grid-cols-3 md:gap-0">
          {photos.map((photo, i) => (
            <div
              key={photo.src}
              className={`relative hover:z-20! md:-mx-1.5 ${DROP[i % DROP.length]}`}
              style={{ zIndex: photos.length - i }}
            >
              {/* Once the pile is down, the polaroids are laid on it one by
                  one, each settling from a little too big and high */}
              <div
                className={`transition-[opacity,translate,scale] duration-500 ease-out motion-reduce:transition-none ${
                  pileDone ? 'translate-y-0 scale-100 opacity-100' : '-translate-y-4 scale-[1.04] opacity-0'
                }`}
                style={{ transitionDelay: pileDone ? `${i * 140}ms` : '0ms' }}
              >
                {/* The polaroid: hover straightens it a little and lifts it */}
                <figure
                  className={`paper group relative p-3 pb-0 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.95)] ring-1 ring-black/10 transition-[rotate,scale,box-shadow] duration-700 ease-out hover:rotate-0 hover:scale-[1.03] ${TURNS[i % TURNS.length]}`}
                >
                  <WashiTape className={`left-1/2 -translate-x-1/2 ${i % 2 ? 'rotate-2' : '-rotate-3'}`} />
                  <div className="overflow-hidden">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      className="aspect-3/2 w-full object-cover transition-transform duration-1400 ease-out group-hover:scale-105"
                    />
                  </div>
                  <figcaption className="flex items-center justify-between gap-4 px-2 py-4 font-mono text-[10px] uppercase tracking-[0.2em] text-black/50">
                    <span>{photo.caption || t('aboutPage.btsEyebrow')}</span>
                    <span>Nº {String(photo.n).padStart(2, '0')}</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
