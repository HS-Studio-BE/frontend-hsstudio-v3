import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

import {
  createArtist,
  updateArtist,
  createPost,
  createVenue,
  updateVenue,
  deletePost,
  getAdminPost,
  listArtists,
  listVenues,
  updatePost,
} from '../../api/admin.js';
import { Button, Field, INPUT, LocalizedInput, Section } from '../../components/admin/ui.jsx';
import LayoutEditor from '../../components/admin/layout-editor.jsx';
import BodyEditor from '../../components/admin/body-editor.jsx';
import AiHelper from '../../components/admin/ai-helper.jsx';
import LivePreview from '../../components/admin/live-preview.jsx';
import { slugify } from '../../components/admin/slugify.js';

const EMPTY = { nl: '', en: '' };
const today = () => new Date().toISOString().slice(0, 10);

const blank = () => ({
  slug: '',
  type: 'story',
  status: 'draft',
  date: today(),
  readMin: '',
  venueId: null,
  artistId: null,
  tags: '',
  title: EMPTY,
  excerpt: EMPTY,
  photos: [],
  body: [],
});

// The stored post as the form holds it
const toForm = (p) => ({
  slug: p.slug,
  type: p.type,
  status: p.status,
  date: p.date,
  readMin: p.readMin ?? '',
  venueId: p.venueId,
  artistId: p.artistId,
  tags: p.tags.join(', '),
  title: p.title,
  excerpt: p.excerpt,
  photos: p.photos,
  body: p.body,
});

// And back, the way the API takes it
const toApi = (f) => ({
  slug: f.slug,
  type: f.type,
  status: f.status,
  date: f.date,
  readMin: f.readMin === '' ? null : Number(f.readMin),
  venueId: f.venueId,
  artistId: f.artistId,
  tags: f.tags
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean),
  title: f.title,
  excerpt: f.excerpt,
  photoIds: f.photos.map((p) => p.id),
  // A heading left empty is no heading
  body: f.body.map((b) =>
    b.kind === 'row'
      ? { ...b, items: b.items.map(({ heading, ...piece }) => (heading?.nl.trim() || heading?.en.trim() ? { ...piece, heading } : piece)) }
      : b,
  ),
});

/**
 * One post (/:lang/admin/new or /:lang/admin/:id): the details, its photos
 * and its body as a list of blocks. Saved as a whole with Save.
 */
