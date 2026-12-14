import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';

import SectionHeader from './general/section-header.jsx';
import LensBarrel from './general/lens-barrel.jsx';
import LensHoodCap from './general/lens-hood.jsx';

/**
 * AboutGear
 * "What's in the bag", carried over from the first version of the site
 * (its GearShowcase, on the contact page there): the kit behind the work,
 * each piece drawn as a small flat illustration (body, flash and three
 * lenses) with an eyebrow, the model and a line on what it's for. Gold
 * accents in v3's gold; a red ring marks the portrait lens.
 *
 * Hover: an exploded view. The pieces of each drawing come a little apart
 * along their real joints (a lens's hood, rings and grips lift off the
 * mount, its grip rings turning as they go; the camera's lens turns like a focus ring and its shutter button
 * presses), and spring back together, with a small overshoot, when the
 * pointer leaves. The camera takes a photo (its shutter closes and opens)
 * and the flash unit fires its bulb. Around that, the drawing rises
 * a little, a gold glow blooms behind it, a sparkle (✨) springs up at its
 * top right and the model name turns gold. Hovering anywhere on the column
 * counts. No movement with reduced motion (glow, sparkle and colour stay).
 */

const GOLD = '#fbb81f';
const RED = '#b5453a';

// The spring every moving piece shares: a slight overshoot, like parts
// clicking home.
const SPRING = 'transition-[translate,rotate] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]';

/**
 * One piece of a lens's stack, lifted `n` steps (3px each) off the mount
 * while its item is hovered; higher pieces lift further and a beat later.
 */
function Lift({ n, children }) {
  return (
    <div
      className={`${SPRING} motion-safe:group-hover/gear:-translate-y-(--lift)`}
      style={{ '--lift': `${n * 3}px`, transitionDelay: `${n * 30}ms` }}
    >
      {children}
    </div>
  );
}

/**
 * A boxy body with the lens dead-centre, a hump and shutter button up top.
 * On hover it takes a photo: the shutter button presses, the lens turns,
 * and a beat later the shutter fires: a six-blade iris closes over the
 * lens, twisting as it goes, and opens again.
 */
