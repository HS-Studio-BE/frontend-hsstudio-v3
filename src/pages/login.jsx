import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import Navbar from '../components/navbar.jsx';
import Footer from '../components/footer.jsx';
import useFooterSnap from '../lib/use-footer-snap.js';
import PrintPile from '../components/portfolio/print-pile.jsx';
import WashiTape from '../components/general/washi-tape.jsx';
import { PORTFOLIOS } from '../components/portfolio/pile-photos.js';
import { hasApi, signIn } from '../api/admin.js';
import FrameMark from '../components/general/frame-mark.jsx';

// The pile behind the card: prints from the event and nightlife portfolios.
const PILE_PHOTOS = [...PORTFOLIOS.event, ...PORTFOLIOS.night];

// Fields as strips of the polaroids' photo paper (.paper in index.css)
// laid on the slide, under a small mono label.
const LABEL = 'mb-1.5 block text-left font-mono text-[10px] uppercase tracking-[0.2em] text-white/55';
const FIELD =
  'paper w-full rounded-[2px] px-3.5 py-2.5 text-left text-neutral-900 placeholder-black/35 shadow-[0_3px_10px_rgba(0,0,0,0.55)] ring-1 ring-black/10 outline-none transition-shadow focus:ring-2 focus:ring-gold-300 disabled:opacity-60';
const FIELD_ERROR = 'ring-2! ring-red-400!';
const ERROR = 'mt-1.5 text-left font-mono text-[10px] uppercase tracking-[0.15em] text-red-400';

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

/**
 * Login
 * The Mi media site's login page, in this site's own look: the pile of
 * prints (event and nightlife) fills one screen, dimmed, and the form lies
 * on it as a film slide like the about page's portrait - dark mount,
 * sprocket holes down the left edge, gold focus brackets in two corners
 * and a mono slate caption - taped down with the site's washi tape. Inside:
 * the about page's gold-rule eyebrow and bold title, fields on strips of
 * the polaroids' photo paper and the site's outlined pill button. Under
 * the site's own navbar, with the footer below; on desktop the page snaps
 * between the two, as the landing does (lib/use-footer-snap.js).
 *
 * Signs in to the backend (api/admin.js) and opens the blog editor
 * (/:lang/admin). Without VITE_BLOG_API there's nothing to sign in to, and a
 * valid form is answered with "not available yet".
 */
