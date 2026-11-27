// Makes the smaller versions of the portfolio photos.
//
//   src/assets/prtf-<name>/prtf-<name>-<n>.jpg          original, used in the lightbox
//   src/assets/prtf-<name>/sized/prtf-<name>-<n>.jpg    compressed, used in the mosaic
//   src/assets/prtf-<name>/thumb/prtf-<name>-<n>.webp   small, for the hero's print pile
//   src/assets/hero/<page>.jpg                          a portfolio page's hero photo
//   src/assets/hero/print/<page>.webp                   its featured print on the pile
//
// Landscape (and square) photos are scaled to the given size wide, portrait
// photos to that size tall; the aspect ratio is always kept.
// Run after adding or replacing photos: `pnpm photos`. Versions newer than
// their original are skipped; pass --force to redo all.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

// The versions made from each portfolio photo. The pile's prints are at
// most ~260px on screen (and dimmed), so 420px covers sharp screens too.
const VERSIONS = [
  { dir: 'sized', ext: 'jpg', size: 825, encode: (img) => img.jpeg({ quality: 80, progressive: true, mozjpeg: true }) },
  { dir: 'thumb', ext: 'webp', size: 420, encode: (img) => img.webp({ quality: 55, effort: 6 }) },
];
// The featured print is at most ~520px wide on screen.
const HERO_PRINT = { size: 1040, encode: (img) => img.webp({ quality: 72, effort: 6 }) };

const root = path.resolve(import.meta.dirname, '../src/assets');
const force = process.argv.includes('--force');

let made = 0;
let skipped = 0;

async function makeVersion(src, out, size, encode) {
  if (!force && fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) {
    skipped++;
    return;
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  // EXIF orientations 5-8 are rotated 90°, so width/height swap once
  // .rotate() applies them.
  const { width, height, orientation = 1 } = await sharp(src).metadata();
  const portrait = orientation >= 5 ? width > height : height > width;
  const img = sharp(src)
    .rotate() // apply EXIF orientation before it's stripped
    .resize({ [portrait ? 'height' : 'width']: size, withoutEnlargement: true });
  await encode(img).toFile(out);
  made++;
}

for (const folder of fs.readdirSync(root).filter((d) => /^prtf-/.test(d))) {
  const dir = path.join(root, folder);
  const pattern = new RegExp(`^${folder}-(\\d+)\\.jpg$`);
  for (const file of fs.readdirSync(dir).filter((f) => pattern.test(f))) {
    for (const version of VERSIONS) {
      const out = path.join(dir, version.dir, file.replace(/\.jpg$/, `.${version.ext}`));
      await makeVersion(path.join(dir, file), out, version.size, version.encode);
    }
  }
}

const heroDir = path.join(root, 'hero');
for (const file of fs.readdirSync(heroDir).filter((f) => f.endsWith('.jpg'))) {
  const out = path.join(heroDir, 'print', file.replace(/\.jpg$/, '.webp'));
  await makeVersion(path.join(heroDir, file), out, HERO_PRINT.size, HERO_PRINT.encode);
}

console.log(`Made ${made} version(s), ${skipped} already up to date.`);
