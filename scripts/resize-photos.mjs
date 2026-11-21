// Makes the compressed gallery version of each portfolio photo.
//
//   src/assets/prtf-<name>/prtf-<name>-<n>.jpg         original, used in the lightbox
//   src/assets/prtf-<name>/sized/prtf-<name>-<n>.jpg   compressed, used in the mosaic
//
// Landscape (and square) photos are scaled to SIZE wide, portrait photos to
// SIZE tall; the aspect ratio is always kept.
// Run after adding or replacing photos: `pnpm photos`. Versions newer than
// their original are skipped; pass --force to redo all.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SIZE = 825;

const root = path.resolve(import.meta.dirname, '../src/assets');
const force = process.argv.includes('--force');

const folders = fs.readdirSync(root).filter((d) => /^prtf-/.test(d));
let made = 0;
let skipped = 0;

for (const folder of folders) {
  const dir = path.join(root, folder);
  const outDir = path.join(dir, 'sized');
  const pattern = new RegExp(`^${folder}-(\\d+)\\.jpg$`);
  const photos = fs.readdirSync(dir).filter((f) => pattern.test(f));
  if (!photos.length) continue;
  fs.mkdirSync(outDir, { recursive: true });

  for (const file of photos) {
    const src = path.join(dir, file);
    const out = path.join(outDir, file);
    if (!force && fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) {
      skipped++;
      continue;
    }
    // EXIF orientations 5-8 are rotated 90°, so width/height swap once
    // .rotate() applies them.
    const { width, height, orientation = 1 } = await sharp(src).metadata();
    const portrait = orientation >= 5 ? width > height : height > width;
    await sharp(src)
      .rotate() // apply EXIF orientation before it's stripped
      .resize({ [portrait ? 'height' : 'width']: SIZE, withoutEnlargement: true })
      .jpeg({ quality: 80, progressive: true, mozjpeg: true })
      .toFile(out);
    made++;
  }
}

console.log(`Resized ${made} photo(s), ${skipped} already up to date.`);
