import { assetUrl } from '../lib/assets.js';
import BACKUP from './backup-posts.json';

/**
 * The blog's posts, from the backend (backend-hsstudio-v3) at VITE_BLOG_API.
 * When it can't be reached (or isn't set), a backup copy of the real posts
 * stands in, so the blog never goes blank: backup-posts.json, with its photos
 * in public/blog-backup, made by `pnpm snapshot:posts` (run it again after
 * writing or changing posts). The pages only talk to getPosts() and
 * getPost(), so they don't know which.
 *
 * Three kinds of post (`type`): 'journal' (almost all text), 'story' (an
 * event, the night itself and its photos mixed) and 'photo' (a series with
 * a line or two).
 */

// The backend, when there is one.
const API = import.meta.env.VITE_BLOG_API?.replace(/\/$/, '');

// GET from the backend: the JSON, null for a 404, undefined when it can't be
// reached (then the backup stands in).
async function fromApi(path) {
  try {
    const response = await fetch(`${API}${path}`);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    return await response.json();
  } catch (error) {
    console.warn(`Blog API unavailable (${path}), using the backup posts:`, error);
    return undefined;
  }
}

// The backend's photos point at the portfolio photos as "asset:<path>"
// (until photos are uploaded): those become the bundled files' URLs.
export const fileUrl = (src) => (src?.startsWith('asset:') ? assetUrl(src.slice(6)) : src);
export const withPhotos = (post) => ({
  ...post,
  photos: (post.photos ?? []).map((p) => ({ ...p, src: fileUrl(p.src), large: fileUrl(p.large) })),
});

/** The kinds of post, in the order the filter shows them. */
export const POST_TYPES = ['journal', 'story', 'photo'];

// The backup in `lang` (falling back to Dutch)
const backup = (lang) => BACKUP[lang] ?? BACKUP.nl;

/**
 * The posts in `lang` ('nl' or 'en'), newest first: each { slug, type, no,
 * date, readMin?, place?, tags, title, excerpt, photos }.
 */
export async function getPosts(lang = 'nl') {
  if (API) {
    const list = await fromApi(`/posts?lang=${lang}`);
    if (list) return list.map(withPhotos);
  }
  return backup(lang).list;
}

/**
 * One post in `lang`, whole (with its body), and the posts either side of
 * it: { post, newer, older } (newer/older: { slug, type, title } or null).
 * Null if there is no post by that slug.
 */
export async function getPost(slug, lang = 'nl') {
  if (API) {
    const found = await fromApi(`/posts/${encodeURIComponent(slug)}?lang=${lang}`);
    if (found !== undefined) return found && { ...found, post: withPhotos(found.post) };
  }
  return backup(lang).posts[slug] ?? null;
}