export default function PostEditor() {
  const { lang, id } = useParams();
  const navigate = useNavigate();
  const isNew = !id;

  const [form, setForm] = useState(isNew ? blank : undefined);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { ok, text, problems }
  const [venues, setVenues] = useState([]);
  const [artists, setArtists] = useState([]);
  // New venue and artist the AI helper suggests, ready to add
  const [suggested, setSuggested] = useState({ venue: null, artist: null });
  const [showPreview, setShowPreview] = useState(true);

  useEffect(() => {
    listVenues().then(setVenues, () => {});
    listArtists().then(setArtists, () => {});
  }, []);

  useEffect(() => {
    if (isNew) return;
    setForm(undefined);
    getAdminPost(id).then(
      (p) => {
        setForm(toForm(p));
        setDirty(false);
      },
      (e) => setMessage({ ok: false, text: e.message }),
    );
  }, [id, isNew]);

  // Leaving with unsaved changes asks first
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (!form) {
    return message ? <p className="text-red-300">{message.text}</p> : <p className="text-white/40">Loading…</p>;
  }

  const set = (changes) => {
    setForm((f) => {
      const next = { ...f, ...changes };
      if (!slugTouched && changes.title) next.slug = slugify(changes.title.nl || changes.title.en);
      return next;
    });
    setDirty(true);
  };

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const saved = isNew ? await createPost(toApi(form)) : await updatePost(id, toApi(form));
      setDirty(false);
      setMessage({ ok: true, text: 'Saved' });
      if (isNew) navigate(`/${lang}/admin/${saved.id}`, { replace: true });
      else setForm(toForm(saved));
      return saved;
    } catch (e) {
      setMessage({ ok: false, text: e.message, problems: e.problems });
      return null;
    } finally {
      setSaving(false);
    }
  };

  const preview = async () => {
    const saved = dirty || isNew ? await save() : { id, slug: form.slug };
    if (saved) navigate(`/${lang}/blog/${saved.slug}?preview=${saved.id}`);
  };

  const remove = async () => {
    if (!window.confirm('Delete this post? This can’t be undone.')) return;
    try {
      await deletePost(id);
      navigate(`/${lang}/admin`);
    } catch (e) {
      setMessage({ ok: false, text: e.message });
    }
  };

  const addVenue = async (venue) => {
    const made = await createVenue(venue);
    setVenues((list) => [...list, made].sort((a, b) => a.name.localeCompare(b.name)));
    set({ venueId: made.id });
  };
  const byName = (a, b) => a.name.localeCompare(b.name);
  const saveVenue = async (venueId, venue) => {
    const saved = await updateVenue(venueId, venue);
    setVenues((list) => list.map((v) => (v.id === saved.id ? saved : v)).sort(byName));
  };
  const saveArtist = async (artistId, artist) => {
    const saved = await updateArtist(artistId, artist);
    setArtists((list) => list.map((a) => (a.id === saved.id ? saved : a)).sort(byName));
  };
  const addArtist = async (artist) => {
    const made = await createArtist(artist);
    setArtists((list) => [...list, made].sort((a, b) => a.name.localeCompare(b.name)));
    set({ artistId: made.id });
  };

  return (
    <div className="space-y-6">
      <div className={showPreview ? 'grid items-start gap-6 xl:grid-cols-2' : ''}>
        <div className="min-w-0 space-y-6">
          {/* Title bar, as wide as the editor, its buttons staying in view */}
          <div className="sticky top-[45px] z-10 -mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-neutral-950 py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => (!dirty || window.confirm('Leave without saving?')) && navigate(`/${lang}/admin`)}
                className="cursor-pointer text-white/50 hover:text-white"
                aria-label="Back to the posts"
              >
                <ArrowLeft className="size-5" />
              </button>
              <h1 className="text-lg font-bold">{isNew ? 'New post' : form.title.nl || form.title.en || form.slug}</h1>
              {dirty ? <span className="text-xs text-gold-300">Unsaved changes</span> : null}
            </div>
            <div className="flex gap-2">
              <Button className="hidden xl:inline-flex" onClick={() => setShowPreview((v) => !v)}>
                {showPreview ? 'Hide preview' : 'Show preview'}
              </Button>
              {!isNew ? (
                <Button variant="danger" onClick={remove}>
                  Delete
                </Button>
              ) : null}
              <Button onClick={preview} disabled={saving}>
                {dirty || isNew ? 'Save & preview' : 'Preview'}
              </Button>
              <Button variant="primary" onClick={save} disabled={saving || (!dirty && !isNew)}>
                {saving ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </div>

          {message ? (
            <div
              role="status"
              className={`rounded-md border px-4 py-3 text-sm ${
                message.ok ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200' : 'border-red-400/30 bg-red-400/10 text-red-200'
              }`}
            >
              <p>{message.text}</p>
              {message.problems?.length ? (
                <ul className="mt-2 list-disc space-y-0.5 pl-5 font-mono text-xs">
                  {message.problems.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          <AiHelper
            form={form}
            onChange={(next) => {
              setForm(!slugTouched && (next.title.nl || next.title.en) ? { ...next, slug: slugify(next.title.nl || next.title.en) } : next);
              setDirty(true);
            }}
            onSuggest={setSuggested}
          />

          <Section title="Details">
            <div className="space-y-4">
              <LocalizedInput label="Title" required value={form.title} onChange={(title) => set({ title })} />
              <LocalizedInput label="Excerpt (on the card)" required multiline rows={2} value={form.excerpt} onChange={(excerpt) => set({ excerpt })} />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Kind">
                  <select className={INPUT} value={form.type} onChange={(e) => set({ type: e.target.value })}>
                    <option value="story">Story</option>
                    <option value="journal">Journal</option>
                    <option value="photo">Album</option>
                  </select>
                </Field>
                <Field label="Status">
                  <select className={INPUT} value={form.status} onChange={(e) => set({ status: e.target.value })}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </Field>
                <Field label="Date">
                  <input type="date" className={INPUT} value={form.date} onChange={(e) => set({ date: e.target.value })} />
                </Field>
                <Field label="Reading time (min)">
                  <input type="number" min="1" max="120" className={INPUT} value={form.readMin} onChange={(e) => set({ readMin: e.target.value })} />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Address (slug)">
                  <input
                    className={`${INPUT} font-mono`}
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      set({ slug: e.target.value });
                    }}
                    placeholder="pat-b-at-ambiorix"
                  />
                </Field>
                <Field label="Tags (comma between)">
                  <input className={INPUT} value={form.tags} onChange={(e) => set({ tags: e.target.value })} placeholder="nightlife, techno" />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <PlaceSelect
                  label="Venue"
                  items={venues}
                  value={form.venueId}
                  onChange={(venueId) => set({ venueId })}
                  describe={(v) => `${v.name}, ${v.city}`}
                  newForm={VenueForm}
                  suggestion={suggested.venue}
                  onCreate={addVenue}
                  onSave={saveVenue}
                />
                <PlaceSelect
                  label="Artist"
                  items={artists}
                  value={form.artistId}
                  onChange={(artistId) => set({ artistId })}
                  describe={(a) => `${a.name} (${a.role})`}
                  newForm={ArtistForm}
                  suggestion={suggested.artist}
                  onCreate={addArtist}
                  onSave={saveArtist}
                />
              </div>
            </div>
          </Section>

          <LayoutEditor form={form} onChange={(changes) => set(changes)} />

          <BodyEditor
            body={form.body}
            photos={form.photos}
            hasVenue={form.venueId != null}
            hasArtist={form.artistId != null}
            onChange={(body) => set({ body })}
          />
        </div>
        {showPreview ? (
          <aside className="hidden min-w-0 self-stretch xl:block">
            <LivePreview form={form} venues={venues} artists={artists} initialLang={lang} />
          </aside>
        ) : null}
      </div>
    </div>
  );
}

/** A venue or artist to pick, a new one to make, or the picked one to edit, right here. */
function PlaceSelect({ label, items, value, onChange, describe, newForm: NewForm, suggestion, onCreate, onSave }) {
  const [mode, setMode] = useState(null); // 'new' or 'edit'
  const picked = items.find((item) => item.id === value);
  // A suggestion from the AI helper opens the form, filled in
  useEffect(() => {
    if (suggestion) setMode('new');
  }, [suggestion]);
  // Picking another one closes the edit form
  useEffect(() => {
    setMode((m) => (m === 'edit' ? null : m));
  }, [value]);
  return (
    <div>
      <Field label={label}>
        <div className="flex gap-2">
          <select className={INPUT} value={value ?? ''} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}>
            <option value="">None</option>
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {describe(item)}
              </option>
            ))}
          </select>
          {picked ? <Button onClick={() => setMode((m) => (m === 'edit' ? null : 'edit'))}>{mode === 'edit' ? 'Cancel' : 'Edit'}</Button> : null}
          <Button onClick={() => setMode((m) => (m === 'new' ? null : 'new'))}>{mode === 'new' ? 'Cancel' : 'New'}</Button>
        </div>
      </Field>
      {mode === 'new' ? (
        <NewForm
          key={JSON.stringify(suggestion)}
          initial={suggestion}
          onCreate={async (item) => {
            await onCreate(item);
            setMode(null);
          }}
        />
      ) : null}
      {mode === 'edit' && picked ? (
        <NewForm
          key={`edit-${picked.id}`}
          initial={picked}
          editing
          onCreate={async (item) => {
            // The slug stays, so links to it keep working
            const { slug: _slug, ...changes } = item;
            await onSave(picked.id, changes);
            setMode(null);
          }}
        />
      ) : null}
    </div>
  );
}

