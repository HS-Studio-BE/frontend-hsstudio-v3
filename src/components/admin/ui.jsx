/**
 * The editor's plain form pieces: dark fields, small labels, simple
 * buttons. Nothing of the site's own look on purpose.
 */
export const INPUT =
  'w-full rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-gold-300/70 [color-scheme:dark] [&_option]:bg-neutral-900 [&_option]:text-white';

export function Field({ label, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs font-medium text-white/50">{label}</span>
      {children}
    </label>
  );
}

const BUTTON = {
  primary: 'bg-gold-300 text-neutral-950 hover:bg-gold-200',
  plain: 'border border-white/15 text-white/80 hover:border-white/40 hover:text-white',
  danger: 'border border-red-400/40 text-red-300 hover:border-red-400 hover:text-red-200',
};

export function Button({ variant = 'plain', className = '', ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${BUTTON[variant]} ${className}`}
      {...props}
    />
  );
}

/** A small square button with just an icon. */
export function IconButton({ label, className = '', ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-white/50 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-25 ${className}`}
      {...props}
    />
  );
}

/** A text in both languages: Dutch and English side by side. */
export function LocalizedInput({ label, value, onChange, multiline = false, rows = 4, required = false }) {
  const Tag = multiline ? 'textarea' : 'input';
  const v = value ?? { nl: '', en: '' };
  return (
    <div>
      <span className="mb-1 block text-xs font-medium text-white/50">
        {label}
        {required ? ' *' : ''}
      </span>
      <div className="grid gap-2 sm:grid-cols-2">
        {['nl', 'en'].map((lang) => (
          <div key={lang} className="relative">
            <span className="pointer-events-none absolute top-2 right-2 font-mono text-[10px] uppercase text-white/30">{lang}</span>
            <Tag
              className={`${INPUT} pr-9 ${multiline ? 'resize-y' : ''}`}
              rows={multiline ? rows : undefined}
              value={v[lang]}
              onChange={(e) => onChange({ ...v, [lang]: e.target.value })}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Section({ title, children, actions }) {
  return (
    <section className="rounded-lg border border-white/10 bg-white/[0.02] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-white/70">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
