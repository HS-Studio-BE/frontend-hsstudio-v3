/**
 * LensHoodCap - a flat-bottomed cap with a scalloped/petal curve on top
 * only. Straight vertical sides (no flare), just the hump silhouette.
 *
 *  width       - overall width
 *  height      - height from the flat bottom to the petal notch line
 *  petalCount  - number of humps across the top
 *  petalDepth  - how far the petal tips rise above the notch line
 */
export default function LensHoodCap({
  width = 132,
  height = 18,
  petalCount = 1,
  petalDepth = 12,
  fill = '#18181b',
  stroke = '#27272a',
  strokeWidth = 4,
  className = '',
}) {
  const yBase = height + petalDepth; // flat bottom
  const yNotch = petalDepth; // baseline the petals sit on
  const yTip = 0; // top of the humps

  const petalHump = (xLeft, xRight) => {
    const midX = (xLeft + xRight) / 2;
    const q = (xRight - xLeft) / 2;
    let d = `C ${xLeft + q * 0.6} ${yNotch} ${midX - q * 0.6} ${yTip} ${midX} ${yTip} `;
    d += `C ${midX + q * 0.6} ${yTip} ${xRight - q * 0.6} ${yNotch} ${xRight} ${yNotch} `;
    return d;
  };

  const step = width / petalCount;

  let d = `M 0 ${yBase} L 0 ${yNotch} `; // straight up the left side to the notch line
  for (let i = 0; i < petalCount; i++) {
    d += petalHump(i * step, (i + 1) * step);
  }
  d += `L ${width} ${yBase} `; // straight down the right side
  d += 'Z'; // flat line back across the bottom

  return (
    <svg
      width={width}
      height={yBase}
      viewBox={`0 0 ${width} ${yBase}`}
      className={`mx-auto block ${className}`}
      style={{ overflow: 'visible' }}
    >
      <path d={d} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
    </svg>
  );
}