function useCreate(onCreate) {
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = async (item) => {
    setBusy(true);
    setError(null);
    try {
      await onCreate(item);
    } catch (e) {
      setError([e.message, ...(e.problems ?? [])].join(' · '));
    } finally {
      setBusy(false);
    }
  };
  return { error, busy, run };
}

function VenueForm({ initial, editing, onCreate }) {
  const [v, setV] = useState({
    name: initial?.name ?? '',
    city: initial?.city ?? '',
    url: initial?.url ?? '',
    type: initial?.type ?? EMPTY,
    about: initial?.about ?? EMPTY,
  });
  const { error, busy, run } = useCreate(onCreate);
  const filled = (l) => (l.nl || l.en ? l : null);
  return (
    <div className="mt-2 space-y-3 rounded-md border border-white/10 p-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <Field label="Name *">
          <input className={INPUT} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        </Field>
        <Field label="City *">
          <input className={INPUT} value={v.city} onChange={(e) => setV({ ...v, city: e.target.value })} />
        </Field>
      </div>
      <Field label="Website">
        <input className={INPUT} value={v.url} onChange={(e) => setV({ ...v, url: e.target.value })} placeholder="https://" />
      </Field>
      <LocalizedInput label="Type (e.g. Club)" value={v.type} onChange={(type) => setV({ ...v, type })} />
      <LocalizedInput label="About" multiline rows={2} value={v.about} onChange={(about) => setV({ ...v, about })} />
      {error ? <p className="text-xs text-red-300">{error}</p> : null}
      <Button
        variant="primary"
        disabled={busy || !v.name.trim() || !v.city.trim()}
        onClick={() =>
          run({ slug: slugify(`${v.name} ${v.city}`), name: v.name.trim(), city: v.city.trim(), url: v.url.trim() || null, type: filled(v.type), about: filled(v.about) })
        }
      >
        {editing ? 'Save venue' : 'Add venue'}
      </Button>
    </div>
  );
}