export default function Login() {
  const { t } = useTranslation();
  const { lang } = useParams();
  const navigate = useNavigate();
  // Kept as a translation key, so it follows a language switch
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    document.title = `${t('login.submit')} | HS Studio`;
  }, [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '', password: '', remember: false } });

  const onSubmit = async ({ email, password, remember }) => {
    if (!hasApi) return setSubmitError('login.unavailable');
    setSubmitError(null);
    try {
      await signIn(email, password, remember);
      navigate(`/${lang}/admin`);
    } catch (error) {
      setSubmitError(error.status === 401 ? 'login.wrong' : error.status === 0 ? 'login.unreachable' : 'login.failed');
    }
  };

  // The navbar and the card come in just over halfway through the pile's
  // lay-down (PrintPile's onStart says how long it takes).
  const [pileDone, setPileDone] = useState(false);
  const revealTimer = useRef(null);
  useEffect(() => () => clearTimeout(revealTimer.current), []);
  const onPileStart = (ms) => {
    revealTimer.current = setTimeout(() => setPileDone(true), ms * 0.55);
  };
  // Desktop: snaps between the screen and the footer, as on the landing.
  const pullRef = useFooterSnap();

  const reveal = `transition-[opacity,translate,scale] duration-700 ease-out motion-reduce:transition-none ${
    pileDone ? 'translate-y-0 scale-100 opacity-100' : '-translate-y-4 scale-[1.03] opacity-0'
  }`;

  return (
    <>
      {/* Outside the screen: the pull moves the screen, and a transform
          around the fixed navbar would unpin it. Opacity only, for the same
          reason. */}
      <div className={`transition-opacity duration-700 ease-out motion-reduce:transition-none ${pileDone ? 'opacity-100' : 'opacity-0'}`}>
        <Navbar />
      </div>

      {/* The first snap point, standing still (its black showing through
          the gap the pull opens at the bottom); inside it the screen the
          pull moves. One screen, taller only when the card doesn't fit (a
          short window). */}
      <div className="bg-black md:snap-start">
        <div ref={pullRef} className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-black px-4 py-24 text-white">
          {/* The pile, and the shade that sets it back: light in the middle,
          darker towards the edges */}
          <div aria-hidden="true" className="absolute inset-0 -z-10">
            <PrintPile photos={PILE_PHOTOS} onStart={onPileStart} />
            <div
              className="absolute inset-0"
              style={{ background: 'radial-gradient(ellipse at center, transparent 0%, transparent 50%, rgba(0,0,0,0.15) 75%, rgba(0,0,0,0.6) 100%)' }}
            />
          </div>

          {/* The film slide, lying a little turned on the pile; it settles
          onto it from a little too big and high */}
          <div className={`w-full max-w-md ${reveal}`}>
            <main className="relative w-full -rotate-1 rounded-sm border border-white/10 bg-[#141416] px-11 pt-8 pb-8 text-center shadow-[0_30px_70px_-20px_rgba(0,0,0,0.95)] sm:px-13 sm:pt-10 sm:pb-6">
              <WashiTape className="left-1/2 -translate-x-1/2 rotate-2" />

              {/* sprocket perforations along the left edge */}
              <div aria-hidden="true" className="absolute top-3 bottom-3 left-3 flex flex-col justify-between py-1">
                {Array.from({ length: 11 }).map((_, i) => (
                  <span key={i} className="block h-2 w-1.5 rounded-[1px] bg-black/60 ring-1 ring-white/5" />
                ))}
              </div>

              {/* corner focus brackets */}
              <span aria-hidden="true" className="pointer-events-none absolute top-3.5 left-7 h-3 w-3 border-t border-l border-gold-300/70" />
              <span aria-hidden="true" className="pointer-events-none absolute right-3.5 bottom-3.5 h-3 w-3 border-r border-b border-gold-300/70" />

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                {/* The about page's heading, centred: bold title, the gold line
              under it between two rules */}
                <h1 className="text-3xl font-black uppercase leading-none tracking-tight sm:text-4xl">{t('login.title')}</h1>
                <div className="mt-3 flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-[0.2em]">
                  <FrameMark />
                  <p className="gold-text">{t('login.eyebrow')}</p>
                  <FrameMark side="right" trail="0.2em" />
                </div>
                {submitError ? (
                  <p className="mt-6 text-sm text-red-300" role="alert">
                    {t(submitError)}
                  </p>
                ) : null}

                <div className="mt-8 space-y-6">
                  <div>
                    <label htmlFor="email" className={LABEL}>{t('login.email')}</label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder={t('login.emailPlaceholder')}
                      disabled={isSubmitting}
                      {...register('email', {
                        required: 'login.emailRequired',
                        pattern: { value: EMAIL_PATTERN, message: 'login.emailInvalid' },
                      })}
                      className={`${FIELD} ${errors.email ? FIELD_ERROR : ''}`}
                    />
                    {errors.email && <p className={ERROR}>{t(errors.email.message)}</p>}
                  </div>

                  <div>
                    <label htmlFor="password" className={LABEL}>{t('login.password')}</label>
                    <input
                      id="password"
                      type="password"
                      autoComplete="current-password"
                      placeholder={t('login.passwordPlaceholder')}
                      disabled={isSubmitting}
                      {...register('password', { required: 'login.passwordRequired' })}
                      className={`${FIELD} ${errors.password ? FIELD_ERROR : ''}`}
                    />
                    {errors.password && <p className={ERROR}>{t(errors.password.message)}</p>}
                  </div>
                </div>

                {/* "Stay signed in", with the button centred under it: as far
              from it as from the caption's line below */}
                <div className="mt-7 flex flex-col gap-6">
                  <label className="flex cursor-pointer items-center justify-center gap-2 text-xs text-white/50">
                    <input type="checkbox" {...register('remember')} className="size-3.5 shrink-0 accent-gold-300" />
                    {t('login.remember')}
                  </label>

                  {/* The site's outlined pill (general/contact-link.jsx) */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group inline-flex cursor-pointer items-center gap-2 self-center rounded-full border border-gold-300/50 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.15em] text-gold-200 transition-colors duration-300 hover:border-gold-300 hover:text-gold-100 disabled:cursor-wait disabled:opacity-60"
                  >
                    {isSubmitting ? t('login.submitting') : t('login.submit')}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                  </button>
                </div>
              </form>

              {/* slate caption, down at the slide's bottom edge (not on phones) */}
              <div aria-hidden="true" className="mt-6 hidden items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-white/55 sm:flex">
                <span>HS — Studio</span>
                <span>Nº 01 · {t('login.eyebrow')}</span>
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* The second snap point */}
      <div className="md:snap-end">
        <Footer />
      </div>
    </>
  );
}
