import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

import { getStyles, resetStyle, saveStyle } from '../../api/admin.js';
import { Button, Field, IconButton, INPUT, Section } from '../../components/admin/ui.jsx';

const NAMES = { nl: 'Dutch', en: 'English' };

/**
 * The AI helper's writing reference (/:lang/admin/style): per language a
 * few style notes and examples of your own writing. Drafts and translations
 * imitate the voice, never the content.
 */
export default function WritingStyle() {
  const [styles, setStyles] = useState();
  const [error, setError] = useState(null);

  useEffect(() => {
    getStyles().then(setStyles, (e) => setError(e.message));
  }, []);

  if (error) return <p className="text-red-300">{error}</p>;
  if (!styles) return <p className="text-white/40">Loading…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Writing style</h1>
        <p className="mt-1 text-sm text-white/50">
          The AI helper writes and translates in this voice. Notes say how you write; the examples are pieces of your own writing it imitates (tone and rhythm, not the content).
        </p>
      </div>
      {['nl', 'en'].map((lang) => (
        <StyleForm key={`${lang}-${styles[lang].isDefault}`} lang={lang} style={styles[lang]} onSaved={setStyles} />
      ))}
    </div>
  );
}

function StyleForm({ lang, style, onSaved }) {
  const [notes, setNotes] = useState(style.notes);
  const [examples, setExamples] = useState(style.examples.length ? style.examples : ['']);
  const [state, setState] = useState(null); // { ok, text }
  const [busy, setBusy] = useState(false);
  const dirty = notes !== style.notes || JSON.stringify(examples.filter((e) => e.trim())) !== JSON.stringify(style.examples);

  const run = async (action, done) => {
    setBusy(true);
    setState(null);
    try {
      onSaved(await action());
      setState({ ok: true, text: done });
    } catch (e) {
      setState({ ok: false, text: [e.message, ...(e.problems ?? [])].join(' · ') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section
      title={`${NAMES[lang]}${style.isDefault ? ' (built-in)' : ''}`}
      actions={
        <div className="flex items-center gap-2">
          {state ? <span className={`text-xs ${state.ok ? 'text-emerald-300' : 'text-red-300'}`}>{state.text}</span> : null}
          {!style.isDefault ? (
            <Button
              disabled={busy}
              onClick={() => window.confirm('Go back to the built-in style?') && run(() => resetStyle(lang), 'Back to the built-in style')}
            >
              Reset
            </Button>
          ) : null}
          <Button variant="primary" disabled={busy || !dirty} onClick={() => run(() => saveStyle(lang, { notes, examples: examples.filter((e) => e.trim()) }), 'Saved')}>
            Save
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <Field label="Style notes">
          <textarea className={`${INPUT} resize-y`} rows={7} maxLength={3000} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
        <div>
          <span className="mb-1 block text-xs font-medium text-white/50">Examples of your writing (up to 8)</span>
          <ol className="space-y-2">
            {examples.map((example, i) => (
              <li key={i} className="flex gap-2">
                <textarea
                  className={`${INPUT} resize-y`}
                  rows={3}
                  maxLength={2000}
                  value={example}
                  onChange={(e) => setExamples(examples.map((x, k) => (k === i ? e.target.value : x)))}
                />
                <IconButton label="Remove example" onClick={() => setExamples(examples.filter((_, k) => k !== i))} className="hover:text-red-300">
                  <Trash2 className="size-4" />
                </IconButton>
              </li>
            ))}
          </ol>
          {examples.length < 8 ? (
            <Button className="mt-2" onClick={() => setExamples([...examples, ''])}>
              <Plus className="size-3.5" aria-hidden="true" /> Example
            </Button>
          ) : null}
        </div>
      </div>
    </Section>
  );
}
