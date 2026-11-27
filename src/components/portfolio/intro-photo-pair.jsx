import WashiTape from '../general/washi-tape.jsx';

/**
 * IntroPhotoPair
 * The two photos beside a portfolio intro, mounted as prints in the same
 * style as the landing page: dark film-mount frame with a typed
 * "Nº · mm" label on its bottom strip, a strip of washi tape, and a slight
 * tilt that straightens on hover. The large print sits right; the small one
 * overlaps its bottom-left corner.
 *
 * `main` / `detail`: { src, alt, mm }
 * `light`: on a light page, prints on warm photo paper (like the services
 * photo) instead of the dark mount.
 */
export default function IntroPhotoPair({ main, detail, light = false }) {
  return (
    // On tablets (sm to lg) the pair has the full width to itself, under the
    // text, so it's kept a little narrower and centred there, with room
    // below for the small print hanging off its bottom edge.
    <div className="lg:col-span-6 relative mb-8 sm:mb-0 sm:max-lg:mx-auto sm:max-lg:mb-16 sm:max-lg:w-2/3" data-aos="fade-left" data-aos-duration="800">
      <Print
        photo={main}
        no={1}
        light={light}
        tape="left-10 -rotate-6"
        className="ml-auto w-[88%] rotate-1"
      />
      <Print
        photo={detail}
        no={2}
        light={light}
        tape="left-1/2 -translate-x-1/2 rotate-2"
        className="absolute! -bottom-8 left-0 sm:-bottom-10 sm:-left-8 w-[44%] -rotate-3 z-10"
      />
    </div>
  );
}

function Print({ photo, no, tape, light, className = '' }) {
  return (
    <div
      className={`relative rounded-[2px] p-2 pb-7 transition-[rotate] duration-500 ease-out hover:rotate-0 sm:p-2.5 sm:pb-8 ${
        light ? 'paper shadow-[0_6px_14px_-8px_rgba(0,0,0,0.2)] ring-1 ring-black/5' : 'border border-white/10 bg-[#141416] shadow-xl shadow-black/50'
      } ${className}`}
    >
      <WashiTape className={tape} />

      <div className={`aspect-4/3 overflow-hidden rounded-[1px] ${light ? 'bg-neutral-200' : 'bg-neutral-950'}`}>
        <img src={photo.src} alt={photo.alt} loading="lazy" className="h-full w-full object-cover" />
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] ${light ? 'text-black/60' : 'text-white/55'} sm:bottom-2.5 sm:left-3 sm:right-3 sm:text-[10px]`}
      >
        <span>Nº 0{no}</span>
        <span>{photo.mm}mm</span>
      </div>
    </div>
  );
}
