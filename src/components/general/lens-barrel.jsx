function sub(a, b) {
  return [a[0] - b[0], a[1] - b[1]]; 
}
function add(a, b) {
  return [a[0] + b[0], a[1] + b[1]]; 
}
function scale(a, s) {
  return [a[0] * s, a[1] * s]; 
}
function normalize(a) {
  const len = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / len, a[1] / len];
}

// Rounds every vertex of a closed polygon by `radius`
function roundedPolygonPath(points, radius) {
  const segs = points.map((point, i) => {
    const prev = points[(i - 1 + points.length) % points.length];
    const next = points[(i + 1) % points.length];
    const toPrev = normalize(sub(prev, point));
    const toNext = normalize(sub(next, point));
    return {
      start: add(point, scale(toPrev, radius)),
      end: add(point, scale(toNext, radius)),
      corner: point,
    };
  });

  let d = `M ${segs[0].start[0]} ${segs[0].start[1]} `;
  segs.forEach((seg) => {
    d += `L ${seg.start[0]} ${seg.start[1]} `;
    d += `Q ${seg.corner[0]} ${seg.corner[1]} ${seg.end[0]} ${seg.end[1]} `;
  });
  return d + 'Z';
}

/**
 * LensBarrel - a rect / trapezoid / rect silhouette drawn as ONE outline
 * with ONE border, so there's no seam or double-border where the pieces meet.
 *   topHeight     - height of the full-width top rect
 * trapezoidHeight - height of the tapering middle section
 * bottomHeight    - height of the narrower bottom rect
 *   taper         - how much narrower the bottom is, as a fraction of
 *                   width lost from each side (e.g. 0.1 = 10% off each
 *                   side, matching the original 10%/90% clip-path)
 */
export default function LensBarrel({
  width = 128,
  topHeight = 24,
  trapezoidHeight = 24,
  bottomHeight = 16,
  taper = 0.1,
  radius = 2,
  fill = '#18181b', // zinc-900
  stroke = '#27272a', // zinc-800
  strokeWidth = 4,
  className = '',
}) {
  const inset = taper * width;
  const yTop = 0;
  const yMid = topHeight;
  const yBottom = topHeight + trapezoidHeight;
  const yEnd = yBottom + bottomHeight;

  const points = [
    [0, yTop],
    [width, yTop],
    [width, yMid],
    [width - inset, yBottom],
    [width - inset, yEnd],
    [inset, yEnd],
    [inset, yBottom],
    [0, yMid],
  ];

  const d = roundedPolygonPath(points, radius);

  return (
    <svg
      width={width}
      height={yEnd}
      viewBox={`0 0 ${width} ${yEnd}`}
      className={`mx-auto block ${className}`}
      style={{ overflow: 'visible' }}
    >
      <path d={d} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
    </svg>
  );
}