import { useEffect } from 'react';

// Video's own "Nº · mm": a running SMPTE-style timecode (HH:MM:SS:FF).
export const FPS = 25;

export function formatTimecode(seconds) {
  const total = Math.max(0, seconds);
  const pad = (n) => String(Math.floor(n)).padStart(2, '0');
  const frames = Math.floor((total % 1) * FPS);
  return `${pad(total / 3600)}:${pad((total % 3600) / 60)}:${pad(total % 60)}:${pad(frames)}`;
}

/**
 * useTimecode
 * Writes a playing <video>'s timecode straight into a text node every
 * frame (via refs, so the 25-a-second updates never re-render React).
 * `offset` is added to the video's own time, `onTick` gets the raw time.
 */
export function useTimecode(videoRef, textRef, { offset = 0, onTick } = {}) {
  useEffect(() => {
    let frame;
    const tick = () => {
      const video = videoRef.current;
      if (video) {
        if (textRef.current) textRef.current.textContent = formatTimecode(video.currentTime + offset);
        onTick?.(video.currentTime);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [videoRef, textRef, offset, onTick]);
}
