import FocusMark from './focus-mark.jsx';
import FrameMark from './frame-mark.jsx';

export default function SectionHeader({ label, title, as: Heading = 'h2', dark = false, titleClassName = '', labelClassName = '', className = 'mb-14 md:mb-16' }) {
  return (
    <div className={`text-center ${className}`} data-aos="fade-up">
      <p
        className={
          labelClassName
            ? `mb-4 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.45em] ${labelClassName}`
            : 'mb-4 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.45em] gold-text'
        }
      >
        {/* A gold label is framed by brackets; one in its own color gets the focus point */}
        {labelClassName ? <FocusMark /> : <FrameMark />}
        {label}
        {labelClassName ? null : <FrameMark side="right" trail="0.45em" />}
      </p>

      <Heading
        className={
          titleClassName
            ? `${dark ? 'text-white' : 'text-neutral-800'} ${titleClassName}`
            : `text-4xl font-black uppercase tracking-tight md:text-5xl ${dark ? 'text-white' : 'text-neutral-800'}`
        }
      >
        {title}
      </Heading>
    </div>
  );
}
