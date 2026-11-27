import { Plus, Trash2 } from 'lucide-react';

import { fileUrl } from '../../api/blog.js';
import { Button, Field, IconButton, INPUT, LocalizedInput, Section } from './ui.jsx';

const EMPTY = { nl: '', en: '' };

const BLOCKS = {
  text: { label: 'Paragraph', make: () => ({ kind: 'text', text: EMPTY }) },
  heading: { label: 'Heading', make: () => ({ kind: 'heading', text: EMPTY }) },
  quote: { label: 'Quote', make: () => ({ kind: 'quote', text: EMPTY }) },
  photos: { label: 'Photos', make: () => ({ kind: 'photos', of: [0] }) },
  row: {
    label: 'Collage row',
    make: () => ({ kind: 'row', items: [{ kind: 'photo', i: 0, shape: 'tall' }, { kind: 'text', text: EMPTY }] }),
  },
  venue: { label: 'Venue card', make: () => ({ kind: 'venue' }) },
  artist: { label: 'Artist card', make: () => ({ kind: 'artist' }) },
};
// What can be added here; photos are placed in the layout grid
const ADDABLE = ['text', 'heading', 'quote', 'venue', 'artist'];

const PIECES = {
  photo: () => ({ kind: 'photo', i: 0, shape: 'wide' }),
  text: () => ({ kind: 'text', text: EMPTY }),
  artist: () => ({ kind: 'artist' }),
};

/**
 * The post's texts: paragraphs, headings, quotes and the venue and artist
 * cards, written in both languages. Where they go between the photos is
 * set in the layout grid above (new ones start at the end). Collage rows
 * laid out by hand can still be edited here. The server checks it all on
 * Save and lists what's wrong.
 */
