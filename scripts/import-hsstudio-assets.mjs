// One-off: copies the photos and logos of the old frontend-hsstudio project
// into this project's asset structure (see README "Portfolio images"),
// resized to web size (max 2400 px on the long side, JPEG quality ~90).
// Also writes the 1200×630 share images in public/og/.
//
//   node scripts/import-hsstudio-assets.mjs [path-to-old-project]
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const old = path.resolve(process.argv[2] ?? path.join(root, '../frontend-hsstudio'));
const src = (p) => path.join(old, 'src/assets', p);
const dest = (p) => path.join(root, p);

const MAX = 2400;

async function photo(from, to, { max = MAX } = {}) {
  fs.mkdirSync(path.dirname(dest(to)), { recursive: true });
  await sharp(src(from))
    .rotate()
    .resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 90, progressive: true, mozjpeg: true })
    .toFile(dest(to));
}

function copy(from, to) {
  fs.mkdirSync(path.dirname(dest(to)), { recursive: true });
  fs.copyFileSync(src(from), dest(to));
}

async function og(from, to, position = 'attention') {
  fs.mkdirSync(path.dirname(dest(to)), { recursive: true });
  await sharp(src(from))
    .rotate()
    .resize({ width: 1200, height: 630, fit: 'cover', position })
    .jpeg({ quality: 85, mozjpeg: true })
    .toFile(dest(to));
}

// Logo
copy('HS-Studio-Logo-FFC110.png', 'src/assets/logo.png');
copy('HS-Studio-Logo-FFC110-nb.svg', 'src/assets/logo.svg');
copy('HS-Studio-Logo-FFC110.png', 'public/logo.png');

// Landing tiles (the HS bento landing) and portfolio heroes
for (const name of ['sport', 'event', 'nightlife', 'blog', 'contact']) {
  await photo(`landing-test/${name}.jpg`, `src/assets/landing/${name}.jpg`);
}
for (const name of ['event', 'nightlife', 'sport']) {
  await photo(`home/carousel-${name}.jpg`, `src/assets/hero/${name}.jpg`);
}

// About
await photo('presspic.jpg', 'src/assets/about/presspic.jpg');
for (const n of [1, 2, 3]) await photo(`bts/bts-${n}.jpg`, `src/assets/about/bts/bts-${n}.jpg`);

// Portfolios: prtf-<name>-1 … -40 (sport has 20). The old event folder has
// no prtf-event-20.jpg but a prtf-event-222.jpg, which fills that slot.
const portfolios = { event: 40, night: 40, sport: 20 };
for (const [name, count] of Object.entries(portfolios)) {
  for (let n = 1; n <= count; n++) {
    const file = name === 'event' && n === 20 ? 'prtf-event-222.jpg' : `prtf-${name}-${n}.jpg`;
    await photo(`prtf-${name}/${file}`, `src/assets/prtf-${name}/prtf-${name}-${n}.jpg`);
  }
}

// Nightlife: process timeline, services (the social-media posts in
// prtf-night/philosophy/ come from the Mi Media site)
for (const step of ['scout', 'doors', 'peak', 'afterglow', 'delivery']) {
  await photo(`prtf-night/process/${step}.jpg`, `src/assets/prtf-night/process/${step}.jpg`, { max: 1200 });
}
await photo('prtf-night/prtf-night-17.jpg', 'src/assets/prtf-night/services/event-coverage.jpg', { max: 1600 });
await photo('prtf-night/prtf-night-4.jpg', 'src/assets/prtf-night/services/artist-portraits.jpg', { max: 1600 });
await photo('prtf-night/prtf-night-21.jpg', 'src/assets/prtf-night/services/promo.jpg', { max: 1600 });
await photo('prtf-booth/prtf-booth-8.jpg', 'src/assets/prtf-night/services/photobooth.jpg', { max: 1600 });

// Client logos (white on transparent)
const clients = {
  corporate: ['colabo', 'ugent', 'hogent', 'jci', 'zebrastraat'],
  nightlife: ['p2p', 'kokorico', 'overpoort', 'tagmag', 'dreef', 'younightit', 'tkofschip', 'sw'],
};
for (const [group, names] of Object.entries(clients)) {
  for (const name of names) copy(`venue/reference-${name}.png`, `src/assets/clients/${group}/${name}.png`);
}

// Testimonial portraits
for (const n of [1, 2, 3, 4]) copy(`home/testimonial-${n}.png`, `src/assets/testimonials/testimonial-${n}.png`);

// Share images (public/og/, 1200×630)
await og('landing-test/event.jpg', 'public/og/home.jpg');
await og('home/carousel-event.jpg', 'public/og/event.jpg');
await og('home/carousel-nightlife.jpg', 'public/og/nightlife.jpg');
await og('home/carousel-sport.jpg', 'public/og/sport.jpg');
await og('presspic.jpg', 'public/og/about.jpg', 'north');
await og('landing-test/contact.jpg', 'public/og/contact.jpg');

console.log(`Imported assets from ${old}`);
