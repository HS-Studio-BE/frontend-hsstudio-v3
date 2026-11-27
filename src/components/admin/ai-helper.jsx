import { useEffect, useState } from 'react';
import { Languages, Sparkles } from 'lucide-react';

import { aiDraft, aiTranslate } from '../../api/admin.js';
import { Button, INPUT, Section } from './ui.jsx';

const NAMES = { nl: 'Dutch', en: 'English' };

// Where a post's texts are: title, excerpt, and every text in the body
function textSlots(form) {
  const slots = [['title'], ['excerpt']];
  form.body.forEach((block, i) => {
    if (block.text) slots.push(['body', i, 'text']);
    block.items?.forEach((piece, j) => {
      if (piece.heading) slots.push(['body', i, 'items', j, 'heading']);
      if (piece.text) slots.push(['body', i, 'items', j, 'text']);
    });
  });
  return slots;
}

const read = (form, path) => path.reduce((v, key) => v?.[key], form);

// A copy of the form with each slot's text in `lang` replaced
function write(form, slots, lang, texts) {
  const next = structuredClone(form);
  slots.forEach((path, n) => {
    const parent = path.slice(0, -1).reduce((v, key) => v[key], next);
    const key = path.at(-1);
    parent[key] = { ...parent[key], [lang]: texts[n] };
  });
  return next;
}

/**
 * The AI helper above the post: notes and links about the event, which it
 * turns into a whole draft (both languages, using the post's photos), and
 * translating every text one way or the other. Nothing is saved until Save.
 */
export default function AiHelper({ form, onChange, onSuggest }) {
  const [context, setContext] = useState('');
  const [busy, setBusy] = useState(null); // what it's doing
  const [seconds, setSeconds] = useState(0);
  const [message, setMessage] = useState(null); // { ok, text, links }

  useEffect(() => {
    if (!busy) return;
    setSeconds(0);
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [busy]);

  const translate = async (from, to) => {
    const slots = textSlots(form);
    const texts = slots.map((path) => read(form, path)?.[from] ?? '');
    if (!texts.some((t) => t.trim())) return setMessage({ ok: false, text: `There's no ${NAMES[from]} text to translate yet.` });
    const replacing = slots.some((path) => read(form, path)?.[to]?.trim());
    if (replacing && !window.confirm(`This replaces the ${NAMES[to]} texts. Go on?`)) return;

    setBusy(`Translating into ${NAMES[to]}`);
    setMessage(null);
    try {
      const translated = await aiTranslate(to, texts);
      // Only the texts that had something to translate
      const keep = slots.map((path, n) => (texts[n].trim() ? translated[n] : (read(form, path)?.[to] ?? '')));
      onChange(write(form, slots, to, keep));
      setMessage({ ok: true, text: `Translated into ${NAMES[to]}. Check it, then save.` });
    } catch (e) {
      setMessage({ ok: false, text: e.message });
    } finally {
      setBusy(null);
    }
  };

  const fill = async () => {
    const hasContent = form.title.nl || form.title.en || form.body.length;
    if (hasContent && !window.confirm('Replace the title, excerpt, tags and body with a new draft?')) return;

    setBusy('Writing a draft');
    setMessage(null);
    try {
      const draft = await aiDraft(form.type, context, form.photos.map((p) => p.id));
      onChange({
        ...form,
        title: draft.title,
        excerpt: draft.excerpt,
        tags: draft.tags.join(', '),
        readMin: draft.readMin ?? form.readMin,
        date: draft.date ?? form.date,
        venueId: draft.venueId ?? form.venueId,
        artistId: draft.artistId ?? form.artistId,
        body: draft.body,
      });
      onSuggest({ venue: draft.newVenue, artist: draft.newArtist });
      const news = [draft.newVenue && 'a new venue', draft.newArtist && 'a new artist'].filter(Boolean);
      setMessage({
        ok: true,
        text: `Draft filled in. Check every fact, then save.${news.length ? ` It suggests ${news.join(' and ')}: look under Details.` : ''}`,
        links: draft.links,
      });
    } catch (e) {
      setMessage({ ok: false, text: [e.message, ...(e.problems ?? [])].join(' · ') });
    } finally {
      setBusy(null);
    }
  };

  return (
    <Section
      title="AI helper"
      actions={
        <div className="flex flex-wrap gap-2">
          <Button disabled={!!busy} onClick={() => translate('nl', 'en')}>
            <Languages className="size-4" aria-hidden="true" /> Dutch → English
          </Button>
          <Button disabled={!!busy} onClick={() => translate('en', 'nl')}>
            <Languages className="size-4" aria-hidden="true" /> English → Dutch
          </Button>
        </div>
      }
    >
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-white/50">Context and links about the event</span>
        <textarea
          className={`${INPUT} resize-y`}
          rows={5}
          maxLength={20000}
          value={context}
          onChange={(e) => setContext(e.target.value)}
          placeholder="What you know: the date, the venue, the line-up, how the night went, what stood out. Paste links to the event page or line-up too; the helper reads them. Upload the photos first and it uses them as well."
        />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button variant="primary" disabled={!!busy || !context.trim()} onClick={fill}>
          <Sparkles className="size-4" aria-hidden="true" /> Fill in the post
        </Button>
        {busy ? (
          <span className="text-sm text-white/60" role="status">
            {busy}… {seconds}s
          </span>
        ) : null}
      </div>
      {message ? (
        <div className={`mt-3 text-sm ${message.ok ? 'text-emerald-200' : 'text-red-300'}`} role="status">
          <p>{message.text}</p>
          {message.links?.length ? (
            <ul className="mt-1.5 space-y-0.5 text-xs">
              {message.links.map((l) => (
                <li key={l.url} className={l.read ? 'text-white/50' : 'text-amber-300'}>
                  {l.read ? 'Read' : 'Couldn’t read'} {l.url}
                  {l.error ? `: ${l.error}` : ''}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </Section>
  );
}
