import { useId } from 'react';

/**
 * The mark before a card or section title: a camera's focus point (four
 * corner brackets around a dot, as in a viewfinder), in the gold gradient.
 * Sized to the title's text (1em by default); `className` can nudge it.
 */
export default function FocusMark({ className = '', ...rest }) {
  const gradient = `focus-gold-${useId()}`;
  return (
    <svg aria-hidden="true" viewBox="0 0 14 14" className={`h-[0.8em] w-[0.8em] shrink-0 ${className}`} {...rest}>
      <defs>
        {/* The gold-text gradient (a shade deeper, so it holds on white too) */}
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fbb81f" />
          <stop offset="50%" stopColor="#f7ad0e" />
          <stop offset="100%" stopColor="#e69500" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${gradient})`} strokeWidth="1.75" strokeLinecap="square">
        <path d="M1 4.5V1h3.5M9.5 1H13v3.5M13 9.5V13H9.5M4.5 13H1V9.5" />
      </g>
      <circle cx="7" cy="7" r="1.75" fill={`url(#${gradient})`} />
    </svg>
  );
}
