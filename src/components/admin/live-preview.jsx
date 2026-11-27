import { useEffect, useRef, useState } from 'react';

import { fileUrl } from '../../api/blog.js';

// The page is drawn this wide, then scaled down to fit the panel
const PAGE_WIDTH = 1280;

const pick = (value, lang) => (value && typeof value === 'object' ? (value[lang] || value.nl || value.en || '') : value);

// A body block (or a row's piece) in one language
const localBlock = (block, lang) => ({
  ...block,
  ...(block.text ? { text: pick(block.text, lang) } : {}),
  ...(block.heading ? { heading: pick(block.heading, lang) } : {}),
  ...(block.items ? { items: block.items.map((item) => localBlock(item, lang)) } : {}),
});

/** The form as the post page reads a post (what the API would hand out). */
function previewOf(form, lang, venues, artists) {
  const venue = venues.find((v) => v.id === form.venueId);
  const artist = artists.find((a) => a.id === form.artistId);
  return {
    post: {
      slug: form.slug || 'preview',
      type: form.type,
      no: 0,
      date: form.date,
      ...(form.readMin ? { readMin: Number(form.readMin) } : {}),
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      title: pick(form.title, lang),
      excerpt: pick(form.excerpt, lang),
      photos: form.photos.map((p) => ({
        src: fileUrl(p.src),
        large: fileUrl(p.large),
        width: p.width,
        height: p.height,
        alt: p.alt ? pick(p.alt, lang) : null,
      })),
      ...(venue
        ? { place: { name: venue.name, city: venue.city, type: pick(venue.type, lang) || null, url: venue.url, about: pick(venue.about, lang) || null } }
        : {}),
      ...(artist ? { artist: { name: artist.name, role: artist.role, genres: artist.genres, about: pick(artist.about, lang) } } : {}),
      body: form.body.map((block) => localBlock(block, lang)),
    },
    newer: null,
    older: null,
  };
}

/**
 * The post as it will look, next to the editor, before saving (pinned
 * under the bar at the top, as tall as the window): the real
 * post page (/:lang/admin-live) in a frame, handed the form as it changes.
 * Drawn at desktop width and scaled to the panel.
 */
export default function LivePreview({ form, venues, artists, initialLang = 'nl' }) {
  const [lang, setLang] = useState(initialLang);
  const frame = useRef(null);
  const box = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [ready, setReady] = useState(false);

  // The panel's size, for the scale
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  // The frame says when it's listening
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin === window.location.origin && e.source === frame.current?.contentWindow && e.data?.type === 'hs-preview-ready') setReady(true);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // The form, a moment after each change
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      frame.current?.contentWindow?.postMessage({ type: 'hs-preview', found: previewOf(form, lang, venues, artists) }, window.location.origin);
    }, 250);
    return () => clearTimeout(timer);
  }, [ready, form, lang, venues, artists]);

  const scale = size.width ? size.width / PAGE_WIDTH : 0;

  return (
    <div className="sticky top-[61px] flex h-[calc(100dvh-77px)] flex-col overflow-hidden rounded-lg border border-white/10 bg-neutral-900">
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-white/60">Preview · not saved yet</span>
        <div className="flex overflow-hidden rounded-md border border-white/15 text-xs">
          {['nl', 'en'].map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => {
                setReady(false);
                setLang(l);
              }}
              className={`cursor-pointer px-2.5 py-1 uppercase ${lang === l ? 'bg-white/15 text-white' : 'text-white/50 hover:text-white'}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <div ref={box} className="relative min-h-0 flex-1 overflow-hidden">
        {scale ? (
          <iframe
            ref={frame}
            key={lang}
            title="Preview of the post"
            src={`/${lang}/admin-live`}
            style={{ width: PAGE_WIDTH, height: size.height / scale, transform: `scale(${scale})`, transformOrigin: '0 0' }}
            className="absolute top-0 left-0 border-0 bg-neutral-900"
          />
        ) : null}
      </div>
    </div>
  );
}
