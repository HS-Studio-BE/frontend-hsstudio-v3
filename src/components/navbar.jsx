import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ChevronDown } from 'lucide-react';

import LanguageSwitcher from './general/language-switcher.jsx';
import SocialLinks from './general/social-links.jsx';
import { contact } from '../api/site.js';
import logo from '../assets/logo.png';
import nightlifeImg from '../assets/landing/nightlife.jpg';
import eventImg from '../assets/landing/event.jpg';

const cx = (...c) => c.filter(Boolean).join(' ');

// Top-right buttons: black tile with a 1px gray border matching the logo's
// outer ring (the gray fill shows through around the inner black span).
const NAV_BUTTON = 'block h-12 w-12 rounded-xl bg-[#3f3f3f] p-px shadow-lg shadow-black/30 transition duration-300 hover:opacity-80';
const NAV_BUTTON_INNER = 'flex h-full w-full items-center justify-center rounded-[11px] bg-black';

// Solid nav icons on lucide's 24×24 grid, filled with the #nav-gold gradient.
const SolidIcon = ({ className, children }) => (
  <svg viewBox="0 0 24 24" fill="url(#nav-gold)" className={className} aria-hidden="true">
    {children}
  </svg>
);

const MenuSolid = ({ className }) => (
  <SolidIcon className={className}>
    <rect x="3" y="4.5" width="18" height="3" rx="1.5" />
    <rect x="3" y="10.5" width="18" height="3" rx="1.5" />
    <rect x="3" y="16.5" width="18" height="3" rx="1.5" />
  </SolidIcon>
);