function CameraBodyMock() {
  return (
    <div className="relative mx-auto h-20 w-24 sm:h-24 sm:w-34">
      <div className={`absolute left-3 -top-2 h-3 w-7 rounded-t-sm bg-zinc-800 ${SPRING} motion-safe:group-hover/gear:-translate-y-1`} />
      <span className={`absolute right-3.5 -top-1.5 h-2 w-3 rounded-full bg-zinc-700 ${SPRING} motion-safe:group-hover/gear:translate-y-0.5`} />
      <div className="relative flex h-full w-full items-center justify-center rounded-xl border-4 border-zinc-800 bg-zinc-900">
        <div className="relative h-14 w-14 sm:h-16 sm:w-16">
          <div className={`relative h-full w-full rounded-full border-4 border-zinc-700 bg-black ${SPRING} motion-safe:group-hover/gear:rotate-60`}>
            <span className="absolute inset-1 rounded-full border-4" style={{ borderColor: RED }} />
            <span className="absolute inset-4 rounded-full bg-zinc-950" />
            <span className="absolute left-2 top-2.5 h-3 w-3 rounded-full bg-white" />
          </div>
          {/* The shutter, over the lens (not turning with it): a six-blade
              iris like the classic aperture icon. Each blade is a 60°
              wedge (a thin gap along one edge), its tip on a corner of the
              hexagonal opening; sliding the six tips in to the centre
              shrinks the hexagon evenly until it's shut, then they slide
              back out past the rim. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-1 overflow-hidden rounded-full">
            <div className="absolute inset-0 motion-safe:group-hover/gear:animate-[iris-twist_560ms_ease-in-out_150ms_both]">
              {Array.from({ length: 6 }, (_, b) => (
                <div key={b} className="absolute inset-0" style={{ rotate: `${b * 60}deg` }}>
                  {/* The full wedge in a darker grey underneath, so the gap
                      reads as a dark border, not a hole into the lens */}
                  {[
                    ['bg-zinc-900', 'polygon(50% 50%, 6.7% 25%, 6.7% 75%)'],
                    ['bg-zinc-700', 'polygon(49.25% 50.43%, 6.33% 25.65%, 6.7% 75%)'],
                  ].map(([fill, clipPath]) => (
                    <span
                      key={fill}
                      className={`absolute -inset-[150%] ${fill} motion-safe:group-hover/gear:animate-[iris-blade_560ms_ease-in-out_150ms_both]`}
                      style={{ translate: '0 -15%', clipPath }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * The Godox V1 Pro's round head on a swivel, over a body with an LCD. On
 * hover it fires: a white burst swells from the bulb and fades (the head
 * itself stays put on its neck).
 */
function FlashMock() {
  return (
    <div className="mx-auto w-20 sm:w-24">
      <div className="relative z-10 mx-auto h-14 w-14 rounded-full border-4 border-zinc-800 bg-zinc-900 sm:h-16 sm:w-16">
        <span className="absolute inset-2 rounded-full bg-white/90" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 z-10 size-32 -translate-1/2 rounded-full opacity-0 motion-safe:group-hover/gear:animate-[flash-fire_700ms_ease-out_100ms_both]"
          style={{ background: 'radial-gradient(circle, #fff 0%, rgba(255,255,255,0.9) 16%, rgba(255,244,214,0.4) 38%, transparent 66%)' }}
        />
      </div>
      {/* The neck reaches up behind the round head, so its corners meet the
          curve instead of leaving a gap either side */}
      <div className="mx-auto -mt-2 h-4 w-5 bg-zinc-800" />
      <div className="rounded-md border-4 border-zinc-800 bg-zinc-900 p-2">
        <div className="rounded-xs bg-black px-1.5 py-1.5">
          <span className="block text-center font-mono text-[6px] gold-text">
            TTL 1/1
          </span>
        </div>
      </div>
      <div className="mx-auto h-2.5 w-7 rounded-b-sm bg-zinc-950" />
    </div>
  );
}

// A grip ring: ribbed, recessed. Whole-pixel ribs (4px light, 4px dark,
// twelve to the 96px ring), so every gap renders the same width.
const GRIP = 'repeating-linear-gradient(90deg, #52525b 0px, #52525b 4px, #27272a 4px, #27272a 8px)';

/**
 * A ribbed grip ring. On hover it turns, like a focus or zoom ring being
 * twisted: its ribs slide three ribs' width (24px) sideways (`reverse`: the
 * other way) and spring back when the pointer leaves. The ribs are one strip,
 * wider than the ring, that moves as a whole (translate, not
 * background-position), so they keep their width while it moves. It runs
 * 48px past each side, twice the slide, so the spring's overshoot never
 * bares the ring's dark edge.
 */
function GripRing({ reverse = false }) {
  return (
    <div className="relative h-5.5 w-24 overflow-hidden rounded-xs bg-zinc-900">
      <div
        className={`absolute inset-y-0 -inset-x-12 will-change-transform transition-[translate] duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          reverse ? 'motion-safe:group-hover/gear:-translate-x-6' : 'motion-safe:group-hover/gear:translate-x-6'
        }`}
        style={{ backgroundImage: GRIP }}
      />
    </div>
  );
}

/**
 * A lens as a stacked barrel in the camera's and flash's style: a hood, the
 * accent ring, plain bordered bands, ribbed grip rings and the tapering
 * mount. `big` adds a second band and grip ring (the long zoom). On hover
 * each piece lifts off the one below (see Lift), the mount staying put, and
 * the grip rings turn (see GripRing; the zoom's two the opposite way).
 */
function LensMock({ accent, big = false }) {
  const top = big ? 6 : 4; // the hood's lift
  return (
    <div className="flex flex-col items-center gap-1">
      <Lift n={top}>
        <LensHoodCap width={104} height={big || accent === RED ? 28 : 16} petalCount={1} petalDepth={8} strokeWidth={4} />
      </Lift>
      <Lift n={top - 1}>
        <div className="relative h-1.5 w-24 rounded-xs" style={{ backgroundColor: accent }} />
      </Lift>
      <Lift n={top - 2}>
        <div className="relative h-5.5 w-24 rounded-xs border-4 border-zinc-800 bg-zinc-900" />
      </Lift>
      {big ? (
        <>
          <Lift n={3}>
            <GripRing reverse />
          </Lift>
          <Lift n={2}>
            <div className="relative h-5.5 w-24 rounded-xs border-4 border-zinc-800 bg-zinc-900" />
          </Lift>
        </>
      ) : null}
      <Lift n={1}>
        <GripRing />
      </Lift>
      <LensBarrel width={96} topHeight={18} trapezoidHeight={18} bottomHeight={12} strokeWidth={4} />
    </div>
  );
}

// The model names stay as they are in every language.
const GEAR = [
  { key: 'body', mock: <CameraBodyMock />, title: 'Sony α7 IV' },
  { key: 'flash', mock: <FlashMock />, title: 'Godox V1 Pro' },
  { key: 'wide', mock: <LensMock accent={GOLD} />, title: 'Tamron 17-28mm f/2.8' },
  { key: 'zoom', mock: <LensMock accent={GOLD} big />, title: 'Tamron 35-150mm f/2-2.8' },
  { key: 'portrait', mock: <LensMock accent={RED} />, title: 'Samyang 85mm f/1.4' },
];

export default function AboutGear() {
  const { t } = useTranslation();

  return (
    <section className="relative overflow-hidden py-20 text-white md:py-28">
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader dark label={t('aboutPage.gear.eyebrow')} title={t('aboutPage.gear.title')} />

        <p className="mx-auto -mt-10 mb-16 max-w-xl text-center text-sm text-white/60 sm:text-base" data-aos="fade-up" data-aos-duration="500">
          {t('aboutPage.gear.copy')}
        </p>

        <div className="grid grid-cols-2 items-start gap-x-6 gap-y-14 sm:grid-cols-3 lg:grid-cols-5">
          {GEAR.map(({ key, mock, title }, i) => (
            <div key={key} className="group/gear flex flex-col items-center text-center" data-aos="fade-up" data-aos-duration="500" data-aos-delay={i * 80}>
              {/* Every drawing stands on the floor of a stage as tall as the
                  tallest (the long zoom), so the labels under them line up */}
              <div className="flex h-52 w-full items-end justify-center">
                {/* Hover: the drawing rises a little, a gold glow blooms
                    behind it and a sparkle pops up over its top-right
                    corner, just overlapping it */}
                <div className={`relative isolate ${SPRING} motion-safe:group-hover/gear:-translate-y-2`}>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[170%] -translate-1/2 scale-75 rounded-full opacity-0 blur-2xl transition-[opacity,scale] duration-500 ease-out group-hover/gear:scale-100 group-hover/gear:opacity-100"
                    style={{ background: 'radial-gradient(circle, rgba(251,184,31,0.32) 0%, rgba(251,184,31,0.13) 40%, transparent 70%)' }}
                  />
                  <Sparkles
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="pointer-events-none absolute -top-3 -right-3.5 z-20 size-6 -rotate-20 scale-50 text-gold-200 opacity-0 drop-shadow-[0_0_6px_rgba(251,184,31,0.8)] transition-[opacity,scale,rotate] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/gear:rotate-0 group-hover/gear:scale-100 group-hover/gear:opacity-100"
                  />
                  {mock}
                </div>
              </div>
              <span className="mt-6 font-mono text-[10px] uppercase tracking-[0.3em] gold-text">{t(`aboutPage.gear.${key}.eyebrow`)}</span>
              {/* Hover: the white fades out to the gold gradient laid under it */}
              <h3 className="mt-1.5 bg-gold-gradient-text bg-clip-text text-sm font-black uppercase tracking-tight text-white transition-colors duration-300 group-hover/gear:text-transparent">{title}</h3>
              <p className="mt-1.5 max-w-40 text-xs leading-relaxed text-white/50">{t(`aboutPage.gear.${key}.copy`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
