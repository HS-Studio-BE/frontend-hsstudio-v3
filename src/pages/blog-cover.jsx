import PrintPile from '../components/portfolio/print-pile.jsx';

/**
 * BlogCover
 * Not a page for visitors: the blog tile's picture on the landing page is a
 * screenshot of this. A pile of prints like the portfolio heroes, mostly
 * nightlife, with printed pages of the blog's own writing dealt in among
 * the photos, the same size as the prints.
 *
 * Only routed in development (/blog-cover); `pnpm blog-cover` (with the dev
 * server running) takes the screenshot into assets/landing/blog-cover.jpg.
 * SEED fixes the shuffle and the script fixes the window size, so the same
 * picture comes out every time; change SEED for a different pile.
 */
const SEED = 7;
// Prints a little bigger than on the portfolio heroes.
const SCALE = 1.3;

// The mosaic-sized photos (825px), sharper than the hero's thumbnails: mostly
// nightlife, with a few event shots.
const NIGHT = Object.values(import.meta.glob('../assets/prtf-night/sized/*.jpg', { eager: true, query: '?url', import: 'default' }));
const EVENT = Object.values(import.meta.glob('../assets/prtf-event/sized/*.jpg', { eager: true, query: '?url', import: 'default' }));
const PHOTOS = [...NIGHT, ...EVENT.slice(0, 6)];

// The texts, from the first site's blog (venues and artists).
const PAGES = [
  {
    kicker: 'Club · Torhout',
    title: 'Saturdaynight at P2P',
    body: 'Place2Party in Torhout straalt energie en toegankelijkheid uit, met een open en dynamische zaal die de muziek meteen laat doorwerken op het publiek. Krachtig geluid en ondersteunend licht zorgen voor een vloeiende interactie tussen DJ en dansvloer en bouwen de sfeer snel op.',
  },
  {
    kicker: 'Danscafé · Brugge',
    title: 'Ambiorix comes alive',
    body: 'Ambiorix zelf ademt karakter en intimiteit, met een ruimte die uitnodigt tot focus en beleving. De setting voelt rauw maar warm aan, waardoor muziek hier direct binnenkomt en blijft hangen. Het geluid draagt goed door de zaal en creëert een directe band tussen podium en publiek.',
  },
  {
    kicker: 'DJ · Hardstyle',
    title: 'Pat B at the wheels',
    body: 'Pat B brengt altijd een intense en meeslepende performance naar Ambiorix en vulde de ruimte met een geluid dat zowel strak als gelaagd aanvoelde. De set bewoog vloeiend, met spanningsopbouw door subtiele veranderingen en krachtige ontladingen die de aandacht vasthielden.',
  },
  {
    kicker: 'Drum & bass · Hiphop',
    title: 'Skumic in full control',
    body: 'Skumic bracht een compromisloze set die volledig draaide om druk, tempo en intensiteit. De performance voelde ruw en onverbiddelijk aan, met zware kicks en industriële texturen die de dansvloer constant onder spanning hielden.',
  },
  {
    kicker: 'Club · Lievegem',
    title: 'Kokorico',
    body: 'Een iconische Belgische nachtclub die sinds 1995 bekendstaat om haar grote dance-events, themafeesten en optredens van nationale en internationale artiesten, met meerdere zalen en een geavanceerde licht- en geluidsshow.',
  },
  {
    kicker: 'Danscafé · Gent',
    title: 'Charlatan',
    body: 'Een bekend muziek- en danscafé in het hart van Gent, waar liveconcerten, dj-sets en thema-avonden een vaste plaats hebben. Al jarenlang een populaire ontmoetingsplek die een belangrijke rol speelt in het Gentse uitgaansleven.',
  },
  {
    kicker: 'Concertzaal · Gent',
    title: 'Viernulvier',
    body: 'Een toonaangevend kunstencentrum in Gent dat hedendaagse podiumkunsten, muziek, beeldende kunst en maatschappelijke projecten samenbrengt, en experiment, ontmoeting en artistieke vernieuwing stimuleert.',
  },
];

export default function BlogCover() {
  return (
    <div className="relative h-screen w-full overflow-hidden bg-black">
      <PrintPile photos={PHOTOS} pages={PAGES} seed={SEED} scale={SCALE} edge="dark" />
    </div>
  );
}
