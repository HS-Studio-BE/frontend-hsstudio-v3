/**
 * A post as one list in reading order: its photos and its text cards
 * (paragraphs, headings, quotes, the venue and artist cards), the way the
 * editor's layout grid shows it. Writing the list back gives the post's
 * photos in that order (the first is the cover) and a body that places
 * each photo between the texts; the story page cuts it into rows itself.
 */

/**
 * The post as a list of { type: 'photo', photo } and { type: 'block', block }.
 * A heading right before a paragraph is one entry with the paragraph in
 * `text`, so the two move together.
 */
export function toSequence(post) {
  return couple(entriesOf(post));
}

/** A heading followed by its paragraph as one entry. */
function couple(entries) {
  const out = [];
  entries.forEach((e) => {
    const last = out[out.length - 1];
    if (e.type === 'block' && e.block.kind === 'text' && last?.type === 'block' && last.block.kind === 'heading' && !last.text) {
      last.text = e.block;
    } else out.push({ ...e });
  });
  return out;
}

function entriesOf({ type, photos, body }) {
  const entries = [];
  const seen = new Set();
  const addPhoto = (i) => {
    if (!photos[i] || seen.has(i)) return;
    seen.add(i);
    entries.push({ type: 'photo', photo: photos[i] });
  };

  // A photo post: its texts above, then the series
  if (type === 'photo') {
    body.forEach((block) => block.kind !== 'photos' && block.kind !== 'row' && entries.push({ type: 'block', block }));
    photos.forEach((_, i) => addPhoto(i));
    return entries;
  }

  body.forEach((block) => {
    if (block.kind === 'photos') block.of.forEach(addPhoto);
    else if (block.kind === 'row') {
      // A row laid out by hand, piece by piece
      block.items.forEach((item) => {
        if (item.kind === 'photo') addPhoto(item.i);
        else if (item.kind === 'artist') entries.push({ type: 'block', block: { kind: 'artist' } });
        else {
          if (item.heading?.nl || item.heading?.en) entries.push({ type: 'block', block: { kind: 'heading', text: item.heading } });
          entries.push({ type: 'block', block: { kind: 'text', text: item.text } });
        }
      });
    } else entries.push({ type: 'block', block });
  });

  // Photos no block places yet: the cover first, the rest spread evenly
  // after the paragraphs (as the story page does)
  const rest = photos.map((_, i) => i).filter((i) => !seen.has(i));
  const photo = (i) => ({ type: 'photo', photo: photos[i] });
  if (rest[0] === 0) entries.unshift(photo(rest.shift()));
  const isText = (e) => e.type === 'block' && e.block.kind === 'text';
  const texts = entries.filter(isText).length;
  if (!rest.length) return entries;
  if (!texts) return [...entries, ...rest.map(photo)];
  const out = [];
  let count = 0;
  let dealt = 0;
  entries.forEach((e) => {
    out.push(e);
    if (!isText(e)) return;
    count += 1;
    const upTo = Math.round((count * rest.length) / texts);
    out.push(...rest.slice(dealt, upTo).map(photo));
    dealt = upTo;
  });
  return out;
}

/** The post's photos and body from the list. */
export function fromSequence({ type }, entries) {
  const photos = entries.filter((e) => e.type === 'photo').map((e) => e.photo);
  const index = new Map(photos.map((p, i) => [p.id, i]));
  const body = entries.flatMap((e) => {
    if (e.type === 'block') return e.text ? [e.block, e.text] : [e.block];
    // A photo post shows its photos as a series, not in the body
    return type === 'photo' ? [] : [{ kind: 'photos', of: [index.get(e.photo.id)] }];
  });
  return { photos, body };
}
