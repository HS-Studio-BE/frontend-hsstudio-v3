// Saves the blog's current posts as the site's backup copy, the one the blog
// shows when its API can't be reached:
//   pnpm snapshot:posts                 (from VITE_BLOG_API in .env.local)
//   pnpm snapshot:posts https://api.hsstudio.be/api
//
// Writes src/api/backup-posts.json, in exactly the shape the API answers
// (per language: the list, and each post with its neighbours), and copies
// each photo's web size into public/blog-backup/. The copy points at those
// files rather than at the API, because when the API is down its photos are
// too. The lightbox gets the web size as well: the backup stays small.
//
// Run it again after writing or changing posts, then build.
import fs from 'node:fs';
import path from 'node:path';
import { loadEnv } from 'vite';

import { LANGUAGES } from '../src/seo/site-info.js';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'src', 'api', 'backup-posts.json');
const photoDir = path.join(root, 'public', 'blog-backup');
const API = (process.argv[2] || loadEnv('development', root, 'VITE_').VITE_BLOG_API)?.replace(/\/$/, '');
if (!API) throw new Error('No API: pass one, or set VITE_BLOG_API in .env.local');

async function get(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status} ${response.statusText}`);
  return response.json();
}

// Every photo address we meet, to its file in public/blog-backup
const files = new Map();
const local = (src) => {
  if (!src) return src;
  const name = path.posix.basename(new URL(src).pathname).replace(/-large(\.\w+)$/, '$1');
  const web = src.replace(/-large(\.\w+)$/, '$1');
  files.set(name, web);
  return `/blog-backup/${name}`;
};
const withLocalPhotos = (post) => ({
  ...post,
  photos: (post.photos ?? []).map((p) => ({ ...p, src: local(p.src), large: local(p.src) })),
});

const backup = {};
for (const lang of LANGUAGES) {
  const list = await get(`${API}/posts?lang=${lang}`);
  const posts = {};
  for (const { slug } of list) {
    const found = await get(`${API}/posts/${encodeURIComponent(slug)}?lang=${lang}`);
    posts[slug] = { ...found, post: withLocalPhotos(found.post) };
  }
  backup[lang] = { list: list.map(withLocalPhotos), posts };
}

// The photos: a fresh folder, so photos of removed posts go
fs.rmSync(photoDir, { recursive: true, force: true });
fs.mkdirSync(photoDir, { recursive: true });
let bytes = 0;
for (const [name, url] of files) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status} ${response.statusText}`);
  const data = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(path.join(photoDir, name), data);
  bytes += data.length;
}

fs.writeFileSync(out, `${JSON.stringify(backup, null, 2)}\n`);
const counts = LANGUAGES.map((lang) => `${backup[lang].list.length} ${lang}`).join(', ');
console.log(`Backup posts from ${API}: ${counts}; ${files.size} photos (${(bytes / 1e6).toFixed(1)} MB) in public/blog-backup`);
