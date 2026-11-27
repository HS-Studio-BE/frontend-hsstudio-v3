import { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, GripVertical, Images, Upload, X } from 'lucide-react';

import { listPhotos, uploadPhoto } from '../../api/admin.js';
import { fileUrl } from '../../api/blog.js';
import { Button, IconButton, Section } from './ui.jsx';
import { fromSequence, toSequence } from './layout-order.js';

const LABELS = { text: 'Paragraph', heading: 'Heading', quote: 'Quote', venue: 'Venue card', artist: 'Artist card' };

/**
 * The post's layout: its photos and text cards in one grid, in reading
 * order. Drag a card to move it (or use the arrows); the page follows the
 * order and makes the rows itself. Upload photos here, drop image files on
 * the grid, or add ones already uploaded. The texts are written below.
 */
export default function LayoutEditor({ form, onChange }) {
  const entries = useMemo(() => toSequence(form), [form]);
  const input = useRef(null);
  const [uploading, setUploading] = useState(null);
  const [error, setError] = useState(null);
  const [library, setLibrary] = useState(null);
  const [drag, setDrag] = useState(null); // index of the card being dragged
  const [over, setOver] = useState(null); // where it would land
  const handBuilt = form.type !== 'photo' && form.body.some((b) => b.kind === 'row');

  const commit = (next) => onChange(fromSequence(form, next));

  const move = (from, to) => {
    if (from === to || to < 0 || to >= entries.length) return;
    const next = [...entries];
    const [entry] = next.splice(from, 1);
    next.splice(to, 0, entry);
    commit(next);
  };

  const remove = (k) => {
    const entry = entries[k];
    const what = entry.text ? 'heading and paragraph' : LABELS[entry.block?.kind]?.toLowerCase() ?? 'block';
    if (entry.type === 'block' && entry.block.text && !window.confirm(`Delete this ${what}?`)) return;
    commit(entries.filter((_, j) => j !== k));
  };

  const addPhotos = (photos) => commit([...entries, ...photos.map((photo) => ({ type: 'photo', photo }))]);

  const upload = async (files) => {
    setError(null);
    const added = [];
    const failed = [];
    const images = [...files].filter((f) => f.type.startsWith('image/'));
    for (const [n, file] of images.entries()) {
      setUploading(`${n + 1} / ${images.length}`);
      try {
        added.push(await uploadPhoto(file));
      } catch (e) {
        failed.push(`${file.name}: ${e.message}`);
      }
    }
    setUploading(null);
    if (added.length) addPhotos(added);
    if (failed.length) setError(failed.join(' · '));
  };

  const openLibrary = async () => {
    setError(null);
    try {
      setLibrary(await listPhotos());
    } catch (e) {
      setError(e.message);
    }
  };

  // Drop: a card onto a place, or image files from the computer
  const onDrop = (e, k) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files?.length) upload(e.dataTransfer.files);
    else if (drag != null) move(drag, k ?? entries.length - 1);
    setDrag(null);
    setOver(null);
  };

  const jumpTo = (block) => {
    const i = form.body.indexOf(block);
    if (i >= 0) document.getElementById(`block-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const photoCount = entries.filter((e) => e.type === 'photo').length;
  let photoNo = 0;

  return (
    <Section
      title={`Layout (${photoCount} photos)`}
      actions={
        <div className="flex gap-2">
          <Button onClick={openLibrary}>
            <Images className="size-4" aria-hidden="true" /> From uploads
          </Button>
          <Button variant="primary" onClick={() => input.current?.click()} disabled={!!uploading}>
            <Upload className="size-4" aria-hidden="true" /> {uploading ? `Uploading ${uploading}` : 'Upload'}
          </Button>
          <input
            ref={input}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files?.length) upload(e.target.files);
              e.target.value = '';
            }}
          />
        </div>
      }
    >
      <p className="mb-3 text-xs text-white/40">
        {form.type === 'photo'
          ? 'Drag to change the order of the series. The first photo is the cover.'
          : 'Drag photos and texts into the order you want them in the post; the page makes the rows itself. The first photo is the cover.'}{' '}
        You can also drop image files here.
      </p>
      {handBuilt ? (
        <p className="mb-3 rounded-md border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-xs text-amber-200">
          This story is laid out in collage rows by hand. Moving or adding anything here switches it to this order.
        </p>
      ) : null}
      {error ? <p className="mb-3 text-sm text-red-300">{error}</p> : null}

      {entries.length === 0 ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => onDrop(e)}
          className="rounded-md border border-dashed border-white/15 px-4 py-10 text-center text-sm text-white/40"
        >
          No photos or texts yet. Upload photos or drop them here.
        </div>
      ) : (
        <ol
          className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => onDrop(e)}
        >
          {entries.map((entry, k) => {
            const isPhoto = entry.type === 'photo';
            const n = isPhoto ? photoNo++ : null;
            return (
              <li
                key={isPhoto ? `p-${entry.photo.id}` : `b-${k}`}
                draggable
                onDragStart={(e) => {
                  setDrag(k);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (over !== k) setOver(k);
                }}
                onDragEnd={() => {
                  setDrag(null);
                  setOver(null);
                }}
                onDrop={(e) => onDrop(e, k)}
                className={`group relative flex cursor-grab flex-col overflow-hidden rounded-md border bg-white/5 active:cursor-grabbing ${
                  over === k && drag !== k ? 'border-gold-300 ring-2 ring-gold-300/60' : 'border-white/10'
                } ${drag === k ? 'opacity-40' : ''}`}
              >
                {isPhoto ? (
                  <>
                    <img src={fileUrl(entry.photo.src)} alt="" draggable={false} className="aspect-square w-full object-cover" loading="lazy" />
                    <span className="absolute top-1 left-1 rounded bg-black/70 px-1.5 py-0.5 font-mono text-xs">
                      {n === 0 ? 'Cover' : n + 1}
                    </span>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => jumpTo(entry.block)}
                    className="flex aspect-square w-full cursor-pointer flex-col gap-1.5 bg-gold-300/[0.07] p-2.5 text-left"
                    title="Edit this text below"
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-gold-300">
                      {entry.text ? 'Heading + paragraph' : (LABELS[entry.block.kind] ?? entry.block.kind)}
                    </span>
                    {entry.text ? (
                      <span className="line-clamp-2 text-xs font-semibold leading-snug text-white">
                        {entry.block.text?.nl || entry.block.text?.en || 'Empty heading'}
                      </span>
                    ) : null}
                    <span className={`${entry.text ? 'line-clamp-3' : 'line-clamp-5'} text-xs leading-snug text-white/70`}>
                      {(entry.text ?? entry.block).text?.nl ||
                        (entry.text ?? entry.block).text?.en ||
                        (entry.block.kind === 'venue' || entry.block.kind === 'artist' ? '' : 'Empty')}
                    </span>
                  </button>
                )}
                <div className="flex items-center justify-between bg-black/60 px-0.5">
                  <IconButton label="Move back" disabled={k === 0} onClick={() => move(k, k - 1)}>
                    <ChevronLeft className="size-4" />
                  </IconButton>
                  <GripVertical className="size-3.5 text-white/30" aria-hidden="true" />
                  <IconButton label="Move forward" disabled={k === entries.length - 1} onClick={() => move(k, k + 1)}>
                    <ChevronRight className="size-4" />
                  </IconButton>
                  <IconButton label={isPhoto ? 'Take the photo out' : 'Delete'} onClick={() => remove(k)} className="hover:text-red-300">
                    <X className="size-4" />
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {library ? (
        <Library
          photos={library}
          inPost={new Set(form.photos.map((p) => p.id))}
          onClose={(picked) => {
            if (picked.length) addPhotos(picked);
            setLibrary(null);
          }}
        />
      ) : null}
    </Section>
  );
}

/** Every uploaded photo: click the ones to add, they're added on closing. */
function Library({ photos, inPost, onClose }) {
  const [picked, setPicked] = useState([]);
  const close = () => onClose(picked);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={close}>
      <div
        role="dialog"
        aria-label="Uploaded photos"
        className="flex max-h-[85dvh] w-full max-w-4xl flex-col rounded-lg border border-white/10 bg-neutral-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="font-semibold">Add photos</h2>
          <IconButton label="Close" onClick={close}>
            <X className="size-5" />
          </IconButton>
        </div>
        <ul className="grid grid-cols-3 gap-2 overflow-y-auto p-4 sm:grid-cols-5 lg:grid-cols-6">
          {photos.map((p) => {
            const taken = inPost.has(p.id) || picked.some((q) => q.id === p.id);
            return (
              <li key={p.id}>
                <button
                  type="button"
                  disabled={taken}
                  onClick={() => setPicked((list) => [...list, p])}
                  className="relative block w-full cursor-pointer overflow-hidden rounded-md border border-white/10 disabled:cursor-default disabled:opacity-30"
                >
                  <img src={fileUrl(p.src)} alt="" className="aspect-square w-full object-cover" loading="lazy" />
                  {taken ? (
                    <span className="absolute inset-x-0 bottom-0 bg-black/70 py-0.5 text-center text-[10px]">
                      {inPost.has(p.id) ? 'In the post' : 'Picked'}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="border-t border-white/10 px-4 py-3 text-right">
          <Button variant="primary" onClick={close}>
            {picked.length ? `Add ${picked.length}` : 'Done'}
          </Button>
        </div>
      </div>
    </div>
  );
}