function ArtistForm({ initial, editing, onCreate }) {
  const [a, setA] = useState({
    name: initial?.name ?? '',
    role: initial?.role ?? 'DJ',
    genres: initial?.genres?.join(', ') ?? '',
    about: initial?.about ?? EMPTY,
  });
  const { error, busy, run } = useCreate(onCreate);
  return (
    <div className="mt-2 space-y-3 rounded-md border border-white/10 p-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <Field label="Name *">
          <input className={INPUT} value={a.name} onChange={(e) => setA({ ...a, name: e.target.value })} />
        </Field>
        <Field label="Role *">
          <input className={INPUT} value={a.role} onChange={(e) => setA({ ...a, role: e.target.value })} />
        </Field>
      </div>
      <Field label="Genres (comma between)">
        <input className={INPUT} value={a.genres} onChange={(e) => setA({ ...a, genres: e.target.value })} />
      </Field>
      <LocalizedInput label="About *" multiline rows={2} value={a.about} onChange={(about) => setA({ ...a, about })} />
      {error ? <p className="text-xs text-red-300">{error}</p> : null}
      <Button
        variant="primary"
        disabled={busy || !a.name.trim() || !a.role.trim()}
        onClick={() =>
          run({
            slug: slugify(a.name),
            name: a.name.trim(),
            role: a.role.trim(),
            genres: a.genres.split(',').map((g) => g.trim()).filter(Boolean),
            about: a.about,
          })
        }
      >
        {editing ? 'Save artist' : 'Add artist'}
      </Button>
    </div>
  );
}
