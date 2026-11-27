/**
 * WashiTape
 * Striped gold/cream tape holding a print to the page. Absolutely
 * positioned over the top edge of its (relative) parent; pass left/right
 * and rotation classes to place it.
 */
export default function WashiTape({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      data-tape=""
      className={`pointer-events-none absolute -top-3 z-20 h-6 w-16 ${className}`}
      style={{
        background:
          'repeating-linear-gradient(45deg, rgba(201,162,39,0.55) 0px, rgba(201,162,39,0.55) 6px, rgba(237,234,227,0.35) 6px, rgba(237,234,227,0.35) 12px)',
        boxShadow: '0 2px 6px rgba(0,0,0,0.35)',
        opacity: 0.85,
      }}
    />
  );
}
