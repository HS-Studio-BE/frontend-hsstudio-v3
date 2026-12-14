import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

import Seo from '../components/general/seo.jsx';
import ContactForm from '../components/contact-form.jsx';
import BookingCta from '../components/booking-cta.jsx';
import useFooterSnap from '../lib/use-footer-snap.js';

// Share of the spare vertical space that goes above the form; the rest goes below.
const TOP_SHARE = 0.4;

/**
 * Contact
 * First the two ways to book (a shoot through Mircophoto, or web and design
 * work here), the same choice that closes the other pages. Coming from the
 * web option, there or here, it opens straight on the form.
 */
function Contact() {
  const { state } = useLocation();
  // Desktop: snaps between the screen and the footer, as on the landing (the
  // footer's wrapper in layout.jsx is the second snap point).
  const pullRef = useFooterSnap();
  return (
    // The first snap point, standing still (its dark showing through the gap
    // the pull opens at the bottom); inside it the screen the pull moves.
    // The form can grow past the screen (its toggles), so the snap point's
    // bottom is a snap position too: scrolling up from the footer lands on
    // the end of the form, not back at its top.
    <div className="bg-neutral-950 md:snap-start">
      <div ref={pullRef}>{state?.form ? <FormView /> : <Choice />}</div>
      <div aria-hidden="true" className="md:snap-end" />
    </div>
  );
}

const BACKDROP = 'relative overflow-hidden bg-linear-to-b from-neutral-900 to-neutral-950';
const fade = (loaded) => `transition-[opacity,translate] duration-700 ease-out ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`;

// The two options, on the same backdrop as the form, fading in like it.
function Choice() {
  const loaded = useLoaded();
  return (
    <div className={BACKDROP}>
      <Seo page="contact" />
      <Grid />
      <div className={fade(loaded)}>
        <BookingCta page />
      </div>
    </div>
  );
}

// Faint grid behind the content, same as the nightlife and about intros.
function Grid() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-[0.08]"
      style={{
        backgroundImage:
          'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
        backgroundSize: '80px 80px',
        maskImage: 'linear-gradient(to bottom, black, transparent 75%)',
        WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 75%)',
      }}
    />
  );
}

function useLoaded() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 50);
    return () => clearTimeout(timer);
  }, []);
  return loaded;
}

function FormView() {
  const loaded = useLoaded();
  // Vertical padding around the form (spare space split TOP_SHARE above, the
  // rest below). The bottom stays fixed; the top shrinks while toggles open,
  // so the space below the form never changes.
  const [padding, setPadding] = useState(null);
  const pageRef = useRef(null);
  const formRef = useRef(null);

  useLayoutEffect(() => {
    const page = pageRef.current;
    const form = formRef.current;
    const style = getComputedStyle(page);
    const top = parseFloat(style.paddingTop);
    const bottom = parseFloat(style.paddingBottom);
    const startHeight = form.offsetHeight;
    const free = Math.max(0, page.clientHeight - top - bottom - startHeight);
    const startTop = top + free * TOP_SHARE;
    const paddingBottom = bottom + free * (1 - TOP_SHARE);
    setPadding({ paddingTop: startTop, paddingBottom });

    // As the form grows (a toggle opens), give up top padding by the same
    // amount, down to the minimum that clears the navbar.
    const observer = new ResizeObserver(() => {
      const grown = Math.max(0, form.offsetHeight - startHeight);
      setPadding({ paddingTop: Math.max(top, startTop - grown), paddingBottom });
    });
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={pageRef}
      style={padding ?? undefined}
      className={`${BACKDROP} flex min-h-svh flex-col pt-20 pb-12 md:pt-16 ${padding ? '' : 'justify-center'}`}
    >
      <Seo page="contact" />
      <Grid />
      <div ref={formRef} className={`relative ${fade(loaded)}`}>
        <ContactForm layout="page" variant="black" />
      </div>
    </div>
  );
}

export default Contact;
