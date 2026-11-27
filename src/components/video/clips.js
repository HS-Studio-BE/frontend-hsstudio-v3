import { useState } from 'react';

/**
 * The clips the video players show: the phone (reels) plays the vertical
 * ones, the film strip and the monitor the horizontal ones.
 *
 * They're the files in src/assets/video/vertical/ and .../horizontal/, in
 * file name order (01-..., 02-...), each played whole. Each takes the title
 * and text of a service in turn (s1, s3, s2, s1, ...). A player whose folder
 * is empty shows a dark screen.
 */
const SERVICES = ['s1', 's3', 's2'];

// (Vite needs the options written out in each call.)
const FILES = {
  vertical: import.meta.glob('../../assets/video/vertical/*.{mp4,webm,mov,m4v}', { eager: true, query: '?url', import: 'default' }),
  horizontal: import.meta.glob('../../assets/video/horizontal/*.{mp4,webm,mov,m4v}', { eager: true, query: '?url', import: 'default' }),
};

// A folder's files as clips, in file name order, each a service in turn.
const fromFolder = (files, shape) =>
  Object.entries(files)
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([, src], i) => ({ key: `${SERVICES[i % SERVICES.length]}-${i}`, service: SERVICES[i % SERVICES.length], shape, src, start: 0 }));

/**
 * The clips for a player (`shape`: 'vertical' or 'horizontal'), with their
 * titles (the service each stands for) and a typed "Nº" label. Empty when
 * its folder is.
 */
export const clipItems = (t, shape) =>
  fromFolder(FILES[shape] ?? {}, shape).map((clip, i) => ({
    ...clip,
    title: t(`portfolio.videoPage.services.${clip.service}Title`),
    label: `Nº ${String(i + 1).padStart(2, '0')}`,
  }));

/** The first vertical clip (the reel below starts from it). */
const COVER = fromFolder(FILES.vertical, 'vertical')[0] ?? null;

/**
 * The video for the places that show one looping (the video page's hero
 * and the home page's video tile): the first vertical clip, from
 * its first frame. Null while there's none.
 */
export const REEL = COVER ? `${COVER.src}#t=0.001` : null;

/** The video url for a clip, starting at its own point. */
export const clipSrc = (clip) => `${clip.src}#t=${clip.start || 0.001}`;

/**
 * Which clip is playing and how far along it is (0-100). `bind(clip)` gives
 * the active <video> its src and a timeupdate handler that tracks the
 * progress and moves on to the next clip at the end of its file.
 */
export function useClipPlayer(count = 1) {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  const goTo = (index) => {
    setActive((index + count) % count);
    setProgress(0);
  };

  const onTimeUpdate = (clip) => (e) => {
    const length = e.currentTarget.duration;
    if (!length) return;
    const done = (e.currentTarget.currentTime - clip.start) / length;
    setProgress(Math.max(0, Math.min(1, done)) * 100);
    if (done < 1) return;
    // The only clip: play it again (moving on would land on itself, ended)
    if (count === 1) {
      e.currentTarget.currentTime = clip.start;
      e.currentTarget.play().catch(() => {});
      setProgress(0);
    } else goTo(active + 1);
  };

  return { active, progress, goTo, onTimeUpdate };
}
