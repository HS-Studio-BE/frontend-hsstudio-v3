import { useState } from 'react';

// How much wider a 16:9 frame is than the 9:16 picture inside it.
const FRAME_PER_PICTURE = (16 / 9) / (9 / 16);

/**
 * FillVideo
 * A <video> that fills its box (positioned parent) like object-cover. Pass
 * `portrait` for a vertical clip: if its file turns out to be a landscape
 * frame with the 9:16 picture in the middle and black bars either side
 * (as phone exports often are), only that picture is used to fill the box,
 * so the bars never show. A file that really is 9:16 just covers the box.
 *
 * `className` goes on the box (for transitions and filters), the rest of
 * the props (src, autoPlay, ref, ...) on the video.
 */
export default function FillVideo({ portrait = false, className = '', onLoadedMetadata, ref, ...props }) {
  const [boxed, setBoxed] = useState(false);

  const measure = (v) => setBoxed(portrait && v.videoWidth > v.videoHeight);

  const onMeta = (e) => {
    measure(e.currentTarget);
    onLoadedMetadata?.(e);
  };

  // A cached file can know its size before the listener is attached, and
  // then loadedmetadata never reaches it: so also look when it mounts.
  const setRef = (v) => {
    if (v && v.readyState >= 1) measure(v);
    if (typeof ref === 'function') ref(v);
    else if (ref) ref.current = v;
  };

  // The 9:16 picture covering the box: as wide as the box, or as wide as
  // the box's height needs, whichever is more. The video is then that
  // picture's frame, centred, with the bars outside the box.
  const picture = 'max(100cqw, 100cqh * 9 / 16)';
  const style = boxed
    ? {
      width: `calc(${picture} * ${FRAME_PER_PICTURE})`,
      height: `calc(${picture} * 16 / 9)`,
      maxWidth: 'none',
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -50%)',
    }
    : undefined;

  return (
    <div className={`absolute inset-0 overflow-hidden [container-type:size] ${className}`}>
      <video
        {...props}
        ref={setRef}
        onLoadedMetadata={onMeta}
        style={style}
        className={boxed ? 'absolute object-fill' : 'absolute inset-0 h-full w-full object-cover'}
      />
    </div>
  );
}
