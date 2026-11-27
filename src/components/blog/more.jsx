import { ArrowRight } from 'lucide-react';

/** A "read more" line with an arrow that nudges on its link's hover. */
export default function More({ label, dark = false }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest">
      <span className={dark ? 'text-neutral-900' : 'gold-text'}>{label}</span>
      <ArrowRight
        className={`h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 ${dark ? 'text-gold-400' : 'text-gold-300'}`}
        strokeWidth={2.5}
        aria-hidden="true"
      />
    </span>
  );
}
