import { withPhotos } from './blog.js';

/**
 * Signing in to the backend and writing the blog (backend-hsstudio-v3,
 * /api/sessions and /api/admin). The token is kept in localStorage with
 * "stay signed in", otherwise in sessionStorage (gone with the tab).
 */
const API = import.meta.env.VITE_BLOG_API?.replace(/\/$/, '');
const KEY = 'hs-admin-token';

export const hasApi = Boolean(API);

export const getToken = () => localStorage.getItem(KEY) || sessionStorage.getItem(KEY);

export function signOut() {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
}

/** An answer from the API that wasn't OK: `status`, and `problems` for a 400. */
export class ApiError extends Error {
  constructor(status, message, problems = []) {
    super(message);
    this.status = status;
    this.problems = problems;
  }
}

async function call(method, path, body) {
  if (!API) throw new ApiError(0, 'VITE_BLOG_API is not set');
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${API}${path}`, { method, headers, body: isForm ? body : body && JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'The server can’t be reached');
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && path !== '/sessions') signOut();
    // A 400 lists its problems: a list (the body) or per field
    const details = data?.details?.body;
    const problems = Array.isArray(details)
      ? details
      : Object.entries(details ?? {}).flatMap(([field, list]) => list.map((m) => `${field}: ${m}`));
    throw new ApiError(response.status, data?.message ?? `Error ${response.status}`, problems);
  }
  return data;
}

export async function signIn(email, password, remember) {
  const { token, user } = await call('POST', '/sessions', { email, password, remember });
  signOut();
  (remember ? localStorage : sessionStorage).setItem(KEY, token);
  return user;
}

export const me = () => call('GET', '/sessions/me');

export const listPosts = () => call('GET', '/admin/posts');
export const getAdminPost = (id) => call('GET', `/admin/posts/${id}`);
export const createPost = (post) => call('POST', '/admin/posts', post);
export const updatePost = (id, post) => call('PATCH', `/admin/posts/${id}`, post);
export const deletePost = (id) => call('DELETE', `/admin/posts/${id}`);

/** A post (a draft too) the way the post page reads it. */
export async function previewPost(id, lang) {
  const found = await call('GET', `/admin/posts/${id}/preview?lang=${lang}`);
  return { ...found, post: withPhotos(found.post) };
}

export const listPhotos = () => call('GET', '/admin/photos');
export function uploadPhoto(file) {
  const form = new FormData();
  form.append('file', file);
  return call('POST', '/admin/photos', form);
}

export const listVenues = () => call('GET', '/admin/venues');
export const createVenue = (venue) => call('POST', '/admin/venues', venue);
export const updateVenue = (id, venue) => call('PATCH', `/admin/venues/${id}`, venue);
export const listArtists = () => call('GET', '/admin/artists');
export const createArtist = (artist) => call('POST', '/admin/artists', artist);
export const updateArtist = (id, artist) => call('PATCH', `/admin/artists/${id}`, artist);

// The AI helper (backend: /admin/ai)

/** The texts translated into `to` ('nl' or 'en'), same order. */
export const aiTranslate = (to, texts) => call('POST', '/admin/ai/translate', { to, texts }).then((r) => r.texts);
/** A whole post drafted from the notes (and their links) and the photos. */
export const aiDraft = (type, context, photoIds) => call('POST', '/admin/ai/draft', { type, context, photoIds });
/** The writing reference per language: { nl: { notes, examples, isDefault }, en }. */
export const getStyles = () => call('GET', '/admin/ai/style');
export const saveStyle = (lang, style) => call('PUT', `/admin/ai/style/${lang}`, style);
export const resetStyle = (lang) => call('DELETE', `/admin/ai/style/${lang}`);