const XSolid = ({ className }) => (
  <SolidIcon className={className}>
    <rect x="2" y="10.5" width="20" height="3" rx="1.5" transform="rotate(45 12 12)" />
    <rect x="2" y="10.5" width="20" height="3" rx="1.5" transform="rotate(-45 12 12)" />
  </SolidIcon>
);

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  // The photo portfolios fold out under "Foto"; folded again on every new
  // opening of the menu.
  const [fotoOpen, setFotoOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) setFotoOpen(false);
  }, [menuOpen]);
  const [email, setEmail] = useState('');
  const { lang } = useParams();
  const { t } = useTranslation();

  // Lock body scroll while the menu is open. `menu-open` also hides every
  // scrollbar on mobile meanwhile (see index.css) - its own class, so it
  // doesn't clash with the landing page's hide-page-scrollbar.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    document.body.classList.toggle('menu-open', menuOpen);
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('menu-open');
    };
  }, [menuOpen]);

  const navLinks = [
    { href: `/${lang}/`, label: t('navbar.home') },
    { href: `/${lang}/about`, label: t('navbar.about') },
    { href: `/${lang}/blog`, label: t('navbar.blog') },
    { href: `/${lang}/contact`, label: t('navbar.contact') },
    // In capitals, set apart from the pages above it.
    { href: `/${lang}/login`, label: t('navbar.login'), caps: true },
  ];

  const fotoLinks = [
    { href: `/${lang}/foto/event`, label: t('navbar.event'), img: eventImg },
    { href: `/${lang}/foto/nightlife`, label: t('navbar.nightlife'), img: nightlifeImg },
  ];

  const mediaLinks = [
    { href: `/${lang}/video`, label: t('navbar.video') },
    { href: `/${lang}/design-web`, label: t('navbar.design') },
  ];

  const legalLinks = [
    { label: t('footer.privacyPolicy'), href: `/${lang}/privacy-policy` },
    { label: t('footer.terms'), href: `/${lang}/terms` },
    { label: t('footer.cookiePolicy'), href: `/${lang}/cookie-policy` },
  ];

  function handleNewsletterSubmit(e) {
    e.preventDefault();
    setEmail('');
  }

  return (
    <nav className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div className="relative z-50 flex h-16 items-center justify-between pt-4 px-2 md:px-9">
        {/* Logo — gold on black, readable on both light and dark pages.
            An in-app link: a plain <a> reloaded the whole site, flashing
            the browser's blank white page on the way back to the landing. */}
        <Link
          to={`/${lang}`}
          onClick={() => setMenuOpen(false)}
          className="group pointer-events-auto relative inline-block h-13 w-13 md:h-15 md:w-15"
        >
          <img
            src={logo}
            alt="HS Studio"
            className="block h-full w-full drop-shadow-lg drop-shadow-black/30 transition duration-300 group-hover:scale-105"
          />
        </Link>

        {/* RIGHT */}
        <div className="pointer-events-auto flex items-center gap-3">
          {/* Gold gradient for the solid icon fills below: the site's light
              gold to its deep text gold, swept diagonally over just the
              area the icons draw in (3-21 of the 24×24 grid) so the whole
              range is visible on such a small shape. */}
          <svg aria-hidden="true" className="absolute h-0 w-0">
            <defs>
              <linearGradient id="nav-gold" gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="21" y2="21">
                <stop offset="0%" stopColor="#ffd140" />
                <stop offset="50%" stopColor="#fbb81f" />
                <stop offset="100%" stopColor="#e69500" />
              </linearGradient>
            </defs>
          </svg>

          <button
            className={`${NAV_BUTTON} cursor-pointer`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={t('navbar.toggleMenu', 'Toggle menu')}
          >
            <span className={NAV_BUTTON_INNER}>
              {menuOpen ? (
                <XSolid className="h-7.5 w-7.5 sm:h-8 sm:w-8" />
              ) : (
                <MenuSolid className="h-7.5 w-7.5 sm:h-8 sm:w-8" />
              )}
            </span>
          </button>
        </div>
      </div>

      {/* MOBILE MENU PANEL - its page links are in-app links too (no reload, no
          white flash between pages) */}
      <div
        className={cx(
          'menu-panel fixed inset-x-0 top-0 bottom-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-neutral-950/90 backdrop-blur-xl text-white',
          'transform transition-all duration-300 ease-in-out',
          menuOpen ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
        )}
      >
        <div className="flex w-full flex-1 flex-col justify-between">
          <div className="mx-auto flex w-full max-w-2xl flex-col gap-1 px-6 pt-24 text-2xl font-bold text-white">
            <Link className="nav-link w-fit py-3" to={navLinks[0].href} onClick={() => setMenuOpen(false)}>
              {navLinks[0].label}
            </Link>

            <hr className="border-t border-white/10" />

            {/* FOTO - folds its portfolios out underneath */}
            <button
              type="button"
              onClick={() => setFotoOpen((v) => !v)}
              aria-expanded={fotoOpen}
              aria-controls="nav-foto"
              className="nav-link flex w-fit cursor-pointer items-center gap-2 py-3 text-left font-bold text-white"
            >
              {t('navbar.photo')}
              <ChevronDown
                aria-hidden="true"
                className={cx('h-5 w-5 text-white/50 transition-transform duration-300 ease-out', fotoOpen && 'rotate-180')}
              />
            </button>

            <div
              id="nav-foto"
              inert={!fotoOpen}
              className={cx(
                'ml-2 grid transition-[grid-template-rows,opacity] duration-400 ease-out',
                fotoOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="min-h-0 overflow-hidden">
              <div className="flex flex-col gap-4 pb-3 pt-1 text-base font-bold">
                {fotoLinks.map((f) => (
                  <Link
                    key={f.href}
                    to={f.href}
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-center gap-3"
                  >
                    <img src={f.img} alt={f.label} className="h-10 w-10 rounded-lg object-cover" />
                    <span className="nav-link w-fit">
                      {f.label}
                    </span>
                  </Link>
                ))}
              </div>
              </div>
            </div>

            {/* Video and Design & Web: their own pages, next to the photo portfolio */}
            {mediaLinks.map((l) => (
              <Link key={l.href} className="nav-link w-fit py-3" to={l.href} onClick={() => setMenuOpen(false)}>
                {l.label}
              </Link>
            ))}

            <hr className="border-t border-white/10" />

            {navLinks.slice(1).map((l) => (
              <Link key={l.href} className={cx('nav-link w-fit py-3', l.caps && 'uppercase')} to={l.href} onClick={() => setMenuOpen(false)}>
                {l.label}
              </Link>
            ))}

            {/* Mobile: language right under the Contact link (sm+ has it in the footer) */}
            <div className="mt-5 text-base font-normal sm:hidden">
              <LanguageSwitcher variant="dark" />
            </div>
          </div>

          <div className="flex w-full flex-col gap-8 px-6 pb-8">
            {/* FOOTER */}
            <div className="flex flex-col gap-8 pt-8 text-left text-sm font-normal text-white/60 sm:flex-row sm:items-end sm:justify-between">
              {/* Contact */}
              <div className="flex flex-col gap-1">
                <span className="font-bold text-white">{t('footer.contact')}</span>
                <a href={`mailto:${contact.email}`} className="transition-colors hover:text-gold-400">
                  {contact.email}
                </a>
                <a href={contact.phoneHref} className="transition-colors hover:text-gold-400">
                  {contact.phone}
                </a>
                <span>{t('footer.vat')} {contact.vat}</span>
                <SocialLinks
                  className="mt-2 gap-4"
                  linkClassName="text-white/60 hover:text-white"
                  iconClassName="h-4.5 w-4.5"
                />
              </div>

              {/* Newsletter & language - sm+ only */}
              <div className="hidden flex-col items-center gap-5 text-center sm:flex sm:items-end sm:text-right">
                <span className="font-bold text-white">
                  {t('footer.newsletterTitle')}
                </span>

                <form
                  onSubmit={handleNewsletterSubmit}
                  className="flex w-full max-w-sm items-center gap-3"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('footer.newsletterPlaceholder')}
                    className="flex-1 rounded-full border border-gray-500 bg-[#141416] px-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:border-gold-300 focus:outline-none transition"
                  />
                  <button
                    type="submit"
                    aria-label={t('footer.newsletterButton')}
                    className="shrink-0 flex h-11 w-11 items-center justify-center rounded-full bg-linear-to-r from-gold-100 to-gold-400 text-black transition hover:from-gold-500 hover:to-gold-200"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>

                <LanguageSwitcher variant="dark" />
              </div>
            </div>
          </div>
        </div>

        {/* Legal bar */}
        <div className="gold-bg flex flex-col items-center justify-center gap-1 px-6 py-2 text-center text-xs font-semibold text-white sm:flex-row sm:gap-4">
          <div className="flex items-center gap-3">
            {legalLinks.map((l, i) => (
              <span key={l.href} className="flex items-center gap-3">
                <Link to={l.href} onClick={() => setMenuOpen(false)} className="hover:underline">
                  {l.label}
                </Link>
                {i < legalLinks.length - 1 && <span className="opacity-50">•</span>}
              </span>
            ))}
          </div>
          <span className="hidden opacity-50 sm:inline">|</span>
          <span>© 2026 HS Studio</span>
        </div>
      </div>
    </nav>
  );
}
