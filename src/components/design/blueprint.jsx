/**
 * Blueprint pieces for the design & web side of the site. Where the photo
 * pages are prints and the video page is a viewfinder, design gets the
 * drafting table: a faint gold grid, rulers with typed pixel marks, and
 * browser/phone frames drawn in CSS. Drawn rather than screenshotted, so
 * nothing here pretends to be a client project that doesn't exist yet.
 */

// Faint gold drafting grid: fine lines every 16px, stronger every 80px.
export function BlueprintGrid({ className = '', fade = true }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage: [
          'linear-gradient(to right, rgba(251,184,31,0.10) 1px, transparent 1px)',
          'linear-gradient(to bottom, rgba(251,184,31,0.10) 1px, transparent 1px)',
          'linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px)',
          'linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)',
        ].join(','),
        backgroundSize: '80px 80px, 80px 80px, 16px 16px, 16px 16px',
        ...(fade && {
          maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 40%, transparent 85%)',
        }),
      }}
    />
  );
}

// A ruler along one edge, with ticks and typed pixel marks.
export function Ruler({ marks = ['0', '360', '720', '1080', '1440'], className = '' }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none flex items-end justify-between border-b border-gold-300/30 font-mono text-[9px] tracking-widest text-gold-200/50 ${className}`}>
      {marks.map((m, i) => (
        <span key={m} className="relative pb-1.5">
          {m}
          <span className={`absolute -bottom-px left-0 w-px bg-gold-300/50 ${i === 0 ? '' : '-translate-x-1/2'} h-1.5`} />
        </span>
      ))}
    </div>
  );
}

// A browser window: three dots and an address bar, children as the page.
export function BrowserFrame({ url, children, className = '' }) {
  return (
    <div className={`overflow-hidden rounded-lg border border-white/12 bg-[#0d0d0f] shadow-2xl shadow-black/60 ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-white/10 bg-black px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="ml-2 truncate rounded-full bg-white/5 px-3 py-0.5 font-mono text-[9px] tracking-wider text-white/55">
          {url}
        </span>
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}

// An abstract page, drawn in blocks: nav, gold headline bar, copy, cards.
export function WireframePage({ dense = false }) {
  return (
    <div className={`space-y-2.5 ${dense ? 'p-3' : 'p-4 sm:p-5'}`}>
      <div className="flex items-center justify-between">
        <span className="h-3 w-3 rounded-sm gold-bg opacity-80" />
        <span className="flex gap-1.5">
          <span className="h-1 w-5 rounded-full bg-white/15" />
          <span className="h-1 w-5 rounded-full bg-white/15" />
          <span className="h-1 w-5 rounded-full bg-white/15" />
        </span>
      </div>
      <div className="h-2.5 w-3/4 rounded-full gold-bg opacity-80" />
      <div className="h-2.5 w-1/2 rounded-full bg-white/80" />
      <div className="h-1.5 w-5/6 rounded-full bg-white/10" />
      <div className="grid grid-cols-3 gap-1.5 pt-1">
        <div className="aspect-4/5 rounded-sm bg-white/8" />
        <div className="aspect-4/5 rounded-sm bg-white/8" />
        <div className="aspect-4/5 rounded-sm gold-bg opacity-25" />
      </div>
    </div>
  );
}

// A phone, same wireframe language.
export function PhoneFrame({ className = '' }) {
  return (
    <div className={`rounded-[14px] border-[3px] border-white/15 bg-[#0d0d0f] p-1.5 shadow-2xl shadow-black/70 ${className}`}>
      <div className="mx-auto mb-1.5 h-1 w-6 rounded-full bg-white/15" />
      <div className="space-y-1.5 px-0.5">
        <div className="aspect-square rounded-sm gold-bg opacity-30" />
        <div className="h-1.5 w-3/4 rounded-full bg-white/70" />
        <div className="h-1 w-full rounded-full bg-white/10" />
        <div className="h-1 w-2/3 rounded-full bg-white/10" />
        <div className="h-3 w-1/2 rounded-full gold-bg" />
      </div>
    </div>
  );
}

// A wide page, drawn in blocks: nav, then a two-column hero (headline and
// copy beside a gold image block). Made to be cropped by the tile's bottom.
function WideWireframePage() {
  return (
    <div className="space-y-3 p-3 lg:p-4">
      <div className="flex items-center justify-between">
        <span className="h-3 w-3 rounded-sm gold-bg opacity-80" />
        <span className="flex gap-1.5">
          <span className="h-1 w-6 rounded-full bg-white/15" />
          <span className="h-1 w-6 rounded-full bg-white/15" />
          <span className="h-1 w-6 rounded-full bg-white/15" />
          <span className="h-1 w-6 rounded-full gold-bg opacity-60" />
        </span>
      </div>
      <div className="grid grid-cols-[1.1fr_1fr] items-center gap-4">
        <div className="space-y-2">
          <div className="h-2.5 w-11/12 rounded-full gold-bg opacity-80" />
          <div className="h-2.5 w-2/3 rounded-full bg-white/80" />
          <div className="h-1.5 w-full rounded-full bg-white/10" />
          <div className="h-1.5 w-4/5 rounded-full bg-white/10" />
          <div className="flex gap-1.5 pt-1">
            <span className="h-3 w-12 rounded-full gold-bg" />
            <span className="h-3 w-12 rounded-full border border-white/20" />
          </div>
        </div>
        <div className="aspect-4/3 rounded-sm gold-bg opacity-25" />
      </div>
    </div>
  );
}

const SWATCHES = [
  { hex: '#FBB81F', className: 'gold-bg' },
  { hex: '#FFFFFF', className: 'bg-white' },
  { hex: '#141416', className: 'bg-[#141416] ring-1 ring-white/20' },
];

// The wide, short version (the landing's bottom tile): along the drafting
// table, a browser cropped by the bottom edge, a type and colour spec, and
// the phone on the right.
function WideMockup() {
  return (
    <>
      <BlueprintGrid />
      <Ruler className="absolute inset-x-[4%] top-[8%]" marks={['0', '360', '720', '1080', '1440']} />

      <BrowserFrame url="hsstudio.be" className="absolute left-[4%] top-[27%] w-[52%]">
        <WideWireframePage />
      </BrowserFrame>

      {/* The spec sheet: the headline style and the palette */}
      <div className="absolute left-[60%] top-[27%] flex flex-col gap-3">
        <div className="flex items-end gap-3">
          <span className="gold-text text-5xl font-black leading-[0.85] tracking-tight lg:text-6xl">Aa</span>
          <span className="pb-0.5 font-mono text-[9px] uppercase leading-relaxed tracking-widest text-gold-200/50">
            H1 · 900
            <br />
            96 / 0.9
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          {SWATCHES.map((swatch) => (
            <span key={swatch.hex} className="flex items-center gap-2 font-mono text-[9px] tracking-widest text-white/55">
              <span className={`size-2.5 rounded-full ${swatch.className}`} />
              {swatch.hex}
            </span>
          ))}
        </div>
      </div>

      <PhoneFrame className="absolute right-[5%] top-[20%] w-[11%] max-w-28 transition-transform duration-700 ease-out group-hover:-translate-y-2" />
    </>
  );
}

/**
 * DesignMockup
 * Fills a landing tile for design & web: the grid, a ruler, a browser and a
 * phone overlapping it. Sized in percentages so it holds up in a tall tile
 * as well as the 4:5 mobile post; `wide` lays it out along a wide, short
 * tile instead, with a type and colour spec between browser and phone. The
 * phone lifts on hover.
 */
export function DesignMockup({ wide = false, className = '' }) {
  if (wide) {
    return (
      <div aria-hidden="true" className={`absolute inset-0 overflow-hidden bg-[#0b0b0d] ${className}`}>
        <WideMockup />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={`absolute inset-0 overflow-hidden bg-[#0b0b0d] ${className}`}>
      <BlueprintGrid />
      <Ruler className="absolute inset-x-[8%] top-[6%]" marks={['0', '720', '1440']} />

      <BrowserFrame url="hsstudio.be" className="absolute left-[8%] right-[8%] top-[15%]">
        <WireframePage dense />
      </BrowserFrame>

      <PhoneFrame className="absolute bottom-[7%] right-[6%] w-[30%] max-w-28 transition-transform duration-700 ease-out group-hover:-translate-y-2" />

      {/* Redline: a dimension marker down the left edge */}
      <div className="absolute bottom-[7%] left-[8%] top-[60%] flex w-4 flex-col items-center">
        <span className="h-px w-3 bg-gold-300/50" />
        <span className="w-px flex-1 bg-gold-300/40" />
        <span className="h-px w-3 bg-gold-300/50" />
      </div>
      <span className="absolute bottom-[7%] left-[calc(8%+18px)] font-mono text-[9px] tracking-widest text-gold-200/50">
        390
      </span>
    </div>
  );
}