export default function BodyEditor({ body, photos, hasVenue, hasArtist, onChange }) {
  const update = (i, block) => onChange(body.map((b, k) => (k === i ? block : b)));
  const removeAt = (...at) => onChange(body.filter((_, k) => !at.includes(k)));
  const add = (...kinds) => onChange([...body, ...kinds.map((kind) => BLOCKS[kind].make())]);
  const addHeading = (i) => onChange([...body.slice(0, i), BLOCKS.heading.make(), ...body.slice(i)]);

  // A heading right before a paragraph is edited (and moved) as one card
  const cards = [];
  body.forEach((block, i) => {
    if (block.kind === 'photos') return;
    const last = cards[cards.length - 1];
    if (block.kind === 'text' && last?.at === i - 1 && last.block.kind === 'heading' && last.text == null) last.text = i;
    else cards.push({ at: i, block });
  });

  return (
    <Section title={`Texts (${cards.length})`}>
      {cards.length === 0 ? (
        <p className="mb-4 text-sm text-white/40">No texts yet. Add them below, then drag them into place in the layout.</p>
      ) : null}

      <ol className="space-y-3">
        {cards.map(({ at, block, text }) => (
          <li key={at} id={`block-${at}`} className="scroll-mt-28 rounded-md border border-white/10 bg-neutral-900/60">
            <div className="flex items-center justify-between border-b border-white/5 px-3 py-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/50">
                {text != null ? 'Heading + paragraph' : (BLOCKS[block.kind]?.label ?? block.kind)}
              </span>
              <div className="flex items-center gap-1">
                {text != null ? (
                  <Button onClick={() => removeAt(at)}>Remove heading</Button>
                ) : block.kind === 'text' ? (
                  <Button onClick={() => addHeading(at)}>
                    <Plus className="size-3.5" aria-hidden="true" /> Heading
                  </Button>
                ) : null}
                <IconButton
                  label={text != null ? 'Delete heading and paragraph' : 'Delete block'}
                  onClick={() => (text != null ? removeAt(at, text) : removeAt(at))}
                  className="hover:text-red-300"
                >
                  <Trash2 className="size-4" />
                </IconButton>
              </div>
            </div>
            <div className="space-y-3 p-3">
              <Block block={block} photos={photos} hasVenue={hasVenue} hasArtist={hasArtist} onChange={(b) => update(at, b)} />
              {text != null ? (
                <Block block={body[text]} photos={photos} hasVenue={hasVenue} hasArtist={hasArtist} onChange={(b) => update(text, b)} />
              ) : null}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs text-white/40">Add:</span>
        <Button onClick={() => add('heading', 'text')}>
          <Plus className="size-3.5" aria-hidden="true" /> Heading + paragraph
        </Button>
        {ADDABLE.map((kind) => (
          <Button key={kind} onClick={() => add(kind)}>
            <Plus className="size-3.5" aria-hidden="true" /> {BLOCKS[kind].label}
          </Button>
        ))}
      </div>
    </Section>
  );
}

function Block({ block, photos, hasVenue, hasArtist, onChange }) {
  switch (block.kind) {
    case 'text':
      return <LocalizedInput label="Text" multiline value={block.text} onChange={(text) => onChange({ ...block, text })} />;
    case 'heading':
      return <LocalizedInput label="Heading" value={block.text} onChange={(text) => onChange({ ...block, text })} />;
    case 'quote':
      return <LocalizedInput label="Quote" multiline rows={2} value={block.text} onChange={(text) => onChange({ ...block, text })} />;
    case 'venue':
      return <p className="text-sm text-white/50">{hasVenue ? 'The venue’s card, centred.' : 'Pick a venue under Details first.'}</p>;
    case 'artist':
      return <p className="text-sm text-white/50">{hasArtist ? 'The artist’s card.' : 'Pick an artist under Details first.'}</p>;
    case 'photos':
      return (
        <div className="flex flex-wrap items-end gap-3">
          {block.of.map((i, k) => (
            <PhotoPick key={k} photos={photos} value={i} onChange={(v) => onChange({ ...block, of: block.of.map((x, j) => (j === k ? v : x)) })} />
          ))}
          {block.of.length < 2 ? (
            <Button onClick={() => onChange({ ...block, of: [...block.of, 0] })}>Second photo</Button>
          ) : (
            <Button onClick={() => onChange({ ...block, of: block.of.slice(0, 1) })}>Just one</Button>
          )}
        </div>
      );
    case 'row':
      return <Row block={block} photos={photos} hasArtist={hasArtist} onChange={onChange} />;
    default:
      return <p className="text-sm text-red-300">Unknown block</p>;
  }
}

/** Two or three pieces side by side. */
function Row({ block, photos, hasArtist, onChange }) {
  const setPiece = (k, piece) => onChange({ ...block, items: block.items.map((p, j) => (j === k ? piece : p)) });
  return (
    <div>
      <div className={`grid gap-3 ${block.items.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
        {block.items.map((piece, k) => (
          <div key={k} className="space-y-2 rounded border border-white/10 p-2.5">
            <div className="flex items-center gap-2">
              <select
                className={`${INPUT} py-1`}
                value={piece.kind}
                onChange={(e) => setPiece(k, PIECES[e.target.value]())}
                aria-label="Piece"
              >
                <option value="photo">Photo</option>
                <option value="text">Text</option>
                <option value="artist">Artist card</option>
              </select>
              {block.items.length > 2 ? (
                <IconButton
                  label="Remove piece"
                  onClick={() => onChange({ ...block, items: block.items.filter((_, j) => j !== k) })}
                  className="hover:text-red-300"
                >
                  <Trash2 className="size-4" />
                </IconButton>
              ) : null}
            </div>
            <Piece piece={piece} photos={photos} hasArtist={hasArtist} onChange={(p) => setPiece(k, p)} />
          </div>
        ))}
      </div>
      {block.items.length < 3 ? (
        <Button className="mt-3" onClick={() => onChange({ ...block, items: [...block.items, PIECES.text()] })}>
          <Plus className="size-3.5" aria-hidden="true" /> Third piece
        </Button>
      ) : null}
    </div>
  );
}

function Piece({ piece, photos, hasArtist, onChange }) {
  if (piece.kind === 'photo') {
    return (
      <div className="flex flex-wrap items-end gap-2">
        <PhotoPick photos={photos} value={piece.i} onChange={(i) => onChange({ ...piece, i })} />
        <Field label="Shape">
          <select className={`${INPUT} py-1`} value={piece.shape} onChange={(e) => onChange({ ...piece, shape: e.target.value })}>
            <option value="tall">Tall</option>
            <option value="wide">Wide</option>
          </select>
        </Field>
      </div>
    );
  }
  if (piece.kind === 'text') {
    return (
      <div className="space-y-2">
        <LocalizedInput label="Heading (optional)" value={piece.heading} onChange={(heading) => onChange({ ...piece, heading })} />
        <LocalizedInput label="Text" multiline value={piece.text} onChange={(text) => onChange({ ...piece, text })} />
      </div>
    );
  }
  return <p className="text-sm text-white/50">{hasArtist ? 'The artist’s card.' : 'Pick an artist under Details first.'}</p>;
}

/** One of the post's photos, by its number, with a thumbnail. */
function PhotoPick({ photos, value, onChange }) {
  const photo = photos[value];
  return (
    <div className="flex items-end gap-2">
      <div className="size-14 shrink-0 overflow-hidden rounded border border-white/10 bg-white/5">
        {photo ? <img src={fileUrl(photo.src)} alt="" className="size-full object-cover" /> : null}
      </div>
      <Field label="Photo">
        <select className={`${INPUT} py-1`} value={value} onChange={(e) => onChange(Number(e.target.value))}>
          {photos.length === 0 ? <option value={value}>No photos yet</option> : null}
          {photo ? null : photos.length ? <option value={value}>Missing ({value})</option> : null}
          {photos.map((p, i) => (
            <option key={i} value={i}>
              {i}
              {i === 0 ? ' (cover)' : ''}
              {p.width && p.height ? ` · ${p.width >= p.height ? 'wide' : 'tall'}` : ''}
            </option>
          ))}
        </select>
      </Field>
    </div>
  );
}
